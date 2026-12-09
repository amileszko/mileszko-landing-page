import { describe, expect, it } from "vitest";

import contact from "./pl/contact.json";
import cookiesPolicy from "./pl/cookiesPolicy.json";
import error from "./pl/error.json";
import privacyPolicy from "./pl/privacyPolicy.json";
import profile from "./pl/profile.json";

describe(
  "contact, profile and legal copy",
  () => {
    it(
      "keeps contact and policy SERP metadata inside the target ranges",
      () => {
        expect(contact.title.length)
          .toBeLessThanOrEqual(72);
        expect(contact.description.length)
          .toBeGreaterThanOrEqual(140);
        expect(contact.description.length)
          .toBeLessThanOrEqual(155);

        for (const page of [
          privacyPolicy,
          cookiesPolicy,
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
      "qualifies contact SLAs and keeps the booking on Google Meet",
      () => {
        expect(contact.description)
          .toContain("w 1 dzień roboczy");
        expect(contact.sections.hero.title)
          .toContain("w 1 dzień roboczy");
        expect(contact.sections.brief.fields.cooperation.options[0])
          .toContain("SaaS");
        expect(contact.sections.brief.submit.description)
          .toBe("Odpowiadam osobiście w 1 dzień roboczy.");
        expect(JSON.stringify(contact))
          .not.toContain("w dni robocze");
        expect(JSON.stringify(contact))
          .not.toContain("Teams");
        expect(contact.sections.booking.details[0].value)
          .toBe("30 minut");
        expect(contact.sections.booking.details[1].value)
          .toBe("Google Meet");
        expect(contact.sections.booking.link)
          .not.toHaveProperty("description");
      },
    );

    it(
      "keeps the contact placeholder friendly for non-technical buyers",
      () => {
        expect(contact.sections.brief.fields.description.placeholder)
          .not.toContain("Podaj technologie");
        expect(contact.sections.brief.fields.description.placeholder)
          .toContain("gdy już je znasz");
      },
    );

    it(
      "keeps the profile practice multi-tenant and education accurate",
      () => {
        const facts = profile.sections.summary.facts;

        expect(facts[2].value)
          .toBe("Mgr inż. informatyki — Politechnika Poznańska (2014–2019)");
        expect(facts[3].label)
          .toBe("Praktyka produkcyjna");
        expect(facts[3].value)
          .toContain("12+ wdrożeń produkcyjnych");
        expect(facts[3].value)
          .toContain("wielodostępne");
        expect(profile.sections.credentials.education.degree)
          .toBe("Mgr inż. informatyki");
      },
    );

    it(
      "aligns cookie category names and 404 recovery terminology",
      () => {
        expect(JSON.stringify(cookiesPolicy))
          .not.toContain("Statystyka");
        expect(JSON.stringify(cookiesPolicy))
          .toContain("Statystyczne");
        expect(error.recovery.title)
          .toBe("Gdzie chcesz przejść dalej?");
        expect(error["404"].info)
          .toContain("przewodników decyzyjnych");
        expect(error["404"].description.length)
          .toBeGreaterThanOrEqual(140);
        expect(error["404"].description.length)
          .toBeLessThanOrEqual(155);
        expect(error["500"].description.length)
          .toBeGreaterThanOrEqual(140);
        expect(error["500"].description.length)
          .toBeLessThanOrEqual(155);
      },
    );
  },
);
