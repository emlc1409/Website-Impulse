import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCREENSHOTS_DIR = path.join(__dirname, 'temporary screenshots');

// ── Args ───────────────────────────────────────────────────
const url   = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';   // optional label suffix

if (!url.startsWith('http')) {
  console.error('Usage: node screenshot.mjs <url> [label]');
  console.error('  e.g. node screenshot.mjs http://localhost:3000');
  console.error('  e.g. node screenshot.mjs http://localhost:3000 hero');
  process.exit(1);
}

// ── Auto-increment filename ────────────────────────────────
function nextFilename() {
  const existing = fs.readdirSync(SCREENSHOTS_DIR)
    .filter(f => f.match(/^screenshot-\d+/))
    .map(f => parseInt(f.match(/^screenshot-(\d+)/)[1], 10));

  const n = existing.length ? Math.max(...existing) + 1 : 1;
  const suffix = label ? `-${label}` : '';
  return `screenshot-${n}${suffix}.png`;
}

// ── Screenshot ─────────────────────────────────────────────
(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

  console.log(`→ Navigating to ${url} …`);
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

  // Allow fonts + animations to settle
  await new Promise(r => setTimeout(r, 800));

  const filename = nextFilename();
  const outPath  = path.join(SCREENSHOTS_DIR, filename);

  await page.screenshot({ path: outPath, fullPage: true });
  console.log(`✓ Saved: temporary screenshots/${filename}`);

  await browser.close();
})();
