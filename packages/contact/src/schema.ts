import {
  type ConfiguratorState,
  ConfiguratorStateSchema,
} from "@mileszko-landing-page/configuration";

import { CooperationType } from "./cooperation";
import {
  MAX_CONFIGURATION_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_NDA_LENGTH,
  MAX_TOPIC_LENGTH,
} from "./limits";
import { ReferralSource } from "./referralSource";
import { MAX_ATTACHMENTS } from "./storage";
import { z } from "./zod";

const tryParseConfiguration = (
  value: string,
): ConfiguratorState | undefined => {
  try {
    const parsed = ConfiguratorStateSchema.safeParse(JSON.parse(value));

    return parsed.success ?
      (parsed.data as unknown as ConfiguratorState) :
      undefined;
  }
  catch {
    return undefined;
  }
};

const ConfigurationFieldSchema = z
  .string()
  .max(
    MAX_CONFIGURATION_LENGTH,
    "Configuration is too long.",
  )
  .optional()
  .transform(
    (value, context): ConfiguratorState | undefined => {
      if (value === undefined) {
        return undefined;
      }

      const configuration = tryParseConfiguration(value);

      if (configuration) {
        return configuration;
      }

      context.addIssue({
        code: "custom",
        message: "Invalid configuration.",
      });

      return z.NEVER;
    },
  )
  .meta({
    details: { maxLength: MAX_CONFIGURATION_LENGTH },
    errorCode: "INVALID_CONFIGURATION",
  });

const ContactMessageRequestSchema = z.object({
  attachments: z.array(z.instanceof(File)
    .meta({
      format: "binary",
      type: "string",
    }))
    .max(
      MAX_ATTACHMENTS,
      `Maximum ${MAX_ATTACHMENTS} files allowed.`,
    )
    .meta({
      details: { maxAttachments: MAX_ATTACHMENTS },
      errorCode: "INVALID_ATTACHMENTS",
    }),
  configuration: ConfigurationFieldSchema,
  cooperation: z.enum(
    CooperationType,
    "Cooperation type is required.",
  )
    .meta({
      details: { allowedValues: Object.values(CooperationType) },
      errorCode: "INVALID_COOPERATION",
    }),
  description: z
    .string()
    .max(
      MAX_DESCRIPTION_LENGTH,
      "Description is too long.",
    )
    .optional()
    .meta({
      details: { maxLength: MAX_DESCRIPTION_LENGTH },
      errorCode: "INVALID_DESCRIPTION",
    }),
  email: z
    .email({
      error: (issue) => {
        const value = typeof issue.input === "string" ?
          issue.input.trim() :
          "";

        return value === "" ?
          "Email is required." :
          "Invalid email format.";
      },
    })
    .max(
      MAX_EMAIL_LENGTH,
      "Email is too long.",
    )
    .meta({
      details: { maxLength: MAX_EMAIL_LENGTH },
      errorCode: "INVALID_EMAIL",
    }),
  nda: z.string()
    .max(
      MAX_NDA_LENGTH,
      "NDA is too long.",
    )
    .optional()
    .meta({
      details: { maxLength: MAX_NDA_LENGTH },
      errorCode: "INVALID_NDA",
    }),
  referralSource: z
    .enum(ReferralSource)
    .optional()
    .meta({
      details: { allowedValues: Object.values(ReferralSource) },
      errorCode: "INVALID_REFERRAL_SOURCE",
    }),
  topic: z
    .string()
    .max(
      MAX_TOPIC_LENGTH,
      "Topic is too long.",
    )
    .optional()
    .meta({
      details: { maxLength: MAX_TOPIC_LENGTH },
      errorCode: "INVALID_TOPIC",
    }),
})
  .superRefine(
    (value, context) => {
      if (value.configuration) {
        return;
      }

      if (!value.topic?.trim()) {
        context.addIssue({
          code: "custom",
          message: "Topic is required.",
          path: ["topic"],
        });
      }

      if (!value.description?.trim()) {
        context.addIssue({
          code: "custom",
          message: "Description is required.",
          path: ["description"],
        });
      }
    },
  );

type ContactMessageRequest = z.infer<typeof ContactMessageRequestSchema>;

const ContactMessageResponseSchema = z
  .object({ messageDelivered: z.boolean() });

interface ContactMessagePayload {
  attachmentsKeys: string[]
  configuration?: ConfiguratorState
  cooperation: string
  description: string
  email: string
  messageId: string
  nda?: string
  referralSource?: ReferralSource
  topic: string
}

type ContactMessageResponse = z.infer<typeof ContactMessageResponseSchema>;

interface ContactMessageSubmitInput {
  attachments: File[]
  configuration?: string
  cooperation: CooperationType
  description?: string
  email: string
  nda?: string
  referralSource?: ReferralSource
  topic?: string
}

export {
  ContactMessageRequestSchema,
  ContactMessageResponseSchema,
};

export type {
  ContactMessagePayload,
  ContactMessageRequest,
  ContactMessageResponse,
  ContactMessageSubmitInput,
};
