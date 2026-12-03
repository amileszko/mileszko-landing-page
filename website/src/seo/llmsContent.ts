import {
  getServicePublicPath,
  servicesCatalog,
} from "../constants/servicesCatalog";
import {
  type LlmsCaseStudy,
  type LlmsContent,
  type LlmsLink,
  type LlmsService,
} from "./llms";
import { LLMS_ENTITY_SUMMARY } from "./llmsCopy";
import { buildSiteUrl } from "./url";

interface LlmsArticleSource {
  article: {
    date: string
    description: string
    title: string
  }
  description: string
  title: string
}

interface LlmsProjectSource {
  effects: { effects: { title: string }[] }
  id: string
  problem: { description: string }
  title: string
  whatIDid: { description: string }
}

interface LlmsSourceData {
  aboutMe: { description: string }
  articles: Record<string, LlmsArticleSource>
  configurator: { description: string }
  contact: { description: string }
  navigation: {
    aboutMe: string
    contact: string
    quote: string
  }
  paths: {
    aboutMe: string
    articles: Record<string, string>
    contact: string
    pricingConfigurator: string
    projects: string
  }
  projects: { sections: { projects: { projects: LlmsProjectSource[] } } }
}

const FEATURED_CASE_STUDY_IDS = new Set([
  "apetitio",
  "cashback",
  "produkcja",
  "retrivis",
]);

const EMOJI_PATTERN = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu;
const JOINER_PATTERN = /\u{200D}|\u{FE0F}/gu;

const cleanText = (value: string): string => value
  .replaceAll(EMOJI_PATTERN, "")
  .replaceAll(JOINER_PATTERN, "")
  .replaceAll(/\s{2,}/g, " ")
  .trim();

const capitalize = (value: string): string => {
  const firstCharacter = value.charAt(0)
    .toUpperCase();

  return `${firstCharacter}${value.slice(1)}`;
};

const buildLlmsContent = (
  source: LlmsSourceData,
  hostName: string,
): LlmsContent => {
  const toCaseStudy = (project: LlmsProjectSource): LlmsCaseStudy => ({
    description: cleanText(project.problem.description),
    effects: project.effects.effects.map(effect => cleanText(effect.title)),
    problem: cleanText(project.problem.description),
    title: cleanText(project.title),
    url: buildSiteUrl(
      hostName,
      `${source.paths.projects}#${project.id}`,
    ),
    whatIDid: cleanText(project.whatIDid.description),
  });

  const projectSources = source.projects.sections.projects.projects;

  const caseStudies = projectSources.map(project => toCaseStudy(project));

  const featuredCaseStudies = projectSources
    .filter(project => FEATURED_CASE_STUDY_IDS.has(project.id))
    .map(project => toCaseStudy(project));

  const guides: LlmsLink[] = Object.entries(source.paths.articles)
    .map(([
      articleId,
      path,
    ]) => ({
      article: source.articles[articleId],
      path,
      publishedAt: source.articles[articleId].article.date,
    }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map(entry => ({
      description: cleanText(entry.article.description),
      title: cleanText(entry.article.article.title),
      url: buildSiteUrl(
        hostName,
        entry.path,
      ),
    }));

  const services: LlmsService[] = servicesCatalog.map(service => ({
    description: cleanText(service.description),
    entry: `${service.entryTier.name} — ${service.entryTier.priceLabel} (${service.entryTier.timeline})`,
    highlights: service.deliverables.map(deliverable => cleanText(deliverable)),
    price: service.priceFromLabel,
    tiers: service.tiers.map(tier =>
      `${tier.name} — ${tier.priceLabel} (${tier.timeline})`),
    title: cleanText(service.name),
    url: buildSiteUrl(
      hostName,
      getServicePublicPath(service),
    ),
  }));

  const pages: LlmsLink[] = [
    {
      description: cleanText(source.aboutMe.description),
      title: capitalize(source.navigation.aboutMe),
      url: buildSiteUrl(
        hostName,
        source.paths.aboutMe,
      ),
    },
    {
      description: cleanText(source.contact.description),
      title: capitalize(source.navigation.contact),
      url: buildSiteUrl(
        hostName,
        source.paths.contact,
      ),
    },
    {
      description: cleanText(source.configurator.description),
      title: capitalize(source.navigation.quote),
      url: buildSiteUrl(
        hostName,
        source.paths.pricingConfigurator,
      ),
    },
  ];

  return {
    caseStudies,
    entitySummary: LLMS_ENTITY_SUMMARY,
    featuredCaseStudies,
    guides,
    pages,
    services,
  };
};

export { buildLlmsContent, type LlmsSourceData };
