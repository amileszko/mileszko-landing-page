import {
  buildComputedConfigurationSummary,
  DEFAULT_CONFIGURATOR_STATES,
} from "@mileszko-landing-page/configuration";
import { type ContactMessagePayload } from "@mileszko-landing-page/contact";
import { describe, expect, it } from "vitest";

import { stripEmailGuards } from "./autoLinkGuard";
import {
  buildDeliveredEmailContent,
  type DeliveredEmailTemplates,
} from "./deliveredEmail";
import { CONFIGURATOR_LEDGER_PLACEHOLDER } from "./renderConfiguratorLedger";

const templates: DeliveredEmailTemplates = {
  configuratorHtml: `<html><head><title>
    Konfigurator subject
  </title></head><body>${CONFIGURATOR_LEDGER_PLACEHOLDER}</body></html>`,
  configuratorText: `Konfigurator\n${CONFIGURATOR_LEDGER_PLACEHOLDER}`,
  standardHtml: "<html><head><title>Standard subject</title></head><body>STANDARD</body></html>",
  standardText: "STANDARD",
};

const standardMessage: ContactMessagePayload = {
  attachmentsKeys: [],
  cooperation: "MVP_APP",
  description: "Opis projektu.",
  email: "buyer@example.com",
  messageId: "message-1",
  nda: "",
  topic: "Nowy projekt",
};

const configuratorMessage: ContactMessagePayload = {
  attachmentsKeys: [],
  configuration: DEFAULT_CONFIGURATOR_STATES.mvp,
  cooperation: "MVP_APP",
  description: "",
  email: "buyer@example.com",
  messageId: "message-2",
  topic: "",
};

describe(
  "buildDeliveredEmailContent",
  () => {
    it(
      "uses the standard template when no configuration is present",
      () => {
        const content = buildDeliveredEmailContent(
          standardMessage,
          templates,
        );

        expect(content.html)
          .toBe(templates.standardHtml);
        expect(content.text)
          .toBe(templates.standardText);
        expect(content.subject)
          .toBe("Standard subject");
      },
    );

    it(
      "injects the server-trusted ledger for a valid configuration",
      () => {
        const summary = buildComputedConfigurationSummary(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "https://mileszko.pl",
        );
        const content = buildDeliveredEmailContent(
          configuratorMessage,
          templates,
        );

        expect(content.subject)
          .toBe("Konfigurator subject");
        expect(content.html)
          .not.toContain(CONFIGURATOR_LEDGER_PLACEHOLDER);
        expect(content.text)
          .not.toContain(CONFIGURATOR_LEDGER_PLACEHOLDER);
        expect(stripEmailGuards(content.html))
          .toContain(summary.moduleTitle);
        expect(stripEmailGuards(content.html))
          .toContain(summary.totalLabel);
        expect(content.text)
          .toContain(summary.totalLabel);
        expect(content.html)
          .toContain("wycena?t=mvp");
      },
    );

    it(
      "uses the configured website origin for the resume link",
      () => {
        const content = buildDeliveredEmailContent(
          configuratorMessage,
          templates,
          "https://staging.mileszko.pl",
        );

        expect(content.text)
          .toContain("https://staging.mileszko.pl/wycena?t=mvp");
        expect(content.html)
          .toContain("https://staging.mileszko.pl/wycena?t=mvp");
      },
    );

    it(
      "renders selected advisory challenges in the receipt",
      () => {
        const content = buildDeliveredEmailContent(
          {
            ...configuratorMessage,
            configuration: {
              ...DEFAULT_CONFIGURATOR_STATES.advisory,
              challenges: [
                "supervision",
                "ai_rodo",
              ],
            },
          },
          templates,
        );

        expect(content.text)
          .toContain("Kontekst: Nadzór nad wykonawcą IT");
        expect(content.text)
          .toContain("Wdrożenie AI i bezpieczeństwo danych");
        expect(content.html)
          .toContain("Nadzór nad wykonawcą IT");
      },
    );

    it(
      "never includes user free text in either body",
      () => {
        const freeText = {
          description: "PHISH-MARKER-DESCRIPTION",
          nda: "PHISH-MARKER-NDA",
          topic: "PHISH-MARKER-TOPIC",
        };

        for (const message of [
          {
            ...configuratorMessage,
            ...freeText,
          },
          {
            ...standardMessage,
            ...freeText,
          },
        ]) {
          const content = buildDeliveredEmailContent(
            message,
            templates,
          );

          for (const marker of Object.values(freeText)) {
            expect(content.html)
              .not.toContain(marker);
            expect(content.text)
              .not.toContain(marker);
          }
        }
      },
    );

    it(
      "falls back to the standard template for an invalid configuration",
      () => {
        const content = buildDeliveredEmailContent(
          {
            ...configuratorMessage,
            configuration: {
              ...DEFAULT_CONFIGURATOR_STATES.mvp,
              scale: "not-a-real-scale",
            },
          },
          templates,
        );

        expect(content.html)
          .toBe(templates.standardHtml);
        expect(content.subject)
          .toBe("Standard subject");
      },
    );

    it(
      "fails loudly when the build-time placeholder is missing",
      () => {
        expect(() => buildDeliveredEmailContent(
          configuratorMessage,
          {
            ...templates,
            configuratorHtml: "<html><body>Brak znacznika</body></html>",
          },
        ))
          .toThrow("Configurator HTML template is missing the ledger placeholder.");
      },
    );
  },
);
