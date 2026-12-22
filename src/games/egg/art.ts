/**
 * Egg Attack's pixel pictures: every pose is built once from sprites.json (the creatures, T-rexes, nest and babies of Egg Attack
 * by Aik Kuypers, MIT) with a dark outline. The food, hats, Frost and Goldie are ours.
 */
import { REXES, type Kind, type RexId } from '../../../shared/egg/config';
import data from './sprites.json';

type Palette = Record<string, string>;
interface Part { palette: Palette; rows: string[] }
export type Anim = 'idle' | 'move' | 'attack' | 'hurt';
interface Rig { w: number; h: number; ox: number; oy: number; parts: { id: string; part: string; x: number; y: number }[]; anims: Partial<Record<Anim, Record<string, number[]>[]>> }
const SHEET = data as unknown as { parts: Record<string, Part>; rigs: Record<string, Rig> };
export interface Frame { cv: HTMLCanvasElement; ox: number; oy: number; white?: HTMLCanvasElement }

const OUTLINE = '#0c0a16';
/** Room round a picture for parts that move, and for a hat. */
const PAD = 9;
const TOP = 16;

/** The colours of the T-rexes that aren't in the original: Rex with new paint. */
const PAINT: Partial<Record<RexId, Palette>> = {
  frost: { a: '#6fb2dc', l: '#a9dcf8', b: '#437aa4', u: '#e6f7ff', c: '#a9dcf8' },
  goldie: { a: '#dc9c14', l: '#ffd04a', b: '#9a640c', u: '#fff0b0', c: '#ffd04a' },
};

const FOODS: Part[] = [
  { palette: { m: '#7a3fd0', l: '#b48af0', d: '#4a2392', g: '#58b848', w: '#efe2ff' }, rows: ['...g...', '..gg...', '.ml.ml.', 'mwlmwlm', 'mmmmmmd', '.md.md.', '..ml...', '..mmd..', '...d...'] },
  { palette: { g: '#2f8f3c', l: '#7ed36a', w: '#f2ffe0', r: '#ff6f7d', k: '#4a2030' }, rows: ['............', 'gwrrrrrrrrwg', 'gwrkrrrrkrwg', '.gwrrkrrrwg.', '.gwrrrrrrwg.', '..gwwrrwwg..', '...lggggl...', '....llll....'] },
  { palette: { m: '#3f95d8', l: '#9fd6f6', d: '#255f9a', k: '#121018', w: '#ffffff' }, rows: ['.....ddd........', 'd..mmmmmmmm.....', 'dd.mmmmmmmmmm...', 'dddmmllmmmmwkm..', 'dddmllllmmmkkmm.', 'dd.mllllllmmmm..', 'd..llllllllll...', '.....ddd........'] },
  { palette: { m: '#f0862a', l: '#ffb45c', d: '#b4560e', g: '#3f8f3a' }, rows: ['........gg........', '.......gg.........', '...mmlmgmmlmmm....', '..mmlmmdmmlmmdm...', '.mmllmmdmmllmmdm..', '.mmllmmdmmllmmdm..', '.mmllmmdmmllmmdm..', '.dmmlmmdmmllmmdm..', '..dmmmmdmmmmmdm...', '...dddddddddd.....'] },
  { palette: { p: '#ff9cc4', l: '#ffd3e6', c: '#f4d08a', d: '#c89248', r: '#e8344a', y: '#ffe25a', w: '#ffffff' }, rows: ['.........y.........', '.........w.........', '....r....w....r....', '..pppppppppppppppp.', '.pplppppplpppplppp.', '.pppppppppppppppp..', '.cpccpcccpccpcccc..', '.cccccccccccccccc..', '.pppppppppppppppp..', '.cccccccccccccccc..', '.cccccccccccccccc..', '.dddddddddddddddd..'] },
];
export const FOOD_NAMES = ['berries', 'melon', 'fish', 'pumpkin', 'cake'] as const;

/** Hats: rows that sit on top of the head; `x` from the head's left, `up` how much of the hat is above it. */
const HAT_ART: Record<string, Part & { x: number; up: number }> = {
  cap: { x: 0, up: 5, palette: { r: '#d8342c', d: '#8e1c18', w: '#fff' }, rows: ['...rrrrr....', '..rrrwwrr...', '.rrrrwwrrr..', '.rrrrrrrrr..', '.dddddddddddd', '.........dddd'] },
  leaf: { x: 1, up: 7, palette: { g: '#4fbf4a', d: '#2c7d2e', b: '#7a5226' }, rows: ['.....ggg..', '...ggggdg.', '..gggdggg.', '..gdgggg..', '...ggg....', '...b......', '...b......', '..bb......'] },
  bow: { x: -1, up: 6, palette: { p: '#ff5fa2', d: '#b82a68', l: '#ffb0d2' }, rows: ['pp......pp', 'plpp..pplp', 'pllpddpllp', 'pllpddpllp', 'plpp..pplp', 'pp......pp'] },
  egg: { x: -1, up: 6, palette: { w: '#f5edda', s: '#cdbd98' }, rows: ['....wwwww....', '..wwwwwwwws..', '.wwwswwwwwss.', '.wwwwwwwswss.', 'wwwwwwwwwwwss', 'wwsw.wwsw.wsw', 'w..w..w....s.'] },
  party: { x: 1, up: 11, palette: { y: '#ffd83a', b: '#2f8cff', p: '#ff5fa2' }, rows: ['....yy....', '....yy....', '....bb....', '...bbbb...', '...pppp...', '...bbbb...', '..bbbbbb..', '..pppppp..', '..bbbbbb..', '.bbbbbbbb.', '.pppppppp.'] },
  flower: { x: 0, up: 7, palette: { w: '#ffffff', p: '#ffb8dc', y: '#ffcf2e', g: '#3f9a3a' }, rows: ['...ww.ww....', '...wwwww....', '..wwyyyww...', '..wwyyyww...', '...wwwww....', '...ww.ww.gg.', '.....g..gg..', '.....ggg....'] },
  chef: { x: 0, up: 11, palette: { w: '#ffffff', s: '#cfd6e4' }, rows: ['...www.www...', '.wwwwwwwwwww.', 'wwwwwwwwwwwww', 'wwswwwswwwsww', '.wwswwswwsww.', '..wwwwwwwww..', '..wswwswwsw..', '..wswwswwsw..', '..wwwwwwwww..', '..sssssssss..'] },
  wizard: { x: -1, up: 13, palette: { v: '#5b3fc4', d: '#38258a', y: '#ffd83a' }, rows: ['..v..........', '..vvv........', '...vvvv......', '....vvvv.....', '....vyvvv....', '...vvvvvv....', '...vvvvyvv...', '..vvyvvvvv...', '..vvvvvvvvv..', '..dddddddddd.', '.yyyyyyyyyyy.', 'vvvvvvvvvvvvvv'] },
  viking: { x: -2, up: 8, palette: { h: '#f6ecd0', g: '#9aa3b4', d: '#646c7e', y: '#e0b23c' }, rows: ['h............h', 'hh..........hh', 'hhh.gggggg.hhh', '.hhgggggggghh.', '..hgggyyggggh.', '...gggyyggggg.', '..yyyyyyyyyyy.', '..d..d..d..d..'] },
  crown: { x: 0, up: 7, palette: { y: '#ffcf2e', l: '#fff0a0', d: '#b8820c', r: '#e8344a', b: '#2f8cff' }, rows: ['y....y....y', 'yy..yyy..yy', 'yly.yly.yly', 'yllyyllyyly', 'yyryyybyyry', 'yyyyyyyyyyy', 'ddddddddddd'] },
};

const canvasOf = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: Math.max(1, w), height: Math.max(1, h) });
function paint(c: CanvasRenderingContext2D, part: Part, x: number, y: number, palette = part.palette) {
  part.rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const col = row[i] === '.' ? null : palette[row[i]];
      if (!col) continue;
      c.fillStyle = col;
      c.fillRect(x + i, y + j, 1, 1);
    }
  });
}
/** A dark line round what is painted, so it shows on any backdrop. */
function outline(cv: HTMLCanvasElement) {
  const c = cv.getContext('2d') as CanvasRenderingContext2D;
  const { width: w, height: h } = cv;
  const src = c.getImageData(0, 0, w, h).data;
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
  c.fillStyle = OUTLINE;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) c.fillRect(x, y, 1, 1);
}

/** The same T-rex in other colours, so two pupils who picked the same one can tell who is who. */
function twinOf(p: Palette): Palette {
  return Object.fromEntries(Object.entries(p).map(([k, v]) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16));
    // Teeth and eyes stay as they are; the skin's colours change places.
    return [k, k === 'w' || k === 'k' ? v : `#${[b, r, g].map((n) => n.toString(16).padStart(2, '0')).join('')}`];
  }));
}

const made = new Map<string, Frame[]>();
/** The poses of one creature, T-rex (with its hat), nest or baby. */
function poses(name: string, anim: Anim, hat = 'none', twin = false): Frame[] {
  const key = `${name}/${anim}/${hat}/${twin}`;
  const old = made.get(key);
  if (old) return old;
  const rexId = name.startsWith('rex_') ? (name.slice(4) as RexId) : null;
  const colours = rexId ? PAINT[rexId] : undefined;
  const rig = SHEET.rigs[colours ? 'rex_rex' : name];
  const list = (rig.anims[anim] ?? rig.anims.idle ?? [{}]).map((pose): Frame => {
    const cv = canvasOf(rig.w + PAD * 2, rig.h + PAD + TOP);
    const c = cv.getContext('2d') as CanvasRenderingContext2D;
    for (const p of rig.parts) {
      const [dx, dy] = pose[p.id] ?? [0, 0];
      const part = SHEET.parts[p.part];
      const own = colours ? { ...part.palette, ...colours } : part.palette;
      paint(c, part, PAD + p.x + dx, TOP + p.y + dy, twin ? twinOf(own) : own);
      const art = rexId && p.id === 'head' ? HAT_ART[hat] : undefined;
      if (art) paint(c, art, PAD + p.x + dx + art.x, TOP + p.y + dy - art.up);
    }
    outline(cv);
    return { cv, ox: PAD + rig.ox, oy: TOP + rig.oy };
  });
  made.set(key, list);
  return list;
}
const foods: Frame[] = [];
export function foodFrame(tier: number): Frame {
  if (!foods.length) {
    for (const f of FOODS) {
      const w = Math.max(...f.rows.map((r) => r.length));
      const cv = canvasOf(w + 2, f.rows.length + 2);
      paint(cv.getContext('2d') as CanvasRenderingContext2D, f, 1, 1);
      outline(cv);
      foods.push({ cv, ox: Math.round(w / 2) + 1, oy: f.rows.length });
    }
  }
  return foods[tier] ?? foods[0];
}

/** Which picture: an attack passes its pose (0 wind-up, 1 strike, 2 end, 3 rest); the others go round with the clock. */
export function frameOf(name: string, anim: Anim, tick: number, pose = -1, hat = 'none', twin = false): Frame {
  const list = poses(name, anim, hat, twin);
  if (pose >= 0) return list[Math.min(list.length - 1, pose)];
  return list[Math.floor(tick / (anim === 'move' ? 6 : anim === 'attack' ? 5 : 18)) % list.length];
}
export function draw(c: CanvasRenderingContext2D, f: Frame, x: number, y: number, left = false, white = false) {
  let cv = f.cv;
  if (white) {
    if (!f.white) {
      f.white = canvasOf(cv.width, cv.height);
      const w = f.white.getContext('2d') as CanvasRenderingContext2D;
      w.drawImage(cv, 0, 0);
      w.globalCompositeOperation = 'source-in';
      w.fillStyle = '#fff';
      w.fillRect(0, 0, cv.width, cv.height);
    }
    cv = f.white;
  }
  if (!left) return c.drawImage(cv, x - f.ox, y - f.oy);
  c.save();
  c.translate(x, y);
  c.scale(-1, 1);
  c.drawImage(cv, -f.ox, -f.oy);
  c.restore();
}

/** A still picture for the page's cards, trimmed to what is painted. */
const stills = new Map<string, string>();
export function still(what: { rex: RexId; hat?: string } | { kind: Kind } | { baby: number } | { food: number }): string {
  const key = JSON.stringify(what);
  const old = stills.get(key);
  if (old) return old;
  const f = 'rex' in what ? frameOf(`rex_${what.rex}`, 'idle', 0, -1, what.hat) : 'kind' in what ? frameOf(what.kind, 'idle', 0) : 'baby' in what ? frameOf(`baby${what.baby}`, 'idle', 0) : foodFrame(what.food);
  const { width: w, height: h } = f.cv;
  const px = (f.cv.getContext('2d') as CanvasRenderingContext2D).getImageData(0, 0, w, h).data;
  let [x0, y0, x1, y1] = [w, h, 0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3]) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
  const side = Math.max(x1 - x0, y1 - y0) + 1;
  const cv = canvasOf(side, side);
  (cv.getContext('2d') as CanvasRenderingContext2D).drawImage(f.cv, x0, y0, x1 - x0 + 1, y1 - y0 + 1, Math.floor((side - x1 + x0) / 2), side - (y1 - y0 + 1), x1 - x0 + 1, y1 - y0 + 1);
  const url = cv.toDataURL();
  stills.set(key, url);
  return url;
}
export const rexColour = (id: RexId) => REXES.find((r) => r.id === id)?.col ?? '#948034';
