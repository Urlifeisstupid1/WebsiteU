// Mii data in the 3DS / Wii U format (FFLStoreData, 96 bytes): the bytes inside every Mii QR code.
// No DOM and no three.js, so the build and the browser share it.

/** Size of one Mii (FFLStoreData / Ver3StoreData). */
export const MII_SIZE = 96;

/** Fields read straight from the Mii bytes. */
export interface MiiInfo {
  name: string;
  creator: string;
  /** 0 male, 1 female. */
  gender: 0 | 1;
  /** Index into the 12 favorite colors. */
  favoriteColor: number;
  /** 0..127, 64 is the Mii Maker default. */
  height: number;
  /** 0..127, 64 is the Mii Maker default. */
  build: number;
}

// AES-CCM key Nintendo uses for Mii QR codes on 3DS, Wii U and Miitomo.
const QR_KEY = new Uint8Array([0x59, 0xfc, 0x81, 0x7e, 0x64, 0x46, 0xea, 0x61, 0x90, 0x34, 0x7b, 0x20, 0xe9, 0xbd, 0xce, 0x52]);
const QR_NONCE = 8;
const QR_CIPHER = 0x58;
const QR_TAG = 16;

/**
 * Decrypts the raw bytes of a Mii QR code into 96 bytes of Mii data. QR codes from Tomodachi Life
 * and other games carry extra data after the Mii; it is ignored.
 */
export async function miiFromQr(payload: Uint8Array): Promise<Uint8Array> {
  if (payload.length < QR_NONCE + QR_CIPHER + QR_TAG) throw new Error(`Not a Mii QR code (${payload.length} bytes)`);
  const nonce = payload.slice(0, QR_NONCE);
  // CCM payload blocks use counter A1 = [L-1 = 2][nonce + 4 zero bytes][counter = 1].
  const counter = new Uint8Array(16);
  counter[0] = 2;
  counter.set(nonce, 1);
  counter[15] = 1;
  const key = await crypto.subtle.importKey('raw', QR_KEY, 'AES-CTR', false, ['decrypt']);
  const plain = new Uint8Array(
    await crypto.subtle.decrypt({ name: 'AES-CTR', counter, length: 24 }, key, payload.slice(QR_NONCE, QR_NONCE + QR_CIPHER)),
  );
  const mii = new Uint8Array(MII_SIZE);
  mii.set(plain.subarray(0, 12), 0);
  mii.set(nonce, 12);
  mii.set(plain.subarray(12), 20);
  if (!checksumOk(mii)) throw new Error('Not a Mii QR code (checksum mismatch)');
  return mii;
}

/**
 * The bytes of a Mii QR code for `mii`, the reverse of `miiFromQr`: AES-CCM with Nintendo's key, as a
 * 3DS, Wii U or Miitomo makes them, so any of them can scan it. The Mii's own bytes 12 to 19 are the
 * nonce, and the rest is encrypted and sealed with a 16-byte tag.
 */
export async function miiToQr(mii: Uint8Array): Promise<Uint8Array> {
  if (!checksumOk(mii)) throw new Error('Not a Mii that can be made into a QR code');
  const nonce = mii.slice(12, 12 + QR_NONCE);
  const plain = new Uint8Array(QR_CIPHER);
  plain.set(mii.subarray(0, 12), 0);
  plain.set(mii.subarray(20), 12);
  // CCM with an 8-byte nonce padded to 12 (L = 3), as decryption reads it: block A_i is
  // [L-1 = 2][nonce + 4 zero bytes][counter i, 3 bytes].
  const block = (flags: number, tail: number) => {
    const b = new Uint8Array(16);
    b[0] = flags;
    b.set(nonce, 1);
    b[13] = (tail >> 16) & 0xff;
    b[14] = (tail >> 8) & 0xff;
    b[15] = tail & 0xff;
    return b;
  };
  const key = await crypto.subtle.importKey('raw', QR_KEY, 'AES-CBC', false, ['encrypt']);
  const ctrKey = await crypto.subtle.importKey('raw', QR_KEY, 'AES-CTR', false, ['encrypt']);
  // The tag: a CBC-MAC over B0 (flags: no associated data, a 16-byte tag, L = 3; then the length)
  // and the message, then encrypted with counter block A0. Nintendo's tag covers the message with 8
  // zero bytes after it (where the nonce was taken out), 96 bytes, though only 88 are stored.
  const sealedLength = QR_CIPHER + QR_NONCE;
  const padded = new Uint8Array(16 + Math.ceil(sealedLength / 16) * 16);
  padded.set(block(0x08 * ((QR_TAG - 2) / 2) + 2, sealedLength), 0);
  padded.set(plain, 16);
  const chained = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CBC', iv: new Uint8Array(16) }, key, padded));
  const mac = chained.slice(padded.length - 16, padded.length);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CTR', counter: block(2, 0), length: 24 }, ctrKey, mac));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CTR', counter: block(2, 1), length: 24 }, ctrKey, plain));
  const out = new Uint8Array(QR_NONCE + QR_CIPHER + QR_TAG);
  out.set(nonce, 0);
  out.set(cipher, QR_NONCE);
  out.set(sealed, QR_NONCE + QR_CIPHER);
  return out;
}

/** CRC-16/XMODEM over the first 94 bytes, stored big endian in the last two. */
function crc16(data: Uint8Array) {
  let crc = 0;
  for (const byte of data) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc;
}

/**
 * A copy of `mii` with copying allowed or not (the flag a console checks before it lets anyone
 * copy or edit someone else's Mii), its checksum written afresh to match.
 */
export function withCopying(mii: Uint8Array, allow: boolean) {
  const out = mii.slice();
  out[1] = allow ? out[1] | 1 : out[1] & ~1;
  const crc = crc16(out.subarray(0, MII_SIZE - 2));
  out[94] = crc >> 8;
  out[95] = crc & 0xff;
  return out;
}

export function checksumOk(mii: Uint8Array) {
  return mii.length === MII_SIZE && crc16(mii.subarray(0, MII_SIZE - 2)) === ((mii[94] << 8) | mii[95]);
}

/**
 * The fields that make a Mii look as it does, in the 3DS / Wii U layout (FFLiMiiDataCore in the FFL
 * decompilation): little endian 16-bit words, each field [first bit, bits, values allowed, least],
 * the limits those FFL checks before drawing one (FFLiVerifyCharInfoWithReason).
 */
const LOOK: [number, [number, number, number, number?][]][] = [
  [0x18, [[0, 1, 2], [10, 4, 12]]], // gender, favourite colour
  [0x2e, [[0, 8, 128], [8, 8, 128]]], // height, build
  [0x30, [[1, 4, 12], [5, 3, 6], [8, 4, 12], [12, 4, 12]]], // face shape, skin, wrinkles, make-up
  [0x32, [[0, 8, 132], [8, 3, 8], [11, 1, 2]]], // hair
  [0x34, [[0, 6, 60], [6, 3, 6], [9, 4, 8], [13, 3, 7]]], // eyes
  [0x36, [[0, 5, 8], [5, 4, 13], [9, 5, 19]]],
  [0x38, [[0, 5, 24], [5, 3, 8], [8, 4, 9], [12, 3, 7]]], // eyebrows
  [0x3a, [[0, 5, 12], [5, 4, 13], [9, 5, 19, 3]]],
  [0x3c, [[0, 5, 18], [5, 4, 9], [9, 5, 19]]], // nose
  [0x3e, [[0, 6, 36], [6, 3, 5], [9, 4, 9], [13, 3, 7]]], // mouth
  [0x40, [[0, 5, 19], [5, 3, 6]]], // mouth height, moustache
  [0x42, [[0, 3, 6], [3, 3, 8], [6, 4, 9], [10, 5, 17]]], // beard and moustache
  [0x44, [[0, 4, 9], [4, 3, 6], [7, 4, 8], [11, 5, 21]]], // glasses
  [0x46, [[0, 1, 2], [1, 4, 9], [5, 5, 17], [10, 5, 31]]], // mole
];

/**
 * `mii` with only its look: what may be kept of a Mii someone suggests for the plaza. Built afresh
 * from the fields in LOOK, so everything else is blank: its creator (0x48), the
 * console's ID (0x04), the Mii ID's creation time and console address (0x0C), the birthday, the
 * copying, sharing, region and position flags, and any unused bits. What FFL needs to draw it is the
 * same for every Mii: version 3, "made on a 3DS", an ID that only says it's an ordinary Mii, and
 * "Mii" for its name (0x1A), since FFL won't read a nameless one.
 * Null if `mii` isn't a Mii that can be drawn.
 */
export function lookOnly(mii: Uint8Array): Uint8Array | null {
  if (!checksumOk(mii)) return null;
  const out = new Uint8Array(MII_SIZE);
  out[0x00] = 3;
  out[0x03] = 3 << 4;
  out[0x0c] = 0x80;
  out.set([0x4d, 0, 0x69, 0, 0x69], 0x1a); // "Mii", little endian UTF-16
  for (const [at, fields] of LOOK) {
    const word = mii[at] | (mii[at + 1] << 8);
    let kept = 0;
    for (const [shift, bits, values, least = 0] of fields) {
      const value = (word >> shift) & ((1 << bits) - 1);
      if (value < least || value >= values) return null;
      kept |= value << shift;
    }
    out[at] = kept & 0xff;
    out[at + 1] = kept >> 8;
  }
  const crc = crc16(out.subarray(0, MII_SIZE - 2));
  out[94] = crc >> 8;
  out[95] = crc & 0xff;
  return out;
}

const utf16 = (bytes: Uint8Array) => {
  let s = '';
  for (let i = 0; i + 1 < bytes.length; i += 2) {
    const c = bytes[i] | (bytes[i + 1] << 8);
    if (c === 0) break;
    s += String.fromCharCode(c);
  }
  return s;
};

export function miiInfo(mii: Uint8Array): MiiInfo {
  const flags = mii[0x18] | (mii[0x19] << 8);
  return {
    name: utf16(mii.subarray(0x1a, 0x2e)),
    creator: utf16(mii.subarray(0x48, 0x5c)),
    gender: (flags & 1) as 0 | 1,
    favoriteColor: Math.min(11, (flags >> 10) & 0xf),
    height: mii[0x2e] & 0x7f,
    build: mii[0x2f] & 0x7f,
  };
}

/** The Wii U and 3DS favourite colour names, in FAVORITE_COLORS order. */
export const FAVORITE_COLOR_NAMES = ['Red', 'Orange', 'Yellow', 'Light green', 'Green', 'Blue', 'Light blue', 'Pink', 'Purple', 'Brown', 'White', 'Black'];

/** What a Mii's bytes say about it beyond its looks: the Mii Studio's info card. */
export interface MiiDetails extends MiiInfo {
  /** Month and day, or null when none was set. */
  birthday: { month: number; day: number } | null;
  /** Where it was made: Wii, DS, 3DS or Wii U. */
  device: string | null;
  /** When it was made (the date in its Mii ID), or null when the ID carries none. */
  made: Date | null;
  /** Whether others may copy and edit it. */
  copyable: boolean;
  /** A special Mii (gold pants), handed out by Nintendo rather than made in Mii Maker. */
  special: boolean;
}

/**
 * Reads the rest of a Mii's details (3DS / Wii U layout): the birthday and favourite colour sit
 * beside the gender at 0x18, copying in byte 1, the console it was made on in byte 3, and the Mii ID
 * at 0x0C (big endian) holds whether it's special and when it was made, in 2 second steps from 2010.
 */
export function miiDetails(mii: Uint8Array): MiiDetails {
  const flags = mii[0x18] | (mii[0x19] << 8);
  const month = (flags >> 1) & 0xf;
  const day = (flags >> 5) & 0x1f;
  const id = ((mii[0x0c] << 24) | (mii[0x0d] << 16) | (mii[0x0e] << 8) | mii[0x0f]) >>> 0;
  const ticks = id & 0x0fffffff;
  return {
    ...miiInfo(mii),
    birthday: month >= 1 && month <= 12 && day >= 1 ? { month, day } : null,
    device: (['', 'Wii', 'DS', '3DS', 'Wii U'] as const)[(mii[3] >> 4) & 7] || null,
    made: ticks ? new Date(Date.UTC(2010, 0, 1) + ticks * 2000) : null,
    copyable: (mii[1] & 1) === 1,
    special: (id & 0x80000000) === 0,
  };
}

/** A Mii code is the 96 Mii bytes in base64. It is what `src/data/plaza.ts` stores. */
export function encodeMii(mii: Uint8Array) {
  let s = '';
  for (const b of mii) s += String.fromCharCode(b);
  return btoa(s);
}

/** Reads a Mii code (base64 or hex of the 96 bytes). Returns null when it is not a valid Mii. */
export function decodeMii(code: string): Uint8Array | null {
  const t = code.trim().replace(/\s+/g, '');
  let bytes: Uint8Array;
  if (/^[0-9a-f]+$/i.test(t) && t.length === MII_SIZE * 2) {
    bytes = Uint8Array.from(t.match(/../g) ?? [], (h) => parseInt(h, 16));
  } else {
    try {
      bytes = Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
    } catch {
      return null;
    }
  }
  return checksumOk(bytes) ? bytes : null;
}

/** Wii U favorite colors, used for shirts. Raw sRGB, as FFL shades them. */
export const FAVORITE_COLORS = [
  0xd21e14, 0xff6e19, 0xffd820, 0x78d220, 0x007830, 0x0a48bc, 0x3caade, 0xf55a7d, 0x7328ad, 0x483818, 0xe0e0e0, 0x181814,
];

/** Wii U pants: gray for everyone, blue for your own Mii. */
export const PANTS = { gray: 0x40474e, blue: 0x28407a, red: 0x702015, gold: 0xc0a030 };
