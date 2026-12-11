import fs from "node:fs";
import http from "node:http";
import path from "node:path";

import {
  buildAdminContentSecurityPolicy,
} from "../../cdk/lib/constants/headers.ts";

const root = path.resolve("admin");
const port = Number(process.env.E2E_ADMIN_PORT ?? 4174);
const apiOrigin = process.env.E2E_API_ORIGIN ?? "http://127.0.0.1:4175";
const websiteOrigin = process.env.E2E_WEBSITE_ORIGIN ?? "http://127.0.0.1:4173";
const csp = buildAdminContentSecurityPolicy("127.0.0.1:4175")
  .split("https://127.0.0.1:4175")
  .join(apiOrigin);
const config = `globalThis.ADMIN_CONFIG = ${JSON.stringify({
  apiBase: apiOrigin,
  routes: {
    config: "/admin/config",
    message: "/admin/messages/{messageId}",
    messages: "/admin/messages",
    reply: "/admin/messages/{messageId}/reply",
  },
  websiteOrigin,
})};\n`;

const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".txt", "text/plain; charset=utf-8"],
]);

const resolveAdminFile = (pathname) => {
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

  if (
    fs.existsSync(candidate) &&
    fs.statSync(candidate)
      .isDirectory()
  ) {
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
  let body;
  let file;
  let status = 200;

  if (url.pathname === "/config.js") {
    body = config;
  }
  else {
    file = resolveAdminFile(url.pathname);
  }

  if (!file && body === undefined) {
    status = 404;
    body = "Not found";
  }

  const extension = file ? path.extname(file) : ".js";

  response.writeHead(
    status,
    {
      "cache-control": "no-store",
      "content-security-policy": csp,
      "content-type": contentTypes.get(extension) ?? "application/octet-stream",
      "referrer-policy": "strict-origin-when-cross-origin",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "x-robots-tag": "noindex, nofollow",
    },
  );

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  if (body !== undefined) {
    response.end(body);
    return;
  }

  fs.createReadStream(file)
    .pipe(response);
});

server.listen(
  port,
  "127.0.0.1",
  () => {
    console.log(`e2e admin server: http://127.0.0.1:${port}`);
  },
);
