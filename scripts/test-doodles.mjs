// Checks Plaza Doodles' Worker (worker/doodles.js) end to end: starts the built site with
// `wrangler dev` on a fresh, empty local database (nothing real is touched), sends drawings the way
// the pages do, and checks what comes back. Run `pnpm build` first, then `pnpm test:doodles`.
//
// What it can't check is Coburn's own sign in: Cloudflare Access signs that, so here the review
// side is only checked to turn everyone else away. The Matrix ping goes to a stand-in Matrix
// server here, with a made-up room and token, so no real message is sent.
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = 8799;
const BASE = `http://localhost:${PORT}`;
const MATRIX_PORT = 8798;
const ROOM = '!doodles:test.example';
const TOKEN = 'not-a-real-token';
/** What the stand-in Matrix server was sent. */
const pings = [];
const matrix = createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    pings.push({ method: req.method, path: req.url, auth: req.headers.authorization, body });
    res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"event_id":"$test"}');
  });
});
await new Promise((r) => matrix.listen(MATRIX_PORT, r));
const pinged = async (n) => {
  for (let i = 0; i < 20 && pings.length < n; i++) await new Promise((r) => setTimeout(r, 250));
  return pings.length;
};
const store = mkdtempSync(join(tmpdir(), 'doodles-test-'));
let server = null;
let failed = 0;

function check(what, ok, detail = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok || !detail ? '' : `: ${detail}`}`);
  if (!ok) failed++;
}

async function start() {
  const vars = [`MATRIX_HOMESERVER:http://localhost:${MATRIX_PORT}`, `MATRIX_ROOM:${ROOM}`, `MATRIX_TOKEN:${TOKEN}`].flatMap((v) => ['--var', v]);
  server = spawn('npx', ['wrangler', 'dev', '--local', '--port', String(PORT), '--persist-to', store, ...vars], { stdio: 'ignore', detached: true });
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

  // It pings Coburn on Matrix: into the room, signed in as the bot, with a link to the review page.
  check('a new drawing pings Matrix', (await pinged(1)) === 1, `${pings.length} pings`);
  const ping = pings[0] ?? {};
  check(
    'the ping goes to the room',
    ping.method === 'PUT' && new RegExp(`^/_matrix/client/v3/rooms/${encodeURIComponent(ROOM)}/send/m\\.room\\.message/doodles-\\d+$`).test(ping.path ?? ''),
    `${ping.method} ${ping.path}`,
  );
  check('the ping is signed in as the bot', ping.auth === `Bearer ${TOKEN}`);
  const message = JSON.parse(ping.body || '{}');
  check(
    'the ping says a doodle is waiting, with the review link',
    message.msgtype === 'm.text' && message.body === `A new doodle is waiting for you: ${BASE}/apps/doodles/review/`,
    message.body,
  );
  res = await send({ ink: ink(0), feeling: 'happy' });
  check('a blank drawing is turned away', res.status === 400, String(res.status));
  res = await send({ ink: 'not a drawing', feeling: 'happy' });
  check('junk is turned away', res.status === 400, String(res.status));
  res = await send({ ink: ink(), feeling: 'smug' });
  check('an unknown feeling is turned away', res.status === 400, String(res.status));
  res = await send({ ink: ink(), feeling: 'happy', mii: Buffer.alloc(96, 7).toString('base64') });
  check('a broken Mii is turned away', res.status === 400, String(res.status));
  res = await send({ ink: ink(), feeling: 'happy' }, { Origin: 'https://elsewhere.example' });
  check('another site can’t send', res.status === 403, String(res.status));
  res = await send({ ink: ink(), feeling: 'happy' }, { Origin: 'null' });
  check('a page with no origin can’t send', res.status === 403, String(res.status));
  res = await fetch(BASE + '/%E0%A4%A');
  check('a badly written address is not found', res.status === 404, String(res.status));

  // Three an hour: of three more sent at once, two go and the fourth in the hour doesn't.
  const codes = (await Promise.all(['like', 'puzzled', 'normal'].map((feeling) => send({ ink: ink(), feeling })))).map((r) => r.status).sort();
  check('the fourth in an hour waits, even sent at once', codes.join() === '200,200,429', codes.join());
  await pinged(2);
  check('more drawings within five minutes don’t ping again', pings.length === 1, `${pings.length} pings`);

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
  res = await fetch(BASE + '/review', { redirect: 'manual' });
  check('/review leads to the review page', res.status === 302 && res.headers.get('Location')?.endsWith('/apps/doodles/review/'));

  // Approved (as the review page's button does), it shows.
  sql(`UPDATE doodles SET status = 'approved', decided = strftime('%s', 'now') WHERE id = '${waiting[0].id}'`);
  list = await (await fetch(BASE + '/api/doodles')).json();
  check('an approved drawing is on the board', list.some((d) => d.id === waiting[0].id));
  res = await fetch(`${BASE}/api/doodles/${waiting[0].id}.png`);
  check('and its picture can be seen', res.status === 200);

  // Taken down, Nando's stays down, even after the Worker starts again.
  sql("DELETE FROM doodles WHERE id = 'nandos'");
  stop();
  await start();
  await fetch(BASE + '/api/doodles');
  check('Nando’s doesn’t come back once taken down', sql("SELECT id FROM doodles WHERE id = 'nandos'").length === 0);
} catch (err) {
  check('the run finished', false, err.message);
} finally {
  stop();
  matrix.close();
  rmSync(store, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} failed` : '\nAll passed');
process.exit(failed ? 1 : 0);
