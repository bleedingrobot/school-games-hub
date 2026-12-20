/**
 * Village Plaza server module: the class gate.
 *
 * The world is for fun; the maths is always the pupil's own ladder question (ladderQuestion.ts). To open the gate out
 * of the plaza, each player walks to a gate stone and answers their own question. When everyone in the room has
 * answered right, the gate opens for all. Everything that counts is on the server; the browser only draws.
 * No chat module is registered (kids rule) and names are generated, never typed.
 */
import { Components, EventMode, type EventDefinition, type RpgMap, type RpgPlayer, type RpgPlayerHooks } from '@rpgjs/server';
import { askFor, gateOpens, makeName, randomPlace } from './ladderQuestion';

export const PLAZA = 'plaza';
export const TILE = 32;
const GATE_TILES = [14, 15];
const GATE_ROW = 5;
/** Gate stones in front of the gate (tile column, row). */
export const GATE_STONES: [number, number][] = [[12, 7], [17, 7], [12, 9], [17, 9]];
/** How long the gate stays open before it closes and everyone is asked again. */
export const OPEN_MS = 20_000;
const HEROES = ['hero-blue', 'hero-teal', 'hero-green'];

interface RoomState {
  /** Players connected right now. RPG-JS can bring back saved players after a restart with no one behind them, so only these count. */
  here: Set<string>;
  /** Players who have answered their question right since the gate last closed. */
  ready: Set<string>;
  /** Each player's ladder place (prototype stand-in until sign-in gives the real one). */
  place: Map<string, string>;
  open: boolean;
  timer?: ReturnType<typeof setTimeout>;
}
const rooms = new Map<string, RoomState>();
let rng: () => number = Math.random;
/** Tests use a seeded random. */
export function useRandom(r: () => number) {
  rng = r;
  rooms.clear();
}

function stateOf(map: RpgMap): RoomState {
  const key = (map as { id?: string }).id ?? PLAZA;
  let s = rooms.get(key);
  if (!s) {
    s = { here: new Set(), ready: new Set(), place: new Map(), open: false };
    rooms.set(key, s);
  }
  return s;
}

function setGate(map: RpgMap, open: boolean) {
  for (const col of GATE_TILES) {
    const gate = map.getEvent(`gate-${col}`);
    if (!gate) continue;
    gate.setGraphic(open ? 'gate-open' : 'gate-shut');
    gate.through = open;
  }
}

function showSign(map: RpgMap) {
  const s = stateOf(map);
  const here = [...s.here];
  const done = here.filter((id) => s.ready.has(id)).length;
  const text = s.open ? 'The gate is open! Off you go.' : `Gate: ${done} of ${here.length} ready. Tap a gate stone for your question!`;
  map.getEvent('guide')?.setComponentsTop(Components.text(text, { fill: '#fff6c2', fontSize: 13 }));
}

function markReady(player: RpgPlayer, ready: boolean) {
  player.setComponentsTop(Components.text(ready ? '{name} ✓' : '{name}', { fill: ready ? '#c8ff9e' : '#ffffff', fontSize: 11 }));
}

/** Check the room after someone answers, joins or leaves. Exported for tests. */
export function checkGate(map: RpgMap): boolean {
  const s = stateOf(map);
  if (!s.open && gateOpens(s.here, s.ready)) {
    s.open = true;
    setGate(map, true);
    for (const p of map.getPlayers()) p.showNotification('Ka pai, team! The gate is open!', { time: 4000 });
    s.timer = setTimeout(() => closeGate(map), OPEN_MS);
  }
  showSign(map);
  return s.open;
}

export function closeGate(map: RpgMap) {
  const s = stateOf(map);
  clearTimeout(s.timer);
  s.open = false;
  s.ready.clear();
  setGate(map, false);
  for (const p of map.getPlayers()) markReady(p, false);
  showSign(map);
}

export function isReady(map: RpgMap, playerId: string): boolean {
  return stateOf(map).ready.has(playerId);
}

/** Ask the player their own ladder question. `pick` lets tests answer without a dialog. Exported for tests. */
export async function askQuestion(player: RpgPlayer, pick?: (choices: { text: string; value: number }[], right: number) => number | null): Promise<boolean> {
  const map = player.getCurrentMap();
  if (!map) return false;
  const s = stateOf(map);
  if (s.open) {
    await player.showText('The gate is already open. Off you go!');
    return true;
  }
  if (s.ready.has(player.id)) {
    await player.showText('You are ready! Wait for your classmates, or help them find a gate stone.');
    return true;
  }
  const place = s.place.get(player.id) ?? randomPlace(rng);
  s.place.set(player.id, place);
  const ask = askFor(place, rng);
  if (!ask) return false;
  const chosen = pick ? pick(ask.choices, ask.right) : ((await player.showChoices(ask.text, ask.choices))?.value ?? null);
  if (chosen === null || chosen === undefined) return false;
  if (chosen === ask.right) {
    s.ready.add(player.id);
    markReady(player, true);
    checkGate(map);
    if (!pick) await player.showText('Ka pai! You are ready.');
    return true;
  }
  if (!pick) await player.showText(`Nearly! It was ${ask.choices[ask.right].text}. Tap a stone again for a new one.`);
  return false;
}

function GateStone(): EventDefinition {
  return {
    mode: EventMode.Shared,
    onInit() {
      this.setGraphic('stone-lit');
      this.setComponentsTop(Components.text('?', { fill: '#fff6c2', fontSize: 14 }));
    },
    // Walking into a stone asks (no action button needed on phones); tapping it works too.
    async onPlayerTouch(player: RpgPlayer) {
      await askOnce(player);
    },
    async onAction(player: RpgPlayer) {
      await askOnce(player);
    },
  };
}

/** One question at a time per player: touching a stone fires again while the dialog is open. */
const asking = new Set<string>();
async function askOnce(player: RpgPlayer) {
  if (asking.has(player.id)) return;
  asking.add(player.id);
  try {
    await askQuestion(player);
  } finally {
    asking.delete(player.id);
  }
}

function Gate(): EventDefinition {
  return {
    mode: EventMode.Shared,
    onInit() {
      this.setGraphic('gate-shut');
      this.through = false;
    },
  };
}

function Guide(): EventDefinition {
  return {
    name: 'Rua',
    mode: EventMode.Shared,
    onInit() {
      this.setGraphic('guide');
      this.setComponentsTop(Components.text('Tap a gate stone for your question!', { fill: '#fff6c2', fontSize: 13 }));
    },
    async onAction(player: RpgPlayer) {
      await player.showText('Kia ora! The gate opens when everyone has answered their own question at a gate stone. Everyone gets a different one.');
    },
  };
}

export const player: RpgPlayerHooks = {
  onConnected(player: RpgPlayer) {
    player.name = makeName(rng);
    player.throughOtherPlayer = true;
    player.setGraphic(HEROES[Math.floor(rng() * HEROES.length)]);
    markReady(player, false);
    player.changeMap(PLAZA, { x: 15 * TILE, y: 10 * TILE });
  },
  onJoinMap(player: RpgPlayer) {
    const map = player.getCurrentMap();
    if (!map) return;
    stateOf(map).here.add(player.id);
    checkGate(map);
  },
  onLeaveMap(player: RpgPlayer, map: RpgMap) {
    if (!map) return;
    const s = stateOf(map);
    s.here.delete(player.id);
    s.ready.delete(player.id);
    // Someone leaving can mean everyone left is now ready.
    checkGate(map);
  },
};

export const plazaMap = {
  id: PLAZA,
  file: 'src/tiled/plaza.tmx',
  events: [
    ...GATE_STONES.map(([c, r], i) => ({ id: `gate-stone-${i}`, x: c * TILE, y: r * TILE, event: GateStone() })),
    ...GATE_TILES.map((col) => ({ id: `gate-${col}`, x: col * TILE, y: GATE_ROW * TILE, event: Gate() })),
    { id: 'guide', x: 10 * TILE, y: 11 * TILE, event: Guide() },
  ],
};
