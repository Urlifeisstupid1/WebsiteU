// Plaza Doodles' posting (docs/planned-features.md): drawings people send from /apps/doodles/ and
// its 3DS page, kept in the `doodles` D1 database (env.DB, wrangler.jsonc) until the owner approves
// or rejects them on /apps/doodles/review/.
//
//   POST /api/doodles                       send one: { ink, mii?, feeling }
//   GET  /api/doodles                       the approved ones, newest first
//   GET  /api/doodles/<id>.png              an approved one's picture
//   /apps/doodles/review/api/...            the owner's: pending ones, their pictures, approve,
//                                           reject, remove (behind Cloudflare Access)
//
// No CAPTCHA: nothing shows anywhere until the owner approves it, so instead the queue is kept tidy
// by a limit per visitor, strict checks on what's sent and a cap on how many wait at once.
import { SEED } from './seed.js';

const W = 320;
const H = 120;
/** A drawing's pixels, one bit each, rows left to right, top to bottom, the first pixel the top bit. */
const INK_BYTES = (W * H) / 8;
const MII_BYTES = 96;
const FEELINGS = ['normal', 'happy', 'like', 'surprised', 'frustrated', 'puzzled'];
const LIMITS = { hour: 3, day: 10 };
/** The most a sent drawing can take up, in bytes (one with a Mii is about 6,600). */
const MOST = 20000;
/** At most this many waiting for the owner at once; more are turned away until he's been through them. */
const QUEUE = 50;
/** Rejected drawings are deleted after this many days. */
const KEEP_REJECTED = 7;

export const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });
export const now = () => Math.floor(Date.now() / 1000);

/** Whether a request is one of these; `handle` answers it. */
export const isDoodles = (path) => path === '/review' || path === '/review/' || path === '/api/doodles' || path.startsWith('/api/doodles/') || path.startsWith('/apps/doodles/review/api/');

let ready = null;

/** The starting doodles (seed.js), put in once: a mark in `meta` keeps one taken down from coming back. */
async function seed(env) {
  if (await env.DB.prepare("SELECT 1 FROM meta WHERE key = 'seeded'").first()) return;
  await env.DB.batch([
    ...SEED.map((d) =>
      env.DB.prepare("INSERT OR IGNORE INTO doodles (id, created, status, ink, mii, feeling, decided) VALUES (?, ?, 'approved', ?, NULL, ?, ?)").bind(
        d.id,
        d.created,
        fromBase64(d.ink),
        d.feeling,
        d.created,
      ),
    ),
    env.DB.prepare("INSERT OR IGNORE INTO meta (key, value) VALUES ('seeded', '1')"),
  ]);
}
/** The tables, made the first time they're needed. */
export function setUp(env) {
  ready ??= env.DB.batch([
    env.DB.prepare(
      'CREATE TABLE IF NOT EXISTS doodles (id TEXT PRIMARY KEY, created INTEGER NOT NULL, status TEXT NOT NULL, ink BLOB NOT NULL, mii TEXT, feeling TEXT NOT NULL, decided INTEGER)',
    ),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS doodles_status ON doodles (status, created)'),
    // Miis suggested for the plaza (miis.js), here so every send can clean up both.
    env.DB.prepare('CREATE TABLE IF NOT EXISTS miis (id TEXT PRIMARY KEY, created INTEGER NOT NULL, status TEXT NOT NULL, mii TEXT NOT NULL, decided INTEGER)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS miis_status ON miis (status, created)'),
    // One of each look waiting or approved, even when two arrive at once.
    env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS miis_look ON miis (mii) WHERE status != 'rejected'"),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)'),
  ])
    .then(() => seed(env))
    .then(() =>
      // Yesterday's counts and the secret behind them (`visitor`), gone even if nobody sends anything
      // today. The board still shows if this fails.
      env.DB.batch([
        env.DB.prepare('DELETE FROM limits WHERE until < ?').bind(now()),
        env.DB.prepare("DELETE FROM meta WHERE key LIKE 'salt:%' AND key < ?").bind(saltKey()),
      ]).catch((err) => console.error('old counts not cleared', err)),
    )
    .catch((err) => {
      ready = null;
      throw err;
    });
  return ready;
}

export async function handle(request, env, url, path, ctx) {
  // A short way in to the review page, for Coburn to type.
  if (path === '/review' || path === '/review/') return Response.redirect(new URL('/apps/doodles/review/', url).href, 302);
  if (!env.DB) return json({ error: 'Posting isn’t set up yet.' }, 503);
  await setUp(env);
  // From the site's own pages only (a browser that says where it's from), or another site could press the review's buttons as Coburn.
  if (foreign(request, url)) return json({ error: 'Doodles can only be sent from the Plaza Doodles page. Open it and try again.' }, 403);
  if (path.startsWith('/apps/doodles/review/api/')) return review(request, env, path.slice('/apps/doodles/review/api/'.length));
  if (path === '/api/doodles' && request.method === 'POST') return send(request, env, ctx);
  if (path === '/api/doodles' && request.method === 'GET') return approved(env, url, ctx);
  const png = /^\/api\/doodles\/([\w-]+)\.png$/.exec(path);
  if (png && request.method === 'GET') return picture(env, png[1], 'approved');
  return json({ error: 'Not found' }, 404);
}

/** Whether this is another site posting (a browser says where it's from). */
export const foreign = (request, url) => {
  const origin = request.headers.get('Origin');
  return request.method === 'POST' && !!origin && origin !== url.origin;
};

/** What was sent, if it's JSON of at most `most` bytes, as { body }; otherwise the answer to give, as { error }. */
export async function readBody(request, most) {
  const tooBig = () => ({ error: json({ error: 'That’s too big.' }, 413) });
  // Turned away by its stated size before any of it is read; checked again after, since that can be left out.
  if (Number(request.headers.get('Content-Length')) > most) return tooBig();
  try {
    const text = await request.text();
    if (text.length > most) return tooBig();
    return { body: JSON.parse(text) };
  } catch {
    return { error: json({ error: 'That didn’t come through right.' }, 400) };
  }
}

/** Someone sending a drawing. */
async function send(request, env, ctx) {
  const { body, error } = await readBody(request, MOST);
  if (error) return error;
  const ink = fromBase64(body?.ink);
  if (!ink || ink.length !== INK_BYTES) return json({ error: 'That isn’t a drawing.' }, 400);
  const inked = ink.reduce((n, b) => n + bitCount(b), 0);
  if (inked < 4 || inked > W * H - 4) return json({ error: 'There’s nothing to see in that drawing.' }, 400);
  const feeling = String(body?.feeling ?? '').toLowerCase();
  if (!FEELINGS.includes(feeling)) return json({ error: 'Pick a feeling first.' }, 400);
  let mii = null;
  if (body?.mii != null) {
    const bytes = fromBase64(body.mii);
    if (!bytes || bytes.length !== MII_BYTES || !miiChecksumOk(bytes)) return json({ error: 'That Mii didn’t come through right.' }, 400);
    mii = body.mii;
  }

  return queueUp(request, env, ctx, 'doodles', '', (id, t) =>
    env.DB.prepare("INSERT INTO doodles (id, created, status, ink, mii, feeling) VALUES (?, ?, 'pending', ?, ?, ?)").bind(id, t, ink, mii, feeling).run(),
  );
}

/**
 * Puts one checked send in the queue in `table`, unless the queue is full or this visitor has sent
 * enough (counted apart for each table, by `prefix`). `insert` adds the row, or gives the answer
 * that turns it away.
 */
export async function queueUp(request, env, ctx, table, prefix, insert) {
  // A few an hour and a day for each visitor, told apart only by a scrambled form of their address
  // that changes every day.
  const who = await visitor(request, env);
  const t = now();
  const full = () => json({ error: `Lots of ${table === 'miis' ? 'Miis' : table} are waiting to be looked at already. Try again later!` }, 429);
  const waiting = () => env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE status = 'pending'`).first();
  if (((await waiting())?.n ?? 0) >= QUEUE) return full();
  // Counted first and checked after, so many sent at once can't all slip in under the limit.
  for (const [name, span, most] of [
    ['hour', 3600, LIMITS.hour],
    ['day', 86400, LIMITS.day],
  ]) {
    const row = await env.DB.prepare('INSERT INTO limits (key, count, until) VALUES (?, 1, ?) ON CONFLICT (key) DO UPDATE SET count = count + 1 RETURNING count')
      .bind(`${prefix}${name}:${who}:${Math.floor(t / span)}`, (Math.floor(t / span) + 1) * span)
      .first();
    if (row.count > most) return json({ error: name === 'hour' ? 'That’s plenty for now! Try again in a bit.' : 'That’s plenty for today! Come back tomorrow.' }, 429);
  }

  const id = crypto.randomUUID();
  const refused = await insert(id, t);
  if (refused instanceof Response) return refused;
  // The same for the queue: kept, then taken back out if that went over.
  if ((await waiting()).n > QUEUE) {
    await env.DB.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id).run();
    return full();
  }
  const tidy = Promise.all([
    env.DB.prepare('DELETE FROM limits WHERE until < ?').bind(t).run(),
    ...['doodles', 'miis'].map((name) => env.DB.prepare(`DELETE FROM ${name} WHERE status = 'rejected' AND decided < ?`).bind(t - KEEP_REJECTED * 86400).run()),
  ]).catch(() => {});
  if (ctx?.waitUntil) ctx.waitUntil(tidy);
  else await tidy;
  return json({ ok: true });
}

/** The approved drawings, newest first, for the board and the plaza. */
async function approved(env, url, ctx) {
  return keptAMinute(url, '/api/doodles', ctx, async () => {
    const { results } = await env.DB.prepare("SELECT id, created, mii, feeling FROM doodles WHERE status = 'approved' ORDER BY decided DESC LIMIT 200").all();
    return results;
  });
}

/** A public list, kept at Cloudflare for the same minute as in browsers, so a busy plaza asks the database once a minute. */
export async function keptAMinute(url, path, ctx, load) {
  const cache = globalThis.caches?.default;
  const key = new URL(path, url).href;
  const kept = await cache?.match(key);
  if (kept) return kept;
  const res = json(await load(), 200, { 'Cache-Control': 'public, max-age=60' });
  if (cache) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

/** A drawing as a PNG: its black, the rest transparent. */
async function picture(env, id, status) {
  const row = await env.DB.prepare('SELECT ink FROM doodles WHERE id = ? AND status = ?').bind(id, status).first();
  if (!row) return new Response('Not found', { status: 404 });
  return new Response(await inkPng(new Uint8Array(row.ink)), {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': status === 'approved' ? 'public, max-age=86400' : 'private, no-store' },
  });
}

/** The owner's review: only for him, signed in through Cloudflare Access. */
async function review(request, env, rest) {
  if (!(await isOwner(request, env))) return json({ error: 'Only Coburn can see this.' }, 403);
  const png = /^([\w-]+)\.png$/.exec(rest);
  if (png && request.method === 'GET') {
    const row = await env.DB.prepare('SELECT ink FROM doodles WHERE id = ?').bind(png[1]).first();
    if (!row) return new Response('Not found', { status: 404 });
    return new Response(await inkPng(new Uint8Array(row.ink)), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'private, no-store' } });
  }
  return (await listOrDecide(request, env, rest, 'doodles', 'id, created, decided, mii, feeling')) ?? json({ error: 'Not found' }, 404);
}

/** The review's lists (waiting, approved) and its buttons, for one table; null if `rest` is neither. */
export async function listOrDecide(request, env, rest, table, columns) {
  if (request.method === 'GET' && (rest === 'pending' || rest === 'approved')) {
    const order = rest === 'pending' ? 'created ASC' : 'decided DESC';
    const { results } = await env.DB.prepare(`SELECT ${columns} FROM ${table} WHERE status = ? ORDER BY ${order} LIMIT 200`).bind(rest).all();
    return json(results);
  }
  const act = /^([\w-]+)\/(approve|reject|remove)$/.exec(rest);
  if (act && request.method === 'POST') {
    const [, id, what] = act;
    if (what === 'remove') await env.DB.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id).run();
    else await env.DB.prepare(`UPDATE OR IGNORE ${table} SET status = ?, decided = ? WHERE id = ?`).bind(what === 'approve' ? 'approved' : 'rejected', now(), id).run();
    return json({ ok: true });
  }
  return null;
}

/**
 * Whether the request comes from the owner, signed in through Cloudflare Access: its token is
 * checked here too (signed by the Access team's keys, for this application, for his email), so a
 * made-up header gets nowhere. Until Access is set up (ACCESS_TEAM, ACCESS_AUD and OWNER_EMAIL),
 * nobody gets in.
 */
export async function isOwner(request, env) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !env.ACCESS_TEAM || !env.ACCESS_AUD || !env.OWNER_EMAIL) return false;
  try {
    const [h, p, s] = token.split('.');
    const header = JSON.parse(new TextDecoder().decode(fromBase64Url(h)));
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(p)));
    const certs = await (await fetch(`https://${env.ACCESS_TEAM}.cloudflareaccess.com/cdn-cgi/access/certs`, { cf: { cacheTtl: 3600 } })).json();
    const jwk = certs.keys.find((k) => k.kid === header.kid);
    if (!jwk || header.alg !== 'RS256') return false;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, fromBase64Url(s), new TextEncoder().encode(`${h}.${p}`));
    const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    return ok && aud.includes(env.ACCESS_AUD) && payload.exp > now() && String(payload.email).toLowerCase() === String(env.OWNER_EMAIL).toLowerCase();
  } catch {
    return false;
  }
}

/**
 * The part of an address one visitor keeps: all of an IPv4 one, the first half (/64) of an IPv6 one,
 * since a home gets a whole /64 and could send from a new address in it every time.
 */
export function network(ip) {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [left, right] = ip.split('::').map((s) => (s ? s.split(':') : []));
  const groups = right ? [...left, ...Array(8 - left.length - right.length).fill('0'), ...right] : left;
  return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':');
}

/** Where a day's secret is kept (`visitor`). */
const saltKey = () => `salt:${Math.floor(now() / 86400)}`;

/**
 * A scrambled form of the visitor's address, for counting. It's mixed with a random secret made
 * each day and deleted after it, or anyone with the database could try every address to undo it.
 */
async function visitor(request, env) {
  const ip = network(request.headers.get('CF-Connecting-IP') ?? 'unknown');
  const key = saltKey();
  const [, made] = await env.DB.batch([
    env.DB.prepare("DELETE FROM meta WHERE key LIKE 'salt:%' AND key < ?").bind(key),
    env.DB.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = value RETURNING value').bind(key, crypto.randomUUID()),
  ]);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${made.results[0].value}|${ip}`));
  return [...new Uint8Array(hash).slice(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * The drawing as a PNG of two colours, black and see-through: a palette image, one bit a pixel, so
 * it's tiny, and white clear as the plaza's ink pictures are.
 */
async function inkPng(ink) {
  const rows = new Uint8Array(H * (1 + W / 8));
  for (let y = 0; y < H; y++) {
    rows[y * (1 + W / 8)] = 0;
    rows.set(ink.subarray(y * (W / 8), (y + 1) * (W / 8)), y * (1 + W / 8) + 1);
  }
  const data = new Uint8Array(await new Response(new Blob([rows]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  const ihdr = new Uint8Array(13);
  const v = new DataView(ihdr.buffer);
  v.setUint32(0, W);
  v.setUint32(4, H);
  ihdr.set([1, 3, 0, 0, 0], 8); // 1 bit, palette, deflate, no filter method extras, not interlaced
  const parts = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('PLTE', new Uint8Array([255, 255, 255, 0, 0, 0])), // 0 white (made clear below), 1 black
    chunk('tRNS', new Uint8Array([0])),
    chunk('IDAT', data),
    chunk('IEND', new Uint8Array(0)),
  ];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

function chunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  const v = new DataView(out.buffer);
  v.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  v.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

let crcTable = null;
function crc32(bytes) {
  crcTable ??= Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  let c = 0xffffffff;
  for (const b of bytes) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** A Mii's own check (CRC-16/XMODEM over its first 94 bytes, kept in the last two), as src/components/mii/data.ts. */
function miiChecksumOk(mii) {
  let crc = 0;
  for (const byte of mii.subarray(0, MII_BYTES - 2)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc === ((mii[94] << 8) | mii[95]);
}

function bitCount(b) {
  let n = 0;
  for (; b; b &= b - 1) n++;
  return n;
}

export function fromBase64(text) {
  if (typeof text !== 'string' || text.length > 16000) return null;
  try {
    return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

function fromBase64Url(text) {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4);
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}
