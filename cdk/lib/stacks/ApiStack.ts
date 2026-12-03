import { Stack, type StackProps } from "aws-cdk-lib";
import { type IHostedZone } from "aws-cdk-lib/aws-route53";
import { type Construct } from "constructs";

import { createAdminInbox } from "../constructs/adminInbox";
import { createContactAlarms } from "../constructs/contactAlarms";
import { createContactApi } from "../constructs/contactApi";
import { createContactFunctions } from "../constructs/contactFunctions";
import { createContactMessaging } from "../constructs/contactMessaging";
import { createContactStorage } from "../constructs/contactStorage";
import { createInboundEmail } from "../constructs/inboundEmail";
import { createInboundEmailStorage } from "../constructs/inboundEmailStorage";

interface ApiStackProps extends StackProps {
  adminApiDomainName: string
  adminInboxReplyEmail: string
  adminReceiptRuleSetName: string
  adminUserPoolDomainPrefix: string
  adminUserPoolName: string
  adminWebsiteDomainName: string
  apiDomainName: string
  apiStageName: string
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
        apiDomainName: props.apiDomainName,
        contactMessageHandler: functions.contactMessageHandler,
        dockerImage: functions.dockerImage,
        hostedZone: props.hostedZone,
        stageName: props.apiStageName,
        websiteDomainName: props.websiteDomainName,
      },
    );

    createContactAlarms(
      this,
      {
        alarmTopic: messaging.alarmTopic,
        api,
        contactEmailConfigurationSet: messaging.contactEmailConfigurationSet,
        contactMessageHandler: functions.contactMessageHandler,
      },
    );

    createInboundEmail(
      this,
      {
        dockerImage: functions.dockerImage,
        receiptRuleSetName: props.adminReceiptRuleSetName,
        recipients: props.businessMailboxes.map(
          localPart => `${localPart}@${props.businessMailDomainName}`,
        ),
        storage: inboundEmailStorage,
      },
    );

    createAdminInbox(
      this,
      {
        adminApiDomainName: props.adminApiDomainName,
        adminInboxReplyEmail: props.adminInboxReplyEmail,
        adminUserPoolDomainPrefix: props.adminUserPoolDomainPrefix,
        adminUserPoolName: props.adminUserPoolName,
        adminWebsiteDomainName: props.adminWebsiteDomainName,
        configurationSet: messaging.contactEmailConfigurationSet,
        contactMessagesAttachmentsBucket:
          storage.contactMessagesAttachmentsBucket,
        contactMessagesTable: storage.contactMessagesTable,
        dockerImage: functions.dockerImage,
        domain: props.businessMailDomainName,
        fromName: props.contactName,
        hostedZone: props.hostedZone,
        storage: inboundEmailStorage,
      },
    );
  }
}
