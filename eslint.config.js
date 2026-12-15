import eslintReact from "@eslint-react/eslint-plugin";
import eslint from "@eslint/js";
import eslintPluginStylistic from "@stylistic/eslint-plugin";
import eslintParserTypeScript from "@typescript-eslint/parser";
import vitest from "@vitest/eslint-plugin";
import {
  createTypeScriptImportResolver,
} from "eslint-import-resolver-typescript";
import eslintPluginBetterTailwindcss from "eslint-plugin-better-tailwindcss";
import boundaries from "eslint-plugin-boundaries";
import i18next from "eslint-plugin-i18next";
import eslintPluginImportNewlines from "eslint-plugin-import-newlines";
import eslintPluginImportX, {
  createNodeResolver,
} from "eslint-plugin-import-x";
import eslintPluginJsonc from "eslint-plugin-jsonc";
import jsxA11y from "eslint-plugin-jsx-a11y";
import noUnsanitized from "eslint-plugin-no-unsanitized";
import perfectionist from "eslint-plugin-perfectionist";
import playwright from "eslint-plugin-playwright";
import promise from "eslint-plugin-promise";
import { configs as reactHooksConfigs } from "eslint-plugin-react-hooks";
import eslintPluginUnicorn from "eslint-plugin-unicorn";
import eslintPluginUnusedImports from "eslint-plugin-unused-imports";
import { defineConfig } from "eslint/config";
import globals from "globals";
import path from "node:path";
import { configs as tseslintConfigs } from "typescript-eslint";

const fromRoot = (...segments) =>
  path.resolve(import.meta.dirname, ...segments);

const TS_PROJECTS = `
  tsconfig.json website/tsconfig.json admin/tsconfig.json
  api/tsconfig.json cdk/tsconfig.json
  packages/configuration/tsconfig.json packages/inbox/tsconfig.json
  packages/contact/tsconfig.json packages/ui/tsconfig.json
`.trim()
  .split(/\s+/u)
  .map(project => fromRoot(project));

const ignoresConfig = {
  ignores: `
    **/.git/** **/cdk.out/** **/coverage/** **/dist/** **/public/**
    **/node_modules/** **/.pnpm-store/** **/pnpm-lock.yaml **/.turbo/**
    **/env/** **/tmp/** **/test-results/** **/.stryker-tmp/**
    **/playwright-report/** **/reports/** **/*.css
  `.trim()
    .split(/\s+/u),
};

const tsScriptsExtensions = ["ts", "tsx", "cts"];
const jsScriptsExtensions = ["js", "jsx", "cjs", "mjs"];
const allScriptsExtensions = [
  ...tsScriptsExtensions,
  ...jsScriptsExtensions,
];
const allScriptFiles = `**/*.{${allScriptsExtensions.join(",")}}`;
const tsScriptFiles = `**/*.{${tsScriptsExtensions.join(",")}}`;
const scriptGlob = root =>
  `${root}/**/*.{${allScriptsExtensions.join(",")}}`;
const frontendSourceFiles = [
  scriptGlob("website/src"),
  scriptGlob("admin/src"),
  scriptGlob("packages/ui/src"),
];
const frontendJsxFiles = [
  "website/src/**/*.{tsx,jsx}",
  "admin/src/**/*.{tsx,jsx}",
  "packages/ui/src/**/*.{tsx,jsx}",
];
const websiteAndAdminJsxFiles = frontendJsxFiles.slice(0, 2);
const nodeFiles = [
  scriptGlob("api"),
  scriptGlob("cdk"),
  scriptGlob("scripts"),
  scriptGlob("tests"),
  scriptGlob("website/scripts"),
  "website/generate*.ts",
  "**/*.config.{ts,js,mjs,cjs}",
  "vitest*.ts",
  "stryker*.mjs",
  "eslint.config.js",
];
const reactFiles = [
  ...frontendSourceFiles,
  "api/src/modules/contact/emails/**/*.tsx",
];
const cliScriptFiles = [
  scriptGlob("scripts"),
  scriptGlob("website/scripts"),
  "tests/e2e/*-server.mjs",
];

const jsoncConfig = [
  ...eslintPluginJsonc.configs["flat/recommended-with-jsonc"],
  {
    rules: {
      "jsonc/indent": ["error", 2, {}],
      "jsonc/key-spacing": "error",
    },
  },
];

const unicornOffRules = Object.fromEntries(
  `consistent-boolean-name default-export-style filename-case
  name-replacements no-anonymous-default-export no-array-reverse
  no-array-sort no-await-expression-member
  no-computed-property-existence-check
  no-declarations-before-early-exit no-non-function-verb-prefix
  no-top-level-assignment-in-function no-unnecessary-global-this
  no-unreadable-for-of-expression no-useless-else prefer-at
  prefer-continue prefer-default-parameters prefer-direct-iteration
  prefer-early-return prefer-export-from prefer-number-coercion
  prefer-split-limit prevent-abbreviations single-line-block-comment-style
  text-encoding-identifier-case`.trim()
    .split(/\s+/u)
    .map(rule => [`unicorn/${rule}`, "off"]),
);

const jsConfig = [
  {
    extends: [eslint.configs.recommended],
    files: [allScriptFiles],
    rules: { curly: ["error", "all"] },
  },
  {
    extends: [eslintPluginUnicorn.configs.recommended],
    files: [allScriptFiles],
    rules: unicornOffRules,
  },
  {
    extends: [eslintPluginStylistic.configs.recommended],
    files: [allScriptFiles],
    plugins: { "@stylistic": eslintPluginStylistic },
    rules: {
      "@stylistic/curly-newline": ["error", { minElements: 1, multiline: true }],
      "@stylistic/indent": ["error", 2],
      "@stylistic/indent-binary-ops": ["error", 2],
      "@stylistic/jsx-curly-newline": ["error", { multiline: "require" }],
      "@stylistic/jsx-self-closing-comp": ["error", { component: true, html: true }],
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
          singleLine: { maxItems: 999, spacing: "never" },
        },
      ],
      "@stylistic/max-len": ["error", { code: 80, ignoreComments: true, ignoreStrings: true, ignoreTemplateLiterals: true, tabWidth: 2 }],
      "@stylistic/newline-per-chained-call": ["error", { ignoreChainWithDepth: 1 }],
      "@stylistic/no-multiple-empty-lines": ["error", { max: 1 }],
      "@stylistic/operator-linebreak": ["error", "after"],
      "@stylistic/quotes": ["error", "double", { allowTemplateLiterals: "never", avoidEscape: true }],
      "@stylistic/semi": ["error", "always"],
    },
  },
  {
    extends: [perfectionist.configs["recommended-natural"]],
    files: [allScriptFiles],
  },
  {
    extends: [promise.configs["flat/recommended"]],
    files: [allScriptFiles],
  },
];

const importConfig = [
  {
    files: [allScriptFiles],
    plugins: {
      "import-newlines": eslintPluginImportNewlines,
      "import-x": eslintPluginImportX,
      "unused-imports": eslintPluginUnusedImports,
    },
    rules: {
      "import-newlines/enforce": ["error", { "max-len": 80 }],
      "import-x/consistent-type-specifier-style": ["error", "prefer-inline"],
      "import-x/exports-last": "error",
      "import-x/first": "error",
      "import-x/group-exports": "error",
      "import-x/newline-after-import": ["error", { count: 1 }],
      "import-x/no-duplicates": "error",
      "import-x/no-self-import": "error",
      "import-x/no-useless-path-segments": ["error", { noUselessIndex: false }],
      "unused-imports/no-unused-imports": "error",
    },
    settings: {
      "import-x/extensions": ".ts .tsx .cts .mts .js .jsx .cjs .mjs".split(/\s+/u),
      "import-x/external-module-folders": "node_modules node_modules/@types".split(/\s+/u),
      "import-x/parsers": { "@typescript-eslint/parser": ".ts .tsx .cts .mts".split(/\s+/u) },
      "import-x/resolver-next": [
        createTypeScriptImportResolver({
          noWarnOnMultipleProjects: true,
          project: TS_PROJECTS,
        }),
        createNodeResolver(),
      ],
    },
  },
];

const tsConfig = [
  {
    extends: [
      tseslintConfigs.strictTypeChecked,
      tseslintConfigs.stylisticTypeChecked,
    ],
    files: [tsScriptFiles],
    languageOptions: {
      parser: eslintParserTypeScript,
      parserOptions: { projectService: true },
    },
    rules: {
      "@typescript-eslint/consistent-type-exports": "error",
      "@typescript-eslint/consistent-type-imports": ["error", { disallowTypeAnnotations: true, fixStyle: "inline-type-imports", prefer: "type-imports" }],
      "@typescript-eslint/no-misused-promises": ["error", { checksVoidReturn: false }],
      "@typescript-eslint/restrict-template-expressions": "off",
    },
  },
];

const environmentConfig = [
  {
    files: frontendSourceFiles,
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    files: nodeFiles,
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: [scriptGlob("tests/e2e"), scriptGlob("tests/visual")],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  {
    files: cliScriptFiles,
    rules: { "unicorn/no-process-exit": "off" },
  },
];

const reactConfig = [
  {
    extends: [reactHooksConfigs.flat["recommended-latest"]],
    files: reactFiles,
  },
  {
    extends: [eslintReact.configs["recommended-typescript"]],
    files: reactFiles,
  },
];

const internationalizationConfig = [
  {
    extends: [jsxA11y.flatConfigs.recommended],
    files: frontendJsxFiles,
  },
  {
    extends: [i18next.configs["flat/recommended"]],
    files: websiteAndAdminJsxFiles,
  },
];

const createTailwindConfig = ({
  entryPoint,
  files,
  tsconfig,
}) => ({
  files,
  plugins: { "better-tailwindcss": eslintPluginBetterTailwindcss },
  rules: {
    ...eslintPluginBetterTailwindcss.configs["recommended-warn"].rules,
    ...eslintPluginBetterTailwindcss.configs["recommended-error"].rules,
    "better-tailwindcss/enforce-canonical-classes": "off",
    "better-tailwindcss/enforce-consistent-line-wrapping": [
      "error",
      { classesPerLine: 5, printWidth: 0 },
    ],
  },
  settings: { "better-tailwindcss": { entryPoint, tsconfig } },
});

const tailwindConfig = [
  createTailwindConfig({
    entryPoint: fromRoot("website/src/styles.css"),
    files: ["website/src/**/*.{tsx,jsx}"],
    tsconfig: fromRoot("website/tsconfig.json"),
  }),
  createTailwindConfig({
    entryPoint: fromRoot("admin/src/styles.css"),
    files: ["admin/src/**/*.{tsx,jsx}"],
    tsconfig: fromRoot("admin/tsconfig.json"),
  }),
  createTailwindConfig({
    entryPoint: fromRoot("packages/ui/src/theme.css"),
    files: ["packages/ui/src/**/*.{tsx,jsx}"],
    tsconfig: fromRoot("packages/ui/tsconfig.json"),
  }),
];

const element = type => ({ element: { type } });
const allowTypes = (fromType, toTypes) => ({
  allow: { to: { element: { types: toTypes } } },
  from: element(fromType),
});
const elementDescriptor = (pattern, type, extra = {}) => ({
  ...extra,
  pattern,
  type,
});
const SERVICE_TYPES = ["pkg-configuration", "pkg-contact", "pkg-inbox"];
const summaryElement = {
  ...element("pkg-configuration"),
  file: { categories: "configuration-summary" },
};
const adminTestElement = {
  ...element("admin"),
  file: { categories: "test" },
};
const apiModulePolicy = {
  allow: { to: { element: [
    { captured: { moduleName: "{{ from.moduleName }}" }, type: "api-module" },
    { types: ["api-shared", ...SERVICE_TYPES] },
  ] } },
  from: element("api-module"),
};
const adminPolicy = {
  allow: { to: [
    { element: { types: ["admin", "pkg-ui", "pkg-inbox"] } },
    summaryElement,
  ] },
  from: element("admin"),
};

const boundariesConfig = {
  files: ["admin/src/**/*.{ts,tsx}", "api/src/**/*.{ts,tsx}", "cdk/{lib,config}/**/*.{ts,tsx}", "packages/*/src/**/*.{ts,tsx}", "website/src/**/*.{ts,tsx}"],
  plugins: { boundaries },
  rules: {
    "boundaries/dependencies": [
      "error",
      {
        checkInternals: true,
        default: "disallow",
        policies: [
          allowTypes("pkg-configuration", ["pkg-configuration"]),
          { disallow: { to: element("pkg-configuration") }, from: summaryElement },
          { allow: { to: summaryElement }, from: summaryElement },
          allowTypes("pkg-contact", ["pkg-contact", "pkg-configuration"]),
          allowTypes("pkg-inbox", ["pkg-inbox"]),
          { allow: { to: summaryElement }, from: element("pkg-inbox") },
          allowTypes("pkg-ui", ["pkg-ui"]),
          allowTypes("api-shared", ["api-shared", ...SERVICE_TYPES]),
          apiModulePolicy,
          allowTypes("website", ["website", "pkg-ui", "pkg-configuration", "pkg-contact"]),
          { allow: { to: element("pkg-contact") }, from: adminTestElement },
          adminPolicy,
          allowTypes("cdk", ["cdk", "pkg-contact", "pkg-inbox"]),
        ],
      },
    ],
  },
  settings: {
    "boundaries/elements": [
      elementDescriptor("packages/configuration/src", "pkg-configuration"),
      elementDescriptor("packages/contact/src", "pkg-contact"),
      elementDescriptor("packages/inbox/src", "pkg-inbox"),
      elementDescriptor("packages/ui/src", "pkg-ui"),
      elementDescriptor("api/src/shared", "api-shared"),
      elementDescriptor("api/src/modules/*", "api-module", { capture: ["moduleName"] }),
      elementDescriptor("website/src", "website"),
      elementDescriptor("admin/src", "admin"),
      elementDescriptor("cdk/lib", "cdk"),
      elementDescriptor("cdk/config", "cdk"),
    ],
    "boundaries/files": [
      { category: "configuration-summary", pattern: "packages/configuration/src/{summary,zod}.ts" },
      { category: "test", pattern: "**/*.test.{ts,tsx}" },
    ],
    "boundaries/root-path": import.meta.dirname,
    "import/resolver": { typescript: { alwaysTryTypes: true, noWarnOnMultipleProjects: true, project: TS_PROJECTS } },
  },
};

const config = defineConfig(
  ignoresConfig,
  ...jsoncConfig,
  ...jsConfig,
  ...tsConfig,
  ...importConfig,
  ...environmentConfig,
  ...reactConfig,
  ...internationalizationConfig,
  ...tailwindConfig,
  boundariesConfig,
  {
    extends: [playwright.configs["flat/recommended"]],
    files: ["tests/e2e/**/*.spec.ts", "tests/visual/**/*.spec.ts"],
    rules: {
      // Shared setup loops and runtime type guards are intentional in these suites.
      "playwright/no-conditional-expect": "off",
      "playwright/no-conditional-in-test": "off",
      "playwright/no-focused-test": "error",
      "playwright/no-skipped-test": "error",
      "playwright/no-wait-for-timeout": "error",
    },
  },
  {
    files: ["tests/e2e/**/*.spec.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [{
            importNames: ["test"],
            message: "Import { expect, test } from \"./fixtures\" so console, CSP and coverage guards apply.",
            name: "@playwright/test",
          }],
        },
      ],
      "no-restricted-syntax": [
        "error",
        { message: "Visual snapshots belong in tests/visual.", selector: "CallExpression[callee.property.name='toHaveScreenshot']" },
        { message: "Use semantic Playwright locators or a Page Object instead of raw CSS id/class selectors.", selector: "CallExpression[callee.property.name='locator'] > Literal[value=/^[#.]/]" },
      ],
    },
  },
  {
    files: frontendSourceFiles,
    plugins: { "no-unsanitized": noUnsanitized },
    rules: {
      "@eslint-react/dom-no-dangerously-set-innerhtml": "error",
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-script-url": "error",
      "no-unsanitized/method": "error",
      "no-unsanitized/property": "error",
    },
  },
  {
    files: ["**/*.test.{ts,tsx}"],
    plugins: { vitest },
    rules: {
      "vitest/no-disabled-tests": "error",
      "vitest/no-focused-tests": "error",
    },
  },
);

export default config.map(entry => ({
  basePath: import.meta.dirname,
  ...entry,
}));
