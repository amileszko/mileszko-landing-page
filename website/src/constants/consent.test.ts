import { describe, expect, it } from "vitest";

import {
  CONSENT_COOKIE_MAX_AGE,
  CONSENT_COOKIE_NAME,
  ConsentCategoryIdSchema,
  createCookieConsent,
  CURRENT_CONSENT_VERSION,
  hasStatisticsConsent,
  parseCookieConsent,
} from "./consent";

describe(
  "cookie consent",
  () => {
    it(
      "parses a valid versioned consent record",
      () => {
        const record = {
          categories: {
            necessary: true,
            statistics: true,
          },
          ts: "2026-11-29T10:00:00.000Z",
          v: CURRENT_CONSENT_VERSION,
        } as const;

        expect(parseCookieConsent(record))
          .toEqual(record);
        expect(hasStatisticsConsent(record))
          .toBe(true);
      },
    );

    it(
      "rejects the legacy localized-category format",
      () => {
        expect(
          parseCookieConsent({
            acceptedCookiesCategoriesNames: [
              "Niezbędne",
              "Statystyka",
            ],
          }),
        )
          .toBeUndefined();
      },
    );

    it(
      "rejects an outdated consent version",
      () => {
        expect(
          parseCookieConsent({
            categories: {
              necessary: true,
              statistics: true,
            },
            ts: "2026-11-29T10:00:00.000Z",
            v: CURRENT_CONSENT_VERSION - 1,
          }),
        )
          .toBeUndefined();
      },
    );

    it(
      "creates a record with necessary consent and the requested statistics state",
      () => {
        const record = createCookieConsent(false);

        expect(record.categories)
          .toEqual({
            necessary: true,
            statistics: false,
          });
        expect(record.v)
          .toBe(CURRENT_CONSENT_VERSION);
        expect(record.ts)
          .toMatch(/^\d{4}-\d{2}-\d{2}T/);
        expect(hasStatisticsConsent(record))
          .toBe(false);
      },
    );

    it(
      "exposes the stable cookie name, lifetime and category ids",
      () => {
        expect(CONSENT_COOKIE_NAME)
          .toBe("cookieConsent");
        expect(CONSENT_COOKIE_MAX_AGE)
          .toBe(31_536_000);
        expect(ConsentCategoryIdSchema.options)
          .toEqual([
            "necessary",
            "statistics",
          ]);
        expect(ConsentCategoryIdSchema.safeParse("necessary").success)
          .toBe(true);
        expect(ConsentCategoryIdSchema.safeParse("statistics").success)
          .toBe(true);
        expect(ConsentCategoryIdSchema.safeParse("marketing").success)
          .toBe(false);
      },
    );

    it(
      "treats missing or non-statistics records as denied",
      () => {
        expect(hasStatisticsConsent(undefined))
          .toBe(false);
        expect(hasStatisticsConsent(createCookieConsent(false)))
          .toBe(false);
        expect(hasStatisticsConsent(createCookieConsent(true)))
          .toBe(true);
      },
    );
  },
);
