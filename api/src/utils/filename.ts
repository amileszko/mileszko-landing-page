import { MAX_FILENAME_LENGTH } from "@mileszko-landing-page/contracts";
import path from "node:path";

const sanitizePart = (value: string): string =>
  value
    .replaceAll(
      /\p{Cc}/gu,
      "",
    )
    .replaceAll(
      /[<>:"\\/|?*;]/g,
      "_",
    )
    .replaceAll(
      /\s+/g,
      " ",
    )
    .trim()
    .replaceAll(
      /[. ]+$/gu,
      "",
    );

const sanitizeExtension = (value: string): string =>
  value
    .replace(
      /^\./,
      "",
    )
    .toLowerCase()
    .replaceAll(
      /[^a-z0-9]/gu,
      "",
    )
    .slice(
      0,
      16,
    );

const sanitizeFilename = (
  filename: string,
  fallback = "attachment",
): string => {
  const baseName = filename
    .replaceAll(
      "\\",
      "/",
    )
    .split("/")
    .at(-1) ?? "";
  const rawExtension = path.extname(baseName);
  const extension = sanitizeExtension(rawExtension);
  const suffix = extension ?
    `.${extension}` :
    "";
  const maxStemLength = Math.max(
    1,
    MAX_FILENAME_LENGTH - suffix.length,
  );
  const stem = sanitizePart(
    path.basename(
      baseName,
      rawExtension,
    ),
  )
    .slice(
      0,
      maxStemLength,
    )
    .replaceAll(
      /[. ]+$/gu,
      "",
    );

  return `${stem || fallback}${suffix}`;
};

export { sanitizeFilename };
