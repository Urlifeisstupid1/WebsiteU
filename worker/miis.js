// Miis people suggest for the plaza, from the Mii Studio (/mii/), kept in the doodles' D1 database
// until the owner approves or rejects them on /apps/doodles/review/. The queue, limits and owner's
// sign in are Plaza Doodles' own (doodles.js).
//
//   POST /api/miis                          suggest one: { mii }
//   GET  /api/miis                          the approved Mii codes, newest first
//   /apps/doodles/review/api/miis/...       the owner's: pending, approved, <id>/approve|reject|remove
//                                           (behind Cloudflare Access, with the doodles' review)
//
// Only a Mii's look is kept (lookOnly), whatever was sent: no name, creator or console.
import { decodeMii, encodeMii, lookOnly } from '../src/components/mii/data.ts';
import { foreign, isOwner, json, keptAMinute, listOrDecide, queueUp, readBody, setUp } from './doodles.js';

/** The most a send can take up, in bytes (a Mii is about 140). */
const MOST = 500;
/** At most this many approved Miis go to the plaza, the newest. */
const SHOWN = 100;
const REVIEW = '/apps/doodles/review/api/miis/';

export const isMiis = (path) => path === '/api/miis' || path.startsWith(REVIEW);

let ready = null;
function table(env) {
  ready ??= env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS miis (id TEXT PRIMARY KEY, created INTEGER NOT NULL, status TEXT NOT NULL, mii TEXT NOT NULL, decided INTEGER)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS miis_status ON miis (status, created)'),
    // One of each look waiting or approved, even when two arrive at once.
    env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS miis_look ON miis (mii) WHERE status != 'rejected'"),
  ]).catch((err) => {
    ready = null;
    throw err;
  });
  return ready;
}

export async function handleMiis(request, env, url, path, ctx) {
  if (!env.DB) return json({ error: 'Suggesting isn’t set up yet.' }, 503);
  await setUp(env);
  await table(env);
  if (foreign(request, url)) return json({ error: 'Miis can only be sent from the Mii Studio. Open it and try again.' }, 403);
  if (path.startsWith(REVIEW)) {
    if (!(await isOwner(request, env))) return json({ error: 'Only Coburn can see this.' }, 403);
    return (await listOrDecide(request, env, path.slice(REVIEW.length), 'miis', 'id, created, decided, mii')) ?? json({ error: 'Not found' }, 404);
  }
  if (request.method === 'POST') return send(request, env, ctx);
  if (request.method === 'GET')
    return keptAMinute(url, '/api/miis', ctx, async () => {
      const { results } = await env.DB.prepare(`SELECT mii FROM miis WHERE status = 'approved' ORDER BY decided DESC LIMIT ${SHOWN}`).all();
      return results.map((r) => r.mii);
    });
  return json({ error: 'Not found' }, 404);
}

async function send(request, env, ctx) {
  const { body, error } = await readBody(request, MOST);
  if (error) return error;
  const sent = typeof body?.mii === 'string' ? decodeMii(body.mii) : null;
  const look = sent && lookOnly(sent);
  if (!look) return json({ error: 'That Mii didn’t come through right.' }, 400);
  const mii = encodeMii(look);
  return queueUp(request, env, ctx, 'miis', 'mii-', async (id, t) => {
    const { meta } = await env.DB.prepare("INSERT OR IGNORE INTO miis (id, created, status, mii) VALUES (?, ?, 'pending', ?)").bind(id, t, mii).run();
    if (meta.changes) return;
    const there = await env.DB.prepare("SELECT status FROM miis WHERE mii = ? AND status != 'rejected'").bind(mii).first();
    return json({ error: there?.status === 'approved' ? 'A Mii that looks just like that is already in the plaza!' : 'A Mii that looks just like that is already waiting for Coburn.' }, 409);
  });
}
