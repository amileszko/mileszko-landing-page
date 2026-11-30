import { describe, expect, it } from "vitest";

import {
  ADMIN_CONFIG_PATH as apiAdminConfigPath,
  ADMIN_MESSAGE_PATH as apiAdminMessagePath,
  ADMIN_MESSAGE_REPLY_PATH as apiAdminMessageReplyPath,
  ADMIN_MESSAGES_PATH as apiAdminMessagesPath,
  CONTACT_MESSAGES_PATH as apiContactMessagesPath,
} from "../../api/src/constants/routes";
import {
  ADMIN_CONFIG_PATH as cdkAdminConfigPath,
  ADMIN_MESSAGE_PATH as cdkAdminMessagePath,
  ADMIN_MESSAGE_REPLY_PATH as cdkAdminMessageReplyPath,
  ADMIN_MESSAGES_PATH as cdkAdminMessagesPath,
  CONTACT_MESSAGES_PATH as cdkContactMessagesPath,
} from "../../cdk/lib/constants/routes";

describe(
  "route contract parity",
  () => {
    it(
      "keeps API and CDK routes aligned",
      () => {
        expect(apiAdminConfigPath)
          .toBe(cdkAdminConfigPath);
        expect(apiAdminMessagePath)
          .toBe(cdkAdminMessagePath);
        expect(apiAdminMessagesPath)
          .toBe(cdkAdminMessagesPath);
        expect(apiAdminMessageReplyPath)
          .toBe(cdkAdminMessageReplyPath);
        expect(apiContactMessagesPath)
          .toBe(cdkContactMessagesPath);
      },
    );
  },
);
