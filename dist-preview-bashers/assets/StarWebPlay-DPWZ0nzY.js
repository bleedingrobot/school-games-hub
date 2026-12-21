import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { B as SAVE_EVERY_MS, F as liveStarWeb, H as TABLES, I as StarWebError, L as CREATURES, R as GOLD, z as POINTS } from "./registry-CrLE76EO.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { a as factText, c as linkOf, i as factKey, l as readFact, n as ARM_GOAL, o as isTrue, r as ARM_NAMES, t as ARMS, u as show } from "./stars-708Z1OY9.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { a as useMusic } from "./music-FT9h0hzh.js";
import { a as ARM_COLOURS, i as painted$1, r as StarSky, s as lagHint, t as NightBackdrop } from "./StarSky-BhxdJQOa.js";
//#region shared/starweb/map.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var emptyProgress = () => ({
	tables: {},
	lit: 0,
	gold: 0,
	stars: 0,
	nohint: 0,
	recent: [],
	guideSeen: false
});
var tableMedal = (p, t) => p.tables[String(t)] ?? 0;
var tablesLit = (p) => TABLES.filter((t) => tableMedal(p, t) >= 1).length;
var goldTables = (p) => TABLES.filter((t) => tableMedal(p, t) >= 3).length;
var creaturesOf = (p) => CREATURES.filter((c) => tablesLit(p) >= c.at);
var freeOpen = (p) => p.lit >= 5;
//#endregion
//#region shared/starweb/sky.ts
/**
* One Star Web solo sky (docs/STARWEB-PLAN.md "Changes from the class rules"): the class game's fact reader, checker and
* link finder (shared/classlive/stars.ts), with the solo caps on top. The browser runs this for instant feedback and the
* server runs it again on every save, so both agree on every star.
*/
/** A pupil's try at a fact: what it is and, if it's a new linked fact, the star (not added: see `addTry`). */
function judge(sky, text) {
	const fact = readFact(text);
	if (!fact) return { result: "unreadable" };
	const t = factText(fact);
	if (!isTrue(fact)) return {
		result: "wrong",
		text: t,
		fact
	};
	const link = linkOf(fact, sky.anchor);
	if (link === "same") return {
		result: "same",
		text: t,
		fact
	};
	if (!link) return {
		result: "unlinked",
		text: t,
		fact
	};
	const k = factKey(fact);
	const found = sky.stars.find((s) => s.k === k);
	if (found) return {
		result: "again",
		star: found
	};
	if (sky.stars.length >= 120) return { result: "full" };
	return {
		result: "new",
		star: {
			k,
			t,
			a: link.arm,
			h: link.how
		}
	};
}
/** The sky after a try (a new star added), and the reply. */
function addTry(sky, text) {
	const reply = judge(sky, text);
	return {
		sky: reply.result === "new" ? {
			...sky,
			stars: [...sky.stars, reply.star]
		} : sky,
		reply
	};
}
var armCounts = (stars) => Object.fromEntries(ARMS.map((a) => [a, stars.filter((s) => s.a === a).length]));
var armLit = (stars, arm) => stars.filter((s) => s.a === arm).length >= ARM_GOAL[arm];
var allLit = (stars) => ARMS.every((a) => armLit(stars, a));
/** Stars that count for silver and gold: every star but Wild links past WILD_CAP. */
function countedStars(stars) {
	let wild = 0;
	let n = 0;
	for (const s of stars) {
		if (s.a === "wild" && ++wild > 5) continue;
		n++;
	}
	return n;
}
/** Bronze when every arm is lit, silver at 25 counted stars, gold (supernova) at 30. */
function medalOf(stars) {
	if (!allLit(stars)) return 0;
	const n = countedStars(stars);
	return n >= GOLD ? 3 : n >= 25 ? 2 : 1;
}
/** The emptiest arm still to light, or null when all are lit. */
function emptiestArm(stars) {
	const counts = armCounts(stars);
	let best = null;
	for (const arm of ARMS) {
		if (counts[arm] >= ARM_GOAL[arm]) continue;
		if (best === null || counts[arm] / ARM_GOAL[arm] < counts[best] / ARM_GOAL[best]) best = arm;
	}
	return best;
}
/** Where to start for an arm, from the known fact's own numbers: never a whole fact. */
function startingPoint(arm, { x, y, p }) {
	switch (arm) {
		case "turn": return `start from ${y} ×`;
		case "divide": return `start from ${p} ÷`;
		case "double": return `start from ${x * 2} × or ${y * 2} ×`;
		case "halve": return x % 2 === 0 ? `start from ${x / 2} ×` : y % 2 === 0 ? `start from ${y / 2} ×` : `start from ${show(x * 50)} ×`;
		case "tens": return `start from ${x * 10} ×`;
		case "near": return `start from ${x} × ${y + 1}`;
		case "wild": return `start from ${p} +`;
	}
}
/**
* The next-step line, always there (docs/STARWEB-PLAN.md design 7): the arm still to light and a starting point, never a
* whole fact. Once every arm is lit it points at the next medal.
*/
function nextStep(sky) {
	const arm = emptiestArm(sky.stars);
	if (arm) {
		const need = ARM_GOAL[arm] - sky.stars.filter((s) => s.a === arm).length;
		return `${ARM_NAMES[arm]} needs ${need} more ${need === 1 ? "star" : "stars"}: ${startingPoint(arm, sky.anchor)}.`;
	}
	const n = countedStars(sky.stars);
	if (n < 25) return `Every arm is lit! ${25 - n} more for silver.`;
	if (n < GOLD) return `Silver! ${GOLD - n} more for gold and a supernova.`;
	return "Gold! Find more if you like, or press Finish.";
}
/** The shape of a fact without its answer ("×6,14"), so wrong tries at the same fact are counted together. */
var shapeOf = (f) => `${f.op}${f.a},${f.b}`;
var trueAnswer = (f) => {
	if (f.op === "+") return f.a + f.b;
	if (f.op === "-") return f.a - f.b;
	if (f.op === "×") return f.a * f.b / 100;
	if (f.b === 0) return null;
	return f.a * 100 / f.b;
};
/**
* A "why" line for a common slip (docs/STARWEB-PLAN.md design 8), or null. It names the slip, and gives the answer only
* where the plan's table does (the pupil has already written the fact).
*/
function whyLine(f, { x, y, p }) {
	if (f.op !== "×") return null;
	const [u, v] = [f.a / 100, f.b / 100];
	const pairs = [[x, y], [y, x]];
	for (const [px, py] of pairs) {
		if (u === px * 2 && v === py * 2 && f.c === p * 200) return "Double both numbers and the answer is 4 times as big.";
		if (u === px * 10 && v === py * 10 && f.c === p * 1e3) return "Each × 10 makes it 10 times bigger.";
		if (u === px && Math.abs(v - py) === 1) {
			const more = v > py;
			const wrongGroup = more ? p + py : p - py;
			if (f.c === wrongGroup * 100 && px !== py) return `${show(f.a)} × ${show(f.b)} is one ${more ? "more" : "fewer"} group of ${px}: ${p} ${more ? "+" : "−"} ${px}.`;
		}
		if (u * 2 === px && v === py || u === px && v * 2 === py) {
			if (p % 2 === 1 || f.c !== p * 50) return `Half of ${p} is ${show(p * 50)}.`;
		}
	}
	return null;
}
/**
* The working for a fact tried wrong twice (docs/STARWEB-PLAN.md "How a sky plays" 3): how it links to the known fact,
* with the last step left to do. Null when the fact doesn't link at all.
*/
function workingFor(f, k) {
	const c = trueAnswer(f);
	if (c === null || !Number.isInteger(c) || c < 0) return null;
	const right = {
		...f,
		c
	};
	const link = linkOf(right, k);
	if (!link || link === "same") return null;
	const lhs = `${show(f.a)} ${f.op === "-" ? "−" : f.op} ${show(f.b)}`;
	const known = `${k.x} × ${k.y}`;
	if (link.arm === "turn") return `${lhs} is ${known} turned around: the answer doesn't change.`;
	if (link.arm === "divide") return `${lhs}: how many ${show(f.b)}s make ${show(f.a)}? Use ${known} = ${k.p}.`;
	if (link.arm === "near") return `${lhs} is ${known} with one group more or fewer. Start from ${k.p}.`;
	if (link.arm === "wild") return `Work out ${lhs} step by step. It uses ${k.p}.`;
	const ratio = c / (k.p * 100);
	if (ratio === 1) return `${lhs}: one number got bigger and the other smaller by the same, so the answer stays ${k.p}.`;
	const word = ratio === 2 ? "double" : ratio === 4 ? "double double" : ratio === .5 ? "half of" : ratio === .25 ? "half of half of" : ratio === .1 ? "a tenth of" : ratio === .01 ? "a hundredth of" : Number.isInteger(ratio) ? `${ratio} times` : null;
	if (!word) return `${lhs} links to ${known} = ${k.p}. How did each number change?`;
	return `${lhs} is ${word} ${known}, so the answer is ${word} ${k.p}.`;
}
/** A worked example for "Show me", on a different fact from this sky's (never this sky's answers). */
function showMe(arm, k) {
	const [x, y] = k.x * k.y === 10 ? [3, 4] : [2, 5];
	const p = x * y;
	const known = `We know ${x} × ${y} = ${p}.`;
	switch (arm) {
		case "turn": return [known, `Turn it around: ${y} × ${x} = ${p}. Same answer!`];
		case "divide": return [known, `Division undoes it: ${p} ÷ ${x} = ${y}, and ${p} ÷ ${y} = ${x}.`];
		case "double": return [
			known,
			`Double the ${y}: ${x} × ${y * 2}. Double the answer too: ${p * 2}.`,
			`So ${x} × ${y * 2} = ${p * 2}.`
		];
		case "halve": return [
			known,
			`Halve the ${x}: ${x / 2} × ${y}. Halve the answer too: ${p / 2}.`,
			`So ${x / 2} × ${y} = ${p / 2}.`
		];
		case "tens": return [
			known,
			`Make the ${x} ten times bigger: ${x * 10} × ${y}. The answer is ten times bigger: ${p * 10}.`,
			`So ${x * 10} × ${y} = ${p * 10}.`
		];
		case "near": return [
			known,
			`${x} × ${y + 1} is one more group of ${x}: ${p} + ${x} = ${p + x}.`,
			`So ${x} × ${y + 1} = ${p + x}.`
		];
		case "wild": return [known, `Make ${p} another way: ${p - 1} + 1 = ${p}, or ${p * 2} ÷ 2 = ${p}.`];
	}
}
//#endregion
//#region src/games/starweb/words.ts
/** The guided first sky (3 × 4), one lit-up thing at a time. `say` is read aloud, `show` is on screen. */
var GUIDE = [
	{
		show: "We know 3 × 4 = 12. What else do we know? Turn it around: type 4 × 3 = 12, then press Send ⭐.",
		say: "We know 3 times 4 equals 12. What else do we know? Turn it around. Type 4 times 3 equals 12, then press Send."
	},
	{
		show: "A new star! Every true fact that links to the one we know lights a star in its arm.",
		say: "A new star! Every true fact that links to the one we know lights a star in its arm."
	},
	{
		show: "Fill all seven arms to light the sky and draw a creature. The line under the keypad always says what to try next.",
		say: "Fill all seven arms to light the sky and draw a creature. The line under the keypad always says what to try next."
	}
];
/** The guide again on another sky: the same steps with that sky's numbers (shown, not read aloud). */
var guideShow = (step, { x, y, p }) => step === 0 ? `We know ${x} × ${y} = ${p}. What else do we know? Turn it around: type ${y} × ${x} = ${p}, then press Send ⭐.` : GUIDE[step].show;
var FEEDBACK = {
	again: "You found that one. Can you find a new one?",
	same: "That’s the fact we know! Find one it unlocks.",
	wrong: "Not quite. Check the answer.",
	unreadable: "Write it like 12 × 7 = 84.",
	full: "This sky is full of stars! Press Finish."
};
var unlinked = ({ x, y }) => `True! But how does it link to ${x} × ${y}? Try turning it around, doubling, halving or × 10.`;
var SAY_UNLINKED = "True! But how does it link to the fact we know?";
var SAY_WRONG = FEEDBACK.wrong;
var SAY_AGAIN = FEEDBACK.again;
var SAY_SAME = "That’s the fact we know! Find one it unlocks.";
/** The help ladder's first rung: a gentle nudge to the emptiest arm (fixed words, read aloud). */
var NUDGE = {
	turn: "Try turning the fact around.",
	divide: "Try a division fact that undoes it.",
	double: "Try doubling one of the numbers.",
	halve: "Try halving one of the numbers.",
	tens: "Try making one number ten times bigger.",
	near: "Try one more group, or one less.",
	wild: "Find a new way to make the answer."
};
var SHOW_ME_SAY = "Here is how it works on a different fact.";
var MEDAL_WORDS = {
	1: {
		title: "Every arm lit! Bronze",
		say: "Every arm is lit! The creature is drawn. That’s bronze!"
	},
	2: {
		title: "Silver sky",
		say: "Silver! Twenty five stars."
	},
	3: {
		title: "Gold! Supernova",
		say: "Gold! Supernova!"
	}
};
var MEDAL_COLOURS = {
	0: "#3b4a7a",
	1: "#d08a4c",
	2: "#d9e2ee",
	3: "#ffd54a"
};
var MAP_WELCOME = "This is your Star Map. Each sky you light makes two times tables glow.";
var MAP_TIP = "Press New sky. The fact comes from the times tables you know best.";
var creatureJoined = (id) => `${CREATURES.find((c) => c.id === id)?.name ?? "A creature"} joined your Star Map!`;
var FREE_OPEN = "Free sky is open! Pick any times fact up to 12 times 12.";
var SAY_FINISH_READY = "Every arm is lit. Keep going for silver, or press Finish.";
//#endregion
//#region src/games/starweb/EndScreen.tsx
/** The end card (docs/STARWEB-PLAN.md "How a sky plays" 5): the medal, stars per arm, the tables it lit and the points. */
var import_jsx_runtime = require_jsx_runtime();
function EndScreen({ reply, anchor, mode, before, onNext, onMap, trial }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const medal = reply.medal || 1;
	const counts = armCounts(reply.stars);
	const newlyLit = tablesLit(reply.progress) - tablesLit(before);
	const tables = [.../* @__PURE__ */ new Set([anchor.x, anchor.y])].sort((a, b) => a - b);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sw-end",
		"aria-labelledby": "sw-end-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sw-end__medal",
				style: { "--medal": MEDAL_COLOURS[medal] },
				"aria-hidden": "true",
				children: medal === 3 ? "🥇" : medal === 2 ? "🥈" : "🥉"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				id: "sw-end-h",
				className: "sw-title",
				tabIndex: -1,
				ref: heading,
				children: MEDAL_WORDS[medal].title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sw-end__line",
				children: [
					"You found ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: countedStars(reply.stars) }),
					" stars from ",
					anchor.x,
					" × ",
					anchor.y,
					" = ",
					anchor.p,
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "sw-end__arms",
				children: ARMS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					style: { "--arm": ARM_COLOURS[a] },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: counts[a] }),
						" ",
						ARM_NAMES[a]
					]
				}, a))
			}),
			mode === "map" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sw-end__line",
				children: [
					"The ",
					tables.join(" and "),
					" times ",
					tables.length === 1 ? "table glows" : "tables glow",
					" on your Star Map.",
					newlyLit > 0 && ` ${newlyLit} new! `,
					" ",
					tablesLit(reply.progress),
					" of ",
					TABLES.length,
					" lit."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sw-end__line",
				children: "A free sky, just for fun."
			}),
			reply.points > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sw-end__points",
				children: [
					"+",
					reply.points,
					" points"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sw-end__btns",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "sw-btn sw-btn--play sw-btn--big",
					onClick: onNext,
					children: "Next sky ✨"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "sw-btn",
					onClick: onMap,
					children: "Star Map"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
				games: ["starweb"],
				watch: reply,
				off: trial
			})
		]
	});
}
//#endregion
//#region src/games/starweb/HowToPlay.tsx
/** How to play, on its own page. Every number is read from the game's settings (shared/starweb/config.ts). */
function HowToPlay({ onBack }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sw-howto",
		"aria-labelledby": "sw-how-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sw-howto__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					id: "sw-how-h",
					className: "sw-title",
					tabIndex: -1,
					ref: heading,
					children: "How to play"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "sw-btn",
					onClick: onBack,
					children: "Back"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "sw-h2",
				children: "One fact you know"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"A times fact you know well glows in the middle of the sky, like 6 × 7 = 42. Type facts you can work out from it, like 7 × 6 = 42, 42 ÷ 6 = 7 or 12 × 7 = 84, and press ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Send ⭐" }),
				". A real keyboard works too: ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "x" }),
				" or ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "*" }),
				" for ×, ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "/" }),
				" for ÷."
			] })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "sw-h2",
					children: "Seven arms"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Every true fact that links to the one you know lights a star in one of seven arms, with how we know it." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "sw-howto__arms",
					children: ARMS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						style: { "--arm": ARM_COLOURS[a] },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: ARM_NAMES[a] }),
							": ",
							ARM_GOAL[a],
							" ",
							ARM_GOAL[a] === 1 ? "star" : "stars",
							" to light it"
						]
					}, a))
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "sw-h2",
				children: "Medals"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Light every arm for ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "bronze" }),
				" and a creature draws itself. Keep going: ",
				25,
				" stars is ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "silver" }),
				", ",
				GOLD,
				" is ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "gold" }),
				" and a supernova. Only ",
				5,
				" Wild links count towards silver and gold. There is no clock: take your time and think."
			] })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "sw-h2",
				children: "Stuck?"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"The line under the keypad always says what to try next. If no new star comes for a while, a hint shows, then a bigger one, then ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Show me" }),
				" with an example on a different fact. You can also press ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "I’m stuck" }),
				"."
			] })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "sw-h2",
					children: "Your Star Map"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Each lit sky makes its two times tables glow on your Star Map, at its best medal. ",
					CREATURES.map((c) => `${c.name} joins at ${c.at} tables`).join(", "),
					". After ",
					5,
					" lit skies you can play a Free sky from any fact you choose."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Points: ",
					POINTS[1],
					" for bronze, ",
					POINTS[2],
					" for silver, ",
					POINTS[3],
					" for gold, for your first ",
					5,
					" lit skies each day. Leave a sky whenever you like: your stars are kept and it carries on next time."
				] })
			] })
		]
	});
}
//#endregion
//#region src/games/starweb/HubButtons.tsx
/**
* Star Web fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
* the hub and the sound switch sit on the painting instead.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "sw-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "sw-btn sw-btn--glass",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sw-btn sw-btn--glass",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sw-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "sw-btn sw-btn--glass" })
		]
	});
}
//#endregion
//#region src/games/starweb/art/paint/back/map-800.webp
var map_800_default = new URL("map-800-Bjp2uUG3.webp", import.meta.url).href;
//#endregion
//#region src/games/starweb/art/paint/back/map.webp
var map_default = new URL("map-BsMQgn0C.webp", import.meta.url).href;
//#endregion
//#region src/games/starweb/art/paint/back/sky-aurora-800.webp
var sky_aurora_800_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/starweb/art/paint/back/sky-aurora.webp
var sky_aurora_default = new URL("sky-aurora-Bng8WncT.webp", import.meta.url).href;
//#endregion
//#region src/games/starweb/art/paint/back/sky-dusk-800.webp
var sky_dusk_800_default = new URL("sky-dusk-800-CAU9gtFb.webp", import.meta.url).href;
//#endregion
//#region src/games/starweb/art/paint/back/sky-dusk.webp
var sky_dusk_default = new URL("sky-dusk-BXdi1hC5.webp", import.meta.url).href;
//#endregion
//#region src/games/starweb/art.ts
var ART = /* #__PURE__ */ Object.assign({
	"./art/paint/back/map-800.webp": map_800_default,
	"./art/paint/back/map.webp": map_default,
	"./art/paint/back/sky-aurora-800.webp": sky_aurora_800_default,
	"./art/paint/back/sky-aurora.webp": sky_aurora_default,
	"./art/paint/back/sky-dusk-800.webp": sky_dusk_800_default,
	"./art/paint/back/sky-dusk.webp": sky_dusk_default
});
/** `painted('map')`, or `painted('sky-dusk', true)` for the 800 px copy. */
function painted(file, small = false) {
	return ART[`./art/paint/back/${file}${small ? "-800" : ""}.webp`] ?? ART[`./art/paint/back/${file}.webp`] ?? null;
}
var SKIES = ["sky-dusk", "sky-aurora"];
/** A sky's backdrop, picked from its seed so it stays the same when carried on. */
function skyBackdrop(seed, small) {
	const own = SKIES.map((s) => painted(s, small)).filter((s) => !!s);
	const all = [painted$1("back", "star-sky", small), ...own].filter((s) => !!s);
	return all.length ? all[parseInt(seed.slice(0, 4), 16) % all.length] : null;
}
//#endregion
//#region src/games/starweb/MapScreen.tsx
/**
* The Star Map, Star Web's home (docs/STARWEB-PLAN.md "How a sky plays" 1): a big star for each times table 2 to 12, glowing
* with its best medal, line-art creatures that join at 4, 8 and 11 tables lit, and one button for the next sky (or Carry on).
* Free sky opens after 5 lit skies.
*/
var SPOTS = {
	2: [90, 430],
	3: [190, 300],
	4: [305, 395],
	5: [400, 250],
	6: [505, 335],
	7: [605, 205],
	8: [705, 300],
	9: [810, 185],
	10: [905, 320],
	11: [790, 455],
	12: [570, 480]
};
function Creature({ id }) {
	const c = {
		whale: {
			at: "translate(40 40) scale(0.62)",
			d: ["M22 118 C50 50 170 28 266 66 C310 84 336 104 372 86 L398 52 M372 86 L402 124 C360 140 322 136 292 124 C196 188 66 180 22 118 Z", "M120 150 C150 190 190 200 214 176 C190 176 150 166 120 150 Z"]
		},
		falcon: {
			at: "translate(640 20) scale(0.7)",
			d: ["M20 120 L150 90 L210 30 L230 95 L330 110 L235 125 L180 190 L160 130 Z", "M210 30 L245 18 L240 40"]
		},
		dragon: {
			at: "translate(300 470) scale(0.75)",
			d: [
				"M10 80 C60 20 120 20 160 60 C200 100 260 100 300 60 C330 30 370 30 400 50 L430 30 L425 65 L460 70 L420 85",
				"M160 60 L180 10 L200 55 M240 85 L260 35 L280 80",
				"M300 60 C320 110 280 140 240 130"
			]
		}
	}[id];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
		className: "sw-creature",
		transform: c.at,
		children: c.d.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d }, i))
	});
}
function MapScreen({ progress, open, pointsLeft, busy, onNew, onCarryOn, onFree, onHow, onGuide, extra }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const [picking, setPicking] = (0, import_react.useState)(false);
	const [fx, setFx] = (0, import_react.useState)(6);
	const [fy, setFy] = (0, import_react.useState)(7);
	const lit = tablesLit(progress);
	const golds = goldTables(progress);
	const back = painted("map");
	const order = TABLES.filter((t) => tableMedal(progress, t) >= 1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sw-map",
		children: [
			back && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "sw-map__paint",
				src: back,
				alt: "",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sw-map__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "sw-title",
					tabIndex: -1,
					ref: heading,
					children: "Star Web"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "sw-map__count",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
							lit,
							" of ",
							TABLES.length
						] }),
						" tables lit",
						golds ? ` · ${golds} gold` : ""
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sw-map__paper",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					className: "sw-map__svg",
					viewBox: "0 0 1000 600",
					role: "img",
					"aria-label": `Star Map: ${lit} of ${TABLES.length} times tables lit`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
							id: "sw-map-glow",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "0%",
									stopColor: "#fff",
									stopOpacity: "0.9"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "40%",
									stopColor: "#fff",
									stopOpacity: "0.25"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "100%",
									stopColor: "#fff",
									stopOpacity: "0"
								})
							]
						}) }),
						creaturesOf(progress).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Creature, { id: c.id }, c.id)),
						TABLES.slice(1).map((t, i) => {
							const a = SPOTS[TABLES[i]];
							const b = SPOTS[t];
							const on = tableMedal(progress, t) >= 1 && tableMedal(progress, TABLES[i]) >= 1;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: a[0],
								y1: a[1],
								x2: b[0],
								y2: b[1],
								className: `sw-map__line${on ? " sw-map__line--on" : ""}`
							}, t);
						}),
						TABLES.map((t) => {
							const m = tableMedal(progress, t);
							const [x, y] = SPOTS[t];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								transform: `translate(${x} ${y})`,
								className: `sw-tstar${m ? " sw-tstar--lit" : ""}`,
								style: {
									"--medal": MEDAL_COLOURS[m],
									animationDelay: `${t % 5 * .5}s`
								},
								children: [
									m > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										r: m === 3 ? 62 : 48,
										fill: "url(#sw-map-glow)",
										opacity: .5 + m * .15
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M0 -30 L8 -8 L30 0 L8 8 L0 30 L-8 8 L-30 0 L-8 -8 Z",
										className: "sw-tstar__shape"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										r: m ? 9 : 6,
										className: "sw-tstar__core"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
										y: 58,
										textAnchor: "middle",
										className: "sw-tstar__n",
										children: [t, "×"]
									}),
									m > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										y: -40,
										textAnchor: "middle",
										className: "sw-tstar__medal",
										children: m === 3 ? "🥇" : m === 2 ? "🥈" : "🥉"
									})
								]
							}, t);
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "sw-map__panel",
				"aria-label": "Play",
				children: [
					open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "sw-btn sw-btn--play sw-btn--big",
						disabled: busy,
						onClick: onCarryOn,
						children: [
							"Carry on: ",
							open.anchor.x,
							" × ",
							open.anchor.y,
							" (",
							open.stars.length,
							" ⭐)"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sw-btn",
						disabled: busy,
						onClick: onNew,
						children: "New sky"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sw-btn sw-btn--play sw-btn--big",
						disabled: busy,
						onClick: onNew,
						children: "New sky ✨"
					}),
					freeOpen(progress) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sw-btn",
						disabled: busy,
						onClick: () => setPicking(!picking),
						"aria-expanded": picking,
						children: "Free sky"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "sw-soft",
						children: [
							"Free sky opens after ",
							5,
							" lit skies (",
							progress.lit,
							" so far)."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sw-btn sw-btn--ghost",
						onClick: onHow,
						children: "How to play"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sw-btn sw-btn--ghost",
						onClick: onGuide,
						children: "Replay the guide"
					})
				]
			}),
			picking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "sw-free",
				onSubmit: (e) => {
					e.preventDefault();
					if (fx !== fy) onFree(fx, fy);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Pick any times fact up to 12 × 12 to start from. Free skies are for fun: they don’t light the map." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sw-free__row",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sw-sr",
								children: "First number"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: fx,
								onChange: (e) => setFx(Number(e.target.value)),
								children: TABLES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: t,
									children: t
								}, t))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "×"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sw-sr",
								children: "Second number"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: fy,
								onChange: (e) => setFy(Number(e.target.value)),
								children: TABLES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: t,
									children: t
								}, t))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["= ", fx === fy ? "?" : fx * fy] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "sw-btn sw-btn--primary",
								disabled: busy || fx === fy,
								children: "Start"
							})
						]
					}),
					fx === fy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "sw-soft",
						children: "Pick two different numbers."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sw-map__foot",
				children: [
					pointsLeft > 0 ? `Points for ${pointsLeft} more lit ${pointsLeft === 1 ? "sky" : "skies"} today (of 5).` : "No more points today, but every sky still lights your map.",
					progress.lit === 0 && ` Press New sky. The fact comes from the times tables you know best.`,
					order.length > 0 && lit < TABLES.length && ` Next creature at ${CREATURES.find((c) => c.at > lit)?.at ?? TABLES.length} tables.`
				]
			}),
			extra
		]
	});
}
//#endregion
//#region src/games/starweb/SkyScreen.tsx
/**
* One Star Web sky (docs/STARWEB-PLAN.md "How a sky plays"): the class game's night sky (StarSky) with the known fact in the
* middle, the keypad and the feedback card. Every try is judged at once with the shared rules (shared/starweb/sky.ts); new
* stars are sent to the server every few stars or 20 seconds, and the server's re-checked stars always win.
*
* Help follows the pupil and comes slowly (James, 25 Nov 2026: "if kids get stuck it should slowly give them hints"): no new
* star for 20 seconds brings a nudge to the emptiest arm, 20 more the hint with this fact's numbers, 20 more a "Show me"
* worked example on a different fact. A new star takes the help back down. Never this sky's answers.
*/
var MAX_LEN = 30;
var KEYS = [
	{
		k: "7",
		label: "7",
		aria: "7"
	},
	{
		k: "8",
		label: "8",
		aria: "8"
	},
	{
		k: "9",
		label: "9",
		aria: "9"
	},
	{
		k: "÷",
		label: "÷",
		aria: "divided by",
		op: true
	},
	{
		k: "4",
		label: "4",
		aria: "4"
	},
	{
		k: "5",
		label: "5",
		aria: "5"
	},
	{
		k: "6",
		label: "6",
		aria: "6"
	},
	{
		k: "×",
		label: "×",
		aria: "times",
		op: true
	},
	{
		k: "1",
		label: "1",
		aria: "1"
	},
	{
		k: "2",
		label: "2",
		aria: "2"
	},
	{
		k: "3",
		label: "3",
		aria: "3"
	},
	{
		k: "−",
		label: "−",
		aria: "minus",
		op: true
	},
	{
		k: "0",
		label: "0",
		aria: "0"
	},
	{
		k: ".",
		label: ".",
		aria: "point"
	},
	{
		k: "=",
		label: "=",
		aria: "equals",
		op: true
	},
	{
		k: "+",
		label: "+",
		aria: "plus",
		op: true
	}
];
function SkyScreen({ sky, backend, guided, onGuideDone, onFinished, onLeave, say, voice }) {
	const { soundOn, setSoundOn } = useSound();
	const anchor = sky.anchor;
	const [stars, setStars] = (0, import_react.useState)(sky.stars);
	const starsRef = (0, import_react.useRef)(stars);
	starsRef.current = stars;
	const [text, setText] = (0, import_react.useState)("");
	const textRef = (0, import_react.useRef)(text);
	textRef.current = text;
	const [card, setCard] = (0, import_react.useState)(null);
	const n = (0, import_react.useRef)(0);
	const [guide, setGuide] = (0, import_react.useState)(guided ? 0 : null);
	const [rung, setRung] = (0, import_react.useState)(0);
	const [showing, setShowing] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)(null);
	const [finishing, setFinishing] = (0, import_react.useState)(false);
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const [arriving, setArriving] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [drawing, setDrawing] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [swim, setSwim] = (0, import_react.useState)(false);
	const [nova, setNova] = (0, import_react.useState)(0);
	const pending = (0, import_react.useRef)([]);
	const hints = (0, import_react.useRef)(sky.hints);
	const savedHints = (0, import_react.useRef)(sky.hints);
	const saving = (0, import_react.useRef)(false);
	const lastStarAt = (0, import_react.useRef)(Date.now());
	const askedAt = (0, import_react.useRef)(Date.now());
	const wrongs = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const counted = countedStars(stars);
	const medal = medalOf(stars);
	const lit = allLit(stars);
	useMusic(counted >= 25 ? "stars-hot" : "stars", soundOn);
	const flush = (0, import_react.useCallback)(async () => {
		if (saving.current || !pending.current.length && hints.current === savedHints.current) return;
		saving.current = true;
		const tries = pending.current.slice();
		const h = hints.current;
		try {
			const r = await backend.save(sky.seed, tries, h);
			pending.current = pending.current.slice(tries.length);
			savedHints.current = h;
			setProblem(null);
			let mine = {
				anchor,
				stars: r.stars
			};
			for (const t of pending.current) mine = addTry(mine, t).sky;
			if (mine.stars.length !== starsRef.current.length) setStars(mine.stars);
		} catch (e) {
			setProblem(e instanceof StarWebError ? e.message : "Your stars didn’t save. They will try again soon.");
		} finally {
			saving.current = false;
		}
	}, [
		backend,
		sky.seed,
		anchor
	]);
	(0, import_react.useEffect)(() => {
		if (!pending.current.length) return;
		if (pending.current.length >= 4) {
			flush();
			return;
		}
		const id = window.setTimeout(() => void flush(), SAVE_EVERY_MS);
		return () => window.clearTimeout(id);
	}, [stars, flush]);
	(0, import_react.useEffect)(() => {
		if (guide !== null || showing || lit) return;
		const id = window.setInterval(() => {
			if (Date.now() - lastStarAt.current < 2e4) return;
			lastStarAt.current = Date.now();
			setRung((r) => {
				if (r >= 3) return r;
				hints.current++;
				if (r === 0) {
					const arm = emptiestArm(starsRef.current);
					if (arm) say(NUDGE[arm]);
				}
				return r + 1;
			});
		}, 1e3);
		return () => window.clearInterval(id);
	}, [
		guide,
		showing,
		lit,
		say
	]);
	const note = (t, tone) => setCard({
		n: ++n.current,
		kind: "note",
		text: t,
		tone
	});
	const send = (0, import_react.useCallback)(() => {
		const t = textRef.current.replace(/\s+/g, "");
		if (!t || finishing) return;
		const before = starsRef.current;
		const { sky: next, reply } = addTry({
			anchor,
			stars: before
		}, t);
		react(reply);
		if (reply.result === "new") {
			pending.current.push(t);
			noteQuestion({
				spot: "Star fact",
				skipped: false,
				ms: Date.now() - askedAt.current
			});
			askedAt.current = Date.now();
			const id = next.stars.length;
			setStars(next.stars);
			setText("");
			setRung(0);
			lastStarAt.current = Date.now();
			setArriving((s) => new Set(s).add(id));
			window.setTimeout(() => setArriving((s) => {
				const c = new Set(s);
				c.delete(id);
				return c;
			}), 1400);
			if (soundOn) playSound("item");
			const arm = reply.star.a;
			if (!(before.filter((s) => s.a === arm).length >= ARM_GOAL[arm]) && next.stars.filter((s) => s.a === arm).length >= ARM_GOAL[arm]) {
				setDrawing((s) => new Set(s).add(arm));
				window.setTimeout(() => setDrawing((s) => {
					const c = new Set(s);
					c.delete(arm);
					return c;
				}), 2200);
			}
			if (!allLit(before) && allLit(next.stars)) {
				setSwim(true);
				window.setTimeout(() => setSwim(false), 25e3);
				if (soundOn) playSound("win");
				say(MEDAL_WORDS[1].say);
				flush();
			}
			const was = medalOf(before);
			const now = medalOf(next.stars);
			if (now > was && now >= 2) {
				if (now === 3) setNova((v) => v + 1);
				say(MEDAL_WORDS[now].say);
			}
			if (guide === 0) setGuide(1);
		} else if (reply.result === "again") setText("");
	}, [
		anchor,
		finishing,
		soundOn,
		say,
		flush,
		guide
	]);
	function react(reply) {
		switch (reply.result) {
			case "new":
				setCard({
					n: ++n.current,
					kind: "new",
					star: reply.star
				});
				return;
			case "again":
				note(FEEDBACK.again, "soft");
				say(SAY_AGAIN);
				return;
			case "same":
				note(FEEDBACK.same, "soft");
				say(SAY_SAME);
				return;
			case "unlinked":
				note(unlinked(anchor), "soft");
				say(SAY_UNLINKED);
				return;
			case "wrong": {
				const shape = shapeOf(reply.fact);
				const tries = (wrongs.current.get(shape) ?? 0) + 1;
				wrongs.current.set(shape, tries);
				const why = whyLine(reply.fact, anchor);
				const working = tries >= 2 ? workingFor(reply.fact, anchor) : null;
				if (working) note(`${FEEDBACK.wrong} ${working}`, "why");
				else if (why) note(`${FEEDBACK.wrong} ${why}`, "why");
				else {
					note(FEEDBACK.wrong);
					say(SAY_WRONG);
				}
				return;
			}
			case "unreadable":
				note(FEEDBACK.unreadable, "soft");
				return;
			case "full": note(FEEDBACK.full, "soft");
		}
	}
	const add = (0, import_react.useCallback)((k) => setText((t) => t.length >= MAX_LEN ? t : t + k), []);
	const back = (0, import_react.useCallback)(() => setText((t) => t.slice(0, -1)), []);
	const clear = (0, import_react.useCallback)(() => setText(""), []);
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.ctrlKey || e.metaKey || e.altKey || showing) return;
			const target = e.target;
			if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
			const k = e.key;
			let handled = true;
			if (/^[0-9.+=×÷−]$/.test(k)) add(k);
			else if (k === "-") add("−");
			else if (k === "*" || k === "x" || k === "X") add("×");
			else if (k === "/") add("÷");
			else if (k === "Backspace") back();
			else if (k === "Escape") clear();
			else if (k === "Enter") {
				if (target?.tagName === "BUTTON" && target.dataset.swKey === void 0) return;
				send();
			} else handled = false;
			if (handled) e.preventDefault();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		add,
		back,
		clear,
		send,
		showing
	]);
	(0, import_react.useEffect)(() => {
		if (guide === null) return;
		if (anchor.x === 3 && anchor.y === 4) say(GUIDE[guide].say);
	}, [
		guide,
		anchor,
		say
	]);
	(0, import_react.useEffect)(() => () => void flush(), [flush]);
	const leave = async () => {
		await flush();
		onLeave();
	};
	const finish = async () => {
		setFinishing(true);
		try {
			const r = await backend.finish(sky.seed, pending.current.slice(), hints.current);
			pending.current = [];
			if ("progress" in r) onFinished(r);
			else onLeave();
		} catch (e) {
			setProblem(e instanceof StarWebError ? e.message : "That didn’t finish. Try again.");
			setFinishing(false);
		}
	};
	const openShowMe = () => {
		const arm = emptiestArm(stars) ?? "wild";
		hints.current++;
		setShowing({
			arm,
			lines: showMe(arm, anchor)
		});
		say(SHOW_ME_SAY);
	};
	const game = (0, import_react.useMemo)(() => ({
		kind: "stars",
		level: "own",
		anchor,
		stars: stars.map((s, i) => ({
			id: i + 1,
			key: s.k,
			text: s.t,
			arm: s.a,
			how: s.h,
			by: "me",
			at: 0,
			glow: 0
		})),
		creature: allLit(stars),
		supernova: countedStars(stars) >= GOLD,
		spotlight: null,
		mine: {}
	}), [stars, anchor]);
	const backPic = (0, import_react.useMemo)(() => skyBackdrop(sky.seed, typeof window !== "undefined" && window.innerWidth < 900), [sky.seed]);
	const counts = armCounts(stars);
	const helpArm = emptiestArm(stars);
	const step = nextStep({
		anchor,
		stars
	});
	const next = medal === 0 ? "every arm" : medal === 1 ? `silver at 25` : medal === 2 ? `gold at ${GOLD}` : "gold!";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sw-sky",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sw-sky__stage",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NightBackdrop, {}),
				backPic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cl-painted",
					style: { backgroundImage: `url(${backPic})` },
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarSky, {
					game,
					fresh: {},
					arriving,
					pulsing: /* @__PURE__ */ new Set(),
					drawing,
					swim,
					over: lit && !swim,
					nova
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sw-sky__top",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sw-btn sw-btn--glass",
							onClick: () => void leave(),
							children: "← Star Map"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "sw-count",
							"aria-live": "polite",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["⭐ ", counted] }),
								" ",
								counted === 1 ? "star" : "stars",
								" · ",
								next
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "sw-sky__icons",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "sw-btn sw-btn--glass sw-btn--icon",
								"aria-pressed": soundOn,
								onClick: () => setSoundOn(!soundOn),
								title: "Sound and music",
								children: soundOn ? "🔊" : "🔇"
							}), voice.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "sw-btn sw-btn--glass sw-btn--icon",
								"aria-pressed": voice.on,
								onClick: () => voice.setOn(!voice.on),
								title: voice.on ? "Voice on" : "Voice off",
								children: voice.on ? "🗣️" : "🤫"
							})]
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "sw-pad",
			"aria-label": "Find facts",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sw-known",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "sw-known__fact",
						tabIndex: -1,
						ref: heading,
						"aria-label": `We know ${anchor.x} times ${anchor.y} equals ${anchor.p}`,
						children: [
							anchor.x,
							" × ",
							anchor.y,
							" = ",
							anchor.p
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "sw-known__ask",
						children: "What else do we know?"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "sw-arms",
					"aria-label": "Arms",
					children: ARMS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `sw-arm${counts[a] >= ARM_GOAL[a] ? " sw-arm--lit" : ""}${guide === 0 && a === "turn" ? " sw-arm--pulse" : ""}`,
						style: { "--arm": ARM_COLOURS[a] },
						title: ARM_NAMES[a],
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sw-sr",
								children: [ARM_NAMES[a], ": "]
							}),
							Math.min(counts[a], ARM_GOAL[a]),
							"/",
							ARM_GOAL[a]
						]
					}, a))
				}),
				guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sw-guide",
					role: "dialog",
					"aria-label": "Guide",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: guideShow(guide, anchor) }), guide > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sw-btn sw-btn--primary",
						onClick: () => {
							if (guide < GUIDE.length - 1) setGuide(guide + 1);
							else {
								setGuide(null);
								lastStarAt.current = Date.now();
								onGuideDone();
							}
						},
						children: guide < GUIDE.length - 1 ? "Next" : "Off you go!"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sw-display",
					role: "status",
					"aria-label": "Your fact",
					children: [text ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: text }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sw-display__ghost",
						children: guide === 0 ? `${anchor.y} × ${anchor.x} = ${anchor.p}` : "12 × 7 = 84"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
						className: "sw-caret",
						"aria-hidden": "true"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sw-fb",
					"aria-live": "polite",
					children: card && (card.kind === "new" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sw-card sw-card--new",
						style: { "--arm": ARM_COLOURS[card.star.a] },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "sw-card__head",
							children: ["⭐ New star! ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ARM_NAMES[card.star.a] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sw-card__text",
							children: card.star.h
						})]
					}, card.n) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `sw-card${card.tone === "why" ? " sw-card--why" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sw-card__text",
							children: card.text
						})
					}, card.n))
				}),
				rung > 0 && helpArm && !showing && guide === null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sw-help",
					style: { "--arm": ARM_COLOURS[helpArm] },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
							"💡 ",
							ARM_NAMES[helpArm],
							":"
						] }),
						" ",
						rung === 1 ? NUDGE[helpArm] : lagHint(helpArm, anchor)
					] }), rung >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sw-btn sw-btn--small",
						onClick: openShowMe,
						children: "Show me"
					})]
				}),
				showing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sw-showme",
					role: "dialog",
					"aria-label": "Show me",
					style: { "--arm": ARM_COLOURS[showing.arm] },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "sw-showme__head",
							children: [ARM_NAMES[showing.arm], ", on a different fact"]
						}),
						showing.lines.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sw-showme__line",
							style: { animationDelay: `${i * .9}s` },
							children: l
						}, i)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "sw-showme__now",
							children: [
								"Now try it with ",
								anchor.x,
								" × ",
								anchor.y,
								" = ",
								anchor.p,
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sw-btn sw-btn--primary",
							onClick: () => {
								setShowing(null);
								setRung(1);
								lastStarAt.current = Date.now();
							},
							children: "Back to my sky"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sw-keys",
					role: "group",
					"aria-label": "Keypad",
					children: [
						KEYS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-sw-key": "",
							className: `sw-key${k.op ? " sw-key--op" : ""}`,
							"aria-label": k.aria,
							onClick: () => add(k.k),
							children: k.label
						}, k.k)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-sw-key": "",
							className: "sw-key sw-key--fn",
							"aria-label": "Backspace",
							onClick: back,
							children: "⌫"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-sw-key": "",
							className: "sw-key sw-key--fn",
							"aria-label": "Clear",
							onClick: clear,
							children: "Clear"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-sw-key": "",
							className: "sw-send",
							disabled: !text || finishing,
							onClick: send,
							children: "Send ⭐"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sw-next",
					children: step
				}),
				rung < 3 && !lit && guide === null && !showing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "sw-link",
					onClick: () => {
						lastStarAt.current = 0;
					},
					children: rung ? "Another hint please" : "I’m stuck: a hint please"
				}),
				problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sw-problem",
					role: "alert",
					children: problem
				}),
				lit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sw-finish",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: counted >= GOLD ? "Gold! Find more if you like." : "Every arm is lit. Keep going for silver, or press Finish." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "sw-btn sw-btn--play",
						disabled: finishing,
						onClick: () => void finish(),
						children: ["Finish ", medal === 3 ? "🥇" : medal === 2 ? "🥈" : "🥉"]
					})]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/starweb/voiceLines.ts
/**
* The lines Star Web reads aloud, each with a recorded clip (public/voice/starweb/<slug>.mp3, made with Kokoro by
* scripts/voice-clips.py) in Bella's voice. Only fixed lines: the guided first sky, the feedback, the help nudges, medals and
* the Star Map. Nothing with a sky's own numbers in it (except the guided 3 × 4, which is always the same). Built from
* words.ts so text and clips can't drift.
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/starweb/";
function allVoiceLines() {
	return [.../* @__PURE__ */ new Set([
		...GUIDE.map((g) => g.say),
		SAY_AGAIN,
		SAY_SAME,
		SAY_UNLINKED,
		SAY_WRONG,
		SHOW_ME_SAY,
		SAY_FINISH_READY,
		...Object.values(NUDGE),
		...Object.values(MEDAL_WORDS).map((m) => m.say),
		MAP_WELCOME,
		MAP_TIP,
		FREE_OPEN,
		...CREATURES.map((c) => creatureJoined(c.id))
	])];
}
var recorded = null;
/** Is this one of the recorded lines? */
function isRecorded(text) {
	recorded ??= new Set(allVoiceLines());
	return recorded.has(text);
}
//#endregion
//#region src/games/starweb/voice.ts
/**
* Bella reads Star Web’s fixed lines aloud: only the lines in voiceLines.ts, each from a recorded clip
* (public/voice/starweb/<slug>.mp3). A line with a sky’s own numbers in it stays quiet rather than switching to the
* browser's voice. On unless turned off; remembered on this device (the same Voice on / Voice off button as Sky Isles).
*/
var VOICE_KEY = "starweb-voice";
function useStarWebVoice() {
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
	const say = (0, import_react.useCallback)((text, onEnd) => {
		if (on && text && isRecorded(text)) speak(text, VOICE_FOLDER, onEnd);
	}, [on]);
	(0, import_react.useEffect)(() => () => stopSpeaking(), []);
	return {
		on,
		setOn,
		say,
		available: canReadAloud()
	};
}
//#endregion
//#region src/games/starweb/StarWebGame.tsx
/**
* Star Web solo (docs/STARWEB-PLAN.md; id starweb): the Star Map, a sky, the end card and How to play, in one full-window
* layer. The server (or the preview's trial backend) picks each sky's known fact and re-checks every star.
*/
function StarWebGame({ backend, onServer = false, extra }) {
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [loaded, setLoaded] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [replayGuide, setReplayGuide] = (0, import_react.useState)(false);
	const voice = useStarWebVoice();
	const progress = loaded?.progress ?? emptyProgress();
	const load = (0, import_react.useCallback)(async () => {
		try {
			const l = await backend.load();
			setLoaded(l);
			setScreen(l.enabled ? { kind: "map" } : { kind: "off" });
			if (l.enabled && !l.progress.guideSeen && l.progress.lit === 0) voice.say(MAP_WELCOME);
		} catch (e) {
			setScreen({
				kind: "error",
				message: e instanceof StarWebError ? e.message : "Star Web couldn’t load. Try again soon."
			});
		}
	}, [backend]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const openSky = async (mode, o = {}) => {
		setBusy(true);
		try {
			const r = await backend.open(mode, o);
			if (r.progress) setLoaded((l) => l ? {
				...l,
				progress: r.progress,
				open: null
			} : l);
			const p = r.progress ?? progress;
			const guided = replayGuide || !p.guideSeen && p.lit === 0 && r.sky.stars.length === 0;
			setReplayGuide(false);
			setScreen({
				kind: "sky",
				sky: r.sky,
				guided
			});
		} catch (e) {
			setScreen({
				kind: "error",
				message: e instanceof StarWebError ? e.message : "That sky couldn’t open. Try again."
			});
		} finally {
			setBusy(false);
		}
	};
	const toMap = () => {
		setScreen({ kind: "loading" });
		load();
	};
	let body;
	switch (screen.kind) {
		case "loading":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sw-middle",
				role: "status",
				children: "Opening the night sky…"
			});
			break;
		case "error":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sw-middle",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						children: screen.message
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sw-btn sw-btn--primary",
						onClick: toMap,
						children: "Try again"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
				]
			});
			break;
		case "off":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sw-middle",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "sw-title",
						children: "Star Web"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Star Web isn’t switched on for your class yet. Ask your teacher!" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
				]
			});
			break;
		case "how":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, { onBack: () => setScreen({ kind: "map" }) });
			break;
		case "map":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapScreen, {
				progress,
				open: loaded?.open ?? null,
				pointsLeft: loaded?.pointsLeft ?? 0,
				busy,
				onNew: () => void openSky("map", { fresh: true }),
				onCarryOn: () => {
					const o = loaded?.open;
					if (o) openSky(o.mode);
				},
				onFree: (x, y) => void openSky("free", {
					fresh: true,
					x,
					y
				}),
				onHow: () => setScreen({ kind: "how" }),
				onGuide: () => {
					setReplayGuide(true);
					openSky("map", { fresh: !loaded?.open });
				},
				extra: extra?.({ reload: toMap })
			});
			break;
		case "sky":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyScreen, {
				sky: screen.sky,
				backend,
				guided: screen.guided,
				say: voice.say,
				voice,
				onGuideDone: () => {
					if (!progress.guideSeen) backend.guideSeen().catch(() => void 0);
					setLoaded((l) => l ? {
						...l,
						progress: {
							...l.progress,
							guideSeen: true
						}
					} : l);
				},
				onFinished: (reply) => setScreen({
					kind: "end",
					reply,
					sky: screen.sky,
					before: progress
				}),
				onLeave: toMap
			}, screen.sky.seed);
			break;
		case "end": body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EndScreen, {
			reply: screen.reply,
			anchor: screen.sky.anchor,
			mode: screen.sky.mode,
			before: screen.before,
			trial: !onServer,
			onNext: () => {
				setLoaded((l) => l ? {
					...l,
					progress: screen.reply.progress
				} : l);
				openSky("map", { fresh: true });
			},
			onMap: toMap
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "sw-window",
		children: body
	});
}
//#endregion
//#region src/games/starweb/StarWebPlay.tsx
/** Star Web in the hub, on the school's `starweb` server function (src/data/starweb.ts). */
function StarWebPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarWebGame, {
		backend: liveStarWeb,
		onServer: true
	});
}
//#endregion
export { StarWebPlay };
