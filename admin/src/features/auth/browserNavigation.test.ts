import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { browserNavigation } from "./browserNavigation";

describe(
  "browserNavigation",
  () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it(
      "reads and changes the current page",
      () => {
        const assign = vi.fn();
        const reload = vi.fn();
        const replaceState = vi.fn();

        vi.stubGlobal(
          "location",
          {
            assign,
            href: "http://127.0.0.1:4174/admin?code=1",
            origin: "http://127.0.0.1:4174",
            reload,
          },
        );
        vi.stubGlobal(
          "history",
          { replaceState },
        );

        expect(browserNavigation.readHref())
          .toBe("http://127.0.0.1:4174/admin?code=1");
        expect(browserNavigation.readOrigin())
          .toBe("http://127.0.0.1:4174");

        browserNavigation.assign("https://login.example/oauth");
        browserNavigation.reload();
        browserNavigation.replacePath("/admin");

        expect(assign)
          .toHaveBeenCalledWith("https://login.example/oauth");
        expect(reload)
          .toHaveBeenCalledOnce();
        expect(replaceState)
          .toHaveBeenCalledWith(
            {},
            "",
            "/admin",
          );
      },
    );
  },
);
