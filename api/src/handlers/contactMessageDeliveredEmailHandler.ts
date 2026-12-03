import {
  SendEmailCommand,
  type SendEmailRequest,
  SESv2Client,
} from "@aws-sdk/client-sesv2";
import { type SNSEvent, type SNSHandler } from "aws-lambda";
import fs from "node:fs";
import path from "node:path";

import { type ContactMessagePayload } from "../definitions/contactMessage";
import {
  buildDeliveredEmailContent,
  type DeliveredEmailTemplates,
} from "../emails/deliveredEmail";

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

const sesClient = new SESv2Client({ region });

const templatesDir = path.join(
  __dirname,
  "templates",
);

const readTemplate = (filename: string): string =>
  fs.readFileSync(
    path.join(
      templatesDir,
      filename,
    ),
    "utf8",
  );

const deliveredEmailTemplates: DeliveredEmailTemplates = {
  configuratorHtml: readTemplate("contact-message-delivered-configurator.html"),
  configuratorText: readTemplate("contact-message-delivered-configurator.txt"),
  standardHtml: readTemplate("contact-message-delivered.html"),
  standardText: readTemplate("contact-message-delivered.txt"),
};

export const handler: SNSHandler = async (event: SNSEvent): Promise<void> => {
  for (const record of event.Records) {
    const message = JSON.parse(record.Sns.Message) as ContactMessagePayload;
    const emailContent = buildDeliveredEmailContent(
      message,
      deliveredEmailTemplates,
      process.env.WEBSITE_URL,
    );

    const emailParams: SendEmailRequest = {
      ConfigurationSetName: sesConfigurationSetName,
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
      FromEmailAddress: sesSenderEmail,
    };

    await sesClient.send(new SendEmailCommand(emailParams));
  }
};
