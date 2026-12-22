// What the capybaras of Capy Duel wear and hold (the hub's own; the animal is capyduel's, capybara.js): a foam pool noodle and
// a scarf, or a pillow and a headband, any hat they have won, and the oranges on top that soak up whacks.
// Body parts are drawn in body space, head parts in head space, weapons in weapon space (paw at the origin, +x to the tip).
import { STYLE } from './style.js';

const TAU = Math.PI * 2;
/** [colour, light, dark, line] for each scarf, headband and noodle. */
export const DYES = {
  blue: ['#2F86E0', '#79B8F5', '#1F63B5', '#174A8A'], red: ['#E2463B', '#F58A78', '#B22F2B', '#86211F'], green: ['#4DAF4A', '#92D77F', '#35863A', '#25632B'],
  pink: ['#F07CB0', '#FBB6D3', '#CF558D', '#9E3A68'], purple: ['#8E63D6', '#BC9BEE', '#6B44B0', '#4E3086'], orange: ['#F28A2E', '#FBBB70', '#CB681A', '#964A10'],
  teal: ['#22AFA6', '#77D8CF', '#16827D', '#0F5F5C'], yellow: ['#F5C832', '#FCE588', '#D2A01C', '#96700F'], night: ['#3C4470', '#6E78AE', '#282E52', '#191D38'],
  gold: ['#EDB63E', '#FFE7A0', '#C48A1F', '#8A5C10'], rainbow: ['#E2463B', '#F5C832', '#2F86E0', '#6B2F6B'],
};
const RAINBOW = ['#E2463B', '#F28A2E', '#F5C832', '#4DAF4A', '#2F86E0', '#8E63D6'];
const dye = (g) => DYES[g.colour] ?? DYES.blue;

function askew(g, rig, draw) {
  const { ctx } = g;
  ctx.save();
  ctx.translate(-6, -12);
  ctx.rotate(rig.gearTilt);
  ctx.translate(6, 12);
  draw();
  ctx.restore();
}

// ---------------------------------------------------------------- scarf and headband

function scarf(g, rig) {
  const { ctx } = g;
  const [c, light, dark, line] = dye(g);
  const a = rig.headPoint(-17, 4);
  const b = rig.headPoint(5, 13.5);
  const lift = rig.cloth.lift;
  const drift = rig.cloth.drift;
  // the loose end behind the shoulder
  ctx.beginPath();
  ctx.moveTo(a.x + 1, a.y + 1);
  ctx.quadraticCurveTo(a.x - 8 - drift * 0.4, a.y + 6 - lift, a.x - 13 - drift, a.y + 17 - lift);
  ctx.lineTo(a.x - 5 - drift, a.y + 20 - lift);
  ctx.quadraticCurveTo(a.x - 1 - drift * 0.4, a.y + 10 - lift, a.x + 7, a.y + 8);
  ctx.closePath();
  g.shape(dark, line, 2.2);
  const loop = () => {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo((a.x + b.x) / 2 - 3, Math.max(a.y, b.y) + 7, b.x, b.y);
  };
  loop();
  g.stroke(line, 12.5);
  ctx.strokeStyle = g.colour === 'rainbow' ? g.grad(a.x, a.y, b.x, b.y, RAINBOW.map((r, i) => [i / 5, r])) : g.ink(c);
  ctx.lineWidth = 8.6;
  ctx.stroke();
  ctx.save();
  ctx.translate(-0.6, -2);
  loop();
  ctx.strokeStyle = g.ink(light, 0.75);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function bandPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(12.6, -12.4);
  ctx.bezierCurveTo(4, -15.8, -9, -15.4, -20.6, -8.6);
}
function headband(g, rig) {
  const { ctx } = g;
  const [c, light, , line] = dye(g);
  bandPath(ctx);
  g.stroke(line, 9.4);
  ctx.strokeStyle = g.colour === 'rainbow' ? g.grad(-20, 0, 13, 0, RAINBOW.map((r, i) => [i / 5, r])) : g.ink(c);
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.save();
  ctx.translate(0, -1.6);
  bandPath(ctx);
  ctx.strokeStyle = g.ink(light, 0.7);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
  // the knot and its two tails
  const d = rig.cloth.drift * 0.5;
  const l = rig.cloth.lift * 0.5;
  for (const [x, y] of [[-31 - d, -10 - l], [-29 - d, -1 - l]]) {
    ctx.beginPath();
    ctx.moveTo(-20, -9);
    ctx.quadraticCurveTo(-25, y - 3, x, y);
    ctx.lineTo(x + 3, y + 5);
    ctx.quadraticCurveTo(-24, y + 3, -19, -6);
    ctx.closePath();
    g.shape(c, line, 1.8);
  }
  g.oval(-20.4, -8, 3.4, 3.4);
  g.shape(light, line, 1.8);
}

// ---------------------------------------------------------------- hats (head space, sitting on the crown near x -5, y -20)

const poly = (ctx, pts) => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};
const dome = (ctx, top) => {
  ctx.beginPath();
  ctx.moveTo(-19, -11);
  ctx.bezierCurveTo(-21, top + 4, -12, top, -4.5, top);
  ctx.bezierCurveTo(4, top, 10.5, top + 6, 10, -14.5);
  ctx.bezierCurveTo(0, -16.5, -11, -15.5, -19, -11);
  ctx.closePath();
};
/** Each hat draws itself; `top` is how high the oranges sit on it. */
export const HATS = {
  none: { top: -19, draw() {} },
  leaf: {
    top: -21,
    draw(g) {
      const { ctx } = g;
      ctx.beginPath();
      ctx.moveTo(-20, -17);
      ctx.bezierCurveTo(-14, -29, 2, -29, 11, -18);
      ctx.bezierCurveTo(2, -14.5, -12, -13.5, -20, -17);
      g.shape('#6CC24A', '#2F7A2B', 2.4);
      ctx.beginPath();
      ctx.moveTo(-17, -17.5);
      ctx.quadraticCurveTo(-4, -23, 9, -18.5);
      g.stroke('#2F7A2B', 1.3, 0.8);
    },
  },
  flower: {
    top: -20,
    draw(g) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        g.oval(-13 + Math.cos(a) * 5, -17 + Math.sin(a) * 5, 4, 3.2, a);
        g.shape('#FF9EC4', '#C8517F', 1.4);
      }
      g.oval(-13, -17, 3.2, 3.2);
      g.shape('#FFD84D', '#B98A14', 1.2);
    },
  },
  party: {
    top: -36,
    draw(g) {
      const { ctx } = g;
      poly(ctx, [[-15, -15], [-5, -42], [6, -16]]);
      g.shape('#7C6BF0', '#4336A0', 2.4);
      ctx.save();
      ctx.clip();
      for (const [y, c] of [[-20, '#FFD84D'], [-28, '#FF7FB0'], [-35, '#6FE0C8']]) {
        ctx.beginPath();
        ctx.moveTo(-18, y + 3);
        ctx.lineTo(10, y - 2);
        ctx.strokeStyle = g.ink(c);
        ctx.lineWidth = 3.4;
        ctx.stroke();
      }
      ctx.restore();
      g.oval(-5, -42, 4, 4);
      g.shape('#FFFFFF', '#B9A6D8', 1.6);
    },
  },
  beanie: {
    top: -36,
    draw(g) {
      const { ctx } = g;
      const [c, light, dark, line] = dye(g);
      dome(ctx, -31);
      g.shape(c, line, 2.6);
      ctx.beginPath();
      ctx.moveTo(-18, -13);
      ctx.bezierCurveTo(-10, -17, 0, -18, 10, -16);
      g.stroke(line, 8);
      g.stroke(light, 5);
      ctx.beginPath();
      for (const x of [-13, -7, -1, 5]) {
        ctx.moveTo(x, -18);
        ctx.lineTo(x - 0.6, -13.5);
      }
      g.stroke(dark, 1.2, 0.7);
      g.oval(-5, -33, 5, 5);
      g.shape('#FFFFFF', '#A9B4C4', 1.8);
    },
  },
  cap: {
    top: -29,
    draw(g) {
      const { ctx } = g;
      const [c, light, dark, line] = dye(g);
      dome(ctx, -29);
      g.shape(c, line, 2.6);
      ctx.beginPath();
      ctx.moveTo(7, -17);
      ctx.quadraticCurveTo(20, -21, 27, -14.5);
      ctx.quadraticCurveTo(17, -13, 7, -13);
      ctx.closePath();
      g.shape(dark, line, 2.2);
      g.oval(-4, -28.6, 2.2, 1.6);
      g.shape(light, line, 1.2);
    },
  },
  bucket: {
    top: -35,
    draw(g) {
      const { ctx } = g;
      poly(ctx, [[-19, -13], [-16, -34], [5, -36], [10, -16]]);
      g.shape('#9FB4C6', '#4F6377', 2.6);
      ctx.beginPath();
      ctx.moveTo(-18, -20);
      ctx.lineTo(8.6, -23);
      g.stroke('#4F6377', 1.4, 0.7);
      ctx.beginPath();
      ctx.moveTo(-14, -31);
      ctx.lineTo(-15.4, -18);
      g.stroke('#E6F0F7', 2.4, 0.9);
      ctx.beginPath();
      ctx.moveTo(-20, -13);
      ctx.lineTo(11, -16.5);
      g.stroke('#4F6377', 5.4);
      g.stroke('#C5D5E2', 2.8);
    },
  },
  chef: {
    top: -41,
    draw(g) {
      const { ctx } = g;
      for (const [x, y, r] of [[-13, -32, 7], [2, -34, 7], [-6, -36, 8]]) {
        g.oval(x, y, r, r);
        g.shape('#FFFFFF', '#A79C8D', 2.4);
      }
      poly(ctx, [[-16, -14], [-16, -30], [6, -32], [8, -17]]);
      g.fill('#FFFFFF');
      ctx.beginPath();
      ctx.moveTo(-17, -14);
      ctx.lineTo(-15, -28);
      ctx.moveTo(8.4, -17);
      ctx.lineTo(5, -29);
      ctx.moveTo(-17, -14);
      ctx.quadraticCurveTo(-5, -18.6, 8.4, -17);
      g.stroke('#A79C8D', 2.4);
    },
  },
  bow: {
    top: -20,
    draw(g) {
      const { ctx } = g;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-10, -19);
        ctx.quadraticCurveTo(-10 + s * 8, -31, -10 + s * 13, -26);
        ctx.quadraticCurveTo(-10 + s * 15, -18, -10 + s * 11, -14);
        ctx.quadraticCurveTo(-10 + s * 6, -13, -10, -19);
        g.shape('#FF6FA5', '#A93268', 2.2);
      }
      g.oval(-10, -19.4, 3.4, 3.4);
      g.shape('#FFB3CF', '#A93268', 1.8);
    },
  },
  pirate: {
    top: -31,
    draw(g) {
      const { ctx } = g;
      ctx.beginPath();
      ctx.moveTo(-25, -10);
      ctx.quadraticCurveTo(-19, -33, -5, -33);
      ctx.quadraticCurveTo(8, -33, 16, -17);
      ctx.quadraticCurveTo(-4, -20, -25, -10);
      g.shape('#34303F', '#15131C', 2.6);
      ctx.beginPath();
      ctx.moveTo(-23, -12.4);
      ctx.quadraticCurveTo(-5, -21.6, 14, -18.4);
      g.stroke('#E9B84A', 2.4);
      // an orange on the front, not a skull
      g.oval(-4.6, -25.6, 4, 4);
      g.shape('#FF9A2E', '#FFF3D8', 1.2);
      ctx.beginPath();
      ctx.moveTo(-4.6, -29.4);
      ctx.lineTo(-1.6, -31);
      g.stroke('#6CC24A', 1.8);
    },
  },
  wizard: {
    top: -20,
    side: true,
    draw(g) {
      const { ctx } = g;
      ctx.beginPath();
      ctx.moveTo(-17, -14);
      ctx.quadraticCurveTo(-13, -36, -19, -50);
      ctx.quadraticCurveTo(-2, -42, 7, -17);
      ctx.closePath();
      g.shape('#3E3A8C', '#1E1B52', 2.6);
      for (const [x, y, r] of [[-9, -24, 4], [-1, -21, 2.6], [-12, -36, 3]]) {
        g.sparkle(x, y, r);
        g.fill('#FFE27A');
      }
      ctx.beginPath();
      ctx.moveTo(-24, -9);
      ctx.quadraticCurveTo(-6, -19.5, 16, -15);
      g.stroke('#1E1B52', 6.4);
      g.stroke('#5A55BC', 3.4);
    },
  },
  crown: {
    top: -28,
    draw(g) {
      const { ctx } = g;
      poly(ctx, [[-17, -13], [-20, -30], [-12, -23], [-6, -35], [1, -24], [10, -32], [8, -16]]);
      ctx.fillStyle = g.grad(0, -34, 0, -13, [[0, '#FFE98F'], [1, '#EFAE2C']]);
      ctx.fill();
      g.stroke('#A2690F', 2.4);
      for (const [x, y, c] of [[-10.6, -17.4, '#E2463B'], [-3.6, -18.6, '#2F86E0'], [3.6, -19, '#4DAF4A']]) {
        g.oval(x, y, 2, 2);
        g.shape(c, '#A2690F', 1);
      }
    },
  },
};

export function orange(g, x, y, r, leaf = true) {
  const { ctx } = g;
  g.oval(x, y, r, r * 0.94);
  ctx.fillStyle = g.grad(x - r * 0.4, y - r, x + r * 0.3, y + r, [[0, '#FFC04D'], [0.5, '#FF9426'], [1, '#E8720C']]);
  ctx.fill();
  g.stroke('#A44A08', 2);
  g.oval(x - r * 0.38, y - r * 0.4, r * 0.24, r * 0.16, -0.6);
  g.fill('#FFF1CF', 0.9);
  if (!leaf) return;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.86);
  ctx.quadraticCurveTo(x + r * 0.3, y - r * 1.7, x + r * 1.1, y - r * 1.3);
  ctx.quadraticCurveTo(x + r * 0.7, y - r * 0.8, x, y - r * 0.86);
  g.shape('#62B846', '#2F7A2B', 1.4);
}

/** A little stack of oranges, one for each that is left. It wobbles as the capybara moves. */
function snacks(g, rig) {
  const n = g.oranges;
  if (!n) return;
  const { ctx } = g;
  const hat = HATS[g.hat] ?? HATS.none;
  const sway = rig.cloth.swing * 0.35 + Math.sin(g.time * 3) * 0.02;
  ctx.save();
  ctx.translate(hat.side ? 4 : -4.6, hat.top);
  for (let i = 0; i < n; i++) {
    const r = 7.6 - i * 0.7;
    ctx.rotate(sway);
    ctx.translate(0, -r * 0.94);
    orange(g, 0, 0, r, i === n - 1);
    ctx.translate(0, -r * 0.72);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- weapons

function noodle(g, reach) {
  const { ctx } = g;
  const [c, light, dark, line] = dye(g);
  const bend = Math.sin(g.time * 7) * 1.2;
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.quadraticCurveTo(reach * 0.5, -3 - bend, reach - 5, bend);
  };
  path();
  g.stroke(line, 13.4);
  ctx.strokeStyle = g.colour === 'rainbow' ? g.grad(-9, 0, reach, 0, RAINBOW.map((r, i) => [i / 5, r])) : g.ink(c);
  ctx.lineWidth = 9.8;
  ctx.stroke();
  ctx.save();
  ctx.translate(0, -2.4);
  path();
  ctx.strokeStyle = g.ink(light, 0.85);
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
  // the hole in the end
  g.oval(reach - 3.4, bend, 3.4, 5.2);
  g.shape(light, line, 1.4);
  g.oval(reach - 2.8, bend, 1.5, 2.4);
  g.fill(dark);
}

function pillow(g, reach) {
  const { ctx } = g;
  const [c, , , line] = dye(g);
  const x = 2;
  const w = reach - 2;
  const h = 15;
  ctx.beginPath();
  ctx.moveTo(x - 3, -h - 1);
  ctx.quadraticCurveTo(x + w * 0.5, -h + 5, x + w, -h - 2);
  ctx.quadraticCurveTo(x + w - 6, 0, x + w, h + 2);
  ctx.quadraticCurveTo(x + w * 0.5, h - 4, x - 3, h + 1);
  ctx.quadraticCurveTo(x + 5, 0, x - 3, -h - 1);
  ctx.closePath();
  ctx.fillStyle = g.grad(0, -h, 0, h, [[0, '#FFFFFF'], [0.6, '#FBF3E4'], [1, '#DECDB2']]);
  ctx.fill();
  if (g.charge) {
    ctx.fillStyle = g.grad(0, 0, reach, 0, [[0, '#FFD450', 0], [1, '#FFB52E', 0.85 * g.charge]]);
    ctx.fill();
  }
  g.stroke('#8F7B60', 2.8);
  ctx.save();
  ctx.clip();
  for (const y of [-6.4, 6.4]) {
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.quadraticCurveTo(x + w * 0.5, y * 0.7, x + w + 2, y);
    ctx.strokeStyle = g.colour === 'rainbow' ? g.grad(0, 0, reach, 0, RAINBOW.map((r, i) => [i / 5, r])) : g.ink(c, 0.85);
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x + 6, -h + 5);
  ctx.quadraticCurveTo(x + 9, -h + 8, x + 8, -h + 11);
  ctx.moveTo(x + w - 9, h - 5);
  ctx.quadraticCurveTo(x + w - 11, h - 8, x + w - 10, h - 11);
  g.stroke('#A08B6E', 1.4, 0.8);
  if (g.charge === 1) {
    for (let i = 0; i < 3; i++) {
      const t = (g.time * 1.6 + i / 3) % 1;
      g.sparkle(reach * (0.35 + 0.3 * i), -h * (0.4 + t), 5 * Math.sin(t * Math.PI));
      g.stroke(line, 1.2, 0.5);
      g.fill('#FFF3B0');
    }
  }
}

const wear = {
  behindBody() {},
  overBody() {},
  behindHead() {},
  face() {},
  headgear() {},
  overHead(g, rig) {
    askew(g, rig, () => {
      (HATS[g.hat] ?? HATS.none).draw(g);
      snacks(g, rig);
    });
  },
  front() {},
};

export const NOODLE = {
  ...wear,
  // head carried high, chest up, legs close together
  build: { headX: 27.6, headY: -54.5, headRot: -0.05, headDrop: 28, pitch: -0.1, rise: -1, stance: 0, scruff: 1 },
  weaponLength: 52, weaponGirth: 6, weaponHead: { back: 0, r: 5 }, smear: '#BFE2FF', dropped: { x: 26, y: 18, angle: 0.09 },
  front: scarf,
  weapon: noodle,
};
export const PILLOW = {
  ...wear,
  // lower, legs spread, head thrust forward
  build: { headX: 25.9, headY: -48.8, headRot: 0.06, headDrop: 23, pitch: 0.05, rise: 3, stance: 6.5, scruff: 1.25, glare: 0.12 },
  weaponLength: 46, weaponGirth: 11, weaponHead: { back: 12, r: 16 }, smear: STYLE.flash, dropped: { x: 27, y: 18, angle: 0.09 },
  headgear(g, rig) {
    askew(g, rig, () => headband(g, rig));
  },
  weapon: pillow,
};
