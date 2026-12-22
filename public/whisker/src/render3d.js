// Games Hub: Whisker Trap's 3D board (James, 20 Dec 2026 NZ: "something cool like Cinderwatch ... and effects"). The same
// game, drawn as a lit little 3D diorama in chunky pixels, like Cinderwatch: the original pixel-art floor and furniture
// become the ground and raised blocks, the mouse and cats are small toy figures, and every game event has an effect
// (dust, sparkles, cheese bursts, stars, sleepy Zzz, floating points, camera shake). It keeps the original Renderer's
// interface (resize, play, draw, theme, reducedMotion), so main.js only picks which one to make; with no WebGL the
// original 2D renderer (render.js) is used.
import * as THREE from "../vendor/three.module.min.js";
import { heat, tileAt } from "./game/rules.js";
import { PROPS } from "./game/props.js";
import { THEMES } from "./themes.js";
import { PALETTE, drawBlock, drawFloor, drawProp, drawWall, furColours } from "./sprites.js";

const STEP_MS = 100;
const POP_MS = 420;
const FLOAT_MS = 1000;
const BUMP_MS = 140;
/** Screen pixels per drawn pixel: the chunky Cinderwatch look. */
const PIXEL = 3;
/** The camera looks down at this angle (radians from flat). */
const TILT = 0.84;
/** Cheese glows: a fixed pool, so adding or eating cheese never rebuilds the shaders. */
const CHEESE_LIGHTS = 4;
const MOTES = 26;
/** On small screens the camera zooms in to at least this many CSS pixels per cell and follows the mouse. */
const MIN_CELL = 20;
const WALL_H = 0.7;
const CRATE = 0.92;
const CRATE_H = 0.62;
/** Toy figures are a little bigger than a cell so they read on phones. */
const FIGURE = 1.22;
const PROP_H = { radio: 0.55, plant: 0.8, phone: 0.5, tv: 0.75, clock: 1.25, sewing: 0.7, fridge: 1.35, armchair: 0.75, jukebox: 1.1, sofa: 0.7, cabinet: 1.1 };
const CAT_COATS = [
    { fur: "#f0a04b", shade: "#c8732a", belly: "#ffe3bf" },
    { fur: "#5b5470", shade: "#3c3650", belly: "#f4f1fa" },
    { fur: "#9aa1b8", shade: "#6d7697", belly: "#e8ebf3" },
    { fur: "#2f2a3c", shade: "#1d1928", belly: "#4a4458" },
    { fur: "#e9dcc4", shade: "#c2ae8c", belly: "#fff8ec" },
];

const easeOut = (t) => 1 - (1 - t) ** 3;
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const col = (c) => new THREE.Color(c);

/** True if this browser can draw the 3D board. */
export function canUse3D() {
    try {
        const c = document.createElement("canvas");
        return !!(c.getContext("webgl2") || c.getContext("webgl"));
    }
    catch {
        return false;
    }
}

function lambert(color, extra = {}) {
    return new THREE.MeshLambertMaterial({ color: col(color), ...extra });
}

/** A canvas-drawn picture as a crisp pixel texture. */
function pixelTexture(canvas) {
    const t = new THREE.CanvasTexture(canvas);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

/** A soft round glow for sparkles and halos (drawn once). */
let glowTex = null;
function glowTexture() {
    if (glowTex)
        return glowTex;
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    glowTex = new THREE.CanvasTexture(c);
    return glowTex;
}

/** A word on a little canvas, for floating points and Zzz. */
function textTexture(text, fill, size = 64) {
    const c = document.createElement("canvas");
    c.width = size * 2;
    c.height = size;
    const g = c.getContext("2d");
    g.font = `900 ${Math.round(size * 0.72)}px ui-rounded, system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = size / 8;
    g.strokeStyle = "#2b1b3a";
    g.fillStyle = fill;
    g.strokeText(text, size, size / 2);
    g.fillText(text, size, size / 2);
    return pixelTexture(c);
}

/** The toy mouse: a round body, big pink ears, a long pink tail. Faces +x. */
function makeMouse() {
    const root = new THREE.Group();
    const fig = new THREE.Group();
    root.add(fig);
    const fur = lambert("#d9d3e6");
    const shade = lambert("#a99fc0");
    const pink = lambert("#ff9fb2");
    const ink = new THREE.MeshBasicMaterial({ color: col("#2b1b3a") });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), fur);
    body.scale.set(1.25, 0.9, 1);
    body.position.y = 0.24;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), fur);
    head.position.set(0.27, 0.34, 0);
    head.scale.set(1.2, 1, 1);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 8), fur);
    snout.rotation.z = -Math.PI / 2;
    snout.position.set(0.45, 0.32, 0);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), pink);
    nose.position.set(0.53, 0.32, 0);
    const ears = [];
    for (const z of [-0.12, 0.12]) {
        const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 12), shade);
        ear.rotation.z = Math.PI / 2;
        ear.rotation.x = z > 0 ? 0.35 : -0.35;
        ear.position.set(0.22, 0.52, z);
        const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.035, 12), pink);
        inner.position.y = 0.006;
        ear.add(inner);
        ears.push(ear);
    }
    const eyes = [];
    for (const z of [-0.08, 0.08]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), ink);
        eye.position.set(0.39, 0.4, z);
        eyes.push(eye);
    }
    const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.3, 0.2, 0), new THREE.Vector3(-0.45, 0.14, 0.08), new THREE.Vector3(-0.58, 0.2, -0.04), new THREE.Vector3(-0.66, 0.32, 0.04),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.025, 5), pink);
    fig.add(body, head, snout, nose, ...ears, ...eyes, tail);
    for (const m of [body, head, snout, ...ears, tail])
        m.castShadow = true;
    root.add(groundGlow("#ffd27a", 1.5, 0.75));
    root.scale.setScalar(FIGURE);
    root.userData = { fig, fur, shade, body };
    return root;
}

/** A soft coloured glow on the ground under a figure, so it is easy to find among the crates. */
function groundGlow(color, size, opacity) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTexture(), color: col(color), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    m.renderOrder = 1;
    return m;
}

/** A toy cat in one of five coats. Faces +x. Curls up flat when asleep. */
function makeCat(coat) {
    const root = new THREE.Group();
    const fig = new THREE.Group();
    root.add(fig);
    const fur = lambert(coat.fur);
    const shade = lambert(coat.shade);
    const belly = lambert(coat.belly);
    const pink = lambert("#ff9fb2");
    const eyeMat = new THREE.MeshBasicMaterial({ color: col("#c9f27a") });
    const ink = new THREE.MeshBasicMaterial({ color: col("#2b1b3a") });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), fur);
    body.scale.set(1.35, 0.85, 0.95);
    body.position.y = 0.27;
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), belly);
    chest.position.set(0.2, 0.24, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), fur);
    head.position.set(0.3, 0.47, 0);
    const ears = [];
    for (const z of [-0.11, 0.11]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 4), shade);
        ear.position.set(0.28, 0.66, z);
        ear.rotation.x = z > 0 ? 0.25 : -0.25;
        const inner = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 4), pink);
        inner.position.set(0.02, -0.02, 0);
        ear.add(inner);
        ears.push(ear);
    }
    const eyes = [];
    const lids = [];
    for (const z of [-0.08, 0.08]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), eyeMat);
        eye.position.set(0.47, 0.5, z);
        const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.06, 0.02), ink);
        pupil.position.x = 0.03;
        eye.add(pupil);
        eyes.push(eye);
        const lid = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.08), ink);
        lid.position.set(0.48, 0.49, z);
        lid.visible = false;
        lids.push(lid);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), pink);
    nose.position.set(0.5, 0.44, 0);
    const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.32, 0.3, 0), new THREE.Vector3(-0.48, 0.42, 0), new THREE.Vector3(-0.5, 0.62, 0.05), new THREE.Vector3(-0.42, 0.75, 0.1),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.05, 6), shade);
    fig.add(body, chest, head, ...ears, ...eyes, ...lids, nose, tail);
    for (const m of [body, head, ...ears, tail])
        m.castShadow = true;
    root.add(groundGlow("#ff5a6e", 1.2, 0.45));
    root.scale.setScalar(FIGURE);
    root.userData = { fig, eyes, lids, tail, head, ears };
    return root;
}

/** A cheese wedge with holes and a warm glow. */
function makeCheese(glow) {
    const root = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-0.28, -0.2);
    shape.lineTo(0.3, -0.2);
    shape.lineTo(-0.28, 0.24);
    shape.lineTo(-0.28, -0.2);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
    geo.translate(0, 0, -0.15);
    const mesh = new THREE.Mesh(geo, lambert("#ffd45c", { emissive: col("#7a5200"), emissiveIntensity: 0.55 }));
    mesh.castShadow = true;
    for (const [x, y, r] of [[-0.12, -0.05, 0.05], [0.05, -0.1, 0.035], [-0.2, 0.08, 0.03]]) {
        const hole = new THREE.Mesh(new THREE.CircleGeometry(r, 8), new THREE.MeshBasicMaterial({ color: col("#d18f17") }));
        hole.position.set(x, y, 0.172);
        mesh.add(hole);
    }
    mesh.position.y = 0.26;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: col("#ffcf4a"), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.set(1.1, 1.1, 1);
    halo.position.y = 0.3;
    root.add(mesh, halo);
    root.userData = { mesh, halo };
    return root;
}

/** Draws the board as a 3D scene and animates the changes each game event describes. */
export class Renderer3D {
    canvas;
    reducedMotion = false;
    theme = THEMES[0];
    cell = 32;
    mouseSlide = null;
    mouseDrawn = null;
    catSlides = new Map();
    catFacing = new Map();
    blockSlides = [];
    bump = null;
    pops = [];
    floaters = [];
    shake = null;
    caughtAt = 0;
    overheatAt = 0;
    particles = [];
    boardKey = "";

    constructor(canvas) {
        this.canvas = canvas;
        const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
        r.setPixelRatio(1);
        r.shadowMap.enabled = true;
        r.shadowMap.type = THREE.PCFShadowMap;
        r.outputColorSpace = THREE.SRGBColorSpace;
        r.toneMapping = THREE.ACESFilmicToneMapping;
        r.toneMappingExposure = 1.15;
        canvas.style.imageRendering = "pixelated";
        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
        this.glow = glowTexture();
        // A soft dark vignette over the edges, fixed to the camera.
        const vc = document.createElement("canvas");
        vc.width = vc.height = 128;
        const vg = vc.getContext("2d");
        const grad = vg.createRadialGradient(64, 64, 30, 64, 64, 92);
        grad.addColorStop(0, "rgba(10,6,24,0)");
        grad.addColorStop(1, "rgba(10,6,24,0.55)");
        vg.fillStyle = grad;
        vg.fillRect(0, 0, 128, 128);
        this.vignette = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(vc), transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
        this.vignette.renderOrder = 10;
        this.camera.add(this.vignette);
        this.scene.add(this.camera);

        // Evening light, like Cinderwatch: cool sky, a low warm sun for long shadows, and little lights that glow.
        this.hemi = new THREE.HemisphereLight(col("#c9d4ff"), col("#3b2a58"), 0.95);
        this.sun = new THREE.DirectionalLight(col("#ffc68a"), 2.6);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(1024, 1024);
        this.sun.shadow.bias = -0.0015;
        this.sun.shadow.normalBias = 0.02;
        this.scene.add(this.hemi, this.sun, this.sun.target);
        this.lantern = new THREE.PointLight(col("#ffdca8"), 5, 4.5, 1.4);
        this.scene.add(this.lantern);
        this.cheeseLights = [];
        for (let i = 0; i < CHEESE_LIGHTS; i++) {
            const l = new THREE.PointLight(col("#ffc23d"), 0, 2.6, 1.8);
            this.cheeseLights.push(l);
            this.scene.add(l);
        }
        this.moteMat = new THREE.SpriteMaterial({ map: glowTexture(), color: col("#ffe7a8"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
        this.motes = [];

        this.board = new THREE.Group();
        this.dynamic = new THREE.Group();
        this.fx = new THREE.Group();
        this.scene.add(this.board, this.dynamic, this.fx);

        this.mouse = makeMouse();
        this.dynamic.add(this.mouse);
        this.cats = new Map();
        this.crates = [];
        this.cheeses = new Map();
        this.crateGeo = new THREE.BoxGeometry(CRATE, CRATE_H, CRATE);
        const cc = document.createElement("canvas");
        cc.width = cc.height = 32;
        drawBlock(cc.getContext("2d"), 0, 0, 32);
        this.crateMat = new THREE.MeshLambertMaterial({ map: pixelTexture(cc) });
        this.dustMat = new THREE.SpriteMaterial({ map: this.glow, color: col("#e9dfcf"), transparent: true, depthWrite: false });
    }

    /** The 3D board fills the area it is given (main.js asks fitScale which way up is bigger). */
    fillsArea = true;

    /** CSS pixels per cell if a cols x rows board is fitted into a w x h area, seen through the tilted camera. */
    fitScale(cols, rows, w, h) {
        const projW = cols * 1.02;
        const projH = (rows * Math.sin(TILT) + WALL_H * Math.cos(TILT)) * 1.02;
        return Math.min(w / projW, h / projH);
    }

    /** Sizes the canvas to fill the area (CSS pixels), drawn in chunky pixels but never fewer than ~18 per cell. */
    resize(state, cell, dpr, areaW, areaH) {
        const cssW = Math.max(2, Math.floor(areaW ?? (state.width * cell) / dpr));
        const cssH = Math.max(2, Math.floor(areaH ?? (state.height * cell) / dpr));
        this.canvas.classList.add("board-3d");
        this.canvas.style.width = `${cssW}px`;
        this.canvas.style.height = `${cssH}px`;
        this.cssCell = this.fitScale(state.width, state.height, cssW, cssH);
        this.zoom = Math.max(1, MIN_CELL / this.cssCell);
        this.follow = null;
        const cellDevice = this.cssCell * this.zoom * dpr;
        const scale = Math.max(1, Math.min(Math.round((dpr * PIXEL) / 2), Math.floor(cellDevice / 18)));
        this.renderer.setSize(Math.max(2, Math.round((cssW * dpr) / scale)), Math.max(2, Math.round((cssH * dpr) / scale)), false);
        this.boardKey = "";
        this.clearAnimations();
    }

    clearAnimations() {
        this.mouseSlide = null;
        this.mouseDrawn = null;
        this.catSlides.clear();
        this.catFacing.clear();
        this.blockSlides = [];
        this.bump = null;
        this.pops = [];
        for (const f of this.floaters)
            this.fx.remove(f.sprite);
        this.floaters = [];
        for (const p of this.particles)
            this.fx.remove(p.obj);
        this.particles = [];
        this.shake = null;
    }

    // ---------------------------------------------------------------- the room (floor, walls, furniture)

    buildBoard(s) {
        const key = `${s.levelIndex}|${s.width}x${s.height}|${this.theme.name}|${s.props.map((p) => `${p.kind}${p.x},${p.y}`).join(";")}`;
        if (key === this.boardKey)
            return;
        this.boardKey = key;
        for (const c of [...this.board.children]) {
            this.board.remove(c);
            c.traverse?.((o) => o.geometry?.dispose());
        }
        const PX = 16;
        const c = document.createElement("canvas");
        c.width = s.width * PX;
        c.height = s.height * PX;
        const g = c.getContext("2d");
        g.imageSmoothingEnabled = false;
        const furnished = new Set();
        for (const p of s.props) {
            const { w, h } = PROPS[p.kind];
            for (let y = p.y; y < p.y + h; y++)
                for (let x = p.x; x < p.x + w; x++)
                    furnished.add(y * s.width + x);
        }
        for (let y = 0; y < s.height; y++)
            for (let x = 0; x < s.width; x++) {
                if (tileAt(s, x, y) === "wall" && !furnished.has(y * s.width + x))
                    drawWall(g, x * PX, y * PX, PX, this.theme);
                else
                    drawFloor(g, x * PX, y * PX, PX, x, y, this.theme);
            }
        for (const p of s.props)
            drawProp(g, p, PX);
        const tex = pixelTexture(c);
        const topMat = new THREE.MeshLambertMaterial({ map: tex, color: col("#b9b1d2") });

        // The floor: one plane with the original floor (and furniture tops) painted on it.
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(s.width, s.height), topMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(s.width / 2, 0, s.height / 2);
        floor.receiveShadow = true;
        this.board.add(floor);

        // A raised box whose top shows the floor picture at its own cells, with plain sides.
        const raise = (x, y, w, d, h, side) => {
            const geo = new THREE.BoxGeometry(w, h, d);
            const uv = geo.attributes.uv;
            // Face order: +x, -x, +y (top), -y, +z, -z; 4 vertices each. Map the top face to the cells it covers.
            const u0 = x / s.width, u1 = (x + w) / s.width, v0 = 1 - (y + d) / s.height, v1 = 1 - y / s.height;
            const top = [[u0, v1], [u1, v1], [u0, v0], [u1, v0]];
            for (let i = 0; i < 4; i++)
                uv.setXY(8 + i, top[i][0], top[i][1]);
            const sideMat = lambert(side);
            const mesh = new THREE.Mesh(geo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
            mesh.position.set(x + w / 2, h / 2, y + d / 2);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            this.board.add(mesh);
        };
        for (let y = 0; y < s.height; y++)
            for (let x = 0; x < s.width; x++)
                if (tileAt(s, x, y) === "wall" && !furnished.has(y * s.width + x))
                    raise(x, y, 1, 1, WALL_H, this.theme.wall.m);
        for (const p of s.props) {
            const { w, h } = PROPS[p.kind];
            raise(p.x + 0.04, p.y + 0.04, w - 0.08, h - 0.08, PROP_H[p.kind] ?? 0.8, this.propSide(g, p, PX));
        }

        // Camera: tilted down at the board's middle, fitted to the canvas. The sun's shadow box covers the board.
        const cx = s.width / 2, cz = s.height / 2;
        const dist = 30;
        this.camera.position.set(cx, Math.sin(TILT) * dist, cz + Math.cos(TILT) * dist);
        this.camera.lookAt(cx, 0, cz);
        this.camera.updateMatrixWorld();
        this.fitCamera(s);
        this.sun.position.set(cx - s.width * 0.55, 11, cz + s.height * 0.3);
        // Drifting motes of dust in the evening light.
        for (const m of this.motes)
            this.fx.remove(m.sprite);
        this.motes = [];
        for (let i = 0; i < MOTES; i++) {
            const sprite = new THREE.Sprite(this.moteMat);
            sprite.scale.setScalar(0.09 + Math.random() * 0.08);
            this.fx.add(sprite);
            this.motes.push({ sprite, x: Math.random() * s.width, z: Math.random() * s.height, y: Math.random() * 1.6, sp: 0.08 + Math.random() * 0.12, ph: Math.random() * 6.28 });
        }
        this.sun.target.position.set(cx, 0, cz);
        const sc = this.sun.shadow.camera;
        const r = Math.max(s.width, s.height) * 0.8;
        sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 1; sc.far = 60;
        sc.updateProjectionMatrix();
        this.scene.fog = null;
    }

    /** The middle colour of a piece of furniture's picture, darkened for its sides. */
    propSide(g, p, PX) {
        const { w, h } = PROPS[p.kind];
        const d = g.getImageData((p.x + w / 2) * PX - 1, (p.y + h / 2) * PX - 1, 2, 2).data;
        const c = new THREE.Color(`rgb(${d[0]},${d[1]},${d[2]})`);
        return `#${c.multiplyScalar(0.7).getHexString()}`;
    }

    fitCamera(s) {
        const aspect = this.canvas.width / Math.max(1, this.canvas.height);
        // The board's corners (and wall tops) seen from the camera: fit them all with a small margin.
        const pts = [];
        for (const [x, z] of [[0, 0], [s.width, 0], [0, s.height], [s.width, s.height]])
            for (const y of [0, WALL_H])
                pts.push(new THREE.Vector3(x, y, z).applyMatrix4(this.camera.matrixWorldInverse));
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const p of pts) {
            minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
            minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
        }
        let w = (maxX - minX) * 1.02, h = (maxY - minY) * 1.02;
        if (w / h > aspect)
            h = w / aspect;
        else
            w = h * aspect;
        const mx = (minX + maxX) / 2, my = (minY + maxY) / 2;
        // The whole board, and (zoomed in on phones) the window onto it that follows the mouse.
        this.full = { mx, my, w, h, x0: minX - 0.2, x1: maxX + 0.2, y0: minY - 0.2, y1: maxY + 0.2 };
        const z = this.zoom ?? 1;
        this.view = { w: w / z, h: h / z };
        this.follow = null;
    }

    /** Zoomed in on a phone, a cat out of sight shows as a little cat badge at the edge, pointing to where it is. */
    edgeMarkers(cx, cy, v) {
        this.markers ??= [];
        if (!this.markerTex) {
            const c = document.createElement("canvas");
            c.width = c.height = 64;
            const g = c.getContext("2d");
            g.fillStyle = "rgba(255,90,110,0.9)";
            g.beginPath();
            g.arc(32, 32, 28, 0, Math.PI * 2);
            g.fill();
            g.lineWidth = 5;
            g.strokeStyle = "#fff4e0";
            g.stroke();
            g.font = "34px sans-serif";
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.fillText("🐱", 32, 35);
            this.markerTex = new THREE.CanvasTexture(c);
        }
        let i = 0;
        const zoomed = v.w < this.full.w - 1e-6 || v.h < this.full.h - 1e-6;
        if (zoomed)
            for (const m of this.cats.values()) {
                const p = m.position.clone().applyMatrix4(this.camera.matrixWorldInverse);
                const hx = v.w / 2, hy = v.h / 2;
                if (Math.abs(p.x - cx) < hx - 0.3 && Math.abs(p.y - cy) < hy - 0.3)
                    continue;
                let mk = this.markers[i];
                if (!mk) {
                    mk = this.markers[i] = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.markerTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
                    mk.renderOrder = 11;
                    this.camera.add(mk);
                }
                const size = Math.min(v.w, v.h) * 0.09;
                mk.scale.set(size, size, 1);
                mk.position.set(cx + Math.max(-hx + size * 0.6, Math.min(hx - size * 0.6, p.x - cx)), cy + Math.max(-hy + size * 0.6, Math.min(hy - size * 0.6, p.y - cy)), -0.9);
                mk.visible = true;
                i++;
            }
        for (; i < this.markers.length; i++)
            this.markers[i].visible = false;
    }

    // ---------------------------------------------------------------- events

    play(events, now, catInterval) {
        const motion = (ms) => (this.reducedMotion ? 0 : ms);
        for (const e of events) {
            switch (e.type) {
                case "step":
                    this.mouseSlide = { from: this.drawnFrom(e.from), to: e.to, start: now, dur: motion(STEP_MS) };
                    break;
                case "push": {
                    const d = { x: Math.sign(e.to.x - e.from.x), y: Math.sign(e.to.y - e.from.y) };
                    const mouseFrom = { x: e.from.x - d.x, y: e.from.y - d.y };
                    this.mouseSlide = { from: this.drawnFrom(mouseFrom), to: e.from, start: now, dur: motion(STEP_MS) };
                    for (let i = 1; i <= e.length; i++) {
                        const to = { x: e.from.x + d.x * i, y: e.from.y + d.y * i };
                        this.blockSlides.push({ from: { x: to.x - d.x, y: to.y - d.y }, to, start: now, dur: motion(STEP_MS) });
                    }
                    this.dust(e.to, now, 5, d);
                    break;
                }
                case "bump":
                    if (!this.reducedMotion)
                        this.bump = { dir: e.at, start: now };
                    break;
                case "cat-move":
                    this.catSlides.set(e.id, { from: e.from, to: e.to, start: now, dur: motion(Math.min(220, catInterval * 0.6)) });
                    this.catFacing.set(e.id, Math.atan2(-(e.to.y - e.from.y), e.to.x - e.from.x));
                    break;
                case "cat-asleep":
                    this.sparkle(e.at, now, "#bfe3ff", 6, 0.5);
                    break;
                case "cheese":
                    for (const at of e.at) {
                        this.pops.push({ at, start: now });
                        this.sparkle(at, now, "#ffd45c", 16, 1);
                        this.sparkle(at, now, "#ffffff", 6, 0.7);
                        this.ring(at, now, "#ffd45c", 0.5, 3.5, 700);
                        this.ring(at, now + 120, "#c99bff", 0.4, 2.5, 600);
                    }
                    this.kick(now, 0.08);
                    break;
                case "eat":
                    this.floater(e.at, `+${e.points}`, now);
                    this.sparkle(e.at, now, "#ffd45c", 10, 0.8);
                    this.ring(e.at, now, "#ffe28a", 0.4, 1.8, 400);
                    break;
                case "caught":
                    this.caughtAt = now;
                    this.sparkle(e.at, now, "#ff9fb2", 14, 1.1);
                    this.ring(e.at, now, "#ff6a7a", 0.5, 3, 500);
                    this.sparkle(e.at, now, "#ffffff", 10, 1);
                    this.kick(now, 0.18);
                    break;
                case "overheat":
                    this.overheatAt = now;
                    this.sparkle(e.at, now, "#ff6a55", 22, 1.4);
                    this.sparkle(e.at, now, "#ffd45c", 14, 1.2);
                    this.kick(now, 0.3);
                    break;
                case "respawn":
                    this.mouseSlide = null;
                    this.sparkle(e.at, now, "#ffffff", 10, 0.7);
                    break;
                case "wave":
                    for (const at of e.at) {
                        this.pops.push({ at, start: now });
                        this.dust(at, now, 8);
                    }
                    break;
                case "level-clear":
                    for (let i = 0; i < 4; i++)
                    {
                        this.sparkle(this.mouseDrawn ?? { x: 0, y: 0 }, now + i * 120, i % 2 ? "#ffd45c" : "#7ddca4", 14, 1.4);
                        this.ring(this.mouseDrawn ?? { x: 0, y: 0 }, now + i * 150, i % 2 ? "#ffd45c" : "#7ddca4", 0.6, 6, 900);
                    }
                    break;
                default:
                    break;
            }
        }
    }

    drawnFrom(from) {
        const d = this.mouseDrawn;
        if (!d || Math.abs(d.x - from.x) > 1 || Math.abs(d.y - from.y) > 1)
            return from;
        return { ...d };
    }

    slidePos(slide, fallback, now) {
        if (!slide || slide.to.x !== fallback.x || slide.to.y !== fallback.y)
            return fallback;
        const t = slide.dur === 0 ? 1 : easeOut(clamp01((now - slide.start) / slide.dur));
        return { x: slide.from.x + (slide.to.x - slide.from.x) * t, y: slide.from.y + (slide.to.y - slide.from.y) * t };
    }

    popScale(at, now) {
        const pop = this.pops.find((p) => p.at.x === at.x && p.at.y === at.y);
        if (!pop || this.reducedMotion)
            return 1;
        const t = clamp01((now - pop.start) / POP_MS);
        return t < 0.6 ? easeOut(t / 0.6) * 1.25 : 1.25 - 0.25 * ((t - 0.6) / 0.4);
    }

    // ---------------------------------------------------------------- effects

    kick(now, amount) {
        if (!this.reducedMotion)
            this.shake = { start: now, amount };
    }

    /** Glowing sparks bursting up and out from a cell. */
    sparkle(at, now, color, n, power) {
        if (this.reducedMotion)
            n = Math.ceil(n / 3);
        const mat = new THREE.SpriteMaterial({ map: this.glow, color: col(color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
        for (let i = 0; i < n; i++) {
            const s = new THREE.Sprite(mat);
            const a = Math.random() * Math.PI * 2;
            const sp = (0.6 + Math.random()) * power;
            s.position.set(at.x + 0.5, 0.4, at.y + 0.5);
            const size = 0.12 + Math.random() * 0.16;
            s.scale.set(size, size, 1);
            this.fx.add(s);
            this.particles.push({ obj: s, start: now, life: 500 + Math.random() * 400, v: new THREE.Vector3(Math.cos(a) * sp, (1.2 + Math.random() * 1.6) * power, Math.sin(a) * sp), g: 4, size, fade: true });
        }
    }

    /** A flat glowing ring that spreads out over the floor (the cheese spell, a caught mouse, a cleared level). */
    ring(at, now, color, size = 0.6, grow = 3, life = 600) {
        this.ringGeo ??= new THREE.RingGeometry(0.38, 0.5, 32);
        const m = new THREE.Mesh(this.ringGeo, new THREE.MeshBasicMaterial({ color: col(color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
        m.rotation.x = -Math.PI / 2;
        m.position.set(at.x + 0.5, 0.05, at.y + 0.5);
        m.scale.setScalar(size);
        this.fx.add(m);
        this.particles.push({ obj: m, start: now, life, v: new THREE.Vector3(), g: 0, size, grow, fade: true });
    }

    /** Soft dust puffs, e.g. behind a pushed row of crates. */
    dust(at, now, n, dir = null) {
        if (this.reducedMotion)
            return;
        for (let i = 0; i < n; i++) {
            const s = new THREE.Sprite(this.dustMat.clone());
            s.material.opacity = 0.6;
            s.position.set(at.x + 0.5 + (Math.random() - 0.5) * 0.6, 0.12, at.y + 0.5 + (Math.random() - 0.5) * 0.6);
            const size = 0.25 + Math.random() * 0.2;
            s.scale.set(size, size, 1);
            this.fx.add(s);
            const vx = (dir ? -dir.x : 0) * 0.4 + (Math.random() - 0.5) * 0.8;
            const vz = (dir ? -dir.y : 0) * 0.4 + (Math.random() - 0.5) * 0.8;
            this.particles.push({ obj: s, start: now, life: 450, v: new THREE.Vector3(vx, 0.5, vz), g: 0, size, grow: 1.8, fade: true });
        }
    }

    floater(at, text, now) {
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTexture(text, "#ffd45c"), transparent: true, depthTest: false }));
        sprite.scale.set(1.2, 0.6, 1);
        sprite.renderOrder = 10;
        this.fx.add(sprite);
        this.floaters.push({ sprite, at, start: now });
    }

    zzz(at, now, id) {
        // A Zzz drifts up from each sleeping cat every so often.
        const key = `z${id}`;
        const last = this[key] ?? 0;
        if (now - last < 1100 || this.reducedMotion)
            return;
        this[key] = now;
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.zTex ??= textTexture("z", "#bfe3ff"), transparent: true, depthWrite: false }));
        sprite.scale.set(0.5, 0.25, 1);
        sprite.position.set(at.x + 0.7, 0.6, at.y + 0.4);
        this.fx.add(sprite);
        this.particles.push({ obj: sprite, start: now, life: 1300, v: new THREE.Vector3(0.15, 0.45, 0), g: 0, size: 0.5, fade: true, keep: true });
    }

    tickParticles(now, dt) {
        this.particles = this.particles.filter((p) => {
            const t = (now - p.start) / p.life;
            if (t < 0)
                return true;
            if (t >= 1) {
                this.fx.remove(p.obj);
                if (!p.keep)
                    p.obj.material.dispose?.();
                return false;
            }
            p.v.y -= p.g * dt;
            p.obj.position.addScaledVector(p.v, dt);
            if (p.grow)
                p.obj.scale.setScalar(p.size * (1 + p.grow * t));
            if (p.fade)
                p.obj.material.opacity = (1 - t) * (p.grow ? 0.6 : 1);
            return true;
        });
    }

    // ---------------------------------------------------------------- one frame

    draw(s, now, facing) {
        const dt = Math.min(0.1, (now - (this.lastNow ?? now)) / 1000);
        this.lastNow = now;
        this.buildBoard(s);
        const motion = !this.reducedMotion;

        // Crates: one mesh per crate tile, sliding when pushed.
        this.blockSlides = this.blockSlides.filter((b) => now - b.start < b.dur);
        const sliding = new Map(this.blockSlides.map((b) => [`${b.to.x},${b.to.y}`, b]));
        let ci = 0;
        const cheeseSeen = new Set();
        for (let y = 0; y < s.height; y++)
            for (let x = 0; x < s.width; x++) {
                const t = tileAt(s, x, y);
                if (t === "block") {
                    let m = this.crates[ci];
                    if (!m) {
                        m = this.crates[ci] = new THREE.Mesh(this.crateGeo, this.crateMat);
                        m.castShadow = m.receiveShadow = true;
                        this.dynamic.add(m);
                    }
                    m.visible = true;
                    const p = this.slidePos(sliding.get(`${x},${y}`), { x, y }, now);
                    m.position.set(p.x + 0.5, CRATE_H / 2, p.y + 0.5);
                    ci++;
                }
                else if (t === "cheese") {
                    const k = y * s.width + x;
                    cheeseSeen.add(k);
                    let c = this.cheeses.get(k);
                    if (!c) {
                        c = makeCheese(this.glow);
                        c.rotation.y = ((x * 7 + y * 3) % 6) * 0.9;
                        this.cheeses.set(k, c);
                        this.dynamic.add(c);
                    }
                    const sc = this.popScale({ x, y }, now);
                    c.position.set(x + 0.5, 0, y + 0.5);
                    c.scale.setScalar(sc);
                    c.userData.mesh.position.y = 0.26 + (motion ? Math.sin(now / 400 + k) * 0.04 : 0);
                    c.userData.halo.material.opacity = 0.4 + (motion ? Math.sin(now / 300 + k) * 0.15 : 0);
                }
            }
        for (; ci < this.crates.length; ci++)
            this.crates[ci].visible = false;
        for (const [k, c] of this.cheeses)
            if (!cheeseSeen.has(k)) {
                this.dynamic.remove(c);
                this.cheeses.delete(k);
            }

        // The nearest cheeses glow on the floor around them.
        const mp = this.mouse.position;
        const lit = [...this.cheeses.values()].sort((a, b) => a.position.distanceToSquared(mp) - b.position.distanceToSquared(mp));
        this.cheeseLights.forEach((l, i) => {
            const c = lit[i];
            l.intensity = c ? 1.4 + (motion ? Math.sin(now / 300 + i) * 0.3 : 0) : 0;
            if (c)
                l.position.set(c.position.x, 0.55, c.position.z);
        });
        for (const m of this.motes) {
            if (motion) {
                m.y += m.sp * dt;
                if (m.y > 1.8) {
                    m.y = 0;
                    m.x = Math.random() * s.width;
                    m.z = Math.random() * s.height;
                }
            }
            m.sprite.position.set(m.x + Math.sin(now / 1700 + m.ph) * 0.3, m.y, m.z + Math.cos(now / 2100 + m.ph) * 0.3);
            m.sprite.material.opacity = 0.5;
        }

        // Cats.
        const shocked = s.phase === "overheated";
        const alive = new Set();
        for (const cat of s.cats) {
            alive.add(cat.id);
            let m = this.cats.get(cat.id);
            if (!m) {
                m = makeCat(CAT_COATS[cat.id % CAT_COATS.length]);
                this.cats.set(cat.id, m);
                this.dynamic.add(m);
                this.catFacing.set(cat.id, Math.atan2(-(s.mouse.y - cat.y), s.mouse.x - cat.x));
            }
            const slide = this.catSlides.get(cat.id);
            const p = this.slidePos(slide, cat, now);
            const t = slide && slide.dur > 0 ? clamp01((now - slide.start) / slide.dur) : 1;
            const hop = motion && t < 1 && !cat.asleep ? Math.sin(t * Math.PI) * 0.12 : 0;
            m.position.set(p.x + 0.5, hop, p.y + 0.5);
            const want = this.catFacing.get(cat.id) ?? 0;
            m.rotation.y = want;
            const u = m.userData;
            const sc = this.popScale(cat, now);
            if (cat.asleep) {
                u.fig.scale.set(sc * 1.05, sc * 0.55, sc * 1.05);
                u.fig.rotation.z = 0;
                for (const e of u.eyes) e.visible = false;
                for (const l of u.lids) l.visible = true;
                this.zzz(p, now, cat.id);
            }
            else {
                const breathe = motion ? 1 + Math.sin(now / 250 + cat.id) * 0.03 : 1;
                u.fig.scale.set(sc, sc * breathe, sc);
                u.fig.rotation.z = shocked && motion ? Math.sin(now / 40 + cat.id) * 0.06 : 0;
                for (const e of u.eyes) e.visible = true;
                for (const l of u.lids) l.visible = false;
                u.tail.rotation.x = motion ? Math.sin(now / 300 + cat.id) * 0.3 : 0;
            }
        }
        for (const [id, m] of this.cats)
            if (!alive.has(id)) {
                this.dynamic.remove(m);
                this.cats.delete(id);
            }

        // The mouse: slides between cells, hops as it steps, turns red as it strains, flies up when caught.
        let m = this.slidePos(this.mouseSlide, s.mouse, now);
        this.mouseDrawn = m;
        if (this.bump) {
            const t = (now - this.bump.start) / BUMP_MS;
            if (t >= 1)
                this.bump = null;
            else {
                const amt = Math.sin(t * Math.PI) * 0.12;
                m = { x: m.x + (this.bump.dir.x - s.mouse.x) * amt, y: m.y + (this.bump.dir.y - s.mouse.y) * amt };
            }
        }
        const moving = this.mouseSlide ? clamp01((now - this.mouseSlide.start) / Math.max(1, this.mouseSlide.dur)) : 1;
        const mouse = this.mouse;
        const angle = { right: 0, left: Math.PI, up: Math.PI / 2, down: -Math.PI / 2 }[facing] ?? 0;
        mouse.rotation.y = angle;
        const [fur, shade] = furColours();
        const h = heat(s);
        mouse.userData.fur.color.set(fur).lerp(col("#ff6a55"), h * 0.8);
        mouse.userData.shade.color.set(shade).lerp(col("#c8323a"), h * 0.8);
        if (h > 0.3 && motion && Math.random() < h * 0.3)
            this.dust({ x: m.x, y: m.y }, now, 1);
        const away = s.phase === "caught" || s.phase === "overheated";
        if (away && motion) {
            const t = clamp01((now - Math.max(this.caughtAt, this.overheatAt)) / 900);
            mouse.visible = t < 1;
            mouse.position.set(m.x + 0.5, t * 2.5, m.y + 0.5);
            mouse.userData.fig.rotation.x = t * 12;
        }
        else {
            mouse.visible = !away;
            mouse.userData.fig.rotation.x = 0;
            const hopY = motion && moving < 1 ? Math.sin(moving * Math.PI) * 0.15 : 0;
            mouse.position.set(m.x + 0.5, hopY, m.y + 0.5);
            this.lantern.position.set(m.x + 0.5, 0.9, m.y + 0.5);
            const squish = motion && moving < 1 ? 1 + Math.sin(moving * Math.PI) * 0.1 : 1;
            mouse.userData.fig.scale.set(squish, 2 - squish, 1);
        }

        // Floating points.
        this.floaters = this.floaters.filter((f) => {
            const t = (now - f.start) / FLOAT_MS;
            if (t >= 1) {
                this.fx.remove(f.sprite);
                f.sprite.material.map.dispose();
                f.sprite.material.dispose();
                return false;
            }
            f.sprite.position.set(f.at.x + 0.5, 0.9 + (motion ? t * 1.2 : 0), f.at.y + 0.5);
            f.sprite.material.opacity = 1 - t * t;
            return true;
        });
        this.tickParticles(now, dt);

        // The camera: the whole board, or on phones a zoomed window that glides after the mouse. Then shake.
        const v = this.view;
        if (v && this.full) {
            const f = this.full;
            let cx = f.mx, cy = f.my;
            if (v.w < f.w - 1e-6 || v.h < f.h - 1e-6) {
                const mp = this.mouse.position.clone().applyMatrix4(this.camera.matrixWorldInverse);
                const along = (lo, hi, size, at) => (size >= hi - lo ? (lo + hi) / 2 : Math.min(hi - size / 2, Math.max(lo + size / 2, at)));
                const tx = along(f.x0, f.x1, v.w, mp.x);
                const ty = along(f.y0, f.y1, v.h, mp.y);
                if (!this.follow)
                    this.follow = { x: tx, y: ty };
                const k = motion ? 1 - Math.exp(-dt * 6) : 1;
                this.follow.x += (tx - this.follow.x) * k;
                this.follow.y += (ty - this.follow.y) * k;
                cx = this.follow.x;
                cy = this.follow.y;
            }
            let ox = 0, oy = 0;
            if (this.shake) {
                const t = (now - this.shake.start) / 400;
                if (t >= 1)
                    this.shake = null;
                else {
                    const a = this.shake.amount * (1 - t);
                    ox = (Math.random() - 0.5) * a;
                    oy = (Math.random() - 0.5) * a;
                }
            }
            Object.assign(this.camera, { left: cx - v.w / 2 + ox, right: cx + v.w / 2 + ox, top: cy + v.h / 2 + oy, bottom: cy - v.h / 2 + oy });
            this.camera.updateProjectionMatrix();
            this.vignette.position.set(cx, cy, -1);
            this.vignette.scale.set(v.w, v.h, 1);
            this.edgeMarkers(cx, cy, v);
        }
        this.renderer.render(this.scene, this.camera);
    }
}
