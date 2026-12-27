// What must never reach this public repo or the site: long dashes, a mobile number, a personal email
// or an IP address in any file, or where a photo was taken inside one; and, in the built site, links
// and pictures that lead nowhere and pictures without alt text. Run `pnpm build` first, then
// `pnpm test:safe`. It says where a private thing is, never what it is: GitHub's logs are public.
import { execFileSync } from 'node:child_process';
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import jsQR from 'jsqr';
import sharp from 'sharp';
import { miiDetails, miiFromQr } from '../src/components/mii/data.ts';

const problems = [];
const PRIVATE = {
  'a long dash': /[\u2013\u2014]/,
  'a mobile number': /(?:\+44\s?\(?0?\)?\s?7|\b07)\d{3}[\s-]?\d{3}[\s-]?\d{3}\b/,
  'a personal email': /[\w.+-]+@(?:gmail|googlemail|outlook|hotmail|icloud|yahoo|live)\.[a-z]/i,
  // Apart from this machine, and the addresses kept for examples (RFC 5737).
  'an IP address': /(?<![\d.])(?!127\.|0\.|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.)(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?![\d.])/,
};

/** Whether the EXIF data that starts at `at` (its TIFF header) says where the photo was taken. */
function placed(file, at) {
  const little = file.toString('latin1', at, at + 2) === 'II';
  const u16 = (o) => (little ? file.readUInt16LE(at + o) : file.readUInt16BE(at + o));
  const u32 = (o) => (little ? file.readUInt32LE(at + o) : file.readUInt32BE(at + o));
  const ifd = u32(4);
  return Array.from({ length: u16(ifd) }, (_, i) => u16(ifd + 2 + i * 12)).includes(0x8825);
}
const TIFF = [Buffer.from('II*\0', 'latin1'), Buffer.from('MM\0*', 'latin1')];
const EXIF = { jpg: 'Exif\0\0', jpeg: 'Exif\0\0', webp: 'EXIF', png: 'eXIf', avif: 'Exif\0\0' };

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\0');
for (const path of files) {
  if (!path || !existsSync(path) || path === 'pnpm-lock.yaml') continue;
  const file = readFileSync(path);
  const mark = EXIF[path.split('.').pop().toLowerCase()];
  if (mark) {
    const at = file.indexOf(mark, 0, 'latin1');
    const tiff = at < 0 ? -1 : Math.min(...TIFF.map((t) => file.indexOf(t, at)).filter((i) => i >= 0 && i < at + 24));
    if (tiff >= 0 && Number.isFinite(tiff) && placed(file, tiff)) problems.push(`${path}: the photo says where it was taken`);
  }
  if (file.includes(0)) continue;
  file
    .toString()
    .split('\n')
    .forEach((line, i) => {
      for (const [what, is] of Object.entries(PRIVATE)) if (is.test(line)) problems.push(`${path}:${i + 1}: ${what}`);
    });
}

// A Mii's QR code holds more than its look: Coburn's and Ava's must not give a birthday, or the ID (at
// 0x04) and address (at 0x10) of the console that made them.
for (const path of ['src/data/miis/Coburn.png', 'src/data/miis/Ava.png']) {
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const mii = await miiFromQr(Uint8Array.from(jsQR(new Uint8ClampedArray(data), info.width, info.height).binaryData));
  if (miiDetails(mii).birthday || [...mii.slice(0x04, 0x0c), ...mii.slice(0x10, 0x16)].some(Boolean)) problems.push(`${path}: the Mii says whose it is`);
}

const pages = globSync('dist/**/*.html');
if (!pages.length) problems.push('dist: nothing built, run `pnpm build` first');
const html = new Map();
const read = (path) => html.get(path) ?? html.set(path, readFileSync(path, 'utf8')).get(path);
/** The mark for coming back to the plaza (plaza/main.ts), not a place on it. */
const BACK = '#0';
/** Addresses the Worker answers itself (worker/index.js). */
const WORKER = /^\/(?:api|_unlock|cdn-cgi)(?:\/|$)|^\/(?:review)\/?$/;
for (const page of pages) {
  const markup = read(page).replace(/<!--[\s\S]*?-->|<(script|style|template)\b[\s\S]*?<\/\1>/g, '');
  for (const [tag] of markup.matchAll(/<img\b[^>]*>/g)) if (!/\salt(?=[\s=>])/.test(tag)) problems.push(`${page}: a picture without alt text`);
  for (const [, raw] of markup.matchAll(/<(?:a|img|link|source|video|audio)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(raw.replaceAll('&amp;', '&'), `https://here/${page.slice(5).replace(/index\.html$/, '')}`);
    if (url.host !== 'here' || WORKER.test(url.pathname)) continue;
    let to = join('dist', decodeURIComponent(url.pathname));
    if (existsSync(to) && statSync(to).isDirectory()) to = join(to, 'index.html');
    if (!existsSync(to)) problems.push(`${page}: ${raw} leads nowhere`);
    else if (url.hash.length > 1 && url.hash !== BACK && to.endsWith('.html') && !read(to).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`)) problems.push(`${page}: nothing is called ${url.hash} on ${url.pathname}`);
  }
}
for (const problem of new Set(problems)) console.log(`FAIL ${problem}`);
if (!problems.length) console.log(`ok   ${files.length - 1} files and ${pages.length} pages: nothing private, no dead links`);
process.exit(problems.length ? 1 : 0);
