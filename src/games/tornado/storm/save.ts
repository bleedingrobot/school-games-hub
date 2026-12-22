/**
 * What a pupil has done, in one JSON text the hub keeps for them. The hub's leaderboard reads big, fast, broken and earned
 * (public.game_measures), so keep their names. The rules of what is open live here too, with no page, so tests can check them.
 */
import { COST, MAX_LEVEL, noUpgrades, type Levels, type UpgradeId } from "./lab";
import { LOOKS } from "./looks";
import { STORMS } from "./season";

/** The first few storms are ready at once; after that the hub says how many new ones a day (NEW_STORMS_A_DAY). */
export const FREE_STORMS = 3;
/** The Sandbox opens once this many storms are passed. */
export const SANDBOX_AFTER = 4;

export type Stars = [number, number, number];
export interface Save {
  stars: Record<string, Stars>;
  coins: number;
  earned: number;
  up: Levels;
  looks: string[];
  look: string;
  losses: Record<string, number>;
  /** Big Storm: best points, its stars, and the fastest climb to EF5 in seconds (0: not yet). */
  big: number;
  bigStars: number;
  fast: number;
  /** Things brought down, ever. */
  broken: number;
  done: number;
  day: string;
  used: number;
  music: boolean;
  quality: "" | "low" | "medium" | "high";
}
export const fresh = (): Save => ({ stars: {}, coins: 0, earned: 0, up: noUpgrades(), looks: ["storm"], look: "storm", losses: {}, big: 0, bigStars: 0, fast: 0, broken: 0, done: 0, day: "", used: 0, music: true, quality: "" });

export function readSave(text: string | null): Save {
  const s = fresh();
  try {
    const o = JSON.parse(text ?? "") as Record<string, unknown> | null;
    if (o && typeof o === "object")
      for (const k of Object.keys(s) as (keyof Save)[]) {
        const v = o[k];
        if (v !== undefined && v !== null && typeof v === typeof s[k] && Array.isArray(v) === Array.isArray(s[k])) (s as unknown as Record<string, unknown>)[k] = v;
      }
  } catch {
    // A new twister.
  }
  s.up = { ...noUpgrades(), ...s.up };
  for (const k of Object.keys(s.up) as UpgradeId[]) s.up[k] = Math.max(0, Math.min(MAX_LEVEL, Math.floor(Number(s.up[k]) || 0)));
  if (!s.looks.includes("storm")) s.looks.push("storm");
  if (!s.looks.includes(s.look)) s.look = "storm";
  return s;
}

export const starsOn = (s: Save, i: number): Stars => s.stars[i] ?? [0, 0, 0];
export const passed = (s: Save, i: number) => starsOn(s, i)[0] === 1;
export const allStars = (s: Save) => Object.values(s.stars).reduce((n, x) => n + x.reduce((a, b) => a + b, 0), 0);
export const passedCount = (s: Save) => STORMS.filter((x) => passed(s, x.i)).length;
export const usedToday = (s: Save, today: string) => (s.day === today ? s.used : 0);

/** 'open', 'locked' (pass the one before) or 'tomorrow' (today's new storms are used up). `allowed` null: no limit. */
export function stormState(s: Save, i: number, today: string, allowed: number | null): "open" | "locked" | "tomorrow" {
  if (passed(s, i)) return "open";
  if (i > 0 && !passed(s, i - 1)) return "locked";
  if (i >= FREE_STORMS && allowed !== null && usedToday(s, today) >= allowed) return "tomorrow";
  return "open";
}
export const nextStorm = (s: Save) => STORMS.find((x) => !passed(s, x.i)) ?? null;

/** Coins for a storm: something for trying, more for the jobs. */
export const coinsFor = (things: number, main: boolean, bonus: boolean) => Math.min(80, 10 + Math.round(Math.sqrt(things) * 5)) + (main ? 60 : 0) + (main && bonus ? 40 : 0);

export function earn(s: Save, coins: number) {
  s.coins += coins;
  s.earned += coins;
}

/** A season storm is over. Returns whether this was the first pass. */
export function finishStorm(s: Save, i: number, main: boolean, bonus: boolean, today: string) {
  if (!main) {
    s.losses[i] = (s.losses[i] ?? 0) + 1;
    return false;
  }
  const first = !passed(s, i);
  const st: Stars = [...starsOn(s, i)];
  st[0] = 1;
  if (bonus) st[1] = 1;
  s.stars[i] = st;
  s.losses[i] = 0;
  if (first && i >= FREE_STORMS) {
    s.used = usedToday(s, today) + 1;
    s.day = today;
  }
  return first;
}
export function goldStar(s: Save, i: number) {
  const st: Stars = [...starsOn(s, i)];
  st[2] = 1;
  s.stars[i] = st;
}
export function buy(s: Save, k: UpgradeId) {
  const level = s.up[k];
  if (level >= MAX_LEVEL || s.coins < COST[level]) return false;
  s.coins -= COST[level];
  s.up[k]++;
  return true;
}
/** 'have', 'win' (enough stars: a right answer wins it) or 'stars' (not yet). */
export const lookState = (s: Save, id: string) => (s.looks.includes(id) ? "have" : allStars(s) >= (LOOKS.find((l) => l.id === id)?.stars ?? 99) ? "win" : "stars");
