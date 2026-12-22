// Pure floor generator: rooms joined by corridors on a grid (0 wall, 1 floor). Deterministic for a seed.
import { rng } from './rules.js';

export function generateFloor(seed, { size = 27, boss = false, rooms: nRooms = 7, spawns: nSpawns = 6, chests: nChests = 2 } = {}) {
  const r = rng(seed), W = size, H = size;
  const grid = new Uint8Array(W * H);
  const at = (x, y) => grid[y * W + x];
  const set = (x, y, v = 1) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) grid[y * W + x] = v; };
  const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  const rooms = [];
  if (boss) {
    // a small entry room, a corridor, and the boss hall
    rooms.push({ x: Math.floor(W / 2) - 2, y: H - 7, w: 5, h: 4 });
    rooms.push({ x: Math.floor(W / 2) - 5, y: 3, w: 11, h: 9 });
  } else {
    let tries = 0;
    while (rooms.length < nRooms && tries++ < 400) {
      const w = ri(4, 7), h = ri(4, 6), x = ri(1, W - w - 2), y = ri(1, H - h - 2);
      if (rooms.some((o) => x < o.x + o.w + 1 && x + w + 1 > o.x && y < o.y + o.h + 1 && y + h + 1 > o.y)) continue;
      rooms.push({ x, y, w, h });
    }
  }
  for (const o of rooms) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) set(x, y);
  const ctr = (o) => [o.x + Math.floor(o.w / 2), o.y + Math.floor(o.h / 2)];
  // join each room to the nearest already-joined one (a tree), plus one extra loop
  const joined = [0];
  const carve = (a, b2) => {
    let [x, y] = a; const [tx, ty] = b2;
    const hFirst = r() < 0.5;
    const stepX = () => { while (x !== tx) { set(x, y); x += Math.sign(tx - x); } };
    const stepY = () => { while (y !== ty) { set(x, y); y += Math.sign(ty - y); } };
    if (hFirst) { stepX(); stepY(); } else { stepY(); stepX(); }
    set(x, y);
  };
  for (let i = 1; i < rooms.length; i++) {
    let best = 0, bd = 1e9;
    for (const j of joined) { const [ax, ay] = ctr(rooms[i]), [bx, by] = ctr(rooms[j]); const d = Math.abs(ax - bx) + Math.abs(ay - by); if (d < bd) { bd = d; best = j; } }
    carve(ctr(rooms[i]), ctr(rooms[best]));
    joined.push(i);
  }
  if (rooms.length > 3) carve(ctr(rooms[rooms.length - 1]), ctr(rooms[1]));
  // start in room 0; stairs (or the boss) in the room farthest by walking distance
  const start = ctr(rooms[0]);
  const dist = bfs(grid, W, H, start);
  let far = rooms[rooms.length - 1], fd = -1;
  for (const o of rooms.slice(1)) { const [x, y] = ctr(o); const d = dist[y * W + x]; if (d > fd) { fd = d; far = o; } }
  const used = new Set([start.join(), ctr(far).join()]);
  const out = { w: W, h: H, grid, start, rooms, stairs: null, boss: null, chests: [], spawns: [] };
  if (boss) out.boss = [ctr(far)[0], far.y + 2];
  else out.stairs = ctr(far);
  used.add((out.boss || out.stairs).join());
  // spots inside rooms (not the start room) for chests and wild slimes
  const spots = [];
  rooms.forEach((o, i) => { if (i === 0) return; for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) spots.push([x, y]); });
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  const take = (minFromStart) => {
    for (let k = 0; k < spots.length; k++) {
      const s = spots[k];
      if (used.has(s.join())) continue;
      if (Math.abs(s[0] - start[0]) + Math.abs(s[1] - start[1]) < minFromStart) continue;
      if ([...used].some((u) => { const [ux, uy] = u.split(',').map(Number); return Math.abs(ux - s[0]) + Math.abs(uy - s[1]) < 2; })) continue;
      used.add(s.join()); spots.splice(k, 1); return s;
    }
    return null;
  };
  if (!boss) {
    for (let i = 0; i < nChests; i++) { const s = take(3); if (s) out.chests.push(s); }
    for (let i = 0; i < nSpawns; i++) { const s = take(5); if (s) out.spawns.push(s); }
  } else {
    const s = take(3); if (s) out.chests.push(s);
  }
  return out;
}
export function bfs(grid, W, H, [sx, sy]) {
  const d = new Int32Array(W * H).fill(-1);
  const q = [sx + sy * W]; d[q[0]] = 0;
  for (let i = 0; i < q.length; i++) {
    const p = q[i], x = p % W, y = (p / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, np = ny * W + nx;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || !grid[np] || d[np] >= 0) continue;
      d[np] = d[p] + 1; q.push(np);
    }
  }
  return d;
}
// a walking path of cells from a to b (inclusive of b), or null
export function findPath(grid, W, H, a, b) {
  if (!grid[b[1] * W + b[0]]) return null;
  const d = bfs(grid, W, H, b);
  if (d[a[1] * W + a[0]] < 0) return null;
  const path = []; let [x, y] = a;
  while (!(x === b[0] && y === b[1])) {
    let nx = x, ny = y, best = d[y * W + x];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const px = x + dx, py = y + dy; const v = d[py * W + px]; if (v >= 0 && v < best) { best = v; nx = px; ny = py; } }
    if (nx === x && ny === y) return null;
    x = nx; y = ny; path.push([x, y]);
  }
  return path;
}
