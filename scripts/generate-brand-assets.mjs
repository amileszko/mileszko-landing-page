import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(root, "website", "public");

const readBase64 = relativePath =>
  fs.readFileSync(path.join(publicDir, relativePath))
    .toString("base64");

const interFont = readBase64("fonts/inter-normal-latin.woff2");
const monoFont = readBase64("fonts/jetbrains-mono-latin.woff2");
const avatar = readBase64("avatar.webp");

const palette = {
  border: "#D8D7CE",
  borderStrong: "#B8B7AC",
  brand: "#0F766E",
  brandBright: "#2DD4BF",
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
    src: url(data:font/woff2;base64,${interFont}) format("woff2");
  }
  @font-face {
    font-family: "JetBrains Mono";
    font-style: normal;
    font-weight: 500 600;
    src: url(data:font/woff2;base64,${monoFont}) format("woff2");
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
    border-left: 3px solid ${palette.brand};
    background: ${palette.cockpit};
    padding: 6px 9px;
    color: ${palette.cockpitInk};
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0;
    text-transform: none;
  }
  .brand span { color: ${palette.brandBright}; }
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
  .avatar {
    width: 100%;
    height: 190px;
    border: 1px solid #1c2b2d;
    object-fit: cover;
    object-position: center 20%;
  }
  .name {
    font-size: 23px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }
  .role {
    color: ${palette.cockpitMuted};
    font-size: 11px;
  }
  .metrics {
    display: flex;
    gap: 28px;
    border-top: 1.5px dashed #3a4a4c;
    padding-top: 14px;
  }
  .metric b {
    display: block;
    color: ${palette.brandBright};
    font-family: "JetBrains Mono";
    font-size: 22px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .metric span {
    color: ${palette.cockpitMuted};
    font-family: "JetBrains Mono";
    font-size: 10px;
    letter-spacing: 0.12em;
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
      <span class="brand">am<span>_</span></span>
      <span>Niezależny architekt aplikacji</span>
      <span class="url">mileszko.pl</span>
    </div>
    <div class="content">
      <div>
        <div class="eyebrow mono">NIEZALEŻNY ARCHITEKT APLIKACJI</div>
        <h1>Amadeusz<br>Mileszko</h1>
        <p class="headline">Budowa MVP SaaS, wdrożenia AI i kontrola kosztów IT</p>
        <div class="trust">
          <span class="dot"></span>
          <span class="mono">Współpraca w Poznaniu i zdalnie w całej Polsce</span>
        </div>
      </div>
      <div class="card">
        <div class="card-tab mono">SPECYFIKACJA ONLINE // PROFIL</div>
        <div class="card-body">
          <img class="avatar" src="data:image/webp;base64,${avatar}" alt="">
          <div class="name">Amadeusz Mileszko</div>
          <div class="role mono">MVP SaaS • AI • FinOps</div>
          <div class="metrics">
            <div class="metric"><b>6 tyg.</b><span>MVP</span></div>
            <div class="metric"><b>↓ 80%</b><span>OPEX</span></div>
          </div>
        </div>
      </div>
    </div>
    <div class="footer mono">
      <span>Poznań • Cała Polska (zdalnie)</span>
      <span><strong>mileszko.pl</strong> →</span>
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

const browser = await chromium.launch();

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
  await page.evaluate(() => document.fonts.ready);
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
  [...document.images].every(image => image.complete));
await ogPage.evaluate(() => document.fonts.ready);
await ogPage.screenshot({
  path: path.join(
    publicDir,
    "og-default.png",
  ),
});
await ogPage.close();

await browser.close();

console.log("Brand assets generated.");
