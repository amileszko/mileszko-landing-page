import { render } from "@react-email/render";
import { type HtmlToTextOptions } from "html-to-text";
import fs from "node:fs";
import path from "node:path";
import { type ReactElement } from "react";

import { emailI18n } from "./i18n/config";
import {
  ContactMessageDeliveredEmail,
} from "./messages/ContactMessageDeliveredEmail";
import {
  ContactMessageNotificationEmail,
} from "./messages/ContactMessageNotificationEmail";

interface EmailBuild {
  component: ReactElement
  directory: string
  name: string
  title: string
}

const emails: EmailBuild[] = [
  {
    component: <ContactMessageDeliveredEmail />,
    directory: "dist/contactMessageDeliveredEmailHandler/templates",
    name: "contact-message-delivered",
    title: emailI18n.t("delivered.plainTextTitle"),
  },
  {
    component: <ContactMessageNotificationEmail />,
    directory: "dist/contactMessageNotificationEmailHandler/templates",
    name: "contact-message-notification",
    title: emailI18n.t("notification.plainTextTitle"),
  },
];

const plainTextOptions = {
  selectors: [
    { options: { uppercase: false }, selector: "h1" },
    { options: { uppercase: false }, selector: "h2" },
    { options: { uppercase: false }, selector: "h3" },
    { options: { uppercase: false }, selector: "h4" },
    {
      options: {
        hideLinkHrefIfSameAsText: true,
        leadingLineBreaks: 1,
        linkBrackets: false,
        trailingLineBreaks: 1,
      },
      selector: "a",
    },
  ],
} satisfies HtmlToTextOptions;

const buildEmail = async ({
  component,
  directory,
  name,
  title,
}: EmailBuild) => {
  const html = await render(
    component,
    { pretty: true },
  );
  const text = await render(
    component,
    {
      htmlToTextOptions: plainTextOptions,
      plainText: true,
    },
  );

  await fs.promises.mkdir(
    directory,
    { recursive: true },
  );
  await Promise.all([
    fs.promises.writeFile(
      path.join(
        directory,
        `${name}.html`,
      ),
      html,
    ),
    fs.promises.writeFile(
      path.join(
        directory,
        `${name}.txt`,
      ),
      `${title}\n\n${text}`,
    ),
  ]);
};

await Promise.all(emails.map(email => buildEmail(email)));

console.log(`Built ${emails.length} email templates.`);
