// The plaza's settings menu (src/components/plaza/Settings.astro) in a browser: everything picked is
// still picked after a reload, does what it says, and a held block shows its name without opening.
// Run `pnpm build` first, then `pnpm test:settings`. Needs Playwright with Chromium, as
// `pnpm test:miis` does.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const DIST = new URL('../dist/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname);
  try {
    const body = path.startsWith('/api/') ? '[]' : await readFile(join(DIST, path.endsWith('/') ? `${path}index.html` : path));
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? (path.endsWith('/') ? 'text/html' : 'application/octet-stream') }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, done));

let failed = 0;
const check = (what, ok) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) failed++;
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
// Reduced motion skips the opening, so the gear is there at once.
const context = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', colorScheme: 'dark' });
// Left by the volume slider from before there were settings.
await context.addInitScript(() => localStorage.setItem('plaza_volume', '0.4'));
const page = await context.newPage();
page.on('pageerror', (e) => check(`no errors (${e.message})`, false));
const up = () => page.waitForSelector('.plaza[data-state="live"][data-waiting="false"]', { timeout: 60000 });
const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
const value = (key) => page.$eval(`[data-set="${key}"]`, (i) => (i.type === 'checkbox' ? i.checked : i.value));
const slide = (sel, to) =>
  page.$eval(
    sel,
    (i, v) => {
      i.value = v;
      i.dispatchEvent(new Event('input', { bubbles: true }));
    },
    to,
  );
const open = () => page.click('.plaza-gear');
const isOpen = () => page.$eval('#site-settings', (el) => el.matches(':popover-open'));

await page.goto(`http://localhost:${server.address().port}/`);
await up();
await page.waitForTimeout(1500);
check('no FPS counter unless asked for', !(await page.isVisible('.plaza-fps')));
await open();
check('the gear opens it', await isOpen());
check('light until something else is picked', (await theme()) === 'light');
await page.click('.picks label:has([value="auto"])');
check('auto follows the device', (await theme()) === 'dark');
await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
check('and keeps following it', await page.waitForFunction(() => document.documentElement.dataset.theme === 'light', null, { timeout: 5000 }).then(() => true, () => false));
await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
for (const key of ['calm', 'saver', 'awake', 'fps']) await page.click(`label:has([data-set="${key}"])`);
await page.waitForTimeout(1500);
check('the FPS counter shows', await page.isVisible('.plaza-fps'));
await page.click('[data-go="plaza"]');
await page.click('.picks label:has([value="off"])');
for (const key of ['names', 'skip', 'shake', 'swap', 'mirror']) await page.click(`label:has([data-set="${key}"])`);
await page.waitForTimeout(1000);
check('no speech bubbles', (await page.$$('.plaza-bubble')).length === 0);
check('every block shows its name', await page.$$eval('.plaza-links a span', (all) => all.every((el) => getComputedStyle(el).opacity === '1')));
await page.click('[data-screen="plaza"] [data-go="main"]');
check('back goes to the row it was opened from', await page.evaluate(() => document.activeElement?.dataset.go === 'plaza'));
await page.click('[data-go="volume"]');
const slider = () => page.inputValue('[data-volume-input]');
check('the old slider value carries over', (await slider()) === '40');
await slide('[data-set="pops"]', '15');
await slide('[data-volume-input]', '55');
const sounds = async () => (await Promise.all(['music', 'voices', 'pops', 'clicks'].map(value))).join();
check('the others move with it, as loud as they are', (await sounds()) === '55,81,21,100');
await slide('[data-set="music"]', '90');
check('no louder than it allows', (await value('music')) === '55');
await slide('[data-volume-input]', '0');
check('at the bottom, voices stay on quietly and clicks as they were', (await sounds()) === '0,71,0,100');
await slide('[data-set="music"]', '40');
await slide('[data-volume-input]', '55');
check('back up, so are they', (await sounds()) === '55,81,21,100');
await page.click('label:has([data-set="leave"])');
await page.keyboard.press('Escape');
check('Escape closes it', !(await isOpen()));

await page.reload();
await up();
check('kept after a reload: volumes', (await slider()) === '55' && (await sounds()) === '55,81,21,100');
check('kept after a reload: switches', (await Promise.all(['calm', 'saver', 'fps', 'leave', 'awake', 'names', 'skip'].map(value))).every(Boolean) && !(await Promise.all(['shake', 'swap', 'mirror'].map(value))).some(Boolean));
check('kept after a reload: picks', (await page.isChecked('[value="auto"]')) && (await page.isChecked('[value="off"]')) && (await theme()) === 'dark');
await page.click('[data-theme-toggle]');
check('the moon moves the Dark mode setting', (await theme()) === 'light' && (await page.isChecked('[name="set-theme"][value="light"]')));
await open();
check('it opens on the first screen', (await page.isVisible('[data-screen="main"]')) && !(await page.isVisible('[data-screen="volume"]')));
const box = await page.locator('.plaza-links a[href="/timeline/"]').boundingBox();
const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
await page.touchscreen.tap(at.x, box.y + 4);
await page.waitForTimeout(1500);
check('a tap outside closes it, and nothing more', !(await isOpen()) && new URL(page.url()).pathname === '/' && !(await page.$('.plaza[data-leaving]')));

// The same with the click let through to the block, as a slow phone sometimes does.
await open();
await page.evaluate(() => {
  const link = document.querySelector('.plaza-links a[href="/timeline/"]');
  document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  document.getElementById('site-settings').hidePopover();
  link.click();
});
await page.waitForTimeout(1500);
check('even if its click lands on a block', new URL(page.url()).pathname === '/' && !(await page.$('.plaza[data-leaving]')));

// A finger on a block.
await open();
await page.click('[data-go="plaza"]');
await page.click('label:has([data-set="names"])');
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
const touch = await context.newCDPSession(page);
const finger = (type, ...touchPoints) => touch.send('Input.dispatchTouchEvent', { type, touchPoints });
const name = () => page.$eval('.plaza-links a[href="/timeline/"] span', (el) => ({ seen: Number(getComputedStyle(el).opacity), bottom: el.getBoundingClientRect().bottom }));
await finger('touchStart', at);
await page.waitForTimeout(900);
const held = await name();
check('a held block shows its name above it', held.seen === 1 && held.bottom <= box.y + 4);
await finger('touchEnd');
await page.waitForTimeout(900);
check('letting go hides it and opens nothing', (await name()).seen === 0 && new URL(page.url()).pathname === '/');
await finger('touchStart', at);
await finger('touchMove', { x: at.x + 30, y: at.y });
await page.waitForTimeout(600);
check('spinning a block shows no name', !(await page.$('.is-held')));
await finger('touchEnd');
await page.waitForTimeout(300);
await page.touchscreen.tap(at.x, at.y);
await page.waitForURL('**/timeline/', { timeout: 10000 }).catch(() => {});
check('a tap still opens it', new URL(page.url()).pathname === '/timeline/');
check('less movement goes with you to other pages', await page.evaluate(() => document.documentElement.hasAttribute('data-calm')));

// Battery saver, on since an earlier visit: the Miis it held back come in once it is off, and those it sends off come back.
const saving = await browser.newContext({ viewport: { width: 390, height: 760 }, reducedMotion: 'reduce' });
await saving.addInitScript(() => localStorage.setItem('site_settings', '{"saver":true,"fps":true}'));
const plaza = await saving.newPage();
plaza.on('pageerror', (e) => check(`no errors (${e.message})`, false));
await plaza.goto(`http://localhost:${server.address().port}/`);
const crowd = (least, most) =>
  plaza
    .waitForFunction(([a, b]) => ((n) => n >= a && n <= b)(Number(document.querySelector('.plaza-fps')?.dataset.miis ?? -1)), [least, most], { timeout: 45000 })
    .then(() => true, () => false);
check('battery saver starts with a small crowd', await crowd(1, 30));
await plaza.click('.plaza-gear');
const saver = () => plaza.click('label:has([data-set="saver"])');
await saver();
check('off, the rest come in', await crowd(60, 200));
await saver();
check('on, they leave', await crowd(1, 30));
await saver();
check('off again, they come back', await crowd(60, 200));

await browser.close();
server.close();
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
