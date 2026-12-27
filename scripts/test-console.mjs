// Console Test (/apps/test/) in a browser, at the 3DS's and the Wii U GamePad's sizes, with a made-up
// GamePad. Run `pnpm build` first, then `pnpm test:console`. Needs Playwright with Chromium, as
// `pnpm test:miis` does. It can't check a real console's browser.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const html = await readFile(new URL('../dist/apps/test/index.html', import.meta.url), 'utf8');
const server = createServer((_, res) => res.writeHead(200, { 'Content-Type': 'text/html' }).end(html));
await new Promise((done) => server.listen(0, done));
const URL_ = `http://localhost:${server.address().port}/apps/test/`;

let failed = 0;
function check(what, ok) {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) failed++;
}

// The old browsers stop at the first thing they can't read, so nothing newer than ES5 may slip in.
// No ES5 parser is installed: look for the usual newer forms, outside comments and strings.
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n').replace(/\/\/.*|'(?:\\.|[^'\\\n])*'/g, '');
check('the script is ES5', !/=>|`|\.\.\.|\b(let|const|class|async|await|of)\b|classList|fetch\(/.test(code));
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
check('the styles are old ones', !/display:\s*(grid|flex)|var\(|--[a-z]/.test(css));

const browser = await chromium.launch();
async function open(width, height, options = {}, gamepad = false) {
  const page = await (await browser.newContext({ viewport: { width, height }, ...options })).newPage();
  page.on('pageerror', (e) => check(`no errors (${e.message})`, false));
  if (gamepad) {
    await page.addInitScript(() => {
      window.pad = { isEnabled: 1, isDataValid: 1, hold: 0, lStickX: 0, lStickY: 0, rStickX: 0, rStickY: 0 };
      window.reads = 0;
      window.wiiu = { gamepad: { update: () => (window.reads++, { ...window.pad }) } };
    });
  }
  await page.goto(URL_);
  return page;
}
const focused = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.getAttribute('aria-label'));
const shown = (page, id) => page.isVisible(`#${id}`);
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const fitsDown = (page) => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight);

for (const [width, height, gamepad] of [[320, 240, false], [320, 212, false], [854, 448, true], [854, 400, true]]) {
  const at = `${width}x${height}:`;
  const page = await open(width, height, {}, gamepad);
  check(`${at} sticks and buttons only with a GamePad`, (await shown(page, 'go-sticks')) === gamepad);
  check(`${at} the menu fits across`, await fits(page));
  if (height !== 240) check(`${at} the menu fits down`, await fitsDown(page));

  // Screen colours, by keyboard.
  await page.focus('#go-colours');
  await page.keyboard.press('Enter');
  const box = await page.locator('#colours').boundingBox();
  check(`${at} the colour fills the window`, box.x === 0 && box.y === 0 && box.width === width && box.height === height);
  const colour = () => page.$eval('#colours', (el) => getComputedStyle(el).backgroundColor);
  const seen = [await colour()];
  for (const key of ['Enter', 'Space', 'Enter', 'Space']) {
    await page.keyboard.press(key);
    seen.push(await colour());
  }
  check(`${at} white, black, red, green, blue`, seen.join(' ') === 'rgb(255, 255, 255) rgb(0, 0, 0) rgb(255, 0, 0) rgb(0, 255, 0) rgb(0, 0, 255)');
  check(`${at} the hint goes after the first press`, !(await shown(page, 'hint')));
  await page.keyboard.press('Enter');
  check(`${at} then back to the menu, on its button`, (await shown(page, 'menu')) && (await focused(page)) === 'go-colours');
  await page.keyboard.press('Space');
  await page.keyboard.press('Escape');
  check(`${at} Escape leaves the colours`, (await shown(page, 'menu')) && !(await shown(page, 'colours')));

  // Touch screen, by mouse: one drag along each row.
  await page.click('#go-touch');
  const count = () => page.textContent('#count');
  const row = (r) => (height * (r * 2 + 1)) / 6;
  // The middle row's height is partly under the panel, so it is crossed near its foot.
  const ys = [height * 0.08, height * 0.62, row(2)];
  await page.mouse.move(width / 8, ys[0]);
  check(`${at} moving without pressing fills nothing`, (await count()) === '0 of 12');
  for (const y of ys) {
    await page.mouse.move(2, y);
    await page.mouse.down();
    await page.mouse.move(width - 2, y, { steps: 40 });
    await page.mouse.up();
  }
  check(`${at} dragging fills all 12`, (await count()) === 'All touched');
  await page.click('#again');
  check(`${at} Start again empties it`, (await count()) === '0 of 12');
  // By keyboard: Tab through the squares.
  await page.focus('#grid button');
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press(i % 2 ? 'Space' : 'Enter');
    if (i === 6) check(`${at} 7 of 12`, (await count()) === '7 of 12');
    await page.keyboard.press('Tab');
  }
  check(`${at} the keyboard fills all 12`, (await count()) === 'All touched');
  await page.keyboard.press('Tab');
  check(`${at} Tab reaches Back`, (await focused(page)) === 'touch-back');
  await page.keyboard.press('Enter');
  check(`${at} Back returns to the menu`, (await shown(page, 'menu')) && (await focused(page)) === 'go-touch');
  await page.click('#go-touch');
  await page.keyboard.press('Escape');
  check(`${at} Escape leaves the touch screen`, await shown(page, 'menu'));

  if (!gamepad) continue;
  check('the GamePad is not read from the menu', (await page.evaluate(() => window.reads)) === 0);
  await page.click('#go-sticks');
  await page.evaluate(() => Object.assign(window.pad, { hold: 0x8000, lStickX: 0.5, lStickY: 1 }));
  await page.waitForTimeout(150);
  const cls = (name) => page.getAttribute(`#buttons li:text-is("${name}")`, 'class');
  check('a held A lights A', (await cls('A')) === 'held' && (await cls('B')) !== 'held');
  check('the stick values show', (await page.textContent('#read-l')) === 'x 0.50, y 1.00' && (await page.textContent('#rest-l')) === 'Off the middle' && (await page.textContent('#rest-r')) === 'In the middle');
  check('up is up', await page.$eval('#dot-l', (d) => parseInt(d.style.top, 10) < 61 && parseInt(d.style.left, 10) > 61));
  await page.evaluate(() => (window.pad.hold = 0));
  await page.waitForTimeout(150);
  check('A stays marked, 1 of 16', (await cls('A')) === 'done' && (await page.textContent('#pressed')) === '1 of 16 pressed');
  await page.keyboard.press('Enter');
  check('Enter (the A button) does not leave', await shown(page, 'sticks'));
  const bits = [0x200, 0x100, 0x800, 0x400, 0x8000, 0x4000, 0x2000, 0x1000, 0x20, 0x10, 0x80, 0x40, 0x4, 0x8, 0x40000, 0x20000];
  await page.evaluate((hold) => (window.pad.hold = hold), bits.reduce((a, b) => a | b));
  await page.waitForTimeout(150);
  check('every bit lights a button', (await page.textContent('#pressed')) === '16 of 16 pressed' && (await page.locator('#buttons li.held').count()) === 16);
  await page.evaluate(() => (window.pad.isDataValid = 0));
  await page.waitForTimeout(150);
  check('not ready is said', (await page.textContent('#pad-state')) === 'GamePad not ready' && (await page.textContent('#read-l')) === 'No reading');
  check(`${at} the sticks screen fits`, (await fits(page)) && (await fitsDown(page)));
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  check('the keyboard reaches Back and leaves', (await shown(page, 'menu')) && (await focused(page)) === 'go-sticks');
  const reads = await page.evaluate(() => window.reads);
  await page.waitForTimeout(150);
  check('reading stops with the screen', (await page.evaluate(() => window.reads)) === reads);
  await page.click('#go-sticks');
  check('marks start again after Back', (await page.textContent('#pressed')) === '0 of 16 pressed');
  // A button that leaves the page: the marks are still there on the way back.
  await page.evaluate(() => Object.assign(window.pad, { isDataValid: 1, hold: 0x8000 }));
  await page.waitForTimeout(150);
  await page.reload();
  await page.click('#go-sticks');
  check('marks outlast leaving the page', (await page.textContent('#pressed')) === '1 of 16 pressed');
  await page.keyboard.press('Escape');
  check('Escape leaves the sticks', await shown(page, 'menu'));
}

// The viewport each browser is given, and storage that throws.
for (const [userAgent, want] of [
  ['Mozilla/5.0 (New Nintendo 3DS like iPhone) AppleWebKit/536.30', 'width=320, user-scalable=no'],
  ['Mozilla/5.0 (Nintendo WiiU) AppleWebKit/536.30', 'width=device-width, initial-scale=1, user-scalable=no'],
  [undefined, 'width=device-width, initial-scale=1'],
]) {
  const page = await open(854, 400, { userAgent });
  check(`viewport: ${want}`, (await page.getAttribute('meta[name=viewport]', 'content')) === want);
}
const locked = await open(854, 400, {}, true);
await locked.addInitScript(() => Object.defineProperty(window, 'sessionStorage', { get: () => { throw new Error('off'); } }));
await locked.reload();
await locked.click('#go-sticks');
await locked.evaluate(() => (window.pad.hold = 0x8000));
await locked.waitForTimeout(150);
check('works with storage off', (await locked.textContent('#pressed')) === '1 of 16 pressed');

// Fingers: a tap on each square, then a drag, each square counted once.
const phone = await open(390, 740, { hasTouch: true, isMobile: true });
await phone.tap('#go-touch');
const squares = phone.locator('#grid button');
for (let i = 0; i < 12; i++) {
  const b = await squares.nth(i).boundingBox();
  // Low in the square, clear of the panel.
  await phone.touchscreen.tap(b.x + b.width / 2, b.y + b.height * 0.7);
  await phone.touchscreen.tap(b.x + b.width / 2, b.y + b.height * 0.7);
}
check('phone: 12 touches, twice each, give All touched', (await phone.textContent('#count')) === 'All touched');
await phone.tap('#again');
const cdp = await phone.context().newCDPSession(phone);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
await touch('touchStart', 10, 700);
for (let x = 10; x < 390; x += 20) await touch('touchMove', x, 700);
await touch('touchEnd');
check('phone: a drag along the foot fills its 4', (await phone.textContent('#count')) === '4 of 12');
await phone.tap('#touch-back');
check('phone: Back', await shown(phone, 'menu'));

await browser.close();
server.close();
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
