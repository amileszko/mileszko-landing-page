import {
  configurationSummarySchema,
} from "@mileszko-landing-page/configuration/summary";

import { MAX_REPLY_LENGTH } from "./errors";
import { z } from "./zod";

const MAX_MESSAGE_ID_LENGTH = 512;
const MESSAGE_LIST_LIMIT = 50;

const adminDirectionSchema = z.enum([
  "inbound",
  "outbound",
]);

const adminAuthVerdictSchema = z.object({
  dkim: z.string()
    .optional(),
  dmarc: z.string()
    .optional(),
  spam: z.string()
    .optional(),
  spf: z.string()
    .optional(),
  virus: z.string()
    .optional(),
})
  .catchall(z.string()
    .optional());

const adminMessageSummarySchema = z.object({
  AuthVerdict: adminAuthVerdictSchema.optional(),
  Direction: adminDirectionSchema,
  From: z.string(),
  InReplyTo: z.string()
    .optional(),
  MessageId: z.string(),
  Quarantined: z.boolean()
    .optional(),
  ReceivedAt: z.string(),
  Source: z.string()
    .optional(),
  Subject: z.string(),
  ThreadId: z.string()
    .optional(),
  To: z.string()
    .optional(),
});

const adminMessageListResponseSchema = z.object({
  messages: z.array(adminMessageSummarySchema),
  nextCursor: z.string()
    .optional(),
});

const adminMessageMetadataSchema = z.object({
  configuration: configurationSummarySchema.optional()
    .catch(undefined),
  cooperation: z.string()
    .optional(),
  nda: z.string()
    .optional(),
  referralSource: z.string()
    .optional(),
});

const adminMessageSchema = z.object({
  AuthVerdict: adminAuthVerdictSchema.optional(),
  Cooperation: z.string()
    .optional(),
  Direction: adminDirectionSchema,
  From: z.string(),
  InReplyTo: z.string()
    .optional(),
  MessageId: z.string(),
  Metadata: adminMessageMetadataSchema.optional(),
  Nda: z.string()
    .optional(),
  Quarantined: z.boolean()
    .optional(),
  ReceivedAt: z.string(),
  ReferralSource: z.string()
    .optional(),
  Subject: z.string(),
  Text: z.string(),
  ThreadId: z.string()
    .optional(),
  To: z.string(),
});

const permissiveAttachmentUrlSchema = z.string();

const adminAttachmentSchema = z.object({
  filename: z.string(),
  id: z.string(),
  url: permissiveAttachmentUrlSchema,
});

const adminMessageDetailResponseSchema = z.object({
  attachments: z.array(adminAttachmentSchema),
  message: adminMessageSchema,
});

const adminLoginConfigResponseSchema = z.object({
  clientId: z.string()
    .min(1),
  cognitoDomain: z.url(),
  maxReplyLength: z.number()
    .optional(),
  redirectUri: z.url(),
});

const adminReplyRequestSchema = z.object({
  text: z.string()
    .trim()
    .min(1)
    .max(MAX_REPLY_LENGTH),
});

const adminMutationResponseSchema = z.object({})
  .loose();

export {
  adminAttachmentSchema,
  adminAuthVerdictSchema,
  adminDirectionSchema,
  adminLoginConfigResponseSchema,
  adminMessageDetailResponseSchema,
  adminMessageListResponseSchema,
  adminMessageMetadataSchema,
  adminMessageSchema,
  adminMessageSummarySchema,
  adminMutationResponseSchema,
  adminReplyRequestSchema,
  MAX_MESSAGE_ID_LENGTH,
  MESSAGE_LIST_LIMIT,
};
