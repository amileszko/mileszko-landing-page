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

await browser.close();

console.log("Brand assets generated.");
