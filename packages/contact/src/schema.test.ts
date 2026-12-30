import {
  DEFAULT_CONFIGURATOR_STATES,
} from "@mileszko-landing-page/configuration";
import { describe, expect, it } from "vitest";

import { InternalErrorSchema, InvalidInputErrorSchema } from "./errors";
import {
  MAX_CONFIGURATION_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_NDA_LENGTH,
  MAX_TOPIC_LENGTH,
} from "./limits";
import { ReferralSource } from "./referralSource";
import {
  ContactMessageRequestSchema,
  ContactMessageResponseSchema,
} from "./schema";
import { MAX_ATTACHMENTS } from "./storage";
import { PUBLIC_VALIDATION_ERROR_CODES } from "./validation";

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
      "accepts an optional referral source and rejects an unknown one",
      () => {
        const valid = ContactMessageRequestSchema.safeParse({
          ...validRequest,
          referralSource: ReferralSource.AI_ASSISTANT,
        });

        expect(valid.success)
          .toBe(true);

        if (valid.success) {
          expect(valid.data.referralSource)
            .toBe(ReferralSource.AI_ASSISTANT);
        }

        const invalid = ContactMessageRequestSchema.safeParse({
          ...validRequest,
          referralSource: "UNKNOWN_SOURCE",
        });

        expect(invalid.success)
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
          ContactMessageRequestSchema.shape.referralSource,
          ContactMessageRequestSchema.shape.topic,
        ];

        for (const field of fields) {
          expect(PUBLIC_VALIDATION_ERROR_CODES)
            .toContain(field.meta()?.errorCode);
        }
      },
    );

    it(
      "returns the exact field error messages and paths",
      () => {
        const tooManyAttachments = new File(
          ["content"],
          "cv.pdf",
          { type: "application/pdf" },
        );
        const cases: {
          expected: {
            message: string
            path: (number | string)[]
          }
          request: unknown
        }[] = [
          {
            expected: {
              message: "Invalid configuration.",
              path: ["configuration"],
            },
            request: {
              ...configuratorRequest,
              configuration: "{not-json",
            },
          },
          {
            expected: {
              message: "Configuration is too long.",
              path: ["configuration"],
            },
            request: {
              ...configuratorRequest,
              configuration: "a".repeat(MAX_CONFIGURATION_LENGTH + 1),
            },
          },
          {
            expected: {
              message: `Maximum ${MAX_ATTACHMENTS} files allowed.`,
              path: ["attachments"],
            },
            request: {
              ...validRequest,
              attachments: Array.from(
                { length: MAX_ATTACHMENTS + 1 },
                () => tooManyAttachments,
              ),
            },
          },
          {
            expected: {
              message: "Cooperation type is required.",
              path: ["cooperation"],
            },
            request: {
              ...validRequest,
              cooperation: undefined,
            },
          },
          {
            expected: {
              message: "Description is too long.",
              path: ["description"],
            },
            request: {
              ...validRequest,
              description: "a".repeat(MAX_DESCRIPTION_LENGTH + 1),
            },
          },
          {
            expected: {
              message: "Invalid email format.",
              path: ["email"],
            },
            request: {
              ...validRequest,
              email: "not-an-email",
            },
          },
          {
            expected: {
              message: "Email is required.",
              path: ["email"],
            },
            request: {
              ...validRequest,
              email: "",
            },
          },
          {
            expected: {
              message: "Email is too long.",
              path: ["email"],
            },
            request: {
              ...validRequest,
              email: `${"a".repeat(MAX_EMAIL_LENGTH - 11)}@example.com`,
            },
          },
          {
            expected: {
              message: "NDA is too long.",
              path: ["nda"],
            },
            request: {
              ...validRequest,
              nda: "a".repeat(MAX_NDA_LENGTH + 1),
            },
          },
          {
            expected: {
              message: "Topic is too long.",
              path: ["topic"],
            },
            request: {
              ...validRequest,
              topic: "a".repeat(MAX_TOPIC_LENGTH + 1),
            },
          },
          {
            expected: {
              message: "Topic is required.",
              path: ["topic"],
            },
            request: {
              ...validRequest,
              topic: " ".repeat(3),
            },
          },
          {
            expected: {
              message: "Description is required.",
              path: ["description"],
            },
            request: {
              ...validRequest,
              description: " ".repeat(3),
            },
          },
        ];

        for (const testCase of cases) {
          const result = ContactMessageRequestSchema.safeParse(
            testCase.request,
          );

          expect(result.success)
            .toBe(false);

          if (!result.success) {
            expect(result.error.issues[0].message)
              .toBe(testCase.expected.message);
            expect(result.error.issues[0].path)
              .toEqual(testCase.expected.path);
          }
        }
      },
    );

    it(
      "exposes stable schema metadata for validation errors",
      () => {
        const shape = ContactMessageRequestSchema.shape;

        expect(shape.attachments.meta())
          .toEqual({
            details: { maxAttachments: MAX_ATTACHMENTS },
            errorCode: "INVALID_ATTACHMENTS",
          });
        expect(shape.configuration.meta())
          .toEqual({
            details: { maxLength: MAX_CONFIGURATION_LENGTH },
            errorCode: "INVALID_CONFIGURATION",
          });
        expect(shape.cooperation.meta())
          .toHaveProperty("errorCode", "INVALID_COOPERATION");
        expect(shape.description.meta())
          .toEqual({
            details: { maxLength: MAX_DESCRIPTION_LENGTH },
            errorCode: "INVALID_DESCRIPTION",
          });
        expect(shape.email.meta())
          .toEqual({
            details: { maxLength: MAX_EMAIL_LENGTH },
            errorCode: "INVALID_EMAIL",
          });
        expect(shape.nda.meta())
          .toEqual({
            details: { maxLength: MAX_NDA_LENGTH },
            errorCode: "INVALID_NDA",
          });
        expect(shape.referralSource.meta())
          .toEqual({
            details: { allowedValues: Object.values(ReferralSource) },
            errorCode: "INVALID_REFERRAL_SOURCE",
          });
        expect(shape.topic.meta())
          .toEqual({
            details: { maxLength: MAX_TOPIC_LENGTH },
            errorCode: "INVALID_TOPIC",
          });
      },
    );

    it(
      "validates the delivery response shape",
      () => {
        expect(ContactMessageResponseSchema.safeParse({
          messageDelivered: true,
        }).success)
          .toBe(true);
        expect(ContactMessageResponseSchema.safeParse({}).success)
          .toBe(false);
        expect(ContactMessageResponseSchema.safeParse({ messageDelivered: "yes" }).success)
          .toBe(false);
      },
    );
  },
);

describe(
  "contact API error schemas",
  () => {
    it(
      "accepts a public validation error payload",
      () => {
        expect(InvalidInputErrorSchema.safeParse({
          code: "INVALID_EMAIL",
          details: { field: "email" },
          message: "Invalid email format.",
          requestId: "req-1",
        }).success)
          .toBe(true);
        expect(InvalidInputErrorSchema.safeParse({
          code: "INVALID_EMAIL",
          message: "Invalid email format.",
          requestId: "req-1",
        }).success)
          .toBe(true);
      },
    );

    it(
      "rejects unknown validation error codes and internal error drift",
      () => {
        expect(InvalidInputErrorSchema.safeParse({
          code: "UNKNOWN_CODE",
          message: "Nope.",
          requestId: "req-1",
        }).success)
          .toBe(false);
        expect(InternalErrorSchema.safeParse({
          code: "INTERNAL_ERROR",
          message: "Internal error.",
          requestId: "req-1",
        }).success)
          .toBe(true);
        expect(InternalErrorSchema.safeParse({
          code: "INTERNAL_ERROR",
          message: "Other error.",
          requestId: "req-1",
        }).success)
          .toBe(false);
      },
    );
  },
);
