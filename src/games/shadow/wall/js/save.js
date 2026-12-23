/** The pupil's own save, `shadow.save` (the hub page keeps it on the server). The leaderboards read candle, stars, drawings and times.3. */
import { ROOMS } from './rooms.js';
import { FRIENDS, LAMPS } from './things.js';
import { HUB } from './hub.js';

const KEY = 'shadow.save';
const num = (v, max = 1e7) => (Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);

export function tidy(raw) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const ids = ROOMS.map((_, i) => i + 1);
  const map = (o, max) => Object.fromEntries(ids.filter((id) => num(o?.[id], max)).map((id) => [id, num(o[id], max)]));
  const some = (list, all) => all.filter((id, i) => i === 0 || (Array.isArray(list) && list.includes(id)));
  const rooms = map(s.rooms, 7), friends = some(s.friends, FRIENDS.map((f) => f.id)), lamps = some(s.lamps, LAMPS.map((l) => l.id));
  const chalk = ids.filter((id) => ROOMS[id - 1].chalk && Array.isArray(s.chalk) && s.chalk.includes(id));
  return {
    rooms, // room: which stars (1 the door, 2 the hidden star, 4 few lamp moves)
    stars: Object.values(rooms).reduce((n, m) => n + (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1), 0),
    times: map(s.times, 36e5),
    moves: map(s.moves, 999),
    falls: map(s.falls, 999),
    chalk, drawings: chalk.length,
    beams: num(s.beams),
    friends, friend: friends.includes(s.friend) ? s.friend : 'pip',
    lamps, lamp: lamps.includes(s.lamp) ? s.lamp : 'red',
    candle: num(s.candle, 9999),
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
