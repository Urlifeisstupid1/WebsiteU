// Checks the doodle review page's own buttons in a browser: approving and rejecting one or several,
// Undo, and that what's done reaches the server only once the Undo has run out (or at once when
// something else is done, or the page is left). The built page is served from dist/ here, with a
// stand-in for the review API (worker/doodles.js) that keeps a few made-up doodles in memory and
// writes down what the page sends. Nothing real is touched. Run `pnpm build` first, then
// `pnpm test:review`. Needs Playwright with Chromium, as `pnpm test:miis` does.
//
// The Worker's side of the review (only Coburn gets in) is checked by `pnpm test:doodles`.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { decodeMii, encodeMii, lookOnly } from '../src/components/mii/data.ts';

// Needs Playwright with Chromium, as scripts/test-miis.mjs does.
const { chromium } = createRequire(import.meta.url)('playwright');

const PORT = Number(process.env.PORT) || 8797;
const BASE = `http://localhost:${PORT}`;
const DIST = new URL('../dist/', import.meta.url).pathname;
const API = '/apps/doodles/review/api/';
const UNDO_FOR = 5000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
/** A 1 by 1 PNG, for the doodles' pictures. */
const DOT = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');

let failed = 0;
function check(what, ok, detail = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok || !detail ? '' : `: ${detail}`}`);
  if (!ok) failed++;
}

/** The stand-in's doodles, and every action the page sent, in order. */
let doodles = [];
let sent = [];
/** Doodles whose action the stand-in turns down, to see the page put them back. */
let refuse = new Set();
/** A suggested Mii: Coburn's look, as the Mii Studio would send it. */
const MII = encodeMii(lookOnly(decodeMii((await readFile(new URL('../dist/mii/index.html', import.meta.url), 'utf8')).match(/data-initial="([^"]+)"/)[1])));
let mii = null;
function reset() {
  mii = { id: 'm1', created: Math.floor(Date.now() / 1000) - 50, mii: MII, status: 'pending' };
  const t = Math.floor(Date.now() / 1000);
  doodles = [
    { id: 'd1', created: t - 400, feeling: 'happy', status: 'pending' },
    { id: 'd2', created: t - 300, feeling: 'like', status: 'pending' },
    { id: 'd3', created: t - 200, feeling: 'puzzled', status: 'pending' },
    { id: 'd4', created: t - 100, feeling: 'normal', status: 'pending' },
    { id: 'a1', created: t - 9000, decided: t - 8000, feeling: 'happy', status: 'approved' },
  ];
  sent = [];
  refuse = new Set();
}

/** A second Mii that can't be drawn, and the Mii drawing parts gone missing, for the tests that want them. */
let broken = false;
let noKit = false;
/** Doodles whose picture won't load, and how long the lists take to arrive once read. */
let noPicture = new Set();
let slow = 0;
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, BASE).pathname);
  if (noKit && path.startsWith('/ffl/')) return res.writeHead(404).end();
  // Suggested Miis (worker/miis.js): one waiting.
  if (path.startsWith(`${API}miis/`)) {
    const rest = path.slice(API.length + 5);
    if (req.method === 'POST') {
      sent.push(`miis/${rest.replace('/', ' ')}`);
      if (mii) mii.status = rest.endsWith('approve') ? 'approved' : 'gone';
      return res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}');
    }
    const list = mii?.status === rest ? [mii] : [];
    if (broken && rest === 'pending') list.unshift({ id: 'm0', created: 1, mii: 'not a Mii' });
    return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(list));
  }
  if (path.startsWith(API)) {
    const rest = path.slice(API.length);
    if (req.method === 'GET' && (rest === 'pending' || rest === 'approved')) {
      const list = doodles.filter((d) => d.status === rest).map(({ status, ...d }) => d);
      if (slow) await wait(slow);
      return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(list));
    }
    if (noPicture.has(rest.slice(0, -4))) return res.writeHead(500).end();
    if (req.method === 'GET' && rest.endsWith('.png')) return res.writeHead(200, { 'Content-Type': 'image/png' }).end(DOT);
    const act = /^([\w-]+)\/(approve|reject|remove)$/.exec(rest);
    if (act && req.method === 'POST') {
      const [, id, what] = act;
      sent.push(`${id} ${what}`);
      if (refuse.has(id)) return res.writeHead(500).end();
      if (what !== 'remove' && doodles.find((d) => d.id === id)?.status !== 'pending') return res.writeHead(409).end();
      if (what === 'remove') doodles = doodles.filter((d) => d.id !== id);
      else for (const d of doodles) if (d.id === id) Object.assign(d, { status: what === 'approve' ? 'approved' : 'rejected', decided: Math.floor(Date.now() / 1000) });
      return res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}');
    }
    return res.writeHead(404).end();
  }
  // Everything else from the built site, as the Worker's files would be.
  let file = normalize(join(DIST, path));
  if (!file.startsWith(DIST)) return res.writeHead(403).end();
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(PORT, r));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  const errors = [];
  // With the drawing parts taken away, emscripten also throws its own complaint.
  page.on('pageerror', (e) => noKit || errors.push(e.message));
  const ids = (status) => page.$$eval(`[data-list="${status}"] .rv-card:not(.is-gone):not(.is-approved)`, (cards) => cards.map((c) => c.dataset.id));
  const count = (status) => page.textContent(`[data-count="${status}"]`);
  const toast = () => page.$eval('[data-toast]', (t) => (t.hidden ? '' : t.querySelector('[data-toast-text]').textContent));
  const button = (id, action) => page.click(`.rv-card[data-id="${id}"] [data-action="${action}"]`);
  const open = async () => {
    reset();
    await page.goto(BASE + '/apps/doodles/review/');
    await page.waitForSelector('.rv-card[data-id="d1"]');
    await wait(400);
  };

  // It loads what's waiting, oldest first, and what's approved.
  await open();
  check('the waiting doodles load, oldest first', (await ids('pending')).join() === 'd1,d2,d3,d4', (await ids('pending')).join());
  check('the counts show 4 waiting and 1 approved', (await count('pending')) === '4' && (await count('approved')) === '1');
  check('the tab title shows how many are waiting, Miis too', (await page.title()) === '(5) Review doodles', await page.title());

  // One approved: it moves over at once, but reaches the server only once the Undo runs out.
  await button('d1', 'approve');
  await wait(400);
  check('an approved doodle leaves the waiting list', !(await ids('pending')).includes('d1'));
  check('and counts as approved straight away', (await count('approved')) === '2', await count('approved'));
  check('Undo is offered', (await toast()) === 'Doodle approved.', await toast());
  check('nothing is sent while Undo is offered', sent.length === 0, sent.join());
  await wait(UNDO_FOR + 600);
  check('it is sent once the Undo runs out', sent.join() === 'd1 approve', sent.join());
  check('and the Undo goes', (await toast()) === '');

  // Undone: it's back where it was, and nothing is sent.
  await open();
  await button('d2', 'reject');
  await wait(300);
  await page.click('[data-undo]');
  await wait(400);
  check('Undo puts it back in its place', (await ids('pending')).join() === 'd1,d2,d3,d4', (await ids('pending')).join());
  await wait(UNDO_FOR + 600);
  check('and nothing is sent', sent.length === 0, sent.join());

  // Z undoes too, and the A key approves the first one waiting.
  await open();
  await page.keyboard.press('a');
  await wait(400);
  check('the A key approves the first one waiting', !(await ids('pending')).includes('d1') && (await toast()) === 'Doodle approved.');
  await page.keyboard.press('z');
  await wait(400);
  check('the Z key undoes it', (await ids('pending')).join() === 'd1,d2,d3,d4' && (await count('approved')) === '1', (await ids('pending')).join());

  // Several at once.
  await open();
  check('the bar for several is hidden with none ticked', await page.$eval('[data-bar]', (b) => b.hidden));
  await page.check('.rv-card[data-id="d2"] .rv-pick input');
  await page.check('.rv-card[data-id="d3"] .rv-pick input');
  check('ticking two shows the bar', (await page.textContent('[data-picked]')) === '2 selected', await page.textContent('[data-picked]'));
  const labels = await page.$$eval('[data-bar-actions] button', (b) => b.map((x) => x.textContent.trim()));
  check('with Reject 2 and Approve 2', labels.join() === 'Reject 2,Approve 2', labels.join());
  await page.click('[data-all]');
  check('Select all ticks them all', (await page.textContent('[data-picked]')) === '4 selected' && (await page.textContent('[data-all]')) === 'Clear');
  await page.click('[data-all]');
  check('and Clear unticks them', await page.$eval('[data-bar]', (b) => b.hidden));
  await page.check('.rv-card[data-id="d2"] .rv-pick input');
  await page.check('.rv-card[data-id="d3"] .rv-pick input');
  await page.click('[data-bar-actions] button:has-text("Approve 2")');
  await wait(400);
  check('Approve 2 approves both', (await ids('pending')).join() === 'd1,d4' && (await count('approved')) === '3', (await ids('pending')).join());
  check('with one Undo for both', (await toast()) === '2 doodles approved.', await toast());
  check('and the bar goes', await page.$eval('[data-bar]', (b) => b.hidden));

  // Something else done sends what was held at once.
  await button('d1', 'reject');
  await wait(400);
  check('a new action sends the one before at once', sent.sort().join() === 'd2 approve,d3 approve', sent.join());
  check('and offers Undo for the new one', (await toast()) === 'Doodle rejected.', await toast());

  // Leaving the page sends what's held rather than dropping it.
  await page.goto(BASE + '/privacy/');
  await wait(800);
  check('leaving the page sends what was held', sent.includes('d1 reject'), sent.join());

  // Approved ones can be taken down, several at once too.
  await open();
  await page.click('[data-show="approved"]');
  await page.check('.rv-card[data-id="a1"] .rv-pick input');
  const down = await page.$$eval('[data-bar-actions] button', (b) => b.map((x) => x.textContent.trim()));
  check('approved ones offer Take down', down.join() === 'Take down 1', down.join());
  await page.click('[data-bar-actions] button');
  await wait(UNDO_FOR + 600);
  check('and are taken down once the Undo runs out', sent.join() === 'a1 remove' && (await count('approved')) === '0', sent.join());

  // A suggested Mii: drawn in 3D, approved and taken down with the same buttons.
  await open();
  await page.click('[data-show="miis/pending"]');
  await page.waitForFunction(() => document.querySelector('[data-list="miis/pending"] img')?.src.startsWith('data:image/png'), null, { timeout: 60_000 }).catch(() => {});
  // A blank picture of this size is about 5,000 characters.
  check('a suggested Mii is drawn', ((await page.getAttribute('[data-list="miis/pending"] img', 'src'))?.length ?? 0) > 20000);
  check('with its face close up', ((await page.getAttribute('[data-list="miis/pending"] .rv-closeup', 'src'))?.length ?? 0) > 5000);
  check('one that looks like a plaza Mii says so', /^Same as \S/.test((await page.textContent('[data-list="miis/pending"] .rv-feeling')) ?? ''));
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/review-miis.png`, fullPage: true });
  await page.keyboard.press('a');
  await wait(400);
  check('the A key approves it', (await count('miis/pending')) === '0' && (await count('miis/approved')) === '1' && (await toast()) === 'Mii approved.', await toast());
  await page.keyboard.press('z');
  await wait(400);
  check('and Undo puts it back', (await count('miis/pending')) === '1' && (await count('miis/approved')) === '0');
  await button('miis/m1', 'approve');
  await wait(UNDO_FOR + 600);
  check('it is sent to the Miis’ address', sent.join() === 'miis/m1 approve', sent.join());
  await page.click('[data-show="miis/approved"]');
  await button('miis/m1', 'remove');
  await wait(UNDO_FOR + 600);
  check('and it can be taken down', sent.at(-1) === 'miis/m1 remove' && (await count('miis/approved')) === '0', sent.join());

  // Nothing is approved unseen: not by its button, the A key or Approve several.
  const approveOf = (id) => `.rv-card[data-id="${id}"] [data-action="approve"]`;
  const note = async () => (await page.textContent('[data-note]')) ?? '';
  const ready = (id) => page.waitForSelector(`${approveOf(id)}:not([disabled])`, { timeout: 60_000 });
  broken = true;
  await open();
  await page.click('[data-show="miis/pending"]');
  await ready('miis/m1');
  check('one with no picture can’t be approved', await page.isDisabled(approveOf('miis/m0')));
  await page.check('.rv-card[data-id="miis/m0"] .rv-pick input');
  await page.check('.rv-card[data-id="miis/m1"] .rv-pick input');
  await page.click('[data-bar-actions] button:has-text("Approve 2")');
  check('Approve 2 leaves it out and says so', (await note()).includes('Skipped 1') && (await count('miis/pending')) === '1', await note());
  await page.click('[data-undo]');
  await wait(400);
  await ready('miis/m1');
  await page.keyboard.press('a');
  await wait(400);
  check('so does the A key, taking the next', (await note()).includes('Skipped 1') && (await count('miis/approved')) === '1', await note());
  await page.keyboard.press('a');
  await wait(400);
  check('and pressing again approves nothing', (await ids('miis/pending')).join() === 'miis/m0');
  await button('miis/m0', 'reject');
  await wait(UNDO_FOR + 600);
  check('but it can be rejected', sent.includes('miis/m0 reject') && !sent.includes('miis/m0 approve'), sent.join());
  broken = false;

  noKit = true;
  await open();
  await page.click('[data-show="miis/pending"]');
  await page.waitForFunction(() => document.querySelector('[data-note]').textContent.includes('didn’t load'), null, { timeout: 60_000 }).catch(() => {});
  check('if the drawing parts don’t load, the page says so', (await note()).includes('didn’t load'), await note());
  check('and Approve stays off, Reject on', (await page.isDisabled(approveOf('miis/m1'))) && (await page.isEnabled('.rv-card[data-id="miis/m1"] [data-action="reject"]')));
  noKit = false;

  // A doodle isn't approved unseen either.
  noPicture = new Set(['d1']);
  await open();
  check('a doodle with no picture can’t be approved', await page.isDisabled(approveOf('d1')));
  await page.keyboard.press('a');
  await wait(400);
  check('the A key leaves it and says so', (await ids('pending')).join() === 'd1,d3,d4' && (await note()).includes('Skipped 1'), `${await ids('pending')} ${await note()}`);
  // Undone, or leaving would send it into the next test.
  await page.keyboard.press('z');
  noPicture = new Set();

  // A double click counts once, so Undo still undoes it.
  await open();
  await page.dblclick(approveOf('d1'));
  await wait(100);
  await page.keyboard.press('z');
  await wait(400);
  check('a double click can be undone', sent.length === 0 && (await ids('pending')).join() === 'd1,d2,d3,d4' && (await count('approved')) === '1', `${sent} ${await ids('pending')}`);

  // A held key decides one, not the whole queue.
  await page.keyboard.down('a');
  await page.keyboard.down('a');
  await page.keyboard.down('a');
  await page.keyboard.up('a');
  await wait(400);
  check('holding the A key approves one', (await ids('pending')).join() === 'd2,d3,d4', (await ids('pending')).join());
  await page.keyboard.press('z');

  // A list read before a decision was sent, but arriving after, doesn't bring it back.
  await open();
  await button('d1', 'reject');
  await wait(UNDO_FOR - 800);
  slow = 1500;
  await page.click('[data-refresh]');
  await wait(2200);
  check('a refresh doesn’t bring back what was just decided', sent.join() === 'd1 reject' && (await ids('pending')).join() === 'd2,d3,d4', `${sent} ${await ids('pending')}`);
  await wait(1500);
  slow = 0;

  // Rejected on another device: this page's older list can't overturn it.
  await open();
  doodles[0].status = 'rejected';
  await button('d1', 'approve');
  await wait(UNDO_FOR + 1000);
  check('one decided somewhere else stays decided, and it says so', (await count('approved')) === '1' && (await ids('pending')).join() === 'd2,d3,d4' && (await note()).includes('somewhere else'), `${await ids('pending')} ${await note()}`);

  // One the server turns down comes back, with a note.
  await open();
  refuse.add('d4');
  await button('d4', 'approve');
  await wait(UNDO_FOR + 800);
  check('one that doesn’t go through comes back', (await ids('pending')).includes('d4') && (await count('approved')) === '1', (await ids('pending')).join());
  check('with a note saying so', ((await page.textContent('[data-note]')) ?? '').includes('didn’t go through'), await page.textContent('[data-note]'));

  check('no errors on the page', errors.length === 0, errors.join(' | '));
} catch (err) {
  check('the run finished', false, err.message);
} finally {
  await browser.close();
  server.close();
}

console.log(failed ? `\n${failed} failed` : '\nAll passed');
process.exit(failed ? 1 : 0);
