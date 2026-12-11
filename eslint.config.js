import eslintReact from "@eslint-react/eslint-plugin";
import eslint from "@eslint/js";
import eslintPluginStylistic from "@stylistic/eslint-plugin";
import eslintParserTypeScript from "@typescript-eslint/parser";
import {
  createTypeScriptImportResolver,
} from "eslint-import-resolver-typescript";
import eslintPluginBetterTailwindcss from "eslint-plugin-better-tailwindcss";
import i18next from "eslint-plugin-i18next";
import eslintPluginImportNewlines from "eslint-plugin-import-newlines";
import {
  createNodeResolver,
  flatConfigs as eslintPluginImportXConfigs,
} from "eslint-plugin-import-x";
import eslintPluginJsonc from "eslint-plugin-jsonc";
import jsxA11y from "eslint-plugin-jsx-a11y";
import perfectionist from "eslint-plugin-perfectionist";
import promise from "eslint-plugin-promise";
import { configs as reactHooksConfigs } from "eslint-plugin-react-hooks";
import eslintPluginUnicorn from "eslint-plugin-unicorn";
import eslintPluginUnusedImports from "eslint-plugin-unused-imports";
import globals from "globals";
import tseslint, { configs as tseslintConfigs } from "typescript-eslint";

const ignoresConfig = {
  ignores: [
    "**/.git/**",
    "**/cdk.out/**",
    "**/coverage/**",
    "**/dist/**",
    "**/public/**",
    "**/node_modules/**",
    "**/.pnpm-store/**",
    "**/pnpm-lock.yaml",
    "**/.turbo/**",
    "**/env/**",
    "**/tmp/**",
    "**/test-results/**",
    "**/.stryker-tmp/**",
    "**/playwright-report/**",
    "**/reports/**",
    "**/*.css",
  ],
};

const tsScriptsExtensions = [
  "ts",
  "tsx",
  "cts",
];

const jsScriptsExtensions = [
  "js",
  "jsx",
  "cjs",
  "mjs",
];

const allScriptsExtensions = [
  ...tsScriptsExtensions,
  ...jsScriptsExtensions,
];

const jsoncConfig = [
  ...eslintPluginJsonc.configs["flat/recommended-with-jsonc"],
  {
    rules: {
      "jsonc/indent": [
        "error",
        2,
        {},
      ],
      "jsonc/key-spacing": "error",
    },
  },
];

const jsConfig = [
  {
    extends: [eslint.configs.recommended],
    files: [`**/*.{${allScriptsExtensions.join(",")}}`],
    rules: {
      curly: [
        "error",
        "all",
      ],
    },
  },
  {
    extends: [eslintPluginUnicorn.configs.recommended],
    files: [`**/*.{${allScriptsExtensions.join(",")}}`],
    rules: {
      "unicorn/consistent-boolean-name": "off",
      "unicorn/default-export-style": "off",
      "unicorn/filename-case": "off",
      "unicorn/name-replacements": "off",
      "unicorn/no-anonymous-default-export": "off",
      "unicorn/no-array-reverse": "off",
      "unicorn/no-array-sort": "off",
      "unicorn/no-await-expression-member": "off",
      "unicorn/no-computed-property-existence-check": "off",
      "unicorn/no-declarations-before-early-exit": "off",
      "unicorn/no-non-function-verb-prefix": "off",
      "unicorn/no-top-level-assignment-in-function": "off",
      "unicorn/no-unnecessary-global-this": "off",
      "unicorn/no-unreadable-for-of-expression": "off",
      "unicorn/no-useless-else": "off",
      "unicorn/prefer-at": "off",
      "unicorn/prefer-continue": "off",
      "unicorn/prefer-default-parameters": "off",
      "unicorn/prefer-direct-iteration": "off",
      "unicorn/prefer-early-return": "off",
      "unicorn/prefer-export-from": "off",
      "unicorn/prefer-number-coercion": "off",
      "unicorn/prefer-split-limit": "off",
      "unicorn/prevent-abbreviations": "off",
      "unicorn/single-line-block-comment-style": "off",
      "unicorn/text-encoding-identifier-case": "off",
    },
  },
  {
    files: ["cdk/lib/functions/**/*.js"],
    rules: { "unicorn/require-array-sort-compare": "off" },
  },
  {
    extends: [eslintPluginStylistic.configs.recommended],
    files: [`**/*.{${allScriptsExtensions.join(",")}}`],
    plugins: { "@stylistic": eslintPluginStylistic },
    rules: {
      "@stylistic/curly-newline": [
        "error",
        {
          minElements: 1,
          multiline: true,
        },
      ],
      "@stylistic/indent": [
        "error",
        2,
      ],
      "@stylistic/indent-binary-ops": [
        "error",
        2,
      ],
      "@stylistic/jsx-curly-newline": [
        "error",
        { multiline: "require" },
      ],
      "@stylistic/jsx-self-closing-comp": [
        "error",
        {
          component: true,
          html: true,
        },
      ],
      "@stylistic/list-style": [
        "error",
        {
          empty: "ignore",
          overrides: {
            "ExportNamedDeclaration": { singleLine: { spacing: "always" } },
            "ImportDeclaration": { singleLine: { spacing: "always" } },
            "ObjectPattern": { singleLine: { spacing: "always" } },
            "{}": { singleLine: { spacing: "always" } },
          },
          singleLine: {
            maxItems: 999,
            spacing: "never",
          },
        },
      ],
      "@stylistic/max-len": [
        "error",
        {
          code: 80,
          ignoreComments: true,
          ignoreStrings: true,
          ignoreTemplateLiterals: true,
          tabWidth: 2,
        },
      ],
      "@stylistic/newline-per-chained-call": [
        "error",
        { ignoreChainWithDepth: 1 },
      ],
      "@stylistic/no-multiple-empty-lines": [
        "error",
        { max: 1 },
      ],
      "@stylistic/operator-linebreak": [
        "error",
        "after",
      ],
      "@stylistic/quotes": [
        "error",
        "double",
        {
          allowTemplateLiterals: "never",
          avoidEscape: true,
        },
      ],
      "@stylistic/semi": [
        "error",
        "always",
      ],
    },
  },
  {
    extends: [perfectionist.configs["recommended-natural"]],
    files: [`**/*.{${allScriptsExtensions.join(",")}}`],
  },
  {
    extends: [promise.configs["flat/recommended"]],
    files: [`**/*.{${allScriptsExtensions.join(",")}}`],
  },
];

const importConfig = [
  {
    extends: [
      eslintPluginImportXConfigs.recommended,
      eslintPluginImportXConfigs.typescript,
      eslintPluginImportXConfigs.react,
    ],
    files: [`**/*.{${allScriptsExtensions.join(",")}}`],
    rules: {
      "import-x/consistent-type-specifier-style": [
        "error",
        "prefer-inline",
      ],
      "import-x/default": "off",
      "import-x/export": "error",
      "import-x/exports-last": "error",
      "import-x/first": "error",
      "import-x/group-exports": "error",
      "import-x/newline-after-import": [
        "error",
        { count: 1 },
      ],
      "import-x/no-cycle": "error",
      "import-x/no-duplicates": "error",
      "import-x/no-named-as-default": "error",
      "import-x/no-named-as-default-member": "off",
      "import-x/no-self-import": "error",
      "import-x/no-useless-path-segments": [
        "error",
        { noUselessIndex: false },
      ],
    },
    settings: {
      "import-x/resolver-next": [
        createTypeScriptImportResolver({
          noWarnOnMultipleProjects: true,
          project: [
            "./tsconfig.json",
            "./website/tsconfig.json",
            "./api/tsconfig.json",
            "./cdk/tsconfig.json",
            "./packages/contracts/tsconfig.json",
          ],
        }),
        createNodeResolver(),
      ],
    },
  },
  {
    files: [`**/*.{${allScriptsExtensions.join(",")}}`],
    plugins: { "import-newlines": eslintPluginImportNewlines },
    rules: {
      "import-newlines/enforce": [
        "error",
        { "max-len": 80 },
      ],
    },
  },
  {
    files: [`**/*.{${allScriptsExtensions.join(",")}}`],
    plugins: { "unused-imports": eslintPluginUnusedImports },
    rules: { "unused-imports/no-unused-imports": "error" },
  },
];

const tsConfig = [
  {
    extends: [
      tseslintConfigs.strictTypeChecked,
      tseslintConfigs.stylisticTypeChecked,
    ],
    files: [`**/*.{${tsScriptsExtensions.join(",")}}`],
    languageOptions: {
      parser: eslintParserTypeScript,
      parserOptions: { projectService: true },
    },
    rules: {
      "@typescript-eslint/consistent-type-exports": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        {
          disallowTypeAnnotations: true,
          fixStyle: "inline-type-imports",
          prefer: "type-imports",
        },
      ],
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: false },
      ],
      "@typescript-eslint/restrict-template-expressions": "off",
    },
  },
];

const reactConfig = [
  {
    files: [`**/*.{${allScriptsExtensions.join(",")}}`],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    extends: [reactHooksConfigs.flat["recommended-latest"]],
    files: [`./**/*.{${allScriptsExtensions.join(",")}}`],
  },
  {
    extends: [eslintReact.configs["recommended-typescript"]],
    files: [`**/*.{${allScriptsExtensions.join(",")}}`],
  },
];

const internationalizationConfig = [
  {
    extends: [jsxA11y.flatConfigs.recommended],
    files: [`./website/**/*.{${allScriptsExtensions.join(",")}}`],
  },
  {
    extends: [i18next.configs["flat/recommended"]],
    files: [`./website/**/*.{${allScriptsExtensions.join(",")}}`],
  },
];

const tailwindConfig = [
  {
    files: [`./website/**/*.{${allScriptsExtensions.join(",")}}`],
    plugins: { "better-tailwindcss": eslintPluginBetterTailwindcss },
    rules: {
      ...eslintPluginBetterTailwindcss.configs["recommended-warn"].rules,
      ...eslintPluginBetterTailwindcss.configs["recommended-error"].rules,
      "better-tailwindcss/enforce-canonical-classes": "off",
      "better-tailwindcss/enforce-consistent-line-wrapping": [
        "error",
        {
          classesPerLine: 5,
          printWidth: 0,
        },
      ],
    },
    settings: {
      "better-tailwindcss": {
        entryPoint: "./website/src/styles.css",
        tsconfig: "./website/tsconfig.json",
      },
    },
  },
];

export default tseslint.config(
  ignoresConfig,
  ...jsoncConfig,
  ...jsConfig,
  ...tsConfig,
  ...importConfig,
  ...reactConfig,
  ...internationalizationConfig,
  ...tailwindConfig,
  {
    files: ["tests/e2e/**/*.spec.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              importNames: ["test"],
              message:
                "Import { expect, test } from \"./fixtures\" so console, CSP and coverage guards apply.",
              name: "@playwright/test",
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          message:
            "Use a deterministic Playwright assertion instead of waitForTimeout.",
          selector:
            "CallExpression[callee.property.name='waitForTimeout']",
        },
        {
          message: "Visual snapshots belong in tests/visual.",
          selector:
            "CallExpression[callee.property.name='toHaveScreenshot']",
        },
        {
          message: "Skipped E2E tests hide regressions.",
          selector:
            "MemberExpression[object.name='test'][property.name='skip']",
        },
        {
          message: "Focused E2E tests hide the rest of the suite.",
          selector:
            "MemberExpression[object.name='test'][property.name='only']",
        },
      ],
    },
  },
  {
    files: ["admin/**/*.js"],
    rules: {
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-restricted-globals": [
        "error",
        {
          message: "Use safe DOM APIs instead of eval.",
          name: "eval",
        },
      ],
      "no-restricted-properties": [
        "error",
        {
          message: "Build DOM nodes instead of assigning HTML strings.",
          property: "innerHTML",
        },
        {
          message: "Build DOM nodes instead of assigning HTML strings.",
          property: "outerHTML",
        },
        {
          message: "Build DOM nodes instead of injecting HTML strings.",
          property: "insertAdjacentHTML",
        },
        {
          message: "Use explicit DOM APIs instead of document.write.",
          object: "document",
          property: "write",
        },
        {
          message: "Use explicit DOM APIs instead of document.writeln.",
          object: "document",
          property: "writeln",
        },
      ],
      "no-script-url": "error",
    },
  },
  {
    files: [
      "tests/**/*.mjs",
      "scripts/**/*.mjs",
      "website/scripts/**/*.mjs",
    ],
    languageOptions: { globals: { ...globals.node } },
    rules: { "unicorn/no-process-exit": "off" },
  },
);
