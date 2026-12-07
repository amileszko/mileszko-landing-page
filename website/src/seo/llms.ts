import { LLMS_SECTION_HEADINGS } from "./llmsCopy";

interface LlmsCaseStudy extends LlmsLink {
  effects: string[]
  problem: string
  whatIDid: string
}

interface LlmsContent {
  caseStudies: LlmsCaseStudy[]
  entitySummary: string
  featuredCaseStudies: LlmsCaseStudy[]
  guides: LlmsLink[]
  pages: LlmsLink[]
  services: LlmsService[]
}

interface LlmsLink {
  description: string
  title: string
  tldr?: string[]
  url: string
}

interface LlmsService extends LlmsLink {
  entry: string
  highlights: string[]
  price: string
  tiers: string[]
}

const buildLinkList = (links: LlmsLink[]): string => links
  .map(link => `- [${link.title}](${link.url}): ${link.description}`)
  .join("\n");

const buildTextList = (items: string[]): string => items
  .map(item => `- ${item}`)
  .join("\n");

const buildLlmsTxt = (content: LlmsContent): string => [
  "# Amadeusz Mileszko",
  "",
  `> ${content.entitySummary}`,
  "",
  `## ${LLMS_SECTION_HEADINGS.services}`,
  "",
  content.services
    .map(service => `- [${service.title}](${service.url}): ${service.price} — ${service.description}`)
    .join("\n"),
  "",
  `## ${LLMS_SECTION_HEADINGS.caseStudies}`,
  "",
  buildLinkList(content.featuredCaseStudies),
  "",
  `## ${LLMS_SECTION_HEADINGS.pages}`,
  "",
  buildLinkList(content.pages),
  "",
  `## ${LLMS_SECTION_HEADINGS.guides}`,
  "",
  buildLinkList(content.guides),
  "",
].join("\n");

const buildLlmsFullTxt = (content: LlmsContent): string => {
  const services = content.services
    .map(service => [
      `### [${service.title}](${service.url})`,
      "",
      `**Cena:** ${service.price}`,
      "",
      service.description,
      "",
      `**Bezpieczny start:** ${service.entry}`,
      "",
      "**Zakres:**",
      "",
      buildTextList(service.highlights),
      "",
      "**Poziomy:**",
      "",
      buildTextList(service.tiers),
    ].join("\n"))
    .join("\n\n");

  const caseStudies = content.caseStudies
    .map(caseStudy => [
      `### [${caseStudy.title}](${caseStudy.url})`,
      "",
      `**Problem:** ${caseStudy.problem}`,
      "",
      `**Co zrobiłem:** ${caseStudy.whatIDid}`,
      "",
      "**Efekty:**",
      "",
      buildTextList(caseStudy.effects),
    ].join("\n"))
    .join("\n\n");

  const pages = content.pages
    .map(page => [
      `### [${page.title}](${page.url})`,
      "",
      page.description,
    ].join("\n"))
    .join("\n\n");

  const guides = content.guides
    .map(guide => [
      `### [${guide.title}](${guide.url})`,
      "",
      guide.description,
      ...(guide.tldr && guide.tldr.length > 0 ?
        [
          "",
          "**TL;DR:**",
          "",
          buildTextList(guide.tldr),
        ] :
        []),
    ].join("\n"))
    .join("\n\n");

  return [
    "# Amadeusz Mileszko",
    "",
    `> ${content.entitySummary}`,
    "",
    `## ${LLMS_SECTION_HEADINGS.services}`,
    "",
    services,
    "",
    `## ${LLMS_SECTION_HEADINGS.caseStudies}`,
    "",
    caseStudies,
    "",
    `## ${LLMS_SECTION_HEADINGS.pages}`,
    "",
    pages,
    "",
    `## ${LLMS_SECTION_HEADINGS.guides}`,
    "",
    guides,
    "",
  ].join("\n");
};

export {
  buildLlmsFullTxt,
  buildLlmsTxt,
  type LlmsCaseStudy,
  type LlmsContent,
  type LlmsLink,
  type LlmsService,
};
