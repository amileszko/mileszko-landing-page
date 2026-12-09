import { createInstance } from "i18next";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nextProvider } from "react-i18next";
import {
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import configuratorCopy from "../../../i18n/pl/configurator.json";
import {
  type ConfiguratorSummary,
  DEFAULT_CONFIGURATOR_STATES,
  type OptionDefinition,
  TRACK_CATALOG,
} from "../index";
import {
  ConfiguratorReceipt,
  DossierStepCard,
  ExplainerPopover,
  OptionGroup,
  OptionTile,
  TrackSelectorStrip,
} from "./index";

vi.mock(
  "vike-react/usePageContext",
  () => ({ usePageContext: () => ({ locale: "pl" }) }),
);

const i18n = createInstance();

beforeAll(async () => {
  await i18n.init({
    fallbackLng: false,
    lng: "pl",
    resources: {
      pl: { configurator: configuratorCopy },
    },
  });
});

const render = (element: React.ReactElement): string =>
  renderToStaticMarkup(
    <I18nextProvider i18n={i18n}>
      {element}
    </I18nextProvider>,
  );

const getMvpOption = (
  fieldId: string,
  optionId: string,
): OptionDefinition => {
  const option = TRACK_CATALOG.mvp.fields[fieldId].options?.find(
    candidate => candidate.id === optionId,
  );

  if (!option) {
    throw new Error(`Missing option mvp.${fieldId}.${optionId}`);
  }

  return option;
};

describe(
  "configurator controls",
  () => {
    it(
      "renders the five-track selector with one pressed track",
      () => {
        const html = render(
          <TrackSelectorStrip
            activeTrack="ai"
            onTrackChange={vi.fn()}
          />,
        );

        expect(html)
          .toContain('aria-label="Wybierz rodzaj usługi"');
        expect(html)
          .toContain("MOD. 02");
        expect(html)
          .toContain("Wdrożenie AI");
        expect(html.match(/aria-pressed="true"/g))
          .toHaveLength(1);
        expect(html.match(/aria-pressed="false"/g))
          .toHaveLength(4);
      },
    );

    it(
      "renders a single-select option as a native radio inside a labelled group",
      () => {
        const readiness = TRACK_CATALOG.mvp.fields.readiness;
        const idea = getMvpOption(
          "readiness",
          "idea",
        );
        const html = render(
          <DossierStepCard
            number={1}
            title={readiness.label}
          >
            <OptionGroup
              hint={configuratorCopy.step.singleHint}
              label={readiness.label}
            >
              <OptionTile
                inputType="single"
                name={readiness.id}
                onSelect={vi.fn()}
                option={idea}
                priceLabel="+4 500 zł"
                selected
              />
            </OptionGroup>
          </DossierStepCard>,
        );

        expect(html)
          .toContain("Krok 01");
        expect(html)
          .toContain("<fieldset");
        expect(html)
          .toContain("<legend");
        expect(html)
          .toContain('type="radio"');
        expect(html)
          .toContain('name="readiness"');
        expect(html)
          .toContain('value="idea"');
        expect(html)
          .toContain("Wybierz jedną opcję.");
        expect(html)
          .toContain("aria-expanded=\"false\"");
        expect(html)
          .toContain("Wyjaśnienie opcji:");
        expect(html)
          .toContain("Zaczynam od warsztatu (4 500 zł netto)");
        expect(html)
          .toContain('role="note"');
        expect(html)
          .toContain("hidden=\"\"");
      },
    );

    it(
      "renders multi-select options as checkboxes with explainers",
      () => {
        const addons = TRACK_CATALOG.mvp.fields.addons;
        const payments = getMvpOption(
          "addons",
          "payments",
        );
        const html = render(
          <OptionGroup
            hint={configuratorCopy.step.multiHint}
            label={addons.label}
          >
            <OptionTile
              inputType="multi"
              name={addons.id}
              onSelect={vi.fn()}
              option={payments}
              priceLabel="+4 000 – 6 500 zł"
              selected={false}
            />
          </OptionGroup>,
        );

        expect(html)
          .toContain('type="checkbox"');
        expect(html)
          .toContain("Możesz wybrać kilka opcji.");
        expect(html)
          .toContain("aria-label=\"Wyjaśnienie opcji: Płatności");
      },
    );

    it(
      "renders an explainer disclosure with an associated panel",
      () => {
        const html = render(
          <ExplainerPopover
            label="Test opcji"
            text="Krótkie wyjaśnienie."
          />,
        );

        expect(html)
          .toContain('aria-expanded="false"');
        expect(html)
          .toContain('aria-controls="');
        expect(html)
          .toContain('aria-label="Wyjaśnienie opcji: Test opcji"');
        expect(html)
          .toContain("Krótkie wyjaśnienie.");
        expect(html)
          .toContain('role="note"');
      },
    );

    it(
      "ships the receipt, trust and FAQ copy",
      () => {
        expect(configuratorCopy.receipt.investment)
          .toBe("Orientacyjna inwestycja");
        expect(configuratorCopy.receipt.copyLink)
          .toBe("Kopiuj link do wyceny");
        expect(configuratorCopy.trust.items)
          .toHaveLength(3);
        expect(configuratorCopy.faq.items)
          .toHaveLength(5);
      },
    );
  },
);

const buildReceiptSummary = (count: number): ConfiguratorSummary => ({
  contextItems: [],
  guardrailApplied: false,
  lineItems: Array.from(
    { length: count },
    (_, index) => ({
      id: index === 1 ? "mvp" : `item-${index}`,
      label: index === 1 ? "Produkcyjne MVP" : `Pozycja ${index}`,
      priceDeltaLabel: `${index + 1} 000 zł`,
    }),
  ),
  moduleCode: "MOD. 01",
  moduleTitle: "Budowa aplikacji webowych",
  timelineLabel: "4–6 tyg.",
  totalLabel: "35 000 zł netto",
  track: "mvp",
});

const renderReceipt = (count: number): string =>
  render(
    <ConfiguratorReceipt
      onRemoveLineItem={vi.fn()}
      onToggleSafeStart={vi.fn()}
      state={DEFAULT_CONFIGURATOR_STATES.mvp}
      summary={buildReceiptSummary(count)}
    />,
  );

describe(
  "configurator receipt line-item collapse",
  () => {
    it(
      "renders every item and no toggle up to four items",
      () => {
        const html = renderReceipt(4);

        expect(html)
          .toContain("Pozycja 0");
        expect(html)
          .toContain("Pozycja 3");
        expect(html)
          .not.toContain("Pokaż");
        expect(html)
          .not.toContain("aria-expanded=\"false\"");
      },
    );

    it(
      "collapses eight items to the base tier, recent items and a plural toggle",
      () => {
        const html = renderReceipt(8);

        expect(html)
          .toContain("Produkcyjne MVP");
        expect(html)
          .toContain("Pozycja 7");
        expect(html)
          .not.toContain("Pozycja 5");
        expect(html)
          .toContain("Pokaż 6 pozostałych pozycji");
        expect(html)
          .toContain("aria-expanded=\"false\"");
        expect(html)
          .toContain("35 000 zł netto");
      },
    );
  },
);
