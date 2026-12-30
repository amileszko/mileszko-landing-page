import { beforeAll, describe, expect, it } from "vitest";

import i18next, { initI18next } from "../../i18n/config";
import {
  buildMessageMetadataFields,
  type InboxMessage,
  type MessageCopy,
} from "./messageMetadata";

const translate: MessageCopy = (
  key,
  options,
) => options === undefined ?
  i18next.t(key) :
  i18next.t(
    key,
    options,
  );

const message = (
  overrides: Partial<InboxMessage> = {},
): InboxMessage => ({
  Direction: "inbound",
  From: "from@example.com",
  MessageId: "message-1",
  ReceivedAt: "2026-12-09T10:00:00.000Z",
  Subject: "Temat",
  Text: "Treść",
  To: "to@example.com",
  ...overrides,
});

const labelsOf = (fields: { label: string }[]) =>
  fields.map(field => field.label);

describe(
  "buildMessageMetadataFields",
  () => {
    beforeAll(async () => {
      await initI18next();
    });

    it(
      "lists direction, addresses, subject and date",
      () => {
        const fields = buildMessageMetadataFields(
          message({}),
          translate,
        );

        expect(labelsOf(fields))
          .toEqual([
            "Kierunek",
            "Od",
            "Do",
            "Temat",
            "Data",
          ]);
        expect(fields.map(field => field.value))
          .toEqual([
            "Odebrana",
            "from@example.com",
            "to@example.com",
            "Temat",
            formatDateValue(),
          ]);
      },
    );

    it(
      "uses a legacy cooperation, referral source and nda when metadata is absent",
      () => {
        const fields = buildMessageMetadataFields(
          message({
            Cooperation: "MVP",
            Nda: "NDA-1",
            ReferralSource: "LINKEDIN",
          }),
          translate,
        );

        expect(labelsOf(fields))
          .toEqual([
            "Kierunek",
            "Od",
            "Do",
            "Temat",
            "Model współpracy",
            "Źródło kontaktu",
            "Dane do NDA",
            "Data",
          ]);
        expect(fields[4]?.value)
          .toBe("MVP Sprint");
        expect(fields[5]?.value)
          .toBe("LinkedIn");
        expect(fields[6]?.value)
          .toBe("NDA-1");
      },
    );

    it(
      "prefers metadata referral source and falls back to raw unknown values",
      () => {
        const translated = buildMessageMetadataFields(
          message({
            Metadata: { referralSource: "AI_ASSISTANT" },
            ReferralSource: "LINKEDIN",
          }),
          translate,
        );

        expect(translated.find(
          field => field.label === "Źródło kontaktu",
        )?.value)
          .toBe("Asystent AI (ChatGPT / Perplexity / Claude)");

        const unknown = buildMessageMetadataFields(
          message({
            Metadata: { referralSource: "CUSTOM_CHANNEL" },
          }),
          (
            key,
            options,
          ) => options?.defaultValue ?? key,
        );

        expect(unknown.find(
          field => field.label === "message:referralSourceLabel",
        )?.value)
          .toBe("CUSTOM_CHANNEL");
      },
    );

    it(
      "shows an unknown cooperation value unchanged",
      () => {
        const fields = buildMessageMetadataFields(
          message({
            Metadata: { cooperation: "NOT_A_REAL_TYPE" },
          }),
          translate,
        );
        const cooperation = fields.find(
          field => field.label === "Model współpracy",
        );

        expect(cooperation?.value)
          .toBe("NOT_A_REAL_TYPE");
      },
    );

    it(
      "asks for the raw cooperation value when the label is missing",
      () => {
        const fields = buildMessageMetadataFields(
          message({
            Metadata: { cooperation: "NOT_A_REAL_TYPE" },
          }),
          (
            key,
            options,
          ) => options?.defaultValue ?? key,
        );
        const cooperation = fields.find(
          field => field.label === "message:cooperationLabel",
        );

        expect(cooperation?.value)
          .toBe("NOT_A_REAL_TYPE");
      },
    );

    it(
      "adds quarantine and the auth verdict only when they are present",
      () => {
        const plain = buildMessageMetadataFields(
          message({}),
          translate,
        );
        const flagged = buildMessageMetadataFields(
          message({
            AuthVerdict: {
              dkim: "pass",
              dmarc: "fail",
              spf: "fail",
            },
            Quarantined: true,
          }),
          translate,
        );

        expect(labelsOf(plain))
          .not
          .toContain("Kwarantanna");
        expect(labelsOf(plain))
          .not
          .toContain("Weryfikacja nadawcy");
        expect(labelsOf(flagged))
          .toEqual([
            "Kierunek",
            "Od",
            "Do",
            "Temat",
            "Kwarantanna",
            "Weryfikacja nadawcy",
            "Data",
          ]);
        expect(flagged.find(
          field => field.label === "Kwarantanna",
        )?.value)
          .toContain("Wiadomość oznaczona jako podejrzana");
        expect(flagged.find(
          field => field.label === "Weryfikacja nadawcy",
        )?.value)
          .toBe("DKIM: pass · DMARC: fail · SPF: fail");
      },
    );

    it(
      "skips auth mechanisms that have no value",
      () => {
        const fields = buildMessageMetadataFields(
          message({
            AuthVerdict: {
              dkim: undefined,
              spf: "fail",
            },
          }),
          translate,
        );

        expect(fields.find(
          field => field.label === "Weryfikacja nadawcy",
        )?.value)
          .toBe("SPF: fail");
      },
    );

    it(
      "skips an empty auth verdict row",
      () => {
        const fields = buildMessageMetadataFields(
          message({ AuthVerdict: {} }),
          translate,
        );

        expect(labelsOf(fields))
          .not
          .toContain("Weryfikacja nadawcy");
      },
    );

    it(
      "labels an outbound message as sent",
      () => {
        const fields = buildMessageMetadataFields(
          message({ Direction: "outbound" }),
          translate,
        );

        expect(fields[0]?.value)
          .toBe("Wysłana");
      },
    );

    it(
      "prefers metadata cooperation over the legacy field",
      () => {
        const fields = buildMessageMetadataFields(
          message({
            Cooperation: "MVP",
            Metadata: { cooperation: "OTHER" },
          }),
          translate,
        );
        const cooperation = fields.find(
          field => field.label === "Model współpracy",
        );

        expect(cooperation?.value)
          .toBe("Inny / jeszcze nie wiem");
      },
    );

    it(
      "uses the empty-subject label",
      () => {
        const fields = buildMessageMetadataFields(
          message({ Subject: "" }),
          translate,
        );

        expect(fields.find(field => field.label === "Temat")?.value)
          .toBe("(bez tematu)");
      },
    );
  },
);

const formatDateValue = () =>
  new Date("2026-12-09T10:00:00.000Z")
    .toLocaleString("pl-PL");
