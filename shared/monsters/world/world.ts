/**
 * The world's rules, tied together: take a step, talk, start a battle, come back from one.
 * Every function takes a `WorldState` and gives back a new one (the old one is never changed).
 */
import { healTeam, type Bag, type BattleSetup } from '../engine';
import { formAt, speciesOf } from '../monsterBook';
import { makeMonster, TUNING, type Monster } from '../rules';
import { Dice } from './rng';
import { findSighting, nextGrassSteps, wildFor, type Sighting } from './encounters';
import { addToBag, describeLoot, LOOT } from './rewards';
import { DELTA, type Dir, type Gate, type GameMap, type Thing, type WorldState } from './types';
import { areaHints, battleEvents, finishGiant, giantTalk, giveOwedEggs, keysOf, questOf, questTalk, recordEvent, searchNest, searchPod, todayIn, type QuestOptions } from './questWorld';
import { puzzleById } from '../quests/puzzles';
import { giantFoe, type Giant } from '../quests/giants';
import { gateAt, isBlocked, thingAt, warpAt } from './walking';
import { capFor, LANDED_FLAG, LAUNCH, ROCKET_FLAG, worldChecklist, type LaunchTo } from './planet';
import { COMET, cometFlag, cometFoe, cometToday } from './comet';
import { addBits } from '../quests/bits';

export type Maps = Readonly<Record<string, GameMap>>;

export interface WorldOptions extends QuestOptions {
  maps: Maps;
  /** The test page's "More battles" switch: grass starts a battle every 2-3 steps. */
  fast?: boolean;
  /** Today's battle limit is reached (battleCap.ts): no wild battles and no trainers. Tower trainers still battle. */
  resting?: boolean;
  /** The teacher turned the alien world off for the class (AW.10): the rocket stays on Earth. */
  alienOff?: boolean;
}

export const START_BAG: Bag = { potion: 5, ball: 10 };
export const START_MAP = 'harbour-town';

export function mapOf(opts: WorldOptions, state: Pick<WorldState, 'map'>): GameMap {
  const m = opts.maps[state.map];
  if (!m) throw new Error(`There is no map "${state.map}"`);
  return m;
}

function spotOf(opts: WorldOptions, map: string, name: string) {
  const s = opts.maps[map]?.spots.find((x) => x.name === name);
  if (!s) throw new Error(`Map "${map}" has no spot called "${name}"`);
  return s;
}

/** A new game: in the home town, the given team, the starter bag, and you wake up at the healing centre if you lose. */
export function newWorld(opts: WorldOptions, team: Monster[], seed = 1): WorldState {
  const start = spotOf(opts, START_MAP, 'start');
  const wake = spotOf(opts, 'healing-centre', 'wake');
  const dice = new Dice(seed);
  return refreshBook({
    version: 1,
    map: START_MAP,
    x: start.x,
    y: start.y,
    facing: start.facing,
    team: structuredClone(team),
    box: [],
    bag: { ...START_BAG },
    beaten: [],
    heal: { map: 'healing-centre', x: wake.x, y: wake.y, facing: wake.facing },
    seed: dice.seed,
    grassSteps: nextGrassSteps(dice, opts.fast ?? false),
    repel: 0,
    steps: 0,
    badges: [],
    seen: [],
    owned: [],
    chests: [],
    paid: [],
  });
}

const sorted = (ids: Iterable<string>) => [...new Set(ids)].sort();

/** The monsters you hold are in the book as owned, and so are the earlier forms they grew from. */
export function refreshBook(state: WorldState): WorldState {
  const have = new Set([...state.owned, ...state.team.map((m) => m.species), ...state.box.map((m) => m.species)]);
  for (const id of [...have]) {
    const { family, stage } = speciesOf(id);
    for (let earlier = 1; earlier < stage; earlier++) have.add(`${family}-${earlier}`);
  }
  const owned = sorted(have);
  return { ...state, owned, seen: sorted([...state.seen, ...owned]) };
}

/** You have met these monsters in a battle (they go in the book, even if you ran away). */
export function meet(state: WorldState, foes: readonly Monster[]): WorldState {
  const seen = sorted([...state.seen, ...foes.map((f) => f.species)]);
  return seen.length === state.seen.length ? state : { ...state, seen };
}

/** Puts you at a place (used by the test page's "Teleport to"). */
export function placeAt(state: WorldState, map: string, x: number, y: number, facing: Dir = 'down'): WorldState {
  return { ...state, map, x, y, facing, beaten: state.map === map ? state.beaten : [] };
}

export type Trigger =
  | { kind: 'wild'; foe: Monster; area: number; far: boolean }
  | { kind: 'trainer'; sighting: Sighting };

export interface StepOutcome {
  state: WorldState;
  /** turn: only turned on the spot; move: took a step; warp: went through a door or exit; bump: something is in the way. */
  action: 'turn' | 'move' | 'warp' | 'bump';
  /** Something that takes over now: a wild battle, or a trainer who has seen you. */
  trigger?: Trigger;
  /** Quest news to show (a job done, a quest step reached). */
  lines?: string[];
}

/**
 * One press of a direction. With `turnFirst`, a press that isn't the way you face only turns you
 * (so a quick tap turns on the spot, and holding the key walks). A tap-to-walk path doesn't turn first.
 */
export function step(state: WorldState, dir: Dir, opts: WorldOptions, { turnFirst = false }: { turnFirst?: boolean } = {}): StepOutcome {
  if (turnFirst && state.facing !== dir) return { state: { ...state, facing: dir }, action: 'turn' };
  const map = mapOf(opts, state);
  const nx = state.x + DELTA[dir][0];
  const ny = state.y + DELTA[dir][1];
  if (isBlocked(map, nx, ny, keysOf(state))) return { state: { ...state, facing: dir }, action: 'bump' };

  let next: WorldState = { ...state, x: nx, y: ny, facing: dir, steps: state.steps + 1 };
  const warp = warpAt(map, nx, ny);
  if (warp) {
    if (!opts.maps[warp.to]) throw new Error(`The door at ${map.id} ${nx},${ny} leads to a map that doesn't exist: ${warp.to}`);
    next = { ...next, map: warp.to, x: warp.toX, y: warp.toY, facing: warp.facing, beaten: warp.to === state.map ? state.beaten : [] };
    const arrived = warp.to === state.map ? { state: next, lines: [] } : recordEvent(next, { kind: 'visit', map: warp.to, spot: 'enter' }, opts);
    const after = triggerAfter(arrived.state, opts, false);
    return { state: after.state, action: 'warp', trigger: after.trigger, ...(arrived.lines.length ? { lines: arrived.lines } : {}) };
  }
  // Standing on a named spot (a quest place, a hatching ring) counts as visiting it.
  const spot = map.spots.find((s) => s.x === nx && s.y === ny);
  const visited = spot ? recordEvent(next, { kind: 'visit', map: map.id, spot: spot.name }, opts) : { state: next, lines: [] };
  const after = triggerAfter(visited.state, opts, true);
  return { state: after.state, action: 'move', trigger: after.trigger, ...(visited.lines.length ? { lines: visited.lines } : {}) };
}

/** After arriving on a tile: has a trainer seen you, or has the grass started a battle? */
function triggerAfter(state: WorldState, opts: WorldOptions, steppedOnGrass: boolean): { state: WorldState; trigger?: Trigger } {
  const map = mapOf(opts, state);
  const sighting = findSighting(map, { ...state, badges: keysOf(state) });
  if (sighting && (!opts.resting || sighting.trainer.badge)) return { state, trigger: { kind: 'trainer', sighting } };
  if (opts.resting || !steppedOnGrass || !map.isGrass[state.y * map.width + state.x] || !map.wild.length) return { state };

  const fast = opts.fast ?? false;
  const dice = new Dice(state.seed);
  let grassSteps = fast ? Math.min(state.grassSteps, 3) : state.grassSteps;
  let repel = state.repel;
  if (repel > 0) {
    repel -= 1;
  } else {
    grassSteps -= 1;
    if (grassSteps <= 0) {
      const foe = wildFor(map, state.x, state.y, dice, todayIn(map, opts.day));
      if (foe) {
        const far = map.far[state.y * map.width + state.x];
        return {
          state: { ...state, seed: dice.seed, grassSteps: nextGrassSteps(dice, fast), repel },
          trigger: { kind: 'wild', foe, area: map.area, far },
        };
      }
    }
  }
  return { state: { ...state, grassSteps, repel } };
}

export interface Talk {
  /** Who is speaking, if it is a person. */
  speaker?: string;
  pages: string[];
}

export interface InteractOutcome {
  state: WorldState;
  talk?: Talk;
  /** A trainer who wants to battle once the talking is done. */
  challenge?: Thing;
  thing?: Thing;
  /** A screen to open once the talking is done (the monster box, the monster book, the Tinker or the notice board). */
  open?: 'box' | 'book' | 'tinker' | 'board' | 'puzzle' | 'market';
  /** The puzzle to open (with open: 'puzzle'). */
  puzzle?: string;
  /** A woken giant to battle once the talking is done. */
  giant?: Giant;
  /** What the screen should make a sound for. */
  cue?: 'heal' | 'chest';
  /** The rocket is ready: show the blast-off, then `launchTo` this world. */
  launch?: LaunchTo;
  /** Today's comet visitor is here and ready to battle (the NZ day). */
  comet?: string;
}

/**
 * Flies the rocket: you arrive by the rocket pad on the other world. The first landing on Planet Numora sets the
 * "landed" flag (the level cap goes up to 70 from then on) and counts as a visit.
 */
export function launchTo(state: WorldState, to: LaunchTo, opts: WorldOptions): { state: WorldState; lines: string[] } {
  const { map, spot } = LAUNCH[to];
  const s = spotOf(opts, map, spot);
  let next = placeAt(state, map, s.x, s.y, 'down');
  const q = questOf(next);
  if (to === 'numora' && !q.flags.includes(LANDED_FLAG)) next = { ...next, quest: { ...q, flags: [...q.flags, LANDED_FLAG] } };
  return recordEvent(next, { kind: 'visit', map, spot: 'enter' }, opts);
}

/** The tile you face. */
export const facingTile = (s: Pick<WorldState, 'x' | 'y' | 'facing'>): [number, number] => [s.x + DELTA[s.facing][0], s.y + DELTA[s.facing][1]];

const fill = (page: string, state: WorldState) => page.replace('{box}', String(state.box.length)).replace('{team}', String(state.team.length));

/** "Leaf badge". */
export const badgeName = (badge: string) => `${badge[0].toUpperCase()}${badge.slice(1)} badge`;

/** What a closed gate says: its own words, then which badge is missing. */
export const gatePages = (gate: Gate): string[] => [...gate.pages, `You need the ${badgeName(gate.badge)} to go on. Win it from the Tower trainer in this area.`];

/** Space / Enter / a tap on what you are facing: read a sign, chat, open a chest, or be healed by the nurse. */
export function interact(state: WorldState, opts: WorldOptions): InteractOutcome {
  const map = mapOf(opts, state);
  const [x, y] = facingTile(state);
  const thing = thingAt(map, x, y);
  if (!thing) {
    const gate = gateAt(map, x, y);
    if (gate && isBlocked(map, x, y, keysOf(state))) return { state, talk: { pages: gatePages(gate) } };
    return { state };
  }
  if (thing.needs && !keysOf(state).includes(thing.needs)) return { state, thing, talk: { pages: thing.locked ?? [] } };
  const speaker = thing.kind === 'person' || thing.kind === 'trainer' || thing.kind === 'nurse' || thing.kind === 'market' ? thing.name : undefined;
  const say = (pages: string[]) => ({ speaker, pages: pages.map((p) => fill(p, state)) });
  if (thing.kind === 'nurse') {
    const healed: WorldState = {
      ...state,
      team: healTeam(state.team),
      heal: { map: map.id, x: state.x, y: state.y, facing: state.facing },
    };
    return { state: healed, thing, cue: 'heal', talk: say([...thing.pages, 'All done! Your monsters are fully rested.']) };
  }
  if (thing.kind === 'trainer') {
    // Beaten this visit, or a Tower trainer whose badge you already hold: no more battle, just a chat.
    if (state.beaten.includes(thing.id) || (thing.badge && state.badges.includes(thing.badge))) return { state, thing, talk: say(thing.winPages ?? thing.pages) };
    // Today's battles are used up: a chat, and a battle tomorrow. Tower trainers always battle.
    if (opts.resting && !thing.badge) return { state, thing, talk: say([RESTING_TALK]) };
    return { state, thing, talk: say(thing.pages), challenge: thing };
  }
  if (thing.kind === 'chest') {
    if (state.chests.includes(thing.id)) return { state, thing, talk: say(['The chest is empty now.']) };
    const loot = LOOT[thing.loot ?? ''] ?? {};
    const opened: WorldState = { ...state, chests: [...state.chests, thing.id], bag: addToBag(state.bag, loot) };
    return { state: opened, thing, cue: 'chest', talk: say([...thing.pages, `You found ${describeLoot(loot)}!`]) };
  }
  if (thing.kind === 'box' || thing.kind === 'book' || thing.kind === 'tinker' || thing.kind === 'board' || thing.kind === 'market') return { state, thing, talk: say(thing.pages), open: thing.kind };
  if (thing.kind === 'sign' && thing.hints) return { state, thing, talk: say([...thing.pages, ...areaHints(state, map, opts.maps, opts)]) };
  if (thing.kind === 'nest') {
    const found = searchNest(state, thing, opts);
    return { state: found.state, thing, talk: { pages: found.pages } };
  }
  if (thing.kind === 'puzzle') {
    if (puzzleById(thing.puzzle ?? '')?.kind === 'pods') {
      const found = searchPod(state, thing, opts);
      return { state: found.state, thing, talk: { pages: found.pages } };
    }
    const solved = questOf(state).flags.includes(`solved:${thing.puzzle}`);
    return { state, thing, talk: say(solved ? [...thing.pages, 'You solved this one already. You can play it again for fun.'] : thing.pages), open: 'puzzle', puzzle: thing.puzzle };
  }
  if (thing.kind === 'giant') {
    const g = giantTalk(state, thing);
    return { state: g.state, thing, talk: { pages: g.pages }, ...(g.giant ? { giant: g.giant } : {}) };
  }
  if (thing.kind === 'comet') return { state, thing, ...cometTalk(state, map, opts) };
  if (thing.kind === 'rocket' || thing.kind === 'star') {
    const q = questTalk(state, thing, opts);
    const built = questOf(q?.state ?? state).flags.includes(ROCKET_FLAG);
    if (thing.kind === 'rocket' && built) {
      const to: LaunchTo = map.id === LAUNCH.numora.map ? 'earth' : 'numora';
      if (to === 'numora' && opts.alienOff) return { state: q?.state ?? state, thing, talk: { pages: [...(q?.pages ?? []), 'The rocket is ready, but your teacher has paused trips to Planet Numora for now. Ask them about it!'] } };
      const where = to === 'earth' ? 'home to Earth' : 'to Planet Numora';
      return { state: q?.state ?? state, thing, talk: { pages: [...(q?.pages ?? []), `The rocket is fuelled and ready. Blast off ${where}!`] }, launch: to };
    }
    if (q) return { state: q.state, thing, talk: { pages: thing.kind === 'rocket' && !questOf(state).quests.rocket ? [ROCKET_START, ...q.pages] : q.pages } };
    if (thing.kind === 'rocket' && !built) {
      const left = worldChecklist(state).filter((c) => !c.done).map((c) => c.label);
      return { state, thing, talk: { pages: [...thing.pages, `Finish the whole world first. Still to do: ${left.join('; ')}.`] } };
    }
  }
  if (thing.kind === 'person') {
    const q = questTalk(state, thing, opts);
    if (q) return { state: q.state, thing, talk: { speaker, pages: q.pages } };
  }
  return { state, thing, talk: say(thing.pages) };
}

/** What the rocket pad says as the Build the rocket quest starts. */
const ROCKET_START = 'Did you hear that big THUD? A falling star crashed onto Shell Beach! Someone up there needs help. Time to build a rocket!';

/** What a trainer says once today's battles are used up. */
export const RESTING_TALK = 'Your monsters have battled lots today! Come back tomorrow and we can battle then.';

/** The level cap rides on a battle only once it is above the Earth cap of 50 (so older battles stay the same). */
const capOf = (state: WorldState): { cap?: number } => (capFor(state) > TUNING.earthCap ? { cap: capFor(state) } : {});

/** The battle a wild trigger starts. */
export function wildBattle(state: WorldState, trigger: Extract<Trigger, { kind: 'wild' }>): BattleSetup {
  return { kind: 'wild', area: trigger.area, far: trigger.far, team: state.team, box: state.box, bag: state.bag, foes: [trigger.foe], faintedShare: true, ...capOf(state) };
}

/** The battle a trainer starts: the far half of the area, so the harder questions. */
export function trainerBattle(state: WorldState, opts: WorldOptions, trainer: Thing): BattleSetup {
  const map = mapOf(opts, state);
  return {
    kind: 'trainer',
    area: Math.max(map.area, 1),
    far: true,
    team: state.team,
    box: state.box,
    bag: state.bag,
    foes: (trainer.team ?? []).map((m) => makeMonster(m.species, m.level)),
    faintedShare: true,
    ...capOf(state),
  };
}

/** A woken giant: a wild battle (so it can be caught) with the giant, using the harder questions of its area. */
export function giantBattle(state: WorldState, opts: WorldOptions, giant: Giant): BattleSetup {
  const map = mapOf(opts, state);
  return { kind: 'wild', area: Math.max(map.area, 1), far: true, team: state.team, box: state.box, bag: state.bag, foes: [giantFoe(giant)], faintedShare: true, ...capOf(state) };
}

/** The comet crater: today's visitor, if the comet landed here and you haven't beaten it yet today. */
function cometTalk(state: WorldState, map: GameMap, opts: WorldOptions): { talk: Talk; comet?: string } {
  if (!opts.day) return { talk: { pages: ['A round crater. Comets sometimes land here!'] } };
  const c = cometToday(opts.day);
  const name = speciesOf(formAt(c.family, c.level)).name;
  if (c.map !== map.id) return { talk: { pages: ['A round crater, still warm. Comets sometimes land here!', `Today’s comet landed in ${c.place}, with ${name} riding on it.`] } };
  if (questOf(state).flags.includes(cometFlag(opts.day))) return { talk: { pages: [`${name} waves from its comet. Come back tomorrow: a new comet lands somewhere on Numora every day!`] } };
  return { talk: { pages: [`WHOOSH! A comet has landed, and a wild ${name} (level ${c.level}) rides on it!`, `Beat it for ${COMET.bits} bonus Star bits. You can battle a comet visitor once a day.`] }, comet: opts.day };
}

/** The battle with today's comet visitor (it doesn't count towards the day's battles). */
export function cometBattle(state: WorldState, opts: WorldOptions, day: string): BattleSetup {
  const map = mapOf(opts, state);
  return { kind: 'wild', area: map.area, far: true, team: state.team, box: state.box, bag: state.bag, foes: [cometFoe(day)], faintedShare: true, ...capOf(state) };
}

export interface FinishedBattle {
  outcome: 'won' | 'lost' | 'ran' | 'caught';
  team: Monster[];
  box: Monster[];
  bag: Bag;
  /** The foes' species (for quests and bits), the monster caught, and the giant, if it was a giant battle. */
  foes?: string[];
  caught?: Monster;
  giant?: Giant;
  /** The comet visitor's NZ day, for a comet battle. */
  comet?: string;
}

export interface BattlePrize {
  /** A badge earned for the first time. */
  badge?: string;
  /** Items a trainer paid for the first win. */
  loot?: Bag;
  /** Quest news: bits collected, a quest step reached, an egg given. */
  lines?: string[];
}

/**
 * Back on the map. Win, catch or run: carry on with the team, box and bag the battle ended with
 * (a caught monster is already in the team, or in the box when the team is full). Lose: the team
 * is healed, nothing is lost, and you wake up at the last healing spot. A first win over a Tower
 * trainer gives the badge, and a first win over a trainer with `loot` pays it (never twice).
 */
export function finishBattle(state: WorldState, result: FinishedBattle, trainer?: Thing, opts?: WorldOptions): { state: WorldState; prize: BattlePrize } {
  let next: WorldState = { ...state, team: structuredClone(result.team), box: structuredClone(result.box), bag: { ...result.bag } };
  const prize: BattlePrize = {};
  if (result.outcome === 'lost') {
    const h = state.heal;
    next = { ...next, team: healTeam(next.team), map: h.map, x: h.x, y: h.y, facing: h.facing, beaten: [] };
  } else if (result.outcome === 'won' && trainer) {
    if (!next.beaten.includes(trainer.id)) next.beaten = [...next.beaten, trainer.id];
    if (trainer.badge && !next.badges.includes(trainer.badge)) {
      next.badges = [...next.badges, trainer.badge];
      prize.badge = trainer.badge;
    }
    if (trainer.loot && !next.paid.includes(trainer.id)) {
      prize.loot = LOOT[trainer.loot];
      next.bag = addToBag(next.bag, prize.loot);
      next.paid = [...next.paid, trainer.id];
    }
  }
  // Any battle keeps the eggs warm for another few days.
  if (opts?.day) next = { ...next, quest: { ...questOf(next), lastDay: opts.day } };
  // Quests: a win gives bits and counts for quests and jobs, a catch counts too, a beaten giant opens the way.
  if (opts && result.outcome !== 'lost') {
    const map = mapOf(opts, state);
    if (result.giant) next = finishGiant(next, result.giant, result.outcome);
    const lines: string[] = [];
    if (result.comet && (result.outcome === 'won' || result.outcome === 'caught') && !questOf(next).flags.includes(cometFlag(result.comet))) {
      const q = questOf(next);
      next = { ...next, quest: { ...q, flags: [...q.flags, cometFlag(result.comet)], ...(result.outcome === 'won' ? { bits: addBits(q.bits, { star: COMET.bits }) } : {}) } };
      lines.push(result.outcome === 'won' ? `Comet bonus: ${COMET.bits} Star bits!` : 'You caught the comet visitor!');
    }
    for (const ev of battleEvents(map, result.outcome, result.foes ?? [], trainer, result.caught)) {
      const r = recordEvent(next, ev, opts);
      next = r.state;
      lines.push(...r.lines);
    }
    if (lines.length) prize.lines = lines;
  }
  return { state: refreshBook(next), prize };
}

/** After hatching an egg there is room in the basket: any egg that was owed comes now. */
export const afterHatch = (state: WorldState, opts: WorldOptions) => giveOwedEggs(state, opts);

export const afterBattle = (state: WorldState, result: FinishedBattle, trainer?: Thing): WorldState => finishBattle(state, result, trainer).state;
