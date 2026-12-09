import { describe, expect, it } from "vitest";

import emailCopy from "./pl.json";

const RESPONSE_TIME = /(?:dzień|dnia|dniu|dni)\s+robocz|24 h/gu;

const countResponseTime = (value: string): number =>
  value.match(RESPONSE_TIME)?.length ?? 0;

describe(
  "transactional email copy",
  () => {
    it(
      "removes the 24 h parenthetical everywhere",
      () => {
        expect(JSON.stringify(emailCopy))
          .not.toContain("do 24 h");
      },
    );

    it(
      "states the response time once per standard email",
      () => {
        const delivered = emailCopy.delivered;

        expect(delivered.subject)
          .not.toMatch(/dzień robocz|24 h/u);
        expect(delivered.heading)
          .not.toMatch(/dzień robocz|24 h/u);
        expect(delivered.plainTextTitle)
          .not.toMatch(/dzień robocz|24 h/u);
        expect(delivered.preview)
          .not.toMatch(/dzień robocz|24 h/u);
        expect(countResponseTime(delivered.intro))
          .toBe(1);
      },
    );

    it(
      "states the response time once per configurator email",
      () => {
        const delivered = emailCopy.deliveredConfigurator;

        expect(delivered.subject)
          .not.toMatch(/dzień robocz|24 h/u);
        expect(delivered.heading)
          .not.toMatch(/dzień robocz|24 h/u);
        expect(delivered.plainTextTitle)
          .not.toMatch(/dzień robocz|24 h/u);
        expect(delivered.preview)
          .not.toMatch(/dzień robocz|24 h/u);
        expect(countResponseTime(delivered.intro))
          .toBe(1);
      },
    );

    it(
      "keeps the ledger disclaimer free of response-time promises",
      () => {
        expect(emailCopy.ledger.disclaimer)
          .not.toMatch(/dzień robocz|24 h/u);
        expect(emailCopy.ledger.disclaimer)
          .toContain("oferty handlowej");
        expect(emailCopy.ledger.opex)
          .toContain("(OPEX)");
      },
    );
  },
);
