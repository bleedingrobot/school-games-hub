/** The pupil's own save, `weather.save` (the hub page keeps it on the server). The leaderboards read forever, suns, critters and row. */
import { DAYS } from './days.js';
import { CLOUDS, RAINS } from './things.js';
import { HUB } from './hub.js';

const KEY = 'weather.save';
const num = (v, max = 1e7) => (Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);

export function tidy(raw) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const ids = DAYS.map((d) => d.n);
  const map = (o, max) => Object.fromEntries(ids.filter((id) => num(o?.[id], max)).map((id) => [id, num(o[id], max)]));
  const some = (list, all) => all.filter((id, i) => i === 0 || (Array.isArray(list) && list.includes(id)));
  const days = map(s.days, 3), clouds = some(s.clouds, CLOUDS.map((c) => c.id)), rains = some(s.rains, RAINS.map((r) => r.id));
  const album = ids.filter((id) => Array.isArray(s.album) && s.album.includes(id));
  return {
    days, // forecast: its suns, 1 to 3
    suns: Object.values(days).reduce((n, k) => n + k, 0),
    best: map(s.best, 999), // forecast: the most happy villagers
    album, critters: album.length,
    beams: num(s.beams),
    clouds, cloud: clouds.includes(s.cloud) ? s.cloud : 'puff',
    rains, rain: rains.includes(s.rain) ? s.rain : 'water',
    forever: num(s.forever, 9999), // most wishes in a Forever Day
    row: num(s.row, 9999), // most wishes in a row with no grumbles
    wishes: num(s.wishes),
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
