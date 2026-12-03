import { type ConfiguratorState, TRACK_CATALOG } from "./index";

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

const selectOption = (
  state: ConfiguratorState,
  fieldId: string,
  optionId: string,
): ConfiguratorState => {
  const field = TRACK_CATALOG[state.t].fields[fieldId];

  if (field.type === "multi") {
    const current = getFieldValue(
      state,
      fieldId,
    );
    const selected = Array.isArray(current) ? current as string[] : [];
    const next = selected.includes(optionId) ?
      selected.filter(id => id !== optionId) :
      [...selected, optionId];

    return setFieldValue(
      state,
      fieldId,
      next,
    );
  }

  return field.type === "single" ?
    setFieldValue(
      state,
      fieldId,
      optionId,
    ) :
    state;
};

const canRemoveLineItem = (
  state: ConfiguratorState,
  optionId: string,
): boolean => {
  for (const field of Object.values(TRACK_CATALOG[state.t].fields)) {
    const option = field.options?.find(
      candidate => candidate.id === optionId,
    );

    if (!option) {
      continue;
    }

    if (field.type === "multi") {
      return true;
    }

    if (field.type === "single") {
      return Boolean(field.options?.some(
        candidate => candidate.kind === "included",
      ));
    }

    return false;
  }

  return false;
};

const removeLineItem = (
  state: ConfiguratorState,
  optionId: string,
): ConfiguratorState => {
  for (const field of Object.values(TRACK_CATALOG[state.t].fields)) {
    const option = field.options?.find(
      candidate => candidate.id === optionId,
    );

    if (!option) {
      continue;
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
        selected.filter(id => id !== optionId),
      );
    }

    if (field.type === "single") {
      const fallback = field.options?.find(
        candidate => candidate.kind === "included",
      );

      if (fallback) {
        return setFieldValue(
          state,
          field.id,
          fallback.id,
        );
      }
    }

    return state;
  }

  return state;
};

const toggleSafeStart = (state: ConfiguratorState): ConfiguratorState => {
  if (state.t === "mvp") {
    return {
      ...state,
      safeStart: !state.safeStart,
    };
  }

  if (state.t === "rescue") {
    return {
      ...state,
      startMode: state.startMode === "diag_first" ?
        "full_scope" :
        "diag_first",
    };
  }

  return state;
};

export {
  canRemoveLineItem,
  getFieldValue,
  removeLineItem,
  selectOption,
  toggleSafeStart,
};
