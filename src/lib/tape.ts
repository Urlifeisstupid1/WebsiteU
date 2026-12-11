// Work in progress tape for the small copies of a shut section's art (/art/lobby/<slug>-wip.webp
// and /art/icon/<slug>-wip.webp), drawn as on the plaza's blocks (`tape` in
// components/plaza/icons.ts): two strips, one rising to the right across the top, one falling
// gently across the bottom. Yellow edged in black, with hazard stripes, and "WIP" where the
// picture is big enough to read it.
import sharp from 'sharp';
import { SHUT_ART } from './tiles';

function tapeSvg(s: number) {
  const h = s * 0.13;
  const long = s * 1.7;
  const border = Math.max(s * 0.008, 1);
  const inner = h - border * 2;
  const step = s * 0.34;
  const words = s >= 150;
  const strip = (id: string, cy: number, angle: number) => {
    let marks = '';
    for (let x = -long / 2; x < long / 2; x += step) {
      if (words)
        marks += `<text x="${(x + step * 0.3).toFixed(2)}" y="${(inner * 0.04).toFixed(2)}" font-size="${(inner * 0.68).toFixed(2)}" font-weight="900" font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="#1b1b1b">WIP</text>`;
      const from = words ? 0 : -1;
      for (let k = from; k < 3; k++) {
        const x0 = x + step * (words ? 0.58 : 0.5) + k * inner * 0.32 * (words ? 1 : 1.4);
        marks += `<path d="M${(x0).toFixed(2)} ${(inner / 2).toFixed(2)}h${(inner * 0.16).toFixed(2)}l${(inner * 0.4).toFixed(2)} ${(-inner).toFixed(2)}h${(-inner * 0.16).toFixed(2)}z" fill="#1b1b1b"/>`;
      }
    }
    return `<g transform="translate(${s / 2} ${cy}) rotate(${((angle * 180) / Math.PI).toFixed(3)})">
      <rect x="${-long / 2}" y="${-h / 2 + s * 0.012}" width="${long}" height="${h}" fill="#000" opacity="0.3" filter="url(#soft)"/>
      <rect x="${-long / 2}" y="${-h / 2}" width="${long}" height="${h}" fill="#1b1b1b"/>
      <clipPath id="${id}"><rect x="${-long / 2}" y="${-inner / 2}" width="${long}" height="${inner}"/></clipPath>
      <g clip-path="url(#${id})">
        <rect x="${-long / 2}" y="${-inner / 2}" width="${long}" height="${inner}" fill="url(#shine)"/>
        ${marks}
      </g>
    </g>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
    <defs>
      <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdc3c"/><stop offset="0.45" stop-color="#f6c711"/><stop offset="1" stop-color="#e0ad00"/></linearGradient>
      <filter id="soft" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="${(s * 0.015).toFixed(2)}"/></filter>
    </defs>
    ${strip('a', s * 0.3, -0.26)}
    ${strip('b', s * 0.76, 0.1)}
  </svg>`;
}

/** The picture at `file`, square at `size`, with the tape across it when `wip`. */
export async function squareArt(file: string, size: number, quality: number, wip = false) {
  const out = sharp(file).resize(size, size, { fit: 'cover' });
  if (wip) out.composite([{ input: Buffer.from(tapeSvg(size)) }]);
  return new Uint8Array(await out.webp({ quality }).toBuffer());
}

/** A picture's copies to build: plain, and taped (`<slug>-wip`) while its page is shut. */
export const withWip = (slug: string, file: string) => [
  { params: { slug }, props: { file, wip: false } },
  ...(SHUT_ART.has(slug) ? [{ params: { slug: `${slug}-wip` }, props: { file, wip: true } }] : []),
];
