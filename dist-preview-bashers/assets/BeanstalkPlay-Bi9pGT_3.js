import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { t as fetchMyLadder } from "./ladder-B3nY03dU.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { c as stepGo, r as NEW_GO } from "./juniorClasses-Dg4bTUHZ.js";
import { C as unitOf, S as targetOf, _ as isMissingGo, a as liveBeanstalk, b as replay, c as DAYS_PER_EGG, f as shownDots, g as TARGETS, h as sumSecure, m as stalkAfter, p as stageTarget, s as BeanstalkError, u as METALS, w as wrongFirstRun, x as sisterLeaf, y as pairId } from "./beanstalk-BHHGMMv-.js";
import { n as WORDS } from "./words-Cpi0qzrk.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { a as KeyBadge, c as useKindDemo, d as WEAR_ME_LINE, f as WhatsNext, l as useSeenKinds, o as useGameKeys, s as DemoBar } from "./kit-Bej5Vtz7.js";
import { t as useGameSwitch } from "./classSwitches-DEdWiKiV.js";
import { t as NextPartChip } from "./NextPartChip-0HNYeQW8.js";
import { a as paint, i as leafArt, n as childArt, r as friendArt, t as FRIEND_NAMES } from "./art-CP1tmb9_.js";
import { i as useLookTogether, n as NowYouTry, r as ShowWhy, t as LookTogether } from "./ShowWhy-BVCRGQs-.js";
import { t as finishBand } from "./finishBand-GQLJKZdA.js";
//#region src/games/beanstalk/signpost.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
//#endregion
//#region src/games/beanstalk/demo.ts
/** The kind of go this is, for the kit's seen list. */
var MISSING_KIND = "missing";
var demoLeaf = (realLeaf, target) => (realLeaf === 3 * unitOf(target) ? 4 : 3) * unitOf(target);
/** The go, then its answer worked out, then "now you try". `target` 'ask' shows the sum with a gap, 'done' the leaf filled. */
function demoSteps(a, target) {
	return [
		{
			line: `Watch. ${a} and what make ${target}? One leaf is missing.`,
			target: "ask"
		},
		{
			line: `${WORDS.right(a, target - a)} ${WORDS.takeAway(a, target)}`,
			target: "done"
		},
		{
			line: WORDS.nowTryDemo,
			holdMs: 300,
			target: "done"
		}
	];
}
//#endregion
//#region src/games/beanstalk/Leaf.tsx
var import_jsx_runtime = require_jsx_runtime();
function Leaf({ value, step, cells = 10, dots, metal, look, slot, pointed = false, pulse = false, onTap }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: `bs-leaf bs-leaf--${look} bs-leaf--slot${slot}${pointed ? " bs-leaf--pointed" : ""}${pulse ? " bs-leaf--pulse" : ""}`,
		style: { backgroundImage: `url("${leafArt(metal)}")` },
		"aria-pressed": look === "picked",
		"aria-label": pointed ? `${value}, ${WORDS.guideHere}` : String(value),
		disabled: look === "flying" || look === "tried",
		onClick: onTap,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `bs-leaf__number bs-leaf__number--digits${String(value).length}`,
				"aria-hidden": "true",
				children: value
			}),
			dots !== "none" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `bs-frame bs-frame--${dots}${cells > 10 ? " bs-frame--twenty" : ""}`,
				"aria-hidden": "true",
				children: Array.from({ length: cells }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < value / step ? "bs-dot bs-dot--on" : "bs-dot" }, i))
			}),
			dots !== "none" && step > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `bs-each bs-each--${dots}`,
				"aria-hidden": "true",
				children: WORDS.dotsEach(step)
			}),
			pointed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bs-hand",
				"aria-hidden": "true",
				children: "👆"
			})
		]
	});
}
/**
* Two leaves' dots in one ten-frame (maths review R5): the first leaf's dots, then the second's sliding in after them.
* Over the sum, the extra dots hang out of the frame, glowing; under it, the empty squares glow. Each dot is a one, a
* ten or a hundred, as on the leaves. `more` dots of the second leaf are shown (all of them unless it is counting in).
*/
function JoinedFrame({ a, b, step, cells = 10, more = b / step }) {
	const first = a / step;
	const total = first + more;
	const done = more === b / step;
	const dot = (i) => i < first ? "bs-dot bs-dot--on" : i < total ? "bs-dot bs-dot--join" : done ? "bs-dot bs-dot--missing" : "bs-dot";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "bs-joined",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `bs-frame bs-frame--joined${cells > 10 ? " bs-frame--twenty" : ""}`,
				children: Array.from({ length: cells }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: dot(i),
					style: { "--i": Math.max(0, i - first) }
				}, i))
			}),
			total > cells && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bs-extra",
				children: Array.from({ length: total - cells }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bs-dot bs-dot--join bs-dot--extra",
					style: { "--i": cells - first + i }
				}, i))
			}),
			step > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bs-each",
				children: WORDS.dotsEach(step)
			})
		]
	});
}
//#endregion
//#region src/games/beanstalk/Scene.tsx
/**
* The beanstalk picture every screen is built on: the stalk (drawn in CSS) growing from the farm up to a cloud, the
* friend stuck on top, the child at the bottom, and leaves along the stalk.
*/
function Scene({ grow, leaves, friend, friendPose, child, childPose, back = "garden" }) {
	const backUrl = paint(`backs/${back}`);
	const cloudUrl = paint("things/cloud");
	const stemUrl = paint("things/stem");
	const sproutUrl = paint("things/sprout-top");
	const height = Math.min(1, Math.max(0, grow));
	const box = (0, import_react.useRef)(null);
	const [size, setSize] = (0, import_react.useState)(null);
	(0, import_react.useLayoutEffect)(() => {
		const el = box.current;
		if (!el) return;
		const measure = () => setSize({
			w: el.clientWidth,
			h: el.clientHeight
		});
		measure();
		if (typeof ResizeObserver === "undefined") return;
		const watch = new ResizeObserver(measure);
		watch.observe(el);
		return () => watch.disconnect();
	}, []);
	const style = {
		...backUrl ? { "--bs-back": `url("${backUrl}")` } : {},
		...size ? {
			"--bs-w": `${size.w}px`,
			"--bs-h": `${size.h}px`
		} : {}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: box,
		className: `bs-scene bs-scene--${back}`,
		style,
		children: [
			back === "garden" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `bs-stalk${stemUrl ? " bs-stalk--painted" : ""}`,
					style: {
						height: `calc(var(--bs-stalk-length) * ${height})`,
						...stemUrl ? { backgroundImage: `url("${stemUrl}")` } : {}
					}
				}),
				sproutUrl && height > 0 && height < 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "bs-sprout",
					src: sproutUrl,
					alt: "",
					style: { bottom: `calc(var(--bs-ground) + var(--bs-stalk-length) * ${height})` }
				}),
				leaves.map((leaf, i) => {
					const at = (i + .5) / 13.2;
					if (at > grow) return null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: leafArt(leaf.metal),
						alt: "",
						className: `bs-stalk-leaf ${i % 2 ? "bs-stalk-leaf--right" : "bs-stalk-leaf--left"}${leaf.glow ? " bs-stalk-leaf--glow" : ""}`,
						style: { bottom: `calc(var(--bs-ground) + var(--bs-stalk-length) * ${at})` }
					}, i);
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `bs-cloud${back === "clouds" ? " bs-cloud--low" : ""}${cloudUrl ? " bs-cloud--painted" : ""}`,
				children: [cloudUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "bs-cloud__art",
					src: cloudUrl,
					alt: ""
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "bs-friend",
					src: friendArt(friend, friendPose),
					alt: ""
				})]
			}),
			child && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "bs-child",
				src: childArt(child, childPose),
				alt: ""
			})
		]
	});
}
//#endregion
//#region src/games/beanstalk/Round.tsx
/**
* Today's challenge: tap two floating leaves that make the beanstalk's sum (10, 100 or 1000). A right pair flies up to the stalk and the stalk grows towards
* the friend. Ten pairs reach the top.
*
* Mistakes that teach (maths review R5). A go runs until a right pair. The first wrong pair of a go wobbles, and the two
* leaves' dots join in one frame with the extra dots out or the empty squares glowing, and the line says why ("4 and 8
* make 12. That is too many."). A tried pair can't be tapped together again (except on a missing-leaf go, where the child is free to try it again: S22). The second wrong pair stops the free taps:
* "Let's look together". The first leaf of that pair pulses and its frame fills with its partner's dots, counted, then
* "Now you try one like it": a different leaf on screen that has a partner is picked (sisterLeaf in round.ts), "5 and what make
* 10?", and its partner is not marked. The pair then made is a real pair that counts for the round (the taps are only leaf
* pairs, so the server replays it as usual), but only a go's first tap is scored (round.ts), so it is a shown pair, not a clean right.
*/
var FLY_MS = 650;
/**
* The tray's leaves (and gaps) in a new order. Leaves come in pair by pair, so without this a new pair would land side by
* side in the gaps the last pair left: far too easy (James, 4 Nov 2026). Only where they sit changes; which leaf is which
* (and so what the server replays) stays the same.
*/
function shuffled(items) {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}
var WOBBLE_MS = 500;
function Round({ round, dots, dotsMissing = dots, canBoost = true, stalkLeaves, trayMetal, friend, child, guide, bridge = false, firstEver = false, seen = [MISSING_KIND], onSeen = () => Promise.resolve(), sound, say, onDone }) {
	const [taps, setTaps] = (0, import_react.useState)([]);
	const [picked, setPicked] = (0, import_react.useState)(null);
	const [slots, setSlots] = (0, import_react.useState)(() => shuffled(replay(round, []).onScreen.slice(0, 6)));
	const [flying, setFlying] = (0, import_react.useState)([]);
	const trayLeaf = slots.find((s) => s !== null);
	const target = trayLeaf === void 0 ? round.target : targetOf(round, trayLeaf);
	/** Three goes in a row began with a wrong tap: full dots for the rest of this round (not saved; the child's own help is). */
	const [boosted, setBoosted] = (0, import_react.useState)(false);
	const [wobble, setWobble] = (0, import_react.useState)([]);
	/** The last wrong pair, shown joined with its why-line until the next pair is tapped. */
	const [why, setWhy] = (0, import_react.useState)(null);
	const { look, start: startLook, skip: skipLook } = useLookTogether(say);
	/** The go's place in the two-tap flow (shared/kit/mistakes.ts): the second wrong pair is "Let's look together". */
	const go = (0, import_react.useRef)(NEW_GO);
	/** The missing leaf (R8): the leaf already picked on a "7 + ? = 10" go. It is also `redo`, so it stays picked and a tap on it does nothing. */
	const [missing, setMissing] = (0, import_react.useState)(null);
	/** "So 10 take 7 is 3.": shown after a right missing-leaf go, until the next tap. */
	const [take, setTake] = (0, import_react.useState)(null);
	/** The first missing-leaf go ever: its tip, and the hand at the missing leaf, until the child taps (once only). */
	const [tip, setTip] = (0, import_react.useState)(null);
	const tipDone = (0, import_react.useRef)(false);
	/** After "Let's look together": the leaf the child now finds the partner of. It stays picked. */
	const [redo, setRedo] = (0, import_react.useState)(null);
	const since = (0, import_react.useRef)(Date.now());
	/** When the current go (one pair to find) appeared, for the question note. */
	const goSince = (0, import_react.useRef)(Date.now());
	/** Set by the first tap, so the end of the opening line no longer restarts the clock. */
	const tappedYet = (0, import_react.useRef)(false);
	const timers = (0, import_react.useRef)([]);
	const heading = (0, import_react.useRef)(null);
	const kinds = useSeenKinds(seen, onSeen);
	/** A missing-leaf go not yet met gets its demo first, once; its question is read when the demo is over. */
	const demoOn = missing !== null && !kinds.has("missing");
	const demoA = missing !== null ? demoLeaf(round.leaves[missing], target) : 0;
	const demo = useKindDemo({
		kind: demoOn ? MISSING_KIND : null,
		seen: kinds,
		mark: kinds.mark,
		steps: demoOn ? demoSteps(demoA, target) : [],
		say
	});
	const demoWas = (0, import_react.useRef)(false);
	const { pairsMade, tried } = replay(round, taps);
	const [bridgeLine] = (0, import_react.useState)(() => {
		if (!bridge || target === 10) return null;
		const first = slots.find((i) => i !== null && slots.some((j) => j !== null && j !== i && round.leaves[i] + round.leaves[j] === target));
		if (first == null) return null;
		return target === 20 ? WORDS.bridge20(round.leaves[first], target - round.leaves[first]) : WORDS.bridge(target, round.leaves[first], target - round.leaves[first]);
	});
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		let live = true;
		tappedYet.current = false;
		since.current = Date.now();
		const opening = guide ? WORDS.guideStart(target) : WORDS.tapTwo(target);
		const heard = () => {
			if (live && !tappedYet.current) since.current = Date.now();
		};
		if (bridgeLine) say(bridgeLine, () => {
			if (live) say(opening, heard);
		});
		else say(opening, heard);
		const pending = timers.current;
		return () => {
			live = false;
			pending.forEach((t) => window.clearTimeout(t));
		};
	}, [round.seed]);
	(0, import_react.useEffect)(() => {
		if (demo.playing) {
			demoWas.current = true;
			return;
		}
		if (!demoWas.current) return;
		demoWas.current = false;
		since.current = Date.now();
		if (missing !== null) say(WORDS.missingAsk(round.leaves[missing], target));
	}, [demo.playing]);
	const later = (ms, f) => timers.current.push(window.setTimeout(f, ms));
	/** The second wrong pair of a go: show the first leaf's partner filling its frame, then ask the child to find it. */
	function lookTogether(anchor) {
		const n = round.leaves[anchor];
		setWhy(null);
		setPicked(null);
		startLook({
			anchor,
			steps: (target - n) / unitOf(target),
			openingLine: WORDS.lookTogether,
			fillLine: WORDS.fillUp(n, target),
			onEnd: () => {
				go.current = stepGo(go.current, "lookDone");
				const floatingNow = slots.filter((s) => s !== null && !flying.includes(s));
				const sister = sisterLeaf(round, floatingNow, anchor) ?? anchor;
				setRedo(sister);
				setPicked(sister);
				if (missing !== null) setMissing(sister);
				since.current = Date.now();
				say(WORDS.nowTry, () => say(missing !== null ? WORDS.missingAsk(round.leaves[sister], targetOf(round, sister)) : WORDS.goesWith(round.leaves[sister])));
			}
		});
	}
	/** Says the lines one after another (a tap cuts the rest off, as it does any line). */
	function sayAll(lines) {
		const [first, ...rest] = lines.filter((l) => l !== null);
		if (first === void 0) return;
		say(first, rest.length ? () => sayAll(rest) : void 0);
	}
	function tap(leaf) {
		if (flying.length || look || demo.playing) return;
		tappedYet.current = true;
		setTake(null);
		setTip(null);
		if (redo !== null && leaf === redo) return;
		if (missing === null && picked !== null && picked !== leaf && tried.includes(pairId(picked, leaf))) return;
		if (picked === null || picked === leaf) {
			setPicked(picked === leaf ? null : leaf);
			if (sound) playSound("tap");
			if (guide && pairsMade === 0 && picked === null) say(WORDS.guideNext);
			return;
		}
		const now = Date.now();
		const next = [...taps, {
			a: picked,
			b: leaf,
			ms: now - since.current
		}];
		since.current = now;
		setTaps(next);
		setPicked(redo);
		const [x, y] = [round.leaves[picked], round.leaves[leaf]];
		if (x + y !== target) {
			const first = picked;
			setWobble([picked, leaf]);
			later(WOBBLE_MS, () => setWobble([]));
			go.current = stepGo(go.current, "wrong");
			if (go.current.phase === "look") {
				lookTogether(first);
				return;
			}
			setWhy({
				a: picked,
				b: leaf
			});
			say(WORDS.why(x, y, target));
			return;
		}
		go.current = stepGo(go.current, "right");
		noteQuestion({
			spot: missing !== null ? "Missing leaf" : "Leaf pair",
			skipped: false,
			ms: now - goSince.current
		});
		goSince.current = now;
		setWhy(null);
		setRedo(null);
		setPicked(null);
		const pair = [picked, leaf];
		setFlying(pair);
		const after = replay(round, next);
		const nextGo = after.done || !isMissingGo(after.pairsMade) ? null : (() => {
			const options = after.onScreen.filter((i) => after.onScreen.some((j) => j !== i && round.leaves[i] + round.leaves[j] === targetOf(round, i)));
			return options.length ? options[Math.floor(Math.random() * options.length)] : null;
		})();
		const wasMissing = missing !== null ? WORDS.takeAway(round.leaves[missing], target) : null;
		if (missing !== null) kinds.mark([MISSING_KIND]);
		setMissing(null);
		if (wasMissing) setTake(wasMissing);
		const struggling = canBoost && !boosted && (dots !== "full" || dotsMissing !== "full") && wrongFirstRun(after.answers) >= 3;
		if (struggling) setBoosted(true);
		const trayNext = after.done || !after.onScreen.length ? target : targetOf(round, after.onScreen[0]);
		const demoNext = nextGo !== null && !kinds.has("missing");
		const firstTip = firstEver && !tipDone.current && nextGo !== null && !demoNext ? WORDS.missingTip(trayNext) : null;
		if (firstTip) {
			tipDone.current = true;
			setTip(firstTip);
		}
		sayAll([
			WORDS.right(x, y),
			wasMissing,
			struggling ? WORDS.dotsBack : null,
			trayNext !== target ? WORDS.nowThese(trayNext) : null,
			firstTip,
			nextGo !== null && !demoNext ? WORDS.missingAsk(round.leaves[nextGo], trayNext) : null
		]);
		if (sound) playSound("hop");
		later(FLY_MS, () => {
			const newcomers = after.onScreen.filter((i) => !slots.includes(i));
			setSlots(shuffled(slots.map((s) => s === null || pair.includes(s) ? newcomers.shift() ?? null : s)));
			setFlying([]);
			if (nextGo !== null) {
				setMissing(nextGo);
				setPicked(nextGo);
				setRedo(nextGo);
				since.current = Date.now();
			}
			if (after.done) onDone(next);
		});
	}
	const onScreen = slots.filter((s) => s !== null && !flying.includes(s));
	const partner = (leaf) => onScreen.find((j) => j !== leaf && round.leaves[j] + round.leaves[leaf] === target);
	const pointAt = tip !== null && missing !== null && !flying.length && !look ? partner(missing) ?? null : redo !== null && go.current.wrong >= 4 && !flying.length && !look ? partner(redo) ?? null : !guide || pairsMade > 0 || flying.length || look || redo !== null ? null : picked !== null ? partner(picked) ?? null : onScreen.find((i) => partner(i) !== void 0) ?? null;
	const lookOf = (leaf) => flying.includes(leaf) ? "flying" : missing === null && picked !== null && picked !== leaf && tried.includes(pairId(picked, leaf)) ? "tried" : wobble.includes(leaf) ? "wobble" : picked === leaf ? "picked" : "resting";
	const step = unitOf(target);
	const cells = target === 20 ? 20 : 10;
	const missingLine = missing !== null ? WORDS.missingAsk(round.leaves[missing], targetOf(round, missing)) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bs-play",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "bs-sr",
				tabIndex: -1,
				ref: heading,
				children: demo.playing ? WORDS.demoTitle : missingLine ?? WORDS.tapTwo(target)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scene, {
				grow: .08 + .92 * pairsMade / 10,
				leaves: stalkLeaves.slice(0, pairsMade).map((metal) => ({ metal })),
				friend,
				friendPose: pairsMade >= 10 ? "cheer" : "wait",
				child,
				childPose: pairsMade >= 10 ? "cheer" : "point"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bs-progress",
				"aria-label": `${pairsMade} of 10 pairs`,
				children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < pairsMade ? "bs-pip bs-pip--done" : "bs-pip" }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bs-target",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bs-target__badge",
						"aria-hidden": "true",
						children: missing !== null ? WORDS.missingSum(round.leaves[missing], target) : WORDS.makeTarget(target)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "bs-hear",
						disabled: look !== null || demo.playing,
						onClick: () => say(missingLine ?? (redo !== null ? WORDS.goesWith(round.leaves[redo]) : why ? WORDS.why(round.leaves[why.a], round.leaves[why.b], target) : WORDS.tapTwo(target))),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🔊"
							}),
							" ",
							WORDS.hearAgain
						]
					}),
					demo.playing && missing !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bs-demo-panel",
						"aria-live": "polite",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JoinedFrame, {
								cells,
								a: demoA,
								b: target - demoA,
								step,
								more: demo.step >= 1 ? (target - demoA) / step : 0
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "bs-demo-sum",
								children: demo.step >= 1 ? `${demoA} + ${target - demoA} = ${target}` : WORDS.missingSum(demoA, target)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoBar, {
								prefix: "bs",
								skipLabel: WORDS.skip,
								canSkip: demo.canSkip,
								onSkip: demo.skip
							})
						]
					}),
					bridgeLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bs-bridge",
						children: bridgeLine
					}),
					tip && !why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bs-take",
						children: tip
					}),
					take && !why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bs-take",
						children: take
					}),
					why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
						prefix: "bs",
						tapKey: `${why.a}-${why.b}-${taps.length}`,
						picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JoinedFrame, {
							cells,
							a: Math.min(round.leaves[why.a], round.leaves[why.b]),
							b: Math.max(round.leaves[why.a], round.leaves[why.b]),
							step
						}),
						line: WORDS.why(round.leaves[why.a], round.leaves[why.b], target)
					}),
					look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookTogether, {
						prefix: "bs",
						title: WORDS.lookTogether,
						picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JoinedFrame, {
							cells,
							a: round.leaves[look.anchor],
							b: target - round.leaves[look.anchor],
							step,
							more: look.filled
						}),
						line: WORDS.fillUp(round.leaves[look.anchor], target),
						skipLabel: WORDS.goOn,
						canSkip: look.canSkip,
						onSkip: skipLook
					}),
					redo !== null && missing === null && !why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowYouTry, {
						prefix: "bs",
						line: `${WORDS.nowTry} ${WORDS.goesWith(round.leaves[redo])}`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bs-tray",
				children: slots.map((leaf, slot) => leaf === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "bs-leaf bs-leaf--gone" }, `empty${slot}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Leaf, {
					value: round.leaves[leaf],
					step,
					cells,
					dots: boosted ? "full" : missing !== null ? dotsMissing : dots,
					metal: trayMetal,
					look: lookOf(leaf),
					slot,
					pointed: leaf === pointAt,
					pulse: look?.anchor === leaf || redo === leaf,
					onTap: () => tap(leaf)
				}, leaf))
			})
		]
	});
}
//#endregion
//#region src/games/beanstalk/voiceLines.ts
/** Relative to the page (like public/stockfish), so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/beanstalk/";
/** What the home screen says: who is stuck, and "come back tomorrow" once today's leaf has changed. */
function homeLine(title, doneToday) {
	return doneToday ? [title, WORDS.doneToday].join("\n") : title;
}
/**
* What the finish screen says first, part by part: the title (the opening for how the day went, then what turned; on an egg day the
* prize, then the opening) and the tricky-day chip. The sum's move and the card on to Weka follow, each said on its own.
*/
function finishLine(title, tricky) {
	return (tricky ? [...title, WORDS.trickyChip] : title).join("\n");
}
//#endregion
//#region src/games/beanstalk/BeanstalkGame.tsx
/**
* Kiwi's Beanstalk (docs/BEANSTALK-PLAN.md): choose Jack or Jill, then each day make ten pairs that add to 10. Each day's
* first finish changes one magic leaf (bronze, then silver, then gold); thirty days bring the friend down and win the
* Golden Egg, and the next friend is stuck on a fresh beanstalk. The screens only show what the backend says.
*/
/** This game talks unless it's turned off (James, 4 Nov 2026): most of its players can't read yet. Remembered on this device. */
var VOICE_KEY = "beanstalk-voice";
function useVoice() {
	const [on, setOnState] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem(VOICE_KEY) !== "off";
		} catch {
			return true;
		}
	});
	const setOn = (value) => {
		setOnState(value);
		if (!value) stopSpeaking();
		try {
			localStorage.setItem(VOICE_KEY, value ? "on" : "off");
		} catch {}
	};
	return {
		on,
		setOn,
		say: (0, import_react.useCallback)((text, onEnd) => {
			if (!on) {
				onEnd?.();
				return;
			}
			const parts = text.split("\n");
			const from = (i) => speak(parts[i], VOICE_FOLDER, i === parts.length - 1 ? onEnd : () => from(i + 1));
			from(0);
		}, [on]),
		available: canReadAloud()
	};
}
/** The first challenge on a bigger sum (20, 100 or 1000): the hand comes back, with a line bridging from bonds to 10 (maths review R4). The child has just arrived on the stage (S21). */
function newBigStalk(state) {
	return state.stage > 0 && state.stageDays === 0;
}
function BeanstalkGame({ backend, onExit, signpost, extra }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [failed, setFailed] = (0, import_react.useState)(null);
	const fail = (0, import_react.useCallback)((e) => setFailed(e instanceof BeanstalkError ? e.message : WORDS.wentWrong), []);
	const voice = useVoice();
	const { soundOn, setSoundOn } = useSound();
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef);
	const reload = (0, import_react.useCallback)(() => {
		backend.load().then((s) => {
			setState(s);
			setScreen(s.child ? { kind: "home" } : { kind: "choose" });
		}).catch(fail);
	}, [backend, fail]);
	(0, import_react.useEffect)(reload, [reload]);
	const choose = (child) => backend.choose(child).then(reload, fail);
	const play = () => backend.start().then(({ round }) => setScreen({
		kind: "play",
		round
	}), fail);
	const done = (seed, taps) => backend.finish(seed, taps).then((result) => {
		setState((s) => s && {
			...s,
			daysDone: result.daysDone,
			lastLeafDay: result.lastLeafDay,
			help: result.help,
			helpMissing: result.helpMissing ?? result.help,
			stage: result.stage,
			stageDays: result.moved !== 0 ? 0 : result.leafChanged !== null ? s.stageDays + 1 : s.stageDays
		});
		setScreen({
			kind: "finish",
			result
		});
		if (soundOn) playSound(result.egg ? "win" : "badge");
	}, fail);
	let body;
	if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "bs-message",
		children: failed
	});
	else if (!state || screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "bs-message",
		children: "…"
	});
	else if (screen.kind === "choose") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		say: voice.say,
		onChoose: choose
	});
	else if (screen.kind === "play" && state.child) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Round, {
		round: screen.round,
		dots: shownDots(state.help, state.dots),
		dotsMissing: shownDots(state.helpMissing, state.dots),
		canBoost: state.dots,
		stalkLeaves: stalkAfter(state.daysDone).leaves,
		trayMetal: METALS[Math.floor(stalkAfter(state.daysDone).day / 10)],
		friend: stalkAfter(state.daysDone).friend,
		child: state.child,
		guide: state.daysDone === 0 && state.lastLeafDay === null || newBigStalk(state),
		bridge: newBigStalk(state),
		firstEver: state.daysDone === 0 && state.lastLeafDay === null,
		seen: state.seen,
		onSeen: (kinds) => {
			setState((s) => s && {
				...s,
				seen: [.../* @__PURE__ */ new Set([...s.seen, ...kinds])]
			});
			return backend.markSeen(kinds);
		},
		sound: soundOn,
		say: voice.say,
		onDone: (taps) => done(screen.round.seed, taps)
	});
	else if (screen.kind === "finish" && state.child) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Finish, {
		result: screen.result,
		child: state.child,
		say: voice.say,
		signpost,
		onNext: () => setScreen({ kind: "home" })
	});
	else body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home, {
		state,
		say: voice.say,
		onPlay: play
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bs-root bs-root--cover",
		ref: rootRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bs-bar",
				children: [
					onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "bs-voice",
						"data-key": screen.kind === "play" ? void 0 : "esc",
						onClick: onExit,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🏠"
							}),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bs-voice__words",
								children: WORDS.home
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "bs-voice",
						"aria-pressed": soundOn,
						"aria-label": "Sound",
						onClick: () => setSoundOn(!soundOn),
						title: soundOn ? "Sound is on: tap to mute" : "Sound is off: tap to turn on",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: soundOn ? "🔊" : "🔇"
						})
					}),
					voice.available && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "bs-voice",
						"aria-pressed": voice.on,
						onClick: () => voice.setOn(!voice.on),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: voice.on ? "🗣️" : "🤫"
							}),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bs-voice__words",
								children: voice.on ? WORDS.voiceOn : WORDS.voiceOff
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "bs-voice bs-voice--round" })
				]
			}),
			body,
			extra?.({ reload })
		]
	});
}
/** The first go: be Jack or Jill. */
function Choose({ say, onChoose }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		say(WORDS.whoAreYou);
	}, [say]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bs-choose",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			tabIndex: -1,
			ref: heading,
			children: WORDS.whoAreYou
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "bs-choose__row",
			children: ["jack", "jill"].map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "bs-choose__child",
				"data-key": String(i + 1),
				onClick: () => onChoose(c),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(i + 1) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: childArt(c, "wave"),
						alt: ""
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: WORDS[c] })
				]
			}, c))
		})]
	});
}
function Home({ state, say, onPlay }) {
	const stalk = stalkAfter(state.daysDone);
	const name = FRIEND_NAMES[stalk.friend];
	const doneToday = state.lastLeafDay === state.today;
	const title = stalk.day === 0 && stalk.eggs > 0 ? WORDS.nextFriend(name) : WORDS.stuck(name, stageTarget(state));
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		say(homeLine(title, doneToday));
	}, [
		say,
		doneToday,
		title
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bs-home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scene, {
			grow: 1,
			leaves: stalk.leaves.map((metal) => ({ metal })),
			friend: stalk.friend,
			friendPose: "wait",
			child: state.child,
			childPose: "wave"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bs-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					tabIndex: -1,
					ref: heading,
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bs-day",
					children: WORDS.dayCount(Math.min(stalk.day + 1, DAYS_PER_EGG))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextPartChip, {
					noun: WORDS.part,
					done: doneToday,
					onHear: say
				}),
				doneToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.doneToday }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play bs-play-button",
					"data-key": "enter",
					onClick: onPlay,
					children: doneToday ? WORDS.playAgain : WORDS.play
				}),
				stalk.eggs > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bs-shelf",
					"aria-label": WORDS.eggs(stalk.eggs),
					children: Array.from({ length: stalk.eggs }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: paint("things/golden-egg"),
						alt: ""
					}, i))
				})
			]
		})]
	});
}
/** A leaf changes colour, or, on the thirtieth day, the friend climbs down and the Golden Egg is won. */
function Finish({ result, child, say, signpost, onNext }) {
	const stalk = stalkAfter(result.egg ? result.daysDone - 1 : result.daysDone);
	const leaves = result.egg ? Array.from({ length: 10 }, () => ({
		metal: "gold",
		glow: true
	})) : stalk.leaves.map((metal, i) => ({
		metal,
		glow: i === result.leafChanged
	}));
	const changed = result.leafChanged === null ? null : leaves[result.leafChanged].metal;
	const name = FRIEND_NAMES[stalk.friend];
	const band = finishBand(result.firstRight ?? 5);
	const opening = WORDS.how[band];
	const tail = result.egg ? null : changed ? WORDS.leafTurned(changed) : WORDS.doneToday;
	const text = tail === null ? WORDS.egg(name) : `${opening} ${tail}`;
	const spoken = finishLine(tail === null ? [text, opening] : [opening, tail], band === "tricky");
	const moveLine = result.moved === 0 ? null : result.moved === 1 ? WORDS.movedUp(TARGETS[result.stage]) : WORDS.movedBack(TARGETS[result.stage]);
	const playedTarget = TARGETS[result.stage - result.moved];
	const egg = result.egg;
	const heading = (0, import_react.useRef)(null);
	const [heard, setHeard] = (0, import_react.useState)(false);
	const [secure, setSecure] = (0, import_react.useState)(false);
	const wekaOn = signpost?.wekaOn === true;
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		const then = () => moveLine ? say(moveLine, () => setHeard(true)) : setHeard(true);
		say(spoken, egg ? () => say(WEAR_ME_LINE, then) : then);
	}, [
		say,
		spoken,
		moveLine,
		egg
	]);
	(0, import_react.useEffect)(() => {
		if (!signpost || !wekaOn || playedTarget < 20) return;
		let current = true;
		signpost.secure(playedTarget).then((v) => current && setSecure(v), () => void 0);
		return () => {
			current = false;
		};
	}, [
		signpost,
		wekaOn,
		playedTarget
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `bs-home${result.egg ? " bs-home--egg" : ""}`,
		children: [result.egg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scene, {
			grow: 1,
			leaves: [],
			friend: stalk.friend,
			friendPose: "egg",
			child,
			childPose: "hold",
			back: "clouds"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scene, {
			grow: 1,
			leaves,
			friend: stalk.friend,
			friendPose: "cheer",
			child,
			childPose: "cheer"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bs-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					tabIndex: -1,
					ref: heading,
					children: text
				}),
				result.egg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bs-moved",
					children: opening
				}),
				band === "tricky" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bs-moved",
					children: WORDS.trickyChip
				}),
				moveLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bs-moved",
					children: moveLine
				}),
				result.egg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "bs-prize",
					src: paint("things/egg-cushion"),
					alt: "The Golden Egg"
				}),
				result.egg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bs-moved bs-wear-me",
					children: "You can wear me on your profile now!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play bs-play-button",
					"data-key": "enter",
					onClick: onNext,
					children: "OK"
				}),
				signpost && wekaOn && secure && heard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhatsNext, {
					prefix: "bs-next",
					title: WORDS.nextTitle,
					buttonLabel: WORDS.nextButton,
					say,
					onNext: signpost.open
				})
			]
		})]
	});
}
//#endregion
//#region src/games/beanstalk/BeanstalkPlay.tsx
/**
* Kiwi's Beanstalk in the hub, on the school's `beanstalk` server function (src/data/beanstalk.ts). The preview plays the
* same screens on the browser-only trial backend instead.
*/
function BeanstalkPlay() {
	const navigate = useNavigate();
	const wekaOn = useGameSwitch("weka");
	const signpost = (0, import_react.useMemo)(() => ({
		wekaOn,
		secure: async (target) => sumSecure((await fetchMyLadder()).facts, target),
		open: () => navigate("/weka")
	}), [wekaOn, navigate]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BeanstalkGame, {
		backend: liveBeanstalk,
		onExit: () => navigate("/"),
		signpost
	});
}
//#endregion
export { BeanstalkPlay };
