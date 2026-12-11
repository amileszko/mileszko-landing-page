import { SendEmailCommand, type SESv2Client } from "@aws-sdk/client-sesv2";
import { type SNSEvent } from "aws-lambda";

import { emailTemplatesService } from "../../utils/emailTemplatesService";

interface NotificationEmailHandlerConfig {
  recipientEmail: string
  replyToEmail: string
  senderEmail: string
  sesConfigurationSetName: string
}

interface NotificationEmailHandlerDeps {
  config: NotificationEmailHandlerConfig
  ses: Pick<SESv2Client, "send">
  templates: NotificationEmailTemplates
}

interface NotificationEmailTemplates {
  html: string
  text: string
}

const createNotificationEmailHandler = (
  deps: NotificationEmailHandlerDeps,
) =>
  async (event: SNSEvent): Promise<void> => {
    if (event.Records.length === 0) {
      return;
    }

    const subject = emailTemplatesService.getSubjectFromTemplate(
      deps.templates.html,
    );

    await deps.ses.send(new SendEmailCommand({
      ConfigurationSetName: deps.config.sesConfigurationSetName,
      Content: {
        Simple: {
          Body: {
            Html: {
              Charset: "UTF-8",
              Data: deps.templates.html,
            },
            Text: {
              Charset: "UTF-8",
              Data: deps.templates.text,
            },
          },
          Subject: {
            Charset: "UTF-8",
            Data: subject,
          },
        },
      },
      Destination: { ToAddresses: [deps.config.recipientEmail] },
      FromEmailAddress: deps.config.senderEmail,
      ReplyToAddresses: [deps.config.replyToEmail],
    }));
  };

export {
  createNotificationEmailHandler,
  type NotificationEmailHandlerConfig,
  type NotificationEmailHandlerDeps,
  type NotificationEmailTemplates,
};
