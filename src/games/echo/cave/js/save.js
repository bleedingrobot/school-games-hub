/** The pupil's own save, `echo.save` (the hub page keeps it on the server). The leaderboards read moon, stars, found and times.3. */
import { CAVES } from './caves.js';
import { FRIENDS, SQUEAKS } from './things.js';
import { HUB } from './hub.js';

const KEY = 'echo.save';
const num = (v, max = 1e7) => (Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);
/** The caves with a lost pup, in order. */
export const PUP_CAVES = CAVES.map((R, i) => (R.map.some((l) => l.includes('p')) ? i + 1 : 0)).filter(Boolean);

export function tidy(raw) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const ids = CAVES.map((_, i) => i + 1);
  const map = (o, max) => Object.fromEntries(ids.filter((id) => num(o?.[id], max)).map((id) => [id, num(o[id], max)]));
  const some = (list, all) => all.filter((id, i) => i === 0 || (Array.isArray(list) && list.includes(id)));
  const caves = map(s.caves, 7), friends = some(s.friends, FRIENDS.map((f) => f.id)), squeaks = some(s.squeaks, SQUEAKS.map((l) => l.id));
  const pups = PUP_CAVES.filter((id) => Array.isArray(s.pups) && s.pups.includes(id));
  return {
    caves, // cave: which stars (1 the way out, 2 the hidden gem, 4 few squeaks)
    stars: Object.values(caves).reduce((n, m) => n + (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1), 0),
    times: map(s.times, 36e5),
    fewest: map(s.fewest, 999), // squeaks plus one, so none at all still counts
    hugs: num(s.hugs),
    pups, found: pups.length,
    flies: num(s.flies),
    friends, friend: friends.includes(s.friend) ? s.friend : 'pip',
    squeaks, squeak: squeaks.includes(s.squeak) ? s.squeak : 'plain',
    moon: num(s.moon, 9999),
    walked: num(s.walked),
  };
}

let kept;
try { kept = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { kept = {}; }
export const save = tidy(kept);

export function store() {
  Object.assign(save, tidy(save));
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* a private window */ }
  HUB.send({ type: 'dirty' });
}
