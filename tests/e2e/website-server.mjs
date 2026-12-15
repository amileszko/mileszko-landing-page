import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

import {
  renderConfiguratorLedger,
} from "../../api/src/modules/contact/emails/renderConfiguratorLedger.ts";
import {
  buildWebsiteContentSecurityPolicy,
} from "../../cdk/lib/constants/headers.ts";
import {
  buildComputedConfigurationSummary,
  DEFAULT_CONFIGURATOR_STATES,
} from "../../packages/configuration/src/index.ts";
import { createStaticServer, resolveSafeFile } from "./staticServer.mjs";

const root = path.resolve("website/dist/client");
const emailRoot = path.resolve("api/dist");
const CONFIGURATOR_LEDGER_PLACEHOLDER = "__CONFIGURATOR_LEDGER__";
const port = Number(process.env.E2E_WEBSITE_PORT ?? 4173);
const apiOrigin = process.env.E2E_API_ORIGIN ?? "http://127.0.0.1:4175";
const csp = buildWebsiteContentSecurityPolicy("127.0.0.1:4175")
  .split("https://127.0.0.1:4175")
  .join(apiOrigin);

const emailFiles = new Map([
  [
    "/emails/contact-message-delivered",
    path.join(
      emailRoot,
      "contactMessageDeliveredEmailHandler/templates/contact-message-delivered.html",
    ),
  ],
  [
    "/emails/contact-message-delivered-configurator",
    path.join(
      emailRoot,
      "contactMessageDeliveredEmailHandler/templates/contact-message-delivered-configurator.html",
    ),
  ],
  [
    "/emails/contact-message-notification",
    path.join(
      emailRoot,
      "contactMessageNotificationEmailHandler/templates/contact-message-notification.html",
    ),
  ],
]);
const configuratorEmailTemplate = fs.readFileSync(
  emailFiles.get("/emails/contact-message-delivered-configurator"),
  "utf8",
);
const configuratorLedger = renderConfiguratorLedger(
  buildComputedConfigurationSummary(
    DEFAULT_CONFIGURATOR_STATES.mvp,
    "https://mileszko.pl",
  ),
);
const renderedConfiguratorEmail = configuratorEmailTemplate
  .split(CONFIGURATOR_LEDGER_PLACEHOLDER)
  .join(configuratorLedger.html);

const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".mp4", "video/mp4"],
  [".pdf", "application/pdf"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"],
  [".vtt", "text/vtt; charset=utf-8"],
  [".webmanifest", "application/manifest+json"],
  [".webp", "image/webp"],
  [".woff2", "font/woff2"],
  [".xml", "application/xml; charset=utf-8"],
]);

const cloudfrontContext = {};
vm.createContext(cloudfrontContext);
vm.runInContext(
  fs.readFileSync(
    path.resolve("cdk/lib/functions/url-normalization-function.js"),
    "utf8",
  ),
  cloudfrontContext,
);
const normalizeRequest = cloudfrontContext.handler;

const resolveWebsiteFile = (pathname) => {
  const file = resolveSafeFile(
    root,
    pathname,
  );

  if (file || path.extname(pathname)) {
    return file;
  }

  const indexPath = pathname.endsWith("/") ?
    `${pathname}index.html` :
    `${pathname}/index.html`;

  return resolveSafeFile(
    root,
    indexPath,
  );
};

const resolveWebsiteRequest = (url) => {
  if (url.pathname === "/emails/contact-message-delivered-configurator") {
    return {
      body: renderedConfiguratorEmail,
      contentType: "text/html; charset=utf-8",
    };
  }

  const cloudfront = url.pathname.startsWith("/emails/") ?
    { uri: url.pathname } :
    normalizeRequest({
      request: {
        headers: {
          host: {
            value: "127.0.0.1",
          },
        },
        querystring: Object.fromEntries(
          url.searchParams.entries()
            .map(([key, value]) => [
              key,
              { value },
            ]),
        ),
        uri: url.pathname,
      },
    });

  if (cloudfront.statusCode === 301) {
    const location = cloudfront.headers.location.value
      .split("https://127.0.0.1")
      .join(`http://127.0.0.1:${port}`);

    return {
      redirect: location,
      status: 301,
    };
  }

  const normalizedPath = cloudfront.uri ?? url.pathname;
  const file = emailFiles.get(normalizedPath) ??
    resolveWebsiteFile(normalizedPath);

  if (file) {
    return { file };
  }

  const notFound = path.join(
    root,
    "404.html",
  );

  if (!fs.existsSync(notFound)) {
    return {
      body: "Not found",
      contentType: "text/plain; charset=utf-8",
      status: 404,
    };
  }

  return {
    file: notFound,
    status: 404,
  };
};

createStaticServer({
  contentTypes,
  headers: {
    "cache-control": "no-store",
    "content-security-policy": csp,
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
  },
  label: "website",
  port,
  resolveRequest: resolveWebsiteRequest,
});
