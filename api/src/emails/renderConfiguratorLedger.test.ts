import { describe, expect, it } from "vitest";

import {
  buildComputedConfigurationSummary,
  type ComputedConfigurationSummary,
  DEFAULT_CONFIGURATOR_STATES,
} from "../configurator";
import { renderConfiguratorLedger } from "./renderConfiguratorLedger";

const buildSummary = (): ComputedConfigurationSummary =>
  buildComputedConfigurationSummary(
    DEFAULT_CONFIGURATOR_STATES.mvp,
    "https://mileszko.pl",
  );

describe(
  "renderConfiguratorLedger",
  () => {
    it(
      "renders the module, line items and totals",
      () => {
        const summary = buildSummary();
        const ledger = renderConfiguratorLedger(summary);

        expect(ledger.html)
          .toContain(summary.moduleCode);
        expect(ledger.html)
          .toContain(summary.moduleTitle);
        expect(ledger.html)
          .toContain(summary.totalLabel);
        expect(ledger.html)
          .toContain(summary.timelineLabel);
        expect(ledger.html)
          .toContain(summary.resumeUrl.replaceAll("&", "&amp;"));
        expect(ledger.text)
          .toContain(summary.totalLabel);
        expect(ledger.text)
          .toContain(summary.resumeUrl);

        for (const item of summary.lineItems) {
          expect(ledger.html)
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
          .toContain("Wdrożenie AI i zgodność z RODO");
        expect(ledger.html)
          .toContain("border-top:1.5px dashed #D6D6CE");
        expect(ledger.html)
          .toContain("'JetBrains Mono','Courier New',monospace");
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
  },
);
