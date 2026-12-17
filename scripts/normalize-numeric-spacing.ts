import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const COPY_DIRECTORIES = [
  "api/src/modules/contact/emails/i18n",
  "packages/configuration/src",
  "website/src/constants",
  "website/src/i18n/pl",
];

const LETTER_PATTERN = "a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ";
const CURRENCY_PATTERN = "(?:zł|€|PLN|EUR)";
const UNIT_PATTERN = [
  "dni",
  "dnia",
  "dzień",
  "tygodni",
  "tygodnie",
  "tygodnia",
  "tygodniu",
  "tyg\\.",
  "miesięcy",
  "miesiące",
  "miesiąc",
  "mies\\.",
  "godzin",
  "godzinach",
  "godz\\.",
  "godz",
  "minut",
  "minutach",
  "min\\.",
  "min",
  "sekund",
  "sek\\.",
  "lat",
  "latach",
  "roku",
  "rok",
  "osób",
  "osoby",
  "osoba",
  "osobowy",
  "osobowe",
  "modułów",
  "moduły",
  "moduł",
  "tys\\.",
  "MB",
  "GB",
  "KB",
  "ms",
  "h",
  "URL",
].join("|");
const BILLING_TERM_PATTERN = [
  "netto",
  "brutto",
  "jednorazowo",
  "miesięcznie",
  "rocznie",
  "rok",
  "roku",
  "godz\\.",
].join("|");

const restoreRegularSpaces = (text: string): string =>
  text.replaceAll(/[\u{00A0}\u{202F}]/gu, " ");

const normalizeEmDashes = (text: string): string =>
  text
    .replaceAll(/(\S)—(\S)/gu, "$1 – $2")
    .replaceAll("—", "–");

const normalizeNumericRanges = (text: string): string =>
  text
    .replaceAll(/(?<=\d) *– *(?=\d)/gu, "–")
    .replaceAll(/(?<=\d) - (?=\d)/gu, "–");

const groupThousandsWithNoBreakSpaces = (text: string): string =>
  text.replaceAll(/(?<=\d) (?=\d{3}(?!\d))/gu, "\u{00A0}");

const bindCurrenciesToAmounts = (text: string): string =>
  text.replaceAll(
    new RegExp(
      `(?<=[0-9+]) (?=${CURRENCY_PATTERN}(?![${LETTER_PATTERN}]))`,
      "gu",
    ),
    "\u{00A0}",
  );

const removeSpacesAroundSlashUnits = (text: string): string =>
  text.replaceAll(
    / ?\/ ?(?=(?:mies\.|miesięcznie|rok|roku|godz\.))/gu,
    "/",
  );

const bindBillingTermsToCurrencies = (text: string): string =>
  text.replaceAll(
    new RegExp(
      `(${CURRENCY_PATTERN}) (?=${BILLING_TERM_PATTERN}(?![${LETTER_PATTERN}]))`,
      "gu",
    ),
    "$1\u{00A0}",
  );

const bindNettoToMonthAbbreviations = (text: string): string =>
  text.replaceAll(/(?<=mies\.) (?=(?:netto|brutto))/gu, "\u{00A0}");

const bindUnitsToAmounts = (text: string): string =>
  text.replaceAll(
    new RegExp(
      `(?<=[0-9+]) (?=${UNIT_PATTERN}(?![${LETTER_PATTERN}]))`,
      "gu",
    ),
    "\u{00A0}",
  );

const NUMERIC_SPACING_TRANSFORMS = [
  normalizeEmDashes,
  normalizeNumericRanges,
  groupThousandsWithNoBreakSpaces,
  bindCurrenciesToAmounts,
  removeSpacesAroundSlashUnits,
  bindBillingTermsToCurrencies,
  bindNettoToMonthAbbreviations,
  bindUnitsToAmounts,
];

const normalizeNumericSpacing = (input: string): string => {
  let normalized = restoreRegularSpaces(input);

  for (const transform of NUMERIC_SPACING_TRANSFORMS) {
    normalized = transform(normalized);
  }

  return normalized;
};

const COPY_FILE_EXTENSIONS = [
  ".json",
  ".md",
];

const isCopyFile = (fileName: string): boolean =>
  COPY_FILE_EXTENSIONS.some(extension => fileName.endsWith(extension));

const copyFiles = (directory: string): string[] => {
  if (!fs.existsSync(directory)) {
    return [];
  }

  const files: string[] = [];

  for (const entry of fs.readdirSync(
    directory,
    { withFileTypes: true },
  )) {
    const fullPath = path.join(
      directory,
      entry.name,
    );

    if (entry.isDirectory()) {
      files.push(...copyFiles(fullPath));
    }
    else if (isCopyFile(entry.name)) {
      files.push(fullPath);
    }
  }

  return files;
};

const listCopyFiles = (root: string): string[] =>
  COPY_DIRECTORIES.flatMap(directory =>
    copyFiles(path.join(root, directory)));

const main = (): void => {
  const root = process.cwd();
  const check = process.argv.includes("--check");
  const files = listCopyFiles(root);
  const drifted: string[] = [];

  for (const file of files) {
    const content = fs.readFileSync(
      file,
      "utf8",
    );
    const normalized = normalizeNumericSpacing(content);

    if (content === normalized) {
      continue;
    }

    drifted.push(path.relative(root, file));

    if (!check) {
      fs.writeFileSync(
        file,
        normalized,
      );
    }
  }

  if (check && drifted.length > 0) {
    console.error("Copy files need numeric spacing normalization:");
    for (const file of drifted) {
      console.error(`- ${file}`);
    }

    process.exit(1);
  }

  if (!check && drifted.length > 0) {
    console.log(`Normalized numeric spacing in ${drifted.length} file(s).`);
  }
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main();
}

export { COPY_DIRECTORIES, listCopyFiles, normalizeNumericSpacing };
