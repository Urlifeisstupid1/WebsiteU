// The picture inside each glass block: a chunky white glyph on a field of color with the section's
// name under it, in the manner of the Wii U's own system icons. Glyphs are vector art on a 100
// unit square; the name is set with the page's font so it matches the bubbles.
import { iconSvg } from './glyphs';
import type { PlazaCube } from './types';

const FONT = '"M PLUS 1p", ui-rounded, system-ui, sans-serif';

/** Draws every cube's icon. Resolves once the art has rasterized and the caption font is in. */
export async function drawIcons(cubes: PlazaCube[], size: number): Promise<HTMLCanvasElement[]> {
  await document.fonts.load(`700 ${Math.round(size * 0.13)}px ${FONT}`).catch(() => undefined);
  return Promise.all(
    cubes.map(async (cube, index) => {
      // Painted art when the section has some; like a Wii U menu icon it carries no name (the name
      // shows on a tag when the block is pointed at). The drawn fallback glyph keeps its name.
      let img = new Image();
      let painted = false;
      if (cube.art) {
        img.src = cube.art;
        painted = await img.decode().then(() => true, () => false);
      }
      if (!painted) {
        img = new Image();
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg(cube.icon, cube.colors, size, index))}`;
        await img.decode();
      }
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const g = canvas.getContext('2d');
      if (!g) throw new Error('2D canvas is unavailable');
      g.drawImage(img, 0, 0, size, size);
      // A block still shut keeps its own art, taped off. The cones (wip.webp) bring their own tape.
      if (cube.wip && painted && !cube.art?.endsWith('/wip.webp')) tape(g, size);
      if (painted) return canvas;
      // The name: heavy white letters lifted off the art by a soft shadow. Shrunk only if it would
      // crowd the edges.
      let px = size * 0.15;
      g.font = `800 ${px}px ${FONT}`;
      const wide = g.measureText(cube.label).width;
      if (wide > size * 0.7) px *= (size * 0.7) / wide;
      g.font = `800 ${px}px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.lineJoin = 'round';
      const x = size / 2;
      const y = size * 0.835;
      g.shadowColor = 'rgba(0, 20, 43, 0.38)';
      g.shadowBlur = size * 0.03;
      g.shadowOffsetY = size * 0.012;
      const fill = g.createLinearGradient(0, y - px * 0.8, 0, y);
      fill.addColorStop(0, '#fff');
      fill.addColorStop(1, '#dfe8f2');
      g.fillStyle = fill;
      g.fillText(cube.label, x, y);
      return canvas;
    }),
  );
}

/**
 * Two strips of work in progress tape across an icon, as on the cones' own art: one rising to the
 * right across the top, one falling gently across the bottom. Yellow, edged in black, "WIP" with
 * hazard stripes between, and a soft shadow under each.
 */
function tape(g: CanvasRenderingContext2D, s: number) {
  const strip = (cy: number, angle: number) => {
    const h = s * 0.13;
    const long = s * 1.7;
    g.save();
    g.translate(s / 2, cy);
    g.rotate(angle);
    g.shadowColor = 'rgba(0, 0, 0, 0.35)';
    g.shadowBlur = s * 0.03;
    g.shadowOffsetY = s * 0.012;
    g.fillStyle = '#1b1b1b';
    g.fillRect(-long / 2, -h / 2, long, h);
    g.shadowColor = 'transparent';
    const border = s * 0.008;
    const inner = h - border * 2;
    const shine = g.createLinearGradient(0, -inner / 2, 0, inner / 2);
    shine.addColorStop(0, '#ffdc3c');
    shine.addColorStop(0.45, '#f6c711');
    shine.addColorStop(1, '#e0ad00');
    g.fillStyle = shine;
    g.fillRect(-long / 2, -inner / 2, long, inner);
    g.beginPath();
    g.rect(-long / 2, -inner / 2, long, inner);
    g.clip();
    const step = s * 0.34;
    g.font = `900 ${Math.round(inner * 0.68)}px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let x = -long / 2; x < long / 2; x += step) {
      g.fillStyle = '#1b1b1b';
      g.fillText('WIP', x + step * 0.3, inner * 0.04);
      // Three hazard stripes, leaning like the tape's own.
      for (let k = 0; k < 3; k++) {
        const x0 = x + step * 0.58 + k * inner * 0.32;
        g.beginPath();
        g.moveTo(x0, inner / 2);
        g.lineTo(x0 + inner * 0.16, inner / 2);
        g.lineTo(x0 + inner * 0.56, -inner / 2);
        g.lineTo(x0 + inner * 0.4, -inner / 2);
        g.closePath();
        g.fill();
      }
    }
    g.restore();
  };
  strip(s * 0.3, -0.26);
  strip(s * 0.76, 0.1);
}

/** A small copy of an icon as an image URL, for the bubbles. */
export function thumb(icon: HTMLCanvasElement, size: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  canvas.getContext('2d')?.drawImage(icon, 0, 0, size, size);
  return canvas.toDataURL();
}
