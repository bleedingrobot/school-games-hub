/** The pupil's own save, `ember.save` (the hub page keeps it on the server). The leaderboards read long, saved, stars and times.5. */
import { HELIS, MISSIONS, UPGRADES } from './config.js';
import { HUB } from './hub.js';

const KEY = 'ember.save';
const num = (v, max = 1e7) => (Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);

export function tidy(raw) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const map = (o, ids, max) => Object.fromEntries(ids.filter((id) => num(o?.[id], max)).map((id) => [id, num(o[id], max)]));
  const ids = MISSIONS.map((_, i) => i + 1);
  const helis = HELIS.map((h) => h.id).filter((id) => id === 'ruby' || (Array.isArray(s.helis) && s.helis.includes(id)));
  const missions = map(s.missions, ids, 7);
  return {
    missions, // mission: which stars (1 finished, 2 kept safe, 4 the goal)
    storm: map(s.storm, ids, 1),
    stars: Object.values(missions).reduce((n, m) => n + (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1), 0),
    coins: num(s.coins),
    up: Object.fromEntries(UPGRADES.map((u) => [u.id, num(s.up?.[u.id], u.costs.length)])),
    helis,
    heli: helis.includes(s.heli) ? s.heli : 'ruby',
    long: num(s.long, 9999),
    saved: num(s.saved),
    times: map(s.times, ids, 36e5),
    lost: map(s.lost, [0, ...ids], 9),
    flown: num(s.flown),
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
