import { describe, expect, it } from "vitest";

import {
  ENTERPRISE_GUARDRAIL_LABEL,
  ENTERPRISE_GUARDRAIL_MIN,
  TRACK_CATALOG,
  TRACK_IDS,
  type TrackDefinition,
} from "./catalog";
import {
  buildComputedConfigurationSummary,
  buildConfiguratorSummary,
  buildConfiguratorTopic,
  buildTrackSummary,
  CONFIGURATOR_INBOX_FALLBACK,
  formatOptionPriceLabel,
  formatProjectTotalLabel,
  getTrackEntryPriceLabel,
  getVisibleSteps,
  isConditionMet,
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
            "rescue",
            "ai",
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
              aiModule: "none",
              care: "warranty_30",
              hosting: "cloud_eu",
              payments: "none",
              readiness: "ready_spec",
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
            "api_simple",
            "api_simple",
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
      "calculates the default MVP estimate, timeline and OPEX and adds Blueprint transparently for idea start",
      () => {
        const summary = buildConfiguratorSummary(
          DEFAULT_CONFIGURATOR_STATES.mvp,
        );

        expect(summary.totalLabel)
          .toBe("29\u{00A0}000–36\u{00A0}000\u{00A0}zł\u{00A0}netto");
        expect(summary.timelineLabel)
          .toBe("3–4,5\u{00A0}tyg.");
        expect(summary.opexLabel)
          .toBe("150–350\u{00A0}zł/mies.");
        expect(summary.lineItems.map(item => item.id))
          .toEqual(["mvp"]);
        expect(summary.lineItems.map(item => item.priceDeltaLabel))
          .toEqual(["29\u{00A0}000–36\u{00A0}000\u{00A0}zł"]);
        expect(summary.safeStartLabel)
          .toBeUndefined();

        const fromIdea = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          readiness: "idea",
        });

        expect(fromIdea.totalLabel)
          .toBe("33\u{00A0}500–40\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(fromIdea.timelineLabel)
          .toBe("3,5–5\u{00A0}tyg.");
        expect(fromIdea.lineItems.map(item => item.id))
          .toEqual([
            "mvp",
            "idea",
          ]);
        expect(fromIdea.lineItems.map(item => item.priceDeltaLabel))
          .toEqual([
            "29\u{00A0}000–36\u{00A0}000\u{00A0}zł",
            "+4\u{00A0}500\u{00A0}zł",
          ]);
        expect(fromIdea.safeStartLabel)
          .toContain("Blueprint");
        expect(fromIdea.safeStartLabel)
          .toContain("4\u{00A0}500\u{00A0}zł");
      },
    );

    it(
      "hides Steps 1.2–1.4 for standalone blueprint_only and excludes stale add-ons",
      () => {
        const state = {
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          addons: [
            "api_simple",
            "i18n",
          ],
          aiModule: "ai_advanced",
          care: "sla_growth",
          hosting: "private_vps",
          payments: "subscriptions",
          scale: "blueprint_only",
        };
        const visibleSteps = getVisibleSteps(
          TRACK_CATALOG.mvp,
          state,
        );
        const summary = buildConfiguratorSummary(state);

        expect(visibleSteps.map(step => step.id))
          .toEqual(["1.1"]);
        expect(summary.totalLabel)
          .toBe("4\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(summary.timelineLabel)
          .toBe("3–4\u{00A0}dni");
        expect(summary.opexLabel)
          .toBeUndefined();
        expect(summary.lineItems.map(item => item.id))
          .toEqual(["blueprint_only"]);
        expect(summary.safeStartLabel)
          .toContain("Sam Blueprint");
        expect(summary.extraNoteLabel)
          .toBeUndefined();
      },
    );

    it(
      "hides Step 1.2 for vibe_starter and adds one_time payments cleanly",
      () => {
        const baseState = {
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          scale: "vibe_starter",
        };
        const baseSteps = getVisibleSteps(
          TRACK_CATALOG.mvp,
          baseState,
        );
        const baseSummary = buildConfiguratorSummary(baseState);
        const withPayments = buildConfiguratorSummary({
          ...baseState,
          payments: "one_time",
        });

        expect(baseSteps.map(step => step.id))
          .toEqual([
            "1.1",
            "1.3",
            "1.4",
          ]);
        expect(baseSummary.totalLabel)
          .toBe("8\u{00A0}000–9\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(baseSummary.timelineLabel)
          .toBe("1–1,5\u{00A0}tyg.");
        expect(baseSummary.safeStartLabel)
          .toBeUndefined();
        expect(withPayments.totalLabel)
          .toBe("11\u{00A0}000–12\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(withPayments.timelineLabel)
          .toBe("1,5–2\u{00A0}tyg.");
      },
    );

    it(
      "triggers the 80 000 zł enterprise guardrail on platform with heavy add-ons",
      () => {
        const summary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          addons: [
            "api_simple",
            "erp_ksef",
            "data_migration",
          ],
          aiModule: "ai_advanced",
          hosting: "private_vps",
          payments: "subscriptions",
          readiness: "idea",
          scale: "platform",
        });

        expect(summary.guardrailApplied)
          .toBe(true);
        expect(summary.totalLabel)
          .toBe(ENTERPRISE_GUARDRAIL_LABEL);
      },
    );

    it(
      "uses the updated 21 000 zł AI RAG default and handles voice_doc, b2c_assistant, paid scale_m and sla_ai_growth",
      () => {
        const defaultSummary = buildConfiguratorSummary(
          DEFAULT_CONFIGURATOR_STATES.ai,
        );

        expect(defaultSummary.totalLabel)
          .toBe("21\u{00A0}000–26\u{00A0}000\u{00A0}zł\u{00A0}netto");
        expect(defaultSummary.timelineLabel)
          .toBe("2–3\u{00A0}tyg.");
        expect(defaultSummary.opexLabel)
          .toBe("150–450\u{00A0}zł/mies.");

        const voiceSummary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.ai,
          process: "voice_doc",
        });

        expect(voiceSummary.totalLabel)
          .toBe("9\u{00A0}000–11\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(voiceSummary.timelineLabel)
          .toBe("1–1,5\u{00A0}tyg.");
        expect(voiceSummary.opexLabel)
          .toBe("100–250\u{00A0}zł/mies.");

        const b2cSummary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.ai,
          care: "sla_ai_growth",
          process: "b2c_assistant",
          teamScale: "scale_m",
        });

        expect(b2cSummary.totalLabel)
          .toBe("12\u{00A0}500–15\u{00A0}000\u{00A0}zł\u{00A0}netto");
        expect(b2cSummary.timelineLabel)
          .toBe("1,5–2\u{00A0}tyg.");
        expect(b2cSummary.opexLabel)
          .toBe("300–750\u{00A0}zł/mies.");
        expect(b2cSummary.lineItems.find(item => item.id === "scale_m")?.priceDeltaLabel)
          .toBe("+2\u{00A0}000\u{00A0}zł");
        expect(b2cSummary.extraNoteLabel)
          .toContain("150–350\u{00A0}zł/mies.");
        expect(b2cSummary.extraNoteLabel)
          .toContain("3\u{00A0}500\u{00A0}zł/mies.");

        const scaleMOption = TRACK_CATALOG.ai.fields.teamScale.options?.find(
          option => option.id === "scale_m",
        );
        const slaAiOption = TRACK_CATALOG.ai.fields.care.options?.find(
          option => option.id === "sla_ai",
        );

        expect(scaleMOption)
          .toBeDefined();
        expect(slaAiOption)
          .toBeDefined();

        if (scaleMOption && slaAiOption) {
          expect(formatOptionPriceLabel(scaleMOption))
            .toBe("+2\u{00A0}000\u{00A0}zł");
          expect(formatOptionPriceLabel(slaAiOption))
            .toBe("1\u{00A0}500\u{00A0}zł/mies.");
        }
      },
    );

    it(
      "formats option tile prices consistently with the receipt",
      () => {
        expect(formatOptionPriceLabel(getMvpOption("readiness", "idea")))
          .toBe("+4\u{00A0}500\u{00A0}zł");
        expect(formatOptionPriceLabel(getMvpOption("readiness", "ready_spec")))
          .toBe("Bez etapu Blueprint");
        expect(formatOptionPriceLabel(getMvpOption("scale", "mvp")))
          .toBe("29\u{00A0}000–36\u{00A0}000\u{00A0}zł");
        expect(formatOptionPriceLabel(getMvpOption("hosting", "cloud_eu")))
          .toBe("W cenie");
        expect(formatOptionPriceLabel(getMvpOption("care", "sla_light")))
          .toBe("1\u{00A0}500\u{00A0}zł/mies.");
      },
    );

    it(
      "keeps the Blueprint timeline buffer and safe-start note off when the client has a ready specification",
      () => {
        const summary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          readiness: "ready_spec",
        });

        expect(summary.totalLabel)
          .toBe("29\u{00A0}000–36\u{00A0}000\u{00A0}zł\u{00A0}netto");
        expect(summary.timelineLabel)
          .toBe("3–4,5\u{00A0}tyg.");
        expect(summary.lineItems.map(item => item.id))
          .toEqual(["mvp"]);
        expect(summary.safeStartLabel)
          .toBeUndefined();
      },
    );

    it(
      "exposes safe-start notes accurately for idea-start MVP and diag_first rescue",
      () => {
        const mvp = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          readiness: "idea",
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
          .toBe("33\u{00A0}500–40\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(rescue.safeStartLabel)
          .toContain("2\u{00A0}900\u{00A0}zł");
        expect(rescue.totalLabel)
          .toBe("9\u{00A0}000–11\u{00A0}500\u{00A0}zł\u{00A0}netto");
      },
    );

    it(
      "handles rescue diag_only, single_blocker with care & integration focus, and vibe_harden labels",
      () => {
        const diagState = {
          ...DEFAULT_CONFIGURATOR_STATES.rescue,
          blockers: ["fix_auth"],
          care: "sla_light",
          origin: "diag_only",
        };
        const diagSteps = getVisibleSteps(
          TRACK_CATALOG.rescue,
          diagState,
        );
        const diagSummary = buildConfiguratorSummary(diagState);

        expect(diagSteps.map(step => step.id))
          .toEqual(["2.1"]);
        expect(diagSummary.totalLabel)
          .toBe("2\u{00A0}900\u{00A0}zł\u{00A0}netto");
        expect(diagSummary.timelineLabel)
          .toBe("2\u{00A0}dni");
        expect(diagSummary.safeStartLabel)
          .toContain("Diagnoza kodu w 48\u{00A0}h");
        expect(diagSummary.extraNoteLabel)
          .toBeUndefined();

        const singleState = {
          ...DEFAULT_CONFIGURATOR_STATES.rescue,
          blockers: ["fix_payments"],
          care: "vibe_guard_care",
          origin: "single_blocker",
          singleFocus: "focus_integration_bug",
        };
        const singleSteps = getVisibleSteps(
          TRACK_CATALOG.rescue,
          singleState,
        );
        const singleSummary = buildConfiguratorSummary(singleState);

        expect(singleSteps.map(step => step.id))
          .toEqual([
            "2.1",
            "2.2a",
            "2.3b",
          ]);
        expect(singleSummary.totalLabel)
          .toBe("3\u{00A0}900\u{00A0}zł\u{00A0}netto");
        expect(singleSummary.timelineLabel)
          .toBe("2–3\u{00A0}dni");
        expect(singleSummary.contextItems)
          .toEqual([
            "Naprawa integracji API, modułu AI lub krytycznego błędu blokującego start",
          ]);
        expect(singleSummary.extraNoteLabel)
          .toContain("1\u{00A0}800\u{00A0}zł/mies.");
        expect(singleSummary.safeStartLabel)
          .toBeUndefined();

        const startModeOption = TRACK_CATALOG.rescue.fields.startMode
          .options?.find(option => option.id === "diag_first");

        expect(startModeOption)
          .toBeDefined();

        if (startModeOption) {
          expect(formatOptionPriceLabel(startModeOption))
            .toBe("Etap startowy");
        }

        const focusOption = TRACK_CATALOG.rescue.fields.singleFocus
          .options?.find(option => option.id === "focus_rls");

        expect(focusOption)
          .toBeDefined();

        if (focusOption) {
          expect(formatOptionPriceLabel(focusOption))
            .toBe("");
        }
      },
    );

    it(
      "applies the 80 000 zł enterprise guardrail label",
      () => {
        expect(ENTERPRISE_GUARDRAIL_MIN)
          .toBe(80_000);
        expect(formatProjectTotalLabel({
          max: 120_000,
          min: 80_000,
        }))
          .toBe(ENTERPRISE_GUARDRAIL_LABEL);
        expect(formatProjectTotalLabel({
          max: 79_999,
          min: 79_999,
        }))
          .toBe("79\u{00A0}999\u{00A0}zł\u{00A0}netto");
      },
    );

    it(
      "calculates the AI privacy and scale add-ons including updated GPU OPEX",
      () => {
        const summary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.ai,
          dataSources: [
            "erp_ksef",
          ],
          privacy: "on_prem_llm",
          process: "multi_workflow",
          teamScale: "public_247",
        });

        expect(summary.totalLabel)
          .toBe("55\u{00A0}000–68\u{00A0}000\u{00A0}zł\u{00A0}netto");
        expect(summary.timelineLabel)
          .toBe("6,5–7,5\u{00A0}tyg.");
        expect(summary.opexLabel)
          .toBe("2\u{00A0}250–5\u{00A0}950\u{00A0}zł/mies.");
      },
    );

    it(
      "calculates all 12 fixed audit combinations plus custom enterprise scale and gates FinOps notes",
      () => {
        const expectedMatrix: [string, string, string, string, boolean][] = [
          ["cost_opt", "scale_s", "5\u{00A0}000\u{00A0}zł\u{00A0}netto", "2–3\u{00A0}dni", false],
          ["cost_opt", "scale_m", "7\u{00A0}000\u{00A0}zł\u{00A0}netto", "3–4\u{00A0}dni", true],
          ["cost_opt", "scale_l", "9\u{00A0}500\u{00A0}zł\u{00A0}netto", "4–5\u{00A0}dni", true],
          ["security_arch", "scale_s", "7\u{00A0}000\u{00A0}zł\u{00A0}netto", "3–4\u{00A0}dni", false],
          ["security_arch", "scale_m", "9\u{00A0}000\u{00A0}zł\u{00A0}netto", "4–5\u{00A0}dni", false],
          ["security_arch", "scale_l", "11\u{00A0}500\u{00A0}zł\u{00A0}netto", "5–6\u{00A0}dni", false],
          ["vendor_verify", "scale_s", "7\u{00A0}000\u{00A0}zł\u{00A0}netto", "3–4\u{00A0}dni", false],
          ["vendor_verify", "scale_m", "9\u{00A0}000\u{00A0}zł\u{00A0}netto", "4–5\u{00A0}dni", false],
          ["vendor_verify", "scale_l", "11\u{00A0}500\u{00A0}zł\u{00A0}netto", "5–6\u{00A0}dni", false],
          ["audit_360", "scale_s", "11\u{00A0}000\u{00A0}zł\u{00A0}netto", "5–6\u{00A0}dni", false],
          ["audit_360", "scale_m", "13\u{00A0}000\u{00A0}zł\u{00A0}netto", "6–7\u{00A0}dni", true],
          ["audit_360", "scale_l", "15\u{00A0}500\u{00A0}zł\u{00A0}netto", "7–8\u{00A0}dni", true],
        ];

        for (const [
          purpose,
          scale,
          expectedTotal,
          expectedTimeline,
          expectsFinOpsNote,
        ] of expectedMatrix) {
          const audit = buildConfiguratorSummary({
            ...DEFAULT_CONFIGURATOR_STATES.audit,
            purpose,
            scale,
          });

          expect(audit.totalLabel)
            .toBe(expectedTotal);
          expect(audit.timelineLabel)
            .toBe(expectedTimeline);

          if (expectsFinOpsNote) {
            expect(audit.extraNoteLabel)
              .toContain("FinOps");
          }
          else {
            expect(audit.extraNoteLabel)
              .toBeUndefined();
          }
        }

        const enterpriseAudit = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.audit,
          purpose: "audit_360",
          scale: "scale_enterprise",
        });

        expect(enterpriseAudit.totalLabel)
          .toBe("Wycena indywidualna w 1\u{00A0}dzień roboczy");
        expect(enterpriseAudit.timelineLabel)
          .toBe("2–4\u{00A0}tyg. (wycena etapowa)");
        expect(enterpriseAudit.totalMin)
          .toBeUndefined();
        expect(enterpriseAudit.totalMax)
          .toBeUndefined();

        const advisory = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.advisory,
          engagement: "consult_90m",
        });

        expect(advisory.totalLabel)
          .toBe("1\u{00A0}200\u{00A0}zł\u{00A0}netto (jednorazowo)");
        expect(advisory.timelineLabel)
          .toBe("termin w 2\u{00A0}dni robocze");
      },
    );

    it(
      "keeps selected advisory challenges as context items with empty tile price labels",
      () => {
        const challengeOptions =
          TRACK_CATALOG.advisory.fields.challenges.options ?? [];

        expect(challengeOptions)
          .toHaveLength(7);

        for (const option of challengeOptions) {
          expect(formatOptionPriceLabel(option))
            .toBe("");
        }

        const summary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.advisory,
          challenges: [
            "vibecoding_support",
            "supervision",
            "ai_rodo",
            "finops_costs",
          ],
        });

        expect(summary.contextItems)
          .toEqual([
            "Wsparcie vibecodingu i bezpieczeństwa aplikacji z AI",
            "Nadzór nad wykonawcą IT",
            "Wdrożenie AI i bezpieczeństwo danych",
            "Kontrola kosztów infrastruktury, chmury, baz i API (FinOps)",
          ]);
      },
    );

    it(
      "handles all five fixed and custom advisory engagements",
      () => {
        const consult = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.advisory,
          engagement: "consult_90m",
        });
        const vibeGuard = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.advisory,
          engagement: "vibe_guard",
        });
        const advisor = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.advisory,
          engagement: "advisor_10h",
        });
        const architect = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.advisory,
          engagement: "architect_25h",
        });
        const custom = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.advisory,
          engagement: "b2b_dedicated",
        });

        expect(consult.totalLabel)
          .toBe("1\u{00A0}200\u{00A0}zł\u{00A0}netto (jednorazowo)");
        expect(consult.timelineLabel)
          .toBe("termin w 2\u{00A0}dni robocze");
        expect(consult.safeStartLabel)
          .toBeUndefined();
        expect(vibeGuard.totalLabel)
          .toBe("1\u{00A0}800\u{00A0}zł/mies.\u{00A0}netto");
        expect(vibeGuard.timelineLabel)
          .toBe("współpraca miesięczna (min. 1\u{00A0}mies.)");
        expect(vibeGuard.safeStartLabel)
          .toContain("1\u{00A0}miesiąc");
        expect(advisor.totalLabel)
          .toBe("3\u{00A0}500\u{00A0}zł/mies.\u{00A0}netto");
        expect(advisor.safeStartLabel)
          .toContain("1\u{00A0}miesiąc");
        expect(architect.totalLabel)
          .toBe("8\u{00A0}500\u{00A0}zł/mies.\u{00A0}netto");
        expect(architect.timelineLabel)
          .toBe("współpraca miesięczna (min. 1\u{00A0}mies.)");
        expect(architect.safeStartLabel)
          .toContain("1\u{00A0}miesiąc");
        expect(custom.totalLabel)
          .toBe("Wycena indywidualna w 1\u{00A0}dzień roboczy");
        expect(custom.safeStartLabel)
          .toBeUndefined();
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
            "[Wycena z konfiguratora] Budowa aplikacji webowych, MVP i fundamentów pod vibecoding (29\u{00A0}000–36\u{00A0}000\u{00A0}zł\u{00A0}netto)",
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
          .toBe(3500);
        expect(advisory.totalMax)
          .toBe(3500);
      },
    );

    it(
      "keeps care notes out of line items and exposes them as context",
      () => {
        const summary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          care: "sla_light",
        });

        expect(summary.lineItems.map(item => item.id))
          .not.toContain("sla_light");
        expect(summary.extraNoteLabel)
          .toContain("Opcjonalna opieka utrzymaniowa");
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

    it(
      "formats context, baseline, explicit care and OPEX-only price labels",
      () => {
        expect(formatOptionPriceLabel({
          id: "ctx_plain",
          kind: "context",
          label: "Wyzwanie",
        }))
          .toBe("");
        expect(formatOptionPriceLabel({
          id: "ctx_labeled",
          kind: "context",
          label: "Start od diagnozy",
          priceLabel: "Etap startowy",
        }))
          .toBe("Etap startowy");
        expect(formatOptionPriceLabel({
          id: "base_rls",
          kind: "baseline",
          label: "Zabezpieczenie bazy (RLS)",
        }))
          .toBe("W cenie");
        expect(formatOptionPriceLabel({
          id: "care_light",
          kind: "care",
          label: "Opieka utrzymaniowa",
          priceLabel: "1\u{00A0}500\u{00A0}zł/mies.",
        }))
          .toBe("1\u{00A0}500\u{00A0}zł/mies.");
        expect(formatOptionPriceLabel({
          id: "scale_m",
          kind: "addon",
          label: "Średni ruch",
          opex: {
            max: 350,
            min: 150,
          },
          price: {
            max: 0,
            min: 0,
          },
          priceLabel: "+0\u{00A0}zł wdrożenie",
        }))
          .toBe("+0\u{00A0}zł wdrożenie");
      },
    );

    it(
      "evaluates conditions across scalar and multi-select fields",
      () => {
        expect(isConditionMet(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          {
            field: "scale",
            in: ["mvp", "platform"],
          },
        ))
          .toBe(true);
        expect(isConditionMet(
          {
            ...DEFAULT_CONFIGURATOR_STATES.mvp,
            addons: ["api_simple"],
          },
          {
            field: "addons",
            in: ["api_simple"],
          },
        ))
          .toBe(true);
        expect(isConditionMet(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          {
            field: "addons",
            in: ["api_simple"],
          },
        ))
          .toBe(false);
      },
    );

    it(
      "excludes hidden conditional steps, skips baselines, gates notes, and applies timeline/safe-start rules",
      () => {
        const syntheticTrack: TrackDefinition = {
          fields: {
            addons: {
              id: "addons",
              label: "Dodatki",
              options: [
                {
                  id: "payments",
                  kind: "addon",
                  label: "Płatności",
                  opex: {
                    max: 50,
                    min: 0,
                  },
                  price: {
                    max: 2500,
                    min: 2500,
                  },
                  timeline: {
                    max: 0.5,
                    min: 0.5,
                  },
                },
              ],
              type: "multi",
              urlKey: "a",
            },
            care: {
              id: "care",
              label: "Opieka",
              options: [
                {
                  id: "sla_care",
                  kind: "care",
                  label: "Opieka utrzymaniowa",
                  note: "Opieka: 1\u{00A0}500\u{00A0}zł/mies.",
                  noteWhen: {
                    field: "scale",
                    in: ["mvp"],
                  },
                  priceLabel: "1\u{00A0}500\u{00A0}zł/mies.",
                },
              ],
              type: "single",
              urlKey: "c",
            },
            hosting: {
              id: "hosting",
              label: "Fundament",
              options: [
                {
                  id: "cloud_eu",
                  kind: "baseline",
                  label: "Chmura w UE",
                },
                {
                  id: "cloud_dpa",
                  includeInContext: true,
                  kind: "context",
                  label: "Kontekst: tylko RLS",
                },
              ],
              type: "single",
              urlKey: "h",
            },
            readiness: {
              id: "readiness",
              label: "Start",
              options: [
                {
                  id: "idea",
                  kind: "addon",
                  label: "Start od pomysłu",
                  note: "Oszczędność FinOps tylko dla MVP.",
                  noteWhen: {
                    field: "scale",
                    in: ["mvp"],
                  },
                  price: {
                    max: 0,
                    min: 0,
                  },
                  priceLabel: "W cenie budowy",
                },
                {
                  id: "ready_spec",
                  kind: "included",
                  label: "Gotowa specyfikacja",
                  price: {
                    max: 0,
                    min: 0,
                  },
                },
              ],
              type: "single",
              urlKey: "r",
            },
            scale: {
              id: "scale",
              label: "Zakres",
              options: [
                {
                  id: "poc",
                  kind: "base",
                  label: "Sam Blueprint",
                  price: {
                    max: 4500,
                    min: 4500,
                  },
                  timeline: {
                    max: 5,
                    min: 3,
                  },
                  timelineUnitOverride: "days",
                },
                {
                  id: "mvp",
                  kind: "base",
                  label: "Produkcyjne MVP",
                  price: {
                    max: 35_000,
                    min: 29_000,
                  },
                  timeline: {
                    max: 5,
                    min: 3.5,
                  },
                },
              ],
              type: "single",
              urlKey: "s",
            },
          },
          moduleCode: "MOD. 01",
          moduleTitle: "Budowa aplikacji",
          safeStartRules: [
            {
              label: "Blueprint 4\u{00A0}500\u{00A0}zł – 100% odliczane.",
              when: {
                field: "scale",
                in: ["poc"],
              },
            },
          ],
          shortTitle: "Budowa aplikacji",
          steps: [
            {
              fields: ["scale"],
              id: "1.1",
              title: "Zakres",
            },
            {
              baselineLabel: "W cenie: RODO i baza UE",
              fields: [
                "readiness",
                "addons",
                "hosting",
                "care",
              ],
              id: "1.2",
              title: "Szczegóły",
              visibleWhen: {
                field: "scale",
                in: ["mvp"],
              },
            },
          ],
          timelineUnit: "weeks",
        };

        const standaloneState = {
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          addons: ["payments"],
          care: "sla_care",
          hosting: "cloud_dpa",
          scale: "poc",
        };
        const visibleStandaloneSteps = getVisibleSteps(
          syntheticTrack,
          standaloneState,
        );
        const standaloneSummary = buildTrackSummary(
          syntheticTrack,
          standaloneState,
        );

        expect(visibleStandaloneSteps.map(step => step.id))
          .toEqual(["1.1"]);
        expect(standaloneSummary.totalLabel)
          .toBe("4\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(standaloneSummary.timelineLabel)
          .toBe("3–5\u{00A0}dni");
        expect(standaloneSummary.opexLabel)
          .toBeUndefined();
        expect(standaloneSummary.lineItems.map(item => item.id))
          .toEqual(["poc"]);
        expect(standaloneSummary.safeStartLabel)
          .toBe("Blueprint 4\u{00A0}500\u{00A0}zł – 100% odliczane.");
        expect(standaloneSummary.extraNoteLabel)
          .toBeUndefined();

        const fullSummary = buildTrackSummary(
          syntheticTrack,
          {
            ...DEFAULT_CONFIGURATOR_STATES.mvp,
            addons: ["payments"],
            care: "sla_care",
            hosting: "cloud_dpa",
            readiness: "idea",
            scale: "mvp",
          },
        );

        expect(fullSummary.totalLabel)
          .toBe("31\u{00A0}500–37\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(fullSummary.timelineLabel)
          .toBe("4–5,5\u{00A0}tyg.");
        expect(fullSummary.contextItems)
          .toEqual(["Kontekst: tylko RLS"]);
        expect(fullSummary.extraNoteLabel)
          .toBe(
            "Oszczędność FinOps tylko dla MVP. Opieka: 1\u{00A0}500\u{00A0}zł/mies.",
          );
        expect(fullSummary.safeStartLabel)
          .toBeUndefined();

        const baselineSummary = buildTrackSummary(
          syntheticTrack,
          {
            ...DEFAULT_CONFIGURATOR_STATES.mvp,
            hosting: "cloud_eu",
            readiness: "ready_spec",
            scale: "mvp",
          },
        );

        expect(baselineSummary.lineItems.map(item => item.id))
          .toEqual(["mvp"]);
      },
    );

    it(
      "supports option-level one_time, monthly and custom billing modes",
      () => {
        const billingTrack: TrackDefinition = {
          fields: {
            scale: {
              id: "scale",
              label: "Model",
              options: [
                {
                  billing: "one_time",
                  id: "poc",
                  kind: "base",
                  label: "Konsultacja",
                  price: {
                    max: 1200,
                    min: 1200,
                  },
                  timeline: {
                    max: 2,
                    min: 2,
                  },
                  timelineUnitOverride: "days",
                },
                {
                  billing: "monthly",
                  id: "mvp",
                  kind: "base",
                  label: "Opieka",
                  price: {
                    max: 1800,
                    min: 1800,
                  },
                  timeline: {
                    max: 1,
                    min: 1,
                  },
                },
                {
                  billing: "custom",
                  id: "platform",
                  kind: "base",
                  label: "Kontrakt B2B",
                },
              ],
              type: "single",
              urlKey: "s",
            },
          },
          moduleCode: "MOD. 05",
          moduleTitle: "Doradztwo",
          shortTitle: "Doradztwo",
          steps: [
            {
              fields: ["scale"],
              id: "5.1",
              title: "Model",
            },
          ],
          timelineUnit: "weeks",
        };

        const oneTime = buildTrackSummary(
          billingTrack,
          {
            ...DEFAULT_CONFIGURATOR_STATES.mvp,
            scale: "poc",
          },
        );
        const monthly = buildTrackSummary(
          billingTrack,
          {
            ...DEFAULT_CONFIGURATOR_STATES.mvp,
            scale: "mvp",
          },
        );
        const custom = buildTrackSummary(
          billingTrack,
          {
            ...DEFAULT_CONFIGURATOR_STATES.mvp,
            scale: "platform",
          },
        );

        expect(oneTime.totalLabel)
          .toBe("1\u{00A0}200\u{00A0}zł\u{00A0}netto (jednorazowo)");
        expect(monthly.totalLabel)
          .toBe("1\u{00A0}800\u{00A0}zł/mies.\u{00A0}netto");
        expect(custom.totalLabel)
          .toBe("Wycena indywidualna w 1\u{00A0}dzień roboczy");
        expect(custom.totalMin)
          .toBeUndefined();
        expect(custom.totalMax)
          .toBeUndefined();
      },
    );

    it(
      "multiplies price, timeline, OPEX and labels for countable options",
      () => {
        const apiOption = getMvpOption("addons", "api_simple");

        expect(formatOptionPriceLabel(apiOption, 1, true))
          .toBe("+3\u{00A0}500–4\u{00A0}500\u{00A0}zł/szt.");
        expect(formatOptionPriceLabel(apiOption, 1, false))
          .toBe("+3\u{00A0}500–4\u{00A0}500\u{00A0}zł");
        expect(formatOptionPriceLabel(apiOption, 3, false))
          .toBe("+10\u{00A0}500–13\u{00A0}500\u{00A0}zł");

        const summary = buildConfiguratorSummary({
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          addons: [
            "api_simple:3",
            "erp_ksef:2",
          ],
          readiness: "ready_spec",
        });

        expect(summary.totalLabel)
          .toBe("55\u{00A0}500–69\u{00A0}500\u{00A0}zł\u{00A0}netto");
        expect(summary.timelineLabel)
          .toBe("6,5–8\u{00A0}tyg.");
        expect(summary.opexLabel)
          .toBe("150–700\u{00A0}zł/mies.");

        const apiLine = summary.lineItems.find(
          item => item.id === "api_simple",
        );
        const erpLine = summary.lineItems.find(
          item => item.id === "erp_ksef",
        );

        expect(apiLine?.label)
          .toContain("\u{00A0}×\u{00A0}3");
        expect(apiLine?.priceDeltaLabel)
          .toBe("+10\u{00A0}500–13\u{00A0}500\u{00A0}zł");
        expect(erpLine?.label)
          .toContain("\u{00A0}×\u{00A0}2");
        expect(erpLine?.priceDeltaLabel)
          .toBe("+16\u{00A0}000–20\u{00A0}000\u{00A0}zł");

        expect(isConditionMet(
          {
            ...DEFAULT_CONFIGURATOR_STATES.mvp,
            addons: ["api_simple:3"],
          },
          {
            field: "addons",
            in: ["api_simple"],
          },
        ))
          .toBe(true);
      },
    );

    it(
      "derives lowest base entry price label for every configurator track",
      () => {
        expect(getTrackEntryPriceLabel("mvp"))
          .toBe("od\u{00A0}4\u{00A0}500\u{00A0}zł");
        expect(getTrackEntryPriceLabel("rescue"))
          .toBe("od\u{00A0}2\u{00A0}900\u{00A0}zł");
        expect(getTrackEntryPriceLabel("ai"))
          .toBe("od\u{00A0}9\u{00A0}000\u{00A0}zł");
        expect(getTrackEntryPriceLabel("audit"))
          .toBe("od\u{00A0}5\u{00A0}000\u{00A0}zł");
        expect(getTrackEntryPriceLabel("advisory"))
          .toBe("od\u{00A0}1\u{00A0}200\u{00A0}zł");
      },
    );
  },
);
