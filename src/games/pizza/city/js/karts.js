/**
 * The karts (won with stars and a right answer) and the toppers for the roof (bought with tips). `top`, `go` and `turn`
 * change a kart's speed, pick-up and steering a little. `extra` are blocks [x, y, z, w, h, d, colour] on the original kart.
 */
export const KARTS = [
  { id: 'red', name: 'Red Rocket', stars: 0, body: 0xff3b3b, trim: 0xffd600, driver: 0x29b6f6, top: 1, go: 1, turn: 1, note: 'Good at everything' },
  { id: 'bolt', name: 'Blue Bolt', stars: 4, body: 0x2f7dff, trim: 0xffffff, driver: 0xff8a3d, top: 1, go: 1.18, turn: 1, note: 'Zips away fast', extra: [[0, 1.02, 0.95, 0.3, 0.26, 0.7, 0xffe14d]] },
  { id: 'lemon', name: 'Lemon Zip', stars: 8, body: 0xffd21f, trim: 0x4cbf3a, driver: 0x7a4bff, top: 1, go: 1, turn: 1.15, note: 'Turns sharply', extra: [[0, 1.05, 1, 0.5, 0.3, 0.5, 0x4cbf3a], [0, 1.28, 1, 0.16, 0.2, 0.16, 0x7a4b28]] },
  { id: 'mint', name: 'Mint Mower', stars: 13, body: 0x46d6a0, trim: 0x1f6f54, driver: 0xffe14d, top: 1.03, go: 1.05, turn: 1.05, note: 'Smooth as mint', extra: [[0, 0.35, 1.5, 1.9, 0.3, 0.4, 0xbfc7cf]] },
  { id: 'pop', name: 'Pink Pop', stars: 18, body: 0xff7eb9, trim: 0xffffff, driver: 0x46d6a0, top: 1.02, go: 1.15, turn: 1.1, note: 'Bubbly and quick', extra: [[-0.85, 0.95, 0.4, 0.3, 0.5, 0.5, 0xffffff], [0.85, 0.95, 0.4, 0.3, 0.5, 0.5, 0xffffff]] },
  { id: 'tiger', name: 'Tiger Taxi', stars: 24, body: 0xff9f1c, trim: 0x232323, driver: 0xffffff, top: 1.06, go: 1.05, turn: 1.05, note: 'Fast on long roads', extra: [[0, 0.68, 0.5, 1.64, 0.1, 0.2, 0x232323], [0, 0.68, 0.1, 1.64, 0.1, 0.2, 0x232323], [-0.5, 1.02, 1.05, 0.2, 0.3, 0.2, 0xff9f1c], [0.5, 1.02, 1.05, 0.2, 0.3, 0.2, 0xff9f1c]] },
  { id: 'cone', name: 'Ice Cream Kart', stars: 30, body: 0xfff1d6, trim: 0xff7eb9, driver: 0xff5a5a, top: 1.04, go: 1.12, turn: 1.12, note: 'Sweet corners', extra: [[0, 1.1, 1, 0.6, 0.4, 0.6, 0xd99a52], [0, 1.5, 1, 0.75, 0.45, 0.75, 0xff9ed0], [0, 1.85, 1, 0.45, 0.3, 0.45, 0xffffff]] },
  { id: 'sushi', name: 'Sushi Sled', stars: 36, body: 0x23303a, trim: 0xffffff, driver: 0xff8a65, top: 1.08, go: 1.1, turn: 1.08, note: 'Rolls and rolls', extra: [[0, 1.02, 0.95, 1.2, 0.26, 0.7, 0xffffff], [0, 1.24, 0.95, 1.26, 0.2, 0.74, 0xff8a65]] },
  { id: 'dino', name: 'Dino Dasher', stars: 42, body: 0x57b83a, trim: 0xffe14d, driver: 0xa66cff, top: 1.1, go: 1.12, turn: 1.08, note: 'Roars along', extra: [[0, 1.2, 1.1, 0.9, 0.7, 0.9, 0x57b83a], [-0.28, 1.42, 1.56, 0.16, 0.2, 0.06, 0x232323], [0.28, 1.42, 1.56, 0.16, 0.2, 0.06, 0x232323], [0, 1.65, 0.75, 0.2, 0.3, 0.3, 0xffe14d]] },
  { id: 'moon', name: 'Moon Buggy', stars: 48, body: 0xe8ecff, trim: 0x5fd0ff, driver: 0xffffff, top: 1.12, go: 1.15, turn: 1.1, note: 'Out of this world', extra: [[-0.6, 1.5, -1.1, 0.08, 1.3, 0.08, 0xbfc7cf], [-0.6, 2.2, -1.1, 0.3, 0.3, 0.3, 0xff5a5a], [0, 0.98, 1, 0.9, 0.18, 0.5, 0x5fd0ff]] },
  { id: 'gold', name: 'Golden Slice', stars: 56, body: 0xffc629, trim: 0xfff6c2, driver: 0xd32f2f, top: 1.15, go: 1.2, turn: 1.14, note: 'The best of the best', extra: [[0, 0.98, 1, 1, 0.2, 0.8, 0xffe08a], [-0.25, 1.1, 1.1, 0.26, 0.1, 0.26, 0xd32f2f], [0.25, 1.1, 0.85, 0.26, 0.1, 0.26, 0xd32f2f]] },
];
export const kartById = (id) => KARTS.find((k) => k.id === id) ?? KARTS[0];

/** Toppers sit on the driver's helmet. */
export const TOPPERS = [
  { id: 'none', name: 'Just a helmet', price: 0, blocks: [] },
  { id: 'flag', name: 'Flag', price: 40, blocks: [[0, 0.45, 0, 0.06, 0.9, 0.06, 0xffffff], [0, 0.75, -0.25, 0.05, 0.32, 0.5, 0xff5a5a]] },
  { id: 'duck', name: 'Rubber duck', price: 90, blocks: [[0, 0.2, 0, 0.5, 0.35, 0.6, 0xffe14d], [0, 0.5, 0.15, 0.32, 0.32, 0.32, 0xffe14d], [0, 0.46, 0.37, 0.2, 0.1, 0.16, 0xff9f1c]] },
  { id: 'cactus', name: 'Cactus', price: 150, blocks: [[0, 0.4, 0, 0.26, 0.8, 0.26, 0x3fae5a], [0.24, 0.45, 0, 0.24, 0.14, 0.16, 0x3fae5a], [0.32, 0.58, 0, 0.14, 0.26, 0.16, 0x3fae5a], [0, 0.85, 0, 0.14, 0.12, 0.14, 0xff7eb9]] },
  { id: 'chef', name: 'Chef hat', price: 220, blocks: [[0, 0.16, 0, 0.6, 0.3, 0.6, 0xffffff], [0, 0.45, 0, 0.8, 0.35, 0.8, 0xffffff]] },
  { id: 'spin', name: 'Propeller', price: 320, spin: true, blocks: [[0, 0.12, 0, 0.12, 0.24, 0.12, 0x7a4bff], [0, 0.27, 0, 1.3, 0.06, 0.2, 0xff5a5a]] },
  { id: 'crown', name: 'Crown', price: 450, blocks: [[0, 0.12, 0, 0.66, 0.2, 0.66, 0xffc629], [-0.26, 0.32, 0.26, 0.14, 0.24, 0.14, 0xffc629], [0.26, 0.32, 0.26, 0.14, 0.24, 0.14, 0xffc629], [-0.26, 0.32, -0.26, 0.14, 0.24, 0.14, 0xffc629], [0.26, 0.32, -0.26, 0.14, 0.24, 0.14, 0xffc629], [0, 0.2, 0.34, 0.14, 0.14, 0.05, 0xff3b6b]] },
  { id: 'rocket', name: 'Rocket', price: 650, blocks: [[0, 0.5, 0, 0.36, 0.8, 0.36, 0xffffff], [0, 1, 0, 0.22, 0.26, 0.22, 0xff5a5a], [0.26, 0.2, 0, 0.16, 0.3, 0.1, 0xff5a5a], [-0.26, 0.2, 0, 0.16, 0.3, 0.1, 0xff5a5a], [0, 0.6, 0.19, 0.18, 0.18, 0.04, 0x5fd0ff]] },
  { id: 'slice', name: 'Giant slice', price: 900, spin: true, blocks: [[0, 0.95, 0, 1.2, 0.2, 0.22, 0xc68642], [0, 0.75, 0, 1, 0.22, 0.18, 0xffc93c], [0, 0.54, 0, 0.7, 0.22, 0.18, 0xffc93c], [0, 0.32, 0, 0.4, 0.22, 0.18, 0xffc93c], [0.2, 0.75, 0, 0.2, 0.18, 0.24, 0xd32f2f], [-0.12, 0.55, 0, 0.2, 0.18, 0.24, 0xd32f2f]] },
];
export const topperById = (id) => TOPPERS.find((t) => t.id === id) ?? TOPPERS[0];
