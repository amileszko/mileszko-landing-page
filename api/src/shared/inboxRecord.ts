import {
  type ComputedConfigurationSummary,
} from "@mileszko-landing-page/configuration";
import {
  type CONTACT_FORM_SOURCE,
  type INBOX_MAILBOX,
} from "@mileszko-landing-page/inbox";

interface InboundEmailAttachment {
  contentType: string
  filename: string
  id: string
  s3Key: string
  size: number
}

interface InboundEmailAuthVerdict {
  [key: string]: string | undefined
  dkim?: string
  dmarc?: string
  spam?: string
  spf?: string
  virus?: string
}

interface InboundEmailMetadata {
  configuration?: ComputedConfigurationSummary
  cooperation?: string
  nda?: string
}

interface InboundEmailRecord {
  Attachments: InboundEmailAttachment[]
  AuthVerdict?: InboundEmailAuthVerdict
  Bucket?: string
  ContactMessageId?: string
  Direction: "inbound" | "outbound"
  ExpiresAt: number
  From: string
  InReplyTo?: string
  Mailbox: typeof INBOX_MAILBOX
  MessageId: string
  Metadata?: InboundEmailMetadata
  Quarantined?: boolean
  ReceivedAt: string
  ReplyTo: string
  RfcMessageId?: string
  S3Key?: string
  SentAt?: string
  Source?: typeof CONTACT_FORM_SOURCE
  Subject: string
  Text: string
  ThreadId?: string
  To: string
}

export type {
  InboundEmailAttachment,
  InboundEmailAuthVerdict,
  InboundEmailMetadata,
  InboundEmailRecord,
};
