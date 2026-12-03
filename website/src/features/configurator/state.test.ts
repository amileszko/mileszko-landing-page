import { describe, expect, it } from "vitest";

import { TRACK_COOPERATION } from "./cooperation";
import { DEFAULT_CONFIGURATOR_STATES, TRACK_IDS } from "./index";
import {
  canRemoveLineItem,
  removeLineItem,
  selectOption,
  toggleSafeStart,
} from "./state";

describe(
  "configurator state helpers",
  () => {
    it(
      "toggles multi-select options and replaces single-select values",
      () => {
        const withAddon = selectOption(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "addons",
          "payments",
        );

        expect(withAddon)
          .toMatchObject({ addons: ["payments"] });
        expect(selectOption(
          withAddon,
          "addons",
          "payments",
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
      "removes multi-select items and restores the included single-select option",
      () => {
        const withAddon = selectOption(
          DEFAULT_CONFIGURATOR_STATES.mvp,
          "addons",
          "payments",
        );

        expect(removeLineItem(
          withAddon,
          "payments",
        ))
          .toMatchObject({ addons: [] });
        expect(removeLineItem(
          DEFAULT_CONFIGURATOR_STATES.mvp,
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
          "payments",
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
      "toggles Safe-Start for the MVP and rescue tracks",
      () => {
        expect(toggleSafeStart(DEFAULT_CONFIGURATOR_STATES.mvp))
          .toMatchObject({ safeStart: true });
        expect(toggleSafeStart(DEFAULT_CONFIGURATOR_STATES.rescue))
          .toMatchObject({ startMode: "full_scope" });
        expect(toggleSafeStart(DEFAULT_CONFIGURATOR_STATES.ai))
          .toEqual(DEFAULT_CONFIGURATOR_STATES.ai);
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
