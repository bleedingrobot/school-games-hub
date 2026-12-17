import { describe, expect, it } from 'vitest';
import { startFight } from './fight';
import { makeGalaxy } from './galaxy';
import { A3_RANK, DEFAULT_SETTINGS, applyBatch, coveOpen, cutlassReady, applyFight, newGame, rarePirate, rollDay, type Game, type Mark, type Reply } from './server';
import { ARMADA, dogfightPlan, shownMs } from './flight';
import { pirateBounty, settleFight } from './fight';
import { GOVERNMENTS, SHIPS } from './config';
import { CUTLASS_REWARD, KRAKEN_PEARL, KRAKEN_TENTACLES, cutlassPlanet, krakenPlanets } from './bosses';
import { laserPower } from './fight';
import { coveMarket, covePlanet, fogged, nebulaPlanets, nebulas, wormholeTwin, wormholes } from './frontier';
import { GOODS } from './config';
import { MINE_DEPTH, WRECK_PICKS, canMine } from './salvage';
import { HIVE_PANELS, OCCUPIED_COUNT, decodeTarget, invasionReady, isOccupied, nearFront, occupiedPlanets, warMarket } from './invasion';
import { ABDUCT_KEEP, ABDUCT_TAKE, DRONE_BOUNTY, DRONE_HIT, FLEE_HIT, MIMIC_TELLS, mimicCards } from './aliens';
import { emptyQuests } from './quests';
import { HOMEWORLD_GATE, QUEEN_PHASES, QUEEN_REWARD, QUEEN_TRIES } from './queen';
import { ALIEN_SHIP, CODEX, RAID_BOUNTY, RAID_DRONES } from './alientech';
import { ALIEN_BOUNTIES, ALIEN_HOLD, CONVOY_PAY, RIFT_FUEL, TRANSLATOR_PRICE, alienSellPrice, riftPrices } from './rift';
import { CHEESE_MOON, GLIM_MOON, VISITOR_MAX, alienBuilt, forgeDefence, buildAll, designProblem, emptyDesign, newPlanet, sillyBuilt, visitorFee, type SystemDesign } from './system';
import { NOVA_COUNT, SIEGE_FROM, SIEGE_WINS, galaxyEvent, novaOf, siegeOf } from './events';
import { marketFor } from './market';
import { buySpecial, holdsOf } from './state';
import { CREW_BAR_TECH, CREW_JOBS, crewOffers, petForRank, rankOf } from './crew';
import { bankSize } from './flight';
import { repair } from './state';

const galaxy = makeGalaxy('server-test');
const noMark: Mark = () => null;
/** Marks every answer right (or wrong) and says which slots were used. */
const marker = (right: boolean, used: number[] = []): Mark => (slot) => {
  if (used.includes(slot)) return null;
  used.push(slot);
  return { right, answer: 42 };
};
const ok = (r: Reply) => {
  if (!r.ok) throw new Error(r.reason);
  return r;
};


describe('the server applying moves', () => {

  it('plays a fight round by round on the server, marks the laser question, and settles the fight', () => {
    const g0 = newGame(galaxy, 1, DEFAULT_SETTINGS);
    const t = { ...g0.t, ship: 3, hull: 100, weapons: [2, 2], shields: [1] };
    let g: Game = { ...g0, t, pending: { kind: 'fight', tier: 0, fight: startFight(t, 0, 'f') } };
    const used: number[] = [];
    let last: Reply | null = null;
    for (let i = 0; i < 8 && g.pending; i++) {
      last = applyFight(g, 'charge', { slot: g.asked, value: 42, ms: 2000 }, DEFAULT_SETTINGS, marker(true, used));
      g = ok(last).game;
    }
    expect(g.pending).toBeNull();
    expect(last && last.ok && last.fight?.over).toBe(true);
    expect(g.stats.piratesBeaten).toBe(1);
    expect(g.t.credits).toBeGreaterThan(100);
    // A ship with no lasers cannot charge them.
    const bare: Game = { ...g0, pending: { kind: 'fight', tier: 0, fight: startFight(g0.t, 0, 'f') } };
    expect(applyFight(bare, 'charge', undefined, DEFAULT_SETTINGS, noMark).ok).toBe(false);
    expect(applyFight(g0, 'flee', undefined, DEFAULT_SETTINGS, noMark).ok).toBe(false);

    // Banked charges (F.2): answers before the fight store charges (wrong = half), up to the store's size plus top-ups;
    // charging then spends one with no question. Not once the fight has started.
    const fresh: Game = { ...g0, t, pending: { kind: 'fight', tier: 2, fight: startFight(t, 2, 'bank') } };
    let b = ok(applyFight(fresh, 'bank', { slot: fresh.asked, value: 1, ms: 900 }, DEFAULT_SETTINGS, marker(true))).game;
    b = ok(applyFight(b, 'bank', { slot: b.asked, value: 1, ms: 900 }, DEFAULT_SETTINGS, marker(false))).game;
    const bankOf = (x: Game) => (x.pending?.kind === 'fight' ? x.pending.fight.bank : undefined);
    expect(bankOf(b)).toEqual([100, 50]);
    expect(applyFight(b, 'bank', undefined, DEFAULT_SETTINGS, marker(true)).ok).toBe(false);
    const spent = ok(applyFight(b, 'charge', undefined, DEFAULT_SETTINGS, noMark));
    expect([bankOf(spent.game), spent.answers.length]).toEqual([[50], 0]);
    expect(applyFight(spent.game, 'bank', { slot: spent.game.asked, value: 1, ms: 9 }, DEFAULT_SETTINGS, marker(true)).ok).toBe(false);

    // The dogfight (F.3): hits can't beat the laser's fire rate and damage taken can't go under the floor, so a report
    // of a thousand hits and no damage still loses hull; a dogfight can't follow a turn-based round.
    const big = ok(applyFight(fresh, 'live', undefined, DEFAULT_SETTINGS, noMark, { report: { ms: 2000, events: 'h'.repeat(1000), taken: 0 } }));
    const done = big.fight!.fight;
    expect(done.pirateHull).toBeGreaterThan(0);
    expect(['robbed', 'destroyed']).toContain(done.outcome);
    const fullRun = ok(applyFight(fresh, 'live', undefined, DEFAULT_SETTINGS, noMark, { report: { ms: 999_999, events: 'h'.repeat(1000) + 'bb', taken: 0 } }));
    expect(fullRun.fight!.fight.hull + fullRun.fight!.fight.shield).toBeLessThan(t.hull + 200);
    expect(applyFight(spent.game, 'live', undefined, DEFAULT_SETTINGS, noMark, { report: { ms: 1, events: '', taken: 0 } }).ok).toBe(false);
    // Fleeing (F.4): the chase's floor still takes hull; a boost answer is stored once.
    const boosted = ok(applyFight(fresh, 'boost', { slot: fresh.asked, value: 1, ms: 900 }, DEFAULT_SETTINGS, marker(true))).game;
    expect(boosted.pending?.kind === 'fight' && boosted.pending.fight.boost).toBe(true);
    const fled = ok(applyFight(boosted, 'live', undefined, DEFAULT_SETTINGS, noMark, { report: { ms: 0, events: '', taken: 0, fled: { taken: 0 } } }));
    expect(fled.fight!.fight.outcome).toBe('fled');
    expect(fled.game.t.hull + 200).toBeGreaterThanOrEqual(t.hull);

    // Ranks, crew and pets (A.2). A rank-up gives a pet every second rank, once.
    const ranked = ok(applyBatch(galaxy, 'server-test', { ...g0, stats: { ...g0.stats, profitableJumps: 80 } }, [], DEFAULT_SETTINGS, noMark));
    expect([rankOf(ranked.game), ranked.rankUp, ranked.game.pets, ranked.game.feats?.rank]).toEqual([2, { rank: 3, pet: 'cat' }, ['cat'], 3]);
    expect(ok(applyBatch(galaxy, 'server-test', ranked.game, [], DEFAULT_SETTINGS, noMark)).rankUp).toBeUndefined();
    expect([petForRank(0), petForRank(9)]).toEqual([null, 'dragon']);
    expect(applyBatch(galaxy, 'server-test', ranked.game, [{ type: 'pet', id: 'dragon' }], DEFAULT_SETTINGS, noMark).ok).toBe(false);
    // Crew: hired at a bar (tech 3+) from today's offers, first wage paid; perks; wages each morning, unpaid crew leave.
    const bar = galaxy.planets.find((p) => p.tech >= CREW_BAR_TECH)!;
    const atBar: Game = { ...g0, t: { ...g0.t, location: bar.id, credits: 1000 } };
    const offer = crewOffers(galaxy, bar.id, atBar.t.day)[0];
    expect(applyBatch(galaxy, 'server-test', atBar, [{ type: 'hire', job: Object.keys(CREW_JOBS).find((j) => !crewOffers(galaxy, bar.id, atBar.t.day).some((o) => o.job === j))! }], DEFAULT_SETTINGS, noMark).ok).toBe(false);
    const hired = ok(applyBatch(galaxy, 'server-test', atBar, [{ type: 'hire', job: offer.job }], DEFAULT_SETTINGS, noMark)).game;
    expect([hired.t.crew, hired.t.credits, hired.feats?.crew_hired]).toEqual([[offer], 1000 - CREW_JOBS[offer.job].wage, 1]);
    const withCrew = (job: keyof typeof CREW_JOBS) => ({ ...hired.t, crew: [{ job, who: 0 }] });
    expect(bankSize(withCrew('gunner'))).toBe(bankSize(hired.t) + 1);
    const hurt = { ...withCrew('engineer'), hull: 10 };
    expect([(repair(hurt, 10) as { info: number }).info, (repair({ ...hurt, crew: [] }, 10) as { info: number }).info]).toEqual([5, 10]);
    const morning = rollDay(galaxy, { ...hired, t: withCrew('navigator') }, hired.t.day + 1, DEFAULT_SETTINGS);
    expect([morning.t.credits, morning.t.jumpsLeft]).toEqual([hired.t.credits - 60, rollDay(galaxy, hired, hired.t.day + 1, DEFAULT_SETTINGS).t.jumpsLeft + 1]);
    const broke = rollDay(galaxy, { ...hired, t: { ...hired.t, credits: 5 } }, hired.t.day + 1, DEFAULT_SETTINGS);
    expect([broke.t.crew, broke.t.credits, broke.crewLeft]).toEqual([undefined, 5, [offer]]);

    // New pirates (A.3): an armada is three ships' hull and bounty; mines and a fading Phantom in the dogfight.
    const armada = startFight(t, 1, 'arm', undefined, 'armada');
    expect([armada.pirateHull, pirateBounty(armada), settleFight(t, { ...armada, outcome: 'won' }).credits - t.credits]).toEqual([ARMADA.hull, ARMADA.bounty, ARMADA.bounty]);
    expect(dogfightPlan(t, startFight(t, 1, 'mo', undefined, 'mines')).volleys.some((v) => v.mine)).toBe(true);
    const ghost = dogfightPlan(t, startFight(t, 2, 'ph', undefined, 'phantom'));
    expect(ghost.hidden!.length > 3 && shownMs(ghost, ghost.ms) < ghost.ms * 0.8).toBe(true);
    // Only from rank 4; a Pirate haven sends armadas.
    const veteran: Game = { ...g0, stats: { ...g0.stats, profitableJumps: 200 } };
    const rolls = (gm: Game) => Array.from({ length: 80 }, (_, i) => rarePirate(galaxy, { ...gm, t: { ...gm.t, jumpNo: i } }, 2, 's'));
    expect([rolls(g0).every((r) => r === null), rankOf(veteran) >= A3_RANK, rolls(veteran).includes('phantom')]).toEqual([true, true, true]);
    const haven = galaxy.planets.find((p) => GOVERNMENTS[p.government].name === 'Pirate haven');
    if (haven) expect(rolls({ ...veteran, t: { ...veteran.t, location: haven.id } }).includes('armada')).toBe(true);
    // Star navy patrol: pay the fine, or run (a right answer helps); getting away keeps the goods.
    const caught: Game = { ...g0, t: { ...g0.t, cargo: g0.t.cargo.map((_, i) => (i === 0 ? 5 : 0)), credits: 500 }, pending: { kind: 'patrol', banned: [0] } };
    const paid = ok(applyBatch(galaxy, 'server-test', caught, [{ type: 'patrol', run: false }], DEFAULT_SETTINGS, noMark));
    expect([paid.game.pending, paid.game.t.cargo[0], paid.customs?.taken]).toEqual([null, 0, 5]);
    expect(applyBatch(galaxy, 'server-test', caught, [{ type: 'refuel', units: 1 }], DEFAULT_SETTINGS, noMark).ok).toBe(false);
    const runs = Array.from({ length: 30 }, (_, i) => ok(applyBatch(galaxy, `s${i}`, caught, [{ type: 'patrol', run: true, ask: { slot: 0, value: 1, ms: 900 } }], DEFAULT_SETTINGS, marker(true))));
    const away = runs.find((r) => r.patrol?.escaped)!;
    expect([away.game.t.cargo[0], away.game.feats?.patrols_escaped, runs.some((r) => r.patrol?.escaped === false && r.customs?.taken === 5)]).toEqual([5, 1, true]);

    // Bosses (A.4). Queen Cutlass: after Vega's quest and rank 6, at her haven; beating her pays and gives her laser.
    const captain: Game = { ...g0, stats: { ...g0.stats, profitableJumps: 600 }, quests: { finished: ['vega'], done: [] } as never };
    expect([cutlassReady(galaxy, g0), cutlassReady(galaxy, captain)]).toEqual([false, true]);
    const queen: Game = { ...captain, pending: { kind: 'fight', tier: 2, fight: { ...startFight(t, 2, 'q'), boss: 'cutlass', gentle: true, pirateHull: 1, pirateShield: 0 } } };
    const crowned = ok(applyFight({ ...queen, t }, 'charge', undefined, { ...DEFAULT_SETTINGS, maths: false }, noMark)).game;
    expect([crowned.t.cutlass, crowned.t.credits - t.credits, crowned.feats?.cutlass, cutlassReady(galaxy, crowned), laserPower(crowned.t) - laserPower(t)]).toEqual([true, CUTLASS_REWARD, 1, false, 35]);
    expect(galaxy.planets[cutlassPlanet(galaxy)]).toBeTruthy();
    // The Kraken: each right answer pries a tentacle off; a wrong one squeezes; all off wins a pearl worth KRAKEN_PEARL.
    expect(krakenPlanets(galaxy)).toHaveLength(4);
    let kg: Game = { ...g0, pending: { kind: 'kraken', left: KRAKEN_TENTACLES, tries: 0 } };
    kg = ok(applyBatch(galaxy, 'k', kg, [{ type: 'kraken', ask: { slot: kg.asked, value: 1, ms: 900 } }], DEFAULT_SETTINGS, marker(false))).game;
    expect([kg.pending, kg.t.hull]).toEqual([{ kind: 'kraken', left: KRAKEN_TENTACLES, tries: 1 }, g0.t.hull - 5]);
    for (let i = 0; i < KRAKEN_TENTACLES; i++) kg = ok(applyBatch(galaxy, 'k', kg, [{ type: 'kraken' }], { ...DEFAULT_SETTINGS, maths: false }, noMark)).game;
    expect([kg.pending, kg.t.pearls, kg.feats?.kraken]).toEqual([null, 1, 1]);
    const sold = ok(applyBatch(galaxy, 'k', kg, [{ type: 'sellPearl' }], DEFAULT_SETTINGS, noMark)).game;
    expect([sold.t.pearls, sold.t.credits - kg.t.credits]).toEqual([undefined, KRAKEN_PEARL]);

    // The map (A.5). Wormholes: two pairs a week, a jump with no fuel; three nebulas fog their planets until landed on.
    const [[wa, wb]] = wormholes(galaxy, g0.t.day);
    expect([wormholes(galaxy, g0.t.day).length, wormholeTwin(galaxy, g0.t.day, wb), wormholes(galaxy, g0.t.day + 7)]).not.toEqual([2, wa, wormholes(galaxy, g0.t.day)]);
    const atWorm: Game = { ...g0, t: { ...g0.t, location: wa } };
    const through = ok(applyBatch(galaxy, 'w', atWorm, [{ type: 'wormhole' }], DEFAULT_SETTINGS, noMark)).game;
    expect([through.t.location, through.t.fuel, through.t.jumpsLeft, through.feats?.wormholes, through.visited?.includes(wb)]).toEqual([wb, g0.t.fuel, g0.t.jumpsLeft - 1, 1, true]);
    expect(applyBatch(galaxy, 'w', through, [{ type: 'wormhole' }, { type: 'wormhole' }], DEFAULT_SETTINGS, noMark).ok).toBe(true);
    const fog = nebulaPlanets(galaxy);
    expect([nebulas(galaxy).length, fog.length > 0, fogged(galaxy, fog[0], [], -1), fogged(galaxy, fog[0], [fog[0]], -1)]).toEqual([3, true, true, false]);
    // The Pirate cove: open with the password (a wanted pirate caught); every good, banned ones too; stock runs out.
    const cove = covePlanet(galaxy);
    const pirate: Game = { ...g0, feats: { wanted: 1 }, t: { ...g0.t, location: cove, credits: 100_000, cargo: g0.t.cargo.map(() => 0) } };
    expect([coveOpen(g0), coveOpen(pirate), coveMarket(galaxy, 1).every((l) => l.sell > 0 && l.buy > l.sell)]).toEqual([false, true, true]);
    const plan = GOODS.map((_, i) => (i === 0 ? 5 : 0));
    expect(applyBatch(galaxy, 'c', { ...pirate, feats: {} }, [{ type: 'coveTrade', plan }], DEFAULT_SETTINGS, noMark).ok).toBe(false);
    const traded = ok(applyBatch(galaxy, 'c', pirate, [{ type: 'coveTrade', plan }], DEFAULT_SETTINGS, noMark)).game;
    expect([traded.t.cargo[0], traded.cove?.bought[0], traded.feats?.cove_trades, traded.t.market]).toEqual([5, 5, 1, pirate.t.market]);
    expect(applyBatch(galaxy, 'c', traded, [{ type: 'coveTrade', plan: GOODS.map((_, i) => (i === 0 ? 16 : 0)) }], DEFAULT_SETTINGS, noMark).ok).toBe(false);

    // Salvage (A.6). A wreck: up to three rooms, each one question; a right answer finds the loot, and it's over after three.
    let wg: Game = { ...g0, pending: { kind: 'wreck', searched: [] } };
    for (let room = 0; room < WRECK_PICKS; room++) wg = ok(applyBatch(galaxy, 'wr', wg, [{ type: 'wreck', room }], { ...DEFAULT_SETTINGS, maths: false }, noMark)).game;
    expect([wg.pending, wg.feats?.wrecks_searched, wg.t.credits > g0.t.credits || wg.t.cargo.some((q) => q > 0) || (wg.relics ?? []).length > 0]).toEqual([null, 3, true]);
    expect(applyBatch(galaxy, 'wr', { ...g0, pending: { kind: 'wreck', searched: [1] } }, [{ type: 'wreck', room: 1 }], DEFAULT_SETTINGS, noMark).ok).toBe(false);
    // Mining: once a day at a mining planet; right answers drill to a Star diamond, a wrong one jams it.
    const mineAt = galaxy.planets.find((p) => canMine(galaxy, p.id))!;
    let mg: Game = { ...g0, t: { ...g0.t, location: mineAt.id } };
    mg = ok(applyBatch(galaxy, 'm', mg, [{ type: 'mine', start: true }], DEFAULT_SETTINGS, noMark)).game;
    for (let i = 0; i < MINE_DEPTH; i++) mg = ok(applyBatch(galaxy, 'm', mg, [{ type: 'mine' }], { ...DEFAULT_SETTINGS, maths: false }, noMark)).game;
    expect([mg.pending, mg.relics, mg.feats?.mined, mg.feats?.relics, mg.t.cargo[3] - g0.t.cargo[3]]).toEqual([null, ['star-diamond'], MINE_DEPTH, 1, 4]);
    expect(applyBatch(galaxy, 'm', mg, [{ type: 'mine', start: true }], DEFAULT_SETTINGS, noMark).ok).toBe(false);
    const jam = ok(applyBatch(galaxy, 'm', { ...g0, pending: { kind: 'mine', depth: 1 } }, [{ type: 'mine', ask: { slot: 0, value: 1, ms: 900 } }], DEFAULT_SETTINGS, marker(false))).game;
    expect(jam.pending).toBeNull();
    // Cloaking device: slips past a pirate once a day.
    const yard7 = galaxy.planets.find((p) => p.tech >= 7)!;
    const cloaked = ok({ ok: true, ...{ game: g0, answers: [] } } as Reply).game;
    const withCloak = buySpecial(galaxy, { ...cloaked.t, location: yard7.id, credits: 5000 }, 'cloak');
    expect(withCloak.ok).toBe(true);
    const hunted: Game = { ...g0, t: (withCloak as { state: typeof g0.t }).state, pending: { kind: 'fight', tier: 0, fight: startFight(g0.t, 0, 'cl') } };
    const slipped = ok(applyBatch(galaxy, 'cl', hunted, [{ type: 'cloak' }], DEFAULT_SETTINGS, noMark)).game;
    expect([slipped.pending, slipped.feats?.cloaks]).toEqual([null, 1]);
    expect(applyBatch(galaxy, 'cl', { ...slipped, pending: hunted.pending }, [{ type: 'cloak' }], DEFAULT_SETTINGS, noMark).ok).toBe(false);

    // Events (A.7). A weekly event for everyone; a nova pays more for Medicine before closing the planet; a siege.
    expect(new Set(Array.from({ length: 30 }, (_, w) => galaxyEvent(galaxy, w * 7).id)).size).toBeGreaterThan(3);
    const novaDay = 28;
    const nova = novaOf(galaxy, novaDay);
    const usual = marketFor(galaxy, nova.planet, novaDay + 9)[6].sell;
    expect(usual === 0 || marketFor(galaxy, nova.planet, novaDay)[6].sell > usual * 1.5).toBe(true);
    expect(marketFor(galaxy, nova.planet, novaDay + NOVA_COUNT).every((l) => l.sell === 0 && l.stock === 0)).toBe(true);
    const sDay = 7 * 5 + SIEGE_FROM;
    const siege = siegeOf(galaxy, sDay);
    let sg: Game = { ...g0, t: { ...g0.t, day: sDay, location: siege.planet === 0 ? 1 : 0, fuel: 99, jumpsLeft: 9 } };
    sg = ok(applyBatch(galaxy, 's', sg, [{ type: 'jump', dest: siege.planet }], DEFAULT_SETTINGS, noMark)).game;
    expect(sg.pending?.kind === 'fight' && sg.pending.fight.siege).toBe(siege.week);
    let won: Reply | null = null;
    for (let i = 0; i < SIEGE_WINS; i++) {
      const at: Game = { ...sg, siege: i ? won && won.ok ? won.game.siege : undefined : undefined, pending: { kind: 'fight', tier: 1, fight: { ...startFight(t, 1, `s${i}`), siege: siege.week, pirateHull: 1, pirateShield: 0 } } };
      won = ok(applyFight({ ...at, t: { ...at.t, weapons: [2] } }, 'charge', undefined, { ...DEFAULT_SETTINGS, maths: false }, noMark));
    }
    expect([won && won.ok && won.siege, won && won.ok && won.game.feats?.sieges]).toEqual([{ wins: SIEGE_WINS, broken: true, crate: 1500 }, 1]);

    // Forge (A.8): the silly pack, star whales, and visitors who pay each morning.
    const silly: SystemDesign = buildAll({
      ...emptyDesign(), sun: { kind: 'shades', name: [0, 0] }, belt: { kind: 'ducks' }, whales: { colour: 2 },
      planets: [{ ...newPlanet(1, 'pizza'), ring: { kind: 'partyhat', tilt: 0 }, moons: [{ id: 1, look: CHEESE_MOON }] }],
    });
    expect([designProblem(silly), sillyBuilt(silly)]).toEqual([null, 5]);
    const forged = ok(applyBatch(galaxy, 'f', { ...g0, t: { ...g0.t, credits: 50_000 } }, [{ type: 'forge', design: silly }], { ...DEFAULT_SETTINGS, forge: true }, noMark)).game;
    expect([forged.feats?.whales, forged.feats?.silly]).toEqual([1, 5]);
    const fee = visitorFee(forged.system!);
    const visited = rollDay(galaxy, forged, forged.t.day + 1, { ...DEFAULT_SETTINGS, forge: true });
    expect([fee > 0 && fee <= VISITOR_MAX, visited.visitors?.credits, visited.feats?.visitor_credits]).toEqual([true, fee, fee]);
    expect(visited.t.credits - rollDay(galaxy, forged, forged.t.day + 1, DEFAULT_SETTINGS).t.credits).toBe(fee);

    // Cargo gifts (A.9): one a day, up to 5 of a good from the hold; opening needs room in the hold, and only once.
    const mate = '00000000-0000-4000-8000-000000000001';
    const loadedUp: Game = { ...g0, t: { ...g0.t, cargo: g0.t.cargo.map((_, i) => (i === 2 ? 6 : 0)) } };
    const sent = ok(applyBatch(galaxy, 'g', loadedUp, [{ type: 'gift', to: mate, good: 2, qty: 5 }], DEFAULT_SETTINGS, noMark)).game;
    expect([sent.t.cargo[2], sent.giftOut, sent.feats?.gifts_sent]).toEqual([1, { to: mate, good: 2, qty: 5, day: g0.t.day }, 1]);
    expect(applyBatch(galaxy, 'g', sent, [{ type: 'gift', to: mate, good: 2, qty: 1 }], DEFAULT_SETTINGS, noMark).ok).toBe(false);
    expect(applyBatch(galaxy, 'g', loadedUp, [{ type: 'gift', to: mate, good: 2, qty: 6 }], DEFAULT_SETTINGS, noMark).ok).toBe(false);
    const got = ok(applyBatch(galaxy, 'g', loadedUp, [{ type: 'openGift', id: 7, good: 4, qty: 3 }], DEFAULT_SETTINGS, noMark)).game;
    expect([got.t.cargo[4], got.giftsOpened, got.feats?.gifts_opened]).toEqual([3, [7], 1]);
    expect(applyBatch(galaxy, 'g', got, [{ type: 'openGift', id: 7, good: 4, qty: 3 }], DEFAULT_SETTINGS, noMark).ok).toBe(false);
    const full: Game = { ...g0, t: { ...g0.t, cargo: g0.t.cargo.map((_, i) => (i === 0 ? holdsOf(g0.t) : 0)) } };
    expect(applyBatch(galaxy, 'g', full, [{ type: 'openGift', id: 8, good: 4, qty: 1 }], DEFAULT_SETTINGS, noMark).ok).toBe(false);

    // The Alien Invasion (B.1): locked until rank 8 + Rust-Beard beaten + a big Hauler/Fighter; then the signal, Decode, Arrival.
    const stag = SHIPS.findIndex((x) => x.name === 'Stag Beetle');
    const elder: Game = { ...g0, stats: { ...g0.stats, profitableJumps: 2000 }, quests: { ...(g0.quests ?? emptyQuests()), finished: ['sable'] }, t: { ...g0.t, ship: stag, fuel: 99, jumpsLeft: 9 } };
    expect([invasionReady(elder), invasionReady({ ...elder, t: { ...elder.t, ship: 0 } }), invasionReady({ ...elder, quests: emptyQuests() })]).toEqual([true, false, false]);
    const near = (from: number) => galaxy.planets.filter((p) => p.id !== from).sort((a, b) => Math.hypot(a.x - galaxy.planets[from].x, a.y - galaxy.planets[from].y) - Math.hypot(b.x - galaxy.planets[from].x, b.y - galaxy.planets[from].y))[0].id;
    const heard = ok(applyBatch(galaxy, 'i', elder, [{ type: 'jump', dest: near(elder.t.location) }], DEFAULT_SETTINGS, noMark));
    expect([heard.invasion, heard.game.invasion?.step, heard.game.feats?.signal]).toEqual([{ signal: true }, 0, 1]);
    const rift = decodeTarget(galaxy, 4)!;
    const lastLeg: Game = { ...heard.game, pending: null, invasion: { step: 4 }, t: { ...heard.game.t, location: near(rift), fuel: 99, jumpsLeft: 9 } };
    const came = ok(applyBatch(galaxy, 'i', lastLeg, [{ type: 'jump', dest: rift }], DEFAULT_SETTINGS, noMark));
    expect([came.invasion, came.game.invasion?.arrived, came.game.feats?.decoded, came.game.feats?.contact]).toEqual([{ fragment: 4, arrival: true }, lastLeg.t.day, 5, 1]);

    // Aliens, wave one (B.2): a drone swarm, an Abductor, a Watcher probe that calls a mothership, a Mimic.
    const war: Game = { ...came.game, pending: null, t: { ...came.game.t, hull: 100, cargo: came.game.t.cargo.map((_, i) => (i === 3 ? 8 : 0)) } };
    const swarm: Game = { ...war, pending: { kind: 'alien', alien: 'drones', left: 1, total: 6, tries: 0 } };
    const zapped = ok(applyBatch(galaxy, 'a', swarm, [{ type: 'alien' }], { ...DEFAULT_SETTINGS, maths: false }, noMark));
    expect([zapped.alien, zapped.game.feats?.drones_zapped, zapped.game.t.credits - war.t.credits]).toEqual([{ kind: 'drones', right: true, left: 0, over: true, won: true, credits: DRONE_BOUNTY * 6 }, 6, DRONE_BOUNTY * 6]);
    const beam: Game = { ...war, pending: { kind: 'alien', alien: 'abductor', good: 3, hold: 0, pull: 0 } };
    const letGoPod = ok(applyBatch(galaxy, 'a', beam, [{ type: 'alien', flee: true }], DEFAULT_SETTINGS, noMark));
    expect([letGoPod.alien?.lost, letGoPod.game.t.cargo[3], letGoPod.game.t.hull]).toEqual([{ good: 3, qty: ABDUCT_TAKE }, 8 - ABDUCT_TAKE, 100 - FLEE_HIT]);
    const kept = ok(applyBatch(galaxy, 'a', { ...beam, pending: { kind: 'alien', alien: 'abductor', good: 3, hold: ABDUCT_KEEP - 1, pull: 0 } }, [{ type: 'alien' }], { ...DEFAULT_SETTINGS, maths: false }, noMark));
    expect([kept.alien?.won, kept.game.t.cargo[3], kept.game.feats?.pods_saved]).toEqual([true, 8, 1]);
    const mimic: Game = { ...war, pending: { kind: 'alien', alien: 'mimic', mimicAt: 1, tell: 2 } };
    expect(ok(applyBatch(galaxy, 'a', mimic, [{ type: 'alien', pick: 1 }], DEFAULT_SETTINGS, noMark)).game.feats?.mimics_spotted).toBe(1);
    expect(ok(applyBatch(galaxy, 'a', mimic, [{ type: 'alien', pick: 0 }], DEFAULT_SETTINGS, noMark)).alien?.caught).toBe(false);
    expect(mimicCards({ kind: 'alien', alien: 'mimic', mimicAt: 1, tell: 2 }, 'x')[1]).toContain(MIMIC_TELLS[2]);
    const watched: Game = { ...war, invasion: { ...war.invasion!, probe: { jumps: 1 } }, t: { ...war.t, location: near(rift), fuel: 99, jumpsLeft: 9 } };
    const called = ok(applyBatch(galaxy, 'a', watched, [{ type: 'jump', dest: rift }], DEFAULT_SETTINGS, noMark));
    expect([called.alien, called.game.pending?.kind === 'alien' && called.game.pending.alien, called.game.invasion?.probe]).toEqual([{ kind: 'mothership' }, 'mothership', undefined]);
    const popped = ok(applyBatch(galaxy, 'a', { ...war, invasion: { ...war.invasion!, probe: { jumps: 2 } } }, [{ type: 'probe' }], { ...DEFAULT_SETTINGS, maths: false }, noMark));
    expect([popped.probe, popped.game.invasion?.probe, popped.game.feats?.probes_destroyed]).toEqual([{ zapped: true }, undefined, 1]);

    // Occupied planets (B.3): six held by the Hive; landing on one shuts its market and starts a panel fight.
    const held = occupiedPlanets(galaxy);
    expect(held.length).toBe(OCCUPIED_COUNT);
    const toHive: Game = { ...war, t: { ...war.t, location: near(held[0]), fuel: 99, jumpsLeft: 9 } };
    const landed = ok(applyBatch(galaxy, 'h', toHive, [{ type: 'jump', dest: held[0] }], DEFAULT_SETTINGS, noMark)).game;
    expect([landed.pending?.kind === 'alien' && landed.pending.alien, landed.t.market.every((l) => l.sell === 0 && l.buy === 0)]).toEqual(['hive', true]);
    const lastPanel: Game = { ...landed, invasion: { ...landed.invasion!, panels: { [String(held[0])]: HIVE_PANELS - 1 } }, pending: { kind: 'alien', alien: 'hive', planet: held[0], left: 1, total: 6, tries: 0 } };
    const freedNow = ok(applyBatch(galaxy, 'h', lastPanel, [{ type: 'alien' }], { ...DEFAULT_SETTINGS, maths: false }, noMark));
    expect([freedNow.freed, freedNow.game.invasion?.freed, freedNow.game.feats?.freed, isOccupied(galaxy, freedNow.game.invasion, held[0])]).toEqual([held[0], [held[0]], 1, false]);
    const nextWeek = 7 * (Math.floor(freedNow.game.t.day / 7) + 1);
    expect(rollDay(galaxy, freedNow.game, nextWeek, DEFAULT_SETTINGS).invasion?.freed).toEqual([]);
    const gridded = ok(applyBatch(galaxy, 'h', { ...freedNow.game, t: { ...freedNow.game.t, credits: 5000 } }, [{ type: 'grid' }], DEFAULT_SETTINGS, noMark)).game;
    expect([gridded.invasion?.grids, gridded.feats?.grids, rollDay(galaxy, gridded, nextWeek, DEFAULT_SETTINGS).invasion?.freed]).toEqual([[held[0]], 1, [held[0]]]);
    const front = galaxy.planets.find((p) => nearFront(galaxy, war.invasion, p.id));
    if (front) {
      const line = marketFor(galaxy, front.id, war.t.day).find((l) => l.good === 6 && l.sell > 0);
      if (line) expect(warMarket(galaxy, war.invasion, front.id, marketFor(galaxy, front.id, war.t.day))[6].sell).toBe(Math.round(line.sell * 2));
    }

    // The Rift (B.4): through the gate to Haven-7, a translator, Glim market goods sold back home, the Glim Elder, a convoy.
    const riftSet = { ...DEFAULT_SETTINGS, maths: false };
    const richWar: Game = { ...war, t: { ...war.t, credits: 20000, fuel: 99, jumpsLeft: 20 } };
    expect(applyBatch(galaxy, 'r', { ...richWar, t: { ...richWar.t, location: near(rift) } }, [{ type: 'rift', to: 1 }], riftSet, noMark).ok).toBe(false);
    const havenGame = ok(applyBatch(galaxy, 'r', richWar, [{ type: 'rift', to: 1 }, { type: 'translator' }], riftSet, noMark)).game;
    expect([havenGame.invasion?.rift, havenGame.invasion?.translator, havenGame.t.credits, havenGame.t.fuel]).toEqual([1, true, 20000 - TRANSLATOR_PRICE, 99 - RIFT_FUEL]);
    expect(applyBatch(galaxy, 'r', havenGame, [{ type: 'jump', dest: near(rift) }], riftSet, noMark).ok).toBe(false);
    const reefGame = ok(applyBatch(galaxy, 'r', havenGame, [{ type: 'rift', to: 3 }, { type: 'alienGoods', good: 0, qty: 4 }], riftSet, noMark)).game;
    expect([reefGame.invasion?.alienCargo, reefGame.t.credits]).toEqual([[4, 0, 0], havenGame.t.credits - riftPrices(3, reefGame.t.jumpNo)[0] * 4]);
    expect(applyBatch(galaxy, 'r', reefGame, [{ type: 'alienGoods', good: 0, qty: ALIEN_HOLD }], riftSet, noMark).ok).toBe(false);
    const glimJoined = ok(applyBatch(galaxy, 'r', reefGame, [{ type: 'rift', to: 0 }, { type: 'glimGift', good: 0 }, { type: 'glimGift', good: 0 }, { type: 'glimGift', good: 0 }], riftSet, noMark));
    expect([glimJoined.glim, glimJoined.game.invasion?.glim, glimJoined.game.invasion?.alienCargo, glimJoined.game.feats?.glim, glimJoined.game.feats?.rift_planets]).toEqual([true, true, [1, 0, 0], 1, 3]);
    const backHome = ok(applyBatch(galaxy, 'r', glimJoined.game, [{ type: 'rift', to: -1 }, { type: 'alienGoods', good: 0, qty: -1 }], riftSet, noMark)).game;
    expect([backHome.invasion?.rift, backHome.invasion?.alienCargo, backHome.t.credits - glimJoined.game.t.credits, backHome.feats?.alien_goods_sold]).toEqual([undefined, [0, 0, 0], alienSellPrice(0, galaxy.planets[rift].tech, true), 1]);
    const bountyPaid = ok(applyBatch(galaxy, 'r', { ...havenGame, feats: { ...havenGame.feats, drones_zapped: 30 } }, [{ type: 'alienBounty', id: 'b25' }], riftSet, noMark)).game;
    expect([bountyPaid.t.credits - havenGame.t.credits, bountyPaid.invasion?.claimed]).toEqual([ALIEN_BOUNTIES[0].reward, ['b25']]);
    expect(applyBatch(galaxy, 'r', bountyPaid, [{ type: 'alienBounty', id: 'b25' }], riftSet, noMark).ok).toBe(false);
    const convoyJob = ok(applyBatch(galaxy, 'r', havenGame, [{ type: 'convoy' }], riftSet, noMark)).game;
    const convoyTo = convoyJob.invasion!.convoy!;
    const escortGame: Game = { ...convoyJob, invasion: { ...convoyJob.invasion! }, t: { ...convoyJob.t, location: near(convoyTo.to), fuel: 99, jumpsLeft: 9 } };
    delete escortGame.invasion!.rift;
    const convoyMet = ok(applyBatch(galaxy, 'r', escortGame, [{ type: 'jump', dest: convoyTo.to }], riftSet, noMark)).game;
    expect([convoyMet.pending?.kind === 'alien' && convoyMet.pending.alien, convoyMet.invasion?.convoy]).toEqual(['convoy', undefined]);
    const convoyLast: Game = { ...convoyMet, pending: { kind: 'alien', alien: 'convoy', left: 1, total: 6, ships: 3, tries: 0 } };
    const convoySafe = ok(applyBatch(galaxy, 'r', convoyLast, [{ type: 'alien' }], riftSet, noMark));
    expect([convoySafe.convoy, convoySafe.game.feats?.convoys]).toEqual([{ ships: 3, credits: 3 * CONVOY_PAY }, 1]);

    // Alien tech (B.5): parts from beaten aliens, building tech at Haven-7, the Sonic cannon and crystal walkers, the alien ship, the codex.
    expect(zapped.parts?.reduce((x, y) => x + y, 0)).toBe(1);
    const walker: Game = { ...war, pending: { kind: 'alien', alien: 'crystal', left: 1, tries: 0 } };
    expect(applyBatch(galaxy, 'c', walker, [{ type: 'alien' }], riftSet, noMark).ok).toBe(false);
    const cracked = ok(applyBatch(galaxy, 'c', { ...walker, invasion: { ...walker.invasion!, sonic: true } }, [{ type: 'alien' }], riftSet, noMark));
    expect([cracked.alien?.won, cracked.game.feats?.crystals, cracked.game.invasion?.parts?.reduce((x, y) => x + y, 0), cracked.codex]).toEqual([true, 1, 2, ['crystal']]);
    const shop: Game = { ...havenGame, invasion: { ...havenGame.invasion!, parts: [4, 1, 1] } };
    const fitted = ok(applyBatch(galaxy, 'c', shop, [{ type: 'alienBuild', tech: 'plasma' }, { type: 'sonic' }, { type: 'capture' }], riftSet, noMark));
    expect([fitted.game.invasion?.tech, fitted.game.invasion?.sonic, fitted.game.invasion?.parts, fitted.captured, fitted.game.t.hangar?.some((h) => h.ship === ALIEN_SHIP), fitted.game.feats?.alien_tech, fitted.game.feats?.alien_ship]).toEqual([['plasma'], true, [0, 0, 0], true, true, 1, 1]);
    expect(applyBatch(galaxy, 'c', shop, [{ type: 'alienBuild', tech: 'warp' }], riftSet, noMark).ok).toBe(false);
    const blasted = ok(applyBatch(galaxy, 'c', { ...swarm, invasion: { ...swarm.invasion!, tech: ['plasma'], sonic: true }, pending: { kind: 'alien', alien: 'drones', left: 5, total: 6, tries: 0 } }, [{ type: 'alien' }], riftSet, noMark));
    expect(blasted.alien?.left).toBe(2);
    const shielded = ok(applyBatch(galaxy, 'c', { ...swarm, invasion: { ...swarm.invasion!, tech: ['phase'] } }, [{ type: 'alien' }], DEFAULT_SETTINGS, marker(false)));
    expect([war.t.hull - shielded.game.t.hull, shielded.alienTech]).toEqual([Math.ceil(DRONE_HIT / 2), 'phase']);
    const navy = galaxy.planets.find((p) => GOVERNMENTS[p.government].name === 'Star navy' && p.id !== war.t.location);
    if (navy) expect(applyBatch(galaxy, 'c', { ...war, t: { ...war.t, ship: ALIEN_SHIP, location: near(navy.id), fuel: 99, jumpsLeft: 9 } }, [{ type: 'jump', dest: navy.id }], riftSet, noMark).ok).toBe(false);
    expect(applyBatch(galaxy, 'c', { ...war, t: { ...war.t, credits: 99999 } }, [{ type: 'buyShip', ship: ALIEN_SHIP }], riftSet, noMark).ok).toBe(false);
    expect([CODEX.length, havenGame.invasion?.codex]).toEqual([8, ['drones']]);

    // The Alien Forge pack and Defend your Forge (B.5 part 2): locked until the aliens arrive; a built system gets raided.
    const alienSys: SystemDesign = buildAll({
      ...emptyDesign(), sun: { kind: 'yellow', name: [0, 0] }, tech: [{ kind: 'sungrid' }, { kind: 'mothership' }],
      planets: [{ ...newPlanet(1, 'hive'), tech: [{ kind: 'spires' }], moons: [{ id: 1, look: GLIM_MOON }] }],
    });
    const forgeSet = { ...DEFAULT_SETTINGS, forge: true };
    expect([designProblem(alienSys), alienBuilt(alienSys), forgeDefence(alienSys)]).toEqual([null, 5, 5]);
    expect(applyBatch(galaxy, 'f', { ...g0, t: { ...g0.t, credits: 90_000 } }, [{ type: 'forge', design: alienSys }], forgeSet, noMark).ok).toBe(false);
    const alienForged = ok(applyBatch(galaxy, 'f', { ...war, pending: null, t: { ...war.t, credits: 90_000 } }, [{ type: 'forge', design: alienSys }], forgeSet, noMark)).game;
    expect(alienForged.feats?.alien_forge).toBe(5);
    let raided: Game | null = null;
    for (let d = 1; d < 40 && !raided; d++) { const r = rollDay(galaxy, alienForged, alienForged.t.day + d, forgeSet); if (r.invasion?.raid) raided = r; }
    expect(raided?.invasion?.raid?.defended).toBe(Math.min(RAID_DRONES - 2, 5));
    const defending = ok(applyBatch(galaxy, 'f', raided!, [{ type: 'defend' }], forgeSet, noMark)).game;
    expect([defending.pending?.kind === 'alien' && defending.pending.alien, defending.pending?.kind === 'alien' && 'left' in defending.pending && defending.pending.left, defending.invasion?.raid]).toEqual(['raid', RAID_DRONES - 5, undefined]);
    const lastRaider = ok(applyBatch(galaxy, 'f', { ...defending, pending: { kind: 'alien', alien: 'raid', left: 1, total: 3, tries: 0 } }, [{ type: 'alien' }], { ...forgeSet, maths: false }, noMark));
    expect([lastRaider.alien?.credits, lastRaider.game.feats?.raids_beaten]).toEqual([RAID_BOUNTY, 1]);

    // The Hive Queen and the ending (B.6): shielded until all three alien tech are built; four phases; Peace or Victory.
    const farGate: Game = { ...havenGame, invasion: { ...havenGame.invasion!, rift: HOMEWORLD_GATE } };
    expect(applyBatch(galaxy, 'q', farGate, [{ type: 'queen' }], riftSet, noMark).ok).toBe(false);
    const armed: Game = { ...farGate, invasion: { ...farGate.invasion!, tech: ['plasma', 'phase', 'warp'] } };
    const facing = ok(applyBatch(galaxy, 'q', armed, [{ type: 'queen' }], riftSet, noMark)).game;
    expect(facing.pending).toEqual({ kind: 'alien', alien: 'queen', phase: 0, left: QUEEN_PHASES[0].hits, tries: 0 });
    const nextPhase = ok(applyBatch(galaxy, 'q', { ...facing, pending: { kind: 'alien', alien: 'queen', phase: 0, left: 1, tries: 3 } }, [{ type: 'alien' }], riftSet, noMark));
    expect([nextPhase.alien?.phase, nextPhase.alien?.left]).toEqual([1, QUEEN_PHASES[1].hits]);
    const queenBeaten = ok(applyBatch(galaxy, 'q', { ...facing, pending: { kind: 'alien', alien: 'queen', phase: 3, left: 1, tries: 20 } }, [{ type: 'alien' }], riftSet, noMark));
    expect([queenBeaten.alien?.won, queenBeaten.alien?.credits, queenBeaten.game.invasion?.queen, queenBeaten.game.feats?.queen]).toEqual([true, QUEEN_REWARD, true, 1]);
    const rested = ok(applyBatch(galaxy, 'q', { ...facing, pending: { kind: 'alien', alien: 'queen', phase: 2, left: 3, tries: QUEEN_TRIES - 1 } }, [{ type: 'alien' }], DEFAULT_SETTINGS, marker(false)));
    expect([rested.alien?.won, rested.game.invasion?.queen, rested.game.t.hull > 0]).toEqual([false, undefined, true]);
    const peaceful = ok(applyBatch(galaxy, 'q', queenBeaten.game, [{ type: 'ending', pick: 'peace' }, { type: 'rift', to: -1 }, { type: 'alienGoods', good: 0, qty: 1 }], riftSet, noMark)).game;
    expect([peaceful.invasion?.ending, peaceful.feats?.peace, peaceful.invasion?.alienCargo?.[0], isOccupied(galaxy, peaceful.invasion, held[1])]).toEqual(['peace', 1, (queenBeaten.game.invasion?.alienCargo?.[0] ?? 0) + 1, false]);
    const victorious = ok(applyBatch(galaxy, 'q', peaceful, [{ type: 'ending', pick: 'victory' }], riftSet, noMark)).game;
    expect([victorious.invasion?.ending, victorious.feats?.victory, applyBatch(galaxy, 'q', victorious, [{ type: 'rift', to: 1 }], riftSet, noMark).ok]).toEqual(['victory', 1, false]);
  });
});


