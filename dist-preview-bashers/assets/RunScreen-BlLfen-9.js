const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./renderer-CeRcIR47.js","./config-DBsyBzjs.js","./index-BBKM3kX_.js","./rolldown-runtime-Bk_YeHJf.js","./react-DWkRC8Qv.js","./react-dom-C4ABt8b6.js","./jsx-runtime-bWfWZBRE.js","./AchievementPop-DOZROv5k.js","./registry-CrLE76EO.js","./supabase-DvvZNEBB.js","./classSettings-BdKcg3Cg.js","./profile-Cd519782.js","./teacher-CycJeEhG.js","./useSetting-BROqE9cY.js","./preload-helper-u78yZ8EC.js","./gameFunction-CDIvCaCG.js","./ladder-B3nY03dU.js","./focus-BKraHPbi.js","./ladder-DXE0-xb9.js","./seededRandom-BjQa-DaJ.js","./place-3nR5JgA_.js","./questionLog-BICzmRF_.js","./beanstalk-BHHGMMv-.js","./juniorClasses-Dg4bTUHZ.js","./slips-Bcb8RzFk.js","./help-yJkDNexp.js","./words-Cpi0qzrk.js","./bondMatch-YY4Ly5d2.js","./teacherData-CweowgRv.js","./mathsSwitch-5gxr6yXn.js","./circuit-BWwRrIRK.js","./road-C_TJxNQc.js","./classlive-pHSRIxCZ.js","./teacherData-BP7hMXl-.js","./diamond-BVVZYsyF.js","./config-Bqt0HubR.js","./teacherData-B0evN4Bc.js","./gems-DYn9c8Ny.js","./shortCache-aO8EVQRw.js","./engine-L9p6a3vm.js","./events-Cj9h1v1j.js","./hop-BKaTTk67.js","./words-iRxHyZAE.js","./config-g9syuZYi.js","./items-CN2UkQxX.js","./config-DwYxcrom.js","./words-Dtoh4tj-.js","./korora-CoCRy5em.js","./lizard-ByiGwKy0.js","./dayArc-D4VWiOnm.js","./sister-BibWA0FC.js","./multiplayer-YK1nK4Dy.js","./marble-BxTtwGLK.js","./unlimited-D6gB6xjU.js","./maths-66ldHmIk.js","./neonjump-B0r75DTd.js","./orderup-DCzipNqE.js","./serverQuestions-Cgvqi0_2.js","./mathsQuestion-DdVGBEsE.js","./untimed-BSX7JrLb.js","./parrot-C0nQcUrK.js","./swamphen-rc3U012-.js","./pigeon-DgdmUbW_.js","./words-DYsI2Yp7.js","./pipi-D23Pz7vQ.js","./teacherData-BaLvel9J.js","./robin-CEM3JCnN.js","./showdown--PNW_C8g.js","./stars-708Z1OY9.js","./teacherData-CsN3WQ2d.js","./teacherData-q5Ak8wmU.js","./levels--oYHrn-u.js","./toonflap-uRnMxyIR.js","./teacher-3-udw5T7.js","./trader-Buq9g9Ob.js","./tui-B0yrTmAk.js","./words-B3vrSnKA.js","./words-aBvqv1jx.js","./weka-DrmbI8Cz.js","./registry-nJkNcMrz.css","./audio-ZrG5zczU.js","./AchievementPop-DkIRA3sm.css","./PhoneKit-D21PSKR1.js","./PhoneKit-FPkEaG-j.css","./speech-B5eBjngU.js","./TrophyWonLine-D_vsJW0g.js","./trophies-BX24VIqB.js","./earnedPictures-C7kiZu_8.js","./weta-cheer-BoWFfH2S.js","./weta-cheer-DRuL3NqA.js","./takahe-cheer-CNqj4jct.js","./lizard-sit-Bh9Oz4ff.js","./robin-QeHVh126.js","./sparrow-sit-BW6d21dZ.js","./weta-cheer-D-JdlsG7.js","./weka-sit-A-d9N81O.js","./weka-sit-BD9gOtqy.js","./tui-cheer-DQZS7ma0.js","./weka-cheer-Ck5bn73h.js","./TrophyWonLine-BH0d3k0z.css","./music-FT9h0hzh.js","./GameMusic-D725CURl.js","./GameMusic-Cu5uMJ1k.css","./index-BLyhmGer.css","./unlocks-BMuyowh_.js","./century-trail-Bvtz_V0B.js","./century-C68RitsS.js","./unlocks-BAqHQzWF.css","./MarblePlay-lS0S8pE6.js","./focus-DrfIQcIq.js","./AuthContext-bSOSpC-1.js","./kit-Bej5Vtz7.js","./keyLabels-CTismscV.js","./kit-CxIXvQIa.css","./AvatarImage-CyRJFL-N.js","./MarblePlay-Dp12mK6B.css"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import { r as plainSetup } from "./maths-66ldHmIk.js";
import { l as DT } from "./config-DBsyBzjs.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { A as makeWorld, C as formatSteps, E as clockSteps, L as decodeInputs, M as newRun, P as stepRun, R as inputPlayer, S as infoFor, j as medalFor, w as DIRS, x as paletteFor, z as pushInput } from "./MarblePlay-lS0S8pE6.js";
//#region src/games/marble/controls.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Turning what the student does (keys, a drag, a thumb stick) into one of the engine's 9 inputs.
*
* The view is tilted: "up the screen" is the grid's north-west corner. So the screen's up, right,
* down and left are the grid's NW, NE, SE and SW, and the engine's 8 directions come out of
* the keys' 8 combinations: up+right is straight north on the grid, and so on.
*/
/** A push on the screen (right is +x, up is +y) as a grid direction code 0–8. */
function screenToCode(sx, sy) {
	const gx = sx - sy;
	const gy = -sx - sy;
	if (gx * gx + gy * gy < 1e-9) return 0;
	let best = 0;
	let bestDot = -Infinity;
	for (let code = 1; code <= 8; code++) {
		const dot = DIRS[code][0] * gx + DIRS[code][1] * gy;
		if (dot > bestDot) {
			bestDot = dot;
			best = code;
		}
	}
	return best;
}
var ARROWS = {
	ArrowUp: [0, 1],
	ArrowDown: [0, -1],
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0]
};
var LETTERS = {
	KeyW: [0, 1],
	KeyS: [0, -1],
	KeyA: [-1, 0],
	KeyD: [1, 0]
};
/** One player uses both sets. In a two-player game the arrows are player 1 and W A S D are player 2. */
var KEYS_BOTH = {
	...ARROWS,
	...LETTERS
};
var KEYS_ARROWS = ARROWS;
var KEYS_LETTERS = LETTERS;
/** Which direction keys are down. */
var KeyTracker = class {
	keys;
	down = /* @__PURE__ */ new Set();
	constructor(keys = KEYS_BOTH) {
		this.keys = keys;
	}
	/** True if the key is one this game uses (so the page shouldn't scroll). */
	press(code) {
		if (!(code in this.keys)) return false;
		this.down.add(code);
		return true;
	}
	release(code) {
		this.down.delete(code);
	}
	clear() {
		this.down.clear();
	}
	get any() {
		return this.down.size > 0;
	}
	/** The screen push from the keys: each of x and y is −1, 0 or 1. */
	vector() {
		let x = 0;
		let y = 0;
		for (const code of this.down) {
			x += this.keys[code][0];
			y += this.keys[code][1];
		}
		return [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))];
	}
};
/** A pointer drag as a screen push (the pointer's y grows downwards, the push's y grows up). Null inside the dead zone. */
function dragVector(dx, dy, deadZone) {
	return dx * dx + dy * dy < deadZone * deadZone ? null : [dx, -dy];
}
/**
* Tilting a device as a screen push. beta is the front-back tilt and gamma the left-right tilt (degrees);
* base* is the attitude held as "level". The tilt is turned by the screen's angle (0, 90, 180 or 270) so
* it works with the device turned sideways. Tip the right edge down and the marble goes right; tip the top
* edge away and it goes up the screen. Null inside the dead zone.
*/
function tiltToPush(beta, gamma, baseBeta, baseGamma, screenAngle, deadZoneDeg = 4) {
	const wrap = (d) => ((d + 180) % 360 + 360) % 360 - 180;
	const dx = wrap(gamma - baseGamma);
	const dy = -wrap(beta - baseBeta);
	if (dx * dx + dy * dy < deadZoneDeg * deadZoneDeg) return null;
	const a = (Math.round(screenAngle / 90) * 90 % 360 + 360) % 360;
	if (a === 90) return [-dy, dx];
	if (a === 180) return [-dx, -dy];
	if (a === 270) return [dy, -dx];
	return [dx, dy];
}
//#endregion
//#region src/games/marble/tilt.ts
/**
* Steering by tilting the device (iPads, tablets). Whatever attitude you hold when you turn it on becomes "level".
* The push is read from `push.current` each frame, like the thumb stick's.
*/
var STORE_KEY = "marble-steer";
var WAIT_MS = 1500;
var DEAD_ZONE_DEG = 4;
var savedSteer = () => {
	try {
		const v = localStorage.getItem(STORE_KEY);
		return v === "tilt" || v === "stick" ? v : null;
	} catch {
		return null;
	}
};
var saveSteer = (v) => {
	try {
		localStorage.setItem(STORE_KEY, v);
	} catch {}
};
var screenAngle = () => {
	const a = typeof screen !== "undefined" ? screen.orientation?.angle : void 0;
	if (typeof a === "number") return a;
	const w = window.orientation;
	return typeof w === "number" ? w : 0;
};
function useTilt() {
	const push = (0, import_react.useRef)(null);
	const [state, setState] = (0, import_react.useState)("off");
	const last = (0, import_react.useRef)(null);
	const base = (0, import_react.useRef)(null);
	const listener = (0, import_react.useRef)(null);
	const timer = (0, import_react.useRef)(null);
	const orientationHandler = (0, import_react.useRef)(null);
	const detach = (0, import_react.useCallback)(() => {
		if (listener.current) window.removeEventListener("deviceorientation", listener.current);
		if (orientationHandler.current) window.removeEventListener("orientationchange", orientationHandler.current);
		if (timer.current) clearTimeout(timer.current);
		listener.current = orientationHandler.current = timer.current = null;
		push.current = null;
	}, []);
	/** Level = how the device is held right now. */
	const recentre = (0, import_react.useCallback)(() => {
		if (last.current) base.current = { ...last.current };
	}, []);
	const disable = (0, import_react.useCallback)(() => {
		detach();
		last.current = base.current = null;
		setState("off");
		saveSteer("stick");
	}, [detach]);
	/** Call from a tap: iOS only asks for permission from a tap. */
	const enable = (0, import_react.useCallback)(async () => {
		detach();
		last.current = base.current = null;
		setState("starting");
		const DOE = typeof DeviceOrientationEvent !== "undefined" ? DeviceOrientationEvent : void 0;
		if (!DOE) {
			setState("no-sensor");
			return;
		}
		if (typeof DOE.requestPermission === "function") try {
			if (await DOE.requestPermission() !== "granted") {
				setState("denied");
				return;
			}
		} catch {
			setState("denied");
			return;
		}
		const onEvent = (e) => {
			if (e.beta == null || e.gamma == null) return;
			last.current = {
				beta: e.beta,
				gamma: e.gamma
			};
			if (!base.current) {
				base.current = {
					beta: e.beta,
					gamma: e.gamma
				};
				if (timer.current) clearTimeout(timer.current);
				timer.current = null;
				setState("on");
				saveSteer("tilt");
			}
			const b = base.current;
			push.current = tiltToPush(e.beta, e.gamma, b.beta, b.gamma, screenAngle(), DEAD_ZONE_DEG);
		};
		listener.current = onEvent;
		window.addEventListener("deviceorientation", onEvent);
		orientationHandler.current = () => {
			setTimeout(recentre, 300);
		};
		window.addEventListener("orientationchange", orientationHandler.current);
		timer.current = setTimeout(() => {
			if (!base.current) {
				detach();
				setState("no-sensor");
			}
		}, WAIT_MS);
	}, [detach, recentre]);
	(0, import_react.useEffect)(() => detach, [detach]);
	return {
		push,
		state,
		enable,
		disable,
		recentre
	};
}
//#endregion
//#region src/games/marble/quality.ts
/** Settings for each level. The pixel ratio is capped by the screen's own in `settingsFor`. */
var QUALITY = {
	simple: {
		pixelRatio: 1,
		antialias: false,
		shadows: false,
		shadowMapSize: 0,
		particles: 40,
		trail: false
	},
	normal: {
		pixelRatio: 1.5,
		antialias: true,
		shadows: true,
		shadowMapSize: 1024,
		particles: 150,
		trail: true
	},
	best: {
		pixelRatio: 2,
		antialias: true,
		shadows: true,
		shadowMapSize: 2048,
		particles: 300,
		trail: true
	}
};
/** The settings for a level on a screen with this device pixel ratio. */
function settingsFor(q, dpr) {
	const s = QUALITY[q];
	return {
		...s,
		pixelRatio: Math.max(1, Math.min(s.pixelRatio, dpr || 1))
	};
}
/** Where to start: Chromebooks and ordinary screens begin on Normal; sharp screens (iPad, iMac) on Best. */
function startQuality(userAgent, dpr) {
	if (/CrOS/.test(userAgent) || dpr < 2) return "normal";
	return "best";
}
/** One level lighter (Simple stays Simple). */
function lowerQuality(q) {
	return q === "best" ? "normal" : "simple";
}
function isGoodGuess(guessSeconds, realSeconds) {
	return Number.isFinite(guessSeconds) && guessSeconds > 0 && realSeconds > 0 && Math.abs(guessSeconds - realSeconds) <= realSeconds * .1;
}
//#endregion
//#region src/games/marble/signs.ts
/** An arrow pointing the way the tunnel runs, as it looks on the map (north is up the screen's grid, east to the right). */
function arrowFor(dx, dy) {
	if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? "➡" : "⬅";
	return dy >= 0 ? "⬇" : "⬆";
}
/** The gems of a run, with what each carries (none with maths off). */
function gemSprites(course, setup) {
	return course.gemList.flatMap((gem, id) => {
		const text = setup.gems[gem.trail]?.groups[gem.group]?.labels[gem.spot];
		return text === void 0 ? [] : [{
			id,
			trail: gem.trail,
			x: gem.x,
			y: gem.y,
			tx: Math.floor(gem.x),
			ty: Math.floor(gem.y),
			text
		}];
	});
}
function gateSigns(course, setup) {
	const out = [];
	course.gates.forEach((gate, g) => {
		const info = setup.gates[g];
		gate.tunnels.forEach((tunnel, t) => {
			const [x, y] = tunnel.route[0];
			const [ex, ey] = tunnel.route[2] ?? tunnel.route[tunnel.route.length - 1];
			const label = info?.labels?.[t];
			const arrow = info?.arrow === t;
			if (label === void 0 && !arrow) return;
			out.push({
				gate: g,
				x,
				y,
				tx: Math.floor(x),
				ty: Math.floor(y),
				text: label ?? arrowFor(ex - x, ey - y),
				arrow
			});
		});
	});
	return out;
}
/** How close to a trail's last gems counts as having rolled past the trail. */
var PASSED_RANGE = 1.5;
/** How far along the route (in tiles) a point is: where it lands on the nearest stretch of the route. */
function along(route, x, y) {
	let best = Infinity;
	let pos = 0;
	let run = 0;
	for (let i = 0; i + 1 < route.length; i++) {
		const [ax, ay] = route[i];
		const [bx, by] = route[i + 1];
		const dx = bx - ax;
		const dy = by - ay;
		const len2 = dx * dx + dy * dy;
		const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2)) : 0;
		const d = (ax + t * dx - x) ** 2 + (ay + t * dy - y) ** 2;
		const len = Math.sqrt(len2);
		if (d < best - 1e-9) {
			best = d;
			pos = run + t * len;
		}
		run += len;
	}
	return pos;
}
/** Every stop, gate and gem trail on the course, in the order the track meets them. */
function questionOrder(course) {
	const route = course.def.route;
	const steps = [];
	const sums = /* @__PURE__ */ new Map();
	for (let i = 0; i < course.tiles.length; i++) {
		const s = course.pitAt[i];
		if (s < 0) continue;
		const t = sums.get(s) ?? [
			0,
			0,
			0
		];
		t[0] += i % course.width + .5;
		t[1] += Math.floor(i / course.width) + .5;
		t[2]++;
		sums.set(s, t);
	}
	sums.forEach(([sx, sy, n], s) => steps.push({
		kind: "stop",
		index: s,
		pos: along(route, sx / n, sy / n)
	}));
	course.gates.forEach((g, i) => steps.push({
		kind: "gate",
		index: i,
		pos: along(route, g.sign[0] + .5, g.sign[1] + .5)
	}));
	course.gems.forEach((t, i) => steps.push({
		kind: "gems",
		index: i,
		pos: along(route, t.sign[0] + .5, t.sign[1] + .5)
	}));
	return steps.sort((a, b) => a.pos - b.pos);
}
var near = (x, y, px, py, range) => (px - x) ** 2 + (py - y) ** 2 < range * range;
/**
* The question to show now, if any: the first gate or trail not yet done, and only when nothing before it is still to come and
* the marble is near it. `passed` remembers the trails rolled past (kept by the caller between frames, cleared on a restart).
*/
function questionToShow(course, order, state, passed) {
	const { x, y } = state;
	course.gems.forEach((t, i) => {
		if (t.groups[t.groups.length - 1]?.spots.some(([gx, gy]) => near(x, y, gx, gy, PASSED_RANGE))) passed.add(i);
	});
	const done = (s) => s.kind === "stop" ? state.pitStops.includes(s.index) : s.kind === "gate" ? state.gateChoices[s.index] >= 0 : passed.has(s.index);
	let from = 0;
	order.forEach((s, i) => {
		if (s.kind !== "gems" && done(s)) from = i + 1;
	});
	for (let i = from; i < order.length; i++) {
		const s = order[i];
		if (done(s)) continue;
		if (s.kind === "stop") return null;
		if (s.kind === "gate") {
			const g = course.gates[s.index];
			return near(x, y, g.sign[0] + .5, g.sign[1] + .5, 7) ? {
				kind: "gate",
				index: s.index
			} : null;
		}
		const t = course.gems[s.index];
		if (near(x, y, t.sign[0] + .5, t.sign[1] + .5, 7) || t.groups.some((g) => g.spots.some(([gx, gy]) => near(x, y, gx, gy, 8)))) return {
			kind: "gems",
			index: s.index
		};
	}
	return null;
}
//#endregion
//#region src/games/marble/RunScreen.tsx
/**
* One run of one course: the picture, the clock, the controls and the pause / finish panels.
*
* The physics (shared/marble) moves in fixed 1/60-second steps whatever the screen is doing; this
* file feeds it one input per step, writes the inputs down (so the run can be replayed exactly),
* and asks the renderer to draw the latest state. Nothing is saved from here: it reports the finished
* run through `onDone`.
*/
var import_jsx_runtime = require_jsx_runtime();
/** The longest the game waits for a student to read a gate, in milliseconds. */
var READ_TIME_MS = 1e4;
var shown = (q) => ({
	id: q.slot,
	parts: q.parts,
	spoken: q.spoken,
	choices: q.choices,
	choiceLabels: q.choiceLabels,
	maxLength: q.maxLength,
	input: q.input
});
/** The words on a question, as one line. */
var questionText = (q) => q.parts.map((p) => p === "?" ? "…" : p).join(" ");
var MEDAL = {
	gold: "🥇 Gold",
	silver: "🥈 Silver",
	bronze: "🥉 Bronze"
};
var DEAD_ZONE = 14;
var CHEERS = [
	"Awesome!",
	"Wicked!",
	"Sweet as!",
	"Choice!",
	"Mean!",
	"Ka pai!",
	"Nice one!"
];
var AIR_WORDS = [
	"WHOOSH!",
	"BIG AIR!",
	"WHEEE!"
];
var pick = (list) => list[Math.floor(Math.random() * list.length)];
/** A jump this long in the air (seconds) gets a cheer. */
var BIG_AIR_SECONDS = .6;
/** Rolling this long (seconds) without a fall gets "On a roll!". */
var STREAK_SECONDS = 10;
/** Show a short pop near the top of the stage. It removes itself, never takes a tap, and at most three show at once. */
function showPop(host, text, kind) {
	if (!host) return;
	while (host.childElementCount >= 3) host.firstElementChild?.remove();
	const el = document.createElement("div");
	el.className = `marble-pop marble-pop--${kind}`;
	el.textContent = text;
	host.appendChild(el);
	window.setTimeout(() => el.remove(), 1200);
}
/** Medal glow colours and star count for the finish panel. Purely for show. */
var MEDAL_GLOW = {
	gold: "#facc15",
	silver: "#e2e8f0",
	bronze: "#fb923c"
};
var starsFor = (medal, falls) => medal === "gold" || falls === 0 ? 3 : medal === "silver" || falls <= 1 ? 2 : 1;
/** A time that rolls up from 0 to the real one in about a second. */
function CountUp({ steps }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const el = ref.current;
		if (!el) return;
		if (prefersReducedMotion()) {
			el.textContent = formatSteps(steps);
			return;
		}
		let raf = 0;
		const t0 = performance.now();
		const tick = (t) => {
			const k = Math.min(1, (t - t0) / 1e3);
			el.textContent = formatSteps(steps * (1 - (1 - k) ** 3));
			if (k < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [steps]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		ref,
		children: formatSteps(steps)
	});
}
var CONFETTI_COLOURS = [
	"#ef4444",
	"#facc15",
	"#22c55e",
	"#3b82f6",
	"#ec4899",
	"#f97316",
	"#a78bfa"
];
/** CSS confetti falling over the finish panel: a few more bits for gold. Hidden when motion is reduced. */
function Confetti({ count }) {
	const bits = (0, import_react.useMemo)(() => Array.from({ length: count }, (_, i) => ({
		left: Math.random() * 100,
		delay: Math.random() * 1.6,
		dur: 2.2 + Math.random() * 1.8,
		drift: (Math.random() - .5) * 120,
		spin: 360 + Math.random() * 540,
		colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
		round: i % 4 === 0
	})), [count]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "marble-confetti",
		"aria-hidden": "true",
		children: bits.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
			className: b.round ? "marble-confetti__bit marble-confetti__bit--round" : "marble-confetti__bit",
			style: {
				left: `${b.left}%`,
				background: b.colour,
				animationDelay: `${b.delay}s`,
				animationDuration: `${b.dur}s`,
				"--drift": `${b.drift}px`,
				"--spin": `${b.spin}deg`
			}
		}, i))
	});
}
var prefersReducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
var isCoarse = () => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
function RunScreen({ course, mode, best, canTryHard, ghost, twoPlayer = false, hundred = false, setup: givenSetup, readTime = false, onAnswer, onDone, onAgain, onHard, onExit }) {
	const { soundOn } = useSound();
	const setup = (0, import_react.useMemo)(() => givenSetup ?? plainSetup(course), [givenSetup, course]);
	const answerRef = (0, import_react.useRef)(onAnswer);
	answerRef.current = onAnswer;
	const soundRef = (0, import_react.useRef)(soundOn);
	soundRef.current = soundOn;
	const canvasRef = (0, import_react.useRef)(null);
	const stageRef = (0, import_react.useRef)(null);
	const popsRef = (0, import_react.useRef)(null);
	const timeRef = (0, import_react.useRef)(null);
	const time2Ref = (0, import_react.useRef)(null);
	const [phase, setPhase] = (0, import_react.useState)("loading");
	const phaseRef = (0, import_react.useRef)("loading");
	const [falls, setFalls] = (0, import_react.useState)(0);
	const [checkpoints, setCheckpoints] = (0, import_react.useState)(0);
	const [announce, setAnnounce] = (0, import_react.useState)("");
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [ask, setAsk] = (0, import_react.useState)(null);
	const [guess, setGuess] = (0, import_react.useState)("");
	const guessRef = (0, import_react.useRef)("");
	guessRef.current = guess;
	const [guessResult, setGuessResult] = (0, import_react.useState)(null);
	const [toast, setToast] = (0, import_react.useState)("");
	const resumeRef = (0, import_react.useRef)(() => {});
	const closeAskRef = (0, import_react.useRef)(() => {});
	const askKindRef = (0, import_react.useRef)("pit");
	const askOffRef = (0, import_react.useRef)("");
	const [result, setResult] = (0, import_react.useState)(null);
	const [stickSide, setStickSide] = (0, import_react.useState)("right");
	const [showStick, setShowStick] = (0, import_react.useState)(isCoarse);
	const [coarse] = (0, import_react.useState)(isCoarse);
	const keys = (0, import_react.useRef)(new KeyTracker(twoPlayer ? KEYS_ARROWS : void 0));
	const keys2 = (0, import_react.useRef)(new KeyTracker(KEYS_LETTERS));
	const pointerPush = (0, import_react.useRef)(null);
	const stickPush = (0, import_react.useRef)(null);
	const tilt = useTilt();
	const tiltPush = tilt.push;
	const tiltOn = tilt.state === "on";
	const tiltOnRef = (0, import_react.useRef)(false);
	tiltOnRef.current = tiltOn;
	const [tiltNote, setTiltNote] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (tilt.state === "no-sensor") setTiltNote("Tilt isn't available on this device, using the stick.");
		else if (tilt.state === "denied") setTiltNote("Tilt needs your OK to work, so we're using the stick.");
	}, [tilt.state]);
	const { enable: enableTilt } = tilt;
	(0, import_react.useEffect)(() => {
		const needsTap = typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function";
		if (isCoarse() && !twoPlayer && savedSteer() === "tilt" && !needsTap) enableTilt();
	}, [enableTilt, twoPlayer]);
	const dragStart = (0, import_react.useRef)(null);
	const restartRef = (0, import_react.useRef)(() => {});
	const goto = (0, import_react.useCallback)((p) => {
		phaseRef.current = p;
		setPhase(p);
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const stage = stageRef.current;
		if (!canvas || !stage) return;
		let disposed = false;
		let raf = 0;
		let view = null;
		const world = makeWorld(course, {
			mode,
			openDoors: setup.doors,
			rightGems: setup.rightGems
		});
		let state = newRun(world);
		let prev = { ...state };
		const ghostRuns = ghost && !twoPlayer ? decodeInputs(ghost.inputs) : null;
		const ghostWorld = ghostRuns ? makeWorld(course, {
			mode,
			openDoors: ghost?.doors ?? [],
			rightGems: ghost?.gems ?? []
		}) : null;
		let ghostState = ghostWorld ? newRun(ghostWorld) : null;
		let ghostPrev = ghostState ? { ...ghostState } : null;
		let ghostNext = ghostRuns ? inputPlayer(ghostRuns) : null;
		const world2 = twoPlayer ? makeWorld(course, {
			mode,
			openDoors: setup.doors,
			rightGems: setup.rightGems
		}) : null;
		let state2 = world2 ? newRun(world2) : null;
		let prev2 = state2 ? { ...state2 } : null;
		const kinds = [...ghostWorld ? ["ghost"] : [], ...world2 ? ["rival"] : []];
		let runs = [];
		let acc = 0;
		let last = performance.now();
		let slowFrames = 0;
		let frames = 0;
		let quality = startQuality(navigator.userAgent, window.devicePixelRatio || 1);
		let qualityChecks = 0;
		let skip = false;
		let lastFalls = 0;
		let lastChecks = 0;
		let lastPits = 0;
		let lastGems = 0;
		let rescuesAsked = 0;
		let lastRescueAt = -Infinity;
		let nearGate = -1;
		let nearTrail = -1;
		const oneAtATime = setup.maths && !twoPlayer;
		let focusKey = "";
		const order = questionOrder(course);
		const passedTrails = /* @__PURE__ */ new Set();
		const read = /* @__PURE__ */ new Set();
		let readTimer = 0;
		let wasGrounded = true;
		let reported = false;
		const reduced = prefersReducedMotion();
		const pop = (text, kind) => showPop(popsRef.current, text, kind);
		let airSteps = 0;
		let streakFrom = 0;
		restartRef.current = () => {
			state = newRun(world);
			prev = { ...state };
			if (ghostWorld && ghostRuns) {
				ghostState = newRun(ghostWorld);
				ghostPrev = { ...ghostState };
				ghostNext = inputPlayer(ghostRuns);
			}
			if (world2) {
				state2 = newRun(world2);
				prev2 = { ...state2 };
			}
			runs = [];
			acc = 0;
			lastFalls = 0;
			lastChecks = 0;
			lastPits = 0;
			lastGems = 0;
			airSteps = 0;
			streakFrom = 0;
			popsRef.current?.replaceChildren();
			rescuesAsked = 0;
			lastRescueAt = -Infinity;
			nearGate = -1;
			nearTrail = -1;
			focusKey = "";
			if (oneAtATime) view?.focus(null);
			passedTrails.clear();
			setGuessResult(null);
			read.clear();
			window.clearTimeout(readTimer);
			setBanner(null);
			setAsk(null);
			setToast("");
			wasGrounded = true;
			reported = false;
			setFalls(0);
			setCheckpoints(0);
			setResult(null);
			setAnnounce("");
			goto("ready");
		};
		const readInput2 = () => {
			const k = keys2.current;
			if (!k.any) return 0;
			const [x, y] = k.vector();
			return screenToCode(x, y);
		};
		const readInput = () => {
			const k = keys.current;
			if (k.any) {
				const [x, y] = k.vector();
				return screenToCode(x, y);
			}
			const push = (tiltOnRef.current ? tiltPush.current : null) ?? stickPush.current ?? pointerPush.current;
			return push ? screenToCode(push[0], push[1]) : 0;
		};
		const say = (text) => setAnnounce(text);
		const beep = (s) => {
			if (soundRef.current) playSound(s);
		};
		const finishTwo = () => {
			if (reported || !state2) return;
			reported = true;
			const one = state.outcome === "finished" ? state.finishSteps : Infinity;
			const two = state2.outcome === "finished" ? state2.finishSteps : Infinity;
			const winner = one === two ? 0 : one < two ? 1 : 2;
			setResult({
				steps: Math.min(one, two),
				medal: null,
				isBest: false,
				falls: state.falls,
				winner
			});
			beep("win");
			say(winner === 0 ? "A tie!" : `Player ${winner} wins!`);
			goto("finished");
		};
		const finish = () => {
			if (reported) return;
			reported = true;
			popsRef.current?.replaceChildren();
			const finished = state.outcome === "finished";
			const steps = finished ? state.finishSteps : state.steps + state.penalty;
			const { isBest } = onDone({
				courseId: course.def.id,
				mode,
				outcome: finished ? "finished" : "timeout",
				steps,
				falls: state.falls,
				checkpoints: state.checkpoints.length,
				inputs: runs,
				maths: setup.maths
			});
			const wanted = Number(guessRef.current);
			if (finished && setup.maths && !twoPlayer && Number.isFinite(wanted) && wanted > 0) setGuessResult({
				guess: wanted,
				star: isGoodGuess(wanted, steps / 60)
			});
			if (finished) {
				const ghostResult = ghost && ghostRuns ? steps < ghost.steps ? "beat" : steps > ghost.steps ? "lost" : "tie" : void 0;
				setResult({
					steps,
					medal: mode === "up" ? medalFor(course, steps, setup.maths) : null,
					isBest,
					falls: state.falls,
					ghost: ghostResult
				});
				beep("win");
				say(`Finished in ${formatSteps(steps)}.`);
				goto("finished");
			} else {
				setResult({
					steps,
					medal: null,
					isBest: false,
					falls: state.falls
				});
				beep("end");
				say("Out of time. Try again!");
				goto("timeout");
			}
		};
		const openAsk = (q, kind, off = "") => {
			askKindRef.current = kind;
			askOffRef.current = off;
			setAsk({
				slot: q.slot,
				question: q,
				kind,
				off
			});
			goto("question");
		};
		closeAskRef.current = (right) => {
			if (right) {
				const rescue = askKindRef.current === "rescue";
				pushInput(runs, rescue ? 10 : 11);
				prev = { ...state };
				stepRun(world, state, rescue ? 10 : 11);
				const off = askOffRef.current.charAt(0).toUpperCase() + askOffRef.current.slice(1);
				pop(rescue ? "Right! No time lost" : `${pick(CHEERS)} ${askOffRef.current ? `−${askOffRef.current.replace(" seconds", "s").replace(" second", "s")}` : ""}`.trim(), "nice");
				setToast(rescue ? "Right! No time lost for that fall" : `Right! ${off} off your time`);
				beep("item");
				say(rescue ? "Right! The fall cost you no time." : `Right! ${off} off your time.`);
				window.setTimeout(() => setToast(""), 2500);
			}
			setAsk(null);
			goto("playing");
		};
		resumeRef.current = () => {
			window.clearTimeout(readTimer);
			if (phaseRef.current === "reading") goto("playing");
		};
		const frame = (t) => {
			raf = requestAnimationFrame(frame);
			const dt = Math.min((t - last) / 1e3, .1);
			last = t;
			if (!view) return;
			if (phaseRef.current === "playing") {
				acc += dt;
				let n = 0;
				while (acc >= .016666666666666666 && n < 6 && state.outcome === "running" && (!state2 || state2.outcome === "running")) {
					prev = { ...state };
					const input = readInput();
					pushInput(runs, input);
					stepRun(world, state, input);
					if (ghostWorld && ghostState && ghostNext) {
						ghostPrev = { ...ghostState };
						if (ghostState.outcome === "running") stepRun(ghostWorld, ghostState, ghostNext());
					}
					if (world2 && state2) {
						prev2 = { ...state2 };
						stepRun(world2, state2, readInput2());
					}
					acc -= DT;
					n++;
					if (!state.grounded) airSteps++;
					else {
						if (airSteps * .016666666666666666 > BIG_AIR_SECONDS) pop(pick(AIR_WORDS), "air");
						airSteps = 0;
					}
					if (state.falls > lastFalls) {
						airSteps = 0;
						streakFrom = state.steps;
						pop("Whoops! Back you go", "oops");
					} else if (state.steps - streakFrom >= STREAK_SECONDS / .016666666666666666) {
						streakFrom = state.steps;
						pop("On a roll! 🔥", "roll");
					}
					if (state.falls > lastFalls) {
						lastFalls = state.falls;
						setFalls(lastFalls);
						beep("black-hole");
						say("You fell. Back on the track.");
						if (setup.rescue && !state2 && rescuesAsked < setup.rescues.length && state.steps - lastRescueAt >= 1200) {
							lastRescueAt = state.steps;
							openAsk(setup.rescues[rescuesAsked++], "rescue");
							break;
						}
					}
					if (state.checkpoints.length > lastChecks) {
						lastChecks = state.checkpoints.length;
						setCheckpoints(lastChecks);
						beep("item");
						say("Checkpoint!");
						pop("CHECKPOINT!", "check");
					}
					if (wasGrounded && !state.grounded && state.vz > 1) beep("hop");
					wasGrounded = state.grounded;
					if (setup.maths && !state2 && state.pitStops.length > lastPits) {
						const group = state.pitStops[lastPits];
						lastPits = state.pitStops.length;
						const q = setup.pits[group];
						if (q) {
							openAsk(q, course.pitKind[group] === "c" ? "pit" : "quick", secondsOff(course.pitValue[group]));
							break;
						}
					}
					if (state.gemsTaken.length > lastGems) {
						lastGems = state.gemsTaken.length;
						beep("item");
						pop("+1 💎", "gem");
						if (lastGems <= 5) {
							setToast("Gem! 1 second off");
							say("Right gem. One second off your time.");
						} else setToast(`That's 5 gems, the most that count`);
						window.setTimeout(() => setToast(""), 2e3);
					}
				}
				if (n === 6) acc = 0;
				if (setup.maths && !state2 && phaseRef.current === "playing") {
					const next = questionToShow(course, order, state, passedTrails);
					const near = next?.kind === "gate" ? next.index : -1;
					const trail = next?.kind === "gems" ? next.index : -1;
					if (trail !== nearTrail) {
						nearTrail = trail;
						if (near < 0) setBanner(trail >= 0 && setup.gems[trail] ? {
							kind: "gems",
							question: setup.gems[trail].question
						} : null);
					}
					if (near !== nearGate) {
						nearGate = near;
						const gateQuestion = near >= 0 ? setup.gates[near]?.question ?? null : null;
						setBanner(gateQuestion ? {
							kind: "gate",
							question: gateQuestion
						} : trail >= 0 && setup.gems[trail] ? {
							kind: "gems",
							question: setup.gems[trail].question
						} : null);
						if (near >= 0 && readTime && !read.has(near)) {
							read.add(near);
							goto("reading");
							window.clearTimeout(readTimer);
							readTimer = window.setTimeout(() => phaseRef.current === "reading" && goto("playing"), READ_TIME_MS);
						}
					}
					const key = near >= 0 ? `gate${near}` : trail >= 0 ? `gems${trail}` : "";
					if (key !== focusKey) {
						focusKey = key;
						view.focus(near >= 0 ? {
							kind: "gate",
							index: near
						} : trail >= 0 ? {
							kind: "gems",
							index: trail
						} : null);
					}
				}
				if (state2) {
					if (state.outcome !== "running" || state2.outcome !== "running") finishTwo();
				} else if (state.outcome !== "running") finish();
				frames++;
				if (quality !== "simple" && qualityChecks < 2 && frames > 30) {
					if (dt > .026 && view.atMinRenderScale()) slowFrames++;
					if (frames === 150) {
						if (slowFrames > 30) {
							quality = lowerQuality(quality);
							view.setQuality(quality);
						}
						qualityChecks++;
						frames = 0;
						slowFrames = 0;
					}
				}
			}
			if (timeRef.current) {
				const steps = clockSteps(world, state);
				timeRef.current.textContent = formatSteps(steps);
			}
			if (time2Ref.current && world2 && state2) time2Ref.current.textContent = formatSteps(clockSteps(world2, state2));
			if (quality === "simple" && skip) {
				skip = false;
				return;
			}
			skip = quality === "simple" && phaseRef.current === "playing";
			const others = [...ghostState && ghostPrev ? [{
				prev: ghostPrev,
				now: ghostState
			}] : [], ...state2 && prev2 ? [{
				prev: prev2,
				now: state2
			}] : []];
			view.draw(prev, state, phaseRef.current === "playing" ? Math.min(1, acc / DT) : 1, dt, others);
		};
		const fit = () => {
			const w = stage.clientWidth;
			const h = stage.clientHeight;
			if (w > 0 && h > 0) view?.resize(w, h);
		};
		const observer = new ResizeObserver(fit);
		observer.observe(stage);
		__vitePreload(async () => {
			const { createView } = await import("./renderer-CeRcIR47.js");
			return { createView };
		}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115]), import.meta.url).then(({ createView }) => {
			if (disposed) return;
			view = createView(canvas, course, world, paletteFor(course.def.id), reduced, kinds, gateSigns(course, setup), gemSprites(course, setup), setup.maths, quality, hundred);
			if (oneAtATime) view.focus(null);
			fit();
			goto("ready");
			raf = requestAnimationFrame((t) => {
				last = t;
				frame(t);
			});
		}).catch(() => !disposed && goto("broken"));
		const onKeyDown = (e) => {
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			if (phaseRef.current === "question") return;
			const mine = keys.current.press(e.code);
			const second = twoPlayer && keys2.current.press(e.code);
			if (mine || second) {
				e.preventDefault();
				if (phaseRef.current === "ready") goto("playing");
				return;
			}
			if (e.code === "Enter" && phaseRef.current === "reading" && !(e.target instanceof HTMLButtonElement)) {
				e.preventDefault();
				resumeRef.current();
				return;
			}
			if (e.code === "KeyP" || e.code === "Escape") {
				if (phaseRef.current === "playing") goto("paused");
				else if (phaseRef.current === "paused") goto("playing");
			} else if (e.code === "KeyR" && [
				"playing",
				"paused",
				"ready"
			].includes(phaseRef.current)) restartRef.current();
			else if ((e.code === "Space" || e.code === "Enter") && phaseRef.current === "ready" && !(e.target instanceof HTMLButtonElement)) {
				e.preventDefault();
				goto("playing");
			}
		};
		const onKeyUp = (e) => {
			keys.current.release(e.code);
			keys2.current.release(e.code);
		};
		const onBlur = () => {
			keys.current.clear();
			keys2.current.clear();
			if (phaseRef.current === "playing") goto("paused");
		};
		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("keyup", onKeyUp);
		window.addEventListener("blur", onBlur);
		const onVisibility = () => document.visibilityState === "hidden" && phaseRef.current === "playing" && goto("paused");
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			disposed = true;
			cancelAnimationFrame(raf);
			observer.disconnect();
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("keyup", onKeyUp);
			window.removeEventListener("blur", onBlur);
			document.removeEventListener("visibilitychange", onVisibility);
			keys.current.clear();
			keys2.current.clear();
			window.clearTimeout(readTimer);
			view?.dispose();
		};
	}, [
		course,
		mode,
		ghost,
		twoPlayer,
		setup,
		readTime
	]);
	const onPointerDown = (e) => {
		if (e.target.closest("button, input, label, .marble-stick")) return;
		if (e.pointerType === "touch") setShowStick(true);
		dragStart.current = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY
		};
		try {
			e.currentTarget.setPointerCapture?.(e.pointerId);
		} catch {}
		if (phaseRef.current === "ready") goto("playing");
		else if (phaseRef.current === "reading") resumeRef.current();
	};
	const onPointerMove = (e) => {
		const d = dragStart.current;
		if (!d || d.id !== e.pointerId) return;
		pointerPush.current = dragVector(e.clientX - d.x, e.clientY - d.y, DEAD_ZONE);
	};
	const onPointerUp = (e) => {
		if (dragStart.current?.id === e.pointerId) {
			dragStart.current = null;
			pointerPush.current = null;
		}
	};
	const mark = async (answer, ms) => {
		const slot = ask?.slot ?? -1;
		const marker = answerRef.current;
		const reply = marker ? await marker(slot, answer, ms) : null;
		if (!reply) throw new Error("We couldn’t check that one. Try again, or skip it.");
		const q = ask?.question;
		const label = q?.choices && q.choiceLabels ? q.choiceLabels[q.choices.indexOf(reply.answer)] : String(reply.answer);
		return {
			correct: reply.right,
			fact: `The answer was ${label}.`,
			boxBefore: 0,
			boxAfter: 0,
			answer: reply.answer,
			...reply.right ? { reward: ask?.kind === "rescue" ? "No time lost!" : "2 seconds off!" } : {}
		};
	};
	const info = infoFor(course.def.id);
	const hard = mode === "down";
	const playing = phase === "playing";
	const runRef = (0, import_react.useRef)(null);
	useGameKeys(runRef, phase === "paused" || phase === "finished" || phase === "timeout" || phase === "broken");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "marble-run",
		ref: runRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "marble-hud",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "marble-hud__title",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: info?.name ?? course.def.name }),
							hard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "marble-hud__flame",
								children: " 🔥 Hard mode"
							}),
							twoPlayer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: " · 2 players" }),
							ghost && !twoPlayer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								" · 👻 ",
								ghost.name,
								" (",
								formatSteps(ghost.steps),
								")"
							] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "marble-hud__clock",
						"aria-label": hard ? "Time left" : "Time",
						children: [
							twoPlayer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🔵 "
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								ref: timeRef,
								children: "0:00.00"
							}),
							twoPlayer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: " · 🟠 "
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								ref: time2Ref,
								"aria-label": "Player 2 time",
								children: "0:00.00"
							})] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "marble-hud__stats",
						children: [twoPlayer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🔵 arrow keys · 🟠 W A S D" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Falls: ", falls] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Checkpoints: ", checkpoints] })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "marble-stage",
				ref: stageRef,
				onPointerDown,
				onPointerMove,
				onPointerUp,
				onPointerCancel: onPointerUp,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						ref: popsRef,
						className: "marble-pops",
						"aria-hidden": "true"
					}),
					phase === "finished" && result && result.winner === void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "marble-flash",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: canvasRef,
						className: "marble-canvas",
						role: "img",
						"aria-label": `The ${info?.name ?? course.def.name} course, seen from above and to the side. Your marble is the blue and white ball.`
					}),
					setup.maths && banner && phase !== "ready" && phase !== "question" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "marble-gate",
						role: "status",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "marble-gate__question",
								"aria-label": banner.question.spoken,
								children: [
									banner.kind === "gate" ? "Gate" : "Gems",
									": ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: questionText(banner.question) })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "marble-gate__hint",
								children: banner.kind === "gate" ? "Roll into the tunnel with the answer. A wrong tunnel is a dead end." : `Roll through the gem with the answer: 1 second off each (up to 5). Wrong gems do nothing.`
							}),
							phase === "reading" && banner.kind === "gate" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--play",
								onClick: () => resumeRef.current(),
								children: "Go!"
							})
						]
					}),
					toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "marble-toast",
						role: "status",
						children: toast
					}),
					phase === "question" && ask && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
						question: shown(ask.question),
						title: ask.kind === "rescue" ? "Rescue" : ask.kind === "quick" ? "Quick question" : "Pit stop",
						note: ask.kind === "rescue" ? "You fell! The clock has stopped. A right answer gives back the time the fall cost." : `The clock has stopped. A right answer takes ${ask.off} off your time.`,
						onSubmit: mark,
						onDone: (result) => closeAskRef.current(result.correct),
						onClose: () => closeAskRef.current(false),
						closeLabel: ask.kind === "rescue" ? "Skip (no time back)" : "Skip (no time off)"
					}),
					phase === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "marble-overlay",
						role: "status",
						children: "Setting up the course…"
					}),
					phase === "broken" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "marble-overlay",
						role: "alert",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This game needs 3D graphics, and this device couldn’t start them." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light",
							"data-key": "enter",
							onClick: onExit,
							children: "Back to courses"
						})]
					}),
					phase === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "marble-overlay marble-overlay--light",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "marble-overlay__big",
								children: hard ? "Hard mode: beat the clock!" : "Ready?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: twoPlayer ? "Player 1 (blue) uses the arrow keys. Player 2 (orange) uses W A S D. First over the line wins!" : ghost ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								"A see-through ghost of ",
								ghost.name,
								" will race you. ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "kb-hint",
									children: "Press an arrow key or W A S D, or drag"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "touch-hint",
									children: "Drag"
								}),
								" to start rolling."
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "kb-hint",
									children: "Press an arrow key or W A S D, or drag"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "touch-hint",
									children: "Drag"
								}),
								" to start rolling."
							] }) }),
							setup.maths && !twoPlayer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "marble-guess",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Guess your time, in seconds (just for fun):" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									inputMode: "numeric",
									min: 1,
									max: 999,
									value: guess,
									onChange: (e) => setGuess(e.target.value.slice(0, 3)),
									onKeyDown: (e) => e.stopPropagation()
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--play",
								onClick: () => goto("playing"),
								children: "Roll!"
							})
						]
					}),
					phase === "paused" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "marble-overlay",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "marble-overlay__big",
							children: "Paused"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "marble-overlay__buttons",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--play",
									"data-key": "enter",
									onClick: () => goto("playing"),
									children: "Keep rolling"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--light",
									onClick: () => restartRef.current(),
									children: "Start again"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--light",
									onClick: onExit,
									children: "Courses"
								})
							]
						})]
					}),
					(phase === "finished" || phase === "timeout") && result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `marble-overlay${phase === "finished" ? " marble-overlay--party" : ""}`,
						role: "dialog",
						"aria-label": "Run finished",
						children: [
							phase === "finished" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confetti, { count: result.medal === "gold" ? 90 : result.medal ? 55 : 36 }),
							phase === "finished" && result.isBest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confetti, { count: 30 }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `marble-overlay__big${phase === "finished" && result.winner === void 0 ? " marble-overlay__big--rainbow" : ""}`,
								children: result.winner !== void 0 ? result.winner === 0 ? "A tie!" : `Player ${result.winner} wins!` : phase === "finished" ? "Finished!" : "Out of time"
							}),
							result.winner !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								result.winner === 0 ? "" : `${result.winner === 1 ? "🔵" : "🟠"} `,
								formatSteps(result.steps),
								". This game isn’t saved."
							] }),
							phase === "finished" && result.winner === void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "marble-stars",
									"aria-label": `${starsFor(result.medal, result.falls)} of 3 stars`,
									children: [
										0,
										1,
										2
									].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: i < starsFor(result.medal, result.falls) ? "marble-star marble-star--on" : "marble-star",
										style: { animationDelay: `${.5 + i * .35}s` },
										"aria-hidden": "true",
										children: "★"
									}, i))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "marble-overlay__time",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CountUp, { steps: result.steps }), hard && " 🔥"]
								}),
								result.medal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "marble-overlay__medal marble-medal",
									style: { "--glow": MEDAL_GLOW[result.medal] },
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "marble-medal__stamp",
											children: MEDAL[result.medal].split(" ")[0]
										}),
										" ",
										MEDAL[result.medal].split(" ")[1]
									]
								}),
								result.ghost && ghost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: result.ghost === "beat" ? "marble-overlay__best marble-ghostwin" : "marble-overlay__best",
									children: result.ghost === "beat" ? `👻 You beat ${ghost.name}’s ghost!` : result.ghost === "tie" ? `👻 A tie with ${ghost.name}!` : `👻 ${ghost.name}’s ghost was ${formatSteps(result.steps - ghost.steps)} faster. Try again!`
								}),
								result.isBest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "marble-overlay__best marble-pb",
									children: "⭐ New personal best!"
								}),
								guessResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "marble-overlay__best",
									children: guessResult.star ? `⭐ Good guess! You said ${guessResult.guess} seconds and it took ${(result.steps / 60).toFixed(1)}.` : `You guessed ${guessResult.guess} seconds. It took ${(result.steps / 60).toFixed(1)}.`
								}),
								!result.isBest && best !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Your best: ", formatSteps(best)] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: result.falls === 0 ? "No falls. Smooth!" : `You fell ${result.falls} time${result.falls === 1 ? "" : "s"}.` })
							] }),
							phase === "timeout" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The clock ran out. Nothing is lost: have another go." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "marble-overlay__buttons",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--play",
										"data-key": "enter",
										onClick: onAgain,
										children: "Roll again"
									}),
									phase === "finished" && !hard && canTryHard && !twoPlayer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--light",
										onClick: onHard,
										children: "Try hard mode 🔥"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--light",
										onClick: onExit,
										children: "Courses"
									})
								]
							})
						]
					}),
					showStick && !tiltOn && (phase === "playing" || phase === "reading") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbStick, {
						side: stickSide,
						onPush: (v) => stickPush.current = v
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "marble-bar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						disabled: !playing && phase !== "paused",
						onClick: () => goto(playing ? "paused" : "playing"),
						children: phase === "paused" ? "Resume" : "Pause"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: () => restartRef.current(),
						disabled: phase === "loading",
						children: "Start again"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: onExit,
						children: "Courses"
					}),
					showStick && !tiltOn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "button button--light",
						onClick: () => setStickSide(stickSide === "right" ? "left" : "right"),
						children: ["Stick on the ", stickSide === "right" ? "left" : "right"]
					}),
					coarse && !twoPlayer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "button button--light",
						"aria-pressed": tiltOn,
						disabled: tilt.state === "starting",
						onClick: () => {
							if (tiltOn) {
								tilt.disable();
								setTiltNote("");
							} else {
								setTiltNote("");
								tilt.enable();
							}
						},
						children: ["Steer: ", tiltOn ? "Tilt" : "Stick"]
					}), tiltOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: tilt.recentre,
						children: "Level"
					})] }),
					tiltNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "marble-bar__help",
						role: "status",
						children: tiltNote
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "marble-bar__help",
						children: twoPlayer ? "Blue: arrow keys. Orange: W A S D. P to pause, R to start again." : "Arrow keys or W A S D to roll. Or drag. P to pause, R to start again."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sr-only",
				role: "status",
				"aria-live": "polite",
				children: announce
			})
		]
	});
}
/** Time off in words: "2 seconds", "1 second", "half a second". */
function secondsOff(steps) {
	if (steps === 30) return "half a second";
	const sec = steps / 60;
	return sec === 1 ? "1 second" : `${sec} seconds`;
}
/** A thumb stick for touch screens: drag the knob the way you want to roll. */
function ThumbStick({ side, onPush }) {
	const baseRef = (0, import_react.useRef)(null);
	const [knob, setKnob] = (0, import_react.useState)([0, 0]);
	const active = (0, import_react.useRef)(null);
	const RADIUS = 48;
	const update = (e) => {
		const base = baseRef.current;
		if (!base) return;
		const r = base.getBoundingClientRect();
		let dx = e.clientX - (r.left + r.width / 2);
		let dy = e.clientY - (r.top + r.height / 2);
		const len = Math.sqrt(dx * dx + dy * dy);
		if (len > RADIUS) {
			dx = dx / len * RADIUS;
			dy = dy / len * RADIUS;
		}
		setKnob([dx, dy]);
		onPush(dragVector(dx, dy, 12));
	};
	const end = (e) => {
		if (active.current !== e.pointerId) return;
		active.current = null;
		setKnob([0, 0]);
		onPush(null);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `marble-stick marble-stick--${side}`,
		ref: baseRef,
		"aria-hidden": "true",
		onPointerDown: (e) => {
			active.current = e.pointerId;
			try {
				e.currentTarget.setPointerCapture?.(e.pointerId);
			} catch {}
			update(e);
		},
		onPointerMove: (e) => active.current === e.pointerId && update(e),
		onPointerUp: end,
		onPointerCancel: end,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "marble-stick__knob",
			style: { transform: `translate(${knob[0]}px, ${knob[1]}px)` }
		})
	});
}
//#endregion
export { RunScreen, settingsFor as t };
