import { describe, expect, it } from "vitest";

import {
  FALLBACK_ATTACHMENT_CONTENT_TYPE,
  normalizeAttachmentContentType,
  SAFE_ATTACHMENT_CONTENT_TYPES,
} from "./attachmentContentType";

const SAFE_TYPES = [
  "application/msword",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/markdown",
  "text/plain",
];

describe(
  "attachment content type normalization",
  () => {
    it(
      "keeps every allowlisted content type",
      () => {
        expect([...SAFE_ATTACHMENT_CONTENT_TYPES])
          .toEqual(SAFE_TYPES);

        for (const contentType of SAFE_TYPES) {
          expect(normalizeAttachmentContentType(contentType))
            .toBe(contentType);
          expect(normalizeAttachmentContentType(contentType.toUpperCase()))
            .toBe(contentType);
        }
      },
    );

    it(
      "ignores content type parameters and surrounding whitespace",
      () => {
        expect(normalizeAttachmentContentType("text/plain; charset=utf-8"))
          .toBe("text/plain");
        expect(normalizeAttachmentContentType(" Application/PDF ; name=file.pdf"))
          .toBe("application/pdf");
        expect(normalizeAttachmentContentType("TEXT/MARKDOWN; charset=\"UTF-8\""))
          .toBe("text/markdown");
      },
    );

    it(
      "coerces executable, markup and missing types to octet-stream",
      () => {
        for (const contentType of [
          "text/html",
          "image/svg+xml",
          "application/javascript",
          "application/x-msdownload",
          "",
          undefined,
        ]) {
          expect(normalizeAttachmentContentType(contentType))
            .toBe(FALLBACK_ATTACHMENT_CONTENT_TYPE);
        }

        expect(FALLBACK_ATTACHMENT_CONTENT_TYPE)
          .toBe("application/octet-stream");
      },
    );
  },
);
