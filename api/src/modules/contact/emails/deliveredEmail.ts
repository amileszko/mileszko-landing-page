import {
  buildComputedConfigurationSummary,
  type ConfiguratorState,
  ConfiguratorStateSchema,
} from "@mileszko-landing-page/configuration";
import { type ContactMessagePayload } from "@mileszko-landing-page/contact";

import { emailTemplatesService } from "../utils/emailTemplatesService";
import emailCopy from "./i18n/pl.json";
import {
  CONFIGURATOR_LEDGER_PLACEHOLDER,
  renderConfiguratorLedger,
} from "./renderConfiguratorLedger";

interface DeliveredEmailContent {
  html: string
  subject: string
  text: string
}

interface DeliveredEmailTemplates {
  configuratorHtml: string
  configuratorText: string
  standardHtml: string
  standardText: string
}

const injectLedger = (
  template: string,
  content: string,
  format: "HTML" | "text",
): string => {
  if (!template.includes(CONFIGURATOR_LEDGER_PLACEHOLDER)) {
    throw new Error(
      `Configurator ${format} template is missing the ledger placeholder.`,
    );
  }

  return template
    .split(CONFIGURATOR_LEDGER_PLACEHOLDER)
    .join(content);
};

const buildDeliveredEmailContent = (
  message: ContactMessagePayload,
  templates: DeliveredEmailTemplates,
  websiteUrl: string = emailCopy.paths.website,
): DeliveredEmailContent => {
  const parsedConfiguration = message.configuration ?
    ConfiguratorStateSchema.safeParse(message.configuration) :
    undefined;

  if (!parsedConfiguration?.success) {
    return {
      html: templates.standardHtml,
      subject: emailTemplatesService
        .getSubjectFromTemplate(templates.standardHtml),
      text: templates.standardText,
    };
  }

  const summary = buildComputedConfigurationSummary(
    parsedConfiguration.data as unknown as ConfiguratorState,
    websiteUrl,
  );
  const ledger = renderConfiguratorLedger(
    summary,
    websiteUrl,
  );

  return {
    html: injectLedger(
      templates.configuratorHtml,
      ledger.html,
      "HTML",
    ),
    subject: emailTemplatesService
      .getSubjectFromTemplate(templates.configuratorHtml),
    text: injectLedger(
      templates.configuratorText,
      ledger.text,
      "text",
    ),
  };
};

export {
  buildDeliveredEmailContent,
  type DeliveredEmailContent,
  type DeliveredEmailTemplates,
};
