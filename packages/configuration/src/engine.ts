import {
  type ConditionRule,
  ENTERPRISE_GUARDRAIL_LABEL,
  ENTERPRISE_GUARDRAIL_MIN,
  type OptionBilling,
  type OptionDefinition,
  type Range,
  type StepDefinition,
  TRACK_CATALOG,
  type TrackDefinition,
  type TrackId,
} from "./catalog";
import { copy } from "./copy";
import { type ConfiguratorState } from "./schema";
import { parseSelectionToken } from "./selectionToken";
import { buildConfiguratorResumePath } from "./urlCodec";

interface ConfiguratorLineItem {
  id: string
  label: string
  priceDeltaLabel: string
}

interface ConfiguratorSummary {
  contextItems: string[]
  extraNoteLabel?: string
  guardrailApplied: boolean
  lineItems: ConfiguratorLineItem[]
  moduleCode: string
  moduleTitle: string
  opexLabel?: string
  safeStartLabel?: string
  timelineLabel: string
  totalLabel: string
  totalMax?: number
  totalMin?: number
  track: TrackId
}

interface SelectedOptionEntry {
  option: OptionDefinition
  quantity: number
}

const NON_BREAKING_SPACE = "\u{00A0}";

const numberFormatter = new Intl.NumberFormat(
  "pl-PL",
  {
    maximumFractionDigits: 1,
    useGrouping: true,
  },
);

const formatNumber = (value: number): string =>
  numberFormatter.format(value)
    .replaceAll(/\s/g, () => NON_BREAKING_SPACE);

const formatPriceRange = (range: Range): string =>
  range.min === range.max ?
    `${formatNumber(range.min)}${NON_BREAKING_SPACE}${copy.format.currency}` :
    `${formatNumber(range.min)}–${formatNumber(range.max)}${NON_BREAKING_SPACE}${copy.format.currency}`;

const formatProjectTotalLabel = (
  range: Range,
): string => {
  return range.min >= ENTERPRISE_GUARDRAIL_MIN ?
    ENTERPRISE_GUARDRAIL_LABEL :
    `${formatPriceRange(range)}${NON_BREAKING_SPACE}${copy.format.netto}`;
};

const formatTimeline = (
  range: Range,
  unit: "days" | "weeks",
): string => {
  const label = unit === "weeks" ?
    copy.format.weeks :
    (range.min === 1 && range.max === 1 ?
      copy.format.day :
      copy.format.days);

  return range.min === range.max ?
    `${formatNumber(range.min)}${NON_BREAKING_SPACE}${label}` :
    `${formatNumber(range.min)}–${formatNumber(range.max)}${NON_BREAKING_SPACE}${label}`;
};

const formatOpex = (range: Range): string =>
  `${formatPriceRange(range)}${copy.format.perMonth}`;

const getStateValue = (
  state: ConfiguratorState,
  fieldId: string,
): unknown => (state as unknown as Record<string, unknown>)[fieldId];

const isConditionMet = (
  state: ConfiguratorState,
  rule: ConditionRule,
): boolean => {
  const value = getStateValue(state, rule.field);

  return Array.isArray(value) ?
    value.some(
      item =>
        typeof item === "string" &&
        rule.in.includes(parseSelectionToken(item).id),
    ) :
    typeof value === "string" && rule.in.includes(value);
};

const getVisibleSteps = (
  track: TrackDefinition,
  state: ConfiguratorState,
): StepDefinition[] =>
  track.steps.filter(step =>
    !step.visibleWhen || isConditionMet(state, step.visibleWhen));

const selectedOptions = (
  track: TrackDefinition,
  state: ConfiguratorState,
): SelectedOptionEntry[] => {
  const options: SelectedOptionEntry[] = [];

  for (const step of getVisibleSteps(track, state)) {
    for (const fieldId of step.fields) {
      const field = track.fields[fieldId];
      const value = getStateValue(state, fieldId);
      const selectedTokens = field.type === "multi" ?
        (Array.isArray(value) ? value as string[] : []) :
        (typeof value === "string" ? [value] : []);

      for (const token of selectedTokens) {
        const { id, quantity } = field.type === "multi" ?
          parseSelectionToken(token) :
          {
            id: token,
            quantity: 1,
          };
        const option = (field.options ?? []).find(candidate =>
          candidate.id === id);

        if (option) {
          const maxQuantity = option.maxQuantity ?? 1;

          options.push({
            option,
            quantity: Math.min(Math.max(quantity, 1), maxQuantity),
          });
        }
      }
    }
  }

  return options;
};

const scaleRange = (
  range: Range,
  quantity: number,
): Range => ({
  max: range.max * quantity,
  min: range.min * quantity,
});

const formatOptionPriceLabel = (
  option: OptionDefinition,
  quantity = 1,
  showUnitSuffix = false,
): string => {
  if (option.priceLabel !== undefined) {
    return option.priceLabel;
  }

  if (option.kind === "baseline") {
    return copy.format.included;
  }

  if (option.kind === "context") {
    return "";
  }

  if (option.kind === "care" || option.billing === "custom") {
    return copy.format.customQuote;
  }

  const unitSuffix = showUnitSuffix &&
    quantity === 1 &&
    (option.maxQuantity ?? 1) > 1 ?
    copy.format.perUnit :
    "";

  if (option.kind === "base") {
    return option.price ?
      `${formatPriceRange(scaleRange(option.price, quantity))}${unitSuffix}` :
      copy.format.customQuote;
  }

  if (!option.price || option.price.max === 0) {
    return copy.format.included;
  }

  return `+${formatPriceRange(scaleRange(option.price, quantity))}${unitSuffix}`;
};

const getTrackEntryPriceLabel = (trackId: TrackId): string | undefined => {
  const track = TRACK_CATALOG[trackId];
  let lowestOption: OptionDefinition | undefined;

  for (const field of Object.values(track.fields)) {
    for (const option of field.options ?? []) {
      if (option.kind !== "base" || !option.price || option.price.min <= 0) {
        continue;
      }

      if (
        !lowestOption?.price ||
        option.price.min < lowestOption.price.min
      ) {
        lowestOption = option;
      }
    }
  }

  if (!lowestOption?.price) {
    return undefined;
  }

  const suffix = lowestOption.billing === "monthly" ?
    `${copy.format.currency}${copy.format.perMonth}` :
    copy.format.currency;

  return `${copy.format.from}${NON_BREAKING_SPACE}${formatNumber(lowestOption.price.min)}${NON_BREAKING_SPACE}${suffix}`;
};

const formatLineItemLabel = (
  option: OptionDefinition,
  quantity: number,
): string => (
  quantity > 1 ?
    `${option.label}${NON_BREAKING_SPACE}×${NON_BREAKING_SPACE}${quantity}` :
    option.label
);

const getLineItemPriceLabel = (
  option: OptionDefinition,
  quantity: number,
): string =>
  formatOptionPriceLabel(option, quantity);

const shouldIncludeOptionNote = (
  option: OptionDefinition,
  state: ConfiguratorState,
): boolean =>
  Boolean(option.note) &&
  (!option.noteWhen || isConditionMet(state, option.noteWhen));

const resolveSafeStartLabel = (
  track: TrackDefinition,
  state: ConfiguratorState,
): string | undefined => {
  if (!track.safeStartRules) {
    return undefined;
  }

  const visibleFieldIds = new Set(
    getVisibleSteps(track, state)
      .flatMap(step => step.fields),
  );

  return track.safeStartRules.find(rule =>
    visibleFieldIds.has(rule.when.field) &&
    isConditionMet(state, rule.when))?.label;
};

const resolveBillingTotalLabel = (
  billing: OptionBilling | undefined,
  state: ConfiguratorState,
  price: Range,
): {
  guardrailApplied: boolean
  isCustom: boolean
  totalLabel: string
} => {
  if (billing === "custom") {
    return {
      guardrailApplied: false,
      isCustom: true,
      totalLabel: copy.advisory.customQuote,
    };
  }

  if (billing === "one_time") {
    return {
      guardrailApplied: false,
      isCustom: false,
      totalLabel: `${formatPriceRange(price)}${NON_BREAKING_SPACE}${copy.format.netto} ${copy.format.oneTime}`,
    };
  }

  if (billing === "monthly") {
    return {
      guardrailApplied: false,
      isCustom: false,
      totalLabel: `${formatPriceRange(price)}${copy.format.perMonthNetto}`,
    };
  }

  if (state.t === "advisory") {
    return {
      guardrailApplied: false,
      isCustom: !price.max,
      totalLabel: getAdvisoryTotalLabel(state, price),
    };
  }

  return {
    guardrailApplied: price.min >= ENTERPRISE_GUARDRAIL_MIN,
    isCustom: false,
    totalLabel: formatProjectTotalLabel(price),
  };
};

const buildTrackSummary = (
  track: TrackDefinition,
  state: ConfiguratorState,
): ConfiguratorSummary => {
  const options = selectedOptions(track, state);
  const contextItems: string[] = [];
  const lineItems: ConfiguratorLineItem[] = [];
  const notes: string[] = [];
  const price: Range = {
    max: 0,
    min: 0,
  };
  const timeline: Range = {
    max: 0,
    min: 0,
  };
  const opex: Range = {
    max: 0,
    min: 0,
  };
  let optionBilling: OptionBilling | undefined;
  let timelineOverrideLabel: string | undefined;
  let timelineUnitOverride: "days" | "weeks" | undefined;

  for (const { option, quantity } of options) {
    if (option.kind === "baseline") {
      continue;
    }

    if (option.kind === "care") {
      if (shouldIncludeOptionNote(option, state) && option.note) {
        notes.push(option.note);
      }

      continue;
    }

    if (option.kind === "context") {
      if (option.includeInContext ?? state.t === "advisory") {
        contextItems.push(option.label);
      }

      continue;
    }

    if (option.kind !== "included") {
      lineItems.push({
        id: option.id,
        label: formatLineItemLabel(option, quantity),
        priceDeltaLabel: getLineItemPriceLabel(option, quantity),
      });
    }

    if (option.price) {
      price.min += option.price.min * quantity;
      price.max += option.price.max * quantity;
    }

    if (option.timeline) {
      timeline.min += option.timeline.min * quantity;
      timeline.max += option.timeline.max * quantity;
    }

    if (option.opex) {
      opex.min += option.opex.min * quantity;
      opex.max += option.opex.max * quantity;
    }

    if (option.billing) {
      optionBilling = option.billing;
    }

    if (option.timelineUnitOverride) {
      timelineUnitOverride = option.timelineUnitOverride;
    }

    if (option.timelineOverrideLabel) {
      timelineOverrideLabel = option.timelineOverrideLabel;
    }

    if (shouldIncludeOptionNote(option, state) && option.note) {
      notes.push(option.note);
    }
  }

  const isAdvisory = state.t === "advisory";
  const { guardrailApplied, isCustom, totalLabel } = resolveBillingTotalLabel(
    optionBilling,
    state,
    price,
  );
  const timelineLabel = timelineOverrideLabel ?? (
    isAdvisory ?
      getAdvisoryTimelineLabel(state) :
      formatTimeline(
        timeline,
        timelineUnitOverride ?? (track.timelineUnit === "days" ? "days" : "weeks"),
      )
  );
  const safeStartLabel = resolveSafeStartLabel(track, state);

  return {
    contextItems,
    extraNoteLabel: notes.length > 0 ? notes.join(" ") : undefined,
    guardrailApplied,
    lineItems,
    moduleCode: track.moduleCode,
    moduleTitle: track.moduleTitle,
    opexLabel: opex.max > 0 ? formatOpex(opex) : undefined,
    safeStartLabel,
    timelineLabel,
    totalLabel,
    totalMax: isCustom ? undefined : price.max,
    totalMin: isCustom ? undefined : price.min,
    track: state.t,
  };
};

const buildConfiguratorSummary = (
  state: ConfiguratorState,
): ConfiguratorSummary => buildTrackSummary(TRACK_CATALOG[state.t], state);

const getAdvisoryTimelineLabel = (
  state: Extract<ConfiguratorState, { t: "advisory" }>,
): string => {
  if (state.engagement === "consult_90m") {
    return copy.advisory.consultTimeline;
  }

  if (state.engagement === "b2b_dedicated") {
    return copy.advisory.customTimeline;
  }

  return copy.advisory.retainerTimeline;
};

const getAdvisoryTotalLabel = (
  state: Extract<ConfiguratorState, { t: "advisory" }>,
  price: Range,
): string => {
  if (state.engagement === "b2b_dedicated") {
    return copy.advisory.customQuote;
  }

  if (state.engagement === "consult_90m") {
    return `${formatPriceRange(price)}${NON_BREAKING_SPACE}${copy.format.netto} ${copy.format.oneTime}`;
  }

  return `${formatPriceRange(price)}${copy.format.perMonthNetto}`;
};

interface ComputedConfigurationSummary extends ConfiguratorSummary {
  rawState: ConfiguratorState
  resumeUrl: string
}

const buildComputedConfigurationSummary = (
  state: ConfiguratorState,
  websiteUrl: string,
): ComputedConfigurationSummary => {
  const normalizedWebsiteUrl = websiteUrl.endsWith("/") ?
    websiteUrl.slice(0, -1) :
    websiteUrl;

  return {
    ...buildConfiguratorSummary(state),
    rawState: state,
    resumeUrl: `${normalizedWebsiteUrl}${buildConfiguratorResumePath(state)}`,
  };
};

const buildConfiguratorTopic = (
  summary: ConfiguratorSummary,
): string =>
  `${copy.configurator.subjectPrefix} ${summary.moduleTitle} (${summary.totalLabel})`;

const CONFIGURATOR_INBOX_FALLBACK = copy.configurator.inboxFallback;

export {
  buildComputedConfigurationSummary,
  buildConfiguratorSummary,
  buildConfiguratorTopic,
  buildTrackSummary,
  type ComputedConfigurationSummary,
  CONFIGURATOR_INBOX_FALLBACK,
  type ConfiguratorLineItem,
  type ConfiguratorSummary,
  formatOptionPriceLabel,
  formatProjectTotalLabel,
  getTrackEntryPriceLabel,
  getVisibleSteps,
  isConditionMet,
};
