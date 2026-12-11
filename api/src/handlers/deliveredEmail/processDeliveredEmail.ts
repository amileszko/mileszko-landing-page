import { SendEmailCommand, type SESv2Client } from "@aws-sdk/client-sesv2";
import { type SNSEvent } from "aws-lambda";

import { type ContactMessagePayload } from "../../definitions/contactMessage";
import {
  buildDeliveredEmailContent,
  type DeliveredEmailTemplates,
} from "../../emails/deliveredEmail";

interface DeliveredEmailHandlerConfig {
  sesConfigurationSetName: string
  sesSenderEmail: string
  websiteUrl: string
}

interface DeliveredEmailHandlerDeps {
  config: DeliveredEmailHandlerConfig
  ses: Pick<SESv2Client, "send">
  templates: DeliveredEmailTemplates
}

const createDeliveredEmailHandler = (deps: DeliveredEmailHandlerDeps) =>
  async (event: SNSEvent): Promise<void> => {
    for (const record of event.Records) {
      const message = JSON.parse(record.Sns.Message) as ContactMessagePayload;
      const emailContent = buildDeliveredEmailContent(
        message,
        deps.templates,
        deps.config.websiteUrl,
      );

      await deps.ses.send(new SendEmailCommand({
        ConfigurationSetName: deps.config.sesConfigurationSetName,
        Content: {
          Simple: {
            Body: {
              Html: {
                Charset: "UTF-8",
                Data: emailContent.html,
              },
              Text: {
                Charset: "UTF-8",
                Data: emailContent.text,
              },
            },
            Subject: {
              Charset: "UTF-8",
              Data: emailContent.subject,
            },
          },
        },
        Destination: { ToAddresses: [message.email] },
        FromEmailAddress: deps.config.sesSenderEmail,
      }));
    }
  };

export {
  createDeliveredEmailHandler,
  type DeliveredEmailHandlerConfig,
  type DeliveredEmailHandlerDeps,
};
