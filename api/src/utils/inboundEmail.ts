import { type AddressObject, type ParsedMail } from "mailparser";

const getRecipientAddresses = (parsed: ParsedMail): string[] => {
  const addressObjects: AddressObject[] = parsed.to ?
    (Array.isArray(parsed.to) ? parsed.to : [parsed.to]) :
    [];

  return addressObjects
    .flatMap(addressObject => addressObject.value)
    .map(address => address.address?.toLowerCase())
    .filter((address): address is string => Boolean(address));
};

const getReplyToAddress = (parsed: ParsedMail): string => {
  const candidates = [
    ...(parsed.replyTo?.value ?? []),
    ...(parsed.from?.value ?? []),
  ];

  return candidates
    .map(address => address.address?.toLowerCase())
    .find((address): address is string => Boolean(address)) ?? "";
};

const sanitizeAttachmentFilename = (filename: string): string => {
  const normalized = filename
    .replaceAll(
      /[/\\?%*:|"<>]/g,
      "-",
    )
    .replaceAll(
      /\s+/g,
      " ",
    )
    .trim();

  return normalized.slice(0, 120) || "attachment";
};

const toPlainText = (
  text: string | undefined,
  html: false | string | undefined,
  htmlToText: (html: string) => string,
): string => {
  if (text?.trim()) {
    return text.trim();
  }

  if (typeof html === "string") {
    return htmlToText(html)
      .trim();
  }

  return "";
};

export {
  getRecipientAddresses,
  getReplyToAddress,
  sanitizeAttachmentFilename,
  toPlainText,
};
