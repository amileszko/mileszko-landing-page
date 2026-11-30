import { describe, expect, it } from "vitest";

import {
  CONTACT_MESSAGES_PARTITION_KEY as apiContactPartitionKey,
  INBOUND_EMAILS_PARTITION_KEY as apiInboundPartitionKey,
  INBOX_MAILBOX_ATTRIBUTE as apiMailboxAttribute,
  RECEIVED_AT_ATTRIBUTE as apiReceivedAtAttribute,
  TTL_ATTRIBUTE as apiTtlAttribute,
} from "../../api/src/constants/schema";
import {
  CONTACT_MESSAGES_PARTITION_KEY as cdkContactPartitionKey,
  INBOUND_EMAILS_PARTITION_KEY as cdkInboundPartitionKey,
  INBOX_MAILBOX_ATTRIBUTE as cdkMailboxAttribute,
  RECEIVED_AT_ATTRIBUTE as cdkReceivedAtAttribute,
  TTL_ATTRIBUTE as cdkTtlAttribute,
} from "../../cdk/lib/constants/schema";

describe(
  "DynamoDB schema contract parity",
  () => {
    it(
      "keeps API and CDK attribute names aligned",
      () => {
        expect(apiContactPartitionKey)
          .toBe(cdkContactPartitionKey);
        expect(apiInboundPartitionKey)
          .toBe(cdkInboundPartitionKey);
        expect(apiMailboxAttribute)
          .toBe(cdkMailboxAttribute);
        expect(apiReceivedAtAttribute)
          .toBe(cdkReceivedAtAttribute);
        expect(apiTtlAttribute)
          .toBe(cdkTtlAttribute);
      },
    );
  },
);
