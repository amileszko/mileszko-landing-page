import { describe, expect, it } from "vitest";

import {
  buildDirectionPath,
  parseDirectionFilter,
  readDirectionFilter,
} from "./directionFilter";

describe(
  "direction filter",
  () => {
    it(
      "parses known values and falls back to all",
      () => {
        expect(parseDirectionFilter("inbound"))
          .toBe("inbound");
        expect(parseDirectionFilter("outbound"))
          .toBe("outbound");
        expect(parseDirectionFilter("all"))
          .toBe("all");
        expect(parseDirectionFilter("other"))
          .toBe("all");
        expect(parseDirectionFilter(undefined))
          .toBe("all");
      },
    );

    it(
      "reads the direction from an absolute URL",
      () => {
        expect(readDirectionFilter("https://admin.example/?direction=outbound"))
          .toBe("outbound");
        expect(readDirectionFilter("https://admin.example/"))
          .toBe("all");
      },
    );

    it(
      "builds a path with the direction while preserving other parameters",
      () => {
        expect(buildDirectionPath(
          "https://admin.example/?message=m-1",
          "inbound",
        ))
          .toBe("/?message=m-1&direction=inbound");
        expect(buildDirectionPath(
          "https://admin.example/?direction=inbound&message=m-1#top",
          "all",
        ))
          .toBe("/?message=m-1#top");
      },
    );
  },
);
