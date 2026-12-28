import {
  buildComputedConfigurationSummary,
  DEFAULT_CONFIGURATOR_STATES,
} from "@mileszko-landing-page/configuration";
import { type ContactMessagePayload } from "@mileszko-landing-page/contact";
import { type SNSEvent } from "aws-lambda";
import { describe, expect, it } from "vitest";

import {
  createTestAwsEnvironment,
} from "../../../../../../tests/helpers/awsFakes";
import { stripEmailGuards } from "../../emails/autoLinkGuard";
import { type DeliveredEmailTemplates } from "../../emails/deliveredEmail";
import {
  CONFIGURATOR_LEDGER_PLACEHOLDER,
} from "../../emails/renderConfiguratorLedger";
import {
  createDeliveredEmailHandler,
  type DeliveredEmailHandlerDeps,
} from "./processDeliveredEmail";

const SENDER = "kontakt@b2b.mileszko.pl";
const CONFIGURATION_SET = "ses-config";
const WEBSITE_URL = "https://mileszko.pl";

const templates: DeliveredEmailTemplates = {
  configuratorHtml:
    "<html><head><title>Konfigurator subject</title></head>" +
    `<body>${CONFIGURATOR_LEDGER_PLACEHOLDER}</body></html>`,
  configuratorText: `Konfigurator\n${CONFIGURATOR_LEDGER_PLACEHOLDER}`,
  standardHtml:
    "<html><head><title>Standard subject</title></head><body>STANDARD</body></html>",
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

const createDeps = (
  environment: ReturnType<typeof createTestAwsEnvironment>,
  overrides: Partial<DeliveredEmailHandlerDeps> = {},
): DeliveredEmailHandlerDeps => ({
  config: {
    sesConfigurationSetName: CONFIGURATION_SET,
    sesSenderEmail: SENDER,
    websiteUrl: WEBSITE_URL,
  },
  ses: environment.clients.ses,
  templates,
  ...overrides,
});

const buildEvent = (...messages: ContactMessagePayload[]): SNSEvent => ({
  Records: messages.map((message, index) => ({
    Sns: {
      Message: JSON.stringify(message),
      MessageId: `sns-${index}`,
    },
  })),
} as unknown as SNSEvent);

describe(
  "processDeliveredEmail",
  () => {
    it(
      "sends the standard confirmation for a message without configuration",
      async () => {
        const environment = createTestAwsEnvironment();
        const handler = createDeliveredEmailHandler(createDeps(environment));

        await handler(buildEvent(standardMessage));

        expect(environment.ses.outbox)
          .toHaveLength(1);

        const sent = environment.ses.outbox[0];

        expect(sent)
          .toMatchObject({
            ConfigurationSetName: CONFIGURATION_SET,
            Destination: { ToAddresses: [standardMessage.email] },
            FromEmailAddress: SENDER,
          });
        expect(sent.Content?.Simple?.Subject?.Data)
          .toBe("Standard subject");
        expect(sent.Content?.Simple?.Body?.Html?.Data)
          .toBe(templates.standardHtml);
        expect(sent.Content?.Simple?.Body?.Text?.Data)
          .toBe(templates.standardText);
      },
    );

    it(
      "injects the server-trusted ledger for a configurator message",
      async () => {
        const environment = createTestAwsEnvironment();
        const handler = createDeliveredEmailHandler(createDeps(environment));
        const summary = buildComputedConfigurationSummary(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          WEBSITE_URL,
        );

        await handler(buildEvent(configuratorMessage));

        const sent = environment.ses.outbox[0];
        const html = sent.Content?.Simple?.Body?.Html?.Data ?? "";
        const text = sent.Content?.Simple?.Body?.Text?.Data ?? "";

        expect(sent.Content?.Simple?.Subject?.Data)
          .toBe("Konfigurator subject");
        expect(html)
          .not.toContain(CONFIGURATOR_LEDGER_PLACEHOLDER);
        expect(text)
          .not.toContain(CONFIGURATOR_LEDGER_PLACEHOLDER);
        expect(stripEmailGuards(html))
          .toContain(summary.totalLabel);
        expect(text)
          .toContain(summary.totalLabel);
      },
    );

    it(
      "sends one email per SNS record in order",
      async () => {
        const environment = createTestAwsEnvironment();
        const handler = createDeliveredEmailHandler(createDeps(environment));

        await handler(buildEvent(
          standardMessage,
          {
            ...standardMessage,
            email: "second@example.com",
            messageId: "message-2",
          },
        ));

        expect(environment.ses.outbox)
          .toHaveLength(2);
        expect(environment.ses.outbox.map(sent =>
          sent.Destination?.ToAddresses?.[0]))
          .toEqual([
            standardMessage.email,
            "second@example.com",
          ]);
      },
    );

    it(
      "never echoes attacker-controlled free text into the email",
      async () => {
        const environment = createTestAwsEnvironment();
        const handler = createDeliveredEmailHandler(createDeps(environment));
        const message = {
          ...configuratorMessage,
          description: "PHISH-DESCRIPTION",
          nda: "PHISH-NDA",
          topic: "PHISH-TOPIC",
        };

        await handler(buildEvent(message));

        const sent = environment.ses.outbox[0];
        const html = sent.Content?.Simple?.Body?.Html?.Data ?? "";
        const text = sent.Content?.Simple?.Body?.Text?.Data ?? "";

        for (const marker of [
          "PHISH-DESCRIPTION",
          "PHISH-NDA",
          "PHISH-TOPIC",
        ]) {
          expect(html)
            .not.toContain(marker);
          expect(text)
            .not.toContain(marker);
        }
      },
    );

    it(
      "rejects an unsafe configurator resume origin before sending",
      async () => {
        const environment = createTestAwsEnvironment();
        const handler = createDeliveredEmailHandler(createDeps(
          environment,
          {
            config: {
              sesConfigurationSetName: CONFIGURATION_SET,
              sesSenderEmail: SENDER,
              // eslint-disable-next-line unicorn/prefer-https -- intentionally unsafe origin
              websiteUrl: "http://mileszko.pl",
            },
          },
        ));

        await expect(handler(buildEvent(configuratorMessage)))
          .rejects
          .toThrow("Unsafe configurator resume URL.");
        expect(environment.ses.outbox)
          .toEqual([]);
      },
    );

    it(
      "surfaces malformed SNS records for DLQ retry",
      async () => {
        const environment = createTestAwsEnvironment();
        const handler = createDeliveredEmailHandler(createDeps(environment));
        const event = {
          Records: [
            {
              Sns: {
                Message: JSON.stringify(standardMessage),
                MessageId: "sns-1",
              },
            },
            {
              Sns: {
                Message: "{not-json",
                MessageId: "sns-2",
              },
            },
          ],
        } as unknown as SNSEvent;

        await expect(handler(event))
          .rejects
          .toThrow();
        expect(environment.ses.outbox)
          .toHaveLength(1);
      },
    );
  },
);
