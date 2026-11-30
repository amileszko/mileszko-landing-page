import { describe, expect, it } from "vitest";

import {
  INBOUND_ATTACHMENTS_PREFIX as apiAttachmentsPrefix,
  INBOUND_EMAIL_PREFIX as apiEmailPrefix,
  MAILBOX_INDEX_NAME as apiMailboxIndex,
  INBOUND_EMAIL_RETENTION_DAYS as apiRetentionDays,
} from "../../api/src/constants/inboundEmail";
import {
  INBOUND_ATTACHMENTS_PREFIX as cdkAttachmentsPrefix,
  INBOUND_EMAIL_PREFIX as cdkEmailPrefix,
  MAILBOX_INDEX_NAME as cdkMailboxIndex,
  INBOUND_EMAIL_RETENTION_DAYS as cdkRetentionDays,
} from "../../cdk/lib/constants/inboundEmail";

describe(
  "inbound email contract parity",
  () => {
    it(
      "keeps API and CDK constants aligned",
      () => {
        expect(apiAttachmentsPrefix)
          .toBe(cdkAttachmentsPrefix);
        expect(apiEmailPrefix)
          .toBe(cdkEmailPrefix);
        expect(apiMailboxIndex)
          .toBe(cdkMailboxIndex);
        expect(apiRetentionDays)
          .toBe(cdkRetentionDays);
      },
    );
  },
);
