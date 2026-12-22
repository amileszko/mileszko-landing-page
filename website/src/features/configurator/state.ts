import {
  type ConfiguratorState,
  formatSelectionToken,
  getVisibleSteps,
  parseSelectionToken,
  TRACK_CATALOG,
  type TrackDefinition,
} from "./index";

const setFieldValue = (
  state: ConfiguratorState,
  fieldId: string,
  value: unknown,
): ConfiguratorState => ({
  ...state,
  [fieldId]: value,
});

const getFieldValue = (
  state: ConfiguratorState,
  fieldId: string,
): unknown => (state as unknown as Record<string, unknown>)[fieldId];

const getVisibleFields = (
  state: ConfiguratorState,
  track: TrackDefinition,
) => getVisibleSteps(
  track,
  state,
)
  .flatMap(step => step.fields.map(fieldId => track.fields[fieldId]));

const getOptionQuantity = (
  state: ConfiguratorState,
  fieldId: string,
  optionId: string,
  track: TrackDefinition = TRACK_CATALOG[state.t],
): number => {
  const field = track.fields[fieldId];
  const current = getFieldValue(
    state,
    fieldId,
  );

  if (field.type === "multi") {
    const selected = Array.isArray(current) ? current as string[] : [];
    const match = selected.find(
      token => parseSelectionToken(token).id === optionId,
    );

    return match ? parseSelectionToken(match).quantity : 0;
  }

  return current === optionId ? 1 : 0;
};

const selectOption = (
  state: ConfiguratorState,
  fieldId: string,
  optionId: string,
  track: TrackDefinition = TRACK_CATALOG[state.t],
): ConfiguratorState => {
  const field = track.fields[fieldId];
  const option = field.options?.find(candidate => candidate.id === optionId);

  if (option?.kind === "baseline") {
    return state;
  }

  if (field.type === "multi") {
    const current = getFieldValue(
      state,
      fieldId,
    );
    const selected = Array.isArray(current) ? current as string[] : [];
    const isSelected = selected.some(
      token => parseSelectionToken(token).id === optionId,
    );
    const next = isSelected ?
      selected.filter(token => parseSelectionToken(token).id !== optionId) :
      [...selected, optionId];

    return setFieldValue(
      state,
      fieldId,
      next,
    );
  }

  return setFieldValue(
    state,
    fieldId,
    optionId,
  );
};

const setOptionQuantity = (
  state: ConfiguratorState,
  fieldId: string,
  optionId: string,
  quantity: number,
  track: TrackDefinition = TRACK_CATALOG[state.t],
): ConfiguratorState => {
  const field = track.fields[fieldId];

  if (field.type !== "multi") {
    return state;
  }

  const option = field.options?.find(candidate => candidate.id === optionId);
  const maxQuantity = option?.maxQuantity ?? 1;

  if (!option || maxQuantity <= 1) {
    return state;
  }

  const current = getFieldValue(
    state,
    fieldId,
  );
  const selected = Array.isArray(current) ? current as string[] : [];

  if (selected.every(token => parseSelectionToken(token).id !== optionId)) {
    return state;
  }

  const clampedQuantity = Math.min(
    Math.max(Math.trunc(quantity), 1),
    maxQuantity,
  );
  const next = selected.map(token => (
    parseSelectionToken(token).id === optionId ?
      formatSelectionToken(optionId, clampedQuantity) :
      token
  ));

  return setFieldValue(
    state,
    fieldId,
    next,
  );
};

const canRemoveLineItem = (
  state: ConfiguratorState,
  optionId: string,
  track: TrackDefinition = TRACK_CATALOG[state.t],
): boolean => {
  for (const field of getVisibleFields(
    state,
    track,
  )) {
    const option = field.options?.find(
      candidate => candidate.id === optionId,
    );

    if (!option) {
      continue;
    }

    return option.kind !== "baseline" && (
      field.type === "multi" ||
      Boolean(field.options?.some(
        candidate => candidate.kind === "included",
      ))
    );
  }

  return false;
};

const removeLineItem = (
  state: ConfiguratorState,
  optionId: string,
  track: TrackDefinition = TRACK_CATALOG[state.t],
): ConfiguratorState => {
  for (const field of getVisibleFields(
    state,
    track,
  )) {
    const option = field.options?.find(
      candidate => candidate.id === optionId,
    );

    if (!option) {
      continue;
    }

    if (option.kind === "baseline") {
      return state;
    }

    if (field.type === "multi") {
      const current = getFieldValue(
        state,
        field.id,
      );
      const selected = Array.isArray(current) ? current as string[] : [];

      return setFieldValue(
        state,
        field.id,
        selected.filter(token => parseSelectionToken(token).id !== optionId),
      );
    }

    const fallback = field.options?.find(
      candidate => candidate.kind === "included",
    );

    return fallback ?
      setFieldValue(
        state,
        field.id,
        fallback.id,
      ) :
      state;
  }

  return state;
};

export {
  canRemoveLineItem,
  getFieldValue,
  getOptionQuantity,
  removeLineItem,
  selectOption,
  setOptionQuantity,
};
