import {
  LLMS_CONTACT,
  LLMS_GUARANTEES,
  LLMS_SECTION_HEADINGS,
  LLMS_VERIFICATION,
} from "./llmsCopy";

interface LlmsCaseStudy extends LlmsLink {
  effects: string[]
  problem: string
  whatIDid: string
}

interface LlmsContent {
  caseStudies: LlmsCaseStudy[]
  entitySummary: string
  featuredCaseStudies: LlmsCaseStudy[]
  fullUrl: string
  guides: LlmsGuide[]
  pages: LlmsLink[]
  profiles: LlmsProfile[]
  services: LlmsService[]
}

interface LlmsGuide extends LlmsLink {
  faqs: {
    answer: string
    question: string
  }[]
}

interface LlmsLink {
  description: string
  title: string
  tldr?: string[]
  url: string
}

interface LlmsProfile {
  label: string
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

const buildProfileList = (profiles: LlmsProfile[]): string => profiles
  .map(profile => `- [${profile.label}](${profile.url})`)
  .join("\n");

const buildTextList = (items: string[]): string => items
  .map(item => `- ${item}`)
  .join("\n");

const buildGuideFaqs = (guide: LlmsGuide): string => guide.faqs
  .map(faq => `**${faq.question}**\n\n${faq.answer}`)
  .join("\n\n");

const buildLlmsTxt = (content: LlmsContent): string => [
  "# Amadeusz Mileszko",
  "",
  `> ${content.entitySummary}`,
  "",
  `Pełna wersja: [llms-full.txt](${content.fullUrl})`,
  "",
  `## ${LLMS_SECTION_HEADINGS.services}`,
  "",
  content.services
    .map(service => `- [${service.title}](${service.url}): ${service.price} – ${service.description} Bezpieczny start: ${service.entry}.`)
    .join("\n"),
  "",
  `## ${LLMS_SECTION_HEADINGS.guarantees}`,
  "",
  buildTextList(LLMS_GUARANTEES),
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
  `## ${LLMS_SECTION_HEADINGS.contact}`,
  "",
  buildTextList(LLMS_CONTACT),
  "",
  `## ${LLMS_SECTION_HEADINGS.profiles}`,
  "",
  buildProfileList(content.profiles),
  "",
  `## ${LLMS_SECTION_HEADINGS.verification}`,
  "",
  buildTextList(LLMS_VERIFICATION),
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
      ...(guide.faqs.length > 0 ?
        [
          "",
          "**FAQ:**",
          "",
          buildGuideFaqs(guide),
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
    `## ${LLMS_SECTION_HEADINGS.guarantees}`,
    "",
    buildTextList(LLMS_GUARANTEES),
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
    `## ${LLMS_SECTION_HEADINGS.contact}`,
    "",
    buildTextList(LLMS_CONTACT),
    "",
    `## ${LLMS_SECTION_HEADINGS.profiles}`,
    "",
    buildProfileList(content.profiles),
    "",
    `## ${LLMS_SECTION_HEADINGS.verification}`,
    "",
    buildTextList(LLMS_VERIFICATION),
    "",
  ].join("\n");
};

export {
  buildLlmsFullTxt,
  buildLlmsTxt,
  type LlmsCaseStudy,
  type LlmsContent,
  type LlmsGuide,
  type LlmsLink,
  type LlmsProfile,
  type LlmsService,
};
