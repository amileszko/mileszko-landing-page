import { ESLint } from "eslint";
import path from "node:path";
import { describe, expect, it } from "vitest";

const lintAdminScript = async (code: string): Promise<string[]> => {
  const eslint = new ESLint({ cwd: process.cwd() });
  const [
    result,
  ] = await eslint.lintText(
    code,
    {
      filePath: path.join(
        process.cwd(),
        "admin/lint-sink-check.js",
      ),
    },
  );

  return result.messages.map(message => message.ruleId ?? "");
};

describe(
  "admin browser sink guardrails",
  () => {
    it.each([
      {
        code: "eval('alert(1)');",
        rule: "no-eval",
      },
      {
        code: "setTimeout('alert(1)', 0);",
        rule: "no-implied-eval",
      },
      {
        code: "new Function('return 1')();",
        rule: "no-new-func",
      },
      {
        code: "location.href = 'javascript:alert(1)';",
        rule: "no-script-url",
      },
    ])(
      "rejects $code with $rule",
      async ({ code, rule }) => {
        await expect(lintAdminScript(code))
          .resolves
          .toContain(rule);
      },
    );

    it(
      "allows explicit DOM APIs",
      async () => {
        await expect(lintAdminScript(
          "const node = document.createElement('p'); document.body.append(node);",
        ))
          .resolves
          .not
          .toContain("no-eval");
      },
    );
  },
);
