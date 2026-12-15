import { SESv2Client } from "@aws-sdk/client-sesv2";
import fs from "node:fs";
import path from "node:path";

import { createLazyHandler, requireEnv } from "../../../../shared/lambda";
import {
  createNotificationEmailHandler,
  type NotificationEmailTemplates,
} from "./processNotificationEmail";

const readTemplate = (filename: string): string =>
  fs.readFileSync(
    path.join(
      import.meta.dirname,
      "templates",
      filename,
    ),
    "utf8",
  );

const handler = createLazyHandler(() => {
  const region = requireEnv("AWS_REGION");
  const templates: NotificationEmailTemplates = {
    html: readTemplate("contact-message-notification.html"),
    text: readTemplate("contact-message-notification.txt"),
  };

  return createNotificationEmailHandler({
    config: {
      recipientEmail: requireEnv("SES_RECIPIENT_EMAIL"),
      replyToEmail: requireEnv("SES_REPLY_TO_EMAIL"),
      senderEmail: requireEnv("SES_SENDER_EMAIL"),
      sesConfigurationSetName: requireEnv("SES_CONFIGURATION_SET_NAME"),
    },
    ses: new SESv2Client({ region }),
    templates,
  });
});

export { handler };
