import { T as TUNNEL_ROOF, f as BLOCK_HEIGHTS, g as FLOOR_THICKNESS, i as gapRuns, r as cellAt, t as bridgedRoad } from "./road-C_TJxNQc.js";
import "./serverQuestions-Cgvqi0_2.js";
import { An as Vector3, B as ExtrudeGeometry, Cn as TorusGeometry, Dt as Matrix4, E as ConeGeometry, F as DirectionalLight, Ht as PerspectiveCamera, J as GridHelper, Kt as Points, Nt as MeshStandardMaterial, Ot as Mesh, W as Fog, Wt as PlaneGeometry, Y as Group, _ as BufferGeometry, an as SRGBColorSpace, b as CatmullRomCurve3, d as AmbientLight, g as BufferAttribute, h as BoxGeometry, i as PMREMGenerator, jt as MeshLambertMaterial, k as CylinderGeometry, kn as Vector2, kt as MeshBasicMaterial, l as WebGLRenderer, ln as Shape, mn as SphereGeometry, qt as PointsMaterial, rn as RepeatWrapping, rt as InstancedMesh, sn as Scene, v as CanvasTexture, w as Color, wn as TubeGeometry, x as CircleGeometry, y as CapsuleGeometry } from "./index-BBKM3kX_.js";
import { t as RoomEnvironment } from "./RoomEnvironment-CTVQCpZr.js";
import { i as EffectComposer, n as RenderPass, r as OutputPass, t as UnrealBloomPass } from "./UnrealBloomPass-BAW3Do3N.js";
//#region shared/circuit/maths.ts
var FRACTION = /^(?:(\d+) )?(\d+)\/(\d+)$/;
function signText(label) {
	const f = FRACTION.exec(label.trim());
	return f ? {
		kind: "fraction",
		whole: f[1] ?? null,
		top: f[2],
		bottom: f[3]
	} : {
		kind: "text",
		text: label.trim()
	};
}
//#endregion
//#region src/games/circuit/art/paint/worlds/cloud-800.webp
var cloud_800_default = new URL("cloud-800-D6j-Xpu8.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/worlds/cloud.webp
var cloud_default = new URL("cloud-B23pid-P.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/worlds/gpu-800.webp
var gpu_800_default = new URL("gpu-800-QFOyOl1r.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/worlds/gpu.webp
var gpu_default = new URL("gpu-CRdy-sWA.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/worlds/memory-800.webp
var memory_800_default = new URL("memory-800-e9GeOx8J.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/worlds/memory.webp
var memory_default = new URL("memory-C1PUH2_L.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/worlds/motherboard-800.webp
var motherboard_800_default = new URL("motherboard-800-Ch3XoQZQ.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/worlds/motherboard.webp
var motherboard_default = new URL("motherboard-Mn-RVwby.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/worlds/quantum-800.webp
var quantum_800_default = new URL("quantum-800-DJPWVK8c.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/worlds/quantum.webp
var quantum_default = new URL("quantum-D8oP4AlL.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/racer.ts
/**
* The racer, drawn in code (docs/CIRCUIT-PLAN.md decision: "3D glowing racer", crisp at every size): a sleek hover-racer
* with a shiny metal body (it reflects a soft studio light, `racerEnvironment`), a glass cockpit, swept wings with neon
* edges, twin engines whose flames grow with speed, and a soft pool of light on the road under it. About 0.62 wide and
* 1.05 long (a lane is 1.0). It faces −z (down the road); the renderer moves, banks and tilts the whole group.
*/
/** A soft studio light for shiny materials (only the racer's materials use it). */
function racerEnvironment(renderer) {
	const pmrem = new PMREMGenerator(renderer);
	const room = new RoomEnvironment();
	const texture = pmrem.fromScene(room, .04).texture;
	room.dispose();
	pmrem.dispose();
	return texture;
}
/** The body seen from above: a pointed nose, a waist, wide hips and a flat tail (x across, y along: +y is the nose). */
function bodyShape() {
	const s = new Shape();
	s.moveTo(0, .55);
	s.bezierCurveTo(.07, .45, .12, .25, .14, .05);
	s.bezierCurveTo(.2, -.12, .24, -.3, .22, -.45);
	s.lineTo(.08, -.5);
	s.lineTo(-.08, -.5);
	s.lineTo(-.22, -.45);
	s.bezierCurveTo(-.24, -.3, -.2, -.12, -.14, .05);
	s.bezierCurveTo(-.12, .25, -.07, .45, 0, .55);
	return s;
}
/** A swept wing, right side (mirrored for the left). */
function wingShape() {
	const s = new Shape();
	s.moveTo(.12, 0);
	s.lineTo(.34, -.28);
	s.lineTo(.36, -.42);
	s.lineTo(.18, -.36);
	s.lineTo(.12, -.2);
	s.closePath();
	return s;
}
/** A round soft spot of light, for the glow under the racer. */
function glowTexture() {
	const c = document.createElement("canvas");
	c.width = c.height = 64;
	const g = c.getContext("2d");
	if (g) {
		const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
		grad.addColorStop(0, "rgba(255,255,255,1)");
		grad.addColorStop(.35, "rgba(255,255,255,0.45)");
		grad.addColorStop(1, "rgba(255,255,255,0)");
		g.fillStyle = grad;
		g.fillRect(0, 0, 64, 64);
	}
	return new CanvasTexture(c);
}
/** Builds the racer. `colour` is its neon (the edges, engines and under-glow); `own` keeps things to dispose; `rung` is the gold Rung Racer look. */
function createRacer(colour, own, rung = false) {
	const group = new Group();
	const neon = new Color(colour);
	const paint = own(new MeshStandardMaterial(rung ? {
		color: "#f5b301",
		metalness: .85,
		roughness: .22,
		envMapIntensity: 1,
		emissive: "#b45309",
		emissiveIntensity: .3
	} : {
		color: "#2563eb",
		metalness: .35,
		roughness: .28,
		envMapIntensity: .5,
		emissive: "#1d4ed8",
		emissiveIntensity: .35
	}));
	const trim = own(new MeshStandardMaterial({
		color: "#0b1022",
		metalness: .6,
		roughness: .4
	}));
	const bodyGeo = own(new ExtrudeGeometry(bodyShape(), {
		depth: .08,
		bevelEnabled: true,
		bevelThickness: .035,
		bevelSize: .03,
		bevelSegments: 3,
		curveSegments: 16
	}));
	bodyGeo.rotateX(-Math.PI / 2);
	const body = new Mesh(bodyGeo, [paint, trim]);
	body.position.y = .02;
	group.add(body);
	const spineGeo = own(new CapsuleGeometry(.06, .55, 4, 10));
	spineGeo.rotateX(Math.PI / 2);
	const spine = new Mesh(spineGeo, paint);
	spine.scale.set(1.3, .7, 1);
	spine.position.set(0, .13, .05);
	group.add(spine);
	if (rung) {
		const rungMat = own(new MeshStandardMaterial({
			color: "#3b2400",
			metalness: .5,
			roughness: .4
		}));
		const rungGeo = own(new BoxGeometry(.2, .012, .025));
		for (let i = 0; i < 4; i++) {
			const bar = new Mesh(rungGeo, rungMat);
			bar.position.set(0, .168, .22 - i * .08);
			group.add(bar);
		}
	}
	const outline = bodyShape().getSpacedPoints(80).map((p) => new Vector3(p.x * 1.04, .075, -p.y * 1.04));
	const outlineMat = own(new MeshBasicMaterial({ color: neon.clone().multiplyScalar(1.5) }));
	group.add(new Mesh(own(new TubeGeometry(new CatmullRomCurve3(outline, true), 160, .015, 6, true)), outlineMat));
	const glass = own(new MeshStandardMaterial({
		color: "#0e1f3d",
		metalness: .1,
		roughness: .05,
		envMapIntensity: 2.2,
		emissive: neon,
		emissiveIntensity: .12
	}));
	const cockpit = new Mesh(own(new SphereGeometry(.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)), glass);
	cockpit.scale.set(.95, .75, 2);
	cockpit.position.set(0, .16, -.08);
	group.add(cockpit);
	const neonMat = own(new MeshBasicMaterial({ color: neon.clone().multiplyScalar(1.6) }));
	const wingGeo = own(new ExtrudeGeometry(wingShape(), {
		depth: .025,
		bevelEnabled: true,
		bevelThickness: .01,
		bevelSize: .01,
		bevelSegments: 1
	}));
	wingGeo.rotateX(-Math.PI / 2);
	for (const side of [1, -1]) {
		const wing = new Mesh(wingGeo, paint);
		wing.scale.x = side;
		wing.position.y = .06;
		group.add(wing);
		const edge = new Mesh(own(new BoxGeometry(.3, .018, .018)), neonMat);
		edge.position.set(side * .235, .1, .14);
		edge.rotation.y = side * -.92;
		group.add(edge);
		const stripe = new Mesh(own(new BoxGeometry(.014, .014, .62)), neonMat);
		stripe.position.set(side * .155, .135, .02);
		stripe.rotation.y = side * -.08;
		group.add(stripe);
	}
	const nozzleMat = own(new MeshBasicMaterial({ color: neon.clone().multiplyScalar(2.2) }));
	const flameMat = own(new MeshBasicMaterial({
		color: neon.clone().lerp(new Color("#ffffff"), .35).multiplyScalar(1.4),
		transparent: true,
		opacity: .85,
		blending: 2,
		depthWrite: false
	}));
	const podGeo = own(new CylinderGeometry(.06, .07, .22, 14));
	podGeo.rotateX(Math.PI / 2);
	const nozzleGeo = own(new CircleGeometry(.05, 16));
	const flameGeo = own(new ConeGeometry(.05, 1, 12, 1, true));
	flameGeo.rotateX(Math.PI / 2);
	flameGeo.translate(0, 0, .5);
	const flames = [];
	for (const side of [1, -1]) {
		const pod = new Mesh(podGeo, trim);
		pod.position.set(side * .12, .1, .42);
		group.add(pod);
		const nozzle = new Mesh(nozzleGeo, nozzleMat);
		nozzle.position.set(side * .12, .1, .532);
		group.add(nozzle);
		const flame = new Mesh(flameGeo, flameMat);
		flame.position.set(side * .12, .1, .53);
		group.add(flame);
		flames.push(flame);
	}
	const glowMat = own(new MeshBasicMaterial({
		map: own(glowTexture()),
		color: neon,
		transparent: true,
		opacity: .5,
		blending: 2,
		depthWrite: false
	}));
	const under = new Mesh(own(new PlaneGeometry(.9, 1.3)), glowMat);
	under.rotation.x = -Math.PI / 2;
	group.add(under);
	return {
		group,
		update(speed, height, time, reduced) {
			const bob = reduced ? 0 : Math.sin(time * 6) * .012;
			body.position.y = .02 + bob;
			under.position.y = -height - .1;
			glowMat.opacity = Math.max(0, .5 - height * .25);
			const flicker = reduced ? 1 : .85 + Math.random() * .3;
			for (const f of flames) f.scale.set(1, 1, (.08 + speed * .42) * flicker);
			flameMat.opacity = .45 + speed * .45;
			nozzleMat.color.copy(neon).multiplyScalar(1.4 + speed * 1.2);
		}
	};
}
//#endregion
//#region src/games/circuit/art/paint/tiles/gel.webp
var gel_default = new URL("gel-BGyCmUJX.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/tiles/overclock.webp
var overclock_default = new URL("overclock-CYnYl7VX.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/tiles/recharge.webp
var recharge_default = new URL("recharge-xSgBa6EK.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/tiles/resistor.webp
var resistor_default = new URL("resistor-CHEUSU3p.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/tiles/short.webp
var short_default = new URL("short-DhnYyyiV.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/tiles/trace.webp
var trace_default = new URL("trace-Dmm1n1an.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/textures.ts
/**
* Circuit Racer's tile pictures. Each is a square that covers one road cell, seen from above, the far end at the top. They
* start drawn in code on small canvases, and the paintings (Stage 5, art/paint/tiles) are drawn over them once loaded,
* tinted to each world's colours, with the lane's faint rim kept on top. A painting that can't load leaves the drawn tile.
*/
var SIZE = 128;
function canvas(draw) {
	const c = document.createElement("canvas");
	c.width = c.height = SIZE;
	const g = c.getContext("2d");
	if (g) draw(g);
	const t = new CanvasTexture(c);
	t.colorSpace = SRGBColorSpace;
	t.anisotropy = 4;
	return t;
}
/** Board green with gold traces and solder dots: the plain road. */
function board(g, base, line) {
	g.fillStyle = base;
	g.fillRect(0, 0, SIZE, SIZE);
	g.strokeStyle = line;
	g.lineWidth = 4;
	g.beginPath();
	g.moveTo(28, 0);
	g.lineTo(28, 50);
	g.lineTo(48, 70);
	g.lineTo(48, 128);
	g.moveTo(96, 0);
	g.lineTo(96, 128);
	g.stroke();
	g.fillStyle = line;
	for (const [x, y] of [
		[28, 50],
		[48, 70],
		[96, 34],
		[96, 98]
	]) {
		g.beginPath();
		g.arc(x, y, 6, 0, Math.PI * 2);
		g.fill();
	}
	g.strokeStyle = "rgba(160,255,220,0.35)";
	g.lineWidth = 3;
	g.strokeRect(1.5, -2, 125, 132);
}
/** Each world's plain trace: board colour and its traces (Stage 4). */
var BOARDS = {
	motherboard: ["#0b3b2c", "#d8b24a"],
	graphics: ["#3a0f0a", "#ff8a3d"],
	memory: ["#0a1d38", "#7fa3cf"],
	cloud: ["#123150", "#67cfe3"],
	quantum: ["#26093f", "#f5c542"]
};
/**
* Each world's tint over the painted plain road (and the data-cable floor), so every world's road wears its own colour:
* null keeps the painting's own teal and gold.
*/
var TINTS = {
	motherboard: null,
	graphics: "#ff6a2a",
	memory: "#6aa8ff",
	cloud: "#7ee8ff",
	quantum: "#c06bff"
};
var PAINTED = {
	trace: trace_default,
	tunnel: trace_default,
	overclock: overclock_default,
	resistor: resistor_default,
	short: short_default,
	gel: gel_default,
	recharge: recharge_default
};
/** How the painting is coloured for this tile: [tint, strength] (the tunnel is the plain road in data-cable teal, darker). */
var tintFor = (kind, world) => kind === "tunnel" ? ["#2dd4bf", .7] : kind === "trace" && TINTS[world] ? [TINTS[world], .6] : null;
var PAINT_SIZE = 256;
/** Draws a loaded painting over a tile's canvas: stretched to the square (overclock and recharge aren't quite square, so this
* sets their repeat by their own size), tinted, darkened a little for the tunnel, the faint lane rim on top. */
function paintOver(texture, img, kind, world) {
	const c = texture.image;
	c.width = c.height = PAINT_SIZE;
	const g = c.getContext("2d");
	if (!g) return;
	g.drawImage(img, 0, 0, PAINT_SIZE, PAINT_SIZE);
	const tint = tintFor(kind, world);
	if (tint) {
		g.globalCompositeOperation = "color";
		g.globalAlpha = tint[1];
		g.fillStyle = tint[0];
		g.fillRect(0, 0, PAINT_SIZE, PAINT_SIZE);
		g.globalAlpha = 1;
		g.globalCompositeOperation = "source-over";
	}
	if (kind === "tunnel") {
		g.fillStyle = "rgba(4, 10, 24, 0.35)";
		g.fillRect(0, 0, PAINT_SIZE, PAINT_SIZE);
	}
	g.strokeStyle = "rgba(160,255,220,0.35)";
	g.lineWidth = 5;
	g.strokeRect(2.5, -4, 251, 264);
	texture.needsUpdate = true;
}
/** The tiles for a world: drawn now, painted as soon as the paintings load (`painted` false keeps the drawn ones). */
function tileTextures(world = "motherboard", painted = true) {
	const tiles = drawnTiles(world);
	if (painted && typeof Image !== "undefined") for (const kind of Object.keys(PAINTED)) {
		const img = new Image();
		img.decoding = "async";
		img.onload = () => paintOver(tiles[kind], img, kind, world);
		img.src = PAINTED[kind];
	}
	return tiles;
}
function drawnTiles(world) {
	return {
		trace: canvas((g) => board(g, BOARDS[world][0], BOARDS[world][1])),
		overclock: canvas((g) => {
			board(g, "#06402a", "#2bd36b");
			g.fillStyle = "#7dffa8";
			for (const y of [
				12,
				58,
				104
			]) {
				g.beginPath();
				g.moveTo(64, y);
				g.lineTo(104, y + 30);
				g.lineTo(84, y + 30);
				g.lineTo(64, y + 15);
				g.lineTo(44, y + 30);
				g.lineTo(24, y + 30);
				g.closePath();
				g.fill();
			}
		}),
		resistor: canvas((g) => {
			g.fillStyle = "#5a3a0a";
			g.fillRect(0, 0, SIZE, SIZE);
			[
				"#ffb21e",
				"#c76a00",
				"#ffd76a",
				"#8a4a00"
			].forEach((c, i) => {
				g.fillStyle = c;
				g.fillRect(0, 10 + i * 30, SIZE, 14);
			});
		}),
		short: canvas((g) => {
			g.fillStyle = "#3a0508";
			g.fillRect(0, 0, SIZE, SIZE);
			g.strokeStyle = "#ff3b3b";
			g.lineWidth = 5;
			g.beginPath();
			g.moveTo(10, 20);
			g.lineTo(50, 50);
			g.lineTo(30, 70);
			g.lineTo(80, 110);
			g.lineTo(70, 80);
			g.lineTo(118, 60);
			g.moveTo(90, 10);
			g.lineTo(70, 40);
			g.lineTo(100, 45);
			g.stroke();
			g.fillStyle = "#ffb3b3";
			g.font = "bold 40px system-ui";
			g.textAlign = "center";
			g.fillText("⚡", 64, 78);
		}),
		gel: canvas((g) => {
			const grad = g.createLinearGradient(0, 0, SIZE, SIZE);
			grad.addColorStop(0, "#9ff3ff");
			grad.addColorStop(.5, "#3fb6e0");
			grad.addColorStop(1, "#bff8ff");
			g.fillStyle = grad;
			g.fillRect(0, 0, SIZE, SIZE);
			g.strokeStyle = "rgba(255,255,255,0.7)";
			g.lineWidth = 3;
			for (let i = -128; i < SIZE; i += 32) {
				g.beginPath();
				g.moveTo(i, SIZE);
				g.lineTo(i + SIZE, 0);
				g.stroke();
			}
		}),
		recharge: canvas((g) => {
			g.fillStyle = "#061a3a";
			g.fillRect(0, 0, SIZE, SIZE);
			g.strokeStyle = "#38bdf8";
			g.lineWidth = 10;
			g.beginPath();
			g.arc(64, 64, 40, 0, Math.PI * 2);
			g.stroke();
			g.fillStyle = "#bae6fd";
			g.fillRect(52, 40, 8, 22);
			g.fillRect(68, 40, 8, 22);
			g.fillRect(44, 60, 40, 20);
		}),
		tunnel: canvas((g) => board(g, "#14213d", "#5eead4"))
	};
}
/** The top of a chip: dark with a little bright logo and pins along the sides. */
function chipTexture(colour) {
	return canvas((g) => {
		g.fillStyle = "#10131c";
		g.fillRect(0, 0, SIZE, SIZE);
		g.strokeStyle = colour;
		g.lineWidth = 6;
		g.strokeRect(10, 10, 108, 108);
		g.fillStyle = colour;
		g.beginPath();
		g.arc(64, 64, 16, 0, Math.PI * 2);
		g.fill();
		for (let i = 0; i < 6; i++) {
			g.fillRect(16 + i * 18, 0, 8, 8);
			g.fillRect(16 + i * 18, 120, 8, 8);
		}
	});
}
//#endregion
//#region src/games/circuit/renderer.ts
/**
* Draws a Circuit Racer road with three.js and bloom (docs/CIRCUIT-PLAN.md, sections 3 and 6): glowing circuit-board tiles
* from the road grid, chips for blocks, half-pipe data cables for tunnels, a giant port at the finish, a dark computer
* cosmos behind, and the glowing 3D racer with a spark trail. Data gates (Stage 3) get an answer sign over each lane, and
* after the split the right lane lights up with overclock arrows. Loaded only when a race opens (RaceScreen imports it lazily).
* It never changes the race: it reads two physics states and draws `alpha` of the way between them.
*
* The physics' x is across (lanes 0 to 7), y up and z along the road. The picture uses x − 3.5 across, y up and −z
* forward, so the road runs away from the camera.
*/
/**
* Each world's look (Stage 4): its painted backdrop far behind the road (the 800-wide copy on small screens, the full one on
* big screens: Stage 5), the fog it fades into, the neon rims and the checkpoint arches.
*/
var LOOKS = {
	motherboard: {
		sky: motherboard_800_default,
		big: motherboard_default,
		fog: "#050616",
		rim: "#22e3ff",
		grid: ["#7c3aed", "#312e81"]
	},
	graphics: {
		sky: gpu_800_default,
		big: gpu_default,
		fog: "#14070a",
		rim: "#ff7a3d",
		grid: ["#f97316", "#7c2d12"]
	},
	memory: {
		sky: memory_800_default,
		big: memory_default,
		fog: "#06101f",
		rim: "#7dd3fc",
		grid: ["#38bdf8", "#1e3a8a"]
	},
	cloud: {
		sky: cloud_800_default,
		big: cloud_default,
		fog: "#0c2238",
		rim: "#a5f3fc",
		grid: ["#67e8f9", "#155e75"]
	},
	quantum: {
		sky: quantum_800_default,
		big: quantum_default,
		fog: "#12061f",
		rim: "#c084fc",
		grid: ["#e879f9", "#581c87"]
	}
};
/** The sky painting is shown this much bigger than "cover", so it has room to drift (the parallax). */
var SKY_ZOOM = 1.08;
var HALF = 7 / 2;
var X = (x) => x - HALF;
var CELL_KIND = {
	"-": "trace",
	">": "overclock",
	r: "resistor",
	x: "short",
	g: "gel",
	"+": "recharge",
	t: "tunnel",
	"?": "trace"
};
var CHIP_COLOURS = {
	"1": "#22d3ee",
	"2": "#e879f9",
	"3": "#facc15"
};
/**
* `gates`: with maths on, what each gate lane's sign shows (as `road.gates[g].lanes`; null: no sign); gate lanes then look like
* plain trace until the split. Null with maths off: every gate lane is overclock and looks it.
*/
function createView(canvas, road, opts) {
	const disposables = [];
	const own = (thing) => (disposables.push(thing), thing);
	let low = opts.low ?? false;
	const renderer = new WebGLRenderer({
		canvas,
		antialias: !low,
		powerPreference: "high-performance"
	});
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.5));
	renderer.toneMapping = 4;
	const scene = new Scene();
	const look = LOOKS[road.def.world] ?? LOOKS.motherboard;
	const fogColour = new Color(look.fog);
	scene.fog = new Fog(fogColour, 18, 60);
	scene.background = own(skyTexture());
	let skyArt = null;
	const bigScreen = typeof window !== "undefined" && window.innerWidth * (window.devicePixelRatio || 1) > 1e3 && !low;
	const skyImage = new Image();
	skyImage.onload = () => {
		if (disposed) return;
		const t = own(new CanvasTexture(voidBelow(skyImage, look.fog)));
		t.colorSpace = SRGBColorSpace;
		skyArt = t;
		scene.background = t;
		stars.visible = false;
		coverSky();
	};
	skyImage.src = bigScreen ? look.big : look.sky;
	const coverSky = () => {
		const img = skyArt?.image;
		if (!skyArt || !img) return;
		const screen = width / height;
		const art = img.width / img.height;
		if (screen > art) skyArt.repeat.set(1 / SKY_ZOOM, art / screen / SKY_ZOOM);
		else skyArt.repeat.set(screen / art / SKY_ZOOM, 1 / SKY_ZOOM);
		skyArt.offset.set((1 - skyArt.repeat.x) / 2, (1 - skyArt.repeat.y) / 2);
	};
	/** The slow parallax: the painting drifts against the racer's side-to-side move and rises slowly along the road. */
	const driftSky = (across, along) => {
		if (!skyArt || opts.reduced) return;
		const roomX = 1 - skyArt.repeat.x;
		const roomY = 1 - skyArt.repeat.y;
		skyArt.offset.set(roomX * (.5 + across * .35), roomY * (.15 + along * .7));
	};
	let disposed = false;
	const camera = new PerspectiveCamera(62, 16 / 9, .1, 200);
	scene.add(new AmbientLight("#8aa0ff", .9));
	const sun = new DirectionalLight("#ffffff", 1.4);
	sun.position.set(-3, 8, 4);
	scene.add(sun);
	const textures = tileTextures(road.def.world);
	Object.values(textures).forEach((t) => own(t));
	textures.overclock.wrapS = textures.overclock.wrapT = RepeatWrapping;
	const sideMat = own(new MeshLambertMaterial({
		color: "#0a1020",
		emissive: "#0b2a3a",
		emissiveIntensity: .6
	}));
	const tileMats = {};
	for (const kind of Object.keys(textures)) {
		const glow = kind === "short" ? 1 : kind === "recharge" || kind === "overclock" ? .75 : kind === "gel" ? .3 : .42;
		tileMats[kind] = own(new MeshLambertMaterial({
			map: textures[kind],
			emissive: "#ffffff",
			emissiveMap: textures[kind],
			emissiveIntensity: glow
		}));
	}
	const slab = own(new BoxGeometry(1, FLOOR_THICKNESS, 1));
	const cells = {
		trace: [],
		overclock: [],
		resistor: [],
		short: [],
		gel: [],
		recharge: [],
		tunnel: []
	};
	const blocks = {
		"1": [],
		"2": [],
		"3": []
	};
	const edges = [];
	const rings = [];
	const cables = [];
	for (let row = 0; row < road.length; row++) for (let lane = 0; lane < 7; lane++) {
		const c = cellAt(road, lane, row);
		if (c === ".") continue;
		if (c === "1" || c === "2" || c === "3") blocks[c].push([lane, row]);
		else if (c === "?") cells[opts.gates ? "trace" : "overclock"].push([lane, row]);
		else cells[CELL_KIND[c]].push([lane, row]);
		if (c === "t") cables.push([lane, row]);
		if (c === "+" && cellAt(road, lane, row - 1) !== "+") rings.push([lane, row]);
		if (cellAt(road, lane - 1, row) === ".") edges.push([lane, row]);
		if (cellAt(road, lane + 1, row) === ".") edges.push([lane + 1, row]);
	}
	const m = new Matrix4();
	const instanced = (geo, mat, at, place) => {
		if (!at.length) return null;
		const mesh = new InstancedMesh(geo, mat, at.length);
		at.forEach(([lane, row], i) => mesh.setMatrixAt(i, place(lane, row)));
		mesh.instanceMatrix.needsUpdate = true;
		mesh.frustumCulled = false;
		scene.add(mesh);
		return mesh;
	};
	for (const kind of Object.keys(cells)) instanced(slab, [
		sideMat,
		sideMat,
		tileMats[kind],
		sideMat,
		sideMat,
		sideMat
	], cells[kind], (lane, row) => m.makeTranslation(X(lane + .5), -FLOOR_THICKNESS / 2, -(row + .5)));
	const bridgeRuns = [];
	if (opts.guide) {
		const filled = bridgedRoad(road, road.length);
		const bridgeMat = own(new MeshBasicMaterial({
			color: new Color("#67e8f9").multiplyScalar(.9),
			transparent: true,
			opacity: .38,
			depthWrite: false
		}));
		const bridgeGeo = own(new BoxGeometry(.94, .04, 1));
		for (const run of gapRuns(road)) {
			const at = [];
			for (let row = run.first; row <= run.last; row++) for (let lane = 0; lane < 7; lane++) if (cellAt(filled, lane, row) !== ".") at.push([lane, row]);
			const mesh = instanced(bridgeGeo, bridgeMat, at, (lane, row) => m.makeTranslation(X(lane + .5), -.02, -(row + .5)));
			if (mesh) bridgeRuns.push({
				first: run.first,
				mesh
			});
		}
	}
	const rimMat = own(new MeshBasicMaterial({ color: new Color(look.rim).multiplyScalar(1.25) }));
	const cpMat = own(new MeshBasicMaterial({ color: new Color("#facc15").multiplyScalar(.9) }));
	const cpBar = own(new BoxGeometry(1, 1, 1));
	for (const row of road.checkpoints) {
		const arch = new Group();
		for (const [w, h, x, y, d] of [
			[
				7.6,
				.1,
				0,
				2.6,
				.1
			],
			[
				.1,
				2.6,
				-3.8,
				1.3,
				.1
			],
			[
				.1,
				2.6,
				3.8,
				1.3,
				.1
			],
			[
				7,
				.02,
				0,
				.01,
				.12
			]
		]) {
			const bar = new Mesh(cpBar, cpMat);
			bar.scale.set(w, h, d);
			bar.position.set(x, y, 0);
			arch.add(bar);
		}
		arch.position.set(0, 0, -row);
		scene.add(arch);
	}
	instanced(own(new BoxGeometry(.05, .07, 1)), rimMat, edges, (x, row) => m.makeTranslation(X(x), .01, -(row + .5)));
	for (const h of [
		"1",
		"2",
		"3"
	]) {
		const height = BLOCK_HEIGHTS[h] + FLOOR_THICKNESS;
		const top = own(chipTexture(CHIP_COLOURS[h]));
		const topMat = own(new MeshLambertMaterial({
			map: top,
			emissive: "#ffffff",
			emissiveMap: top,
			emissiveIntensity: .9
		}));
		const bodyMat = own(new MeshLambertMaterial({
			color: "#141827",
			emissive: CHIP_COLOURS[h],
			emissiveIntensity: .12
		}));
		instanced(own(new BoxGeometry(.96, height, .96)), [
			bodyMat,
			bodyMat,
			topMat,
			bodyMat,
			bodyMat,
			bodyMat
		], blocks[h], (lane, row) => m.makeTranslation(X(lane + .5), BLOCK_HEIGHTS[h] - height / 2, -(row + .5)));
	}
	const cableGeo = own(new CylinderGeometry(.5, .5, 1, 14, 1, true, -Math.PI / 2, Math.PI));
	cableGeo.rotateX(Math.PI / 2);
	const cableMat = own(new MeshBasicMaterial({
		color: "#5eead4",
		transparent: true,
		opacity: .28,
		side: 2,
		depthWrite: false
	}));
	const s = new Matrix4();
	instanced(cableGeo, cableMat, cables, (lane, row) => m.makeTranslation(X(lane + .5), 0, -(row + .5)).multiply(s.makeScale(1, TUNNEL_ROOF * 2 + .1, 1)));
	const ringMat = own(new MeshBasicMaterial({ color: new Color("#38bdf8").multiplyScalar(1.8) }));
	instanced(own(new TorusGeometry(.42, .05, 8, 24)), ringMat, rings, (lane, row) => m.makeTranslation(X(lane + .5), .5, -(row + .1)));
	const gateSigns = [];
	const gateArrows = [];
	if (opts.gates) {
		const arrowGeo = own(new PlaneGeometry(.96, 1));
		const arrowMat = own(new MeshBasicMaterial({
			map: textures.overclock,
			color: new Color("#ffffff").multiplyScalar(1.3),
			transparent: true,
			depthWrite: false
		}));
		const archMat = own(new MeshBasicMaterial({ color: new Color("#a78bfa").multiplyScalar(1.6) }));
		const barGeo = own(new BoxGeometry(1, 1, 1));
		road.gates.forEach((gate, g) => {
			const labels = opts.gates?.[g] ?? [];
			const z = -(gate.first - .6);
			const left = Math.min(...gate.lanes) - .3;
			const right = Math.max(...gate.lanes) + 1.3;
			const spacing = Math.min(2, ...gate.lanes.slice(1).map((l, i) => l - gate.lanes[i]));
			const signW = Math.min(1.9, spacing * .96);
			const signH = signW * .66;
			const signY = 1.15 + signH / 2;
			const top = signY + signH / 2 + .12;
			const signGeo = own(new PlaneGeometry(signW, signH));
			const arch = new Group();
			for (const [w, h, x, y] of [
				[
					right - left + .1,
					.1,
					(X(left) + X(right)) / 2,
					top
				],
				[
					.1,
					top,
					X(left),
					top / 2
				],
				[
					.1,
					top,
					X(right),
					top / 2
				]
			]) {
				const bar = new Mesh(barGeo, archMat);
				bar.scale.set(w, h, .08);
				bar.position.set(x, y, z);
				arch.add(bar);
			}
			scene.add(arch);
			const signs = [];
			gate.lanes.forEach((lane, i) => {
				const label = labels[i];
				if (label === null || label === void 0) return;
				const tex = own(signTexture(label));
				const mat = own(new MeshBasicMaterial({
					map: tex,
					transparent: true,
					toneMapped: false
				}));
				const sign = new Mesh(signGeo, mat);
				sign.position.set(X(lane + .5), signY, z);
				scene.add(sign);
				const floor = new Mesh(signGeo, mat);
				floor.scale.setScalar(Math.min(1, .96 / signW));
				floor.rotation.x = -Math.PI / 2;
				floor.position.set(X(lane + .5), .01, -(gate.first + 1.2));
				scene.add(floor);
				signs.push({
					lane,
					mat
				});
			});
			gateSigns.push(signs);
			const arrows = [];
			for (const lane of gate.lanes) {
				const group = new Group();
				for (let row = gate.first; row <= gate.last; row++) {
					if (cellAt(road, lane, row) !== "?") continue;
					const a = new Mesh(arrowGeo, arrowMat);
					a.rotation.x = -Math.PI / 2;
					a.position.set(X(lane + .5), .005, -(row + .5));
					group.add(a);
				}
				group.visible = false;
				group.userData.lane = lane;
				scene.add(group);
				arrows.push(group);
			}
			gateArrows.push(arrows);
		});
	}
	const port = new Group();
	const portGlow = own(new MeshBasicMaterial({ color: new Color("#4ade80").multiplyScalar(2) }));
	const portBody = own(new MeshLambertMaterial({
		color: "#0c1324",
		emissive: "#103a2a",
		emissiveIntensity: .6
	}));
	const frame = own(new BoxGeometry(1, 1, 1));
	for (const [w, h, x, y] of [
		[
			8.4,
			.3,
			0,
			3.4
		],
		[
			.3,
			3.6,
			-4.05,
			1.6
		],
		[
			.3,
			3.6,
			4.05,
			1.6
		]
	]) {
		const bar = new Mesh(frame, portGlow);
		bar.scale.set(w, h, .3);
		bar.position.set(x, y, 0);
		port.add(bar);
	}
	const socket = new Mesh(frame, portBody);
	socket.scale.set(8, 3.3, .2);
	socket.position.set(0, 1.6, -2.5);
	port.add(socket);
	for (let i = 0; i < 6; i++) {
		const pin = new Mesh(frame, portGlow);
		pin.scale.set(.35, 1.4, .1);
		pin.position.set(-2.6 + i * 1.04, 1.6, -2.35);
		port.add(pin);
	}
	port.position.set(0, 0, -road.length);
	scene.add(port);
	const starGeo = own(new BufferGeometry());
	const starPos = /* @__PURE__ */ new Float32Array(2700);
	for (let i = 0; i < 900; i++) {
		const a = Math.random() * Math.PI * 2;
		const r = 60 + Math.random() * 40;
		starPos.set([
			Math.cos(a) * r,
			-10 + Math.random() * 60,
			Math.sin(a) * r
		], i * 3);
	}
	starGeo.setAttribute("position", new BufferAttribute(starPos, 3));
	const stars = new Points(starGeo, own(new PointsMaterial({
		color: "#a5b4fc",
		size: .35,
		fog: false
	})));
	scene.add(stars);
	const grid = new GridHelper(160, 64, look.grid[0], look.grid[1]);
	own(grid.geometry);
	grid.material.transparent = true;
	grid.material.opacity = .22;
	grid.position.y = -7;
	scene.add(grid);
	scene.environment = own(racerEnvironment(renderer));
	const racerColour = new Color(opts.colour ?? "#22e3ff");
	const ship = createRacer(opts.colour ?? "#22e3ff", own, opts.rung);
	const racer = ship.group;
	scene.add(racer);
	const RIDE = .12;
	const TRAIL = opts.reduced ? 8 : 26;
	const trailPos = new Float32Array(TRAIL * 2 * 3);
	const trailCol = new Float32Array(TRAIL * 2 * 3);
	const trailGeo = own(new BufferGeometry());
	trailGeo.setAttribute("position", new BufferAttribute(trailPos, 3));
	trailGeo.setAttribute("color", new BufferAttribute(trailCol, 3));
	const idx = [];
	for (let i = 0; i < TRAIL - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
	trailGeo.setIndex(idx);
	const trail = new Mesh(trailGeo, own(new MeshBasicMaterial({
		vertexColors: true,
		transparent: true,
		blending: 2,
		depthWrite: false,
		side: 2
	})));
	trail.frustumCulled = false;
	scene.add(trail);
	const history = [];
	const SPARKS = opts.reduced ? 60 : 260;
	const sparkPos = new Float32Array(SPARKS * 3);
	const sparkCol = new Float32Array(SPARKS * 3);
	const sparkVel = new Float32Array(SPARKS * 3);
	const sparkLife = new Float32Array(SPARKS);
	const sparkGeo = own(new BufferGeometry());
	sparkGeo.setAttribute("position", new BufferAttribute(sparkPos, 3));
	sparkGeo.setAttribute("color", new BufferAttribute(sparkCol, 3));
	const sparks = new Points(sparkGeo, own(new PointsMaterial({
		size: .16,
		vertexColors: true,
		transparent: true,
		blending: 2,
		depthWrite: false
	})));
	sparks.frustumCulled = false;
	scene.add(sparks);
	let nextSpark = 0;
	const burst = (at, n, colour, speed, up = 1) => {
		const c = new Color(colour);
		for (let k = 0; k < n; k++) {
			const i = nextSpark;
			nextSpark = (nextSpark + 1) % SPARKS;
			sparkPos.set([
				at.x,
				at.y,
				at.z
			], i * 3);
			const a = Math.random() * Math.PI * 2;
			const v = speed * (.4 + Math.random() * .6);
			sparkVel.set([
				Math.cos(a) * v,
				(.3 + Math.random()) * v * up,
				Math.sin(a) * v
			], i * 3);
			sparkCol.set([
				c.r * 2,
				c.g * 2,
				c.b * 2
			], i * 3);
			sparkLife[i] = .5 + Math.random() * .5;
		}
	};
	const composer = new EffectComposer(renderer);
	composer.addPass(new RenderPass(scene, camera));
	const bloom = new UnrealBloomPass(new Vector2(256, 256), .5, .35, .72);
	composer.addPass(bloom);
	composer.addPass(new OutputPass());
	bloom.enabled = !low;
	const camPos = new Vector3();
	const camLook = new Vector3();
	let cameraSet = false;
	let time = 0;
	let shake = 0;
	let width = 1;
	let height = 1;
	let lastAt = new Vector3();
	let gone = false;
	return {
		draw(prev, cur, alpha, seconds) {
			time += seconds;
			const x = prev.x + (cur.x - prev.x) * alpha;
			const y = prev.y + (cur.y - prev.y) * alpha;
			const z = prev.z + (cur.z - prev.z) * alpha;
			const at = new Vector3(X(x), y + RIDE, -z);
			lastAt = at;
			const dead = cur.outcome !== "racing" && cur.outcome !== "finished";
			gone = dead && cur.outcome !== "outOfBattery" && cur.outcome !== "outOfSignal";
			racer.visible = !gone;
			racer.position.copy(at);
			const sideways = cur.x - prev.x;
			racer.rotation.z += (-sideways * 9 - racer.rotation.z) * .25;
			racer.rotation.x += (cur.vy * .05 - racer.rotation.x) * .25;
			ship.update(cur.vz / 12, Math.max(0, y), time, opts.reduced);
			if (!gone) {
				history.unshift(at.clone().add(new Vector3(0, 0, .5)));
				if (history.length > TRAIL) history.length = TRAIL;
			}
			const speedShare = cur.vz / 12;
			for (let i = 0; i < TRAIL; i++) {
				const p = history[Math.min(i, history.length - 1)] ?? at;
				const w = .07 * (1 - i / TRAIL);
				trailPos.set([
					p.x - w,
					p.y,
					p.z,
					p.x + w,
					p.y,
					p.z
				], i * 6);
				const f = (1 - i / TRAIL) * (.15 + speedShare * .45) * (gone ? 0 : 1);
				const [r, g, b] = [
					racerColour.r * 1.2 * f,
					racerColour.g * 1.2 * f,
					racerColour.b * 1.2 * f
				];
				trailCol.set([
					r,
					g,
					b,
					r,
					g,
					b
				], i * 6);
			}
			trailGeo.attributes.position.needsUpdate = true;
			trailGeo.attributes.color.needsUpdate = true;
			for (let i = 0; i < SPARKS; i++) {
				if (sparkLife[i] <= 0) continue;
				sparkLife[i] -= seconds;
				sparkVel[i * 3 + 1] -= 9 * seconds;
				sparkPos[i * 3] += sparkVel[i * 3] * seconds;
				sparkPos[i * 3 + 1] += sparkVel[i * 3 + 1] * seconds;
				sparkPos[i * 3 + 2] += sparkVel[i * 3 + 2] * seconds;
				if (sparkLife[i] <= 0) sparkCol.fill(0, i * 3, i * 3 + 3);
				else sparkCol.set([
					sparkCol[i * 3] * .97,
					sparkCol[i * 3 + 1] * .97,
					sparkCol[i * 3 + 2] * .97
				], i * 3);
			}
			sparkGeo.attributes.position.needsUpdate = true;
			sparkGeo.attributes.color.needsUpdate = true;
			if (!opts.reduced) {
				textures.overclock.offset.y = time * 1.6 % 1;
				tileMats.short.emissiveIntensity = .8 + Math.random() * .9;
			}
			const pulse = opts.reduced ? 1 : 1.4 + Math.sin(time * 5) * .5;
			ringMat.color.set("#38bdf8").multiplyScalar(pulse);
			portGlow.color.set("#4ade80").multiplyScalar(1.4 + (opts.reduced ? .5 : Math.sin(time * 3) * .5 + .5));
			const tall = width / height < 1;
			const back = tall ? 6.2 : 4.4;
			const lift = tall ? 3 : 2.1;
			const wantPos = new Vector3(at.x * .65, Math.max(0, y) * .6 + lift, at.z + back);
			const wantLook = new Vector3(at.x * .8, Math.max(-1, y) * .5 + .3, at.z - 6);
			if (!cameraSet) {
				camPos.copy(wantPos);
				camLook.copy(wantLook);
				cameraSet = true;
			}
			const follow = dead ? .02 : .18;
			camPos.lerp(wantPos, follow);
			camLook.lerp(wantLook, follow + .05);
			camera.position.copy(camPos);
			if (shake > 0 && !opts.reduced) {
				camera.position.x += (Math.random() - .5) * shake;
				camera.position.y += (Math.random() - .5) * shake;
				shake = Math.max(0, shake - seconds * 1.5);
			}
			camera.lookAt(camLook);
			driftSky(Math.max(-1, Math.min(1, camPos.x / HALF)), Math.min(1, Math.max(0, z / road.length)));
			stars.position.set(camPos.x, 0, camPos.z);
			grid.position.z = Math.round(camPos.z / 2.5) * 2.5;
			composer.render(seconds);
		},
		events(list, state) {
			const at = new Vector3(X(state.x), state.y + RIDE, -state.z);
			for (const e of list) if (e === "crash") {
				burst(at, 120, "#ffb347", 7);
				burst(at, 60, "#ffffff", 5);
				shake = .6;
			} else if (e === "fall") burst(lastAt, 30, "#a78bfa", 2);
			else if (e === "bonk") {
				burst(at.clone().add(new Vector3(0, 0, -.3)), 18, "#fde047", 3);
				shake = Math.max(shake, .15);
			} else if (e === "nudge" || e === "scrape") burst(at, 6, "#67e8f9", 2.5);
			else if (e === "bounce") burst(at, 10, "#ffffff", 2, .5);
			else if (e === "recharge") burst(at, 50, "#38bdf8", 4);
			else if (e === "finish") burst(at, 90, "#4ade80", 6);
			else if (e === "land") burst(at, 4, "#67e8f9", 1.5, .4);
			else if (e === "autopilot") burst(at, 14, "#f0abfc", 2);
			else if (e === "checkpoint") {
				burst(at, 70, "#fde047", 5);
				burst(at, 30, "#ffffff", 3);
			}
		},
		bridgesTo(row) {
			for (const b of bridgeRuns) {
				const keep = b.first < row;
				if (b.mesh.visible && !keep) burst(new Vector3(0, .1, -b.first - .5), 40, "#67e8f9", 3);
				b.mesh.visible = keep;
			}
		},
		gateResult(gate, rightLane) {
			for (const sign of gateSigns[gate] ?? []) sign.mat.color.set(sign.lane === rightLane ? "#86efac" : "#475569");
			for (const a of gateArrows[gate] ?? []) a.visible = a.userData.lane === rightLane;
		},
		restart() {
			for (const signs of gateSigns) for (const sign of signs) sign.mat.color.set("#ffffff");
			for (const arrows of gateArrows) for (const a of arrows) a.visible = false;
			history.length = 0;
			sparkLife.fill(0);
			sparkCol.fill(0);
			cameraSet = false;
			shake = 0;
		},
		respawned(at) {
			history.length = 0;
			cameraSet = false;
			shake = 0;
			burst(new Vector3(X(at.x), at.y + RIDE, -at.z), 60, "#fde047", 4);
		},
		resize(w, h) {
			width = Math.max(1, w);
			height = Math.max(1, h);
			renderer.setSize(width, height, false);
			composer.setSize(width, height);
			bloom.resolution.set(width / 2, height / 2);
			camera.aspect = width / height;
			camera.fov = width / height < 1 ? 78 : 62;
			camera.updateProjectionMatrix();
			coverSky();
		},
		lower() {
			if (low) return false;
			low = true;
			bloom.enabled = false;
			renderer.setPixelRatio(1);
			this.resize(width, height);
			return true;
		},
		dispose() {
			disposed = true;
			disposables.forEach((d) => d.dispose());
			composer.dispose();
			renderer.dispose();
		}
	};
}
/** A gate sign: a dark plate with a glowing rim and the answer in big bright text (fractions stacked). */
function signTexture(label) {
	const c = document.createElement("canvas");
	c.width = 384;
	c.height = 252;
	const g = c.getContext("2d");
	if (g) {
		g.fillStyle = "rgba(6, 10, 30, 0.92)";
		g.strokeStyle = "#c4b5fd";
		g.lineWidth = 12;
		g.beginPath();
		g.roundRect(8, 8, c.width - 16, c.height - 16, 28);
		g.fill();
		g.stroke();
		g.fillStyle = "#f8fafc";
		g.textAlign = "center";
		g.textBaseline = "middle";
		const t = signText(label);
		const fit = (text, size, max) => {
			let s = size;
			g.font = `800 ${s}px system-ui, sans-serif`;
			while (s > 30 && g.measureText(text).width > max) g.font = `800 ${s -= 6}px system-ui, sans-serif`;
		};
		if (t.kind === "text") {
			fit(t.text, 150, c.width - 50);
			g.fillText(t.text, c.width / 2, c.height / 2 + 6);
		} else {
			const cx = t.whole ? c.width / 2 + 50 : c.width / 2;
			if (t.whole) {
				fit(t.whole, 140, 120);
				g.fillText(t.whole, c.width / 2 - 70, c.height / 2 + 6);
			}
			fit(`${t.top}`, 92, 160);
			g.fillText(t.top, cx, c.height / 2 - 52);
			g.fillText(t.bottom, cx, c.height / 2 + 62);
			g.fillRect(cx - 70, c.height / 2 + 2, 140, 10);
		}
	}
	const t = new CanvasTexture(c);
	t.colorSpace = SRGBColorSpace;
	t.anisotropy = 4;
	return t;
}
/**
* A world painting with its lower half faded into a dark void: fully dark from just below the horizon down the middle,
* where the track's gaps look through, while the left and right edges keep a little of the painting's glow.
*/
function voidBelow(img, fog) {
	const c = document.createElement("canvas");
	c.width = img.naturalWidth || img.width;
	c.height = img.naturalHeight || img.height;
	const g = c.getContext("2d");
	if (!g) return c;
	const { width: w, height: h } = c;
	g.drawImage(img, 0, 0, w, h);
	const col = new Color(fog);
	const rgba = (a) => `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},${a})`;
	const down = g.createLinearGradient(0, h * .4, 0, h);
	down.addColorStop(0, rgba(0));
	down.addColorStop(.2, rgba(.55));
	down.addColorStop(.45, rgba(.88));
	down.addColorStop(1, rgba(.97));
	g.fillStyle = down;
	g.fillRect(0, h * .4, w, h * .6);
	const middle = g.createRadialGradient(w / 2, h, 0, w / 2, h, h * .75);
	middle.addColorStop(0, rgba(1));
	middle.addColorStop(.6, rgba(.9));
	middle.addColorStop(1, rgba(0));
	g.fillStyle = middle;
	g.fillRect(0, h * .4, w, h * .6);
	return c;
}
/** A dark navy sky fading to violet at the horizon. */
function skyTexture() {
	const c = document.createElement("canvas");
	c.width = 8;
	c.height = 256;
	const g = c.getContext("2d");
	if (g) {
		const grad = g.createLinearGradient(0, 0, 0, 256);
		grad.addColorStop(0, "#02030a");
		grad.addColorStop(.55, "#0a0b2a");
		grad.addColorStop(.78, "#2a1150");
		grad.addColorStop(1, "#050616");
		g.fillStyle = grad;
		g.fillRect(0, 0, 8, 256);
	}
	const t = new CanvasTexture(c);
	t.colorSpace = SRGBColorSpace;
	return t;
}
//#endregion
export { createView };
