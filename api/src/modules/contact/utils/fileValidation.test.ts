import {
  MAX_ATTACHMENT_SIZE,
  MAX_ATTACHMENT_SIZE_MB,
} from "@mileszko-landing-page/contact";
import { describe, expect, it } from "vitest";

import { sanitizeFilename } from "../../../shared/filename";
import { validateAttachment } from "./fileValidation";
import { ValidationError } from "./validationError";

const pdfBytes = new TextEncoder()
  .encode("%PDF-1.4\n%%EOF\n");

const pdfFile = (name = "document.pdf"): File => new File(
  [pdfBytes],
  name,
  { type: "application/pdf" },
);

describe(
  "fileValidation",
  () => {
    it(
      "accepts a valid PDF",
      async () => {
        const result = await validateAttachment(pdfFile());

        expect(result.filename)
          .toBe("document.pdf");
        expect(result.contentType)
          .toBe("application/pdf");
        expect(result.buffer.length)
          .toBe(pdfBytes.length);
      },
    );

    it(
      "sanitizes path and control characters in filenames",
      () => {
        expect(sanitizeFilename("../../evil\r\nname.pdf"))
          .toBe("evilname.pdf");
      },
    );

    it(
      "rejects an executable extension",
      async () => {
        await expect(validateAttachment(pdfFile("payload.exe")))
          .rejects
          .toBeInstanceOf(ValidationError);
      },
    );

    it(
      "rejects an SVG",
      async () => {
        await expect(validateAttachment(pdfFile("image.svg")))
          .rejects
          .toBeInstanceOf(ValidationError);
      },
    );

    it(
      "rejects a double extension",
      async () => {
        await expect(validateAttachment(pdfFile("invoice.pdf.exe")))
          .rejects
          .toBeInstanceOf(ValidationError);
      },
    );

    it(
      "rejects a file whose contents do not match its extension",
      async () => {
        const fakePdf = new File(
          ["not a pdf"],
          "fake.pdf",
          { type: "application/pdf" },
        );

        await expect(validateAttachment(fakePdf))
          .rejects
          .toBeInstanceOf(ValidationError);
      },
    );

    it(
      "rejects an oversized file",
      async () => {
        const oversized = new File(
          [new Uint8Array(MAX_ATTACHMENT_SIZE + 1)],
          "large.pdf",
          { type: "application/pdf" },
        );

        await expect(validateAttachment(oversized))
          .rejects
          .toBeInstanceOf(ValidationError);
      },
    );

    it(
      "accepts every supported file signature",
      async () => {
        const validFiles = [
          {
            bytes: Uint8Array.from([
              0xD0,
              0xCF,
              0x11,
              0xE0,
              0xA1,
              0xB1,
              0x1A,
              0xE1,
            ]),
            contentType: "application/msword",
            name: "legacy.doc",
          },
          {
            bytes: Uint8Array.from([
              0x50,
              0x4B,
              0x03,
              0x04,
            ]),
            contentType:
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            name: "modern.docx",
          },
          {
            bytes: new TextEncoder()
              .encode("GIF89a"),
            contentType: "image/gif",
            name: "animation.gif",
          },
          {
            bytes: Uint8Array.from([
              0xFF,
              0xD8,
              0xFF,
              0xE0,
            ]),
            contentType: "image/jpeg",
            name: "photo.jpeg",
          },
          {
            bytes: Uint8Array.from([
              0xFF,
              0xD8,
              0xFF,
              0xE0,
            ]),
            contentType: "image/jpeg",
            name: "photo.jpg",
          },
          {
            bytes: new TextEncoder()
              .encode("# Notes\n"),
            contentType: "text/markdown",
            name: "notes.md",
          },
          {
            bytes: new TextEncoder()
              .encode("plain text"),
            contentType: "text/plain",
            name: "notes.txt",
          },
          {
            bytes: Uint8Array.from([
              0x52,
              0x49,
              0x46,
              0x46,
              0,
              0,
              0,
              0,
              0x57,
              0x45,
              0x42,
              0x50,
            ]),
            contentType: "image/webp",
            name: "image.webp",
          },
        ];

        for (const file of validFiles) {
          await expect(validateAttachment(new File(
            [file.bytes],
            file.name,
            { type: file.contentType },
          )))
            .resolves
            .toMatchObject({
              contentType: file.contentType,
              filename: file.name,
            });
        }
      },
    );

    it(
      "rejects invalid file signatures",
      async () => {
        const invalidFiles = [
          {
            bytes: new TextEncoder()
              .encode("not a doc"),
            name: "fake.doc",
          },
          {
            bytes: new TextEncoder()
              .encode("not a zip"),
            name: "fake.docx",
          },
          {
            bytes: new TextEncoder()
              .encode("GIF88a"),
            name: "fake.gif",
          },
          {
            bytes: Uint8Array.from([0]),
            name: "fake-first-byte.jpg",
          },
          {
            bytes: Uint8Array.from([
              0xFF,
              0x00,
              0xFF,
            ]),
            name: "fake-second-byte.jpg",
          },
          {
            bytes: Uint8Array.from([
              0xFF,
              0xD8,
              0x00,
            ]),
            name: "fake-third-byte.jpg",
          },
          {
            bytes: Uint8Array.from([
              0x89,
              0x50,
              0x4E,
              0x47,
            ]),
            name: "fake.png",
          },
          {
            bytes: Uint8Array.from([
              0x52,
              0x49,
              0x46,
              0x46,
              0,
              0,
              0,
              0,
              0x57,
              0x45,
              0x42,
              0x41,
            ]),
            name: "fake.webp",
          },
          {
            bytes: Uint8Array.from([
              0x41,
              0,
            ]),
            name: "fake.txt",
          },
          {
            bytes: new Uint8Array(0),
            name: "empty.pdf",
          },
        ];

        for (const file of invalidFiles) {
          await expect(validateAttachment(new File(
            [file.bytes],
            file.name,
            { type: "application/octet-stream" },
          )))
            .rejects
            .toBeInstanceOf(ValidationError);
        }
      },
    );

    it(
      "returns structured details for an oversized file",
      async () => {
        const oversized = new File(
          [new Uint8Array(MAX_ATTACHMENT_SIZE + 1)],
          "large.pdf",
          { type: "application/pdf" },
        );

        await expect(validateAttachment(oversized))
          .rejects
          .toMatchObject({
            code: "ATTACHMENT_TOO_LARGE",
            details: { maxSizeMb: MAX_ATTACHMENT_SIZE_MB },
          });
      },
    );

    it(
      "falls back to a default attachment name",
      () => {
        expect(sanitizeFilename(""))
          .toBe("attachment");
      },
    );

    it(
      "normalizes Windows-style paths and trailing dots",
      () => {
        expect(sanitizeFilename("C:\\temp\\report... .pdf"))
          .toBe("report.pdf");
      },
    );

    it(
      "sanitizes header-injection attempts in extensions",
      () => {
        expect(sanitizeFilename("evil.pdf\"\r\nX-Injected: 1"))
          .toBe("evil.pdfxinjected1");

        const disguised = sanitizeFilename(
          "evil.pdf\"; filename=\"fake.exe",
        );

        expect(disguised)
          .toBe("evil.pdf__ filename=_fake.exe");
        expect(disguised)
          .not.toMatch(/["\r\n;]/u);
      },
    );

    it(
      "preserves Polish characters for later encoding",
      () => {
        expect(sanitizeFilename("załącznik_wycena.pdf"))
          .toBe("załącznik_wycena.pdf");
      },
    );

    it(
      "rejects a double extension ending in an executable",
      async () => {
        await expect(validateAttachment(pdfFile("invoice.pdf.exe")))
          .rejects
          .toMatchObject({ code: "UNSUPPORTED_ATTACHMENT_TYPE" });
      },
    );

    it(
      "rejects a zero-byte attachment explicitly",
      async () => {
        const emptyFile = new File(
          [new Uint8Array(0)],
          "empty.pdf",
          { type: "application/pdf" },
        );

        await expect(validateAttachment(emptyFile))
          .rejects
          .toMatchObject({ code: "EMPTY_ATTACHMENT" });
      },
    );

    it(
      "accepts files exactly at the per-file ceiling",
      async () => {
        const bytes = new Uint8Array(MAX_ATTACHMENT_SIZE);

        bytes.set(new TextEncoder()
          .encode("%PDF-1.4\n"));

        const result = await validateAttachment(new File(
          [bytes],
          "boundary.pdf",
          { type: "application/pdf" },
        ));

        expect(result.buffer.length)
          .toBe(MAX_ATTACHMENT_SIZE);
      },
    );

    it(
      "accepts files one byte below the per-file ceiling",
      async () => {
        const bytes = new Uint8Array(MAX_ATTACHMENT_SIZE - 1);

        bytes.set(new TextEncoder()
          .encode("%PDF-1.4\n"));

        await expect(validateAttachment(new File(
          [bytes],
          "boundary.pdf",
          { type: "application/pdf" },
        )))
          .resolves
          .toMatchObject({ contentType: "application/pdf" });
      },
    );

    it(
      "returns exact validation messages for each rejected signature",
      async () => {
        const cases = [
          {
            bytes: new TextEncoder()
              .encode("not a doc"),
            code: "INVALID_ATTACHMENT",
            message: "Invalid DOC file.",
            name: "fake.doc",
          },
          {
            bytes: new TextEncoder()
              .encode("not a zip"),
            code: "INVALID_ATTACHMENT",
            message: "Invalid DOCX file.",
            name: "fake.docx",
          },
          {
            bytes: new TextEncoder()
              .encode("GIF88a"),
            code: "INVALID_ATTACHMENT",
            message: "Invalid GIF file.",
            name: "fake.gif",
          },
          {
            bytes: Uint8Array.from([
              0xFF,
              0x00,
              0xFF,
            ]),
            code: "INVALID_ATTACHMENT",
            message: "Invalid JPEG file.",
            name: "fake.jpg",
          },
          {
            bytes: new TextEncoder()
              .encode("not a pdf"),
            code: "INVALID_ATTACHMENT",
            message: "Invalid PDF file.",
            name: "fake.pdf",
          },
          {
            bytes: Uint8Array.from([
              0x89,
              0x50,
              0x4E,
              0x47,
            ]),
            code: "INVALID_ATTACHMENT",
            message: "Invalid PNG file.",
            name: "fake.png",
          },
          {
            bytes: new TextEncoder()
              .encode("RIFF0000NOPE"),
            code: "INVALID_ATTACHMENT",
            message: "Invalid WebP file.",
            name: "fake.webp",
          },
          {
            bytes: Uint8Array.from([
              0x41,
              0,
            ]),
            code: "INVALID_ATTACHMENT",
            message: "Text attachments must be UTF-8 text.",
            name: "fake.txt",
          },
          {
            bytes: new Uint8Array(0),
            code: "EMPTY_ATTACHMENT",
            message: "Empty attachments are not allowed.",
            name: "empty.pdf",
          },
        ];

        for (const testCase of cases) {
          let thrown: unknown;

          try {
            await validateAttachment(new File(
              [testCase.bytes],
              testCase.name,
              { type: "application/octet-stream" },
            ));
          }
          catch (error) {
            thrown = error;
          }

          expect(thrown)
            .toBeInstanceOf(ValidationError);
          expect((thrown as ValidationError).code)
            .toBe(testCase.code);
          expect((thrown as ValidationError).detailMessage)
            .toBe(testCase.message);
        }
      },
    );

    it(
      "normalizes repeated whitespace, trailing dots and long stems",
      () => {
        expect(sanitizeFilename("  report   final...pdf"))
          .toBe("report final.pdf");
        expect(sanitizeFilename("<>:\"|?*report.pdf"))
          .toBe("_______report.pdf");
        expect(sanitizeFilename(`${"a".repeat(400)}.pdf`).length)
          .toBeLessThanOrEqual(255);
      },
    );
  },
);

