import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require(path.resolve("apps/docs/node_modules/sharp"));

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];

const CHROME_PATH = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!CHROME_PATH) {
  throw new Error("No Chrome or Edge executable found for OG image rendering.");
}

const PREVIEW_DIR = path.resolve("apps/docs/public/templates/previews");
const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "nexore-og-"));

function fileUrl(filePath) {
  return "file:///" + path.resolve(filePath).replace(/\\/g, "/");
}

function previewUrl(filename) {
  const full = path.join(PREVIEW_DIR, filename);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing template preview image: ${full}`);
  }
  return fileUrl(full);
}

const NEXORE_LOGO_SVG = `
<svg width="30" height="30" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="5" y="4" width="5.5" height="24" rx="2" fill="#09090b"/>
  <rect x="21.5" y="4" width="5.5" height="24" rx="2" fill="#09090b"/>
  <path d="M7.5 5.5L24.5 26.5" stroke="#09090b" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M8.5 6.5L23.5 25.5" stroke="#fafafa" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.85"/>
  <circle cx="24.5" cy="6" r="1.8" fill="#09090b"/>
</svg>
`;

const BASE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@400;500;600&display=swap');

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #fafafa;
    color: #09090b;
    font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }

  .canvas {
    width: 1200px;
    height: 630px;
    position: relative;
    display: flex;
    background-color: #fafafa;
    background-image:
      linear-gradient(to right, rgba(9, 9, 11, 0.045) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(9, 9, 11, 0.045) 1px, transparent 1px);
    background-size: 40px 40px;
    overflow: hidden;
  }

  .frame-border {
    position: absolute;
    inset: 0;
    border: 1px solid rgba(9, 9, 11, 0.08);
    pointer-events: none;
    z-index: 50;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 11px;
  }

  .brand-name {
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.03em;
    color: #09090b;
  }

  .brand-sep {
    color: #a1a1aa;
    font-size: 20px;
    font-weight: 400;
    margin: 0 2px;
  }

  .brand-sub {
    font-size: 18px;
    font-weight: 500;
    letter-spacing: -0.02em;
    color: #52525b;
  }

  .version-tag {
    font-family: 'Geist Mono', monospace;
    font-size: 12px;
    font-weight: 600;
    color: #52525b;
    background: #ffffff;
    border: 1px solid #e4e4e7;
    padding: 3px 8px;
    border-radius: 6px;
    letter-spacing: 0.01em;
  }

  .left-col {
    width: 530px;
    height: 100%;
    padding: 52px 48px 52px 56px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    z-index: 10;
    background: linear-gradient(90deg, #fafafa 84%, rgba(250, 250, 250, 0.92) 100%);
  }

  .headline {
    font-size: 48px;
    font-weight: 800;
    line-height: 1.05;
    letter-spacing: -0.045em;
    color: #09090b;
  }

  .subcopy {
    margin-top: 20px;
    font-size: 19px;
    font-weight: 400;
    line-height: 1.48;
    color: #52525b;
    max-width: 425px;
    letter-spacing: -0.01em;
  }

  .footer-row {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .cli-bar {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: #09090b;
    color: #fafafa;
    font-family: 'Geist Mono', monospace;
    font-size: 16px;
    font-weight: 500;
    padding: 13px 20px;
    border-radius: 10px;
    width: fit-content;
    letter-spacing: -0.01em;
    box-shadow: 0 8px 20px rgba(9, 9, 11, 0.14);
  }

  .cli-prompt {
    color: #71717a;
    font-weight: 400;
  }

  .domain-line {
    font-family: 'Geist Mono', monospace;
    font-size: 13px;
    font-weight: 500;
    color: #71717a;
    letter-spacing: 0.02em;
  }

  .right-bay {
    flex: 1;
    height: 100%;
    position: relative;
    border-left: 1px solid #e4e4e7;
    background: #f4f4f5;
    overflow: hidden;
  }

  .mono {
    font-family: 'Geist Mono', monospace;
  }
`;

function wrapHtml(bodyHtml, extraCss = "") {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>${BASE_CSS}\n${extraCss}</style>
</head>
<body>
  <div class="canvas">
    ${bodyHtml}
    <div class="frame-border"></div>
  </div>
</body>
</html>`;
}

function buildHomeHtml() {
  const col1 = [
    previewUrl("nexcore-admin-pro.png"),
    previewUrl("vesuvio-pizza.png"),
    previewUrl("stayline.png"),
  ];
  const col2 = [
    previewUrl("burlit-coffee.png"),
    previewUrl("ironpaw-tools.png"),
    previewUrl("ai-chat-interface.png"),
  ];

  const extraCss = `
    .mosaic-wrap {
      position: absolute;
      inset: -44px -44px -60px 24px;
      display: flex;
      gap: 16px;
      transform: rotate(-5deg);
    }
    .mosaic-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .mosaic-col.offset {
      margin-top: 38px;
    }
    .shot {
      width: 100%;
      height: 218px;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid rgba(9, 9, 11, 0.14);
      background: #18181b;
      box-shadow: 0 14px 30px rgba(9, 9, 11, 0.12);
    }
    .shot img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center top;
      display: block;
    }
    .bay-fade-top {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 54px;
      background: linear-gradient(180deg, rgba(244, 244, 245, 0.9) 0%, rgba(244, 244, 245, 0) 100%);
      pointer-events: none;
      z-index: 5;
    }
    .bay-fade-bottom {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 54px;
      background: linear-gradient(0deg, rgba(244, 244, 245, 0.9) 0%, rgba(244, 244, 245, 0) 100%);
      pointer-events: none;
      z-index: 5;
    }
  `;

  return wrapHtml(
    `
    <div class="left-col">
      <div class="brand">
        ${NEXORE_LOGO_SVG}
        <span class="brand-name">NexoreUI</span>
        <span class="version-tag">2.0</span>
      </div>

      <div>
        <h1 class="headline">React components<br/>&amp; Next.js templates.</h1>
        <p class="subcopy">72 MIT components and 40+ full-source templates. Tailwind CSS v4, Radix UI, zero lock-in.</p>
      </div>

      <div class="footer-row">
        <div class="cli-bar">
          <span class="cli-prompt">$</span>
          <span>npx nexoreui init</span>
        </div>
        <div class="domain-line">nexoreui.com</div>
      </div>
    </div>

    <div class="right-bay">
      <div class="mosaic-wrap">
        <div class="mosaic-col">
          ${col1.map((src) => `<div class="shot"><img src="${src}" /></div>`).join("")}
        </div>
        <div class="mosaic-col offset">
          ${col2.map((src) => `<div class="shot"><img src="${src}" /></div>`).join("")}
        </div>
      </div>
      <div class="bay-fade-top"></div>
      <div class="bay-fade-bottom"></div>
    </div>
    `,
    extraCss
  );
}

function buildTemplatesHtml() {
  const rows = [
    [
      previewUrl("nexcore-admin-pro.png"),
      previewUrl("ironpaw-tools.png"),
      previewUrl("burlit-coffee.png"),
      previewUrl("flip-skate.png"),
    ],
    [
      previewUrl("amarena-royale-patisserie.png"),
      previewUrl("vesuvio-pizza.png"),
      previewUrl("ai-chat-interface.png"),
      previewUrl("stayline.png"),
    ],
    [
      previewUrl("nexstore-ecommerce-pro.png"),
      previewUrl("chrono-x-titanium.png"),
      previewUrl("aerovoid-obsidian-parka.png"),
      previewUrl("nexfolio-portfolio-pro.png"),
    ],
  ];

  const extraCss = `
    .wall {
      position: absolute;
      inset: -44px -60px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      transform: rotate(-4deg);
    }
    .wall-row {
      display: flex;
      gap: 16px;
    }
    .wall-row.shift {
      margin-left: -90px;
    }
    .wall-card {
      width: 340px;
      height: 224px;
      flex-shrink: 0;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid rgba(9, 9, 11, 0.14);
      background: #18181b;
      box-shadow: 0 12px 26px rgba(9, 9, 11, 0.14);
    }
    .wall-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
    }
    .wall-scrim {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at center, rgba(250, 250, 250, 0.45) 0%, rgba(250, 250, 250, 0.12) 65%, rgba(250, 250, 250, 0.4) 100%);
      z-index: 5;
    }
    .center-card {
      position: relative;
      z-index: 15;
      margin: auto;
      width: 760px;
      background: rgba(250, 250, 250, 0.96);
      border: 1px solid #d4d4d8;
      border-radius: 22px;
      padding: 40px 48px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      box-shadow: 0 28px 60px rgba(9, 9, 11, 0.18);
    }
    .center-title {
      margin-top: 18px;
      font-size: 46px;
      font-weight: 800;
      line-height: 1.06;
      letter-spacing: -0.04em;
      color: #09090b;
    }
    .center-sub {
      margin-top: 14px;
      font-size: 19px;
      line-height: 1.45;
      color: #52525b;
      max-width: 580px;
    }
    .center-meta {
      margin-top: 24px;
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .pill-dark {
      background: #09090b;
      color: #fafafa;
      font-family: 'Geist Mono', monospace;
      font-size: 14px;
      font-weight: 500;
      padding: 10px 18px;
      border-radius: 9px;
    }
    .pill-light {
      background: #ffffff;
      color: #3f3f46;
      border: 1px solid #d4d4d8;
      font-family: 'Geist Mono', monospace;
      font-size: 14px;
      font-weight: 500;
      padding: 10px 16px;
      border-radius: 9px;
    }
  `;

  return wrapHtml(
    `
    <div class="wall">
      ${rows
        .map(
          (row, idx) => `
        <div class="wall-row ${idx === 1 ? "shift" : ""}">
          ${row.map((src) => `<div class="wall-card"><img src="${src}" /></div>`).join("")}
        </div>`
        )
        .join("")}
    </div>
    <div class="wall-scrim"></div>
    <div class="center-card">
      <div class="brand">
        ${NEXORE_LOGO_SVG}
        <span class="brand-name">NexoreUI</span>
        <span class="brand-sep">/</span>
        <span class="brand-sub">Templates</span>
      </div>
      <h1 class="center-title">40+ full-source Next.js templates.</h1>
      <p class="center-sub">Landing pages, dashboards, stores, auth flows, and portfolios built with Tailwind CSS v4. Zero lock-in.</p>
      <div class="center-meta">
        <div class="pill-dark">$ npx nexoreui add &lt;template&gt;</div>
        <div class="pill-light">nexoreui.com/templates</div>
      </div>
    </div>
    `,
    extraCss
  );
}

function buildDocsHtml() {
  const extraCss = `
    .spec-grid {
      padding: 40px 44px;
      height: 100%;
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr 1fr;
      gap: 18px;
    }
    .spec-card {
      background: #ffffff;
      border: 1px solid #e4e4e7;
      border-radius: 14px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-shadow: 0 4px 14px rgba(9, 9, 11, 0.04);
    }
    .spec-label {
      font-family: 'Geist Mono', monospace;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #71717a;
    }
    .btn-row {
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
    }
    .ui-btn-solid {
      background: #09090b;
      color: #fafafa;
      font-size: 13px;
      font-weight: 600;
      padding: 9px 16px;
      border-radius: 8px;
    }
    .ui-btn-outline {
      background: #ffffff;
      color: #09090b;
      border: 1px solid #d4d4d8;
      font-size: 13px;
      font-weight: 600;
      padding: 8px 15px;
      border-radius: 8px;
    }
    .ui-btn-ghost {
      background: #f4f4f5;
      color: #3f3f46;
      font-size: 13px;
      font-weight: 500;
      padding: 9px 14px;
      border-radius: 8px;
    }
    .cmd-box {
      border: 1px solid #e4e4e7;
      border-radius: 10px;
      overflow: hidden;
      background: #fafafa;
    }
    .cmd-input {
      padding: 10px 12px;
      font-size: 13px;
      color: #71717a;
      border-bottom: 1px solid #e4e4e7;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .cmd-kbd {
      font-family: 'Geist Mono', monospace;
      font-size: 11px;
      color: #52525b;
      background: #ffffff;
      border: 1px solid #d4d4d8;
      padding: 2px 6px;
      border-radius: 5px;
    }
    .cmd-item {
      padding: 8px 12px;
      font-size: 12px;
      color: #3f3f46;
      display: flex;
      justify-content: space-between;
    }
    .cmd-item.active {
      background: #09090b;
      color: #fafafa;
      font-weight: 500;
    }
    .toggle-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .toggle-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      font-weight: 500;
      color: #18181b;
    }
    .switch-on {
      width: 38px;
      height: 22px;
      background: #09090b;
      border-radius: 999px;
      padding: 3px;
      display: flex;
      justify-content: flex-end;
    }
    .switch-off {
      width: 38px;
      height: 22px;
      background: #e4e4e7;
      border-radius: 999px;
      padding: 3px;
      display: flex;
      justify-content: flex-start;
    }
    .switch-knob {
      width: 16px;
      height: 16px;
      border-radius: 999px;
      background: #ffffff;
    }
    .code-snippet {
      background: #09090b;
      color: #e4e4e7;
      border-radius: 10px;
      padding: 14px 16px;
      font-family: 'Geist Mono', monospace;
      font-size: 12px;
      line-height: 1.6;
    }
    .tok-muted { color: #71717a; }
    .tok-bright { color: #ffffff; font-weight: 600; }
    .tok-soft { color: #a1a1aa; }
  `;

  return wrapHtml(
    `
    <div class="left-col">
      <div class="brand">
        ${NEXORE_LOGO_SVG}
        <span class="brand-name">NexoreUI</span>
        <span class="brand-sep">/</span>
        <span class="brand-sub">Components</span>
      </div>

      <div>
        <h1 class="headline">72 open-source<br/>React components.</h1>
        <p class="subcopy">Built on Radix UI and Tailwind CSS v4. TypeScript strict, dark mode ready, MIT licensed.</p>
      </div>

      <div class="footer-row">
        <div class="cli-bar">
          <span class="cli-prompt">$</span>
          <span>npx nexoreui add button</span>
        </div>
        <div class="domain-line">nexoreui.com/docs/components</div>
      </div>
    </div>

    <div class="right-bay">
      <div class="spec-grid">
        <div class="spec-card">
          <div class="spec-label">01 / Actions</div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <div class="btn-row">
              <div class="ui-btn-solid">Deploy</div>
              <div class="ui-btn-outline">Preview</div>
            </div>
            <div class="btn-row">
              <div class="ui-btn-ghost">Copy CLI</div>
              <div class="ui-btn-ghost">Reset</div>
            </div>
          </div>
          <div class="domain-line" style="font-size:12px">Button · Split · Group</div>
        </div>

        <div class="spec-card">
          <div class="spec-label">02 / Command Palette</div>
          <div class="cmd-box">
            <div class="cmd-input">
              <span>Search components...</span>
              <span class="cmd-kbd">⌘K</span>
            </div>
            <div class="cmd-item active">
              <span>Dialog</span>
              <span class="mono">radix</span>
            </div>
            <div class="cmd-item">
              <span>Data Table</span>
              <span class="mono">sortable</span>
            </div>
            <div class="cmd-item">
              <span>Tabs</span>
              <span class="mono">layoutId</span>
            </div>
          </div>
        </div>

        <div class="spec-card">
          <div class="spec-label">03 / Controls</div>
          <div class="toggle-list">
            <div class="toggle-row">
              <span>Reduced motion</span>
              <div class="switch-on"><div class="switch-knob"></div></div>
            </div>
            <div class="toggle-row">
              <span>Strict TypeScript</span>
              <div class="switch-on"><div class="switch-knob"></div></div>
            </div>
            <div class="toggle-row">
              <span>Runtime lock-in</span>
              <div class="switch-off"><div class="switch-knob"></div></div>
            </div>
          </div>
        </div>

        <div class="spec-card">
          <div class="spec-label">04 / Copy-paste Source</div>
          <div class="code-snippet">
            <div><span class="tok-soft">import</span> { <span class="tok-bright">Dialog</span> } <span class="tok-soft">from</span> <span class="tok-muted">"@/components/ui"</span></div>
            <div style="margin-top:6px"><span class="tok-muted">&lt;</span><span class="tok-bright">Dialog</span><span class="tok-muted">&gt;</span></div>
            <div>&nbsp;&nbsp;<span class="tok-muted">&lt;</span><span class="tok-soft">DialogTrigger</span><span class="tok-muted">&gt;</span>Open<span class="tok-muted">&lt;/</span><span class="tok-soft">DialogTrigger</span><span class="tok-muted">&gt;</span></div>
            <div><span class="tok-muted">&lt;/</span><span class="tok-bright">Dialog</span><span class="tok-muted">&gt;</span></div>
          </div>
        </div>
      </div>
    </div>
    `,
    extraCss
  );
}

function buildPricingHtml() {
  const extraCss = `
    .pricing-wrap {
      height: 100%;
      padding: 46px 52px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ledger {
      width: 100%;
      background: #ffffff;
      border: 1px solid #d4d4d8;
      border-radius: 18px;
      padding: 36px 38px;
      box-shadow: 0 20px 44px rgba(9, 9, 11, 0.08);
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .ledger-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 1px solid #e4e4e7;
      padding-bottom: 24px;
    }
    .tier-label {
      font-family: 'Geist Mono', monospace;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #52525b;
    }
    .tier-title {
      margin-top: 6px;
      font-size: 26px;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: #09090b;
    }
    .price-box {
      text-align: right;
    }
    .price-row {
      display: flex;
      align-items: baseline;
      justify-content: flex-end;
      gap: 10px;
    }
    .price-old {
      font-family: 'Geist Mono', monospace;
      font-size: 20px;
      color: #a1a1aa;
      text-decoration: line-through;
    }
    .price-now {
      font-size: 52px;
      font-weight: 800;
      letter-spacing: -0.04em;
      color: #09090b;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .price-note {
      margin-top: 6px;
      font-family: 'Geist Mono', monospace;
      font-size: 12px;
      color: #71717a;
    }
    .features {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .feat-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 16px;
      color: #18181b;
      font-weight: 500;
    }
    .feat-val {
      font-family: 'Geist Mono', monospace;
      font-size: 13px;
      color: #52525b;
      background: #f4f4f5;
      border: 1px solid #e4e4e7;
      padding: 4px 10px;
      border-radius: 6px;
    }
  `;

  return wrapHtml(
    `
    <div class="left-col">
      <div class="brand">
        ${NEXORE_LOGO_SVG}
        <span class="brand-name">NexoreUI</span>
        <span class="brand-sep">/</span>
        <span class="brand-sub">Pricing</span>
      </div>

      <div>
        <h1 class="headline">Pay once.<br/>Own the source.</h1>
        <p class="subcopy">All 72 UI components stay free and MIT open-source. Go Pro for full-source templates, CLI scaffolding, and team seats.</p>
      </div>

      <div class="footer-row">
        <div class="domain-line">nexoreui.com/pricing</div>
      </div>
    </div>

    <div class="right-bay">
      <div class="pricing-wrap">
        <div class="ledger">
          <div class="ledger-top">
            <div>
              <div class="tier-label">Commercial License</div>
              <div class="tier-title">NexoreUI Pro</div>
            </div>
            <div class="price-box">
              <div class="price-row">
                <span class="price-old">$79</span>
                <span class="price-now">$39</span>
              </div>
              <div class="price-note">one-time · lifetime updates</div>
            </div>
          </div>
          <div class="features">
            <div class="feat-row">
              <span>Full-source Next.js 15 templates</span>
              <span class="feat-val">40+ included</span>
            </div>
            <div class="feat-row">
              <span>MIT UI components &amp; CLI installer</span>
              <span class="feat-val">72 components</span>
            </div>
            <div class="feat-row">
              <span>Nexore Make visual canvas exports</span>
              <span class="feat-val">Unlimited</span>
            </div>
            <div class="feat-row">
              <span>Transferable developer invite links</span>
              <span class="feat-val">2 team seats</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    `,
    extraCss
  );
}

function buildCreateHtml() {
  const extraCss = `
    .studio-wrap {
      height: 100%;
      padding: 42px 48px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 18px;
    }
    .panel {
      background: #ffffff;
      border: 1px solid #d4d4d8;
      border-radius: 16px;
      padding: 24px 26px;
      box-shadow: 0 12px 30px rgba(9, 9, 11, 0.06);
    }
    .panel-title {
      font-family: 'Geist Mono', monospace;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #71717a;
      margin-bottom: 14px;
    }
    .swatches {
      display: flex;
      gap: 10px;
    }
    .swatch {
      flex: 1;
      height: 44px;
      border-radius: 10px;
      border: 1px solid rgba(9, 9, 11, 0.12);
    }
    .options-row {
      display: flex;
      gap: 10px;
      margin-top: 14px;
    }
    .opt {
      flex: 1;
      padding: 10px 12px;
      border-radius: 9px;
      border: 1px solid #e4e4e7;
      background: #fafafa;
      font-family: 'Geist Mono', monospace;
      font-size: 13px;
      color: #52525b;
      text-align: center;
    }
    .opt.active {
      background: #09090b;
      color: #fafafa;
      border-color: #09090b;
      font-weight: 600;
    }
    .json-card {
      background: #09090b;
      color: #e4e4e7;
      border-radius: 16px;
      padding: 22px 26px;
      font-family: 'Geist Mono', monospace;
      font-size: 14px;
      line-height: 1.65;
      box-shadow: 0 16px 32px rgba(9, 9, 11, 0.14);
    }
    .k { color: #a1a1aa; }
    .v { color: #ffffff; font-weight: 500; }
    .p { color: #71717a; }
  `;

  return wrapHtml(
    `
    <div class="left-col">
      <div class="brand">
        ${NEXORE_LOGO_SVG}
        <span class="brand-name">NexoreUI</span>
        <span class="brand-sep">/</span>
        <span class="brand-sub">Create</span>
      </div>

      <div>
        <h1 class="headline">Configure tokens.<br/>Run one command.</h1>
        <p class="subcopy">Pick framework, base palette, radius, and typography. Export a ready-to-run CLI setup for Tailwind CSS v4.</p>
      </div>

      <div class="footer-row">
        <div class="cli-bar">
          <span class="cli-prompt">$</span>
          <span>npx nexoreui init --theme zinc</span>
        </div>
        <div class="domain-line">nexoreui.com/create</div>
      </div>
    </div>

    <div class="right-bay">
      <div class="studio-wrap">
        <div class="panel">
          <div class="panel-title">Base Palette &amp; Radius Tokens</div>
          <div class="swatches">
            <div class="swatch" style="background:#09090b"></div>
            <div class="swatch" style="background:#27272a"></div>
            <div class="swatch" style="background:#52525b"></div>
            <div class="swatch" style="background:#a1a1aa"></div>
            <div class="swatch" style="background:#e4e4e7"></div>
            <div class="swatch" style="background:#ffffff"></div>
          </div>
          <div class="options-row">
            <div class="opt">Next.js 15</div>
            <div class="opt active">Tailwind v4</div>
            <div class="opt">Radius 0.625rem</div>
          </div>
        </div>

        <div class="json-card">
          <div class="p">// nexore.json</div>
          <div><span class="p">{</span></div>
          <div>&nbsp;&nbsp;<span class="k">"framework"</span><span class="p">:</span> <span class="v">"next-app"</span><span class="p">,</span></div>
          <div>&nbsp;&nbsp;<span class="k">"baseColor"</span><span class="p">:</span> <span class="v">"zinc"</span><span class="p">,</span></div>
          <div>&nbsp;&nbsp;<span class="k">"font"</span><span class="p">:</span> <span class="v">"geist"</span><span class="p">,</span></div>
          <div>&nbsp;&nbsp;<span class="k">"radius"</span><span class="p">:</span> <span class="v">0.625</span></div>
          <div><span class="p">}</span></div>
        </div>
      </div>
    </div>
    `,
    extraCss
  );
}

function buildNexoreMakeHtml() {
  const extraCss = `
    .editor-wrap {
      height: 100%;
      padding: 38px 42px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .editor-shell {
      width: 100%;
      height: 100%;
      background: #ffffff;
      border: 1px solid #d4d4d8;
      border-radius: 16px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 44px rgba(9, 9, 11, 0.08);
    }
    .editor-bar {
      height: 44px;
      border-bottom: 1px solid #e4e4e7;
      padding: 0 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: 'Geist Mono', monospace;
      font-size: 12px;
      color: #52525b;
      background: #fafafa;
    }
    .tabs {
      display: flex;
      gap: 6px;
    }
    .tab {
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid transparent;
    }
    .tab.active {
      background: #09090b;
      color: #fafafa;
      font-weight: 600;
    }
    .editor-body {
      flex: 1;
      display: flex;
    }
    .stage {
      flex: 1;
      background-color: #fafafa;
      background-image: radial-gradient(rgba(9, 9, 11, 0.14) 1px, transparent 1px);
      background-size: 16px 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    .selection-box {
      width: 280px;
      background: #ffffff;
      border: 2px solid #09090b;
      border-radius: 14px;
      padding: 20px;
      position: relative;
      box-shadow: 0 12px 26px rgba(9, 9, 11, 0.08);
    }
    .handle {
      width: 8px;
      height: 8px;
      background: #ffffff;
      border: 2px solid #09090b;
      position: absolute;
    }
    .h-tl { top: -5px; left: -5px; }
    .h-tr { top: -5px; right: -5px; }
    .h-bl { bottom: -5px; left: -5px; }
    .h-br { bottom: -5px; right: -5px; }
    .dim-tag {
      position: absolute;
      bottom: -28px;
      left: 50%;
      transform: translateX(-50%);
      background: #09090b;
      color: #fafafa;
      font-family: 'Geist Mono', monospace;
      font-size: 11px;
      padding: 3px 8px;
      border-radius: 5px;
    }
    .inspector {
      width: 196px;
      border-left: 1px solid #e4e4e7;
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      background: #ffffff;
    }
    .prop {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .prop-k {
      font-family: 'Geist Mono', monospace;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #71717a;
    }
    .prop-v {
      font-family: 'Geist Mono', monospace;
      font-size: 12px;
      color: #09090b;
      background: #f4f4f5;
      border: 1px solid #e4e4e7;
      padding: 6px 10px;
      border-radius: 6px;
    }
  `;

  return wrapHtml(
    `
    <div class="left-col">
      <div class="brand">
        ${NEXORE_LOGO_SVG}
        <span class="brand-name">Nexore Make</span>
      </div>

      <div>
        <h1 class="headline">Visual UI<br/>component builder.</h1>
        <p class="subcopy">Arrange elements, dial in spacing and borders on a live canvas, and export React, Vue, or HTML/CSS.</p>
      </div>

      <div class="footer-row">
        <div class="domain-line">nexoreui.com/nexoremake</div>
      </div>
    </div>

    <div class="right-bay">
      <div class="editor-wrap">
        <div class="editor-shell">
          <div class="editor-bar">
            <span>canvas / pricing-card</span>
            <div class="tabs">
              <span class="tab active">TSX</span>
              <span class="tab">Vue</span>
              <span class="tab">HTML</span>
            </div>
          </div>
          <div class="editor-body">
            <div class="stage">
              <div class="selection-box">
                <div class="handle h-tl"></div>
                <div class="handle h-tr"></div>
                <div class="handle h-bl"></div>
                <div class="handle h-br"></div>
                <div style="font-size:15px;font-weight:700;color:#09090b">Starter Plan</div>
                <div style="font-size:12px;color:#71717a;margin-top:4px">Deploy components in minutes.</div>
                <div style="margin-top:16px;background:#09090b;color:#fff;font-size:12px;font-weight:600;padding:8px 12px;border-radius:7px;text-align:center">Continue</div>
                <div class="dim-tag">280 × 148</div>
              </div>
            </div>
            <div class="inspector">
              <div class="prop">
                <div class="prop-k">Radius</div>
                <div class="prop-v">14px</div>
              </div>
              <div class="prop">
                <div class="prop-k">Padding</div>
                <div class="prop-v">20px</div>
              </div>
              <div class="prop">
                <div class="prop-k">Border</div>
                <div class="prop-v">1px solid</div>
              </div>
              <div class="prop">
                <div class="prop-k">Export</div>
                <div class="prop-v">Tailwind v4</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    `,
    extraCss
  );
}

function buildGeneratorHtml() {
  const shot1 = previewUrl("ferrari-nocturne-atelier.png");
  const shot2 = previewUrl("lamborghini-revuelto.png");

  const extraCss = `
    .gen-wrap {
      height: 100%;
      padding: 40px 44px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 16px;
    }
    .prompt-strip {
      background: #ffffff;
      border: 1px solid #d4d4d8;
      border-radius: 12px;
      padding: 14px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 14px;
      color: #18181b;
    }
    .gen-badge {
      font-family: 'Geist Mono', monospace;
      font-size: 11px;
      font-weight: 600;
      background: #09090b;
      color: #fafafa;
      padding: 5px 10px;
      border-radius: 6px;
    }
    .gen-shots {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      height: 290px;
    }
    .gen-card {
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid rgba(9, 9, 11, 0.14);
      background: #09090b;
      box-shadow: 0 14px 28px rgba(9, 9, 11, 0.12);
    }
    .gen-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
    }
    .tree-strip {
      background: #09090b;
      color: #e4e4e7;
      border-radius: 12px;
      padding: 14px 18px;
      font-family: 'Geist Mono', monospace;
      font-size: 13px;
      display: flex;
      justify-content: space-between;
    }
    .tree-muted { color: #71717a; }
  `;

  return wrapHtml(
    `
    <div class="left-col">
      <div class="brand">
        ${NEXORE_LOGO_SVG}
        <span class="brand-name">NexoreUI</span>
        <span class="brand-sep">/</span>
        <span class="brand-sub">Generator</span>
      </div>

      <div>
        <h1 class="headline">Procedural<br/>landing engine.</h1>
        <p class="subcopy">Assemble structured Next.js landing pages from real photography, validated specs, and clean Tailwind tokens.</p>
      </div>

      <div class="footer-row">
        <div class="domain-line">nexoreui.com/generator</div>
      </div>
    </div>

    <div class="right-bay">
      <div class="gen-wrap">
        <div class="prompt-strip">
          <span>Export-ready Next.js + Tailwind bundle</span>
          <span class="gen-badge">BETA</span>
        </div>
        <div class="gen-shots">
          <div class="gen-card"><img src="${shot1}" /></div>
          <div class="gen-card"><img src="${shot2}" /></div>
        </div>
        <div class="tree-strip">
          <span>app/page.tsx · design-tokens.css · manifest.json</span>
          <span class="tree-muted">ZIP export</span>
        </div>
      </div>
    </div>
    `,
    extraCss
  );
}

function buildDemoHtml() {
  const poster = previewUrl("nexcore-admin-pro.png");

  const extraCss = `
    .video-wrap {
      height: 100%;
      padding: 46px 46px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .player {
      width: 100%;
      height: 360px;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid rgba(9, 9, 11, 0.16);
      position: relative;
      background: #09090b;
      box-shadow: 0 22px 48px rgba(9, 9, 11, 0.16);
    }
    .player img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top left;
      opacity: 0.78;
      display: block;
    }
    .play-btn {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 78px;
      height: 78px;
      border-radius: 999px;
      background: #fafafa;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45);
    }
    .time-pill {
      position: absolute;
      bottom: 16px;
      right: 16px;
      background: rgba(9, 9, 11, 0.88);
      color: #fafafa;
      font-family: 'Geist Mono', monospace;
      font-size: 13px;
      font-weight: 500;
      padding: 6px 11px;
      border-radius: 7px;
      border: 1px solid rgba(255, 255, 255, 0.14);
    }
  `;

  return wrapHtml(
    `
    <div class="left-col">
      <div class="brand">
        ${NEXORE_LOGO_SVG}
        <span class="brand-name">NexoreUI</span>
        <span class="brand-sep">/</span>
        <span class="brand-sub">Demo</span>
      </div>

      <div>
        <h1 class="headline">2-minute product<br/>walkthrough.</h1>
        <p class="subcopy">Components, 40+ templates, project configurator, and Nexore Make in one quick tour.</p>
      </div>

      <div class="footer-row">
        <div class="domain-line">nexoreui.com/demo</div>
      </div>
    </div>

    <div class="right-bay">
      <div class="video-wrap">
        <div class="player">
          <img src="${poster}" />
          <div class="play-btn">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="#09090b">
              <polygon points="7 4 20 12 7 20 7 4" />
            </svg>
          </div>
          <div class="time-pill">02:07</div>
        </div>
      </div>
    </div>
    `,
    extraCss
  );
}

const TARGETS = [
  {
    name: "home",
    html: buildHomeHtml(),
    alt: "NexoreUI - 72 MIT React components and 40+ full-source Next.js templates",
    outputs: [
      "apps/docs/app/opengraph-image.png",
      "apps/docs/app/twitter-image.png",
      "apps/docs/public/og-image.png",
    ],
    altFiles: [
      "apps/docs/app/opengraph-image.alt.txt",
      "apps/docs/app/twitter-image.alt.txt",
    ],
  },
  {
    name: "templates",
    html: buildTemplatesHtml(),
    alt: "NexoreUI Templates - 40+ full-source Next.js 15 and Tailwind CSS v4 templates",
    outputs: [
      "apps/docs/app/templates/opengraph-image.png",
      "apps/docs/app/templates/twitter-image.png",
    ],
    altFiles: [
      "apps/docs/app/templates/opengraph-image.alt.txt",
      "apps/docs/app/templates/twitter-image.alt.txt",
    ],
  },
  {
    name: "docs",
    html: buildDocsHtml(),
    alt: "NexoreUI Components - 72 open-source React and Tailwind CSS v4 components",
    outputs: [
      "apps/docs/app/docs/opengraph-image.png",
      "apps/docs/app/docs/twitter-image.png",
    ],
    altFiles: [
      "apps/docs/app/docs/opengraph-image.alt.txt",
      "apps/docs/app/docs/twitter-image.alt.txt",
    ],
  },
  {
    name: "pricing",
    html: buildPricingHtml(),
    alt: "NexoreUI Pro Pricing - One-time $39 license for 40+ Next.js templates and 2 team seats",
    outputs: [
      "apps/docs/app/pricing/opengraph-image.png",
      "apps/docs/app/pricing/twitter-image.png",
    ],
    altFiles: [
      "apps/docs/app/pricing/opengraph-image.alt.txt",
      "apps/docs/app/pricing/twitter-image.alt.txt",
    ],
  },
  {
    name: "create",
    html: buildCreateHtml(),
    alt: "NexoreUI Create Project - Theme tokens and CLI configurator for Tailwind CSS v4",
    outputs: [
      "apps/docs/app/create/opengraph-image.png",
      "apps/docs/app/create/twitter-image.png",
    ],
    altFiles: [
      "apps/docs/app/create/opengraph-image.alt.txt",
      "apps/docs/app/create/twitter-image.alt.txt",
    ],
  },
  {
    name: "nexoremake",
    html: buildNexoreMakeHtml(),
    alt: "Nexore Make - Visual UI component builder exporting React, Vue, and HTML/CSS",
    outputs: [
      "apps/docs/app/nexoremake/opengraph-image.png",
      "apps/docs/app/nexoremake/twitter-image.png",
    ],
    altFiles: [
      "apps/docs/app/nexoremake/opengraph-image.alt.txt",
      "apps/docs/app/nexoremake/twitter-image.alt.txt",
    ],
  },
  {
    name: "generator",
    html: buildGeneratorHtml(),
    alt: "NexoreUI Landing Generator - Procedural Next.js landing page engine",
    outputs: [
      "apps/docs/app/generator/opengraph-image.png",
      "apps/docs/app/generator/twitter-image.png",
    ],
    altFiles: [
      "apps/docs/app/generator/opengraph-image.alt.txt",
      "apps/docs/app/generator/twitter-image.alt.txt",
    ],
  },
  {
    name: "demo",
    html: buildDemoHtml(),
    alt: "NexoreUI Product Demo - 2-minute walkthrough of components, templates, and CLI",
    outputs: [
      "apps/docs/app/demo/opengraph-image.png",
      "apps/docs/app/demo/twitter-image.png",
    ],
    altFiles: [
      "apps/docs/app/demo/opengraph-image.alt.txt",
      "apps/docs/app/demo/twitter-image.alt.txt",
    ],
  },
];

async function renderAll() {
  for (const target of TARGETS) {
    const htmlPath = path.join(TMP_DIR, `${target.name}.html`);
    const rawPngPath = path.join(TMP_DIR, `${target.name}.raw.png`);
    fs.writeFileSync(htmlPath, target.html, "utf8");

    execFileSync(
      CHROME_PATH,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--hide-scrollbars",
        "--allow-file-access-from-files",
        "--force-device-scale-factor=2",
        "--window-size=1200,630",
        "--virtual-time-budget=4000",
        `--screenshot=${rawPngPath}`,
        fileUrl(htmlPath),
      ],
      { stdio: "pipe" }
    );

    const pngBuffer = await sharp(rawPngPath)
      .resize(1200, 630, { kernel: sharp.kernel.lanczos3 })
      .png({ compressionLevel: 9, adaptiveFiltering: true, palette: false })
      .toBuffer();

    for (const relOut of target.outputs) {
      const absOut = path.resolve(relOut);
      fs.mkdirSync(path.dirname(absOut), { recursive: true });
      fs.writeFileSync(absOut, pngBuffer);
    }

    for (const relAlt of target.altFiles) {
      const absAlt = path.resolve(relAlt);
      fs.mkdirSync(path.dirname(absAlt), { recursive: true });
      fs.writeFileSync(absAlt, target.alt + "\n", "utf8");
    }

    console.log(
      `Generated ${target.name} (${(pngBuffer.length / 1024).toFixed(1)} KB) -> ${target.outputs.join(", ")}`
    );
  }

  fs.rmSync(TMP_DIR, { recursive: true, force: true });
}

renderAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
