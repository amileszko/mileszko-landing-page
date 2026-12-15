import { type SNSEvent } from "aws-lambda";
import { describe, expect, it } from "vitest";

import {
  createTestAwsEnvironment,
} from "../../../../../../tests/helpers/awsFakes";
import {
  createNotificationEmailHandler,
  type NotificationEmailHandlerDeps,
} from "./processNotificationEmail";

const SENDER = "kontakt@b2b.mileszko.pl";
const RECIPIENT = "owner@example.com";
const REPLY_TO = "reply@example.com";
const CONFIGURATION_SET = "ses-config";

const templates = {
  html: "<html><head><title>Nowa wiadomość</title></head><body>NOTIFICATION</body></html>",
  text: "NOTIFICATION",
};

const createDeps = (
  environment: ReturnType<typeof createTestAwsEnvironment>,
): NotificationEmailHandlerDeps => ({
  config: {
    recipientEmail: RECIPIENT,
    replyToEmail: REPLY_TO,
    senderEmail: SENDER,
    sesConfigurationSetName: CONFIGURATION_SET,
  },
  ses: environment.clients.ses,
  templates,
});

const buildEvent = (...messages: string[]): SNSEvent => ({
  Records: messages.map((message, index) => ({
    Sns: {
      Message: message,
      MessageId: `sns-${index}`,
    },
  })),
} as unknown as SNSEvent);

describe(
  "processNotificationEmail",
  () => {
    it(
      "does not send anything for an empty SNS batch",
      async () => {
        const environment = createTestAwsEnvironment();
        const handler = createNotificationEmailHandler(createDeps(environment));

        await handler(buildEvent());

        expect(environment.ses.outbox)
          .toEqual([]);
      },
    );

    it(
      "sends the owner notification with configured routing headers",
      async () => {
        const environment = createTestAwsEnvironment();
        const handler = createNotificationEmailHandler(createDeps(environment));

        await handler(buildEvent(JSON.stringify({ email: "buyer@example.com" })));

        expect(environment.ses.outbox)
          .toHaveLength(1);

        const sent = environment.ses.outbox[0];

        expect(sent)
          .toMatchObject({
            ConfigurationSetName: CONFIGURATION_SET,
            Destination: { ToAddresses: [RECIPIENT] },
            FromEmailAddress: SENDER,
            ReplyToAddresses: [REPLY_TO],
          });
        expect(sent.Content?.Simple?.Subject?.Data)
          .toBe("Nowa wiadomość");
        expect(sent.Content?.Simple?.Body?.Html?.Data)
          .toBe(templates.html);
        expect(sent.Content?.Simple?.Body?.Text?.Data)
          .toBe(templates.text);
      },
    );

    it(
      "sends a single owner notification for a multi-record batch",
      async () => {
        const environment = createTestAwsEnvironment();
        const handler = createNotificationEmailHandler(createDeps(environment));

        await handler(buildEvent("{}", "{}", "{}"));

        expect(environment.ses.outbox)
          .toHaveLength(1);
      },
    );

    it(
      "ignores attacker-controlled payload fields in routing headers",
      async () => {
        const environment = createTestAwsEnvironment();
        const handler = createNotificationEmailHandler(createDeps(environment));

        await handler(buildEvent(JSON.stringify({
          email: "attacker@example.com",
          replyTo: "attacker@example.com\r\nBcc: victim@example.com",
          subject: "PHISH-SUBJECT",
        })));

        const sent = environment.ses.outbox[0];

        expect(sent.ReplyToAddresses)
          .toEqual([REPLY_TO]);
        expect(sent.Destination?.ToAddresses)
          .toEqual([RECIPIENT]);
        expect(sent.Content?.Simple?.Subject?.Data)
          .toBe("Nowa wiadomość");
        expect(sent.Content?.Simple?.Body?.Html?.Data)
          .not.toContain("attacker");
      },
    );
  },
);
