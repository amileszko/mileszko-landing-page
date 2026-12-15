import { z } from "./zod";

const CONFIGURATOR_PATH = "/wycena";

const LOCAL_HOSTNAMES = new Set([
  "127.0.0.1",
  "localhost",
]);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const optionalDisplayText = z.unknown()
  .optional()
  .transform(value => (isNonEmptyString(value) ? value : undefined));

const lineItemSchema = z.object({
  id: z.string()
    .optional(),
  label: z.string()
    .refine(isNonEmptyString),
  priceDeltaLabel: z.string()
    .refine(isNonEmptyString),
});

const configurationSummarySchema = z.object({
  contextItems: z.unknown()
    .optional()
    .transform(value => (
      Array.isArray(value) ? value.filter(isNonEmptyString) : []
    )),
  extraNoteLabel: optionalDisplayText,
  lineItems: z.unknown()
    .optional()
    .transform(value => (
      Array.isArray(value) ?
        value.flatMap((item) => {
          const parsed = lineItemSchema.safeParse(item);

          return parsed.success ? [parsed.data] : [];
        }) :
        []
    )),
  moduleCode: optionalDisplayText,
  moduleTitle: optionalDisplayText,
  opexLabel: optionalDisplayText,
  resumeUrl: optionalDisplayText,
  safeStartLabel: optionalDisplayText,
  timelineLabel: optionalDisplayText,
  totalLabel: optionalDisplayText,
});

type ConfigurationSummary = z.output<typeof configurationSummarySchema>;

const isSafeConfiguratorResumeUrl = (
  value: string | undefined,
  websiteOrigin: string,
): boolean => {
  try {
    const url = new URL(String(value));
    const configuredOrigin = new URL(websiteOrigin);
    const isLocalOrigin = LOCAL_HOSTNAMES.has(configuredOrigin.hostname);

    const isAllowedProtocol = url.protocol === "https:" ||
      (url.protocol === "http:" && isLocalOrigin);

    return isAllowedProtocol &&
      url.origin === configuredOrigin.origin &&
      url.pathname === CONFIGURATOR_PATH;
  }
  catch {
    return false;
  }
};

const assertSafeConfiguratorResumeUrl = (
  resumeUrl: string,
  websiteOrigin: string,
): void => {
  if (!isSafeConfiguratorResumeUrl(resumeUrl, websiteOrigin)) {
    throw new Error("Unsafe configurator resume URL.");
  }
};

export {
  assertSafeConfiguratorResumeUrl,
  type ConfigurationSummary,
  configurationSummarySchema,
  CONFIGURATOR_PATH,
  isSafeConfiguratorResumeUrl,
};
