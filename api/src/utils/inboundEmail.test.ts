import { htmlToText } from "html-to-text";
import { type AddressObject, type ParsedMail } from "mailparser";
import { describe, expect, it } from "vitest";

import {
  getRecipientAddresses,
  getReplyToAddress,
  sanitizeAttachmentFilename,
  toPlainText,
} from "./inboundEmail";

const addressObject = (address: string): AddressObject => ({
  html: address,
  text: address,
  value: [{ address, name: "" }],
});

const parsedMail = (): ParsedMail => ({
  from: addressObject("Jan Kowalski <jan@example.com>"),
  replyTo: addressObject("reply@example.com"),
  to: [
    addressObject("kontakt@b2b.mileszko.pl"),
    addressObject("amadeusz@b2b.mileszko.pl"),
  ],
} as ParsedMail);

describe(
  "inbound email routing",
  () => {
    it(
      "extracts and normalizes recipient addresses",
      () => {
        expect(getRecipientAddresses(parsedMail()))
          .toEqual([
            "kontakt@b2b.mileszko.pl",
            "amadeusz@b2b.mileszko.pl",
          ]);
      },
    );

    it(
      "normalizes uppercase recipients and drops addressless entries",
      () => {
        expect(getRecipientAddresses({
          to: {
            html: "",
            text: "",
            value: [
              { address: "UPPER@Example.com", name: "" },
              { name: "No address" },
            ],
          },
        } as ParsedMail))
          .toEqual(["upper@example.com"]);
        expect(getRecipientAddresses({} as ParsedMail))
          .toEqual([]);
      },
    );

    it(
      "falls back to the from address when reply-to is absent",
      () => {
        expect(getReplyToAddress({
          from: {
            html: "",
            text: "",
            value: [
              { name: "No address" },
              { address: "FROM@Example.com", name: "" },
            ],
          },
        } as ParsedMail))
          .toBe("from@example.com");
      },
    );

    it(
      "prefers reply-to over from",
      () => {
        expect(getReplyToAddress(parsedMail()))
          .toBe("reply@example.com");
      },
    );

    it(
      "strips path traversal and control characters from attachment filenames",
      () => {
        expect(sanitizeAttachmentFilename("../raport: final?.pdf"))
          .toBe("raport_ final_.pdf");
        expect(sanitizeAttachmentFilename("..\\..\\evil\0.sh"))
          .toBe("evil.sh");
        expect(sanitizeAttachmentFilename("report.pdf. "))
          .toBe("report.pdf");
      },
    );
  },
);

const convertHtmlToText = (html: string): string => htmlToText(
  html,
  { wordwrap: false },
);

describe(
  "toPlainText",
  () => {
    it(
      "prefers the plain-text body when present",
      () => {
        expect(toPlainText(
          "  Plain body  ",
          "<p>HTML body</p>",
          convertHtmlToText,
        ))
          .toBe("Plain body");
      },
    );

    it(
      "converts HTML with nested entities and removes script/style content",
      () => {
        const text = toPlainText(
          undefined,
          "<div>Tom &amp; Jerry &lt;3 <script>alert(1)</script>" +
          "<style>.x{}</style><p>Final</p></div>",
          convertHtmlToText,
        );

        expect(text)
          .toContain("Tom & Jerry <3");
        expect(text)
          .toContain("Final");
        expect(text)
          .not.toContain("alert(1)");
        expect(text)
          .not.toContain(".x{}");
      },
    );

    it(
      "trims converter output before storing it",
      () => {
        expect(toPlainText(
          undefined,
          "<p>Converted</p>",
          () => "  Converted  ",
        ))
          .toBe("Converted");
      },
    );

    it(
      "handles malformed markup and unicode/RTL content",
      () => {
        const text = toPlainText(
          undefined,
          "<p>שלום עולם <b>مرحبا",
          convertHtmlToText,
        );

        expect(text)
          .toContain("שלום עולם");
        expect(text)
          .toContain("مرحبا");
      },
    );

    it(
      "returns an empty string when both bodies are absent",
      () => {
        expect(toPlainText(
          undefined,
          undefined,
          convertHtmlToText,
        ))
          .toBe("");
      },
    );
  },
);
