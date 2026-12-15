import catalogSource from "./catalog.pl.json";

interface ConfiguratorCatalog {
  defaults: Record<TrackId, Record<string, TrackDefaultValue>>
  enterpriseGuardrailLabel: string
  safeStartLabels: {
    mvp: string
    rescue: string
  }
  tracks: Record<TrackId, TrackDefinition>
  trackUrlKey: string
}

interface FieldDefinition {
  id: string
  label: string
  options?: OptionDefinition[]
  type: "boolean" | "multi" | "single"
  urlKey: string
}

interface OpexRange {
  max: number
  min: number
}

interface OptionDefinition {
  explainer?: string
  id: string
  kind: "addon" | "base" | "care" | "context" | "included"
  label: string
  note?: string
  opex?: OpexRange
  price?: PriceRange
  timeline?: Range
}

interface PriceRange {
  max: number
  min: number
}

interface Range {
  max: number
  min: number
}

interface StepDefinition {
  fields: string[]
  id: string
  title: string
}

type TrackDefaultValue = boolean | string | string[];

interface TrackDefinition {
  fields: Record<string, FieldDefinition>
  moduleCode: string
  moduleTitle: string
  shortTitle: string
  steps: StepDefinition[]
  timelineUnit: "days" | "none" | "weeks"
}

type TrackId = "advisory" | "ai" | "audit" | "mvp" | "rescue";

const catalog = catalogSource as ConfiguratorCatalog;

const TRACK_IDS = Object.keys(catalog.tracks) as TrackId[];

const {
  defaults: TRACK_DEFAULTS,
  enterpriseGuardrailLabel: ENTERPRISE_GUARDRAIL_LABEL,
  safeStartLabels: SAFE_START_LABELS,
  tracks: TRACK_CATALOG,
  trackUrlKey: TRACK_URL_KEY,
} = catalog;

export {
  catalog,
  type ConfiguratorCatalog,
  ENTERPRISE_GUARDRAIL_LABEL,
  type FieldDefinition,
  type OpexRange,
  type OptionDefinition,
  type PriceRange,
  type Range,
  SAFE_START_LABELS,
  type StepDefinition,
  TRACK_CATALOG,
  TRACK_DEFAULTS,
  TRACK_IDS,
  TRACK_URL_KEY,
  type TrackDefaultValue,
  type TrackDefinition,
  type TrackId,
};
