// From Slime Tamer by ywchen0711 (MIT), changed for the hub.
// A gate floor in 3D: instanced floor tiles and walls in the gate's colours, props, stairs, chests, wild slimes that
// wander (and the creepy ones chase), the party walking in a line, and a follow camera. Keyboard, tap and drag to move.
import * as THREE from 'three';
import { toon, outline, G } from '../slimes/toonkit.js';
import { makeScene } from './world.js';
import { Batch, THEMES, PROPS, GEO, wallCell, motes, water, sunShadows, mix } from './scenery.js';
import { getModel, releaseModel } from './slimes3d.js';
import { generateFloor, findPath } from './floorgen.js';
import { rng, BY_ID } from './rules.js';

const CELL = 2;
const TILE = new THREE.BoxGeometry(CELL, 0.3, CELL);
const BOX = new THREE.BoxGeometry(1, 1, 1), CONE = new THREE.ConeGeometry(1, 1, 10), CYL = new THREE.CylinderGeometry(1, 1, 1, 12), OCT = new THREE.OctahedronGeometry(1, 0);
const RING = new THREE.TorusGeometry(0.8, 0.12, 10, 32), DISC = new THREE.CircleGeometry(0.85, 32);
function part(parent, geo, color, p, s, ol = 0.02) {
  const m = new THREE.Mesh(geo, toon(color)); m.position.set(p[0], p[1], p[2]);
  if (Array.isArray(s)) m.scale.set(s[0], s[1], s[2]); else m.scale.setScalar(s);
  if (ol) outline(m, ol); parent.add(m); return m;
}
function prop(kind, r) {
  const g = new THREE.Group();
  switch (kind) {
    case 'flower': part(g, CYL, '#4a9a3a', [0, 0.25, 0], [0.04, 0.5, 0.04], 0); part(g, G.ballLo, ['#ff7ab0', '#ffe04a', '#ffffff', '#b07aff'][Math.floor(r() * 4)], [0, 0.55, 0], [0.18, 0.12, 0.18]); break;
    case 'candy': part(g, CYL, '#ffffff', [0, 0.35, 0], [0.04, 0.7, 0.04], 0); part(g, G.ballLo, ['#ff6aa0', '#6ad8ff', '#ffd84a'][Math.floor(r() * 3)], [0, 0.75, 0], [0.25, 0.25, 0.08]); break;
    case 'shell': part(g, CONE, ['#ffd8e8', '#fff4d8'][Math.floor(r() * 2)], [0, 0.18, 0], [0.22, 0.36, 0.22]); break;
    case 'crystal': part(g, OCT, ['#bfe8ff', '#e0c0ff', '#fff0a0'][Math.floor(r() * 3)], [0, 0.4, 0], [0.22, 0.45, 0.22]); break;
    case 'mushroom': part(g, CYL, '#f0e8d0', [0, 0.18, 0], [0.08, 0.36, 0.08], 0); part(g, G.ballLo, ['#c84a4a', '#8a6ac8', '#a8c84a'][Math.floor(r() * 3)], [0, 0.38, 0], [0.26, 0.14, 0.26]); break;
    case 'pins': part(g, CYL, '#c0c0c8', [0, 0.3, 0], [0.025, 0.6, 0.025], 0); part(g, G.ballLo, ['#d84a4a', '#4a8ad8', '#e8c84a'][Math.floor(r() * 3)], [0, 0.62, 0], 0.08); break;
    case 'bones': part(g, CYL, '#f0e8d0', [0, 0.06, 0], [0.05, 0.5, 0.05]).rotation.z = Math.PI / 2; part(g, G.ballLo, '#f0e8d0', [0.25, 0.06, 0], 0.07); part(g, G.ballLo, '#f0e8d0', [-0.25, 0.06, 0], 0.07); break;
    case 'candle': part(g, CYL, '#f4ecd8', [0, 0.25, 0], [0.08, 0.5, 0.08]); { const f = new THREE.Mesh(G.ballLo, new THREE.MeshBasicMaterial({ color: '#ffb84a' })); f.position.y = 0.6; f.scale.set(0.06, 0.1, 0.06); g.add(f); } break;
  }
  return g;
}
export function createDungeon(game, { gate, floor, seed, boss }) {
  const r = rng(seed ^ 0x51ed);
  const size = boss ? 21 : 23 + Math.min(8, gate.id) ;
  const F = generateFloor(seed, { size, boss, rooms: 6 + Math.min(4, Math.floor(gate.id / 2)), spawns: 5 + Math.min(4, Math.floor(gate.id / 2)), chests: 2 });
  const dark = gate.id >= 5;
  const scene = makeScene({ amb: dark ? 0.95 : 1.15, sun: dark ? 1.6 : 2.0, hemi: ['#ffffff', gate.wall, 0.4] });
  const TH = THEMES[gate.id] || THEMES[1];
  scene.background = new THREE.Color(gate.fog);
  scene.fog = new THREE.Fog(gate.fog, 22, 46);
  const aimSun = sunShadows(scene.userData.sun, 17);
  const W2 = (cx) => cx * CELL;
  const walk = (cx, cy) => cx >= 0 && cy >= 0 && cx < F.w && cy < F.h && F.grid[cy * F.w + cx] === 1;
  // tiles and walls (instanced)
  const floors = [], walls = [];
  for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) {
    if (F.grid[y * F.w + x]) floors.push([x, y]);
    else { let near = false; for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (walk(x + dx, y + dy)) { near = true; break; } if (near) walls.push([x, y]); }
  }
  // floor tiles: a soft two-tone pattern with a little noise, so rooms read as ground rather than a board
  // (every toon material here uses the toon kit's shading ramp: three.js compiles toon materials with and without a
  // ramp to the same program, and one without would then read an empty ramp and lose the sunlight)
  const fm = new THREE.InstancedMesh(TILE, toon('#ffffff'), floors.length);
  const m4 = new THREE.Matrix4(), col = new THREE.Color(), c1 = new THREE.Color(gate.floor), c2 = new THREE.Color(mix(gate.floor, gate.floor2, 0.55));
  floors.forEach(([x, y], i) => { m4.makeTranslation(W2(x), -0.15, W2(y)); fm.setMatrixAt(i, m4); col.copy((x + y) % 2 ? c1 : c2).offsetHSL(0, (r() - 0.5) * 0.04, (r() - 0.5) * 0.045); fm.setColorAt(i, col); });
  fm.receiveShadow = true;
  scene.add(fm);
  const ownMats = [];
  // walls in the gate's style, and the land around the maze with its props
  const BW = new Batch(scene);
  for (const [x, y] of walls) wallCell(BW, TH.wall, W2(x), W2(y), gate, r, [walk(x, y - 1), walk(x + 1, y), walk(x, y + 1), walk(x - 1, y)], TH);
  if (TH.floorTufts) for (const [x, y] of floors) if (r() < 0.22) PROPS.tufts(BW, W2(x), W2(y), 1, r, gate.floor2);
  const nearFloor = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (walk(x + dx, y + dy)) return true; return false; };
  const M = 7, outKinds = TH.out.flatMap(([k, n]) => Array(n).fill(k)), density = TH.water ? 0.14 : 0.3;
  for (let y = -M; y < F.h + M; y++) for (let x = -M; x < F.w + M; x++) {
    if (walk(x, y) || nearFloor(x, y) || r() > density) continue;
    const k = outKinds[Math.floor(r() * outKinds.length)];
    const extra = k === 'bush' && TH.bushColor ? [TH.bushColor] : k === 'rock' && TH.rockColor ? [TH.rockColor] : k === 'glowcrystal' && TH.crystalColor ? [TH.crystalColor] : [];
    const px = W2(x) + (r() - 0.5) * 1.2, pz = W2(y) + (r() - 0.5) * 1.2;
    PROPS[k](BW, px, pz, 0.85 + r() * 0.5, r, ...extra);
    if (TH.water) BW.add(GEO.slab, TH.shore, [px, -0.1, pz], [1.8 + r(), 0.22, 1.6 + r()], r() * 6, { ol: 0.02 });   // an islet
    if (TH.tufts && r() < 0.5) PROPS.tufts(BW, W2(x) + (r() - 0.5), W2(y) + (r() - 0.5), 1, r, TH.tufts);
  }
  BW.build();
  const span = (Math.max(F.w, F.h) + M * 2 + 30) * CELL, mid = [W2(F.w / 2), W2(F.h / 2)];
  const outside = TH.water ? water(TH.water, span) : new THREE.Mesh(new THREE.PlaneGeometry(span, span), toon(TH.ground));
  outside.rotation.x = -Math.PI / 2; outside.position.set(mid[0], TH.water ? -0.12 : -0.04, mid[1]); outside.receiveShadow = true; scene.add(outside);
  const air = motes(scene, TH.motes, r);
  // props along the room edges
  const props = new THREE.Group(); scene.add(props);
  for (const [x, y] of floors) {
    if (r() > 0.09) continue;
    if ((x === F.start[0] && y === F.start[1])) continue;
    const p = prop(gate.prop, r);
    const ox = (r() - 0.5) * 1.4, oz = (r() - 0.5) * 1.4;
    p.position.set(W2(x) + ox, 0, W2(y) + oz); p.rotation.y = r() * 6; props.add(p);
  }
  // stairs (a swirling hole) and chests
  let stairs = null;
  if (F.stairs) {
    stairs = new THREE.Group(); stairs.position.set(W2(F.stairs[0]), 0.02, W2(F.stairs[1])); scene.add(stairs);
    const disc = new THREE.Mesh(DISC, new THREE.MeshBasicMaterial({ color: '#2a1a4a' })); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.03; stairs.add(disc); ownMats.push(disc.material);
    const ring = part(stairs, RING, '#c8a8ff', [0, 0.06, 0], 1, 0.02); ring.rotation.x = -Math.PI / 2;
    const arrow = part(stairs, CONE, '#ffe84a', [0, 1.3, 0], [0.25, -0.45, 0.25], 0.02); stairs.userData.arrow = arrow;
  }
  const chests = F.chests.map(([x, y], i) => {
    const g = new THREE.Group(); g.position.set(W2(x), 0, W2(y)); g.rotation.y = r() * 0.6 - 0.3; scene.add(g);
    const gold = i === 0;   // one chest a floor is golden: a right answer doubles what is in it
    if (gold) g.scale.setScalar(1.2);
    part(g, BOX, gold ? '#ffc21a' : '#b87a3a', [0, 0.28, 0], [0.8, 0.55, 0.6], 0.025);
    const lid = new THREE.Group(); lid.position.set(0, 0.55, -0.3); g.add(lid);
    part(lid, BOX, gold ? '#ffe066' : '#d8963a', [0, 0.1, 0.3], [0.84, 0.2, 0.64], 0.025);
    part(g, BOX, gold ? '#ff6aa8' : '#ffd84a', [0, 0.45, 0.31], [0.16, 0.2, 0.04], 0.012);
    return { x: W2(x), z: W2(y), g, lid, open: false, i, gold };
  });
  // the party
  const party = game.partyMons();
  const P = { x: W2(F.start[0]), z: W2(F.start[1]), dir: 0, models: [], trail: [], safe: 1.5 };
  party.forEach((m, i) => { const s = getModel(m.sid, true); s.root.position.set(P.x, 0, P.z + i * 0.9); scene.add(s.root); P.models.push(s); });
  for (let i = 0; i < 60; i++) P.trail.push([P.x, P.z]);
  // wild slimes
  const wilds = [];
  let wildSeq = 0;
  function spawnWild(cell, lead) {
    const sid = lead || gate.pool[Math.floor(r() * gate.pool.length)];
    const w = { id: wildSeq++, sid, x: W2(cell[0]), z: W2(cell[1]), model: null, tx: null, tz: null, wait: r() * 2, cool: 0, chase: BY_ID.get(sid).camp === 'spooky' || r() < 0.3, ph: r() * 9 };
    wilds.push(w); return w;
  }
  F.spawns.forEach((c) => spawnWild(c));
  let bossEnt = null;
  if (F.boss) {
    const s = getModel(gate.boss, true);
    s.root.scale.setScalar(1.8); s.root.position.set(W2(F.boss[0]), 0, W2(F.boss[1])); s.root.rotation.y = 0; scene.add(s.root);
    const aura = part(s.root, RING, '#ff5a8a', [0, 0.05, 0], 1.0, 0); aura.rotation.x = -Math.PI / 2;
    bossEnt = { x: s.root.position.x, z: s.root.position.z, model: s, aura };
  }
  // camera
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
  const camOff = new THREE.Vector3(0, 14.5, 10.5);
  const look = new THREE.Vector3(P.x, 0, P.z);
  // input
  const keys = new Set();
  let path = null, hold = null;
  const onKey = (e) => {
    const k = e.key.toLowerCase();
    if (game.blocked()) { keys.clear(); return; }
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { if (e.type === 'keydown') { keys.add(k); path = null; } else keys.delete(k); e.preventDefault(); }
  };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey);
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3(), ndc = new THREE.Vector2();
  function groundAt(ev) {
    const c = game.canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - c.left) / c.width) * 2 - 1, -((ev.clientY - c.top) / c.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.ray.intersectPlane(plane, hitP) ? hitP.clone() : null;
  }
  function goTo(x, z) {
    const a = [Math.round(P.x / CELL), Math.round(P.z / CELL)], b = [Math.round(x / CELL), Math.round(z / CELL)];
    if (!walk(b[0], b[1])) return false;
    const p = findPath(F.grid, F.w, F.h, a, b);
    path = p ? p.map(([cx, cy]) => [W2(cx), W2(cy)]) : null;
    if (path && path.length) path[path.length - 1] = [x, z];
    else if (path) path = [[x, z]];
    return !!path;
  }
  const onDown = (ev) => { if (!api.active || game.blocked()) return; const p = groundAt(ev); if (!p) return; hold = { id: ev.pointerId, t: performance.now() }; goTo(p.x, p.z); };
  const onMove = (ev) => { if (!hold || ev.pointerId !== hold.id || !api.active) return; if (performance.now() - hold.t < 120) return; hold.t = performance.now(); const p = groundAt(ev); if (p) goTo(p.x, p.z); };
  const onUp = (ev) => { if (hold && ev.pointerId === hold.id) hold = null; };
  game.canvas.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  // movement with wall sliding
  const RAD = 0.38;
  const free = (x, z) => {
    for (const [ox, oz] of [[RAD, RAD], [-RAD, RAD], [RAD, -RAD], [-RAD, -RAD]]) if (!walk(Math.round((x + ox) / CELL), Math.round((z + oz) / CELL))) return false;
    return true;
  };
  function moveBy(o, dx, dz) {
    let moved = false;
    if (dx && free(o.x + dx, o.z)) { o.x += dx; moved = true; }
    if (dz && free(o.x, o.z + dz)) { o.z += dz; moved = true; }
    return moved;
  }
  // explored cells for the minimap
  const seen = new Uint8Array(F.w * F.h);
  function reveal() {
    const cx = Math.round(P.x / CELL), cy = Math.round(P.z / CELL);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy; if (x >= 0 && y >= 0 && x < F.w && y < F.h) seen[y * F.w + x] = 1; }
  }
  let respawn = 0, stepT = 0, triggered = false;
  const api = {
    scene, camera, F, P, wilds, chests, boss: bossEnt, active: true, seen,
    stairsPos: F.stairs ? [W2(F.stairs[0]), W2(F.stairs[1])] : null,
    goTo, cell: (x, z) => [Math.round(x / CELL), Math.round(z / CELL)], CELL,
    teleport(x, z) { P.x = x; P.z = z; P.trail = P.trail.map(() => [x, z]); path = null; },
    clearInput() { keys.clear(); path = null; hold = null; },
    removeWild(w) { const i = wilds.indexOf(w); if (i >= 0) wilds.splice(i, 1); if (w.model) { releaseModel(w.model); w.model = null; } },
    update, dispose,
  };
  function update(dt, t) {
    const live = api.active && !game.blocked();   // a panel or a card is up: everybody waits
    // player input
    let mx = 0, mz = 0;
    if (live) {
      if (keys.has('w') || keys.has('arrowup')) mz -= 1;
      if (keys.has('s') || keys.has('arrowdown')) mz += 1;
      if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
      if (keys.has('d') || keys.has('arrowright')) mx += 1;
      if (!mx && !mz && path && path.length) {
        const [tx, tz] = path[0]; const dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz);
        if (d < 0.2) path.shift(); else { mx = dx / d; mz = dz / d; }
      }
      if (game.input) { mx = game.input.mx; mz = game.input.mz; }
    }
    const len = Math.hypot(mx, mz), moving = len > 0.01;
    if (moving) {
      const sp = 5.0 * dt / len;
      const ok = moveBy(P, mx * sp, mz * sp);
      if (!ok && path) path = null;
      P.dir = Math.atan2(mx, mz);
      stepT += dt; if (stepT > 0.32) { stepT = 0; game.sfx('step'); }
      const last = P.trail[0];
      if (Math.hypot(P.x - last[0], P.z - last[1]) > 0.12) { P.trail.unshift([P.x, P.z]); P.trail.length = 60; }
    }
    P.safe = Math.max(0, P.safe - dt);
    // party models follow the trail
    P.models.forEach((s, i) => {
      const [x, z] = i === 0 ? [P.x, P.z] : P.trail[Math.min(P.trail.length - 1, i * 7)];
      const dx = x - s.root.position.x, dz = z - s.root.position.z;
      const mv = Math.hypot(dx, dz) > 0.01;
      s.root.position.set(x, 0, z);
      if (i === 0) s.root.rotation.y = lerpAng(s.root.rotation.y, P.dir, 0.25);
      else if (mv) s.root.rotation.y = lerpAng(s.root.rotation.y, Math.atan2(dx, dz), 0.25);
      s.update(t + i, moving);
    });
    reveal();
    // wild slimes: build models only near the player
    for (const w of [...wilds]) {
      const d = Math.hypot(w.x - P.x, w.z - P.z);
      if (d < 17 && !w.model) { w.model = getModel(w.sid, true); scene.add(w.model.root); }
      else if (d > 22 && w.model) { releaseModel(w.model); w.model = null; }
      w.cool = Math.max(0, w.cool - dt);
      let wm = false;
      if (w.chase && d < 9 && w.cool <= 0 && live) {
        const sp = 2.4 * dt; wm = moveBy(w, (P.x - w.x) / d * sp, (P.z - w.z) / d * sp);
      } else {
        w.wait -= dt;
        if (w.tx == null && w.wait <= 0) {
          const cx = Math.round(w.x / CELL) + Math.floor(r() * 5) - 2, cy = Math.round(w.z / CELL) + Math.floor(r() * 5) - 2;
          if (walk(cx, cy)) { w.tx = W2(cx) + (r() - 0.5); w.tz = W2(cy) + (r() - 0.5); } else w.wait = 0.5;
        }
        if (w.tx != null) {
          const dx = w.tx - w.x, dz = w.tz - w.z, dd = Math.hypot(dx, dz);
          if (dd < 0.15) { w.tx = null; w.wait = 1 + r() * 2.5; }
          else { const sp = 1.3 * dt; wm = moveBy(w, dx / dd * sp, dz / dd * sp); if (!wm) { w.tx = null; w.wait = 0.5; } }
        }
      }
      if (w.model) {
        w.model.root.position.set(w.x, 0, w.z);
        if (wm) w.model.root.rotation.y = lerpAng(w.model.root.rotation.y, Math.atan2(w.chase && d < 9 ? P.x - w.x : (w.tx ?? w.x) - w.x, w.chase && d < 9 ? P.z - w.z : (w.tz ?? w.z) - w.z), 0.15);
        w.model.update(t + w.ph, wm);
        w.model.root.visible = !(w.cool > 0 && Math.floor(t * 8) % 2);
      }
      if (live && !triggered && d < 1.1 && w.cool <= 0 && P.safe <= 0) { triggered = true; api.clearInput(); game.onTouchWild(w); }
    }
    // respawn a wild slime now and then, away from the player
    respawn += dt;
    if (respawn > 22 && !F.boss) {
      respawn = 0;
      if (wilds.length < F.spawns.length) {
        const far = F.spawns.filter(([x, y]) => Math.hypot(W2(x) - P.x, W2(y) - P.z) > 12);
        if (far.length) spawnWild(far[Math.floor(r() * far.length)]);
      }
    }
    // chests, stairs, boss
    for (const c of chests) {
      if (c.open) { c.lid.rotation.x = Math.max(-1.9, c.lid.rotation.x - dt * 6); continue; }
      if (live && Math.hypot(c.x - P.x, c.z - P.z) < 1.1) { c.open = true; game.onChest(c); }
    }
    if (stairs) {
      stairs.children[1].rotation.z = t * 2;
      stairs.userData.arrow.position.y = 1.3 + Math.sin(t * 4) * 0.2;
      if (live && !triggered && Math.hypot(api.stairsPos[0] - P.x, api.stairsPos[1] - P.z) < 0.8) { triggered = true; api.clearInput(); game.onStairs(); }
    }
    if (bossEnt) {
      bossEnt.model.update(t, false);
      bossEnt.aura.scale.setScalar(1 + Math.sin(t * 3) * 0.1);
      if (live && !triggered && Math.hypot(bossEnt.x - P.x, bossEnt.z - P.z) < 2.1 && P.safe <= 0) { triggered = true; api.clearInput(); game.onTouchBoss(); }
    }
    // camera
    const narrow = camera.aspect < 0.8;
    look.lerp(new THREE.Vector3(P.x, 0, P.z), 1 - Math.pow(0.001, dt));
    const k = narrow ? 1.75 : 1;
    camera.position.set(look.x + camOff.x, camOff.y * k, look.z + camOff.z * k);
    camera.lookAt(look.x, 0.3, look.z - (narrow ? 0.5 : 0));
    aimSun(look.x, look.z);
    // fog starts a little beyond the player, wherever the camera sits (it sits further back on tall screens)
    const cd = camera.position.distanceTo(look);
    scene.fog.near = cd * 1.15; scene.fog.far = cd * 2.5;
    if (air) air.update(dt, t, look.x, look.z);
    if (game.onFrame) game.onFrame(api);
  }
  api.resume = () => { triggered = false; api.active = true; P.safe = 1.6; };
  function dispose() {
    removeEventListener('keydown', onKey); removeEventListener('keyup', onKey);
    game.canvas.removeEventListener('pointerdown', onDown); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
    P.models.forEach(releaseModel);
    for (const w of wilds) if (w.model) releaseModel(w.model);
    if (bossEnt) { bossEnt.model.root.remove(bossEnt.aura); releaseModel(bossEnt.model); }
    fm.dispose(); BW.dispose(); ownMats.forEach((m) => m.dispose());
    if (outside.userData.dispose) outside.userData.dispose(); else outside.geometry.dispose();
    if (air) air.dispose();
  }
  return api;
}
function lerpAng(a, b, k) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * k; }
