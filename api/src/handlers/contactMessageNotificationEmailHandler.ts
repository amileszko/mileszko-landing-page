import {
  SendEmailCommand,
  type SendEmailRequest,
  SESv2Client,
} from "@aws-sdk/client-sesv2";
import { type SNSEvent, type SNSHandler } from "aws-lambda";
import fs from "node:fs";
import path from "node:path";

import { emailTemplatesService } from "../utils/emailTemplatesService";

const region =
  process.env.AWS_REGION ??
  (() => {
    throw new Error("AWS_REGION is not set");
  })();
const sesConfigurationSetName =
  process.env.SES_CONFIGURATION_SET_NAME ??
  (() => {
    throw new Error("SES_CONFIGURATION_SET_NAME is not set");
  })();
const sesSenderEmail =
  process.env.SES_SENDER_EMAIL ??
  (() => {
    throw new Error("SES_SENDER_EMAIL is not set");
  })();
const sesRecipientEmail =
  process.env.SES_RECIPIENT_EMAIL ??
  (() => {
    throw new Error("SES_RECIPIENT_EMAIL is not set");
  })();
const sesReplyToEmail =
  process.env.SES_REPLY_TO_EMAIL ??
  (() => {
    throw new Error("SES_REPLY_TO_EMAIL is not set");
  })();

const sesClient = new SESv2Client({ region });

const templatesDir = path.join(
  __dirname,
  "templates",
);

const contactMessageNotificationHtmlTemplate = fs.readFileSync(
  path.join(
    templatesDir,
    "contact-message-notification.html",
  ),
  "utf-8",
);

const contactMessageNotificationTextTemplate = fs.readFileSync(
  path.join(
    templatesDir,
    "contact-message-notification.txt",
  ),
  "utf-8",
);

export const handler: SNSHandler = async (event: SNSEvent): Promise<void> => {
  if (event.Records.length === 0) {
    return;
  }

  const emailSubject = emailTemplatesService
    .getSubjectFromTemplate(contactMessageNotificationHtmlTemplate);
  const emailParams: SendEmailRequest = {
    ConfigurationSetName: sesConfigurationSetName,
    Content: {
      Simple: {
        Body: {
          Html: {
            Charset: "UTF-8",
            Data: contactMessageNotificationHtmlTemplate,
          },
          Text: {
            Charset: "UTF-8",
            Data: contactMessageNotificationTextTemplate,
          },
        },
        Subject: {
          Charset: "UTF-8",
          Data: emailSubject,
        },
      },
    },
    Destination: { ToAddresses: [sesRecipientEmail] },
    FromEmailAddress: sesSenderEmail,
    ReplyToAddresses: [sesReplyToEmail],
  };

  await sesClient.send(new SendEmailCommand(emailParams));
};
