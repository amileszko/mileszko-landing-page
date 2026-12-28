import {
  buildComputedConfigurationSummary,
  type ComputedConfigurationSummary,
  DEFAULT_CONFIGURATOR_STATES,
} from "@mileszko-landing-page/configuration";
import { describe, expect, it } from "vitest";

import { HTML_ZWNJ, stripEmailGuards } from "./autoLinkGuard";
import {
  escapeHtml,
  renderConfiguratorLedger,
} from "./renderConfiguratorLedger";

const buildSummary = (): ComputedConfigurationSummary =>
  buildComputedConfigurationSummary(
    DEFAULT_CONFIGURATOR_STATES.mvp,
    "https://mileszko.pl",
  );

const buildFullSummary = (): ComputedConfigurationSummary => ({
  ...buildSummary(),
  contextItems: [
    "Nadzór <IT>",
    "RODO & AI",
  ],
  extraNoteLabel: "Notatka <klienta>",
  lineItems: [
    {
      id: "module",
      label: "Aplikacja <MVP>",
      priceDeltaLabel: "30 000 zł",
    },
    {
      id: "care",
      label: "Opieka 'SLA'",
      priceDeltaLabel: "1 500 zł",
    },
  ],
  moduleCode: "MOD. 99",
  moduleTitle: "Tytuł <modułu>",
  opexLabel: "300 zł / mies.",
  resumeUrl: "https://mileszko.pl/wycena?t=mvp",
  safeStartLabel: "Start <Etapu 1>",
  timelineLabel: "6 – 10 tygodni",
  totalLabel: "31 500 zł",
});

const buildEmptySummary = (): ComputedConfigurationSummary => ({
  ...buildSummary(),
  contextItems: [],
  extraNoteLabel: undefined,
  lineItems: [],
  opexLabel: undefined,
  resumeUrl: "https://mileszko.pl/wycena?t=mvp",
  safeStartLabel: undefined,
});

describe(
  "renderConfiguratorLedger",
  () => {
    it(
      "renders the module, line items and totals",
      () => {
        const summary = buildSummary();
        const ledger = renderConfiguratorLedger(summary);

        expect(stripEmailGuards(ledger.html))
          .toContain(summary.moduleCode);
        expect(stripEmailGuards(ledger.html))
          .toContain(summary.moduleTitle);
        expect(stripEmailGuards(ledger.html))
          .toContain(summary.totalLabel);
        expect(stripEmailGuards(ledger.html))
          .toContain(summary.timelineLabel);
        expect(ledger.html)
          .toContain(summary.resumeUrl.replaceAll("&", "&amp;"));
        expect(ledger.text)
          .toContain(summary.totalLabel);
        expect(ledger.text)
          .toContain(summary.resumeUrl);

        for (const item of summary.lineItems) {
          expect(stripEmailGuards(ledger.html))
            .toContain(item.label);
          expect(ledger.text)
            .toContain(item.label);
        }
      },
    );

    it(
      "renders advisory context items and tabular ledger values",
      () => {
        const summary = buildComputedConfigurationSummary(
          {
            ...DEFAULT_CONFIGURATOR_STATES.advisory,
            challenges: [
              "supervision",
              "ai_rodo",
            ],
          },
          "https://mileszko.pl",
        );
        const ledger = renderConfiguratorLedger(summary);

        expect(ledger.html)
          .toContain("Kontekst");
        expect(ledger.html)
          .toContain("Nadzór nad wykonawcą IT");
        expect(ledger.html)
          .toContain("Wdrożenie AI i bezpieczeństwo danych");
        expect(ledger.text)
          .toContain("Kontekst: Nadzór nad wykonawcą IT");
      },
    );

    it(
      "escapes every dynamic label in HTML",
      () => {
        const summary = {
          ...buildSummary(),
          lineItems: [
            {
              id: "xss",
              label: "<img src=x onerror=alert(1)>",
              priceDeltaLabel: "<script>alert(2)</script>",
            },
          ],
          moduleTitle: "<svg onload=alert(3)>",
        };
        const ledger = renderConfiguratorLedger(summary);

        expect(ledger.html)
          .not.toContain("<img src=x onerror=alert(1)>");
        expect(ledger.html)
          .not.toContain("<script>alert(2)</script>");
        expect(ledger.html)
          .not.toContain("<svg onload=alert(3)>");
        expect(ledger.html)
          .toContain("&lt;img src=x onerror=alert(1)&gt;");
        expect(ledger.html)
          .toContain("&lt;script&gt;alert(2)&lt;/script&gt;");
        expect(ledger.html)
          .toContain("&lt;svg onload=alert(3)&gt;");
      },
    );

    it(
      "rejects a resume URL outside the canonical wycena route",
      () => {
        const summary = {
          ...buildSummary(),
          resumeUrl: "https://evil.example/wycena?t=mvp",
        };

        expect(() => renderConfiguratorLedger(summary))
          .toThrow("Unsafe configurator resume URL.");
      },
    );

    it.each([
      "https://mileszko.pl/kontakt",
      // eslint-disable-next-line unicorn/prefer-https -- verifies insecure public origins are rejected
      "http://mileszko.pl/wycena",
    ])(
      "rejects the unsafe resume URL %s",
      (resumeUrl) => {
        expect(() => renderConfiguratorLedger(
          {
            ...buildSummary(),
            resumeUrl,
          },
          new URL(resumeUrl).origin,
        ))
          .toThrow("Unsafe configurator resume URL.");
      },
    );

    it.each([
      "https://mileszko.pl/wycena?t=mvp",
      "http://localhost:4173/wycena",
      "http://127.0.0.1:4173/wycena",
    ])(
      "accepts the safe resume URL %s",
      (resumeUrl) => {
        expect(() => renderConfiguratorLedger(
          {
            ...buildSummary(),
            resumeUrl,
          },
          new URL(resumeUrl).origin,
        ))
          .not.toThrow();
      },
    );

    it(
      "escapes every HTML-significant character",
      () => {
        expect(escapeHtml("&<>\"'"))
          .toBe("&amp;&lt;&gt;&quot;&#39;");
      },
    );

    it(
      "renders non-advisory context items, fixed totals, safe start, and VAT disclaimer",
      () => {
        const summary: ComputedConfigurationSummary = {
          ...buildSummary(),
          contextItems: ["Naprawa logowania i uprawnień (RLS)"],
          extraNoteLabel: "Zakres jednorazowy bez subskrypcji.",
          lineItems: [
            {
              id: "diag_only",
              label: "Szybka diagnoza i lista napraw (48\u{00A0}h)",
              priceDeltaLabel: "1\u{00A0}800\u{00A0}zł",
            },
          ],
          safeStartLabel: "Diagnoza odliczana od wdrożenia w 30\u{00A0}dni.",
          timelineLabel: "2\u{00A0}dni",
          totalLabel: "1\u{00A0}800\u{00A0}zł\u{00A0}netto",
          totalMax: 1800,
          totalMin: 1800,
          track: "rescue",
        };
        const ledger = renderConfiguratorLedger(summary);

        expect(stripEmailGuards(ledger.html))
          .toContain("Naprawa logowania i uprawnień (RLS)");
        expect(stripEmailGuards(ledger.html))
          .toContain("1\u{00A0}800\u{00A0}zł\u{00A0}netto");
        expect(ledger.html)
          .toContain(`1\u{00A0}${HTML_ZWNJ}800\u{00A0}zł\u{00A0}netto`);
        expect(ledger.html)
          .toContain("Bezpieczny start");
        expect(ledger.html)
          .toContain("Zakres jednorazowy bez subskrypcji.");
        expect(ledger.html)
          .toContain("+23% VAT");
        expect(ledger.text)
          .toContain("Kontekst: Naprawa logowania i uprawnień (RLS)");
        expect(ledger.text)
          .toContain("Bezpieczny start: Diagnoza odliczana od wdrożenia");
        expect(ledger.text)
          .toContain("+23% VAT");
      },
    );

    it(
      "guards m.in. abbreviations and numeric ranges in HTML while keeping plain text clean",
      () => {
        const summary = buildComputedConfigurationSummary(
          {
            ...DEFAULT_CONFIGURATOR_STATES.audit,
            purpose: "security_arch",
            scale: "scale_m",
          },
          "https://mileszko.pl",
        );
        const ledger = renderConfiguratorLedger(summary);

        expect(ledger.html)
          .toContain(`m${HTML_ZWNJ}.in.`);
        expect(ledger.html)
          .not.toContain("(m.in.");
        expect(ledger.text)
          .toContain("(m.in.");
        expect(ledger.text)
          .not.toContain(HTML_ZWNJ);
      },
    );

    it(
      "renders a complete ledger snapshot with all optional sections",
      () => {
        const ledger = renderConfiguratorLedger(buildFullSummary());

        expect(ledger)
          .toMatchSnapshot();
      },
    );

    it(
      "renders an empty ledger snapshot without optional sections",
      () => {
        const ledger = renderConfiguratorLedger(buildEmptySummary());

        expect(ledger)
          .toMatchSnapshot();
      },
    );
  },
);
