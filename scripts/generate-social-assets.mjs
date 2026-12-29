import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(
  import.meta.dirname,
  "..",
);
const publicDir = path.join(
  root,
  "website",
  "public",
);
const fontsDirectory = path.join(
  root,
  "packages",
  "ui",
  "fonts",
);
const outputDirectory = path.join(
  root,
  "tmp",
  "brand-assets",
);

fs.mkdirSync(
  outputDirectory,
  { recursive: true },
);

const readBase64 = (directory, fileName) =>
  fs.readFileSync(path.join(
    directory,
    fileName,
  ))
    .toString("base64");

const interFont = readBase64(
  fontsDirectory,
  "inter-normal-latin.woff2",
);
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
const avatar = readBase64(
  publicDir,
  "avatar.webp",
);

const palette = {
  border: "#D8D7CE",
  brand: "#0F766E",
  brandBright: "#2DD4BF",
  brandSpine: "#0D9488",
  canvas: "#F5F5F1",
  cockpit: "#0A1314",
  cockpitBorder: "#1E3234",
  cockpitCard: "#112022",
  cockpitInk: "#F1F5F4",
  cockpitMuted: "#9BB0B2",
  ink: "#111618",
  secondary: "#434E52",
  signalBg: "#FEF3C7",
  signalInk: "#78350F",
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

// 1600x900 (16:9) Google Business Profile cover photo with 1:1 & 4:3 safe zone
// Card bounds x: 370..1230, y: 215..715 avoid Google Maps search bar & bottom-left pill.
const gbpCoverHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
  ${fontFaces}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1600px;
    height: 900px;
    overflow: hidden;
    background: ${palette.canvas};
    color: ${palette.ink};
    font-family: Inter, sans-serif;
  }
  .canvas {
    position: relative;
    width: 1600px;
    height: 900px;
    background-color: ${palette.canvas};
    background-image:
      linear-gradient(to right, rgb(17 22 24 / 0.045) 1px, transparent 1px),
      linear-gradient(to bottom, rgb(17 22 24 / 0.045) 1px, transparent 1px);
    background-size: 40px 40px;
  }
  .top-accent {
    position: absolute;
    inset: 0 0 auto 0;
    height: 6px;
    background: linear-gradient(90deg, ${palette.brand} 0%, ${palette.brandSpine} 50%, ${palette.brand} 100%);
  }
  .card {
    position: absolute;
    left: 370px;
    top: 215px;
    width: 860px;
    height: 500px;
    display: grid;
    grid-template-columns: 1.32fr 1fr;
    align-items: stretch;
    border: 1px solid ${palette.cockpitBorder};
    border-radius: 8px;
    background-color: ${palette.cockpit};
    background-image: radial-gradient(circle, rgb(45 212 191 / 0.14) 1px, transparent 1px);
    background-size: 20px 20px;
    box-shadow: 0 24px 48px rgb(10 19 20 / 0.16);
    overflow: hidden;
  }
  .left {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 34px 28px 34px 36px;
  }
  .brand-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .brand-badge {
    display: inline-flex;
    align-items: center;
    border-left: 3px solid ${palette.brandBright};
    border-radius: 4px;
    background: ${palette.cockpitCard};
    padding: 5px 11px;
    color: ${palette.cockpitInk};
    font-family: "JetBrains Mono";
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.05em;
    line-height: 1.2;
  }
  .domain {
    color: ${palette.brandBright};
    font-family: "JetBrains Mono";
    font-size: 14px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .main-copy {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .role {
    color: ${palette.cockpitMuted};
    font-family: "JetBrains Mono";
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.13em;
    text-transform: uppercase;
  }
  h1 {
    color: ${palette.cockpitInk};
    font-size: 58px;
    font-weight: 600;
    letter-spacing: -0.04em;
    line-height: 0.96;
  }
  .tagline {
    color: #D1DEDE;
    font-size: 21px;
    font-weight: 400;
    letter-spacing: -0.015em;
    line-height: 1.3;
    max-width: 420px;
  }
  .metrics {
    display: flex;
    align-items: center;
    gap: 22px;
    border-top: 1px dashed #2A4043;
    padding-top: 18px;
  }
  .metric {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .metric b {
    color: ${palette.brandBright};
    font-family: "JetBrains Mono";
    font-size: 20px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
  }
  .metric span {
    color: ${palette.cockpitMuted};
    font-family: "JetBrains Mono";
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.09em;
    text-transform: uppercase;
  }
  .right {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 26px 28px 26px 4px;
  }
  .portrait-frame {
    position: relative;
    width: 100%;
    height: 100%;
    border: 1px solid #2A3F42;
    border-radius: 6px;
    background: ${palette.cockpitCard};
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .portrait {
    display: block;
    width: 100%;
    flex: 1;
    min-height: 0;
    border-radius: 4px;
    object-fit: cover;
    object-position: center 14%;
  }
  .location-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 4px 0 2px;
    color: ${palette.cockpitMuted};
    font-family: "JetBrains Mono";
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .loc-dot {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: ${palette.brandBright};
  }
</style></head><body>
  <div class="canvas">
    <div class="top-accent"></div>
    <div class="card">
      <div class="left">
        <div class="brand-row">
          <span class="brand-badge">am_</span>
          <span class="domain">mileszko.pl</span>
        </div>
        <div class="main-copy">
          <div class="role">Niezależny architekt oprogramowania</div>
          <h1>Amadeusz<br>Mileszko</h1>
          <p class="tagline">Aplikacje webowe, automatyzacje, bezpieczne AI i audyty IT.</p>
        </div>
        <div class="metrics">
          <div class="metric"><b>9+ lat</b><span>doświadczenia</span></div>
          <div class="metric"><b>15+</b><span>wdrożeń</span></div>
          <div class="metric"><b>1:1</b><span>bez pośredników</span></div>
        </div>
      </div>
      <div class="right">
        <div class="portrait-frame">
          <img class="portrait" src="data:image/webp;base64,${avatar}" alt="">
          <div class="location-bar">
            <span class="loc-dot"></span>
            <span>Poznań · cała Polska (zdalnie)</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</body></html>`;

// 1584x396 LinkedIn Personal Banner (Polish, mobile + desktop avatar safe zone x: 585..1516)
const linkedinPersonalBannerHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
  ${fontFaces}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1584px;
    height: 396px;
    overflow: hidden;
    background: ${palette.cockpit};
    color: ${palette.cockpitInk};
    font-family: Inter, sans-serif;
  }
  .banner {
    position: relative;
    width: 1584px;
    height: 396px;
    background-color: ${palette.cockpit};
    background-image:
      radial-gradient(circle at 82% 20%, rgb(13 148 136 / 0.16), transparent 52%),
      radial-gradient(circle, rgb(45 212 191 / 0.13) 1px, transparent 1px);
    background-size: 100% 100%, 22px 22px;
  }
  .top-bar {
    position: absolute;
    inset: 0 0 auto 0;
    height: 4px;
    background: linear-gradient(90deg, ${palette.brand} 0%, ${palette.brandBright} 65%, ${palette.brandSpine} 100%);
  }
  .blueprint {
    position: absolute;
    left: 0;
    top: 0;
    width: 560px;
    height: 396px;
    pointer-events: none;
  }
  .content {
    position: absolute;
    left: 585px;
    right: 68px;
    top: 46px;
    bottom: 42px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .header-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    border-bottom: 1px solid ${palette.cockpitBorder};
    padding-bottom: 18px;
  }
  .brand-group {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .brand-badge {
    display: inline-flex;
    align-items: center;
    border-left: 3px solid ${palette.brandBright};
    border-radius: 4px;
    background: ${palette.cockpitCard};
    padding: 6px 12px;
    color: ${palette.cockpitInk};
    font-family: "JetBrains Mono";
    font-size: 17px;
    font-weight: 600;
    letter-spacing: 0.05em;
    line-height: 1.2;
  }
  .domain {
    color: ${palette.brandBright};
    font-family: "JetBrains Mono";
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .location {
    display: flex;
    align-items: center;
    gap: 8px;
    color: ${palette.cockpitMuted};
    font-family: "JetBrains Mono";
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .loc-dot {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: ${palette.brandBright};
  }
  .center {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  h1 {
    color: ${palette.cockpitInk};
    font-size: 42px;
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1.08;
  }
  .pillars {
    color: #CBDADC;
    font-size: 21px;
    font-weight: 400;
    letter-spacing: -0.01em;
    line-height: 1.3;
  }
  .pillars span {
    color: ${palette.brandBright};
    padding: 0 8px;
    font-weight: 600;
  }
  .metrics {
    display: flex;
    align-items: center;
    gap: 40px;
    border-top: 1px dashed #2A4043;
    padding-top: 18px;
  }
  .metric {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }
  .metric b {
    color: ${palette.brandBright};
    font-family: "JetBrains Mono";
    font-size: 20px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .metric span {
    color: ${palette.cockpitMuted};
    font-family: "JetBrains Mono";
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
</style></head><body>
  <div class="banner">
    <div class="top-bar"></div>
    <svg class="blueprint" viewBox="0 0 560 396" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="72" y1="0" x2="72" y2="396" stroke="#1E3234" stroke-width="1"/>
      <line x1="532" y1="46" x2="532" y2="354" stroke="#1E3234" stroke-width="1" stroke-dasharray="4 6"/>
      <line x1="0" y1="96" x2="532" y2="96" stroke="#1E3234" stroke-width="1"/>
      <rect x="116" y="54" width="160" height="84" rx="4" fill="#112022" fill-opacity="0.55" stroke="#1E3234"/>
      <rect x="316" y="54" width="176" height="84" rx="4" fill="#112022" fill-opacity="0.55" stroke="#1E3234"/>
      <line x1="276" y1="96" x2="316" y2="96" stroke="#0D9488" stroke-width="1.5"/>
      <circle cx="136" cy="76" r="4" fill="#2DD4BF" fill-opacity="0.7"/>
      <line x1="150" y1="76" x2="246" y2="76" stroke="#2A4043" stroke-width="3" stroke-linecap="round"/>
      <line x1="136" y1="98" x2="230" y2="98" stroke="#1E3234" stroke-width="3" stroke-linecap="round"/>
      <line x1="136" y1="114" x2="205" y2="114" stroke="#1E3234" stroke-width="3" stroke-linecap="round"/>
      <circle cx="336" cy="76" r="4" fill="#2DD4BF" fill-opacity="0.7"/>
      <line x1="350" y1="76" x2="462" y2="76" stroke="#2A4043" stroke-width="3" stroke-linecap="round"/>
      <line x1="336" y1="98" x2="444" y2="98" stroke="#1E3234" stroke-width="3" stroke-linecap="round"/>
      <line x1="336" y1="114" x2="412" y2="114" stroke="#1E3234" stroke-width="3" stroke-linecap="round"/>
    </svg>
    <div class="content">
      <div class="header-row">
        <div class="brand-group">
          <span class="brand-badge">am_</span>
          <span class="domain">mileszko.pl</span>
        </div>
        <div class="location">
          <span class="loc-dot"></span>
          <span>Poznań · Polska i UE (zdalnie)</span>
        </div>
      </div>
      <div class="center">
        <h1>Architekt oprogramowania i chmury</h1>
        <p class="pillars">Aplikacje i SaaS<span>·</span>Vibecoding<span>·</span>Automatyzacje i AI<span>·</span>Audyty IT</p>
      </div>
      <div class="metrics">
        <div class="metric"><b>9+ lat</b><span>Doświadczenia</span></div>
        <div class="metric"><b>15+</b><span>Wdrożeń</span></div>
        <div class="metric"><b>↓ do 80%</b><span>Kosztów chmury i API</span></div>
      </div>
    </div>
  </div>
</body></html>`;

// 512x512 square am_ logo for LinkedIn Company Page, Clutch, ALEO, etc.
const companyLogoHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
  ${fontFaces}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 512px; height: 512px; overflow: hidden; background: ${palette.cockpit}; }
  .tile {
    position: relative;
    display: flex;
    width: 512px;
    height: 512px;
    align-items: center;
    justify-content: center;
    background: ${palette.cockpit};
    border-left: 34px solid ${palette.brandSpine};
  }
  .mark {
    color: ${palette.canvas};
    font-family: "JetBrains Mono";
    font-size: 184px;
    font-weight: 600;
    letter-spacing: 0.05em;
    line-height: 1;
    padding-left: 8px;
  }
</style></head><body>
  <div class="tile"><span class="mark">am_</span></div>
</body></html>`;

// 1128x191 LinkedIn Company Page Banner (mobile-safe left clearance for square logo)
const companyBannerHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
  ${fontFaces}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1128px;
    height: 191px;
    overflow: hidden;
    background: ${palette.cockpit};
    color: ${palette.cockpitInk};
    font-family: Inter, sans-serif;
  }
  .banner {
    position: relative;
    width: 1128px;
    height: 191px;
    background-color: ${palette.cockpit};
    background-image:
      radial-gradient(circle at 80% 20%, rgb(13 148 136 / 0.16), transparent 55%),
      radial-gradient(circle, rgb(45 212 191 / 0.13) 1px, transparent 1px);
    background-size: 100% 100%, 18px 18px;
  }
  .top-bar {
    position: absolute;
    inset: 0 0 auto 0;
    height: 4px;
    background: linear-gradient(90deg, ${palette.brand} 0%, ${palette.brandBright} 65%, ${palette.brandSpine} 100%);
  }
  .divider {
    position: absolute;
    left: 326px;
    top: 28px;
    bottom: 28px;
    width: 1px;
    background: repeating-linear-gradient(to bottom, #1E3234 0 4px, transparent 4px 10px);
  }
  .content {
    position: absolute;
    left: 350px;
    right: 34px;
    top: 24px;
    bottom: 22px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 22px;
  }
  .left {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .eyebrow {
    display: flex;
    align-items: center;
    gap: 8px;
    color: ${palette.brandBright};
    font-family: "JetBrains Mono";
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: ${palette.brandBright};
  }
  h1 {
    color: ${palette.cockpitInk};
    font-size: 24px;
    font-weight: 600;
    letter-spacing: -0.025em;
    line-height: 1.15;
  }
  .pillars {
    color: #CBDADC;
    font-size: 12.5px;
    font-weight: 400;
    line-height: 1.3;
  }
  .pillars span {
    color: ${palette.brandBright};
    padding: 0 5px;
    font-weight: 600;
  }
  .cta-card {
    display: flex;
    flex-direction: column;
    gap: 5px;
    border: 1px solid ${palette.cockpitBorder};
    border-left: 3px solid ${palette.brandBright};
    border-radius: 4px;
    background: ${palette.cockpitCard};
    padding: 12px 15px;
    flex-shrink: 0;
  }
  .cta-label {
    color: ${palette.cockpitMuted};
    font-family: "JetBrains Mono";
    font-size: 9.5px;
    font-weight: 500;
    letter-spacing: 0.11em;
    text-transform: uppercase;
  }
  .cta-url {
    color: ${palette.cockpitInk};
    font-family: "JetBrains Mono";
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.02em;
  }
  .cta-url span {
    color: ${palette.brandBright};
  }
  .cta-meta {
    color: ${palette.cockpitMuted};
    font-family: "JetBrains Mono";
    font-size: 9px;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }
</style></head><body>
  <div class="banner">
    <div class="top-bar"></div>
    <div class="divider"></div>
    <div class="content">
      <div class="left">
        <div class="eyebrow">
          <span class="dot"></span>
          <span>Współpraca 1:1 B2B · Poznań / Polska i UE (zdalnie)</span>
        </div>
        <h1>Architektura oprogramowania, AI i chmura</h1>
        <p class="pillars">Aplikacje webowe<span>·</span>Vibecoding<span>·</span>Automatyzacje i AI<span>·</span>Audyty IT i koszty</p>
      </div>
      <div class="cta-card">
        <span class="cta-label">Konfigurator wyceny online</span>
        <span class="cta-url">mileszko.pl<span>/wycena</span></span>
        <span class="cta-meta">NDA · RODO/DPA · 30 dni gwarancji</span>
      </div>
    </div>
  </div>
</body></html>`;

const featuredBaseStyles = `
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
    grid-template-columns: 1.18fr 1fr;
    align-items: center;
    gap: 48px;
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
    background: ${palette.signalBg};
    color: ${palette.signalInk};
    padding: 4px 10px;
    font-size: 11px;
    font-weight: 600;
  }
  h1 {
    margin-top: 16px;
    font-size: 56px;
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1.04;
  }
  .lead {
    margin-top: 20px;
    color: ${palette.secondary};
    font-size: 24px;
    font-weight: 400;
    letter-spacing: -0.015em;
    line-height: 1.32;
  }
  .card {
    display: flex;
    width: 100%;
    flex-direction: column;
    border: 1px solid ${palette.cockpitBorder};
    border-radius: 6px;
    background-color: ${palette.cockpit};
    background-image: radial-gradient(circle, rgb(45 212 191 / 0.14) 1px, transparent 1px);
    background-size: 18px 18px;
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
    border: 1px solid ${palette.cockpitBorder};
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
  }
  .row-title {
    color: ${palette.cockpitInk};
    font-size: 15px;
    font-weight: 600;
    line-height: 1.2;
  }
  .row-sub {
    color: ${palette.cockpitMuted};
    font-size: 12px;
    line-height: 1.25;
  }
  .card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px dashed #2A4043;
    padding-top: 12px;
    margin-top: 4px;
    color: ${palette.cockpitMuted};
    font-size: 11px;
  }
  .card-foot strong {
    color: ${palette.brandBright};
    font-weight: 600;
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

const assets = [
  {
    file: "gbp-cover.jpg",
    height: 900,
    html: gbpCoverHtml,
    options: {
      quality: 95,
      type: "jpeg",
    },
    waitForImages: true,
    width: 1600,
  },
  {
    file: "linkedin-banner.png",
    height: 396,
    html: linkedinPersonalBannerHtml,
    width: 1584,
  },
  {
    file: "linkedin-company-logo.png",
    height: 512,
    html: companyLogoHtml,
    width: 512,
  },
  {
    file: "linkedin-company-banner.png",
    height: 191,
    html: companyBannerHtml,
    width: 1128,
  },
  {
    file: "featured-wycena.png",
    height: 630,
    html: `<!doctype html><html><head><meta charset="utf-8"><style>${featuredBaseStyles}</style></head><body>
      <div class="frame">
        <div class="top mono">
          <span class="brand">am_</span>
          <span>Amadeusz Mileszko · Konfigurator online</span>
          <span class="url">mileszko.pl/wycena</span>
        </div>
        <div class="content">
          <div>
            <div class="eyebrow-row mono">
              <span class="eyebrow">SPECYFIKACJA ONLINE</span>
              <span class="pill">BEZ REJESTRACJI</span>
            </div>
            <h1>Sprawdź wycenę<br>i czas realizacji<br>w 60 sekund</h1>
            <p class="lead">Wybierz obszar oraz opcje i od razu zobacz wąskie widełki, termin wdrożenia oraz koszty utrzymania.</p>
          </div>
          <div class="card">
            <div class="card-tab mono"><span>KONFIGURATOR // 5 OBSZARÓW</span><span>WYNIK LIVE</span></div>
            <div class="card-body">
              <div class="row active">
                <span class="idx">01</span>
                <div class="row-text"><span class="row-title">Budowa aplikacji i MVP</span><span class="row-sub">Web, SaaS, moduły ERP/CRM, fundament pod AI</span></div>
              </div>
              <div class="row">
                <span class="idx">02</span>
                <div class="row-text"><span class="row-title">Vibecoding i naprawa</span><span class="row-sub">Stabilizacja projektu po AI i wdrożenie produkcyjne</span></div>
              </div>
              <div class="row">
                <span class="idx">03</span>
                <div class="row-text"><span class="row-title">Automatyzacje i bezpieczne AI</span><span class="row-sub">Integracje, agenci MCP, prywatne RAG zgodne z RODO</span></div>
              </div>
              <div class="row">
                <span class="idx">04</span>
                <div class="row-text"><span class="row-title">Audyt IT i kosztów chmury</span><span class="row-sub">Kod, bezpieczeństwo, oferty dostawców i infrastruktura</span></div>
              </div>
              <div class="card-foot mono">
                <span>+ 05 DORADZTWO I OPIEKA</span>
                <strong>LINK DO UDOSTĘPNIENIA</strong>
              </div>
            </div>
          </div>
        </div>
        <div class="footer mono">
          <span>Jawne widełki netto · szacowany koszt chmury i API · bez zobowiązań</span>
          <span><strong>Skonfiguruj zakres</strong> →</span>
        </div>
      </div>
    </body></html>`,
    width: 1200,
  },
  {
    file: "featured-oferta.png",
    height: 630,
    html: `<!doctype html><html><head><meta charset="utf-8"><style>${featuredBaseStyles}</style></head><body>
      <div class="frame">
        <div class="top mono">
          <span class="brand">am_</span>
          <span>Amadeusz Mileszko · Oferta B2B</span>
          <span class="url">mileszko.pl/oferta</span>
        </div>
        <div class="content">
          <div>
            <div class="eyebrow-row mono">
              <span class="eyebrow">WSPÓŁPRACA 1:1 BEZ POŚREDNIKÓW</span>
            </div>
            <h1>5 modeli usług IT<br>dla firm<br>i startupów</h1>
            <p class="lead">Od nowej aplikacji i naprawy projektu po AI, przez automatyzacje i audyty, aż po stałą opiekę architekta.</p>
          </div>
          <div class="card">
            <div class="card-tab mono"><span>ZAKRES USŁUG // 1:1 Z ARCHITEKTEM</span><span>B2B</span></div>
            <div class="card-body">
              <div class="row">
                <span class="idx">01</span>
                <div class="row-text"><span class="row-title">Aplikacje webowe, SaaS i fundamenty</span></div>
              </div>
              <div class="row">
                <span class="idx">02</span>
                <div class="row-text"><span class="row-title">Wsparcie vibecodingu i naprawa aplikacji</span></div>
              </div>
              <div class="row">
                <span class="idx">03</span>
                <div class="row-text"><span class="row-title">Automatyzacje, integracje i prywatne AI</span></div>
              </div>
              <div class="row">
                <span class="idx">04</span>
                <div class="row-text"><span class="row-title">Audyt kodu, bezpieczeństwa i kosztów</span></div>
              </div>
              <div class="row">
                <span class="idx">05</span>
                <div class="row-text"><span class="row-title">Doradztwo technologiczne i stała opieka</span></div>
              </div>
              <div class="card-foot mono">
                <span>WŁASNOŚĆ KODU</span>
                <strong>NDA · RODO/DPA · 30 DNI GWARANCJI</strong>
              </div>
            </div>
          </div>
        </div>
        <div class="footer mono">
          <span>Ponad 9 lat doświadczenia · 15+ wdrożeń · Poznań i cała Polska (zdalnie)</span>
          <span><strong>Zobacz ofertę</strong> →</span>
        </div>
      </div>
    </body></html>`,
    width: 1200,
  },
  {
    file: "featured-projekty.png",
    height: 630,
    html: `<!doctype html><html><head><meta charset="utf-8"><style>${featuredBaseStyles}</style></head><body>
      <div class="frame">
        <div class="top mono">
          <span class="brand">am_</span>
          <span>Amadeusz Mileszko · Realizacje</span>
          <span class="url">mileszko.pl/projekty</span>
        </div>
        <div class="content">
          <div>
            <div class="eyebrow-row mono">
              <span class="eyebrow">WDROŻENIA PRODUKCYJNE</span>
            </div>
            <h1>Systemy, które<br>zaprojektowałem<br>i wdrożyłem</h1>
            <p class="lead">Konkretny problem biznesowy, decyzje architektoniczne i mierzalny efekt w realnej produkcji.</p>
          </div>
          <div class="card">
            <div class="card-tab mono"><span>CASE STUDIES // PRODUKCJA</span><span>15+ WDROŻEŃ</span></div>
            <div class="card-body">
              <div class="row">
                <span class="idx">01</span>
                <div class="row-text"><span class="row-title">Quick Quote</span><span class="row-sub">SaaS B2B · wyceny głosowe z AI, oferty PDF i płatności</span></div>
              </div>
              <div class="row">
                <span class="idx">02</span>
                <div class="row-text"><span class="row-title">Retrivis</span><span class="row-sub">SaaS AI · asystent wiedzy, indeksowanie stron i izolacja danych</span></div>
              </div>
              <div class="row">
                <span class="idx">03</span>
                <div class="row-text"><span class="row-title">apetit.io</span><span class="row-sub">SaaS QR/NFC · samoobsługa stolikowa (–30% porzuceń)</span></div>
              </div>
              <div class="row">
                <span class="idx">04</span>
                <div class="row-text"><span class="row-title">mileszko.pl</span><span class="row-sub">Architektura bezserwerowa i konfigurator wyceny online</span></div>
              </div>
              <div class="card-foot mono">
                <span>+ SYSTEMY OBJĘTE NDA</span>
                <strong>↓ DO 80% KOSZTÓW CHMURY</strong>
              </div>
            </div>
          </div>
        </div>
        <div class="footer mono">
          <span>Architektura · kod · bezpieczeństwo · mierzalny efekt biznesowy</span>
          <span><strong>Zobacz realizacje</strong> →</span>
        </div>
      </div>
    </body></html>`,
    width: 1200,
  },
];

const browser = await chromium.launch();

for (const asset of assets) {
  const page = await browser.newPage({
    deviceScaleFactor: 1,
    viewport: {
      height: asset.height,
      width: asset.width,
    },
  });

  await page.setContent(
    asset.html,
    { waitUntil: "load" },
  );

  if (asset.waitForImages) {
    await page.waitForFunction(() =>
      [...globalThis.document.images].every(image => image.complete));
  }

  await page.evaluate(() => globalThis.document.fonts.ready);
  await page.screenshot({
    ...asset.options,
    path: path.join(
      outputDirectory,
      asset.file,
    ),
  });
  await page.close();
}

await browser.close();

console.log(`Generated ${assets.length} social brand assets in tmp/brand-assets/.`);
