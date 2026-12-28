// The pages used as a visitor would, in a browser: Plaza Doodles' popups, the gallery's viewer, the
// 404 page's suggestions, the search, the Mii Studio's picker, and the plaza after the graphics card
// drops it. Run `pnpm build` first, then `pnpm test:pages`. Needs Playwright with Chromium, as
// `pnpm test:miis` does.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const DIST = new URL('../dist/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname);
  try {
    const body = await readFile(join(DIST, path.endsWith('/') ? `${path}index.html` : path));
    res.writeHead(200, { 'Content-Type': path.endsWith('/') ? 'text/html' : (TYPES[extname(path)] ?? 'application/octet-stream') }).end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html' }).end(await readFile(join(DIST, '404.html')));
  }
});
await new Promise((done) => server.listen(0, done));
const BASE = `http://localhost:${server.address().port}`;

let failed = 0;
const check = (what, ok) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) failed++;
};
/** Whether `what` comes true in the page before long. */
const soon = (page, what, arg) => page.waitForFunction(what, arg, { timeout: 8000 }).then(() => true, () => false);

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 1100, height: 760 } })).newPage();
page.on('pageerror', (e) => check(`no errors (${e.message})`, false));

// Plaza Doodles.
let answer = null; // lets go of the drawing being sent
await page.route('**/api/doodles', async (route) => {
  if (route.request().method() !== 'POST') return route.fulfill({ json: [] });
  await new Promise((done) => (answer = done));
  return route.fulfill({ status: 429, json: { error: 'Slow down.' } });
});
await page.goto(`${BASE}/apps/`);
await page.click('a[href="/apps/doodles/"]');
await page.waitForSelector('[data-doodles][data-live]');
const post = page.locator('[data-post]');
const ink = () =>
  page.$eval('[data-draw]', (c) => {
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    let n = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 100 && data[i] < 100) n++;
    return n;
  });
const line = async (y) => {
  const box = await page.locator('[data-draw]').boundingBox();
  await page.mouse.move(box.x + 30, box.y + y);
  await page.mouse.down();
  await page.mouse.move(box.x + 150, box.y + y, { steps: 4 });
  await page.mouse.up();
};
// It can be drawn on a moment after it shows (Draw.astro).
for (let i = 0; i < 40 && (await page.locator('[data-submit]').isDisabled()); i++) {
  await page.waitForTimeout(250);
  await line(20);
}
await line(50);
const drawn = await ink();
await page.click('[data-submit]');
await page.keyboard.press('Control+z');
check('undo leaves a drawing about to be sent alone', drawn > 0 && (await ink()) === drawn);
let out = 0;
for (let i = 0; i < 8; i++) {
  await page.keyboard.press('Tab');
  if (await page.evaluate(() => document.activeElement !== document.body && !document.activeElement.closest('[data-post]'))) out++;
}
check('Tab stays in the popup', out === 0);
await page.click('[data-send]');
for (const key of ['b', 'Escape', 'Escape', 'Escape', 'Escape']) await page.keyboard.press(key);
await page.waitForTimeout(200);
check('it stays open while sending', await post.isVisible());
for (let i = 0; !answer && i < 100; i++) await page.waitForTimeout(50);
answer?.();
check('a refused drawing says why', await soon(page, () => document.querySelector('[data-oops]').open && document.querySelector('[data-oops-text]').textContent === 'Slow down.'));
await page.keyboard.press('b');
check('B closes that, and the drawing is kept', !(await page.locator('[data-oops]').isVisible()) && page.url().endsWith('/apps/doodles/') && (await ink()) === drawn);
await page.keyboard.press('Control+z');
check('undo works again', (await ink()) < drawn);
await page.keyboard.press('b');
check('then B goes back a page', await soon(page, () => location.pathname === '/apps/'));

// Closed while its Mii was still loading, the popup has the Mii at its full size the next time.
let release;
const held = new Promise((done) => (release = done));
await page.route('**/FFLRes*', async (route) => {
  await held;
  await route.continue();
});
await page.goto(`${BASE}/apps/doodles/`);
await page.waitForSelector('[data-doodles][data-live]');

// Dark mode: the drawing paper goes dark with the page and back, and the CV's sheet is dark on screen and white in print.
const paperDark = () => page.locator('.mv-paper').evaluate((el) => el.hasAttribute('data-dark'));
const setTheme = (theme) => page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
await setTheme('dark');
const nightPaper = await paperDark();
await setTheme('light');
check('the drawing paper follows dark mode', nightPaper && !(await paperDark()));
{
  const cv = await browser.newPage();
  await cv.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await cv.goto(`${BASE}/cv/`);
  const sheet = () => cv.locator('.sheet').evaluate((el) => getComputedStyle(el).backgroundColor);
  const screen = await sheet();
  await cv.emulateMedia({ media: 'print' });
  check('the CV is dark in dark mode and prints white', screen === 'rgb(42, 49, 53)' && (await sheet()) === 'rgb(255, 255, 255)', screen);
  // The booth's plaza follows the theme, even one switched while the Miis are still loading.
  let letIn;
  const waiting = new Promise((done) => (letIn = done));
  await cv.route('**/FFLRes*', async (route) => {
    await waiting;
    await route.continue();
  });
  await cv.goto(`${BASE}/booth/`);
  const dayOrNight = (day) => soon(cv, (d) => {
    const c = document.querySelector('[data-behind]');
    const [red, , , solid] = c.getContext('2d').getImageData(4, 4, 1, 1).data;
    return solid === 255 && (d ? red > 200 : red < 60);
  }, day);
  const turn = (theme) => cv.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
  await turn('light');
  await cv.waitForTimeout(500);
  await turn('dark');
  const outline = () => cv.locator('[data-booth] .mii-figure').isVisible();
  check("a Mii's outline stands in the booth while it loads", await outline());
  letIn();
  await cv.waitForSelector('[data-snap]:not([disabled])');
  check('and goes once it has', !(await outline()));
  check("the booth's plaza is dark at night", await dayOrNight(false));
  await turn('light');
  check('and light by day', await dayOrNight(true));
  await cv.close();
}
for (let i = 0; i < 40 && (await page.locator('[data-submit]').isDisabled()); i++) {
  await page.waitForTimeout(250);
  await line(20);
}
await page.click('[data-submit]');
await page.click('[data-keep-drawing]');
release();
// Time for it to load behind the shut popup.
await page.waitForTimeout(3000);
await page.click('[data-submit]');
check('a Mii that loaded while the popup was shut is shown', await soon(page, () => {
  const c = document.querySelector('[data-mii-canvas]');
  return c.clientWidth > 0 && c.width >= c.clientWidth;
}));

// The gallery's viewer.
await page.route('**/api/gallery/**', (route) => (route.request().url().endsWith('.json') ? route.fulfill({ json: { photos: [] } }) : route.abort()));
await page.goto(`${BASE}/gallery/game-photography/`);
await page.evaluate(() => document.querySelector('dialog.viewer, [data-viewer]').showModal());
await page.keyboard.press('b');
await page.waitForTimeout(600);
check('B closes a photo and stays in its album', page.url().endsWith('/gallery/game-photography/') && !(await page.evaluate(() => !!document.querySelector('dialog[open]'))));

// The back button scrolls away, drops into the corner on the way up and slides home at the top.
for (const width of [390, 1100]) {
  const read = await browser.newPage({ viewport: { width, height: 760 } });
  await read.goto(`${BASE}/care/`);
  const dock = () => read.evaluate(() => document.querySelector('.back-btn').dataset.dock ?? 'home');
  const to = async (y) => {
    // Three frames, however slow the machine: the page notices a scroll on the frame after it.
    await read.evaluate(async (y) => {
      scrollTo(0, y);
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
    }, y);
    await read.waitForTimeout(100);
    return dock();
  };
  const seen = [];
  for (const y of [400, 380, 500, 480, 25]) seen.push(await to(y));
  check(`${width}px: the back button follows the scroll (${seen})`, seen.join() === 'home,here,away,here,home');
  await to(400);
  await to(380);
  await read.waitForTimeout(500);
  await read.click('.back-btn');
  check(`${width}px: and works from the corner`, await soon(read, () => location.pathname === '/apps/'));
  await read.close();
}

// A swipe turns the page; two fingers are for zooming.
const album = await browser.newPage();
await album.route('**/api/gallery/**', (route) => (route.request().url().endsWith('.json') ? route.fulfill({ json: { photos: ['a', 'b', 'c'].map((id) => ({ id, r: 1.5, d: '2026-01-01' })) } }) : route.abort()));
await album.goto(`${BASE}/gallery/game-photography/`);
await album.click('[data-i="0"]');
const touched = (...fingers) => album.evaluate((fingers) => {
  const el = document.querySelector('dialog[open]');
  const at = (x, identifier) => new Touch({ identifier, target: el, clientX: x, clientY: 200 });
  fingers.forEach(([x], i) => el.dispatchEvent(new TouchEvent('touchstart', { touches: fingers.slice(0, i + 1).map(([x0], j) => at(x0, j)), changedTouches: [at(x, i)] })));
  fingers.forEach(([, x], i) => el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [at(x, i)] })));
  return document.querySelector('[data-vn]').textContent;
}, fingers);
check('two fingers on a photo leave it there', (await touched([150, 50], [250, 180])) === '1 / 3');
check('a swipe turns to the next', (await touched([250, 100])) === '2 / 3');
await album.close();

// One album that can't be fetched, among others that can.
const broken = await browser.newPage();
await broken.route('**/api/gallery/**', (route) => (route.request().url().includes('game-photography') ? route.fulfill({ status: 502 }) : route.fulfill({ json: { photos: [] } })));
await broken.goto(`${BASE}/gallery/`);
await broken.waitForFunction(() => document.querySelector('[data-bar-text]').textContent.includes('albums and'), null, { timeout: 5000 }).catch(() => {});
check("an album that fails doesn't look as if it's still loading", (await broken.locator('.album').count()) > 1 && (await broken.locator('.cell.skel').count()) === 0);
await broken.close();

// Right Card, Shelf Care and Clean Slate: one console at a time (scripts/pick-card.ts).
for (const path of ['/cards/', '/care/', '/wipe/']) {
  await page.goto(`${BASE}${path}`);
  await page.locator('[data-picks] button:not([aria-hidden])').nth(2).click();
  const shown = await page.$$eval('.tool-card:not([hidden], .any) h2', (all) => all.map((h) => h.textContent));
  const pressed = await page.locator('[data-picks] button:not([aria-hidden])[aria-pressed="true"]').allTextContents();
  check(`${path} shows the console picked, alone`, shown.length === 1 && shown.join() === pressed.join());
  await page.reload();
  check('and again from its address', (await page.$$eval('.tool-card:not([hidden], .any) h2', (all) => all.map((h) => h.textContent))).join() === shown.join());
}

// Shelf Care keeps it short until More is pressed, from the keyboard too.
await page.goto(`${BASE}/care/#switch`);
const more = page.locator('.tool-card:not([hidden], .any) details').first();
const rest = more.locator('ul');
check('Shelf Care starts short', !(await rest.isVisible()));
await more.locator('summary').press('Enter');
check('and More opens the rest', await rest.isVisible());
check('with the card for any console under it', await page.locator('.any').isVisible());
await page.goto(`${BASE}/wipe/`);

// Clean Slate numbers what to do, not what to know (ConsoleAdvice's `note`).
const heads = await page.$$eval('.tool-card:not([hidden], .any) h3', (all) => all.map((h) => h.textContent.trim()));
const numbered = heads.map((h) => h.match(/^(\d+)\. /)?.[1]).filter(Boolean);
check('Clean Slate counts its steps from 1, leaving out the notes', numbered.length > 1 && numbered.every((n, i) => +n === i + 1) && !/^\d/.test(heads[0]));

// The quick search: what people type, and what should come first.
await page.goto(`${BASE}/about/`);
await page.keyboard.press('Control+k');
for (const [typed, first] of [
  ['how do I sell my PS4', '/wipe/'],
  ['red ring', '/wrong/'],
  ['RROD', '/wrong/'],
  ['what’s wrong?', '/wrong/'],
  ['buyers check', '/checker/'],
  ["PS3 won't turn on", '/wrong/'],
  ['doodls', '/apps/doodles/'],
  ['WUP-012', '/parts/'],
  ['wi-fi', '/which/'],
  // Only in the text of a page.
  ['jellyfin', '/projects/home-server/'],
  ['einstein', '/booth/'],
  ['AGS-101', '/which/'],
]) {
  await page.fill('[data-search-input]', typed);
  const hit = page.locator('[data-search-list] a').first();
  await hit.waitFor({ timeout: 5000 }).catch(() => {});
  check(`"${typed}" finds ${first}`, (await hit.count()) === 1 && (await hit.getAttribute('href')) === first);
}
await page.fill('[data-search-input]', '');

// The console picked goes along to the next tool, whatever each one calls it.
await page.goto(`${BASE}/wipe/`);
const onShow = '.consoles button[aria-pressed="true"]:not([aria-hidden])';
await page.locator('.consoles button:not([aria-hidden])', { hasText: /^Xbox One and/ }).click();
for (const [tool, name] of [
  ['/care/', 'Xbox One and Series X and S'],
  ['/cards/', 'Xbox One'],
  ['/wrong/', 'Xbox One and Series'],
  ['/which/', 'Xbox One'],
  ['/care/', 'Xbox One and Series X and S'],
]) {
  await page.locator(`[data-more-tools] a[href^="${tool}"]`).click();
  await page.waitForURL((url) => url.pathname === tool);
  const kept = await page.waitForFunction(([sel, want]) => document.querySelector(sel)?.textContent.trim().startsWith(want), [onShow, name], { timeout: 5000 }).catch(() => null);
  check(`and on to ${tool}, still on ${name}`, kept !== null);
}
await page.locator('[data-more-tools] a[href^="/checker/"]').click();
await page.waitForURL((url) => url.pathname === '/checker/');
check("and on to Buyer's Check", (await page.waitForFunction(() => document.querySelector('[data-checker] select')?.value === 'Xbox One', null, { timeout: 5000 }).catch(() => null)) !== null);

await page.selectOption('[data-checker] select', 'SNES');
await page.locator('[data-more-tools] a[href^="/wipe/"]').click();
await page.waitForURL((url) => url.pathname === '/wipe/');
await page.locator('[data-more-tools] a[href^="/care/"]').click();
const snes = await page.waitForFunction((sel) => location.pathname === '/care/' && document.querySelector(sel)?.textContent.trim() === 'SNES', onShow, { timeout: 5000 }).catch(() => null);
check("a console one tool doesn't have is kept for the next", snes !== null);
const offered = () => page.$eval('[data-more-tools]', (nav) => [nav.querySelector('h2').textContent, ...[...nav.querySelectorAll('a')].filter((a) => a.checkVisibility()).map((a) => a.getAttribute('href').split('#')[0])].join(' '));
check('it is named, and tools without it are not offered', (await offered()) === 'More for your SNES /checker/ /parts/ /wrong/ /wipe/', await offered());
await page.locator('[data-more-tools] a[href^="/parts/"]').click();
await page.waitForFunction(() => location.pathname === '/parts/' && document.querySelector('[data-number]')?.value, null, { timeout: 5000 }).catch(() => {});
await page.waitForTimeout(100);
check('Lost Parts opens on it', (await page.locator('[data-answer]').textContent()) === '4 parts for that console.' && (await offered()).startsWith('More for your Super Nintendo /checker/'), await offered());
await page.fill('[data-number]', 'RVL-002');
check('until something else is typed', (await offered()).startsWith('More for your consoles') && !new URL(page.url()).hash, await offered());
await page.goto(`${BASE}/care/`);
const every = await offered();
check('with no console picked, every tool is offered', every.startsWith('More for your consoles') && every.split('/').length === 13, every);
await page.locator('.consoles button:not([aria-hidden])', { hasText: /^Game Gear$/ }).click();
check('and picking one narrows them', (await offered()).startsWith('More for your Game Gear') && !(await offered()).includes('/parts/'), await offered());
await page.goto(`${BASE}/wipe/#older-consoles`);
check('Older consoles keeps every tool', (await offered()).startsWith('More for your consoles') && (await offered()).split('/').length === 13, await offered());
await page.goto(`${BASE}/wrong/#gc`);
await page.fill('[data-code]', '8015');
await page.locator('[data-more-tools] a[href^="/cards/"]').click();
const cube = await page.waitForFunction((sel) => location.pathname === '/cards/' && document.querySelector(sel)?.textContent.trim() === 'GameCube', onShow, { timeout: 5000 }).catch(() => null);
check('and so is one picked before a code was typed', cube !== null);

await page.goto(`${BASE}/wrong/#switch`);
await page.locator('[data-code]').pressSequentially('102-2802');
check('half a code leaves the console picked alone', new URL(page.url()).hash === '#switch');
await page.fill('[data-code]', 'E74');
await page.locator('[data-more-tools] a[href^="/wipe/"]').click();
check("a code only one console has takes that console along", (await page.waitForFunction((sel) => location.pathname === '/wipe/' && document.querySelector(sel)?.textContent.trim() === 'Xbox 360', onShow, { timeout: 5000 }).catch(() => null)) !== null);
await page.evaluate(() => (location.hash = '#ps4'));
check('a console changed in the address is the one shown', (await page.waitForFunction((sel) => document.querySelector(sel)?.textContent.trim() === 'PS4', onShow, { timeout: 5000 }).catch(() => null)) !== null);

// The consoles are one stop for the Tab key.
await page.goto(`${BASE}/wrong/#ps4`);
await page.focus('[data-code]');
await page.keyboard.press('Tab');
const at = () => page.evaluate(() => document.activeElement.textContent.trim());
const first = await at();
await page.keyboard.press('ArrowRight');
check('the arrows go along the consoles, from the one picked', first === 'PS4' && (await at()) === 'PS5', `${first}, ${await at()}`);
await page.keyboard.press('Tab');
check('and Tab goes on to what the console does', await page.evaluate(() => document.activeElement.matches('[data-console="ps4"] [data-sign]')));

// Buyer's Check in two tabs, then opened again.
const buyer = await browser.newContext();
const [one, two] = [await buyer.newPage(), await buyer.newPage()];
await one.goto(`${BASE}/checker/#ps4`);
await two.goto(`${BASE}/checker/#ps3`);
const tick = (tab) => tab.locator('[data-list]:not([hidden]) input').first().check();
await tick(one);
await two.waitForTimeout(500);
await tick(two);
await two.waitForTimeout(500);
await one.goto(`${BASE}/about/`);
await one.goto(`${BASE}/checker/`);
const ticks = await one.evaluate(() => JSON.parse(localStorage.getItem('checker')).ticks);
check('ticks made in two tabs are all kept', ticks.PS4.length === 1 && ticks.PS3.length === 1);
await one.locator('[data-more-tools] a[href^="/wipe/"]').click();
check('the console it remembers goes along too', await one.waitForURL((url) => url.pathname === '/wipe/' && url.hash === '#ps3', { timeout: 5000 }).then(() => true, () => false));

// Large text on a small screen.
await one.setViewportSize({ width: 320, height: 640 });
for (const path of ['/parts/', '/wipe/', '/wipe/#xbox-one', '/checker/', '/care/', '/cards/', '/which/', '/wrong/', '/cv/']) {
  await one.goto(`${BASE}${path}`);
  await one.addStyleTag({ content: 'html { font-size: 200% !important }' });
  const wide = await one.evaluate(() => document.documentElement.scrollWidth);
  check(`${path} fits a small screen with large text (${wide})`, wide <= 320);
}

// Between pages a phone fades the screen, never a picture of a whole long page (it came out stretched),
// and a tool arrives as its skeleton, which goes once it's ready.
await one.goto(`${BASE}/apps/`);
await one.evaluate(() => {
  const start = document.startViewTransition.bind(document);
  document.startViewTransition = (change) => {
    const move = start(change);
    move.ready.then(() => {
      window.faded = document.getAnimations().map((a) => a.effect?.pseudoElement).filter((p) => p?.startsWith('::view-transition'));
    });
    return move;
  };
  document.addEventListener('astro:after-swap', () => (window.arrived = !!document.querySelector('.tool[data-loading]') && document.querySelectorAll('.list > .tool-card').length > 5 && [...document.querySelectorAll('.list > .tool-card')].filter((c) => c.offsetHeight).length), { once: true });
});
await one.click('a[href="/care/"]');
const faded = await one.waitForFunction(() => window.faded, null, { timeout: 15000 }).then((h) => h.jsonValue(), () => []);
check(`a phone fades the screen, not the page (${faded.join()})`, faded.includes('::view-transition-new(root)') && !faded.some((p) => p.includes('(col')));
check('a tool arrives as its skeleton', (await one.evaluate(() => window.arrived)) === 1);
await one.goto(`${BASE}/wrong/#ps4`);
await one.locator('[data-sign]:visible').first().click();
// Noted at the click itself, which may scroll the link further into view first.
await one.evaluate(() => addEventListener('click', () => (window.left = scrollY), { capture: true, once: true }));
await one.locator('[data-more-tools] a').first().click();
await one.waitForURL((url) => url.pathname !== '/wrong/');
const left = await one.evaluate(() => window.left);
await one.waitForTimeout(600);
await one.goBack();
await one.waitForSelector('[data-wrong]:not([data-loading])');
await one.waitForTimeout(600);
const landed = await one.evaluate(() => scrollY);
check(`going back to an answer lands where it was left (${left}, ${landed})`, left > 300 && Math.abs(left - landed) < 5);
for (const path of ['/parts/', '/wipe/', '/checker/', '/care/', '/cards/', '/which/', '/wrong/']) {
  await one.goto(`${BASE}${path}`);
  check(`${path} has its skeleton go`, await one.waitForSelector('.tool:not([data-loading])', { timeout: 5000 }).then(() => true, () => false));
}
await buyer.close();

// Since your last visit: nothing on a first one, then what was added since, until it's opened.
{
  const context = await browser.newContext();
  const guest = await context.newPage();
  const marked = () => guest.$$eval('[data-badge]:not([hidden]), [data-new]:not([hidden])', (all) => all.map((el) => el.dataset.badge ?? el.dataset.new).join());
  const go = async (path) => {
    await guest.goto(`${BASE}${path}`);
    await guest.waitForFunction(() => localStorage.site_updates);
    await guest.waitForTimeout(400);
  };
  await go('/apps/');
  check('nothing is new on a first visit', (await marked()) === '');
  await guest.evaluate(() => {
    const state = JSON.parse(localStorage.site_updates);
    state.known = state.known.filter((path) => path !== '/care/');
    state.hash = 'before';
    localStorage.site_updates = JSON.stringify(state);
    sessionStorage.clear();
  });
  await go('/apps/');
  check('an app added since is marked, and only that one', (await marked()) === '/care/');
  await go('/care/');
  await guest.evaluate(() => sessionStorage.clear());
  await go('/apps/');
  check('opened, it is not new the next time', (await marked()) === '');
  await context.close();
}

// A filter is still on after a reload, and after opening something and coming back.
for (const [path, filter, item] of [
  ['/projects/', 'homebrew', '[data-proj-grid] li'],
  ['/timeline/', 'project', '[data-timeline-board] li'],
]) {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto(`${BASE}${path}`);
  const pill = page.locator(`[data-filter="${filter}"]`);
  await pill.click();
  const some = await page.locator(`${item}:visible`).count();
  const on = async () => (await pill.getAttribute('aria-pressed')) === 'true' && (await page.locator(`${item}:visible`).count()) === some;
  await page.reload();
  const reloaded = await on();
  // Near the end of the list, as filtering after Back must not shift it.
  const last = page.locator(`${item}:visible a`).last();
  await last.scrollIntoViewIfNeeded();
  const place = await page.evaluate(() => scrollY);
  await last.click();
  await page.waitForURL((url) => url.pathname !== path);
  await page.goBack();
  await page.waitForURL((url) => url.pathname === path);
  await page.waitForTimeout(600);
  check(`${path} keeps its filter`, some > 0 && some < (await page.locator(item).count()) && reloaded && (await on()));
  const back = await page.evaluate(() => scrollY);
  check(`${path} and your place in it (${place}, ${back})`, place > 0 && Math.abs(place - back) < 5);
}
await page.setViewportSize({ width: 1100, height: 760 });

// B held down goes back once, not all the way out of the site.
/** Follows a link to `path`, as a visitor would. */
const follow = async (on, path) => {
  await on.evaluate((href) => document.querySelector('main').appendChild(Object.assign(document.createElement('a'), { href })).click(), path);
  await on.waitForURL((url) => url.pathname === path.replace(/#.*/, ''));
};
await page.goto(`${BASE}/about/`);
await page.waitForTimeout(600);
for (const path of ['/projects/', '/credits/']) {
  await follow(page, path);
  await page.waitForTimeout(1000);
}
await page.keyboard.down('b');
await page.keyboard.down('b');
await page.keyboard.down('b');
await page.keyboard.up('b');
await page.waitForTimeout(1200);
check('B held down goes back once', new URL(page.url()).pathname === '/projects/');

// Going back while the plaza zooms into a block stays back; the volume holds with nothing stored.
const start = await browser.newContext({ viewport: { width: 640, height: 520 } });
await start.addInitScript(() => Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('no', 'SecurityError'); } }));
const plaza = await start.newPage();
await plaza.goto(`${BASE}/about/`);
await plaza.waitForTimeout(600);
await follow(plaza, '/#0');
await plaza.waitForSelector('.plaza[data-state="live"]', { timeout: 60000 });
await plaza.$eval('[data-volume-input]', (i) => { i.value = '20'; i.dispatchEvent(new Event('input')); });
await plaza.evaluate(() => document.querySelector('.plaza-links a[href="/apps/"]').click());
await plaza.waitForSelector('.plaza[data-leaving]', { timeout: 5000 }).catch(() => {});
await plaza.goBack();
await plaza.waitForTimeout(4000);
check(`Back during the zoom into a block wins (${plaza.url()})`, new URL(plaza.url()).pathname === '/about/');
await follow(plaza, '/#0');
check('the volume holds on the way back, with nothing stored', await soon(plaza, () => document.querySelector('[data-volume-input]')?.value === '20'));
// To an earlier visit to the plaza itself, the zoom carries on rather than sticking halfway.
await plaza.waitForSelector('.plaza[data-state="live"]:not([data-leaving])', { timeout: 60000 });
await plaza.evaluate(() => document.querySelector('.plaza-links a[href="/apps/"]').click());
await plaza.waitForSelector('.plaza[data-leaving]', { timeout: 5000 }).catch(() => {});
await plaza.evaluate(() => document.dispatchEvent(Object.assign(new Event('astro:before-preparation'), { to: new URL('/', location.href) })));
check("a jump to the plaza itself doesn't stick the zoom", await plaza.waitForURL((url) => url.pathname === '/apps/', { timeout: 15000 }).then(() => true, () => false));
await start.close();

// The 404 page.
const meant = () => document.querySelectorAll('[data-meant]:not([hidden]) a').length > 0;
await page.goto(`${BASE}/projcts/`);
check('a misspelt address gets suggestions', await soon(page, meant));
await page.click('[data-meant] a');
await soon(page, () => location.pathname !== '/projcts/' && !document.querySelector('[data-not-found]'));
await page.goBack();
check('and still does on coming back', await soon(page, meant));

// The search.
await page.goto(`${BASE}/about/`);
await page.keyboard.press('Control+k');
await page.keyboard.type('about');
check('the search points at its first result', await soon(page, () => document.activeElement.getAttribute('aria-activedescendant') === 'search-opt-0'));
await page.keyboard.type('zzzz');
check('and at nothing once there are none', await soon(page, () => !document.activeElement.hasAttribute('aria-activedescendant')));

// The Mii Studio's picker.
await page.goto(`${BASE}/mii/`);
await page.waitForFunction(() => !document.querySelector('[data-mii]').hasAttribute('data-loading'), null, { timeout: 60000 });
await page.click('[data-pick]');
await page.keyboard.press('Escape');
check('Escape closes the plaza Miis, back to their button', await page.evaluate(() => document.querySelector('[data-pick-panel]').hidden && document.activeElement.matches('[data-pick]')));

// The plaza, dropped by the graphics card and given back. Frozen in Photo Mode, it must look the same.
await page.goto(`${BASE}/photo/`);
await page.waitForSelector('.plaza[data-state="live"]', { timeout: 60000 });
await page.waitForTimeout(3000);
await page.keyboard.press('f');
const clip = { x: 200, y: 60, width: 700, height: 500 };
const see = async () => (await page.screenshot({ clip })).toString('base64');
/** The picture once it has stopped changing: heads are still being made for a while after the freeze. */
const still = async () => {
  let last = await see();
  for (let same = 0, tries = 0; tries < 60; tries++) {
    await page.waitForTimeout(700);
    const now = await see();
    same = now === last ? same + 1 : 0;
    if (same === 3) return now;
    last = now;
  }
  return last;
};
const before = await still();
await page.evaluate(async () => {
  const lose = document.querySelector('.plaza canvas').getContext('webgl2').getExtension('WEBGL_lose_context');
  lose.loseContext();
  await new Promise((done) => setTimeout(done, 300));
  lose.restoreContext();
});
/** How much of the picture changed, in thousandths: a few, as far-off heads are drawn again. */
const changed = await page.evaluate(
  async (shots) => {
    const [a, b] = await Promise.all(
      shots.map(async (src) => {
        const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${src}`)).blob());
        const c = new OffscreenCanvas(bmp.width, bmp.height).getContext('2d');
        c.drawImage(bmp, 0, 0);
        return c.getImageData(0, 0, bmp.width, bmp.height).data;
      }),
    );
    let n = 0;
    for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++;
    return (n * 4000) / a.length;
  },
  [before, await still()],
);
check(`the Miis get their faces back (${changed.toFixed(2)} in 1,000 changed)`, changed < 15);

await browser.close();
server.close();
console.log(failed ? `\n${failed} failed` : '\nAll passed');
process.exit(failed ? 1 : 0);
