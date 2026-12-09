import { describe, expect, it } from "vitest";

import aboutMe from "./pl/aboutMe.json";
import error from "./pl/error.json";
import profile from "./pl/profile.json";
import projects from "./pl/projects.json";

describe(
  "portfolio and authority copy",
  () => {
    it(
      "keeps the projects and about SERP metadata inside the target ranges",
      () => {
        for (const page of [
          projects,
          aboutMe,
        ]) {
          expect(page.title.length)
            .toBeLessThanOrEqual(72);
          expect(page.description.length)
            .toBeGreaterThanOrEqual(140);
          expect(page.description.length)
            .toBeLessThanOrEqual(155);
        }
      },
    );

    it(
      "leads the portfolio with 12+ deployments and a 9-year tenure",
      () => {
        expect(projects.sections.hero.metrics[0].value)
          .toBe("9");
        expect(projects.sections.hero.metrics[1].value)
          .toBe("12+");
        expect(projects.sections.hero.metrics[1].label)
          .toContain("NDA");
      },
    );

    it(
      "keeps the Retrivis production/RAG boundary to one case-study mention",
      () => {
        const retrivis = projects.sections.projects.items[1];

        expect(`${retrivis.tagline} ${retrivis.architecture} ${retrivis.result}`)
          .not.toContain("nie jest częścią działającej platformy");
        expect(retrivis.result)
          .not.toContain("RAG");
        expect(retrivis.architecture)
          .toContain("LangChain");
        expect(retrivis.architecture)
          .toContain("Temporal");
      },
    );

    it(
      "adds the apetit bounce-rate proof and clears the Quick Quote wording",
      () => {
        expect(projects.sections.projects.items[2].result)
          .toContain("spadek odrzuceń o 30%");
        expect(projects.sections.projects.items[0].architecture)
          .not.toContain("ekstrakcję stanowisk");
        expect(projects.sections.projects.items[0].architecture)
          .toContain("pozycje kosztorysowe");
      },
    );

    it(
      "anonymizes the enterprise career entry and adds the availability FAQ",
      () => {
        const career = aboutMe.sections.credentials.career;

        expect(career)
          .toHaveLength(5);
        expect(career[0].organization)
          .toBe("mileszko.pl");
        expect(career[1].organization)
          .toBe("Globalna organizacja doradczo-technologiczna");
        expect(career[1].description)
          .not.toMatch(/PwC|aveneo/u);
        expect(career[1].description)
          .toContain("25-osobowym");
        expect(aboutMe.sections.credentials.careerNote)
          .toContain("NDA");
        expect(aboutMe.sections.fit.faqs.some(faq =>
          faq.question.includes("równoległych projektach")))
          .toBe(true);
        expect(aboutMe.sections.recommendations.badges[0])
          .toContain("9 lat");
        expect(aboutMe.sections.principles)
          .not.toHaveProperty("videoTitle");
        expect(aboutMe.sections.closing.actions[1].target)
          .toBe("calendar");
      },
    );

    it(
      "brands both pages and keeps Retrivis free of disclaimers",
      () => {
        expect(projects.title)
          .toMatch(/\| Amadeusz Mileszko$/);
        expect(aboutMe.title)
          .toMatch(/\| Amadeusz Mileszko$/);
        expect(JSON.stringify(projects))
          .not.toMatch(/poza środowiskiem produkcyjnym|nie został wdrożony/u);
        expect(projects.sections.hero.filters[1].label)
          .toBe("Aplikacje webowe, SaaS i MVP");
        expect(projects.sections.faq.items[3].answer)
          .toContain("AWS, Azure i GCP");
      },
    );

    it(
      "keeps the enterprise period and opens the standards to multi-cloud",
      () => {
        const career = aboutMe.sections.credentials.career;

        expect(career[1].period)
          .toBe("10.2025–obecnie");
        expect(career[1].description)
          .toContain("Azure OpenAI");
        expect(career[3].description)
          .not.toContain("zero-downtime");
        expect(career[3].description)
          .toContain("bez przestojów");
        expect(aboutMe.sections.standards.pillars[3].items)
          .toContain("AWS, Azure, GCP i VPS");
        expect(aboutMe.sections.standards.pillars[3].description)
          .toContain("(IaC)");
      },
    );

    it(
      "removes employer names from every public authority surface",
      () => {
        expect(JSON.stringify(aboutMe))
          .not.toMatch(/PwC|aveneo/u);
        expect(JSON.stringify(projects))
          .not.toMatch(/PwC|aveneo/u);
        const lastFaq = aboutMe.sections.fit.faqs[
          aboutMe.sections.fit.faqs.length - 1
        ];

        expect(lastFaq.answer)
          .not.toMatch(/PwC|aveneo/u);
        expect(aboutMe.sections.credentials.careerNote)
          .not.toMatch(/PwC|aveneo/u);
      },
    );

    it(
      "opens the technical profile to Cloud & AI and canonical guides",
      () => {
        expect(profile.sections.hero.title)
          .toContain("Cloud & AI");
        expect(profile.sections.hero.title)
          .not.toContain("AI/AWS");
        expect(profile.sections.summary.facts[1].value)
          .toContain("AWS, Azure");
        expect(profile.sections.experience.items[2].highlights[2])
          .not.toMatch(/nie został wdrożony|poza produkcją/u);
        expect(profile.sections.experience.items[2].highlights[2])
          .toContain("LangChain");
        expect(error.recovery.lead)
          .toContain("przewodniki decyzyjne");
        expect(error.recovery.lead)
          .not.toContain("poradniki");
      },
    );
  },
);
