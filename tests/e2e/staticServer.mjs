import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const resolveSafeFile = (root, pathname) => {
  let relative;

  try {
    relative = decodeURIComponent(pathname);
  }
  catch {
    return;
  }

  if (relative.includes("\0")) {
    return;
  }

  const normalized = path.normalize(relative)
    .replace(
      /^(\.\.(\/|\\|$))+/,
      "",
    );
  let candidate = path.join(
    root,
    normalized,
  );

  if (
    candidate !== root &&
    !candidate.startsWith(`${root}${path.sep}`)
  ) {
    return;
  }

  const isDirectory = fs.existsSync(candidate) &&
    fs.statSync(candidate)
      .isDirectory();

  if (isDirectory) {
    candidate = path.join(
      candidate,
      "index.html",
    );
  }

  return fs.existsSync(candidate) ? candidate : undefined;
};

const createStaticServer = ({
  contentTypes,
  headers,
  label,
  port,
  resolveRequest,
}) => {
  const server = http.createServer((request, response) => {
    const url = new URL(
      request.url ?? "/",
      `http://127.0.0.1:${port}`,
    );
    const resolved = resolveRequest(url);
    const file = resolved.file;
    let body = resolved.body;
    let status = resolved.status ?? 200;

    if (resolved.redirect) {
      response.writeHead(
        status,
        { location: resolved.redirect },
      );
      response.end();
      return;
    }

    if (!file && body === undefined) {
      status = 404;
      body = "Not found";
    }

    const fallbackContentType = status === 404 ?
      "text/plain; charset=utf-8" :
      "application/octet-stream";
    const contentType = resolved.contentType ??
      (file ? contentTypes.get(path.extname(file)) : undefined) ??
      fallbackContentType;

    response.writeHead(
      status,
      {
        ...headers,
        "content-type": contentType,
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
      console.log(`e2e ${label} server: http://127.0.0.1:${port}`);
    },
  );

  return server;
};

export { createStaticServer, resolveSafeFile };
