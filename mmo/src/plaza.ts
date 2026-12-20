/**
 * Village Plaza server module: the Number Line Gate (see numberLine.ts for the rules).
 *
 * Everything that counts happens here on the server: the round, where each player stands, and whether the gate
 * opens. The browser only draws. No chat module is registered (kids rule) and names are generated, never typed.
 */
import { Components, EventMode, type EventDefinition, type RpgMap, type RpgPlayer, type RpgPlayerHooks } from '@rpgjs/server';
import { gateOpens, makeName, makeRound, spaced, stoneAt, stonePosition, stoneValue, STONE_COUNT, TILE, type Round } from './numberLine';

export const PLAZA = 'plaza';
const GATE_TILES = [14, 15];
const GATE_ROW = 5;
/** How long the gate stays open before the next round. */
export const OPEN_MS = 8000;
const HEROES = ['hero-blue', 'hero-teal', 'hero-green'];

interface RoomState {
  round: Round;
  /** Players connected right now. RPG-JS can bring back saved players after a restart with no one behind them, so only these count. */
  here: Set<string>;
  open: boolean;
  timer?: ReturnType<typeof setTimeout>;
  rounds: number;
}
const rooms = new Map<string, RoomState>();
let rng: () => number = Math.random;
/** Tests use a seeded random. */
export function useRandom(r: () => number) {
  rng = r;
  rooms.clear();
}

function roomKey(map: RpgMap | null | undefined): string {
  return (map as { id?: string } | null | undefined)?.id ?? PLAZA;
}

function stateOf(map: RpgMap): RoomState {
  const key = roomKey(map);
  let s = rooms.get(key);
  if (!s) {
    s = { round: makeRound(rng), here: new Set(), open: false, rounds: 1 };
    rooms.set(key, s);
  }
  return s;
}

function sizeOf(p: RpgPlayer): { w: number; h: number } {
  const hb = (p as unknown as { hitbox?: () => { w?: number; h?: number } }).hitbox?.();
  return { w: hb?.w ?? TILE, h: hb?.h ?? TILE };
}

export function standingOn(p: RpgPlayer): number | null {
  const { w, h } = sizeOf(p);
  return stoneAt(p.x(), p.y(), w, h);
}

function setGate(map: RpgMap, open: boolean) {
  for (const col of GATE_TILES) {
    const gate = map.getEvent(`gate-${col}`);
    if (!gate) continue;
    gate.setGraphic(open ? 'gate-open' : 'gate-shut');
    gate.through = open;
  }
}

function tellAll(map: RpgMap, text: string, time = 4000) {
  for (const p of map.getPlayers()) p.showNotification(text, { time });
}

/** Rua the guide holds the puzzle up for everyone: her sign shows the current prompt. */
function showSign(map: RpgMap, text: string) {
  map.getEvent('guide')?.setComponentsTop(Components.text(text, { fill: '#fff6c2', fontSize: 13 }));
}

/** Check the room after anyone moves or leaves. Exported for tests. */
export function checkGate(map: RpgMap): boolean {
  const s = stateOf(map);
  if (s.open) return true;
  const stones = map.getPlayers().filter((p) => s.here.has(p.id)).map(standingOn);
  if (!gateOpens(stones, s.round.target)) return false;
  s.open = true;
  setGate(map, true);
  const done = `Ka pai! ${spaced(stoneValue(s.round.target))} is right. The gate is open!`;
  showSign(map, done);
  tellAll(map, done);
  s.timer = setTimeout(() => nextRound(map), OPEN_MS);
  return true;
}

export function nextRound(map: RpgMap) {
  const s = stateOf(map);
  clearTimeout(s.timer);
  s.round = makeRound(rng, s.round.target);
  s.rounds += 1;
  s.open = false;
  setGate(map, false);
  showSign(map, s.round.prompt);
  tellAll(map, s.round.prompt, 6000);
}

export function currentRound(map: RpgMap): Round {
  return stateOf(map).round;
}

function NumberStone(i: number): EventDefinition {
  return {
    name: `stone-${i}`,
    mode: EventMode.Shared,
    onInit() {
      this.setGraphic('stone');
      this.through = true;
      this.setComponentsTop(Components.text(spaced(stoneValue(i)), { fill: '#ffffff', fontSize: 11 }));
    },
  };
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
      const map = this.getCurrentMap();
      this.setComponentsTop(Components.text(map ? stateOf(map).round.prompt : 'Rua', { fill: '#fff6c2', fontSize: 13 }));
    },
    async onAction(player: RpgPlayer) {
      const map = player.getCurrentMap();
      if (!map) return;
      const s = stateOf(map);
      if (s.open) await player.showText('The gate is open! Walk through, or wait for the next puzzle.');
      else await player.showText(`${s.round.prompt} Everyone has to stand on it to open the gate.`);
    },
  };
}

export const player: RpgPlayerHooks = {
  onConnected(player: RpgPlayer) {
    player.name = makeName(rng);
    player.throughOtherPlayer = true;
    player.setGraphic(HEROES[Math.floor(rng() * HEROES.length)]);
    player.setComponentsTop(Components.text('{name}', { fill: '#ffffff', fontSize: 11 }));
    player.changeMap(PLAZA, { x: 15 * TILE, y: 10 * TILE });
  },
  onJoinMap(player: RpgPlayer) {
    const map = player.getCurrentMap();
    if (!map) return;
    const s = stateOf(map);
    s.here.add(player.id);
    player.showNotification(s.open ? 'The gate is open!' : s.round.prompt, { time: 6000 });
  },
  onMove(player: RpgPlayer) {
    const map = player.getCurrentMap();
    if (map) checkGate(map);
  },
  onLeaveMap(player: RpgPlayer, map: RpgMap) {
    if (!map) return;
    stateOf(map).here.delete(player.id);
    // Someone leaving can mean everyone left is now on the right stone.
    checkGate(map);
  },
};

export const plazaMap = {
  id: PLAZA,
  file: 'src/tiled/plaza.tmx',
  events: [
    ...Array.from({ length: STONE_COUNT }, (_, i) => ({ id: `stone-${i}`, ...stonePosition(i), event: NumberStone(i) })),
    ...GATE_TILES.map((col) => ({ id: `gate-${col}`, x: col * TILE, y: GATE_ROW * TILE, event: Gate() })),
    { id: 'guide', x: 13 * TILE, y: 10 * TILE, event: Guide() },
  ],
};
