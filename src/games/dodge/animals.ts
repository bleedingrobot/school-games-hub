/** The players, drawn in code: a round animal head on a small body in the team's shirt. Used on the court and for portraits. */
type C = CanvasRenderingContext2D;
type Ears = 'point' | 'flop' | 'round' | 'long' | 'side' | 'big' | 'tuft' | 'horn' | 'antler' | 'fin' | 'aerial' | 'eyes' | 'none';
interface Look { fur: string; dark: string; light: string; ears: Ears; face: 'muzzle' | 'beak' | 'bill' | 'long' | 'snout' | 'trunk' | 'grin' | 'plain' | 'screen'; nose: string; extra?: 'stripes' | 'whiskers' | 'mask' | 'mane' | 'shield' | 'discs' | 'patch' | 'spots' }

const LOOKS: Record<string, Look> = {
  cat: { fur: '#f2a24a', dark: '#d07c22', light: '#ffe9cc', ears: 'point', face: 'muzzle', nose: '#e0607a', extra: 'stripes' },
  dog: { fur: '#c79460', dark: '#7d5231', light: '#f8e6cd', ears: 'flop', face: 'muzzle', nose: '#33241c' },
  kiwi: { fur: '#9a6d47', dark: '#744d2e', light: '#c79b72', ears: 'none', face: 'long', nose: '#f1ddb8', extra: 'spots' },
  duck: { fur: '#ffd84a', dark: '#e0ab17', light: '#fff0a8', ears: 'tuft', face: 'bill', nose: '#f28a1c' },
  pig: { fur: '#f7a9b8', dark: '#dd7f93', light: '#ffd0d9', ears: 'point', face: 'snout', nose: '#e2788f' },
  rabbit: { fur: '#e9e4ea', dark: '#b9a9bd', light: '#ffffff', ears: 'long', face: 'muzzle', nose: '#e88aa0', extra: 'whiskers' },
  bear: { fur: '#8c5a35', dark: '#633a1e', light: '#d8ab7d', ears: 'round', face: 'muzzle', nose: '#2a1a12' },
  seal: { fur: '#8fa3b8', dark: '#64788d', light: '#d9e3ec', ears: 'none', face: 'muzzle', nose: '#26303b', extra: 'whiskers' },
  gull: { fur: '#fbfbf7', dark: '#a9b7c2', light: '#ffffff', ears: 'none', face: 'beak', nose: '#f5b52a' },
  turtle: { fur: '#7cbf6a', dark: '#4f8f45', light: '#c9e8a8', ears: 'none', face: 'plain', nose: '#3c6d35', extra: 'spots' },
  shark: { fur: '#6d9cc4', dark: '#47759c', light: '#e9f3fa', ears: 'fin', face: 'grin', nose: '#35597a' },
  monkey: { fur: '#8a5b3a', dark: '#64401f', light: '#f0c9a0', ears: 'side', face: 'plain', nose: '#64401f', extra: 'patch' },
  fox: { fur: '#ee7a2c', dark: '#3a2620', light: '#fff4e6', ears: 'point', face: 'muzzle', nose: '#2b1a14', extra: 'mask' },
  pukeko: { fur: '#3b56b4', dark: '#24367c', light: '#7d95e0', ears: 'none', face: 'beak', nose: '#e23b2e', extra: 'shield' },
  elephant: { fur: '#a7afbd', dark: '#7f8898', light: '#cfd5de', ears: 'big', face: 'trunk', nose: '#8e97a7' },
  penguin: { fur: '#2c3a55', dark: '#1a2438', light: '#ffffff', ears: 'none', face: 'beak', nose: '#f6a42a', extra: 'mask' },
  husky: { fur: '#75808f', dark: '#4a5360', light: '#ffffff', ears: 'point', face: 'muzzle', nose: '#20242b', extra: 'mask' },
  owl: { fur: '#8b6a48', dark: '#5f4529', light: '#f3e3bd', ears: 'tuft', face: 'beak', nose: '#e3a53a', extra: 'discs' },
  moose: { fur: '#7a4f33', dark: '#553420', light: '#c9a077', ears: 'antler', face: 'muzzle', nose: '#2c1a10' },
  frog: { fur: '#5cbf4d', dark: '#37892f', light: '#c6efa0', ears: 'eyes', face: 'grin', nose: '#2c6d27' },
  robot: { fur: '#c3ccd6', dark: '#7f8b99', light: '#e9eef4', ears: 'aerial', face: 'screen', nose: '#39e0d0' },
  dragon: { fur: '#d8504a', dark: '#96302f', light: '#ffc98a', ears: 'horn', face: 'snout', nose: '#f0936b' },
  unicorn: { fur: '#fff6fb', dark: '#d9b8e6', light: '#ffe1f0', ears: 'horn', face: 'muzzle', nose: '#e58ac0', extra: 'mane' },
};

const ball = (c: C, x: number, y: number, rx: number, ry: number, fill: string) => {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
};
const shape = (c: C, fill: string, points: readonly number[]) => {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.lineJoin = 'round';
  c.lineWidth = 2.5;
  c.strokeStyle = fill;
  c.stroke();
  c.fill();
};
const line = (c: C, colour: string, width: number, points: readonly number[]) => {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.stroke();
};

/** The head, about 36 wide, centred on 0,0 and looking a little to the right. */
function head(c: C, id: string, blink: boolean, dizzy: boolean) {
  const k = LOOKS[id] ?? LOOKS.cat;
  for (const s of [-1, 1]) {
    if (k.ears === 'point') { shape(c, k.dark, [s * 15, -8, s * 15, -23, s * 4, -15]); shape(c, k.light, [s * 13, -12, s * 13.2, -18.5, s * 8, -14.5]); }
    if (k.ears === 'round') { ball(c, s * 13, -13, 6.5, 6.5, k.dark); ball(c, s * 13, -13, 3.5, 3.5, k.light); }
    if (k.ears === 'long') { ball(c, s * 7, -25, 5, 13, k.dark); ball(c, s * 7, -24, 2.6, 9.5, '#f4b9c6'); }
    if (k.ears === 'side') { ball(c, s * 18, -1, 6.5, 7, k.fur); ball(c, s * 18, -1, 3.8, 4.4, k.light); }
    if (k.ears === 'big') { ball(c, s * 20, -1, 11, 14, k.dark); ball(c, s * 20, 0, 7.5, 10.5, '#e6b9c4'); }
    if (k.ears === 'antler') { line(c, '#d9b27c', 4.5, [s * 8, -14, s * 15, -23, s * 27, -26]); line(c, '#d9b27c', 4, [s * 15, -23, s * 14, -31]); line(c, '#d9b27c', 4, [s * 21, -25, s * 22, -32]); }
    if (k.ears === 'eyes') { ball(c, s * 9, -15, 8, 8, k.fur); }
    if (k.ears === 'horn' && id !== 'unicorn') shape(c, '#ffe0a3', [s * 6, -15, s * 14, -25, s * 13, -12]);
    if (id === 'unicorn') shape(c, k.dark, [s * 15, -9, s * 15, -21, s * 6, -15]);
  }
  if (k.ears === 'fin') shape(c, k.dark, [-9, -14, -4, -29, 7, -15]);
  if (k.ears === 'aerial') { line(c, k.dark, 3, [0, -16, 0, -25]); ball(c, 0, -27, 4, 4, '#ff5d5d'); }
  if (k.ears === 'tuft') { shape(c, k.dark, [-4, -15, -9, -24, 1, -17]); shape(c, k.dark, [3, -15, 8, -24, -1, -17]); }
  if (id === 'robot') {
    c.fillStyle = k.fur;
    c.beginPath();
    c.roundRect(-18, -17, 36, 32, 8);
    c.fill();
  } else ball(c, 0, 0, 18, 17, k.fur);
  if (id === 'unicorn') {
    ['#ff7bac', '#ffd34d', '#5fd0ff', '#a98bff'].forEach((m, i) => ball(c, -12 - i * 1.6, -12 + i * 7, 6.5, 5.5, m));
    shape(c, '#ffcf3f', [-1, -15, 5, -33, 8, -14]);
    line(c, '#e79a00', 1.6, [1.5, -20, 6.5, -19]);
    line(c, '#e79a00', 1.6, [3, -25, 6, -24.4]);
  }
  if (k.extra === 'stripes') for (const x of [-4, 1, 6]) line(c, k.dark, 2.6, [x, -15.5, x, -10.5]);
  if (k.extra === 'spots') for (const [x, y] of [[-11, -7], [-13, 2], [-6, -12]]) ball(c, x, y, 2.4, 2, k.dark);
  if (k.extra === 'mask') { ball(c, -5, 4, 8.5, 10, k.light); ball(c, 9, 4, 8, 10, k.light); }
  if (k.extra === 'patch') { ball(c, -3, -3, 7.5, 8, k.light); ball(c, 8, -3, 7.5, 8, k.light); ball(c, 2.5, 6, 11.5, 8, k.light); }
  if (k.extra === 'discs') { ball(c, -5, -2, 9, 9.5, k.light); ball(c, 9, -2, 8.5, 9.5, k.light); }
  if (k.extra === 'shield') shape(c, k.nose, [0, -4, 4, -15, 9, -4]);
  const n = 3;
  if (k.face === 'muzzle') { ball(c, n, 7, 9.5, 7, k.light); ball(c, n + 1, 3.6, 3.6, 2.6, k.nose); line(c, k.nose, 1.6, [n + 1, 6, n + 1, 9]); }
  if (k.face === 'snout') { ball(c, n + 1, 6, 9, 6.5, k.nose); ball(c, n - 2, 6, 1.7, 2.3, k.dark); ball(c, n + 4, 6, 1.7, 2.3, k.dark); }
  if (k.face === 'beak') { shape(c, k.nose, [n - 4, 2, n + 13, 6, n - 3, 10]); }
  if (k.face === 'bill') { ball(c, n + 6, 5, 10, 3.6, k.nose); ball(c, n + 5, 8.4, 7.5, 2.6, '#d06f0c'); }
  if (k.face === 'long') line(c, k.nose, 4, [n, 4, n + 14, 9, n + 25, 16]);
  if (k.face === 'trunk') { line(c, k.nose, 8, [n + 1, 5, n + 4, 14, n + 12, 18]); ball(c, n + 12, 18, 2, 3, k.dark); }
  if (k.face === 'plain') { line(c, k.nose, 2.2, [n - 5, 8, n, 11, n + 6, 8]); }
  if (k.face === 'grin') {
    c.fillStyle = '#5b2130';
    c.beginPath();
    c.moveTo(n - 10, 4);
    c.quadraticCurveTo(n, 18, n + 12, 4);
    c.closePath();
    c.fill();
    if (id === 'shark') shape(c, '#fff', [n - 8, 5, n - 5, 9, n - 2, 5, n + 1, 9, n + 4, 5, n + 7, 9, n + 10, 5]);
    else ball(c, n + 1, 9, 5, 2.6, '#ff8fa3');
  }
  if (k.extra === 'whiskers') for (const s of [-1, 1]) { line(c, k.dark, 1.3, [n + s * 8, 7, n + s * 17, 5]); line(c, k.dark, 1.3, [n + s * 8, 9, n + s * 16, 11]); }
  if (k.face === 'screen') {
    c.fillStyle = '#16303c';
    c.beginPath();
    c.roundRect(-12, -10, 27, 18, 6);
    c.fill();
    for (const x of [-5, 8]) { c.fillStyle = k.nose; c.fillRect(x - 3, blink || dizzy ? -2 : -5, 6, blink || dizzy ? 2 : 8); }
    return;
  }
  const up = k.ears === 'eyes' ? -16 : -3.5;
  const dark = id === 'penguin' || id === 'pukeko' || id === 'gull' ? '#1b1b24' : '#2a1c18';
  for (const x of k.ears === 'eyes' ? [-8, 10] : [-5, 9]) {
    if (dizzy) { line(c, dark, 2.2, [x - 3, up - 3, x + 3, up + 3]); line(c, dark, 2.2, [x + 3, up - 3, x - 3, up + 3]); continue; }
    if (blink) { line(c, dark, 2.2, [x - 3, up, x + 3, up]); continue; }
    ball(c, x, up, 5, 5.6, '#fff');
    ball(c, x + 1.4, up + 0.4, 3, 3.6, dark);
    ball(c, x + 2.4, up - 1.2, 1.1, 1.3, '#fff');
  }
}

export interface Pose {
  /** 1 looks right, -1 left. */
  way: number;
  shirt: string;
  trim: string;
  /** Where in a running step (radians), and how fast (0 to 1). */
  step?: number;
  run?: number;
  hands?: 'down' | 'catch' | 'hold' | 'throw' | 'cheer';
  /** Which way the hands point (screen angle). */
  aim?: number;
  blink?: boolean;
  dizzy?: boolean;
  sit?: boolean;
}
/** A whole player, about 62 tall, with feet at 0,0. */
export function drawPlayer(c: C, id: string, p: Pose) {
  const k = LOOKS[id] ?? LOOKS.cat;
  const run = p.run ?? 0;
  const swing = Math.sin(p.step ?? 0) * run;
  const bob = Math.abs(Math.cos(p.step ?? 0)) * run * 3;
  c.save();
  if (!p.sit) for (const s of [-1, 1]) ball(c, s * 6 + swing * s * 5 * p.way, -3 - Math.max(0, swing * s) * 4, 6, 4, k.dark);
  c.translate(0, p.sit ? 6 : -bob);
  const reach = p.hands === 'catch' ? 19 : p.hands === 'hold' ? 14 : p.hands === 'throw' ? 22 : 0;
  const aim = p.aim ?? (p.way > 0 ? 0 : Math.PI);
  const hand = (s: number) => {
    if (p.hands === 'cheer') ball(c, s * 17, -36 - Math.abs(Math.sin((p.step ?? 0) * 2 + s)) * 6, 4.6, 4.6, k.fur);
    else if (reach) ball(c, Math.cos(aim + s * 0.45) * reach, -15 + Math.sin(aim + s * 0.45) * reach * 0.6, 4.8, 4.8, k.fur);
    else ball(c, s * 13 - swing * s * 4, -14, 4.4, 4.4, k.fur);
  };
  const behind = reach && Math.sin(aim) < -0.3;
  if (behind) { hand(-1); hand(1); }
  c.fillStyle = p.shirt;
  c.beginPath();
  c.roundRect(-12, -25, 24, 23, 9);
  c.fill();
  c.fillStyle = p.trim;
  c.fillRect(-12, -14, 24, 4.5);
  if (!behind) { hand(-1); hand(1); }
  c.translate(0, -38);
  c.scale(p.way, 1);
  head(c, id, !!p.blink, !!p.dizzy);
  c.restore();
}

/** One of the balls, `r` across from its middle. */
export function drawBall(c: C, id: string, x: number, y: number, r: number, spin: number) {
  c.save();
  c.translate(x, y);
  c.rotate(spin);
  const base: Record<string, string> = { red: '#e23c3c', tennis: '#cfe93b', melon: '#3f9b45', cookie: '#d79a55', beach: '#ffffff', eye: '#ffffff', planet: '#e8a45c', disco: '#c9d2e4', rainbow: '#ff5d6c', gold: '#ffc62e' };
  ball(c, 0, 0, r, r, base[id] ?? base.red);
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.clip();
  if (id === 'red') { line(c, '#ff8d85', r * 0.16, [-r, 0, r, 0]); line(c, '#ff8d85', r * 0.16, [0, -r, 0, r]); }
  if (id === 'tennis') for (const s of [-1, 1]) { c.strokeStyle = '#fff'; c.lineWidth = r * 0.2; c.beginPath(); c.arc(s * r * 1.25, 0, r * 0.95, 0, 7); c.stroke(); }
  if (id === 'melon') for (const s of [-0.6, 0, 0.6]) line(c, '#1f6b2b', r * 0.26, [s * r * 1.5, -r, s * r, 0, s * r * 1.5, r]);
  if (id === 'cookie') for (const [a, b] of [[-0.4, -0.3], [0.4, -0.45], [0.1, 0.2], [-0.45, 0.45], [0.55, 0.4]]) ball(c, a * r, b * r, r * 0.17, r * 0.17, '#5a321a');
  if (id === 'beach' || id === 'rainbow') {
    const slices = id === 'beach' ? ['#ff5a5a', '#fff', '#3fa7ff', '#fff', '#ffd23f', '#fff'] : ['#ff5d6c', '#ff9f3f', '#ffe04a', '#58d267', '#45a8ff', '#a572ff'];
    slices.forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3); c.fill(); });
  }
  if (id === 'eye') { ball(c, r * 0.25, 0, r * 0.6, r * 0.6, '#49b0ff'); ball(c, r * 0.32, 0, r * 0.32, r * 0.32, '#111'); }
  if (id === 'planet') { line(c, '#c9763a', r * 0.25, [-r, -r * 0.3, r, -r * 0.4]); line(c, '#ffd9a0', r * 0.2, [-r, r * 0.3, r, r * 0.2]); }
  if (id === 'disco') for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) if ((i + j) & 1) { c.fillStyle = ['#ff8ad8', '#7fe0ff', '#fff'][Math.abs(i * 2 + j) % 3]; c.fillRect(i * r * 0.42, j * r * 0.42, r * 0.38, r * 0.38); }
  if (id === 'gold') { c.fillStyle = '#fff2b0'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2; const q = i % 2 ? 0.3 : 0.7; c.lineTo(Math.cos(a) * r * q, Math.sin(a) * r * q); } c.fill(); }
  c.rotate(-spin);
  ball(c, -r * 0.35, -r * 0.42, r * 0.26, r * 0.2, 'rgb(255 255 255 / 55%)');
  c.restore();
}
