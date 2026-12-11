const argument = (name, fallback) => {
  const index = process.argv.indexOf(name);
  const value = index === -1 ?
    undefined :
    process.argv[index + 1];

  return value ?? fallback;
};

const websiteOrigin = argument(
  "--origin",
  process.env.BASE_URL ?? "https://mileszko.pl",
);
const adminOrigin = argument(
  "--admin-origin",
  process.env.ADMIN_ORIGIN ?? "https://admin.mileszko.pl",
);
const apiOrigin = argument(
  "--api-origin",
  process.env.API_ORIGIN ?? "https://api.mileszko.pl",
);
const adminApiOrigin = argument(
  "--admin-api-origin",
  process.env.ADMIN_API_ORIGIN ?? "https://api.admin.mileszko.pl",
);

const failures = [];

const url = (origin, requestPath) => new URL(requestPath, origin).href;

const delay = () => new Promise((resolve) => {
  setTimeout(resolve, 1000);
});

const fetchResponse = async (
  targetUrl,
  options = {},
) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(
        targetUrl,
        {
          redirect: "follow",
          signal: AbortSignal.timeout(15_000),
          ...options,
        },
      );

      if (response.status >= 500 && attempt < 2) {
        await delay();
        continue;
      }

      return response;
    }
    catch (error) {
      if (attempt === 2) {
        failures.push(
          `${targetUrl}: ${error instanceof Error ? error.message : "request failed"}`,
        );
        return;
      }

      await delay();
    }
  }

  return;
};

const expectStatus = async (
  label,
  targetUrl,
  expected,
) => {
  const response = await fetchResponse(targetUrl);

  if (!response) {
    return;
  }

  if (response.status !== expected) {
    failures.push(
      `${label}: expected HTTP ${expected}, received ${response.status}`,
    );
  }

  return response;
};

const expectHeader = (
  label,
  headers,
  name,
  expected,
) => {
  const value = headers.get(name) ?? "";

  if (!value.includes(expected)) {
    failures.push(
      `${label}: ${name}="${value}" does not include "${expected}"`,
    );
  }
};

const expectPresentHeader = (
  label,
  headers,
  name,
) => {
  if (!(headers.get(name) ?? "").trim()) {
    failures.push(`${label}: missing ${name}`);
  }
};

const checkHome = async () => {
  const home = await expectStatus(
    "/",
    url(websiteOrigin, "/"),
    200,
  );

  if (!home) {
    return;
  }

  expectHeader(
    "/",
    home.headers,
    "cache-control",
    "no-cache",
  );
  expectHeader(
    "/",
    home.headers,
    "content-type",
    "text/html",
  );
  expectPresentHeader(
    "/",
    home.headers,
    "content-security-policy",
  );
  expectPresentHeader(
    "/",
    home.headers,
    "referrer-policy",
  );
  expectHeader(
    "/",
    home.headers,
    "x-content-type-options",
    "nosniff",
  );
  expectHeader(
    "/",
    home.headers,
    "x-frame-options",
    "DENY",
  );

  const hsts = home.headers.get("strict-transport-security") ?? "";
  const maxAge = /max-age=(\d+)/u.exec(hsts)?.[1];

  if (!maxAge || Number(maxAge) < 31_536_000) {
    failures.push(`/: invalid HSTS header "${hsts}"`);
  }

  const html = await home.text();

  for (const forbidden of [
    "www.googletagmanager.com/gtm.js",
    "fonts.gstatic.com",
  ]) {
    if (html.includes(forbidden)) {
      failures.push(`/: HTML still contains ${forbidden}`);
    }
  }

  const assetPath = html.match(
    /(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/u,
  )?.[1];

  if (!assetPath) {
    failures.push("/: could not find a hashed asset URL");
    return;
  }

  const asset = await expectStatus(
    assetPath,
    url(websiteOrigin, assetPath),
    200,
  );

  if (asset) {
    expectHeader(
      assetPath,
      asset.headers,
      "cache-control",
      "max-age=31536000",
    );
    expectHeader(
      assetPath,
      asset.headers,
      "cache-control",
      "immutable",
    );
  }
};

const checkRoutes = async () => {
  for (const route of [
    "/",
    "/oferta",
    "/wycena",
    "/projekty",
    "/przewodniki",
    "/kontakt",
    "/o-mnie",
  ]) {
    await expectStatus(
      route,
      url(websiteOrigin, route),
      200,
    );
  }

  const redirect = await fetchResponse(
    url(websiteOrigin, "/OFERTA/?utm_source=smoke&q=a%20b"),
    { redirect: "manual" },
  );

  if (!redirect) {
    return;
  }

  if (redirect.status !== 301) {
    failures.push(`/OFERTA/: expected HTTP 301, received ${redirect.status}`);
    return;
  }

  const location = redirect.headers.get("location");

  if (!location) {
    failures.push("/OFERTA/: missing Location header");
    return;
  }

  const redirected = new URL(location);

  if (redirected.pathname !== "/oferta") {
    failures.push(`/OFERTA/: redirected to ${redirected.pathname}`);
  }

  if (redirected.searchParams.get("utm_source") !== "smoke") {
    failures.push("/OFERTA/: lost utm_source query parameter");
  }

  if (redirected.searchParams.get("q") !== "a b") {
    failures.push("/OFERTA/: double-encoded or lost q query parameter");
  }

  if (location.includes("%2520")) {
    failures.push("/OFERTA/: double-encoded query parameter in Location");
  }
};

const check404 = async () => {
  for (const route of [
    "/non-existent-smoke-check-404",
    "/en/non-existent-smoke-check",
  ]) {
    const response = await expectStatus(
      route,
      url(websiteOrigin, route),
      404,
    );

    if (response) {
      const html = await response.text();

      if (!html.includes("Nie znalazłem strony pod tym adresem")) {
        failures.push(`${route}: 404 HTML does not render the Polish error page`);
      }
    }
  }
};

const checkStaticFiles = async () => {
  const files = [
    {
      contentType: "text/plain",
      path: "/robots.txt",
    },
    {
      contentType: "xml",
      path: "/sitemap.xml",
    },
    {
      contentType: "text/plain",
      path: "/llms.txt",
    },
    {
      contentType: "application/pdf",
      path: "/amadeusz_mileszko_cv.pdf",
    },
  ];

  for (const file of files) {
    const response = await expectStatus(
      file.path,
      url(websiteOrigin, file.path),
      200,
    );

    if (response) {
      expectHeader(
        file.path,
        response.headers,
        "content-type",
        file.contentType,
      );
    }
  }

  await expectStatus(
    "/fonts/inter-normal-latin.woff2",
    url(websiteOrigin, "/fonts/inter-normal-latin.woff2"),
    200,
  );
  await expectStatus(
    "/avatar.webp",
    url(websiteOrigin, "/avatar.webp"),
    200,
  );

  const video = await expectStatus(
    "/intro.mp4",
    url(websiteOrigin, "/intro.mp4"),
    200,
  );

  if (video) {
    expectHeader(
      "/intro.mp4",
      video.headers,
      "accept-ranges",
      "bytes",
    );

    const videoSize = Number(video.headers.get("content-length") ?? 0);

    if (videoSize > 7 * 1024 * 1024) {
      failures.push(`/intro.mp4: ${videoSize} bytes exceeds the 7 MB budget`);
    }
  }
};

const checkAdmin = async () => {
  const home = await expectStatus(
    "/admin/",
    url(adminOrigin, "/"),
    200,
  );

  if (!home) {
    return;
  }

  expectHeader(
    "/admin/",
    home.headers,
    "x-robots-tag",
    "noindex",
  );
  expectHeader(
    "/admin/",
    home.headers,
    "x-robots-tag",
    "nofollow",
  );
  expectPresentHeader(
    "/admin/",
    home.headers,
    "content-security-policy",
  );
  expectHeader(
    "/admin/",
    home.headers,
    "x-content-type-options",
    "nosniff",
  );
  expectHeader(
    "/admin/",
    home.headers,
    "x-frame-options",
    "DENY",
  );

  const adminHsts = home.headers.get("strict-transport-security") ?? "";
  const adminMaxAge = /max-age=(\d+)/u.exec(adminHsts)?.[1];

  if (!adminMaxAge || Number(adminMaxAge) < 31_536_000) {
    failures.push(`/admin/: invalid HSTS header "${adminHsts}"`);
  }

  const configResponse = await expectStatus(
    "/config.js",
    url(adminOrigin, "/config.js"),
    200,
  );

  if (!configResponse) {
    return;
  }

  const match = /globalThis\.ADMIN_CONFIG = (\{.*\});?/u.exec(
    await configResponse.text(),
  );

  if (!match) {
    failures.push("/config.js: ADMIN_CONFIG assignment not found");
    return;
  }

  try {
    const config = JSON.parse(match[1]);

    if (new URL(config.apiBase).origin !== adminApiOrigin) {
      failures.push(
        `/config.js: apiBase="${config.apiBase}" does not match ${adminApiOrigin}`,
      );
    }

    if (new URL(config.websiteOrigin).origin !== websiteOrigin) {
      failures.push(
        `/config.js: websiteOrigin="${config.websiteOrigin}" does not match ${websiteOrigin}`,
      );
    }

    if (config.routes?.config !== "/admin/config") {
      failures.push("/config.js: missing /admin/config route");
    }
  }
  catch {
    failures.push("/config.js: ADMIN_CONFIG is not valid JSON");
  }
};

const checkApi = async () => {
  const cors = await fetchResponse(
    url(apiOrigin, "/contact/messages"),
    {
      headers: {
        "Access-Control-Request-Headers": "content-type",
        "Access-Control-Request-Method": "POST",
        "Origin": websiteOrigin,
      },
      method: "OPTIONS",
    },
  );

  if (cors) {
    if (cors.status !== 204 && cors.status !== 200) {
      failures.push(`contact OPTIONS: unexpected HTTP ${cors.status}`);
    }

    if (cors.headers.get("access-control-allow-origin") !== websiteOrigin) {
      failures.push(
        `contact OPTIONS: ACAO="${cors.headers.get("access-control-allow-origin")}" does not match ${websiteOrigin}`,
      );
    }
  }

  const evilOrigin = "https://evil.example";
  const evil = await fetchResponse(
    url(apiOrigin, "/contact/messages"),
    {
      headers: {
        Origin: evilOrigin,
      },
      method: "OPTIONS",
    },
  );

  if (evil?.headers.get("access-control-allow-origin") === evilOrigin) {
    failures.push("contact OPTIONS: untrusted Origin is reflected");
  }

  const adminCors = await fetchResponse(
    url(adminApiOrigin, "/admin/messages"),
    {
      headers: {
        "Access-Control-Request-Headers": "authorization",
        "Access-Control-Request-Method": "GET",
        "Origin": adminOrigin,
      },
      method: "OPTIONS",
    },
  );

  if (adminCors) {
    if (adminCors.status !== 204 && adminCors.status !== 200) {
      failures.push(`admin OPTIONS: unexpected HTTP ${adminCors.status}`);
    }

    if (adminCors.headers.get("access-control-allow-origin") !== adminOrigin) {
      failures.push(
        `admin OPTIONS: ACAO="${adminCors.headers.get("access-control-allow-origin")}" does not match ${adminOrigin}`,
      );
    }

    if (!(adminCors.headers.get("access-control-allow-methods") ?? "")
      .includes("GET")) {
      failures.push("admin OPTIONS: GET is not allowed");
    }

    if (!(adminCors.headers.get("access-control-allow-headers") ?? "")
      .includes("authorization")) {
      failures.push("admin OPTIONS: authorization header is not allowed");
    }
  }

  await expectStatus(
    "admin messages without authorization",
    url(adminApiOrigin, "/admin/messages"),
    401,
  );
};

await checkHome();
await checkRoutes();
await check404();
await checkStaticFiles();
await checkAdmin();
await checkApi();

if (failures.length > 0) {
  console.error("Delivery checks failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }

  process.exitCode = 1;
}
else {
  console.log(`delivery checks passed: ${websiteOrigin}, ${adminOrigin}, ${apiOrigin}, ${adminApiOrigin}`);
}
