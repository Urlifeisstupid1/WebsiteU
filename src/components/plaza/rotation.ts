// Random picks where every kind of thing gets an equal share, however many of it there are: the
// bubbles (posts, projects, the timeline, the pictures) and the feature block. Kinds come round in a shuffled order, each once a round, never the same one twice running;
// within a kind, its items come off a shuffled deck, so each shows once before any shows again.

interface Group<T> {
  all: T[];
  left: T[];
  last: T | null;
}

export class Rotation<T> {
  private groups = new Map<string, Group<T>>();
  /** The kinds still to come this round. */
  private round: string[] = [];
  private lastKind = '';
  private rounds = 0;
  /** Kinds kept out of the rounds, coming only when brought (`bring`). */
  private held = new Set<string>();
  private current: T | null = null;
  /** Taken before any kind's turn, in order. */
  private ahead: T[] = [];

  constructor(
    private kindOf: (item: T) => string,
    items: T[] = [],
    /** Items already had (in this tab): left out of the first deal, and the first after `set`, back in from the next. */
    private had: (item: T) => boolean = () => false,
    /** Kinds that come up less often: in every other round rather than every one. */
    private rare: ReadonlySet<string> = new Set(),
    /** The chance each kind has of being in a round (0 to 1): below 1, it sits some out and comes up less. */
    private chance: (kind: string) => number = () => 1,
  ) {
    for (const item of items) this.add(item);
    for (const g of this.groups.values()) this.leaveOut(g);
  }

  private leaveOut(g: Group<T>) {
    g.left = g.left.filter((item) => !this.had(item));
  }

  /** Puts `item` in with the others of its kind, or `first`, next of all. */
  add(item: T, first = false) {
    const kind = this.kindOf(item);
    let g = this.groups.get(kind);
    if (!g) this.groups.set(kind, (g = { all: [], left: [], last: null }));
    g.all.push(item);
    g.left.splice(Math.floor(Math.random() * (g.left.length + 1)), 0, item);
    if (first) this.ahead.push(item);
  }

  /** Everything of `kind`, in place of what it had before. */
  set(kind: string, items: T[]) {
    this.groups.delete(kind);
    this.ahead = this.ahead.filter((item) => this.kindOf(item) !== kind);
    if (this.current && this.kindOf(this.current) === kind) this.current = null;
    for (const item of items) this.add(item);
    const g = this.groups.get(kind);
    if (g) this.leaveOut(g);
  }

  /** What comes next, without taking it; null when there is nothing. */
  peek(): T | null {
    this.current ??= this.ahead.shift() ?? this.draw();
    return this.current;
  }

  /** Moves on from what `peek` gave without using it up: it goes to the back of its kind's deck. */
  later() {
    if (this.current) this.groups.get(this.kindOf(this.current))?.left.push(this.current);
    this.current = null;
  }

  /** Moves on from what `peek` gave. */
  skip() {
    this.current = null;
  }

  /** Keeps `kind` out of the rounds: it comes only when brought. */
  hold(kind: string) {
    this.held.add(kind);
  }

  /** Makes what comes next one of `kind`, if there is one, putting back whatever was next. */
  bring(kind: string) {
    const g = this.groups.get(kind);
    if (!g || (this.current && this.kindOf(this.current) === kind)) return;
    if (this.current) this.groups.get(this.kindOf(this.current))?.left.unshift(this.current);
    this.round = this.round.filter((k) => k !== kind);
    this.current = this.deal(kind, g);
  }

  private draw(): T | null {
    this.round = this.round.filter((k) => this.groups.has(k) && !this.held.has(k));
    if (!this.round.length) {
      const all = [...this.groups.keys()].filter((k) => !this.held.has(k));
      // Some sit this round out by chance (`chance`), unless that would leave nothing to say.
      const lucky = all.filter((k) => Math.random() < this.chance(k));
      const kinds = lucky.length ? lucky : all;
      const common = kinds.filter((k) => !this.rare.has(k));
      // Rare kinds sit out every other round, unless there's nothing else to say.
      this.round = shuffle(this.rounds++ % 2 && common.length ? common : kinds);
      if (this.round[0] === this.lastKind && this.round.length > 1) this.round.push(this.round.shift()!);
    }
    const kind = this.round.shift();
    if (kind === undefined) return null;
    return this.deal(kind, this.groups.get(kind)!);
  }

  /** The next of `kind`, from its deck, shuffled anew when it runs out. */
  private deal(kind: string, g: Group<T>): T {
    this.lastKind = kind;
    if (!g.left.length) {
      g.left = shuffle([...g.all]);
      if (g.left[0] === g.last && g.left.length > 1) g.left.push(g.left.shift()!);
    }
    g.last = g.left.shift()!;
    return g.last;
  }
}

export function shuffle<T>(list: T[]) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
