// Suggest for the plaza in a browser: the Mii Studio's button and dialog, and the plaza with the
// approved Miis (made up here: good, none, rubbish, and too slow to wait for). The built site is
// served from dist/, with a stand-in for /api/miis. Run `pnpm build` first, then `pnpm test:suggest`.
// Needs Playwright with Chromium, as `pnpm test:miis` does. Set SHOTS to a folder for screenshots.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { decodeMii, encodeMii, lookOnly, miiInfo } from '../src/components/mii/data.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const DIST = new URL('../dist/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname);
  try {
    const body = path === '/api/doodles' ? '[]' : await readFile(join(DIST, path.endsWith('/') ? `${path}index.html` : path));
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? (path.endsWith('/') ? TYPES['.html'] : 'application/octet-stream') }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(Number(process.env.PORT) || 0, done));
const BASE = `http://localhost:${server.address().port}`;

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok || !detail ? '' : `: ${detail}`}`);
  if (!ok) failed++;
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const studio = await readFile(join(DIST, 'mii/index.html'), 'utf8');
const plaza = JSON.parse(studio.match(/data-crowd>(.*?)<\/script>/s)[1]).map((c) => c.code);
/** A visitor's own Mii: a plaza one made a different height, so it's nobody's on the plaza. */
const own = decodeMii(plaza[0]);
own[0x2e] ^= 9;
let crc = 0;
for (const b of own.subarray(0, 94)) {
  crc ^= b << 8;
  for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
}
own.set([crc >> 8, crc & 0xff], 94);

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function open(path, { width = 1366, height = 800, theme = 'light', miis } = {}) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.addInitScript((t) => localStorage.setItem('theme', t), theme);
  const page = await context.newPage();
  page.on('pageerror', (e) => check(`no errors on ${path}`, false, e.message));
  if (miis) await page.route('**/api/miis', miis);
  await page.goto(BASE + path);
  return page;
}

try {
  // The Mii Studio.
  for (const [width, theme] of [[1366, 'light'], [1366, 'dark'], [360, 'light'], [360, 'dark']]) {
    let answer = { status: 200, json: { ok: true } };
    let sent = null;
    let release;
    const page = await open('/mii/', {
      width,
      height: width < 500 ? 740 : 800,
      theme,
      miis: async (route) => {
        sent = route.request().postDataJSON();
        await new Promise((r) => (release = r));
        await route.fulfill(answer);
      },
    });
    const at = `${width} ${theme}`;
    const button = page.locator('[data-suggest]');
    const box = page.locator('[data-suggest-box]');
    const note = () => page.textContent('[data-suggest-note]');
    await page.waitForSelector('.mii:not([data-loading])', { timeout: 60000 });
    check(`${at}: nothing to suggest at first (Coburn's Mii)`, await button.isDisabled());
    const paste = async (code) => {
      await page.fill('[data-code]', code);
      await wait(300);
    };
    await paste(plaza[1]);
    check(`${at}: nor a plaza Mii`, await button.isDisabled());
    await button.click({ force: true });
    check(`${at}: and tapping it says why`, (await page.textContent('[data-status]')).includes('of your own first') && !(await box.evaluate((d) => d.open)));
    await page.click('[data-make]');
    await page.waitForFunction(() => document.querySelector('[data-suggest]').ariaDisabled === 'false');
    check(`${at}: a Mii you made can be suggested`, true);
    await paste(encodeMii(own));
    check(`${at}: and one you loaded`, await button.isEnabled());
    await wait(2500);
    await button.click();
    // How much of the picture is drawn on: a blank one has nothing.
    const drawn = await box.locator('img').evaluate(async (img) => {
      await img.decode();
      const c = new OffscreenCanvas(img.naturalWidth, img.naturalHeight).getContext('2d');
      c.drawImage(img, 0, 0);
      return c.getImageData(0, 0, img.naturalWidth, img.naturalHeight).data.filter((v, i) => i % 4 === 3 && v > 200).length;
    });
    check(`${at}: the dialog opens with a picture`, (await box.evaluate((d) => d.open)) && drawn > 500, `${drawn} pixels`);
    await wait(300);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/dialog-${width}-${theme}.png` });
    check(`${at}: it fits the screen`, await box.evaluate((d) => d.getBoundingClientRect().width <= innerWidth && d.scrollHeight <= d.clientHeight + 1));
    await page.keyboard.press('Escape');
    check(`${at}: Escape closes it before sending`, !(await box.evaluate((d) => d.open)) && sent === null);

    await button.click();
    answer = { status: 409, json: { error: 'A Mii that looks just like that is already waiting for Coburn.' } };
    await page.click('[data-suggest-send]');
    await wait(400);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await wait(200);
    check(`${at}: it can’t be closed while sending`, (await box.evaluate((d) => d.open)) && (await page.locator('[data-suggest-cancel]').isDisabled()));
    const look = decodeMii(sent?.mii ?? '');
    check(`${at}: only the look is sent`, !!look && encodeMii(lookOnly(own)) === sent.mii && miiInfo(look).name === 'Mii' && !miiInfo(look).creator);
    release();
    await wait(400);
    check(`${at}: the Worker’s message shows`, (await note()).includes('already waiting'), await note());
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/dialog-error-${width}-${theme}.png` });
    answer = { status: 200, json: { ok: true } };
    await page.click('[data-suggest-send]');
    await wait(400);
    release();
    await wait(400);
    check(`${at}: sent says thanks`, (await note()) === 'Thanks! Coburn will take a look.', await note());
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/dialog-sent-${width}-${theme}.png` });
    await page.click('[data-suggest-cancel]');
    check(`${at}: Close closes it`, !(await box.evaluate((d) => d.open)));
    await page.context().close();
  }

  // The plaza, with whatever the list answers.
  const many = plaza.slice(10, 40).map((c) => encodeMii(lookOnly(decodeMii(c))));
  const good = [plaza[2], plaza[3], encodeMii(own)].map((c) => encodeMii(lookOnly(decodeMii(c))));
  for (const [what, miis, joined] of [
    ['a good list', (r) => r.fulfill({ json: good }), 3],
    ['thirty approved', (r) => r.fulfill({ json: many }), 20],
    ['an empty list', (r) => r.fulfill({ json: [] }), 0],
    ['a missing API', (r) => r.fulfill({ status: 404, body: 'Not found' }), 0],
    ['rubbish', (r) => r.fulfill({ json: [null, 7, 'nonsense', 'A'.repeat(128), { mii: good[0] }, good[0]] }), 1],
    ['not even a list', (r) => r.fulfill({ body: '<html>', contentType: 'application/json' }), 0],
    ['a list too slow to wait for', () => {}, 0],
  ]) {
    const context = await browser.newContext({ viewport: { width: 640, height: 520 } });
    const page = await context.newPage();
    page.on('pageerror', (e) => check(`no errors with ${what}`, false, e.message));
    await page.route('**/api/miis', miis);
    let asked = 0;
    let gaveUp = 0;
    page.on('request', (r) => r.url().endsWith('/api/miis') && (asked = Date.now()));
    page.on('requestfailed', (r) => r.url().endsWith('/api/miis') && (gaveUp = Date.now() - asked));
    await page.goto(`${BASE}/photo/`);
    await page.waitForSelector('.plaza[data-state="live"]', { timeout: 60000 });
    const n = await page.getAttribute('.plaza', 'data-suggested');
    check(`the plaza starts with ${what}: ${joined} join the crowd`, n === String(joined), n);
    // The page is busy drawing, so the clock is only roughly its own.
    if (what.includes('slow')) check('and it gives up after about a second', gaveUp > 0 && gaveUp < 4000, `${gaveUp} ms`);
    await wait(1500);
    if (process.env.SHOTS && joined === 3) await page.screenshot({ path: `${process.env.SHOTS}/plaza.png` });
    await context.close();
  }
} catch (err) {
  check('the run finished', false, err.message);
} finally {
  await browser.close();
  server.close();
}

console.log(failed ? `\n${failed} failed` : '\nAll passed');
process.exit(failed ? 1 : 0);
