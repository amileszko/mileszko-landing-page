import { describe, expect, it } from "vitest";

import { type ConfiguratorState, DEFAULT_CONFIGURATOR_STATES } from "./schema";
import {
  buildConfiguratorResumePath,
  encodeConfiguratorQuery,
  parseConfiguratorQuery,
  parseExplicitConfiguratorQuery,
} from "./urlCodec";

const roundTrip = (state: ConfiguratorState): ConfiguratorState | undefined =>
  parseConfiguratorQuery(encodeConfiguratorQuery(state));

describe(
  "configurator URL codec",
  () => {
    it(
      "round-trips every default track",
      () => {
        const states: ConfiguratorState[] = [
          DEFAULT_CONFIGURATOR_STATES.mvp,
          DEFAULT_CONFIGURATOR_STATES.ai,
          DEFAULT_CONFIGURATOR_STATES.rescue,
          DEFAULT_CONFIGURATOR_STATES.audit,
          DEFAULT_CONFIGURATOR_STATES.advisory,
        ];

        for (const state of states) {
          expect(roundTrip(state))
            .toEqual(state);
        }
      },
    );

    it(
      "round-trips custom states across all five tracks",
      () => {
        const customStates: ConfiguratorState[] = [
          {
            addons: [
              "api_simple:3",
              "erp_ksef:2",
              "i18n",
            ],
            aiModule: "ai_basic",
            care: "vibe_guard_care",
            hosting: "cloud_dpa",
            payments: "subscriptions",
            readiness: "ready_spec",
            scale: "platform",
            t: "mvp",
          },
          {
            care: "sla_ai",
            dataSources: [
              "api_simple",
              "erp_ksef",
              "custom_portal",
            ],
            privacy: "on_prem_llm",
            process: "multi_workflow",
            t: "ai",
            teamScale: "public_247",
          },
          {
            blockers: [
              "fix_auth",
              "fix_payments",
              "prod_deploy",
            ],
            care: "vibe_guard_care",
            origin: "legacy_app",
            singleFocus: "focus_rls",
            startMode: "full_scope",
            t: "rescue",
          },
          {
            purpose: "audit_360",
            scale: "scale_l",
            t: "audit",
          },
          {
            challenges: [
              "vibecoding_support",
              "supervision",
              "tech_debt",
            ],
            engagement: "architect_25h",
            t: "advisory",
          },
        ];

        for (const state of customStates) {
          expect(roundTrip(state))
            .toEqual(state);
        }
      },
    );

    it(
      "decodes the documented MVP query shape and fills defaults",
      () => {
        expect(parseConfiguratorQuery(
          "?t=mvp&r=idea&s=mvp&p=one_time&m=ai_basic&a=api_simple,i18n&h=cloud_dpa",
        ))
          .toEqual({
            addons: [
              "api_simple",
              "i18n",
            ],
            aiModule: "ai_basic",
            care: "warranty_30",
            hosting: "cloud_dpa",
            payments: "one_time",
            readiness: "idea",
            scale: "mvp",
            t: "mvp",
          });
      },
    );

    it(
      "returns the default MVP state for an empty query",
      () => {
        expect(parseConfiguratorQuery(""))
          .toEqual(DEFAULT_CONFIGURATOR_STATES.mvp);
      },
    );

    it(
      "rejects unknown tracks, option ids and duplicate selections",
      () => {
        expect(parseConfiguratorQuery("t=unknown"))
          .toBeUndefined();
        expect(parseConfiguratorQuery("t=mvp&s=enterprise"))
          .toBeUndefined();
        expect(parseConfiguratorQuery("t=mvp&a=api_simple,api_simple"))
          .toBeUndefined();
        expect(parseConfiguratorQuery("t=mvp&a=api_simple,api_simple:2"))
          .toBeUndefined();
        expect(parseConfiguratorQuery("t=mvp&a=api_simple:0"))
          .toBeUndefined();
        expect(parseConfiguratorQuery("t=mvp&a=api_simple:1"))
          .toBeUndefined();
        expect(parseConfiguratorQuery("t=mvp&a=api_simple:6"))
          .toBeUndefined();
        expect(parseConfiguratorQuery("t=mvp&a=i18n:2"))
          .toBeUndefined();
        expect(parseConfiguratorQuery("t=advisory&e=unknown"))
          .toBeUndefined();
      },
    );

    it(
      "builds a canonical /wycena resume path",
      () => {
        const state = {
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          addons: ["api_simple"],
          payments: "one_time",
        };
        const path = buildConfiguratorResumePath(state);

        expect(path.startsWith("/wycena?t=mvp&"))
          .toBe(true);
        expect(parseConfiguratorQuery(path.split("?")[1] ?? ""))
          .toEqual(state);
      },
    );

    it(
      "ignores unrelated query parameters",
      () => {
        expect(parseConfiguratorQuery(
          "t=audit&p=audit_360&s=scale_m&utm_source=linkedin",
        ))
          .toMatchObject({
            purpose: "audit_360",
            scale: "scale_m",
            t: "audit",
          });
      },
    );

    it(
      "distinguishes explicit configurator queries from empty or unrelated params",
      () => {
        expect(parseExplicitConfiguratorQuery(""))
          .toBeUndefined();
        expect(parseExplicitConfiguratorQuery("?utm_source=linkedin&gclid=123"))
          .toBeUndefined();
        expect(parseExplicitConfiguratorQuery("?o=diag_only"))
          .toBeUndefined();
        expect(parseExplicitConfiguratorQuery("?t=unknown"))
          .toBeUndefined();

        expect(parseExplicitConfiguratorQuery("?t=ai&p=rag_kb"))
          .toMatchObject({
            process: "rag_kb",
            t: "ai",
          });
        expect(parseExplicitConfiguratorQuery("?s=platform&p=subscriptions"))
          .toMatchObject({
            payments: "subscriptions",
            scale: "platform",
            t: "mvp",
          });
      },
    );
  },
);
