/**
 * The Number Line Gate (prototype puzzle, Village Plaza). Pure rules, no RPG-JS here, so they test on their own.
 *
 * Eleven stones lie along the plaza path, 0 to 1 000 000 in steps of 100 000. Each round asks for one stone. The
 * pupil answers by walking there: the server reads where each player stands. The gate opens when everyone in the
 * room stands on the right stone (at least one player).
 *
 * The real game takes its questions from the pupil's ladder place on the server (shared/maths); this prototype
 * makes its own Year 5 style rounds to show the mechanic.
 */
export const TILE = 32;
export const STEP = 100_000;
export const STONE_COUNT = 11;
/** Tile column of stone 0; stones sit every 2 tiles along row 13. */
export const FIRST_STONE_COL = 4;
export const STONE_ROW = 13;

export type RoundKind = 'place' | 'more' | 'less' | 'round' | 'halfway';

export interface Round {
  kind: RoundKind;
  /** Ladder skill the round practises. */
  skill: string;
  /** What the guide says, kid friendly. */
  prompt: string;
  /** Index of the right stone, 0 to 10. */
  target: number;
}

export const stoneValue = (i: number) => i * STEP;

/** "700 000", with a space between thousands like the site's questions. */
export function spaced(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** Pixel centre of a stone (where its event sits). */
export function stonePosition(i: number): { x: number; y: number } {
  return { x: (FIRST_STONE_COL + i * 2) * TILE, y: STONE_ROW * TILE };
}

/**
 * The stone a player is standing on, or null. `x`, `y` are the player's top-left in pixels (RPG-JS positions) and
 * `w`, `h` its hitbox size. The player counts as on a stone when its middle is within 20 px of the stone's middle
 * across and 24 px up or down (the server keeps players a few pixels off an event's exact spot).
 */
export function stoneAt(x: number, y: number, w = TILE, h = TILE): number | null {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const stoneCy = STONE_ROW * TILE + TILE / 2;
  if (Math.abs(cy - stoneCy) > 24) return null;
  const i = Math.round((cx - TILE / 2 - FIRST_STONE_COL * TILE) / (2 * TILE));
  if (i < 0 || i >= STONE_COUNT) return null;
  const stoneCx = (FIRST_STONE_COL + i * 2) * TILE + TILE / 2;
  return Math.abs(cx - stoneCx) <= 20 ? i : null;
}

/** The gate opens when there is at least one player and every player is on the target stone. */
export function gateOpens(stones: readonly (number | null)[], target: number): boolean {
  return stones.length > 0 && stones.every((s) => s === target);
}

type Rng = () => number;
const pick = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));

/** One round. `avoid` is the last target, so the same stone doesn't come twice in a row. */
export function makeRound(rng: Rng, avoid: number | null = null): Round {
  for (;;) {
    const r = build(rng);
    if (r.target !== avoid) return r;
  }
}

function build(rng: Rng): Round {
  const kinds: RoundKind[] = ['place', 'more', 'less', 'round', 'halfway'];
  const kind = kinds[pick(rng, 0, kinds.length - 1)];
  switch (kind) {
    case 'place': {
      const t = pick(rng, 1, 10);
      return { kind, skill: 'place-million', target: t, prompt: `Stand on ${spaced(stoneValue(t))}.` };
    }
    case 'more': {
      const a = pick(rng, 0, 7);
      const b = pick(rng, 1, 10 - a);
      return { kind, skill: 'mental-big', target: a + b, prompt: `Start at ${spaced(stoneValue(a))}. Go ${spaced(stoneValue(b))} more. Where do you stop?` };
    }
    case 'less': {
      const a = pick(rng, 3, 10);
      const b = pick(rng, 1, a);
      return { kind, skill: 'mental-big', target: a - b, prompt: `Start at ${spaced(stoneValue(a))}. Go back ${spaced(stoneValue(b))}. Where do you stop?` };
    }
    case 'round': {
      // A number that is not on a stone, rounded to the nearest 100 000 (never exactly halfway).
      const t = pick(rng, 1, 9);
      const off = pick(rng, 1, 4) * 10_000 + pick(rng, 1, 9) * 1_000;
      const n = rng() < 0.5 ? t * STEP - off : t * STEP + off;
      return { kind, skill: 'round-huge', target: t, prompt: `Round ${spaced(n)} to the nearest 100 000. Stand on that stone.` };
    }
    case 'halfway': {
      const a = pick(rng, 0, 8);
      const gap = 2 * pick(rng, 1, Math.floor((10 - a) / 2));
      return { kind, skill: 'place-million', target: a + gap / 2, prompt: `Stand halfway between ${spaced(stoneValue(a))} and ${spaced(stoneValue(a + gap))}.` };
    }
  }
}

/** Kid-safe generated names: no typing, so no names that carry messages. */
const ADJECTIVES = ['Bright', 'Brave', 'Happy', 'Swift', 'Clever', 'Sunny', 'Kind', 'Lucky', 'Jolly', 'Calm'];
const ANIMALS = ['Kiwi', 'Tūī', 'Weka', 'Kererū', 'Pīwakawaka', 'Ruru', 'Kea', 'Takahē', 'Pūkeko', 'Kōtare'];
export function makeName(rng: Rng): string {
  return `${ADJECTIVES[pick(rng, 0, ADJECTIVES.length - 1)]} ${ANIMALS[pick(rng, 0, ANIMALS.length - 1)]}`;
}
