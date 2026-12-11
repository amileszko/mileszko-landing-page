import { describe, expect, it, vi } from "vitest";

import { createLazyHandler, requireEnv } from "./lambda";

const identityHandler = (event: string): Promise<string> =>
  Promise.resolve(event);

describe(
  "createLazyHandler",
  () => {
    it(
      "creates the inner handler once and reuses it across invocations",
      async () => {
        const inner = vi.fn((event: string) => Promise.resolve(
          `handled:${event}`,
        ));
        const createHandler = vi.fn(() => inner);
        const handler = createLazyHandler<string, string>(createHandler);

        await expect(handler("first"))
          .resolves
          .toBe("handled:first");
        await expect(handler("second"))
          .resolves
          .toBe("handled:second");

        expect(createHandler)
          .toHaveBeenCalledTimes(1);
        expect(inner)
          .toHaveBeenCalledTimes(2);
      },
    );

    it(
      "does not create the inner handler before the first invocation",
      () => {
        const createHandler = vi.fn(() => identityHandler);

        createLazyHandler<string, string>(createHandler);

        expect(createHandler)
          .not.toHaveBeenCalled();
      },
    );
  },
);

describe(
  "requireEnv",
  () => {
    it(
      "returns a configured environment variable",
      () => {
        process.env.LAMBDA_TEST_VALUE = "configured";

        try {
          expect(requireEnv("LAMBDA_TEST_VALUE"))
            .toBe("configured");
        }
        finally {
          Reflect.deleteProperty(
            process.env,
            "LAMBDA_TEST_VALUE",
          );
        }
      },
    );

    it(
      "fails closed when the environment variable is missing",
      () => {
        expect(() => requireEnv("LAMBDA_TEST_MISSING"))
          .toThrow("LAMBDA_TEST_MISSING is not set");
      },
    );
  },
);
