import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(root, "website", "public");
const fontsDirectory = path.join(root, "packages", "ui", "fonts");

const readBase64 = (directory, fileName) =>
  fs.readFileSync(path.join(directory, fileName))
    .toString("base64");

const interFont = readBase64(fontsDirectory, "inter-normal-latin.woff2");
const interFontExt = readBase64(
  fontsDirectory,
  "inter-normal-latin-ext.woff2",
);
const monoFont = readBase64(
  fontsDirectory,
  "jetbrains-mono-latin.woff2",
);
const monoFontExt = readBase64(
  fontsDirectory,
  "jetbrains-mono-latin-ext.woff2",
);
const avatar = readBase64(publicDir, "avatar.webp");

const palette = {
  border: "#D8D7CE",
  borderStrong: "#B8B7AC",
  brand: "#0F766E",
  brandBright: "#2DD4BF",
  brandSpine: "#0D9488",
  canvas: "#F5F5F1",
  canvasAlt: "#ECECE5",
  cockpit: "#0A1314",
  cockpitCard: "#112022",
  cockpitInk: "#F1F5F4",
  cockpitMuted: "#9BB0B2",
  ink: "#111618",
  secondary: "#434E52",
  signal: "#FBBF24",
};

const fontFaces = `
  @font-face {
    font-family: Inter;
    font-style: normal;
    font-weight: 100 900;
    font-display: block;
    src: url(data:font/woff2;base64,${interFont}) format("woff2");
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6,
      U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122,
      U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
  }
  @font-face {
    font-family: Inter;
    font-style: normal;
    font-weight: 100 900;
    font-display: block;
    src: url(data:font/woff2;base64,${interFontExt}) format("woff2");
    unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7,
      U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F,
      U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F,
      U+A720-A7FF;
  }
  @font-face {
    font-family: "JetBrains Mono";
    font-style: normal;
    font-weight: 500 600;
    font-display: block;
    src: url(data:font/woff2;base64,${monoFont}) format("woff2");
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6,
      U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122,
      U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
  }
  @font-face {
    font-family: "JetBrains Mono";
    font-style: normal;
    font-weight: 500 600;
    font-display: block;
    src: url(data:font/woff2;base64,${monoFontExt}) format("woff2");
    unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7,
      U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F,
      U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F,
      U+A720-A7FF;
  }
`;

const dotMatrix = `
  background-image: radial-gradient(circle, rgb(45 212 191 / 0.16) 1px, transparent 1px);
  background-size: 18px 18px;
`;

const iconHtml = ({
  padding,
  rounded,
  size,
  spine,
}) => {
  const content = size * (1 - padding * 2);
  const fontSize = Math.round(content * 0.44);
  const spineWidth = Math.max(
    2,
    Math.round(size * 0.06),
  );
  const radius = Math.round(size * 0.09);

  return `<!doctype html><html><head><meta charset="utf-8"><style>
    ${fontFaces}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: ${size}px; height: ${size}px; background: transparent; }
    .tile {
      position: relative;
      display: flex;
      width: 100%;
      height: 100%;
      align-items: center;
      justify-content: center;
      background: ${palette.cockpit};
      ${rounded ? `border-radius: ${radius}px;` : ""}
      overflow: hidden;
    }
    ${spine ?
      `.tile::before {
      content: "";
      position: absolute;
      inset: 0 auto 0 0;
      width: ${spineWidth}px;
      background: ${palette.brand};
    }` :
      ""}
    .mark {
      padding-left: ${spine ? spineWidth : 0}px;
      color: ${palette.cockpitInk};
      font-family: "JetBrains Mono";
      font-size: ${fontSize}px;
      font-weight: 600;
      letter-spacing: -0.06em;
      line-height: 1;
    }
    .mark span { color: ${palette.brandBright}; }
  </style></head><body>
    <div class="tile"><span class="mark">am<span>_</span></span></div>
  </body></html>`;
};

const ogHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
  ${fontFaces}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: ${palette.canvas};
    color: ${palette.ink};
    font-family: Inter, sans-serif;
  }
  .frame {
    display: flex;
    width: 100%;
    height: 100%;
    flex-direction: column;
    justify-content: space-between;
    border: 1px solid ${palette.border};
    padding: 44px 56px 40px;
  }
  .mono {
    font-family: "JetBrains Mono";
    font-variant-numeric: tabular-nums;
    text-transform: uppercase;
    letter-spacing: 0.14em;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 16px;
    border-bottom: 1px solid ${palette.border};
    padding-bottom: 18px;
    color: ${palette.secondary};
    font-size: 13px;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    border-left: 3px solid ${palette.brandSpine};
    border-radius: 4px;
    background: ${palette.cockpit};
    padding: 5px 10px;
    color: ${palette.canvas};
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.05em;
    line-height: 1.25;
    text-transform: none;
  }
  .url { margin-left: auto; color: ${palette.brand}; }
  .content {
    display: grid;
    flex: 1;
    grid-template-columns: 1.3fr 1fr;
    align-items: center;
    gap: 52px;
  }
  .eyebrow {
    color: ${palette.brand};
    font-size: 14px;
  }
  h1 {
    margin-top: 16px;
    font-size: 88px;
    font-weight: 600;
    letter-spacing: -0.04em;
    line-height: 0.95;
  }
  .headline {
    margin-top: 24px;
    max-width: 620px;
    color: ${palette.secondary};
    font-size: 31px;
    font-weight: 400;
    letter-spacing: -0.02em;
    line-height: 1.25;
  }
  .trust {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 28px;
    color: ${palette.secondary};
    font-size: 13px;
  }
  .dot {
    width: 9px;
    height: 9px;
    border-radius: 999px;
    background: ${palette.brand};
  }
  .card {
    display: flex;
    width: 100%;
    max-width: 380px;
    flex-direction: column;
    gap: 16px;
    justify-self: end;
    border: 1px solid #1c2b2d;
    border-radius: 4px;
    background: ${palette.cockpit};
    color: ${palette.cockpitInk};
    ${dotMatrix}
  }
  .card-tab {
    border-bottom: 1px solid rgb(45 212 191 / 0.3);
    background: ${palette.cockpitCard};
    padding: 8px 16px;
    color: ${palette.brandBright};
    font-size: 10px;
  }
  .card-body {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 0 20px 20px;
  }
  .portrait {
    border: 1px solid #2a3c3e;
    border-radius: 4px;
    background: #0d191a;
    padding: 8px;
  }
  .avatar {
    display: block;
    width: 100%;
    height: 190px;
    border-radius: 2px;
    object-fit: cover;
    object-position: center 18%;
  }
  .metrics {
    display: flex;
    gap: 20px;
    border-top: 1.5px dashed #3a4a4c;
    padding-top: 14px;
  }
  .metric b {
    display: block;
    color: ${palette.brandBright};
    font-family: "JetBrains Mono";
    font-size: 20px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .metric span {
    color: ${palette.cockpitMuted};
    font-family: "JetBrains Mono";
    font-size: 9px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid ${palette.border};
    padding-top: 16px;
    color: ${palette.secondary};
    font-size: 12px;
  }
  .footer strong { color: ${palette.brand}; font-weight: 600; }
</style></head><body>
  <div class="frame">
    <div class="top mono">
      <span class="brand">am_</span>
      <span>Niezależny architekt oprogramowania</span>
      <span class="url">mileszko.pl</span>
    </div>
    <div class="content">
      <div>
        <div class="eyebrow mono">WSPÓŁPRACA 1:1 BEZ POŚREDNIKÓW</div>
        <h1>Amadeusz<br>Mileszko</h1>
        <p class="headline">Aplikacje webowe, automatyzacje, bezpieczne AI i audyty IT.</p>
        <div class="trust">
          <span class="dot"></span>
          <span class="mono">Poznań · cała Polska (zdalnie)</span>
        </div>
      </div>
      <div class="card">
        <div class="card-tab mono">PRAKTYKA I EFEKTY</div>
        <div class="card-body">
          <div class="portrait">
            <img class="avatar" src="data:image/webp;base64,${avatar}" alt="">
          </div>
          <div class="metrics">
            <div class="metric"><b>9+ lat</b><span>DOŚWIADCZENIA</span></div>
            <div class="metric"><b>15+</b><span>WDROŻEŃ</span></div>
            <div class="metric"><b>↓ do 80%</b><span>KOSZTÓW CHMURY</span></div>
          </div>
        </div>
      </div>
    </div>
    <div class="footer mono">
      <span>Współpraca B2B · NDA i RODO/DPA · 30 dni gwarancji</span>
      <span><strong>Wycena online</strong> →</span>
    </div>
  </div>
</body></html>`;

const routeOgBaseStyles = `
  ${fontFaces}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: ${palette.canvas};
    color: ${palette.ink};
    font-family: Inter, sans-serif;
  }
  .frame {
    display: flex;
    width: 100%;
    height: 100%;
    flex-direction: column;
    justify-content: space-between;
    border: 1px solid ${palette.border};
    padding: 42px 54px 38px;
  }
  .mono {
    font-family: "JetBrains Mono";
    font-variant-numeric: tabular-nums;
    text-transform: uppercase;
    letter-spacing: 0.13em;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 16px;
    border-bottom: 1px solid ${palette.border};
    padding-bottom: 16px;
    color: ${palette.secondary};
    font-size: 13px;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    border-left: 3px solid ${palette.brandSpine};
    border-radius: 4px;
    background: ${palette.cockpit};
    padding: 5px 10px;
    color: ${palette.canvas};
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.05em;
    line-height: 1.25;
    text-transform: none;
  }
  .url { margin-left: auto; color: ${palette.brand}; font-weight: 600; }
  .content {
    display: grid;
    flex: 1;
    grid-template-columns: 1.16fr 1fr;
    align-items: center;
    gap: 46px;
  }
  .eyebrow-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .eyebrow {
    color: ${palette.brand};
    font-size: 13px;
    font-weight: 600;
  }
  .pill {
    border-radius: 4px;
    background: #FEF3C7;
    color: #78350F;
    padding: 4px 10px;
    font-size: 11px;
    font-weight: 600;
  }
  h1 {
    margin-top: 16px;
    font-size: 54px;
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1.05;
  }
  .lead {
    margin-top: 20px;
    color: ${palette.secondary};
    font-size: 23px;
    font-weight: 400;
    letter-spacing: -0.015em;
    line-height: 1.32;
  }
  .card {
    display: flex;
    width: 100%;
    flex-direction: column;
    border: 1px solid #1E3234;
    border-radius: 6px;
    background-color: ${palette.cockpit};
    ${dotMatrix}
    color: ${palette.cockpitInk};
    overflow: hidden;
  }
  .card-tab {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgb(45 212 191 / 0.28);
    background: ${palette.cockpitCard};
    padding: 10px 18px;
    color: ${palette.brandBright};
    font-size: 11px;
    font-weight: 600;
  }
  .card-body {
    display: flex;
    flex-direction: column;
    gap: 11px;
    padding: 18px 20px 20px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    border: 1px solid #1E3234;
    border-radius: 4px;
    background: rgb(17 32 34 / 0.85);
    padding: 10px 14px;
  }
  .row.active {
    border-color: ${palette.brandBright};
    border-left-width: 3px;
  }
  .idx {
    color: ${palette.brandBright};
    font-family: "JetBrains Mono";
    font-size: 12px;
    font-weight: 600;
    flex-shrink: 0;
  }
  .row-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    flex: 1;
  }
  .row-title {
    color: ${palette.cockpitInk};
    font-size: 15px;
    font-weight: 600;
    line-height: 1.22;
  }
  .row-sub {
    color: ${palette.cockpitMuted};
    font-size: 12px;
    line-height: 1.25;
  }
  .row-price {
    color: ${palette.brandBright};
    font-family: "JetBrains Mono";
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    border-top: 1px dashed #2A4043;
    padding-top: 12px;
    margin-top: 4px;
    color: ${palette.cockpitMuted};
    font-size: 11px;
  }
  .card-foot strong {
    color: ${palette.brandBright};
    font-weight: 600;
    white-space: nowrap;
  }
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid ${palette.border};
    padding-top: 15px;
    color: ${palette.secondary};
    font-size: 12px;
  }
  .footer strong { color: ${palette.brand}; font-weight: 600; }
`;

const buildRouteOgHtml = ({
  badge,
  cardFootLeft,
  cardFootRight,
  cardTabLeft,
  cardTabRight,
  ctaLabel,
  eyebrow,
  footerLeft,
  headingHtml,
  lead,
  rows,
  topLabel,
  urlLabel,
}) => `<!doctype html><html><head><meta charset="utf-8"><style>${routeOgBaseStyles}</style></head><body>
  <div class="frame">
    <div class="top mono">
      <span class="brand">am_</span>
      <span>${topLabel}</span>
      <span class="url">${urlLabel}</span>
    </div>
    <div class="content">
      <div>
        <div class="eyebrow-row mono">
          <span class="eyebrow">${eyebrow}</span>
          ${badge ? `<span class="pill">${badge}</span>` : ""}
        </div>
        <h1>${headingHtml}</h1>
        <p class="lead">${lead}</p>
      </div>
      <div class="card">
        <div class="card-tab mono"><span>${cardTabLeft}</span><span>${cardTabRight}</span></div>
        <div class="card-body">
          ${rows.map(row => `
            <div class="row${row.active ? " active" : ""}">
              <span class="idx">${row.index}</span>
              <div class="row-text">
                <span class="row-title">${row.title}</span>
                ${row.sub ? `<span class="row-sub">${row.sub}</span>` : ""}
              </div>
              ${row.price ? `<span class="row-price">${row.price}</span>` : ""}
            </div>
          `)
            .join("")}
          <div class="card-foot mono">
            <span>${cardFootLeft}</span>
            <strong>${cardFootRight}</strong>
          </div>
        </div>
      </div>
    </div>
    <div class="footer mono">
      <span>${footerLeft}</span>
      <span><strong>${ctaLabel}</strong> →</span>
    </div>
  </div>
</body></html>`;

const routeOgCards = [
  {
    badge: "BEZ REJESTRACJI",
    cardFootLeft: "+ 05 DORADZTWO I OPIEKA",
    cardFootRight: "LINK DO UDOSTĘPNIENIA",
    cardTabLeft: "KONFIGURATOR // 5 OBSZARÓW",
    cardTabRight: "WYNIK LIVE",
    ctaLabel: "Skonfiguruj zakres",
    eyebrow: "SPECYFIKACJA ONLINE",
    file: "wycena.png",
    footerLeft: "Jawne widełki netto · szacowany koszt chmury i API · bez zobowiązań",
    headingHtml: "Sprawdź wycenę<br>i czas realizacji<br>w 60 sekund",
    lead: "Wybierz obszar oraz opcje i od razu zobacz wąskie widełki, termin wdrożenia oraz koszty utrzymania.",
    rows: [
      {
        active: true,
        index: "01",
        sub: "Web, SaaS, moduły ERP/CRM, fundament pod AI",
        title: "Budowa aplikacji i MVP",
      },
      {
        index: "02",
        sub: "Stabilizacja projektu po AI i wdrożenie produkcyjne",
        title: "Vibecoding i naprawa",
      },
      {
        index: "03",
        sub: "Integracje, agenci MCP, prywatne RAG zgodne z RODO",
        title: "Automatyzacje i bezpieczne AI",
      },
      {
        index: "04",
        sub: "Kod, bezpieczeństwo, oferty dostawców i infrastruktura",
        title: "Audyt IT i kosztów chmury",
      },
    ],
    topLabel: "Amadeusz Mileszko · Konfigurator online",
    urlLabel: "mileszko.pl/wycena",
  },
  {
    cardFootLeft: "WŁASNOŚĆ KODU",
    cardFootRight: "NDA · RODO/DPA · 30 DNI GWARANCJI",
    cardTabLeft: "ZAKRES USŁUG // 1:1 Z ARCHITEKTEM",
    cardTabRight: "B2B",
    ctaLabel: "Zobacz ofertę",
    eyebrow: "WSPÓŁPRACA 1:1 BEZ POŚREDNIKÓW",
    file: "oferta.png",
    footerLeft: "Ponad 9 lat doświadczenia · 15+ wdrożeń · Poznań i cała Polska (zdalnie)",
    headingHtml: "5 modeli usług IT<br>dla firm<br>i startupów",
    lead: "Od nowej aplikacji i naprawy projektu po AI, przez automatyzacje i audyty, aż po stałą opiekę architekta.",
    rows: [
      {
        index: "01",
        title: "Aplikacje webowe, SaaS i fundamenty",
      },
      {
        index: "02",
        title: "Wsparcie vibecodingu i naprawa aplikacji",
      },
      {
        index: "03",
        title: "Automatyzacje, integracje i prywatne AI",
      },
      {
        index: "04",
        title: "Audyt kodu, bezpieczeństwa i kosztów",
      },
      {
        index: "05",
        title: "Doradztwo technologiczne i stała opieka",
      },
    ],
    topLabel: "Amadeusz Mileszko · Oferta B2B",
    urlLabel: "mileszko.pl/oferta",
  },
  {
    cardFootLeft: "+ SYSTEMY OBJĘTE NDA",
    cardFootRight: "↓ DO 80% KOSZTÓW CHMURY",
    cardTabLeft: "CASE STUDIES // PRODUKCJA",
    cardTabRight: "15+ WDROŻEŃ",
    ctaLabel: "Zobacz realizacje",
    eyebrow: "WDROŻENIA PRODUKCYJNE",
    file: "projekty.png",
    footerLeft: "Architektura · kod · bezpieczeństwo · mierzalny efekt biznesowy",
    headingHtml: "Systemy, które<br>zaprojektowałem<br>i wdrożyłem",
    lead: "Konkretny problem biznesowy, decyzje architektoniczne i mierzalny efekt w realnej produkcji.",
    rows: [
      {
        index: "01",
        sub: "SaaS B2B · wyceny głosowe z AI, oferty PDF i płatności",
        title: "Quick Quote",
      },
      {
        index: "02",
        sub: "SaaS AI · asystent wiedzy, indeksowanie stron i izolacja danych",
        title: "Retrivis",
      },
      {
        index: "03",
        sub: "SaaS QR/NFC · zamówienia i obsługa stolika bez aplikacji",
        title: "apetit.io",
      },
      {
        index: "04",
        sub: "Architektura bezserwerowa i konfigurator wyceny online",
        title: "mileszko.pl",
      },
    ],
    topLabel: "Amadeusz Mileszko · Realizacje",
    urlLabel: "mileszko.pl/projekty",
  },
  {
    badge: "KOD OD 1. DNIA",
    cardFootLeft: "BEZPIECZNY START: BLUEPRINT 4 500 ZŁ",
    cardFootRight: "100% ODLICZANE",
    cardTabLeft: "MOD. 01 // BUDOWA APLIKACJI",
    cardTabRight: "1–4,5 TYG.",
    ctaLabel: "Wyceń budowę",
    eyebrow: "APLIKACJE WEBOWE, MVP I SAAS",
    file: "uslugi-mvp.png",
    footerLeft: "Stały budżet etapu · NDA i RODO/DPA · 30 dni gwarancji",
    headingHtml: "Aplikacje webowe,<br>SaaS i fundament<br>pod vibecoding",
    lead: "Portale klienta, moduły do ERP/CRM, produkty SaaS i bezpieczny fundament pod dalszy rozwój z AI.",
    rows: [
      {
        active: true,
        index: "01",
        price: "4 500 zł",
        sub: "Architektura, makiety i plan wdrożenia (3–4 dni)",
        title: "Blueprint startowy",
      },
      {
        index: "02",
        price: "od 8 000 zł",
        sub: "Baza, logowanie, uprawnienia, płatności i CI/CD",
        title: "Fundament pod vibecoding",
      },
      {
        index: "03",
        price: "od 16 000 zł",
        sub: "1 proces operacyjny, web + telefon (PWA)",
        title: "Prosta aplikacja na start",
      },
      {
        index: "04",
        price: "od 29 000 zł",
        sub: "Pierwsza pełna wersja produktu lub portal klienta",
        title: "Aplikacja MVP / SaaS",
      },
    ],
    topLabel: "Amadeusz Mileszko · Usługi B2B",
    urlLabel: "mileszko.pl/uslugi/budowa-aplikacji-mvp",
  },
  {
    badge: "DIAGNOZA W 48 H",
    cardFootLeft: "DIAGNOZA 2 900 ZŁ",
    cardFootRight: "100% ODLICZANE OD NAPRAWY",
    cardTabLeft: "MOD. 02 // VIBECODING I NAPRAWA",
    cardTabRight: "NA PRODUKCJĘ",
    ctaLabel: "Wyceń naprawę",
    eyebrow: "LOVABLE · BOLT · CURSOR · REPLIT",
    file: "uslugi-vibecoding.png",
    footerLeft: "Bez oceniania kodu · NDA i RODO/DPA · 30 dni gwarancji",
    headingHtml: "Dokończenie<br>aplikacji po AI<br>i naprawa kodu",
    lead: "Uszczelnienie bazy danych, uprawnień i płatności, odblokowanie projektu oraz modernizacja legacy.",
    rows: [
      {
        active: true,
        index: "01",
        price: "2 900 zł",
        sub: "Pisemna lista luk, priorytety i stała wycena naprawy",
        title: "Diagnoza repozytorium w 48 h",
      },
      {
        index: "02",
        price: "3 900 zł",
        sub: "Logowanie, baza, płatności albo wdrożenie (2–3 dni)",
        title: "Odblokowanie 1 problemu po AI",
      },
      {
        index: "03",
        price: "od 9 000 zł",
        sub: "Bezpieczeństwo, testy i stabilne wdrożenie na produkcję",
        title: "Zabezpieczenie aplikacji po AI",
      },
      {
        index: "04",
        price: "od 15 000 zł",
        sub: "Przejęcie po wykonawcy lub etapowa modernizacja legacy",
        title: "Przejęcie i modernizacja",
      },
    ],
    topLabel: "Amadeusz Mileszko · Usługi B2B",
    urlLabel: "mileszko.pl/uslugi/vibecoding-i-naprawa-aplikacji",
  },
  {
    badge: "CHMURA UE · RODO",
    cardFootLeft: "BEZ TRENOWANIA MODELI NA DANYCH",
    cardFootRight: "UMOWA DPA",
    cardTabLeft: "MOD. 03 // AUTOMATYZACJE I AI",
    cardTabRight: "1–3 TYG.",
    ctaLabel: "Skonfiguruj AI",
    eyebrow: "INTEGRACJE, RAG I AGENCI MCP",
    file: "uslugi-ai.png",
    footerLeft: "Przewidywalny koszt API · pełna własność kodu · 30 dni gwarancji",
    headingHtml: "Automatyzacja<br>procesów i<br>bezpieczne AI",
    lead: "Integracje systemów (ERP, CRM, KSeF, API), asystenci wiedzy RAG i agenci AI zgodni z RODO.",
    rows: [
      {
        active: true,
        index: "01",
        price: "od 9 000 zł",
        sub: "Dokumenty, faktury, integracje API i eliminacja ręcznej pracy",
        title: "Automatyzacja 1 procesu",
      },
      {
        index: "02",
        price: "od 10 500 zł",
        sub: "Strona WWW, e-mail, komunikatory, twardy limit kosztów API",
        title: "Asystent AI dla klientów / zespołu",
      },
      {
        index: "03",
        price: "od 21 000 zł",
        sub: "Wyszukiwanie hybrydowe z cytowaniem źródła i uprawnieniami",
        title: "Firmowa baza wiedzy (RAG)",
      },
      {
        index: "04",
        price: "od 32 000 zł",
        sub: "Wieloetapowe przepływy i narzędzia firmowe (MCP)",
        title: "Agent AI z narzędziami",
      },
    ],
    topLabel: "Amadeusz Mileszko · Usługi B2B",
    urlLabel: "mileszko.pl/uslugi/wdrozenia-ai-dla-firm",
  },
  {
    badge: "STAŁA CENA · 2–6 DNI",
    cardFootLeft: "BEZ KONFLIKTU INTERESÓW",
    cardFootRight: "RAPORT + OMÓWIENIE",
    cardTabLeft: "MOD. 04 // AUDYT I KOSZTY",
    cardTabRight: "↓ DO 80% CHMURY",
    ctaLabel: "Wyceń audyt",
    eyebrow: "NIEZALEŻNA OCENA ARCHITEKTA",
    file: "uslugi-audyt.png",
    footerLeft: "OWASP · RODO/DPA · optymalizacja chmury i API · weryfikacja ofert",
    headingHtml: "Audyt kodu,<br>bezpieczeństwa<br>i kosztów IT",
    lead: "Konkretny raport priorytetów i wyliczenie oszczędności przed inwestycją, odbiorem lub umową.",
    rows: [
      {
        active: true,
        index: "01",
        price: "5 000 zł",
        sub: "Chmura, serwery i tokeny AI z wyliczeniem oszczędności w PLN",
        title: "Audyt kosztów infrastruktury",
      },
      {
        index: "02",
        price: "7 000 zł",
        sub: "OWASP, izolacja danych, uprawnienia i gotowość pod RODO",
        title: "Audyt bezpieczeństwa i kodu",
      },
      {
        index: "03",
        price: "7 000 zł",
        sub: "Niezależna ocena oferty software house'u lub jakości prac",
        title: "Weryfikacja wykonawcy / wyceny",
      },
      {
        index: "04",
        price: "11 000 zł",
        sub: "Pełny przegląd kodu, architektury, bezpieczeństwa i kosztów",
        title: "Kompleksowy audyt 360°",
      },
    ],
    topLabel: "Amadeusz Mileszko · Usługi B2B",
    urlLabel: "mileszko.pl/uslugi/audyt-aplikacji-i-kosztow",
  },
  {
    badge: "BEZ ZOBOWIĄZAŃ",
    cardFootLeft: "ODPOWIEDŹ W 1 DZIEŃ ROBOCZY",
    cardFootRight: "KONTAKT 1:1",
    cardTabLeft: "MOD. 05 // DORADZTWO I OPIEKA",
    cardTabRight: "ELASTYCZNIE",
    ctaLabel: "Dobierz wsparcie",
    eyebrow: "WSPARCIE ARCHITEKTA B2B",
    file: "uslugi-doradztwo.png",
    footerLeft: "Jednorazowe konsultacje · opieka nad vibecodingiem · nadzór IT",
    headingHtml: "Doradztwo<br>technologiczne<br>i stała opieka",
    lead: "Niezależna opinia architekta przed kluczową decyzją, cotygodniowy przegląd vibecodingu i nadzór.",
    rows: [
      {
        active: true,
        index: "01",
        price: "1 200 zł",
        sub: "Analiza materiałów, 90 min rozmowy i pisemna rekomendacja",
        title: "Konsultacja decyzyjna 1:1",
      },
      {
        index: "02",
        price: "1 800 zł/m",
        sub: "5 h/mies. – przeglądy kodu AI, bazy, uprawnień i bezpieczeństwa",
        title: "Opieka nad vibecodingiem",
      },
      {
        index: "03",
        price: "3 500 zł/m",
        sub: "10 h/mies. – odbiory kamieni milowych i nadzór nad dostawcą",
        title: "Partner technologiczny",
      },
      {
        index: "04",
        price: "8 500 zł/m",
        sub: "25 h/mies. lub kontrakt B2B dla zespołu produktowego",
        title: "Wsparcie architekta dla zespołu",
      },
    ],
    topLabel: "Amadeusz Mileszko · Usługi B2B",
    urlLabel: "mileszko.pl/uslugi/doradztwo-technologiczne",
  },
  {
    cardFootLeft: "NAPISANE JĘZYKIEM BIZNESU",
    cardFootRight: "KONKRETNE WIDEŁKI I RYZYKA",
    cardTabLeft: "BAZA WIEDZY // 7 PRZEWODNIKÓW",
    cardTabRight: "BEZPŁATNE",
    ctaLabel: "Czytaj przewodniki",
    eyebrow: "PRZEWODNIKI DECYZYJNE IT",
    file: "przewodniki.png",
    footerLeft: "Koszty aplikacji · vibecoding na produkcję · AI i RODO · koszty chmury",
    headingHtml: "Przewodniki<br>kosztowe i<br>decyzyjne IT",
    lead: "Realne kalkulacje budżetów, ryzyk bezpieczeństwa i kosztów utrzymania – zanim wydasz złotówkę.",
    rows: [
      {
        index: "01",
        sub: "Fundament, prosta aplikacja, MVP i miesięczne koszty chmury",
        title: "Ile naprawdę kosztuje aplikacja i MVP?",
      },
      {
        index: "02",
        sub: "7 luk blokujących premierę aplikacji z Lovable, Bolt i Cursor",
        title: "Prototyp po AI na produkcję",
      },
      {
        index: "03",
        sub: "Pilotaż, baza wiedzy RAG, AI Act, RODO i kontrola tokenów",
        title: "Bezpieczne wdrożenie AI w firmie",
      },
      {
        index: "04",
        sub: "Wybór wykonawcy, redukcja rachunków chmury i modernizacja legacy",
        title: "Audyt, wybór wykonawcy i chmura",
      },
    ],
    topLabel: "Amadeusz Mileszko · Przewodniki",
    urlLabel: "mileszko.pl/przewodniki",
  },
  {
    badge: "7 LUK PRODUKCYJNYCH",
    cardFootLeft: "DIAGNOZA 48 H: 2 900 ZŁ",
    cardFootRight: "ODBLOKOWANIE OD 3 900 ZŁ",
    cardTabLeft: "PRZEWODNIK // VIBECODING",
    cardTabRight: "CHECKLISTA",
    ctaLabel: "Czytaj przewodnik",
    eyebrow: "LOVABLE · BOLT · CURSOR · REPLIT",
    file: "przewodnik-vibecoding.png",
    footerLeft: "Co psuje się po przejściu z demo do prawdziwych klientów i płatności",
    headingHtml: "Prototyp po AI<br>na produkcję:<br>7 luk i koszty",
    lead: "Dlaczego działające demo nie wystarcza w sprzedaży i ile kosztuje bezpieczne domknięcie wdrożenia.",
    rows: [
      {
        active: true,
        index: "01",
        sub: "Brak izolacji danych kont i wyciek rekordów innych firm",
        title: "Uprawnienia i baza danych",
      },
      {
        index: "02",
        sub: "Klucze płatnych usług w przeglądarce i otwarte endpointy API",
        title: "Bezpieczeństwo i limity kosztów",
      },
      {
        index: "03",
        sub: "Niezweryfikowane webhooki Stripe/BLIK i duplikaty zamówień",
        title: "Płatności i rozliczenia",
      },
      {
        index: "04",
        sub: "RODO/DPA, kopie zapasowe, monitoring błędów i testy E2E",
        title: "Gotowość produkcyjna i RODO",
      },
    ],
    topLabel: "Amadeusz Mileszko · Przewodnik",
    urlLabel: "mileszko.pl/przewodniki",
  },
  {
    badge: "WIDEŁKI I TERMINY",
    cardFootLeft: "CHMURA PO STARCIE: 80–350 ZŁ/MIES.",
    cardFootRight: "BLUEPRINT: 4 500 ZŁ",
    cardTabLeft: "PRZEWODNIK // KOSZTY MVP",
    cardTabRight: "NETTO",
    ctaLabel: "Czytaj przewodnik",
    eyebrow: "KOSZTY I WYCENY · 10 MIN",
    file: "przewodnik-koszt-mvp.png",
    footerLeft: "Rozdzielenie ceny wdrożenia, chmury i opcjonalnej opieki · własność kodu",
    headingHtml: "Ile naprawdę<br>kosztuje aplikacja<br>webowa i MVP?",
    lead: "Realne widełki budowy od fundamentu pod vibecoding po rozbudowaną platformę oraz koszt chmury.",
    rows: [
      {
        active: true,
        index: "01",
        price: "8 000–9 500 zł",
        sub: "Baza, logowanie, role i CI/CD (1–1,5 tyg.)",
        title: "Fundament pod vibecoding",
      },
      {
        index: "02",
        price: "16 000–20 000 zł",
        sub: "1 kluczowy proces (1,5–2,5 tyg.)",
        title: "Prosta aplikacja na start",
      },
      {
        index: "03",
        price: "29 000–36 000 zł",
        sub: "Pierwsza wersja z płatnościami (3–4,5 tyg.)",
        title: "Produkcyjne MVP / SaaS",
      },
      {
        index: "04",
        price: "48 000–58 000 zł",
        sub: "System wielomodułowy z API (5–7 tyg.)",
        title: "Platforma 6+ modułów",
      },
    ],
    topLabel: "Amadeusz Mileszko · Przewodnik",
    urlLabel: "mileszko.pl/przewodniki",
  },
  {
    badge: "RODO · DPA · AI ACT",
    cardFootLeft: "IZOLACJA DANYCH W UE",
    cardFootRight: "KONSULTACJA: 1 200 ZŁ",
    cardTabLeft: "PRZEWODNIK // AI I RAG",
    cardTabRight: "CHMURA UE",
    ctaLabel: "Czytaj przewodnik",
    eyebrow: "WDROŻENIA AI I RODO · 11 MIN",
    file: "przewodnik-ai-rag-rodo.png",
    footerLeft: "Architektura pod RODO i AI Act · bez własnego zespołu ML · limity tokenów",
    headingHtml: "Bezpieczne AI<br>i baza wiedzy RAG<br>w firmie",
    lead: "Realne koszty pilotażu, asystenta AI i firmowej bazy wiedzy w UE – bez trenowania publicznych modeli.",
    rows: [
      {
        active: true,
        index: "01",
        price: "9 000–11 500 zł",
        sub: "Dokumenty, głos lub API (1–1,5 tyg.)",
        title: "Pilotaż 1 procesu",
      },
      {
        index: "02",
        price: "10 500–13 000 zł",
        sub: "Strona WWW, e-mail i czat (1,5–2 tyg.)",
        title: "Asystent AI dla klientów / zespołu",
      },
      {
        index: "03",
        price: "21 000–26 000 zł",
        sub: "Wyszukiwanie, cytowania i role (2–3 tyg.)",
        title: "Firmowa baza wiedzy (RAG)",
      },
      {
        index: "04",
        price: "100–450 zł/m",
        sub: "Miesięczny koszt chmury i API (lub GPU)",
        title: "Tokeny i chmura w UE",
      },
    ],
    topLabel: "Amadeusz Mileszko · Przewodnik",
    urlLabel: "mileszko.pl/przewodniki",
  },
  {
    badge: "PORÓWNANIE MODELI",
    cardFootLeft: "BLUEPRINT: 4 500 ZŁ",
    cardFootRight: "KONSULTACJA: 1 200 ZŁ",
    cardTabLeft: "PRZEWODNIK // MODELE PRACY",
    cardTabRight: "KOSZTY I RYZYKA",
    ctaLabel: "Czytaj przewodnik",
    eyebrow: "WYBÓR WYKONAWCY · 10 MIN",
    file: "przewodnik-wybor-wykonawcy.png",
    footerLeft: "Jak porównać oferty po całkowitym koszcie projektu, a nie samej stawce",
    headingHtml: "Software house,<br>freelancer czy<br>architekt IT?",
    lead: "Porównanie całkowitego kosztu budowy, utrzymania, własności kodu i ryzyk przed podpisaniem umowy.",
    rows: [
      {
        index: "01",
        sub: "Wiele równoległych strumieni, ale narzut PM i sprzedaży",
        title: "Software house",
      },
      {
        index: "02",
        sub: "Niski koszt wejścia, często bez chmury, testów i RODO",
        title: "Freelancer",
      },
      {
        active: true,
        index: "03",
        sub: "Architektura + kod + chmura bezpośrednio z decydentem",
        title: "Niezależny architekt IT (1:1)",
      },
      {
        index: "04",
        sub: "Konta na Twoją firmę, prawa autorskie i ciągłość pracy",
        title: "Zabezpieczenie umowy i kodu",
      },
    ],
    topLabel: "Amadeusz Mileszko · Przewodnik",
    urlLabel: "mileszko.pl/przewodniki",
  },
  {
    badge: "OSZCZĘDNOŚCI 25–60%",
    cardFootLeft: "TYPOWY EFEKT: 25–60% (NAWET DO 80%)",
    cardFootRight: "STAŁA CENA",
    cardTabLeft: "PRZEWODNIK // FINOPS I AI",
    cardTabRight: "↓ DO 80%",
    ctaLabel: "Czytaj przewodnik",
    eyebrow: "CHMURA I FINOPS · 10 MIN",
    file: "przewodnik-koszty-chmury.png",
    footerLeft: "AWS · Azure · GCP · Vercel · Supabase · optymalizacja kosztów LLM",
    headingHtml: "Jak obniżyć<br>koszty chmury<br>i tokenów AI?",
    lead: "Gdzie ucieka budżet w AWS, Azure, GCP oraz modelach AI i jak ciąć rachunki bez utraty wydajności.",
    rows: [
      {
        active: true,
        index: "01",
        price: "5 000 zł",
        sub: "Mapa faktur, martwe zasoby i plan cięć (2–3 dni)",
        title: "Audyt kosztów (mały system)",
      },
      {
        index: "02",
        price: "7 000 zł",
        sub: "Bazy danych, logi, chmura i wywołania AI (3–4 dni)",
        title: "Audyt kosztów (średni SaaS)",
      },
      {
        index: "03",
        price: "9 500 zł",
        sub: "Pełna analiza architektury i tokenów (4–5 dni)",
        title: "Audyt kosztów (duża platforma)",
      },
      {
        index: "04",
        sub: "Metryki z 30 dni, testy i alerty budżetowe",
        title: "Bezpieczne wdrożenie zmian",
      },
    ],
    topLabel: "Amadeusz Mileszko · Przewodnik",
    urlLabel: "mileszko.pl/przewodniki",
  },
  {
    badge: "ETAPOWO · BEZ PRZESTOJÓW",
    cardFootLeft: "MIGRACJE BEZ PRZESTOJÓW",
    cardFootRight: "BEZPIECZNE ETAPY + CI/CD",
    cardTabLeft: "PRZEWODNIK // LEGACY",
    cardTabRight: "7 METRYK",
    ctaLabel: "Czytaj przewodnik",
    eyebrow: "MODERNIZACJA LEGACY · 11 MIN",
    file: "przewodnik-legacy.png",
    footerLeft: "Dlaczego przepisanie od zera zwykle przegrywa z modernizacją etapową",
    headingHtml: "Modernizacja<br>legacy czy<br>przepisanie?",
    lead: "Kiedy spłacać dług techniczny krok po kroku, kiedy porządkować monolit i jak mierzyć efekt.",
    rows: [
      {
        active: true,
        index: "01",
        price: "2 900 zł",
        sub: "Lista ryzyk, priorytety i wycena (100% odliczane)",
        title: "Diagnoza kodu w 48 h",
      },
      {
        index: "02",
        price: "od 11 000 zł",
        sub: "Dla większych monolitów i baz (5–6 dni)",
        title: "Pogłębiony Audyt 360°",
      },
      {
        index: "03",
        price: "20 000–25 000 zł",
        sub: "Testy, CI/CD i moduły (2,5–3,5 tyg.)",
        title: "1. etap modernizacji legacy",
      },
      {
        index: "04",
        sub: "Tempo wdrożeń, incydenty, czas naprawy i koszt chmury",
        title: "Mierzalne efekty modernizacji",
      },
    ],
    topLabel: "Amadeusz Mileszko · Przewodnik",
    urlLabel: "mileszko.pl/przewodniki",
  },
  {
    badge: "8 OBSZARÓW AUDYTU",
    cardFootLeft: "RAPORT DLA ZARZĄDU I ZESPOŁU",
    cardFootRight: "BEZ KONFLIKTU INTERESÓW",
    cardTabLeft: "PRZEWODNIK // AUDYT DOSTAWCY",
    cardTabRight: "3–6 DNI",
    ctaLabel: "Czytaj przewodnik",
    eyebrow: "WERYFIKACJA, SLA I ROI · 10 MIN",
    file: "przewodnik-weryfikacja-sh.png",
    footerLeft: "Własność repozytorium · plan wyjścia · niezależna weryfikacja faktur",
    headingHtml: "Weryfikacja<br>software house'u,<br>SLA i ROI",
    lead: "Jak obiektywnie sprawdzić jakość kodu, zapisy umowy SLA/SLO oraz realną opłacalność projektu IT.",
    rows: [
      {
        active: true,
        index: "01",
        price: "7 000–11 500 zł",
        sub: "Kod, commity, testy i SLA (3–6 dni)",
        title: "Weryfikacja wykonawcy",
      },
      {
        index: "02",
        price: "od 11 000 zł",
        sub: "Pełne due diligence i koszty (5–6 dni)",
        title: "Kompleksowy Audyt 360°",
      },
      {
        index: "03",
        sub: "Mierzalne progi zamiast ogólników w umowie",
        title: "SLA, SLO i budżet błędów",
      },
      {
        index: "04",
        sub: "Koszt całkowity, tempo dostaw i stabilność systemu",
        title: "Pomiar opłacalności (ROI)",
      },
    ],
    topLabel: "Amadeusz Mileszko · Przewodnik",
    urlLabel: "mileszko.pl/przewodniki",
  },
];

const buildIco = (pngs) => {
  const header = Buffer.alloc(6);

  header.writeUInt16LE(
    0,
    0,
  );
  header.writeUInt16LE(
    1,
    2,
  );
  header.writeUInt16LE(
    pngs.length,
    4,
  );

  let offset = 6 + pngs.length * 16;
  const entries = pngs.map(({
    buffer,
    size,
  }) => {
    const entry = Buffer.alloc(16);

    entry.writeUInt8(
      size >= 256 ? 0 : size,
      0,
    );
    entry.writeUInt8(
      size >= 256 ? 0 : size,
      1,
    );
    entry.writeUInt8(
      0,
      2,
    );
    entry.writeUInt8(
      0,
      3,
    );
    entry.writeUInt16LE(
      1,
      4,
    );
    entry.writeUInt16LE(
      32,
      6,
    );
    entry.writeUInt32LE(
      buffer.length,
      8,
    );
    entry.writeUInt32LE(
      offset,
      12,
    );
    offset += buffer.length;

    return entry;
  });

  return Buffer.concat([
    header,
    ...entries,
    ...pngs.map(({ buffer }) => buffer),
  ]);
};

const ogOnly = process.argv.includes("--og-only");
const browser = await chromium.launch();

if (!ogOnly) {
  const renderIcon = async ({
    omitBackground,
    padding,
    rounded,
    size,
    spine,
  }, targetPath) => {
    const page = await browser.newPage({
      deviceScaleFactor: 1,
      viewport: {
        height: size,
        width: size,
      },
    });

    await page.setContent(
      iconHtml({
        padding,
        rounded,
        size,
        spine,
      }),
      { waitUntil: "load" },
    );
    await page.evaluate(() => globalThis.document.fonts.ready);
    await page.screenshot({
      omitBackground,
      path: targetPath,
    });
    await page.close();
  };

  const writeIcon = (name, size, options) => renderIcon(
    {
      omitBackground: true,
      ...options,
      size,
    },
    path.join(publicDir, name),
  );

  await writeIcon(
    "favicon.png",
    96,
    {
      padding: 0.12,
      rounded: true,
      spine: true,
    },
  );

  const icoSizes = [16, 32, 48];
  const icoPngs = [];

  for (const size of icoSizes) {
    const icoPath = path.join(
      publicDir,
      `favicon-${size}.png`,
    );

    await writeIcon(
      `favicon-${size}.png`,
      size,
      {
        padding: 0.1,
        rounded: true,
        spine: true,
      },
    );
    icoPngs.push({
      buffer: fs.readFileSync(icoPath),
      size,
    });
    fs.rmSync(icoPath);
  }

  fs.writeFileSync(
    path.join(
      publicDir,
      "favicon.ico",
    ),
    buildIco(icoPngs),
  );

  for (const name of [
    "apple-touch-icon.png",
    "apple-touch-icon-precomposed.png",
  ]) {
    await writeIcon(
      name,
      180,
      {
        padding: 0.18,
        rounded: false,
        spine: false,
      },
    );
  }

  for (const size of [192, 512]) {
    await writeIcon(
      `web-app-manifest-${size}x${size}.png`,
      size,
      {
        padding: 0.2,
        rounded: false,
        spine: false,
      },
    );
  }
}

const ogPage = await browser.newPage({
  deviceScaleFactor: 1,
  viewport: {
    height: 630,
    width: 1200,
  },
});

await ogPage.setContent(
  ogHtml,
  { waitUntil: "load" },
);
await ogPage.waitForFunction(() =>
  [...globalThis.document.images].every(image => image.complete));
await ogPage.evaluate(() => globalThis.document.fonts.ready);
await ogPage.screenshot({
  path: path.join(
    publicDir,
    "og-default.png",
  ),
});
await ogPage.close();

const ogDirectory = path.join(
  publicDir,
  "og",
);

fs.mkdirSync(
  ogDirectory,
  { recursive: true },
);

for (const card of routeOgCards) {
  const routePage = await browser.newPage({
    deviceScaleFactor: 1,
    viewport: {
      height: 630,
      width: 1200,
    },
  });

  await routePage.setContent(
    buildRouteOgHtml(card),
    { waitUntil: "load" },
  );
  await routePage.evaluate(() => globalThis.document.fonts.ready);
  await routePage.screenshot({
    path: path.join(
      ogDirectory,
      card.file,
    ),
  });
  await routePage.close();
}

await browser.close();

console.log(`Brand assets generated (og-default.png + ${routeOgCards.length} route OG cards).`);
