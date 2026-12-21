const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./renderer-CKn7w6oX.js","./road-C_TJxNQc.js","./serverQuestions-Cgvqi0_2.js","./focus-BKraHPbi.js","./ladder-DXE0-xb9.js","./seededRandom-BjQa-DaJ.js","./place-3nR5JgA_.js","./mathsQuestion-DdVGBEsE.js","./untimed-BSX7JrLb.js","./rolldown-runtime-Bk_YeHJf.js","./index-BBKM3kX_.js","./react-DWkRC8Qv.js","./react-dom-C4ABt8b6.js","./jsx-runtime-bWfWZBRE.js","./AchievementPop-DOZROv5k.js","./registry-CrLE76EO.js","./supabase-DvvZNEBB.js","./classSettings-BdKcg3Cg.js","./profile-Cd519782.js","./teacher-CycJeEhG.js","./useSetting-BROqE9cY.js","./preload-helper-u78yZ8EC.js","./gameFunction-CDIvCaCG.js","./ladder-B3nY03dU.js","./questionLog-BICzmRF_.js","./beanstalk-BHHGMMv-.js","./juniorClasses-Dg4bTUHZ.js","./slips-Bcb8RzFk.js","./help-yJkDNexp.js","./words-Cpi0qzrk.js","./bondMatch-YY4Ly5d2.js","./teacherData-CweowgRv.js","./mathsSwitch-5gxr6yXn.js","./circuit-BWwRrIRK.js","./classlive-pHSRIxCZ.js","./teacherData-BP7hMXl-.js","./diamond-BVVZYsyF.js","./config-Bqt0HubR.js","./teacherData-B0evN4Bc.js","./gems-DYn9c8Ny.js","./shortCache-aO8EVQRw.js","./engine-L9p6a3vm.js","./events-Cj9h1v1j.js","./hop-BKaTTk67.js","./words-iRxHyZAE.js","./config-g9syuZYi.js","./items-CN2UkQxX.js","./config-DwYxcrom.js","./words-Dtoh4tj-.js","./korora-CoCRy5em.js","./lizard-ByiGwKy0.js","./dayArc-D4VWiOnm.js","./sister-BibWA0FC.js","./multiplayer-YK1nK4Dy.js","./marble-BxTtwGLK.js","./unlimited-D6gB6xjU.js","./maths-66ldHmIk.js","./neonjump-B0r75DTd.js","./orderup-DCzipNqE.js","./parrot-C0nQcUrK.js","./swamphen-rc3U012-.js","./pigeon-DgdmUbW_.js","./words-DYsI2Yp7.js","./pipi-D23Pz7vQ.js","./teacherData-BaLvel9J.js","./robin-CEM3JCnN.js","./showdown--PNW_C8g.js","./stars-708Z1OY9.js","./teacherData-CsN3WQ2d.js","./teacherData-q5Ak8wmU.js","./levels--oYHrn-u.js","./toonflap-uRnMxyIR.js","./teacher-3-udw5T7.js","./trader-Buq9g9Ob.js","./tui-B0yrTmAk.js","./words-B3vrSnKA.js","./words-aBvqv1jx.js","./weka-DrmbI8Cz.js","./registry-nJkNcMrz.css","./audio-ZrG5zczU.js","./AchievementPop-DkIRA3sm.css","./PhoneKit-D21PSKR1.js","./PhoneKit-FPkEaG-j.css","./speech-B5eBjngU.js","./TrophyWonLine-D_vsJW0g.js","./trophies-BX24VIqB.js","./earnedPictures-C7kiZu_8.js","./weta-cheer-BoWFfH2S.js","./weta-cheer-DRuL3NqA.js","./takahe-cheer-CNqj4jct.js","./lizard-sit-Bh9Oz4ff.js","./robin-QeHVh126.js","./sparrow-sit-BW6d21dZ.js","./weta-cheer-D-JdlsG7.js","./weka-sit-A-d9N81O.js","./weka-sit-BD9gOtqy.js","./tui-cheer-DQZS7ma0.js","./weka-cheer-Ck5bn73h.js","./TrophyWonLine-BH0d3k0z.css","./music-FT9h0hzh.js","./GameMusic-D725CURl.js","./GameMusic-Cu5uMJ1k.css","./index-BLyhmGer.css","./RoomEnvironment-CTVQCpZr.js","./UnrealBloomPass-BAW3Do3N.js"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { $l as racerById, Gl as MEDAL_SECONDS, Jl as WORLDS, Kl as RACERS, Ql as msToNzMidnight, Ul as ACHIEVEMENTS, Wl as GUIDE_ROAD, Xl as extraRoads, Yl as achievementsReached, Zl as hardSeconds, au as worldOpen, cu as step, du as inputCode, eu as racerOpen, fu as makeRecorder, iu as timeText, lu as willRespawn, nu as roadOpen, ou as newRace, ql as ROADS, ru as roadPlace, su as readyToRestart, tu as roadById, uu as encodeLog } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { h as DT, r as cellAt, v as HALF_REFILL } from "./road-C_TJxNQc.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { i as speak } from "./speech-B5eBjngU.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { E as hasUnlock, n as useCenturyDays, t as CenturyLock } from "./unlocks-BMuyowh_.js";
//#region src/games/circuit/art/paint/map/map.webp
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var map_default = new URL("map-C4flbj0L.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/map/map-800.webp
var map_800_default = new URL("map-800-BWTiPLjl.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/finish/cloud.webp
var cloud_default = new URL("cloud-CrJloAKN.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/finish/cloud-800.webp
var cloud_800_default = new URL("cloud-800-BeZ5oxBo.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/finish/gpu.webp
var gpu_default = new URL("gpu-BRtwfAIy.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/finish/gpu-800.webp
var gpu_800_default = new URL("gpu-800-DyHUk9fr.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/finish/memory.webp
var memory_default = new URL("memory-BwpBQlLN.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/finish/memory-800.webp
var memory_800_default = new URL("memory-800-BrBkromh.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/finish/motherboard.webp
var motherboard_default = new URL("motherboard-DWcXdd-Y.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/finish/motherboard-800.webp
var motherboard_800_default = new URL("motherboard-800-s5X6JGRg.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/finish/quantum.webp
var quantum_default = new URL("quantum-D30cILzc.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/finish/quantum-800.webp
var quantum_800_default = new URL("quantum-800-DR2OBy8H.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/racers/byte-small.webp
var byte_small_default = new URL("byte-small-h8q_b5hZ.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/racers/pixel-small.webp
var pixel_small_default = new URL("pixel-small-Ddbge6Ip.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/racers/quark-small.webp
var quark_small_default = new URL("quark-small-C3LV7qf-.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/racers/spark-small.webp
var spark_small_default = new URL("spark-small-CSIpZn0S.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/audio.ts
/**
* Circuit Racer's sounds (Stage 5), made in the browser like the shared ones (no files to download), and only played with
* the sound switch on. The shared sounds (src/games/sounds.ts) are used where they fit; the rest live here so no other game
* changes: an engine hum that rises with speed, a landing thump, the overclock boost, resistor drag, the gel slide, the
* wrong-lane buzz and the hard-mode clock ticks.
*/
var context = null;
var ctx = () => {
	try {
		context = sharedAudio();
		return context;
	} catch {
		return null;
	}
};
/** One note sliding from `from` to `to` Hz, shaped by a quick rise and a fall. */
function note(from, to, seconds, volume, type, delay = 0) {
	const c = ctx();
	if (!c) return;
	const at = c.currentTime + delay;
	const osc = c.createOscillator();
	const gain = c.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(from, at);
	osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), at + seconds);
	gain.gain.setValueAtTime(1e-4, at);
	gain.gain.exponentialRampToValueAtTime(volume, at + Math.min(.02, seconds / 4));
	gain.gain.exponentialRampToValueAtTime(1e-4, at + seconds);
	osc.connect(gain).connect(c.destination);
	osc.start(at);
	osc.stop(at + seconds + .02);
}
/** A short burst of filtered noise (a whoosh or a hiss). */
function noise(seconds, volume, fromHz, toHz, delay = 0) {
	const c = ctx();
	if (!c) return;
	const at = c.currentTime + delay;
	const buffer = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * seconds)), c.sampleRate);
	const data = buffer.getChannelData(0);
	for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
	const src = c.createBufferSource();
	src.buffer = buffer;
	const filter = c.createBiquadFilter();
	filter.type = "bandpass";
	filter.Q.value = 1.5;
	filter.frequency.setValueAtTime(fromHz, at);
	filter.frequency.exponentialRampToValueAtTime(toHz, at + seconds);
	const gain = c.createGain();
	gain.gain.setValueAtTime(volume, at);
	gain.gain.exponentialRampToValueAtTime(1e-4, at + seconds);
	src.connect(filter).connect(gain).connect(c.destination);
	src.start(at);
	src.stop(at + seconds);
}
function circuitSound(sound) {
	switch (sound) {
		case "jump": return playSound("hop");
		case "land":
			note(140, 70, .12, .18, "sine");
			return noise(.08, .08, 900, 300);
		case "boost":
			note(300, 1200, .35, .08, "sawtooth");
			return noise(.35, .12, 600, 5e3);
		case "resistor": return note(110, 80, .3, .09, "square");
		case "gel": return note(700, 260, .4, .07, "sine");
		case "recharge": return playSound("heal");
		case "gateRight": return playSound("item");
		case "gateWrong":
			note(220, 200, .18, .1, "square");
			return note(180, 160, .22, .1, "square", .16);
		case "checkpoint": return playSound("medal");
		case "crash": return playSound("boom");
		case "bonk": return playSound("knock");
		case "fall": return playSound("black-hole");
		case "flat": return playSound("end");
		case "finish": return playSound("badge");
		case "tick": return note(1800, 1700, .05, .08, "square");
		case "autopilot": return playSound("zap");
		case "go":
			[
				440,
				440,
				880
			].forEach((f, i) => note(f, f, i === 2 ? .35 : .12, .12, "triangle", i * .18));
			return;
	}
}
function makeEngine() {
	let parts = null;
	const start = () => {
		const c = ctx();
		if (!c) return null;
		const gain = c.createGain();
		gain.gain.value = 1e-4;
		const filter = c.createBiquadFilter();
		filter.type = "lowpass";
		filter.frequency.value = 400;
		const oscs = [0, 7].map((detune) => {
			const o = c.createOscillator();
			o.type = "sawtooth";
			o.frequency.value = 55;
			o.detune.value = detune;
			o.connect(filter);
			o.start();
			return o;
		});
		filter.connect(gain).connect(c.destination);
		return {
			oscs,
			filter,
			gain
		};
	};
	return {
		set(speed, on) {
			if (!on && !parts) return;
			parts ??= start();
			const c = context;
			if (!parts || !c) return;
			const t = c.currentTime;
			const s = Math.max(0, Math.min(1.3, speed));
			for (const o of parts.oscs) o.frequency.setTargetAtTime(48 + s * 120, t, .08);
			parts.filter.frequency.setTargetAtTime(300 + s * 1400, t, .08);
			parts.gain.gain.setTargetAtTime(on ? .018 + s * .035 : 1e-4, t, on ? .08 : .05);
		},
		stop() {
			if (!parts) return;
			const p = parts;
			parts = null;
			try {
				p.gain.gain.setTargetAtTime(1e-4, context?.currentTime ?? 0, .03);
				for (const o of p.oscs) o.stop((context?.currentTime ?? 0) + .2);
			} catch {}
		}
	};
}
//#endregion
//#region src/games/circuit/art/paint/volt/volt.webp
var volt_default = new URL("volt-BFyS9mBV.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/Volt.tsx
/**
* Volt, the friendly little robot plug who talks on the dashboard (docs/CIRCUIT-PLAN.md, section 5.7): the painting
* (Stage 5), with the drawn face as a fallback if it can't load. Stage 6: `point` for a tip about the road ahead (he
* leans and points up the road).
*/
var import_jsx_runtime = require_jsx_runtime();
function VoltFace({ size = 56 }) {
	const [broken, setBroken] = (0, import_react.useState)(false);
	if (!broken) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "cr-volt__face cr-volt__face--art",
		src: volt_default,
		width: size,
		height: Math.round(size * 1.07),
		alt: "",
		onError: () => setBroken(true)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "cr-volt__face",
		viewBox: "0 0 64 64",
		width: size,
		height: size,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "22",
				y: "2",
				width: "5",
				height: "12",
				rx: "2",
				fill: "#facc15"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "37",
				y: "2",
				width: "5",
				height: "12",
				rx: "2",
				fill: "#facc15"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "8",
				y: "12",
				width: "48",
				height: "40",
				rx: "12",
				fill: "#1e293b",
				stroke: "#22d3ee",
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "24",
				cy: "30",
				r: "6",
				fill: "#67e8f9"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "40",
				cy: "30",
				r: "6",
				fill: "#67e8f9"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M22 41 Q32 48 42 41",
				stroke: "#f0abfc",
				strokeWidth: "3",
				fill: "none",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "26",
				y: "52",
				width: "12",
				height: "9",
				rx: "3",
				fill: "#334155"
			})
		]
	});
}
function Volt({ line, point = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cr-volt${line ? " cr-volt--talking" : ""}${point && line ? " cr-volt--point" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoltFace, { size: 64 }),
			point && line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cr-volt__point",
				"aria-hidden": "true",
				children: "👆"
			}),
			line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cr-volt__line",
				role: "status",
				children: line
			})
		]
	});
}
//#endregion
//#region src/games/circuit/backend.ts
/** A refusal the screens show: 'done-today' (all 5 used), 'off' (the teacher's switch), 'locked', or anything else. */
var CircuitError = class extends Error {
	code;
	constructor(message, code = null) {
		super(message);
		this.code = code;
	}
};
/** A backend from something that posts to the function and gives back its status and reply. */
function fromPost(post) {
	const ask = async (body) => {
		const r = await post(body);
		if (r.status !== 200) throw new CircuitError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Try again.", typeof r.body.code === "string" ? r.body.code : null);
		return r.body;
	};
	return {
		load: () => ask({ action: "load" }),
		start: (road, maths) => ask({
			action: "start",
			road,
			...maths === void 0 ? {} : { maths }
		}),
		answer: (a) => ask({
			action: "answer",
			...a
		}),
		finish: (run) => ask({
			action: "finish",
			...run
		}),
		racer: (racer) => ask({
			action: "racer",
			racer
		}),
		seen: (tips) => ask({
			action: "seen",
			tips
		})
	};
}
//#endregion
//#region src/games/circuit/HubButtons.tsx
/**
* Circuit Racer fills the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md, "Full window"), so the
* way back to the hub and the sound switch sit on the game's own screens (copied from src/games/lord/HubButtons.tsx).
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "cr-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "cr-glass",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "cr-glass" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "cr-glass",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cr-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "cr-glass" })
		]
	});
}
//#endregion
//#region src/games/circuit/voiceLines.ts
var VOICE_FOLDER = "voice/circuit/";
var GUIDE = {
	steer: "Hi, I’m Volt! Steer left and right with the arrow keys. Give it a try!",
	speed: "Great steering! Now hold the up arrow to speed up. Down slows you down.",
	jump: "Zooming! Now press Space to jump. Glowing bridges cover the gaps until your first jump.",
	go: "You’ve got it! Jump every gap and dive into the big port at the end!"
};
/** Volt's once-only tips (TIPS in shared/circuit/game.ts), shown the first time and then never again. */
var TIP_LINES = {
	short: "Watch out! Red tiles short-circuit. Steer round them.",
	battery: "Battery low! Find a blue port!",
	crash: "No harm done, crashes just restart. Hit walls slower than half speed.",
	gate: "A data gate! Read the question, then steer into the lane with the answer."
};
/** Volt says a line out loud with the sound on (silent with it off). */
function voltSays(line, soundOn) {
	if (soundOn) speak(line, VOICE_FOLDER);
}
//#endregion
//#region src/games/circuit/art/paint/dash/frame.webp
var frame_default = new URL("frame-C2WJv840.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/dash/frame-small.webp
var frame_small_default = new URL("frame-small-Clvq6T7g.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/controls.ts
/**
* Keys and touch into the physics' one input a step (docs/CIRCUIT-PLAN.md, section 4): arrows or W A S D to steer and
* speed up or slow down, Space to jump. On a touch screen: left and right pads, a jump button, and a speed lever slid with
* a thumb (it holds the speed you set).
*/
var KEYS = {
	ArrowLeft: "left",
	KeyA: "left",
	ArrowRight: "right",
	KeyD: "right",
	ArrowUp: "faster",
	KeyW: "faster",
	ArrowDown: "slower",
	KeyS: "slower",
	Space: "jump"
};
var Controls = class {
	held = /* @__PURE__ */ new Set();
	/** Touch pads held. */
	touch = {
		left: false,
		right: false,
		jump: false
	};
	/** The speed lever, 0 to 1, or null if it hasn't been touched. */
	lever = null;
	/** True if the key is one the race uses (so the page shouldn't scroll). */
	press(code) {
		const what = KEYS[code];
		if (!what) return false;
		this.held.add(what);
		if (what === "faster" || what === "slower") this.lever = null;
		return true;
	}
	release(code) {
		const what = KEYS[code];
		if (what) this.held.delete(what);
	}
	clear() {
		this.held.clear();
		this.touch = {
			left: false,
			right: false,
			jump: false
		};
	}
	/** This step's input, given the racer's forward speed (for the lever). */
	input(vz) {
		const left = this.held.has("left") || this.touch.left;
		const right = this.held.has("right") || this.touch.right;
		let accel = this.held.has("faster") ? 1 : this.held.has("slower") ? -1 : 0;
		if (accel === 0 && this.lever !== null) {
			const want = this.lever * 12;
			accel = vz < want - .3 ? 1 : vz > want + .6 ? -1 : 0;
		}
		return {
			turn: left === right ? 0 : left ? -1 : 1,
			accel,
			jump: this.held.has("jump") || this.touch.jump
		};
	}
};
//#endregion
//#region src/games/circuit/RaceScreen.tsx
/**
* One go at a road (docs/CIRCUIT-PLAN.md, section 4): the three.js picture (lazy loaded), the dashboard, keys and touch.
*
* The physics runs at a fixed 30 steps a second whatever the screen does; if the page falls more than 3 steps behind it
* drops the time instead of racing to catch up (as OpenRoads does), and the picture draws between the last two steps.
* Every step's input goes to the recorder, which the server replays at the finish. A crash or fall restarts the road
* after 1.5 s (kind crashes), with a fresh recording; only the finishing go is sent.
*
* Maths (Stage 3): at a recharge port the race pauses (the physics doesn't step, so nothing is recorded) for its question;
* the server marks it and says how much the port refills, which the physics reads on the next step, as the server's replay
* will. Before a data gate the question shows over the road, the race slows to a third for about 4 seconds, and the lane
* the racer is in at the split is its answer; the right lane is an overclock shortcut. A known answer is never asked again
* after a crash.
*
* Stage 4: on roads with checkpoints a crash or fall after one restarts there: the physics does it itself after the 1.5 s
* pause, so the screen just keeps stepping (recording nothing while the racer is down) and the run stays one recording.
* Hard mode turns Auto-Pilot off and shows a count-down clock; when it runs out the road starts again (nothing lost).
*
* Stage 6, Volt's guide (plan 5.7): a guided go on road 1 teaches one key at a time (steer, then speed, then jump), the key
* lit on screen; the keys not taught yet do nothing (the recorded inputs are what the physics used, so the replay matches),
* and the physics bridges every gap until the first jump (RaceOptions.guide, replayed the same on the server). Volt's
* once-only tips (the first short-circuit tiles, low battery, the first crash, the first data gate) show once a pupil.
*/
/** Most steps run for one frame; a slower page drops time instead. */
var MAX_CATCH_UP = 3;
/** A data gate's question shows this many rows before the split; the race runs at SLOW_MOTION for the last SLOW_ROWS (about 4 s at top speed). */
var SHOW_ROWS = 48;
var SLOW_MOTION = .35;
var SLOW_ROWS = Math.round(48 * SLOW_MOTION);
var SOUNDS = {
	jump: "jump",
	land: "land",
	crash: "crash",
	bonk: "bonk",
	recharge: "recharge",
	finish: "finish",
	fall: "fall",
	outOfBattery: "flat",
	outOfSignal: "flat",
	autopilot: "autopilot",
	checkpoint: "checkpoint",
	outOfTime: "flat"
};
/** Tiles with their own sound as the racer drives onto them ('?' only when it boosts). */
var SURFACE = {
	">": "boost",
	r: "resistor",
	g: "gel"
};
var WHY = {
	crashed: "Crash! Hit walls slower than half speed.",
	fell: "Off the road! Jump the gaps with Space.",
	outOfBattery: "Flat battery! Drive a bit slower, or find a blue port.",
	outOfSignal: "Signal lost! Keep moving to the port.",
	outOfTime: "Time’s up! Hard mode starts again. Nothing lost."
};
/** Rows to the next data gate's split, or Infinity. */
var toGate = (s, road) => {
	const next = road.gates[s.gatesPassed];
	return next && s.outcome === "racing" ? next.first - s.z : Infinity;
};
var dashOf = (s, road, maths) => {
	const ahead = toGate(s, road);
	return {
		speed: s.vz / 12,
		battery: s.battery / 100,
		signal: s.signal / 100,
		progress: Math.min(1, s.z / road.length),
		autoPilot: s.autoPilotOn,
		time: s.steps,
		outcome: s.outcome,
		gate: maths && ahead <= SHOW_ROWS ? s.gatesPassed : -1,
		slow: maths && ahead <= SLOW_ROWS,
		respawning: willRespawn(s)
	};
};
var FRACTION = /^(?:(\d+|\?) )?(\d+|\?)\/(\d+|\?)$/;
/** A question on one line over the road: fractions stacked, '?' as a blank, words smaller (every ladder kind; QuestionModal's way). */
function QuestionLine({ q }) {
	const fill = (t) => t === "?" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cr-q__blank" }) : t;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "cr-q",
		role: "img",
		"aria-label": q.spoken,
		children: [q.prompt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cr-q__prompt",
			children: q.prompt
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cr-q__parts",
			"aria-hidden": "true",
			children: q.parts.map((part, i) => {
				const f = FRACTION.exec(part);
				if (f) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "cr-frac",
					children: [f[1] !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: fill(f[1]) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cr-frac__stack",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: fill(f[2]) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: fill(f[3]) })]
					})]
				}, i);
				const gap = /^\?([,;]?)$/.exec(part);
				if (gap) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cr-q__blank" }), gap[1]] }, i);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: /[a-z]/i.test(part) ? "cr-q__word" : void 0,
					children: part
				}, i);
			})
		})]
	});
}
/** Rows before the first short-circuit tile where Volt points at it. */
var SHORT_WARN_ROWS = 28;
/** Steps of steering before the guide moves on to speed. */
var STEER_STEPS = 20;
/** Is the battery low enough for Volt's "Find a blue port!" (once a pupil). */
var BATTERY_TIP = .35;
/** The first row with a short-circuit tile, or -1. */
var firstShort = (road) => {
	const i = road.cells.indexOf("x");
	return i < 0 ? -1 : Math.floor(i / 7);
};
function RaceScreen({ road, number, sound, maths = null, hard = false, colour, rung = false, guide = false, seen = [], onSeen, onAnswer, onFinish, onQuit }) {
	const canvas = (0, import_react.useRef)(null);
	const box = (0, import_react.useRef)(null);
	const controls = (0, import_react.useRef)(new Controls());
	const [started, setStarted] = (0, import_react.useState)(false);
	const startedRef = (0, import_react.useRef)(false);
	const refills = (0, import_react.useRef)(maths ? maths.ports.map(() => HALF_REFILL) : []);
	const answered = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const clock = hard ? hardSeconds(road.def.id) * 30 : 0;
	const raceOpts = (0, import_react.useRef)({
		...maths ? {
			refills: refills.current,
			gateRight: maths.gates.map((g) => g.rightLane)
		} : {},
		autoPilot: !hard,
		timeLimit: clock,
		guide
	});
	const [teach, setTeach] = (0, import_react.useState)(guide ? "steer" : null);
	const teachRef = (0, import_react.useRef)(teach);
	teachRef.current = teach;
	const seenRef = (0, import_react.useRef)(new Set(seen));
	const onSeenRef = (0, import_react.useRef)(onSeen);
	onSeenRef.current = onSeen;
	const [voltLine, setVoltLine] = (0, import_react.useState)(null);
	const paused = (0, import_react.useRef)(false);
	const [ask, setAsk] = (0, import_react.useState)(null);
	const askRef = (0, import_react.useRef)(ask);
	askRef.current = ask;
	const resume = (0, import_react.useRef)(() => {});
	/** When the last port question closed: the Escape that skipped it must not also leave the race. */
	const closedAt = (0, import_react.useRef)(-1e9);
	const [dash, setDash] = (0, import_react.useState)(() => dashOf(newRace(road, raceOpts.current), road, !!maths));
	const [crashes, setCrashes] = (0, import_react.useState)(0);
	const [tip, setTip] = (0, import_react.useState)(null);
	const [slow, setSlow] = (0, import_react.useState)(false);
	const soundRef = (0, import_react.useRef)(sound);
	soundRef.current = sound;
	const finishRef = (0, import_react.useRef)(onFinish);
	finishRef.current = onFinish;
	const quitRef = (0, import_react.useRef)(onQuit);
	quitRef.current = onQuit;
	const go = () => {
		if (startedRef.current) return;
		startedRef.current = true;
		setStarted(true);
		if (soundRef.current) circuitSound("go");
	};
	(0, import_react.useEffect)(() => {
		box.current?.focus();
	}, []);
	(0, import_react.useEffect)(() => {
		if (!teach) return;
		voltSays(GUIDE[teach], soundRef.current);
		if (teach === "go") {
			const t = setTimeout(() => setTeach(null), 5e3);
			return () => clearTimeout(t);
		}
	}, [teach]);
	(0, import_react.useEffect)(() => {
		const down = (e) => {
			if (askRef.current || performance.now() - closedAt.current < 400) return;
			if (e.code === "Escape") {
				quitRef.current();
				return;
			}
			if ((e.code === "Enter" || e.code === "NumpadEnter" || e.code === "Space") && !startedRef.current) {
				e.preventDefault();
				go();
				return;
			}
			if (controls.current.press(e.code)) e.preventDefault();
		};
		const up = (e) => controls.current.release(e.code);
		const blur = () => controls.current.clear();
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", blur);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", blur);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		let view = null;
		let stopped = false;
		let frame = 0;
		const opts = raceOpts.current;
		let cur = newRace(road, opts);
		let prev = cur;
		let lastPort = -1;
		let recorder = makeRecorder();
		let lost = 0;
		let acc = 0;
		let last = performance.now();
		let dashSteps = 0;
		let slowFrames = 0;
		let frames = 0;
		let sentFinish = false;
		let tipTimer = null;
		const engine = makeEngine();
		let lastSurface = ".";
		let lastTick = -1;
		const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
		const showTip = (text, ms = 2500) => {
			setTip(text);
			if (tipTimer) clearTimeout(tipTimer);
			tipTimer = setTimeout(() => setTip(null), ms);
		};
		let voltTimer = null;
		const once = (id, point = false) => {
			if (seenRef.current.has(id)) return false;
			seenRef.current.add(id);
			onSeenRef.current?.(id);
			setVoltLine({
				text: TIP_LINES[id],
				point
			});
			voltSays(TIP_LINES[id], soundRef.current);
			if (voltTimer) clearTimeout(voltTimer);
			voltTimer = setTimeout(() => setVoltLine(null), 5500);
			return true;
		};
		const shortRow = firstShort(road);
		let steered = 0;
		resume.current = () => {
			paused.current = false;
			last = performance.now();
			acc = 0;
			controls.current.clear();
		};
		const fit = () => {
			const el = box.current;
			if (el && view) view.resize(el.clientWidth, el.clientHeight);
		};
		const observer = typeof ResizeObserver === "function" ? new ResizeObserver(fit) : null;
		if (box.current && observer) observer.observe(box.current);
		__vitePreload(async () => {
			const { createView } = await import("./renderer-CKn7w6oX.js");
			return { createView };
		}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104]), import.meta.url).then(({ createView }) => {
			if (stopped || !canvas.current) return;
			try {
				view = createView(canvas.current, road, {
					reduced,
					gates: maths ? maths.gates.map((g) => g.labels) : null,
					hard,
					colour,
					guide,
					rung
				});
				fit();
			} catch {
				showTip("This device can’t draw the 3D road. Try another browser.", 6e4);
			}
		}).catch(() => showTip("The road couldn’t load. Check the internet and try again.", 6e4));
		const tick = (now) => {
			if (stopped) return;
			frame = requestAnimationFrame(tick);
			const seconds = Math.min(.25, Math.max(0, (now - last) / 1e3));
			last = now;
			if (startedRef.current && !paused.current) {
				const slowNow = maths !== null && toGate(cur, road) <= SLOW_ROWS;
				acc = Math.min(acc + seconds * (slowNow ? SLOW_MOTION : 1), MAX_CATCH_UP * DT);
				while (acc >= .03333333333333333 && !paused.current) {
					acc -= DT;
					if (cur.outcome === "racing") {
						const raw = controls.current.input(cur.vz);
						const now = teachRef.current;
						const input = now === "steer" ? {
							...raw,
							accel: 0,
							jump: false
						} : now === "speed" ? {
							...raw,
							jump: false
						} : raw;
						if (now === "steer" && input.turn !== 0 && ++steered === STEER_STEPS) setTeach((t) => t === "steer" ? "speed" : t);
						else if (now === "speed" && cur.vz >= 6) setTeach((t) => t === "speed" ? "jump" : t);
						recorder.record(cur, inputCode(input));
						prev = cur;
						const r = step(cur, input, road);
						cur = r.state;
						if (guide && r.events.includes("jump")) {
							if (teachRef.current === "jump") setTeach("go");
							view?.bridgesTo(cur.bridges);
						}
						if (r.events.length) {
							view?.events(r.events, cur);
							if (soundRef.current) for (const e of r.events) {
								const s = SOUNDS[e];
								if (s) circuitSound(s);
							}
							if (r.events.includes("autopilot")) showTip("Auto-Pilot saved that jump!", 1600);
							if (r.events.includes("checkpoint")) showTip("Checkpoint! Crash now and you restart here.", 1800);
							if (r.events.includes("recharge")) {
								const full = !maths || (refills.current[lastPort] ?? .5) >= 1;
								showTip(full ? "Recharged! Full battery and signal." : "Half charge. Keep going!", 1600);
							}
							if (r.events.includes("port") && maths) {
								lastPort = cur.pendingPort;
								const question = maths.ports[lastPort];
								if (question && !answered.current.has(lastPort)) {
									paused.current = true;
									controls.current.clear();
									setAsk({
										port: lastPort,
										question
									});
								}
							}
							if (r.events.includes("gate") && maths) {
								const g = cur.gatesPassed - 1;
								const gate = maths.gates[g];
								if (gate) {
									const label = gate.labels[road.gates[g].lanes.indexOf(gate.rightLane)] ?? "";
									const right = cur.choices[g] === gate.rightLane;
									view?.gateResult(g, gate.rightLane);
									if (soundRef.current) circuitSound(right ? "gateRight" : "gateWrong");
									showTip(right ? `Right lane: ${label}! Overclock!` : `The answer was ${label}.`, 2600);
								}
							}
						}
						const row = Math.floor(cur.z);
						const surface = cur.grounded && cur.outcome === "racing" ? cellAt(road, Math.floor(cur.x), row) : ".";
						if (surface !== lastSurface && soundRef.current) {
							const s = surface === "?" && (!maths || cur.boostGate === road.gateAt[row]) ? "boost" : SURFACE[surface];
							if (s && SURFACE[lastSurface] !== s) circuitSound(s);
						}
						lastSurface = surface;
						if (clock > 0 && cur.outcome === "racing") {
							const left = Math.ceil((clock - cur.steps) / 30);
							if (left <= 10 && left > 0 && left !== lastTick && soundRef.current) circuitSound("tick");
							lastTick = left;
						}
						if (cur.outcome !== "racing" && cur.outcome !== "finished") {
							lost++;
							setCrashes(lost);
							if (!once("crash")) showTip(WHY[cur.outcome] ?? "Try again!", 1500);
						} else if (cur.outcome === "racing") {
							if (shortRow >= 0 && cur.z >= shortRow - SHORT_WARN_ROWS && cur.z < shortRow) once("short", true);
							if (cur.battery < 100 * BATTERY_TIP) once("battery");
							if (maths && cur.gatesPassed < road.gates.length && road.gates[cur.gatesPassed].first - cur.z <= SHOW_ROWS) once("gate", true);
						}
					} else if (cur.outcome === "finished") {
						prev = cur;
						if (!sentFinish) {
							sentFinish = true;
							const inputs = encodeLog(recorder.log);
							const at = cur;
							setTimeout(() => finishRef.current(inputs, lost, at), 900);
						}
					} else {
						prev = cur;
						const r = step(cur, {
							turn: 0,
							accel: 0,
							jump: false
						}, road);
						cur = r.state;
						if (r.events.includes("respawn")) {
							prev = cur;
							controls.current.clear();
							view?.respawned(cur);
							showTip("Back to the checkpoint!", 1400);
						}
						if (readyToRestart(cur)) {
							cur = newRace(road, opts);
							prev = cur;
							recorder = makeRecorder();
							controls.current.clear();
							view?.restart();
							if (guide) view?.bridgesTo(cur.bridges);
						}
					}
					if (++dashSteps % 3 === 0) setDash(dashOf(cur, road, maths !== null));
				}
				if (cur.battery < 25 && cur.outcome === "racing" && dashSteps % 90 === 0) showTip("Battery low! Find a blue port, or ease off the speed.");
			}
			engine.set(cur.vz / 12, soundRef.current && startedRef.current && !paused.current && cur.outcome === "racing");
			view?.draw(prev, cur, startedRef.current && !paused.current ? acc / DT : 1, seconds);
			frames++;
			slowFrames = seconds > 1 / 24 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
			if (frames > 60 && slowFrames > 45 && view?.lower()) {
				slowFrames = 0;
				setSlow(true);
			}
		};
		frame = requestAnimationFrame(tick);
		return () => {
			stopped = true;
			cancelAnimationFrame(frame);
			observer?.disconnect();
			if (tipTimer) clearTimeout(tipTimer);
			if (voltTimer) clearTimeout(voltTimer);
			engine.stop();
			view?.dispose();
		};
	}, [
		road,
		maths,
		hard,
		colour,
		rung,
		clock,
		guide
	]);
	/** Marks a port answer on the server; the port's refill follows the mark. */
	const markPort = async (value, ms) => {
		const open = askRef.current;
		if (!open || !onAnswer) throw new Error("We couldn’t check that one. Skip it for a half charge.");
		const reply = await onAnswer(open.port, value, ms);
		refills.current[open.port] = reply.right ? 1 : HALF_REFILL;
		answered.current.add(open.port);
		const q = open.question;
		const label = q.choices && q.choiceLabels ? q.choiceLabels[q.choices.indexOf(reply.answer)] ?? String(reply.answer) : String(reply.answer);
		return {
			correct: reply.right,
			fact: `The answer was ${label}. Half charge this time.`,
			boxBefore: 0,
			boxAfter: 0,
			answer: reply.answer,
			...reply.right ? { reward: "Full battery and signal!" } : {}
		};
	};
	const closePort = () => {
		const open = askRef.current;
		if (open) answered.current.add(open.port);
		closedAt.current = performance.now();
		askRef.current = null;
		setAsk(null);
		resume.current();
		box.current?.focus();
	};
	const gateShown = maths && dash.gate >= 0 ? maths.gates[dash.gate] : null;
	const hold = (pad, on) => () => {
		controls.current.touch[pad] = on;
		if (on) go();
	};
	const lever = (e) => {
		const r = e.currentTarget.getBoundingClientRect();
		controls.current.lever = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
		go();
	};
	const leverShown = controls.current.lever;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cr-race",
		ref: box,
		tabIndex: -1,
		"aria-label": `Road ${number}: ${road.def.name}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: canvas,
				className: "cr-race__canvas",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cr-dash",
				role: "group",
				"aria-label": "Dashboard",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cr-dash__top",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "cr-glass",
								onClick: onQuit,
								"aria-label": "Back to the roads (Escape)",
								children: "← Roads"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "cr-dash__name",
								children: [number > 0 ? `${number}. ` : "", road.def.name]
							}),
							crashes > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "cr-dash__crashes",
								children: ["Crashes: ", crashes]
							}),
							hard ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "cr-light cr-light--off",
								title: "Hard mode: no Auto-Pilot",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: "cr-light__dot"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "cr-light__word",
										children: "Auto-Pilot"
									}),
									" off"
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `cr-light${dash.autoPilot ? " cr-light--on" : ""}`,
								title: "Auto-Pilot quietly saves near-miss jumps",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: "cr-light__dot"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "cr-light__word",
										children: "Auto-Pilot"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "cr-dash__progress",
						"aria-label": `Road ${Math.round(dash.progress * 100)}% done`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${dash.progress * 100}%` } })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cr-panel",
						style: {
							["--cr-dash"]: `url(${frame_default})`,
							["--cr-dash-small"]: `url(${frame_small_default})`
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ring, {
								side: "left",
								label: "Battery",
								value: dash.battery,
								colour: dash.battery < .25 ? "#f87171" : "#4ade80",
								flash: dash.battery < .25
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "cr-panel__screen",
								children: [hard ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `cr-dash__time cr-dash__time--hard${clock - dash.time < 300 ? " cr-dash__time--low" : ""}`,
									"aria-label": "Time left",
									children: ["🔥 ", timeText(Math.max(0, clock - dash.time))]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cr-dash__time",
									"aria-label": "Time",
									children: timeText(dash.time)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
									label: "Speed",
									value: dash.speed,
									colour: "#22d3ee"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ring, {
								side: "right",
								label: "Signal",
								value: dash.signal,
								colour: dash.signal < .25 ? "#f87171" : "#c084fc",
								flash: dash.signal < .25
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volt, {
				point: !!voltLine?.point,
				line: voltLine?.text ?? (teach ? GUIDE[teach] : null) ?? tip ?? (!started ? hard ? `Hard mode: no Auto-Pilot, beat the clock (${hardSeconds(road.def.id)}s)!` : "Arrows steer and speed up. Space jumps. Reach the big port!" : null)
			}),
			teach && teach !== "go" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeachKeys, { step: teach }),
			!started && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cr-ready",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "cr-ready__title",
					children: [
						number > 0 ? `${number}. ` : "",
						road.def.name,
						hard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cr-fire",
							children: " 🔥 Hard"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "cr-btn cr-btn--go",
					onClick: go,
					autoFocus: true,
					children: ["GO ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "(Enter)" })]
				})]
			}),
			slow && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cr-slow",
				children: "Lighter look for this device"
			}),
			gateShown && !ask && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `cr-gate${dash.slow ? " cr-gate--slow" : ""}`,
				role: "status",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cr-gate__label",
						children: "Data gate"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cr-gate__question",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionLine, { q: gateShown.question })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cr-gate__lanes",
						"aria-label": `Lanes, left to right: ${gateShown.labels.filter((l) => l !== null).join(", ")}`,
						children: gateShown.labels.map((l, i) => l === null ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cr-gate__lane",
							children: l
						}, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cr-gate__hint",
						children: "Steer into the lane with the answer. The right lane is an overclock shortcut!"
					})
				]
			}),
			ask && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: {
					...ask.question,
					id: ask.question.slot
				},
				title: "Recharge port",
				note: "The race is paused. Right: full battery and signal. Wrong: half.",
				onSubmit: markPort,
				onDone: closePort,
				onClose: closePort,
				closeLabel: "Skip (half charge)",
				spot: "circuit-port"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cr-touch",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cr-touch__pads",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						tabIndex: -1,
						className: `cr-pad${teach === "steer" ? " cr-pad--lit" : ""}`,
						onPointerDown: hold("left", true),
						onPointerUp: hold("left", false),
						onPointerLeave: hold("left", false),
						onPointerCancel: hold("left", false),
						children: "◀"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						tabIndex: -1,
						className: `cr-pad${teach === "steer" ? " cr-pad--lit" : ""}`,
						onPointerDown: hold("right", true),
						onPointerUp: hold("right", false),
						onPointerLeave: hold("right", false),
						onPointerCancel: hold("right", false),
						children: "▶"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cr-touch__right",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						tabIndex: -1,
						className: `cr-pad cr-pad--jump${teach === "jump" ? " cr-pad--lit" : ""}`,
						onPointerDown: hold("jump", true),
						onPointerUp: hold("jump", false),
						onPointerLeave: hold("jump", false),
						onPointerCancel: hold("jump", false),
						children: "JUMP"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `cr-lever${teach === "speed" ? " cr-lever--lit" : ""}`,
						onPointerDown: (e) => {
							e.currentTarget.setPointerCapture?.(e.pointerId);
							lever(e);
						},
						onPointerMove: (e) => {
							if (e.buttons) lever(e);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cr-lever__label",
							children: "SPEED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cr-lever__thumb",
							style: { bottom: `${(leverShown ?? dash.speed) * 100}%` }
						})]
					})]
				})]
			}),
			dash.outcome !== "racing" && dash.outcome !== "finished" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cr-sr",
				role: "status",
				children: [WHY[dash.outcome], dash.respawning ? " Back to the checkpoint." : ""]
			})
		]
	});
}
/** The guided go's key, lit on screen: the arrows to steer, then for speed, then Space to jump. */
function TeachKeys({ step }) {
	const keys = step === "steer" ? ["←", "→"] : step === "speed" ? ["↑", "↓"] : ["Space"];
	const word = step === "steer" ? "Steer" : step === "speed" ? "Speed" : "Jump";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cr-teach cr-teach--${step}`,
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cr-teach__word",
			children: word
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cr-teach__keys",
			children: keys.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
				className: `cr-key${k === "Space" ? " cr-key--wide" : ""}`,
				children: k
			}, k))
		})]
	});
}
function Meter({ label, value, colour, flash = false }) {
	const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `cr-meter${flash ? " cr-meter--flash" : ""}`,
		role: "meter",
		"aria-label": label,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		"aria-valuenow": pct,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cr-meter__label",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cr-meter__bar",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
				width: `${pct}%`,
				background: colour
			} })
		})]
	});
}
/** A round gauge in one of the painted dashboard's two rings: a glowing arc and the percent in the middle. */
function Ring({ side, label, value, colour, flash = false }) {
	const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
	const C = 2 * Math.PI * 42;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `cr-ring cr-ring--${side}${flash ? " cr-ring--flash" : ""}`,
		role: "meter",
		"aria-label": label,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		"aria-valuenow": pct,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 100 100",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "50",
					r: "42",
					className: "cr-ring__track"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "50",
					r: "42",
					className: "cr-ring__arc",
					style: {
						stroke: colour,
						strokeDasharray: `${C * pct / 100} ${C}`
					}
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cr-ring__num",
				style: { color: colour },
				children: pct
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cr-ring__label",
				children: label
			})
		]
	});
}
//#endregion
//#region src/games/circuit/art/paint/racers/century-rung-racer-small.webp
var century_rung_racer_small_default = new URL("century-rung-racer-small-D7BWP5z0.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/rungLook.ts
var RUNG_ID = "circuit-rung-racer";
var RUNG_GOLD = "#fbbf24";
var KEY = "circuit.rungLook";
var RUNG_ART = Object.values(/* @__PURE__ */ Object.assign({ "./art/paint/racers/century-rung-racer-small.webp": century_rung_racer_small_default }))[0] ?? null;
function readRungPick() {
	try {
		return localStorage.getItem(KEY) === "1";
	} catch {
		return false;
	}
}
function saveRungPick(on) {
	try {
		localStorage.setItem(KEY, on ? "1" : "0");
	} catch {}
}
/** Worn only while picked and still open (locked or still loading: the normal look). */
var rungWorn = (picked, days) => picked && hasUnlock("circuit-rung-racer", days ?? 0);
//#endregion
//#region src/games/circuit/CircuitGame.tsx
/**
* Circuit Racer's screens (docs/CIRCUIT-PLAN.md, sections 4 and 5), full window from the first screen: the world map
* (the five worlds on the painted map, the chosen world's six roads below), the race, the finish (time, medal, stars, 🔥 for
* hard mode) and "All done for today" once the day's 5 finishes are used. The server (`backend`) hands out every go and
* saves every finish; the screens only show what it says.
*
* Stage 6: a pupil's first go at road 1 is Volt's guided go (and "Replay the guide" on the map plays it again); Volt's
* once-only tips are saved as seen on the server; new achievements pop on the finish screen.
*/
/** Each world's finish painting: [full size, 800 wide]. */
var FINISH_ART = {
	motherboard: [motherboard_default, motherboard_800_default],
	graphics: [gpu_default, gpu_800_default],
	memory: [memory_default, memory_800_default],
	cloud: [cloud_default, cloud_800_default],
	quantum: [quantum_default, quantum_800_default]
};
var RACER_ART = {
	spark: spark_small_default,
	pixel: pixel_small_default,
	byte: byte_small_default,
	quark: quark_small_default
};
var MEDAL_ICON = {
	bronze: "🥉",
	silver: "🥈",
	gold: "🥇"
};
var MEDAL_WORD = {
	bronze: "Bronze",
	silver: "Silver",
	gold: "Gold"
};
/** Where each world sits on the painted map (percent across and down), and its glow. */
var PINS = [
	{
		x: 25,
		y: 74,
		colour: "#4ade80"
	},
	{
		x: 19,
		y: 41,
		colour: "#fb923c"
	},
	{
		x: 46,
		y: 42,
		colour: "#7dd3fc"
	},
	{
		x: 52,
		y: 18,
		colour: "#e0f2fe"
	},
	{
		x: 82,
		y: 25,
		colour: "#c084fc"
	}
];
var MEDAL_RANK_OF = {
	bronze: 1,
	silver: 2,
	gold: 3
};
var leftText = (left) => left === null ? "Unlimited today" : `${left} race${left === 1 ? "" : "s"} left today`;
/** "World 2 · 3. Fan Alley" style label parts: road number inside its world. */
var numberOf = (id) => (roadPlace(id)?.index ?? -1) + 1;
/**
* The achievements newly reached by a finish, for the preview's pretend earn moment (`trial`): live, the server decides
* them and AchievementPop reads them.
*/
function pretendEarned(before, after) {
	const had = new Set(achievementsReached(before));
	return ACHIEVEMENTS.filter((a) => !had.has(a.id) && achievementsReached(after).includes(a.id)).map((a) => ({
		id: a.id,
		game: "circuit",
		name: a.name,
		emoji: a.emoji,
		how: a.how,
		tier: a.tier,
		earnedAt: (/* @__PURE__ */ new Date()).toISOString()
	}));
}
/** `trial`: the preview (no school server), so the earn moment shows pretend achievements worked out here. */
function CircuitGame({ backend, extra, trial = false }) {
	const { soundOn } = useSound();
	const [save, setSave] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "roads" });
	const [problem, setProblem] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [wantMaths, setWantMaths] = (0, import_react.useState)(true);
	const [world, setWorld] = (0, import_react.useState)(null);
	const goCount = (0, import_react.useRef)(0);
	const [saves, setSaves] = (0, import_react.useState)(0);
	const [pretend, setPretend] = (0, import_react.useState)([]);
	/** Saves one of Volt's tips as seen: at once on screen, then on the server (a failure only means it may show again). */
	const markSeen = (0, import_react.useCallback)((tip) => {
		setSave((s) => s && !(s.seen ?? []).includes(tip) ? {
			...s,
			seen: [...s.seen ?? [], tip]
		} : s);
		backend.seen([tip]).catch(() => void 0);
	}, [backend]);
	const fail = (0, import_react.useCallback)((e) => {
		if (e instanceof CircuitError && e.code === "done-today") setScreen({ kind: "done" });
		else if (e instanceof CircuitError && e.code === "off") setScreen({ kind: "off" });
		else setProblem(e instanceof Error ? e.message : "Something went wrong. Try again.");
	}, []);
	(0, import_react.useEffect)(() => {
		backend.load().then((s) => {
			setSave(s);
			if (s.left === 0) setScreen({ kind: "done" });
		}, fail);
	}, [backend, fail]);
	const start = (0, import_react.useCallback)(async (road, hard = false, replayGuide = false) => {
		if (busy) return;
		setBusy(true);
		setProblem(null);
		try {
			const go = await backend.start(road, save?.maths === "choose" ? wantMaths : void 0);
			setSave((s) => s ? {
				...s,
				left: go.left
			} : s);
			const place = roadPlace(road);
			if (place) setWorld(place.world);
			const guide = road === "power-on" && !hard && (replayGuide || !(save?.seen ?? []).includes("guide"));
			setScreen({
				kind: "race",
				road,
				seed: go.seed,
				stamp: go.stamp,
				go: ++goCount.current,
				maths: go.maths ?? null,
				hard,
				guide
			});
		} catch (e) {
			fail(e);
		} finally {
			setBusy(false);
		}
	}, [
		backend,
		busy,
		fail,
		save?.maths,
		save?.seen,
		wantMaths
	]);
	const finished = (0, import_react.useCallback)(async (road, seed, stamp, inputs, crashes, hard, guide, _state) => {
		setScreen({
			kind: "saving",
			road
		});
		const was = save?.roads[road]?.best ?? null;
		try {
			const reply = await backend.finish({
				road,
				seed,
				stamp,
				inputs,
				crashes,
				hard,
				guide
			});
			if (guide) markSeen("guide");
			setSave((s) => {
				if (!s) return s;
				const had = s.roads[road];
				const rank = {
					bronze: 1,
					silver: 2,
					gold: 3
				};
				const hardNow = !!reply.hard && !!had;
				return {
					...s,
					today: s.today + 1,
					left: reply.left,
					roads: {
						...s.roads,
						[road]: {
							best: had ? Math.min(had.best, reply.steps) : reply.steps,
							medal: had && rank[had.medal] >= rank[reply.medal] ? had.medal : reply.medal,
							clean: (had?.clean ?? false) || reply.clean,
							charged: (had?.charged ?? false) || reply.charged,
							finishes: (had?.finishes ?? 0) + 1,
							hardFinishes: (had?.hardFinishes ?? 0) + (hardNow ? 1 : 0),
							hardBest: hardNow ? Math.min(had?.hardBest ?? reply.steps, reply.steps) : had?.hardBest ?? null
						}
					}
				};
			});
			if (trial && save) {
				const had = save.roads[road];
				const after = {
					...save.roads,
					[road]: {
						...had ?? {
							best: reply.steps,
							clean: false,
							charged: false,
							hardFinishes: 0
						},
						finishes: (had?.finishes ?? 0) + 1,
						medal: had && MEDAL_RANK_OF[had.medal] >= MEDAL_RANK_OF[reply.medal] ? had.medal : reply.medal,
						clean: (had?.clean ?? false) || reply.clean,
						hardFinishes: (had?.hardFinishes ?? 0) + (reply.hard && had ? 1 : 0)
					}
				};
				setPretend(pretendEarned(save.roads, after));
			}
			setSaves((n) => n + 1);
			setScreen({
				kind: "finish",
				road,
				reply,
				was
			});
		} catch (e) {
			if (e instanceof CircuitError && (e.code === "done-today" || e.code === "off")) fail(e);
			else {
				setScreen({ kind: "roads" });
				setProblem(e instanceof Error ? `${e.message} That finish wasn’t saved.` : "That finish wasn’t saved.");
			}
		}
	}, [
		backend,
		fail,
		save,
		markSeen,
		trial
	]);
	const centuryDays = useCenturyDays();
	const [rungPick, setRungPick] = (0, import_react.useState)(readRungPick);
	const pickRung = (on) => {
		setRungPick(on);
		saveRungPick(on);
	};
	const rungOn = rungWorn(rungPick, centuryDays);
	const pickRacer = (0, import_react.useCallback)(async (racer) => {
		const was = save?.racer;
		if (!save || was === racer) return;
		setSave((s) => s ? {
			...s,
			racer
		} : s);
		try {
			await backend.racer(racer);
		} catch (e) {
			setSave((s) => s ? {
				...s,
				racer: was
			} : s);
			setProblem(e instanceof Error ? e.message : "Your racer couldn’t be changed.");
		}
	}, [backend, save]);
	let body;
	if (screen.kind === "race") {
		const road = roadById(screen.road);
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RaceScreen, {
			road,
			number: numberOf(screen.road),
			sound: soundOn,
			maths: screen.maths,
			hard: screen.hard,
			colour: rungOn ? RUNG_GOLD : (racerById(save?.racer) ?? RACERS[0]).colour,
			rung: rungOn,
			guide: screen.guide,
			seen: save?.seen ?? [],
			onSeen: markSeen,
			onAnswer: (slot, answer, ms) => backend.answer({
				road: screen.road,
				seed: screen.seed,
				stamp: screen.stamp,
				slot,
				answer,
				ms
			}),
			onFinish: (inputs, crashes, state) => finished(screen.road, screen.seed, screen.stamp, inputs, crashes, screen.hard, screen.guide, state),
			onQuit: () => setScreen({ kind: "roads" })
		}, screen.go);
	} else if (screen.kind === "saving") body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Centre, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "cr-title",
		tabIndex: -1,
		children: "Plugging in…"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "cr-sub",
		children: "Checking your run."
	})] });
	else if (screen.kind === "finish" && save) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FinishScreen, {
		sound: soundOn,
		save,
		road: screen.road,
		reply: screen.reply,
		was: screen.was,
		onAgain: () => start(screen.road, !!screen.reply.hard),
		onNext: (r) => start(r),
		onRoads: () => setScreen({ kind: "roads" }),
		onDone: () => setScreen({ kind: "done" })
	});
	else if (screen.kind === "done") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoneToday, {});
	else if (screen.kind === "off") body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Centre, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "cr-title",
			tabIndex: -1,
			children: "Circuit Racer is switched off"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cr-sub",
			children: "Your teacher has switched it off for your class for now."
		})
	] });
	else body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorldMap, {
		save,
		busy,
		onPick: start,
		problem,
		extra,
		wantMaths,
		onWantMaths: setWantMaths,
		world,
		onWorld: setWorld,
		onRacer: pickRacer,
		rungPick,
		onRung: pickRung,
		centuryDays,
		onGuide: () => start(GUIDE_ROAD, false, true)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cr-window",
		children: [body, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
			games: ["circuit"],
			watch: saves || null,
			off: trial,
			pretend
		})]
	});
}
function Centre({ children }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		ref.current?.querySelector("h2")?.focus();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cr-centre",
		ref,
		children
	});
}
function Stars({ clean, charged }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "cr-stars",
		"aria-label": `${Number(clean) + Number(charged)} of 2 stars`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: clean ? "cr-star cr-star--on" : "cr-star",
			title: "No crash",
			children: "★"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: charged ? "cr-star cr-star--on" : "cr-star",
			title: "Battery over half",
			children: "★"
		})]
	});
}
/** The furthest open world (where a pupil most likely wants to race). */
function furthestOpen(save) {
	let w = 0;
	for (let i = 0; i < WORLDS.length; i++) if (worldOpen(save.roads, i)) w = i;
	return w;
}
/** What opens next, in a child's words: "Finish 2 more Motherboard roads to open the Graphics Card". */
function nextStep(save) {
	for (let w = 1; w < WORLDS.length; w++) {
		if (worldOpen(save.roads, w)) continue;
		const more = 4 - WORLDS[w - 1].roads.filter((r) => (save.roads[r.id]?.finishes ?? 0) > 0).length;
		return `Finish ${more} more ${WORLDS[w - 1].name.replace(/^The /, "")} road${more === 1 ? "" : "s"} to open ${WORLDS[w].name.startsWith("The") ? WORLDS[w].name : `the ${WORLDS[w].name}`}!`;
	}
	return null;
}
function WorldMap({ save, busy, onPick, problem, extra, wantMaths, onWantMaths, world, onWorld, onRacer, rungPick, onRung, centuryDays, onGuide }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const shown = world ?? (save ? furthestOpen(save) : 0);
	const roads = WORLDS[shown].roads;
	const open = save ? worldOpen(save.roads, shown) : shown === 0;
	(0, import_react.useEffect)(() => {
		const key = (e) => {
			if (e.code === "ArrowLeft" || e.key === "[") onWorld(Math.max(0, shown - 1));
			else if (e.code === "ArrowRight" || e.key === "]") onWorld(Math.min(WORLDS.length - 1, shown + 1));
			else {
				const road = roads[Number(e.key) - 1];
				if (save && road && roadOpen(save.roads, road.id)) onPick(road.id);
			}
		};
		window.addEventListener("keydown", key);
		return () => window.removeEventListener("keydown", key);
	}, [
		save,
		onPick,
		onWorld,
		shown,
		roads
	]);
	const next = save ? nextStep(save) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cr-picker cr-picker--map",
		style: { ["--cr-map"]: `url(${map_800_default})` },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cr-picker__bar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {}),
					save && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cr-chip",
						children: leftText(save.left)
					}),
					save && (save.seen ?? []).includes("guide") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "cr-glass cr-guide-again",
						disabled: busy,
						onClick: onGuide,
						title: "Volt shows you the keys again on road 1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🔌"
						}), " Replay the guide"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cr-picker__title",
				ref: heading,
				tabIndex: -1,
				children: "Circuit Racer"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cr-map",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "cr-map__art",
					src: map_default,
					srcSet: `${map_800_default} 800w, ${map_default} 1536w`,
					sizes: "(max-width: 820px) 100vw, 1100px",
					alt: ""
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "cr-map__pins",
					"aria-label": "Worlds",
					children: WORLDS.map((w, i) => {
						const isOpen = save ? worldOpen(save.roads, i) : i === 0;
						const done = save ? w.roads.filter((r) => (save.roads[r.id]?.finishes ?? 0) > 0).length : 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "cr-pin-spot",
							style: {
								left: `${PINS[i].x}%`,
								top: `${PINS[i].y}%`,
								["--cr-pin"]: PINS[i].colour
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: `cr-pin${i === shown ? " cr-pin--on" : ""}${isOpen ? "" : " cr-pin--locked"}`,
								"aria-pressed": i === shown,
								onClick: () => onWorld(i),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "cr-pin__num",
										children: isOpen ? i + 1 : "🔒"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "cr-pin__name",
										children: w.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "cr-pin__dots",
										"aria-label": `${done} of 6 roads finished`,
										children: w.roads.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: (save?.roads[r.id]?.finishes ?? 0) > 0 ? "cr-dot cr-dot--on" : "cr-dot" }, r.id))
									})
								]
							})
						}, w.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cr-picker__world",
				children: [
					"World ",
					shown + 1,
					" · ",
					WORLDS[shown].name
				]
			}),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cr-problem",
				role: "alert",
				children: problem
			}),
			next && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cr-next",
				children: next
			}),
			!save ? !problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cr-sub",
				children: "Powering up…"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: `cr-roads cr-roads--${WORLDS[shown].id}`,
				children: roads.map((r, i) => {
					const p = save.roads[r.id];
					const isOpen = roadOpen(save.roads, r.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "cr-road-spot",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `cr-road${isOpen ? "" : " cr-road--locked"}${p ? " cr-road--done" : ""}`,
							disabled: !isOpen || busy,
							onClick: () => onPick(r.id),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cr-road__num",
									children: i + 1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cr-road__name",
									children: r.name
								}),
								p ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "cr-road__best",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: MEDAL_ICON[p.medal]
										}),
										" ",
										MEDAL_WORD[p.medal],
										" · ",
										timeText(p.best),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, {
											clean: p.clean,
											charged: p.charged
										}),
										(p.hardFinishes ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "cr-fire",
											title: "Finished in hard mode",
											children: " 🔥"
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cr-road__best",
									children: isOpen ? `Gold under ${MEDAL_SECONDS[r.id]?.gold ?? "?"}s` : open ? "🔒 Finish the road before" : "🔒 World locked"
								})
							]
						}), p && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "cr-hard",
							disabled: busy,
							onClick: () => onPick(r.id, true),
							title: `Hard mode: no Auto-Pilot, beat the clock (${hardSeconds(r.id)}s). Nothing lost if you don’t make it.`,
							children: "🔥 Hard"
						})]
					}, r.id);
				})
			}),
			save && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RacerPicker, {
				save,
				onRacer,
				rungPick,
				onRung,
				centuryDays
			}),
			save && extraRoads().length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cr-testroads",
				children: extraRoads().map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cr-btn",
					disabled: busy,
					onClick: () => onPick(r.id),
					children: r.name
				}, r.id))
			}),
			save?.maths === "choose" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "cr-mathspick",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: wantMaths,
					onChange: (e) => onWantMaths(e.target.checked)
				}), "Maths at recharge ports and data gates"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cr-keys",
				children: "Arrows or W A S D: steer and speed · Space: jump · 1 to 6: pick a road · ← →: worlds · Esc: back"
			}),
			extra
		]
	});
}
/** The racers (Stage 5): Spark from the start, one more with each new world. Volt points at the locked ones. */
function RacerPicker({ save, onRacer, rungPick, onRung, centuryDays }) {
	const rungOpen = hasUnlock(RUNG_ID, centuryDays ?? 0);
	const rungOn = rungWorn(rungPick, centuryDays);
	const mine = racerById(save.racer)?.id ?? "spark";
	const [said, setSaid] = (0, import_react.useState)(null);
	const locked = RACERS.filter((r) => !racerOpen(save.roads, r.id));
	const line = said ?? (locked.length ? `${locked[0].name} joins when ${WORLDS[locked[0].world].name} opens!` : "Every racer is yours. Pick one!");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cr-racers",
		"aria-label": "Your racer",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cr-racers__volt",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoltFace, { size: 52 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cr-racers__line",
				role: "status",
				children: line
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "cr-racers__list",
			children: [RACERS.map((r) => {
				const open = racerOpen(save.roads, r.id);
				const on = r.id === mine;
				const pick = () => {
					if (!open) return setSaid(`Open ${WORLDS[r.world].name} to race as ${r.name}!`);
					onRacer(r.id);
					setSaid(`${r.name} is ready to race!`);
				};
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"aria-pressed": on,
					"aria-label": open ? `Race as ${r.name}` : `${r.name}: comes with ${WORLDS[r.world].name}`,
					className: `cr-racer${on ? " cr-racer--on" : ""}${open ? "" : " cr-racer--locked"}`,
					style: { ["--cr-racer"]: r.colour },
					onClick: pick,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: RACER_ART[r.id],
							alt: "",
							width: 96,
							height: 96
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cr-racer__name",
							children: open ? r.name : `🔒 ${r.name}`
						}),
						!open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cr-racer__point",
							"aria-hidden": "true",
							children: "👈"
						})
					]
				}) }, r.id);
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"aria-pressed": rungOn,
				"aria-label": rungOpen ? "Wear the Rung Racer gold look" : "Rung Racer: a Century Club reward",
				className: `cr-racer cr-racer--rung${rungOn ? " cr-racer--on" : ""}${rungOpen ? "" : " cr-racer--locked"}`,
				style: { ["--cr-racer"]: RUNG_GOLD },
				disabled: !rungOpen,
				onClick: () => onRung(!rungOn),
				children: [RUNG_ART ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: RUNG_ART,
					alt: "",
					width: 96,
					height: 96
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cr-racer__stand",
					"aria-hidden": "true",
					children: "🪜"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cr-racer__name",
					children: "Rung Racer"
				})]
			}), !rungOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: "circuit-rung-racer" })] })]
		})]
	});
}
var reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Counts up to `to` over about a second (straight there with reduced motion). */
function useCountUp(to) {
	const [shown, setShown] = (0, import_react.useState)(() => reducedMotion() || typeof requestAnimationFrame !== "function" ? to : 0);
	(0, import_react.useEffect)(() => {
		if (reducedMotion() || typeof requestAnimationFrame !== "function") {
			setShown(to);
			return;
		}
		let frame = 0;
		const began = performance.now();
		const tick = (now) => {
			const t = Math.min(1, Math.max(0, (now - began) / 1100));
			setShown(Math.round(to * (1 - (1 - t) ** 3)));
			if (t < 1) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [to]);
	return shown;
}
var SPARKS = Array.from({ length: 22 }, (_, i) => ({
	angle: i / 22 * 360 + i % 3 * 7,
	far: 90 + i * 37 % 80,
	delay: i % 5 * 40
}));
function FinishScreen({ sound, save, road, reply, was, onAgain, onNext, onRoads, onDone }) {
	const i = ROADS.findIndex((r) => r.id === road);
	const def = roadById(road).def;
	const place = roadPlace(road);
	const next = ROADS[i + 1];
	const nextOpen = next && roadOpen(save.roads, next.id);
	const out = reply.left === 0;
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const main = out ? onDone : nextOpen ? () => onNext(next.id) : onAgain;
	(0, import_react.useEffect)(() => {
		const key = (e) => {
			if (e.code === "Enter" || e.code === "NumpadEnter") {
				e.preventDefault();
				main();
			} else if (e.code === "KeyR" && !out) onAgain();
			else if (e.code === "Escape") onRoads();
		};
		window.addEventListener("keydown", key);
		return () => window.removeEventListener("keydown", key);
	}, [
		main,
		out,
		onAgain,
		onRoads
	]);
	(0, import_react.useEffect)(() => {
		if (!sound) return;
		const t = setTimeout(() => circuitSound("checkpoint"), 650);
		return () => clearTimeout(t);
	}, [sound]);
	const best = reply.result === "best" && was !== null;
	const newWorld = next && nextOpen && place && roadPlace(next.id)?.world !== place.world;
	const [big, small] = FINISH_ART[def.world] ?? FINISH_ART.motherboard;
	const steps = useCountUp(reply.steps);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cr-finish cr-finish--${def.world}${reply.hard ? " cr-finish--hard" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "cr-finish__art",
				src: small,
				srcSet: `${small} 800w, ${big} 1600w`,
				sizes: "100vw",
				alt: ""
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cr-finish__sparks",
				"aria-hidden": "true",
				children: SPARKS.map((p, k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
					["--a"]: `${p.angle}deg`,
					["--d"]: `${p.far}px`,
					animationDelay: `${450 + p.delay}ms`
				} }, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cr-finish__card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cr-finish__road",
						children: [place ? `World ${place.world + 1} · ${place.index + 1}. ` : "", def.name]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cr-finish__medal",
						"aria-hidden": "true",
						children: MEDAL_ICON[reply.medal]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "cr-finish__title",
						ref: heading,
						tabIndex: -1,
						children: [
							MEDAL_WORD[reply.medal],
							"!",
							reply.hard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "cr-fire",
								"aria-label": " in hard mode",
								children: " 🔥"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cr-finish__time",
						"aria-label": timeText(reply.steps),
						children: [timeText(steps), best && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cr-new",
							children: " New best!"
						})]
					}),
					reply.hard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cr-hardwin",
						children: "Hard mode beaten: no Auto-Pilot, inside the clock!"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "cr-finish__stars",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: reply.clean ? "cr-on" : "",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "★"
								}),
								" No crash",
								reply.clean ? "" : " (not this time)"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: reply.charged ? "cr-on" : "",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "★"
								}),
								" Battery over half (",
								Math.round(reply.battery),
								"%)"
							]
						})]
					}),
					reply.medal !== "gold" && MEDAL_SECONDS[road] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cr-sub",
						children: reply.medal === "bronze" ? `Silver under ${MEDAL_SECONDS[road].silver}s` : `Gold under ${MEDAL_SECONDS[road].gold}s`
					}),
					newWorld && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cr-next",
						children: [
							"New world open: ",
							WORLDS[roadPlace(next.id).world].name,
							"!"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cr-chip",
						children: out ? "That’s all your races for today!" : leftText(reply.left)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cr-finish__buttons",
						children: [out ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "cr-btn cr-btn--go",
							onClick: onDone,
							children: "All done (Enter)"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [nextOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "cr-btn cr-btn--go",
							onClick: () => onNext(next.id),
							children: "Next road (Enter)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: nextOpen ? "cr-btn" : "cr-btn cr-btn--go",
							onClick: onAgain,
							children: [
								"Race again (",
								nextOpen ? "R" : "Enter",
								")"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "cr-btn cr-btn--ghost",
							onClick: onRoads,
							children: "Roads (Esc)"
						})]
					})
				]
			})
		]
	});
}
function DoneToday() {
	const [ms, setMs] = (0, import_react.useState)(() => msToNzMidnight(Date.now()));
	(0, import_react.useEffect)(() => {
		const t = setInterval(() => setMs(msToNzMidnight(Date.now())), 1e3);
		return () => clearInterval(t);
	}, []);
	const h = Math.floor(ms / 36e5);
	const m = Math.floor(ms % 36e5 / 6e4);
	const s = Math.floor(ms % 6e4 / 1e3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Centre, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "cr-title",
			tabIndex: -1,
			children: "All done for today. See you tomorrow!"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cr-sub",
			children: "You’ve finished all your roads for today."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "cr-countdown",
			"aria-label": "Time until new races",
			children: [
				"New races in ",
				h,
				"h ",
				String(m).padStart(2, "0"),
				"m ",
				String(s).padStart(2, "0"),
				"s"
			]
		})
	] });
}
//#endregion
//#region src/games/circuit/liveBackend.ts
/** Circuit Racer talking to the school's `circuit` server function (docs/CIRCUIT-PLAN.md, section 8). */
var liveCircuit = fromPost(async (body) => {
	return askGameFunction("circuit", body, "The circuit couldn’t be reached. Check the internet and try again.", 15e3);
});
//#endregion
//#region src/games/circuit/CircuitPlay.tsx
/** Circuit Racer in the hub, on the school's `circuit` server function. The preview plays the same screens on a pretend server. */
function CircuitPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircuitGame, { backend: liveCircuit });
}
//#endregion
export { CircuitPlay };
