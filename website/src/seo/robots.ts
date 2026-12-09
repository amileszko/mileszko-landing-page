import { buildSiteUrl } from "./url";

const AI_CRAWLER_USER_AGENTS = [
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
];

const DISALLOWED_PATHS = [
  "/profil",
  "/amadeusz_mileszko_cv.pdf",
];

const buildRobotsTxt = (hostName: string): string => {
  const groups = [
    "*",
    ...AI_CRAWLER_USER_AGENTS,
  ].map(userAgent => [
    `User-agent: ${userAgent}`,
    "Allow: /",
    ...DISALLOWED_PATHS.map(path => `Disallow: ${path}`),
  ].join("\n"));

  return `${groups.join("\n\n")}\n\nSitemap: ${buildSiteUrl(
    hostName,
    "/sitemap.xml",
  )}\n`;
};

export { AI_CRAWLER_USER_AGENTS, buildRobotsTxt, DISALLOWED_PATHS };
