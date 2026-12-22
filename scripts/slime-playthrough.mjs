#!/usr/bin/env node
/**
 * Plays Slime Tamer from the first floor to the last with pretend pupils, using the game's own rules (no screen), to
 * see that every floor and guardian can be beaten, and how long it takes. Run it after changing anything in
 * src/games/slime/tamer/js/{rules,battle-core,state,road}.js:  node scripts/slime-playthrough.mjs [seeds=6]
 *
 * The pupils: "alone" never gets a maths answer right and never fuses; "half" gets half right; "keen" gets most right,
 * fuses and buys snacks. Each fights 4 wild groups a floor (Fight! only, no picking of moves), then takes the stairs.
 * SAVES=<folder> also writes the first "half" pupil's save at the start of each gate (scripts/slime-bot.mjs plays on from them).
 * Printed for each gate: the team's level against the wild ones', battles, and the times the team was worn out.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { BY_ID, GATES, ITEMS, scoutChance, statsOf, FUSE_LV } from '../src/games/slime/tamer/js/rules.js';
import * as S from '../src/games/slime/tamer/js/state.js';
import * as B from '../src/games/slime/tamer/js/battle-core.js';
import { STEPS, stepOf } from '../src/games/slime/tamer/js/road.js';

const PUPILS = { alone: { right: 0, fuses: false, buys: false }, half: { right: 0.5, fuses: true, buys: true }, keen: { right: 0.85, fuses: true, buys: true } };
const random = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const team = (s) => S.partyMons(s);

function play(pupil, seed, keep = false) {
  const r = random(seed), s = S.newGame(undefined, seed);
  const right = () => r() < pupil.right;
  const log = [];
  let battles = 0, worn = 0, days = 0, stuck = null;
  const best = () => { const all = Object.values(s.mons).sort((a, b) => S.strength(b) - S.strength(a)); s.party = all.slice(0, 3).map((m) => m.uid); };

  /** One battle; true if the team is still standing (or won). */
  function battle(enemies, boss, trip, step) {
    battles++;
    const b = B.createBattle({ allies: team(s), enemies, seed: (r() * 1e9) | 0, items: s.items, boss, soft: S.softness(s, step) });
    if (!trip.powered && (boss || r() < 0.4)) { trip.powered = true; if (right()) B.wobblePower(b); }
    let asked = false;
    for (let n = 0; n < 200; n++) {
      if (b.over === 'lose' && !trip.rescued) { trip.rescued = true; if (right()) B.rescueTeam(b); }
      if (b.over) break;
      const fresh = B.alive(b.enemies).find((u) => !s.owned[u.sid]);
      if (!boss && fresh && !asked && b.round >= 1) {
        asked = true;
        if (right()) B.friendTreat(b);
        if (scoutChance(B.alive(b.allies), fresh, B.lureOf(b)) > 0.25) { B.scout(b, fresh.id); continue; }
      }
      B.runRound(b);
    }
    S.applyBattle(s, b);
    if (b.over !== 'win') { S.stumbled(s, step); worn++; return false; }
    return true;
  }
  function snacks() {
    for (const m of team(s)) {
      const st = statsOf(m);
      if (m.hp <= 0 && s.items.candy > 0) { s.items.candy--; m.hp = Math.floor(st.hp / 2); }
      for (const k of ['bigherb', 'herb']) while (m.hp > 0 && m.hp < st.hp * 0.55 && s.items[k] > 0) { s.items[k]--; m.hp = Math.min(st.hp, m.hp + ITEMS[k].amt); }
    }
  }
  function home() {
    S.healAll(s);
    if (pupil.fuses) for (let n = 0; n < 2; n++) {
      best();
      const spare = Object.values(s.mons).filter((m) => m.lv >= FUSE_LV && !s.party.includes(m.uid)).sort((a, b) => S.strength(b) - S.strength(a));
      if (spare.length >= 2) S.doFuse(s, spare[0].uid, spare[1].uid, null, right() ? 2 : 0);
    }
    if (pupil.buys) for (const [k, want] of [['herb', 6], ['cookie', 3], ['bigherb', 3], ['candy', 2]]) while ((s.items[k] || 0) < want && S.buy(s, k)) { /* stocked up */ }
    best();
    if (pupil.buys) for (const m of team(s)) if (s.gold > 300 + S.starPrice(m)) S.starJelly(s, m.uid);
    best();
  }
  /** A floor: 4 wild groups and two chests. */
  function floor(g, f, trip, step) {
    trip.powered = false;
    for (let c = 0; c < 2; c++) S.takeLoot(s, S.chestLoot(g.id, (r() * 1e9) | 0), c === 0 && right() ? 2 : 1);
    for (let n = 0; n < 4; n++) { if (!battle(S.wildGroup(g.id, f, (r() * 1e9) | 0).slice(0, team(s).length), false, trip, step)) return false; snacks(); }
    return true;
  }
  for (const g of GATES) {
    const at = { battles, worn };
    if (keep) { home(); writeFileSync(`${process.env.SAVES}/gate${g.id}.json`, S.serialize(s)); }
    let tries = 0, atGuardian = 0;
    for (let f = 0; f < g.floors;) {
      const step = stepOf(g.id, f);
      home(); if (step % 2) days++;
      const trip = { rescued: false };
      const last = f === g.floors - 1;
      let ok = last && s.guardian[g.id] ? true : floor(g, f, trip, step);
      if (ok && last) { s.guardian[g.id] = 1; trip.powered = false; if (!atGuardian) atGuardian = team(s).reduce((a, m) => a + m.lv, 0) / team(s).length; ok = battle(S.bossGroup(g.id), true, trip, step); if (ok) S.takeLoot(s, S.guardianLoot(g.id), right() ? 2 : 1); }
      if (ok) { f++; continue; }
      if (++tries > 25) { stuck = `${g.id}-${f + 1}`; break; }
      // Two losses in a row: a practice visit to the floor before.
      if (tries % 2 === 0) { home(); floor(g, Math.max(0, f - 1), { rescued: false }, step); }
    }
    log.push({ gate: g.id, wild: g.lv, guardian: g.lv + g.floors + 2, team: +atGuardian.toFixed(1), battles: battles - at.battles, worn: worn - at.worn });
    if (stuck) break;
  }
  return { log, stuck, battles, worn, days, friends: Object.keys(s.owned).length, strongest: s.strongest, fusions: s.fusions, gold: s.gold, save: S.serialize(s).length };
}

if (process.env.SAVES) mkdirSync(process.env.SAVES, { recursive: true });
const seeds = Number(process.argv[2]) || 6;
let bad = 0;
for (const [name, pupil] of Object.entries(PUPILS)) {
  const runs = Array.from({ length: seeds }, (_, i) => play(pupil, 101 + i * 7919, !!process.env.SAVES && name === 'half' && i === 0));
  const mean = (f) => (runs.reduce((a, x) => a + f(x), 0) / runs.length).toFixed(1);
  console.log(`\n${name}: ${STEPS} floors, battles ${mean((x) => x.battles)}, worn out ${mean((x) => x.worn)}, friends ${mean((x) => x.friends)}, fusions ${mean((x) => x.fusions)}, strongest ${mean((x) => x.strongest)}, coins ${mean((x) => x.gold)}, save ${mean((x) => x.save)} letters`);
  for (const g of GATES) {
    const at = runs.map((x) => x.log.find((y) => y.gate === g.id)).filter(Boolean);
    const m = (k) => (at.reduce((a, x) => a + x[k], 0) / at.length).toFixed(1);
    console.log(`  gate ${g.id} (wild ${g.lv}, guardian ${at[0]?.guardian} ${BY_ID.get(g.boss).en}): team ${m('team')}, battles ${m('battles')}, worn out ${m('worn')}`);
  }
  for (const x of runs) if (x.stuck) { bad++; console.log(`  STUCK at ${x.stuck}`); }
}
process.exit(bad ? 1 : 0);
