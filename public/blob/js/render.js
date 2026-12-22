'use strict';
/**
 * Blob Knight: draws one moment of a floor on the canvas. Pictures come from `art` (app.js loads them); until one is there,
 * or if it is missing, a simple shape is drawn, so the game never waits for a picture. Nothing here changes the game.
 */
class Stage {
  constructor(canvas, art) { this.c = canvas; this.g = canvas.getContext('2d'); this.art = art; this.cam = { x: BK.W / 2, y: BK.H / 2 }; this.t = 0; this.size(); addEventListener('resize', () => this.size()); }

  size() {
    const w = innerWidth, h = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    this.vw = w; this.vh = h; this.dpr = w * h * dpr * dpr > 3.4e6 ? Math.min(dpr, 1.35) : dpr;
    this.c.width = Math.round(w * this.dpr); this.c.height = Math.round(h * this.dpr);
    // Fill the window with floor, close enough to see everyone's faces; on a narrow screen show at least 500 across.
    this.k = Math.min(Math.max(w / BK.W, h / BK.H, h / (h < 500 ? 380 : 540)), w / 500);
  }
  /** Straight to the pupil's blob (a new floor). */
  jump(a) { this.cam = { x: a.p.x, y: a.p.y }; }
  follow(a, dt) {
    const w = this.vw / this.k, h = this.vh / this.k, p = a.p, to = { x: p.x, y: p.y };
    if (a.boss && !a.boss.gone) { to.x = p.x * 0.72 + a.boss.x * 0.28; to.y = p.y * 0.72 + a.boss.y * 0.28; }
    const s = Math.min(1, dt * 6); this.cam.x += (to.x - this.cam.x) * s; this.cam.y += (to.y - this.cam.y) * s;
    const fit = (v, view, all) => (view >= all ? all / 2 : Math.max(view / 2, Math.min(all - view / 2, v)));
    this.left = fit(this.cam.x, w, BK.W) - w / 2; this.top = fit(this.cam.y, h, BK.H) - h / 2;
  }
  /** A place on the page as a place on the floor (for aiming with the mouse). */
  toFloor(x, y) { return { x: x / this.k + this.left, y: y / this.k + this.top }; }

  paint(a, dt = 1 / 60) {
    const g = this.g, k = this.k * this.dpr;
    this.t += dt; this.follow(a, dt);
    const sh = a.shake > 0 ? Math.min(7, a.shake * 26) : 0, sx = (Math.random() - 0.5) * sh, sy = (Math.random() - 0.5) * sh;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = a.depth.dark; g.fillRect(0, 0, this.c.width, this.c.height);
    g.setTransform(k, 0, 0, k, (-this.left + sx) * k, (-this.top + sy) * k);
    this.ground(a);
    for (const q of a.pools) this.pool(q);
    for (const z of a.zones) this.zone(z);
    for (const b of a.beams) if (!b.live) this.sight(b);
    for (const f of a.fx) if (f.kind === 'land') this.land(f);
    for (const l of a.lamps) this.lamp(l);
    // Back to front, so nearer things cover the ones behind.
    const all = [...a.blocks.map((o) => ['block', o]), ...a.crates.map((o) => ['crate', o]), ...a.loot.map((o) => ['loot', o]), ...a.helpers.map((o) => ['helper', o]), ...a.foes.map((o) => ['foe', o]), ['me', a.p]];
    all.sort((x, y) => x[1].y - y[1].y);
    for (const [kind, o] of all) this[kind](o, a);
    for (const r of a.rings) this.ring(r);
    for (const b of a.beams) if (b.live) this.beam(b);
    for (const s of a.shots) this.shot(s);
    for (const o of a.orbs || []) { this.glow(o.x, o.y, 22, '#6fd0ff', 0.5); this.item('orbs', o.x, o.y, 26, this.t * 5) || this.dot(o.x, o.y, 10, '#8fe0ff'); }
    for (const f of a.fx) this.effect(f);
    this.arrows(a);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  // -------------------------------------------------------------- helpers

  dot(x, y, r, fill, line = '#2b2140', w = 2.5) { const g = this.g; g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } }
  glow(x, y, r, colour, alpha = 0.6) { const g = this.g, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, colour); q.addColorStop(1, `${colour}00`); g.globalAlpha = alpha; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; }
  shadow(x, y, r) { const g = this.g; g.fillStyle = '#12081e55'; g.beginPath(); g.ellipse(x, y, r, r * 0.42, 0, 0, TAU); g.fill(); }
  /** A picture standing on (x, y), `h` tall. Returns false if there is no picture. */
  stand(key, x, y, h, o = {}) {
    const im = this.art[key]; if (!im) return false;
    const g = this.g, w = (im.width / im.height) * h;
    g.save(); g.translate(x, y); if (o.turn) g.rotate(o.turn); g.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1);
    if (o.alpha !== undefined) g.globalAlpha = o.alpha;
    if (o.white) g.filter = 'brightness(1.9) saturate(.6)';
    g.drawImage(im, -w / 2, -h, w, h); g.restore();
    return true;
  }
  /** An item's picture centred on (x, y), fitted in a square. */
  item(key, x, y, size, turnBy = 0, flip = false) { const im = this.art[`item-${key}`]; if (!im) return false; const g = this.g, s = size / Math.max(im.width, im.height); g.save(); g.translate(x, y); g.rotate(turnBy); if (flip) g.scale(1, -1); g.drawImage(im, (-im.width * s) / 2, (-im.height * s) / 2, im.width * s, im.height * s); g.restore(); return true; }

  // -------------------------------------------------------------- the floor

  ground(a) {
    const g = this.g, im = this.art[`floor-${a.floor.depth + 1}`];
    if (im) { g.drawImage(im, 0, 0, BK.W, BK.H); return; }
    g.fillStyle = a.depth.colour; g.fillRect(0, 0, BK.W, BK.H);
    g.fillStyle = '#ffffff12'; for (let x = 0; x < 15; x++) for (let y = 0; y < 10; y++) if ((x + y) % 2) g.fillRect(x * 64, y * 64, 64, 64);
    g.strokeStyle = a.depth.dark; g.lineWidth = BK.EDGE * 1.4; g.strokeRect(0, 0, BK.W, BK.H);
  }
  pool(q) {
    const g = this.g, fade = q.for === Infinity ? 1 : Math.min(1, q.for / 0.6, (q.of - q.for) / 0.25 + 0.2);
    const [fill, line] = { ice: ['#c9f1ffaa', '#ffffffcc'], goo: ['#86c832c0', '#c9ef6bcc'], ink: ['#27365fc0', '#6b86d2cc'], silk: ['#f3f1ffa6', '#ffffffd0'], honey: ['#ffb82acc', '#ffe28acc'], slime: ['#8de23ab8', '#d2ff92cc'], fire: ['#ff7a2ab8', '#ffd35acc'], pads: ['#ffe66a77', '#fff6b8ee'] }[q.kind] || ['#ffffff55', '#ffffff99'];
    g.globalAlpha = Math.max(0, fade); g.beginPath();
    for (let i = 0; i <= 24; i++) { const an = (i / 24) * TAU, r = q.r * (1 + 0.07 * Math.sin(an * 5 + q.x) + 0.02 * Math.sin(this.t * 2 + an * 3)); g.lineTo(q.x + Math.cos(an) * r, q.y + Math.sin(an) * r * 0.86); }
    g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = 3; g.stroke();
    if (q.kind === 'pads') { g.fillStyle = '#fff6b8'; g.font = '700 30px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('»', q.x, q.y + 10 + Math.sin(this.t * 5) * 3); }
    if (q.kind === 'fire' || q.kind === 'slime' || q.kind === 'honey') for (let i = 0; i < 3; i++) { const u = (this.t * 0.8 + i / 3 + q.x) % 1; this.dot(q.x + Math.sin(i * 2.4 + q.y) * q.r * 0.5, q.y + Math.cos(i * 2.4) * q.r * 0.35 - u * 14, 4 * (1 - u), line, null); }
    g.globalAlpha = 1;
  }
  /** A warning: the shape shows where, the filling shows when. */
  zone(z) {
    const g = this.g, u = 1 - z.for / z.of, colour = z.mine ? '#ffd24a' : z.colour || '#ff5d3c', pulse = 0.25 + 0.12 * Math.sin(this.t * 14);
    if (z.w) {
      g.globalAlpha = pulse + u * 0.22; g.fillStyle = colour; g.fillRect(z.x - z.w / 2, z.y - z.h / 2, z.w, z.h);
      g.globalAlpha = 0.9; g.strokeStyle = '#fff3d0'; g.lineWidth = 3; g.strokeRect(z.x - z.w / 2, z.y - z.h / 2, z.w, z.h);
      g.globalAlpha = 0.45; if (z.look === 'tile') { const s = u; g.fillStyle = '#fff'; g.fillRect(z.x - (z.w * s) / 2, z.y - (z.h * s) / 2, z.w * s, z.h * s); } g.globalAlpha = 1; return;
    }
    if (z.mark) { g.save(); g.translate(z.x, z.y); g.rotate(this.t * 3); g.strokeStyle = '#ffa52e'; g.lineWidth = 5; g.setLineDash([16, 11]); g.beginPath(); g.arc(0, 0, z.r * (1.4 - u * 0.4), 0, TAU); g.stroke(); g.restore(); return; }
    g.globalAlpha = pulse; this.dot(z.x, z.y, z.r, colour, null); g.globalAlpha = 0.5; this.dot(z.x, z.y, z.r * u, colour, null); g.globalAlpha = 1; this.dot(z.x, z.y, z.r, null, '#fff3d0', 3);
    if (z.look === 'rain') { const h = (1 - u) * 420; if (u > 0.35) { this.glow(z.x, z.y - h, 30, '#ffb347', 0.8); this.dot(z.x, z.y - h, 13, '#ff8a3a'); } }
    if (z.look === 'bomb') { const x = z.from.x + (z.x - z.from.x) * Math.min(1, u * 1.6), y = z.from.y + (z.y - z.from.y) * Math.min(1, u * 1.6) - Math.sin(Math.min(1, u * 1.6) * Math.PI) * 70; this.item('bomb', x, y, 42, u * 5) || this.dot(x, y, 14, '#2b2b3a'); }
    if (z.look === 'wiggle' && u > 0.75) this.stand('foe-tentacle', z.x, z.y + 20, 30 + (u - 0.75) * 320);
    if (z.look === 'vent') { g.globalAlpha = 0.6; for (let i = 0; i < 3; i++) { const v = (this.t * 1.4 + i / 3) % 1; this.dot(z.x + Math.sin(i * 9) * 14, z.y - v * 34, 9 * (1 - v), '#ffd9a0', null); } g.globalAlpha = 1; }
  }
  land(f) { const g = this.g, u = f.for / f.of; g.globalAlpha = u; if (f.w) { g.fillStyle = f.look === 'tile' ? '#ffffff' : f.colour; g.fillRect(f.x - f.w / 2, f.y - f.h / 2, f.w, f.h); } else { this.dot(f.x, f.y, f.r, f.look === 'bolt' ? '#fff7b0' : f.colour, '#fff', 4); if (f.look === 'bolt') { g.strokeStyle = '#ffe34d'; g.lineWidth = 9; g.beginPath(); g.moveTo(f.x + 22, f.y - 460); for (let i = 1; i <= 6; i++) g.lineTo(f.x + (i % 2 ? -14 : 14) * (1 - i / 6), f.y - 460 + (i * 460) / 6); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); } if (f.look === 'wiggle') this.stand('foe-tentacle', f.x, f.y + 20, 120 * u); } g.globalAlpha = 1; }
  lamp(l) {
    const g = this.g; this.shadow(l.x, l.y + 4, 20);
    if (l.lit < 1) { g.strokeStyle = '#ffffff66'; g.lineWidth = 3; g.setLineDash([9, 9]); g.beginPath(); g.arc(l.x, l.y, 66, 0, TAU); g.stroke(); g.setLineDash([]); g.strokeStyle = '#ffe07a'; g.lineWidth = 8; g.beginPath(); g.arc(l.x, l.y, 66, -Math.PI / 2, -Math.PI / 2 + l.lit * TAU); g.stroke(); } else this.glow(l.x, l.y - 34, 120 + Math.sin(this.t * 4) * 6, '#ffd76a', 0.55);
    g.fillStyle = '#5a4632'; g.strokeStyle = '#2b2140'; g.lineWidth = 3; g.beginPath(); g.roundRect(l.x - 5, l.y - 34, 10, 38, 4); g.fill(); g.stroke();
    g.fillStyle = l.lit >= 1 ? '#ffe98f' : '#8b93a8'; g.beginPath(); g.roundRect(l.x - 14, l.y - 60, 28, 32, 9); g.fill(); g.stroke(); if (l.lit > 0) this.dot(l.x, l.y - 43, 4 + l.lit * 6, '#ff9a3a', null);
  }
  block(b, a) { this.shadow(b.x, b.y + b.r * 0.72, b.r * 1.1); if (!this.stand(`block-${a.depth.block}`, b.x, b.y + b.r * 1.02, b.r * 2.3)) { this.dot(b.x, b.y, b.r, a.depth.dark, '#0006', 4); this.dot(b.x - b.r * 0.2, b.y - b.r * 0.25, b.r * 0.55, `${a.depth.colour}aa`, null); } }
  crate(c) { this.shadow(c.x, c.y + 12, 19); if (c.hint) this.glow(c.x, c.y, 46, '#7fe8ff', 0.8); if (!this.stand('item-crate', c.x, c.y + 18, 42)) { const g = this.g; g.fillStyle = '#b77b3e'; g.strokeStyle = '#5a3416'; g.lineWidth = 3; g.fillRect(c.x - 16, c.y - 18, 32, 32); g.strokeRect(c.x - 16, c.y - 18, 32, 32); } if (c.gem) { const u = (this.t * 0.6 + c.x) % 1; if (u < 0.3) this.star(c.x + 9, c.y - 16, 7 * Math.sin((u / 0.3) * Math.PI), '#bff6ff'); } }
  star(x, y, r, colour) { const g = this.g; g.fillStyle = colour; g.beginPath(); for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU, q = i % 2 ? r * 0.35 : r; g.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q); } g.fill(); }
  loot(l) {
    const y = l.y - Math.abs(Math.sin(this.t * 4 + l.x)) * 5; if (l.for < 4 && Math.sin(this.t * 16) > 0.3) return;
    this.shadow(l.x, l.y + 7, 8);
    if (l.kind === 'coin') this.item('coin', l.x, y, 21) || this.dot(l.x, y, 8, '#ffd23e', '#a8690f');
    else if (l.kind === 'heart') { this.glow(l.x, y, 24, '#ff8fb0', 0.5); this.item('heart', l.x, y, 30) || this.dot(l.x, y, 11, '#ff5f86'); } else { this.glow(l.x, y, 40, '#7fe8ff', 0.8); const g = this.g; g.fillStyle = '#5fdcff'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(l.x, y - 15); g.lineTo(l.x + 13, y - 4); g.lineTo(l.x, y + 14); g.lineTo(l.x - 13, y - 4); g.closePath(); g.fill(); g.stroke(); }
  }
  helper(h) { this.shadow(h.x, h.y + 10, 18); this.item('turret', h.x, h.y - 6, 44, 0) || this.dot(h.x, h.y, 14, '#4d9be0'); if (h.for < 2 && Math.sin(this.t * 16) > 0) this.glow(h.x, h.y, 26, '#ffffff', 0.5); }

  // -------------------------------------------------------------- creatures and the blob

  foe(e, a) {
    const g = this.g;
    if (e.under) { if (e.ai === 'dig') { g.fillStyle = '#6b4a30'; g.beginPath(); g.ellipse(e.x, e.y + 6, 20 + Math.sin(this.t * 20) * 2, 10, 0, 0, TAU); g.fill(); } return; }
    const born = Math.max(0, e.born || 0), up = (e.lift || 0) * (e.jump ? 1 : 0), moving = e.moving > a.time - 0.1, beat = Math.sin(e.wob * (moving ? 11 : 3.4)), size = e.boss ? 3.05 : e.mini ? 3.1 : 3.3;
    let sy = 1 + beat * (moving ? 0.06 : 0.025), y = e.y + e.r * 0.9 - up - (moving ? Math.abs(beat) * 4 : 0);
    if (e.tell > 0) sy = 0.86 + Math.sin(this.t * 40) * 0.03; if (e.rushing > 0) sy = 0.9;
    const alpha = born > 0 ? 1 - born : e.fades ? 0.62 : 1;
    this.shadow(e.x, e.y + e.r * 0.85, e.r * (1 - up / 300));
    if (e.sparkly) this.glow(e.x, e.y, e.r * 2.5, BK.sparkly[e.sparkly].colour, 0.55 + Math.sin(this.t * 6) * 0.15);
    if (e.tell > 0 && !e.boss) this.glow(e.x, e.y, e.r * 2.2, '#ff5d3c', 0.5);
    if (e.rally > a.time) this.glow(e.x, e.y, e.r * 2, '#ffd44d', 0.5);
    const lean = (e.dizzy > 0 ? Math.sin(this.t * 9) * 0.13 : 0) + (e.rushing > 0 ? Math.cos(e.rushDir) * 0.2 : 0) - (e.flash > 0 ? Math.cos(e.hitDir || 0) * -0.14 : 0), key = e.looks || (e.boss ? e.kind : `foe-${e.kind}`);
    if (!this.stand(key, e.x, y, e.r * size, { flip: Math.cos(e.face || 0) < -0.1, sy, sx: 2 - sy, alpha, turn: lean, white: e.flash > 0 })) { this.dot(e.x, y - e.r, e.r, e.flash > 0 ? '#fff' : e.colour, '#2b2140', 3); this.eyes(e.x, y - e.r * 1.15, e.r, e.face || 0, true); }
    if (e.front && e.dizzy <= 0) { g.strokeStyle = '#e4efffcc'; g.lineWidth = 5; g.beginPath(); g.arc(e.x, e.y - 3, e.r + 9, e.face - e.front * 0.8, e.face + e.front * 0.8); g.stroke(); }
    if (e.guard > 0) { this.glow(e.x, e.y - e.r * 0.5, e.r * 2.1, '#9fd4ff', 0.5); this.dot(e.x, e.y - e.r * 0.6, e.r * 1.75, null, '#e8f6ff', 5); }
    if (e.shell > 0) { g.globalAlpha = 0.35; this.dot(e.x, e.y - e.r * 0.6, e.r * 1.7, '#6fe3ff', null); g.globalAlpha = 1; this.dot(e.x, e.y - e.r * 0.6, e.r * 1.7, null, '#dffaff', 3); }
    if (e.dizzy > 0) for (let i = 0; i < 3; i++) { const an = this.t * 5 + (i / 3) * TAU; this.star(e.x + Math.cos(an) * e.r * 0.9, y - e.r * size * 0.92 + Math.sin(an) * 6, e.boss ? 11 : 7, '#ffe14d'); }
    if (e.burn > 0) this.glow(e.x, e.y - e.r * 0.5, e.r * 1.6, '#ff8a2a', 0.5);
    if (!e.boss && e.hp < e.max && born <= 0) { const w = Math.max(28, e.r * 1.9), yy = y - e.r * size - 8; g.fillStyle = '#1b1029cc'; g.beginPath(); g.roundRect(e.x - w / 2 - 2, yy - 2, w + 4, 8, 4); g.fill(); g.fillStyle = e.mini ? '#ffb03c' : '#b77bff'; g.beginPath(); g.roundRect(e.x - w / 2, yy, (w * Math.max(0, e.hp)) / e.max, 4, 2); g.fill(); }
  }
  eyes(x, y, r, dir, cross) { const g = this.g; for (const s of [-1, 1]) { this.dot(x + s * r * 0.34 + Math.cos(dir) * r * 0.12, y, r * 0.24, '#fff', null); this.dot(x + s * r * 0.34 + Math.cos(dir) * r * 0.22, y + Math.sin(dir) * r * 0.08, r * 0.13, '#22172f', null); if (cross) { g.strokeStyle = '#22172f'; g.lineWidth = r * 0.13; g.beginPath(); g.moveTo(x + s * r * 0.62, y - r * 0.42); g.lineTo(x + s * r * 0.14, y - r * 0.24); g.stroke(); } } }

  me(p, a) {
    if (p.hp <= 0) return;
    const g = this.g, moving = Math.hypot(p.vx, p.vy) > 40, beat = Math.sin(this.t * (moving ? 13 : 3.6)), h = p.r * 3.5, hop = moving && p.dashing <= 0 ? Math.abs(beat) * 6 : 0;
    const sy = p.dashing > 0 ? 0.76 : 1 + beat * (moving ? 0.08 : 0.035), y = p.y + p.r * 0.95 - hop, left = Math.cos(p.dir) < -0.15;
    this.shadow(p.x, p.y + p.r * 0.9, p.r * 1.05);
    if (p.mega > 0) this.glow(p.x, p.y - 10, p.r * 3.4, '#ffd83d', 0.65 + Math.sin(this.t * 10) * 0.15);
    const blink = p.safe > 0 && p.safe < 5 && p.mega <= 0 && Math.sin(this.t * 34) > 0.35, behind = Math.sin(p.dir) < -0.25;
    if (behind) this.weapon(p, a);
    if (!this.stand(`hero-${p.hero}`, p.x, y, h, { flip: left, sy, sx: 2 - sy, alpha: blink ? 0.55 : 1, white: p.hurt > 0.2 })) { g.globalAlpha = blink ? 0.55 : 1; this.dot(p.x, y - p.r, p.r * 1.05, p.colour, '#1d2b52', 3); this.eyes(p.x, y - p.r, p.r, p.dir); g.globalAlpha = 1; }
    if (!behind) this.weapon(p, a);
  }
  /** The sword in front of the blob: resting to one side, or sweeping. Pictures stand upright, handle at the bottom. */
  weapon(p, a) {
    const w = a.melee, u = p.swing > 0 ? 1 - p.swing / (p.swingOf || 0.2) : -1, side = p.swings % 2 ? 1 : -1, arc = Math.min(w.arc, 3.1);
    const dir = u >= 0 ? p.dir + side * (-arc + 2 * arc * Math.min(1, u * 1.25)) : p.dir + (Math.cos(p.dir) < 0 ? 0.95 : -0.95), long = (w.reach * 0.86 + 8) * (p.r / 15) * (u >= 0 ? 1 : 0.8), off = p.r * (u >= 0 ? 0.7 : 0.95), im = this.art[`item-${a.kit.melee}`], g = this.g;
    const x = p.x + Math.cos(dir) * off, y = p.y - p.r * 0.35 + Math.sin(dir) * off;
    g.save(); g.translate(x, y); g.rotate(dir + Math.PI / 2 + (u < 0 ? 0 : 0));
    if (im) { const wd = (im.width / im.height) * long; g.drawImage(im, -wd / 2, -long, wd, long); } else { g.fillStyle = '#e8eefc'; g.strokeStyle = '#2b2140'; g.lineWidth = 2; g.beginPath(); g.roundRect(-4, -long, 8, long, 4); g.fill(); g.stroke(); }
    g.restore();
  }

  // -------------------------------------------------------------- shots and sparkle

  ring(r) { const g = this.g; g.globalAlpha = Math.min(1, (r.max - r.r) / 80); this.dot(r.x, r.y, r.r, null, `${r.colour || '#ffffff'}`, 13); this.dot(r.x, r.y, r.r, null, '#ffffffcc', 4); g.globalAlpha = 1; }
  sight(b) { const g = this.g, u = 1 - b.for / b.of; g.save(); g.translate(b.x, b.y); g.rotate(b.dir); g.globalAlpha = 0.18 + u * 0.3 + Math.sin(this.t * 20) * 0.05; g.fillStyle = b.colour; g.fillRect(0, -b.w / 2, b.len, b.w); g.globalAlpha = 0.85; g.strokeStyle = b.colour; g.lineWidth = 2; g.setLineDash([14, 9]); g.lineDashOffset = -this.t * 80; g.strokeRect(0, -b.w / 2, b.len, b.w); g.restore(); }
  beam(b) { const g = this.g; g.save(); g.translate(b.x, b.y); g.rotate(b.dir); g.globalAlpha = 0.55; g.fillStyle = b.colour; g.beginPath(); g.roundRect(0, -b.w * 0.8, b.len, b.w * 1.6, b.w * 0.8); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, -b.w * 0.32, b.len, b.w * 0.64, b.w * 0.3); g.fill(); g.restore(); }
  shot(s) {
    const g = this.g, an = Math.atan2(s.vy, s.vx), art = { boomerang: ['boomerang', 34, this.t * 16], disc: ['chakram', 38, this.t * 18], dart: ['stars', 24, this.t * 14], whirl: ['gravity', 48, this.t * 6], spear: ['spear', 60, an + Math.PI / 4], lightning: ['lspear', 60, an + Math.PI / 4] }[s.look];
    if (!s.mine) this.glow(s.x, s.y, s.r * 2.3, '#ff5d3c', 0.45); else this.glow(s.x, s.y, s.r * 2.2, '#bff0ff', 0.4);
    if (s.whirl) for (let i = 1; i < 4; i++) { g.globalAlpha = 0.3; this.dot(s.x, s.y, ((this.t * 60 + i * 55) % 165), null, '#b58cff', 3); g.globalAlpha = 1; }
    if (art && this.item(art[0], s.x, s.y, art[1], art[2])) return;
    g.save(); g.translate(s.x, s.y); g.rotate(an);
    const r = s.r, spin = this.t * 9, shape = (fill, points, inner = 0.45, line = '#2b2140') => { g.rotate(spin); g.fillStyle = fill; g.strokeStyle = line; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < points * 2; i++) { const q = (i / (points * 2)) * TAU, k = i % 2 ? r * inner : r * 1.25; g.lineTo(Math.cos(q) * k, Math.sin(q) * k); } g.closePath(); g.fill(); g.stroke(); };
    const oval = (fill, long, wide, line = '#2b2140') => { g.fillStyle = fill; g.strokeStyle = line; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, r * long, r * wide, 0, 0, TAU); g.fill(); g.stroke(); };
    switch (s.look) {
      case 'arrow': case 'firearrow': g.strokeStyle = '#6b4526'; g.lineWidth = 4; g.beginPath(); g.moveTo(-18, 0); g.lineTo(8, 0); g.stroke(); g.fillStyle = s.look === 'arrow' ? '#eef4ff' : '#ff8a2a'; g.beginPath(); g.moveTo(16, 0); g.lineTo(5, -7); g.lineTo(5, 7); g.fill(); break;
      case 'leaf': oval('#7fd43c', 1.4, 0.7); break; case 'cone': oval('#a06a35', 1.3, 0.9); break;
      case 'fire': case 'fireball': oval('#ff7a2a', 1.4, 1, '#c4381a'); this.dot(r * 0.2, 0, r * 0.55, '#ffe27a', null); break;
      case 'ice': case 'glass': shape(s.look === 'ice' ? '#bdeeff' : '#ffc4f1', 4, 0.5, '#4f86b8'); break;
      case 'star': case 'spark': shape('#ffe14d', 5, 0.5, '#a8690f'); break;
      case 'gear': case 'biggear': shape('#d99a4a', 8, 0.78, '#5a3416'); this.dot(0, 0, r * 0.35, '#5a3416', null); break;
      case 'mallow': g.fillStyle = '#fff6ea'; g.strokeStyle = '#b98a5c'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(-r, -r * 0.8, r * 2, r * 1.6, r * 0.6); g.fill(); g.stroke(); break;
      case 'feather': oval('#cdb3ff', 1.7, 0.55); break; case 'goo': oval('#a4e03c', 1.2, 1, '#4e7a16'); break; case 'ink': oval('#3a4a86', 1.2, 1); break;
      case 'book': g.rotate(spin * 0.4); g.fillStyle = '#d85a4a'; g.strokeStyle = '#2b2140'; g.lineWidth = 2; g.fillRect(-r, -r * 0.75, r * 2, r * 1.5); g.strokeRect(-r, -r * 0.75, r * 2, r * 1.5); g.fillStyle = '#fff4d8'; g.fillRect(-r * 0.7, -r * 0.5, r * 1.6, r * 0.3); break;
      case 'note': g.rotate(-an); g.fillStyle = '#e3d0ff'; g.strokeStyle = '#4b2f7a'; g.lineWidth = 3; g.font = `700 ${r * 3}px sans-serif`; g.textAlign = 'center'; g.strokeText('♪', 0, r); g.fillText('♪', 0, r); break;
      case 'echo': g.globalAlpha = 0.75; g.strokeStyle = '#7ff0e4'; g.lineWidth = 8; g.beginPath(); g.arc(-14, 0, 26, -0.9, 0.9); g.stroke(); break;
      case 'gloom': oval('#33405f', 1.3, 1.1, '#ff9a4a'); break; case 'silk': oval('#ffffff', 1, 1, '#9a94b8'); break;
      default: oval(s.mine ? '#8fe08a' : '#ff9a5c', 1, 1);
    }
    g.restore();
  }
  effect(f) {
    const g = this.g, u = f.for / f.of;
    if (f.kind === 'spark') { g.globalAlpha = u; this.dot(f.x, f.y, f.r * u, f.colour, null); } else if (f.kind === 'ghost') { g.globalAlpha = u * 0.4; this.dot(f.x, f.y - 6, f.r, f.colour, null); } else if (f.kind === 'ring') { g.globalAlpha = u; this.dot(f.x, f.y, f.r * (1 - u * 0.65), null, f.colour, 7 * u + 1); } else if (f.kind === 'puff') { g.globalAlpha = u * 0.8; for (let i = 0; i < 6; i++) this.dot(f.x + Math.cos(i * 1.05) * f.r * (1 - u), f.y + Math.sin(i * 1.05) * f.r * (1 - u), f.r * 0.45 * u, i % 2 ? '#fff' : f.colour, null); } else if (f.kind === 'slash') {
      g.globalAlpha = u * 0.9; g.save(); g.translate(f.x, f.y); g.rotate(f.dir); const arc = Math.min(f.arc, 3.13), q = g.createRadialGradient(0, 0, f.r * 0.35, 0, 0, f.r + 6); q.addColorStop(0, `${f.colour}00`); q.addColorStop(1, f.colour); g.fillStyle = q; g.beginPath(); g.arc(0, 0, f.r + 6, -arc, arc); g.arc(0, 0, f.r * 0.5, arc, -arc, true); g.fill(); g.restore();
    } else if (f.kind === 'words') { g.globalAlpha = Math.min(1, u * 2); g.font = `700 ${f.big ? 25 : 17}px Fredoka, sans-serif`; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#2b2140'; g.lineJoin = 'round'; g.strokeText(f.words, f.x, f.y); g.fillStyle = f.colour; g.fillText(f.words, f.x, f.y); } else if (f.kind === 'zap') { g.globalAlpha = u; for (const [w, c] of [[8, f.colour], [3, '#fff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(f.x, f.y); for (let i = 1; i < 5; i++) g.lineTo(f.x + ((f.x2 - f.x) * i) / 5 + Math.sin(i * 7 + f.x) * 11, f.y + ((f.y2 - f.y) * i) / 5 + Math.cos(i * 5 + f.y) * 11); g.lineTo(f.x2, f.y2); g.stroke(); } } else if (f.kind === 'rope' || f.kind === 'tongue') { g.globalAlpha = Math.min(1, u * 2); g.strokeStyle = '#2b2140'; g.lineCap = 'round'; g.lineWidth = f.kind === 'tongue' ? 30 : 8; g.beginPath(); g.moveTo(f.x, f.y - 6); g.lineTo(f.x2, f.y2 - 6); g.stroke(); g.strokeStyle = f.colour; g.lineWidth = f.kind === 'tongue' ? 24 : 4; g.stroke(); g.lineCap = 'butt'; } else if (f.kind === 'bubble') {
      // Happy again, off home in a bubble.
      const x = f.x + Math.sin(this.t * 3 + f.x) * 7, r = Math.max(22, f.r * 1.75), pop = Math.min(1, (f.of - f.for) * 5);
      g.globalAlpha = Math.min(1, u * 2.4); const key = f.who.startsWith('boss-') ? f.who : `foe-${f.who}`;
      if (!this.stand(key, x, f.y + r * 0.72, r * 1.5 * pop, { alpha: g.globalAlpha })) { this.dot(x, f.y, r * 0.55 * pop, f.colour); this.eyes(x, f.y - 3, r * 0.55, 0); }
      g.globalAlpha = Math.min(1, u * 2.4) * 0.3; this.dot(x, f.y, r * pop, '#c4f3ff', null); g.globalAlpha = Math.min(1, u * 2.4); this.dot(x, f.y, r * pop, null, '#ffffffdd', 3); g.fillStyle = '#ffffffcc'; g.beginPath(); g.ellipse(x - r * 0.42, f.y - r * 0.48, r * 0.2, r * 0.11, -0.7, 0, TAU); g.fill();
      g.font = `700 ${r * 0.8}px sans-serif`; g.textAlign = 'center'; g.fillStyle = '#ff6f94'; g.fillText('♥', x + r * 0.8, f.y - r * 0.75 - Math.sin(this.t * 6) * 3);
    }
    g.globalAlpha = 1;
  }
  /** Little arrows at the edge of the screen for anyone out of sight. */
  arrows(a) {
    const w = this.vw / this.k, h = this.vh / this.k, g = this.g, cx = this.left + w / 2, cy = this.top + h / 2, pad = 24;
    const show = [...a.foes.filter((e) => !e.under && !e.called).map((e) => [e, e.boss || e.mini ? '#ff6a3c' : e.kind === 'gilded_mimic' ? '#ffd23e' : '#c79cff']), ...a.lamps.filter((l) => l.lit < 1).map((l) => [l, '#ffe07a'])];
    for (const [e, colour] of show) {
      if (e.x > this.left - 6 && e.x < this.left + w + 6 && e.y > this.top - 6 && e.y < this.top + h + 6) continue;
      const an = Math.atan2(e.y - cy, e.x - cx), s = Math.min((w / 2 - pad) / Math.abs(Math.cos(an) || 1e-6), (h / 2 - pad) / Math.abs(Math.sin(an) || 1e-6));
      g.save(); g.translate(cx + Math.cos(an) * s, cy + Math.sin(an) * s); g.rotate(an); g.fillStyle = colour; g.strokeStyle = '#2b2140'; g.lineWidth = 3; g.beginPath(); g.moveTo(13, 0); g.lineTo(-8, -10); g.lineTo(-3, 0); g.lineTo(-8, 10); g.closePath(); g.stroke(); g.fill(); g.restore();
    }
  }
}
