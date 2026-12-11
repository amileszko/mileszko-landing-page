import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import vm from "node:vm";

import {
  buildComputedConfigurationSummary,
  DEFAULT_CONFIGURATOR_STATES,
} from "../../api/src/configurator/index.ts";
import {
  renderConfiguratorLedger,
} from "../../api/src/emails/renderConfiguratorLedger.ts";
import {
  buildWebsiteContentSecurityPolicy,
} from "../../cdk/lib/constants/headers.ts";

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

const resolveFile = (pathname) => {
  let relative = decodeURIComponent(pathname);

  if (relative.includes("\0")) {
    return;
  }

  relative = path.normalize(relative)
    .replace(
      /^(\.\.(\/|\\|$))+/,
      "",
    );

  let candidate = path.join(
    root,
    relative,
  );

  if (!candidate.startsWith(root)) {
    return;
  }

  const isDirectory = fs.existsSync(candidate) &&
    fs.statSync(candidate)
      .isDirectory();

  if (isDirectory || !path.extname(candidate)) {
    candidate = path.join(
      candidate,
      "index.html",
    );
  }

  return fs.existsSync(candidate) ? candidate : undefined;
};

const server = http.createServer((request, response) => {
  const url = new URL(
    request.url ?? "/",
    `http://127.0.0.1:${port}`,
  );

  if (url.pathname === "/emails/contact-message-delivered-configurator") {
    response.writeHead(
      200,
      {
        "cache-control": "no-store",
        "content-type": "text/html; charset=utf-8",
      },
    );
    response.end(renderedConfiguratorEmail);
    return;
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

    response.writeHead(
      301,
      { location },
    );
    response.end();
    return;
  }

  const normalizedPath = cloudfront.uri ?? url.pathname;
  let file = emailFiles.get(normalizedPath) ?? resolveFile(normalizedPath);
  let status = 200;

  if (!file) {
    file = path.join(
      root,
      "404.html",
    );
    status = 404;
  }

  if (!fs.existsSync(file)) {
    response.writeHead(
      404,
      { "content-type": "text/plain; charset=utf-8" },
    );
    response.end("Not found");
    return;
  }

  const extension = path.extname(file);

  response.writeHead(
    status,
    {
      "cache-control": "no-store",
      "content-security-policy": csp,
      "content-type": contentTypes.get(extension) ?? "application/octet-stream",
      "referrer-policy": "strict-origin-when-cross-origin",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
    },
  );

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  fs.createReadStream(file)
    .pipe(response);
});

server.listen(
  port,
  "127.0.0.1",
  () => {
    console.log(`e2e website server: http://127.0.0.1:${port}`);
  },
);
