import i18next, { initI18next } from "../../i18n/config";

const onBeforePrerenderStart = async (): Promise<string[]> => {
  await initI18next();

  const guides = i18next.t(
    "paths:guideArticles",
    {
      lng: "pl",
      returnObjects: true,
    },
  ) as Record<string, string>;

  return Object.keys(guides)
    .map(guideId => `/guides/${guideId}`);
};

export { onBeforePrerenderStart };
