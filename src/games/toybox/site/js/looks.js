/**
 * The looks a pupil can win: hats for the whole crew and paint for the blocks. Each costs bolts and one right answer.
 * Hats are drawn here, block paint is read by crew/scene.js. `now.hat` and `now.paint` are the ones in use.
 */
import { chain, translation, scaling, rotationX, rotationY, rotationZ } from './crew/matrix.js';

export const now = { hat: 'hard', paint: 'plain' };

const at = (head, x, y, z, ...more) => chain(head, translation(x, y, z), ...more);
const brim = (p, s, head, colour, wide = 0.2) => p.add(s.disc, at(head, 0, 0.07, 0, scaling(wide, 0.02, wide)), colour);
const cap = (p, s, head, colour, tall = 0.12) => p.add(s.dome, at(head, 0, 0.065, -0.005, scaling(0.158, tall, 0.158)), colour);
/** A point: two cones, one on the other. */
const point = (p, s, head, colour, wide, tall) => {
  p.add(s.cone, at(head, 0, 0.08, 0, scaling(wide, tall * 0.68, wide)), colour);
  p.add(s.cone, at(head, 0, 0.08 + tall * 0.68, 0, scaling(wide * 0.32, tall * 0.32, wide * 0.32)), colour);
};

const DRAW = {
  propeller(p, s, head, b, t) {
    cap(p, s, head, '#5d9cec');
    p.add(s.ball, at(head, 0, 0.09, 0.03, scaling(0.158, 0.06, 0.16)), '#f2c14e', false);
    p.add(s.pill, at(head, 0, 0.18, 0, scaling(0.02, 0.08, 0.02)), '#2b2433', false);
    p.add(s.cube, at(head, 0, 0.255, 0, rotationY(t * 14), scaling(0.36, 0.015, 0.06)), '#f78154');
  },
  crown(p, s, head) {
    p.add(s.disc, at(head, 0, 0.11, 0, scaling(0.15, 0.09, 0.15)), '#f6c445');
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      p.add(s.cone, at(head, Math.sin(a) * 0.125, 0.14, Math.cos(a) * 0.125, scaling(0.035, 0.1, 0.035)), '#f6c445');
      p.add(s.ball, at(head, Math.sin(a) * 0.15, 0.115, Math.cos(a) * 0.15, scaling(0.02)), i % 2 ? '#b4436c' : '#5d9cec', false);
    }
  },
  party(p, s, head) {
    point(p, s, head, '#f27bb0', 0.13, 0.3);
    p.add(s.ball, at(head, 0, 0.39, 0, scaling(0.04)), '#f2c14e');
    p.add(s.disc, at(head, 0, 0.15, 0, scaling(0.112, 0.03, 0.112)), '#5d9cec', false);
  },
  chef(p, s, head) {
    p.add(s.disc, at(head, 0, 0.14, 0, scaling(0.135, 0.14, 0.135)), '#fbf8f2');
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      p.add(s.ball, at(head, Math.sin(a) * 0.09, 0.24, Math.cos(a) * 0.09, scaling(0.09)), '#fbf8f2');
    }
  },
  cowboy(p, s, head) {
    p.add(s.disc, at(head, 0, 0.08, 0, scaling(0.27, 0.022, 0.2)), '#a8703f');
    p.add(s.pill, at(head, 0, 0.05, 0, scaling(0.25, 0.2, 0.22)), '#a8703f');
    p.add(s.disc, at(head, 0, 0.105, 0, scaling(0.13, 0.03, 0.116)), '#5a3a22', false);
  },
  wizard(p, s, head) {
    brim(p, s, head, '#5b48a8', 0.24);
    point(p, s, head, '#5b48a8', 0.15, 0.36);
    p.add(s.disc, at(head, 0, 0.11, 0, scaling(0.146, 0.035, 0.146)), '#f2c14e', false);
    p.add(s.ball, at(head, 0.05, 0.22, 0.08, scaling(0.02)), '#f2c14e', false);
    p.add(s.ball, at(head, -0.04, 0.29, 0.05, scaling(0.014)), '#f2c14e', false);
  },
  bunny(p, s, head) {
    for (const side of [-1, 1]) {
      const ear = at(head, side * 0.07, 0.1, 0, rotationZ(-side * 0.18));
      p.add(s.pill, chain(ear, scaling(0.075, 0.32, 0.05)), '#fbf8f2');
      p.add(s.pill, chain(ear, translation(0, 0.04, 0.018), scaling(0.04, 0.23, 0.03)), '#f7b6c8', false);
    }
  },
  cat(p, s, head) {
    cap(p, s, head, '#6b5d7a', 0.095);
    for (const side of [-1, 1]) {
      p.add(s.cone, at(head, side * 0.095, 0.115, 0, rotationZ(-side * 0.25), scaling(0.058, 0.13, 0.04)), '#6b5d7a');
      p.add(s.cone, at(head, side * 0.095, 0.12, 0.02, rotationZ(-side * 0.25), scaling(0.034, 0.085, 0.028)), '#f7b6c8', false);
    }
  },
  tophat(p, s, head) {
    brim(p, s, head, '#2b2433', 0.21);
    p.add(s.disc, at(head, 0, 0.2, 0, scaling(0.132, 0.26, 0.132)), '#2b2433');
    p.add(s.disc, at(head, 0, 0.11, 0, scaling(0.137, 0.05, 0.137)), '#b4436c', false);
  },
  flower(p, s, head) {
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7;
      const c = at(head, Math.sin(a) * 0.13, 0.1, Math.cos(a) * 0.13);
      p.add(s.ball, chain(c, scaling(0.055, 0.045, 0.055)), ['#f27bb0', '#f2c14e', '#ffffff'][i % 3]);
      p.add(s.ball, chain(c, translation(0, 0.035, 0), scaling(0.02)), '#f78154', false);
    }
  },
  alien(p, s, head, b, t) {
    cap(p, s, head, '#7cc96b');
    for (const side of [-1, 1]) {
      const stalk = at(head, side * 0.06, 0.16, 0, rotationZ(-side * 0.35 + Math.sin(t * 5 + side) * 0.08));
      p.add(s.pill, chain(stalk, scaling(0.018, 0.2, 0.018)), '#7cc96b');
      p.add(s.ball, chain(stalk, translation(0, 0.21, 0), scaling(0.045)), '#f2c14e');
    }
  },
  santa(p, s, head) {
    p.add(s.disc, at(head, 0, 0.09, 0, scaling(0.165, 0.06, 0.165)), '#fbf8f2');
    p.add(s.cone, at(head, 0, 0.11, 0, scaling(0.145, 0.17, 0.145)), '#d8433f');
    p.add(s.cone, at(head, 0.02, 0.26, 0, rotationZ(-0.9), scaling(0.06, 0.15, 0.06)), '#d8433f');
    p.add(s.ball, at(head, 0.16, 0.34, 0, scaling(0.05)), '#fbf8f2');
  },
  frog(p, s, head) {
    cap(p, s, head, '#6fc15a');
    for (const side of [-1, 1]) {
      p.add(s.ball, at(head, side * 0.085, 0.175, 0.05, scaling(0.055)), '#6fc15a');
      p.add(s.ball, at(head, side * 0.085, 0.185, 0.085, scaling(0.036)), '#fbf8f2', false);
      p.add(s.ball, at(head, side * 0.085, 0.185, 0.115, scaling(0.016)), '#2b2433', false);
    }
  },
  unicorn(p, s, head) {
    cap(p, s, head, '#fbf8f2', 0.1);
    p.add(s.cone, at(head, 0, 0.12, 0.09, rotationX(0.5), scaling(0.04, 0.24, 0.04)), '#f6c445');
    ['#f27bb0', '#f2c14e', '#5d9cec', '#8a6fc2'].forEach((c, i) =>
      p.add(s.ball, at(head, 0, 0.17 - i * 0.045, -0.06 - i * 0.045, scaling(0.055)), c));
  },
};

/** Draws the crew's hat; false for the plain hard hat, which crew/builder-art.js draws itself. */
export function drawHat(p, s, head, b, time) {
  const draw = DRAW[now.hat];
  if (!draw) return false;
  draw(p, s, head, b, time);
  return true;
}

/** Paint for the blocks: colours picked in turn, and the lighter panels. */
export const PAINTS = {
  candy: { colours: ['#f27bb0', '#fbb6d3', '#c98bdb'], trim: '#fff3f8' },
  watermelon: { colours: ['#e8545c', '#58b368', '#e8545c'], trim: '#fff1e0' },
  ice: { colours: ['#a9dcf5', '#c9ebfa', '#8cc9ec'], trim: '#ffffff' },
  chocolate: { colours: ['#6b4128', '#7d4e31', '#5a3520'], trim: '#e9c79a' },
  gold: { colours: ['#f6c445', '#eab22e', '#ffd86b'], trim: '#fff3c4' },
  neon: { colours: ['#39e6b0', '#ff5fa8', '#ffe44d', '#5fa8ff'], trim: '#2b2433' },
  lava: { colours: ['#3a2c33', '#4a3238', '#33262e'], trim: '#ff7a33' },
  jungle: { colours: ['#4d9078', '#6fae5a', '#3d7a4f'], trim: '#f2c14e' },
  galaxy: { colours: ['#3b3478', '#54439c', '#2c2860'], trim: '#c9a8ff' },
  rainbow: { colours: ['#e8545c', '#f78154', '#f2c14e', '#6fc15a', '#5d9cec', '#8a6fc2'], trim: '#ffffff' },
};

/** Every look, cheapest first in each list: 24 to win. */
export const LOOKS = [
  { id: 'propeller', kind: 'hat', name: 'Propeller cap', bolts: 30 },
  { id: 'flower', kind: 'hat', name: 'Flower crown', bolts: 30 },
  { id: 'party', kind: 'hat', name: 'Party hat', bolts: 45 },
  { id: 'chef', kind: 'hat', name: 'Chef hat', bolts: 60 },
  { id: 'bunny', kind: 'hat', name: 'Bunny ears', bolts: 75 },
  { id: 'cat', kind: 'hat', name: 'Cat ears', bolts: 90 },
  { id: 'cowboy', kind: 'hat', name: 'Cowboy hat', bolts: 105 },
  { id: 'frog', kind: 'hat', name: 'Frog hat', bolts: 120 },
  { id: 'santa', kind: 'hat', name: 'Santa hat', bolts: 135 },
  { id: 'tophat', kind: 'hat', name: 'Top hat', bolts: 150 },
  { id: 'wizard', kind: 'hat', name: 'Wizard hat', bolts: 170 },
  { id: 'alien', kind: 'hat', name: 'Alien bobbles', bolts: 190 },
  { id: 'unicorn', kind: 'hat', name: 'Unicorn horn', bolts: 220 },
  { id: 'crown', kind: 'hat', name: 'Gold crown', bolts: 260 },
  { id: 'candy', kind: 'paint', name: 'Candy blocks', bolts: 30 },
  { id: 'watermelon', kind: 'paint', name: 'Watermelon blocks', bolts: 45 },
  { id: 'ice', kind: 'paint', name: 'Ice blocks', bolts: 60 },
  { id: 'chocolate', kind: 'paint', name: 'Chocolate blocks', bolts: 80 },
  { id: 'jungle', kind: 'paint', name: 'Jungle blocks', bolts: 100 },
  { id: 'neon', kind: 'paint', name: 'Neon blocks', bolts: 125 },
  { id: 'lava', kind: 'paint', name: 'Lava blocks', bolts: 150 },
  { id: 'galaxy', kind: 'paint', name: 'Galaxy blocks', bolts: 180 },
  { id: 'rainbow', kind: 'paint', name: 'Rainbow blocks', bolts: 210 },
  { id: 'gold', kind: 'paint', name: 'Gold blocks', bolts: 260 },
];
