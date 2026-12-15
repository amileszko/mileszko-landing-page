import i18next from "i18next";
import ChainedBackend from "i18next-chained-backend";
import resourcesToBackend from "i18next-resources-to-backend";
import { initReactI18next } from "react-i18next";

import {
  getAllNamespaces,
  getPageNamespaces,
  SHARED_NAMESPACES,
} from "../routes";

const translationResources = import.meta.glob(
  "./*/*.json",
  { import: "default" },
) as Partial<Record<string, () => Promise<Record<string, unknown>>>>;

const loadTranslationResource = (
  language: string,
  namespace: string,
): Promise<Record<string, unknown>> => {
  const loader = translationResources[`./${language}/${namespace}.json`];

  if (!loader) {
    throw new Error(
      `Missing translation resource: ${language}/${namespace}.json`,
    );
  }

  return loader();
};

const guideMetadata = import.meta.glob(
  "./pl/guides/*.json",
  {
    eager: true,
    import: "default",
    query: "?raw",
  },
);

const guideContents = import.meta.glob(
  "./pl/guides/*.md",
  {
    import: "default",
    query: "?raw",
  },
);

const getGuides = () => {
  const guides: Record<string, {
    article: Record<string, unknown>
    description: string
    title: string
  }> = {};

  for (const [
    path,
    meta,
  ] of Object.entries(guideMetadata)) {
    const fileName = path.replace(
      "./pl/guides/",
      "",
    )
      .replace(
        ".json",
        "",
      );

    guides[fileName] = JSON.parse(
      meta,
    ) as {
      article: Record<string, unknown>
      description: string
      title: string
    };
  }

  return guides;
};

const getGuideContent = async (guideId: string): Promise<string> => {
  const contentPath = `./pl/guides/${guideId}.md`;
  const loader = guideContents[contentPath] as
    (() => Promise<string>) | undefined;

  return loader ? await loader() : "";
};

const loadPageNamespaces = async (urlLogical: string) => {
  await i18next.loadNamespaces(getPageNamespaces(urlLogical));
};

let i18nextInitPromise: Promise<void> | undefined;

const initI18next = async () => {
  i18nextInitPromise ??= (async () => {
    await i18next
      .use(ChainedBackend)
      .use(initReactI18next)
      .init({
        backend: {
          backends: [
            resourcesToBackend(loadTranslationResource),
            resourcesToBackend({
              pl: {
                guideArticles:
                  { guideArticles: getGuides() },
              },
            }),
          ],
        },
        fallbackLng: false,
        lng: "pl",
        ns: import.meta.env.SSR ? getAllNamespaces() : SHARED_NAMESPACES,
        supportedLngs: [
          "pl",
          "en",
        ],
      });
  })();

  await i18nextInitPromise;
};

export {
  getGuideContent,
  initI18next,
  loadPageNamespaces,
};

export default i18next;
