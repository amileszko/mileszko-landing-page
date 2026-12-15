import { SESv2Client } from "@aws-sdk/client-sesv2";
import fs from "node:fs";
import path from "node:path";

import { createLazyHandler, requireEnv } from "../../../../shared/lambda";
import { type DeliveredEmailTemplates } from "../../emails/deliveredEmail";
import { createDeliveredEmailHandler } from "./processDeliveredEmail";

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
  const templates: DeliveredEmailTemplates = {
    configuratorHtml: readTemplate("contact-message-delivered-configurator.html"),
    configuratorText: readTemplate("contact-message-delivered-configurator.txt"),
    standardHtml: readTemplate("contact-message-delivered.html"),
    standardText: readTemplate("contact-message-delivered.txt"),
  };

  return createDeliveredEmailHandler({
    config: {
      sesConfigurationSetName: requireEnv("SES_CONFIGURATION_SET_NAME"),
      sesSenderEmail: requireEnv("SES_SENDER_EMAIL"),
      websiteUrl: requireEnv("WEBSITE_URL"),
    },
    ses: new SESv2Client({ region }),
    templates,
  });
});

export { handler };
