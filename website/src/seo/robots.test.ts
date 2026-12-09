import { describe, expect, it } from "vitest";

import {
  AI_CRAWLER_USER_AGENTS,
  buildRobotsTxt,
  DISALLOWED_PATHS,
} from "./robots";

describe(
  "robots.txt generation",
  () => {
    it(
      "allows crawling for search engines and AI agents while hiding unlisted paths",
      () => {
        const expectedGroups = [
          "*",
          ...AI_CRAWLER_USER_AGENTS,
        ].map(userAgent => [
          `User-agent: ${userAgent}`,
          "Allow: /",
          ...DISALLOWED_PATHS.map(path => `Disallow: ${path}`),
        ].join("\n"));

        expect(buildRobotsTxt("https://mileszko.pl/"))
          .toBe(`${expectedGroups.join("\n\n")}\n\nSitemap: https://mileszko.pl/sitemap.xml\n`);
      },
    );

    it(
      "lists every AI crawler required for AI search visibility",
      () => {
        const robots = buildRobotsTxt("https://mileszko.pl");

        for (const userAgent of [
          "OAI-SearchBot",
          "ChatGPT-User",
          "GPTBot",
          "PerplexityBot",
          "Perplexity-User",
          "ClaudeBot",
          "Claude-SearchBot",
          "Claude-User",
          "Google-Extended",
          "Applebot-Extended",
        ]) {
          expect(robots)
            .toContain(`User-agent: ${userAgent}\nAllow: /\nDisallow: /profil`);
        }
      },
    );

    it(
      "hides the CV asset that contains personal contact data",
      () => {
        const robots = buildRobotsTxt("https://mileszko.pl");

        expect(robots)
          .toContain("Disallow: /amadeusz_mileszko_cv.pdf");
      },
    );
  },
);
