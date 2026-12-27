// The verdict on a Switch serial number for /which/. It is worked out on the page and goes nowhere.
import { SERIALS } from '../data/models.ts';

export function switchSerial(typed: string): string {
  const serial = typed.replace(/[\s-]/g, '').toUpperCase();
  if (!serial) return '';
  if (/^X[KJT]/.test(serial)) return 'This is a later kind of Switch (revised, Lite or OLED). Modding it means soldering a chip.';
  if (!/^X[A-Z]{2}\d{11}$/.test(serial))
    return `${serial.length < 14 ? 'Keep typing.' : "That doesn't look right."} A serial number is 14 characters: three letters starting with X, then eleven numbers.`;
  const range = SERIALS.find((r) => serial.startsWith(r.prefix));
  if (!range) return "The published lists don't cover serials starting like this, so this page can't say.";
  if (!range.unsure || !range.patched) return 'Unsure. Some with serials like this are early and some are not. It takes a test on the console to know.';
  if (serial < range.unsure) return 'Likely an early, unpatched Switch.';
  if (serial < range.patched) return 'Unsure: this is in the band where some are unpatched and some are not. It takes a test on the console to know.';
  return 'Likely patched: modding it would mean soldering a chip.';
}
