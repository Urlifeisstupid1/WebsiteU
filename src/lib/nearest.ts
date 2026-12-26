// The pages nearest to an address that isn't there, for the 404 page.

/** Letters to add, drop or change to get from `a` to `b`. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];

/** Up to three of `items` whose address or title is close to `path`, closest first; none if nothing is. */
export function nearest<T extends { title: string; href: string }>(path: string, items: T[]): T[] {
  // Long addresses are cut, so a silly one can't keep the browser busy.
  const asked = words(path.slice(0, 120)).filter((w) => w.length > 1);
  return items
    .map((item) => {
      const has = [...new Set([...words(item.href), ...words(item.title)])];
      // Each word asked for scores by its nearest word here: 1 for the same, less for each letter out.
      const score = asked.reduce((sum, w) => {
        const best = Math.max(0, ...has.map((h) => 1 - distance(w, h) / Math.max(w.length, h.length)));
        return sum + (best >= 0.6 ? best : 0);
      }, 0);
      return { item, score: score - has.length * 0.001 };
    })
    .filter((s) => s.score >= 0.55)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.item);
}
