import { describe, expect, it } from "vitest";

import {
  MAX_ATTACHMENT_SIZE,
  MAX_ATTACHMENT_SIZE_MB,
} from "../constants/contact";
import { sanitizeFilename, validateAttachment } from "./fileValidation";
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
  },
);

