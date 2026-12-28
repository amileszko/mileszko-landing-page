const ZERO_WIDTH_NON_JOINER = "\u{200C}";
const HTML_ZWNJ = "&#8204;";

const DOT_ABBREVIATION_OR_HOST = /([A-Za-zÀ-ž])\.([A-Za-z]{2,})/gu;
const NUMERIC_RANGE_SEPARATOR = /(\d)([–/-])(?=\d)/gu;
const LONG_DIGIT_GROUP = /(\d{3})(?=\d{3})/gu;
const DIGIT_SPACE_DIGIT = /(\d)([\u{00A0} ])(?=\d)/gu;
const STREET_SLASH_UNIT = /(\d)\/(?=[A-Za-zÀ-ž])/gu;

const insertGuard = (
  value: string,
  guard: string,
): string => value
  .replaceAll(
    DOT_ABBREVIATION_OR_HOST,
    (_match, left: string, right: string) => `${left}${guard}.${right}`,
  )
  .replaceAll(
    NUMERIC_RANGE_SEPARATOR,
    (_match, digit: string, separator: string) =>
      `${digit}${separator}${guard}`,
  )
  .replaceAll(
    STREET_SLASH_UNIT,
    (_match, digit: string) => `${digit}/${guard}`,
  )
  .replaceAll(
    LONG_DIGIT_GROUP,
    (_match, group: string) => `${group}${guard}`,
  )
  .replaceAll(
    DIGIT_SPACE_DIGIT,
    (_match, digit: string, space: string) => `${digit}${space}${guard}`,
  );

const guardEmailText = (value: string): string =>
  insertGuard(value, ZERO_WIDTH_NON_JOINER);

const guardEscapedEmailHtml = (escapedHtml: string): string =>
  insertGuard(escapedHtml, HTML_ZWNJ);

const stripEmailGuards = (value: string): string =>
  value.replaceAll(ZERO_WIDTH_NON_JOINER, "")
    .replaceAll(HTML_ZWNJ, "");

export {
  guardEmailText,
  guardEscapedEmailHtml,
  HTML_ZWNJ,
  stripEmailGuards,
  ZERO_WIDTH_NON_JOINER,
};
