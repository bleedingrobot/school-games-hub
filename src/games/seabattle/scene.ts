/**
 * The two seas in 3D (docs/SEABATTLE-PLAN.md): one canvas, two boxes (layout.ts), each with its own camera. Battle.tsx hands
 * it each new picture from the rules; it shows a volley ball by ball, then makes sure what stands on the water is what the
 * rules say. It decides nothing.
 */
import * as THREE from 'three';
import { SEAS } from '../../../shared/seabattle/config';
import { BALL_FLY_MS, BALL_GAP_MS, cellsOf, showMs, splashCells, type Boat, type Landing, type SeaView } from '../../../shared/seabattle/duo';
import { placesFor, type Box, type Look, type Places } from './layout';
import { DECK, emojiSprite, hitMark, makeBoat, missMark, rock, scenery, WATER, type Paint } from './models';
import { boatAt } from './place';

export interface FleetLook { paint: Paint; crew: string; ball: { colour: string; spot: string } }
export interface SceneEvents {
  /** A square of their sea was tapped. */
  onSquare(cell: number): void;
  /** Before the battle: my boat `i` was dropped with its first square at (row, col), or tapped on `cell` (turn it). */
  onDrop(i: number, row: number, col: number): void;
  onTurn(i: number, cell: number): void;
  /** Something to hear or say: a throw, a landing, a dolphin. `mine`: my ball. */
  onEffect(what: 'throw' | 'dolphin' | Landing[1], mine: boolean): void;
  /** Where the boxes are now (they move as the big sea changes). */
  onPlaces(p: Places): void;
}

const GAP = 200;
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const WATER_VERTEX = 'varying vec2 vP; void main() { vP = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const WATER_FRAGMENT = `
varying vec2 vP; uniform float t; uniform float mid; uniform vec3 deep; uniform vec3 light; uniform vec3 far;
void main() {
  vec2 p = vec2(vP.x - mid, vP.y);
  float a = sin(p.x * 1.3 + t * .8 + sin(p.y * 1.7 + t * .6) * 1.2);
  float b = sin(p.y * 1.9 - t * .7 + sin(p.x * 1.1 - t * .5) * 1.4);
  float c = sin((p.x + p.y) * .7 + t * .35);
  float glint = smoothstep(.72, .98, a * b * .6 + c * .45);
  vec3 col = mix(deep, light, .28 + .16 * c + .1 * a);
  col = mix(col, far, smoothstep(6., 17., length(p)));
  col += glint * .22;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

interface Fleet { boats: { boat: Boat; group: THREE.Group; crew: THREE.Sprite; sunk: boolean; sankAt: number }[] }
interface Pane {
  who: 'them' | 'me';
  root: THREE.Group;
  camera: THREE.PerspectiveCamera;
  water: THREE.ShaderMaterial;
  marks: Map<number, { what: string; o: THREE.Object3D }>;
  shown: string;
  fleet: Fleet;
  bubble: THREE.Mesh;
  bubbleOn: number;
  fitted: string;
}
interface Ball { at: number; from: THREE.Vector3; to: THREE.Vector3; pane: Pane; mesh: THREE.Mesh; thrown: boolean; land: () => void; mine: boolean; big: boolean }

export class SeaScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private panes: { them: Pane; me: Pane };
  private sun = new THREE.DirectionalLight('#ffffff', 2);
  private sky = new THREE.HemisphereLight('#ffffff', '#5fb0d8', 1.7);
  private size = 0;
  private sea = -1;
  private view: SeaView | null = null;
  private look: Look = 'place';
  private places: Places;
  private from: Places;
  private movedAt = -1e9;
  private W = 1;
  private H = 1;
  private frame = 0;
  private clock = 0;
  private then: { at: number; run: () => void }[] = [];
  private balls: Ball[] = [];
  private bits: { p: THREE.Vector3; v: THREE.Vector3; life: number; size: number }[] = [];
  private bitMesh: THREE.InstancedMesh;
  private jumps: { o: THREE.Sprite; at: number; x: number; z: number; pane: Pane }[] = [];
  private aims: THREE.Object3D[] = [];
  private hover: THREE.Mesh;
  private volleyShown = 0;
  private shake = 0;
  private drag: { i: number; cell: number; dr: number; dc: number; x: number; y: number; moved: boolean; row: number; col: number } | null = null;
  private canPlace = false;
  private canAim = false;
  private targets: { splash: THREE.Texture; one: THREE.Texture };
  private stop: () => void;

  constructor(private canvas: HTMLCanvasElement, private looks: { me: FleetLook; them: FleetLook }, private events: SceneEvents) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.autoClear = false;
    this.sun.position.set(-6, 12, 7);
    this.scene.add(this.sky, this.sun);
    this.panes = { them: this.pane('them', 0), me: this.pane('me', GAP) };
    this.bitMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 0), new THREE.MeshBasicMaterial(), 220);
    this.bitMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.bitMesh.frustumCulled = false;
    this.bitMesh.count = 0;
    this.scene.add(this.bitMesh);
    this.targets = { one: target('#ffe14d'), splash: target('#ff8b2b') };
    this.hover = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false }));
    this.hover.visible = false;
    this.panes.them.root.add(this.hover);
    this.places = this.from = placesFor(1, 1, 'place');

    const down = (e: PointerEvent) => this.down(e);
    const move = (e: PointerEvent) => this.move(e);
    const up = (e: PointerEvent) => this.up(e);
    const out = () => (this.hover.visible = false);
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('pointerleave', out);
    this.stop = () => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('pointerleave', out);
    };
    let last = performance.now();
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop);
      const ms = now - last;
      // Quiet water needs only 30 pictures a second.
      if (ms < 28 && !this.balls.length && !this.bits.length && !this.drag && now - this.movedAt > 500) return;
      last = now;
      this.step(Math.min(100, ms));
      this.draw(now);
    };
    this.frame = requestAnimationFrame(loop);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.stop();
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    this.renderer.dispose();
  }

  resize(W: number, H: number) {
    if (W < 1 || H < 1) return;
    this.W = W;
    this.H = H;
    this.renderer.setSize(W, H, false);
    this.from = this.places = placesFor(W, H, this.look);
    this.movedAt = -1e9;
    this.events.onPlaces(this.places);
  }

  setLooks(looks: { me: FleetLook; them: FleetLook }) {
    if (JSON.stringify(looks) === JSON.stringify(this.looks)) return;
    this.looks = looks;
    for (const p of [this.panes.me, this.panes.them]) this.clearFleet(p);
    if (this.view) this.settle(this.view);
  }

  private setLook(look: Look) {
    if (look === this.look) return;
    this.look = look;
    this.from = this.places;
    this.places = placesFor(this.W, this.H, look);
    this.movedAt = reduced() ? -1e9 : performance.now();
    this.events.onPlaces(this.places);
  }

  /** What may be touched now: my boats (before the battle), their squares (aiming). */
  allow(place: boolean, aim: boolean) {
    this.canPlace = place;
    this.canAim = aim;
    if (!aim) this.hover.visible = false;
    this.canvas.style.cursor = place ? 'grab' : aim ? 'crosshair' : 'default';
  }

  /** My aims for this volley, `big` one of them (or -1), and the keyboard's square. */
  setAims(aims: readonly number[], big: number, cursor: number) {
    for (const a of this.aims) a.removeFromParent();
    this.aims = [];
    const flat = (cell: number, map: THREE.Texture, y: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false }));
      m.position.copy(this.spot(cell)).setY(y);
      m.renderOrder = 5;
      this.panes.them.root.add(m);
      this.aims.push(m);
    };
    for (const a of aims) {
      if (a === big) for (const c of splashCells(a, this.size)) flat(c, this.targets.splash, 0.1);
      else flat(a, this.targets.one, 0.1);
    }
    this.hover.visible = cursor >= 0;
    if (cursor >= 0) this.hover.position.copy(this.spot(cursor)).setY(0.08);
  }

  /** My boats while I move them about (the page keeps them until I'm ready). */
  setMyBoats(boats: readonly Boat[]) {
    this.showFleet(this.panes.me, boats, this.panes.me.shown, this.looks.me);
  }

  setView(v: SeaView) {
    const old = this.view;
    this.view = v;
    if (v.sea !== this.sea) this.newSea(v);
    if (!old || v.v < old.v) this.volleyShown = v.p === 'fire' ? v.v : 0;
    if (v.p === 'fire' && v.shots && this.volleyShown !== v.v) {
      this.volleyShown = v.v;
      if (old && old.p !== 'fire') return this.showVolley(v);
    }
    if (v.p === 'fire' && old?.p === 'fire') return;
    this.settle(v);
  }

  /** Everything as the rules say, at once. */
  private settle(v: SeaView) {
    this.then = [];
    for (const b of this.balls) b.mesh.removeFromParent();
    this.balls = [];
    this.setLook(v.p === 'place' ? 'place' : v.p === 'over' ? 'over' : 'aim');
    const { me, them } = this.panes;
    // A dolphin leaps where it has just looked.
    const seen = [...v.them.m].flatMap((w, c) => ((w === 'd' || w === 'w') && them.shown[c] === '.' ? [c] : []));
    if (seen.length && v.p === 'aim' && them.shown) this.leap(seen);
    this.setMarks(them, v.them.m);
    this.setMarks(me, v.me.m);
    this.showFleet(them, v.them.b, v.them.m, this.looks.them);
    this.showFleet(me, v.me.b, v.me.m, this.looks.me);
    this.setBubble(them, v.them.bubble);
    this.setBubble(me, v.me.bubble);
  }

  private showVolley(v: SeaView) {
    const shots = v.shots as NonNullable<SeaView['shots']>;
    this.setLook('show');
    this.volley(this.panes.them, shots.mine, 0, true, v);
    const half = showMs(shots.mine);
    this.later(half - 120, () => this.setLook('hit'));
    this.volley(this.panes.me, shots.theirs, half, false, v);
  }

  private volley(pane: Pane, shots: readonly Landing[], after: number, mine: boolean, v: SeaView) {
    const count = shots.length ? Math.max(...shots.map((l) => l[2])) + 1 : 0;
    for (let n = 0; n < count; n++) {
      const lands = shots.filter((l) => l[2] === n);
      if (!lands.length) continue;
      const to = this.spot(lands[Math.floor(lands.length / 2)][0]).setY(0.2);
      if (lands.length > 1) to.set(lands.reduce((t, l) => t + this.spot(l[0]).x, 0) / lands.length, 0.2, lands.reduce((t, l) => t + this.spot(l[0]).z, 0) / lands.length);
      const look = mine ? this.looks.me : this.looks.them;
      const big = lands.length > 1;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(big ? 0.42 : 0.27, 16, 12), new THREE.MeshLambertMaterial({ color: look.ball.colour, emissive: look.ball.colour, emissiveIntensity: 0.25 }));
      for (const [x, y, z] of [[0.6, 0.6, 0.5], [-0.7, 0.2, 0.6], [0.1, -0.3, 0.9]]) {
        const spot = new THREE.Mesh(new THREE.SphereGeometry(big ? 0.13 : 0.085, 8, 6), new THREE.MeshLambertMaterial({ color: look.ball.spot }));
        spot.position.set(x, y, z).normalize().multiplyScalar(big ? 0.36 : 0.22);
        ball.add(spot);
      }
      ball.visible = false;
      pane.root.add(ball);
      const half = this.size / 2;
      this.balls.push({
        at: this.clock + after + 500 + n * BALL_GAP_MS, to, pane, mesh: ball, thrown: false, mine, big,
        from: new THREE.Vector3((((n * 37) % 10) / 10 - 0.45) * half, 1, mine ? half + 4.5 : -half - 5),
        land: () => lands.forEach((l) => this.land(pane, l, mine, v)),
      });
    }
  }

  private land(pane: Pane, [cell, what]: Landing, mine: boolean, v: SeaView) {
    const p = this.spot(cell).add(pane.root.position);
    const look = mine ? this.looks.me : this.looks.them;
    this.events.onEffect(what, mine);
    if (what === 'b') {
      this.setBubble(pane, false);
      this.burst(p, ['#ffffff', '#bff4ff', '#ffd6f5'], 26, 4);
      if (mine) this.setMarks(pane, replaceAt(pane.shown, cell, 'd'));
      return;
    }
    const letter = what === 's' ? 'x' : what;
    this.setMarks(pane, replaceAt(pane.shown, cell, letter));
    if (what === 'o') this.burst(p, ['#ffffff', '#c9f0ff', look.ball.colour], 16, 3.6);
    else if (what === 'c') this.burst(p, ['#ffd23f', '#fff3b0', '#ffffff'], 30, 4.4);
    else if (what === 'k') this.burst(p, ['#3b2667', '#6b3fb0', '#1d1240'], 34, 3.8);
    else {
      this.burst(p.setY(0.4), [look.ball.colour, look.ball.spot, '#ffffff', '#ffb52e'], 24, 4.2);
      if (!reduced()) this.shake = what === 's' ? 260 : 110;
    }
    if (what === 's') {
      const boats = pane.who === 'them' ? v.them.b : v.me.b;
      const boat = boats.find((b) => cellsOf(b, this.size).includes(cell));
      if (!boat) return;
      if (pane.who === 'them') this.addBoat(pane, boat, this.looks.them, true);
      const f = pane.fleet.boats.find((b) => b.boat.at === boat.at && b.boat.down === boat.down);
      if (f) {
        f.sunk = true;
        f.sankAt = this.clock;
        this.crewOverboard(f, pane.who === 'them' ? this.looks.them : this.looks.me);
      }
      for (const c of cellsOf(boat, this.size)) this.later(120 * cellsOf(boat, this.size).indexOf(c), () => this.burst(this.spot(c).add(pane.root.position), ['#ffffff', '#c9f0ff'], 9, 3));
    }
  }

  private later(ms: number, run: () => void) {
    this.then.push({ at: this.clock + ms, run });
  }

  /** The middle of a square, in its sea's own space. */
  private spot(cell: number): THREE.Vector3 {
    const half = this.size / 2 - 0.5;
    return new THREE.Vector3((cell % this.size) - half, 0, Math.floor(cell / this.size) - half);
  }

  private pane(who: Pane['who'], x: number): Pane {
    const root = new THREE.Group();
    root.position.x = x;
    const water = new THREE.ShaderMaterial({
      vertexShader: WATER_VERTEX, fragmentShader: WATER_FRAGMENT,
      uniforms: { t: { value: 0 }, mid: { value: x }, deep: { value: new THREE.Color() }, light: { value: new THREE.Color() }, far: { value: new THREE.Color() } },
    });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), water);
    root.add(sea);
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhongMaterial({ color: '#d8f7ff', transparent: true, opacity: 0.26, shininess: 140, specular: '#ffffff', depthWrite: false }));
    bubble.visible = false;
    root.add(bubble);
    this.scene.add(root);
    return { who, root, camera: new THREE.PerspectiveCamera(32, 1, 1, 90), water, marks: new Map(), shown: '', fleet: { boats: [] }, bubble, bubbleOn: 0, fitted: '' };
  }

  private newSea(v: SeaView) {
    this.sea = v.sea;
    this.size = v.size;
    const sea = SEAS[v.sea];
    const colours = WATER[sea.id];
    this.sun.color.set(colours.sun);
    this.sun.intensity = colours.sunPower;
    this.sky.color.set(colours.sky);
    this.sky.groundColor.set(colours.far);
    const grid = boardPicture(v.size, colours.line);
    for (const p of [this.panes.them, this.panes.me]) {
      for (const name of ['grid', 'scenery']) p.root.getObjectByName(name)?.removeFromParent();
      this.clearFleet(p);
      for (const m of p.marks.values()) m.o.removeFromParent();
      p.marks.clear();
      p.shown = '';
      p.fitted = '';
      p.water.uniforms.deep.value.set(colours.deep);
      p.water.uniforms.light.value.set(colours.light);
      p.water.uniforms.far.value.set(colours.far);
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(v.size + 1.6, v.size + 1.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: grid, transparent: true, depthWrite: false }));
      plane.name = 'grid';
      plane.position.y = 0.02;
      const round = scenery(sea.id, v.size / 2);
      round.name = 'scenery';
      p.root.add(plane, round);
      p.bubble.scale.set(v.size * 0.7, v.size * 0.3, v.size * 0.7);
    }
  }

  private setBubble(p: Pane, on: boolean) {
    if (on && !p.bubble.visible) p.bubbleOn = this.clock;
    p.bubble.visible = on;
  }

  private setMarks(p: Pane, marks: string) {
    if (p.shown === marks) return;
    const sea = SEAS[this.sea].id;
    for (let c = 0; c < marks.length; c++) {
      const had = p.marks.get(c);
      const what = marks[c];
      if ((had?.what ?? '.') === what) continue;
      had?.o.removeFromParent();
      p.marks.delete(c);
      if (what === '.') continue;
      const o = what === 'r' ? rock(sea, c) : what === 'o' ? missMark() : what === 'x' ? hitMark() : what === 'c' ? emojiSprite('💰', 0.85) : what === 'k' ? emojiSprite('🐙', 0.9)
        : what === 'd' ? emojiSprite('🐬', 0.95) : wet();
      o.position.copy(this.spot(c));
      if (what === 'x') o.position.y = p.who === 'me' ? DECK : 0.06;
      else if (what === 'c' || what === 'k' || what === 'd') o.position.y = 0.45;
      p.root.add(o);
      p.marks.set(c, { what, o });
    }
    p.shown = marks;
  }

  private clearFleet(p: Pane) {
    for (const b of p.fleet.boats) {
      b.group.removeFromParent();
      b.crew.removeFromParent();
    }
    p.fleet.boats = [];
  }

  private addBoat(p: Pane, boat: Boat, look: FleetLook, sunk: boolean) {
    const had = p.fleet.boats.find((b) => b.boat.at === boat.at && b.boat.down === boat.down && b.boat.len === boat.len);
    if (had) return had;
    const group = makeBoat(boat.len, look.paint);
    const shade = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#04324f', transparent: true, opacity: 0.22, depthWrite: false }));
    shade.scale.set(boat.len * 1.05, 1, 1.05);
    shade.position.y = 0.035;
    group.add(shade);
    const crew = emojiSprite(look.crew, 0.62, sunk);
    const b = { boat, group, crew, sunk, sankAt: -1e9 };
    p.root.add(group, crew);
    p.fleet.boats.push(b);
    this.putBoat(b);
    // On their sea the crosses lie on the boat once it can be seen.
    if (p.who === 'them') for (const c of cellsOf(boat, this.size)) p.marks.get(c)?.o.position.setY(DECK * 0.6);
    return b;
  }

  private putBoat(b: Fleet['boats'][number]) {
    const cells = cellsOf(b.boat, this.size);
    const mid = this.spot(cells[0]).add(this.spot(cells[cells.length - 1])).multiplyScalar(0.5);
    b.group.position.copy(mid);
    b.group.rotation.set(0, b.boat.down ? -Math.PI / 2 : 0, 0);
    // The crew stands at the front, clear of the wheelhouse.
    const front = b.boat.len === 2 ? -0.5 : b.boat.len / 2 - 1.1;
    b.crew.position.copy(mid).add(new THREE.Vector3(b.boat.down ? 0 : front, 0.86, b.boat.down ? front : 0));
  }

  private crewOverboard(b: Fleet['boats'][number], look: FleetLook) {
    const at = b.crew.position.clone();
    b.crew.removeFromParent();
    b.crew = emojiSprite(look.crew, 0.8, true);
    b.crew.position.copy(at);
    b.group.parent?.add(b.crew);
  }

  private showFleet(p: Pane, boats: readonly Boat[], marks: string, look: FleetLook) {
    const same = p.fleet.boats.length === boats.length && boats.every((b, i) => {
      const f = p.fleet.boats[i]?.boat;
      return f && f.len === b.len && f.at === b.at && f.down === b.down;
    });
    if (!same) {
      const had = p.fleet.boats;
      p.fleet.boats = [];
      const keep = boats.map((b) => had.find((f) => f.boat.len === b.len && f.boat.at === b.at && f.boat.down === b.down));
      for (const f of had) if (!keep.includes(f)) {
        f.group.removeFromParent();
        f.crew.removeFromParent();
      }
      boats.forEach((b, i) => {
        const f = keep[i];
        if (f) p.fleet.boats.push(f);
        else this.addBoat(p, b, look, false);
      });
    }
    for (const f of p.fleet.boats) {
      const sunk = marks.length > 0 && cellsOf(f.boat, this.size).every((c) => marks[c] === 'x');
      if (sunk && !f.sunk) {
        f.sunk = true;
        this.crewOverboard(f, look);
      }
    }
  }

  private leap(cells: number[]) {
    const [x, z] = [0, 1].map((i) => cells.reduce((n, c) => n + (i ? this.spot(c).z : this.spot(c).x), 0) / cells.length);
    const o = emojiSprite('🐬', 1.6);
    this.panes.them.root.add(o);
    this.jumps.push({ o, at: this.clock, x, z, pane: this.panes.them });
    this.events.onEffect('dolphin', true);
  }

  private burst(p: THREE.Vector3, colours: string[], many: number, speed: number) {
    const n = reduced() ? Math.ceil(many / 3) : many;
    for (let i = 0; i < n && this.bits.length < 220; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random();
      const out = 0.4 + Math.random() * 1.3;
      const k = this.bits.length;
      this.bits.push({ p: p.clone(), v: new THREE.Vector3(Math.cos(a) * out, speed * (0.5 + Math.random() * 0.6), Math.sin(a) * out), life: 1, size: 0.6 + Math.random() });
      this.bitMesh.setColorAt(k, new THREE.Color(colours[i % colours.length]));
    }
    if (this.bitMesh.instanceColor) this.bitMesh.instanceColor.needsUpdate = true;
  }

  private step(ms: number) {
    this.clock += ms;
    const t = this.clock / 1000;
    const due = this.then.filter((x) => x.at <= this.clock);
    this.then = this.then.filter((x) => x.at > this.clock);
    for (const x of due) x.run();
    for (const p of [this.panes.them, this.panes.me]) p.water.uniforms.t.value = t;

    for (const b of [...this.balls]) {
      const k = (this.clock - b.at) / BALL_FLY_MS;
      if (k < 0) continue;
      if (!b.thrown) {
        b.thrown = b.mesh.visible = true;
        this.events.onEffect('throw', b.mine);
      }
      if (k >= 1) {
        b.mesh.removeFromParent();
        this.balls.splice(this.balls.indexOf(b), 1);
        b.land();
        continue;
      }
      b.mesh.position.lerpVectors(b.from, b.to, k);
      b.mesh.position.y += Math.sin(k * Math.PI) * 4;
      b.mesh.rotation.set(t * 7, t * 4, 0);
    }
    for (const b of this.bits) {
      b.life -= ms / 850;
      b.v.y -= ms * 0.0098;
      b.p.addScaledVector(b.v, ms / 1000);
      if (b.p.y < 0) b.life = 0;
    }
    if (this.bits.some((b) => b.life <= 0)) {
      const colour = new THREE.Color();
      let k = 0;
      this.bits.forEach((b, i) => {
        if (b.life <= 0) return;
        if (k !== i) {
          this.bitMesh.getColorAt(i, colour);
          this.bitMesh.setColorAt(k, colour);
        }
        k++;
      });
      this.bits = this.bits.filter((b) => b.life > 0);
      if (this.bitMesh.instanceColor) this.bitMesh.instanceColor.needsUpdate = true;
    }
    const m = new THREE.Matrix4();
    this.bits.forEach((b, i) => this.bitMesh.setMatrixAt(i, m.makeScale(b.size * b.life + 0.2, b.size * b.life + 0.2, b.size * b.life + 0.2).setPosition(b.p)));
    this.bitMesh.count = this.bits.length;
    this.bitMesh.instanceMatrix.needsUpdate = true;

    for (const j of [...this.jumps]) {
      const k = (this.clock - j.at) / 1100;
      if (k >= 1) {
        j.o.removeFromParent();
        this.jumps.splice(this.jumps.indexOf(j), 1);
        this.burst(new THREE.Vector3(j.x + 1.2, 0, j.z).add(j.pane.root.position), ['#ffffff', '#c9f0ff'], 12, 3);
        continue;
      }
      j.o.position.set(j.x + (k - 0.5) * 2.4, Math.sin(k * Math.PI) * 2, j.z);
      j.o.material.rotation = 0.7 - k * 1.6;
    }
    const still = reduced();
    for (const p of [this.panes.them, this.panes.me]) {
      p.fleet.boats.forEach((b, i) => {
        const wave = still ? 0 : Math.sin(t * 1.5 + i * 1.9);
        const turn = b.boat.down ? -Math.PI / 2 : 0;
        if (this.drag && p.who === 'me' && this.drag.i === i && this.drag.moved) return;
        const down = b.sunk ? Math.min(1, (this.clock - b.sankAt) / 1200) : 0;
        b.group.position.y = wave * 0.035 - down * 0.3;
        b.group.rotation.set(wave * 0.03 + down * 0.32, turn, down * 0.12, 'YXZ');
        b.crew.position.y = (b.sunk ? 0.75 : 0.86) + wave * 0.05;
      });
      if (p.bubble.visible) {
        const k = Math.min(1, (this.clock - p.bubbleOn) / 400);
        const s = this.size * 0.7 * k * (1 + (still ? 0 : Math.sin(t * 2) * 0.012));
        p.bubble.scale.set(s, this.size * 0.3 * k, s);
      }
      for (const { what, o } of p.marks.values()) if (what === 'd') o.position.y = 0.5 + (still ? 0 : Math.sin(t * 4) * 0.12);
    }
    const beat = still ? 1 : 1 + Math.sin(t * 5) * 0.06;
    for (const a of this.aims) a.scale.setScalar(beat);
    this.shake = Math.max(0, this.shake - ms);
  }

  private draw(now: number) {
    const k = Math.min(1, (now - this.movedAt) / 420);
    const ease = k * k * (3 - 2 * k);
    const mix = (a: Box, b: Box): Box => ({ x: a.x + (b.x - a.x) * ease, y: a.y + (b.y - a.y) * ease, w: a.w + (b.w - a.w) * ease, h: a.h + (b.h - a.h) * ease });
    const boxes = { them: mix(this.from.them, this.places.them), me: mix(this.from.me, this.places.me) };
    if (!this.size) return;
    // No scissor needed: everything is already cut off at a viewport’s edge, and one clear() does both seas.
    this.renderer.setClearColor(WATER[SEAS[this.sea].id].far);
    this.renderer.setViewport(0, 0, this.W, this.H);
    this.renderer.clear();
    for (const who of ['them', 'me'] as const) {
      const p = this.panes[who];
      const b = boxes[who];
      if (b.w < 8 || b.h < 8) continue;
      this.fit(p, b);
      const wobble = this.shake > 0 ? Math.sin(now / 14) * this.shake * 0.0003 : 0;
      p.camera.position.x += wobble;
      this.renderer.setViewport(b.x, this.H - b.y - b.h, b.w, b.h);
      // Only this sea: the other is far off to the side, out of the camera's sight.
      this.renderer.render(this.scene, p.camera);
      p.camera.position.x -= wobble;
    }
  }

  /** Puts the camera as near as it can go with every square (and the letters round it) in the box. */
  private fit(p: Pane, b: Box) {
    const key = `${Math.round(b.w)}x${Math.round(b.h)}:${this.size}`;
    if (p.fitted === key) return;
    p.fitted = key;
    const cam = p.camera;
    cam.aspect = b.w / b.h;
    cam.updateProjectionMatrix();
    const half = this.size / 2 + 0.62;
    const x = p.root.position.x;
    // Steeper when space is tight, so squares stay easy to tap.
    const tilt = Math.min(b.w, b.h) < 420 ? 1.2 : 1.05;
    const corners = [[-half, -half], [half, -half], [-half, half], [half, half]].map(([cx, cz]) => new THREE.Vector3(x + cx, 0, cz));
    const see = (far: number, z: number) => {
      cam.position.set(x, Math.sin(tilt) * far, z + Math.cos(tilt) * far);
      cam.lookAt(x, 0, z);
      cam.updateMatrixWorld();
      const seen = corners.map((c) => c.clone().project(cam));
      return { wide: Math.max(...seen.map((c) => Math.abs(c.x))), top: Math.max(...seen.map((c) => c.y)), low: Math.min(...seen.map((c) => c.y)) };
    };
    let [near, far] = [6, 80];
    let z = 0;
    for (let i = 0; i < 22; i++) {
      const mid = (near + far) / 2;
      // Slide the view so the board sits in the middle of the box.
      for (let j = 0; j < 4; j++) {
        const s = see(mid, z);
        z -= ((s.top + s.low) / 2) * mid * 0.3;
      }
      const s = see(mid, z);
      if (s.wide <= 0.985 && s.top <= 0.94 && s.low >= -0.98) far = mid;
      else near = mid;
    }
    see(far, z);
  }

  /** The square under a page point, on whichever sea. */
  private at(e: PointerEvent): { who: Pane['who']; cell: number; row: number; col: number } | null {
    const r = this.canvas.getBoundingClientRect();
    const [px, py] = [e.clientX - r.left, e.clientY - r.top];
    for (const who of ['them', 'me'] as const) {
      const b = this.places[who];
      if (px < b.x || py < b.y || px >= b.x + b.w || py >= b.y + b.h) continue;
      const p = this.panes[who];
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(((px - b.x) / b.w) * 2 - 1, 1 - ((py - b.y) / b.h) * 2), p.camera);
      const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
      if (!hit) return null;
      const col = Math.floor(hit.x - p.root.position.x + this.size / 2);
      const row = Math.floor(hit.z + this.size / 2);
      const on = col >= 0 && row >= 0 && col < this.size && row < this.size;
      return { who, row, col, cell: on ? row * this.size + col : -1 };
    }
    return null;
  }

  private down(e: PointerEvent) {
    const s = this.at(e);
    if (!s) return;
    if (this.canAim && s.who === 'them' && s.cell >= 0) {
      this.events.onSquare(s.cell);
      return;
    }
    if (!this.canPlace || s.who !== 'me' || s.cell < 0) return;
    const boats = this.panes.me.fleet.boats.map((b) => b.boat);
    const i = boatAt(boats, s.cell, this.size);
    if (i < 0) return;
    const [r0, c0] = [Math.floor(boats[i].at / this.size), boats[i].at % this.size];
    this.drag = { i, cell: s.cell, dr: s.row - r0, dc: s.col - c0, x: e.clientX, y: e.clientY, moved: false, row: r0, col: c0 };
    this.canvas.setPointerCapture(e.pointerId);
  }

  private move(e: PointerEvent) {
    const s = this.at(e);
    if (this.drag) {
      const d = this.drag;
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) return;
      d.moved = true;
      if (!s || s.who !== 'me') return;
      const b = this.panes.me.fleet.boats[d.i];
      const [longR, longC] = b.boat.down ? [b.boat.len, 1] : [1, b.boat.len];
      d.row = Math.max(0, Math.min(this.size - longR, s.row - d.dr));
      d.col = Math.max(0, Math.min(this.size - longC, s.col - d.dc));
      const half = this.size / 2;
      b.group.position.set(d.col + longC / 2 - half, 0.45, d.row + longR / 2 - half);
      b.crew.position.set(b.group.position.x, 1.35, b.group.position.z);
      return;
    }
    if (this.canAim && e.pointerType === 'mouse') {
      this.hover.visible = !!s && s.who === 'them' && s.cell >= 0;
      if (s && s.cell >= 0) this.hover.position.copy(this.spot(s.cell)).setY(0.08);
    }
  }

  private up(e: PointerEvent) {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    if (this.canvas.hasPointerCapture(e.pointerId)) this.canvas.releasePointerCapture(e.pointerId);
    this.putBoat(this.panes.me.fleet.boats[d.i]);
    if (d.moved) this.events.onDrop(d.i, d.row, d.col);
    else this.events.onTurn(d.i, d.cell);
  }

  /** For checks in a browser: where a square is on the page. */
  whereIs(who: Pane['who'], cell: number): { x: number; y: number } {
    const b = this.places[who];
    const p = this.panes[who];
    const v = this.spot(cell).add(p.root.position).project(p.camera);
    return { x: b.x + ((v.x + 1) / 2) * b.w, y: b.y + ((1 - v.y) / 2) * b.h };
  }
}

const replaceAt = (s: string, at: number, what: string) => s.slice(0, at) + what + s.slice(at + 1);

/** A square a dolphin found empty. */
function wet(): THREE.Object3D {
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#dff8ff', transparent: true, opacity: 0.65, depthWrite: false }));
  const g = new THREE.Group();
  m.position.y = 0.05;
  g.add(m);
  return g;
}

function target(colour: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d') as CanvasRenderingContext2D;
  for (const [w, s] of [[16, '#5b2a00'], [9, colour]] as const) {
    x.strokeStyle = s;
    x.lineWidth = w;
    x.lineCap = 'round';
    x.beginPath();
    x.arc(64, 64, 38, 0, Math.PI * 2);
    for (const [a, b, d, e] of [[64, 10, 64, 40], [64, 88, 64, 118], [10, 64, 40, 64], [88, 64, 118, 64]]) {
      x.moveTo(a, b);
      x.lineTo(d, e);
    }
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** The squares, with letters along the bottom and numbers down the side. */
function boardPicture(size: number, line: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d') as CanvasRenderingContext2D;
  const cell = 1024 / (size + 1.6);
  const off = cell * 0.8;
  x.fillStyle = 'rgba(255,255,255,.1)';
  for (let r = 0; r < size; r++) for (let k = 0; k < size; k++) if ((r + k) % 2) x.fillRect(off + k * cell, off + r * cell, cell, cell);
  x.strokeStyle = line;
  x.globalAlpha = 0.6;
  x.lineWidth = 3;
  x.beginPath();
  for (let i = 0; i <= size; i++) {
    x.moveTo(off + i * cell, off);
    x.lineTo(off + i * cell, off + size * cell);
    x.moveTo(off, off + i * cell);
    x.lineTo(off + size * cell, off + i * cell);
  }
  x.stroke();
  x.globalAlpha = 1;
  x.lineWidth = 9;
  x.strokeRect(off, off, size * cell, size * cell);
  x.font = `800 ${cell * 0.46}px system-ui, sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineWidth = 8;
  x.strokeStyle = 'rgba(0,40,70,.65)';
  x.fillStyle = '#ffffff';
  for (let i = 0; i < size; i++) {
    for (const [word, wx, wy] of [[String.fromCharCode(65 + i), off + (i + 0.5) * cell, off + size * cell + cell * 0.38], [String(i + 1), off - cell * 0.38, off + (i + 0.5) * cell]] as const) {
      x.strokeText(word, wx, wy);
      x.fillText(word, wx, wy);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
