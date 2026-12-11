import { Stack, type StackProps, Validations } from "aws-cdk-lib";
import { Function as LambdaFunction } from "aws-cdk-lib/aws-lambda";
import { type IHostedZone } from "aws-cdk-lib/aws-route53";
import { type Construct } from "constructs";

import { createAdminInbox } from "../constructs/adminInbox";
import { createAsyncReliability } from "../constructs/asyncReliability";
import { createContactAlarms } from "../constructs/contactAlarms";
import { createContactApi } from "../constructs/contactApi";
import { createContactFunctions } from "../constructs/contactFunctions";
import { createContactMessaging } from "../constructs/contactMessaging";
import { createContactStorage } from "../constructs/contactStorage";
import { createInboundEmail } from "../constructs/inboundEmail";
import { createInboundEmailStorage } from "../constructs/inboundEmailStorage";
import { type ApiAssets } from "../types/assets";

interface ApiStackProps extends StackProps {
  adminApiDomainName: string
  adminInboxReplyEmail: string
  adminReceiptRuleSetName: string
  adminUserPoolDomainPrefix: string
  adminUserPoolName: string
  adminWebsiteDomainName: string
  apiDomainName: string
  apiStageName: string
  assets: ApiAssets
  businessMailboxes: string[]
  businessMailDomainName: string
  contactEmail: string
  contactName: string
  hostedZone: IHostedZone
  notificationRecipientEmail: string
  notificationSenderEmail: string
  notificationSenderName: string
  websiteDomainName: string
}

export class ApiStack extends Stack {
  constructor(
    scope: Construct,
    id: string,
    props: ApiStackProps,
  ) {
    super(
      scope,
      id,
      {
        ...props,
        terminationProtection: true,
      },
    );

    const storage = createContactStorage(this);
    const inboundEmailStorage = createInboundEmailStorage(this);
    const messaging = createContactMessaging(
      this,
      { notificationRecipientEmail: props.notificationRecipientEmail },
    );
    const functions = createContactFunctions(
      this,
      {
        codes: props.assets.codes,
        contactEmail: props.contactEmail,
        contactEmailConfigurationSet: messaging.contactEmailConfigurationSet,
        contactMessagesAttachmentsBucket:
          storage.contactMessagesAttachmentsBucket,
        contactMessagesKey: messaging.contactMessagesKey,
        contactMessagesTable: storage.contactMessagesTable,
        contactMessagesTopic: messaging.contactMessagesTopic,
        contactName: props.contactName,
        inboundEmailsTable: inboundEmailStorage.inboundEmailsTable,
        mailDomainName: props.businessMailDomainName,
        notificationRecipientEmail: props.notificationRecipientEmail,
        notificationSenderEmail: props.notificationSenderEmail,
        notificationSenderName: props.notificationSenderName,
        websiteDomainName: props.websiteDomainName,
      },
    );
    const api = createContactApi(
      this,
      {
        apiDefinition: props.assets.apiDefinition,
        apiDomainName: props.apiDomainName,
        contactMessageHandler: functions.contactMessageHandler,
        hostedZone: props.hostedZone,
        stageName: props.apiStageName,
        websiteDomainName: props.websiteDomainName,
      },
    );

    const inboundEmail = createInboundEmail(
      this,
      {
        code: props.assets.codes.inboundEmailProcessor,
        receiptRuleSetName: props.adminReceiptRuleSetName,
        recipients: props.businessMailboxes.map(
          localPart => `${localPart}@${props.businessMailDomainName}`,
        ),
        storage: inboundEmailStorage,
      },
    );

    const adminInbox = createAdminInbox(
      this,
      {
        adminApiDomainName: props.adminApiDomainName,
        adminInboxReplyEmail: props.adminInboxReplyEmail,
        adminUserPoolDomainPrefix: props.adminUserPoolDomainPrefix,
        adminUserPoolName: props.adminUserPoolName,
        adminWebsiteDomainName: props.adminWebsiteDomainName,
        code: props.assets.codes.adminInboxHandler,
        configurationSet: messaging.contactEmailConfigurationSet,
        contactMessagesAttachmentsBucket:
          storage.contactMessagesAttachmentsBucket,
        contactMessagesTable: storage.contactMessagesTable,
        domain: props.businessMailDomainName,
        fromName: props.contactName,
        hostedZone: props.hostedZone,
        storage: inboundEmailStorage,
      },
    );

    createContactAlarms(
      this,
      {
        adminInboxHandler: adminInbox.adminInboxHandler,
        alarmTopic: messaging.alarmTopic,
        api,
        contactEmailConfigurationSet: messaging.contactEmailConfigurationSet,
        contactMessageDeliveredEmailHandler:
          functions.contactMessageDeliveredEmailHandler,
        contactMessageHandler: functions.contactMessageHandler,
        contactMessageNotificationEmailHandler:
          functions.contactMessageNotificationEmailHandler,
        inboundEmailProcessor: inboundEmail.processor,
      },
    );

    createAsyncReliability(
      this,
      {
        alarmTopic: messaging.alarmTopic,
        handlers: {
          contactMessageDeliveredEmailHandler:
            functions.contactMessageDeliveredEmailHandler,
          contactMessageNotificationEmailHandler:
            functions.contactMessageNotificationEmailHandler,
          inboundEmailProcessor: inboundEmail.processor,
        },
      },
    );

    const bucketPrefixHandlers = new Set<LambdaFunction>([
      adminInbox.adminInboxHandler,
      functions.contactMessageHandler,
      inboundEmail.processor,
    ]);

    for (const node of this.node.findAll()) {
      if (!(node instanceof LambdaFunction)) {
        continue;
      }

      Validations.of(node)
        .acknowledge({
          id: "AwsSolutions-IAM4",
          reason:
            "Lambda uses the AWS-managed basic execution policy for CloudWatch Logs.",
        });
      Validations.of(node)
        .acknowledge({
          id: "AwsSolutions-L1",
          reason:
            "Node.js 26 is the current Lambda runtime; the cdk-nag rule list lags the CDK runtime enum.",
        });

      if (bucketPrefixHandlers.has(node)) {
        Validations.of(node)
          .acknowledge({
            id: "AwsSolutions-IAM5",
            reason:
              "S3 object grants require prefix wildcards; all other actions target specific tables, keys or topics.",
          });
      }
    }

    for (const node of this.node.findAll()) {
      if (!node.node.id.includes("BucketNotificationsHandler")) {
        continue;
      }

      Validations.of(node)
        .acknowledge({
          id: "AwsSolutions-IAM4",
          reason:
            "The CDK S3 notification helper uses the AWS-managed Lambda basic execution policy.",
        });
    }
  }
}
