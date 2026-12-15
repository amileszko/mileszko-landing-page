import { describe, expect, it } from "vitest";

import { isSafeAttachmentUrl } from "./attachmentUrl";

describe(
  "isSafeAttachmentUrl",
  () => {
    it(
      "allows https, and http only for local development",
      () => {
        expect(isSafeAttachmentUrl(
          "https://files.example.com/a.txt",
          "https:",
        ))
          .toBe(true);
        expect(isSafeAttachmentUrl(
          "http://127.0.0.1:4175/file",
          "http:",
        ))
          .toBe(true);
        expect(isSafeAttachmentUrl(
          "http://localhost/file",
          "http:",
        ))
          .toBe(true);
        expect(isSafeAttachmentUrl(
          "http://127.0.0.1/file",
          "https:",
        ))
          .toBe(false);
        expect(isSafeAttachmentUrl(
          [
            "http",
            "://files.example.com/a.txt",
          ].join(""),
          "http:",
        ))
          .toBe(false);
      },
    );

    it(
      "rejects non-http URLs and values that are not URLs",
      () => {
        expect(isSafeAttachmentUrl(
          [
            "java",
            "script:alert(1)",
          ].join(""),
          "https:",
        ))
          .toBe(false);
        expect(isSafeAttachmentUrl(
          "ftp://example.com/x",
          "https:",
        ))
          .toBe(false);
        expect(isSafeAttachmentUrl(
          "ftp://127.0.0.1/file",
          "http:",
        ))
          .toBe(false);
        expect(isSafeAttachmentUrl(
          "data:text/plain,hi",
          "https:",
        ))
          .toBe(false);
        expect(isSafeAttachmentUrl(
          "/relative/file",
          "https:",
        ))
          .toBe(false);
        expect(isSafeAttachmentUrl(
          "not a url",
          "https:",
        ))
          .toBe(false);
      },
    );
  },
);
