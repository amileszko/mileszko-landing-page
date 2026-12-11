/* eslint-disable unicorn/no-for-loop */
// Legacy -> canonical 301 entries. Activate an entry only in the change that
// ships its replacement route and deletes the legacy route.
var REDIRECT_MAP = {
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
  "/dla-cto": "/uslugi/audyt-aplikacji-i-kosztow",
  "/dla-foundera": "/uslugi/budowa-aplikacji-mvp",
  "/dla-rekrutera": "/profil",
  "/proces": "/oferta",
  "/stack": "/o-mnie",
};

function encodeQueryComponent(value) {
  try {
    // CloudFront may hand over already-encoded values; decoding first avoids
    // double-encoding (%20 -> %2520) while still normalizing raw characters.
    return encodeURIComponent(decodeURIComponent(value));
  }
  catch {
    return encodeURIComponent(value);
  }
}

// eslint-disable-next-line no-unused-vars
function handler(event) {
  var request = event.request;
  var headers = request.headers;
  var originalUri = request.uri;
  var normalizedUri = normalizeUri(request.uri);
  var targetUri = REDIRECT_MAP[normalizedUri] || normalizedUri;
  var originalQueryString = serializeQueryString(request.querystring);
  var originalHost = headers.host.value;
  var nonWwwHost = originalHost.startsWith("www.") ? originalHost.slice(4) : originalHost;

  if (targetUri !== originalUri ||
    nonWwwHost !== originalHost) {
    return {
      headers: { location: { value: "https://" + nonWwwHost + targetUri + originalQueryString } },
      statusCode: 301,
      statusDescription: "Moved Permanently",
    };
  }

  if (normalizedUri === "/" || normalizedUri.includes(".")) {
    return request;
  }

  request.uri = normalizedUri + "/index.html";

  return request;
}

function normalizeUri(uri) {
  // eslint-disable-next-line unicorn/prefer-string-replace-all
  uri = uri.replace(
    new RegExp(
      "/+",
      "g",
    ),
    "/",
  );

  var parts = uri.split("/");

  for (var i = 0; i < parts.length; i++) {
    if (parts[i] && !parts[i].includes(".")) {
      parts[i] = parts[i].toLowerCase();
    }
  }

  uri = parts.join("/");

  if (uri.length > 1 && uri.endsWith("/")) {
    uri = uri.slice(
      0,
      -1,
    );
  }

  return uri;
}

function serializeQueryString(querystring) {
  if (!querystring || Object.keys(querystring).length === 0) {
    return "";
  }

  var qs = [];
  var keys = Object.keys(querystring);

  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];

    if (querystring[key].multiValue) {
      var values = querystring[key].multiValue.map(
        mv => mv.value,
      );

      for (var j = 0; j < values.length; j++) {
        qs.push(encodeQueryComponent(key) + "=" + encodeQueryComponent(values[j]));
      }
    }
    else {
      qs.push(encodeQueryComponent(key) + "=" + encodeQueryComponent(querystring[key].value));
    }
  }
  return "?" + qs.join("&");
}
