import {
  TRACK_CATALOG,
  TRACK_DEFAULTS,
  TRACK_IDS,
  type TrackId,
} from "./catalog";
import { z } from "./zod";

interface AdvisoryState {
  challenges: string[]
  engagement: string
  t: "advisory"
}

interface AiState {
  care: string
  dataSources: string[]
  privacy: string
  process: string
  t: "ai"
  teamScale: string
}

interface AuditState {
  purpose: string
  scale: string
  t: "audit"
}

type ConfiguratorState =
  | AdvisoryState |
  AiState |
  AuditState |
  MvpState |
  RescueState;

interface DefaultConfiguratorStates {
  advisory: AdvisoryState
  ai: AiState
  audit: AuditState
  mvp: MvpState
  rescue: RescueState
}

interface MvpState {
  addons: string[]
  aiModule: string
  care: string
  hosting: string
  payments: string
  readiness: string
  scale: string
  t: "mvp"
}

interface RescueState {
  blockers: string[]
  care: string
  origin: string
  singleFocus: string
  startMode: string
  t: "rescue"
}

const uniqueArray = <T extends z.ZodType>(itemSchema: T) =>
  z.array(itemSchema)
    .refine(items => new Set(items).size === items.length, {
      error: "Duplicate option id",
    });

const optionIds = (ids: string[]): [string, ...string[]] =>
  ids as [string, ...string[]];

const buildTrackSchema = (trackId: TrackId) => {
  const track = TRACK_CATALOG[trackId];
  const defaults = TRACK_DEFAULTS[trackId];
  const shape: Record<string, z.ZodType> = { t: z.literal(trackId) };

  for (const field of Object.values(track.fields)) {
    const defaultValue = defaults[field.id];
    const ids = optionIds((field.options ?? []).map(option => option.id));
    const schema = field.type === "multi" ?
      uniqueArray(z.enum(ids)) :
      z.enum(ids);

    shape[field.id] = (schema as z.ZodType).default(defaultValue as never);
  }

  return z.object(shape)
    .strict();
};

const trackSchemas = TRACK_IDS.map(trackId => buildTrackSchema(trackId));

const ConfiguratorStateSchema = z.discriminatedUnion(
  "t",
  trackSchemas as unknown as [
    z.ZodObject<z.ZodRawShape>,
    ...z.ZodObject<z.ZodRawShape>[],
  ],
);

const DEFAULT_CONFIGURATOR_STATES: DefaultConfiguratorStates =
  Object.fromEntries(
    TRACK_IDS.map(trackId => [
      trackId,
      ConfiguratorStateSchema.parse({ t: trackId }),
    ]),
  ) as unknown as DefaultConfiguratorStates;

export {
  type ConfiguratorState,
  ConfiguratorStateSchema,
  DEFAULT_CONFIGURATOR_STATES,
  type DefaultConfiguratorStates,
};
