import {
  type AdminErrorCode,
  MAX_REPLY_LENGTH,
} from "@mileszko-landing-page/admin-contract";

const ADMIN_ERRORS = {
  internalError: {
    code: "INTERNAL_ERROR",
    message: "Internal error.",
  },
  invalidJson: {
    code: "INVALID_JSON",
    message: "Request body must be valid JSON.",
  },
  invalidQuery: {
    code: "INVALID_QUERY",
    message: "Invalid query parameters.",
  },
  messageIdInvalid: {
    code: "MESSAGE_ID_INVALID",
    message: "Message id is invalid.",
  },
  messageIdRequired: {
    code: "MESSAGE_ID_REQUIRED",
    message: "Message id is required.",
  },
  messageNotFound: {
    code: "MESSAGE_NOT_FOUND",
    message: "Message not found.",
  },
  methodNotAllowed: {
    code: "METHOD_NOT_ALLOWED",
    message: "Method not allowed.",
  },
  noReplyAddress: {
    code: "NO_REPLY_ADDRESS",
    message: "The original message has no reply address.",
  },
  notFound: {
    code: "NOT_FOUND",
    message: "Not found.",
  },
  onlyInbound: {
    code: "ONLY_INBOUND_REPLY",
    message: "Only inbound messages can be replied to.",
  },
  replyInvalid: {
    code: "REPLY_INVALID",
    details: { maxLength: MAX_REPLY_LENGTH },
    message: `Reply text is required and must be at most ${MAX_REPLY_LENGTH.toLocaleString("en-US")} characters.`,
  },
  unauthorized: {
    code: "UNAUTHORIZED",
    message: "Authentication is required.",
  },
} as const satisfies Record<string, {
  code: AdminErrorCode
  details?: Record<string, number | string>
  message: string
}>;

export { ADMIN_ERRORS };
