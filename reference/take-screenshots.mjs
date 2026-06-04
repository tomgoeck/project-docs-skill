// take-screenshots.mjs
// Usage: SITE_URL=https://berlin-office.de node take-screenshots.mjs
// Or for local dev: SITE_URL=http://localhost:3005 node take-screenshots.mjs
// Requires: npm install -D playwright && npx playwright install chromium

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE = process.env.SITE_URL || 'https://berlin-office.de';
const OUT = join(__dirname, 'screenshots');
mkdirSync(OUT, { recursive: true });

const shots = [
  { name: 'home',           path: '/' },
  { name: 'immobilie',      path: '/immobilie/1' },
  { name: 'objekt',         path: '/objekt/1' },
  { name: 'kontakt',        path: '/kontakt' },
  { name: 'preise',         path: '/preise' },
  { name: 'eigentumer',     path: '/eigentumer' },
  { name: 'expose-upload',  path: '/expose-hochladen' },
  { name: 'faq',            path: '/faq' },
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

for (const s of shots) {
  const url = BASE + s.path;
  process.stdout.write(`-> ${url} ... `);
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: join(OUT, s.name + '.png'), fullPage: false });
    console.log('OK');
  } catch (e) {
    console.log('FAIL', e.message);
  }
}

await browser.close();
console.log('Done. Update screenshot captions in project-docs/index.html.');
