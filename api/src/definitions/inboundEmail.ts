import { type ComputedConfigurationSummary } from "../configurator";
import {
  type CONTACT_FORM_SOURCE,
  type INBOX_MAILBOX,
} from "../constants/inbox";

interface InboundEmailAttachment {
  contentType: string
  filename: string
  id: string
  s3Key: string
  size: number
}

interface InboundEmailMetadata {
  configuration?: ComputedConfigurationSummary
  cooperation?: string
  nda?: string
}

interface InboundEmailRecord {
  Attachments: InboundEmailAttachment[]
  Bucket?: string
  ContactMessageId?: string
  Direction: "inbound" | "outbound"
  ExpiresAt: number
  From: string
  Mailbox: typeof INBOX_MAILBOX
  MessageId: string
  Metadata?: InboundEmailMetadata
  ReceivedAt: string
  ReplyTo: string
  S3Key?: string
  Source?: typeof CONTACT_FORM_SOURCE
  Subject: string
  Text: string
  To: string
}

export type {
  InboundEmailAttachment,
  InboundEmailMetadata,
  InboundEmailRecord,
};
