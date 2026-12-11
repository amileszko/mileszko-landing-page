import { describe, expect, it } from "vitest";

import {
  buildAdminContentSecurityPolicy,
  buildWebsiteContentSecurityPolicy,
  CACHE_CONTROL_NO_STORE,
  CONTACT_API_PERMISSIONS_POLICY,
  PERMISSIONS_POLICY,
  REFERRER_POLICY,
  X_CONTENT_TYPE_OPTIONS,
  X_FRAME_OPTIONS,
  X_ROBOTS_TAG,
} from "./headers";

describe(
  "security header constants",
  () => {
    it(
      "keeps the exact static header values",
      () => {
        expect({
          CACHE_CONTROL_NO_STORE,
          CONTACT_API_PERMISSIONS_POLICY,
          PERMISSIONS_POLICY,
          REFERRER_POLICY,
          X_CONTENT_TYPE_OPTIONS,
          X_FRAME_OPTIONS,
          X_ROBOTS_TAG,
        })
          .toEqual({
            CACHE_CONTROL_NO_STORE: "no-store",
            CONTACT_API_PERMISSIONS_POLICY:
              "camera=(), microphone=(), geolocation=()",
            PERMISSIONS_POLICY:
              "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
            REFERRER_POLICY: "strict-origin-when-cross-origin",
            X_CONTENT_TYPE_OPTIONS: "nosniff",
            X_FRAME_OPTIONS: "DENY",
            X_ROBOTS_TAG: "noindex, nofollow",
          });
      },
    );

    it(
      "builds the admin content security policy",
      () => {
        expect(buildAdminContentSecurityPolicy("api.admin.mileszko.pl"))
          .toBe([
            "default-src 'self'",
            "base-uri 'none'",
            "object-src 'none'",
            "frame-ancestors 'none'",
            "form-action 'self'",
            "script-src 'self'",
            "style-src 'self'",
            "img-src 'self' data:",
            "connect-src 'self' https://api.admin.mileszko.pl https://*.amazoncognito.com",
            "upgrade-insecure-requests",
          ].join("; "));
      },
    );

    it(
      "builds the website content security policy",
      () => {
        expect(buildWebsiteContentSecurityPolicy("api.mileszko.pl"))
          .toBe([
            "default-src 'self'",
            "base-uri 'none'",
            "object-src 'none'",
            "frame-ancestors 'none'",
            "form-action 'self'",
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com",
            "font-src 'self'",
            "connect-src 'self' https://api.mileszko.pl https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com",
            "frame-src https://www.googletagmanager.com",
          ].join("; "));
      },
    );
  },
);
