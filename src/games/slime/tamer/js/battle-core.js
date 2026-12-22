// From Slime Tamer by ywchen0711 (MIT), with the hub's maths rewards added.
// Pure turn-based battle rules: 3 slimes against up to 3. The view replays the events a round returns.
import { BY_ID, SKILLS, ITEMS, statsOf, skillsOf, physDamage, magDamage, healAmount, buffMul, scoutChance, rng, clamp } from './rules.js';

const BOSS_HP = 2.7, BOSS_STAT = 1.05;
export const TACTICS = ['wise', 'charge', 'heal', 'save'];

function unitFrom(side, i, src, boss, soft = 1) {
  const sp = BY_ID.get(src.sid);
  let st;
  if (sp.id === 'still_lord') {
    const g = 1 + (src.lv - 1) * 0.075;
    st = { hp: Math.floor(sp.base[0] * g), mp: Math.floor(sp.base[1] * g), atk: Math.floor(sp.base[2] * g), def: Math.floor(sp.base[3] * g), agi: Math.floor(sp.base[4] * g), wis: Math.floor(sp.base[5] * g) };
  } else st = statsOf(src);
  const u = {
    id: side + i, side, i, sid: src.sid, lv: src.lv, uid: src.uid ?? null, boss: !!boss, tactic: src.tactic || 'wise',
    maxHp: st.hp, maxMp: st.mp, atk: st.atk, def: st.def, agi: st.agi, wis: st.wis,
    hp: src.hp ?? st.hp, mp: src.mp ?? st.mp, res: sp.res,
    skills: sp.id === 'still_lord' ? sp.skills.slice() : skillsOf(src),
    buffs: { atk: 0, def: 0, agi: 0 }, status: { poison: 0, sleep: 0 }, defending: false, enraged: false, gone: false,
  };
  if (side === 'E') {
    // wild slimes are a little softer than trained ones
    if (!boss) { u.maxHp = Math.max(1, Math.floor(u.maxHp * 0.88)); for (const k of ['atk', 'def', 'wis']) u[k] = Math.max(1, Math.floor(u[k] * 0.9)); }
    u.hp = u.maxHp; u.mp = u.maxMp;
  }
  if (boss) {
    u.maxHp = Math.floor(u.maxHp * BOSS_HP); u.hp = u.maxHp; u.maxMp *= 3; u.mp = u.maxMp;
    // bosses are scaled to the gate's average strength, keeping their own stat profile
    const k = src.norm ? src.norm / (u.atk + u.def + u.agi + u.wis) : 1;
    u.maxHp = Math.floor(u.maxHp * Math.sqrt(k)); u.hp = u.maxHp;
    for (const st of ['atk', 'def', 'agi', 'wis']) u[st] = Math.max(1, Math.floor(u[st] * BOSS_STAT * k));
  }
  if (side === 'E' && soft !== 1) { u.maxHp = Math.max(1, Math.floor(u.maxHp * soft)); u.hp = u.maxHp; for (const k of ['atk', 'wis']) u[k] = Math.max(1, Math.floor(u[k] * soft)); }
  u.hp = clamp(u.hp, 0, u.maxHp); u.mp = clamp(u.mp, 0, u.maxMp);
  return u;
}
// allies: the party's monster objects; enemies: [{ sid, lv, boss }]
export function createBattle({ allies, enemies, seed = 1, items = {}, boss = false, soft = 1 }) {
  const b = {
    round: 0, over: null, boss, rand: rng(seed), items: { ...items }, itemsUsed: {},
    allies: allies.map((m, i) => unitFrom('A', i, m, false)),
    enemies: enemies.map((e, i) => unitFrom('E', i, e, e.boss, soft)),
    scouted: [], defeated: [], power: 0, treat: false,
  };
  return b;
}
// ---- what a right maths answer gives ----
export const POWER_ROUNDS = 3, POWER_TIMES = 1.6, TREAT_LURE = 0.5;
/** Wobble Power: the whole team hits much harder for a few rounds. */
export function wobblePower(b) {
  if (!b.power) for (const u of b.allies) { u.plain = [u.atk, u.wis]; u.atk = Math.round(u.atk * POWER_TIMES); u.wis = Math.round(u.wis * POWER_TIMES); }
  b.power = POWER_ROUNDS;
}
function powerDown(b, ev) {
  if (!b.power || --b.power > 0) return;
  for (const u of b.allies) if (u.plain) { [u.atk, u.wis] = u.plain; u.plain = null; }
  if (!b.over) ev.push({ t: 'powerOff' });
}
/** Friend Treat: for the rest of this battle, wild slimes are far more likely to say yes. */
export function friendTreat(b) { b.treat = true; for (const u of b.enemies) u.enraged = false; }
export const lureOf = (b) => (b.items.cookie > 0 ? ITEMS.cookie.amt : 0) + (b.treat ? TREAT_LURE : 0);
/** Rescue: the worn-out team bounces back up and the battle goes on. */
export function rescueTeam(b) {
  b.over = null; b.round = Math.min(b.round, 30);
  for (const u of b.allies) { u.hp = Math.ceil(u.maxHp * 0.7); u.mp = Math.max(u.mp, Math.ceil(u.maxMp * 0.5)); u.status = { poison: 0, sleep: 0 }; }
}
export const alive = (arr) => arr.filter((u) => u.hp > 0 && !u.gone);
const foesOf = (b, u) => (u.side === 'A' ? b.enemies : b.allies);
const friendsOf = (b, u) => (u.side === 'A' ? b.allies : b.enemies);
export const unitById = (b, id) => (id[0] === 'A' ? b.allies : b.enemies)[+id.slice(1)];

// expected damage of an action, used by the AIs
function guess(b, u, skId, t) {
  if (!skId) { const a = u.atk * buffMul(u.buffs.atk), d = t.def * buffMul(t.buffs.def); return a * (2 * a / (a + d + 1)) * 0.95; }
  const s = SKILLS[skId], res = s.el && s.el !== 'none' ? t.res[s.el] : 1;
  if (s.kind === 'phys' || s.kind === 'pop' || s.kind === 'drain') { const a = u.atk * buffMul(u.buffs.atk), d = t.def * buffMul(t.buffs.def); return s.pow * a * (2 * a / (a + d + 1)) * 0.95 * res * (s.tgt === 'rand3' ? 3 : 1); }
  if (s.kind === 'mag') return s.pow * (u.wis * 0.62 + 2) * res;
  return 0;
}
const isAttack = (k) => ['phys', 'mag', 'drain', 'pop'].includes(SKILLS[k].kind);
// the AI's pick for a unit: { type, skill, target }
export function chooseAction(b, u, tactic = u.tactic) {
  const foes = alive(foesOf(b, u)), friends = alive(friendsOf(b, u)), r = b.rand;
  if (!foes.length) return { type: 'defend' };
  const can = (k) => u.mp >= SKILLS[k].mp;
  const useMp = tactic !== 'save';
  const skills = u.skills.filter((k) => useMp && can(k));
  // healing and reviving
  const healTh = tactic === 'heal' ? 0.7 : 0.4;
  if (tactic !== 'charge' || u.side === 'E') {
    const hurt = friends.filter((f) => f.hp < f.maxHp * healTh).sort((a, b2) => a.hp / a.maxHp - b2.hp / b2.maxHp);
    if (hurt.length) {
      const groupHeal = skills.find((k) => SKILLS[k].kind === 'heal' && SKILLS[k].tgt === 'allies');
      if (groupHeal && hurt.length >= 2) return { type: 'skill', skill: groupHeal, target: hurt[0].id };
      const heal = skills.filter((k) => SKILLS[k].kind === 'heal').sort((a, c) => SKILLS[a].mp - SKILLS[c].mp)[0];
      if (heal) return { type: 'skill', skill: heal, target: hurt[0].id };
    }
    const dead = friendsOf(b, u).find((f) => f.hp <= 0 && !f.gone);
    const rev = skills.find((k) => SKILLS[k].kind === 'revive');
    if (dead && rev) return { type: 'skill', skill: rev, target: dead.id };
    if (friends.some((f) => f.status.poison || f.status.sleep) && skills.includes('cleanse') && r() < 0.6) return { type: 'skill', skill: 'cleanse', target: u.id };
  }
  if (u.side === 'E') {
    // wild slimes: mostly plain attacks, sometimes a skill; bosses use skills more
    const pool = [{ type: 'attack', w: u.boss ? 2 : 4 }];
    for (const k of skills) {
      const s = SKILLS[k];
      if (s.kind === 'heal' || s.kind === 'revive' || s.kind === 'cure') continue;
      if (s.kind === 'pop' && u.hp > u.maxHp * 0.3) continue;
      if (s.kind === 'buff' && (u.buffs[s.stat] >= 2)) continue;
      pool.push({ type: 'skill', skill: k, w: isAttack(k) ? (u.boss ? 3 : 2) : 1 });
    }
    let tot = pool.reduce((a, p) => a + p.w, 0), x = r() * tot, pick = pool[0];
    for (const p of pool) { x -= p.w; if (x <= 0) { pick = p; break; } }
    const weak = foes.slice().sort((a, c) => a.hp - c.hp)[0];
    const tgt = r() < 0.35 ? weak : foes[Math.floor(r() * foes.length)];
    return { type: pick.type, skill: pick.skill, target: tgt.id };
  }
  // the party: the best expected damage, weighed against the MP it costs
  let best = { type: 'attack', target: foes[0].id }, bestV = -1;
  for (const t of foes) { const v = guess(b, u, null, t) * (t.hp <= guess(b, u, null, t) ? 1.3 : 1); if (v > bestV) { bestV = v; best = { type: 'attack', target: t.id }; } }
  const plain = bestV;
  for (const k of skills) {
    const s = SKILLS[k];
    if (!isAttack(k)) continue;
    if (s.kind === 'pop') continue;
    let v = 0;
    if (s.tgt === 'all') v = foes.reduce((a, t) => a + Math.min(t.hp, guess(b, u, k, t)), 0);
    else for (const t of foes) v = Math.max(v, Math.min(t.hp * 1.2, guess(b, u, k, t)));
    const costW = tactic === 'charge' ? 0 : s.mp / Math.max(10, u.maxMp) * plain * 1.2;
    if (v - costW > bestV * (tactic === 'charge' ? 1 : 1.15)) {
      bestV = v - costW;
      const tgt = s.tgt === 'all' ? foes[0] : foes.slice().sort((a, c) => guess(b, u, k, c) - guess(b, u, k, a))[0];
      best = { type: 'skill', skill: k, target: tgt.id };
    }
  }
  // a buff now and then on the first round
  if (tactic === 'wise' && b.round <= 1 && r() < 0.35) {
    const bf = skills.find((k) => SKILLS[k].kind === 'buff' || SKILLS[k].kind === 'debuff');
    if (bf) return { type: 'skill', skill: bf, target: SKILLS[bf].kind === 'debuff' ? foes[0].id : u.id };
  }
  return best;
}

// ---- one round ----
function retarget(b, u, tid, enemySide) {
  const pool = enemySide ? alive(foesOf(b, u)) : alive(friendsOf(b, u));
  const t = tid ? unitById(b, tid) : null;
  if (t && t.hp > 0 && !t.gone && (enemySide ? t.side !== u.side : t.side === u.side)) return t;
  return pool.length ? pool[Math.floor(b.rand() * pool.length)] : null;
}
function hit(b, ev, u, t, res) {
  let amt = res.dmg;
  // the battle has gone on too long: everyone gets restless and hits harder
  if (b.round > 40) amt = Math.round(amt * (1 + (b.round - 40) * 0.15));
  t.hp = Math.max(0, t.hp - amt);
  ev.push({ t: 'dmg', u: t.id, from: u.id, amt, crit: res.crit, eff: res.res > 1 ? 'weak' : res.res < 1 ? 'resist' : null });
  if (t.status.sleep && t.hp > 0 && b.rand() < 0.5) { t.status.sleep = 0; ev.push({ t: 'wake', u: t.id }); }
  if (t.hp <= 0) { ev.push({ t: 'faint', u: t.id }); t.status = { poison: 0, sleep: 0 }; t.buffs = { atk: 0, def: 0, agi: 0 }; if (t.side === 'E') b.defeated.push(t.id); }
}
function doAction(b, u, act, ev) {
  const r = b.rand;
  if (act.type === 'defend') { ev.push({ t: 'act', u: u.id, kind: 'defend' }); return; }
  if (act.type === 'item') {
    const it = ITEMS[act.item];
    if (!it || !(b.items[act.item] > 0)) { act = { type: 'attack' }; }
    else {
      const t = act.item === 'candy' ? (unitById(b, act.target)?.hp <= 0 ? unitById(b, act.target) : friendsOf(b, u).find((f) => f.hp <= 0 && !f.gone)) : retarget(b, u, act.target, false);
      b.items[act.item]--; b.itemsUsed[act.item] = (b.itemsUsed[act.item] || 0) + 1;
      ev.push({ t: 'act', u: u.id, kind: 'item', item: act.item, target: t?.id });
      if (!t) { ev.push({ t: 'miss', u: u.id }); return; }
      if (it.kind === 'heal') { const a = Math.min(t.maxHp - t.hp, it.amt); t.hp += a; ev.push({ t: 'heal', u: t.id, amt: a }); }
      else if (it.kind === 'mp') { const a = Math.min(t.maxMp - t.mp, it.amt); t.mp += a; ev.push({ t: 'mp', u: t.id, amt: a }); }
      else if (it.kind === 'revive') { if (t.hp <= 0) { t.hp = Math.max(1, Math.floor(t.maxHp * it.amt)); ev.push({ t: 'revive', u: t.id, amt: t.hp }); } else ev.push({ t: 'miss', u: t.id }); }
      return;
    }
  }
  if (act.type === 'attack') {
    const t = retarget(b, u, act.target, true);
    if (!t) return;
    ev.push({ t: 'act', u: u.id, kind: 'attack', target: t.id });
    if (r() < 0.03) { ev.push({ t: 'miss', u: t.id }); return; }
    hit(b, ev, u, t, physDamage(u, t, 1, 'none', r));
    return;
  }
  // a skill
  const s = SKILLS[act.skill];
  if (!s || !u.skills.includes(act.skill)) { doAction(b, u, { type: 'attack', target: act.target }, ev); return; }
  if (u.mp < s.mp) { ev.push({ t: 'nomp', u: u.id }); doAction(b, u, { type: 'attack', target: act.target }, ev); return; }
  u.mp -= s.mp;
  const offensive = ['phys', 'mag', 'drain', 'pop', 'debuff', 'sleep', 'sap'].includes(s.kind);
  let targets = [];
  if (s.tgt === 'self') targets = [u];
  else if (s.tgt === 'all') targets = offensive ? alive(foesOf(b, u)) : alive(friendsOf(b, u));
  else if (s.tgt === 'allies') targets = alive(friendsOf(b, u));
  else if (s.tgt === 'rand3') { const f = alive(foesOf(b, u)); targets = f.length ? [0, 1, 2].map(() => f[Math.floor(r() * f.length)]) : []; }
  else if (s.kind === 'revive') { const t = unitById(b, act.target); targets = [t && t.hp <= 0 && !t.gone && t.side === u.side ? t : friendsOf(b, u).find((f) => f.hp <= 0 && !f.gone)].filter(Boolean); }
  else { const t = retarget(b, u, act.target, offensive); targets = t ? [t] : []; }
  ev.push({ t: 'act', u: u.id, kind: 'skill', skill: act.skill, targets: targets.map((x) => x.id) });
  if (!targets.length) { ev.push({ t: 'miss', u: u.id }); return; }
  for (const t of targets) {
    if (t.hp <= 0 && s.kind !== 'revive') continue;
    switch (s.kind) {
      case 'phys': case 'pop': {
        if (r() < 0.03) { ev.push({ t: 'miss', u: t.id }); break; }
        const res = physDamage(u, t, s.pow, s.el, r);
        if (s.def && t.hp > 0) { t.buffs.def = Math.max(-2, t.buffs.def + s.def); }
        hit(b, ev, u, t, res);
        if (s.def && t.hp > 0) ev.push({ t: 'buff', u: t.id, stat: 'def', amt: s.def });
        if (s.poison && t.hp > 0 && r() < s.poison * (t.res.poison || 1)) { t.status.poison = 4; ev.push({ t: 'status', u: t.id, st: 'poison', on: true }); }
        break;
      }
      case 'mag': {
        hit(b, ev, u, t, magDamage(u, t, s.pow, s.el, r));
        if (s.poison && t.hp > 0 && r() < s.poison * (t.res.poison || 1)) { t.status.poison = 4; ev.push({ t: 'status', u: t.id, st: 'poison', on: true }); }
        break;
      }
      case 'drain': {
        const res = physDamage(u, t, s.pow, s.el, r);
        hit(b, ev, u, t, res);
        const a = Math.min(u.maxHp - u.hp, Math.ceil(res.dmg / 2));
        if (a > 0 && u.hp > 0) { u.hp += a; ev.push({ t: 'heal', u: u.id, amt: a }); }
        break;
      }
      case 'sap': {
        const a = Math.min(t.mp, 6 + Math.floor(u.wis / 4));
        t.mp -= a; u.mp = Math.min(u.maxMp, u.mp + a);
        ev.push({ t: 'mp', u: u.id, amt: a, from: t.id });
        break;
      }
      case 'heal': { const a = Math.min(t.maxHp - t.hp, healAmount(u, s.pow)); t.hp += a; ev.push({ t: 'heal', u: t.id, amt: a }); break; }
      case 'revive': { t.hp = Math.max(1, Math.floor(t.maxHp * s.pow)); ev.push({ t: 'revive', u: t.id, amt: t.hp }); break; }
      case 'cure': { if (t.status.poison || t.status.sleep) { t.status = { poison: 0, sleep: 0 }; ev.push({ t: 'status', u: t.id, st: 'cure', on: false }); } break; }
      case 'buff': case 'debuff': {
        const nv = clamp(t.buffs[s.stat] + s.amt, -2, 2);
        if (nv === t.buffs[s.stat]) { ev.push({ t: 'miss', u: t.id }); break; }
        t.buffs[s.stat] = nv; ev.push({ t: 'buff', u: t.id, stat: s.stat, amt: s.amt });
        break;
      }
      case 'sleep': {
        const ch = s.chance * (t.boss ? 0.25 : 1) * (t.res.dark < 1 ? 0.6 : 1);
        if (!t.status.sleep && r() < ch) { t.status.sleep = 3; ev.push({ t: 'status', u: t.id, st: 'sleep', on: true }); }
        else ev.push({ t: 'miss', u: t.id });
        break;
      }
    }
  }
  if (s.recoil && u.hp > 0) { const a = Math.max(1, Math.floor(u.maxHp * s.recoil)); u.hp = Math.max(1, u.hp - a); ev.push({ t: 'dmg', u: u.id, from: u.id, amt: a, recoil: true }); }
  if (s.kind === 'pop') { u.hp = 0; ev.push({ t: 'faint', u: u.id }); if (u.side === 'E') b.defeated.push(u.id); }
}
function checkEnd(b, ev) {
  if (b.over) return true;
  if (!alive(b.enemies).length) b.over = 'win';
  else if (!alive(b.allies).length) b.over = 'lose';
  if (b.over) ev.push({ t: 'end', over: b.over });
  return !!b.over;
}
// orders: { A0: action, ... } for the party (missing ones use the slime's tactic); skipAllies for scout/run rounds
export function runRound(b, orders = {}, { skipAllies = false } = {}) {
  const ev = [];
  if (b.over) return ev;
  b.round++;
  const actors = [...(skipAllies ? [] : alive(b.allies)), ...alive(b.enemies)];
  const acts = new Map();
  for (const u of actors) {
    const a = (u.side === 'A' && orders[u.id]) || chooseAction(b, u);
    acts.set(u.id, a);
    if (a.type === 'defend') u.defending = true;
  }
  const order = actors.map((u) => [u, acts.get(u.id).type === 'defend' ? 1e9 : u.agi * buffMul(u.buffs.agi) * (0.8 + b.rand() * 0.4)]).sort((a, c) => c[1] - a[1]).map((x) => x[0]);
  for (const u of order) {
    if (u.hp <= 0 || u.gone) continue;
    if (u.status.sleep) {
      if (b.rand() < 0.4 || u.status.sleep <= 1) { u.status.sleep = 0; ev.push({ t: 'wake', u: u.id }); }
      else { u.status.sleep--; ev.push({ t: 'sleeping', u: u.id }); continue; }
    }
    doAction(b, u, acts.get(u.id), ev);
    if (checkEnd(b, ev)) return ev;
  }
  // end of round: poison, defending wears off
  for (const u of [...b.allies, ...b.enemies]) {
    u.defending = false;
    if (u.hp > 0 && !u.gone && u.status.poison) {
      const a = Math.max(1, Math.floor(u.maxHp * (u.boss ? 0.03 : 0.08)));
      u.hp = Math.max(0, u.hp - a); u.status.poison--;
      ev.push({ t: 'dmg', u: u.id, amt: a, poison: true });
      if (u.hp <= 0) { ev.push({ t: 'faint', u: u.id }); if (u.side === 'E') b.defeated.push(u.id); }
      else if (!u.status.poison) ev.push({ t: 'status', u: u.id, st: 'poison', on: false });
    }
  }
  checkEnd(b, ev);
  if (!skipAllies) powerDown(b, ev);
  if (!b.over && b.round >= 200) { b.over = 'timeout'; ev.push({ t: 'end', over: 'timeout' }); }
  return ev;
}
// scouting: the party shows off, then the target decides; on failure the wild side gets its turn
export function scout(b, targetId) {
  const ev = [];
  const t = unitById(b, targetId);
  if (!t || t.hp <= 0 || t.gone) return ev;
  const lure = lureOf(b);
  if (b.items.cookie > 0) { b.items.cookie--; b.itemsUsed.cookie = (b.itemsUsed.cookie || 0) + 1; ev.push({ t: 'act', u: 'A0', kind: 'item', item: 'cookie', target: t.id }); }
  const chance = scoutChance(alive(b.allies), t, lure);
  ev.push({ t: 'scoutshow', units: alive(b.allies).map((u) => u.id), target: t.id, chance });
  const ok = b.rand() < chance;
  ev.push({ t: 'scout', u: t.id, ok, chance });
  if (ok) {
    t.gone = true; b.scouted.push(t.id);
    if (!alive(b.enemies).length) { b.over = 'win'; ev.push({ t: 'end', over: 'win' }); }
    return ev;
  }
  if (!t.enraged && b.rand() < 0.3) { t.enraged = true; ev.push({ t: 'enrage', u: t.id }); }
  b.round--;
  ev.push(...runRound(b, {}, { skipAllies: true }));
  return ev;
}
export function runChance(b) {
  if (b.boss) return 0;
  const pa = alive(b.allies).reduce((a, u) => a + u.agi, 0) / Math.max(1, alive(b.allies).length);
  const pe = alive(b.enemies).reduce((a, u) => a + u.agi, 0) / Math.max(1, alive(b.enemies).length);
  return clamp(0.55 + (pa - pe) / (pa + pe + 1) * 0.8, 0.25, 0.95);
}
export function flee(b) {
  const ev = [];
  const ok = b.rand() < runChance(b);
  ev.push({ t: 'run', ok });
  if (ok) { b.over = 'run'; ev.push({ t: 'end', over: 'run' }); return ev; }
  b.round--;
  ev.push(...runRound(b, {}, { skipAllies: true }));
  return ev;
}
// write the battle's HP/MP back into the party's monster objects
export function syncBack(b, party) {
  b.allies.forEach((u, i) => { const m = party[i]; if (!m) return; m.hp = u.hp; m.mp = u.mp; });
}
