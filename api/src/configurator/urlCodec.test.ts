import { describe, expect, it } from "vitest";

import { type ConfiguratorState, DEFAULT_CONFIGURATOR_STATES } from "./schema";
import {
  buildConfiguratorResumePath,
  encodeConfiguratorQuery,
  parseConfiguratorQuery,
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
              "payments",
              "ai_feature",
            ],
            care: "sla_care",
            hosting: "cloud_dpa",
            readiness: "ready_spec",
            safeStart: true,
            scale: "platform",
            t: "mvp",
          },
          {
            dataSources: [
              "files_base",
              "erp_crm",
              "custom_portal",
            ],
            privacy: "on_prem_llm",
            process: "multi_workflow",
            t: "ai",
            teamScale: "public_247",
          },
          {
            blockers: [
              "security_rls",
              "auth_payments",
              "prod_deploy",
            ],
            origin: "legacy_app",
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
              "supervision",
              "tech_debt",
            ],
            engagement: "b2b_dedicated",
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
          "?t=mvp&r=idea&s=mvp&a=payments,ai_feature&h=cloud_dpa",
        ))
          .toEqual({
            addons: [
              "payments",
              "ai_feature",
            ],
            care: "warranty_30",
            hosting: "cloud_dpa",
            readiness: "idea",
            safeStart: false,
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
        expect(parseConfiguratorQuery("t=mvp&a=payments,payments"))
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
          addons: ["payments"],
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
  },
);
