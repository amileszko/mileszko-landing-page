import { describe, expect, it } from "vitest";

import { DEFAULT_CONFIGURATOR_STATES } from "../configurator";
import {
  MAX_ATTACHMENTS,
  MAX_CONFIGURATION_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_TOPIC_LENGTH,
} from "../constants/contact";
import { PUBLIC_VALIDATION_ERROR_CODES } from "../constants/contactErrorCodes";
import { ContactMessageRequestSchema } from "./contactMessage";

const validRequest = {
  attachments: [],
  cooperation: "MVP_APP",
  description: "Krótki opis projektu.",
  email: "test@example.com",
  nda: "",
  topic: "Nowy projekt",
};

const validConfiguration = JSON.stringify(DEFAULT_CONFIGURATOR_STATES.mvp);

const configuratorRequest = {
  attachments: [],
  configuration: validConfiguration,
  cooperation: "MVP_APP",
  email: "test@example.com",
};

describe(
  "ContactMessageRequestSchema",
  () => {
    it(
      "accepts a valid standard request",
      () => {
        expect(ContactMessageRequestSchema.safeParse(validRequest).success)
          .toBe(true);
      },
    );

    it(
      "accepts a configurator request without topic or description",
      () => {
        const parsed = ContactMessageRequestSchema.safeParse(
          configuratorRequest,
        );

        expect(parsed.success)
          .toBe(true);

        if (parsed.success) {
          expect(parsed.data.configuration)
            .toEqual(DEFAULT_CONFIGURATOR_STATES.mvp);
        }
      },
    );

    it(
      "accepts a configuration together with a custom topic and description",
      () => {
        const parsed = ContactMessageRequestSchema.safeParse({
          ...configuratorRequest,
          description: "Dodatkowy kontekst do konfiguracji.",
          topic: "Wycena portalu B2B",
        });

        expect(parsed.success)
          .toBe(true);

        if (parsed.success) {
          expect(parsed.data.configuration)
            .toEqual(DEFAULT_CONFIGURATOR_STATES.mvp);
          expect(parsed.data.topic)
            .toBe("Wycena portalu B2B");
          expect(parsed.data.description)
            .toBe("Dodatkowy kontekst do konfiguracji.");
        }
      },
    );

    it(
      "accepts an omitted optional NDA field",
      () => {
        const requestWithoutNda = {
          attachments: [],
          cooperation: "MVP_APP",
          description: "Krótki opis projektu.",
          email: "test@example.com",
          topic: "Nowy projekt",
        };

        expect(ContactMessageRequestSchema.safeParse(requestWithoutNda).success)
          .toBe(true);
      },
    );

    it(
      "rejects an invalid email",
      () => {
        const result = ContactMessageRequestSchema.safeParse({
          ...validRequest,
          email: "not-an-email",
        });

        expect(result.success)
          .toBe(false);
      },
    );

    it(
      "requires topic and description for the standard brief mode",
      () => {
        for (const request of [
          {
            ...validRequest,
            topic: "",
          },
          {
            ...validRequest,
            topic: " ".repeat(3),
          },
          {
            ...validRequest,
            description: "",
          },
          {
            ...validRequest,
            description: " ".repeat(3),
          },
        ]) {
          expect(ContactMessageRequestSchema.safeParse(request).success)
            .toBe(false);
        }
      },
    );

    it(
      "rejects malformed, unknown-key or out-of-set configurations",
      () => {
        for (const configuration of [
          "{not-json",
          JSON.stringify({
            ...DEFAULT_CONFIGURATOR_STATES.mvp,
            extra: true,
          }),
          JSON.stringify({
            ...DEFAULT_CONFIGURATOR_STATES.mvp,
            scale: "enterprise",
          }),
        ]) {
          expect(ContactMessageRequestSchema.safeParse({
            ...configuratorRequest,
            configuration,
          }).success)
            .toBe(false);
        }
      },
    );

    it(
      `rejects a configuration longer than ${MAX_CONFIGURATION_LENGTH} characters`,
      () => {
        expect(ContactMessageRequestSchema.safeParse({
          ...configuratorRequest,
          configuration: "a".repeat(MAX_CONFIGURATION_LENGTH + 1),
        }).success)
          .toBe(false);
      },
    );

    it(
      "rejects an unknown cooperation type",
      () => {
        const result = ContactMessageRequestSchema.safeParse({
          ...validRequest,
          cooperation: "UNKNOWN",
        });

        expect(result.success)
          .toBe(false);
      },
    );

    it(
      `rejects a topic longer than ${MAX_TOPIC_LENGTH} characters`,
      () => {
        const result = ContactMessageRequestSchema.safeParse({
          ...validRequest,
          topic: "a".repeat(MAX_TOPIC_LENGTH + 1),
        });

        expect(result.success)
          .toBe(false);
      },
    );

    it(
      `rejects a description longer than ${MAX_DESCRIPTION_LENGTH} characters`,
      () => {
        const result = ContactMessageRequestSchema.safeParse({
          ...validRequest,
          description: "a".repeat(MAX_DESCRIPTION_LENGTH + 1),
        });

        expect(result.success)
          .toBe(false);
      },
    );

    it(
      "accepts File instances in the attachments array",
      () => {
        const result = ContactMessageRequestSchema.safeParse({
          ...validRequest,
          attachments: [
            new File(
              ["content"],
              "cv.pdf",
              { type: "application/pdf" },
            ),
          ],
        });

        expect(result.success)
          .toBe(true);
      },
    );

    it(
      `rejects more than ${MAX_ATTACHMENTS} attachments`,
      () => {
        const attachment = new File(
          ["content"],
          "cv.pdf",
          { type: "application/pdf" },
        );
        const result = ContactMessageRequestSchema.safeParse({
          ...validRequest,
          attachments: Array.from(
            { length: MAX_ATTACHMENTS + 1 },
            () => attachment,
          ),
        });

        expect(result.success)
          .toBe(false);
      },
    );

    it(
      `rejects an email longer than ${MAX_EMAIL_LENGTH} characters`,
      () => {
        const result = ContactMessageRequestSchema.safeParse({
          ...validRequest,
          email: `${"a".repeat(MAX_EMAIL_LENGTH - 11)}@example.com`,
        });

        expect(result.success)
          .toBe(false);
      },
    );

    it(
      "defines a known public error code for every field",
      () => {
        const fields = [
          ContactMessageRequestSchema.shape.attachments,
          ContactMessageRequestSchema.shape.configuration,
          ContactMessageRequestSchema.shape.cooperation,
          ContactMessageRequestSchema.shape.description,
          ContactMessageRequestSchema.shape.email,
          ContactMessageRequestSchema.shape.nda,
          ContactMessageRequestSchema.shape.topic,
        ];

        for (const field of fields) {
          expect(PUBLIC_VALIDATION_ERROR_CODES)
            .toContain(field.meta()?.errorCode);
        }
      },
    );
  },
);
