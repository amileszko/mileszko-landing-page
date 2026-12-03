import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Content,
  H1,
  H2,
  LedgerCard,
  MonoLabel,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
} from "@components";
import { ChevronDown } from "lucide-react";
import {
  type JSX,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import {
  buildConfiguratorSummary,
  type ConfiguratorState,
  DEFAULT_CONFIGURATOR_STATES,
  formatOptionPriceLabel,
  parseConfiguratorQuery,
  TRACK_CATALOG,
  type TrackId,
} from "../../../features/configurator";
import {
  ConfiguratorReceipt,
  DossierStepCard,
  MobileReceiptBar,
  OptionGroup,
  OptionTile,
  TrackSelectorStrip,
} from "../../../features/configurator/components";
import { TRACK_COOPERATION } from "../../../features/configurator/cooperation";
import {
  getFieldValue,
  removeLineItem,
  selectOption,
  toggleSafeStart,
} from "../../../features/configurator/state";
import { trackEvent } from "../../../utils/gtmUtils";

interface FaqItem {
  answer: string
  question: string
}

const subscribeToLocation = (onStoreChange: () => void) => {
  globalThis.addEventListener(
    "popstate",
    onStoreChange,
  );

  return () => {
    globalThis.removeEventListener(
      "popstate",
      onStoreChange,
    );
  };
};

const getLocationSearch = () => globalThis.location.search;

const getServerLocationSearch = () => "";

const Page = (): JSX.Element => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const query = useSyncExternalStore(
    subscribeToLocation,
    getLocationSearch,
    getServerLocationSearch,
  );
  const parsedState = parseConfiguratorQuery(query.slice(1)) ??
    DEFAULT_CONFIGURATOR_STATES.mvp;
  const [stateOverride, setStateOverride] = useState<{
    query: string
    state: ConfiguratorState
  }>();
  const state = stateOverride?.query === query ?
    stateOverride.state :
    parsedState;

  const summary = buildConfiguratorSummary(state);
  const track = TRACK_CATALOG[state.t];
  const trustItems = t(
    "configurator:trust.items",
    { returnObjects: true },
  ) as string[];
  const faqItems = t(
    "configurator:faq.items",
    { returnObjects: true },
  ) as FaqItem[];
  const inlineReceiptRef = useRef<HTMLElement>(null);
  const [isBarHidden, setIsBarHidden] = useState(false);

  useEffect(
    () => {
      const inlineReceipt = inlineReceiptRef.current;
      const footer = document.querySelector("footer");

      if (!inlineReceipt || !footer) {
        return;
      }

      const visibleTargets = new Set<Element>();
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              visibleTargets.add(entry.target);
            }
            else {
              visibleTargets.delete(entry.target);
            }
          }

          setIsBarHidden(visibleTargets.size > 0);
        },
        {
          rootMargin: "0px 0px -15% 0px",
          threshold: 0.01,
        },
      );

      observer.observe(inlineReceipt);
      observer.observe(footer);

      return () => {
        observer.disconnect();
      };
    },
    [],
  );

  const updateState = (
    update: (current: ConfiguratorState) => ConfiguratorState,
  ) => {
    setStateOverride(current => ({
      query,
      state: update(current?.query === query ? current.state : parsedState),
    }));
  };

  const handleTrackChange = (trackId: TrackId) => {
    updateState(() => DEFAULT_CONFIGURATOR_STATES[trackId]);
    trackEvent(
      "configurator_track_select",
      {
        cooperation: TRACK_COOPERATION[trackId],
        form_type: "configurator",
        track: trackId,
      },
    );
  };

  const handleSelectOption = (
    fieldId: string,
    optionId: string,
  ) => {
    updateState(current => selectOption(
      current,
      fieldId,
      optionId,
    ));
  };

  const handleRemoveLineItem = (optionId: string) => {
    updateState(current => removeLineItem(
      current,
      optionId,
    ));
  };

  const handleToggleSafeStart = () => {
    updateState(current => toggleSafeStart(current));
  };

  return (
    <>
      <Content>
        <Section density="hero">
          <div className="flex max-w-3xl flex-col gap-4">
            <div className="
              inline-flex w-fit max-w-full flex-wrap items-center
              gap-2 rounded-sm border border-border bg-surface
              px-3 py-1.5
            "
            >
              <span className="inline-flex min-w-0 items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 size-1.5 shrink-0 rounded-full bg-success-500"
                />
                <MonoLabel className="
                  min-w-0 tracking-normal text-ink-secondary
                  sm:tracking-wider
                "
                >
                  {t("configurator:hero.eyebrow")}
                </MonoLabel>
              </span>
              <Badge tone="signal">{t("configurator:hero.badge")}</Badge>
            </div>
            <H1>{t("configurator:hero.title")}</H1>
            <PrimaryParagraph className="text-ink-secondary">
              {t("configurator:hero.lead")}
            </PrimaryParagraph>
          </div>
        </Section>

        <Section density="compact">
          <div className="
            grid w-full min-w-0 gap-8
            lg:grid-cols-[minmax(0,1fr)_24rem]
            xl:grid-cols-[minmax(0,1fr)_26rem]
          "
          >
            <div className="flex min-w-0 flex-col gap-4">
              <TrackSelectorStrip
                activeTrack={state.t}
                onTrackChange={handleTrackChange}
              />

              {
                track.steps.map((step, index) => (
                  <DossierStepCard
                    key={step.id}
                    number={index + 1}
                    title={step.title}
                  >
                    {
                      step.fields.map((fieldId) => {
                        const field = track.fields[fieldId];

                        if (field.type === "boolean") {
                          return;
                        }

                        const selectedValue = getFieldValue(
                          state,
                          field.id,
                        );
                        const options = field.options ?? [];
                        const inputType = field.type === "multi" ? "multi" : "single";

                        return (
                          <OptionGroup
                            hideLegend={
                              step.fields.length === 1 &&
                              field.label === step.title
                            }
                            hint={
                              inputType === "multi" ?
                                t("configurator:step.multiHint") :
                                t("configurator:step.singleHint")
                            }
                            key={field.id}
                            label={field.label}
                          >
                            {
                              options.map((option) => {
                                const selected = inputType === "multi" ?
                                  Array.isArray(selectedValue) &&
                                  selectedValue.includes(option.id) :
                                  selectedValue === option.id;

                                return (
                                  <OptionTile
                                    inputType={inputType}
                                    key={option.id}
                                    metaLabel={option.note}
                                    name={field.id}
                                    onSelect={
                                      () => {
                                        handleSelectOption(
                                          field.id,
                                          option.id,
                                        );
                                      }
                                    }
                                    option={option}
                                    priceLabel={formatOptionPriceLabel(option)}
                                    selected={selected}
                                  />
                                );
                              })
                            }
                          </OptionGroup>
                        );
                      })
                    }
                  </DossierStepCard>
                ))
              }
            </div>

            <aside
              className="
                min-w-0
                lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto
              "
              ref={inlineReceiptRef}
            >
              <ConfiguratorReceipt
                onRemoveLineItem={handleRemoveLineItem}
                onToggleSafeStart={handleToggleSafeStart}
                state={state}
                summary={summary}
              />
            </aside>
          </div>
        </Section>

        <Section
          density="compact"
          surface="alt"
        >
          <div className="flex w-full flex-col gap-6">
            <H2>{t("configurator:trust.title")}</H2>
            <div className="
              grid w-full gap-4
              md:grid-cols-3
            "
            >
              {
                trustItems.map(item => (
                  <LedgerCard key={item}>
                    <SecondaryParagraph>
                      {item}
                    </SecondaryParagraph>
                  </LedgerCard>
                ))
              }
            </div>
          </div>
        </Section>

        <Section
          density="compact"
          id="faq"
        >
          <div className="flex w-full flex-col gap-6">
            <H2>{t("configurator:faq.title")}</H2>
            <Accordion>
              {
                faqItems.map((item, index) => (
                  <AccordionItem
                    className="border-b border-border"
                    key={item.question}
                    value={`configurator-faq-${index}`}
                  >
                    <AccordionTrigger className="
                      group flex w-full items-center justify-between
                      gap-4 py-4 text-left font-heading text-h4
                      font-semibold text-ink transition-colors
                      hover:text-brand
                      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                    "
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className="
                          size-4 shrink-0 text-ink-muted transition-transform
                          group-data-[state=open]:rotate-180
                        "
                        strokeWidth={2}
                      />
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 text-sm text-ink-secondary">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))
              }
            </Accordion>
          </div>
        </Section>
      </Content>

      <MobileReceiptBar
        hidden={isBarHidden}
        onRemoveLineItem={handleRemoveLineItem}
        onToggleSafeStart={handleToggleSafeStart}
        state={state}
        summary={summary}
      />
    </>
  );
};

export { Page };
