import { Duration, Stack } from "aws-cdk-lib";
import { type Table } from "aws-cdk-lib/aws-dynamodb";
import { Effect, PolicyStatement } from "aws-cdk-lib/aws-iam";
import { type Key } from "aws-cdk-lib/aws-kms";
import {
  Architecture,
  type Code,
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
  CONTACT_EMAIL_HANDLER_MEMORY_MB,
  CONTACT_HANDLER_MEMORY_MB,
  CONTACT_HANDLER_TIMEOUT_SECONDS,
} from "../constants/lambda";
import { CONTACT_API_RESERVED_CONCURRENCY } from "../constants/security";

const createContactFunctions = (
  scope: Construct,
  props: {
    codes: {
      contactMessageDeliveredEmailHandler: Code
      contactMessageHandler: Code
      contactMessageNotificationEmailHandler: Code
    }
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

  const contactMessageHandler = new Function(
    scope,
    "ContactMessageHandler",
    {
      architecture: Architecture.ARM_64,
      code: props.codes.contactMessageHandler,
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
      memorySize: CONTACT_HANDLER_MEMORY_MB,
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
      code: props.codes.contactMessageDeliveredEmailHandler,
      environment: {
        SES_CONFIGURATION_SET_NAME:
          props.contactEmailConfigurationSet.configurationSetName,
        SES_SENDER_EMAIL: `"${props.contactName}" <${props.contactEmail}>`,
        WEBSITE_URL: `https://${props.websiteDomainName}`,
      },
      handler: "index.handler",
      logGroup: contactMessageDeliveredEmailLogGroup,
      memorySize: CONTACT_EMAIL_HANDLER_MEMORY_MB,
      runtime: Runtime.NODEJS_26_X,
      timeout: Duration.seconds(CONTACT_HANDLER_TIMEOUT_SECONDS),
    },
  );

  const contactMessageNotificationEmailHandler = new Function(
    scope,
    "ContactMessageNotificationEmailHandler",
    {
      architecture: Architecture.ARM_64,
      code: props.codes.contactMessageNotificationEmailHandler,
      environment: {
        SES_CONFIGURATION_SET_NAME:
          props.contactEmailConfigurationSet.configurationSetName,
        SES_RECIPIENT_EMAIL: props.notificationRecipientEmail,
        SES_REPLY_TO_EMAIL: props.contactEmail,
        SES_SENDER_EMAIL: `"${props.notificationSenderName}" <${props.notificationSenderEmail}>`,
      },
      handler: "index.handler",
      logGroup: contactMessageNotificationEmailLogGroup,
      memorySize: CONTACT_EMAIL_HANDLER_MEMORY_MB,
      runtime: Runtime.NODEJS_26_X,
      timeout: Duration.seconds(CONTACT_HANDLER_TIMEOUT_SECONDS),
    },
  );

  contactMessageHandler.addToRolePolicy(new PolicyStatement({
    actions: ["s3:PutObject"],
    resources: [
      props.contactMessagesAttachmentsBucket.arnForObjects("*"),
    ],
  }));
  contactMessageHandler.addToRolePolicy(new PolicyStatement({
    actions: ["dynamodb:PutItem"],
    resources: [
      props.contactMessagesTable.tableArn,
      props.inboundEmailsTable.tableArn,
    ],
  }));
  props.contactMessagesTopic.grantPublish(contactMessageHandler);
  contactMessageHandler.addToRolePolicy(new PolicyStatement({
    actions: [
      "kms:Decrypt",
      "kms:GenerateDataKey",
    ],
    resources: [props.contactMessagesKey.keyArn],
  }));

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
  };
};

export { createContactFunctions };
