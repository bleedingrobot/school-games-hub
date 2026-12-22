/**
 * The five places and where everything stands in them. A place is laid out from a seed, so a mission always looks the same and no two
 * missions quite match. Based on Hover to Abduct's farm (IsaacSuo, MIT): its road, pens and fields; the rest is the hub's. No page needed.
 */
import * as THREE from 'three';
import { KINDS } from './things.js';
import { sizeOf } from './models.js';

/** Half the width of the ground a saucer can fly over. */
export const HALF = 78;
export const ROAD_HALF = 3.6;

export function dice(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const bumps = (x, z) => 0.55 * Math.sin(x * 0.041 + 1) * Math.cos(z * 0.037) + 0.22 * Math.sin((x + z) * 0.08);
/** Where the beach's sea starts (its edge wiggles). */
export const shore = (x) => -26 + 5 * Math.sin(x * 0.05) + 2 * Math.sin(x * 0.13 + 1);
export const SEA = -0.55;

const LOOP = [[-64, 54], [-30, 66], [4, 58], [36, 67], [64, 50], [68, 14], [50, -10], [67, -40], [42, -67], [8, -58], [-24, -69], [-60, -60], [-69, -24], [-50, 2], [-67, 28]];
/** A closed winding road. */
export function makeRoad(points = LOOP) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
  const length = curve.getLength(), n = Math.round(length / 2), pts = curve.getSpacedPoints(n).slice(0, n);
  const nodes = pts.map((p, i) => { const q = pts[(i + 1) % n], d = Math.hypot(q.x - p.x, q.z - p.z); return { x: p.x, z: p.z, tx: (q.x - p.x) / d, tz: (q.z - p.z) / d }; });
  return {
    length, nodes,
    at(s, out = {}) {
      const u = (((s % length) + length) % length) / (length / n), i = Math.floor(u) % n, a = nodes[i], b = nodes[(i + 1) % n], f = u - Math.floor(u);
      out.x = a.x + (b.x - a.x) * f; out.z = a.z + (b.z - a.z) * f;
      const tx = a.tx + (b.tx - a.tx) * f, tz = a.tz + (b.tz - a.tz) * f, l = Math.hypot(tx, tz);
      out.tx = tx / l; out.tz = tz / l;
      return out;
    },
    far(x, z) { let best = Infinity; for (const p of nodes) best = Math.min(best, (p.x - x) ** 2 + (p.z - z) ** 2); return Math.sqrt(best); },
  };
}

const PUMPKINS = ['pumpkin'], CARS = ['car_a', 'car_b', 'car_c', 'pickup_a', 'pickup_b'];

/** What makes each place: `lay(g)` puts everything down (see layOut). `gold`: the golden animal that hides there. */
export const PLACES = [
  {
    id: 'farm', name: 'Sunny Farm', emoji: '🐄', gold: 'cow', road: true, traffic: CARS, trees: ['tree', 'tree_b', 'pine'], cover: 'wheat',
    ground: { a: '#7fc455', b: '#94d160', edge: '#c9a86a', road: '#77737f', line: '#fff3c4', far: '#5fa552', field: '#c99a4e', pen: '#a8cf6a', yard: '#8fd070' },
    lay(g) {
      g.mark('farmhouse', 'farmhouse_a', 24, 40, Math.PI * 0.95); g.mark('barn', 'barn', 46, 30, -Math.PI / 2); g.mark('silo', 'silo', 55, 22); g.mark('barn', 'barn_small', -44, 44, Math.PI / 2);
      g.mark('barn', 'barn_big', 36, -26, -0.6); g.mark('tower', 'water_tower', 22, -34); g.mark('tower', 'windmill_tower', -50, -10, 0.6); g.mark('farmhouse', 'farmhouse_b', -38, -44, 0.3);
      g.mark('silo', 'silo_house', -26, -50); g.mark('well', 'well', 14, 36); g.mark('tractor', 'tractor', 6, -20, 0.8); g.mark('tractor', 'tractor', -30, 34, 2);
      g.mark('pumpkin_big', 'pumpkin_big', -14, 44);
      g.pen('cow', 6, -6, 14, 13, 8); g.pen('sheep', 8, -34, 14, 10, 8); g.pen('pig', 6, 26, 8, 8, 6);
      const c = g.pen('chicken', 10, 2, -8, 8, 5, 0.6); g.raw('coop', 'coop', c.x + c.hw - 1, c.z - c.hd + 1, 0.4); g.near('sheepdog', ['sheepdog'], 2, -20, 22, 10, 7);
      g.field(-12, -36, 13, 9); g.field(46, -46, 10, 9);
      for (const [x, z] of [[-14, -38], [48, -44]]) { g.raw('scarecrow', 'scarecrow', x, z, 0.2); g.birds('crow', 3, x, z); }
      g.near('hay', ['hay'], 8, 42, 14, 9); g.near('hay', ['hay'], 6, -46, 30, 9); g.near('milk', ['milk'], 6, 38, 38, 8);
      for (const [x, z] of [[-10, 32], [20, 22], [-24, -22], [44, 2], [-56, 12]]) g.near('pumpkin', PUMPKINS, 7, x, z, 5);
      g.near('rock', ['rock'], 8, 0, 0, HALF);
    },
  },
  {
    id: 'town', name: 'Quacksville', emoji: '🏘️', gold: 'cat', road: true, traffic: ['car_a', 'car_b', 'icecream', 'car_c', 'bus', 'pickup_a', 'icecream'], trees: ['tree', 'tree_blossom', 'tree_b'], cover: 'flower', coverModels: ['flower', 'flower_b'], lamps: true,
    ground: { a: '#7cc460', b: '#8ccc68', edge: '#d9d2c2', road: '#6d6b7a', line: '#ffffff', far: '#64a65a', yard: '#a4dc7a', plaza: '#e3d3b4', water: '#5cc0ea' },
    lay(g) {
      const homes = ['house_a', 'house_b', 'house_c'];
      [[-36, 48, Math.PI], [-18, 50, Math.PI], [20, 50, Math.PI], [40, 46, Math.PI], [-52, 26, 1.57], [-38, -22, 1.57], [-44, -42, 0.4], [34, -30, -1.57], [48, -52, -0.4]].forEach(([x, z, r], i) => { g.mark('farmhouse', homes[i % 3], x, z, r); g.yard(x, z, i); });
      g.mark('shop', 'shop', 34, 6, -1.57); g.mark('clocktower', 'clocktower', 0, -28); g.mark('fountain', 'fountain', 0, 6);
      g.region('plaza', 0, 0, 15, 15); g.region('plaza', 0, -28, 7, 7); g.pond(-26, 6, 9, 6);
      g.roam('duck', 8, -26, 6, 10, 7); g.roam('cat', 9, 0, 20, 34, 30); g.roam('cat', 4, 0, -40, 34, 14); g.birds('crow', 4, 4, 0);
      for (const [x, z] of [[-9, -9], [9, -9], [-9, 9], [9, 9], [-26, 15], [-17, 0]]) g.raw('bench', 'bench', x, z, Math.atan2(-x, -z));
      g.near('trampoline', ['trampoline'], 4, 10, 36, 26, 8); g.near('trolley', ['trolley'], 6, 30, 14, 9); g.near('gnome', ['gnome'], 14, 0, 40, 44); g.near('gnome', ['gnome'], 6, -36, -34, 16);
      g.kerb('letterbox', 12); g.kerb('hydrant', 8); g.kerb('bin', 12); g.near('cone', ['cone'], 8, 14, -44, 7); g.near('cone', ['cone'], 6, -54, 0, 6);
      g.near('bush', ['bush'], 18, 0, 0, HALF); g.cover(-14, 26, 8, 5); g.cover(16, -14, 7, 5); g.cover(-14, -12, 6, 6);
    },
  },
  {
    id: 'beach', name: 'Splash Bay', emoji: '🏖️', gold: 'crab', sea: true, trees: ['palm'], treeKind: 'palm', cover: 'shell', coverModels: ['shell', 'shell'],
    ground: { a: '#f5dc9f', b: '#f0d08c', edge: '#e6c47e', far: '#8fcf7a', plaza: '#d8b27a', water: '#3fc4dc', wet: '#dcbc80' },
    lay(g) {
      g.mark('lighthouse', 'lighthouse', 56, -12); g.mark('hut', 'hut', -10, -8, Math.PI); g.mark('hut', 'hut', -52, -4, Math.PI); g.mark('hut', 'hut', 28, -6, Math.PI);
      [[-46, 48], [-22, 54], [4, 50], [30, 54], [54, 44]].forEach(([x, z]) => g.mark('beachhouse', 'beachhouse', x, z, Math.PI));
      g.mark('icecreamcart', 'icecreamcart', 10, 26, 2.6); g.mark('icecreamcart', 'icecreamcart', -34, 24, 2.8); g.mark('icecreamcart', 'icecreamcart', 46, 20, 3.4);
      g.region('plaza', 4, 38, 66, 4);
      for (const [x, z] of [[-38, 8], [-20, 14], [2, 8], [20, 14], [40, 6], [-56, 18], [58, 14], [-4, 28], [26, 30]]) { g.near('umbrella', ['umbrella'], 2, x, z, 4); g.near('deckchair', ['deckchair'], 3, x, z, 5); g.near('beachball', ['beachball'], 1, x, z, 7); g.near('bucket', ['bucket'], 2, x, z, 6); }
      g.near('sandcastle', ['sandcastle'], 11, 0, -2, 58, 12); g.near('surfboard', ['surfboard'], 9, 0, 22, 62, 14); g.near('starfish', ['starfish'], 16, 0, -10, 66, 9);
      g.roam('crab', 16, 0, -4, 60, 12); g.roam('turtle', 8, 0, -10, 56, 8); g.roam('seal', 8, -30, -14, 18, 5); g.roam('gull', 8, 10, 10, 50, 26); g.birds('gull', 6, 0, -10); g.birds('gull', 4, 30, 20);
      g.float('rowboat', 'rowboat', 9); g.float('sailboat', 'sailboat', 7); g.cover(0, 4, 66, 18, 5);
    },
  },
  {
    id: 'snow', name: 'Mount Brrr', emoji: '⛄', gold: 'reindeer', road: true, traffic: ['snowmobile', 'snowmobile', 'snowmobile', 'snowmobile', 'snowmobile', 'snowmobile'], trees: ['pine_snow'], cover: 'snowtuft', snow: true, lamps: true,
    ground: { a: '#eef6ff', b: '#dfeefc', edge: '#d3e4f4', road: '#c4d8ec', line: '#e8f2fc', far: '#d5e6f6', pen: '#e4f0fb', water: '#9ad8f2', yard: '#f6fbff' },
    lay(g) {
      g.mark('chalet', 'chalet', 26, 40, Math.PI); [[-40, 44, Math.PI], [-22, 50, Math.PI], [46, 28, -1.57], [-46, -38, 0.6], [34, -44, -0.5]].forEach(([x, z, r]) => g.mark('cabin', 'cabin', x, z, r));
      for (const [x, z] of [[-10, -46], [2, -30], [14, -14]]) g.mark('skilift', 'skilift', x, z, 0.6);
      for (const [x, z] of [[-30, -14], [-40, -6], [-28, 2], [44, -14]]) g.mark('igloo', 'igloo', x, z, Math.atan2(-x, -z));
      g.pond(-6, 16, 13, 9); g.roam('penguin', 16, -6, 16, 14, 10); g.roam('penguin', 6, -34, -6, 12, 10); g.pen('reindeer', 7, 30, 10, 10, 8); g.roam('bear', 4, -20, -34, 16, 12); g.roam('bear', 2, 40, -26, 12, 10);
      g.near('snowman', ['snowman'], 13, 0, 10, 60); g.near('sled', ['sled'], 9, 10, -30, 26); g.near('parcel', ['parcel'], 10, 24, 28, 14, 8); g.near('parcel', ['parcel'], 6, -34, 36, 12); g.near('lantern', ['lantern'], 14, 0, 34, 46, 12); g.near('rock', ['rock'], 8, 0, 0, HALF);
      g.cover(0, 0, 70, 70, 7);
    },
  },
  {
    id: 'moon', name: 'Moon Base', emoji: '🌙', gold: 'alien', road: true, traffic: ['mooncar', 'rover', 'mooncar', 'rover', 'mooncar'], trees: ['crystal', 'crystal_b'], treeKind: 'crystal', cover: 'moonrock', space: true,
    ground: { a: '#a99cd0', b: '#978ac4', edge: '#8478b0', road: '#6f6a88', line: '#c8f0ff', far: '#7f73aa', pen: '#b9aedc', plaza: '#c5cad8', crater: '#74689f' },
    lay(g) {
      for (const [x, z] of [[-34, 40], [-14, 48], [30, 44], [44, -18]]) g.mark('moondome', 'moondome', x, z, Math.atan2(-x, -z));
      g.mark('rocket', 'rocket', 0, -14); g.region('plaza', 0, -14, 7, 7); g.mark('rocket', 'rocket', -42, -40); g.region('plaza', -42, -40, 7, 7);
      g.mark('mast', 'mast', 50, 32); g.mark('mast', 'mast', -52, 8); g.mark('mast', 'mast', 20, -46); for (const [x, z] of [[28, 6], [-28, -20], [36, -46]]) g.mark('dish', 'dish', x, z);
      for (const [x, z] of [[-12, 26], [14, 26], [-52, -18], [54, 4]]) g.mark('capsule', 'capsule', x, z, x);
      for (const [x, z, r] of [[-30, 14, 7], [18, -30, 6], [44, 14, 6], [-18, -44, 8], [8, 38, 5]]) g.round('crater', x, z, r);
      g.pen('mooncow', 7, -4, 8, 12, 8); g.roam('alien', 14, 0, 0, 60, 56); g.roam('robot', 10, 6, 24, 44, 26); g.roam('robot', 4, 20, -36, 26, 14);
      g.near('solar', ['solar'], 12, 30, 24, 18, 12); g.near('solar', ['solar'], 6, -40, 22, 12); g.near('cheese', ['cheese'], 26, 0, 0, HALF); g.near('sprout', ['sprout'], 18, 0, 0, HALF); g.cover(0, 0, 70, 70, 8);
    },
  },
];

/** The ground under (x, z) in place `p`. */
export function groundAt(p, x, z) {
  if (p.sea) { const d = z - shore(x); return d > 6 ? bumps(x, z) * 0.6 : d > -6 ? (bumps(x, z) * 0.6 * (d + 6)) / 12 - (0.9 * (6 - d)) / 12 : -0.9 - Math.min(1.5, (-6 - d) * 0.1); }
  return bumps(x, z) * (p.space ? 1.5 : 1);
}
/** What things stand on: the ground, or the sea's top. */
export const floorAt = (p, x, z) => (p.sea ? Math.max(SEA, groundAt(p, x, z)) : groundAt(p, x, z));

/** Puts place `n` out: { items, regions, road }. `few` thins the ground cover on a slow computer (it changes nothing that counts). */
export function layOut(n, seed = 1) {
  const place = PLACES[n], rng = dice(seed * 7919 + n * 101), road = place.road ? makeRoad() : null;
  const rand = (a, b) => a + (b - a) * rng(), pick = (l) => l[Math.floor(rng() * l.length)];
  const items = [], blocks = [{ x: 0, z: 30, r: 3 }], regions = [];
  const inside = (r, x, z, pad = 0) => (r.r ? Math.hypot(x - r.x, z - r.z) < r.r + pad : r.oval ? ((x - r.x) / (r.hw + pad)) ** 2 + ((z - r.z) / (r.hd + pad)) ** 2 < 1 : Math.abs(x - r.x) < r.hw + pad && Math.abs(z - r.z) < r.hd + pad);
  const dry = (x, z, r) => !place.sea || z - r > shore(x) + 1;
  const free = (x, z, r) => Math.abs(x) < HALF - 2 - r && Math.abs(z) < HALF - 2 - r && dry(x, z, r) && (!road || road.far(x, z) > ROAD_HALF + r + 0.6) && !blocks.some((b) => Math.hypot(b.x - x, b.z - z) < b.r + r);
  const raw = (kind, model, x, z, rot = 0, o = {}) => { items.push({ kind, model, x, z, rot, ...o }); };
  const g = {
    raw, rand, pick,
    region: (type, x, z, hw, hd) => regions.push({ type, x, z, hw, hd }),
    round: (type, x, z, r) => regions.push({ type, x, z, r }),
    pond(x, z, hw, hd) { regions.push({ type: 'water', oval: true, x, z, hw, hd }); blocks.push({ x, z, r: Math.min(hw, hd) }); },
    mark(kind, model, x, z, rot = 0) { x += rand(-1.5, 1.5); z += rand(-1.5, 1.5); blocks.push({ x, z, r: sizeOf(model).r * 0.95 }); raw(kind, model, x, z, rot); },
    /** `n` of a kind somewhere free near (x, z). */
    near(kind, models, count, cx, cz, rx, rz = rx) {
      for (let tries = 0, done = 0; done < count && tries < count * 40; tries++) {
        const model = pick(models), a = rand(0, Math.PI * 2), d = Math.sqrt(rng()), x = cx + Math.cos(a) * d * rx, z = cz + Math.sin(a) * d * rz, r = sizeOf(model).r * 0.75;
        if (!free(x, z, r) || regions.some((q) => ['pen', 'water'].includes(q.type) && inside(q, x, z, r))) continue;
        blocks.push({ x, z, r }); raw(kind, model, x, z, rand(0, Math.PI * 2)); done++;
      }
    },
    /** Animals that wander about. */
    roam(kind, count, cx, cz, hw, hd, model = kind === 'mooncow' ? 'cow' : kind) {
      for (let k = 0; k < count; k++) for (let tries = 0; tries < 20; tries++) {
        const x = cx + rand(-hw, hw), z = cz + rand(-hd, hd);
        if (!dry(x, z, 1) || Math.abs(x) > HALF - 4 || Math.abs(z) > HALF - 4) continue;
        const w = Math.min(hw, 9), d = Math.min(hd, 9);
        raw(kind, model, x, z, rand(0, 6), { pen: { x: Math.max(cx - hw + w, Math.min(cx + hw - w, x)), z: Math.max(cz - hd + d, Math.min(cz + hd - d, z)), hw: w, hd: d } });
        break;
      }
    },
    fence(cx, cz, hw, hd, model, gap = -1) {
      const len = sizeOf(model).r * 2, nx = Math.max(1, Math.round((hw * 2) / len)), nz = Math.max(1, Math.round((hd * 2) / len));
      hw = (nx * len) / 2; hd = (nz * len) / 2;
      let i = 0;
      for (const s of [-1, 1]) {
        for (let k = 0; k < nx; k++, i++) if (i !== gap) raw('fence', model, cx - hw + len * (k + 0.5), cz + s * hd, 0);
        for (let k = 0; k < nz; k++, i++) if (i !== gap) raw('fence', model, cx + s * hw, cz - hd + len * (k + 0.5), Math.PI / 2);
      }
      return { x: cx, z: cz, hw: hw - 1.2, hd: hd - 1.2 };
    },
    pen(kind, count, cx, cz, hw, hd) {
      regions.push({ type: 'pen', x: cx, z: cz, hw: hw + 0.6, hd: hd + 0.6 }); blocks.push({ x: cx, z: cz, r: Math.min(hw, hd) });
      const b = g.fence(cx, cz, hw, hd, 'fence', 1);
      for (let k = 0; k < count; k++) raw(kind, kind === 'mooncow' ? 'cow' : kind, cx + rand(-b.hw, b.hw), cz + rand(-b.hd, b.hd), rand(0, 6), { pen: b });
      return b;
    },
    yard(x, z, i) { regions.push({ type: 'yard', x, z, hw: 6.4, hd: 6.4 }); if (i % 2) g.fence(x, z, 6.4, 6.4, 'fence_picket', 1); },
    /** Birds flying in circles, low enough to catch. */
    birds(kind, count, cx, cz) { for (let k = 0; k < count; k++) { const x = cx + rand(-8, 8), z = cz + rand(-8, 8); raw(kind, kind, x, z, 0, { fly: { x, z, r: rand(5, 10), h: rand(4.5, 7), w: rand(0.45, 0.85) } }); } },
    field(cx, cz, hw, hd) { regions.push({ type: 'field', x: cx, z: cz, hw, hd }); g.cover(cx, cz, hw, hd, 1.45); },
    cover(cx, cz, hw, hd, gap = 1.7) {
      const models = place.coverModels ?? [place.cover];
      for (let x = -hw; x < hw; x += gap) for (let z = -hd; z < hd; z += gap) {
        const px = cx + x + rand(-0.3, 0.3) * gap, pz = cz + z + rand(-0.3, 0.3) * gap;
        if (!free(px, pz, 0.1)) continue;
        raw(place.cover, pick(models), px, pz, rand(0, 6), { scale: rand(0.9, 1.3) });
      }
    },
    /** Along the side of the road. */
    kerb(kind, count) {
      for (let k = 0; k < count; k++) { const p = road.at(((k + rng()) / count) * road.length), side = rng() < 0.5 ? 1 : -1, off = side * (ROAD_HALF + 1.5), x = p.x - p.tz * off, z = p.z + p.tx * off; if (free(x, z, -0.5) || !blocks.some((b) => Math.hypot(b.x - x, b.z - z) < b.r + 0.6)) { raw(kind, kind, x, z, Math.atan2(p.tz * side, -p.tx * side) + Math.PI / 2); blocks.push({ x, z, r: 0.7 }); } }
    },
    float(kind, model, count) {
      for (let k = 0, tries = 0; k < count && tries < 300; tries++) { const x = rand(-HALF + 6, HALF - 6), z = rand(-HALF + 6, -36), r = sizeOf(model).r + 1; if (blocks.some((b) => Math.hypot(b.x - x, b.z - z) < b.r + r)) continue; blocks.push({ x, z, r }); raw(kind, model, x, z, rand(0, 6), { afloat: true, pen: { x, z, hw: 7, hd: 4, slow: 0.5 } }); k++; }
    },
  };
  // A little snack right under the start teaches the hover in the first second.
  const snack = { farm: 'pumpkin', town: 'gnome', beach: 'beachball', snow: 'parcel', moon: 'cheese' }[place.id];
  for (const [dx, dz] of [[0, 0], [2.2, 0.8], [-2, 1.4], [0.8, -2.2]]) raw(snack, snack, dx, 30 + dz, rand(0, 6));
  place.lay(g);
  if (place.lamps) for (let s = 8; s < road.length; s += 30) { const p = road.at(s), side = Math.floor(s / 30) % 2 ? 1 : -1, x = p.x - p.tz * side * (ROAD_HALF + 1.4), z = p.z + p.tx * side * (ROAD_HALF + 1.4); if (!blocks.some((b) => Math.hypot(b.x - x, b.z - z) < b.r)) raw('lamp', 'lamp', x, z, Math.atan2(p.tx * side, p.tz * side), { pool: 'lamp' }); }
  (place.traffic ?? []).forEach((model, i) => {
    const kind = CARS.includes(model) ? 'car' : model, lane = i % 2;
    raw(kind, model, 0, 0, 0, { lane, s: ((Math.floor(i / 2) + rand(0.1, 0.4)) * road.length) / Math.ceil(place.traffic.length / 2) + lane * 37 });
  });
  g.near(place.treeKind ?? 'tree', place.trees, place.sea ? 26 : place.space ? 42 : 34, 0, 0, HALF * 1.2);
  // The golden one hides somewhere away from the start and runs when a saucer comes near.
  for (let tries = 0; tries < 60; tries++) {
    const x = rand(-55, 55), z = rand(-55, 40);
    if (Math.hypot(x, z - 30) < 36 || !dry(x, z, 4)) continue;
    raw('golden', `gold:${place.gold}`, x, z, 0, { pen: { x, z, hw: 14, hd: 14 }, flees: true, scale: 1.25 });
    break;
  }
  for (const it of items) if (!KINDS[it.kind]) throw new Error(`No kind ${it.kind}`);
  return { place, items, regions, road, inside };
}
