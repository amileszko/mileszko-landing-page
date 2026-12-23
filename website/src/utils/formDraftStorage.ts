import { type z } from "zod";

interface FormDraftStore<T> {
  clearDraft: () => void
  getServerSnapshot: () => T
  getSnapshot: () => T
  setDraft: (updater: (current: T) => T) => void
  subscribe: (listener: () => void) => () => void
}

const getSessionStorage = (): Storage | undefined => {
  try {
    return "sessionStorage" in globalThis ?
      globalThis.sessionStorage :
      undefined;
  }
  catch {
    return undefined;
  }
};

const clearFormDraft = (key: string): void => {
  const storage = getSessionStorage();

  if (!storage) {
    return;
  }

  try {
    storage.removeItem(key);
  }
  catch {
    return;
  }
};

const readFormDraft = <T>(
  key: string,
  schema: z.ZodType<T>,
): T | undefined => {
  const storage = getSessionStorage();

  if (!storage) {
    return undefined;
  }

  try {
    const raw = storage.getItem(key);

    if (!raw) {
      return undefined;
    }

    const parsed: unknown = JSON.parse(raw);
    const result = schema.safeParse(parsed);

    if (!result.success) {
      storage.removeItem(key);
      return undefined;
    }

    return result.data;
  }
  catch {
    return undefined;
  }
};

const writeFormDraft = (
  key: string,
  value: unknown,
  isEmpty: boolean,
): void => {
  const storage = getSessionStorage();

  if (!storage) {
    return;
  }

  try {
    if (isEmpty) {
      storage.removeItem(key);
      return;
    }

    storage.setItem(
      key,
      JSON.stringify(value),
    );
  }
  catch {
    return;
  }
};

const createFormDraftStore = <T>(
  key: string,
  schema: z.ZodType<T>,
  emptyValue: T,
  isEmpty: (value: T) => boolean,
): FormDraftStore<T> => {
  const listeners = new Set<() => void>();
  let cachedRaw: string | undefined;
  let cachedValue: T = emptyValue;
  let hasCached = false;

  const emit = () => {
    for (const listener of listeners) {
      listener();
    }
  };

  const getSnapshot = (): T => {
    const storage = getSessionStorage();

    if (!storage) {
      return emptyValue;
    }

    let raw: string | undefined;

    try {
      raw = storage.getItem(key) ?? undefined;
    }
    catch {
      return emptyValue;
    }

    if (hasCached && raw === cachedRaw) {
      return cachedValue;
    }

    cachedRaw = raw;
    hasCached = true;

    if (!raw) {
      cachedValue = emptyValue;
      return cachedValue;
    }

    cachedValue = readFormDraft(
      key,
      schema,
    ) ?? emptyValue;
    return cachedValue;
  };

  const setDraft = (updater: (current: T) => T): void => {
    const nextValue = updater(getSnapshot());
    const empty = isEmpty(nextValue);

    writeFormDraft(
      key,
      nextValue,
      empty,
    );
    cachedRaw = empty ? undefined : JSON.stringify(nextValue);
    cachedValue = empty ? emptyValue : nextValue;
    hasCached = true;
    emit();
  };

  const clearDraft = (): void => {
    clearFormDraft(key);
    cachedRaw = undefined;
    cachedValue = emptyValue;
    hasCached = true;
    emit();
  };

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  };

  return {
    clearDraft,
    getServerSnapshot: () => emptyValue,
    getSnapshot,
    setDraft,
    subscribe,
  };
};

export {
  clearFormDraft,
  createFormDraftStore,
  type FormDraftStore,
  readFormDraft,
  writeFormDraft,
};
