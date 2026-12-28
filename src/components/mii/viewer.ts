// The /mii/ page: load a Mii from a QR code image or a code, see it in 3D, copy its code.
import { lessMovement } from '../../scripts/settings';
import * as THREE from 'three';
import { FAVORITE_COLORS, FAVORITE_COLOR_NAMES, MII_SIZE, decodeMii, encodeMii, lookOnly, miiDetails, miiInfo, miiToQr, withCopying } from './data';
import { loadMiiKit } from './kit';
import { miiFromQrImage, scanForMii } from './qr';
import { MiiSet, TALLEST, miiPortrait, newMii, restPose, withLook } from './rig';
import type { MiiLook } from '../plaza/types';

/** Starts the viewer. Resolves to a function that stops it and frees its GPU memory. */
export async function mount(root: HTMLElement): Promise<() => void> {
  const need = <E extends Element>(el: E | null): E => {
    if (!el) throw new Error('Mii page markup is incomplete');
    return el;
  };
  const canvas = need(root.querySelector('canvas'));
  const stage = need(root.querySelector<HTMLElement>('[data-stage]'));
  const file = need(root.querySelector<HTMLInputElement>('[data-file]'));
  const code = need(root.querySelector<HTMLInputElement>('[data-code]'));
  const copy = need(root.querySelector<HTMLButtonElement>('[data-copy]'));
  const pickButton = root.querySelector<HTMLButtonElement>('[data-pick]');
  const pickPanel = root.querySelector<HTMLElement>('[data-pick-panel]');
  const pickGroups = root.querySelector<HTMLElement>('[data-pick-groups]');
  const pickSearch = root.querySelector<HTMLInputElement>('[data-pick-search]');
  const pickNone = root.querySelector<HTMLElement>('[data-pick-none]');
  const pickClose = root.querySelector<HTMLButtonElement>('[data-pick-close]');
  const make = root.querySelector<HTMLButtonElement>('[data-make]');
  const suggest = root.querySelector<HTMLButtonElement>('[data-suggest]');
  const toBooth = root.querySelector<HTMLAnchorElement>('[data-to-booth]');
  const box = root.querySelector<HTMLDialogElement>('[data-suggest-box]');
  const crowdEl = root.querySelector<HTMLScriptElement>('[data-crowd]');
  const groupsEl = root.querySelector<HTMLScriptElement>('[data-groups]');
  const name = need(root.querySelector<HTMLElement>('[data-name]'));
  const status = need(root.querySelector<HTMLElement>('[data-status]'));
  const scanButton = root.querySelector<HTMLButtonElement>('[data-scan]');
  const scanView = root.querySelector<HTMLElement>('[data-scan-view]');
  const scanClose = root.querySelector<HTMLButtonElement>('[data-scan-close]');
  const video = scanView?.querySelector('video') ?? null;
  const info = root.querySelector<HTMLElement>('[data-info]');
  const makeQr = root.querySelector<HTMLButtonElement>('[data-make-qr]');
  const qrPanel = root.querySelector<HTMLElement>('[data-qr-panel]');
  const qrCanvas = root.querySelector<HTMLCanvasElement>('[data-qr]');
  const qrTitle = root.querySelector<HTMLElement>('[data-qr-title]');
  const qrSave = root.querySelector<HTMLButtonElement>('[data-qr-save]');
  const qrClose = root.querySelector<HTMLButtonElement>('[data-qr-close]');
  const qrName = root.querySelector<HTMLElement>('[data-qr-name]');
  const qrFace = root.querySelector<HTMLElement>('[data-qr-face]');
  const qrCopy = root.querySelector<HTMLInputElement>('[data-qr-copy]');
  const qrCopyRow = root.querySelector<HTMLElement>('[data-qr-copy-row]');
  /** The Mii on the stage, and what it's called. */
  let current: Uint8Array | null = null;
  let currentName = '';
  const crowd: ({ name: string; code: string } & Pick<MiiLook, 'parts' | 'leftEye'>)[] = crowdEl?.textContent ? JSON.parse(crowdEl.textContent) : [];
  const groups: { label: string; names: string[] }[] = groupsEl?.textContent ? JSON.parse(groupsEl.textContent) : [];

  // The camera button shows from the start where there is a camera to ask for, not once the
  // Mii engine has loaded, so the row of buttons doesn't shift.
  if (scanButton && 'mediaDevices' in navigator) scanButton.hidden = false;
  const kit = await loadMiiKit();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);

  let set: MiiSet | null = null;
  let yaw = 0;
  let spin = 0;
  let shown = 0;

  const say = (text: string, error = false) => {
    status.textContent = text;
    status.toggleAttribute('data-error', error);
    code.setAttribute('aria-invalid', String(error));
  };

  /**
   * Shows `mii` after a beat, with the stage's outline shining meanwhile (data-busy): making a Mii
   * holds the page for a moment, so the outline is drawn first, and the Mii takes its place on the
   * first frame it is drawn in (`frame`).
   */
  let unbusy = false;
  function load(mii: Uint8Array, labelOverride?: string, then?: () => void) {
    stage.dataset.busy = '';
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (show(mii, labelOverride)) then?.();
        unbusy = true;
      }),
    );
  }

  /**
   * Shows `mii`, in the look the code can't carry when it is one of the plaza's (LOOKS in src/data/plaza.ts).
   * One that can't be drawn leaves the last one there, and gives false.
   */
  function show(mii: Uint8Array, labelOverride?: string) {
    stopScan();
    const drawn = withLook(kit, mii, crowd.find((c) => c.code === encodeMii(mii)));
    const next = new MiiSet(kit, renderer, [drawn], { resolution: 512, happy: true, shadows: true });
    next.build();
    if (!next.hasHead(0)) {
      next.dispose();
      say("That Mii can't be drawn. Its code may be damaged.", true);
      return false;
    }
    set?.dispose();
    set = next;
    scene.add(set.group);
    const about = miiInfo(mii);
    name.textContent = labelOverride || (about.creator ? `${about.name} by ${about.creator}` : about.name);
    current = mii;
    // Only a Mii of the visitor's own can be suggested: not one that looks just like a plaza Mii.
    // Still pressable: it then says why.
    suggest?.setAttribute('aria-disabled', String(!!suggestable(mii).reason));
    currentName = labelOverride || about.name || 'Mii';
    describe(mii);
    if (qrPanel) qrPanel.hidden = true;
    if (makeQr) makeQr.hidden = mii.length !== MII_SIZE;
    code.value = encodeMii(mii);
    // After the #, so the Mii goes along in the browser only and is never sent (booth.astro reads it).
    if (toBooth) toBooth.hash = code.value;
    yaw = 0;
    shown = performance.now();
    // The same view for every Mii, framed for the tallest there can be, so each shows at its own
    // height beside the last: a short one small, a tall one tall.
    camera.position.set(0, TALLEST * 0.6, TALLEST * 2.75);
    camera.lookAt(0, TALLEST * 0.52, 0);
    say('');
    return true;
  }

  const lookCode = (mii: Uint8Array) => {
    const look = lookOnly(mii);
    return look ? encodeMii(look) : '';
  };
  let plazaLooks: Set<string> | null = null;
  /** `mii`'s look, ready to suggest, or why it can't be. */
  function suggestable(mii: Uint8Array) {
    plazaLooks ??= new Set([...crowd.map((c) => c.code), root.dataset.initial ?? ''].flatMap((c) => lookCode(decodeMii(c) ?? new Uint8Array()) || []));
    const code = lookCode(mii);
    const reason = !code ? 'This Mii can’t be drawn on the plaza' : plazaLooks.has(code) ? 'Load, scan or make a Mii of your own first' : '';
    return { code, reason };
  }

  // Suggest for the plaza: only the look is sent (lookOnly), and the Worker blanks it again.
  let sending = false;
  /** The Mii the dialog is showing, whatever comes onto the stage meanwhile. */
  let offered = '';
  const boxNote = box?.querySelector<HTMLElement>('[data-suggest-note]');
  const boxSend = box?.querySelector<HTMLButtonElement>('[data-suggest-send]');
  const boxCancel = box?.querySelector<HTMLButtonElement>('[data-suggest-cancel]');
  function boxState(state: 'ask' | 'sending' | 'sent' | 'error', text = '') {
    sending = state === 'sending';
    if (boxNote) boxNote.textContent = text;
    boxNote?.toggleAttribute('data-error', state === 'error');
    if (boxSend) {
      boxSend.disabled = sending;
      boxSend.hidden = state === 'sent';
      boxSend.textContent = sending ? 'Sending...' : 'Send';
    }
    if (boxCancel) {
      boxCancel.disabled = sending;
      boxCancel.textContent = state === 'sent' ? 'Close' : 'Cancel';
    }
  }
  suggest?.addEventListener('click', () => {
    if (!current || !box) return;
    const { code, reason } = suggestable(current);
    if (reason) return say(reason);
    offered = code;
    stopScan();
    // Drawn and read in the same task: the canvas doesn't keep its picture afterwards.
    renderer.render(scene, camera);
    const picture = box.querySelector('img');
    if (picture) picture.src = canvas.toDataURL();
    boxState('ask');
    box.showModal();
  });
  boxSend?.addEventListener('click', async () => {
    boxState('sending', 'Sending...');
    boxNote?.focus();
    try {
      // Given up on after a while, since the dialog can't be closed meanwhile.
      const res = await fetch('/api/miis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mii: offered }), signal: AbortSignal.timeout(20000) });
      if (res.ok) boxState('sent', 'Thanks! Coburn will take a look.');
      else boxState('error', ((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? 'That didn’t go through. Try again in a bit.');
    } catch {
      boxState('error', 'That didn’t go through. Check your connection and try again.');
    }
    (boxSend.hidden ? boxCancel : boxSend)?.focus();
  });
  boxCancel?.addEventListener('click', () => box?.close());
  // Not closed while sending: neither by Escape nor the back gesture.
  box?.addEventListener('keydown', (e) => sending && e.key === 'Escape' && e.preventDefault());
  box?.addEventListener('cancel', (e) => sending && e.preventDefault());
  box?.addEventListener('close', () => sending && box.showModal());

  /**
   * Fills the info card from the Mii's data. Birthdays show only for Miis a visitor brings, never the
   * plaza's own (real people's, and Coburn's).
   */
  function describe(mii: Uint8Array) {
    if (!info) return;
    if (mii.length !== MII_SIZE) {
      info.hidden = true;
      return;
    }
    const d = miiDetails(mii);
    const plaza = crowd.some((c) => c.code === encodeMii(mii));
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const rows: [string, string | HTMLElement][] = [];
    if (d.creator) rows.push(['Made by', d.creator]);
    if (d.device) rows.push(['Made on', d.made ? `${d.device}, ${months[d.made.getUTCMonth()]} ${d.made.getUTCFullYear()}` : d.device]);
    if (d.birthday && !plaza) rows.push(['Birthday', `${d.birthday.day} ${months[d.birthday.month - 1]}`]);
    const swatch = document.createElement('span');
    const sw = document.createElement('span');
    sw.className = 'swatch';
    sw.style.background = `#${FAVORITE_COLORS[d.favoriteColor].toString(16).padStart(6, '0')}`;
    swatch.append(sw, FAVORITE_COLOR_NAMES[d.favoriteColor]);
    rows.push(['Favourite colour', swatch]);
    const scale = (v: number, low: string, high: string) => (v < 43 ? low : v > 84 ? high : 'Average');
    rows.push(['Height', scale(d.height, 'Short', 'Tall')]);
    rows.push(['Build', scale(d.build, 'Slim', 'Heavy')]);
    rows.push(['Copying', d.copyable ? 'Allowed' : 'Not allowed']);
    if (d.special) rows.push(['Special Mii', 'Gold pants']);
    info.replaceChildren(
      ...rows.map(([label, value]) => {
        const row = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = label;
        dd.append(value);
        row.append(dt, dd);
        return row;
      }),
    );
    info.hidden = false;
  }

  // Make QR code: the Mii as a real Mii QR code (miiToQr), which a 3DS, Wii U or Miitomo can scan,
  // on a card with its face and name. A Mii its maker locked against copying can be given a code
  // that allows it (`withCopying`): ticking the box remakes the code.
  let qrFacePicture: HTMLCanvasElement | null = null;
  async function drawQr() {
    if (!current || !qrCanvas || !qrPanel) return;
    const copyable = (current[1] & 1) === 1;
    if (qrCopyRow) qrCopyRow.hidden = copyable;
    const mii = !copyable && qrCopy?.checked ? withCopying(current, true) : current;
    const [{ default: QRCode }, payload] = await Promise.all([import('qrcode'), miiToQr(mii)]);
    // The highest error correction, so the code still reads with the Mii's face over its middle,
    // as on the codes Mii Maker makes.
    await QRCode.toCanvas(qrCanvas, [{ data: payload, mode: 'byte' }], { errorCorrectionLevel: 'H', margin: 1, width: 640 });
    // A white square in the code's middle with Mii in it, traced from a code Mii Maker made
    // (public/mii/qr-mii.svg), as big as on theirs: the highest error correction above reads
    // through it.
    const ctx = qrCanvas.getContext('2d');
    if (!ctx) return;
    const W = qrCanvas.width;
    const gap = Math.round(W * QR_GAP);
    ctx.fillStyle = '#fff';
    ctx.fillRect((W - gap) / 2, (W - gap) / 2, gap, gap);
    const word = await qrWord();
    const wide = gap * 0.86;
    const tall = (wide * word.height) / word.width;
    ctx.drawImage(word, (W - wide) / 2, (W - tall) / 2, wide, tall);
  }
  /** The traced Mii lettering (the browser keeps it, so asking again is free, and a failed load can be tried again). */
  const qrWord = () =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("The QR code couldn't load. Check your connection and try again."));
      img.src = '/mii/qr-mii.svg';
    });
  /** The square gap in the code's middle, as a share of its width: as on Mii Maker's own codes, within what the error correction covers. */
  const QR_GAP = 0.33;
  /** The Mii's favourite colour, as #rrggbb. */
  const favourite = (mii: Uint8Array) => `#${FAVORITE_COLORS[miiDetails(mii).favoriteColor].toString(16).padStart(6, '0')}`;
  makeQr?.addEventListener('click', async () => {
    const mii = current;
    if (!mii || !qrPanel) return;
    try {
      if (qrCopy) qrCopy.checked = false;
      const look = crowd.find((c) => c.code === encodeMii(mii));
      qrFacePicture = miiPortrait(kit, portraits(), withLook(kit, mii, look), 160);
      await drawQr();
      // Another Mii came on while the code was being made: this card would mix the two up.
      if (current !== mii) return;
      if (qrTitle) qrTitle.textContent = `Take ${currentName} home`;
      if (qrName) qrName.textContent = currentName;
      if (qrFacePicture) {
        const small = document.createElement('canvas');
        small.width = small.height = 80;
        small.getContext('2d')?.drawImage(qrFacePicture, 0, 0, 80, 80);
        qrFace?.replaceChildren(small);
      } else qrFace?.replaceChildren();
      // The card's band in the Mii's favourite colour, as Mii Maker colours everything of theirs.
      qrPanel.style.setProperty('--fav', favourite(mii));
      qrPanel.hidden = false;
      if (pickPanel) setPicker(false);
      qrPanel.scrollIntoView({ behavior: lessMovement() ? 'auto' : 'smooth', block: 'nearest' });
      say('');
    } catch (err) {
      say(err instanceof Error ? err.message : String(err), true);
    }
  });
  qrCopy?.addEventListener('change', () => void drawQr().catch((err) => say(err instanceof Error ? err.message : String(err), true)));
  qrClose?.addEventListener('click', () => {
    if (qrPanel) qrPanel.hidden = true;
    makeQr?.focus({ preventScroll: true });
  });
  // Saves the card as a picture, as it shows: the face and name in the band of the Mii's favourite
  // colour, the code, the site under it.
  qrSave?.addEventListener('click', () => {
    if (!qrCanvas) return;
    const W = 420;
    const band = 84;
    const side = 30;
    const frame = W - side * 2;
    const out = document.createElement('canvas');
    out.width = W;
    out.height = band + 22 + frame + 52;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    const font = getComputedStyle(document.body).fontFamily;
    ctx.beginPath();
    ctx.roundRect(0, 0, out.width, out.height, 28);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, out.width, out.height);
    const fav = qrPanel?.style.getPropertyValue('--fav') || '#2aa6e8';
    // The band's lighter top, 30% of the way to white, as the card's CSS mixes it.
    const n = parseInt(fav.slice(1), 16);
    const light = [16, 8, 0].map((shift) => Math.round(((n >> shift) & 255) * 0.7 + 255 * 0.3));
    const g = ctx.createLinearGradient(0, 0, 0, band);
    g.addColorStop(0, `rgb(${light.join(',')})`);
    g.addColorStop(1, fav);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, band);
    ctx.restore();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(side + 26, band / 2, 26, 0, Math.PI * 2);
    ctx.fill();
    if (qrFacePicture) ctx.drawImage(qrFacePicture, side, band / 2 - 26, 52, 52);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = `800 24px ${font}`;
    ctx.fillText(currentName, side + 66, band / 2 + 2, W - side * 2 - 66);
    ctx.font = `600 15px ${font}`;
    ctx.fillText('Mii QR Code', side + 66, band / 2 + 22);
    const top = band + 22;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrCanvas, side, top, frame, frame);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7a878d';
    ctx.font = `700 15px ${font}`;
    ctx.fillText(root.querySelector('.mii-qr-foot')?.textContent ?? '', W / 2, out.height - 20);
    out.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${currentName.replace(/[^\w -]+/g, '').trim() || 'mii'} QR code.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, 'image/png');
  });

  async function fromImage(image: Blob) {
    try {
      load(await miiFromQrImage(image));
    } catch (err) {
      say(err instanceof Error ? err.message : String(err), true);
    }
  }

  // Scan with camera: a live view over the stage, read in the browser until it finds a Mii.
  let scanning: { stream: MediaStream; stop: AbortController } | null = null;
  /** Set once the page is left, for work that finishes after that (the camera's permission prompt). */
  let left = false;
  /** Set while the browser asks for the camera, so a second press doesn't start another. */
  let asking = false;
  function stopScan() {
    if (!scanning) return;
    scanning.stop.abort();
    for (const track of scanning.stream.getTracks()) track.stop();
    scanning = null;
    if (video) video.srcObject = null;
    // Only from inside the camera's view: picking another Mii has its own place to go.
    if (scanView?.contains(document.activeElement)) scanButton?.focus({ preventScroll: true });
    if (scanView) scanView.hidden = true;
  }
  async function startScan() {
    if (scanning || asking || !video || !scanView) return;
    asking = true;
    say('Asking to use your camera...');
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
    } catch (err) {
      const kind = err instanceof DOMException ? err.name : '';
      say(
        kind === 'NotAllowedError'
          ? 'The camera was turned down. You can load a picture of the QR code instead.'
          : kind === 'NotFoundError' || kind === 'OverconstrainedError'
            ? 'No camera found. You can load a picture of the QR code instead.'
            : 'The camera could not start. You can load a picture of the QR code instead.',
        true,
      );
      return;
    } finally {
      asking = false;
    }
    if (left) {
      for (const track of stream.getTracks()) track.stop();
      return;
    }
    const stop = new AbortController();
    scanning = { stream, stop };
    video.srcObject = stream;
    scanView.hidden = false;
    await video.play().catch(() => {});
    say('Looking for a Mii QR code...');
    let warned = false;
    try {
      const mii = await scanForMii(video, stop.signal, () => {
        if (!warned) say("That QR code isn't a Mii. Try a Mii's QR code.", true);
        warned = true;
      });
      stopScan();
      load(mii, undefined, () => say('Scanned!'));
    } catch {
      // Stopped: cancelled, or the page was left.
    }
  }
  if (scanButton && 'mediaDevices' in navigator) {
    scanButton.addEventListener('click', () => void startScan());
  }
  scanClose?.addEventListener('click', () => {
    stopScan();
    say('');
  });
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    if (scanning) {
      stopScan();
      say('');
    } else if (pickPanel?.contains(document.activeElement)) closePicker();
  };
  addEventListener('keydown', onKey);
  // The camera goes off as soon as the tab is hidden, not left running in the background.
  const onHide = () => {
    if (document.hidden && scanning) {
      stopScan();
      say('');
    }
  };
  document.addEventListener('visibilitychange', onHide);

  const initial = decodeMii(root.dataset.initial ?? '');
  if (initial) show(initial);
  delete root.dataset.loading;

  file.addEventListener('change', () => {
    const f = file.files?.[0];
    if (f) fromImage(f);
    file.value = '';
  });
  code.addEventListener('input', () => {
    const mii = decodeMii(code.value);
    if (mii) show(mii);
    else say(code.value.trim() ? 'That is not a Mii code' : '', Boolean(code.value.trim()));
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.value);
      say('Mii code copied to clipboard!');
    } catch {
      code.select();
      say('Your browser blocked the copy. The code is selected, so you can copy it yourself.', true);
    }
  });
  // A brand new Mii, made the way the plaza makes the strangers who fill its crowd.
  make?.addEventListener('click', () => {
    const mii = newMii(kit);
    if (!mii) return say('That one came out wrong. Try again!', true);
    load(mii, 'New Mii', () => say('A brand new Mii, made just now. Make a QR code to keep it!'));
  });

  // The picker: every plaza Mii as a face and a name, in groups, searchable. The faces are drawn
  // here, a few a frame as they scroll into view, by a small renderer kept for pictures, so the
  // one on show never flickers.
  let faces: THREE.WebGLRenderer | null = null;
  /** The small renderer kept for pictures of faces (the picker's, the QR card's). */
  function portraits() {
    faces ??= new THREE.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true });
    faces.setPixelRatio(1);
    return faces;
  }
  const toDraw: { slot: HTMLElement; mii: Uint8Array; look: (typeof crowd)[number] }[] = [];
  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        seen.unobserve(e.target);
        const el = e.target as HTMLElement;
        const look = crowd.find((c) => c.name === el.dataset.name);
        const mii = look && decodeMii(look.code);
        if (look && mii) toDraw.push({ slot: el, mii, look });
      }
    },
    { rootMargin: '200px' },
  );
  const FACE = 64;
  function drawFaces() {
    if (!toDraw.length) return;
    const renderer = portraits();
    const size = Math.round(FACE * Math.min(devicePixelRatio, 2));
    for (const { slot, mii, look } of toDraw.splice(0, 2)) {
      const picture = miiPortrait(kit, renderer, withLook(kit, mii, look), size);
      if (!picture) continue;
      picture.setAttribute('aria-hidden', 'true');
      slot.replaceWith(picture);
    }
  }
  const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let built = false;
  function buildPicker() {
    if (built || !pickGroups) return;
    built = true;
    for (const g of groups) {
      const block = document.createElement('div');
      block.dataset.group = '';
      const title = document.createElement('h3');
      title.textContent = g.label;
      const list = document.createElement('ul');
      for (const n of g.names) {
        const li = document.createElement('li');
        li.dataset.key = norm(n);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mii-pick-face';
        b.dataset.sfx = '';
        const blank = document.createElement('span');
        blank.className = 'mii-pick-blank';
        blank.dataset.name = n;
        const label = document.createElement('span');
        label.textContent = n;
        b.append(blank, label);
        b.addEventListener('click', () => {
          const look = crowd.find((c) => c.name === n);
          const mii = look && decodeMii(look.code);
          if (!mii) return;
          load(mii, n, () => say(`${n}, from the plaza.`));
          setPicker(false);
          pickButton?.focus({ preventScroll: true });
          stage.scrollIntoView({ behavior: lessMovement() ? 'auto' : 'smooth', block: 'nearest' });
        });
        li.append(b);
        list.append(li);
        seen.observe(blank);
      }
      block.append(title, list);
      pickGroups.append(block);
    }
  }
  function filterPicker() {
    if (!pickGroups) return;
    const q = norm(pickSearch?.value.trim() ?? '');
    let any = false;
    for (const block of pickGroups.querySelectorAll<HTMLElement>('[data-group]')) {
      let shown = 0;
      for (const li of block.querySelectorAll<HTMLElement>('li')) {
        const hit = !q || (li.dataset.key ?? '').includes(q);
        li.hidden = !hit;
        if (hit) shown++;
      }
      block.hidden = shown === 0;
      if (shown) any = true;
    }
    if (pickNone) pickNone.hidden = any;
  }
  function setPicker(open: boolean) {
    if (!pickPanel) return;
    if (open) buildPicker();
    pickPanel.hidden = !open;
    pickButton?.setAttribute('aria-expanded', String(open));
    if (open) {
      if (qrPanel) qrPanel.hidden = true;
      pickSearch?.focus({ preventScroll: true });
      pickPanel.scrollIntoView({ behavior: lessMovement() ? 'auto' : 'smooth', block: 'nearest' });
    }
  }
  pickButton?.addEventListener('click', () => setPicker(pickPanel ? pickPanel.hidden === true : false));
  const closePicker = () => {
    setPicker(false);
    pickButton?.focus();
  };
  pickClose?.addEventListener('click', closePicker);
  pickSearch?.addEventListener('input', filterPicker);
  const onPaste = (e: ClipboardEvent) => {
    const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith('image/'));
    const blob = item?.getAsFile();
    if (!blob) return;
    e.preventDefault();
    fromImage(blob);
  };
  addEventListener('paste', onPaste);
  stage.addEventListener('dragover', (e) => {
    e.preventDefault();
    stage.dataset.drop = '';
  });
  stage.addEventListener('dragleave', () => delete stage.dataset.drop);
  stage.addEventListener('drop', (e) => {
    e.preventDefault();
    delete stage.dataset.drop;
    const f = e.dataTransfer?.files[0];
    if (f) fromImage(f);
  });

  let dragX: number | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    dragX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (dragX === null) return;
    spin = (e.clientX - dragX) * 0.012;
    yaw += spin;
    dragX = e.clientX;
  });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => (dragX = null));

  const calm = lessMovement();
  const pose = restPose();
  let blinkAt = 2;
  let last = performance.now();

  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now / 1000;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if (set) {
      if (dragX === null) {
        spin *= Math.exp(-4 * dt);
        yaw += spin;
        yaw *= Math.exp(-1.5 * dt);
      }
      // Wave hello for a moment after a new Mii arrives, then idle.
      const since = (now - shown) / 1000;
      const wave = calm ? 0 : Math.max(0, Math.min(1, since * 4, (2.2 - since) * 4));
      const breathe = calm ? 0 : Math.sin(t * 2.1) * 0.02;
      Object.assign(pose, restPose(), { yaw, outL: 0.14 + breathe, outR: 0.14 + breathe });
      pose.outR += (1.35 - pose.outR) * wave;
      pose.swingR = 0.25 * wave;
      pose.elbowR = 0.14 + (1.42 + Math.sin(t * 12) * 0.32) * wave;
      pose.twistR = 0.24 * wave;
      pose.tilt = 0.09 * wave + (calm ? 0 : Math.sin(t * 0.9) * 0.03);
      if (t > blinkAt + 0.14) blinkAt = t + 2 + Math.random() * 3;
      pose.expr = wave > 0.35 ? 2 : t > blinkAt && !calm ? 1 : 0;
      set.setPose(0, pose);
      set.commit();
    }
    renderer.render(scene, camera);
    if (unbusy) {
      unbusy = false;
      delete stage.dataset.busy;
    }
    drawFaces();
    raf = requestAnimationFrame(frame);
  }
  let raf = requestAnimationFrame(frame);

  return () => {
    left = true;
    cancelAnimationFrame(raf);
    stopScan();
    removeEventListener('paste', onPaste);
    removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onHide);
    set?.dispose();
    seen.disconnect();
    faces?.dispose();
    faces?.forceContextLoss();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
