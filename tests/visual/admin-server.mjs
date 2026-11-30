import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const root = path.resolve("admin");
const port = Number(process.env.VISUAL_TEST_ADMIN_PORT ?? 4174);
const config = `globalThis.ADMIN_CONFIG = ${JSON.stringify({
  apiBase: "https://api.admin.mileszko.pl",
  routes: {
    config: "/admin/config",
    message: "/admin/messages/{messageId}",
    messages: "/admin/messages",
    reply: "/admin/messages/{messageId}/reply",
  },
})};\n`;

const contentTypes = new Map([
  [
    ".css",
    "text/css; charset=utf-8",
  ],
  [
    ".html",
    "text/html; charset=utf-8",
  ],
  [
    ".js",
    "text/javascript; charset=utf-8",
  ],
  [
    ".json",
    "application/json; charset=utf-8",
  ],
  [
    ".txt",
    "text/plain; charset=utf-8",
  ],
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
    `http://localhost:${port}`,
  );
  let body;
  let file;
  let status = 200;

  if (url.pathname === "/config.js") {
    body = config;
    file = undefined;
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
      "content-type": contentTypes.get(extension) ?? "application/octet-stream",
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
    console.log(`admin test server: http://127.0.0.1:${port}`);
  },
);
