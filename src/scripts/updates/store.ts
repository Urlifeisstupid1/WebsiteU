// Since your last visit: what this browser hasn't seen yet. The site's pages by section come from
// /updates.json (src/lib/updates.ts), fetched only when the page's hash (Base.astro) differs from the
// last one read. The first visit takes everything as seen, so only what's added later is ever new.
// A page counts as seen once it's opened, and a whole section once its index is. What was new as the
// visit began stays marked "New" in its list until the tab closes, even once read (sessionStorage).
import type { UpdateSection, Updates } from '../../lib/updates';

const KEY = 'site_updates';
const FRESH = 'site_updates_fresh';
interface State {
  hash: string;
  /** Every page in the list last read, seen or not. */
  known: string[];
  unseen: Record<UpdateSection, string[]>;
  twins: Record<string, string>;
  /** When this browser first came, so nothing from before counts as new. */
  since: number;
}

export const INDEX: Record<UpdateSection, string> = {
  blog: '/blogs/',
  projects: '/projects/',
  timeline: '/timeline/',
  apps: '/apps/',
};

let state: State | null = null;
let fresh = new Set<string>();
const listeners = new Set<() => void>();

export const onChange = (fn: () => void) => listeners.add(fn);
export const changed = () => listeners.forEach((fn) => fn());

function read<T>(storage: Storage, key: string): T | null {
  try {
    return JSON.parse(storage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

function write(storage: Storage, key: string, value: unknown) {
  try {
    storage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch {
    // Storage that won't take it starts over next time, as a first visit.
  }
}

function usable() {
  try {
    localStorage.setItem('site_updates_probe', '1');
    localStorage.removeItem('site_updates_probe');
    return true;
  } catch {
    return false;
  }
}

const save = () => state && write(localStorage, KEY, state);

/** Folds the site's list into what was known: anything not known before is new, and gone pages drop out. */
function merge(list: Updates, before: State | null): State {
  const all = Object.values(list.sections).flat();
  if (!before) {
    const none = Object.fromEntries(Object.keys(list.sections).map((s) => [s, []])) as unknown as State['unseen'];
    return { hash: list.hash, known: all, unseen: none, twins: list.twins, since: Date.now() };
  }
  const known = new Set(before.known);
  const unseen = Object.fromEntries(
    Object.entries(list.sections).map(([s, keys]) => {
      const was = new Set(before.unseen[s as UpdateSection] ?? []);
      return [s, keys.filter((k) => !known.has(k) || was.has(k))];
    }),
  ) as State['unseen'];
  return { hash: list.hash, known: all, unseen, twins: list.twins, since: before.since };
}

/** Settles once this browser's state matches the page's list. Null where it can't be kept. */
export const ready: Promise<State | null> = (async () => {
  const hash = document.documentElement.dataset.updates;
  if (!hash || !usable()) return null;
  const before = read<State>(localStorage, KEY);
  if (before?.hash === hash && before.unseen) state = before;
  else {
    try {
      const res = await fetch('/updates.json');
      if (!res.ok) return null;
      state = merge((await res.json()) as Updates, before?.unseen ? before : null);
    } catch {
      return null;
    }
    save();
  }
  const kept = read<string[]>(sessionStorage, FRESH);
  if (kept) fresh = new Set(kept);
  else {
    fresh = new Set(Object.values(state.unseen).flat());
    write(sessionStorage, FRESH, [...fresh]);
  }
  return state;
})();

/** Unseen pages per section. */
export function unseen(): Record<UpdateSection, string[]> | null {
  return state ? state.unseen : null;
}

export const isFresh = (href: string) => fresh.has(href);

/** Opening `path` marks it seen: a page and its twin, or a whole section from its index. */
export function visit(path: string) {
  if (!state) return;
  let touched = false;
  const twin = state.twins[path] ?? Object.keys(state.twins).find((g) => state!.twins[g] === path);
  for (const [s, keys] of Object.entries(state.unseen) as [UpdateSection, string[]][]) {
    const left = INDEX[s] === path ? [] : keys.filter((k) => k !== path && k !== twin);
    if (left.length !== keys.length) {
      state.unseen[s] = left;
      touched = true;
    }
  }
  if (touched) {
    save();
    changed();
  }
}
