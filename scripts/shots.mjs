// Pictures of pages as visitors see them, on one sheet to look over: each page on a computer and a
// phone, light and dark. Run `pnpm build` first, then `pnpm shots /about/ /apps/` (every page in the
// site map with none given), and open shots.png. Needs Playwright with Chromium, as `pnpm test:miis` does.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = 'shots.png';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname);
  try {
    const body = await readFile(join(DIST, path.endsWith('/') ? `${path}index.html` : path));
    res.writeHead(200, { 'Content-Type': path.endsWith('/') ? 'text/html' : (TYPES[extname(path)] ?? 'application/octet-stream') }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, done));

const map = await readFile(join(DIST, 'sitemap.xml'), 'utf8');
const pages = process.argv.length > 2 ? process.argv.slice(2) : [...map.matchAll(/<loc>([^<]+)</g)].map((m) => new URL(m[1]).pathname);
const VIEWS = [
  { theme: 'light', viewport: { width: 1366, height: 768 } },
  { theme: 'dark', viewport: { width: 1366, height: 768 } },
  { theme: 'light', viewport: { width: 390, height: 768 }, isMobile: true, hasTouch: true },
  { theme: 'dark', viewport: { width: 390, height: 768 }, isMobile: true, hasTouch: true },
];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const rows = pages.map((path) => ({ path, shots: [] }));
await Promise.all(
  VIEWS.map(async ({ theme, ...options }, v) => {
    const context = await browser.newContext(options);
    await context.addInitScript((t) => localStorage.setItem('theme', t), theme);
    const page = await context.newPage();
    for (const row of rows) {
      page.removeAllListeners('pageerror').on('pageerror', (e) => console.log(`${row.path} (${theme}): ${e.message}`));
      await page.goto(`http://localhost:${server.address().port}${row.path}`);
      // Miis are still being made on some pages after they load.
      await page.waitForTimeout((await page.$('canvas')) ? 4000 : 500);
      row.shots[v] = (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64');
    }
    await context.close();
  }),
);
const sheet = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await sheet.setContent(
  `<style>body{margin:12px;font:16px sans-serif}section{display:flex;gap:8px;margin-bottom:16px}img{height:340px}</style>` +
    rows.map(({ path, shots }) => `<h2>${path}</h2><section>${shots.map((s) => `<img src="data:image/jpeg;base64,${s}">`).join('')}</section>`).join(''),
);
await sheet.screenshot({ path: OUT, fullPage: true });
await browser.close();
server.close();
console.log(`${pages.length} pages: ${OUT}`);
