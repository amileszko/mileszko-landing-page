import fs from "node:fs";
import { describe, expect, it } from "vitest";

import {
  isSafeConfiguratorResumeUrl,
  renderConfiguration,
} from "../../admin/dossier.js";

interface FakeDocument {
  createElement: (tagName: string) => FakeElement
}

interface FakeElement {
  append: (...children: FakeElement[]) => void
  children: FakeElement[]
  className: string
  hidden: boolean
  href: string
  ownerDocument: FakeDocument
  rel: string
  replaceChildren: () => void
  tagName: string
  target: string
  textContent: string
}

const createDocument = (): FakeDocument => {
  const documentStub = {} as FakeDocument;

  documentStub.createElement = (tagName: string): FakeElement => {
    const element = {
      children: [],
      className: "",
      hidden: false,
      href: "",
      ownerDocument: documentStub,
      rel: "",
      tagName,
      target: "",
      textContent: "",
    } as unknown as FakeElement;

    element.append = (...children: FakeElement[]) => {
      element.children.push(...children);
    };
    element.replaceChildren = () => {
      element.children = [];
    };

    return element;
  };

  return documentStub;
};

const createContainer = (): FakeElement => {
  const documentStub = createDocument();
  const container = documentStub.createElement("section");

  container.hidden = true;

  return container;
};

const collectText = (element: FakeElement): string =>
  [
    element.textContent,
    ...element.children.map(child => collectText(child)),
  ].join(" ");

const findElement = (
  element: FakeElement,
  predicate: (candidate: FakeElement) => boolean,
): FakeElement | undefined => {
  if (predicate(element)) {
    return element;
  }

  for (const child of element.children) {
    const match = findElement(
      child,
      predicate,
    );

    if (match) {
      return match;
    }
  }

  return undefined;
};

const copy = {
  configurationContext: "Kontekst",
  configurationHeading: "Specyfikacja z konfiguratora",
  configurationOpenLink: "Otwórz konfigurację na mileszko.pl ↗",
  configurationOpex: "Utrzymanie (OPEX)",
  configurationSafeStart: "Bezpieczny start",
  configurationTimeline: "Czas realizacji",
  configurationTotal: "Orientacyjna wycena",
};

const configuration = {
  contextItems: [
    "Nadzór nad wykonawcą IT",
    "Architektura nowego produktu",
  ],
  extraNoteLabel: "Opcjonalna opieka SLA: 1 500 – 3 000 zł / mies.",
  lineItems: [
    {
      id: "scale_mvp",
      label: "Produkcyjne MVP lub portal klienta",
      priceDeltaLabel: "35 000 – 48 000 zł",
    },
    {
      id: "readiness_idea",
      label: "Opis pomysłu lub procesu biznesowego",
      priceDeltaLabel: "+4 500 zł",
    },
  ],
  moduleCode: "MOD. 01",
  moduleTitle: "Budowa aplikacji webowych i SaaS MVP",
  opexLabel: "150 – 350 zł / mies.",
  resumeUrl: "https://mileszko.pl/wycena?t=mvp&r=idea",
  safeStartLabel: "Start od Etapu 1 (Blueprint): 4 500 zł netto",
  timelineLabel: "4,5 – 5,5 tyg.",
  totalLabel: "39 500 – 52 500 zł netto",
};

describe(
  "admin configurator dossier",
  () => {
    it(
      "renders a configurator summary with safe DOM APIs",
      () => {
        const container = createContainer();

        renderConfiguration(
          container as unknown as Element,
          configuration,
          copy,
        );

        const text = collectText(container);
        const link = findElement(
          container,
          element => element.tagName === "a",
        );

        expect(container.hidden)
          .toBe(false);
        expect(text)
          .toContain(copy.configurationHeading);
        expect(text)
          .toContain(configuration.moduleCode);
        expect(text)
          .toContain(configuration.moduleTitle);
        expect(text)
          .toContain(configuration.totalLabel);
        expect(text)
          .toContain(configuration.timelineLabel);
        expect(text)
          .toContain(configuration.opexLabel);
        expect(text)
          .toContain(configuration.safeStartLabel);
        expect(text)
          .toContain(configuration.extraNoteLabel);
        expect(text)
          .toContain(copy.configurationContext);
        expect(text)
          .toContain("Nadzór nad wykonawcą IT");

        for (const item of configuration.lineItems) {
          expect(text)
            .toContain(item.label);
          expect(text)
            .toContain(item.priceDeltaLabel);
        }

        expect(link)
          .toBeDefined();
        expect(link?.href)
          .toBe(configuration.resumeUrl);
        expect(link?.rel)
          .toBe("noopener noreferrer");
        expect(link?.target)
          .toBe("_blank");
        expect(link?.textContent)
          .toBe(copy.configurationOpenLink);
      },
    );

    it(
      "keeps legacy messages without a configuration empty",
      () => {
        const container = createContainer();

        container.append({
          ...createContainer(),
          textContent: "stale",
        });

        renderConfiguration(
          container as unknown as Element,
          undefined,
          copy,
        );

        expect(container.hidden)
          .toBe(true);
        expect(container.children)
          .toHaveLength(0);
      },
    );

    it(
      "does not render an unsafe resume link",
      () => {
        const container = createContainer();

        renderConfiguration(
          container as unknown as Element,
          {
            ...configuration,
            resumeUrl: "https://evil.example/wycena?t=mvp",
          },
          copy,
        );

        expect(findElement(
          container,
          element => element.tagName === "a",
        ))
          .toBeUndefined();
        expect(container.hidden)
          .toBe(false);
      },
    );

    it(
      "validates the canonical configurator URL",
      () => {
        for (const url of [
          "https://mileszko.pl/wycena?t=mvp",
          "https://mileszko.pl/wycena",
        ]) {
          expect(isSafeConfiguratorResumeUrl(url))
            .toBe(true);
        }

        for (const url of [
          ["http:", "//mileszko.pl/wycena?t=mvp"].join(""),
          "https://mileszko.pl.evil.example/wycena?t=mvp",
          "https://mileszko.pl/oferta",
          "javascript:alert(1)",
          "",
        ]) {
          expect(isSafeConfiguratorResumeUrl(url))
            .toBe(false);
        }
      },
    );

    it(
      "uses ADMIN_CONFIG.websiteOrigin when provided",
      () => {
        const globalWithConfig = globalThis as {
          ADMIN_CONFIG?: { websiteOrigin?: string }
        };
        const originalConfig = globalWithConfig.ADMIN_CONFIG;

        try {
          globalWithConfig.ADMIN_CONFIG = {
            websiteOrigin: "https://staging.mileszko.pl",
          };

          expect(isSafeConfiguratorResumeUrl(
            "https://staging.mileszko.pl/wycena?t=mvp",
          ))
            .toBe(true);
          expect(isSafeConfiguratorResumeUrl(
            "https://mileszko.pl/wycena?t=mvp",
          ))
            .toBe(false);
        }
        finally {
          globalWithConfig.ADMIN_CONFIG = originalConfig;
        }
      },
    );

    it(
      "ships copy for legacy and new cooperation values",
      () => {
        const adminCopy = JSON.parse(
          fs.readFileSync(
            new URL(
              "../../admin/copy.pl.json",
              import.meta.url,
            ),
            "utf8",
          ),
        ) as {
          cooperationValues?: Record<string, string>
        };

        for (const cooperation of [
          "AUDIT",
          "MENTORING",
          "MVP",
          "REFACTORING",
          "MVP_APP",
          "AI_AUTOMATION",
          "APP_RESCUE",
          "APP_COST_AUDIT",
          "TECH_ADVISORY",
          "OTHER",
        ]) {
          expect(adminCopy.cooperationValues?.[cooperation])
            .toEqual(expect.any(String));
          expect(adminCopy.cooperationValues?.[cooperation]?.length)
            .toBeGreaterThan(0);
        }
      },
    );

    it(
      "never uses HTML injection APIs in admin sources",
      () => {
        for (const path of [
          "../../admin/app.js",
          "../../admin/dossier.js",
        ]) {
          const source = fs.readFileSync(
            new URL(
              path,
              import.meta.url,
            ),
            "utf8",
          );

          expect(source)
            .not.toMatch(
              /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/,
            );
        }
      },
    );
  },
);
