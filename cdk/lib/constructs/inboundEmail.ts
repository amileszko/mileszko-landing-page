import { INBOUND_EMAIL_PREFIX } from "@mileszko-landing-page/admin-contract";
import { Duration, Validations } from "aws-cdk-lib";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import {
  Architecture,
  type Code,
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

import {
  INBOUND_EMAIL_MEMORY_MB,
  INBOUND_EMAIL_TIMEOUT_SECONDS,
} from "../constants/lambda";
import { type createInboundEmailStorage } from "./inboundEmailStorage";

const createInboundEmail = (
  scope: Construct,
  props: {
    code: Code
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
      code: props.code,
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

  processor.addToRolePolicy(new PolicyStatement({
    actions: [
      "s3:GetObject",
      "s3:PutObject",
    ],
    resources: [
      props.storage.inboundEmailBucket.arnForObjects("*"),
    ],
  }));
  processor.addToRolePolicy(new PolicyStatement({
    actions: ["dynamodb:PutItem"],
    resources: [props.storage.inboundEmailsTable.tableArn],
  }));
  processor.addToRolePolicy(new PolicyStatement({
    actions: [
      "kms:Decrypt",
      "kms:GenerateDataKey",
    ],
    resources: [props.storage.encryptionKey.keyArn],
  }));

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

  Validations.of(activeRuleSet)
    .acknowledge({
      id: "AwsSolutions-IAM5",
      reason:
        "The SES setActiveReceiptRuleSet custom resource uses a wildcard resource because the SES API does not support resource-level ARNs for this action.",
    });

  return { processor };
};

export { createInboundEmail };
