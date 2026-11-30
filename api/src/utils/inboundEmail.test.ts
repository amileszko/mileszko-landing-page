import { type AddressObject, type ParsedMail } from "mailparser";
import { describe, expect, it } from "vitest";

import {
  getRecipientAddresses,
  getReplyToAddress,
  sanitizeAttachmentFilename,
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
      "prefers reply-to over from",
      () => {
        expect(getReplyToAddress(parsedMail()))
          .toBe("reply@example.com");
      },
    );

    it(
      "sanitizes attachment filenames",
      () => {
        expect(sanitizeAttachmentFilename("../raport: final?.pdf"))
          .toBe("..-raport- final-.pdf");
      },
    );
  },
);
