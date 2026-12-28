// Plaza Doodles' drawing screen (Draw.astro): a 320 by 120 drawing of black and white pixels, drawn
// with three pens and three erasers of the same widths, as on the Wii U. Every pixel is black or
// white, nothing in between, so lines are plotted pixel by pixel and never smoothed.

import { lessMovement } from '../../scripts/settings';
import '../../scripts/copy';
import { AUTHOR } from '../../site';

const W = 320;
const H = 120;
/** The feelings a post can have, as Miiverse had, and the face each gives its Mii (FFLExpression). */
const FEELINGS = [
  // `expr` is the live Mii's face for it (Pose.expr in mii/rig.ts).
  { name: 'Normal', expr: 0 },
  { name: 'Happy', expr: 2 },
  { name: 'Like', expr: 6 },
  { name: 'Surprised', expr: 3 },
  { name: 'Frustrated', expr: 4 },
  { name: 'Puzzled', expr: 5 },
];
/** How many times bigger Save makes the picture than the drawing. */
const SAVE_SCALE = 4;
/** How many strokes back undo reaches. */
const UNDO = 40;

/** Starts the screen in `root`. Returns a function that stops it. */
export function mount(root: HTMLElement): () => void {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-draw]')!;
  const paper = root.querySelector<HTMLElement>('.mv-paper')!;
  const undoButton = root.querySelector<HTMLButtonElement>('[data-undo]')!;
  const redoButton = root.querySelector<HTMLButtonElement>('[data-redo]')!;
  const clearButton = root.querySelector<HTMLButtonElement>('[data-clear]')!;
  const tools = [...root.querySelectorAll<HTMLButtonElement>('[data-tool]')];
  const submit = root.querySelector<HTMLButtonElement>('[data-submit]')!;
  const save = root.querySelector<HTMLButtonElement>('[data-save]');
  const post = root.querySelector<HTMLDialogElement>('[data-post]')!;
  const postInk = root.querySelector<HTMLImageElement>('[data-post-ink]')!;
  const face = root.querySelector<HTMLElement>('[data-face]')!;
  const feelingLabel = root.querySelector<HTMLElement>('[data-feeling]')!;
  const postNote = root.querySelector<HTMLElement>('[data-post-note]')!;
  const ctx = canvas.getContext('2d')!;

  /** The drawing: 1 for black, 0 for white, a byte a pixel. */
  let ink: Uint8Array = new Uint8Array(W * H);
  const history: Uint8Array[] = [];
  /** What undo took back, for redo; any new stroke or clear forgets it. */
  const undone: Uint8Array[] = [];
  let tool = { erase: false, size: 1 };
  const image = ctx.createImageData(W, H);

  /** Draws the drawing: black where there's ink, clear elsewhere, so the paper's grid shows. */
  function render() {
    const d = image.data;
    for (let i = 0; i < ink.length; i++) {
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 0;
      d[i * 4 + 3] = ink[i] ? 255 : 0;
    }
    ctx.putImageData(image, 0, 0);
    const empty = !ink.some((v) => v);
    clearButton.disabled = empty;
    submit.disabled = empty;
    if (save) save.disabled = empty;
    undoButton.disabled = history.length === 0;
    redoButton.disabled = undone.length === 0;
  }

  /** One dab of the current tool, centred on pixel x, y: a round nib its width across. */
  function dab(x: number, y: number) {
    const { size, erase } = tool;
    const v = erase ? 0 : 1;
    const r = size / 2;
    // Even widths are centred between pixels, odd ones on a pixel.
    const shift = size % 2 === 0 ? 0.5 : 0;
    const from = -Math.floor(r);
    const to = Math.ceil(r) - 1 + (size % 2);
    for (let dy = from; dy <= to; dy++) {
      for (let dx = from; dx <= to; dx++) {
        if ((dx + shift) ** 2 + (dy + shift) ** 2 > r * r + 0.25) continue;
        const px = x + dx;
        const py = y + dy;
        if (px >= 0 && py >= 0 && px < W && py < H) ink[py * W + px] = v;
      }
    }
  }

  /** A line of dabs from one pixel to another, every pixel on the way (Bresenham's line). */
  function line(x0: number, y0: number, x1: number, y1: number) {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      dab(x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }

  /** Where a pointer is on the drawing, in its pixels. */
  function at(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    return [Math.floor(((e.clientX - r.left) / r.width) * W), Math.floor(((e.clientY - r.top) / r.height) * H)] as const;
  }

  function remember() {
    history.push(ink.slice());
    if (history.length > UNDO) history.shift();
    undone.length = 0;
  }

  let last: readonly [number, number] | null = null;
  /** The pointer drawing it, so another finger resting on the paper isn't joined into the line. */
  let drawer = -1;
  let frame = 0;
  const redraw = () => {
    if (!frame) frame = requestAnimationFrame(() => ((frame = 0), render()));
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || last) return;
    e.preventDefault();
    drawer = e.pointerId;
    paper.setPointerCapture(e.pointerId);
    remember();
    last = at(e);
    dab(last[0], last[1]);
    redraw();
  };
  const onMove = (e: PointerEvent) => {
    if (!last || e.pointerId !== drawer) return;
    // Every point the pointer passed through since the last event, for fast strokes.
    for (const p of e.getCoalescedEvents?.() ?? [e]) {
      const next = at(p);
      line(last[0], last[1], next[0], next[1]);
      last = next;
    }
    redraw();
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId === drawer) last = null;
  };
  paper.addEventListener('pointerdown', onDown);
  paper.addEventListener('pointermove', onMove);
  paper.addEventListener('pointerup', onUp);
  paper.addEventListener('pointercancel', onUp);

  for (const b of tools) {
    b.addEventListener('click', () => {
      tool = { erase: b.dataset.tool === 'eraser', size: Number(b.dataset.size) };
      for (const t of tools) t.setAttribute('aria-pressed', String(t === b));
    });
  }

  // Invert: shows the drawing as it looks in dark mode, white on dark, without changing it. It starts
  // as the page's theme and follows it.
  const invert = root.querySelector<HTMLButtonElement>('[data-invert]')!;
  const darkNote = root.querySelector<HTMLElement>('[data-dark-note]')!;
  const setDark = (on: boolean) => {
    invert.setAttribute('aria-pressed', String(on));
    paper.toggleAttribute('data-dark', on);
    darkNote.hidden = !on;
  };
  invert.addEventListener('click', () => setDark(invert.getAttribute('aria-pressed') !== 'true'));
  const html = document.documentElement;
  const themed = new MutationObserver(() => setDark(html.dataset.theme === 'dark'));
  themed.observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  setDark(html.dataset.theme === 'dark');

  const undo = () => {
    const before = history.pop();
    if (!before) return;
    undone.push(ink);
    ink = before;
    render();
  };
  const redo = () => {
    const after = undone.pop();
    if (!after) return;
    history.push(ink);
    ink = after;
    render();
  };
  undoButton.addEventListener('click', undo);
  redoButton.addEventListener('click', redo);
  clearButton.addEventListener('click', () => {
    if (!ink.some((v) => v)) return;
    remember();
    ink = new Uint8Array(W * H);
    render();
  });
  // Ctrl or Cmd Z undoes; with Shift, or Ctrl Y, redoes.
  const onKey = (e: KeyboardEvent) => {
    // Not behind an overlay: the drawing sent is the one it shows.
    if (root.querySelector('dialog[open]') || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) undo();
    else if ((k === 'z' && e.shiftKey) || k === 'y') redo();
    else return;
    e.preventDefault();
  };
  addEventListener('keydown', onKey);

  // Save: the drawing as a picture to keep, black on white, four times its size with every pixel
  // kept sharp.
  save?.addEventListener('click', () => {
    if (!ink.some((v) => v)) return;
    const out = document.createElement('canvas');
    out.width = W * SAVE_SCALE;
    out.height = H * SAVE_SCALE;
    const c = out.getContext('2d')!;
    c.fillStyle = '#fff';
    c.fillRect(0, 0, out.width, out.height);
    c.fillStyle = '#000';
    for (let i = 0; i < ink.length; i++) if (ink[i]) c.fillRect((i % W) * SAVE_SCALE, Math.floor(i / W) * SAVE_SCALE, SAVE_SCALE, SAVE_SCALE);
    out.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'Plaza doodle.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, 'image/png');
  });

  // Submit: the page darkens and the drawing shows as it will on the plaza, in a bubble said by a
  // Mii made at random (as the plaza makes the strangers in its crowd), whose feeling the arrows
  // change. Send posts it.
  let kit: Awaited<ReturnType<typeof import('../mii/kit').loadMiiKit>> | null = null;
  let rig: typeof import('../mii/rig') | null = null;
  let three: typeof import('three') | null = null;
  let renderer: import('three').WebGLRenderer | null = null;
  let scene: import('three').Scene | null = null;
  let camera: import('three').PerspectiveCamera | null = null;
  let set: import('../mii/rig').MiiSet | null = null;
  let feeling = 0;
  let raf = 0;
  const miiCanvas = face.querySelector<HTMLCanvasElement>('[data-mii-canvas]')!;
  const calm = lessMovement();
  /** Set once the page is left, for work that finishes after that (loading the Mii). */
  let left = false;
  /** The whole Mii, live, as the Mii Studio shows one: a new one each time, made at random. */
  async function newSpeaker() {
    // While it loads, the shining outline of a Mii stands in its place (as in the Mii Studio),
    // drawn before the work starts: making a Mii holds the page a moment.
    face.dataset.loading = '';
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    [kit, rig, three] = await Promise.all([kit ?? import('../mii/kit').then((m) => m.loadMiiKit()), rig ?? import('../mii/rig'), three ?? import('three')]);
    if (left) return;
    if (!renderer) {
      renderer = new three.WebGLRenderer({ canvas: miiCanvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      scene = new three.Scene();
      camera = new three.PerspectiveCamera(24, 1, 0.1, 50);
    }
    const mii = rig.newMii(kit);
    if (!mii) throw new Error('No Mii could be made');
    set?.dispose();
    set = new rig.MiiSet(kit, renderer, [mii], { resolution: 256, happy: true, shadows: true });
    set.build();
    scene!.add(set.group);
    // Framed head to toe, with room round it.
    const top = set.headTop(0);
    camera!.position.set(0, top * 0.5, top * 2.75);
    camera!.lookAt(0, top * 0.5, 0);
    feelingLabel.textContent = FEELINGS[feeling].name;
    unloading = true;
  }
  /** A new Mii, or none if it can't be loaded or drawn: the drawing can still be sent without one. */
  const loadSpeaker = () =>
    newSpeaker().catch((err: unknown) => {
      console.warn(err);
      delete face.dataset.loading;
    });
  /** Cleared once the new Mii has been drawn, so its outline goes as it appears. */
  let unloading = false;
  /** Draws the Mii each frame: its feeling's face, straight away when the arrows change it, a
   * gentle sway and the odd blink while it looks Normal. */
  let blinkAt = 2;
  function animate(now: number) {
    raf = requestAnimationFrame(animate);
    if (!set || !renderer || !scene || !camera || !rig) return;
    // Sized here, not when made: the Mii can finish loading while this is closed, when the canvas has no size.
    const w = miiCanvas.clientWidth;
    const h = miiCanvas.clientHeight;
    if (miiCanvas.width !== Math.floor(w * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const t = now / 1000;
    const pose = rig.restPose();
    if (!calm) {
      pose.yaw = Math.sin(t * 0.7) * 0.25;
      pose.tilt = Math.sin(t * 0.9) * 0.03;
      pose.outL = pose.outR = 0.14 + Math.sin(t * 2.1) * 0.02;
    }
    let expr = FEELINGS[feeling].expr;
    if (expr === 0 && !calm) {
      if (t > blinkAt + 0.14) blinkAt = t + 2 + Math.random() * 3;
      if (t > blinkAt) expr = 1;
    }
    pose.expr = expr as typeof pose.expr;
    set.setPose(0, pose);
    set.commit();
    renderer.render(scene, camera);
    if (unloading) {
      unloading = false;
      delete face.dataset.loading;
    }
  }
  // Escape and B ask first (scripts/motion.ts), as every other way of closing it does.
  const closePost = () => {
    if (post.dispatchEvent(new Event('cancel', { cancelable: true }))) post.close();
  };
  post.addEventListener('cancel', (e) => {
    // Not while it's sending: once sent, the page is cleared, along with anything drawn meanwhile.
    if (sendButton?.dataset.state === 'sending') e.preventDefault();
  });
  post.addEventListener('close', () => {
    // A browser stops asking after a few Escapes and closes it anyway.
    if (sendButton?.dataset.state === 'sending') return post.showModal();
    if (sendButton) {
      sendButton.disabled = false;
      delete sendButton.dataset.state;
    }
    cancelAnimationFrame(raf);
    raf = 0;
  });
  submit.addEventListener('click', async () => {
    if (!ink.some((v) => v)) return;
    postInk.src = inkPicture(ink);
    postNote.textContent = '';
    feeling = 0;
    post.showModal();
    root.querySelector<HTMLButtonElement>('[data-send]')?.focus();
    feelingLabel.textContent = FEELINGS[feeling].name;
    if (!set) await loadSpeaker();
    if (!raf && !left && post.open) raf = requestAnimationFrame(animate);
  });
  for (const b of root.querySelectorAll<HTMLButtonElement>('[data-feel]')) {
    b.addEventListener('click', () => {
      feeling = (feeling + Number(b.dataset.feel) + FEELINGS.length) % FEELINGS.length;
      feelingLabel.textContent = FEELINGS[feeling].name;
    });
  }
  root.querySelector('[data-reroll]')?.addEventListener('click', () => void loadSpeaker());
  root.querySelector('[data-keep-drawing]')?.addEventListener('click', closePost);
  // Send: the drawing (its pixels, one bit each) and the feeling, to the Worker
  // (worker/doodles.js), which keeps it for Coburn to look at.
  const sendButton = root.querySelector<HTMLButtonElement>('[data-send]');
  sendButton?.addEventListener('click', async () => {
    if (!ink.some((v) => v)) return;
    sendButton.disabled = true;
    sendButton.dataset.state = 'sending';
    postNote.textContent = 'Sending...';
    try {
      const res = await fetch('/api/doodles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ink: toBase64(packInk(ink)), feeling: FEELINGS[feeling].name.toLowerCase() }),
        // The overlay can't be closed meanwhile, so it never waits longer than this.
        signal: AbortSignal.timeout(20000),
      });
      const answer = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !answer.ok) throw Object.assign(new Error(answer.error ?? 'That didn’t send. Try again in a bit.'), { status: res.status });
      sendButton.dataset.state = 'sent';
      postNote.textContent = 'Sent! It’ll show once Coburn has had a look.';
      // A clean page for the next one, kept until the overlay is closed.
      remember();
      ink = new Uint8Array(W * H);
      render();
    } catch (err) {
      // What went wrong in a popup, with its error code (none when the request never got there),
      // over the drawing, which is kept to try again.
      const status = (err as { status?: number }).status;
      delete sendButton.dataset.state;
      closePost();
      oopsTitle.textContent = status ? `Error ${status}` : 'Couldn’t send';
      oopsText.textContent = err instanceof Error && status ? err.message : 'The doodle couldn’t get through. Check you’re online, then try again in a bit.';
      oops.showModal();
    }
  });
  post.addEventListener('click', (e) => {
    if (e.target === post) closePost();
  });
  const oops = root.querySelector<HTMLDialogElement>('[data-oops]')!;
  const oopsTitle = root.querySelector<HTMLElement>('[data-oops-title]')!;
  const oopsText = root.querySelector<HTMLElement>('[data-oops-text]')!;
  const oopsOk = root.querySelector<HTMLButtonElement>('[data-oops-ok]')!;
  oopsOk.addEventListener('click', () => oops.close());
  oops.addEventListener('click', (e) => {
    if (e.target === oops) oops.close();
  });

  // Draw on 3DS: a big QR code over everything, for the 3DS's camera to open the 3DS page with.
  const qrButton = root.querySelector<HTMLButtonElement>('[data-3ds]');
  const qrOverlay = root.querySelector<HTMLDialogElement>('[data-qr-overlay]');
  const qrCanvas = root.querySelector<HTMLCanvasElement>('[data-qr-code]');
  qrButton?.addEventListener('click', async () => {
    if (!qrOverlay || !qrCanvas) return;
    const { default: QRCode } = await import('qrcode');
    await QRCode.toCanvas(qrCanvas, qrOverlay.dataset.url ?? '', { errorCorrectionLevel: 'M', margin: 2, width: 560 });
    qrOverlay.showModal();
  });
  root.querySelector('[data-qr-close]')?.addEventListener('click', () => qrOverlay?.close());
  qrOverlay?.addEventListener('click', (e) => {
    if (e.target === qrOverlay) qrOverlay.close();
  });
  // Coburn's way to the review page, with how many are waiting. The review API answers only through
  // his Cloudflare Access sign in; for anyone else Access answers with a redirect to its login,
  // which isn't followed, so the button stays hidden.
  void (async () => {
    const link = root.querySelector<HTMLElement>('[data-review-link]');
    if (!link) return;
    try {
      const res = await fetch('/apps/doodles/review/api/pending', { credentials: 'same-origin', redirect: 'manual' });
      if (!res.ok || !res.headers.get('Content-Type')?.includes('json')) return;
      let waiting = ((await res.json()) as unknown[]).length;
      // Miis suggested for the plaza wait on the same page.
      const miis = await fetch('/apps/doodles/review/api/miis/pending', { credentials: 'same-origin' }).catch(() => null);
      if (miis?.ok) waiting += ((await miis.json()) as unknown[]).length;
      link.querySelector('[data-review-count]')!.textContent = waiting ? String(waiting) : '';
      link.hidden = false;
    } catch {}
  })();

  // The board: the approved doodles, from the Worker (worker/doodles.js), newest first. Hidden
  // until there are some.
  void (async () => {
    const board = root.querySelector<HTMLElement>('[data-board]');
    const grid = root.querySelector<HTMLElement>('[data-board-grid]');
    if (!board || !grid) return;
    const res = await fetch('/api/doodles').catch(() => null);
    if (!res?.ok) return;
    const items = (await res.json().catch(() => [])) as { id: string; created: number; feeling: string }[];
    if (!items.length) return;
    grid.replaceChildren(
      ...items.map((d) => {
        const card = document.createElement('figure');
        card.className = 'mv-doodle';
        const img = document.createElement('img');
        img.src = `/api/doodles/${d.id}.png`;
        img.alt = `A doodle, feeling ${d.feeling}`;
        img.width = 320;
        img.height = 120;
        img.loading = 'lazy';
        img.className = 'skel';
        img.onload = img.onerror = () => img.classList.remove('skel');
        const caption = document.createElement('figcaption');
        const face = document.createElement('img');
        face.src = `/plaza/feelings/${d.feeling}.png`;
        face.alt = '';
        const name = FEELINGS.find((f) => f.name.toLowerCase() === d.feeling)?.name ?? d.feeling;
        caption.append(face, `${name} · ${new Date(d.created * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`);
        // Opens an email naming the drawing, and copies the same for where there's no mail app.
        const report = document.createElement('a');
        report.className = 'mv-report';
        report.href = `mailto:${AUTHOR.email}?subject=${encodeURIComponent(`Report a doodle: ${d.id}`)}`;
        report.dataset.copy = `${AUTHOR.email} (report a doodle: ${d.id})`;
        report.dataset.copied = 'Address copied';
        report.setAttribute('aria-label', `Report ${img.alt.toLowerCase()}, by email`);
        const label = document.createElement('span');
        label.className = 'label';
        label.textContent = 'Report';
        report.append(label);
        caption.append(report);
        card.append(img, caption);
        return card;
      }),
    );
    board.hidden = false;
  })();

  render();
  return () => {
    themed.disconnect();
    left = true;
    cancelAnimationFrame(frame);
    cancelAnimationFrame(raf);
    set?.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
    removeEventListener('keydown', onKey);
  };
}

/** The drawing's pixels packed one bit each, as worker/doodles.js takes them: rows top to bottom, the first pixel the top bit. */
export function packInk(ink: Uint8Array) {
  const out = new Uint8Array((W * H) / 8);
  for (let i = 0; i < ink.length; i++) if (ink[i]) out[i >> 3] |= 0x80 >> (i & 7);
  return out;
}

function toBase64(bytes: Uint8Array) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

/**
 * The drawing as it's posted: a 320 by 120 PNG of only its black, the white made transparent, as
 * the plaza's ink pictures are (PICTURES in src/data/plaza.ts).
 */
export function inkPicture(ink: Uint8Array) {
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d')!;
  const image = ctx.createImageData(W, H);
  for (let i = 0; i < ink.length; i++) image.data[i * 4 + 3] = ink[i] ? 255 : 0;
  ctx.putImageData(image, 0, 0);
  return out.toDataURL('image/png');
}
