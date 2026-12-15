import {
  TRACK_CATALOG,
  TRACK_IDS,
  TRACK_URL_KEY,
  type TrackId,
} from "./catalog";
import { type ConfiguratorState, ConfiguratorStateSchema } from "./schema";

const decodeList = (value: null | string): string[] | undefined =>
  value === null ?
    undefined :
    value.split(",")
      .filter(Boolean);

const decodeBoolean = (
  value: null | string,
): boolean | string | undefined => {
  if (value === null) {
    return undefined;
  }

  if (value === "1") {
    return true;
  }

  if (value === "0") {
    return false;
  }

  return "invalid";
};

const encodeConfiguratorQuery = (state: ConfiguratorState): string => {
  const params = new URLSearchParams({ [TRACK_URL_KEY]: state.t });
  const track = TRACK_CATALOG[state.t];
  const values = state as unknown as Record<string, unknown>;

  for (const field of Object.values(track.fields)) {
    const value = values[field.id];

    if (field.type === "boolean") {
      params.set(field.urlKey, value ? "1" : "0");
    }
    else if (field.type === "multi") {
      params.set(field.urlKey, (value as string[]).join(","));
    }
    else {
      params.set(field.urlKey, String(value));
    }
  }

  return params.toString();
};

const parseConfiguratorQuery = (
  query: string,
): ConfiguratorState | undefined => {
  const params = new URLSearchParams(
    query.startsWith("?") ? query.slice(1) : query,
  );
  const track = (params.get(TRACK_URL_KEY) ?? "mvp") as TrackId;

  if (!TRACK_IDS.includes(track)) {
    return undefined;
  }

  const raw: Record<string, unknown> = { t: track };

  for (const field of Object.values(TRACK_CATALOG[track].fields)) {
    const value = params.get(field.urlKey);

    if (field.type === "boolean") {
      raw[field.id] = decodeBoolean(value);
    }
    else if (field.type === "multi") {
      raw[field.id] = decodeList(value);
    }
    else {
      raw[field.id] = value ?? undefined;
    }
  }

  const result = ConfiguratorStateSchema.safeParse(raw);

  return result.success ?
    result.data as unknown as ConfiguratorState :
    undefined;
};

const buildConfiguratorResumePath = (state: ConfiguratorState): string =>
  `/wycena?${encodeConfiguratorQuery(state)}`;

export {
  buildConfiguratorResumePath,
  encodeConfiguratorQuery,
  parseConfiguratorQuery,
};
