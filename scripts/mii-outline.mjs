// Remakes public/mii/outline.webp, the shape the Mii Studio shows while it loads: the Mii it opens
// on (ME in src/data/plaza.ts), at rest and framed exactly as its stage frames it, as a flat
// silhouette. Run it after changing that Mii: start the site (`pnpm dev`), then
// `pnpm mii:outline` (BASE=http://localhost:4321 by default). Needs Playwright with
// Chromium (`npm i -g playwright && npx playwright install chromium` if it isn't there).
import { createRequire } from 'node:module';
import sharp from 'sharp';

// Playwright isn't one of the site's own packages: a copy installed anywhere Node can find it does.
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE ?? 'http://localhost:4321';
const OUT = 'public/mii/outline.webp';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
// Reduced motion: no wave hello and no breathing, so the Mii is in its resting pose.
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.goto(`${BASE}/mii/`, { waitUntil: 'load' });
await page.waitForFunction(() => !document.querySelector('[data-mii]')?.hasAttribute('data-loading'), null, { timeout: 60_000 });
await page.waitForTimeout(1500);
// Magenta behind the Mii, nothing over it, to cut it out by.
await page.addStyleTag({
  content: '.mii-stage{background:#ff00ff!important;box-shadow:none!important;border-radius:0!important}.mii-name,.mii-hint,.mii-outline{display:none!important}',
});
await page.waitForTimeout(500);
const shot = await (await page.$('[data-stage]')).screenshot();
await browser.close();

const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const alpha = Buffer.alloc(width * height);
const edge = 4;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = y * width + x;
    const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
    // Magenta, or the magenta darkened under the Mii's soft shadow, is background.
    const magenta = r > 110 && b > 110 && g < 100 && Math.abs(r - b) < 70;
    const inside = x >= edge && y >= edge && x < width - edge && y < height - edge;
    alpha[i] = !magenta && inside ? 255 : 0;
  }
}
const smooth = await sharp(alpha, { raw: { width, height, channels: 1 } }).median(5).extractChannel(0).raw().toBuffer();
const rgba = Buffer.alloc(width * height * 4);
for (let i = 0; i < width * height; i++) rgba[i * 4 + 3] = smooth[i];
await sharp(rgba, { raw: { width, height, channels: 4 } }).webp({ lossless: true }).toFile(OUT);
console.log(`Wrote ${OUT} (${width}x${height})`);
