import { describe, expect, it } from "vitest";

import {
  guardEmailText,
  guardEscapedEmailHtml,
  HTML_ZWNJ,
  stripEmailGuards,
  ZERO_WIDTH_NON_JOINER,
} from "./autoLinkGuard";

describe(
  "autoLinkGuard",
  () => {
    it(
      "neutralizes Polish abbreviations colliding with TLDs like m.in. and tech names",
      () => {
        const guarded = guardEscapedEmailHtml(
          "Audyt (m.in. OWASP, RODO) oraz Node.js",
        );

        expect(guarded)
          .toContain(`m${HTML_ZWNJ}.in.`);
        expect(guarded)
          .toContain(`Node${HTML_ZWNJ}.js`);
        expect(stripEmailGuards(guarded))
          .toBe("Audyt (m.in. OWASP, RODO) oraz Node.js");
      },
    );

    it(
      "neutralizes numeric ranges, grouped prices, postal codes, street numbers and NIP",
      () => {
        const guarded = guardEscapedEmailHtml(
          "9\u{00A0}000–12\u{00A0}000\u{00A0}zł, 2–3 tyg., ul. Szamarzewskiego 21/lok. 2, 60-514 Poznań, NIP: 2810095737",
        );

        expect(guarded)
          .toContain(`9\u{00A0}${HTML_ZWNJ}000–${HTML_ZWNJ}12\u{00A0}${HTML_ZWNJ}000`);
        expect(guarded)
          .toContain(`2–${HTML_ZWNJ}3`);
        expect(guarded)
          .toContain(`21/${HTML_ZWNJ}lok.`);
        expect(guarded)
          .toContain(`60-${HTML_ZWNJ}514`);
        expect(guarded)
          .toContain(`281${HTML_ZWNJ}009${HTML_ZWNJ}5737`);
        expect(stripEmailGuards(guarded))
          .toBe("9\u{00A0}000–12\u{00A0}000\u{00A0}zł, 2–3 tyg., ul. Szamarzewskiego 21/lok. 2, 60-514 Poznań, NIP: 2810095737");
      },
    );

    it(
      "uses raw ZWNJ for React JSX email text and strips it cleanly for plain text",
      () => {
        const guarded = guardEmailText("ul. A 21/lok. 2, 60-514, NIP: 2810095737, m.in.");

        expect(guarded)
          .toContain(`m${ZERO_WIDTH_NON_JOINER}.in.`);
        expect(guarded)
          .toContain(`281${ZERO_WIDTH_NON_JOINER}009${ZERO_WIDTH_NON_JOINER}5737`);
        expect(stripEmailGuards(guarded))
          .toBe("ul. A 21/lok. 2, 60-514, NIP: 2810095737, m.in.");
      },
    );
  },
);
