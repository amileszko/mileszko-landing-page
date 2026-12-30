import {
  getServicePublicPath,
  servicesCatalog,
} from "../constants/servicesCatalog";
import {
  type LlmsCaseStudy,
  type LlmsContent,
  type LlmsGuide,
  type LlmsLink,
  type LlmsProfile,
  type LlmsService,
} from "./llms";
import { LLMS_ENTITY_SUMMARY } from "./llmsCopy";
import { buildSiteUrl } from "./url";

interface LlmsArticleSource {
  article: {
    date: string
    description: string
    faq?: {
      answer: string
      question: string
    }[]
    title: string
    tldr?: {
      items: {
        label: string
        value: string
      }[]
      takeaways: string[]
    }
  }
  description: string
  title: string
}

interface LlmsProjectSource {
  architecture: string
  id: string
  name: string
  problem: string
  result: string
  tagline: string
}

interface LlmsSourceData {
  aboutMe: { description: string }
  configurator: { description: string }
  contact: { description: string }
  guideArticles: Record<string, LlmsArticleSource>
  guides: { description: string }
  navigation: {
    aboutMe: string
    contact: string
    guides: string
    offer: string
    quote: string
    work: string
  }
  offer: { description: string }
  paths: {
    aboutMe: string
    aleo: string
    clutch: string
    contact: string
    github: string
    guideArticles: Record<string, string>
    guides: string
    linkedin: string
    linkedinCompany: string
    offer: string
    pricingConfigurator: string
    projects: string
  }
  projects: {
    description: string
    sections: { projects: { items: LlmsProjectSource[] } }
  }
}

const FEATURED_CASE_STUDY_IDS = new Set([
  "apetit-io",
  "mileszko-pl",
  "quick-quote",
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
    description: cleanText(project.tagline),
    effects: [cleanText(project.result)],
    problem: cleanText(project.problem),
    title: cleanText(project.name),
    url: buildSiteUrl(
      hostName,
      `${source.paths.projects}#${project.id}`,
    ),
    whatIDid: cleanText(project.architecture),
  });

  const projectSources = source.projects.sections.projects.items;

  const caseStudies = projectSources.map(project => toCaseStudy(project));

  const featuredCaseStudies = projectSources
    .filter(project => FEATURED_CASE_STUDY_IDS.has(project.id))
    .map(project => toCaseStudy(project));

  const guides: LlmsGuide[] = Object.entries(source.paths.guideArticles)
    .map(([
      guideId,
      path,
    ]) => ({
      article: source.guideArticles[guideId],
      path,
      publishedAt: source.guideArticles[guideId].article.date,
    }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((entry) => {
      const tldr = entry.article.article.tldr;

      const faqs = entry.article.article.faq ?? [];

      return {
        description: cleanText(entry.article.description),
        faqs: faqs.map(faq => ({
          answer: cleanText(faq.answer),
          question: cleanText(faq.question),
        })),
        title: cleanText(entry.article.article.title),
        tldr: [
          ...(tldr?.items.map(item =>
            `${cleanText(item.label)}: ${cleanText(item.value)}`) ?? []),
          ...(tldr?.takeaways.map(item => cleanText(item)) ?? []),
        ],
        url: buildSiteUrl(
          hostName,
          entry.path,
        ),
      };
    });

  const services: LlmsService[] = servicesCatalog.map(service => ({
    description: cleanText(service.description),
    entry: `${service.entryTier.name} – ${service.entryTier.priceLabel} (${service.entryTier.timeline})`,
    highlights: service.deliverables.map(deliverable => cleanText(deliverable)),
    price: service.priceFromLabel,
    tiers: service.tiers.map(tier =>
      `${tier.name} – ${tier.priceLabel} (${tier.timeline})`),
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
    {
      description: cleanText(source.offer.description),
      title: capitalize(source.navigation.offer),
      url: buildSiteUrl(
        hostName,
        source.paths.offer,
      ),
    },
    {
      description: cleanText(source.projects.description),
      title: capitalize(source.navigation.work),
      url: buildSiteUrl(
        hostName,
        source.paths.projects,
      ),
    },
    {
      description: cleanText(source.guides.description),
      title: capitalize(source.navigation.guides),
      url: buildSiteUrl(
        hostName,
        source.paths.guides,
      ),
    },
  ];

  const profiles: LlmsProfile[] = [
    {
      label: "GitHub",
      url: source.paths.github,
    },
    {
      label: "LinkedIn",
      url: source.paths.linkedin,
    },
    {
      label: "LinkedIn (strona firmowa)",
      url: source.paths.linkedinCompany,
    },
    {
      label: "Clutch",
      url: source.paths.clutch,
    },
    {
      label: "ALEO",
      url: source.paths.aleo,
    },
  ];

  return {
    caseStudies,
    entitySummary: LLMS_ENTITY_SUMMARY,
    featuredCaseStudies,
    fullUrl: buildSiteUrl(hostName, "/llms-full.txt"),
    guides,
    pages,
    profiles,
    services,
  };
};

export { buildLlmsContent, type LlmsSourceData };
