import { DockerImage, Duration, Stack } from "aws-cdk-lib";
import { type Table } from "aws-cdk-lib/aws-dynamodb";
import { Effect, PolicyStatement } from "aws-cdk-lib/aws-iam";
import { type Key } from "aws-cdk-lib/aws-kms";
import {
  Architecture,
  AssetCode,
  Function,
  Runtime,
} from "aws-cdk-lib/aws-lambda";
import { LogGroup, RetentionDays } from "aws-cdk-lib/aws-logs";
import { type Bucket } from "aws-cdk-lib/aws-s3";
import { type ConfigurationSet } from "aws-cdk-lib/aws-ses";
import { type Topic } from "aws-cdk-lib/aws-sns";
import { LambdaSubscription } from "aws-cdk-lib/aws-sns-subscriptions";
import { type Construct } from "constructs";

import {
  NODE_DOCKER_IMAGE,
  PNPM_VERSION,
  RUNTIME_DOCKER_IMAGE,
} from "../constants/build";
import { CONTACT_HANDLER_TIMEOUT_SECONDS } from "../constants/lambda";
import { CONTACT_API_RESERVED_CONCURRENCY } from "../constants/security";

const createContactFunctions = (
  scope: Construct,
  props: {
    contactEmail: string
    contactEmailConfigurationSet: ConfigurationSet
    contactMessagesAttachmentsBucket: Bucket
    contactMessagesKey: Key
    contactMessagesTable: Table
    contactMessagesTopic: Topic
    contactName: string
    inboundEmailsTable: Table
    mailDomainName: string
    notificationRecipientEmail: string
    notificationSenderEmail: string
    notificationSenderName: string
    websiteDomainName: string
  },
) => {
  const contactMessageLogGroup = new LogGroup(
    scope,
    "ContactMessageLogGroup",
    { retention: RetentionDays.THREE_MONTHS },
  );
  const contactMessageDeliveredEmailLogGroup = new LogGroup(
    scope,
    "ContactMessageDeliveredEmailLogGroup",
    { retention: RetentionDays.THREE_MONTHS },
  );
  const contactMessageNotificationEmailLogGroup = new LogGroup(
    scope,
    "ContactMessageNotificationEmailLogGroup",
    { retention: RetentionDays.THREE_MONTHS },
  );

  const dockerImage = DockerImage.fromBuild(
    "../",
    {
      buildArgs: {
        NODE_IMAGE: NODE_DOCKER_IMAGE,
        PNPM_VERSION,
        RUNTIME_IMAGE: RUNTIME_DOCKER_IMAGE,
      },
      file: "api/Dockerfile",
    },
  );

  const contactMessageHandler = new Function(
    scope,
    "ContactMessageHandler",
    {
      architecture: Architecture.ARM_64,
      code: new AssetCode(dockerImage.cp("/output/contactMessageHandler/.")),
      environment: {
        CONTACT_EMAIL: props.contactEmail,
        DYNAMODB_TABLE_NAME: props.contactMessagesTable.tableName,
        INBOUND_EMAIL_TABLE_NAME: props.inboundEmailsTable.tableName,
        S3_BUCKET_NAME: props.contactMessagesAttachmentsBucket.bucketName,
        SNS_TOPIC_ARN: props.contactMessagesTopic.topicArn,
        WEBSITE_URL: `https://${props.websiteDomainName}`,
      },
      handler: "index.handler",
      logGroup: contactMessageLogGroup,
      reservedConcurrentExecutions: CONTACT_API_RESERVED_CONCURRENCY,
      runtime: Runtime.NODEJS_26_X,
      timeout: Duration.seconds(CONTACT_HANDLER_TIMEOUT_SECONDS),
    },
  );

  const contactMessageDeliveredEmailHandler = new Function(
    scope,
    "ContactMessageDeliveredEmailHandler",
    {
      architecture: Architecture.ARM_64,
      code: new AssetCode(dockerImage.cp("/output/contactMessageDeliveredEmailHandler/.")),
      environment: {
        SES_CONFIGURATION_SET_NAME:
          props.contactEmailConfigurationSet.configurationSetName,
        SES_SENDER_EMAIL: `"${props.contactName}" <${props.contactEmail}>`,
        WEBSITE_URL: `https://${props.websiteDomainName}`,
      },
      handler: "index.handler",
      logGroup: contactMessageDeliveredEmailLogGroup,
      runtime: Runtime.NODEJS_26_X,
      timeout: Duration.seconds(CONTACT_HANDLER_TIMEOUT_SECONDS),
    },
  );

  const contactMessageNotificationEmailHandler = new Function(
    scope,
    "ContactMessageNotificationEmailHandler",
    {
      architecture: Architecture.ARM_64,
      code: new AssetCode(dockerImage.cp("/output/contactMessageNotificationEmailHandler/.")),
      environment: {
        SES_CONFIGURATION_SET_NAME:
          props.contactEmailConfigurationSet.configurationSetName,
        SES_RECIPIENT_EMAIL: props.notificationRecipientEmail,
        SES_REPLY_TO_EMAIL: props.contactEmail,
        SES_SENDER_EMAIL: `"${props.notificationSenderName}" <${props.notificationSenderEmail}>`,
      },
      handler: "index.handler",
      logGroup: contactMessageNotificationEmailLogGroup,
      runtime: Runtime.NODEJS_26_X,
      timeout: Duration.seconds(CONTACT_HANDLER_TIMEOUT_SECONDS),
    },
  );

  props.contactMessagesAttachmentsBucket.grantReadWrite(contactMessageHandler);
  props.contactMessagesTable.grantReadWriteData(contactMessageHandler);
  props.inboundEmailsTable.grantReadWriteData(contactMessageHandler);
  props.contactMessagesTopic.grantPublish(contactMessageHandler);
  props.contactMessagesKey.grantEncryptDecrypt(contactMessageHandler);
  props.contactMessagesKey.grantDecrypt(contactMessageDeliveredEmailHandler);
  props.contactMessagesKey.grantDecrypt(
    contactMessageNotificationEmailHandler,
  );

  const stack = Stack.of(scope);
  const sesIdentityArn = `arn:aws:ses:${stack.region}:${stack.account}:identity/${props.mailDomainName}`;
  const sesConfigurationSetArn = stack.formatArn({
    resource: "configuration-set",
    resourceName: props.contactEmailConfigurationSet.configurationSetName,
    service: "ses",
  });
  const sesPolicy = new PolicyStatement({
    actions: [
      "ses:SendEmail",
      "ses:SendRawEmail",
    ],
    effect: Effect.ALLOW,
    resources: [
      sesIdentityArn,
      sesConfigurationSetArn,
    ],
  });

  contactMessageDeliveredEmailHandler.addToRolePolicy(sesPolicy);
  contactMessageNotificationEmailHandler.addToRolePolicy(sesPolicy);

  props.contactMessagesTopic
    .addSubscription(
      new LambdaSubscription(contactMessageDeliveredEmailHandler),
    );
  props.contactMessagesTopic
    .addSubscription(
      new LambdaSubscription(contactMessageNotificationEmailHandler),
    );

  return {
    contactMessageDeliveredEmailHandler,
    contactMessageHandler,
    contactMessageNotificationEmailHandler,
    dockerImage,
  };
};

export { createContactFunctions };
