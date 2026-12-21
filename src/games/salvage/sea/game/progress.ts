import { MAX_LEVEL, UPGRADE_IDS, type Tune, type UpgradeId } from "./data/tune";

export interface Progress {
  credits: number;
  earned: number;
  levels: Record<UpgradeId, number>;
  sold: string[];
  pages: string[];
  dives: number;
  deepest: number;
  seconds: number;
  finished: boolean;
  /** How far the first dive's tips got. */
  lesson: number;
  /** Dives started on this NZ day (the daily limit; kept when a new voyage starts). */
  day: { date: string; n: number };
  /** Kept across new voyages, for the leaderboard: every credit earned, the deepest dive (m), every find sold. */
  record: { earned: number; deepest: number; finds: number };
}

/** Where the save goes: the hub keeps it on the server (the `salvage` stash). */
export interface SaveStore {
  saved: unknown;
  /** Dives allowed today (null = no limit) and today's NZ date, from the school's server. */
  turns: number | null;
  today: string;
  store(data: Progress): void;
}

export class Save {
  data: Progress;

  constructor(private tune: Tune, private where: SaveStore) {
    this.data = this.fresh();
  }

  fresh(): Progress {
    return { credits: this.tune.num("start_credits", 0), earned: 0, levels: { hull: 0, battery: 0, lights: 0, sonar: 0, arm: 0, hold: 0 }, sold: [], pages: [], dives: 0, deepest: 0, seconds: 0, finished: false, lesson: 0, day: { date: "", n: 0 }, record: { earned: 0, deepest: 0, finds: 0 } };
  }

  /** True when there was progress to continue. */
  async load() {
    try {
      const stored = this.where.saved as Partial<Progress> | null;
      if (!stored || typeof stored !== "object") return false;
      const base = this.fresh();
      this.data = { ...base, ...stored, levels: { ...base.levels, ...stored.levels } };
      for (const id of UPGRADE_IDS) this.data.levels[id] = Math.min(MAX_LEVEL, Math.max(0, Math.floor(this.data.levels[id]) || 0));
      const day = this.data.day;
      this.data.day = day && typeof day.date === "string" ? { date: day.date, n: Math.max(0, Math.floor(Number(day.n)) || 0) } : base.day;
      // A save from before the record starts it from this voyage's own numbers.
      const r: Partial<Progress["record"]> = this.data.record ?? {};
      this.data.record = {
        earned: Math.max(Number(r.earned) || 0, Number(this.data.earned) || 0),
        deepest: Math.max(Number(r.deepest) || 0, Number(this.data.deepest) || 0),
        finds: Math.max(Number(r.finds) || 0, this.data.sold?.length ?? 0),
      };
      return this.data.dives > 0 || this.data.lesson > 0;
    } catch {
      return false;
    }
  }

  store() {
    this.where.store(this.data);
  }

  /** Dives started today. */
  divesToday() {
    return this.data.day.date === this.where.today ? this.data.day.n : 0;
  }

  /** Dives left today (Infinity when there is no limit). */
  divesLeft() {
    return this.where.turns === null ? Infinity : Math.max(0, this.where.turns - this.divesToday());
  }

  get diveLimit() {
    return this.where.turns;
  }

  /** A dive starts: counts against today's limit. */
  countDive() {
    this.data.day = { date: this.where.today, n: this.divesToday() + 1 };
    this.store();
  }

  reset() {
    const { day, record } = this.data;
    this.data = this.fresh();
    this.data.record = record;
    this.data.day = day; // A new voyage doesn't give the day's dives back.
    this.store();
  }

  stat(id: UpgradeId) {
    return this.tune.stat(id, this.data.levels[id]);
  }

  nextCost(id: UpgradeId) {
    const next = this.data.levels[id] + 1;
    return next > MAX_LEVEL ? null : this.tune.cost(id, next);
  }

  canBuy(id: UpgradeId) {
    const cost = this.nextCost(id);
    return cost !== null && cost <= this.data.credits;
  }

  buy(id: UpgradeId) {
    const cost = this.nextCost(id);
    if (cost === null || cost > this.data.credits) return false;
    this.data.credits -= cost;
    this.data.levels[id]++;
    this.store();
    return true;
  }
}
