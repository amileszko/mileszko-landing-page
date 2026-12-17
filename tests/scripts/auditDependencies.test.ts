import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  isCiEnvironment,
  runDependencyAudit,
} from "../../scripts/audit-dependencies";

const advisory = (
  moduleName: string,
  severity: string,
) => JSON.stringify({
  advisories: {
    [moduleName]: {
      module_name: moduleName,
      severity,
    },
  },
});

describe(
  "dependency audit gate",
  () => {
    const logger = {
      error: vi.fn(),
      log: vi.fn(),
      warn: vi.fn(),
    };
    const sleep = vi.fn(() => Promise.resolve());

    beforeEach(() => {
      vi.clearAllMocks();
    });

    it(
      "passes a clean audit",
      async () => {
        const code = await runDependencyAudit({
          isCi: true,
          logger,
          runAudit: () => JSON.stringify({
            advisories: {},
            metadata: {},
          }),
          sleep,
        });

        expect(code)
          .toBe(0);
        expect(logger.error)
          .not.toHaveBeenCalled();
      },
    );

    it(
      "fails closed on registry error JSON in CI after bounded retries",
      async () => {
        const runAudit = vi.fn(() => JSON.stringify({
          error: {
            code: "ERR_PNPM_AUDIT_BAD_RESPONSE",
            message: "503 Service Unavailable",
          },
        }));
        const code = await runDependencyAudit({
          isCi: true,
          logger,
          retries: 2,
          runAudit,
          sleep,
        });

        expect(code)
          .toBe(1);
        expect(runAudit)
          .toHaveBeenCalledTimes(3);
        expect(sleep)
          .toHaveBeenCalledTimes(2);
        expect(logger.error)
          .toHaveBeenCalledWith(
            expect.stringContaining("failing closed"),
          );
        expect(logger.error)
          .toHaveBeenCalledWith(
            expect.stringContaining("503 Service Unavailable"),
          );
        expect(logger.log)
          .not.toHaveBeenCalled();
      },
    );

    it(
      "skips registry error JSON locally after bounded retries",
      async () => {
        const runAudit = vi.fn(() => JSON.stringify({
          error: {
            code: "ERR_PNPM_AUDIT_BAD_RESPONSE",
            message: "503 Service Unavailable",
          },
        }));
        const code = await runDependencyAudit({
          isCi: false,
          logger,
          retries: 2,
          runAudit,
          sleep,
        });

        expect(code)
          .toBe(0);
        expect(runAudit)
          .toHaveBeenCalledTimes(3);
        expect(sleep)
          .toHaveBeenCalledTimes(2);
        expect(logger.warn)
          .toHaveBeenCalledWith(
            expect.stringContaining("skipping locally"),
          );
        expect(logger.log)
          .not.toHaveBeenCalled();
      },
    );

    it(
      "fails closed in CI when advisories are missing",
      async () => {
        const code = await runDependencyAudit({
          isCi: true,
          logger,
          retries: 0,
          runAudit: () => "{}",
          sleep,
        });

        expect(code)
          .toBe(1);
        expect(logger.error)
          .toHaveBeenCalledWith(
            expect.stringContaining("missing advisories object"),
          );
      },
    );

    it(
      "fails on a new high or critical advisory",
      async () => {
        for (const severity of [
          "high",
          "critical",
        ]) {
          const code = await runDependencyAudit({
            isCi: true,
            logger,
            runAudit: () => advisory(
              "new-vulnerable-package",
              severity,
            ),
            sleep,
          });

          expect(code)
            .toBe(1);
        }
      },
    );

    it(
      "allows the documented build-only vulnerability list",
      async () => {
        const code = await runDependencyAudit({
          isCi: true,
          logger,
          runAudit: () => advisory(
            "glob",
            "high",
          ),
          sleep,
        });

        expect(code)
          .toBe(0);
      },
    );

    it(
      "fails closed after bounded retries in CI",
      async () => {
        const runAudit = vi.fn(() => {
          throw new Error("registry unavailable");
        });
        const code = await runDependencyAudit({
          isCi: true,
          logger,
          retries: 2,
          runAudit,
          sleep,
        });

        expect(code)
          .toBe(1);
        expect(runAudit)
          .toHaveBeenCalledTimes(3);
        expect(sleep)
          .toHaveBeenCalledTimes(2);
        expect(logger.error)
          .toHaveBeenCalledWith(
            expect.stringContaining("failing closed"),
          );
      },
    );

    it(
      "fails closed on malformed JSON in CI instead of passing",
      async () => {
        const code = await runDependencyAudit({
          isCi: true,
          logger,
          retries: 0,
          runAudit: () => "not-json",
          sleep,
        });

        expect(code)
          .toBe(1);
      },
    );

    it(
      "only skips on unexpected errors outside CI",
      async () => {
        const code = await runDependencyAudit({
          isCi: false,
          logger,
          retries: 0,
          runAudit: () => {
            throw new Error("offline");
          },
          sleep,
        });

        expect(code)
          .toBe(0);
        expect(logger.warn)
          .toHaveBeenCalledWith(
            expect.stringContaining("skipping locally"),
          );
      },
    );

    it(
      "treats CodeBuild as CI even when CI is omitted",
      () => {
        expect(isCiEnvironment({}))
          .toBe(false);
        expect(isCiEnvironment({ CI: "false" }))
          .toBe(false);
        expect(isCiEnvironment({ CI: "true" }))
          .toBe(true);
        expect(isCiEnvironment({ CODEBUILD_BUILD_ID: "build-1" }))
          .toBe(true);
        expect(isCiEnvironment({
          CI: "false",
          CODEBUILD_BUILD_ID: "build-1",
        }))
          .toBe(true);
      },
    );
  },
);
