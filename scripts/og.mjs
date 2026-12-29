// Draws one 1200x630 share image per case study into public/og/<slug>.jpg.
// Run after a build, when a case study is added or renamed:
//   npm run build && node scripts/og.mjs
// Needs Playwright with Chromium on the machine; it is not a site dependency.
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  ({ chromium } = await import(process.env.PLAYWRIGHT_PATH ?? '/opt/node22/lib/node_modules/playwright/index.mjs'));
}

const root = path.resolve(import.meta.dirname, '..');
// Fonts are inlined so the page needs no file or network access.
const font = (p) =>
  `data:font/woff2;base64,${readFileSync(path.join(root, 'node_modules', p)).toString('base64')}`;
const symbol = readFileSync(path.join(root, 'src/assets/logo/symbol-reversed.svg'), 'utf8');
const dir = path.join(root, 'dist/projects');
const out = path.join(root, 'public/og');
mkdirSync(out, { recursive: true });

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const unesc = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

for (const file of readdirSync(dir).filter((f) => f.endsWith('.html'))) {
  const slug = file.replace(/\.html$/, '');
  const html = readFileSync(path.join(dir, file), 'utf8');
  const title = unesc((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) ?? [])[1]?.replace(/<[^>]+>/g, '').trim() ?? slug);
  const size = title.length > 44 ? 62 : title.length > 30 ? 74 : 88;
  await page.setContent(`<!doctype html><html><head><style>
    @font-face { font-family: F; src: url('${font('@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2')}'); font-weight: 100 900; }
    @font-face { font-family: M; src: url('${font('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2')}'); }
    @font-face { font-family: S; src: url('${font('@fontsource/sora/files/sora-latin-600-normal.woff2')}'); }
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; background: #0F1E33; color: #F4F5F2; padding: 28px; }
    .frame { height: 100%; border: 1px solid #24364f; padding: 52px 60px; display: flex; flex-direction: column; }
    .top { display: flex; align-items: center; gap: 18px; }
    .top svg { width: 54px; height: 54px; }
    .eyebrow { font: 500 20px M; letter-spacing: 0.3em; text-transform: uppercase; color: #E0A33A; }
    h1 { font: 560 ${size}px/1.06 F; letter-spacing: -0.01em; margin-top: auto; max-width: 980px; }
    .foot { margin-top: 44px; padding-top: 24px; border-top: 1px solid #24364f; display: flex; justify-content: space-between; align-items: baseline; }
    .name { font: 600 26px S; }
    .url { font: 500 20px M; letter-spacing: 0.14em; color: #a9b8cf; }
  </style></head><body><div class="frame">
    <div class="top">${symbol}<span class="eyebrow">Case study</span></div>
    <h1>${esc(title)}</h1>
    <div class="foot"><span class="name">Ismail Oyeleke</span><span class="url">ismailoyeleke.com</span></div>
  </div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, `${slug}.jpg`), type: 'jpeg', quality: 88 });
  console.log(slug, '-', title);
}
await browser.close();
