import { describe, expect, it } from "vitest";

import { config } from "../../cdk/config/config";

const prod = config.environments.prod;

const localPart = (email: string): string => email.split("@")[0] ?? "";

describe(
  "deployment config",
  () => {
    it(
      "keeps business addresses in the configured mailbox list",
      () => {
        for (const email of [
          prod.contactEmail,
          prod.adminInboxReplyEmail,
        ]) {
          expect(prod.businessMailboxes)
            .toContain(localPart(email));
        }
      },
    );

    it(
      "ships a valid public IndexNow verification key",
      () => {
        expect(prod.indexNowKey)
          .toMatch(/^[\dA-Za-z-]{8,128}$/);
      },
    );

    it(
      "keeps business addresses on the business mail domain",
      () => {
        for (const email of [
          prod.contactEmail,
          prod.notificationSenderEmail,
          prod.adminInboxReplyEmail,
        ]) {
          expect(email.endsWith(`@${prod.businessMailDomainName}`))
            .toBe(true);
        }
      },
    );
  },
);
