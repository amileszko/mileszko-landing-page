import "./cache-headers-function.js";
import "./url-normalization-function.js";

import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";
import { describe, expect, it } from "vitest";

interface CacheHeadersEvent {
  request: { uri: string }
  response: {
    headers: Record<string, { value: string }>
    statusCode?: number
  }
}

type CacheHeadersHandler = (event: CacheHeadersEvent) => CacheHeadersResult;

interface CacheHeadersResult {
  headers: Record<string, { value: string }>
}

interface UrlNormalizationEvent {
  request: {
    headers: { host: { value: string } }
    querystring: Record<string, unknown>
    uri: string
  }
}

type UrlNormalizationHandler = (
  event: UrlNormalizationEvent,
) => UrlNormalizationResult;

interface UrlNormalizationResult {
  headers?: { location?: { value: string } }
  statusCode?: number
  uri?: string
}

const loadFunction = (fileName: string): Record<string, unknown> => {
  const context: Record<string, unknown> = {};
  const filePath = fileURLToPath(
    new URL(
      fileName,
      import.meta.url,
    ),
  );
  const stryker: unknown = Reflect.get(globalThis, "__stryker__");

  if (stryker) {
    Reflect.set(
      context,
      "__stryker__",
      stryker,
    );
  }

  const source = `${fs.readFileSync(
    filePath,
    "utf8",
  )}\n//# sourceURL=${pathToFileURL(filePath)
    .href}`;

  vm.createContext(context);
  vm.runInContext(
    source,
    context,
    { filename: filePath },
  );

  return context;
};

const loadCacheHeadersFunction = () =>
  loadFunction("./cache-headers-function.js") as {
    handler: CacheHeadersHandler
  };

const cacheHeadersHandler: CacheHeadersHandler = event =>
  loadCacheHeadersFunction()
    .handler(event);

const loadUrlNormalizationFunction = () =>
  loadFunction("./url-normalization-function.js") as {
    handler: UrlNormalizationHandler
    LEGACY_PATH_REDIRECTS: Record<string, string>
  };

const urlEvent = ({
  host = "mileszko.pl",
  querystring = {},
  uri,
}: {
  host?: string
  querystring?: Record<string, unknown>
  uri: string
}): UrlNormalizationEvent => ({
  request: {
    headers: { host: { value: host } },
    querystring,
    uri,
  },
});

describe(
  "CloudFront cache headers function",
  () => {
    const handler = cacheHeadersHandler;

    const cacheControlFor = (uri: string) => handler({
      request: { uri },
      response: { headers: {} },
    }).headers["cache-control"].value;

    it(
      "disables browser caching for HTML and extensionless routes",
      () => {
        expect(cacheControlFor("/"))
          .toBe("no-cache");
        expect(cacheControlFor("/kontakt"))
          .toBe("no-cache");
        expect(cacheControlFor("/404.html"))
          .toBe("no-cache");
      },
    );

    it(
      "uses immutable caching for hashed assets",
      () => {
        expect(cacheControlFor("/assets/app.js"))
          .toBe("public, max-age=31536000, immutable");
        expect(cacheControlFor("/assets/inter-normal-latin-a1b2c3d4.woff2"))
          .toBe("public, max-age=31536000, immutable");
      },
    );

    it(
      "uses a week-long cache for video",
      () => {
        expect(cacheControlFor("/intro.mp4"))
          .toBe("public, max-age=604800");
      },
    );

    it(
      "uses media caching for every supported image extension",
      () => {
        for (const extension of [
          "gif",
          "ico",
          "jpeg",
          "jpg",
          "png",
          "svg",
          "webp",
        ]) {
          expect(cacheControlFor(`/media/image.${extension}`))
            .toBe("public, max-age=604800");
        }
      },
    );

    it(
      "sets image and font content types",
      () => {
        const image = handler({
          request: { uri: "/avatar.webp" },
          response: { headers: {} },
        });

        expect(image.headers["content-type"].value)
          .toBe("image/webp");

        const font = handler({
          request: { uri: "/assets/inter.woff2" },
          response: { headers: {} },
        });

        expect(font.headers["content-type"].value)
          .toBe("font/woff2");
      },
    );

    it(
      "serves text artifacts as UTF-8 plain text",
      () => {
        for (const uri of [
          "/robots.txt",
          "/llms.txt",
          "/llms-full.txt",
        ]) {
          const response = handler({
            request: { uri },
            response: { headers: {} },
          });

          expect(response.headers["content-type"].value)
            .toBe("text/plain; charset=utf-8");
        }
      },
    );

    it(
      "marks hidden and error documents noindex",
      () => {
        for (const uri of [
          "/amadeusz_mileszko_cv.pdf",
          "/profil",
          "/profil/index.html",
          "/404.html",
        ]) {
          const response = handler({
            request: { uri },
            response: { headers: {} },
          });

          expect(response.headers["x-robots-tag"].value)
            .toBe("noindex, nofollow");
        }

        expect(handler({
          request: { uri: "/kontakt" },
          response: { headers: {} },
        }).headers["x-robots-tag"])
          .toBeUndefined();
      },
    );

    it(
      "marks custom error responses noindex regardless of the request URI",
      () => {
        for (const statusCode of [
          400,
          404,
          500,
        ]) {
          const response = handler({
            request: { uri: "/stary-link/index.html" },
            response: {
              headers: {},
              statusCode,
            },
          });

          expect(response.headers["x-robots-tag"].value)
            .toBe("noindex, nofollow");
        }
      },
    );

    it(
      "uses a short cache for sitemap and robots",
      () => {
        expect(cacheControlFor("/sitemap.xml"))
          .toBe("public, max-age=3600");
        expect(cacheControlFor("/robots.txt"))
          .toBe("public, max-age=3600");
      },
    );
  },
);

describe(
  "CloudFront URL normalization function",
  () => {
    const { handler } = loadUrlNormalizationFunction();

    it(
      "normalizes directory-style paths and strips www",
      () => {
        const response = handler(urlEvent({
          host: "www.mileszko.pl",
          uri: "/Kontakt/",
        }));

        expect(response.statusCode)
          .toBe(301);
        expect(response.headers?.location?.value)
          .toBe("https://mileszko.pl/kontakt");
      },
    );

    it(
      "preserves the original query string on normalization redirects",
      () => {
        const response = handler(urlEvent({
          host: "mileszko.pl",
          querystring: Object.fromEntries([
            ["b", { value: "2" }],
            ["a", { value: "1" }],
          ]),
          uri: "/Kontakt/",
        }));

        expect(response.statusCode)
          .toBe(301);
        expect(response.headers?.location?.value)
          .toBe("https://mileszko.pl/kontakt?b=2&a=1");
      },
    );

    it(
      "does not double-encode already-encoded query values",
      () => {
        const response = handler(urlEvent({
          querystring: {
            cfg: { value: "abc%3D1%26x%3D2" },
            q: { value: "a%20b" },
            z: { value: "%C5%BC" },
          },
          uri: "/Kontakt/",
        }));

        expect(response.headers?.location?.value)
          .toBe(
            "https://mileszko.pl/kontakt?cfg=abc%3D1%26x%3D2&q=a%20b&z=%C5%BC",
          );
      },
    );

    it(
      "encodes raw spaces and unicode exactly once",
      () => {
        const response = handler(urlEvent({
          querystring: {
            q: { value: "a b" },
            z: { value: "ż" },
          },
          uri: "/Kontakt/",
        }));

        expect(response.headers?.location?.value)
          .toBe("https://mileszko.pl/kontakt?q=a%20b&z=%C5%BC");
      },
    );

    it(
      "falls back to raw encoding for malformed percent-sequences",
      () => {
        const response = handler(urlEvent({
          querystring: { q: { value: "%E0%A4%A" } },
          uri: "/Kontakt/",
        }));

        expect(response.headers?.location?.value)
          .toBe("https://mileszko.pl/kontakt?q=%25E0%25A4%25A");
      },
    );

    it(
      "preserves every multi-value query parameter",
      () => {
        const response = handler(urlEvent({
          querystring: {
            tag: {
              multiValue: [
                { value: "a%20b" },
                { value: "%C5%BC" },
              ],
            },
          },
          uri: "/Kontakt/",
        }));

        expect(response.headers?.location?.value)
          .toBe("https://mileszko.pl/kontakt?tag=a%20b&tag=%C5%BC");
      },
    );

    it(
      "does not redirect only because query parameters are present",
      () => {
        expect(handler(urlEvent({
          querystring: { utm_source: { value: "test" } },
          uri: "/kontakt",
        })).statusCode)
          .toBeUndefined();
      },
    );

    it(
      "resolves the retired /proces route to /oferta in one hop",
      () => {
        const response = handler(urlEvent({
          host: "www.mileszko.pl",
          querystring: { utm_source: { value: "legacy" } },
          uri: "/Proces/",
        }));

        expect(response.statusCode)
          .toBe(301);
        expect(response.headers?.location?.value)
          .toBe("https://mileszko.pl/oferta?utm_source=legacy");
      },
    );

    it(
      "redirects the retired /dla-foundera route to the MVP service page",
      () => {
        const response = handler(urlEvent({
          host: "www.mileszko.pl",
          querystring: { utm_source: { value: "linkedin" } },
          uri: "/Dla-Foundera/",
        }));

        expect(response.statusCode)
          .toBe(301);
        expect(response.headers?.location?.value)
          .toBe("https://mileszko.pl/uslugi/budowa-aplikacji-mvp?utm_source=linkedin");
      },
    );

    it(
      "redirects the retired /dla-cto route to the audit service page",
      () => {
        const response = handler(urlEvent({
          host: "www.mileszko.pl",
          querystring: { utm_source: { value: "newsletter" } },
          uri: "/Dla-CTO/",
        }));

        expect(response.statusCode)
          .toBe(301);
        expect(response.headers?.location?.value)
          .toBe("https://mileszko.pl/uslugi/audyt-aplikacji-i-kosztow?utm_source=newsletter");
      },
    );

    it(
      "redirects the retired /stack route to the about page",
      () => {
        const response = handler(urlEvent({
          host: "www.mileszko.pl",
          querystring: { utm_source: { value: "github" } },
          uri: "/Stack/",
        }));

        expect(response.statusCode)
          .toBe(301);
        expect(response.headers?.location?.value)
          .toBe("https://mileszko.pl/o-mnie?utm_source=github");
      },
    );

    it(
      "redirects the retired /dla-rekrutera route to the unlisted profile",
      () => {
        const response = handler(urlEvent({
          host: "www.mileszko.pl",
          querystring: { utm_source: { value: "linkedin" } },
          uri: "/Dla-Rekrutera/",
        }));

        expect(response.statusCode)
          .toBe(301);
        expect(response.headers?.location?.value)
          .toBe("https://mileszko.pl/profil?utm_source=linkedin");
      },
    );

    it(
      "redirects /blog and every legacy blog post to /przewodniki",
      () => {
        const redirects: Record<string, string> = {
          "/blog": "/przewodniki",
          "/blog/5-pytan-ktore-musisz-zadac-zanim-wdrozysz-kolejna-funkcja-llm": "/przewodniki/wdrozenie-ai-rag-w-firmie-koszty-i-rodo",
          "/blog/50-procent-mniej-incydentow-w-3-tygodnie-bez-przepisywania-systemu": "/przewodniki/modernizacja-systemow-legacy-i-dlug-techniczny",
          "/blog/ai-w-saas-w-2025-co-naprawde-musisz-wdrozyc-a-co-jest-tylko-strata-czasu-i-pieniedzy": "/przewodniki/wdrozenie-ai-rag-w-firmie-koszty-i-rodo",
          "/blog/czym-sa-sla-slo-sli-i-error-budget-i-jak-zrownowazyc-szybkosc-z-niezawodnoscia": "/przewodniki/jak-zweryfikowac-software-house-sla-i-roi",
          "/blog/dlug-techniczny-to-nie-problem-tylko-koszt-jak-nim-zarzadzac-i-kiedy-go-zaciagac": "/przewodniki/modernizacja-systemow-legacy-i-dlug-techniczny",
          "/blog/etapy-wzrostu-saas-od-mvp-do-scale-upu": "/przewodniki/ile-kosztuje-aplikacja-webowa-i-mvp",
          "/blog/freelancer-software-house-czy-agencja": "/przewodniki/software-house-freelancer-czy-architekt-kogo-wybrac",
          "/blog/jak-mierzyc-roi-zespolu-it-5-metryk-ktore-rozumieja-zarzady-i-inwestorzy": "/przewodniki/jak-zweryfikowac-software-house-sla-i-roi",
          "/blog/masz-pomyls-na-aplikacje-ale-nie-umiesz-kodowac-pierwsze-3-kroki-zanim-wydasz-100-000-zl": "/przewodniki/ile-kosztuje-aplikacja-webowa-i-mvp",
          "/blog/monolit-vs-mikroserwisy-kiedy-i-jak-podzielic-system-zeby-nie-zabic-tempa-rozwoju": "/przewodniki/modernizacja-systemow-legacy-i-dlug-techniczny",
          "/blog/mvp-saas-w-6-tygodni-ambitne-realne": "/przewodniki/ile-kosztuje-aplikacja-webowa-i-mvp",
          "/blog/od-chaosu-do-audytu-jak-przygotowac-saas-na-soc-2-iso-27001-i-rodo": "/przewodniki/jak-wdrozyc-prototyp-ai-lovable-cursor-na-produkcje",
          "/blog/opex-w-dol-o-procent-80-w-3-dni-gdzie-naprawde-placisz-najwiecej": "/przewodniki/jak-obnizyc-koszty-chmury-aws-i-ai",
          "/blog/pierwsze-5-rekrutacji-w-startupie-it-kogo-i-w-jakiej-kolejnosci-zatrudnic-by-nie-przepalic-budzetu": "/przewodniki/software-house-freelancer-czy-architekt-kogo-wybrac",
          "/blog/plan-na-7-dni-uszczelnij-saas-i-zamknij-krytyczne-luki": "/przewodniki/jak-wdrozyc-prototyp-ai-lovable-cursor-na-produkcje",
        };

        for (const [from, to] of Object.entries(redirects)) {
          const response = handler(urlEvent({ uri: from }));

          expect(response.statusCode)
            .toBe(301);
          expect(response.headers?.location?.value)
            .toBe(`https://mileszko.pl${to}`);
        }
      },
    );

    it(
      "rewrites extensionless routes to index.html",
      () => {
        expect(handler(urlEvent({ uri: "/kontakt" })).uri)
          .toBe("/kontakt/index.html");
      },
    );

    it(
      "leaves the root and static files unchanged",
      () => {
        expect(handler(urlEvent({ uri: "/" })).uri)
          .toBe("/");
        expect(handler(urlEvent({ uri: "/intro.mp4" })).uri)
          .toBe("/intro.mp4");
      },
    );

    it(
      "resolves a mapped legacy path in a single hop with query parameters",
      () => {
        const {
          handler: mappedHandler,
          LEGACY_PATH_REDIRECTS,
        } = loadUrlNormalizationFunction();

        LEGACY_PATH_REDIRECTS["/dla-cto"] = "/uslugi/audyt-aplikacji-i-kosztow";

        const response = mappedHandler(urlEvent({
          host: "www.mileszko.pl",
          querystring: { utm_source: { value: "linkedin" } },
          uri: "/Dla-CTO/",
        }));

        expect(response.statusCode)
          .toBe(301);
        expect(response.headers?.location?.value)
          .toBe("https://mileszko.pl/uslugi/audyt-aplikacji-i-kosztow?utm_source=linkedin");
      },
    );

    it(
      "leaves a request already on the mapped destination alone",
      () => {
        const {
          handler: mappedHandler,
          LEGACY_PATH_REDIRECTS,
        } = loadUrlNormalizationFunction();

        LEGACY_PATH_REDIRECTS["/proces"] = "/oferta";

        const response = mappedHandler(urlEvent({ uri: "/oferta" }));

        expect(response.statusCode)
          .toBeUndefined();
        expect(response.uri)
          .toBe("/oferta/index.html");
      },
    );
  },
);

describe(
  "CloudFront JS 1.0 syntax compatibility",
  () => {
    const functionSources = [
      "cache-headers-function.js",
      "url-normalization-function.js",
    ].map(fileName => ({
      fileName,
      source: fs.readFileSync(
        new URL(fileName, import.meta.url),
        "utf8",
      ),
    }));

    const unsupportedSyntax: [string, RegExp][] = [
      ["optional catch binding", /\bcatch\s*\{/u],
      ["optional chaining or nullish coalescing", /\?\.|\?\?/u],
      ["async/await", /\basync\b|\bawait\b/u],
      ["for..of loops", /\bfor\s*\([^)]*\bof\b/u],
      ["String.prototype.replaceAll", /\.replaceAll\s*\(/u],
      ["let/const declarations", /\b(?:const|let)\s+[A-Za-z_$]/u],
    ];

    it.each(unsupportedSyntax)(
      "does not use %s",
      (_description, pattern) => {
        for (const { fileName, source } of functionSources) {
          expect(
            pattern.test(source),
            `${fileName} must stay compatible with cloudfront-js-1.0`,
          )
            .toBe(false);
        }
      },
    );
  },
);

describe(
  "CloudFront function size limits",
  () => {
    it.each([
      "cache-headers-function.js",
      "url-normalization-function.js",
    ])(
      "keeps %s below the 10 KB limit",
      (fileName) => {
        if (process.env.STRYKER_MUTATOR_WORKER !== undefined) {
          return;
        }

        expect(fs.statSync(new URL(
          fileName,
          import.meta.url,
        )).size)
          .toBeLessThan(10_240);
      },
    );
  },
);
