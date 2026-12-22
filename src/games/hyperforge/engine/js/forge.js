/** The rules of building a track, with no page: a computer-made one that meets a champion's wishes, names, and what a drawing has in it. */
import { MAX_ITEMS, build, crossings, curve, idea, pack, unpack } from './geom.js';
import { briefDone, lapsFor } from './cups.js';

export const crossCount = (pts) => crossings(curve(unpack(pts), 300)).length;

/** A track to start from: any drawing that crosses itself often enough, with the pieces wanted and a few more. */
export function ideaFor(brief, pieces, world, r = Math.random) {
  let best = null;
  for (let k = 0; k < 24; k++) {
    const pts = pack(idea(r)), n = crossCount(pts), short = Math.max(0, (brief?.cross ?? 0) - n);
    if (!best || short < best.short) best = { pts, short };
    if (!short) break;
  }
  const want = [];
  for (const [k, n] of Object.entries(brief ?? {})) if (k !== 'cross') for (let i = 0; i < n; i++) want.push(k);
  for (const k of ['pad', 'charge', ...pieces.filter((p) => p !== 'pad' && p !== 'charge').sort(() => r() - 0.5)]) if (want.length < Math.min(MAX_ITEMS, 6) && pieces.includes(k) && (brief ? k === 'pad' || k === 'charge' : true)) want.push(k);
  want.sort(() => r() - 0.5);
  let def = null;
  for (let k = 0; k < 6; k++) {
    const turn = r() * 0.1;
    def = { pts: best.pts, items: want.map((w, i) => ({ k: w, t: (0.07 + turn + (i / want.length) * 0.9) % 1 })), world };
    const T = build(def);
    if (T.items.length === want.length) break;
  }
  return def;
}

/** What the finished track really has: pieces that found no room don't count. */
export const wishes = (brief, T) => briefDone(brief, T.items, T.cross.length);
export const lapsOf = (T) => lapsFor(T.len);

const FIRST = ['Turbo', 'Wobbly', 'Zoomy', 'Dizzy', 'Mega', 'Thunder', 'Rainbow', 'Spaghetti', 'Rocket', 'Sneaky', 'Galaxy', 'Cosmic', 'Bouncy', 'Tangled', 'Lightning', 'Sparkly', 'Giggly', 'Secret'];
const LAST = ['Loop', 'Ribbon', 'Snake', 'Speedway', 'Knot', 'Whirl', 'Dash', 'Noodle', 'Ring', 'Racer', 'Twist', 'Run', 'Circuit', 'Swirl', 'Express', 'Orbit'];
/** A made-up name: pupils pick from these, so no typing. */
export const madeName = (r = Math.random) => `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}`;
