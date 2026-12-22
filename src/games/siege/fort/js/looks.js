/** The looks a pupil can win: 14 hats and 10 kinds of snowball. Each costs fish and one right answer. */
export const LOOKS = [
  ['hat', 'bobble', 'Bobble hat', 20], ['hat', 'party', 'Party hat', 25], ['hat', 'beanie', 'Stripy beanie', 30], ['hat', 'flower', 'Flower', 35],
  ['hat', 'bucket', 'Bucket', 40], ['hat', 'chef', 'Chef hat', 45], ['hat', 'bunny', 'Bunny ears', 55], ['hat', 'cowboy', 'Cowboy hat', 65],
  ['hat', 'tophat', 'Top hat', 75], ['hat', 'viking', 'Viking helmet', 90], ['hat', 'wizard', 'Wizard hat', 105], ['hat', 'propeller', 'Propeller cap', 120],
  ['hat', 'halo', 'Halo', 140], ['hat', 'crown', 'Crown', 170],
  ['snow', 'berry', 'Berry snow', 25], ['snow', 'mint', 'Mint snow', 35], ['snow', 'lemon', 'Lemon snow', 45], ['snow', 'beach', 'Beach ball', 60],
  ['snow', 'melon', 'Watermelon', 70], ['snow', 'eight', 'Football', 85], ['snow', 'donut', 'Doughnut', 100], ['snow', 'moon', 'Moon rock', 120],
  ['snow', 'disco', 'Disco ball', 145], ['snow', 'rainbow', 'Rainbow snow', 170],
].map(([kind, id, name, fish]) => ({ kind, id, name, fish }));

const TAU = Math.PI * 2;
const dot = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const oval = (c, x, y, a, b, fill, turn = 0) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, a, b, turn, 0, TAU); c.fill(); };
const shape = (c, fill, ...pts) => { c.fillStyle = fill; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const dome = (c, y, w, h, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(0, y, w, h, 0, Math.PI, TAU); c.fill(); };

/** Drawn with (0, 0) on the top of the head; a head is about 22 wide. */
const HATS = {
  bobble(c) { dome(c, 5, 12, 13, '#e8513f'); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-13, 2, 26, 6, 3); c.fill(); dot(c, 0, -10, 5, '#fff'); },
  party(c) { shape(c, '#ff6fae', [-9, 4], [9, 4], [0, -20]); dot(c, -3, -2, 1.8, '#ffe15a'); dot(c, 3, -5, 1.8, '#7fe3ff'); dot(c, 0, 1, 1.8, '#fff'); dot(c, 0, -20, 3.4, '#ffe15a'); },
  beanie(c) { c.save(); c.beginPath(); c.ellipse(0, 5, 13, 15, 0, Math.PI, TAU); c.clip(); ['#3fa7d6', '#fff', '#3fa7d6', '#fff', '#3fa7d6'].forEach((f, i) => { c.fillStyle = f; c.fillRect(-14, 1 - i * 4, 28, 4); }); c.restore(); },
  flower(c) { for (let i = 0; i < 6; i++) dot(c, 7 + Math.cos(i * 1.047) * 4.5, -1 + Math.sin(i * 1.047) * 4.5, 3.3, '#ff86c2'); dot(c, 7, -1, 3, '#ffd94a'); },
  bucket(c) { shape(c, '#ef7d2d', [-9, -13], [9, -13], [12, 5], [-12, 5]); oval(c, 0, -13, 9, 2.6, '#c75f17'); c.strokeStyle = '#8c4a18'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 4, 11, 0.2, Math.PI - 0.2); c.stroke(); },
  chef(c) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-9, -6, 18, 11, 2); c.fill(); dot(c, -7, -10, 6.5, '#fff'); dot(c, 7, -10, 6.5, '#fff'); dot(c, 0, -13, 7.5, '#fff'); c.fillStyle = '#d5e1ea'; c.fillRect(-9, 1, 18, 3); },
  bunny(c) { oval(c, -6, -11, 4, 13, '#fff', -0.16); oval(c, 6, -11, 4, 13, '#fff', 0.16); oval(c, -6, -10, 2, 9, '#ffb6cf', -0.16); oval(c, 6, -10, 2, 9, '#ffb6cf', 0.16); },
  cowboy(c) { oval(c, 0, 3, 20, 5, '#9a6233'); c.fillStyle = '#b57a45'; c.beginPath(); c.roundRect(-9, -11, 18, 14, 6); c.fill(); c.fillStyle = '#5f3816'; c.fillRect(-9, -1, 18, 3); },
  tophat(c) { oval(c, 0, 4, 15, 4, '#23283a'); c.fillStyle = '#2f3650'; c.fillRect(-9, -17, 18, 21); c.fillStyle = '#e8513f'; c.fillRect(-9, -2, 18, 4); oval(c, 0, -17, 9, 2.5, '#454e70'); },
  viking(c) { shape(c, '#f4ead4', [-11, 1], [-21, -13], [-12, -7]); shape(c, '#f4ead4', [11, 1], [21, -13], [12, -7]); dome(c, 5, 13, 14, '#a9b4c2'); c.fillStyle = '#c9912f'; c.fillRect(-13, 2, 26, 4); c.fillRect(-2, -9, 4, 13); },
  wizard(c) { oval(c, 0, 4, 17, 4.5, '#5a3fb0'); shape(c, '#6d4fd0', [-10, 4], [10, 4], [5, -26]); dot(c, 0, -4, 2.2, '#ffe15a'); dot(c, 4, -14, 1.7, '#ffe15a'); },
  propeller(c, t) { dome(c, 5, 12, 12, '#3f86e0'); c.save(); c.beginPath(); c.ellipse(0, 5, 5, 12, 0, Math.PI, TAU); c.fillStyle = '#ffd94a'; c.fill(); c.restore(); c.fillStyle = '#444'; c.fillRect(-1, -12, 2, 6); const w = 14 * Math.cos(t * 16); oval(c, w / 2, -13, Math.abs(w / 2) + 1, 2.4, '#e8513f'); oval(c, -w / 2, -13, Math.abs(w / 2) + 1, 2.4, '#ff9d3f'); },
  halo(c, t) { c.strokeStyle = '#ffd94a'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, -9 + Math.sin(t * 3), 11, 4, 0, 0, TAU); c.stroke(); c.strokeStyle = '#fff6c4'; c.lineWidth = 1.2; c.stroke(); },
  crown(c) { shape(c, '#f7c531', [-12, 5], [-13, -10], [-6, -3], [0, -13], [6, -3], [13, -10], [12, 5]); c.fillStyle = '#d99f14'; c.fillRect(-12, 1, 24, 4); dot(c, 0, -2, 2.4, '#e8513f'); dot(c, -8, -1, 1.7, '#4aa9ff'); dot(c, 8, -1, 1.7, '#4aa9ff'); },
};
export function drawHat(c, id, t) { HATS[id]?.(c, t); }

const shade = (c, r, a, b) => { const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const inside = (c, r, draw) => { c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); draw(); c.restore(); };
const stripes = (c, r, colours) => inside(c, r, () => colours.forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r + 1, (i / colours.length) * TAU, ((i + 1) / colours.length) * TAU); c.fill(); }));
const SNOW = {
  plain: (c, r) => dot(c, 0, 0, r, shade(c, r, '#ffffff', '#c3d9ea')),
  berry: (c, r) => dot(c, 0, 0, r, shade(c, r, '#ffd9ea', '#f0609f')),
  mint: (c, r) => dot(c, 0, 0, r, shade(c, r, '#e2fff3', '#45cf9d')),
  lemon: (c, r) => dot(c, 0, 0, r, shade(c, r, '#fffbd2', '#f4cc2e')),
  beach: (c, r) => { stripes(c, r, ['#e8513f', '#fff', '#3f86e0', '#fff', '#ffd94a', '#fff']); dot(c, 0, 0, r * 0.22, '#fff'); },
  melon: (c, r) => { dot(c, 0, 0, r, '#2f8d46'); dot(c, 0, 0, r * 0.84, '#e6f7d2'); dot(c, 0, 0, r * 0.74, '#f0545c'); for (let i = 0; i < 5; i++) dot(c, Math.cos(i * 1.256) * r * 0.42, Math.sin(i * 1.256) * r * 0.42, r * 0.08, '#2b2433'); },
  eight: (c, r) => { dot(c, 0, 0, r, shade(c, r, '#fff', '#d3dae3')); inside(c, r, () => { dot(c, 0, 0, r * 0.32, '#23283a'); for (let i = 0; i < 5; i++) dot(c, Math.cos(i * 1.256) * r * 0.92, Math.sin(i * 1.256) * r * 0.92, r * 0.28, '#23283a'); }); },
  donut: (c, r) => { dot(c, 0, 0, r, '#d99a56'); dot(c, 0, 0, r * 0.86, '#ff8cc0'); for (let i = 0; i < 8; i++) dot(c, Math.cos(i * 0.785) * r * 0.62, Math.sin(i * 0.785) * r * 0.62, r * 0.09, ['#fff', '#ffe15a', '#6fd3ff'][i % 3]); dot(c, 0, 0, r * 0.3, '#8a5a2b'); },
  moon: (c, r) => { dot(c, 0, 0, r, shade(c, r, '#f1f0fb', '#9a98b8')); dot(c, -r * 0.3, r * 0.1, r * 0.24, '#8583a5'); dot(c, r * 0.35, -r * 0.3, r * 0.16, '#8583a5'); dot(c, r * 0.3, r * 0.45, r * 0.19, '#8583a5'); },
  disco: (c, r) => { dot(c, 0, 0, r, '#8fa2c4'); inside(c, r, () => { const s = r / 2.5; for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) { c.fillStyle = ['#ffffff', '#c8d6f0', '#ff9ed2', '#9ee7ff', '#ffe58a'][Math.abs(i * 3 + j * 5) % 5]; c.fillRect(i * s + 0.4, j * s + 0.4, s - 0.8, s - 0.8); } }); },
  rainbow: (c, r) => stripes(c, r, ['#ff6b6b', '#ffb347', '#ffe66b', '#7be07b', '#6bb9ff', '#b98bff']),
};
/** A ball, `r` big, round (0, 0). */
export function drawBall(c, id, r, turn = 0) {
  c.save();
  c.rotate(turn);
  (SNOW[id] ?? SNOW.plain)(c, r);
  c.restore();
}
export const POWDER = { berry: '#ff9cc6', mint: '#8ff0cb', lemon: '#ffe98a', melon: '#ff8d93', donut: '#ffb3d6', disco: '#d8e4ff', rainbow: '#ffd6f2' };
