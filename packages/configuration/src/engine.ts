import {
  ENTERPRISE_GUARDRAIL_LABEL,
  type OptionDefinition,
  type Range,
  SAFE_START_LABELS,
  TRACK_CATALOG,
  type TrackId,
} from "./catalog";
import { copy } from "./copy";
import { type ConfiguratorState } from "./schema";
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
  return range.min >= 90_000 ?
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

const selectedOptions = (state: ConfiguratorState): OptionDefinition[] => {
  const track = TRACK_CATALOG[state.t];
  const options: OptionDefinition[] = [];

  for (const step of track.steps) {
    for (const fieldId of step.fields) {
      const field = track.fields[fieldId];
      const value = getStateValue(state, fieldId);
      const selectedIds = field.type === "multi" ?
        (Array.isArray(value) ? value : []) :
        [value];

      for (const selectedId of selectedIds) {
        const option = (field.options ?? []).find(candidate =>
          candidate.id === selectedId);

        if (option) {
          options.push(option);
        }
      }
    }
  }

  return options;
};

const formatOptionPriceLabel = (option: OptionDefinition): string => {
  if (option.kind === "care") {
    return copy.format.customQuote;
  }

  if (option.kind === "base") {
    return option.price ?
      formatPriceRange(option.price) :
      copy.format.customQuote;
  }

  if (!option.price || option.price.max === 0) {
    return copy.format.included;
  }

  return `+${formatPriceRange(option.price)}`;
};

const getLineItemPriceLabel = (option: OptionDefinition): string =>
  formatOptionPriceLabel(option);

const buildConfiguratorSummary = (
  state: ConfiguratorState,
): ConfiguratorSummary => {
  const track = TRACK_CATALOG[state.t];
  const options = selectedOptions(state);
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

  for (const option of options) {
    if (option.kind === "care") {
      if (option.note) {
        notes.push(option.note);
      }

      continue;
    }

    if (option.kind === "context") {
      if (state.t === "advisory") {
        contextItems.push(option.label);
      }

      continue;
    }

    if (option.kind !== "included") {
      lineItems.push({
        id: option.id,
        label: option.label,
        priceDeltaLabel: getLineItemPriceLabel(option),
      });
    }

    if (option.price) {
      price.min += option.price.min;
      price.max += option.price.max;
    }

    if (option.timeline) {
      timeline.min += option.timeline.min;
      timeline.max += option.timeline.max;
    }

    if (option.opex) {
      opex.min += option.opex.min;
      opex.max += option.opex.max;
    }

    if (option.note) {
      notes.push(option.note);
    }
  }

  const isAdvisory = state.t === "advisory";
  const totalLabel = isAdvisory ?
    getAdvisoryTotalLabel(state, price) :
    formatProjectTotalLabel(price);
  const timelineLabel = isAdvisory ?
    getAdvisoryTimelineLabel(state) :
    formatTimeline(
      timeline,
      track.timelineUnit === "days" ? "days" : "weeks",
    );
  const safeStartLabel = state.t === "mvp" && state.safeStart ?
    SAFE_START_LABELS.mvp :
    (state.t === "rescue" && state.startMode === "diag_first" ?
      SAFE_START_LABELS.rescue :
      undefined);

  return {
    contextItems,
    extraNoteLabel: notes.length > 0 ? notes.join(" ") : undefined,
    guardrailApplied: !isAdvisory && price.min >= 90_000,
    lineItems,
    moduleCode: track.moduleCode,
    moduleTitle: track.moduleTitle,
    opexLabel: opex.max > 0 ? formatOpex(opex) : undefined,
    safeStartLabel,
    timelineLabel,
    totalLabel,
    totalMax: isAdvisory && !price.max ? undefined : price.max,
    totalMin: isAdvisory && !price.min ? undefined : price.min,
    track: state.t,
  };
};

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
  type ComputedConfigurationSummary,
  CONFIGURATOR_INBOX_FALLBACK,
  type ConfiguratorLineItem,
  type ConfiguratorSummary,
  formatOptionPriceLabel,
  formatProjectTotalLabel,
};
