import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { HeroCockpitCard, type HeroCockpitCopy } from "./HeroCockpitCard";
import { VerifiedRecommendationsStrip } from "./VerifiedRecommendationsStrip";
import { VideoIntroModal } from "./VideoIntroModal";

const copy: HeroCockpitCopy = {
  authorName: "Amadeusz Mileszko",
  authorRole: "Senior Full-Stack & Cloud Architect",
  creditedLabel: "100% odliczane",
  ctaLabel: "Dopasuj opcje w konfiguratorze",
  floorLabel: "Orientacyjny próg",
  safeStartLabel: "Bezpieczny start",
  timelineLabel: "Czas realizacji",
  trackGroupLabel: "Wybierz obszar usługi",
  trackLabels: {
    advisory: "Doradztwo CTO",
    ai: "Prywatne AI",
    audit: "Audyt i koszty",
    mvp: "Aplikacja / MVP",
    rescue: "Naprawa po AI",
  },
  videoCloseLabel: "Zamknij wideo",
  videoDescription: "Krótkie wprowadzenie do współpracy.",
  videoLabel: "60 s wideo",
  videoTitle: "Poznajmy się w 60 sekund",
};

describe(
  "HeroCockpitCard",
  () => {
    it(
      "renders five service pills and the active MVP ledger",
      () => {
        const html = renderToStaticMarkup(<HeroCockpitCard copy={copy} />);

        expect(html)
          .toContain("Amadeusz Mileszko");
        expect(html)
          .toContain("Senior Full-Stack &amp; Cloud Architect");
        expect(html.match(/aria-pressed="true"/g))
          .toHaveLength(1);
        expect(html.match(/aria-pressed="false"/g))
          .toHaveLength(4);
        expect(html)
          .toContain("MOD. 01");
        expect(html)
          .toContain("Aplikacja / MVP");
        expect(html)
          .toContain("od 35 000 zł netto");
        expect(html)
          .toContain("4–6 tyg.");
        expect(html)
          .toContain("Blueprint Architektury i Makiet");
        expect(html)
          .toContain("100% odliczane");
        expect(html)
          .toContain("href=\"/wycena?t=mvp\"");
        expect(html)
          .toContain("60 s wideo");
        expect(html)
          .not.toContain("<video");
      },
    );

    it(
      "does not render the video inside the initial document",
      () => {
        const html = renderToStaticMarkup(
          <VideoIntroModal
            closeLabel={copy.videoCloseLabel}
            description={copy.videoDescription}
            title={copy.videoTitle}
            triggerLabel={copy.videoLabel}
          />,
        );

        expect(html)
          .toContain("60 s wideo");
        expect(html)
          .not.toContain("<video");
      },
    );
  },
);

describe(
  "VerifiedRecommendationsStrip",
  () => {
    it(
      "renders attributed quotes with a verification link",
      () => {
        const html = renderToStaticMarkup(
          <VerifiedRecommendationsStrip
            heading="Zweryfikowane opinie"
            items={
              [
                {
                  company: "Retrivis",
                  linkedinUrl: "https://www.linkedin.com/in/amadeusz-mileszko",
                  name: "Anna Kowalska",
                  quote: "Dowóz i komunikacja były wzorowe.",
                  role: "Founder",
                },
              ]
            }
            verifiedLabel="Zweryfikowana opinia na LinkedIn"
          />,
        );
        const plainText = html.replaceAll(/<[^>]+>/gu, "");

        expect(html)
          .toContain("Zweryfikowane opinie");
        expect(html)
          .toContain("Dowóz i komunikacja były wzorowe.");
        expect(html)
          .toContain("Anna Kowalska");
        expect(html)
          .toContain("Founder, Retrivis");
        expect(plainText)
          .toContain("Zweryfikowana opinia na LinkedIn");
      },
    );

    it(
      "falls back to credential badges when quotes are not populated",
      () => {
        const html = renderToStaticMarkup(
          <VerifiedRecommendationsStrip
            badges={["9 lat w produkcji", "12+ wdrożonych systemów"]}
            items={[]}
            verifiedLabel="Zweryfikowana opinia na LinkedIn"
          />,
        );

        expect(html)
          .toContain("9 lat w produkcji");
        expect(html)
          .toContain("12+ wdrożonych systemów");
      },
    );

    it(
      "replaces an unfulfilled quote heading with a credential label",
      () => {
        const html = renderToStaticMarkup(
          <VerifiedRecommendationsStrip
            badges={["Mgr inż. informatyki, Politechnika Poznańska"]}
            emptyLabel="Weryfikacja kompetencji i kwalifikacji"
            heading="Zaufanie zbudowane na wdrożeniach"
            items={[]}
            verifiedLabel="Zweryfikowana opinia na LinkedIn"
          />,
        );

        expect(html)
          .toContain("Weryfikacja kompetencji i kwalifikacji");
        expect(html)
          .not.toContain("<h3");
        expect(html)
          .not.toContain("Zaufanie zbudowane na wdrożeniach");
      },
    );
  },
);
