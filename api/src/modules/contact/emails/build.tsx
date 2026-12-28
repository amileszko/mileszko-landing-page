import { render } from "@react-email/render";
import { type HtmlToTextOptions } from "html-to-text";
import fs from "node:fs";
import path from "node:path";
import { type ReactElement } from "react";

import { stripEmailGuards } from "./autoLinkGuard";
import { emailI18n } from "./i18n/config";
import {
  ContactMessageDeliveredConfiguratorEmail,
} from "./messages/ContactMessageDeliveredConfiguratorEmail";
import {
  ContactMessageDeliveredEmail,
} from "./messages/ContactMessageDeliveredEmail";
import {
  ContactMessageNotificationEmail,
} from "./messages/ContactMessageNotificationEmail";
import { CONFIGURATOR_LEDGER_PLACEHOLDER } from "./renderConfiguratorLedger";

interface EmailBuild {
  component: ReactElement
  directory: string
  name: string
  requiredPlaceholder?: string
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
    component: (
      <ContactMessageDeliveredConfiguratorEmail
        ledgerPlaceholder={CONFIGURATOR_LEDGER_PLACEHOLDER}
      />
    ),
    directory: "dist/contactMessageDeliveredEmailHandler/templates",
    name: "contact-message-delivered-configurator",
    requiredPlaceholder: CONFIGURATOR_LEDGER_PLACEHOLDER,
    title: emailI18n.t("deliveredConfigurator.plainTextTitle"),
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
  requiredPlaceholder,
  title,
}: EmailBuild) => {
  const html = await render(
    component,
    { pretty: true },
  );
  const text = stripEmailGuards(
    (await render(
      component,
      {
        htmlToTextOptions: plainTextOptions,
        plainText: true,
      },
    ))
      .replaceAll(/\n{3,}/g, "\n\n"),
  );

  if (
    requiredPlaceholder &&
    (!html.includes(requiredPlaceholder) || !text.includes(requiredPlaceholder))
  ) {
    throw new Error(
      `Email template "${name}" is missing the required placeholder "${requiredPlaceholder}".`,
    );
  }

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
