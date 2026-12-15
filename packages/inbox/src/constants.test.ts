import { describe, expect, it } from "vitest";

import {
  INBOUND_ATTACHMENTS_PREFIX,
  INBOUND_EMAIL_PREFIX,
  INBOUND_EMAIL_RETENTION_DAYS,
  INBOUND_EMAIL_RETENTION_SECONDS,
  MAILBOX_INDEX_NAME,
  MAX_INBOUND_ATTACHMENT_SIZE,
  MAX_INBOUND_ATTACHMENT_SIZE_MB,
  MAX_INBOUND_ATTACHMENTS,
} from "./inboundEmail";
import {
  ADMIN_CONFIG_PATH,
  ADMIN_MESSAGE_PATH,
  ADMIN_MESSAGE_REPLY_PATH,
  ADMIN_MESSAGES_PATH,
  ADMIN_SEGMENT,
  CONFIG_SEGMENT,
  MESSAGES_SEGMENT,
  REPLY_SEGMENT,
} from "./routes";
import {
  CONTACT_FORM_SOURCE,
  INBOUND_EMAILS_PARTITION_KEY,
  INBOUND_EMAILS_TTL_ATTRIBUTE,
  INBOX_MAILBOX,
  INBOX_MAILBOX_ATTRIBUTE,
  RECEIVED_AT_ATTRIBUTE,
} from "./storage";

describe(
  "inbox contract constants",
  () => {
    it(
      "defines stable S3 prefixes, retention and mailbox index names",
      () => {
        expect(INBOUND_ATTACHMENTS_PREFIX)
          .toBe("mail/");
        expect(INBOUND_EMAIL_PREFIX)
          .toBe("inbound/");
        expect(INBOUND_EMAIL_RETENTION_DAYS)
          .toBe(365);
        expect(INBOUND_EMAIL_RETENTION_SECONDS)
          .toBe(31_536_000);
        expect(MAILBOX_INDEX_NAME)
          .toBe("MailboxReceivedAt");
        expect(MAX_INBOUND_ATTACHMENTS)
          .toBe(4);
        expect(MAX_INBOUND_ATTACHMENT_SIZE_MB)
          .toBe(2);
        expect(MAX_INBOUND_ATTACHMENT_SIZE)
          .toBe(2 * 1024 * 1024);
      },
    );

    it(
      "defines the admin API route segments and paths",
      () => {
        expect(ADMIN_SEGMENT)
          .toBe("admin");
        expect(CONFIG_SEGMENT)
          .toBe("config");
        expect(MESSAGES_SEGMENT)
          .toBe("messages");
        expect(REPLY_SEGMENT)
          .toBe("reply");
        expect(ADMIN_CONFIG_PATH)
          .toBe("/admin/config");
        expect(ADMIN_MESSAGES_PATH)
          .toBe("/admin/messages");
        expect(ADMIN_MESSAGE_PATH)
          .toBe("/admin/messages/{messageId}");
        expect(ADMIN_MESSAGE_REPLY_PATH)
          .toBe("/admin/messages/{messageId}/reply");
      },
    );

    it(
      "defines DynamoDB attributes and inbox source constants",
      () => {
        expect(CONTACT_FORM_SOURCE)
          .toBe("contact-form");
        expect(INBOUND_EMAILS_PARTITION_KEY)
          .toBe("MessageId");
        expect(INBOX_MAILBOX)
          .toBe("inbox");
        expect(INBOX_MAILBOX_ATTRIBUTE)
          .toBe("Mailbox");
        expect(RECEIVED_AT_ATTRIBUTE)
          .toBe("ReceivedAt");
        expect(INBOUND_EMAILS_TTL_ATTRIBUTE)
          .toBe("ExpiresAt");
      },
    );
  },
);
