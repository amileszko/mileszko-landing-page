const SAFE_ATTACHMENT_CONTENT_TYPES = new Set([
  "application/msword",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/markdown",
  "text/plain",
]);

const FALLBACK_ATTACHMENT_CONTENT_TYPE = "application/octet-stream";

const normalizeAttachmentContentType = (
  contentType: string | undefined,
): string => {
  const normalized = contentType?.split(";", 1)[0]
    ?.trim()
    .toLowerCase();

  return normalized && SAFE_ATTACHMENT_CONTENT_TYPES.has(normalized) ?
    normalized :
    FALLBACK_ATTACHMENT_CONTENT_TYPE;
};

export {
  FALLBACK_ATTACHMENT_CONTENT_TYPE,
  normalizeAttachmentContentType,
  SAFE_ATTACHMENT_CONTENT_TYPES,
};
