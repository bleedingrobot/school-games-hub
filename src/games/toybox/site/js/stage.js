/**
 * Draws the site and turns touches into things happening on it. Two ways to run: Free Play (the crew's own toy, as Beniamin
 * Dan made it: drag blocks on an upright sheet, throw them, pick builders up) and a job (runs/), where held things glide
 * over the ground and light up the places they can go.
 */
import { Renderer } from './crew/renderer.js';
import { makeShapes } from './crew/shapes.js';
import { Camera } from './crew/camera.js';
import { Site } from './crew/site.js';
import { Gestures } from './crew/gestures.js';
import { Bubbles } from './crew/speech.js';
import { Confetti } from './crew/confetti.js';
import { drawScene } from './crew/scene.js';
import { PLACES } from './crew/places.js';
import { vec } from './crew/vec.js';
import { chain, translation, scaling } from './crew/matrix.js';
import { onFlat, offLine } from './runs/run.js';
import { COLOURS } from './runs/skip.js';

const POKE = 1.5; // kg m/s: how hard a tap shoves a block
const MOST_THROW = 7; // metres per second a let-go block may fly at
const SNAP_SPEED = 2.5; // a block let go slower than this may be put in place
const KEEP_CLEAR = { top: 76, bottom: 92 }; // pixels kept for the clock and buttons
const CARRY = 0.6; // metres a held block glides above the ground in a job
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Stage {
  constructor(canvas, sound) {
    this.canvas = canvas;
    this.sound = sound;
    this.ratio = Math.min(2, devicePixelRatio || 1);
    this.renderer = new Renderer(canvas);
    this.shapes = makeShapes(this.renderer);
    this.camera = new Camera(vec(0, 0.6, 0), 2.5);
    this.bubbles = new Bubbles(document.body, this.camera, KEEP_CLEAR);
    this.confetti = new Confetti();
    this.labels = [];
    this.pace = { frames: 0, time: 0 };
    this.frozen = false; // a menu is over it: the site carries on, but touches do nothing
    new Gestures(canvas, {
      press: (x, y) => this.press(x, y),
      hold: (x, y, s) => this.hold(x, y, s),
      drop: (x, y, tapped) => this.drop(x, y, tapped),
      tap: (x, y) => { sound.wake(); if (!this.frozen) this.run?.tap(this.camera.ray(x, y)); },
      grab: () => this.camera.hold(),
      turn: (dx, dy, s) => { if (!this.fixed) this.camera.drag(dx, dy, s); },
      pan: (dx, dy) => { if (!this.fixed) this.camera.pan(dx, dy); },
      release: (still) => this.camera.release(still || calm() || this.fixed),
      zoom: (k) => { if (this.run?.job.kind !== 'crane') this.camera.zoomBy(k); },
      hover: (x, y) => this.hover(x, y),
    });
    addEventListener('keydown', (e) => this.key(e));
    addEventListener('resize', () => this.fit());
    this.fit();
  }

  fit() {
    this.canvas.width = Math.round(innerWidth * this.ratio);
    this.canvas.height = Math.round(innerHeight * this.ratio);
    const low = innerHeight < 480;
    this.camera.resize(innerWidth, innerHeight, low ? 52 : KEEP_CLEAR.top, low ? 40 : KEEP_CLEAR.bottom);
  }

  /** Free Play at a place. */
  free(name, crew) {
    const place = PLACES[name] ?? PLACES.site;
    this.clear();
    this.run = null;
    this.fixed = false;
    Object.assign(this.camera, { half: place.frame, bounds: place.room, furthest: place.frame / (place.plot + 0.8) });
    this.camera.target.y = 0.6;
    this.site = new Site(name, crew, this.camera.eye);
    this.site.onHelp = () => { this.laid++; };
    this.laid = 0;
    this.camera.start(place.view, this.site.builds[0] ?? { x: 0, z: 0 });
    this.wire();
    this.site.onEvent = (what, build) => { if (what === 'done') this.confetti.burst(build.top(), build.plan.big ? 90 : 26); };
  }

  /** A job's run. */
  play(run) {
    this.clear();
    this.run = run;
    this.site = run.site;
    this.fixed = ['smash', 'crane', 'gulls'].includes(run.job.kind);
    const { place } = run.site, { view } = run, kind = run.job.kind;
    const near = kind === 'build' || kind === 'dominoes', yard = place.pallets.slice(0, place.yard), mid = (k) => (yard.reduce((n, p) => n + p[k], 0) / yard.length) * 0.32;
    const half = near ? 2.9 : kind === 'crane' ? 1.75 : kind === 'gulls' ? 2.6 : kind === 'smash' ? 2.9 : ['skip', 'sort', 'photo'].includes(kind) ? 2.7 : place.frame;
    Object.assign(this.camera, { half, bounds: place.room, furthest: half / (place.plot + 0.8) });
    this.camera.start({ yaw: view.yaw, pitch: kind === 'crane' ? 0.32 : kind === 'smash' || kind === 'gulls' ? 0.5 : view.pitch }, kind === 'smash' ? run.spot(0, 0.7) : near ? { x: mid(0), z: mid(1) } : { x: view.x, z: view.z });
    this.wire();
  }

  wire() {
    this.site.sound = this.sound;
    this.site.onSay = (builder, words) => { if (this.run?.job.kind !== 'photo') this.bubbles.say(builder, words); this.sound.voice(words, builder.style.pitch); };
  }

  clear() {
    this.bubbles.removeAll();
    this.confetti.pieces = [];
    this.held = this.pending = this.ghost = this.zone = null;
    this.showLabels([]);
  }

  setCrew(size) { for (const b of this.site.setCrew(size).left) this.bubbles.remove(b); }

  key(e) {
    if (this.frozen) return;
    if (e.key === ' ' || e.key === 'Enter') {
      if (this.run && e.target === document.body && this.run.tap(this.camera.ray(innerWidth / 2, innerHeight / 2))) e.preventDefault();
      return;
    }
    const step = e.shiftKey ? 120 : 40;
    const move = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (!move || this.fixed || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    this.camera.pan(...move);
  }

  /** One frame: `seconds` of play (0 while paused), and the picture. */
  frame(seconds, real = seconds) {
    const { site, camera } = this;
    site.viewer = camera.eye;
    if (seconds > 0) {
      if (this.run) this.run.update(seconds); else site.update(seconds);
      this.confetti.update(seconds);
    }
    if (!this.run) camera.follow(site.busiest(), seconds);
    else camera.target.y += (this.run.look - camera.target.y) * Math.min(1, real * 4);
    camera.update(real);
    this.draw();
    this.bubbles.update(seconds);
    this.showLabels(this.run && this.run.state === 'play' ? [...this.run.labels(), ...this.holding()] : []);
    this.watch(real);
  }

  draw() {
    const { site } = this;
    drawScene(this.renderer, this.shapes, { width: this.canvas.width, height: this.canvas.height, matrix: this.camera.matrix }, {
      place: site.place, blocks: site.blocks, crew: site.crew, time: site.time, builds: site.builds,
      props: this.zones?.length ? [...site.props, (p, s, t) => this.drawZones(p, s, t)] : site.props,
      confetti: this.confetti.pieces, ghost: this.ghost?.slot ?? null, open: this.open(),
    });
  }

  /** In a build job every slot that could take a block shows its outline, so it's plain where blocks go. */
  open() {
    if (!this.run || !this.site.job.work || this.run.state !== 'play') return [];
    return this.site.builds.flatMap((b) => (b.done ? [] : b.open(this.site.size, this.site.busySlots(b)))).slice(0, 14);
  }

  /** Rings on the ground under the places a held thing can go; the one under the finger is bigger. */
  drawZones(p, s, time) {
    for (const z of this.zones) {
      const on = z === this.zone, r = z.r * (on ? 1.08 : 0.92 + Math.sin(time * 5) * 0.04);
      p.add(s.disc, chain(translation(z.x, 0.006, z.z), scaling(r, 0.012, r)), on ? '#ffffff' : '#fff2b8', false);
    }
  }

  /** Lowers the sharpness a little when a device can't keep up. */
  watch(seconds) {
    if (document.hidden || !(seconds > 0 && seconds < 0.25)) return;
    this.pace.frames++;
    this.pace.time += seconds;
    if (this.pace.frames < 100) return;
    if (this.pace.time / this.pace.frames > 1 / 45 && this.ratio > 0.8) { this.ratio = Math.max(0.8, this.ratio - 0.3); this.fit(); }
    this.pace = { frames: 0, time: 0 };
  }

  showLabels(list) {
    while (this.labels.length < list.length) {
      const el = document.createElement('span');
      el.className = 'label';
      document.body.append(el);
      this.labels.push(el);
    }
    this.labels.forEach((el, i) => {
      const l = list[i], at = l && this.camera.project(l);
      el.hidden = !at;
      if (!at) return;
      if (el.textContent !== l.text) el.textContent = l.text;
      el.style.setProperty('--c', l.colour);
      el.style.transform = `translate(${Math.round(at.x)}px, ${Math.round(at.y)}px) translate(-50%, -50%)`;
    });
  }

  /** In a sorting job, the colour of the block in hand is said in words too. */
  holding() {
    const b = this.held?.kind === 'block' && this.run.job.kind === 'sort' ? this.held.body : null;
    return b ? [{ x: b.x, y: b.y + 0.45, z: b.z, text: `${COLOURS[b.tint].mark} ${COLOURS[b.tint].name}`, colour: COLOURS[b.tint].hex }] : [];
  }

  /** Where a point shows on the screen, for a word that pops up over it. */
  onScreen(at) { return this.camera.project({ x: at.x, y: at.y ?? 0.6, z: at.z }); }

  // ---- touching things

  press(x, y) {
    this.sound.wake();
    if (this.frozen || !this.site) return false;
    const { run, site } = this, ray = this.camera.ray(x, y);
    if (run && run.state === 'lost') return false;
    if (run && run.state !== 'won' && run.tap(ray)) return true;
    if (run?.job.kind === 'crane' || run?.job.kind === 'gulls') return false;
    if (run?.job.kind === 'smash') {
      if (offLine(ray, run.ball) > 0.95 || run.flying) return false;
      this.held = { kind: 'aim', from: onFlat(ray, 0) };
      return true;
    }
    const only = run ? (run.job.kind === 'photo' ? 'builder' : 'block') : null;
    let hit = site.world.cast(ray.from, ray.along, (b) => (only ? b.kind === only : b.kind === 'block' || b.kind === 'builder') && !(run && (b.built || b.binned)));
    if (!hit && run) hit = this.nearly(ray, only);
    if (!hit) return false;
    site.temper.touch();
    // Free Play drags on an upright sheet facing the camera; jobs glide over the ground.
    const f = this.camera.forward, l = Math.hypot(f.x, f.z) || 1;
    const plane = run ? null : { x: hit.x, y: hit.y, z: hit.z, nx: f.x / l, nz: f.z / l };
    if (hit.body.kind === 'builder') {
      const builder = hit.body.owner;
      if (run && builder.mat) return false;
      this.held = { kind: 'builder', plane, grip: hit.y - builder.lift, hit, builder };
      return true;
    }
    const { body } = hit;
    if (run && body.held) return false; // in a builder's hands: he is helping
    const at = body.toLocal(hit.x, hit.y, hit.z, { x: 0, y: 0, z: 0 });
    this.held = { kind: 'block', plane, body, hit, moved: false };
    this.pending = run ? { body, lx: 0, ly: 0, lz: 0, tx: body.x, ty: body.y, tz: body.z } : { body, lx: at.x, ly: at.y, lz: at.z, tx: hit.x, ty: hit.y, tz: hit.z };
    return true;
  }

  /** Small fingers miss: in a job, the nearest thing within a bit of the finger counts. */
  nearly(ray, only) {
    let best = null, miss = 0.24;
    for (const b of this.site.world.bodies) {
      if (b.kind !== only || b.built || b.binned || b.held || b.owner?.mat) continue;
      const d = offLine(ray, b);
      if (d < miss) { miss = d; best = { body: b, x: b.x, y: b.y, z: b.z }; }
    }
    return best;
  }

  under(x, y, grip) {
    const { plane } = this.held, ray = this.camera.ray(x, y);
    if (!plane) return onFlat(ray, grip, this.site.place.plot);
    const d = ray.along.x * plane.nx + ray.along.z * plane.nz;
    if (Math.abs(d) < 1e-4) return null;
    const t = ((plane.x - ray.from.x) * plane.nx + (plane.z - ray.from.z) * plane.nz) / d;
    return { x: ray.from.x + ray.along.x * t, y: ray.from.y + ray.along.y * t, z: ray.from.z + ray.along.z * t };
  }

  hold(x, y, seconds) {
    const { held, run, site } = this;
    if (!held) return;
    const ray = this.camera.ray(x, y);
    if (held.kind === 'aim') {
      const p = onFlat(ray, 0, 12);
      run.aim(run.pad.x + p.x - held.from.x, run.pad.z + p.z - held.from.z);
      return;
    }
    const p = this.under(x, y, held.kind === 'builder' ? 0.95 : CARRY);
    if (!p) return;
    site.temper.touch();
    if (held.kind === 'builder') {
      if (held.builder.state !== 'held') site.temper.lifted(held.builder);
      held.builder.dangle(p.x, run ? 0.5 : p.y - held.grip, p.z, seconds);
      this.aimAt(ray, held.builder);
      return;
    }
    const b = held.body;
    if (!held.moved) {
      held.moved = true;
      if (b.held) site.temper.snatched(b);
      site.world.grab = this.pending;
      site.world.wakeIsland(b);
      if (run) b.phantom = true;
    }
    const g = site.world.grab;
    if (g) Object.assign(g, { tx: p.x, ty: Math.max(0.03, p.y), tz: p.z });
    if (run) this.aimAt(ray, b);
    if (!run || site.job.work) this.ghost = site.snaps.slotNear(ray);
  }

  /** The place under the finger that the held thing could go. */
  aimAt(ray, thing) {
    this.zones = this.run ? this.run.zones(thing) : [];
    const p = onFlat(ray, 0.15), near = this.zones.map((z) => [Math.hypot(z.x - p.x, z.z - p.z), z]).filter(([d, z]) => d < z.r * 1.15).sort((a, b) => a[0] - b[0]);
    this.zone = near[0]?.[1] ?? null;
  }

  drop(x, y, tapped) {
    const { held, ghost, zone, run, site } = this;
    this.held = this.ghost = this.zone = null;
    this.zones = [];
    if (site) site.world.grab = null;
    if (!held) return;
    if (held.kind === 'aim') { run.fire(); return; }
    site.temper.touch();
    if (held.kind === 'builder') {
      if (tapped) held.builder.poked();
      else if (zone && run.state === 'play') run.put(held.builder, zone);
      else held.builder.dropped();
      return;
    }
    const b = held.body;
    b.phantom = false;
    if (tapped) {
      if (b.held || run) return;
      const ray = this.camera.ray(x, y), k = POKE * b.mass, { hit } = held;
      site.world.poke(b, hit.x, hit.y, hit.z, ray.along.x * k, Math.max(0.15, ray.along.y) * k * 0.5, ray.along.z * k);
      return;
    }
    const speed = Math.hypot(b.vx, b.vy, b.vz);
    if (zone && run.state === 'play') { run.put(b, zone); return; }
    if (ghost && held.moved && (run || speed < SNAP_SPEED) && site.snaps.offer(b, ghost)) return;
    // A throw in a job goes up a little too, so it can sail into the skip.
    if (run && speed > 1.5) b.vy = Math.max(b.vy, Math.min(2.4, speed * 0.45) * Math.sqrt(site.world.gravity / 13));
    if (speed > MOST_THROW) { const k = MOST_THROW / speed; b.vx *= k; b.vy *= k; b.vz *= k; }
  }

  hover(x, y) {
    if (x === null || this.frozen || !this.site) return;
    const ray = this.camera.ray(x, y);
    this.canvas.style.cursor = this.site.world.cast(ray.from, ray.along, (b) => b.kind === 'block' || b.kind === 'builder') ? 'grab' : '';
  }
}
