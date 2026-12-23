import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { z } from "zod";

import {
  clearFormDraft,
  createFormDraftStore,
  readFormDraft,
  writeFormDraft,
} from "./formDraftStorage";

const draftSchema = z.object({
  email: z.string(),
  nda: z.boolean()
    .default(false),
});

interface MockStorage {
  getItem: (key: string) => string | undefined
  removeItem: (key: string) => void
  setItem: (key: string, value: string) => void
}

const createMemoryStorage = (): MockStorage => {
  const store = new Map<string, string>();

  return {
    getItem: key => store.get(key),
    removeItem: (key) => {
      store.delete(key);
    },
    setItem: (key, value) => {
      store.set(
        key,
        value,
      );
    },
  };
};

describe(
  "formDraftStorage",
  () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it(
      "writes, reads, and clears valid drafts",
      () => {
        const storage = createMemoryStorage();

        vi.stubGlobal(
          "sessionStorage",
          storage,
        );

        writeFormDraft(
          "draft-key",
          {
            email: "klient@firma.pl",
            nda: true,
          },
          false,
        );

        expect(readFormDraft(
          "draft-key",
          draftSchema,
        ))
          .toEqual({
            email: "klient@firma.pl",
            nda: true,
          });

        clearFormDraft("draft-key");

        expect(readFormDraft(
          "draft-key",
          draftSchema,
        ))
          .toBeUndefined();
      },
    );

    it(
      "removes the key when writing an empty draft",
      () => {
        const storage = createMemoryStorage();

        vi.stubGlobal(
          "sessionStorage",
          storage,
        );

        writeFormDraft(
          "draft-key",
          {
            email: "klient@firma.pl",
            nda: false,
          },
          false,
        );
        writeFormDraft(
          "draft-key",
          {
            email: "",
            nda: false,
          },
          true,
        );

        expect(storage.getItem("draft-key"))
          .toBeUndefined();
      },
    );

    it(
      "discards corrupted or schema-invalid drafts",
      () => {
        const storage = createMemoryStorage();

        vi.stubGlobal(
          "sessionStorage",
          storage,
        );

        storage.setItem(
          "broken-json",
          "{not json",
        );
        storage.setItem(
          "wrong-shape",
          JSON.stringify({ email: 123 }),
        );

        expect(readFormDraft(
          "broken-json",
          draftSchema,
        ))
          .toBeUndefined();
        expect(readFormDraft(
          "wrong-shape",
          draftSchema,
        ))
          .toBeUndefined();
        expect(storage.getItem("wrong-shape"))
          .toBeUndefined();
      },
    );

    it(
      "synchronizes snapshots through createFormDraftStore",
      () => {
        const storage = createMemoryStorage();

        vi.stubGlobal(
          "sessionStorage",
          storage,
        );

        const empty = {
          email: "",
          nda: false,
        };
        const draftStore = createFormDraftStore(
          "store-key",
          draftSchema,
          empty,
          value => value.email.trim() === "" && !value.nda,
        );
        const listener = vi.fn();
        const unsubscribe = draftStore.subscribe(listener);

        expect(draftStore.getServerSnapshot())
          .toBe(empty);
        expect(draftStore.getSnapshot())
          .toBe(empty);

        draftStore.setDraft(current => ({
          ...current,
          email: "klient@firma.pl",
          nda: true,
        }));

        expect(listener)
          .toHaveBeenCalledTimes(1);
        expect(draftStore.getSnapshot())
          .toEqual({
            email: "klient@firma.pl",
            nda: true,
          });
        expect(draftStore.getSnapshot())
          .toBe(draftStore.getSnapshot());

        draftStore.clearDraft();

        expect(listener)
          .toHaveBeenCalledTimes(2);
        expect(draftStore.getSnapshot())
          .toBe(empty);
        expect(storage.getItem("store-key"))
          .toBeUndefined();

        unsubscribe();
      },
    );

    it(
      "fails safely when sessionStorage is unavailable or throws",
      () => {
        vi.stubGlobal(
          "sessionStorage",
          undefined,
        );

        expect(readFormDraft(
          "draft-key",
          draftSchema,
        ))
          .toBeUndefined();
        expect(() => {
          writeFormDraft(
            "draft-key",
            { email: "a@b.pl" },
            false,
          );
          clearFormDraft("draft-key");
        })
          .not.toThrow();

        const throwingStorage = {
          getItem: () => {
            throw new Error("blocked");
          },
          removeItem: () => {
            throw new Error("blocked");
          },
          setItem: () => {
            throw new Error("blocked");
          },
        };

        vi.stubGlobal(
          "sessionStorage",
          throwingStorage,
        );

        expect(readFormDraft(
          "draft-key",
          draftSchema,
        ))
          .toBeUndefined();
        expect(() => {
          writeFormDraft(
            "draft-key",
            { email: "a@b.pl" },
            false,
          );
          clearFormDraft("draft-key");
        })
          .not.toThrow();
      },
    );
  },
);
