// The Buyer's Check's "Copy for the seller" (/checker/) in a browser: the unticked checks of the
// chosen console are copied or shared, a refused clipboard shows the text, and with all ticked there
// is nothing to send. Run `pnpm build` first, then `pnpm test:checker`. Needs Playwright with
// Chromium, as `pnpm test:miis` does.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { ASK, CHECKS, EVERY, everyFor, sellerMessage } from '../src/data/checks.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const DIST = new URL('../dist/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname);
  try {
    const body = await readFile(join(DIST, path.endsWith('/') ? `${path}index.html` : path));
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? (path.endsWith('/') ? 'text/html' : 'application/octet-stream') }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, done));
const origin = `http://localhost:${server.address().port}`;
// An edited line must not silently lose its wording for the seller.
const lines = new Set([...EVERY, ...CHECKS.flatMap((c) => c.checks)]);
assert.deepEqual(Object.keys(ASK).filter((line) => !lines.has(line)), []);
assert.equal(sellerMessage('DSi or 3DS', [EVERY[0]]), 'Before I buy it, can we check these (3DS or DSi):\n- Could you send a photo of it switched on, taken today?');
assert.match(sellerMessage('Series X', []), /\(Xbox Series X\):$/);
console.log('ok   every rewording belongs to a real line');
for (const name of ['PS1', 'PS2', 'Xbox', 'GameCube', 'Wii', 'DS', 'Game Boy', 'Game Boy Advance', 'Nintendo 64', 'SNES', 'NES', 'Mega Drive', 'Saturn', 'Dreamcast']) {
  assert.ok(CHECKS.some((c) => c.name === name), name);
  assert.ok(!/account|banned/.test(everyFor(name).join()), `${name} has no accounts`);
}
assert.equal(everyFor('Game Boy').length, EVERY.length - 4, 'no region or power supply line for a Game Boy');
assert.equal(everyFor('PSP').length, EVERY.length - 1, 'no region line for a PSP, which still needs its power supply');
assert.deepEqual(everyFor('Wii U'), EVERY);

const browser = await chromium.launch();

// The Wii U's list with its first check of each kind ticked.
const wiiu = CHECKS.find((c) => c.name === 'Wii U').checks;
const all = [...EVERY, ...wiiu];
const left = [...EVERY.slice(1), ...wiiu.slice(1)];
const expected = ['Before I buy it, can we check these (Wii U):', ...left.map((c) => `- ${ASK[c] ?? c}`)].join('\n');

async function open(options, init) {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], ...options });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  if (init) await page.addInitScript(init);
  await page.goto(`${origin}/checker/`);
  const list = page.locator('[data-list="Wii U"]');
  const tick = async () => {
    // A tick on another console must not count.
    await page.locator('[data-list="PS1"] input').first().check();
    await page.selectOption('[data-console]', 'Wii U');
    await list.locator('input[value="' + EVERY[0].replaceAll('"', '\\"') + '"]').check();
    await list.locator('fieldset').nth(1).locator('input').first().check();
  };
  return { page, list, tick, errors, button: page.getByRole('button', { name: 'Copy for the seller' }), status: page.getByRole('status') };
}
const count = `2 of ${all.length} checked`;

try {
  {
    const { page, list, tick, button, status, errors } = await open({});
    await tick();
    await button.press('Enter');
    await status.filter({ hasText: 'Copied for the seller.' }).waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
    await status.filter({ hasText: count }).waitFor({ timeout: 6000 });
    console.log('ok   copies the unticked checks of the chosen console, then the count comes back');

    // Away and back through the router: the new page's button works, once.
    for (const href of ['/about/', '/checker/']) {
      await page.evaluate((href) => Object.assign(document.body.appendChild(document.createElement('a')), { href }).click(), href);
      await page.waitForURL(`**${href}`);
      await page.waitForTimeout(800);
    }
    await page.evaluate(() => navigator.clipboard.writeText(''));
    await button.click();
    await status.filter({ hasText: 'Copied for the seller.' }).waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
    console.log('ok   still works after a page swap');

    for (const box of await list.locator('input').all()) await box.check();
    assert.equal(await button.isDisabled(), true);
    await page.getByRole('button', { name: 'Start again' }).click();
    assert.equal(await button.isDisabled(), false);
    console.log('ok   all ticked disables it');

    // No accounts: the two account lines are left out of the list, the count and the message.
    await page.selectOption('[data-console]', 'PS2');
    const ps2 = [...everyFor('PS2'), ...CHECKS.find((c) => c.name === 'PS2').checks];
    assert.equal(await page.locator('[data-list="PS2"] input').count(), ps2.length);
    await status.filter({ hasText: `of ${ps2.length} checked` }).waitFor();
    await button.click();
    await status.filter({ hasText: 'Copied for the seller.' }).waitFor();
    assert.doesNotMatch(await page.evaluate(() => navigator.clipboard.readText()), /account|banned/);
    console.log('ok   no account lines where there are no accounts');
    assert.deepEqual(errors, []);
  }
  {
    const { page, tick, button, status, errors } = await open({}, () => {
      navigator.clipboard.writeText = () => Promise.reject(new DOMException('no', 'NotAllowedError'));
    });
    await tick();
    await button.click();
    await status.filter({ hasText: "Couldn't copy it." }).waitFor();
    const box = page.getByRole('textbox', { name: 'Message for the seller' });
    assert.equal(await box.inputValue(), expected);
    assert.equal(await box.evaluate((t) => t === document.activeElement && t.selectionStart === 0 && t.selectionEnd === t.value.length), true);
    await page.selectOption('[data-console]', 'PS2');
    assert.equal(await box.isHidden(), true);
    console.log('ok   a refused clipboard shows the text, selected');
    assert.deepEqual(errors, []);
  }
  {
    // A phone: the share sheet, which the person then closes.
    const { page, tick, button, status, errors } = await open({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } }, () => {
      navigator.share = (data) => {
        window.shared = data.text;
        return Promise.reject(new DOMException('closed', 'AbortError'));
      };
    });
    await tick();
    await page.evaluate(() => navigator.clipboard.writeText('untouched'));
    await button.tap();
    assert.equal(await page.evaluate(() => window.shared), expected);
    assert.equal(await status.textContent(), count);
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'untouched');
    console.log('ok   a phone shares it, and closing the sheet is not an error');
    assert.deepEqual(errors, []);
  }
} finally {
  await browser.close();
  server.close();
}
