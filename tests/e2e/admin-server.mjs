import path from "node:path";

import {
  buildAdminContentSecurityPolicy,
} from "../../cdk/lib/constants/headers.ts";
import { createStaticServer, resolveSafeFile } from "./staticServer.mjs";

const root = path.resolve(process.env.E2E_ADMIN_ROOT ?? "admin/dist/client");
const port = Number(process.env.E2E_ADMIN_PORT ?? 4174);
const apiOrigin = process.env.E2E_API_ORIGIN ?? "http://127.0.0.1:4175";
const csp = buildAdminContentSecurityPolicy("127.0.0.1:4175")
  .split("https://127.0.0.1:4175")
  .join(apiOrigin);

const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".map", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"],
  [".woff2", "font/woff2"],
]);

const resolveAdminRequest = (url) => {
  const file = resolveSafeFile(
    root,
    url.pathname,
  );

  if (file) {
    return { file };
  }

  if (path.extname(url.pathname)) {
    return {};
  }

  const fallback = resolveSafeFile(
    root,
    "/404.html",
  ) ?? resolveSafeFile(
    root,
    "/index.html",
  );

  return fallback ? { file: fallback } : {};
};

createStaticServer({
  contentTypes,
  headers: {
    "cache-control": "no-store",
    "content-security-policy": csp,
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "x-robots-tag": "noindex, nofollow",
  },
  label: "admin",
  port,
  resolveRequest: resolveAdminRequest,
});
