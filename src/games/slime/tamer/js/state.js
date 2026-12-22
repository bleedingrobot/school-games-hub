// The pupil's game: team, ranch, shop, fusion, battle rewards and the save. Pure (no page), shared by the game and its bots.
// From Slime Tamer by ywchen0711 (MIT), changed for the hub: one small save, floors kept by the server, softer losses.
import { BY_ID, GATES, ITEMS, SKILL_IDS, SLIMES, STARTERS, newMon, statsOf, gainXp, xpFor, goldFor, fuse, FUSE_LV, rng, hashStr, gateOf } from './rules.js';
import { TACTICS } from './battle-core.js';
import { gateAt } from './road.js';

export const SAVE_KEY = 'slime.save';
export const VERSION = 1;
export const PARTY_MAX = 3;
/** Every slime a pupil can keep (team and ranch), so the save stays small. */
export const RANCH_MAX = 120;

export function newGame(starter = STARTERS[0], seed = Date.now() % 1e9) {
  const s = {
    v: VERSION, seed, gold: 80, items: { herb: 6, cookie: 3 }, mons: {}, party: [], nextUid: 1,
    seen: {}, owned: {}, guardian: {}, fusions: 0, battles: 0, won: 0, scouts: 0, strongest: 0, fast: false, stumble: { step: 0, n: 0 },
  };
  addMon(s, starter, 5);
  return s;
}
export const slimeCount = (s) => Object.keys(s.mons).length;
export const ranchFull = (s) => slimeCount(s) >= RANCH_MAX;
export function addMon(s, sid, lv = 1, extra = {}) {
  const m = { ...newMon(sid, lv, s.nextUid++, extra.plus || 0), ...extra, uid: s.nextUid - 1 };
  if (extra.hp != null) m.hp = Math.max(1, Math.min(statsOf(m).hp, extra.hp));
  s.mons[m.uid] = m;
  s.seen[sid] = 1; s.owned[sid] = 1;
  if (s.party.length < PARTY_MAX) s.party.push(m.uid);
  measure(s);
  return m;
}
/** One number for how strong a slime is (the leaderboard's "strongest slime"). */
export function strength(m) { const t = statsOf(m); return t.atk + t.def + t.agi + t.wis + Math.round((t.hp + t.mp) / 3); }
export function measure(s) { for (const m of Object.values(s.mons)) s.strongest = Math.max(s.strongest, strength(m)); }
export const partyMons = (s) => s.party.map((u) => s.mons[u]).filter(Boolean);
export const ranchMons = (s) => Object.values(s.mons).filter((m) => !s.party.includes(m.uid)).sort((a, b) => a.uid - b.uid);
export function healAll(s) { for (const m of Object.values(s.mons)) { const st = statsOf(m); m.hp = st.hp; m.mp = st.mp; } }
export function buy(s, item, n = 1) {
  const cost = ITEMS[item].price * n;
  if (s.gold < cost) return false;
  s.gold -= cost; s.items[item] = (s.items[item] || 0) + n;
  return true;
}
export function setParty(s, uids) {
  const ok = uids.filter((u) => s.mons[u]).slice(0, PARTY_MAX);
  if (!ok.length) return false;
  s.party = [...new Set(ok)];
  return true;
}
export function swapIntoParty(s, uid, slot) {
  if (!s.mons[uid]) return;
  const at = s.party.indexOf(uid);
  if (at >= 0) { if (slot < s.party.length) [s.party[at], s.party[slot]] = [s.party[slot], s.party[at]]; return; }
  if (slot >= s.party.length) s.party.push(uid); else s.party[slot] = uid;
}
export function removeFromParty(s, uid) { if (s.party.length > 1) s.party = s.party.filter((u) => u !== uid); }
export function release(s, uid) {
  if (s.party.includes(uid) && s.party.length <= 1) return false;
  s.party = s.party.filter((u) => u !== uid); delete s.mons[uid];
  return true;
}
// fusion: both parents leave, the child arrives (in the party slot of the first parent, if any)
export function doFuse(s, ua, ub, inherit, bonus = 0) {
  const a = s.mons[ua], b = s.mons[ub];
  if (!a || !b || ua === ub) throw new Error('bad parents');
  if (a.lv < FUSE_LV || b.lv < FUSE_LV) throw new Error('too young');
  const { child, special } = fuse(a, b, inherit, s.nextUid++, bonus);
  const slot = s.party.indexOf(ua) >= 0 ? s.party.indexOf(ua) : s.party.indexOf(ub);
  s.party = s.party.filter((u) => u !== ua && u !== ub);
  delete s.mons[ua]; delete s.mons[ub];
  s.mons[child.uid] = child;
  if (slot >= 0) s.party.splice(Math.min(slot, s.party.length), 0, child.uid);
  else if (s.party.length < PARTY_MAX) s.party.push(child.uid);
  if (!s.party.length) s.party.push(child.uid);
  s.seen[child.sid] = 1; s.owned[child.sid] = 1; s.fusions++;
  measure(s);
  return { child, special };
}

// ---- gates and encounters ----
export const floorSeed = (s, gate, floor, visit) => hashStr(`${s.seed}:${gate}:${floor}:${visit}`);
export function wildLevel(gate, floor, r) { const g = gateOf(gate); return g.lv + Math.floor(floor * 0.8) + Math.floor(r() * (gate === 1 ? 2 : 3)); }
export function wildGroup(gateId, floor, seed, lead = null) {
  const r = rng(seed), g = gateOf(gateId);
  const n = gateId === 1 && floor === 0 ? 1 + (r() < 0.45 ? 1 : 0) : 1 + Math.floor(r() * (gateId <= 2 ? 2.4 : 3));
  const out = [];
  for (let i = 0; i < Math.min(3, n); i++) {
    const sid = i === 0 && lead ? lead : g.pool[Math.floor(r() * g.pool.length)];
    out.push({ sid, lv: wildLevel(gateId, floor, r) });
  }
  return out;
}
export function bossGroup(gateId) {
  const g = gateOf(gateId);
  const lv = g.lv + g.floors + 2;
  const pool = g.pool;
  const r = rng(gateId * 977);
  return [
    { sid: pool[Math.floor(r() * pool.length)], lv: lv - 3 },
    { sid: g.boss, lv, boss: true, norm: pool.reduce((a, id) => { const t = statsOf({ sid: id, lv, plus: 0 }); return a + t.atk + t.def + t.agi + t.wis; }, 0) / pool.length },
    { sid: pool[Math.floor(r() * pool.length)], lv: lv - 3 },
  ];
}
/** Losing at the same step again and again makes its slimes a little softer, so nobody gets stuck. */
export const softness = (s, step) => GATE_SOFT[gateAt(step) - 1] * (s.stumble.step === step ? Math.max(0.55, 1 - 0.12 * s.stumble.n) : 1);
/** How tough each gate's slimes are beside their level (scripts/slime-playthrough.mjs): gentle at the start and the very end. */
const GATE_SOFT = [0.84, 0.87, 0.93, 0.95, 1.05, 1.08, 1.08, 1.05, 1, 0.95];
/** Star Jelly: one more star for a slime, dearer with every star it has. What the coins are for. */
export const starPrice = (m) => 200 * (m.plus + 1);
export function starJelly(s, uid) {
  const m = s.mons[uid];
  if (!m || m.plus >= 99 || s.gold < starPrice(m)) return false;
  s.gold -= starPrice(m); m.plus++;
  healAll(s); measure(s);
  return true;
}
export function stumbled(s, step) {
  s.stumble = { step, n: s.stumble.step === step ? s.stumble.n + 1 : 1 };
  const lost = Math.min(200, Math.floor(s.gold / 10));
  s.gold -= lost;
  healAll(s);
  return lost;
}
/** The guardian's treasure. */
export const guardianLoot = (gateId) => ({ gold: 60 + gateId * 60, item: gateId >= 5 ? 'candy' : 'cookie', n: 2 });
export function takeLoot(s, loot, times = 1) {
  if (loot.gold) s.gold += loot.gold * times;
  if (loot.item) s.items[loot.item] = (s.items[loot.item] || 0) + loot.n * times;
}
export function chestLoot(gateId, seed) {
  const r = rng(seed), x = r();
  if (x < 0.4) return { gold: Math.floor((10 + gateId * 12) * (0.7 + r() * 0.6)) };
  if (x < 0.65) return { item: gateId >= 5 ? 'bigherb' : 'herb', n: 1 + Math.floor(r() * 2) };
  if (x < 0.8) return { item: 'cookie', n: 1 + Math.floor(r() * 2) };
  if (x < 0.92) return { item: 'dewdrop', n: 1 };
  return { item: 'candy', n: 1 };
}
// rewards after a battle: XP to every party slime (fainted ones get half), gold, scouted slimes join
export function applyBattle(s, b) {
  const party = partyMons(s);
  b.allies.forEach((u, i) => { const m = party[i]; if (m) { m.hp = u.hp; m.mp = u.mp; } });
  for (const [k, n] of Object.entries(b.itemsUsed)) s.items[k] = Math.max(0, (s.items[k] || 0) - n);
  for (const e of b.enemies) s.seen[e.sid] = 1;
  const out = { xp: 0, gold: 0, ups: [], joined: [] };
  s.battles++;
  if (b.over !== 'win') return out;
  s.won++;
  for (const id of b.defeated) { const e = b.enemies[+id.slice(1)]; out.xp += xpFor(e); out.gold += goldFor(e); }
  s.gold += out.gold;
  party.forEach((m) => {
    const before = m.lv;
    const ups = gainXp(m, m.hp > 0 ? out.xp : Math.floor(out.xp / 2));
    if (ups.length) out.ups.push({ uid: m.uid, from: before, to: m.lv, learned: ups.flatMap((u) => u.learned) });
  });
  for (const id of b.scouted) {
    const e = b.enemies[+id.slice(1)];
    if (e.sid === 'still_lord') continue;
    if (ranchFull(s)) { out.full = true; s.owned[e.sid] = 1; s.scouts++; } else { out.joined.push(addMon(s, e.sid, e.lv, { hp: e.hp })); s.scouts++; }
  }
  measure(s);
  return out;
}

// ---- saving: one small text under `slime.save` (the hub keeps it for the pupil, at most 20 KB) ----
const num = (sid) => (sid.startsWith('spooky') ? 100 : 0) + Number(sid.split('_')[1]);
const BY_NUM = new Map(SLIMES.map((x) => [num(x.id), x.id]));
const packSet = (o) => { const a = new Array(50).fill(0); for (const sid of Object.keys(o)) if (BY_ID.has(sid) && sid !== 'still_lord') { const k = num(sid) - 1; a[k >> 2] |= 1 << (k & 3); } return a.map((x) => x.toString(16)).join(''); };
const openSet = (text) => { const o = {}; if (typeof text === 'string') for (const [n, sid] of BY_NUM) if (parseInt(text[(n - 1) >> 2] || '0', 16) & (1 << ((n - 1) & 3))) o[sid] = 1; return o; };
export function serialize(s) {
  return JSON.stringify({
    v: VERSION, seed: s.seed, gold: s.gold, items: s.items, party: s.party, nextUid: s.nextUid, fast: s.fast ? 1 : 0,
    mons: Object.values(s.mons).map((m) => [m.uid, num(m.sid), m.lv, m.xp, m.plus, m.hp, m.mp, TACTICS.indexOf(m.tactic), ...m.extra.map((k) => SKILL_IDS.indexOf(k))]),
    seen: packSet(s.seen), owned: packSet(s.owned), guardian: Object.keys(s.guardian).map(Number), stumble: [s.stumble.step, s.stumble.n],
    // What the Game boards tab ranks (docs/game-guide/11-leaderboards.md): plain numbers.
    friends: Object.keys(s.owned).length, strongest: s.strongest, fusions: s.fusions, won: s.won, battles: s.battles, scouts: s.scouts,
  });
}
const whole = (v, low, high, or = low) => (Number.isFinite(v) ? Math.max(low, Math.min(high, Math.floor(v))) : or);
/** The game from a save's text, or null if it can't be read. Anything odd inside is put right rather than refused. */
export function deserialize(text) {
  let d;
  try { d = JSON.parse(text); } catch { return null; }
  if (!d || typeof d !== 'object' || !Array.isArray(d.mons)) return null;
  const s = { v: VERSION, seed: whole(d.seed, 0, 1e9), gold: whole(d.gold, 0, 1e9), items: {}, mons: {}, party: [], nextUid: 1, fast: !!d.fast,
    seen: openSet(d.seen), owned: openSet(d.owned), guardian: {}, stumble: { step: whole(d.stumble?.[0], 0, 99), n: whole(d.stumble?.[1], 0, 9) },
    fusions: whole(d.fusions, 0, 1e6), battles: whole(d.battles, 0, 1e6), won: whole(d.won, 0, 1e6), scouts: whole(d.scouts, 0, 1e6), strongest: whole(d.strongest, 0, 1e6) };
  for (const k of Object.keys(ITEMS)) s.items[k] = whole(d.items?.[k], 0, 999);
  for (const g of Array.isArray(d.guardian) ? d.guardian : []) s.guardian[g] = 1;
  for (const a of d.mons.slice(0, RANCH_MAX)) {
    if (!Array.isArray(a) || !BY_NUM.has(a[1])) continue;
    const m = { uid: whole(a[0], 1, 1e9), sid: BY_NUM.get(a[1]), lv: whole(a[2], 1, 99), xp: whole(a[3], 0, 1e7), plus: whole(a[4], 0, 99), extra: a.slice(8, 10).map((i) => SKILL_IDS[i]).filter(Boolean), tactic: TACTICS[a[7]] || 'wise' };
    const st = statsOf(m);
    m.hp = whole(a[5], 0, st.hp, st.hp); m.mp = whole(a[6], 0, st.mp, st.mp);
    s.mons[m.uid] = m; s.seen[m.sid] = 1; s.owned[m.sid] = 1; s.nextUid = Math.max(s.nextUid, m.uid + 1);
  }
  s.party = (Array.isArray(d.party) ? d.party : []).filter((u) => s.mons[u]).slice(0, PARTY_MAX);
  if (!s.party.length) { const any = Object.keys(s.mons)[0]; if (!any) return null; s.party = [+any]; }
  measure(s);
  return s;
}
