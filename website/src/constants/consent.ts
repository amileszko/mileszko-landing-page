import { z } from "@mileszko-landing-page/contact/zod";

const CONSENT_COOKIE_NAME = "cookieConsent";
const CONSENT_COOKIE_MAX_AGE = 365 * 24 * 60 * 60;
const CURRENT_CONSENT_VERSION = 1;

const ConsentCategoryIdSchema = z.enum(
  [
    "necessary",
    "statistics",
  ],
);

const CookieConsentSchema = z.object(
  {
    categories: z.object(
      {
        necessary: z.literal(true),
        statistics: z.boolean(),
      },
    )
      .strict(),
    ts: z.iso.datetime(),
    v: z.literal(CURRENT_CONSENT_VERSION),
  },
)
  .strict();

type ConsentCategoryId = z.infer<typeof ConsentCategoryIdSchema>;
type CookieConsentRecord = z.infer<typeof CookieConsentSchema>;

const parseCookieConsent = (
  value: unknown,
): CookieConsentRecord | undefined => {
  const result = CookieConsentSchema.safeParse(value);

  return result.success ? result.data : undefined;
};

const createCookieConsent = (statistics: boolean): CookieConsentRecord => ({
  categories: {
    necessary: true,
    statistics,
  },
  ts: new Date()
    .toISOString(),
  v: CURRENT_CONSENT_VERSION,
});

const hasStatisticsConsent = (
  record: CookieConsentRecord | undefined,
): boolean =>
  record?.categories.statistics ?? false;

export {
  CONSENT_COOKIE_MAX_AGE,
  CONSENT_COOKIE_NAME,
  type ConsentCategoryId,
  ConsentCategoryIdSchema,
  type CookieConsentRecord,
  CookieConsentSchema,
  createCookieConsent,
  CURRENT_CONSENT_VERSION,
  hasStatisticsConsent,
  parseCookieConsent,
};
