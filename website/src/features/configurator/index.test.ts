import { describe, expect, it } from "vitest";

import {
  buildConfiguratorResumePath,
  buildConfiguratorSummary,
  DEFAULT_CONFIGURATOR_STATES,
  parseConfiguratorQuery,
  TRACK_IDS,
} from "./index";

describe(
  "website configurator facade",
  () => {
    it(
      "re-exports the shared engine and URL codec for every track",
      () => {
        for (const trackId of TRACK_IDS) {
          const state = DEFAULT_CONFIGURATOR_STATES[trackId];
          const resumePath = buildConfiguratorResumePath(state);
          const query = resumePath.slice(resumePath.indexOf("?") + 1);

          expect(resumePath)
            .toMatch(/^\/wycena\?/);
          expect(parseConfiguratorQuery(query))
            .toEqual(state);
          expect(buildConfiguratorSummary(state).totalLabel.length)
            .toBeGreaterThan(0);
        }
      },
    );
  },
);
