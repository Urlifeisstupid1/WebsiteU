// pnpm music [playlist URL] [--limit N] [--extra]
//
// Syncs the radio's mix (src/data/music.json) from a YouTube playlist: titles, artists, lengths and
// the address of each track's thumbnail on YouTube. Tracks added by hand in
// src/data/music-extra.json ({ videoId, title, artist }) follow the playlist's, whatever its length.
// Songs listed in src/data/music-skip.json are left out even though they're on the playlist.
// Songs listed in src/data/music-videos.json play from another upload of the same song, one with
// real video (the plaza shows it in the Music block), rather than the playlist's.
// --extra only brings those up to date, keeping the playlist's tracks as they are in music.json
// (hand-added tracks are marked `byHand` there, so one taken out of the file goes too). Metadata
// only: no audio or artwork is ever downloaded, and the run fails if any link to media turns up. Every track plays through
// YouTube's own player (src/scripts/music/). Each track's beat (`bpm`, `beats`) is measured by
// `pnpm bpm` and kept here from run to run.
//
// Needs yt-dlp on PATH. A private playlist can be read with YTDLP_COOKIES_FROM_BROWSER=chrome (or
// safari, firefox). Titles and artists already in music.json win over the playlist's, so names fixed
// by hand stay fixed (YouTube's auto-generated "Artist - Topic" channels are often wrong).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = join(ROOT, 'src/data/music.json');
const EXTRA = join(ROOT, 'src/data/music-extra.json');
const SKIP = join(ROOT, 'src/data/music-skip.json');
const VIDEOS = join(ROOT, 'src/data/music-videos.json');
const DEFAULT_URL = 'https://www.youtube.com/playlist?list=PLGYjQsvvGQYQ';
const MAX = 30;

let url = DEFAULT_URL;
let limit = MAX;
let extraOnly = false;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--limit') limit = Math.min(MAX, Number(args[++i]) || MAX);
  else if (args[i] === '--extra') extraOnly = true;
  else if (args[i].startsWith('-')) throw new Error(`Unknown flag: ${args[i]}`);
  else url = args[i];
}

const clean = (s, n) =>
  String(s ?? '')
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, n);

const ytArgs = ['--skip-download', '-J'];
if (process.env.YTDLP_COOKIES_FROM_BROWSER) ytArgs.push('--cookies-from-browser', process.env.YTDLP_COOKIES_FROM_BROWSER);
const yt = (...more) => JSON.parse(execFileSync('yt-dlp', [...ytArgs, ...more], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));

const current = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { tracks: [] };
const known = new Map();
for (const t of current.tracks ?? []) {
  known.set(t.videoId, t);
  // A song played from another upload is known by the playlist's too, so its names survive a new pick.
  if (t.listedId && !known.has(t.listedId)) known.set(t.listedId, t);
}
const extras = existsSync(EXTRA) ? JSON.parse(readFileSync(EXTRA, 'utf8')) : [];

let playlist = { title: current.title, entries: [] };
if (!extraOnly) {
  console.error(`Reading ${url} (metadata only)`);
  playlist = yt('--flat-playlist', '--playlist-end', String(limit), url);
}

/** Upload `id`'s thumbnail, straight from YouTube: no artwork is copied here. */
const thumb = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

/** A track's measured beat, carried over as it was (`pnpm bpm`). */
const beatOf = (before) => (before && 'bpm' in before ? { bpm: before.bpm, beats: before.beats } : {});

const tracks = [];
// With --extra, the playlist's tracks stay exactly as they are.
const extraIds = new Set(extras.map((x) => x.videoId));
if (extraOnly) tracks.push(...(current.tracks ?? []).filter((t) => !t.byHand && !extraIds.has(t.videoId)));
// Songs on the playlist that are left out of the mix anyway.
const skip = new Set(existsSync(SKIP) ? JSON.parse(readFileSync(SKIP, 'utf8')).videoIds ?? [] : []);
// And songs played from another upload with real video.
const videos = existsSync(VIDEOS) ? JSON.parse(readFileSync(VIDEOS, 'utf8')).videos ?? {} : {};
for (const entry of playlist.entries ?? []) {
  if (!entry || tracks.length >= limit) continue;
  const listed = String(entry.id ?? '').match(/^[\w-]{11}$/)?.[0];
  if (!listed || skip.has(listed)) continue;
  const id = String(videos[listed] ?? listed).match(/^[\w-]{11}$/)?.[0] ?? listed;
  let title = clean(entry.title ?? entry.track ?? 'Unknown', 80);
  let artist = clean(entry.artist ?? entry.uploader ?? entry.channel ?? entry.creator, 60).replace(/\s+-\s+Topic$/, '');
  if (!artist && title.includes(' - ')) [artist, title] = title.split(' - ', 2).map((s) => clean(s, 80));
  // The beat belongs to the upload measured; names fixed by hand belong to the song.
  const before = known.get(id);
  const named = before ?? known.get(listed);
  const length = id === listed ? Number(entry.duration) : before?.durationSec || Number(yt(`https://www.youtube.com/watch?v=${id}`).duration);
  tracks.push({
    id: createHash('sha256').update(id).digest('hex').slice(0, 12),
    videoId: id,
    ...(id === listed ? {} : { listedId: listed }),
    title: named?.title ?? title,
    artist: named?.artist ?? artist,
    durationSec: Math.max(0, Math.round(length || before?.durationSec || 0)),
    thumb: thumb(id),
    ...beatOf(before),
  });
  console.error(`  ${tracks.at(-1).title} by ${tracks.at(-1).artist}`);
}

// Then the tracks added by hand, named as written there.
for (const extra of extras) {
  const id = String(extra.videoId ?? '').match(/^[\w-]{11}$/)?.[0];
  if (!id || tracks.some((t) => t.videoId === id)) continue;
  const before = known.get(id);
  const duration = before?.durationSec || Math.round(Number(yt(`https://www.youtube.com/watch?v=${id}`).duration) || 0);
  tracks.push({
    id: createHash('sha256').update(id).digest('hex').slice(0, 12),
    videoId: id,
    title: clean(extra.title, 80) || before?.title || 'Unknown',
    artist: clean(extra.artist, 60) || before?.artist || '',
    durationSec: duration,
    thumb: thumb(id),
    byHand: true,
    ...beatOf(before),
  });
  console.error(`  ${tracks.at(-1).title} by ${tracks.at(-1).artist} (added by hand)`);
}

const json = {
  version: 1,
  title: clean(playlist.title, 80) || current.title || 'Top Picks',
  updated: new Date().toISOString().slice(0, 10),
  manifestHash: createHash('sha256').update(tracks.map((t) => t.id).join(',')).digest('hex').slice(0, 16),
  tracks,
};
// Each stretch of a beat map stays on one line, as `pnpm bpm` writes them.
const text = `${JSON.stringify(json, null, 2).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2]')}\n`;

// Nothing but metadata: no links to media.
if (/googlevideo|\.(mp3|m4a|webm|opus|mp4)\b|youtube\.com\/watch|youtu\.be\//i.test(text)) throw new Error('music.json links to media');

writeFileSync(OUT, text);
console.error(`Wrote ${tracks.length} tracks to src/data/music.json`);
const unmeasured = tracks.filter((t) => !('bpm' in t)).length;
if (unmeasured) console.error(`${unmeasured} without a measured beat yet: run pnpm bpm`);
