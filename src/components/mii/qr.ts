// Reads a Mii from a picture of its QR code, in the browser, for the /mii/ viewer.
import { miiFromQr } from './data';

/** The 96 Mii bytes in a QR code image (3DS, Wii U, Miitomo or Tomodachi Life). */
export async function miiFromQrImage(image: Blob): Promise<Uint8Array> {
  const { default: jsQR } = await import('jsqr');
  const bitmap = await createImageBitmap(image).catch(() => {
    throw new Error("Couldn't read that picture. Try a JPG or PNG.");
  });
  // A phone photo is read no bigger than this on its long side: full size takes seconds.
  const k = Math.min(1, 2048 / Math.max(bitmap.width, bitmap.height));
  const canvas = new OffscreenCanvas(Math.round(bitmap.width * k), Math.round(bitmap.height * k));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Could not read the image');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const qr = jsQR(data, width, height, { inversionAttempts: 'attemptBoth' });
  if (!qr) throw new Error('No QR code found in that image');
  return miiFromQr(Uint8Array.from(qr.binaryData));
}

/**
 * Watches a camera for a Mii QR code (the /mii/ viewer's Scan with camera): reads a few frames a
 * second until one holds a Mii, then resolves with its bytes. The frames are read here, in the
 * browser, and never leave it. `onOther` hears about a QR code that isn't a Mii's. Stops when
 * `signal` aborts.
 */
export async function scanForMii(video: HTMLVideoElement, signal: AbortSignal, onOther: () => void): Promise<Uint8Array> {
  const { default: jsQR } = await import('jsqr');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Could not read the camera');
  // Mii codes are dense, so frames are read near full size, but no bigger than this on their long side.
  const MAX = 1280;
  while (!signal.aborted) {
    await new Promise((done) => setTimeout(done, 140));
    if (signal.aborted || video.readyState < 2 || !video.videoWidth) continue;
    const k = Math.min(1, MAX / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * k);
    canvas.height = Math.round(video.videoHeight * k);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const qr = jsQR(data, width, height, { inversionAttempts: 'dontInvert' });
    if (!qr) continue;
    try {
      return await miiFromQr(Uint8Array.from(qr.binaryData));
    } catch {
      onOther();
    }
  }
  throw new DOMException('Scan stopped', 'AbortError');
}
