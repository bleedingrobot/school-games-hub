import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_react_dom } from "./react-dom-C4ABt8b6.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import "./registry-CrLE76EO.js";
import { t as supabase } from "./supabase-DvvZNEBB.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
//#region src/sound.tsx
var import_react_dom = require_react_dom();
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var STORAGE_KEY = "sgh-sound-on";
var SoundContext = (0, import_react.createContext)({
	soundOn: false,
	setSoundOn: () => {}
});
function readSaved() {
	try {
		return localStorage.getItem(STORAGE_KEY) === "true";
	} catch {
		return false;
	}
}
function SoundProvider({ children }) {
	const [soundOn, setSoundState] = (0, import_react.useState)(readSaved);
	function setSoundOn(on) {
		setSoundState(on);
		try {
			localStorage.setItem(STORAGE_KEY, String(on));
		} catch {}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SoundContext.Provider, {
		value: {
			soundOn,
			setSoundOn
		},
		children
	});
}
function useSound() {
	return (0, import_react.useContext)(SoundContext);
}
//#endregion
//#region src/data/newAchievements.ts
/** My achievements not shown yet, newest first. Empty if they can't be read: the moment just waits for next time. */
async function fetchMyNewAchievements() {
	const { data, error } = await supabase.rpc("my_new_achievements");
	if (error || !Array.isArray(data)) return [];
	return data;
}
/** Tell the server these were shown (all of mine when `ids` is left out). A failure only means they show once more. */
async function markMyAchievementsSeen(ids) {
	await supabase.rpc("mark_my_achievements_seen", ids ? { ids } : {});
}
/** A new achievement as the Hall's Medallion draws it: earned, so it shines. */
function asEarned(a) {
	return {
		id: a.id,
		game: a.game,
		name: a.name,
		emoji: a.emoji,
		how: a.how,
		tier: a.tier ?? 2,
		measure: "",
		goal: 1,
		progress: 1,
		earnedAt: a.earnedAt
	};
}
/** A game's own list as new achievements, for its trial with no server (the frame is a guess: silver). */
function pretendNew(game, list) {
	const now = (/* @__PURE__ */ new Date()).toISOString();
	return list.map((a) => ({
		id: a.id,
		game,
		name: a.name,
		emoji: a.emoji,
		how: a.how ?? null,
		tier: 2,
		earnedAt: now
	}));
}
//#endregion
//#region src/games/sounds.ts
/**
* Tiny move and capture sounds, made in the browser (no sound files to download).
* Only played when the student has switched sound on with the mute button.
*/
var context = null;
/** One note that slides from `frequency` to `frequency * slide` (0.6 is a gentle drop). */
function tone(frequency, duration, volume, type, slide = .6) {
	try {
		context = sharedAudio();
		if (!context) return;
		const now = context.currentTime;
		const oscillator = context.createOscillator();
		const gain = context.createGain();
		oscillator.type = type;
		oscillator.frequency.setValueAtTime(frequency, now);
		oscillator.frequency.exponentialRampToValueAtTime(frequency * slide, now + duration);
		gain.gain.setValueAtTime(volume, now);
		gain.gain.exponentialRampToValueAtTime(.001, now + duration);
		oscillator.connect(gain).connect(context.destination);
		oscillator.start(now);
		oscillator.stop(now + duration);
	} catch {}
}
/**
* Star Trader's warp jump (about 1.6 s, the length of the warp picture): a rushing whoosh of noise that sweeps up,
* an engine note climbing under it, then a bright shimmer as the ship drops out at the new planet.
*/
function warp() {
	try {
		context = sharedAudio();
		if (!context) return;
		const ctx = context;
		const now = ctx.currentTime;
		const len = 1.5;
		const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
		const noise = ctx.createBufferSource();
		noise.buffer = buffer;
		const filter = ctx.createBiquadFilter();
		filter.type = "bandpass";
		filter.Q.value = 2.5;
		filter.frequency.setValueAtTime(200, now);
		filter.frequency.exponentialRampToValueAtTime(4e3, now + len * .85);
		const rush = ctx.createGain();
		rush.gain.setValueAtTime(.001, now);
		rush.gain.exponentialRampToValueAtTime(.35, now + len * .7);
		rush.gain.exponentialRampToValueAtTime(.001, now + len);
		noise.connect(filter).connect(rush).connect(ctx.destination);
		noise.start(now);
		noise.stop(now + len);
		const engine = ctx.createOscillator();
		engine.type = "sawtooth";
		engine.frequency.setValueAtTime(70, now);
		engine.frequency.exponentialRampToValueAtTime(900, now + len * .9);
		const wobble = ctx.createOscillator();
		wobble.frequency.setValueAtTime(6, now);
		wobble.frequency.linearRampToValueAtTime(30, now + len);
		const depth = ctx.createGain();
		depth.gain.value = 25;
		wobble.connect(depth).connect(engine.frequency);
		const hum = ctx.createGain();
		hum.gain.setValueAtTime(.001, now);
		hum.gain.exponentialRampToValueAtTime(.09, now + len * .5);
		hum.gain.exponentialRampToValueAtTime(.001, now + len * .95);
		engine.connect(hum).connect(ctx.destination);
		engine.start(now);
		wobble.start(now);
		engine.stop(now + len);
		wobble.stop(now + len);
	} catch {}
	[
		1568,
		2093,
		2637,
		3136
	].forEach((f, i) => setTimeout(() => tone(f, .25, .07, "sine", .98), 1350 + i * 45));
}
function playSound(sound) {
	switch (sound) {
		case "move": return tone(520, .08, .15, "triangle");
		case "capture": return tone(240, .16, .25, "square");
		case "alert":
			tone(700, .1, .15, "triangle");
			return setTimeout(() => tone(900, .12, .15, "triangle"), 110);
		case "win":
			[
				523,
				659,
				784,
				1047
			].forEach((f, i) => setTimeout(() => tone(f, .18, .18, "triangle"), i * 120));
			return;
		case "end": return tone(330, .3, .18, "sine");
		case "dice":
			[
				0,
				50,
				105,
				165
			].forEach((ms, i) => setTimeout(() => tone(300 + i * 60, .04, .12, "square", .9), ms));
			return;
		case "hop": return tone(660, .05, .07, "triangle", 1.3);
		case "wormhole": return tone(260, .55, .16, "sine", 4);
		case "black-hole": return tone(520, .7, .18, "sawtooth", .2);
		case "item":
			[
				880,
				1175,
				1568
			].forEach((f, i) => setTimeout(() => tone(f, .12, .12, "triangle", 1), i * 70));
			return;
		case "zap": return tone(1200, .18, .12, "square", .3);
		case "siren":
			[0, 900].forEach((ms) => {
				setTimeout(() => tone(480, .45, .1, "sawtooth", 1.8), ms);
				setTimeout(() => tone(860, .45, .1, "sawtooth", .56), ms + 450);
			});
			return;
		case "shield":
			tone(440, .3, .14, "sine", 1.5);
			return setTimeout(() => tone(660, .25, .12, "sine", 1.5), 90);
		case "cosmic":
			[
				392,
				523,
				659
			].forEach((f, i) => setTimeout(() => tone(f, .35, .12, "sine", 1.02), i * 140));
			return;
		case "flick": return tone(900, .06, .08, "triangle", 1.6);
		case "tap": return tone(330, .07, .14, "triangle", .7);
		case "knock":
			tone(180, .09, .3, "square", .5);
			return setTimeout(() => tone(180, .09, .3, "square", .5), 170);
		case "door":
			tone(200, .07, .2, "square", .6);
			return setTimeout(() => tone(150, .16, .14, "triangle", 1.5), 80);
		case "blip": return tone(720, .04, .07, "square", 1.15);
		case "flash": return [
			0,
			90,
			180
		].forEach((ms, i) => setTimeout(() => tone(330 + i * 140, .14, .14, "square", 1.4), ms));
		case "heal":
			[
				523,
				659,
				784,
				1047,
				1319
			].forEach((f, i) => setTimeout(() => tone(f, .22, .14, "triangle", 1.01), i * 95));
			return;
		case "badge":
			[
				[
					523,
					0,
					.12
				],
				[
					523,
					120,
					.12
				],
				[
					523,
					240,
					.12
				],
				[
					659,
					380,
					.2
				],
				[
					784,
					580,
					.2
				],
				[
					1047,
					780,
					.55
				]
			].forEach(([f, ms, len]) => setTimeout(() => tone(f, len, .18, "triangle", 1.01), ms));
			return;
		case "chest":
			tone(140, .18, .18, "square", .55);
			return [
				880,
				1175,
				1568,
				2093
			].forEach((f, i) => setTimeout(() => tone(f, .14, .1, "triangle", 1), 200 + i * 70));
		case "freeze":
			[
				1568,
				2093,
				2637
			].forEach((f, i) => setTimeout(() => tone(f, .12, .08, "sine", .9), i * 60));
			return;
		case "boom":
			tone(120, .35, .3, "sawtooth", .3);
			return setTimeout(() => tone(70, .3, .3, "square", .5), 60);
		case "swap":
			tone(300, .18, .12, "sine", 2.5);
			return setTimeout(() => tone(750, .18, .12, "sine", .4), 150);
		case "portal":
			tone(280, .2, .12, "sine", 2);
			setTimeout(() => tone(700, .2, .12, "sine", .5), 130);
			return setTimeout(() => tone(380, .25, .12, "sine", 2), 260);
		case "wheel":
			[
				0,
				70,
				150,
				250,
				380,
				540
			].forEach((ms) => setTimeout(() => tone(500, .03, .1, "square", 1), ms));
			return setTimeout(() => tone(1175, .25, .14, "triangle", 1), 700);
		case "rewind": return tone(900, .6, .14, "sawtooth", .15);
		case "chaos":
			tone(90, .4, .25, "sawtooth", .7);
			return setTimeout(() => tone(988, .2, .12, "triangle", 1), 300);
		case "draw": return tone(392, .4, .14, "sine", .8);
		case "warp": return warp();
		case "medal":
			[
				1047,
				1319,
				1568
			].forEach((f, i) => setTimeout(() => tone(f, .12, .12, "triangle", 1), i * 70));
			return setTimeout(() => tone(2093, .7, .1, "sine", 1), 220);
		case "rare":
			tone(300, .25, .12, "sine", 3);
			[
				659,
				880,
				1175
			].forEach((f, i) => setTimeout(() => tone(f, .12, .14, "triangle", 1), 120 + i * 80));
			return setTimeout(() => tone(1568, .6, .12, "triangle", 1), 380);
		case "ultra":
			tone(110, .4, .25, "sawtooth", .4);
			[
				[
					523,
					120,
					.12
				],
				[
					659,
					220,
					.12
				],
				[
					784,
					320,
					.12
				],
				[
					1047,
					440,
					.18
				],
				[
					784,
					620,
					.1
				],
				[
					1047,
					720,
					.7
				]
			].forEach(([f, ms, len]) => setTimeout(() => tone(f, len, .17, "triangle", 1.01), ms));
			return setTimeout(() => tone(2093, .6, .06, "sine", 1), 760);
		case "shiny":
			[
				1319,
				1568,
				1976,
				2349,
				2637,
				3136
			].forEach((f, i) => setTimeout(() => tone(f, .1, .08, "sine", 1), i * 45));
			[
				1568,
				1976,
				2349,
				2637,
				3136,
				3951
			].forEach((f, i) => setTimeout(() => tone(f, .1, .07, "sine", 1), 320 + i * 45));
			return [
				1047,
				1319,
				1568,
				2093
			].forEach((f) => setTimeout(() => tone(f, .8, .06, "triangle", 1), 640));
		case "shiny-max":
			playSound("ultra");
			[
				2349,
				2637,
				3136,
				3520,
				3951
			].forEach((f, i) => setTimeout(() => tone(f, .1, .06, "sine", 1), 300 + i * 50));
			return [
				2637,
				3136,
				3951,
				4699
			].forEach((f, i) => setTimeout(() => tone(f, .12, .06, "sine", 1), 900 + i * 50));
	}
}
//#endregion
//#region src/achievements/art/burst-gold.webp
var burst_gold_default = new URL("burst-gold-DqRkqxB8.webp", import.meta.url).href;
//#endregion
//#region src/achievements/art/burst-silver.webp
var burst_silver_default = new URL("burst-silver-LPRplSmU.webp", import.meta.url).href;
//#endregion
//#region src/achievements/art/burst-bronze.webp
var burst_bronze_default = new URL("burst-bronze-BUm7cIkp.webp", import.meta.url).href;
//#endregion
//#region src/achievements/art/sparkles-gold.webp
var sparkles_gold_default = new URL("sparkles-gold-DWL5GL78.webp", import.meta.url).href;
//#endregion
//#region src/achievements/art/sparkles-silver.webp
var sparkles_silver_default = new URL("sparkles-silver-DvR9nsMY.webp", import.meta.url).href;
//#endregion
//#region src/achievements/art/sparkles-bronze.webp
var sparkles_bronze_default = new URL("sparkles-bronze-BtczlEzh.webp", import.meta.url).href;
//#endregion
//#region src/achievements/EarnBurst.tsx
var BURSTS = {
	1: burst_bronze_default,
	2: burst_silver_default,
	3: burst_gold_default
};
var SPARKLES = {
	1: sparkles_bronze_default,
	2: sparkles_silver_default,
	3: sparkles_gold_default
};
/**
* The painted burst behind a new medallion, in its tier's metal: a starburst that flashes out, a ring of sparkles that
* spreads and spins, and a dozen sparks flying off. `play` restarts it (a new key per medallion). Hidden for reduced motion.
*/
function EarnBurst({ tier, size, play }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `ach-burst ach-burst--t${tier}`,
		style: { "--ach-burst": `${size}px` },
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "ach-burst__rays",
				src: BURSTS[tier],
				alt: "",
				draggable: false
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "ach-burst__ring",
				src: SPARKLES[tier],
				alt: "",
				draggable: false
			}),
			Array.from({ length: 12 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ach-burst__spark",
				style: { "--i": i }
			}, i))
		]
	}, play);
}
//#endregion
//#region src/achievements/hall.ts
/** How far along, 0 to 1 (earned is always 1). */
function share(a) {
	if (a.earnedAt) return 1;
	return a.goal > 0 ? Math.min(1, Math.max(0, a.progress / a.goal)) : 0;
}
//#endregion
//#region src/achievements/art/frame-bronze.webp
var frame_bronze_default = new URL("frame-bronze-DIoSlzoD.webp", import.meta.url).href;
//#endregion
//#region src/achievements/art/frame-silver.webp
var frame_silver_default = new URL("frame-silver-p_irlrAU.webp", import.meta.url).href;
//#endregion
//#region src/achievements/art/frame-gold.webp
var frame_gold_default = new URL("frame-gold-DFW6qb68.webp", import.meta.url).href;
//#endregion
//#region src/achievements/art/frame-locked.webp
var frame_locked_default = new URL("frame-locked-tSDeREdH.webp", import.meta.url).href;
//#endregion
//#region src/achievements/Medallion.tsx
var FRAMES = {
	1: frame_bronze_default,
	2: frame_silver_default,
	3: frame_gold_default
};
var TIER_WORDS = {
	1: "Bronze",
	2: "Silver",
	3: "Gold"
};
/** Round progress ring: 100 units round, so the dash is just the percentage. */
var RING = 100;
/**
* One achievement as a painted medallion: its emoji on a bronze, silver or gold frame (by tier). Earned ones shine, with
* a slow shine sweep and twinkles; not yet earned ones are a dim stone silhouette with a progress ring round the edge, in
* the tier's colour. Nothing is ever hidden.
*/
function Medallion({ a, size }) {
	const tier = a.tier ?? 2;
	const done = a.earnedAt !== null;
	const style = {
		"--ah-size": `${size}px`,
		"--ah-done": share(a) * RING
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `ah-medal ah-medal--t${tier}${done ? " is-earned" : ""}`,
		style,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "ah-medal__frame",
				src: done ? FRAMES[tier] : frame_locked_default,
				alt: "",
				draggable: false
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ah-medal__emoji",
				children: a.emoji
			}),
			done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ah-medal__shine" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ah-medal__twinkle ah-medal__twinkle--a",
					children: "✦"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ah-medal__twinkle ah-medal__twinkle--b",
					children: "✦"
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				className: "ah-medal__ring",
				viewBox: "0 0 40 40",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					className: "ah-medal__track",
					cx: "20",
					cy: "20",
					r: "18.2",
					pathLength: RING
				}), a.progress > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					className: "ah-medal__fill",
					cx: "20",
					cy: "20",
					r: "18.2",
					pathLength: RING
				})]
			})
		]
	});
}
//#endregion
//#region src/achievements/AchievementPop.tsx
/** How long each medallion shows before the next one flips in, and how long the last one stays. */
var FLIP_MS = 3600;
var STAY_MS = 9e3;
var NOT_YET = Symbol("not asked yet");
/** Easiest first, so a gold one is the finale. */
var byTier = (list) => [...list].sort((a, b) => (a.tier ?? 2) - (b.tier ?? 2));
/**
* "New achievement!" on a game's result screen (docs/ACHIEVEMENTS-PLAN.md, stage 3): the medallion slides in with a
* painted burst, then its name, "+10 points" and "See it" (the Achievement Hall). Several flip in one after another.
*
* The server decides every achievement. Like TrophyWonLine, this asks only when `watch` changes to a new value that isn't
* null (something that changes after a finished go is saved), then shows `games`' achievements the pupil hasn't seen and
* marks just those seen, so the hub doesn't show them again. Any others wait for the hub's own moment.
* `atOpen` asks once as soon as it appears too (a finish panel that opens after the save, like the kit's WhatsNext).
* `off` (a trial with no server) asks nothing and shows `pretend` instead, if given.
*/
function AchievementPop({ games, watch, off = false, pretend, atOpen = false }) {
	const last = (0, import_react.useRef)(atOpen ? NOT_YET : watch);
	const [queue, setQueue] = (0, import_react.useState)([]);
	const [at, setAt] = (0, import_react.useState)(0);
	const { soundOn } = useSound();
	const key = games.join(",");
	const pretendRef = (0, import_react.useRef)(pretend);
	pretendRef.current = pretend;
	(0, import_react.useEffect)(() => {
		if (watch === null || watch === void 0 || Object.is(watch, last.current)) return;
		last.current = watch;
		if (off) {
			const shown = pretendRef.current ?? [];
			if (shown.length) {
				setQueue(byTier(shown));
				setAt(0);
			}
			return;
		}
		let live = true;
		fetchMyNewAchievements().then((fresh) => {
			const mine = fresh.filter((a) => key.split(",").includes(a.game));
			if (!live || mine.length === 0) return;
			setQueue(byTier(mine));
			setAt(0);
			markMyAchievementsSeen(mine.map((a) => a.id)).catch(() => void 0);
		});
		return () => void (live = false);
	}, [
		watch,
		key,
		off
	]);
	const showing = queue[at];
	(0, import_react.useEffect)(() => {
		if (!showing) return;
		if (soundOn) setTimeout(() => playSound("medal"), 380);
		const t = setTimeout(() => at < queue.length - 1 ? setAt(at + 1) : setQueue([]), at < queue.length - 1 ? FLIP_MS : STAY_MS);
		return () => clearTimeout(t);
	}, [showing?.id, at]);
	if (!showing || typeof document === "undefined") return null;
	const more = queue.length - at - 1;
	const tier = showing.tier ?? 2;
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `ach-pop ach-pop--t${tier}`,
		role: "status",
		"aria-live": "polite",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ach-pop__card",
			"data-first": at === 0 ? "" : void 0,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "ach-pop__medal",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EarnBurst, {
						tier,
						size: 190,
						play: showing.id
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Medallion, {
						a: asEarned(showing),
						size: 84
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "ach-pop__words",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ach-pop__kicker",
							children: "New achievement!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "ach-pop__name",
							children: showing.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ach-pop__points",
							children: [
								"+",
								10,
								" points · ",
								TIER_WORDS[tier]
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "ach-pop__buttons",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "ach-pop__see",
						href: "#/achievements",
						children: "See it"
					}), more > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "ach-pop__next",
						onClick: () => setAt(at + 1),
						children: [
							"Next (",
							more,
							") ➜"
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ach-pop__close",
						onClick: () => setQueue([]),
						"aria-label": "Close",
						children: "✕"
					})]
				})
			]
		}, showing.id), queue.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "ach-pop__dots",
			"aria-hidden": "true",
			children: queue.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i === at ? "is-on" : "" }, a.id))
		})]
	}), document.body);
}
//#endregion
export { useSound as a, SoundProvider as i, playSound as n, pretendNew as r, AchievementPop as t };
