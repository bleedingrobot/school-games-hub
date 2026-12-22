/** The ski rack: twelve pairs, each with its own suit. The stars open them and a right answer wins them. */
export interface Ski { id: string; name: string; stars: number; suit: number; helmet: number; base: string; draw: (c: CanvasRenderingContext2D) => void }

const W = 64, H = 512;
const dots = (c: CanvasRenderingContext2D, colour: string, n: number, r: number, seed = 1) => {
  c.fillStyle = colour;
  for (let i = 0; i < n; i++) { c.beginPath(); c.arc((i * 37 * seed + 11) % W, (i * 83 * seed + 29) % H, r * (0.6 + ((i * 7) % 5) / 6), 0, 7); c.fill(); }
};
const stripes = (c: CanvasRenderingContext2D, colours: string[], step: number, lean = 0) => {
  for (let y = -80, i = 0; y < H + 80; y += step, i++) { c.fillStyle = colours[i % colours.length]; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + lean); c.lineTo(W, y + lean + step + 1); c.lineTo(0, y + step + 1); c.fill(); }
};
const bolt = (c: CanvasRenderingContext2D, colour: string, y: number) => { c.fillStyle = colour; c.beginPath(); for (const [x, dy] of [[44, 0], [12, 62], [30, 62], [18, 120], [54, 46], [34, 46]]) c.lineTo(x, y + dy); c.fill(); };

export const SKIS: Ski[] = [
  { id: 'red', name: 'Racing Red', stars: 0, suit: 0xe5383b, helmet: 0xffffff, base: '#e5383b', draw: (c) => { c.fillStyle = '#fff'; c.fillRect(26, 0, 12, H); } },
  { id: 'sky', name: 'Sky Blue', stars: 4, suit: 0x2f8ff0, helmet: 0xffd23f, base: '#2f8ff0', draw: (c) => stripes(c, ['#2f8ff0', '#2f8ff0', '#ffffff'], 40, 24) },
  { id: 'sheep', name: 'Woolly', stars: 8, suit: 0xf4f1e8, helmet: 0x3a3a44, base: '#f4f1e8', draw: (c) => { dots(c, '#dcd6c6', 40, 11); dots(c, '#3a3a44', 6, 9, 3); } },
  { id: 'tiger', name: 'Tiger', stars: 12, suit: 0xff9226, helmet: 0x2a1a10, base: '#ff9226', draw: (c) => { c.fillStyle = '#2a1a10'; for (let y = 10; y < H; y += 44) { for (const s of [0, 1]) { c.beginPath(); c.moveTo(s * W, y + s * 20); c.lineTo(s ? 26 : 38, y + 10 + s * 20); c.lineTo(s * W, y + 18 + s * 20); c.fill(); } } } },
  { id: 'melon', name: 'Watermelon', stars: 17, suit: 0xff5470, helmet: 0x2fae66, base: '#ff5470', draw: (c) => { c.fillStyle = '#2fae66'; c.fillRect(0, 0, 9, H); c.fillRect(W - 9, 0, 9, H); c.fillStyle = '#eaffea'; c.fillRect(9, 0, 4, H); c.fillRect(W - 13, 0, 4, H); c.fillStyle = '#2b1a20'; for (let i = 0; i < 24; i++) { c.beginPath(); c.ellipse(22 + ((i * 17) % 22), 16 + i * 21, 3, 6, 0, 0, 7); c.fill(); } } },
  { id: 'bolt', name: 'Lightning', stars: 22, suit: 0x28307a, helmet: 0xffe14a, base: '#28307a', draw: (c) => { for (let y = 12; y < H; y += 130) bolt(c, '#ffe14a', y); } },
  { id: 'shark', name: 'Shark', stars: 27, suit: 0x5b7c96, helmet: 0xdfeaf2, base: '#5b7c96', draw: (c) => { c.fillStyle = '#eef5fa'; c.fillRect(0, H * 0.62, W, H); c.fillStyle = '#5b7c96'; for (let x = 0; x < W; x += 16) { c.beginPath(); c.moveTo(x, H * 0.62); c.lineTo(x + 8, H * 0.67); c.lineTo(x + 16, H * 0.62); c.fill(); } c.fillStyle = '#16222c'; c.beginPath(); c.arc(16, 60, 6, 0, 7); c.arc(48, 60, 6, 0, 7); c.fill(); } },
  { id: 'rainbow', name: 'Rainbow', stars: 32, suit: 0xb24bf3, helmet: 0x33d6c0, base: '#fff', draw: (c) => stripes(c, ['#ff4d4d', '#ff9f1c', '#ffe14a', '#3ddc84', '#2f8ff0', '#b24bf3'], 30, 14) },
  { id: 'galaxy', name: 'Galaxy', stars: 38, suit: 0x3b1d73, helmet: 0xff6ad5, base: '#1c0f45', draw: (c) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1c0f45'); g.addColorStop(0.5, '#7a2bbd'); g.addColorStop(1, '#0d2a6b'); c.fillStyle = g; c.fillRect(0, 0, W, H); dots(c, '#fff', 60, 2.4); dots(c, '#ff9be8', 12, 4, 3); } },
  { id: 'dragon', name: 'Dragon', stars: 44, suit: 0x1f9e58, helmet: 0xffa62b, base: '#1f9e58', draw: (c) => { c.strokeStyle = '#0f6b39'; c.lineWidth = 3; for (let y = 0, r = 0; y < H; y += 16, r++) for (let x = r % 2 ? 0 : 11; x <= W; x += 22) { c.beginPath(); c.arc(x, y, 11, 0, Math.PI); c.stroke(); } c.fillStyle = '#ffa62b'; for (let y = 0; y < H; y += 32) { c.beginPath(); c.moveTo(32, y); c.lineTo(41, y + 24); c.lineTo(23, y + 24); c.fill(); } } },
  { id: 'robot', name: 'Robot', stars: 50, suit: 0x8b9bb0, helmet: 0x35e0ff, base: '#8b9bb0', draw: (c) => { c.strokeStyle = '#5c6b80'; c.lineWidth = 3; for (let y = 0; y < H; y += 64) c.strokeRect(5, y + 5, W - 10, 54); c.fillStyle = '#35e0ff'; for (let y = 24; y < H; y += 64) c.fillRect(26, y, 12, 16); } },
  { id: 'gold', name: 'Solid Gold', stars: 57, suit: 0xffc933, helmet: 0xfff3b0, base: '#ffc933', draw: (c) => { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#d99a00'); g.addColorStop(0.45, '#fff3b0'); g.addColorStop(1, '#e8a800'); c.fillStyle = g; c.fillRect(0, 0, W, H); dots(c, '#ffffffcc', 14, 4, 3); } },
];
export const skiById = (id: string): Ski => SKIS.find((s) => s.id === id) ?? SKIS[0];

/** The top of one ski, tip at the top. */
export function skiTexture(ski: Ski): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d')!;
  c.fillStyle = ski.base;
  c.fillRect(0, 0, W, H);
  ski.draw(c);
  return cv;
}

/** The pair crossed in a V, for the rack. */
export function skiCanvas(ski: Ski): HTMLCanvasElement {
  const top = skiTexture(ski), cv = document.createElement('canvas');
  cv.width = 160;
  cv.height = 200;
  const c = cv.getContext('2d')!;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(80 + side * 12, 190);
    c.rotate(side * 0.24);
    c.beginPath();
    c.roundRect(-13, -182, 26, 180, [13, 13, 5, 5]);
    c.clip();
    c.drawImage(top, -13, -182, 26, 180);
    c.restore();
  }
  return cv;
}
