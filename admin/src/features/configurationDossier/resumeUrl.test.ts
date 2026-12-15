import { describe, expect, it } from "vitest";

import { isSafeConfiguratorResumeUrl } from "./resumeUrl";

const PRODUCTION_ORIGIN = "https://mileszko.pl";

describe(
  "isSafeConfiguratorResumeUrl",
  () => {
    it(
      "validates the canonical configurator URL",
      () => {
        for (const url of [
          "https://mileszko.pl/wycena?t=mvp",
          "https://mileszko.pl/wycena",
        ]) {
          expect(isSafeConfiguratorResumeUrl(
            url,
            PRODUCTION_ORIGIN,
          ))
            .toBe(true);
        }

        for (const url of [
          [
            "http:",
            "//mileszko.pl/wycena?t=mvp",
          ].join(""),
          "https://mileszko.pl.evil.example/wycena?t=mvp",
          "https://mileszko.pl/oferta",
          [
            "java",
            "script:alert(1)",
          ].join(""),
          "",
          " ".repeat(3),
          undefined,
        ]) {
          expect(isSafeConfiguratorResumeUrl(
            url,
            PRODUCTION_ORIGIN,
          ))
            .toBe(false);
        }
      },
    );

    it(
      "uses the provided website origin",
      () => {
        expect(isSafeConfiguratorResumeUrl(
          "https://staging.mileszko.pl/wycena?t=mvp",
          "https://staging.mileszko.pl",
        ))
          .toBe(true);
        expect(isSafeConfiguratorResumeUrl(
          "https://mileszko.pl/wycena?t=mvp",
          "https://staging.mileszko.pl",
        ))
          .toBe(false);
      },
    );

    it(
      "rejects http for a non-local website origin",
      () => {
        expect(isSafeConfiguratorResumeUrl(
          [
            "http:",
            "//staging.example.com/wycena?t=mvp",
          ].join(""),
          [
            "http:",
            "//staging.example.com",
          ].join(""),
        ))
          .toBe(false);
      },
    );

    it(
      "allows http only when the website origin is local",
      () => {
        expect(isSafeConfiguratorResumeUrl(
          "http://127.0.0.1:4173/wycena?t=mvp",
          "http://127.0.0.1:4173",
        ))
          .toBe(true);
        expect(isSafeConfiguratorResumeUrl(
          "http://localhost:4173/wycena",
          "http://localhost:4173",
        ))
          .toBe(true);
        expect(isSafeConfiguratorResumeUrl(
          "http://127.0.0.1:4173/wycena",
          PRODUCTION_ORIGIN,
        ))
          .toBe(false);
        expect(isSafeConfiguratorResumeUrl(
          [
            "http:",
            "//files.example.com/wycena",
          ].join(""),
          [
            "http:",
            "//files.example.com",
          ].join(""),
        ))
          .toBe(false);
        expect(isSafeConfiguratorResumeUrl(
          "https://mileszko.pl/wycena",
          "not a url",
        ))
          .toBe(false);
        expect(isSafeConfiguratorResumeUrl(
          "ftp://127.0.0.1/wycena",
          "ftp://127.0.0.1",
        ))
          .toBe(false);
      },
    );
  },
);
