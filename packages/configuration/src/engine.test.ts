import { describe, expect, it } from "vitest";

import {
  ENTERPRISE_GUARDRAIL_LABEL,
  TRACK_CATALOG,
  TRACK_IDS,
} from "./catalog";
import {
  buildComputedConfigurationSummary,
  buildConfiguratorSummary,
  buildConfiguratorTopic,
  CONFIGURATOR_INBOX_FALLBACK,
  formatOptionPriceLabel,
  formatProjectTotalLabel,
} from "./engine";
import { ConfiguratorStateSchema, DEFAULT_CONFIGURATOR_STATES } from "./schema";

const EMOJI_PATTERN = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

const getMvpOption = (
  fieldId: string,
  optionId: string,
) => {
  const option = TRACK_CATALOG.mvp.fields[fieldId].options?.find(
    candidate => candidate.id === optionId,
  );

  if (!option) {
    throw new Error(`Missing MVP option ${fieldId}.${optionId}`);
  }

  return option;
};

describe(
  "configurator catalog",
  () => {
    it(
      "defines five tracks with resolvable steps, fields and defaults",
      () => {
        expect(TRACK_IDS)
          .toEqual([
            "mvp",
            "ai",
            "rescue",
            "audit",
            "advisory",
          ]);

        for (const trackId of TRACK_IDS) {
          const track = TRACK_CATALOG[trackId];

          expect(track.moduleCode)
            .toMatch(/^MOD\. 0[1-5]$/);
          expect(track.shortTitle.length)
            .toBeGreaterThan(0);
          expect(track.steps.length)
            .toBeGreaterThan(0);

          for (const step of track.steps) {
            for (const fieldId of step.fields) {
              const field = track.fields[fieldId];

              const options = field.options ?? [];

              expect(field)
                .toBeDefined();
              expect(options.length)
                .toBeGreaterThan(0);
              expect(new Set(options.map(option => option.id)).size)
                .toBe(options.length);
            }
          }

          for (const fieldId of Object.keys(
            DEFAULT_CONFIGURATOR_STATES[trackId],
          )) {
            if (fieldId !== "t") {
              expect(track.fields[fieldId])
                .toBeDefined();
            }
          }
        }
      },
    );

    it(
      "keeps user-facing catalog copy emoji-free",
      () => {
        const strings = TRACK_IDS.flatMap((trackId) => {
          const track = TRACK_CATALOG[trackId];

          return [
            track.moduleTitle,
            track.shortTitle,
            ...track.steps.map(step => step.title),
            ...Object.values(track.fields)
              .flatMap(field => [
                field.label,
                ...(field.options ?? []).flatMap(option => [
                  option.label,
                  ...(option.note ? [option.note] : []),
                  ...(option.explainer ? [option.explainer] : []),
                ]),
              ]),
          ];
        });

        expect(strings.filter(value => EMOJI_PATTERN.test(value)))
          .toEqual([]);
      },
    );
  },
);

describe(
  "configurator schema",
  () => {
    it(
      "applies defaults and rejects unknown keys or option ids",
      () => {
        const parsed = ConfiguratorStateSchema.safeParse({ t: "mvp" });

        expect(parsed.success)
          .toBe(true);

        if (parsed.success) {
          expect(parsed.data)
            .toMatchObject({
              addons: [],
              care: "warranty_30",
              hosting: "cloud_eu",
              readiness: "idea",
              safeStart: false,
              scale: "mvp",
              t: "mvp",
            });
        }

        expect(ConfiguratorStateSchema.safeParse({
          extra: true,
          t: "mvp",
        }).success)
          .toBe(false);
        expect(ConfiguratorStateSchema.safeParse({
          scale: "enterprise",
          t: "mvp",
        }).success)
          .toBe(false);
        expect(ConfiguratorStateSchema.safeParse({ t: "unknown" }).success)
          .toBe(false);
        expect(ConfiguratorStateSchema.safeParse({
          addons: [
            "payments",
            "payments",
          ],
          t: "mvp",
        }).success)
          .toBe(false);
      },
    );
  },
);

describe(
  "configurator engine",
  () => {
    it(
      "calculates the default MVP estimate, timeline and OPEX",
      () => {
        const summary = buildConfiguratorSummary(
          DEFAULT_CONFIGURATOR_STATES.mvp,
        );

        expect(summary.totalLabel)
          .toBe("39\u{00A0}500–52\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(summary.timelineLabel)
          .toBe("4–6\u{00A0}tyg.");
        expect(summary.opexLabel)
          .toBe("150–350\u{00A0}zł/mies.");
        expect(summary.lineItems.map(item => item.id))
          .toEqual([
            "idea",
            "mvp",
          ]);
        expect(summary.lineItems.map(item => item.priceDeltaLabel))
          .toEqual([
            "+4\u{00A0}500\u{00A0}zł",
            "35\u{00A0}000–48\u{00A0}000\u{00A0}zł",
          ]);
        expect(summary.safeStartLabel)
          .toBeUndefined();
      },
    );

    it(
      "uses the shared 20 000 zł AI RAG floor",
      () => {
        const summary = buildConfiguratorSummary(
          DEFAULT_CONFIGURATOR_STATES.ai,
        );

        expect(summary.totalLabel)
          .toBe("20\u{00A0}000–28\u{00A0}000\u{00A0}zł\u{00A0}netto");
        expect(summary.timelineLabel)
          .toBe("3–5\u{00A0}tyg.");
        expect(summary.opexLabel)
          .toBe("100–500\u{00A0}zł/mies.");
      },
    );

    it(
      "formats option tile prices consistently with the receipt",
      () => {
        expect(formatOptionPriceLabel(getMvpOption("readiness", "idea")))
          .toBe("+4\u{00A0}500\u{00A0}zł");
        expect(formatOptionPriceLabel(getMvpOption("scale", "mvp")))
          .toBe("35\u{00A0}000–48\u{00A0}000\u{00A0}zł");
        expect(formatOptionPriceLabel(getMvpOption("hosting", "cloud_eu")))
          .toBe("W cenie");
        expect(formatOptionPriceLabel(getMvpOption("care", "sla_care")))
          .toBe("Wycena indywidualna");
      },
    );

    it(
      "removes the Blueprint add-on when the client has a ready specification",
      () => {
        const summary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          readiness: "ready_spec",
        });

        expect(summary.totalLabel)
          .toBe("35\u{00A0}000–48\u{00A0}000\u{00A0}zł\u{00A0}netto");
        expect(summary.timelineLabel)
          .toBe("3,5–5,5\u{00A0}tyg.");
        expect(summary.lineItems.map(item => item.id))
          .toEqual(["mvp"]);
      },
    );

    it(
      "exposes the safe-start credit without reducing the full project range",
      () => {
        const mvp = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          safeStart: true,
        });
        const rescue = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.rescue,
          startMode: "diag_first",
        });

        expect(mvp.safeStartLabel)
          .toContain("Blueprint");
        expect(mvp.safeStartLabel)
          .toContain("4\u{00A0}500\u{00A0}zł");
        expect(mvp.totalLabel)
          .toBe("39\u{00A0}500–52\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(rescue.safeStartLabel)
          .toContain("2\u{00A0}500\u{00A0}zł");
        expect(rescue.totalLabel)
          .toBe("6\u{00A0}500–11\u{00A0}000\u{00A0}zł\u{00A0}netto");
      },
    );

    it(
      "applies the 90 000 zł enterprise guardrail label",
      () => {
        expect(formatProjectTotalLabel({
          max: 120_000,
          min: 90_000,
        }))
          .toBe(ENTERPRISE_GUARDRAIL_LABEL);
        expect(formatProjectTotalLabel({
          max: 89_999,
          min: 89_999,
        }))
          .toBe("89\u{00A0}999\u{00A0}zł\u{00A0}netto");
      },
    );

    it(
      "calculates the AI privacy and scale add-ons",
      () => {
        const summary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.ai,
          dataSources: [
            "files_base",
            "erp_crm",
          ],
          privacy: "on_prem_llm",
          process: "multi_workflow",
          teamScale: "public_247",
        });

        expect(summary.totalLabel)
          .toBe("44\u{00A0}000–74\u{00A0}000\u{00A0}zł\u{00A0}netto");
        expect(summary.timelineLabel)
          .toBe("6,5–8,5\u{00A0}tyg.");
        expect(summary.opexLabel)
          .toBe("1\u{00A0}350–4\u{00A0}000\u{00A0}zł/mies.");
      },
    );

    it(
      "calculates rescue, audit and advisory outcomes",
      () => {
        const audit = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.audit,
          purpose: "audit_360",
          scale: "scale_l",
        });
        const advisory = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.advisory,
          engagement: "consult_90m",
        });

        expect(audit.totalLabel)
          .toBe("13\u{00A0}500–23\u{00A0}000\u{00A0}zł\u{00A0}netto");
        expect(audit.timelineLabel)
          .toBe("5–8\u{00A0}dni");
        expect(audit.extraNoteLabel)
          .toContain("240\u{00A0}000+");
        expect(advisory.totalLabel)
          .toBe("1\u{00A0}200\u{00A0}zł\u{00A0}netto (jednorazowo)");
        expect(advisory.timelineLabel)
          .toBe("termin w 2\u{00A0}dni robocze");
      },
    );

    it(
      "keeps selected advisory challenges as context items",
      () => {
        const summary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.advisory,
          challenges: [
            "supervision",
            "ai_rodo",
          ],
        });

        expect(summary.contextItems)
          .toEqual([
            "Nadzór nad wykonawcą IT",
            "Wdrożenie AI i zgodność z RODO",
          ]);
      },
    );

    it(
      "handles the custom and monthly advisory engagements",
      () => {
        const monthly = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.advisory,
          engagement: "architect_30h",
        });
        const custom = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.advisory,
          engagement: "b2b_dedicated",
        });

        expect(monthly.totalLabel)
          .toBe("10\u{00A0}000–16\u{00A0}000\u{00A0}zł/mies.\u{00A0}netto");
        expect(monthly.timelineLabel)
          .toBe("stała współpraca miesięczna");
        expect(custom.totalLabel)
          .toBe("Wycena indywidualna w 1\u{00A0}dzień roboczy");
        expect(custom.totalMin)
          .toBeUndefined();
        expect(custom.totalMax)
          .toBeUndefined();
      },
    );

    it(
      "builds the server-trusted summary, resume URL and topic",
      () => {
        const state = DEFAULT_CONFIGURATOR_STATES.mvp;
        const summary = buildComputedConfigurationSummary(
          state,
          "https://mileszko.pl/",
        );
        const topic = buildConfiguratorTopic(summary);

        expect(summary.rawState)
          .toEqual(state);
        expect(summary.resumeUrl)
          .toMatch(/^https:\/\/mileszko\.pl\/wycena\?t=mvp&/);
        expect(topic)
          .toBe(
            "[Wycena z konfiguratora] Budowa aplikacji webowych i SaaS MVP (39\u{00A0}500–52\u{00A0}500\u{00A0}zł\u{00A0}netto)",
          );
        expect(CONFIGURATOR_INBOX_FALLBACK)
          .toContain("konfiguratora");
      },
    );

    it(
      "omits optional labels for the default advisory offer",
      () => {
        const advisory = buildConfiguratorSummary(
          DEFAULT_CONFIGURATOR_STATES.advisory,
        );

        expect(advisory.extraNoteLabel)
          .toBeUndefined();
        expect(advisory.opexLabel)
          .toBeUndefined();
        expect(advisory.guardrailApplied)
          .toBe(false);
        expect(advisory.totalMin)
          .toBe(5000);
        expect(advisory.totalMax)
          .toBe(6500);
      },
    );

    it(
      "keeps care notes out of line items and exposes them as context",
      () => {
        const summary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          care: "sla_care",
        });

        expect(summary.lineItems.map(item => item.id))
          .not.toContain("sla_care");
        expect(summary.extraNoteLabel)
          .toContain("Opcjonalna opieka SLA");
      },
    );

    it(
      "does not mark rescue full-scope engagements as a safe start",
      () => {
        const summary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.rescue,
          startMode: "full_scope",
        });

        expect(summary.safeStartLabel)
          .toBeUndefined();
      },
    );
  },
);
