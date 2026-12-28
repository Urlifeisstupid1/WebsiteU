// Suggest for the plaza in a browser: the Mii Studio's button and dialog, and the plaza with the
// approved Miis (made up here: good, none, rubbish, and too slow to wait for). The built site is
// served from dist/, with a stand-in for /api/miis. Run `pnpm build` first, then `pnpm test:suggest`.
// Needs Playwright with Chromium, as `pnpm test:miis` does. Set SHOTS to a folder for screenshots.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { decodeMii, encodeMii, lookOnly, miiInfo, withCopying } from '../src/components/mii/data.ts';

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
/** `mii` with its checksum written afresh. */
const signed = (mii) => withCopying(mii, (mii[1] & 1) === 1);
own.set(signed(own));

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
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

  // The Mii Studio: a damaged Mii, and the camera left on.
  {
    const page = await open('/mii/');
    await page.waitForSelector('.mii:not([data-loading])', { timeout: 60000 });
    const name = await page.textContent('[data-name]');
    const bald = own.slice();
    bald[0x32] = 250; // no such hair
    await page.fill('[data-code]', encodeMii(signed(bald)));
    check("a Mii that can't be drawn says so, and the last one stays", /can't be drawn/.test(await page.textContent('[data-status]')) && (await page.textContent('[data-name]')) === name, await page.textContent('[data-status]'));
    await page.click('[data-scan]');
    await page.waitForSelector('[data-scan-view]:not([hidden])');
    await page.click('[data-make]');
    await page.waitForFunction(() => document.querySelector('[data-status]').textContent.includes('brand new'), null, { timeout: 20000 }).catch(() => {});
    check('picking another Mii turns the camera off, and the focus stays put', await page.$eval('[data-scan-view]', (v) => v.hidden && !v.querySelector('video').srcObject && document.activeElement.matches('[data-make]')));
    await page.setInputFiles('[data-file]', { name: 'x.heic', mimeType: 'image/heic', buffer: Buffer.from('not a picture') });
    await page.waitForFunction(() => document.querySelector('[data-status]').textContent.includes('Try a JPG'), null, { timeout: 10000 }).catch(() => {});
    check("a picture the browser can't read says what to try", (await page.textContent('[data-status]')).includes('Try a JPG'), await page.textContent('[data-status]'));
    await page.context().close();
  }

  // Use in Photo Booth: whoever is on show in the Mii Studio takes the first place there.
  {
    const page = await open('/mii/');
    await page.waitForSelector('[data-mii]:not([data-loading])', { timeout: 60000 });
    for (const [what, code, mine] of [['your own Mii', encodeMii(own), true], ["one of the plaza's", plaza[2], false]]) {
      await page.fill('[data-code]', code);
      await page.click('[data-to-booth]');
      await page.waitForSelector('[data-snap]:not([disabled])', { timeout: 60000 });
      const first = await page.$eval('[data-who]', (s) => s.value);
      const seated = await page.$eval('[data-people]', (el, name) => JSON.parse(el.textContent)[name]?.code, first);
      check(`${what} goes over to the booth`, mine ? first.endsWith('(yours)') : seated === code, first);
      await page.goBack();
      await page.waitForSelector('[data-mii]:not([data-loading])', { timeout: 60000 });
    }
    await page.context().close();
  }

  // The Photo Booth: two of your own with the same name.
  {
    const page = await open('/booth/');
    await page.waitForSelector('[data-snap]:not([disabled])', { timeout: 60000 });
    await page.$$eval('details', (all) => all.forEach((d) => (d.open = true)));
    const other = own.slice();
    other[0x2f] ^= 9;
    const names = async () => page.$$eval('[data-who]', (all) => [...all[0].options].map((o) => o.value).filter((v) => v.endsWith('(yours)')));
    await page.fill('[data-code]', encodeMii(own));
    await page.fill('[data-code]', encodeMii(signed(other)));
    check('two of your own with one name are both kept', (await names()).length === 2, (await names()).join());
    await page.fill('[data-code]', encodeMii(own));
    check('and the same one twice is one', (await names()).length === 2 && (await page.$eval('[data-who]', (s) => s.value)) === (await names())[0], (await names()).join());
    const bald = own.slice();
    bald[0x32] = 250; // no such hair
    await page.fill('[data-code]', encodeMii(signed(bald)));
    check("the booth says when a Mii can't be drawn, and doesn't seat it", /can't be drawn/.test(await page.textContent('[data-own-said]')) && (await names()).length === 2, await page.textContent('[data-own-said]'));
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
