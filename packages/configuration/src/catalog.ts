import catalogSource from "./catalog.pl.json";

interface ConditionRule {
  field: string
  in: string[]
}

interface ConfiguratorCatalog {
  defaults: Record<TrackId, Record<string, TrackDefaultValue>>
  enterpriseGuardrailLabel: string
  enterpriseGuardrailMin?: number
  tracks: Record<TrackId, TrackDefinition>
  trackUrlKey: string
}

interface FieldDefinition {
  id: string
  label: string
  options?: OptionDefinition[]
  type: "multi" | "single"
  urlKey: string
}

interface OpexRange {
  max: number
  min: number
}

type OptionBilling = "custom" | "monthly" | "one_time";

interface OptionDefinition {
  billing?: OptionBilling
  explainer?: string
  id: string
  includeInContext?: boolean
  kind: "addon" | "base" | "baseline" | "care" | "context" | "included"
  label: string
  maxQuantity?: number
  note?: string
  noteWhen?: ConditionRule
  opex?: OpexRange
  price?: PriceRange
  priceLabel?: string
  quantityLabel?: string
  timeline?: Range
  timelineOverrideLabel?: string
  timelineUnitOverride?: "days" | "weeks"
}

interface PriceRange {
  max: number
  min: number
}

interface Range {
  max: number
  min: number
}

interface SafeStartRule {
  label: string
  when: ConditionRule
}

interface StepDefinition {
  baselineLabel?: string
  baselineWhen?: ConditionRule
  fields: string[]
  id: string
  title: string
  visibleWhen?: ConditionRule
}

type TrackDefaultValue = boolean | string | string[];

interface TrackDefinition {
  fields: Record<string, FieldDefinition>
  moduleCode: string
  moduleTitle: string
  safeStartRules?: SafeStartRule[]
  shortTitle: string
  steps: StepDefinition[]
  timelineUnit: "days" | "none" | "weeks"
}

type TrackId = "advisory" | "ai" | "audit" | "mvp" | "rescue";

const DEFAULT_ENTERPRISE_GUARDRAIL_MIN = 80_000;

const catalog = catalogSource as ConfiguratorCatalog;

const TRACK_IDS = Object.keys(catalog.tracks) as TrackId[];

const {
  defaults: TRACK_DEFAULTS,
  enterpriseGuardrailLabel: ENTERPRISE_GUARDRAIL_LABEL,
  tracks: TRACK_CATALOG,
  trackUrlKey: TRACK_URL_KEY,
} = catalog;

const ENTERPRISE_GUARDRAIL_MIN =
  catalog.enterpriseGuardrailMin ?? DEFAULT_ENTERPRISE_GUARDRAIL_MIN;

export {
  catalog,
  type ConditionRule,
  type ConfiguratorCatalog,
  ENTERPRISE_GUARDRAIL_LABEL,
  ENTERPRISE_GUARDRAIL_MIN,
  type FieldDefinition,
  type OpexRange,
  type OptionBilling,
  type OptionDefinition,
  type PriceRange,
  type Range,
  type SafeStartRule,
  type StepDefinition,
  TRACK_CATALOG,
  TRACK_DEFAULTS,
  TRACK_IDS,
  TRACK_URL_KEY,
  type TrackDefaultValue,
  type TrackDefinition,
  type TrackId,
};
