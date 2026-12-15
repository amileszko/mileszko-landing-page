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
  care: string
  hosting: string
  readiness: string
  safeStart: boolean
  scale: string
  t: "mvp"
}

interface RescueState {
  blockers: string[]
  origin: string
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

    if (field.type === "boolean") {
      shape[field.id] = z.boolean()
        .default(defaultValue as boolean);
      continue;
    }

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
