// Checks the Miis people suggest for the plaza: what's kept of one (lookOnly, src/components/mii/data.ts)
// and the Worker (worker/miis.js), end to end, with `wrangler dev` on a fresh, empty local database,
// as test-doodles.mjs does (nothing real is touched). Run `pnpm build` first, then `pnpm test:miis-sent`.
//
// What it can't check is Coburn's own sign in (Cloudflare Access signs it), so the review side is
// checked to turn everyone else away, and then let in with a made-up Access team whose keys this
// script makes itself, served to the Worker in place of Cloudflare's (CERTS below).
import { spawn, execFileSync } from 'node:child_process';
import { generateKeyPairSync, sign } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checksumOk, decodeMii, encodeMii, lookOnly, miiDetails, miiInfo, withCopying } from '../src/components/mii/data.ts';

const PORT = Number(process.env.PORT) || 8798;
const BASE = `http://localhost:${PORT}`;
const ROOT = new URL('..', import.meta.url).pathname;
const store = mkdtempSync(join(tmpdir(), 'miis-test-'));
let server = null;
let failed = 0;

function check(what, ok, detail = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok || !detail ? '' : `: ${detail}`}`);
  if (!ok) failed++;
}

// The made-up Access team: a Worker in front of the real one that answers its request for the keys.
const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'test' };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const claims = `${b64({ alg: 'RS256', kid: 'test' })}.${b64({ aud: 'test-aud', email: 'owner@example.com', exp: Math.floor(Date.now() / 1000) + 3600 })}`;
const TOKEN = `${claims}.${sign('sha256', Buffer.from(claims), privateKey).toString('base64url')}`;
const entry = join(store, 'entry.mjs');
writeFileSync(
  entry,
  `import worker from ${JSON.stringify(join(ROOT, 'worker/index.js'))};
const real = globalThis.fetch;
globalThis.fetch = (input, init) => (String(input).startsWith('https://test.cloudflareaccess.com/') ? Promise.resolve(Response.json(${JSON.stringify({ keys: [jwk] })})) : real(input, init));
export default worker;
`,
);

async function start() {
  server = spawn(
    'npx',
    ['wrangler', 'dev', entry, '--config', join(ROOT, 'wrangler.jsonc'), '--local', '--port', String(PORT), '--persist-to', store, '--var', 'ACCESS_TEAM:test', 'ACCESS_AUD:test-aud', 'OWNER_EMAIL:owner@example.com'],
    { stdio: 'ignore', detached: true, cwd: ROOT },
  );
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

const sql = (command) =>
  JSON.parse(execFileSync('npx', ['wrangler', 'd1', 'execute', 'doodles', '--local', '--persist-to', store, '--json', '--command', command], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }))[0].results;

const send = (mii, headers = {}) => fetch(BASE + '/api/miis', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: BASE, ...headers }, body: JSON.stringify({ mii }) });
const owner = (path, method = 'GET') => fetch(`${BASE}/apps/doodles/review/api/miis/${path}`, { method, headers: { 'Cf-Access-Jwt-Assertion': TOKEN, Origin: BASE } });

/** A Mii's own checksum, written afresh, so a changed Mii is still a well formed one. */
const signed = (mii) => withCopying(mii, (mii[1] & 1) === 1);

// Every Mii the Mii Studio knows, from the built page: each must be kept, look and all.
const page = readFileSync(join(ROOT, 'dist/mii/index.html'), 'utf8');
const plaza = JSON.parse(page.match(/data-crowd>(.*?)<\/script>/s)[1]).map((c) => decodeMii(c.code)).filter(Boolean);
const LOOK_BYTES = (m) => [miiInfo(m).gender, miiInfo(m).favoriteColor, m[0x2e], m[0x2f], ...[0x30, 0x32, 0x34, 0x36, 0x38, 0x3a, 0x3c, 0x3e, 0x40, 0x42, 0x44, 0x46].map((at) => (m[at] | (m[at + 1] << 8)) & (at === 0x30 ? 0xfffe : 0xffff))].join();
const refused = plaza.filter((m) => !lookOnly(m)).length;
check(`all ${plaza.length} plaza Miis pass the checks`, plaza.length > 50 && refused === 0, `${refused} refused`);
const changed = plaza.filter((m) => LOOK_BYTES(m) !== LOOK_BYTES(lookOnly(m))).length;
check('their looks are kept exactly', changed === 0, `${changed} differ`);

// A Mii with every identifying field filled in.
const loud = plaza[0].slice();
loud[1] = 0x3f; // copying, a word filter mark, region and font
loud[2] = 0x57; // page and slot
loud[3] = 0x4f; // made on a Wii U, and the unnamed bits
for (let i = 0x04; i < 0x0c; i++) loud[i] = 0xa0 + i; // the console's ID
loud.set([0x8b, 0xcd, 0xef, 0x12, 0x00, 0x17, 0xab, 0x34, 0x56, 0x78], 0x0c); // when it was made, and the console's address
loud[0x16] = loud[0x17] = loud[0x5c] = loud[0x5d] = 0x5a; // padding
const flags = (loud[0x18] | (loud[0x19] << 8)) | (7 << 1) | (21 << 5) | (1 << 14) | (1 << 15); // a birthday, a favourite
loud.set([flags & 0xff, flags >> 8], 0x18);
loud.set(Buffer.from('Real Name\0', 'utf16le'), 0x1a);
loud.set(Buffer.from('Maker Jo\0\0', 'utf16le'), 0x48);
loud[0x30] |= 1; // sharing off
const full = signed(loud);
const look = lookOnly(full);
const blank = (m) => {
  const zero = (from, to) => m.slice(from, to).every((b) => b === 0);
  return m[0] === 3 && m[1] === 0 && m[2] === 0 && m[3] === 0x30 && zero(0x04, 0x0c) && m[0x0c] === 0x80 && zero(0x0d, 0x18) && Buffer.from(m.slice(0x1a, 0x2e)).equals(Buffer.from('Mii'.padEnd(10, '\0'), 'utf16le')) && !(m[0x30] & 1) && zero(0x48, 0x5e) && checksumOk(m);
};
const d = miiDetails(look);
check('every identifying field is blank', blank(look) && d.name === 'Mii' && !d.creator && !d.birthday && !d.made && !d.copyable && !d.special);
check('and the look is unchanged', LOOK_BYTES(look) === LOOK_BYTES(full) && (look[0x18] | (look[0x19] << 8)) >> 14 === 0);
check('blanking twice changes nothing', encodeMii(lookOnly(look)) === encodeMii(look));

/** `full` with one 16-bit word changed, rightly checksummed. */
const bent = (at, value) => {
  const m = full.slice();
  m.set([value & 0xff, value >> 8], at);
  return signed(m);
};
for (const [what, mii] of [
  ['a face shape', bent(0x30, 15 << 1)],
  ['a hair style', bent(0x32, 200)],
  ['an eye type', bent(0x34, 63)],
  ['eyebrows too high', bent(0x3a, 0)],
  ['a mouth colour', bent(0x3e, 7 << 6)],
  ['glasses', bent(0x44, 15)],
  ['a height', bent(0x2e, 200)],
  ['a favourite colour', bent(0x18, 13 << 10)],
])
  check(`${what} out of range is refused`, lookOnly(mii) === null);

// FFL itself must read whatever lookOnly lets through, or it wouldn't be drawn: loaded here as the
// site loads it, and asked about every plaza Mii and many made up from the whole of each field.
const { default: ModuleFFL } = await import('../src/components/mii/vendor/ffl-emscripten.js');
const { initializeFFL } = await import('../src/components/mii/vendor/ffl.js');
const realFetch = globalThis.fetch;
const streaming = WebAssembly.instantiateStreaming;
delete WebAssembly.instantiateStreaming;
globalThis.fetch = async () => new Response(readFileSync(join(ROOT, 'public/ffl/ffl.wasm')));
const { module: ffl } = await initializeFFL(new Uint8Array(readFileSync(join(ROOT, 'public/ffl/FFLResHigh.dat'))), await ModuleFFL({ locateFile: () => 'http://localhost/ffl.wasm' }));
globalThis.fetch = realFetch;
WebAssembly.instantiateStreaming = streaming;
const reads = (mii) => {
  const [store, info] = [ffl._malloc(96), ffl._malloc(1024)];
  ffl.HEAPU8.set(mii, store);
  const ok = !!ffl._FFLpGetCharInfoFromStoreData(info, store);
  ffl._free(store);
  ffl._free(info);
  return ok;
};
const madeUp = [];
for (let i = 0; madeUp.length < 500 && i < 100_000; i++) {
  // Each word at random, kept when its own fields are in range.
  let mii = lookOnly(plaza[0]);
  for (const at of [0x18, 0x2e, 0x30, 0x32, 0x34, 0x36, 0x38, 0x3a, 0x3c, 0x3e, 0x40, 0x42, 0x44, 0x46]) {
    for (let n = 0; n < 1000; n++) {
      const next = mii.slice();
      const word = Math.floor(Math.random() * 0x10000);
      next.set([word & 0xff, word >> 8], at);
      const ok = lookOnly(signed(next));
      if (ok) {
        mii = ok;
        break;
      }
    }
  }
  madeUp.push(mii);
}
check('FFL reads every plaza Mii once blanked', plaza.every((m) => reads(lookOnly(m))));
check(`and ${madeUp.length} made up from the whole of each field`, madeUp.length === 500 && madeUp.every(reads), `${madeUp.filter((m) => !reads(m)).length} unread`);

try {
  await start();

  let res = await send(encodeMii(full));
  check('a Mii sends', res.status === 200 && (await res.json()).ok === true, String(res.status));
  let rows = sql('SELECT mii, status FROM miis');
  check('it is stored waiting, blanked by the Worker itself', rows.length === 1 && rows[0].status === 'pending' && blank(decodeMii(rows[0].mii)) && rows[0].mii === encodeMii(look), JSON.stringify(rows));

  const broken = full.slice();
  broken[95] ^= 1;
  res = await send(Buffer.from(broken).toString('base64'));
  check('a bad checksum is turned away', res.status === 400, String(res.status));
  res = await send(Buffer.from(full.slice(0, 92)).toString('base64'));
  check('the wrong size is turned away', res.status === 400, String(res.status));
  res = await send(encodeMii(bent(0x32, 200)));
  check('out of range fields are turned away', res.status === 400, String(res.status));
  res = await send('A'.repeat(2000));
  check('one that’s too big is turned away', res.status === 413, String(res.status));
  res = await send(encodeMii(full), { Origin: 'https://elsewhere.example' });
  check('another site can’t send', res.status === 403, String(res.status));

  // The same look under another name is the same Mii.
  const renamed = full.slice();
  renamed.set(Buffer.from('Another\0', 'utf16le'), 0x1a);
  res = await send(encodeMii(signed(renamed)));
  check('the same look twice is refused kindly', res.status === 409 && /already waiting/.test((await res.json()).error), String(res.status));

  // Three an hour, the duplicate being one of them.
  const codes = (await Promise.all([1, 2].map((i) => send(encodeMii(plaza[i]))))).map((r) => r.status).sort();
  check('the fourth in an hour waits', codes.join() === '200,429', codes.join());
  res = await fetch(BASE + '/api/doodles', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: BASE }, body: JSON.stringify({ ink: Buffer.alloc(4800, 1).toString('base64'), feeling: 'happy', mii: encodeMii(full) }) });
  check('which doesn’t use up the doodle limit', res.status === 200, String(res.status));
  // Miis have a `mii` and doodles don't: that's how the review page tells which to draw (review.astro).
  const [doodle] = await (await fetch(`${BASE}/apps/doodles/review/api/pending`, { headers: { 'Cf-Access-Jwt-Assertion': TOKEN } })).json();
  check('a doodle is reviewed as a doodle, even one sent with a Mii', doodle?.feeling === 'happy' && !('mii' in doodle), JSON.stringify(doodle));
  check('and no Mii is kept with it', sql('SELECT id FROM doodles WHERE mii IS NOT NULL').length === 0);

  check('nothing waiting is public', (await (await fetch(BASE + '/api/miis')).json()).length === 0);
  for (const path of ['pending', 'approved']) {
    res = await fetch(`${BASE}/apps/doodles/review/api/miis/${path}`);
    check(`review ${path} is shut without a sign in`, res.status === 403, String(res.status));
  }
  const [first] = await (await owner('pending')).json();
  check('the owner sees what’s waiting', first?.mii === encodeMii(look));
  res = await fetch(`${BASE}/apps/doodles/review/api/miis/${first.id}/approve`, { method: 'POST', headers: { 'Cf-Access-Jwt-Assertion': `${claims}.e30` } });
  check('a made-up sign in can’t approve', res.status === 403, String(res.status));

  res = await owner(`${first.id}/approve`, 'POST');
  check('the owner approves it', res.status === 200, String(res.status));
  check('and it’s in the owner’s approved list', (await (await owner('approved')).json()).some((m) => m.id === first.id));
  // The public list is kept for a minute: a fresh start is the quick way past it.
  const listed = async () => (await fetch(BASE + '/api/miis', { cache: 'no-store' })).json();
  let list = [];
  for (let i = 0; i < 70 && !list.length; i++) {
    list = await listed();
    if (!list.length) await new Promise((r) => setTimeout(r, 1000));
  }
  check('an approved Mii is in the public list, its code only', list.join() === encodeMii(look), JSON.stringify(list));
  sql('DELETE FROM limits');
  res = await send(encodeMii(full));
  check('an approved look can’t be sent again', res.status === 409 && /already in the plaza/.test((await res.json()).error), String(res.status));

  res = await owner(`${first.id}/remove`, 'POST');
  check('the owner takes it down', res.status === 200 && sql(`SELECT id FROM miis WHERE id = '${first.id}'`).length === 0);
  for (let i = 0; i < 70 && list.length; i++) {
    list = await listed();
    if (list.length) await new Promise((r) => setTimeout(r, 1000));
  }
  check('and it leaves the public list', list.length === 0);

  // Turned down, it can be sent again, and it's deleted after 7 days.
  const [second] = await (await owner('pending')).json();
  await owner(`${second.id}/reject`, 'POST');
  res = await owner(`${second.id}/approve`, 'POST');
  check('one turned down can’t then be approved from an older list', res.status === 409 && sql(`SELECT status FROM miis WHERE id = '${second.id}'`)[0].status === 'rejected', String(res.status));
  sql(`UPDATE miis SET decided = decided - 8 * 86400 WHERE id = '${second.id}'`);
  res = await send(encodeMii(full));
  check('a send cleans up', res.status === 200 && sql(`SELECT id FROM miis WHERE id = '${second.id}'`).length === 0, String(res.status));

  // Any send cleans up both: a doodle takes an old turned down Mii with it, and a Mii an old doodle.
  sql(`DELETE FROM limits; INSERT INTO miis (id, created, status, mii, decided) VALUES ('oldmii', 0, 'rejected', 'y', 0); INSERT INTO doodles (id, created, status, ink, feeling, decided) VALUES ('olddoodle', 0, 'rejected', x'00', 'happy', 0)`);
  await send(encodeMii(plaza[4]));
  check('a Mii sent cleans up turned down doodles', sql("SELECT id FROM doodles WHERE id = 'olddoodle'").length === 0);
  sql("INSERT INTO miis (id, created, status, mii, decided) VALUES ('oldmii2', 0, 'rejected', 'z', 0)");
  await fetch(BASE + '/api/doodles', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: BASE }, body: JSON.stringify({ ink: Buffer.alloc(4800, 1).toString('base64'), feeling: 'happy' }) });
  check('and a doodle sent cleans up turned down Miis', sql("SELECT id FROM miis WHERE id LIKE 'oldmii%'").length === 0);

  // At most 50 waiting.
  sql("WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 49) INSERT INTO miis (id, created, status, mii) SELECT 'q' || i, 0, 'pending', 'x' || i FROM n");
  res = await send(encodeMii(plaza[3]));
  check('a full queue turns more away', res.status === 429 && /Lots of Miis/.test((await res.json()).error), String(res.status));
} catch (err) {
  check('the run finished', false, err.message);
} finally {
  stop();
  rmSync(store, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} failed` : '\nAll passed');
process.exit(failed ? 1 : 0);
