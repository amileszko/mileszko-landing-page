import { Duration } from "aws-cdk-lib";
import { type DockerImage } from "aws-cdk-lib";
import {
  Architecture,
  AssetCode,
  Function,
  Runtime,
} from "aws-cdk-lib/aws-lambda";
import { LogGroup, RetentionDays } from "aws-cdk-lib/aws-logs";
import { EventType } from "aws-cdk-lib/aws-s3";
import { LambdaDestination } from "aws-cdk-lib/aws-s3-notifications";
import { ReceiptRuleSet, TlsPolicy } from "aws-cdk-lib/aws-ses";
import { S3 } from "aws-cdk-lib/aws-ses-actions";
import {
  AwsCustomResource,
  AwsCustomResourcePolicy,
  PhysicalResourceId,
} from "aws-cdk-lib/custom-resources";
import { type Construct } from "constructs";

import { INBOUND_EMAIL_PREFIX } from "../constants/inboundEmail";
import {
  INBOUND_EMAIL_MEMORY_MB,
  INBOUND_EMAIL_TIMEOUT_SECONDS,
} from "../constants/lambda";
import { type createInboundEmailStorage } from "./inboundEmailStorage";

const createInboundEmail = (
  scope: Construct,
  props: {
    dockerImage: DockerImage
    receiptRuleSetName: string
    recipients: string[]
    storage: ReturnType<typeof createInboundEmailStorage>
  },
) => {
  const logGroup = new LogGroup(
    scope,
    "InboundEmailProcessorLogGroup",
    { retention: RetentionDays.THREE_MONTHS },
  );

  const processor = new Function(
    scope,
    "InboundEmailProcessor",
    {
      architecture: Architecture.ARM_64,
      code: new AssetCode(props.dockerImage.cp("/output/inboundEmailProcessor/.")),
      environment: {
        INBOUND_EMAIL_BUCKET_NAME: props.storage.inboundEmailBucket.bucketName,
        INBOUND_EMAIL_TABLE_NAME: props.storage.inboundEmailsTable.tableName,
      },
      handler: "index.handler",
      logGroup,
      memorySize: INBOUND_EMAIL_MEMORY_MB,
      runtime: Runtime.NODEJS_26_X,
      timeout: Duration.seconds(INBOUND_EMAIL_TIMEOUT_SECONDS),
    },
  );

  props.storage.inboundEmailBucket.grantReadWrite(processor);
  props.storage.inboundEmailsTable.grantReadWriteData(processor);
  props.storage.encryptionKey.grantEncryptDecrypt(processor);

  props.storage.inboundEmailBucket.addEventNotification(
    EventType.OBJECT_CREATED,
    new LambdaDestination(processor),
    { prefix: INBOUND_EMAIL_PREFIX },
  );

  const receiptRuleSet = new ReceiptRuleSet(
    scope,
    "InboundEmailRuleSet",
    {
      dropSpam: true,
      receiptRuleSetName: props.receiptRuleSetName,
    },
  );

  const inboundEmailRule = receiptRuleSet.addRule(
    "InboundEmailRule",
    {
      actions: [
        new S3({
          bucket: props.storage.inboundEmailBucket,
          kmsKey: props.storage.encryptionKey,
          objectKeyPrefix: INBOUND_EMAIL_PREFIX,
        }),
      ],
      enabled: true,
      recipients: props.recipients,
      scanEnabled: true,
      tlsPolicy: TlsPolicy.REQUIRE,
    },
  );

  const activeRuleSet = new AwsCustomResource(
    scope,
    "ActiveInboundEmailRuleSet",
    {
      installLatestAwsSdk: false,
      onCreate: {
        action: "setActiveReceiptRuleSet",
        parameters: { RuleSetName: receiptRuleSet.receiptRuleSetName },
        physicalResourceId: PhysicalResourceId.of(
          receiptRuleSet.receiptRuleSetName,
        ),
        service: "SES",
      },
      onDelete: {
        action: "setActiveReceiptRuleSet",
        parameters: {},
        service: "SES",
      },
      onUpdate: {
        action: "setActiveReceiptRuleSet",
        parameters: { RuleSetName: receiptRuleSet.receiptRuleSetName },
        physicalResourceId: PhysicalResourceId.of(
          receiptRuleSet.receiptRuleSetName,
        ),
        service: "SES",
      },
      policy: AwsCustomResourcePolicy.fromSdkCalls({
        resources: AwsCustomResourcePolicy.ANY_RESOURCE,
      }),
    },
  );

  activeRuleSet.node.addDependency(inboundEmailRule);

  return { processor };
};

export { createInboundEmail };
