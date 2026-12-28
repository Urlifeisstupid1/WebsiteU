// Photo Mode (/photo/) in a browser, judged by what's on screen: frozen, nothing moves until you fly,
// look or drag a Mii; a photo comes out sharp; and on a phone the stick, a drag and a pinch do the
// same. Run `pnpm build` first, then `pnpm test:photo`. Needs Playwright with Chromium, as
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
    const body = path === '/api/doodles' ? '[]' : await readFile(join(DIST, path.endsWith('/') ? `${path}index.html` : path));
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? (path.endsWith('/') ? 'text/html' : 'application/octet-stream') }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, done));
const URL_ = `http://localhost:${server.address().port}/photo/`;

let failed = 0;
const check = (what, ok) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) failed++;
};

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function open(options) {
  const page = await (await browser.newContext(options)).newPage();
  page.on('pageerror', (e) => check(`no errors (${e.message})`, false));
  // The Miis are held back until the controls have been looked at waiting.
  let letIn;
  const seen = new Promise((done) => (letIn = done));
  await page.route('**/FFLRes*', (route) => seen.then(() => route.continue()));
  await page.goto(URL_);
  await page.waitForSelector('.plaza[data-state="loading"]');
  const dock = async () => JSON.stringify(await page.locator('.dock').boundingBox());
  const waiting = await dock();
  check('your outline and the controls show while it loads, not yet pressable', (await page.locator('.hero .mii-figure').isVisible()) && waiting !== 'null' && (await page.locator('.dock[inert]').count()) === 1);
  letIn();
  await page.waitForSelector('.plaza[data-state="live"]', { timeout: 60000 });
  check('then the controls are ready in the same place', (await dock()) === waiting && !(await page.locator('.photo [inert]').count()));
  const { width, height } = page.viewportSize();
  // The middle of the scene, clear of the controls.
  const clip = { x: width * 0.2, y: 60, width: width * 0.6, height: height * 0.35 };
  const see = async () => (await page.screenshot({ clip })).toString('base64');
  /** Waits for the picture to hold still: the last faces can still be loading in as time stops. */
  const still = async () => {
    for (let i = 0, was = ''; i < 12; i++) {
      const now = await see();
      if (now === was) return;
      was = now;
      await page.waitForTimeout(1000);
    }
  };
  /** Whether doing `act` changes the picture, once it has settled. With no `act`, whether it moves by itself. */
  const changes = async (act) => {
    const before = await see();
    await act?.();
    // Looked at a few times: a slow machine can take a while to draw it.
    for (let i = 0; i < (act ? 12 : 4); i++) {
      await page.waitForTimeout(1200);
      if ((await see()) !== before) return true;
    }
    return false;
  };
  return { page, changes, still, width, height };
}

async function desktop() {
  const { page, changes, still, width, height } = await open({ viewport: { width: 640, height: 520 }, colorScheme: 'light' });
  const hold = async (key, ms = 500) => {
    await page.keyboard.down(key);
    await page.waitForTimeout(ms);
    // A slow machine can take longer than that over one frame, and the key counts only as frames are drawn.
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done)))));
    await page.keyboard.up(key);
  };
  check('everyone moves at first', await changes());
  await page.keyboard.press('f');
  await still();
  check('F freezes everyone', !(await changes()));
  for (const key of ['w', 'd', 'e', 'ArrowLeft']) {
    check(`${key} moves the camera while frozen`, await changes(() => hold(key)));
    // Back to the start each time, or a slow machine flies past everyone, where every way looks the same.
    await page.keyboard.press('r');
    await page.waitForTimeout(800);
    await still();
  }
  const miis = async () => (await page.screenshot({ clip: { x: 0, y: height * 0.4, width, height: height * 0.3 } })).toString('base64');
  const before = await miis();
  await page.waitForTimeout(500);
  const unmoved = (await miis()) === before;
  await page.keyboard.press('v');
  await page.waitForTimeout(1500);
  check('Smile turns everyone to the camera', unmoved && (await miis()) !== before);
  // Somewhere the pointer is over a Mii.
  let at = null;
  for (let y = height * 0.57; y < height * 0.72 && !at; y += 24)
    for (let x = width * 0.4; x < width * 0.8 && !at; x += 20) {
      await page.mouse.move(x, y);
      await page.waitForTimeout(130);
      if (await page.locator('.plaza[data-over="true"]').count()) at = [x, y];
    }
  check('a Mii is found under the pointer', !!at);
  const carried = await changes(async () => {
    await page.mouse.down();
    await page.mouse.move(at[0] + 40, at[1] - 120, { steps: 6 });
    await page.waitForTimeout(300);
    check('it is in hand', (await page.locator('.plaza[data-holding]').count()) === 1);
    const [spot, turned] = [await page.screenshot(), await hold('ArrowRight').then(() => page.screenshot())];
    check('the arrows turn the one in hand', !spot.equals(turned));
    await page.mouse.up();
  });
  check('dragging moves a frozen Mii', carried);
  check('it stays where it was put', !(await changes()));
  check('dragging the floor looks around', await changes(async () => {
    await page.mouse.move(30, 100);
    await page.mouse.down();
    await page.mouse.move(150, 130, { steps: 5 });
    await page.mouse.up();
  }));
  check('scrolling zooms', await changes(() => page.mouse.wheel(0, -300)));
  check('Blocks takes the blocks away', await changes(() => page.click('[data-blocks]')));
  await page.keyboard.press('c');
  check('a look changes the colours', await changes(() => page.click('[data-look="Mono"]')));
  await page.keyboard.press('p');
  await page.waitForSelector('[data-print]:not([hidden])', { timeout: 20000 });
  const { size, grey } = await page.$eval('[data-print] img', async (img) => {
    await img.decode();
    const c = document.createElement('canvas').getContext('2d');
    [c.canvas.width, c.canvas.height] = [90, 60];
    c.drawImage(img, 0, 0, 90, 60);
    const px = c.getImageData(0, 0, 90, 60).data;
    let grey = true;
    for (let i = 0; i < px.length; i += 4) grey &&= Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]) < 4 && px[i + 3] === 255;
    return { size: [img.naturalWidth, img.naturalHeight], grey };
  });
  check('the saved photo has the look too', grey);
  check('the photo is twice the screen', size[0] >= 1250 && size[1] >= 1040);
  const focused = () => page.evaluate(() => document.activeElement?.getAttributeNames().find((n) => n.startsWith('data-')));
  await page.focus('[data-close]');
  await page.keyboard.press('Escape');
  check('Escape shuts the photo and keeps the keyboard’s place', (await page.isHidden('[data-print]')) && (await focused()) === 'data-shoot');
  await page.keyboard.press('f');
  check('F starts time again', await changes());
}

async function phone() {
  const { page, changes, still, width, height } = await open({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, colorScheme: 'light' });
  await page.tap('[data-freeze]');
  await still();
  check('phone: Freeze time freezes', !(await changes()));
  const holding = () => page.locator('.plaza[data-holding]').count();
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
  const box = await page.locator('[data-stick]').boundingBox();
  const [sx, sy] = [box.x + box.width / 2, box.y + box.height / 2];
  check('phone: the stick flies', await changes(async () => {
    await touch('touchStart', [sx, sy]);
    await touch('touchMove', [sx, sy - 50]);
    await page.waitForTimeout(500);
    await touch('touchEnd');
  }));
  check('phone: letting go of it stops', !(await changes()));
  check('phone: a drag looks around', await changes(async () => {
    await touch('touchStart', [width / 2, 90]);
    await touch('touchMove', [width / 2 + 60, 110]);
    await touch('touchEnd');
  }));
  // Somewhere a finger resting picks up a Mii.
  await page.keyboard.press('r');
  await page.waitForTimeout(800);
  let on = null;
  for (let y = height * 0.5; y < height * 0.62 && !on; y += 20)
    for (let x = width * 0.35; x < width * 0.8 && !on; x += 30) {
      await touch('touchStart', [x, y]);
      await page.waitForTimeout(1800);
      if (await holding()) on = [x, y];
      else await touch('touchEnd');
    }
  check('phone: a finger resting on a Mii picks it up', !!on);
  await touch('touchStart', on, [60, 90]);
  await touch('touchMove', on, [160, 90]);
  await page.waitForTimeout(400);
  check('phone: a second finger doesn’t drop it', (await holding()) === 1);
  await touch('touchEnd');
  check('phone: a drag from a Mii looks around and leaves it be', await changes(async () => {
    // Sent together: waiting for each to be answered would rest the finger there long enough to pick it up.
    await Promise.all([touch('touchStart', on), ...[20, 60, 100].map((by) => touch('touchMove', [on[0] - by, on[1]]))]);
    await touch('touchMove', [on[0] - 130, on[1]]);
    await page.waitForTimeout(1800);
    check('phone: it isn’t picked up', (await holding()) === 0);
    await touch('touchEnd');
  }));
  check('phone: a pinch zooms', await changes(async () => {
    await touch('touchStart', [width / 2 - 30, 90], [width / 2 + 30, 90]);
    await touch('touchMove', [width / 2 - 110, 90], [width / 2 + 110, 90]);
    await touch('touchEnd');
  }));
  const zoomed = Number(await page.inputValue('[data-zoom]'));
  check('phone: and it zooms in', zoomed > 40);
  const fits = await page.$eval('.dock', (b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; });
  check('phone: the controls fit', fits && height > 0);
}

await Promise.all([desktop(), phone()]);
await browser.close();
server.close();
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
