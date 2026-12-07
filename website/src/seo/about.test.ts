import { describe, expect, it } from "vitest";

import { buildAboutSchema } from "./about";

const baseUrl = "https://mileszko.pl";

describe(
  "about schema",
  () => {
    it(
      "builds ProfilePage + Person credentials + FAQPage without duplicating breadcrumb",
      () => {
        const graph = buildAboutSchema({
          awards: ["Data Ninja — 3. miejsce"],
          baseUrl,
          credentials: [
            {
              credentialId: "8ff6f92eba7d4866aad229182b158fcd",
              issuer: "Amazon Web Services",
              title: "AWS Certified Solutions Architect – Associate",
              type: "certification",
            },
            {
              issuer: "Konkurs uczenia maszynowego",
              title: "Data Ninja — 3. miejsce",
              type: "award",
            },
          ],
          description: "Opis strony o mnie.",
          education: {
            degree: "Mgr inż. informatyki",
            school: "Politechnika Poznańska",
          },
          faqItems: [
            {
              answer: "Projekt jest w Twoim repozytorium.",
              question: "Do kogo należy kod?",
            },
          ],
          jobTitle: "Senior Full-Stack Architect",
          knowsAbout: [
            "SaaS",
            "AWS",
          ],
          name: "Amadeusz Mileszko",
          path: "/o-mnie",
          sameAs: [
            "https://github.com/amileszko",
            "https://www.linkedin.com/in/amadeusz-mileszko",
          ],
          title: "O Mnie",
        });
        const nodes = graph["@graph"] as unknown as Record<string, unknown>[];
        const profile = nodes.find(node => node["@type"] === "ProfilePage") as {
          mainEntity: { "@id": string }
          url: string
        };
        const person = nodes.find(node => node["@type"] === "Person") as {
          alumniOf: { name: string }
          award: string[]
          hasCredential: {
            identifier?: string
            name: string
          }[]
        };
        const faq = nodes.find(node => node["@type"] === "FAQPage");

        expect(profile)
          .toBeDefined();
        expect(profile.mainEntity)
          .toEqual({ "@id": "https://mileszko.pl/#owner" });
        expect(profile.url)
          .toBe("https://mileszko.pl/o-mnie");
        expect(faq)
          .toBeDefined();
        expect(person.alumniOf.name)
          .toBe("Politechnika Poznańska");
        expect(person.award)
          .toEqual(["Data Ninja — 3. miejsce"]);
        expect(person.hasCredential.map(item => item.name))
          .toContain("AWS Certified Solutions Architect – Associate");
        expect(person.hasCredential.find(item =>
          item.name.includes("AWS"))?.identifier)
          .toBe("8ff6f92eba7d4866aad229182b158fcd");
        expect(person.hasCredential.map(item => item.name))
          .not.toContain("Data Ninja — 3. miejsce");
        expect(JSON.stringify(graph))
          .not.toContain("BreadcrumbList");
      },
    );
  },
);
