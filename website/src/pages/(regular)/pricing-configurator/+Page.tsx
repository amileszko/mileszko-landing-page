import {
  Badge,
  Content,
  FaqAccordion,
  H1,
  H4,
  LedgerCard,
  MicroIcon,
  MonoLabel,
  PrimaryParagraph,
  SecondaryParagraph,
  Section,
  SectionIntro,
  ServiceRelatedGuides,
  type ServiceRelatedGuidesContent,
} from "@components";
import { Clock, KeyRound, ShieldCheck } from "lucide-react";
import {
  type JSX,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import {
  buildConfiguratorResumePath,
  buildConfiguratorSummary,
  type ConfiguratorState,
  DEFAULT_CONFIGURATOR_STATES,
  formatOptionPriceLabel,
  getVisibleSteps,
  isConditionMet,
  parseExplicitConfiguratorQuery,
  TRACK_CATALOG,
  type TrackId,
} from "../../../features/configurator";
import {
  ConfiguratorReceipt,
  ConfiguratorSubmitForm,
  DossierStepCard,
  MobileReceiptBar,
  OptionGroup,
  OptionTile,
  TrackSelectorStrip,
} from "../../../features/configurator/components";
import { TRACK_COOPERATION } from "../../../features/configurator/cooperation";
import {
  configuratorStateDraftStore,
} from "../../../features/configurator/draft";
import {
  getOptionQuantity,
  removeLineItem,
  selectOption,
  setOptionQuantity,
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
  globalThis.addEventListener(
    "configurator:urlchange",
    onStoreChange,
  );

  return () => {
    globalThis.removeEventListener(
      "popstate",
      onStoreChange,
    );
    globalThis.removeEventListener(
      "configurator:urlchange",
      onStoreChange,
    );
  };
};

const getLocationSearch = () => globalThis.location.search;

const getServerLocationSearch = () => "";

const TRUST_ICONS = [
  Clock,
  ShieldCheck,
  KeyRound,
] as const;

const Page = (): JSX.Element => {
  const { locale } = usePageContext();
  const submitTitleId = useId();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const query = useSyncExternalStore(
    subscribeToLocation,
    getLocationSearch,
    getServerLocationSearch,
  );
  const savedDraftState = useSyncExternalStore(
    configuratorStateDraftStore.subscribe,
    configuratorStateDraftStore.getSnapshot,
    configuratorStateDraftStore.getServerSnapshot,
  );
  const urlState = parseExplicitConfiguratorQuery(query);
  const hasUrlState = Boolean(urlState);
  const parsedState = urlState ??
    savedDraftState ??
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
  const visibleSteps = getVisibleSteps(
    track,
    state,
  );
  const trustItems = t(
    "configurator:trust.items",
    { returnObjects: true },
  ) as { description: string, title: string }[];
  const faqItems = t(
    "configurator:faq.items",
    { returnObjects: true },
  ) as FaqItem[];
  const relatedGuidesContent = t(
    "configurator:relatedGuides",
    { returnObjects: true },
  ) as ServiceRelatedGuidesContent;
  const inlineReceiptRef = useRef<HTMLElement>(null);
  const submitCardRef = useRef<HTMLDivElement>(null);
  const [isBarHidden, setIsBarHidden] = useState(false);

  useEffect(
    () => {
      const inlineReceipt = inlineReceiptRef.current;
      const submitCard = submitCardRef.current;
      const footer = document.querySelector("footer");

      if (!inlineReceipt || !submitCard || !footer) {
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
      observer.observe(submitCard);
      observer.observe(footer);

      return () => {
        observer.disconnect();
      };
    },
    [],
  );

  const handleJumpToSubmit = () => {
    const submitCard = submitCardRef.current;

    if (!submitCard) {
      return;
    }

    const prefersReducedMotion = globalThis.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    submitCard.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "center",
    });
    submitCard.querySelector<HTMLInputElement>('input[name="email"]')
      ?.focus({ preventScroll: true });
  };

  const updateState = (
    update: (current: ConfiguratorState) => ConfiguratorState,
  ) => {
    const currentState = stateOverride?.query === query ?
      stateOverride.state :
      parsedState;
    const nextState = update(currentState);

    configuratorStateDraftStore.setDraft(() => nextState);
    setStateOverride({
      query,
      state: nextState,
    });
  };

  useEffect(
    () => {
      if (hasUrlState || !savedDraftState || stateOverride) {
        return;
      }

      const resumePath = buildConfiguratorResumePath(savedDraftState);
      const currentPath =
        `${globalThis.location.pathname}${globalThis.location.search}`;

      if (currentPath !== resumePath) {
        globalThis.history.replaceState(
          globalThis.history.state,
          "",
          resumePath,
        );
        globalThis.dispatchEvent(new Event("configurator:urlchange"));
      }
    },
    [
      hasUrlState,
      savedDraftState,
      stateOverride,
    ],
  );

  useEffect(
    () => {
      if (!stateOverride) {
        return;
      }

      const resumePath = buildConfiguratorResumePath(state);
      const currentPath = `${globalThis.location.pathname}${globalThis.location.search}`;

      const timeout = globalThis.setTimeout(
        () => {
          if (currentPath !== resumePath) {
            globalThis.history.replaceState(
              globalThis.history.state,
              "",
              resumePath,
            );
            globalThis.dispatchEvent(new Event("configurator:urlchange"));
          }

          setStateOverride(undefined);
        },
        150,
      );

      return () => {
        globalThis.clearTimeout(timeout);
      };
    },
    [state, stateOverride],
  );

  useEffect(
    () => {
      const clearStateOverride = () => {
        setStateOverride(undefined);
      };

      globalThis.addEventListener(
        "popstate",
        clearStateOverride,
      );

      return () => {
        globalThis.removeEventListener(
          "popstate",
          clearStateOverride,
        );
      };
    },
    [],
  );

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

  const handleOptionQuantityChange = (
    fieldId: string,
    optionId: string,
    quantity: number,
  ) => {
    updateState(current => setOptionQuantity(
      current,
      fieldId,
      optionId,
      quantity,
    ));
  };

  const handleRemoveLineItem = (optionId: string) => {
    updateState(current => removeLineItem(
      current,
      optionId,
    ));
  };

  return (
    <>
      <Content>
        <Section
          density="hero"
          wrapperClassName="
            pt-5 pb-5
            md:pt-10 md:pb-12
          "
        >
          <div
            className="
              flex max-w-4xl flex-col gap-2.5
              md:gap-4
            "
          >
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
            <H1
              className="
                text-h3
                sm:text-h2
                md:text-h1
              "
            >
              {t("configurator:hero.title")}
            </H1>
            <PrimaryParagraph
              className="
                max-w-3xl text-sm leading-6 text-ink-secondary
                md:text-base md:leading-7
              "
            >
              {t("configurator:hero.lead")}
            </PrimaryParagraph>
          </div>
        </Section>

        <Section
          density="compact"
          surface="alt"
          wrapperClassName="
            pt-5 pb-8
            md:py-10
          "
        >
          <div className="
            grid w-full min-w-0 gap-8
            lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start
            xl:grid-cols-[minmax(0,1fr)_26rem]
          "
          >
            <div
              className="
                flex min-w-0 flex-col gap-3
                md:gap-4
              "
            >
              <TrackSelectorStrip
                activeTrack={state.t}
                onTrackChange={handleTrackChange}
              />

              {
                visibleSteps.map((step, index) => (
                  <DossierStepCard
                    baselineLabel={
                      step.baselineLabel && (
                        !step.baselineWhen ||
                        isConditionMet(
                          state,
                          step.baselineWhen,
                        )
                      ) ?
                        step.baselineLabel :
                        undefined
                    }
                    key={step.id}
                    number={index + 1}
                    title={step.title}
                  >
                    {
                      step.fields.map((fieldId) => {
                        const field = track.fields[fieldId];
                        const options = (field.options ?? []).filter(
                          option => option.kind !== "baseline",
                        );

                        if (options.length === 0) {
                          return;
                        }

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
                                const quantity = getOptionQuantity(
                                  state,
                                  field.id,
                                  option.id,
                                );
                                const selected = quantity > 0;
                                const isCountable =
                                  (option.maxQuantity ?? 1) > 1;
                                const metaLabel = !option.noteWhen ||
                                  isConditionMet(
                                    state,
                                    option.noteWhen,
                                  ) ?
                                  option.note :
                                  undefined;

                                return (
                                  <OptionTile
                                    inputType={inputType}
                                    key={option.id}
                                    maxQuantity={option.maxQuantity}
                                    metaLabel={metaLabel}
                                    name={field.id}
                                    onQuantityChange={
                                      isCountable ?
                                        (nextQuantity) => {
                                          handleOptionQuantityChange(
                                            field.id,
                                            option.id,
                                            nextQuantity,
                                          );
                                        } :
                                        undefined
                                    }
                                    onSelect={
                                      () => {
                                        handleSelectOption(
                                          field.id,
                                          option.id,
                                        );
                                      }
                                    }
                                    option={option}
                                    priceLabel={
                                      formatOptionPriceLabel(
                                        option,
                                        selected ? quantity : 1,
                                        !selected,
                                      )
                                    }
                                    quantity={selected ? quantity : 1}
                                    quantityLabel={option.quantityLabel}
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

              <div
                aria-labelledby={submitTitleId}
                className="
                  scroll-mt-24 rounded-sm border-2 border-brand bg-cockpit
                  p-5 text-cockpit-ink
                  sm:p-6
                "
                ref={submitCardRef}
                role="region"
              >
                <p className="
                  font-mono text-xs font-semibold tracking-wider text-brand-bright
                  uppercase
                "
                >
                  {
                    t(
                      "configurator:step.kicker",
                      {
                        number: String(visibleSteps.length + 1)
                          .padStart(2, "0"),
                      },
                    )
                  }
                  {" // "}
                  {t("configurator:submitStep.eyebrow")}
                </p>
                <h2
                  className="mt-1.5 font-heading text-h3 font-semibold text-cockpit-ink"
                  id={submitTitleId}
                >
                  {t("configurator:submitStep.title")}
                </h2>
                <p className="mt-1 text-sm leading-6 text-cockpit-muted">
                  {t("configurator:submitStep.lead")}
                </p>
                <ConfiguratorSubmitForm
                  className="mt-5"
                  state={state}
                />
              </div>
            </div>

            <aside
              className="
                min-w-0
                lg:sticky lg:top-24 lg:self-start
              "
              ref={inlineReceiptRef}
            >
              <ConfiguratorReceipt
                onJumpToSubmit={handleJumpToSubmit}
                onRemoveLineItem={handleRemoveLineItem}
                state={state}
                summary={summary}
              />
            </aside>
          </div>
        </Section>

        <Section density="compact">
          <div className="flex w-full flex-col gap-6">
            <SectionIntro
              eyebrow={t("configurator:trust.eyebrow")}
              title={t("configurator:trust.title")}
            />
            <div className="
              grid w-full gap-4
              md:grid-cols-3
            "
            >
              {
                trustItems.map((item, index) => {
                  const Icon = TRUST_ICONS[index] ?? Clock;

                  return (
                    <LedgerCard key={item.title}>
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                          <MicroIcon icon={Icon} />
                          <H4>{item.title}</H4>
                        </div>
                        <SecondaryParagraph>
                          {item.description}
                        </SecondaryParagraph>
                      </div>
                    </LedgerCard>
                  );
                })
              }
            </div>
          </div>
        </Section>

        <ServiceRelatedGuides
          content={relatedGuidesContent}
          surface="alt"
        />

        <Section
          density="compact"
          id="faq"
          surface="default"
        >
          <div className="flex w-full flex-col gap-6">
            <SectionIntro
              eyebrow={t("configurator:faq.eyebrow")}
              title={t("configurator:faq.title")}
            />
            <FaqAccordion
              idPrefix="configurator-faq"
              items={faqItems}
            />
          </div>
        </Section>
      </Content>

      <MobileReceiptBar
        hidden={isBarHidden}
        onRemoveLineItem={handleRemoveLineItem}
        state={state}
        summary={summary}
      />
    </>
  );
};

export { Page };
