import { describe, expect, it } from "vitest";

import { TRACK_COOPERATION } from "./cooperation";
import {
  DEFAULT_CONFIGURATOR_STATES,
  TRACK_CATALOG,
  TRACK_IDS,
  type TrackDefinition,
} from "./index";
import {
  canRemoveLineItem,
  getOptionQuantity,
  removeLineItem,
  selectOption,
  setOptionQuantity,
} from "./state";

const buildConditionalTrack = (): TrackDefinition => ({
  ...TRACK_CATALOG.mvp,
  fields: {
    ...TRACK_CATALOG.mvp.fields,
    addons: {
      ...TRACK_CATALOG.mvp.fields.addons,
      options: [
        {
          id: "core_baseline",
          kind: "baseline",
          label: "Bazowa konfiguracja",
        },
        ...(TRACK_CATALOG.mvp.fields.addons.options ?? []),
      ],
    },
  },
  safeStartRules: [
    {
      label: "Start od planu",
      when: {
        field: "readiness",
        in: ["idea"],
      },
    },
  ],
  steps: TRACK_CATALOG.mvp.steps.map(step => (
    step.fields.includes("addons") ?
      {
        ...step,
        visibleWhen: {
          field: "scale",
          in: ["mvp", "platform"],
        },
      } :
      step
  )),
});

describe(
  "configurator state helpers",
  () => {
    it(
      "toggles multi-select options and replaces single-select values",
      () => {
        const withAddon = selectOption(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "addons",
          "api_simple",
        );

        expect(withAddon)
          .toMatchObject({ addons: ["api_simple"] });
        expect(selectOption(
          withAddon,
          "addons",
          "api_simple",
        ))
          .toMatchObject({ addons: [] });
        expect(selectOption(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "readiness",
          "ready_spec",
        ))
          .toMatchObject({ readiness: "ready_spec" });
      },
    );

    it(
      "removes multi-select items and restores included single-select defaults",
      () => {
        const withExtras = {
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          addons: ["api_simple"],
          aiModule: "ai_basic",
          hosting: "cloud_dpa",
          payments: "one_time",
        };

        expect(removeLineItem(
          withExtras,
          "api_simple",
        ))
          .toMatchObject({ addons: [] });
        expect(removeLineItem(
          withExtras,
          "one_time",
        ))
          .toMatchObject({ payments: "none" });
        expect(removeLineItem(
          withExtras,
          "ai_basic",
        ))
          .toMatchObject({ aiModule: "none" });
        expect(removeLineItem(
          withExtras,
          "cloud_dpa",
        ))
          .toMatchObject({ hosting: "cloud_eu" });
        expect(removeLineItem(
          {
            ...DEFAULT_CONFIGURATOR_STATES.mvp,
            readiness: "idea",
          },
          "idea",
        ))
          .toMatchObject({ readiness: "ready_spec" });
        expect(removeLineItem(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "mvp",
        ))
          .toEqual(DEFAULT_CONFIGURATOR_STATES.mvp);
      },
    );

    it(
      "only exposes removal for removable line items",
      () => {
        expect(canRemoveLineItem(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "idea",
        ))
          .toBe(true);
        expect(canRemoveLineItem(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "api_simple",
        ))
          .toBe(true);
        expect(canRemoveLineItem(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "one_time",
        ))
          .toBe(true);
        expect(canRemoveLineItem(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "ai_basic",
        ))
          .toBe(true);
        expect(canRemoveLineItem(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "mvp",
        ))
          .toBe(false);
      },
    );

    it(
      "keeps baseline options non-removable and ignores items in hidden conditional steps",
      () => {
        const conditionalTrack = buildConditionalTrack();
        const hiddenState = {
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          addons: ["api_simple"],
          scale: "blueprint_only" as const,
        };
        const visibleState = {
          ...DEFAULT_CONFIGURATOR_STATES.mvp,
          addons: ["api_simple"],
          scale: "mvp" as const,
        };

        expect(selectOption(
          visibleState,
          "addons",
          "core_baseline",
          conditionalTrack,
        ))
          .toEqual(visibleState);
        expect(canRemoveLineItem(
          visibleState,
          "core_baseline",
          conditionalTrack,
        ))
          .toBe(false);
        expect(removeLineItem(
          visibleState,
          "core_baseline",
          conditionalTrack,
        ))
          .toEqual(visibleState);

        expect(canRemoveLineItem(
          visibleState,
          "api_simple",
          conditionalTrack,
        ))
          .toBe(true);
        expect(canRemoveLineItem(
          hiddenState,
          "api_simple",
          conditionalTrack,
        ))
          .toBe(false);
        expect(removeLineItem(
          hiddenState,
          "api_simple",
          conditionalTrack,
        ))
          .toEqual(hiddenState);
      },
    );

    it(
      "updates quantities for countable options and removes them cleanly",
      () => {
        const selected = selectOption(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "addons",
          "api_simple",
        );

        expect(getOptionQuantity(selected, "addons", "api_simple"))
          .toBe(1);
        expect(getOptionQuantity(selected, "addons", "i18n"))
          .toBe(0);

        const tripled = setOptionQuantity(
          selected,
          "addons",
          "api_simple",
          3,
        );

        expect(tripled)
          .toMatchObject({ addons: ["api_simple:3"] });
        expect(getOptionQuantity(tripled, "addons", "api_simple"))
          .toBe(3);

        expect(setOptionQuantity(tripled, "addons", "api_simple", 99))
          .toMatchObject({ addons: ["api_simple:5"] });
        expect(setOptionQuantity(tripled, "addons", "api_simple", 0))
          .toMatchObject({ addons: ["api_simple"] });
        expect(setOptionQuantity(tripled, "addons", "i18n", 2))
          .toEqual(tripled);
        expect(setOptionQuantity(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "addons",
          "api_simple",
          2,
        ))
          .toEqual(DEFAULT_CONFIGURATOR_STATES.mvp);
        expect(selectOption(tripled, "addons", "api_simple"))
          .toMatchObject({ addons: [] });
        expect(removeLineItem(tripled, "api_simple"))
          .toMatchObject({ addons: [] });
      },
    );

    it(
      "maps every track to a contact cooperation type",
      () => {
        for (const trackId of TRACK_IDS) {
          expect(TRACK_COOPERATION[trackId])
            .toEqual(expect.any(String));
        }
      },
    );
  },
);
