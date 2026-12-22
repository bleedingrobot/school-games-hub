'use strict';
/**
 * Fists of Fluff: drawing one level on the canvas. Every toy is a painted picture (public/fluff/art, docs/FLUFF-ART-PLAN.md); if a
 * picture hasn't loaded, a simple toy is drawn in its colours instead, so the game always works.
 */
class PuppetStage {
  constructor(canvas, art) {
    this.canvas = canvas;
    this.c = canvas.getContext('2d');
    this.art = art;
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  }
  paint(g) {
    const c = this.c, canvas = this.canvas, cw = canvas.clientWidth, ch = canvas.clientHeight;
    const width = Math.max(620, Math.min(1650, (720 * cw) / Math.max(1, ch)));
    const dpr = Math.min(1.75, window.devicePixelRatio || 1), w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    c.setTransform(w / width, 0, 0, h / 720, 0, 0);
    const cam = (this.cam = FO.clamp(g.camera - width * 0.4, 0, FO.WORLD - width));
    this.width = width;
    c.save();
    if (g.shake > 0 && !this.calm.matches) c.translate(Math.sin(g.time * 124) * g.shake, Math.cos(g.time * 143) * g.shake * 0.46);
    this.place(g, cam, width);
    c.translate(-cam, 0);
    this.floorThings(g);
    const layer = [];
    for (const t of g.props) this.thing(t, g, layer);
    for (const d of g.drops) layer.push([d.y - 4, () => this.pickup(d, g.time)]);
    for (const e of g.enemies) layer.push([e.y, () => this.foe(e, g)]);
    if (g.level.goal === 'friend') layer.push([g.friend.y, () => this.friend(g)]);
    for (const s of g.shots) layer.push([s.y, () => this.shot(s, g)]);
    for (const b of g.balls) layer.push([b.y, () => this.ball(b.x, b.y, 58, b.spin)]);
    if (g.train && g.train.warn <= 0) layer.push([g.train.y + 8, () => this.figure('train', g.train.x, g.train.y + 14, 165, 1, { tint: '#d8483e' })]);
    layer.push([g.p.y + 0.5, () => this.hero(g)]);
    layer.sort((a, b) => a[0] - b[0]);
    for (const [, draw] of layer) draw();
    for (const b of g.blocks) this.fallingBlock(b);
    for (const f of g.fx) this.bit(f);
    c.globalAlpha = 1;
    c.restore();
    if (g.wind > 0.05) this.windLines(g, width);
    if (g.p.superTime > 0) this.superEdge(g, width);
  }

  // ---------------------------------------------------------------- the place

  place(g, cam, width) {
    const c = this.c, d = FO.districts[g.level.district], bg = this.art['bg-' + d.id];
    if (bg) {
      const split = Math.round(bg.height * d.floor), W = FO.WORLD + 4;
      // The sky and shops move a little slower than the ground, so the street feels deep.
      const k = (W - width) > 0 ? (cam / (FO.WORLD - width || 1)) : 0, far = W * 0.86;
      c.drawImage(bg, 0, 0, bg.width, split, -k * (far - width) - 2, -4, far, 496);
      c.drawImage(bg, 0, split, bg.width, bg.height - split, -cam - 2, 490, W, 236);
      const shade = c.createLinearGradient(0, 484, 0, 520);
      shade.addColorStop(0, 'rgba(30,20,40,0)'); shade.addColorStop(0.2, 'rgba(30,20,40,.22)'); shade.addColorStop(1, 'rgba(30,20,40,0)');
      c.fillStyle = shade; c.fillRect(-20, 484, width + 40, 36);
      return;
    }
    const sky = c.createLinearGradient(0, 0, 0, 490);
    sky.addColorStop(0, d.sky[1]); sky.addColorStop(1, d.sky[0]);
    c.fillStyle = sky; c.fillRect(-20, -20, width + 40, 520);
    for (let i = 0; i < 14; i++) {
      const x = i * 190 - cam * 0.8, tall = 170 + ((i * 67) % 150);
      c.fillStyle = `hsl(${(i * 47 + g.level.district * 60) % 360} 55% 70%)`;
      c.fillRect(x, 490 - tall, 172, tall);
      c.beginPath(); c.moveTo(x - 10, 490 - tall); c.lineTo(x + 86, 430 - tall); c.lineTo(x + 182, 490 - tall); c.fill();
      c.fillStyle = 'rgba(255,244,190,.85)'; c.fillRect(x + 28, 520 - tall, 42, 46); c.fillRect(x + 102, 520 - tall, 42, 46);
    }
    c.fillStyle = d.ground; c.fillRect(-20, 490, width + 40, 250);
    c.fillStyle = 'rgba(255,255,255,.12)';
    for (let i = 0; i < 40; i++) c.fillRect(((i * 137) % 2300) - cam, 505 + ((i * 53) % 200), 70, 5);
  }
  floorThings(g) {
    const c = this.c, t = g.time;
    if (g.has('belt')) for (const b of g.belts()) {
      c.fillStyle = 'rgba(40,60,80,.28)'; c.fillRect(0, b.y0, FO.WORLD, b.y1 - b.y0);
      c.strokeStyle = 'rgba(255,240,180,.75)'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath();
      const off = ((t * 62 * b.dir) % 90 + 90) % 90, m = (b.y0 + b.y1) / 2;
      for (let x = Math.max(-90, this.cam - 90) - (this.cam % 90) + off; x < this.cam + this.width + 90; x += 90) { c.moveTo(x, m - 13); c.lineTo(x + 13 * b.dir, m); c.lineTo(x, m + 13); }
      c.stroke();
    }
    if (g.has('steam')) for (const v of g.vents()) {
      const k = t % 4.5, near = k > 2.7;
      c.fillStyle = '#4d5a66'; c.beginPath(); c.ellipse(v.x, v.y, 60, 24, 0, 0, 7); c.fill();
      c.strokeStyle = near ? '#ff8a4c' : '#c9d3da'; c.lineWidth = near ? 6 : 4; c.stroke();
      c.lineWidth = 4; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(v.x + i * 20 - 6, v.y - 14); c.lineTo(v.x + i * 20 - 6, v.y + 14); } c.stroke();
      if (near && k < 3.65) this.label('Steam!', v.x, v.y - 42, '#ff8a4c');
      if (k > 3.6 && k < 4.1) { c.fillStyle = 'rgba(255,255,255,.72)'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(v.x + Math.sin(i * 75 + t * 6) * 40, v.y - 6 - i * 12, 15 + i, 0, 7); c.fill(); } }
    }
    if (g.train) {
      const y = g.train.y;
      c.fillStyle = g.train.warn > 0 && Math.sin(t * 14) > 0 ? 'rgba(255,90,70,.42)' : 'rgba(255,170,90,.22)'; c.fillRect(0, y - 25, FO.WORLD, 50);
      if (g.train.warn > 0) this.label('Train! Get off the red', g.p.x, 480, '#ff6b55');
    }
    for (const h of g.hoops) {
      c.strokeStyle = `rgba(255,236,150,${1 - h.t / 0.95})`; c.lineWidth = 12; c.beginPath(); c.ellipse(h.x, h.y, h.t * 300, h.t * 143, 0, 0, 7); c.stroke();
      c.strokeStyle = `rgba(255,120,80,${1 - h.t / 0.95})`; c.lineWidth = 4; c.stroke();
    }
    for (const b of g.blocks) if (!b.down) { c.fillStyle = `rgba(40,20,60,${0.2 + (1.25 - b.t) * 0.3})`; c.beginPath(); c.ellipse(b.x, b.y, 22 + (1.25 - b.t) * 30, 9 + (1.25 - b.t) * 12, 0, 0, 7); c.fill(); }
    for (const e of g.enemies) {
      if (e.leap > 0) { c.strokeStyle = '#ff5a47'; c.lineWidth = 5; c.setLineDash([14, 9]); c.beginPath(); c.ellipse(e.aim.x, e.aim.y, 100, 42, 0, 0, 7); c.stroke(); c.setLineDash([]); }
      else if (e.windUp > 0 && e.now === 'charge') { c.fillStyle = 'rgba(255,90,70,.3)'; c.fillRect(e.face > 0 ? e.x : g.gateLeft(), e.y - 30, e.face > 0 ? g.limit() - e.x : e.x - g.gateLeft(), 60); }
    }
  }
  thing(t, g, layer) {
    const size = { crate: 92, chair: 112, drum: 92, stall: 190, blocks: 118, cage: 138, machine: 268, box: 138 }[t.type], tint = { crate: '#c08a4c', chair: '#d8584e', drum: '#e05a4a', stall: '#e8b04a', blocks: '#5aa0dc', cage: '#c99d68', machine: '#38aaa2', box: '#d9443c' }[t.type];
    if (t.hp <= 0) {
      if (t.type === 'box') layer.push([t.y, () => { this.shine(t.x, t.y - 90, g.time); this.figure('box-open', t.x, t.y, 168, 1, { tint }); }]);
      else if (t.free > 0) layer.push([t.y, () => this.figure('pal-puppy', t.x - (2.4 - t.free) * 200, t.y, 78, -1, { tint: '#b98553', lift: Math.abs(Math.sin(t.free * 9)) * 26 })]);
      return;
    }
    layer.push([t.y, () => {
      this.figure(t.type === 'box' ? 'box-shut' : t.type, t.x + (t.flash ? Math.sin(t.flash * 80) * 4 : 0), t.y, size, 1, { tint });
      if (t.hp < t.max && t.max > 24) this.bar(t.x, t.y - size - 14, 74, t.hp / t.max, '#ffd34d');
      if (!g.active || !g.foesLeft()) {
        const ready = t.type === 'cage' || (t.type === 'machine' && g.wave === 2) || (t.type === 'box' && g.wave === 2 && !g.blockedBy());
        if (ready) this.arrow(t.x, t.y - size - 26, g.time);
      }
    }]);
  }
  arrow(x, y, t) {
    const c = this.c; y += Math.sin(t * 6) * 8;
    c.fillStyle = '#ffd34d'; c.strokeStyle = '#7a3b12'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath();
    c.moveTo(x, y + 20); c.lineTo(x - 22, y - 4); c.lineTo(x - 9, y - 4); c.lineTo(x - 9, y - 26); c.lineTo(x + 9, y - 26); c.lineTo(x + 9, y - 4); c.lineTo(x + 22, y - 4); c.closePath(); c.fill(); c.stroke();
  }
  shine(x, y, t) {
    const c = this.c; c.save(); c.translate(x, y); c.rotate(t * 0.5);
    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillStyle = 'rgba(255,226,120,.36)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-17, -190); c.lineTo(17, -190); c.fill(); }
    c.restore();
  }
  fallingBlock(b) {
    const c = this.c, y = b.down ? b.y - 24 : b.y - 24 - Math.max(0, b.t) * 620, hue = ['#e5574c', '#4d9be0', '#f2c14e', '#5fbf6b'][b.hue];
    c.save(); c.globalAlpha = b.down ? Math.max(0, 1 + b.t / 0.7) : 1; c.translate(b.x, y); c.rotate(b.down ? 0 : b.t * 3);
    c.fillStyle = hue; c.strokeStyle = 'rgba(60,30,40,.55)'; c.lineWidth = 4; c.beginPath(); c.roundRect(-27, -27, 54, 54, 9); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.roundRect(-17, -17, 34, 34, 6); c.stroke(); c.restore();
  }
  windLines(g, width) {
    const c = this.c; c.strokeStyle = `rgba(255,255,255,${0.5 * g.wind})`; c.lineWidth = 3; c.beginPath();
    for (let i = 0; i < 26; i++) { const x = width + 200 - ((i * 211 + g.time * 900) % (width + 400)), y = (i * 97) % 700; c.moveTo(x, y); c.quadraticCurveTo(x - 60, y - 8, x - 120 - (i % 3) * 40, y); }
    c.stroke();
  }
  superEdge(g, width) {
    const c = this.c, k = 0.35 + Math.sin(g.time * 7) * 0.12, e = c.createRadialGradient(width / 2, 360, 300, width / 2, 360, width * 0.62);
    e.addColorStop(0, 'rgba(255,210,70,0)'); e.addColorStop(1, `rgba(255,200,60,${k})`); c.fillStyle = e; c.fillRect(0, 0, width, 720);
  }

  // ---------------------------------------------------------------- toys

  shadow(x, y, h) { const c = this.c; c.fillStyle = 'rgba(40,20,50,.28)'; c.beginPath(); c.ellipse(x, y - 2, h * 0.3, h * 0.055, 0, 0, 7); c.fill(); }
  /** o: { lean, stretch, lift, alpha, tint, like } `like`: a picture whose scale this one keeps (a hero's other poses). */
  figure(key, x, y, h, face, o = {}) {
    const c = this.c, im = this.art[key], stretch = o.stretch || 1;
    if (!o.flat) this.shadow(x, y, h);
    c.save();
    c.globalAlpha = o.alpha ?? 1;
    c.translate(x, y - (o.lift || 0)); c.scale(face * stretch, 1 / stretch); c.rotate(o.lean || 0);
    if (im) {
      const like = o.like && this.art[o.like], hh = like ? (h * im.height) / like.height : h, w = (hh * im.width) / im.height;
      if (o.bright) c.filter = 'brightness(1.7)';
      c.drawImage(im, -w / 2, -hh, w, hh);
    } else this.standIn(h, o.tint || '#c9a06a', key);
    c.restore();
  }
  standIn(h, tint, key) {
    const c = this.c, u = h / 100;
    c.fillStyle = tint; c.strokeStyle = 'rgba(50,30,40,.6)'; c.lineWidth = 2.5 * u;
    if (/^(crate|drum|stall|blocks|cage|machine|box|chair|train)/.test(key)) { c.beginPath(); c.roundRect(-46 * u, -96 * u, 92 * u, 94 * u, 12 * u); c.fill(); c.stroke(); if (key === 'box-shut') { c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(0, -45 * u, 14 * u, 0, 7); c.fill(); c.stroke(); } return; }
    const blob = (x, y, rx, ry) => { c.beginPath(); c.ellipse(x * u, y * u, rx * u, ry * u, 0, 0, 7); c.fill(); c.stroke(); };
    const arm = /punch|strike|grab/.test(key) ? 44 : 27;
    blob(-15, -8, 11, 8); blob(15, -8, 11, 8); blob(-17, -91, 8, 8); blob(17, -91, 8, 8); blob(0, -34, 24, 25); blob(-24, -40, 8, 12); blob(0, -72, 26, 22); blob(arm, -44, 11, 10);
    c.fillStyle = '#3a2530'; for (const x of [2, 17]) { c.beginPath(); c.arc(x * u, -75 * u, 3 * u, 0, 7); c.fill(); }
  }
  foe(e, g) {
    const h = e.height * (0.91 + (e.y - 500) / 850), wind = e.windUp > 0, happy = e.hp <= 0, strike = !happy && (e.swing > 0 || e.charge > 0);
    let lift = e.flight > 0 ? Math.sin(Math.PI * (1 - e.flight / 0.58)) * 90 : 0;
    if (e.leap > 0) lift = Math.sin(Math.PI * (1 - e.leap / e.leapFor)) * 250;
    const hop = happy && e.happy < 1 ? Math.abs(Math.sin(e.happy * 14)) * 26 : 0;
    const step = e.walk && !wind && !happy ? Math.sin(e.step * 10) : 0;
    const c = this.c;
    if (wind && e.now !== 'charge') {
      const k = 1 - e.windUp / e.maxWind;
      c.strokeStyle = `rgba(255,90,60,${0.4 + k * 0.6})`; c.lineWidth = 4 + k * 4; c.beginPath(); c.ellipse(e.x + (e.now === 'hoop' ? 0 : e.face * 42), e.y - 2, e.now === 'hoop' ? 120 : 78, e.now === 'hoop' ? 30 : 15, 0, 0, 7); c.stroke();
    }
    const lean = happy ? (e.happy > (e.boss ? 1.6 : 1) ? -0.5 : 0) : e.flight > 0 ? -e.flight * 9 : wind ? -0.13 : e.stun > 0 ? -0.16 : strike ? 0.1 : step * 0.045;
    this.figure(e.type + (strike ? '-strike' : ''), e.x + (e.dizzy > 0 ? Math.sin(g.time * 9) * 4 : 0), e.y, h, happy && !e.boss && e.happy < 1 ? (e.away || 1) : e.face, {
      lean, stretch: 1 + step * 0.015 + (wind ? 0.05 : 0), lift: lift + hop + Math.abs(step) * 4, tint: e.tint, bright: e.flash > 0, alpha: happy ? FO.clamp(e.happy / 0.4, 0, 1) : 1,
    });
    if (happy) { if (e.happy < 1.4) this.heart(e.x, e.y - h - 14 - hop, 11, '#ff6b8b'); return; }
    if (e.dizzy > 0) for (let i = 0; i < 3; i++) this.star(e.x + Math.cos(g.time * 5 + i * 2.1) * h * 0.24, e.y - h - 4 + Math.sin(g.time * 5 + i * 2.1) * 9, 10);
    if (wind) { c.fillStyle = '#fff'; c.strokeStyle = '#e5432f'; c.lineWidth = 4; c.beginPath(); c.arc(e.x, e.y - h - 26, 15, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#e5432f'; c.font = '700 23px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('!', e.x, e.y - h - 18); }
    else if (e.hp < e.max && !e.boss) this.bar(e.x, e.y - h - 14, 54, e.hp / e.max, '#ff7a59');
  }
  hero(g) {
    const p = g.p, id = g.hero, h = 196 * (0.95 + (p.y - 500) / 900);
    let name = p.pose;
    if (g.holding) name = 'grab';
    else if (name === 'idle' && p.walk) name = Math.sin(g.time * 13) > -0.2 ? 'walk' : 'idle';
    const bob = p.walk && p.pose === 'idle' ? Math.abs(Math.sin(g.time * 9)) * 7 : 0, c = this.c;
    if (p.superTime > 0) { c.save(); c.globalAlpha = 0.5 + Math.sin(g.time * 12) * 0.2; c.fillStyle = '#ffe27a'; c.beginPath(); c.ellipse(p.x, p.y - h * 0.5, h * 0.42, h * 0.58, 0, 0, 7); c.filter = 'blur(12px)'; c.fill(); c.restore(); }
    let face = p.face, lift = bob, stretch = 1 + (p.pose === 'idle' ? Math.sin(g.time * 3.4) * 0.008 : 0);
    if (p.spin > 0) {
      face = Math.cos(p.spin * 34) >= 0 ? 1 : -1; stretch = 0.55 + Math.abs(Math.cos(p.spin * 34)) * 0.6; lift = 14; name = 'punch';
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 9;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(p.x, p.y - 40 - i * 48, 165 - i * 22, 42 - i * 6, 0, g.time * 22 + i, g.time * 22 + i + 4); c.stroke(); }
    }
    this.figure(`${id}-${name}`, p.x, p.y, h, face, { like: `${id}-idle`, lean: p.dash > 0 ? 0.9 * Math.sin((0.26 - p.dash) * 12) : 0, stretch, lift, tint: FO.heroes[id].tint, alpha: p.inv > 0 && !p.spin && p.pose !== 'repair' && Math.sin(g.time * 40) > 0.3 ? 0.55 : 1 });
    if (p.club > 0) { c.save(); c.translate(p.x + 46 * p.face, p.y - h * 0.5); c.rotate(p.face * (p.pose === 'punch' ? 1.4 : 0.4)); c.fillStyle = '#f7f2ff'; c.strokeStyle = '#9b86d6'; c.lineWidth = 4; c.beginPath(); c.roundRect(-20, -76, 40, 64, 13); c.fill(); c.stroke(); c.restore(); }
  }
  friend(g) {
    const f = g.friend, y = f.y;
    this.figure('pal-' + g.level.pal[0], f.x, y, 96, g.p.face, { lift: Math.abs(Math.sin(g.time * 7)) * (g.p.walk ? 12 : 3), tint: '#f2c14e', alpha: f.inv > 0 && Math.sin(g.time * 40) > 0.3 ? 0.55 : 1 });
    this.bar(f.x, y - 116, 58, f.hp / f.max, '#6fd06a');
  }
  shot(s, g) {
    if (s.kind === 'ball') return this.ball(s.x, s.y, 52, g.time * 9);
    const c = this.c; this.shadow(s.x, s.y, 60); c.fillStyle = '#fff'; c.strokeStyle = '#9cc7e8'; c.lineWidth = 3; c.beginPath(); c.arc(s.x, s.y - 74, 17, 0, 7); c.fill(); c.stroke();
  }
  ball(x, y, d, spin) {
    const c = this.c, im = this.art.ball; this.shadow(x, y, 90); c.save(); c.translate(x, y - d / 2); c.rotate(spin);
    if (im) c.drawImage(im, -d / 2, -d / 2, d, d);
    else for (let i = 0; i < 6; i++) { c.fillStyle = ['#e5574c', '#fff', '#4d9be0'][i % 3]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, d / 2, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3); c.fill(); }
    c.restore();
  }

  // ---------------------------------------------------------------- little things

  pickup(d, t) {
    const c = this.c, x = d.x, y = d.y - 14 + Math.sin(t * 4 + d.x) * 3;
    this.shadow(x, d.y, 46);
    if (d.type === 'button') this.button(x, y, 10, '#ffcf4a', '#a8690f');
    else if (d.type === 'gold') { this.shine(x, y, t); this.button(x, y - 12, 24, '#ffd83d', '#a8690f'); }
    else if (d.type === 'club') { c.save(); c.translate(x, y); c.rotate(-0.4); c.fillStyle = '#f7f2ff'; c.strokeStyle = '#9b86d6'; c.lineWidth = 4; c.beginPath(); c.roundRect(-30, -17, 60, 34, 12); c.fill(); c.stroke(); c.restore(); this.label('Grab the pillow', x, y - 34, '#7a5fd0'); }
    else if (d.type === 'thread') { c.fillStyle = '#d9a45c'; c.strokeStyle = '#7a4a1c'; c.lineWidth = 2.5; for (const o of [-16, 10]) { c.beginPath(); c.roundRect(x - 14, y + o, 28, 7, 3); c.fill(); c.stroke(); } c.fillStyle = '#e5574c'; c.fillRect(x - 10, y - 9, 20, 19); c.strokeRect(x - 10, y - 9, 20, 19); }
    else { c.fillStyle = '#fff'; c.strokeStyle = '#f3a9bd'; c.lineWidth = 3; c.beginPath(); for (const [a, b, r] of [[-11, 2, 10], [11, 2, 10], [0, -7, 13], [0, 7, 10]]) { c.moveTo(x + a + r, y + b); c.arc(x + a, y + b, r, 0, 7); } c.stroke(); c.fill(); }
  }
  button(x, y, r, colour, edge) {
    const c = this.c; c.fillStyle = colour; c.strokeStyle = edge; c.lineWidth = r * 0.24; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
    c.fillStyle = edge; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(x + a * r * 0.3, y + b * r * 0.3, r * 0.14, 0, 7); c.fill(); }
  }
  heart(x, y, r, colour) { const c = this.c; c.fillStyle = colour; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.8, y - r * 1.5, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.8, y - r * 1.5, x + r * 2, y - r * 0.4, x, y + r); c.fill(); }
  star(x, y, r) { const c = this.c; c.fillStyle = '#ffd83d'; c.strokeStyle = '#c98a10'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); }
  bit(f) {
    const c = this.c; c.globalAlpha = Math.min(1, f.life * 2.4);
    if (f.kind === 'word') { c.save(); c.translate(f.x, f.y); c.rotate(f.tilt); const k = Math.min(1, (0.62 - f.life) * 9); c.scale(k, k); c.font = `700 ${f.big ? 46 : 33}px Fredoka, sans-serif`; c.textAlign = 'center'; c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#5b2a6e'; c.strokeText(f.text, 0, 0); c.fillStyle = f.big ? '#ffd83d' : '#fff3c4'; c.fillText(f.text, 0, 0); c.restore(); }
    else if (f.kind === 'heart') this.heart(f.x, f.y, f.r + 2, '#ff7d99');
    else if (f.kind === 'star') this.star(f.x, f.y, f.r + 4);
    else if (f.kind === 'grump') this.button(f.x, f.y, f.r, '#e5332a', '#7a1210');
    else { c.fillStyle = f.kind === 'fluff' ? '#fffaf0' : f.kind === 'wood' ? '#c8935a' : ['#ff6b6b', '#ffd83d', '#59c36a', '#4d9be0', '#c17be0'][f.hue]; c.beginPath(); if (f.kind === 'fluff') c.arc(f.x, f.y, f.r * 1.2, 0, 7); else c.ellipse(f.x, f.y, f.r, f.r * 0.6, f.life * 7, 0, 7); c.fill(); }
  }
  bar(x, y, w, k, colour) { const c = this.c; c.fillStyle = '#3b2442'; c.beginPath(); c.roundRect(x - w / 2 - 2, y - 2, w + 4, 11, 5); c.fill(); c.fillStyle = colour; c.beginPath(); c.roundRect(x - w / 2, y, Math.max(3, w * k), 7, 4); c.fill(); }
  label(text, x, y, colour) {
    const c = this.c; c.save(); c.font = '600 19px Fredoka, sans-serif'; c.textAlign = 'center'; const w = c.measureText(text).width + 24;
    c.fillStyle = '#fffdf6'; c.strokeStyle = colour; c.lineWidth = 3; c.beginPath(); c.roundRect(x - w / 2, y - 20, w, 29, 14); c.fill(); c.stroke(); c.fillStyle = colour; c.fillText(text, x, y + 1); c.restore();
  }
}
