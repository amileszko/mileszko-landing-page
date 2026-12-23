import {
  TRACK_CATALOG,
  TRACK_IDS,
  TRACK_URL_KEY,
  type TrackId,
} from "./catalog";
import { type ConfiguratorState, ConfiguratorStateSchema } from "./schema";

const DEFAULT_TRACK: TrackId = "mvp";

const DEFAULT_TRACK_URL_KEYS = new Set(
  Object.values(TRACK_CATALOG[DEFAULT_TRACK].fields)
    .map(field => field.urlKey),
);

const normalizeQuery = (query: string): string =>
  query.startsWith("?") ? query.slice(1) : query;

const decodeList = (value: null | string): string[] | undefined =>
  value === null ?
    undefined :
    value.split(",")
      .filter(Boolean);

const hasExplicitConfiguratorQuery = (query: string): boolean => {
  const normalized = normalizeQuery(query);

  if (normalized === "") {
    return false;
  }

  const params = new URLSearchParams(normalized);

  if (params.has(TRACK_URL_KEY)) {
    return true;
  }

  for (const key of params.keys()) {
    if (DEFAULT_TRACK_URL_KEYS.has(key)) {
      return true;
    }
  }

  return false;
};

const encodeConfiguratorQuery = (state: ConfiguratorState): string => {
  const params = new URLSearchParams({ [TRACK_URL_KEY]: state.t });
  const track = TRACK_CATALOG[state.t];
  const values = state as unknown as Record<string, unknown>;

  for (const field of Object.values(track.fields)) {
    const value = values[field.id];

    params.set(
      field.urlKey,
      field.type === "multi" ?
        (value as string[]).join(",") :
        String(value),
    );
  }

  return params.toString();
};

const parseConfiguratorQuery = (
  query: string,
): ConfiguratorState | undefined => {
  const params = new URLSearchParams(normalizeQuery(query));
  const track = (params.get(TRACK_URL_KEY) ?? DEFAULT_TRACK) as TrackId;

  if (!TRACK_IDS.includes(track)) {
    return undefined;
  }

  const raw: Record<string, unknown> = { t: track };

  for (const field of Object.values(TRACK_CATALOG[track].fields)) {
    const value = params.get(field.urlKey);

    raw[field.id] = field.type === "multi" ?
      decodeList(value) :
      value ?? undefined;
  }

  const result = ConfiguratorStateSchema.safeParse(raw);

  return result.success ?
    result.data as unknown as ConfiguratorState :
    undefined;
};

const parseExplicitConfiguratorQuery = (
  query: string,
): ConfiguratorState | undefined =>
  hasExplicitConfiguratorQuery(query) ?
    parseConfiguratorQuery(query) :
    undefined;

const buildConfiguratorResumePath = (state: ConfiguratorState): string =>
  `/wycena?${encodeConfiguratorQuery(state)}`;

export {
  buildConfiguratorResumePath,
  encodeConfiguratorQuery,
  parseConfiguratorQuery,
  parseExplicitConfiguratorQuery,
};
