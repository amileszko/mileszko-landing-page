import { MAX_MESSAGE_ID_LENGTH } from "@mileszko-landing-page/admin-contract";
import { describe, expect, it } from "vitest";

import {
  buildMessagePath,
  parseMessageId,
  readMessageId,
} from "./messageSelection";

describe(
  "message selection URL",
  () => {
    it(
      "accepts a valid message id and rejects missing or oversized values",
      () => {
        expect(parseMessageId("m-1"))
          .toBe("m-1");
        expect(parseMessageId(""))
          .toBeUndefined();
        expect(parseMessageId(" ".repeat(3)))
          .toBeUndefined();
        expect(parseMessageId(undefined))
          .toBeUndefined();
        expect(parseMessageId("a".repeat(MAX_MESSAGE_ID_LENGTH)))
          .toBe("a".repeat(MAX_MESSAGE_ID_LENGTH));
        expect(parseMessageId("a".repeat(MAX_MESSAGE_ID_LENGTH + 1)))
          .toBeUndefined();
      },
    );

    it(
      "reads the message id from an absolute URL",
      () => {
        expect(readMessageId("https://admin.example/?message=m-1"))
          .toBe("m-1");
        expect(readMessageId("https://admin.example/"))
          .toBeUndefined();
      },
    );

    it(
      "builds a path with the message id while preserving other parameters",
      () => {
        expect(buildMessagePath(
          "https://admin.example/?direction=inbound",
          "m-1",
        ))
          .toBe("/?direction=inbound&message=m-1");
        expect(buildMessagePath(
          "https://admin.example/?direction=inbound&message=m-1#top",
          undefined,
        ))
          .toBe("/?direction=inbound#top");
      },
    );
  },
);
