// Checks Plaza Doodles' Worker (worker/doodles.js) end to end: starts the built site with
// `wrangler dev` on a fresh, empty local database (nothing real is touched), sends drawings the way
// the pages do, and checks what comes back. Run `pnpm build` first, then `pnpm test:doodles`.
//
// What it can't check is Coburn's own sign in: Cloudflare Access signs that, so here the review
// side is only checked to turn everyone else away.
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { network } from '../worker/doodles.js';

const PORT = Number(process.env.PORT) || 8799;
const BASE = `http://localhost:${PORT}`;
const store = mkdtempSync(join(tmpdir(), 'doodles-test-'));
let server = null;
let failed = 0;

function check(what, ok, detail = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok || !detail ? '' : `: ${detail}`}`);
  if (!ok) failed++;
}

async function start() {
  server = spawn('npx', ['wrangler', 'dev', '--local', '--port', String(PORT), '--persist-to', store], { stdio: 'ignore', detached: true });
  for (let i = 0; i < 60; i++) {
    try {
      await fetch(BASE + '/');
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error('wrangler dev did not start');
}

function stop() {
  if (server) process.kill(-server.pid);
  server = null;
}

/** Runs SQL on the test database, as the review page's buttons would change it. */
function sql(command) {
  const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'doodles', '--local', '--persist-to', store, '--json', '--command', command], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  return JSON.parse(out)[0].results;
}

/** A drawing as the pages send it: 320 by 120 pixels, one bit each, row by row. */
function ink(pixels = 40) {
  const bytes = new Uint8Array(4800);
  for (let i = 0; i < pixels; i++) bytes[(i * 37) >> 3] |= 128 >> ((i * 37) & 7);
  return Buffer.from(bytes).toString('base64');
}

const send = (body, headers = {}) =>
  fetch(BASE + '/api/doodles', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: BASE, ...headers }, body: JSON.stringify(body) });

// Who counts as one visitor: a whole IPv4 address, the first half of an IPv6 one.
check('an IPv4 address is one visitor', network('203.0.113.7') === '203.0.113.7');
check('one home’s IPv6 addresses are one visitor', network('2001:db8:1:2:aaaa:bbbb:cccc:dddd') === network('2001:0db8:1:2::9'));
check('a shortened IPv6 address is filled in first', network('2001:db8::1') === '2001:db8:0:0');
check('two homes’ IPv6 addresses are two visitors', network('2001:db8:1:2::1') !== network('2001:db8:1:3::1'));

try {
  await start();

  // The board starts with Nando's, put in once.
  let list = await (await fetch(BASE + '/api/doodles')).json();
  check('the board starts with the Nando’s doodle', list.some((d) => d.id === 'nandos'));
  const nandos = await fetch(BASE + '/api/doodles/nandos.png');
  check('its picture is a PNG', nandos.status === 200 && nandos.headers.get('Content-Type') === 'image/png');

  // Sending, and what's turned away.
  let res = await send({ ink: ink(), feeling: 'happy' });
  check('a drawing sends', res.status === 200 && (await res.json()).ok === true, String(res.status));

  res = await send({ ink: ink(0), feeling: 'happy' });
  check('a blank drawing is turned away', res.status === 400, String(res.status));
  res = await send({ ink: 'not a drawing', feeling: 'happy' });
  check('junk is turned away', res.status === 400, String(res.status));
  res = await send({ ink: 'A'.repeat(30000), feeling: 'happy' });
  check('one that’s too big is turned away', res.status === 413, String(res.status));
  res = await send({ ink: ink(), feeling: 'smug' });
  check('an unknown feeling is turned away', res.status === 400, String(res.status));
  res = await send({ ink: ink(), feeling: 'happy' }, { Origin: 'https://elsewhere.example' });
  check('another site can’t send', res.status === 403, String(res.status));
  res = await send({ ink: ink(), feeling: 'happy' }, { Origin: 'null' });
  check('a page with no origin can’t send', res.status === 403, String(res.status));
  res = await fetch(BASE + '/%E0%A4%A');
  check('a badly written address is not found', res.status === 404, String(res.status));

  // Three an hour: of three more sent at once, two go and the fourth in the hour doesn't.
  const codes = (await Promise.all(['like', 'puzzled', 'normal'].map((feeling) => send({ ink: ink(), feeling })))).map((r) => r.status).sort();
  check('the fourth in an hour waits, even sent at once', codes.join() === '200,200,429', codes.join());

  // Waiting drawings stay hidden.
  const waiting = sql("SELECT id FROM doodles WHERE status = 'pending'");
  check('three drawings are waiting', waiting.length === 3, String(waiting.length));
  list = await (await fetch(BASE + '/api/doodles')).json();
  check('none of them is on the board', !list.some((d) => waiting.some((w) => w.id === d.id)));
  res = await fetch(`${BASE}/api/doodles/${waiting[0].id}.png`);
  check('a waiting picture can’t be seen', res.status === 404, String(res.status));

  // The review side turns everyone else away.
  for (const path of ['pending', 'approved', `${waiting[0].id}.png`]) {
    res = await fetch(`${BASE}/apps/doodles/review/api/${path}`);
    check(`review ${path.endsWith('.png') ? 'picture' : path} is shut without a sign in`, res.status === 403, String(res.status));
  }
  res = await fetch(`${BASE}/apps/doodles/review/api/${waiting[0].id}/approve`, { method: 'POST', headers: { 'Cf-Access-Jwt-Assertion': 'e30.e30.e30' } });
  check('a made-up sign in can’t approve', res.status === 403, String(res.status));
  res = await fetch(`${BASE}/apps/doodles/review/api/${waiting[0].id}/approve`, { method: 'POST', headers: { Origin: 'https://elsewhere.example' } });
  check('another site can’t press the review’s buttons', res.status === 403 && /only be sent from/.test((await res.json()).error), String(res.status));
  res = await fetch(BASE + '/review', { redirect: 'manual' });
  check('/review leads to the review page', res.status === 302 && res.headers.get('Location')?.endsWith('/apps/doodles/review/'));

  // Approved (as the review page's button does), it shows.
  // Older doodles still have a Mii stored, which must stay out of the list.
  sql(`UPDATE doodles SET mii = 'a Mii', status = 'approved', decided = strftime('%s', 'now') WHERE id = '${waiting[0].id}'`);
  // The board is kept for a minute, so it can take that long to turn up.
  const listed = async () => (await (await fetch(BASE + '/api/doodles')).json()).some((d) => d.id === waiting[0].id);
  check('the board is kept for a minute', !(await listed()));
  let there = false;
  for (let i = 0; i < 70 && !there; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    there = await listed();
  }
  check('an approved drawing is on the board', there);
  check('without the Mii an older one has', !(await (await fetch(BASE + '/api/doodles')).text()).includes('a Mii'));
  res = await fetch(`${BASE}/api/doodles/${waiting[0].id}.png`);
  check('and its picture can be seen', res.status === 200);

  // Taken down, Nando's stays down, even after the Worker starts again.
  sql("DELETE FROM doodles WHERE id = 'nandos'");
  sql("INSERT INTO meta (key, value) VALUES ('salt:1', 'old'); INSERT INTO limits (key, count, until) VALUES ('day:old:1', 1, 1)");
  sql("UPDATE doodles SET mii = 'a Mii' WHERE id = (SELECT id FROM doodles LIMIT 1)");
  const kept = sql('SELECT COUNT(*) AS n, SUM(LENGTH(ink)) AS ink FROM doodles');
  stop();
  await start();
  await fetch(BASE + '/api/doodles');
  check('Nando’s doesn’t come back once taken down', sql("SELECT id FROM doodles WHERE id = 'nandos'").length === 0);
  check('an old drawing loses its Mii and nothing else', sql('SELECT id FROM doodles WHERE mii IS NOT NULL').length === 0 && JSON.stringify(sql('SELECT COUNT(*) AS n, SUM(LENGTH(ink)) AS ink FROM doodles')) === JSON.stringify(kept));
  check('an old day’s secret and counts are gone', sql("SELECT key FROM meta WHERE key LIKE 'salt:%'").length === 1 && sql("SELECT key FROM limits WHERE key = 'day:old:1'").length === 0);
} catch (err) {
  check('the run finished', false, err.message);
} finally {
  stop();
  rmSync(store, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} failed` : '\nAll passed');
process.exit(failed ? 1 : 0);
