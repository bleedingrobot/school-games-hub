import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
//#region shared/maths/config.ts
/**
* Tuning numbers for the maths engine, in one place. Nothing here knows about any game.
*/
/** Times tables 1–12. */
var TABLES$2 = [
	1,
	2,
	3,
	4,
	5,
	6,
	7,
	8,
	9,
	10,
	11,
	12
];
/**
* The campaign's focus tables: each step adds tables, and the tables from earlier steps
* become review. Edit freely; levels not listed use the last step. `upTo` is the biggest
* number any fact uses in that step (default 12): the first levels stop at × 10 so they're
* super easy (James, 16 Oct 2026).
*
* The order follows the NZ Curriculum families (James, 18 Oct 2026): 2/5/10, then 3/4/8,
* then 6/9, then 7, then 11/12. It used to put ×8 with ×6 and ×7 with ×9. Level numbers are
* unchanged, so a student part-way through the old order keeps their level; the facts they
* already know are in their records, so they show up as review and the new tables as focus.
* Fact records are keyed by the fact ("mul:6x7"), not by the step, so none are lost.
*/
var CAMPAIGN_STEPS = [
	{
		levels: [1, 2],
		add: [
			2,
			5,
			10
		],
		upTo: 10
	},
	{
		levels: [3, 4],
		add: [
			3,
			4,
			8
		]
	},
	{
		levels: [5, 6],
		add: [6, 9]
	},
	{
		levels: [7, 8],
		add: [7]
	},
	{
		levels: [9, 10],
		add: [11, 12]
	}
];
/** In auto mode, review leans towards the hardest tables (the England Multiplication Tables Check finds these hardest). */
var HARD_TABLES = [
	6,
	7,
	8,
	9,
	12
];
/** How much likelier a fact using a hard table is to be picked, on top of its box. */
var HARD_TABLE_WEIGHT = 1.5;
/** Share of questions from the current focus tables, review of earlier tables, and stretch (next table up). */
var MIX$1 = {
	focus: .6,
	review: .3,
	stretch: .1
};
/**
* The longest an answer is kept as taking. A student who looks away for ten minutes mid-question has not spent ten minutes on
* the sum: kept as it is, one such answer would swamp the average time teachers see for that fact. Longer answers still count,
* as this long (right or wrong is untouched, and anything this slow is far from quick).
*/
var LONGEST_ANSWER_MS = 12e4;
/** An answer's time as it is kept: whole milliseconds, 0 to `LONGEST_ANSWER_MS`. */
var keptMs = (ms) => Math.min(LONGEST_ANSWER_MS, Math.max(0, Math.round(ms)));
/** Answering correctly within this many milliseconds counts as quick. */
var QUICK_MS = 5e3;
/**
* Packs whose questions take longer to think through have a longer quick time (James can change these): the generated
* skills (rounding a 7-digit number, 2 + 3 × 4 − 1 with four choices) can't be answered in 5 seconds by a student who knows
* them well, and a box only moves up on a quick answer, so with 5 seconds those skills would never be secure.
*/
var QUICK_MS_BY_PACK = { generated: 8e3 };
/** The quick time for the records of a pack ("times-tables", "generated"...). */
var quickMsForPack = (pack) => pack && Object.hasOwn(QUICK_MS_BY_PACK, pack) ? QUICK_MS_BY_PACK[pack] : QUICK_MS;
/**
* Packs that are not timed at all (shared/maths/untimed.ts says why): any right answer is quick. Kept here, not there, so a game
* that only needs a pack's quick time doesn't load the whole ladder.
*/
var UNTIMED_PACK_IDS = [
	"place-value",
	"fractions",
	"decimals",
	"money",
	"patterns",
	"clan-quest"
];
/** Mastery boxes 0–4 (Leitner). How likely each box is to be picked: lower boxes come up more. */
var BOX_WEIGHTS = [
	6,
	5,
	3,
	2,
	1
];
/** A fact answered wrongly comes back after this many other questions (a random number in this range). */
var REPEAT_AFTER = {
	min: 3,
	max: 6
};
//#endregion
//#region shared/maths/facts.ts
/**
* Times-table facts. "7 × 8" and "8 × 7" are one fact for mastery (key "mul:7x8", smaller
* number first), but both orders get asked.
*/
var factKey = (x, y) => `mul:${Math.min(x, y)}x${Math.max(x, y)}`;
function parseFactKey(key) {
	const match = /^mul:(\d+)x(\d+)$/.exec(key);
	if (!match) return null;
	const a = Number(match[1]);
	const b = Number(match[2]);
	return a <= b && a >= 1 && b <= 12 ? {
		a,
		b
	} : null;
}
/** Every fact in one times table: t × 1 to t × 12, as keys. */
function tableFacts(table) {
	return TABLES$2.map((n) => factKey(table, n));
}
/** Every fact in these tables, with no repeats. */
function factsIn(tables) {
	const keys = /* @__PURE__ */ new Set();
	for (const t of tables) for (const key of tableFacts(t)) keys.add(key);
	return keys;
}
//#endregion
//#region shared/maths/selector.ts
/**
* Choosing the next fact to ask. About 60% come from the current focus tables, 30% review
* earlier tables (weak facts more often) and 10% stretch into the next table up. Within
* those, facts in lower mastery boxes come up more often, the last few facts asked are
* skipped, and a fact answered wrongly comes back 3–6 questions later.
*/
var newMemory = () => ({
	asked: 0,
	recent: [],
	repeats: []
});
function stepIndex(level) {
	const i = CAMPAIGN_STEPS.findIndex((s) => s.levels.includes(level));
	return i >= 0 ? i : level < CAMPAIGN_STEPS[0].levels[0] ? 0 : CAMPAIGN_STEPS.length - 1;
}
/** A step's tables count as secure when this share of their facts are in box 2 or higher. */
var STEP_SECURE_SHARE = .7;
/**
* For games with no campaign (Wormholes & Black Holes): the campaign level a student's records
* say they're ready for. Each step whose facts are mostly secure moves them on one step, so a
* new student starts on ×2, ×5 and ×10. Tables the teacher has switched off are skipped.
*/
function readyLevel(stats, enabledTables = TABLES$2) {
	const byKey = new Map([...stats].map((s) => [s.key, s]));
	const enabled = new Set(enabledTables);
	for (let i = 0; i < CAMPAIGN_STEPS.length; i++) {
		const step = CAMPAIGN_STEPS[i];
		const upTo = step.upTo ?? 12;
		const keys = [...factsIn(step.add.filter((t) => enabled.has(t)))].filter((k) => parseFactKey(k).b <= upTo);
		if (keys.length === 0) continue;
		if (keys.filter((k) => (byKey.get(k)?.box ?? 0) >= 2).length / keys.length < .7) return step.levels[0];
	}
	return CAMPAIGN_STEPS[CAMPAIGN_STEPS.length - 1].levels[0];
}
/** The facts each band draws from, for this context. */
function poolsFor(ctx) {
	const enabled = new Set(ctx.enabledTables ?? TABLES$2);
	const on = (tables) => tables.filter((t) => enabled.has(t));
	let focusTables;
	let reviewTables;
	let stretchTables;
	let upTo = 12;
	if (ctx.focusTables) {
		focusTables = on(ctx.focusTables);
		reviewTables = on(TABLES$2.filter((t) => !ctx.focusTables.includes(t)));
		stretchTables = [];
	} else {
		const step = stepIndex(ctx.level ?? 1);
		focusTables = on(CAMPAIGN_STEPS[step].add);
		reviewTables = on(CAMPAIGN_STEPS.slice(0, step).flatMap((s) => s.add));
		stretchTables = on(CAMPAIGN_STEPS[step + 1]?.add ?? []);
		upTo = CAMPAIGN_STEPS[step].upTo ?? 12;
	}
	const small = (key) => parseFactKey(key).b <= upTo;
	const focus = new Set([...factsIn(focusTables)].filter(small));
	const review = [...factsIn(reviewTables)].filter((k) => small(k) && !focus.has(k));
	const stretch = [...factsIn(stretchTables)].filter((k) => small(k) && !focus.has(k) && !review.includes(k));
	return {
		focus: [...focus],
		review,
		stretch
	};
}
/** How likely a fact is to be picked: lower boxes and more mistakes make it likelier. */
function factWeight(stats) {
	if (!stats) return BOX_WEIGHTS[0];
	const wrongShare = stats.attempts ? (stats.attempts - stats.correct) / stats.attempts : 0;
	return BOX_WEIGHTS[Math.min(stats.box, BOX_WEIGHTS.length - 1)] * (1 + wrongShare);
}
function weightedPick(keys, stats, random, extra) {
	const weights = keys.map((k) => factWeight(stats.get(k)) * (extra?.(k) ?? 1));
	let roll = random() * weights.reduce((a, b) => a + b, 0);
	for (let i = 0; i < keys.length; i++) {
		roll -= weights[i];
		if (roll < 0) return keys[i];
	}
	return keys[keys.length - 1];
}
/**
* Picks the next fact, and records that it was asked in `memory`. Returns null only when
* the teacher has switched every table off.
*/
function pickFact(ctx, stats, memory, random) {
	return pickFromPools(poolsFor(ctx), ctx, stats, memory, random);
}
/**
* The same picking rules over any pools of keys (the other skill packs build their own
* pools from difficulty bands). Returns null when every pool is empty.
*/
function pickFromPools(pools, ctx, stats, memory, random, extraWeight) {
	const allowed = /* @__PURE__ */ new Set([
		...pools.focus,
		...pools.review,
		...pools.stretch
	]);
	if (allowed.size === 0) return null;
	memory.asked++;
	const due = memory.repeats.find((r) => r.due <= memory.asked && allowed.has(r.key));
	let choice;
	if (due) {
		memory.repeats = memory.repeats.filter((r) => r !== due);
		choice = {
			key: due.key,
			band: "repeat"
		};
	} else {
		const roll = random();
		const band = [
			ctx.onlyFocus || roll < MIX$1.focus ? "focus" : roll < MIX$1.focus + MIX$1.review ? "review" : "stretch",
			"focus",
			"review",
			"stretch"
		].find((b) => pools[b].length > 0);
		let keys = pools[band];
		if (ctx.boxes) {
			const inBoxes = keys.filter((k) => ctx.boxes.includes(stats.get(k)?.box ?? 0));
			if (inBoxes.length) keys = inBoxes;
		}
		const recent = new Set(memory.recent.slice(-3));
		const fresh = keys.filter((k) => !recent.has(k));
		if (fresh.length) keys = fresh;
		choice = {
			key: weightedPick(keys, stats, random, extraWeight),
			band
		};
	}
	memory.recent = [...memory.recent, choice.key].slice(-10);
	return choice;
}
/** After a wrong answer: ask this fact again 3–6 questions from now (once). */
function scheduleRepeat(memory, key, random) {
	if (memory.repeats.some((r) => r.key === key)) return;
	const gap = REPEAT_AFTER.min + Math.floor(random() * (REPEAT_AFTER.max - REPEAT_AFTER.min + 1));
	memory.repeats.push({
		key,
		due: memory.asked + gap
	});
}
//#endregion
//#region shared/maths/skillPacks/bondPairs.ts
/**
* One record per pair for the bonds to 100 and 1000 (Beanstalk, S34): `bond100:30+70` and `bond1000:300+700`, the smaller number
* first, like `bond10:3+7`. They belong to the same ladder skills as the older one-key-for-all records `bond100:tens` and
* `bond1000:hundreds` (which are still kept and still count). A skill is secure when either the old key or the pair keys say so.
*/
/** `bond100:30+70` or `bond1000:300+700`: whole tens (or hundreds) that make the total, the smaller first. */
var PAIR = /^bond(100|1000):(\d{1,3})\+(\d{1,3})$/;
var BOND_PAIR_TOTALS = [100, 1e3];
/** The old record of each total, which the pair records add to. */
var OLD_BOND_KEY = {
	100: "bond100:tens",
	1e3: "bond1000:hundreds"
};
/** The pairs Beanstalk practises: 10 + 90 to 50 + 50 (100 + 900 to 500 + 500). */
var bondPairKeys = (total) => {
	const step = total / 10;
	return [
		1,
		2,
		3,
		4,
		5
	].map((n) => `bond${total}:${n * step}+${total - n * step}`);
};
/** True for a pair key that could have been made: the numbers add to the total, the smaller first, in whole tens (hundreds). */
function isBondPairKey(key) {
	const m = PAIR.exec(key);
	if (!m) return false;
	const total = Number(m[1]);
	const lo = Number(m[2]);
	const hi = Number(m[3]);
	const step = total / 10;
	return lo >= step && lo <= hi && lo + hi === total && lo % step === 0 && m[2] === String(lo) && m[3] === String(hi);
}
/**
* The records with one stand-in for each old key: where the pair records say a total is secure (70 percent of its pairs in box 2
* or more, or in the top box), the old key counts as at least that. The old record is never made smaller and nothing is saved.
*/
function foldBondPairs(stats) {
	const list = [...stats];
	const byKey = new Map(list.map((s) => [s.key, s]));
	const out = [...list];
	for (const total of BOND_PAIR_TOTALS) {
		const pairs = bondPairKeys(total).map((k) => byKey.get(k)).filter((s) => !!s && s.attempts > 0);
		if (pairs.length === 0) continue;
		const share = (box) => pairs.filter((p) => p.box >= box).length / bondPairKeys(total).length;
		const fromPairs = share(4) >= .7 ? 4 : share(2) >= .7 ? 2 : 0;
		const key = OLD_BOND_KEY[total];
		const old = byKey.get(key);
		const attempts = (old?.attempts ?? 0) + pairs.reduce((n, p) => n + p.attempts, 0);
		const merged = {
			key,
			attempts,
			correct: (old?.correct ?? 0) + pairs.reduce((n, p) => n + p.correct, 0),
			avgMs: attempts ? ((old?.avgMs ?? 0) * (old?.attempts ?? 0) + pairs.reduce((n, p) => n + p.avgMs * p.attempts, 0)) / attempts : 0,
			box: Math.max(old?.box ?? 0, fromPairs),
			lastSeen: Math.max(old?.lastSeen ?? 0, ...pairs.map((p) => p.lastSeen)),
			quickDays: [.../* @__PURE__ */ new Set([...old?.quickDays ?? [], ...pairs.flatMap((p) => p.quickDays)])].sort().slice(-2)
		};
		const at = out.findIndex((s) => s.key === key);
		if (at >= 0) out[at] = merged;
		else out.push(merged);
	}
	return out;
}
//#endregion
//#region shared/maths/leitner.ts
/**
* Mastery boxes (the Leitner system). Every fact sits in box 0–4:
* correct and quick moves it up one box, correct but slow keeps it where it is, and wrong
* drops it to box 1 (a fact still in box 0 stays there: a wrong answer never moves a fact up, James 1 Dec 2026).
* A fact only reaches box 4 ("fluent") once it has been answered
* quickly and correctly on at least two different days, so one lucky lesson isn't enough.
*/
/** The most common value among a fact's recent wrong answers when it appears twice or more, else undefined. */
function commonWrong(wrong) {
	if (!wrong) return void 0;
	const counts = /* @__PURE__ */ new Map();
	for (const w of wrong) counts.set(w, (counts.get(w) ?? 0) + 1);
	let best;
	for (const [w, n] of counts) if (n >= 2 && (best === void 0 || n > counts.get(best))) best = w;
	return best;
}
/** A teacher's line for a fact's wrong answers: "Often answers 54", or "Last wrong: 54, 56"; '' when none are kept. */
function wrongNote(wrong) {
	if (!wrong || wrong.length === 0) return "";
	const often = commonWrong(wrong);
	return often !== void 0 ? `Often answers ${often}` : `Last wrong: ${[...new Set(wrong)].join(", ")}`;
}
function newStats(key) {
	return {
		key,
		attempts: 0,
		correct: 0,
		avgMs: 0,
		box: 0,
		lastSeen: 0,
		quickDays: []
	};
}
var nzDayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland" });
/** The New Zealand date of a moment, as YYYY-MM-DD. */
var nzDay = (at) => nzDayFormat.format(new Date(at));
/** The stats after one answer. Doesn't change the stats it's given. */
function afterAnswer(stats, correct, rawMs, at, quickMs = QUICK_MS) {
	const ms = keptMs(rawMs);
	const attempts = stats.attempts + 1;
	const next = {
		...stats,
		attempts,
		correct: stats.correct + (correct ? 1 : 0),
		avgMs: Math.round(stats.avgMs + (ms - stats.avgMs) / attempts),
		lastSeen: at,
		quickDays: [...stats.quickDays]
	};
	if (!correct) {
		next.box = Math.min(stats.box, 1);
		return next;
	}
	if (ms > quickMs) return next;
	const day = nzDay(at);
	if (!next.quickDays.includes(day)) next.quickDays = [...next.quickDays, day].slice(-2);
	const canBeFluent = next.quickDays.length >= 2;
	next.box = Math.min(stats.box + 1, canBeFluent ? 4 : 3);
	return next;
}
/** In words, for the teacher's grid: never asked, learning (boxes 0–1), secure (2–3) or fluent (4). */
function mastery(stats) {
	if (!stats || stats.attempts === 0) return "not-tried";
	if (stats.box >= 4) return "fluent";
	return stats.box >= 2 ? "secure" : "learning";
}
//#endregion
//#region shared/maths/banded.ts
/** A whole number from lo to hi (both included). */
var int = (random, lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
var pickOne = (random, items) => items[Math.floor(random() * items.length)];
function shuffle$1(items, random) {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}
/** Rounds away floating-point dust: 0.1 + 0.2 → 0.3. */
var tidy = (n) => Math.round(n * 1e3) / 1e3;
/** Whole numbers within [lo, hi]. */
var isInt = (n, lo, hi) => typeof n === "number" && Number.isInteger(n) && n >= lo && n <= hi;
/** How a number is written on screen: 3406 → "3406", 12500 → "12 500" (NZ style for 5+ digits), 0.5 → "0.5". */
function show$3(n) {
	const [whole, frac] = String(tidy(Math.abs(n))).split(".");
	const grouped = whole.length >= 5 ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : whole;
	return (n < 0 ? "−" : "") + grouped + (frac ? "." + frac : "");
}
/** Money in dollars, from cents: 240 → "$2.40". */
var dollars = (cents) => `$${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
var SPOKEN_WORDS = {
	"+": "plus",
	"−": "minus",
	"×": "times",
	"÷": "divided by",
	"=": "equals",
	"?": "what",
	r: "remainder",
	"%": "percent"
};
var ORDINAL$1 = {
	2: ["half", "halves"],
	3: ["third", "thirds"],
	4: ["quarter", "quarters"],
	5: ["fifth", "fifths"],
	6: ["sixth", "sixths"],
	7: ["seventh", "sevenths"],
	8: ["eighth", "eighths"],
	9: ["ninth", "ninths"],
	10: ["tenth", "tenths"],
	11: ["eleventh", "elevenths"],
	12: ["twelfth", "twelfths"],
	13: ["thirteenth", "thirteenths"],
	14: ["fourteenth", "fourteenths"],
	15: ["fifteenth", "fifteenths"],
	16: ["sixteenth", "sixteenths"],
	18: ["eighteenth", "eighteenths"],
	20: ["twentieth", "twentieths"],
	24: ["twenty-fourth", "twenty-fourths"],
	25: ["twenty-fifth", "twenty-fifths"],
	30: ["thirtieth", "thirtieths"],
	100: ["hundredth", "hundredths"]
};
/** A fraction part in words: "3/4" → "3 quarters", "?/8" → "what eighths", "2 1/3" → "2 and 1 third". */
function spokenFraction(part) {
	const mixed = /^(\d+|\?) (\d+|\?)\/(\d+)$/.exec(part);
	if (mixed) return `${mixed[1] === "?" ? "what" : mixed[1]} and ${spokenFraction(`${mixed[2]}/${mixed[3]}`)}`;
	const m = /^(\d+|\?)\/(\d+|\?)$/.exec(part);
	if (!m) return part;
	const [, top, bottom] = m;
	if (bottom === "?") return `${top} over what`;
	const names = ORDINAL$1[Number(bottom)];
	if (!names) return `${top === "?" ? "what" : top} over ${bottom}`;
	if (top === "?") return `what ${names[1]}`;
	return `${top} ${top === "1" ? names[0] : names[1]}`;
}
/**
* One part or choice in words for a screen reader: "3/4" is "3 quarters", "25%" is "25 percent", "0.25" is "0 point 2 5".
* Anything else is read as it is.
*/
var SUPERSCRIPT = {
	"⁰": "0",
	"¹": "1",
	"²": "2",
	"³": "3",
	"⁴": "4",
	"⁵": "5",
	"⁶": "6",
	"⁷": "7",
	"⁸": "8",
	"⁹": "9",
	"⁻": "-"
};
var UNITS$4 = {
	"mm²": "square millimetres",
	"cm²": "square centimetres",
	"m²": "square metres",
	"km²": "square kilometres",
	"mm³": "cubic millimetres",
	"cm³": "cubic centimetres",
	"m³": "cubic metres"
};
/**
* Year 7-8 notation read aloud (24 Nov 2026): powers written with superscript digits (10⁴, 2⁻³), roots (√81, ∛64), degrees
* and squared or cubed units. Text without any of these comes back unchanged.
*/
function spokenNotation(text) {
	return text.replace(/(mm|cm|km|m)([²³])/g, (u) => ` ${UNITS$4[u] ?? u}`).replace(/(\S+?)([⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, base, sup) => {
		const n = [...sup].map((c) => SUPERSCRIPT[c]).join("");
		if (n === "2") return `${base} squared`;
		if (n === "3") return `${base} cubed`;
		return `${base} to the power of ${n.replace("-", "negative ")}`;
	}).replace(/∛\s*/g, "the cube root of ").replace(/√\s*/g, "the square root of ").replace(/(^|\s)−(?=\d)/g, "$1negative ").replace(/°C?/g, " degrees").replace(/\s+/g, " ").trim();
}
function spokenLabel(part) {
	if (/[⁰¹²³⁴⁵⁶⁷⁸⁹√∛°]/.test(part)) return spokenNotation(part);
	if (/^−\d/.test(part)) return `negative ${spokenLabel(part.slice(1))}`;
	const percent = /^(\d+(?:\.\d+)?)%$/.exec(part);
	if (percent) return `${spokenLabel(percent[1])} percent`;
	if (/^\d+\.\d+$/.test(part)) {
		const [whole, frac] = part.split(".");
		return `${whole} point ${frac.split("").join(" ")}`;
	}
	return part.includes("/") ? spokenFraction(part) : part;
}
/** The spoken version of a question's parts, for screen readers. */
function speak(parts) {
	const text = parts.map((p) => SPOKEN_WORDS[p] ?? (/[⁰¹²³⁴⁵⁶⁷⁸⁹√∛°]/.test(p) || /^−\d/.test(p) ? spokenLabel(p) : /^\d+(?:\.\d+)?%$/.test(p) ? spokenLabel(p) : p.includes("/") ? spokenFraction(p) : p.replace(/^\$/, "$"))).join(" ").replace(/\s+/g, " ").trim();
	return /[?.!:]$/.test(text) ? text : text + "?";
}
/** The parts with the blank filled in: "7 + 8 = ?" → "7 + 8 = 15", "1/2 = ?/8" → "1/2 = 4/8". */
var fillBlank = (parts, answer) => parts.map((p) => p.includes("?") ? p.replace("?", show$3(answer)) : p).join(" ").replace(/\$ /g, "$");
/** Same answer, allowing for floating-point dust (0.30000000000000004). */
var sameAnswer = (a, b) => Math.abs(a - b) < 1e-6;
/** Digits a typed answer needs, allowing one extra so the length doesn't give the answer away. */
var lengthFor = (answer) => String(tidy(answer)).length;
/** Four choices: the answer plus believable wrong ones, padded with near misses when short. */
function choicesFor$1(answer, wrong, decimal, random) {
	const ok = (n) => Number.isFinite(n) && n >= 0 && !sameAnswer(n, answer) && (decimal || Number.isInteger(n));
	const picked = [];
	for (const n of shuffle$1(wrong.map(tidy), random)) if (ok(n) && !picked.some((p) => sameAnswer(p, n)) && picked.length < 3) picked.push(n);
	const steps = decimal && !Number.isInteger(answer) ? [
		.1,
		1,
		.01,
		.2
	] : [
		1,
		10,
		2,
		100
	];
	for (let i = 1; picked.length < 3; i++) for (const step of steps) for (const n of [tidy(answer + step * i), tidy(answer - step * i)]) if (ok(n) && !picked.some((p) => sameAnswer(p, n)) && picked.length < 3) picked.push(n);
	return shuffle$1([answer, ...picked], random);
}
var BandedPack = class {
	definition;
	random;
	now;
	id;
	label;
	curriculumTags;
	/** Number of difficulty bands (valid `level`s are 1 to this). */
	bandCount;
	familyOfKey = /* @__PURE__ */ new Map();
	bandOfKey = /* @__PURE__ */ new Map();
	records = /* @__PURE__ */ new Map();
	memory = newMemory();
	listeners = /* @__PURE__ */ new Set();
	nextId = 1;
	constructor(definition, saved = [], random = Math.random, now = Date.now) {
		this.definition = definition;
		this.random = random;
		this.now = now;
		this.id = definition.id;
		this.label = definition.label;
		this.bandCount = definition.bands.length;
		const families = Object.values(definition.families);
		this.curriculumTags = [...new Set(families.flatMap((f) => f.curriculumTags))];
		definition.bands.forEach((names, i) => {
			for (const name of names) {
				const family = definition.families[name];
				if (!family) throw new Error(`${definition.id}: band ${i + 1} names unknown family "${name}"`);
				for (const key of family.keys) {
					if (this.familyOfKey.has(key)) throw new Error(`${definition.id}: key "${key}" is in two families or bands`);
					this.familyOfKey.set(key, family);
					this.bandOfKey.set(key, i + 1);
				}
			}
		});
		for (const name of definition.ladderOnly ?? []) {
			const family = definition.families[name];
			if (!family) throw new Error(`${definition.id}: ladderOnly names unknown family "${name}"`);
			for (const key of family.keys) {
				if (this.familyOfKey.has(key)) throw new Error(`${definition.id}: key "${key}" is in two families or bands`);
				this.familyOfKey.set(key, family);
			}
		}
		for (const s of saved) if (this.familyOfKey.has(s.key)) this.records.set(s.key, s);
	}
	/** Every mastery key in a band (1 = easiest). */
	keysInBand(band) {
		return (this.definition.bands[band - 1] ?? []).flatMap((name) => this.definition.families[name].keys);
	}
	/** Which band a key belongs to, or undefined if this pack doesn't own it. */
	bandOf(key) {
		return this.bandOfKey.get(key);
	}
	/** What a key is about, for the teacher: "Adding 2-digit numbers, with regrouping". */
	labelOf(key) {
		return this.familyOfKey.get(key)?.label;
	}
	/** The focus, review and stretch keys for a band. */
	poolsFor(level) {
		const band = Math.min(Math.max(Math.round(level), 1), this.bandCount);
		return {
			focus: this.keysInBand(band),
			review: Array.from({ length: band - 1 }, (_, i) => this.keysInBand(i + 1)).flat(),
			stretch: band < this.bandCount ? this.keysInBand(band + 1) : []
		};
	}
	onAnswer(listener) {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	}
	stats() {
		return [...this.records.values()];
	}
	statsFor(key) {
		return this.records.get(key);
	}
	/**
	* Makes the question for a key and its numbers, exactly as `nextQuestion` would have.
	* Null if this pack doesn't own the key or the numbers aren't ones it could have rolled.
	* The server uses this to check answers.
	*/
	rebuild(key, params, multipleChoice = false, random = this.random) {
		const family = this.familyOfKey.get(key);
		if (!family || !params.every((p) => Number.isFinite(p))) return null;
		const made = family.make(key, params);
		if (!made) return null;
		const answer = tidy(made.answer);
		const decimal = made.input === "decimal";
		let choices;
		let choiceLabels;
		if (made.pick) {
			choices = made.pick.map((_, i) => i);
			choiceLabels = made.pick;
		} else if (multipleChoice || made.choose) choices = choicesFor$1(answer, made.wrong ?? [], decimal, random);
		return {
			skill: this.id,
			factKey: key,
			kind: key,
			parts: made.parts,
			spoken: made.spoken,
			...made.prompt ? { prompt: made.prompt } : {},
			...made.figure ? { figure: made.figure } : {},
			answer,
			choices,
			choiceLabels,
			input: made.input ?? "whole",
			maxLength: Math.max(3, lengthFor(answer) + 1),
			params: [...params]
		};
	}
	nextQuestion(ctx) {
		const picked = pickFromPools(this.poolsFor(ctx.level ?? 1), ctx, this.records, this.memory, this.random);
		if (!picked) return null;
		return this.questionFor(picked.key, picked.band, ctx);
	}
	/** Whether this pack owns a mastery key. */
	owns(key) {
		return this.familyOfKey.has(key);
	}
	/** The question for a chosen key (the picking was done by the caller, e.g. auto mode). */
	questionFor(key, band, ctx = {}) {
		const picked = {
			key,
			band
		};
		const family = this.familyOfKey.get(picked.key);
		for (let tries = 0; tries < 20; tries++) {
			const built = this.rebuild(picked.key, family.roll(picked.key, this.random), !!ctx.multipleChoice);
			if (built) return {
				...built,
				id: this.nextId++,
				band: picked.band
			};
		}
		throw new Error(`${this.id}: family for "${picked.key}" keeps rolling numbers it can't use`);
	}
	recordAnswer(q, answer, ms) {
		const correct = sameAnswer(answer, q.answer);
		const before = this.records.get(q.factKey) ?? newStats(q.factKey);
		const at = this.now();
		const after = afterAnswer(before, correct, ms, at, this.definition.quickMs);
		this.records.set(q.factKey, after);
		for (const listener of this.listeners) listener({
			key: q.factKey,
			correct,
			ms: Math.round(ms),
			at,
			...correct ? {} : { given: answer }
		});
		if (!correct) scheduleRepeat(this.memory, q.factKey, this.random);
		return {
			correct,
			fact: this.factText(q),
			boxBefore: before.box,
			boxAfter: after.box
		};
	}
	/** The right answer in full, shown after a wrong answer. */
	factText(q) {
		return (q.params ? this.familyOfKey.get(q.factKey)?.make(q.factKey, q.params) : null)?.fact ?? fillBlank(q.parts, q.answer);
	}
};
//#endregion
//#region shared/maths/skillPacks/addSub.ts
/**
* Adding and taking away (the Water topic in Maths Monsters).
*
* Band 1: addition facts to 10 + 10, asked as adding, taking away and missing numbers (one
*         fact each, like 7 × 8 in times tables).
* Band 2: tens (40 + 30), adding tens to a 2-digit number (47 + 30), and bridging ten (47 + 8).
* Band 3: 2-digit ± 2-digit, without then with regrouping, and pairs to 100.
* Band 4: 3-digit ± 3-digit, and near-hundreds (398 + 250, 634 − 299).
*/
var TODO$6 = (what) => [`TODO-${what}`];
var sum$1 = (a, b, extra = {}) => {
	const parts = [
		show$3(a),
		"+",
		show$3(b),
		"=",
		"?"
	];
	return {
		parts,
		spoken: speak(parts),
		answer: a + b,
		...extra
	};
};
var diff = (a, b, extra = {}) => {
	const parts = [
		show$3(a),
		"−",
		show$3(b),
		"=",
		"?"
	];
	return {
		parts,
		spoken: speak(parts),
		answer: a - b,
		...extra
	};
};
/** Each column added with no carrying: the classic slip (47 + 36 → 73). */
function noCarry$1(a, b) {
	let out = 0;
	for (let place = 1; a > 0 || b > 0; place *= 10, a = Math.floor(a / 10), b = Math.floor(b / 10)) out += (a % 10 + b % 10) % 10 * place;
	return out;
}
/** Each column taken smaller-from-bigger: the classic slip (52 − 37 → 25). */
function smallerFromBigger(a, b) {
	let out = 0;
	for (let place = 1; a > 0 || b > 0; place *= 10, a = Math.floor(a / 10), b = Math.floor(b / 10)) out += Math.abs(a % 10 - b % 10) * place;
	return out;
}
var addWrong = (a, b) => {
	const s = a + b;
	return [
		noCarry$1(a, b),
		s + 10,
		s - 10,
		s + 1,
		s - 1,
		s + 100,
		s - 100
	];
};
var subWrong = (a, b) => {
	const d = a - b;
	return [
		smallerFromBigger(a, b),
		d + 10,
		d - 10,
		d + 1,
		d - 1,
		a + b
	];
};
var factKeys$1 = [];
for (let a = 1; a <= 10; a++) for (let b = a; b <= 10; b++) factKeys$1.push(`add:${a}+${b}`);
var parseFact$1 = (key) => {
	const m = /^add:(\d+)\+(\d+)$/.exec(key);
	return m ? {
		a: Number(m[1]),
		b: Number(m[2])
	} : null;
};
/** Variants: 0 a + b, 1 b + a, 2 (a+b) − a, 3 (a+b) − b, 4 a + ? = a+b. */
var facts = {
	label: "Adding and taking away facts to 20",
	curriculumTags: TODO$6("addition-facts"),
	keys: factKeys$1,
	roll: (key, r) => {
		const { a, b } = parseFact$1(key);
		return [
			a,
			b,
			int(r, 0, 4)
		];
	},
	make: (key, [a, b, v]) => {
		const fact = parseFact$1(key);
		if (!fact || fact.a !== a || fact.b !== b || !isInt(v, 0, 4)) return null;
		const s = a + b;
		if (v === 0) return sum$1(a, b, { wrong: [
			s + 1,
			s - 1,
			s + 2,
			s - 2
		] });
		if (v === 1) return sum$1(b, a, { wrong: [
			s + 1,
			s - 1,
			s + 2,
			s - 2
		] });
		if (v === 2) return diff(s, a, { wrong: [
			b + 1,
			b - 1,
			s + a,
			b + 2
		] });
		if (v === 3) return diff(s, b, { wrong: [
			a + 1,
			a - 1,
			s + b,
			a + 2
		] });
		const parts = [
			String(a),
			"+",
			"?",
			"=",
			String(s)
		];
		return {
			parts,
			spoken: speak(parts),
			answer: b,
			wrong: [
				s,
				b + 1,
				b - 1,
				a
			]
		};
	}
};
/** A family with one key, two numbers and a check on them. */
function kind(key, label, tag, roll, valid, make) {
	return {
		label,
		curriculumTags: TODO$6(tag),
		keys: [key],
		roll: (_k, r) => roll(r),
		make: (_k, [a, b]) => isInt(a, 0, 9999) && isInt(b, 0, 9999) && valid(a, b) ? make(a, b) : null
	};
}
var ones$1 = (n) => n % 10;
var tens$2 = (n) => Math.floor(n / 10) % 10;
var ADD_SUB = {
	id: "add-sub",
	label: "Adding and taking away",
	families: {
		facts,
		"add:tens": kind("add:tens", "Adding tens (40 + 30)", "add-tens", (r) => [int(r, 1, 9) * 10, int(r, 1, 9) * 10], (a, b) => a % 10 === 0 && b % 10 === 0 && a >= 10 && a <= 90 && b >= 10 && b <= 90, (a, b) => sum$1(a, b, { wrong: [
			a + b + 10,
			a + b - 10,
			(a + b) / 10,
			a + b + 100
		] })),
		"sub:tens": kind("sub:tens", "Taking away tens (120 − 40)", "sub-tens", (r) => {
			const b = int(r, 1, 9) * 10;
			return [b + int(r, 1, 9) * 10, b];
		}, (a, b) => a % 10 === 0 && b % 10 === 0 && b >= 10 && b <= 90 && a - b >= 10 && a - b <= 90, (a, b) => diff(a, b, { wrong: [
			a - b + 10,
			a - b - 10,
			a + b
		] })),
		"add:2d+tens": kind("add:2d+tens", "Adding tens to a 2-digit number (47 + 30)", "add-tens-to-2d", (r) => [int(r, 1, 6) * 10 + int(r, 1, 9), int(r, 1, 3) * 10], (a, b) => a >= 11 && a <= 69 && ones$1(a) !== 0 && b % 10 === 0 && b >= 10 && b <= 30, (a, b) => sum$1(a, b, { wrong: addWrong(a, b).concat([a + b / 10]) })),
		"sub:2d-tens": kind("sub:2d-tens", "Taking tens from a 2-digit number (77 − 30)", "sub-tens-from-2d", (r) => {
			const b = int(r, 1, 3) * 10;
			return [b + int(r, 1, 5) * 10 + int(r, 1, 9), b];
		}, (a, b) => b % 10 === 0 && b >= 10 && b <= 30 && a - b >= 11 && a - b <= 59 && ones$1(a) !== 0, (a, b) => diff(a, b, { wrong: subWrong(a, b).concat([a - b / 10]) })),
		"add:bridge10": kind("add:bridge10", "Adding across a ten (47 + 8)", "add-bridge-ten", (r) => {
			const a = int(r, 1, 8) * 10 + int(r, 2, 9);
			return [a, int(r, 11 - ones$1(a), 9)];
		}, (a, b) => a >= 12 && a <= 89 && b >= 2 && b <= 9 && ones$1(a) + b >= 10, (a, b) => sum$1(a, b, { wrong: addWrong(a, b) })),
		"sub:bridge10": kind("sub:bridge10", "Taking away across a ten (53 − 8)", "sub-bridge-ten", (r) => {
			const a = int(r, 2, 9) * 10 + int(r, 0, 7);
			return [a, int(r, Math.max(2, ones$1(a) + 1), 9)];
		}, (a, b) => a >= 20 && a <= 97 && b >= 2 && b <= 9 && ones$1(a) < b, (a, b) => diff(a, b, { wrong: subWrong(a, b) })),
		"add:2d+2d": kind("add:2d+2d", "Adding 2-digit numbers (34 + 25)", "add-2d", (r) => {
			const a = int(r, 1, 7) * 10 + int(r, 1, 8);
			return [a, int(r, 1, 8 - tens$2(a)) * 10 + int(r, 1, 9 - ones$1(a))];
		}, (a, b) => a >= 10 && a <= 99 && b >= 10 && b <= 99 && ones$1(a) + ones$1(b) <= 9 && a + b <= 99, (a, b) => sum$1(a, b, { wrong: addWrong(a, b) })),
		"sub:2d-2d": kind("sub:2d-2d", "Taking away 2-digit numbers (59 − 25)", "sub-2d", (r) => {
			const b = int(r, 1, 7) * 10 + int(r, 1, 8);
			return [b + int(r, 1, 9 - tens$2(b)) * 10 + int(r, 0, 9 - ones$1(b)), b];
		}, (a, b) => a >= 10 && a <= 99 && b >= 10 && b <= 99 && a > b && ones$1(a) >= ones$1(b) && a - b >= 10, (a, b) => diff(a, b, { wrong: subWrong(a, b) })),
		"add:2d+2d:carry": kind("add:2d+2d:carry", "Adding 2-digit numbers, with regrouping (47 + 36)", "add-2d-regroup", (r) => {
			const a = int(r, 1, 7) * 10 + int(r, 2, 9);
			return [a, int(r, 1, 8 - tens$2(a)) * 10 + int(r, 10 - ones$1(a), 9)];
		}, (a, b) => a >= 10 && a <= 99 && b >= 10 && b <= 99 && ones$1(a) + ones$1(b) >= 10 && a + b <= 99, (a, b) => sum$1(a, b, { wrong: addWrong(a, b) })),
		"sub:2d-2d:borrow": kind("sub:2d-2d:borrow", "Taking away 2-digit numbers, with regrouping (52 − 37)", "sub-2d-regroup", (r) => {
			const a = int(r, 3, 9) * 10 + int(r, 0, 8);
			return [a, int(r, 1, tens$2(a) - 2) * 10 + int(r, ones$1(a) + 1, 9)];
		}, (a, b) => a >= 30 && a <= 99 && b >= 10 && b <= 99 && ones$1(a) < ones$1(b) && a - b >= 10, (a, b) => diff(a, b, { wrong: subWrong(a, b) })),
		"add:to100": {
			label: "Pairs that make 100 (64 + ? = 100)",
			curriculumTags: TODO$6("pairs-to-100"),
			keys: ["add:to100"],
			roll: (_k, r) => [int(r, 1, 8) * 10 + int(r, 1, 9)],
			make: (_k, [a]) => {
				if (!isInt(a, 11, 89) || a % 10 === 0) return null;
				const parts = [
					String(a),
					"+",
					"?",
					"=",
					"100"
				];
				const b = 100 - a;
				return {
					parts,
					spoken: speak(parts),
					answer: b,
					wrong: [
						(10 - tens$2(a)) * 10 + (10 - ones$1(a)),
						b + 10,
						b - 10,
						b + 1
					]
				};
			}
		},
		"add:3d+3d": kind("add:3d+3d", "Adding 3-digit numbers (456 + 278)", "add-3d", (r) => {
			const a = int(r, 101, 799);
			return [a, int(r, 101, 999 - a)];
		}, (a, b) => a >= 101 && a <= 799 && b >= 101 && a + b <= 999, (a, b) => sum$1(a, b, { wrong: addWrong(a, b) })),
		"sub:3d-3d": kind("sub:3d-3d", "Taking away 3-digit numbers (502 − 178)", "sub-3d", (r) => {
			const b = int(r, 101, 799);
			return [int(r, b + 11, 999), b];
		}, (a, b) => a >= 112 && a <= 999 && b >= 101 && b <= 799 && a - b >= 11, (a, b) => diff(a, b, { wrong: subWrong(a, b) })),
		"add:near100": kind("add:near100", "Adding a number close to a hundred (398 + 250)", "add-compensate", (r) => [int(r, 1, 5) * 100 - int(r, 1, 3), int(r, 11, 49) * 10], (a, b) => a % 100 >= 97 && a >= 97 && a <= 499 && b % 10 === 0 && b >= 110 && b <= 490, (a, b) => sum$1(a, b, { wrong: [
			a + b + 2,
			Math.ceil(a / 100) * 100 + b,
			a + b - 10,
			a + b + 10
		] })),
		"sub:near100": kind("sub:near100", "Taking away a number close to a hundred (634 − 299)", "sub-compensate", (r) => {
			const b = int(r, 1, 4) * 100 - int(r, 1, 3);
			return [int(r, Math.ceil(b / 100) * 100 + 11, 999), b];
		}, (a, b) => b % 100 >= 97 && b >= 97 && b <= 399 && a <= 999 && a - b >= 12, (a, b) => diff(a, b, { wrong: [
			a - Math.ceil(b / 100) * 100,
			a - b + 2,
			a - b - 2,
			a - b + 10
		] }))
	},
	bands: [
		["facts"],
		[
			"add:tens",
			"sub:tens",
			"add:2d+tens",
			"sub:2d-tens",
			"add:bridge10",
			"sub:bridge10"
		],
		[
			"add:2d+2d",
			"sub:2d-2d",
			"add:2d+2d:carry",
			"sub:2d-2d:borrow",
			"add:to100"
		],
		[
			"add:3d+3d",
			"sub:3d-3d",
			"add:near100",
			"sub:near100"
		]
	]
};
var addSubPack = (saved, random, now) => new BandedPack(ADD_SUB, saved, random, now);
//#endregion
//#region shared/maths/skillPacks/generatedKit.ts
/**
* Small tools shared by the generated skills (bonds to 100 and 1000, rounding, times with tens and hundreds, factor pairs,
* squares and cubes, order of operations). These skills make endless questions, so mastery is kept per question TYPE, not per
* fact (docs/MATHS-FOCUS-PLAN.md section 3 and the F.5 results).
*
* Key format: `<skill word>:<detail>[:<detail>]`, lower case, for example `round:100:3digit`, `round:100:near-halfway`,
* `bond100:fives` or `bedmas:brackets-first`. The part before the first colon is 1 to 10 letters or digits (it starts with a
* letter); the rest uses only a-z, 0-9, ':', '+', '/' and '-', and is at most 40 characters. The database check on
* `gem_keep_facts.fact_key` allows exactly that, so no key here needs a migration of its own.
*/
/** The shape the database accepts for a record key (kept in step with `gem_keep_facts_fact_key_check`). */
var RECORD_KEY = /^[a-z][a-z0-9]{0,9}:[a-z0-9:+/-]{1,40}$/;
/** "12 500" → 12500, "4.15" → 4.15. Null when it isn't written the way `show` writes numbers. */
function readNumber(text) {
	if (!/^\d+(?: \d{3})*(?:\.\d+)?$/.test(text)) return null;
	const n = Number(text.replace(/ /g, ""));
	return Number.isFinite(n) ? n : null;
}
/** Numbers of decimal places in how a number was written ("4.15" → 2, "7" → 0). */
var decimalPlaces = (text) => (text.split(".")[1] ?? "").length;
/**
* Wrong choices that come from named common mistakes, never from random numbers. Every kept value is different from the
* answer and from each other, a real number the student could type (whole unless `decimal`), and passes `ok` (used when a
* mistake can't be allowed to be right by accident, e.g. a "factor of 24" choice that really is a factor).
* Null when fewer than three are left: the question can't be a multiple-choice one, so the generator must roll again.
*/
function mistakes(answer, named, opts = {}) {
	const kept = {};
	const seen = [];
	for (const [name, raw] of Object.entries(named)) {
		const n = tidy(raw);
		if (!Number.isFinite(n) || n < 0 || sameAnswer(n, answer)) continue;
		if (!opts.decimal && !Number.isInteger(n)) continue;
		if (opts.ok && !opts.ok(n)) continue;
		if (seen.some((s) => sameAnswer(s, n))) continue;
		seen.push(n);
		kept[name] = n;
	}
	return seen.length >= 3 ? {
		wrong: seen,
		named: kept
	} : null;
}
/** A question made from named mistakes (null when there aren't enough). */
function withMistakes(base, named, opts = {}) {
	const found = mistakes(base.answer, named, {
		decimal: base.input === "decimal",
		...opts
	});
	return found ? {
		...base,
		wrong: found.wrong,
		named: found.named
	} : null;
}
/** Shown above a typed "3/4 = ?" or "35% = ?", which on its own could want any kind of answer. */
var AS_DECIMAL = "Write it as a decimal.";
var sameParts = (a, b) => a.length === b.length && a.every((p, i) => p === b[i]);
/**
* A family that owns one question type. `size` is how many numbers a question is made from (null if it varies): numbers of
* any other count are refused. A roll that makes a question which could not be asked (too few named mistakes, say) is thrown
* away and rolled again, so every roll is a question the server will also accept.
*/
function oneKey(key, label, tags, size, roll, make) {
	const safe = (k, params) => size === null || params.length === size ? make(k, params) : null;
	return {
		label,
		curriculumTags: tags,
		keys: [key],
		make: safe,
		roll: (k, random) => {
			for (let tries = 0; tries < 1e3; tries++) {
				const params = roll(k, random);
				if (safe(k, params)) return params;
			}
			throw new Error(`${key}: no question could be rolled`);
		}
	};
}
/** A number for a screen reader: 12500 → "12500", 4.15 → "4 point 1 5" (a point and then the digits one by one). */
function say$1(n) {
	const [whole, frac] = String(tidy(n)).split(".");
	return frac ? `${whole} point ${frac.split("").join(" ")}` : whole;
}
//#endregion
//#region shared/maths/skillPacks/decimals.ts
/**
* Decimals and money (the Stone topic in Maths Monsters). Every question here has a decimal
* point key on the number pad. The numbers are kept as whole tenths, hundredths or cents, so
* nothing suffers from floating-point dust.
*
* Band 1: adding and taking away tenths (0.3 + 0.5, 1.5 − 0.7), tenths from fractions (7/10).
* Band 2: money: adding prices, and change from $5, $10 or $20.
* Band 3: hundredths (0.25 + 0.5), which decimal is bigger (0.5 or 0.45), × 10 and × 100.
* Band 4: rounding to a whole number, decimals × whole numbers, fractions as decimals (3/4 = 0.75).
*/
var TODO$5 = (what) => [`TODO-${what}`];
var tenths$1 = (n) => show$3(n / 10);
var hundredths$2 = (n) => show$3(n / 100);
var decimal = (made) => ({
	...made,
	input: "decimal"
});
var FRACTIONS_AS_DECIMALS = [
	[1, 2],
	[1, 4],
	[3, 4],
	[1, 5],
	[2, 5],
	[3, 5],
	[4, 5]
];
var DECIMALS = {
	id: "decimals",
	label: "Decimals and money",
	families: {
		"dec:tenths:add": {
			label: "Adding tenths (0.3 + 0.5)",
			curriculumTags: TODO$5("add-tenths"),
			keys: ["dec:tenths:add"],
			roll: (_k, r) => [int(r, 1, 9), int(r, 1, 9)],
			make: (_k, [a, b]) => {
				if (!isInt(a, 1, 9) || !isInt(b, 1, 9)) return null;
				const parts = [
					tenths$1(a),
					"+",
					tenths$1(b),
					"=",
					"?"
				];
				const s = a + b;
				return decimal({
					parts,
					spoken: speak(parts),
					answer: s / 10,
					wrong: [
						s / 100,
						s,
						s % 10 / 10,
						(s + 1) / 10,
						(s - 1) / 10
					]
				});
			}
		},
		"dec:tenths:sub": {
			label: "Taking away tenths (1.5 − 0.7)",
			curriculumTags: TODO$5("subtract-tenths"),
			keys: ["dec:tenths:sub"],
			roll: (_k, r) => {
				const a = int(r, 2, 19);
				return [a, int(r, 1, Math.min(9, a - 1))];
			},
			make: (_k, [a, b]) => {
				if (!isInt(a, 2, 19) || !isInt(b, 1, Math.min(9, a - 1))) return null;
				const parts = [
					tenths$1(a),
					"−",
					tenths$1(b),
					"=",
					"?"
				];
				const d = a - b;
				return decimal({
					parts,
					spoken: speak(parts),
					answer: d / 10,
					wrong: [
						d / 100,
						Math.abs(a % 10 - b) / 10 + Math.floor(a / 10),
						(d + 1) / 10,
						(d - 1) / 10
					]
				});
			}
		},
		"dec:from-frac:tenths": {
			label: "Tenths as decimals (7/10 = 0.7)",
			curriculumTags: TODO$5("tenths-as-decimals"),
			keys: ["dec:from-frac:tenths"],
			roll: (_k, r) => [int(r, 1, 9)],
			make: (_k, [n]) => {
				if (!isInt(n, 1, 9)) return null;
				const parts = [
					`${n}/10`,
					"=",
					"?"
				];
				return decimal({
					parts,
					spoken: speak(parts),
					prompt: AS_DECIMAL,
					answer: n / 10,
					wrong: [
						n,
						n / 100,
						(n + 1) / 10,
						Number(`${n}.1`)
					]
				});
			}
		},
		"money:add": {
			label: "Adding money ($2.40 + $1.75)",
			curriculumTags: TODO$5("money-add"),
			keys: ["money:add"],
			roll: (_k, r) => [int(r, 21, 199) * 5, int(r, 21, 199) * 5],
			make: (_k, [a, b]) => {
				if (!isInt(a, 105, 995) || !isInt(b, 105, 995) || a % 5 || b % 5) return null;
				const parts = [
					dollars(a),
					"+",
					dollars(b),
					"=",
					"$",
					"?"
				];
				const s = a + b;
				const noCarry = (Math.floor(a / 100) + Math.floor(b / 100)) * 100 + (a % 100 + b % 100) % 100;
				return decimal({
					parts,
					spoken: speak(parts),
					answer: s / 100,
					wrong: [
						noCarry / 100,
						(s + 100) / 100,
						(s + 10) / 100,
						(s - 10) / 100
					],
					fact: `${dollars(a)} + ${dollars(b)} = ${dollars(s)}`
				});
			}
		},
		"money:change": {
			label: "Working out change ($10 − $3.65)",
			curriculumTags: TODO$5("money-change"),
			keys: ["money:change"],
			roll: (_k, r) => {
				const paid = pickOne(r, [
					500,
					1e3,
					2e3
				]);
				return [paid, int(r, 21, paid / 5 - 1) * 5];
			},
			make: (_k, [paid, cost]) => {
				if (![
					500,
					1e3,
					2e3
				].includes(paid) || !isInt(cost, 105, paid - 5) || cost % 5) return null;
				const parts = [
					dollars(paid),
					"−",
					dollars(cost),
					"=",
					"$",
					"?"
				];
				const c = paid - cost;
				return decimal({
					parts,
					spoken: speak(parts),
					answer: c / 100,
					wrong: [
						(c + 100) / 100,
						(c + 10) / 100,
						(c - 10) / 100,
						(c + 20) / 100
					],
					fact: `${dollars(paid)} − ${dollars(cost)} = ${dollars(c)}`
				});
			}
		},
		"dec:hundredths:add": {
			label: "Adding hundredths (0.25 + 0.5)",
			curriculumTags: TODO$5("add-hundredths"),
			keys: ["dec:hundredths:add"],
			roll: (_k, r) => {
				let a;
				do
					a = int(r, 11, 99);
				while (a % 10 === 0);
				return [a, int(r, 1, 9) * 10];
			},
			make: (_k, [a, b]) => {
				if (!isInt(a, 11, 99) || a % 10 === 0 || !isInt(b, 10, 90) || b % 10) return null;
				const parts = [
					hundredths$2(a),
					"+",
					hundredths$2(b),
					"=",
					"?"
				];
				return decimal({
					parts,
					spoken: speak(parts),
					answer: (a + b) / 100,
					wrong: [
						(a + b / 10) / 100,
						(a + b + 10) / 100,
						(a + b + 1) / 100,
						(a + b - 10) / 100
					]
				});
			}
		},
		"dec:compare": {
			label: "Which decimal is bigger? (0.5 or 0.45)",
			curriculumTags: TODO$5("compare-decimals"),
			keys: ["dec:compare"],
			roll: (_k, r) => {
				const a = int(r, 1, 9) * 10;
				let b;
				do
					b = int(r, 11, 99);
				while (b % 10 === 0);
				return r() < .5 ? [a, b] : [b, a];
			},
			make: (_k, [a, b]) => {
				if (!isInt(a, 1, 99) || !isInt(b, 1, 99) || a === b || a % 10 === 0 === (b % 10 === 0)) return null;
				const labels = [hundredths$2(a), hundredths$2(b)];
				const answer = a > b ? 0 : 1;
				return decimal({
					parts: ["Which is bigger?"],
					spoken: `Which is bigger: ${labels[0]} or ${labels[1]}?`,
					answer,
					pick: labels,
					fact: `${labels[answer]} is bigger than ${labels[1 - answer]}`
				});
			}
		},
		"dec:times10": {
			label: "Decimals × 10 and × 100 (0.7 × 10)",
			curriculumTags: TODO$5("decimals-times-powers-of-ten"),
			keys: ["dec:times10"],
			roll: (_k, r) => {
				let a;
				do
					a = int(r, 1, 99);
				while (a % 10 === 0);
				return [a, int(r, 1, 2)];
			},
			make: (_k, [a, p]) => {
				if (!isInt(a, 1, 99) || a % 10 === 0 || !isInt(p, 1, 2)) return null;
				const m = 10 ** p;
				const parts = [
					tenths$1(a),
					"×",
					String(m),
					"=",
					"?"
				];
				const answer = tidy(a * m / 10);
				return decimal({
					parts,
					spoken: speak(parts),
					answer,
					wrong: [
						a / 10,
						answer * 10,
						answer / 10,
						a / 10 + m
					]
				});
			}
		},
		"dec:round": {
			label: "Rounding decimals to a whole number (3.6 → 4)",
			curriculumTags: TODO$5("round-decimals"),
			keys: ["dec:round"],
			roll: (_k, r) => {
				let a;
				do
					a = int(r, 11, 199);
				while (a % 10 === 0);
				return [a];
			},
			make: (_k, [a]) => {
				if (!isInt(a, 11, 199) || a % 10 === 0) return null;
				const down = Math.floor(a / 10);
				const answer = a % 10 >= 5 ? down + 1 : down;
				const parts = [
					"Round",
					tenths$1(a),
					"to the nearest whole number:",
					"?"
				];
				return decimal({
					parts,
					spoken: speak(parts),
					answer,
					wrong: [
						answer === down ? down + 1 : down,
						a,
						answer + 1,
						a / 10
					],
					fact: `${tenths$1(a)} rounded to the nearest whole number is ${answer}`
				});
			}
		},
		"dec:times-whole": {
			label: "Decimals × whole numbers (0.3 × 4)",
			curriculumTags: TODO$5("multiply-decimals"),
			keys: ["dec:times-whole"],
			roll: (_k, r) => [int(r, 1, 9), int(r, 2, 9)],
			make: (_k, [a, b]) => {
				if (!isInt(a, 1, 9) || !isInt(b, 2, 9)) return null;
				const parts = [
					tenths$1(a),
					"×",
					String(b),
					"=",
					"?"
				];
				return decimal({
					parts,
					spoken: speak(parts),
					answer: a * b / 10,
					wrong: [
						a * b,
						a * b / 100,
						(a * b + 1) / 10,
						(a * b - 1) / 10
					]
				});
			}
		},
		"dec:from-frac": {
			label: "Fractions as decimals (3/4 = 0.75)",
			curriculumTags: TODO$5("fractions-as-decimals"),
			keys: ["dec:from-frac"],
			roll: (_k, r) => r() < .3 ? [int(r, 1, 99), 100] : pickOne(r, FRACTIONS_AS_DECIMALS),
			make: (_k, [n, d]) => {
				if (!(d === 100 ? isInt(n, 1, 99) : FRACTIONS_AS_DECIMALS.some(([x, y]) => x === n && y === d))) return null;
				const parts = [
					`${n}/${d}`,
					"=",
					"?"
				];
				return decimal({
					parts,
					spoken: speak(parts),
					answer: n / d,
					wrong: [
						Number(`${n}.${d}`),
						n / 10,
						tidy(n / d + .1),
						d / n / 10
					]
				});
			}
		}
	},
	bands: [
		[
			"dec:tenths:add",
			"dec:tenths:sub",
			"dec:from-frac:tenths"
		],
		["money:add", "money:change"],
		[
			"dec:hundredths:add",
			"dec:compare",
			"dec:times10"
		],
		[
			"dec:round",
			"dec:times-whole",
			"dec:from-frac"
		]
	]
};
//#endregion
//#region shared/maths/skillPacks/division.ts
/**
* Division (the Ice topic in Maths Monsters).
*
* Bands 1–3: division facts (56 ÷ 8 = ?, 56 ÷ ? = 7), one record per fact, in the same
*            order the times-tables campaign brings tables in: ÷ 2, 5, 10, then ÷ 3, 4,
*            then ÷ 6–9. (These are kept apart from the times-tables records so each topic
*            shows its own progress.)
* Not in a band: ÷ 11 and ÷ 12 facts, which only the auto ladder asks (Maths Monsters' bands
*            are unchanged).
* Band 4:    2-digit ÷ 1-digit (84 ÷ 4), dividing by 10 and 100, and missing dividends.
* Band 5:    remainders (23 ÷ 4 = 5 r ?) and 3-digit ÷ 1-digit.
*/
var TODO$4 = (what) => [`TODO-${what}`];
/** Quotients go to 10 in band 1 (like the first Gem Keep levels) and 12 after. */
var factKeys = (divisors, upTo) => divisors.flatMap((d) => Array.from({ length: upTo }, (_, i) => `div:${d * (i + 1)}/${d}`));
var parseFact = (key) => {
	const m = /^div:(\d+)\/(\d+)$/.exec(key);
	return m ? {
		n: Number(m[1]),
		d: Number(m[2])
	} : null;
};
function factFamily$1(label, divisors, upTo) {
	const keys = factKeys(divisors, upTo);
	const owned = new Set(keys);
	return {
		label,
		curriculumTags: TODO$4("division-facts"),
		keys,
		roll: (key, r) => {
			const { n, d } = parseFact(key);
			return [
				d,
				n / d,
				int(r, 0, 3) === 0 ? 1 : 0
			];
		},
		make: (key, [d, q, v]) => {
			if (!owned.has(key) || !isInt(v, 0, 1) || key !== `div:${d * q}/${d}`) return null;
			const n = d * q;
			if (v === 0) {
				const parts = [
					String(n),
					"÷",
					String(d),
					"=",
					"?"
				];
				return {
					parts,
					spoken: speak(parts),
					answer: q,
					wrong: [
						q + 1,
						q - 1,
						d,
						n - d,
						q + 2
					]
				};
			}
			const parts = [
				String(n),
				"÷",
				"?",
				"=",
				String(q)
			];
			return {
				parts,
				spoken: speak(parts),
				answer: d,
				wrong: [
					d + 1,
					d - 1,
					q,
					n - q
				]
			};
		}
	};
}
var divide = (n, d, extra = {}) => {
	const parts = [
		show$3(n),
		"÷",
		show$3(d),
		"=",
		"?"
	];
	return {
		parts,
		spoken: speak(parts),
		answer: n / d,
		...extra
	};
};
var DIVISION = {
	id: "division",
	label: "Division",
	families: {
		"facts-2-5-10": factFamily$1("Division facts: ÷ 2, ÷ 5, ÷ 10", [
			2,
			5,
			10
		], 10),
		"facts-3-4": factFamily$1("Division facts: ÷ 3, ÷ 4", [3, 4], 12),
		"facts-11-12": factFamily$1("Division facts: ÷ 11, ÷ 12", [11, 12], 12),
		"facts-6-9": factFamily$1("Division facts: ÷ 6, ÷ 7, ÷ 8, ÷ 9", [
			6,
			7,
			8,
			9
		], 12),
		"div:2d/1d": {
			label: "Dividing a 2-digit number (84 ÷ 4)",
			curriculumTags: TODO$4("divide-2d-by-1d"),
			keys: ["div:2d/1d"],
			roll: (_k, r) => {
				const d = int(r, 2, 6);
				return [d, int(r, 11, Math.floor(99 / d))];
			},
			make: (_k, [d, q]) => {
				if (!isInt(d, 2, 6) || !isInt(q, 11, Math.floor(99 / d))) return null;
				return divide(d * q, d, { wrong: [
					q + 1,
					q - 1,
					q + 10,
					q - 10
				] });
			}
		},
		"div:by10": {
			label: "Dividing by 10 and 100 (340 ÷ 10)",
			curriculumTags: TODO$4("divide-by-10-100"),
			keys: ["div:by10"],
			roll: (_k, r) => [int(r, 1, 9) * 10 + int(r, 1, 9), int(r, 1, 2)],
			make: (_k, [q, p]) => {
				if (!isInt(q, 11, 99) || q % 10 === 0 || !isInt(p, 1, 2)) return null;
				const d = 10 ** p;
				return divide(q * d, d, { wrong: [
					q * 10,
					q * 100,
					q + 1,
					q - 1
				] });
			}
		},
		"div:missing": {
			label: "Missing number in a division (? ÷ 4 = 7)",
			curriculumTags: TODO$4("division-missing-dividend"),
			keys: ["div:missing"],
			roll: (_k, r) => [int(r, 2, 9), int(r, 2, 12)],
			make: (_k, [d, q]) => {
				if (!isInt(d, 2, 9) || !isInt(q, 2, 12)) return null;
				const parts = [
					"?",
					"÷",
					String(d),
					"=",
					String(q)
				];
				return {
					parts,
					spoken: speak(parts),
					answer: d * q,
					wrong: [
						d + q,
						d * q + d,
						d * q - d,
						d * (q + 1) + 1
					]
				};
			}
		},
		"div:remainder": {
			label: "Remainders (23 ÷ 4 = 5 r ?)",
			curriculumTags: TODO$4("division-remainders"),
			keys: ["div:remainder"],
			roll: (_k, r) => {
				const d = int(r, 3, 9);
				return [
					d,
					int(r, 2, 9),
					int(r, 1, d - 1)
				];
			},
			make: (_k, [d, q, rem]) => {
				if (!isInt(d, 3, 9) || !isInt(q, 2, 9) || !isInt(rem, 1, d - 1)) return null;
				const n = d * q + rem;
				const parts = [
					String(n),
					"÷",
					String(d),
					"=",
					String(q),
					"r",
					"?"
				];
				return {
					parts,
					spoken: speak(parts),
					answer: rem,
					wrong: [
						d - rem,
						rem + 1,
						rem - 1,
						n - d * q + d
					],
					fact: `${n} ÷ ${d} = ${q} r ${rem}`
				};
			}
		},
		"div:3d/1d": {
			label: "Dividing a 3-digit number (756 ÷ 7)",
			curriculumTags: TODO$4("divide-3d-by-1d"),
			keys: ["div:3d/1d"],
			roll: (_k, r) => {
				const d = int(r, 3, 9);
				return [d, int(r, Math.ceil(100 / d), Math.floor(999 / d))];
			},
			make: (_k, [d, q]) => {
				if (!isInt(d, 3, 9) || !isInt(q, Math.ceil(100 / d), Math.floor(999 / d))) return null;
				return divide(d * q, d, { wrong: [
					q + 1,
					q - 1,
					q + 10,
					q - 10,
					q * 10
				] });
			}
		}
	},
	ladderOnly: ["facts-11-12"],
	bands: [
		["facts-2-5-10"],
		["facts-3-4"],
		["facts-6-9"],
		[
			"div:2d/1d",
			"div:by10",
			"div:missing"
		],
		["div:remainder", "div:3d/1d"]
	]
};
//#endregion
//#region shared/maths/skillPacks/fractions.ts
/**
* Fractions (the Spark topic in Maths Monsters). A part like '3/4' is drawn as a fraction,
* and '?/8' puts the blank in the top.
*
* Band 1: unit fractions of amounts (1/4 of 20), comparing with the same bottom number.
* Band 2: other fractions of amounts (3/4 of 20), equivalent fractions (1/2 = ?/8), comparing
*         with the same top number (2/3 or 2/5: the "bigger bottom = bigger fraction" trap).
* Band 3: adding and taking away with the same bottom number, mixed numbers ↔ improper fractions.
* Band 4: comparing any two fractions, simplifying (6/8 = 3/?).
*/
var TODO$3 = (what) => [`TODO-${what}`];
var gcd$3 = (a, b) => b === 0 ? a : gcd$3(b, a % b);
var frac$1 = (n, d) => `${n}/${d}`;
/** A "which is bigger?" question: the answer is the index of the bigger fraction. */
function bigger(n1, d1, n2, d2) {
	const labels = [frac$1(n1, d1), frac$1(n2, d2)];
	const answer = n1 / d1 > n2 / d2 ? 0 : 1;
	return {
		parts: ["Which is bigger?"],
		spoken: `Which is bigger: ${speak([labels[0]]).replace(/\?$/, "")} or ${speak([labels[1]]).replace(/\?$/, "")}?`,
		answer,
		pick: labels,
		fact: `${labels[answer]} is bigger than ${labels[1 - answer]}`
	};
}
var DENOMINATORS = [
	2,
	3,
	4,
	5,
	6,
	8,
	10,
	12
];
var FRACTIONS$1 = {
	id: "fractions",
	label: "Fractions",
	families: {
		"frac:of:unit": {
			label: "A unit fraction of an amount (1/4 of 20)",
			curriculumTags: TODO$3("unit-fraction-of-amount"),
			keys: ["frac:of:unit"],
			roll: (_k, r) => [pickOne(r, [
				2,
				3,
				4,
				5,
				10
			]), int(r, 1, 10)],
			make: (_k, [d, q]) => {
				if (![
					2,
					3,
					4,
					5,
					10
				].includes(d) || !isInt(q, 1, 10)) return null;
				const parts = [
					frac$1(1, d),
					"of",
					String(d * q),
					"=",
					"?"
				];
				return {
					parts,
					spoken: speak(parts),
					answer: q,
					wrong: [
						d * q - q,
						q + 1,
						q - 1,
						d,
						d * q - d
					]
				};
			}
		},
		"frac:compare:same-den": {
			label: "Which fraction is bigger? (same bottom number)",
			curriculumTags: TODO$3("compare-fractions"),
			keys: ["frac:compare:same-den"],
			roll: (_k, r) => {
				const d = pickOne(r, [
					3,
					4,
					5,
					6,
					8,
					10,
					12
				]);
				const a = int(r, 1, d - 1);
				let b = int(r, 1, d - 2);
				if (b >= a) b++;
				return [
					a,
					b,
					d
				];
			},
			make: (_k, [a, b, d]) => isInt(d, 3, 12) && isInt(a, 1, d - 1) && isInt(b, 1, d - 1) && a !== b ? bigger(a, d, b, d) : null
		},
		"frac:of:nonunit": {
			label: "A fraction of an amount (3/4 of 20)",
			curriculumTags: TODO$3("fraction-of-amount"),
			keys: ["frac:of:nonunit"],
			roll: (_k, r) => {
				const d = pickOne(r, [
					3,
					4,
					5,
					8,
					10
				]);
				let n;
				do
					n = int(r, 2, d - 1);
				while (gcd$3(n, d) !== 1);
				return [
					n,
					d,
					int(r, 1, 10)
				];
			},
			make: (_k, [n, d, q]) => {
				if (![
					3,
					4,
					5,
					8,
					10
				].includes(d) || !isInt(n, 2, d - 1) || gcd$3(n, d) !== 1 || !isInt(q, 1, 10)) return null;
				const parts = [
					frac$1(n, d),
					"of",
					String(d * q),
					"=",
					"?"
				];
				return {
					parts,
					spoken: speak(parts),
					answer: n * q,
					wrong: [
						q,
						d * q / n,
						n * q + q,
						n * q - q,
						d * q - n * q
					]
				};
			}
		},
		"frac:equiv": {
			label: "Equivalent fractions (1/2 = ?/8)",
			curriculumTags: TODO$3("equivalent-fractions"),
			keys: ["frac:equiv"],
			roll: (_k, r) => {
				const d = int(r, 2, 5);
				let n;
				do
					n = int(r, 1, d - 1);
				while (gcd$3(n, d) !== 1);
				return [
					n,
					d,
					int(r, 2, 5),
					int(r, 0, 1)
				];
			},
			make: (_k, [n, d, k, v]) => {
				if (!isInt(d, 2, 5) || !isInt(n, 1, d - 1) || gcd$3(n, d) !== 1 || !isInt(k, 2, 5) || !isInt(v, 0, 1)) return null;
				const blank = v === 0 ? `?/${d * k}` : `${n * k}/?`;
				const parts = [
					frac$1(n, d),
					"=",
					blank
				];
				return v === 0 ? {
					parts,
					spoken: speak(parts),
					answer: n * k,
					wrong: [
						n + d * k - d,
						n * k + 1,
						n * k - 1,
						d * k - n
					]
				} : {
					parts,
					spoken: speak(parts),
					answer: d * k,
					wrong: [
						d + n * k - n,
						d * k + 1,
						d * k - 1,
						n * k + d
					]
				};
			}
		},
		"frac:compare:same-num": {
			label: "Which fraction is bigger? (same top number)",
			curriculumTags: TODO$3("compare-fractions"),
			keys: ["frac:compare:same-num"],
			roll: (_k, r) => {
				const d1 = pickOne(r, DENOMINATORS);
				let d2;
				do
					d2 = pickOne(r, DENOMINATORS);
				while (d2 === d1);
				return [
					int(r, 1, Math.min(d1, d2) - 1),
					d1,
					d2
				];
			},
			make: (_k, [n, d1, d2]) => DENOMINATORS.includes(d1) && DENOMINATORS.includes(d2) && d1 !== d2 && isInt(n, 1, Math.min(d1, d2) - 1) ? bigger(n, d1, n, d2) : null
		},
		"frac:add:same-den": {
			label: "Adding fractions with the same bottom number",
			curriculumTags: TODO$3("add-fractions"),
			keys: ["frac:add:same-den"],
			roll: (_k, r) => {
				const d = int(r, 3, 12);
				const a = int(r, 1, d - 2);
				return [
					a,
					int(r, 1, d - 1 - a),
					d
				];
			},
			make: (_k, [a, b, d]) => {
				if (!isInt(d, 3, 12) || !isInt(a, 1, d - 2) || !isInt(b, 1, d - 1 - a)) return null;
				const parts = [
					frac$1(a, d),
					"+",
					frac$1(b, d),
					"=",
					`?/${d}`
				];
				return {
					parts,
					spoken: speak(parts),
					answer: a + b,
					wrong: [
						a + b + 1,
						a + b - 1,
						a * b,
						Math.abs(a - b)
					]
				};
			}
		},
		"frac:sub:same-den": {
			label: "Taking away fractions with the same bottom number",
			curriculumTags: TODO$3("subtract-fractions"),
			keys: ["frac:sub:same-den"],
			roll: (_k, r) => {
				const d = int(r, 3, 12);
				const a = int(r, 2, d);
				return [
					a,
					int(r, 1, a - 1),
					d
				];
			},
			make: (_k, [a, b, d]) => {
				if (!isInt(d, 3, 12) || !isInt(a, 2, d) || !isInt(b, 1, a - 1)) return null;
				const parts = [
					frac$1(a, d),
					"−",
					frac$1(b, d),
					"=",
					`?/${d}`
				];
				return {
					parts,
					spoken: speak(parts),
					answer: a - b,
					wrong: [
						a + b,
						a - b + 1,
						a - b - 1,
						d - b
					]
				};
			}
		},
		"frac:improper": {
			label: "Mixed numbers and improper fractions (2 1/3 = ?/3)",
			curriculumTags: TODO$3("mixed-numbers"),
			keys: ["frac:improper"],
			roll: (_k, r) => {
				const d = int(r, 2, 8);
				return [
					int(r, 1, 4),
					int(r, 1, d - 1),
					d,
					int(r, 0, 1)
				];
			},
			make: (_k, [w, n, d, v]) => {
				if (!isInt(d, 2, 8) || !isInt(w, 1, 4) || !isInt(n, 1, d - 1) || !isInt(v, 0, 1)) return null;
				const top = w * d + n;
				if (v === 0) {
					const parts = [
						`${w} ${frac$1(n, d)}`,
						"=",
						`?/${d}`
					];
					return {
						parts,
						spoken: speak(parts),
						answer: top,
						wrong: [
							w + n,
							w * n + d,
							top + 1,
							top - 1,
							w * d
						]
					};
				}
				const parts = [
					frac$1(top, d),
					"=",
					`? ${frac$1(n, d)}`
				];
				return {
					parts,
					spoken: speak(parts),
					answer: w,
					wrong: [
						w + 1,
						w - 1,
						top - n,
						n
					]
				};
			}
		},
		"frac:compare:mixed": {
			label: "Which fraction is bigger? (any two)",
			curriculumTags: TODO$3("compare-fractions"),
			keys: ["frac:compare:mixed"],
			roll: (_k, r) => {
				for (;;) {
					const d1 = pickOne(r, DENOMINATORS);
					const d2 = pickOne(r, DENOMINATORS);
					const n1 = int(r, 1, d1 - 1);
					const n2 = int(r, 1, d2 - 1);
					if (d1 !== d2 && n1 !== n2 && n1 * d2 !== n2 * d1) return [
						n1,
						d1,
						n2,
						d2
					];
				}
			},
			make: (_k, [n1, d1, n2, d2]) => DENOMINATORS.includes(d1) && DENOMINATORS.includes(d2) && d1 !== d2 && isInt(n1, 1, d1 - 1) && isInt(n2, 1, d2 - 1) && n1 !== n2 && n1 * d2 !== n2 * d1 ? bigger(n1, d1, n2, d2) : null
		},
		"frac:simplify": {
			label: "Simplifying fractions (6/8 = 3/?)",
			curriculumTags: TODO$3("simplify-fractions"),
			keys: ["frac:simplify"],
			roll: (_k, r) => {
				let n;
				const d = int(r, 2, 6);
				do
					n = int(r, 1, d - 1);
				while (gcd$3(n, d) !== 1);
				return [
					n,
					d,
					int(r, 2, 6),
					int(r, 0, 1)
				];
			},
			make: (_k, [n, d, k, v]) => {
				if (!isInt(d, 2, 6) || !isInt(n, 1, d - 1) || gcd$3(n, d) !== 1 || !isInt(k, 2, 6) || !isInt(v, 0, 1)) return null;
				const parts = [
					frac$1(n * k, d * k),
					"=",
					v === 0 ? `${n}/?` : `?/${d}`
				];
				return v === 0 ? {
					parts,
					spoken: speak(parts),
					answer: d,
					wrong: [
						d * k - n * k + n,
						d + 1,
						d * k,
						d - 1
					]
				} : {
					parts,
					spoken: speak(parts),
					answer: n,
					wrong: [
						n * k - d * k + d,
						n + 1,
						n * k,
						n + 2
					]
				};
			}
		}
	},
	bands: [
		["frac:of:unit", "frac:compare:same-den"],
		[
			"frac:of:nonunit",
			"frac:equiv",
			"frac:compare:same-num"
		],
		[
			"frac:add:same-den",
			"frac:sub:same-den",
			"frac:improper"
		],
		["frac:compare:mixed", "frac:simplify"]
	]
};
//#endregion
//#region shared/maths/skillPacks/money.ts
/**
* Gold and shopping (Dragon Maths: the shop, the healer, the inn and forest treasure).
*
* Band 1: change from a purchase, and the cost of 2 or 3 of something.
* Band 2: the total of two things, and gold left after buying two things.
* Band 3: swap rates (gems for potions), and "do I have enough?" as how many more gold I need.
* Band 4: which is better value (pick one), and bigger change.
*
* Gold is a whole number, so no decimals. Every question is made from its numbers, so the server can make it again.
*/
var TODO$2 = (what) => [`TODO-${what}`];
TODO$2("money-change"), TODO$2("money-several"), TODO$2("money-total"), TODO$2("money-left"), TODO$2("money-swap"), TODO$2("money-short"), TODO$2("money-value"), TODO$2("money-change-big");
//#endregion
//#region shared/maths/skillPacks/patterns.ts
/**
* Number patterns (Dragon Maths: riddles, the old woman in the forest, the inn).
*
* Band 1: next number when counting on by 2 to 10 ("3, 7, 11, 15, ?").
* Band 2: counting back, and doubling.
* Band 3: a missing number in the middle, and "what is the step?".
* Band 4: growing steps (+1, +2, +3 ...) and rules like "n × 3 + 1".
*/
var TODO$1 = (what) => [`TODO-${what}`];
TODO$1("pattern-add"), TODO$1("pattern-down"), TODO$1("pattern-double"), TODO$1("pattern-missing"), TODO$1("pattern-step"), TODO$1("pattern-grow"), TODO$1("pattern-rule");
//#endregion
//#region shared/maths/skillPacks/placeValue.ts
/**
* Place value and rounding (the Leaf topic in Maths Monsters).
*
* Band 1: 3-digit numbers: what a digit is worth, partitioning (362 = 300 + ? + 2), 10 more/less.
* Band 2: the same with 4-digit numbers, and 100 or 1000 more/less.
* Band 3: rounding to the nearest 10 and 100.
* Band 4: rounding to the nearest 1000, 5-digit numbers, and × 10, 100, 1000.
*/
var TODO = (what) => [`TODO-${what}`];
/** The digit in a place: place 0 = ones, 1 = tens, 2 = hundreds... */
var digitAt = (n, place) => Math.floor(n / 10 ** place) % 10;
var digitCount = (n) => String(n).length;
/** The places whose digit is not 0 and appears only once (so "the 6" can only mean one digit). */
var askablePlaces = (n, minPlace) => Array.from({ length: digitCount(n) }, (_, p) => p).filter((p) => p >= minPlace && digitAt(n, p) !== 0 && String(n).split("").filter((c) => Number(c) === digitAt(n, p)).length === 1);
function digitWorth(key, label, lo, hi) {
	return {
		label,
		curriculumTags: TODO("place-value-digit"),
		keys: [key],
		roll: (_k, r) => {
			for (;;) {
				const n = int(r, lo, hi);
				const places = askablePlaces(n, 1);
				if (places.length) return [n, places[int(r, 0, places.length - 1)]];
			}
		},
		make: (_k, [n, place]) => {
			if (!isInt(n, lo, hi) || !askablePlaces(n, 1).includes(place)) return null;
			const d = digitAt(n, place);
			const parts = [
				"In",
				show$3(n) + ",",
				"the",
				String(d),
				"is worth",
				"?"
			];
			return {
				parts,
				spoken: speak(parts),
				answer: d * 10 ** place,
				wrong: [
					d,
					d * 10 ** (place + 1),
					d * 10 ** (place - 1),
					d * 10 ** (place + 2)
				],
				fact: `In ${show$3(n)}, the ${d} is worth ${show$3(d * 10 ** place)}`
			};
		}
	};
}
function partition(key, label, lo, hi) {
	const ok = (n, place) => isInt(n, lo, hi) && isInt(place, 1, digitCount(n) - 1) && digitAt(n, place) !== 0 && String(n).replace(/0/g, "").length >= 2;
	return {
		label,
		curriculumTags: TODO("place-value-partition"),
		keys: [key],
		roll: (_k, r) => {
			for (;;) {
				const n = int(r, lo, hi);
				const place = int(r, 1, digitCount(n) - 1);
				if (ok(n, place)) return [n, place];
			}
		},
		make: (_k, [n, place]) => {
			if (!ok(n, place)) return null;
			const terms = [];
			for (let p = digitCount(n) - 1; p >= 0; p--) {
				const d = digitAt(n, p);
				if (d === 0) continue;
				if (terms.length) terms.push("+");
				terms.push(p === place ? "?" : show$3(d * 10 ** p));
			}
			const parts = [
				show$3(n),
				"=",
				...terms
			];
			const d = digitAt(n, place);
			return {
				parts,
				spoken: speak(parts),
				answer: d * 10 ** place,
				wrong: [
					d,
					d * 10 ** (place + 1),
					d * 10 ** (place - 1)
				]
			};
		}
	};
}
/**
* "10 more than 365": steps are 10s (band 1) or 100s and 1000s (band 2). New questions never cross into the next place, so
* no carrying or borrowing is needed (James, 26 Nov 2026). `ok` stays wider so older answers that crossed still read back.
*/
function moreLess$1(key, label, steps, lo, hi) {
	const ok = (n, v, step) => isInt(v, 0, 1) && steps.includes(step) && isInt(n, lo, hi) && isInt(v === 0 ? n + step : n - step, lo - step, hi + step);
	const noCarry = (n, v, step) => {
		const d = digitAt(n, Math.log10(step));
		return v === 0 ? d <= 8 : d >= 1;
	};
	return {
		label,
		curriculumTags: TODO("place-value-more-less"),
		keys: [key],
		roll: (_k, r) => {
			const step = steps[int(r, 0, steps.length - 1)];
			const v = int(r, 0, 1);
			for (;;) {
				const n = int(r, lo, hi);
				if (ok(n, v, step) && noCarry(n, v, step)) return [
					n,
					v,
					step
				];
			}
		},
		make: (_k, [n, v, step]) => {
			if (!ok(n, v, step)) return null;
			const parts = [
				`${show$3(step)} ${v === 0 ? "more" : "less"} than`,
				show$3(n),
				"=",
				"?"
			];
			const answer = v === 0 ? n + step : n - step;
			const place = Math.log10(step);
			const below = v === 0 ? n + step / 10 : n - step / 10;
			const slip = noCarry(n, v, step) ? below : n - digitAt(n, place) * step + (digitAt(n, place) + (v === 0 ? 1 : 9)) % 10 * step;
			return {
				parts,
				spoken: speak(parts),
				answer,
				wrong: [
					slip,
					v === 0 ? n + 1 : n - 1,
					v === 0 ? n + step * 10 : n - step * 10,
					v === 0 ? n - step : n + step
				]
			};
		}
	};
}
function rounding(key, label, to, lo, hi) {
	const ok = (n) => isInt(n, lo, hi) && n % to !== 0;
	return {
		label,
		curriculumTags: TODO("rounding"),
		keys: [key],
		roll: (_k, r) => {
			for (;;) {
				let n = int(r, lo, hi);
				if (r() < .2) n = n - n % to + to / 2;
				if (ok(n)) return [n];
			}
		},
		make: (_k, [n]) => {
			if (!ok(n)) return null;
			const down = n - n % to;
			const answer = n % to >= to / 2 ? down + to : down;
			const parts = [
				"Round",
				show$3(n),
				`to the nearest ${show$3(to)}:`,
				"?"
			];
			return {
				parts,
				spoken: speak(parts),
				answer,
				wrong: [
					answer === down ? down + to : down,
					Math.round(n / (to * 10)) * to * 10,
					Math.round(n / (to / 10 || 1)) * (to / 10 || 1),
					answer + to
				],
				fact: `${show$3(n)} rounded to the nearest ${show$3(to)} is ${show$3(answer)}`
			};
		}
	};
}
var PLACE_VALUE = {
	id: "place-value",
	label: "Place value and rounding",
	families: {
		"pv:digit:3d": digitWorth("pv:digit:3d", "What a digit is worth (3-digit numbers)", 100, 999),
		"pv:partition:3d": partition("pv:partition:3d", "Splitting 3-digit numbers (362 = 300 + 60 + 2)", 101, 999),
		"pv:10more": moreLess$1("pv:10more", "10 more and 10 less", [10], 100, 989),
		"pv:digit:4d": digitWorth("pv:digit:4d", "What a digit is worth (4-digit numbers)", 1e3, 9999),
		"pv:partition:4d": partition("pv:partition:4d", "Splitting 4-digit numbers", 1001, 9999),
		"pv:100more": moreLess$1("pv:100more", "100 and 1000 more and less", [100, 1e3], 1e3, 8999),
		"pv:round10": rounding("pv:round10", "Rounding to the nearest 10", 10, 101, 999),
		"pv:round100": rounding("pv:round100", "Rounding to the nearest 100", 100, 101, 9999),
		"pv:round1000": rounding("pv:round1000", "Rounding to the nearest 1000", 1e3, 1001, 99999),
		"pv:digit:5d": digitWorth("pv:digit:5d", "What a digit is worth (5-digit numbers)", 1e4, 99999),
		"pv:times10": {
			label: "Multiplying by 10, 100 and 1000",
			curriculumTags: TODO("multiply-by-powers-of-ten"),
			keys: ["pv:times10"],
			roll: (_k, r) => [int(r, 2, 99), int(r, 1, 3)],
			make: (_k, [n, p]) => {
				if (!isInt(n, 2, 99) || !isInt(p, 1, 3)) return null;
				const m = 10 ** p;
				const parts = [
					String(n),
					"×",
					show$3(m),
					"=",
					"?"
				];
				return {
					parts,
					spoken: speak(parts),
					answer: n * m,
					wrong: [
						n * m * 10,
						n * m / 10,
						n + m,
						n * 10 ** (p + 2)
					]
				};
			}
		}
	},
	bands: [
		[
			"pv:digit:3d",
			"pv:partition:3d",
			"pv:10more"
		],
		[
			"pv:digit:4d",
			"pv:partition:4d",
			"pv:100more"
		],
		["pv:round10", "pv:round100"],
		[
			"pv:round1000",
			"pv:digit:5d",
			"pv:times10"
		]
	]
};
//#endregion
//#region shared/maths/skillPacks/timesTables.ts
/**
* The times-tables skill pack: multiplication (7 × 8 = ?), missing factor (? × 8 = 56)
* and division (56 ÷ 8 = ?). All three count towards the same fact's mastery, because
* they're the same fact.
*/
/**
* Each kind of question, with its NZ Curriculum codes: the codes the ladder gives its times-table skills (`tablesSkills` in
* ladder.ts, one per campaign step), shared by all three kinds because each is the same fact asked a different way
* (James, 20 Oct 2026; to check against his curriculum alignment tool). A test keeps them the same as the ladder's.
*/
var TIMES_TABLES_TAGS = [
	"MS.Y2.NUM.OP.P9",
	"MS.Y3.NUM.OP.P6",
	"MS.Y4.NUM.OP.P2",
	"MS.Y5.NUM.OP.P2"
];
var TIMES_TABLES_KINDS = {
	multiply: {
		label: "Multiplication facts",
		curriculumTags: TIMES_TABLES_TAGS
	},
	"missing-factor": {
		label: "Missing factor",
		curriculumTags: TIMES_TABLES_TAGS
	},
	divide: {
		label: "Division facts",
		curriculumTags: TIMES_TABLES_TAGS
	}
};
var SPOKEN = {
	"×": "times",
	"÷": "divided by",
	"=": "equals",
	"?": "what"
};
function shuffle(items, random) {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}
/** Wrong answers that look believable: near misses from the same or next-door facts. */
function choicesFor(x, y, answer, isFactor, random) {
	const near = isFactor ? [
		answer - 1,
		answer + 1,
		answer - 2,
		answer + 2,
		answer + 3
	].filter((n) => n >= 1 && n <= 12) : [
		(x + 1) * y,
		(x - 1) * y,
		x * (y + 1),
		x * (y - 1),
		answer + 1,
		answer - 1,
		answer + 10,
		answer - 10,
		x + y
	];
	const ok = (n) => n > 0 && n !== answer && (!isFactor || n <= 12);
	const wrong = shuffle([...new Set(near)].filter(ok), random).slice(0, 3);
	for (let gap = 1; wrong.length < 3; gap++) for (const n of [answer + gap, answer - gap]) if (ok(n) && !wrong.includes(n) && wrong.length < 3) wrong.push(n);
	return shuffle([answer, ...wrong], random);
}
var TimesTables = class {
	random;
	now;
	id = "times-tables";
	label = "Times tables";
	curriculumTags = [...new Set(Object.values(TIMES_TABLES_KINDS).flatMap((k) => k.curriculumTags))];
	records = /* @__PURE__ */ new Map();
	memory = newMemory();
	nextId = 1;
	listeners = /* @__PURE__ */ new Set();
	constructor(saved = [], random = Math.random, now = Date.now) {
		this.random = random;
		this.now = now;
		for (const s of saved) this.records.set(s.key, s);
	}
	/** Hears every answer as it's recorded (for saving). Returns a function that stops listening. */
	onAnswer(listener) {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	}
	stats() {
		return [...this.records.values()];
	}
	statsFor(key) {
		return this.records.get(key);
	}
	nextQuestion(ctx) {
		const picked = pickFact(ctx, this.records, this.memory, this.random);
		if (!picked) return null;
		return this.questionFor(picked.key, picked.band, ctx);
	}
	/** Whether this pack owns a mastery key. */
	owns(key) {
		return parseFactKey(key) !== null;
	}
	/** The question for a chosen fact (the picking was done by the caller, e.g. auto mode). */
	questionFor(key, band, ctx = {}) {
		const picked = {
			key,
			band
		};
		const fact = parseFactKey(picked.key);
		const [x, y] = this.random() < .5 ? [fact.a, fact.b] : [fact.b, fact.a];
		const product = x * y;
		const missingOn = ctx.missingFactor ?? (ctx.level ?? 1) >= 4;
		const roll = this.random();
		const kind = ctx.division && roll < .3 ? "divide" : missingOn && roll >= .7 ? "missing-factor" : "multiply";
		let parts;
		let answer;
		if (kind === "divide") {
			parts = [
				String(product),
				"÷",
				String(y),
				"=",
				"?"
			];
			answer = x;
		} else if (kind === "missing-factor") {
			const blankFirst = this.random() < .5;
			parts = blankFirst ? [
				"?",
				"×",
				String(y),
				"=",
				String(product)
			] : [
				String(x),
				"×",
				"?",
				"=",
				String(product)
			];
			answer = blankFirst ? x : y;
		} else {
			parts = [
				String(x),
				"×",
				String(y),
				"=",
				"?"
			];
			answer = product;
		}
		return {
			id: this.nextId++,
			skill: this.id,
			factKey: picked.key,
			kind,
			parts,
			spoken: parts.map((p) => SPOKEN[p] ?? p).join(" ") + "?",
			answer,
			choices: ctx.multipleChoice ? choicesFor(x, y, answer, kind !== "multiply", this.random) : void 0,
			band: picked.band
		};
	}
	recordAnswer(q, answer, ms) {
		const correct = answer === q.answer;
		const before = this.records.get(q.factKey) ?? newStats(q.factKey);
		const at = this.now();
		const after = afterAnswer(before, correct, ms, at);
		this.records.set(q.factKey, after);
		for (const listener of this.listeners) listener({
			key: q.factKey,
			correct,
			ms: Math.round(ms),
			at,
			...correct ? {} : { given: answer }
		});
		if (!correct) scheduleRepeat(this.memory, q.factKey, this.random);
		return {
			correct,
			fact: q.parts.map((p) => p === "?" ? String(q.answer) : p).join(" "),
			boxBefore: before.box,
			boxAfter: after.box
		};
	}
};
//#endregion
//#region shared/maths/skillPacks/index.ts
/**
* Every skill pack, in teaching order. Games pick packs from here by id.
*/
/** The banded packs (everything except times tables, which has its own campaign steps). */
var BANDED_PACKS = {
	"place-value": PLACE_VALUE,
	"add-sub": ADD_SUB,
	division: DIVISION,
	fractions: FRACTIONS$1,
	decimals: DECIMALS
};
var TOPICS = [
	{
		id: "place-value",
		label: PLACE_VALUE.label
	},
	{
		id: "add-sub",
		label: ADD_SUB.label
	},
	{
		id: "times-tables",
		label: "Times tables"
	},
	{
		id: "division",
		label: DIVISION.label
	},
	{
		id: "fractions",
		label: FRACTIONS$1.label
	},
	{
		id: "decimals",
		label: DECIMALS.label
	}
];
/** A fresh pack for a topic, loaded with the student's saved records. */
function makePack(id, saved = [], random, now) {
	if (id === "times-tables") return new TimesTables(saved, random, now);
	return new BandedPack(BANDED_PACKS[id], saved, random, now);
}
//#endregion
//#region shared/maths/skillPacks/equalsKeys.ts
/**
* The keys Parrot's See-saw records (docs/PARROT-PLAN.md): equations with a missing number that keeps a see-saw level.
* They live here, beside the early facts that own them (`equals` families in earlyFacts.ts), and shared/parrot/round.ts
* reads them from here so there is one list.
*
*   eqmiss:8=5+?       eqswap:3+5       eqboth:6+7=8+?       eqsub:3=8-? and eqsub:9-4=2+?       eqtf:5+3=4+4
*/
/** `eqmiss:8=5+?`: a = b + ?, a 3 to 10. */
var missKeys = () => {
	const out = [];
	for (let a = 3; a <= 10; a++) for (let b = 1; b < a; b++) out.push(`eqmiss:${a}=${b}+?`);
	return out;
};
/** `eqswap:3+5`: two different numbers to 7, asked as `x + y = y + ?` and `y + x = x + ?`. */
var swapKeys = () => {
	const out = [];
	for (let x = 1; x <= 7; x++) for (let y = x + 1; y <= 7; y++) out.push(`eqswap:${x}+${y}`);
	return out;
};
/** `eqboth:6+7=8+?`: thirty fixed sums to 20, half with the first number moved by one. */
var bothKeys = () => {
	const random = seeded(20261107);
	const out = /* @__PURE__ */ new Set();
	const sums = [];
	for (let a = 3; a <= 10; a++) for (let b = 3; b <= 10; b++) sums.push([a, b]);
	while (out.size < 30) {
		const [a, b] = sums[Math.floor(random() * sums.length)];
		const c = a + (out.size % 2 === 0 ? random() < .5 ? 1 : -1 : (random() < .5 ? 2 : -2) * (1 + Math.floor(random() * 2)));
		if (c < 1 || c === a || c === b || a + b - c < 1) continue;
		out.add(`eqboth:${a}+${b}=${c}+?`);
	}
	return [...out].sort();
};
var SUB1 = [
	[3, 8],
	[4, 9],
	[5, 9],
	[6, 10],
	[7, 12],
	[8, 13],
	[9, 14],
	[6, 15],
	[12, 17],
	[11, 20]
];
var SUB2 = [
	[
		9,
		4,
		2
	],
	[
		10,
		3,
		4
	],
	[
		12,
		5,
		3
	],
	[
		11,
		6,
		2
	],
	[
		14,
		6,
		4
	],
	[
		13,
		4,
		5
	],
	[
		15,
		5,
		6
	],
	[
		16,
		7,
		4
	],
	[
		18,
		8,
		5
	],
	[
		20,
		9,
		6
	]
];
/** `eqsub:3=8-?` and `eqsub:9-4=2+?`. */
var subKeys = () => [...SUB1.map(([a, b]) => `eqsub:${a}=${b}-?`), ...SUB2.map(([a, b, c]) => `eqsub:${a}-${b}=${c}+?`)];
/** `eqtf:5+3=4+4`: half are true, about a quarter are one out, the rest are further out. */
var tfKeys = () => {
	const random = seeded(20261108);
	const out = /* @__PURE__ */ new Set();
	const pick = (hi) => 1 + Math.floor(random() * hi);
	while (out.size < 30) {
		const a = pick(9), b = pick(9), c = pick(9);
		const i = out.size;
		const d = i % 2 === 0 ? a + b - c : i % 4 === 1 ? a + b - c + (random() < .5 ? 1 : -1) : a + b - c + (random() < .5 ? 1 : -1) * (2 + pick(2));
		if (d < 1 || d > 10 || a === c && b === d || a === d && b === c && i % 2 === 0 && out.size % 6 !== 0) continue;
		out.add(`eqtf:${a}+${b}=${c}+${d}`);
	}
	return [...out].sort();
};
var KEYS = {
	miss: missKeys(),
	swap: swapKeys(),
	both: bothKeys(),
	sub: subKeys(),
	tf: tfKeys()
};
var ALL_KEYS = Object.values(KEYS).flat();
//#endregion
//#region shared/maths/skillPacks/countingKeys.ts
var LAYOUTS = [
	"line",
	"scatter",
	"ring"
];
var range$8 = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
var COUNT_KEYS = {
	give: range$8(1, 20).map((n) => `give:n${n}`),
	howmany: LAYOUTS.flatMap((layout) => range$8(1, 10).map((n) => `howmany:n${n}:${layout}`)),
	counton: range$8(4, 9).map((s) => `counton:${s}+1`),
	across: range$8(11, 20).map((n) => `across:n${n}`)
};
var ALL_COUNT_KEYS = Object.values(COUNT_KEYS).flat();
var kindOfCountKey = (key) => /^(give|howmany|counton|across):/.test(key) ? key.split(":")[0] : null;
/** The numbers a key names: give:n6 is [6], howmany:n6:ring is [6], counton:5+1 is [5, 1]. */
var countNumbers = (key) => (key.split(":").slice(1).join(":").match(/\d+/g) ?? []).map(Number);
//#endregion
//#region shared/maths/skillPacks/earlyFacts.ts
/**
* The first rungs of the maths ladder: number facts a student should know by heart before
* times tables. One mastery record per fact, like 7 × 8 in times tables.
*
* Keys: "bond10:3+7" (pairs that make 10), "bond20:8+12" (pairs that make 20), "dbl:7"
* (double 7), "half:14" (half of 14) and "skip5:next:25" (skip counting: see `skipCounting`), "part7:4" (7 altogether, 4 showing: see `partWhole`), "oddeven:7" (is 7 odd or even? see `oddEven`), the number-line keys "place100:n63", "read1000:h300", "tens100:+63", "near10:h65", "zoom:40-50:47" (see `lineFamilies`). Adding and taking away within 20 keeps its own
* "add:7+8" records (add-sub pack), so nothing already saved changes.
*
* Bands: 1 bonds to 10, 2 doubles and halves to 10, 3 bonds to 20, 4 doubles and halves to 20.
*/
var bondKeys = (prefix, total, from) => {
	const keys = [];
	for (let a = from; a <= total / 2; a++) keys.push(`${prefix}:${a}+${total - a}`);
	return keys;
};
var parseBond$1 = (key) => {
	const m = /^bond(10|20):(\d+)\+(\d+)$/.exec(key);
	return m ? {
		total: Number(m[1]),
		a: Number(m[2]),
		b: Number(m[3])
	} : null;
};
/** Variants: 0 a + ? = total, 1 ? + b = total, 2 total − a = ?, 3 total − b = ?. */
function bonds(label, tag, prefix, total, from) {
	const keys = bondKeys(prefix, total, from);
	return {
		label,
		curriculumTags: [tag],
		keys,
		roll: (key, r) => {
			const { a, b } = parseBond$1(key);
			return [
				a,
				b,
				int(r, 0, 3)
			];
		},
		make: (key, [a, b, v]) => {
			const bond = parseBond$1(key);
			if (!bond || bond.total !== total || bond.a !== a || bond.b !== b || !keys.includes(key) || !isInt(v, 0, 3)) return null;
			const t = String(total);
			const [parts, answer] = v === 0 ? [[
				String(a),
				"+",
				"?",
				"=",
				t
			], b] : v === 1 ? [[
				"?",
				"+",
				String(b),
				"=",
				t
			], a] : v === 2 ? [[
				t,
				"−",
				String(a),
				"=",
				"?"
			], b] : [[
				t,
				"−",
				String(b),
				"=",
				"?"
			], a];
			return {
				parts,
				spoken: speak(parts),
				answer,
				wrong: [
					answer + 1,
					answer - 1,
					total,
					answer + 2,
					answer - 2,
					a + b + 1
				]
			};
		}
	};
}
var range$7 = (from, to, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
/** Doubles of dblFrom–dblTo and halves of the even numbers halfFrom–halfTo. */
function doublesHalves(label, tag, dblFrom, dblTo, halfFrom, halfTo) {
	const dbls = range$7(dblFrom, dblTo);
	const halves = range$7(halfFrom, halfTo, 2);
	const keys = [...dbls.map((n) => `dbl:${n}`), ...halves.map((n) => `half:${n}`)];
	return {
		label,
		curriculumTags: [tag],
		keys,
		roll: (key, r) => [Number(key.split(":")[1]), int(r, 0, 1)],
		make: (key, [n, v]) => {
			if (!keys.includes(key) || key.split(":")[1] !== String(n) || !isInt(v, 0, 1)) return null;
			if (key.startsWith("dbl:")) {
				const parts = v === 0 ? [
					String(n),
					"+",
					String(n),
					"=",
					"?"
				] : [
					"Double",
					String(n),
					"=",
					"?"
				];
				return {
					parts,
					spoken: speak(parts),
					answer: 2 * n,
					wrong: [
						2 * n + 1,
						2 * n - 1,
						2 * n + 2,
						2 * n - 2,
						n + 1,
						n * n
					]
				};
			}
			const parts = v === 0 ? [
				"Half",
				"of",
				String(n),
				"=",
				"?"
			] : [
				String(n),
				"÷",
				"2",
				"=",
				"?"
			];
			const answer = n / 2;
			return {
				parts,
				spoken: speak(parts),
				answer,
				wrong: [
					answer + 1,
					answer - 1,
					n,
					answer + 2,
					answer - 2
				]
			};
		}
	};
}
/**
* "Ten and" facts, one record for each of the nine, key "tenand:4": 10 + 4 and 4 + 10 (variants 0 and 1, the only ones rolled).
* Variants 2 and 3 (10 + ? = 14, 14 − 10) are still made, for a Tūī challenge saved before they moved to "tenless:4", but never rolled.
*/
var tenAnd = {
	label: "\"Ten and\" facts (10 + 4)",
	curriculumTags: ["MS.Y1.NUM.OP.P6"],
	keys: range$7(1, 9).map((n) => `tenand:${n}`),
	roll: (key, r) => [Number(key.split(":")[1]), int(r, 0, 1)],
	make: (key, [n, v]) => {
		if (!isInt(n, 1, 9) || key !== `tenand:${n}` || !isInt(v, 0, 3)) return null;
		const t = String(10 + n);
		const [parts, answer] = v === 0 ? [[
			"10",
			"+",
			String(n),
			"=",
			"?"
		], 10 + n] : v === 1 ? [[
			String(n),
			"+",
			"10",
			"=",
			"?"
		], 10 + n] : v === 2 ? [[
			"10",
			"+",
			"?",
			"=",
			t
		], n] : [[
			t,
			"−",
			"10",
			"=",
			"?"
		], n];
		return {
			parts,
			spoken: speak(parts),
			answer,
			wrong: [
				answer + 1,
				answer - 1,
				answer + 10,
				n + 1,
				20,
				1 + n
			]
		};
	}
};
/** The same nine numbers taken the other way, kept apart because they are separate memories (R9): variants 0 "14 − 10 = ?", 1 "10 + ? = 14". Key "tenless:4". */
var tenLess = {
	label: "\"Ten less\" facts (14 − 10)",
	curriculumTags: ["MS.Y1.NUM.OP.P6"],
	keys: range$7(1, 9).map((n) => `tenless:${n}`),
	roll: (key, r) => [Number(key.split(":")[1]), int(r, 0, 1)],
	make: (key, [n, v]) => {
		if (!isInt(n, 1, 9) || key !== `tenless:${n}` || !isInt(v, 0, 1)) return null;
		const t = String(10 + n);
		const parts = v === 0 ? [
			t,
			"−",
			"10",
			"=",
			"?"
		] : [
			"10",
			"+",
			"?",
			"=",
			t
		];
		return {
			parts,
			spoken: speak(parts),
			answer: n,
			wrong: [
				n + 1,
				n - 1,
				n + 10,
				20,
				1 + n
			]
		};
	}
};
var tenMove = (up) => {
	const keys = range$7(up ? 10 : 20, (up ? 10 : 20) + 9).map((n) => `${up ? "tenup" : "tendown"}:${n}`);
	return {
		label: up ? "Ten more than a teen (14 + 10)" : "Ten less than a number in the twenties (24 − 10)",
		curriculumTags: ["MS.Y1.NUM.OP.P6"],
		keys,
		roll: (key, r) => [Number(key.split(":")[1]), int(r, 0, 1)],
		make: (key, [n, v]) => {
			if (!keys.includes(key) || key.split(":")[1] !== String(n) || !isInt(v, 0, 1)) return null;
			const [parts, answer] = up ? v === 0 ? [[
				String(n),
				"+",
				"10",
				"=",
				"?"
			], n + 10] : [[
				"10",
				"+",
				String(n),
				"=",
				"?"
			], n + 10] : v === 0 ? [[
				String(n),
				"−",
				"10",
				"=",
				"?"
			], n - 10] : [[
				"10",
				"+",
				"?",
				"=",
				String(n)
			], n - 10];
			const a = answer;
			return {
				parts,
				spoken: speak(parts),
				answer: a,
				wrong: up ? [
					a - 10,
					a + 10,
					a + 1,
					a - 1,
					11
				] : [
					n,
					a - 10,
					a + 1,
					a - 1,
					n + 10
				]
			};
		}
	};
};
/** The steps juniors skip count in, how far each goes and its word ("Counting in tens"). Up to 20 for twos to start with. */
var SKIP_STEPS = [
	{
		step: 10,
		upTo: 100,
		word: "tens"
	},
	{
		step: 5,
		upTo: 50,
		word: "fives"
	},
	{
		step: 2,
		upTo: 20,
		word: "twos"
	}
];
/**
* More skip counting, beside the ladder (ladder-only, so auto practice never meets it; Hop asks it from its own rules):
* threes to 30 ("skip3:next:12") and fours to 40 ("skip4:up:20"), the same kinds of question as the first three.
*/
var SKIP_MORE_STEPS = [{
	step: 3,
	upTo: 30,
	word: "threes"
}, {
	step: 4,
	upTo: 40,
	word: "fours"
}];
/** Tens past 100, to 200: "skip10h:next:110" (80, 90, 100, ?). Only answers past 100, so no key is also a "skip10" one. */
var SKIP_HIGH = {
	step: 10,
	from: 100,
	upTo: 200,
	word: "tens past 100"
};
/**
* Skip counting from a start that isn't a multiple of the step (start at 3, hop by 10: 3, 13, 23, ?), to 4 hops. The first
* pad is always the start, so "skip10o3:next:33" really is "from 3": the key names the start. Offsets are 1 up to one
* less than the step.
*/
var SKIP_FROM_STEPS = [
	{
		step: 10,
		word: "tens"
	},
	{
		step: 5,
		word: "fives"
	},
	{
		step: 4,
		word: "fours"
	},
	{
		step: 3,
		word: "threes"
	},
	{
		step: 2,
		word: "twos"
	}
];
/**
* One way to show a skip-counting question with this answer, or null. `at` is where the gap is: 1 or 2 for up and back
* (four pads, the gap in the middle), 3 or 4 for next (that many pads shown before the gap). Every pad is a multiple of
* the step from 0 to `upTo`; with an offset the first pad is the offset itself and counting only goes up.
*/
function skipTerms(spec, kind, answer, at, offset = 0) {
	const { step, upTo } = spec;
	if (kind === "next" ? at !== 3 && at !== 4 : at !== 1 && at !== 2) return null;
	const terms = kind === "up" ? range$7(answer - at * step, answer + (3 - at) * step, step) : kind === "back" ? range$7(answer - (3 - at) * step, answer + at * step, step).reverse() : range$7(answer - at * step, answer, step);
	if (spec.offsets && (kind === "back" || terms[0] !== offset)) return null;
	if (spec.above !== void 0 && answer <= spec.above) return null;
	return terms.every((n) => n >= 0 && n <= upTo) && answer % step === offset ? terms : null;
}
var skipOffsets = (spec) => spec.offsets ?? [0];
var skipKeys = (spec) => skipOffsets(spec).flatMap((offset) => (spec.offsets ? ["up", "next"] : [
	"up",
	"next",
	"back"
]).flatMap((kind) => range$7(offset, spec.upTo, spec.step).filter((n) => [
	1,
	2,
	3,
	4
].some((at) => skipTerms(spec, kind, n, at, offset))).map((n) => `${spec.prefix(offset)}:${kind}:${n}`)));
/** A skip-counting key read apart: "skip10o3:next:33" is step 10, start 3 (offset 3), what comes next, 33; "skip10h:up:110" is high. */
var parseSkip = (key) => {
	const m = /^skip(\d+)(?:o(\d+)|(h))?:(up|next|back):(\d+)$/.exec(key);
	return m ? {
		step: Number(m[1]),
		offset: m[2] ? Number(m[2]) : 0,
		high: !!m[3],
		kind: m[4],
		answer: Number(m[5])
	} : null;
};
/**
* Skip counting in tens, fives or twos (NZ Years 1–2), one record for each missing number of each kind: "skip10:up:40" is
* the 40 in 20, 30, ?, 50 (or 30, ?, 50, 60). The parts are the pads, the gap as "?": ["20,", "30,", "?,", "50"].
* Wrong choices: one more or less, the wrong step from the pad before, and a number already shown.
*/
function skipCounting(spec) {
	const { step, word } = spec;
	const keys = skipKeys(spec);
	const ats = (kind) => kind === "next" ? [3, 4] : [1, 2];
	return {
		label: `Counting in ${word}`,
		curriculumTags: [],
		keys,
		roll: (key, r) => {
			const { kind, answer, offset } = parseSkip(key);
			const fits = ats(kind).filter((at) => skipTerms(spec, kind, answer, at, offset));
			return [answer, fits[int(r, 0, fits.length - 1)]];
		},
		make: (key, [answer, at]) => {
			const skip = parseSkip(key);
			if (!skip || skip.step !== step || skip.answer !== answer || !keys.includes(key)) return null;
			const terms = skipTerms(spec, skip.kind, answer, at, skip.offset);
			if (!terms) return null;
			const gap = terms.indexOf(answer);
			const parts = terms.map((n, i) => (i === gap ? "?" : String(n)) + (i < terms.length - 1 ? "," : ""));
			const said = terms.map((n, i) => i === gap ? skip.kind === "next" ? "" : "something" : String(n)).filter(Boolean).join(", ");
			const prompt = skip.kind === "next" ? "What comes next?" : "What is missing?";
			const before = terms[gap - 1];
			const back = skip.kind === "back" ? -1 : 1;
			const wrongSteps = [
				10,
				5,
				2,
				1
			].filter((s) => s !== step);
			return {
				parts,
				spoken: `Counting ${skip.kind === "back" ? "back " : ""}in ${word}${skip.offset ? ` from ${skip.offset}` : ""}: ${said}. ${prompt}`,
				prompt,
				answer,
				wrong: [
					answer + 1,
					answer - 1,
					...wrongSteps.map((s) => before + back * s),
					...terms.filter((n) => n !== answer)
				]
			};
		}
	};
}
var skipSpec = (step, upTo, word) => ({
	step,
	upTo,
	word,
	prefix: () => `skip${step}`
});
var skipFamilies$1 = {
	...Object.fromEntries([...SKIP_STEPS, ...SKIP_MORE_STEPS].map(({ step, upTo, word }) => [`skip${step}`, skipCounting(skipSpec(step, upTo, word))])),
	skip10h: skipCounting({
		step: 10,
		upTo: SKIP_HIGH.upTo,
		word: SKIP_HIGH.word,
		above: SKIP_HIGH.from,
		prefix: () => "skip10h"
	}),
	...Object.fromEntries(SKIP_FROM_STEPS.map(({ step, word }) => [`skip${step}o`, skipCounting({
		step,
		upTo: step * 5,
		word,
		offsets: range$7(1, step - 1),
		prefix: (offset) => `skip${step}o${offset}`
	})]))
};
/** The family names of the skip counting kept beside the ladder (threes, fours, tens past 100, and from a start). */
var SKIP_MORE_FAMILY_NAMES = Object.keys(skipFamilies$1).filter((n) => !SKIP_STEPS.some(({ step }) => n === `skip${step}`));
/** The wholes in each part-whole skill: small wholes first, then up to 10. */
var PART_WHOLES = {
	parts5: [3, 5],
	parts10: [6, 10]
};
var partKeys = (from, to) => range$7(from, to).flatMap((w) => range$7(0, w).map((s) => `part${w}:${s}`));
var parsePart = (key) => {
	const m = /^part(\d+):(\d+)$/.exec(key);
	return m ? {
		whole: Number(m[1]),
		shown: Number(m[2])
	} : null;
};
/**
* The part-whole idea (NZ Year 1, composition): "part7:4" is 7 altogether with 4 showing, so 3 hiding. Every split
* counts, 0 hiding and all hiding too. The parts are ["7", "=", "4", "+", "?"]. Wrong choices: one more or less, the
* number showing, the whole and two more.
*/
function partWhole(label, from, to) {
	const keys = partKeys(from, to);
	return {
		label,
		curriculumTags: ["MS.Y1.NUM.OP.P1"],
		keys,
		roll: (key) => {
			const { whole, shown } = parsePart(key);
			return [whole, shown];
		},
		make: (key, [whole, shown]) => {
			if (!keys.includes(key) || key !== `part${whole}:${shown}`) return null;
			const answer = whole - shown;
			return {
				parts: [
					String(whole),
					"=",
					String(shown),
					"+",
					"?"
				],
				spoken: `${whole} is ${shown} and how many more?`,
				answer,
				wrong: [
					answer + 1,
					answer - 1,
					shown,
					whole,
					answer + 2
				]
			};
		}
	};
}
/** A part-whole question read back from how it was shown (["7", "=", "4", "+", "?"]), or null when it isn't one. */
function solvePart(parts) {
	if (parts.length !== 5 || parts[1] !== "=" || parts[3] !== "+" || parts[4] !== "?") return null;
	if (!/^\d{1,2}$/.test(parts[0]) || !/^\d{1,2}$/.test(parts[2])) return null;
	const key = `part${Number(parts[0])}:${Number(parts[2])}`;
	if (key !== `part${parts[0]}:${parts[2]}`) return null;
	return Object.values(PART_WHOLES).some(([from, to]) => partKeys(from, to).includes(key)) ? {
		answer: Number(parts[0]) - Number(parts[2]),
		key
	} : null;
}
var ODD_EVEN_LABELS = ["odd", "even"];
var oddEven = {
	label: "Odd and even numbers to 20",
	curriculumTags: ["MS.Y2.NUM.OP.P2"],
	keys: range$7(1, 20).map((n) => `oddeven:${n}`),
	roll: (key) => [Number(key.split(":")[1])],
	make: (key, [n]) => {
		if (!isInt(n, 1, 20) || key !== `oddeven:${n}`) return null;
		const answer = n % 2 === 0 ? 1 : 0;
		return {
			parts: [
				"Is",
				String(n),
				"odd",
				"or",
				"even?"
			],
			spoken: `Is ${n} odd or even?`,
			answer,
			pick: [...ODD_EVEN_LABELS],
			fact: `${n} is ${ODD_EVEN_LABELS[answer]}`
		};
	}
};
/** An odd-or-even question read back from how it was shown (["Is", "7", "odd", "or", "even?"]): the index of the right choice. */
function solveOddEven(parts) {
	if (parts.length !== 5 || parts[0] !== "Is" || parts[2] !== "odd" || parts[3] !== "or" || parts[4] !== "even?") return null;
	if (!/^[1-9]\d?$/.test(parts[1])) return null;
	const n = Number(parts[1]);
	return n <= 20 ? {
		answer: n % 2 === 0 ? 1 : 0,
		key: `oddeven:${n}`
	} : null;
}
/** A skip-counting question read back from how it was shown (its parts), made again and checked, or null when it isn't one. */
function solveSkip(parts) {
	if (parts.length < 4 || parts.length > 5 || parts.filter((p) => p === "?" || p === "?,").length !== 1) return null;
	const nums = parts.map((p) => p.replace(/,$/, "")).map((p) => p === "?" ? null : /^\d{1,3}$/.test(p) ? Number(p) : NaN);
	if (nums.some((n) => Number.isNaN(n))) return null;
	const gap = nums.indexOf(null);
	const known = nums.flatMap((n, i) => n === null ? [] : [{
		n,
		i
	}]);
	const diff = (known[1].n - known[0].n) / (known[1].i - known[0].i);
	const step = Math.abs(diff);
	const answer = known[0].n + diff * (gap - known[0].i);
	const kind = gap === parts.length - 1 ? "next" : diff < 0 ? "back" : "up";
	if (kind === "next" && diff < 0) return null;
	const first = known[0].i === 0 ? known[0].n : NaN;
	const prefixes = [
		`skip${step}`,
		`skip${step}h`,
		`skip${step}o${first}`
	];
	for (const prefix of prefixes) {
		const key = `${prefix}:${kind}:${answer}`;
		const made = Object.values(families$2).find((f) => f.keys.includes(key))?.make(key, [answer, gap]);
		if (made && made.parts.length === parts.length && made.parts.every((p, i) => p === parts[i])) return {
			answer,
			key
		};
	}
	return null;
}
var LINE_TENS = range$7(1, 9).map((n) => n * 10);
var LINE_OTHERS_100 = [
	11,
	14,
	18,
	23,
	27,
	32,
	36,
	41,
	45,
	49,
	54,
	58,
	63,
	67,
	72,
	76,
	81,
	85,
	89,
	94,
	97
];
var LINE_HUNDREDS = range$7(1, 9).map((n) => n * 100);
var LINE_OTHERS_1000 = [
	120,
	140,
	170,
	230,
	250,
	270,
	310,
	340,
	360,
	390,
	410,
	450,
	480,
	520,
	540,
	570,
	610,
	640,
	660,
	690,
	720,
	750,
	780,
	810,
	830,
	860,
	880,
	910,
	940,
	960,
	980
];
var TENS_MORE = [
	14,
	20,
	27,
	35,
	42,
	56,
	63,
	78,
	85,
	90
];
var TENS_LESS = [
	10,
	19,
	24,
	38,
	47,
	63,
	71,
	86,
	92,
	100
];
/** Not a tens number and not halfway: every third, so the spread covers the whole line. */
var NEAR10_OTHERS = range$7(1, 99).filter((n) => n % 5 !== 0).filter((_, i) => i % 3 === 0).slice(0, 26);
var NEAR10_HALF = range$7(5, 95, 10);
var NEAR100_OTHERS = [
	130,
	180,
	220,
	280,
	340,
	390,
	430,
	480,
	530,
	580,
	610,
	640,
	680,
	730,
	790,
	830,
	870,
	920,
	960
].filter((_, i) => i % 2 === 0).concat([440]);
var NEAR100_HALF = range$7(150, 950, 100);
var ZOOM_KEYS = [
	...range$7(41, 49).map((n) => `zoom:40-50:${n}`),
	...range$7(71, 79).map((n) => `zoom:70-80:${n}`),
	"zoom:0-200:130",
	"zoom:300-400:350"
];
var PV_TENS = range$7(1, 9).map((n) => n * 10);
/** Two-digit numbers that are not tens: four ones digits for each ten, spread so no two ends repeat. */
var PV_OTHERS = range$7(1, 9).flatMap((t) => [
	1,
	3,
	5,
	7
].map((j) => t * 10 + (t + j) % 9 + 1));
var PV_REGROUP_BUNDLE = [
	23,
	31,
	38,
	42,
	46,
	54,
	59,
	25,
	37,
	48,
	51,
	33
];
var PV_REGROUP_SWAP = [
	32,
	41,
	47,
	53,
	56,
	62,
	65,
	71,
	74,
	78,
	83,
	86,
	29,
	35,
	44,
	58,
	67,
	92
];
var PV_TEN_MORE = [
	14,
	27,
	35,
	42,
	56,
	63,
	78,
	85,
	91,
	49,
	68,
	73
];
var PV_TEN_LESS = [
	19,
	32,
	47,
	54,
	61,
	76,
	83,
	98,
	25,
	66,
	39,
	72
];
var PV_HUNDREDS = range$7(1, 9).map((h) => h * 100);
/** Three-digit numbers that are not hundreds: for each hundred, one with every digit, one with a zero in the middle, one with a zero at the end. */
var PV3_OTHERS = range$7(1, 9).flatMap((h) => [
	h * 100 + (h * 3 % 9 + 1) * 10 + h * 2 % 9 + 1,
	h * 100 + h * 2 % 9 + 1,
	h * 100 + ((h + 4) % 9 + 1) * 10
]);
var PV_HUN_MORE = [
	147,
	232,
	356,
	418,
	563,
	694
];
var PV_HUN_LESS = [
	320,
	451,
	587,
	642,
	778,
	905
];
/** The number a key names ("place100:n63" → 63, "tens100:-63" → 63, "zoom:40-50:47" → 47). */
var lineNumber = (key) => Number(/(\d+)$/.exec(key)[1]);
/**
* A line question typed out, as its parts: each family says its own words, so the parts name the key (see `solveLine`).
* The games draw these as pictures (a number line, bundles and sticks) and mark them themselves; typed (Century Club, a
* teacher focus) each must be a real question with the answer not on the screen (James, 3 Dec 2026: "Untie a bundle of 35"
* made no sense). Number-line places and reads can't be typed, so `PICTURE_ONLY_SKILLS` keeps them out of typed sets.
*/
var numLine = (label, tag, keys, parts, spoken) => ({
	label,
	curriculumTags: [tag],
	keys,
	roll: (key) => [lineNumber(key)],
	make: (key, [n]) => {
		if (!keys.includes(key) || lineNumber(key) !== n) return null;
		const made = parts(n, key);
		const typed = Array.isArray(made) ? {
			parts: made,
			spoken: spoken(n, key)
		} : made;
		const answer = typed.answer ?? n;
		return {
			parts: typed.parts,
			spoken: typed.spoken,
			answer,
			wrong: [
				answer + 1,
				answer - 1,
				answer + 10,
				answer + 2
			].filter((w) => w >= 0),
			...typed.prompt ? { prompt: typed.prompt } : {}
		};
	}
});
/** "1 ten", "4 tens": one place word, singular for 1. */
var pl = (n, word) => `${n} ${n === 1 ? word : `${word}s`}`;
/** 47 → [4, 7]; 306 → [3, 0, 6]. */
var digitsOf$3 = (n) => String(n).split("").map(Number);
/** Tens and ones typed: "47 = ? tens and 7 ones" (build), "4 tens and 7 ones = ?" (read). */
var tensOnes = (n, build) => {
	const [t, o] = digitsOf$3(n);
	if (o === 0) return build ? {
		parts: [
			String(n),
			"=",
			"?",
			"tens"
		],
		spoken: `${n} is how many tens?`,
		answer: t
	} : {
		parts: [
			String(t),
			t === 1 ? "ten" : "tens",
			"=",
			"?"
		],
		spoken: `What number is ${pl(t, "ten")}?`
	};
	return build ? {
		parts: [
			String(n),
			"=",
			"?",
			"tens",
			"and",
			String(o),
			o === 1 ? "one" : "ones"
		],
		spoken: `${n} is how many tens and ${pl(o, "one")}?`,
		answer: t
	} : {
		parts: [
			String(t),
			t === 1 ? "ten" : "tens",
			"and",
			String(o),
			o === 1 ? "one" : "ones",
			"=",
			"?"
		],
		spoken: `What number is ${pl(t, "ten")} and ${pl(o, "one")}?`
	};
};
/** Hundreds, tens and ones typed the same way: "306 = ? hundreds, 0 tens and 6 ones", "3 hundreds, 0 tens and 6 ones = ?". */
var hundredsTensOnes = (n, build) => {
	const [h, t, o] = digitsOf$3(n);
	const word = (k, w) => k === 1 ? w : `${w}s`;
	if (t === 0 && o === 0) return build ? {
		parts: [
			String(n),
			"=",
			"?",
			"hundreds"
		],
		spoken: `${n} is how many hundreds?`,
		answer: h
	} : {
		parts: [
			String(h),
			word(h, "hundred"),
			"=",
			"?"
		],
		spoken: `What number is ${pl(h, "hundred")}?`
	};
	const rest = [
		String(t),
		word(t, "ten"),
		"and",
		String(o),
		word(o, "one")
	];
	const restSaid = `${pl(t, "ten")} and ${pl(o, "one")}`;
	return build ? {
		parts: [
			String(n),
			"=",
			"?",
			"hundreds,",
			...rest
		],
		spoken: `${n} is how many hundreds, ${restSaid}?`,
		answer: h
	} : {
		parts: [
			String(h),
			`${word(h, "hundred")},`,
			...rest,
			"=",
			"?"
		],
		spoken: `What number is ${pl(h, "hundred")}, ${restSaid}?`
	};
};
/** Nearest ten or hundred typed: "Nearest ten to 47 = ?". Halfway (45) rounds up, and says so. */
var nearest = (n, size, word, half) => ({
	parts: [
		"Nearest",
		word,
		"to",
		String(n),
		"=",
		"?"
	],
	spoken: half ? `${n} is halfway. Halfway rounds up. What is ${n} to the nearest ${word}?` : `What is ${n} to the nearest ${word}?`,
	answer: Math.floor((n + size / 2) / size) * size,
	...half ? { prompt: "Halfway rounds up." } : {}
});
/** Ten (or a hundred) more or less typed: "10 more than 47 = ?". */
var moreLess = (n, key, size) => {
	const more = key.includes("+");
	return {
		parts: [
			String(size),
			more ? "more" : "less",
			"than",
			String(n),
			"=",
			"?"
		],
		spoken: `What is ${size === 10 ? "ten" : "a hundred"} ${more ? "more" : "less"} than ${n}?`,
		answer: more ? n + size : n - size
	};
};
var lineFamilies = {
	place100: numLine("Where a number goes on a 0 to 100 line", "MS.Y3.NUM.NS.P1", [...LINE_TENS.map((n) => `place100:t${n}`), ...LINE_OTHERS_100.map((n) => `place100:n${n}`)], (n) => [
		"Place",
		String(n),
		"on",
		"the",
		"100",
		"line"
	], (n) => `Where does ${n} go on the line to 100?`),
	read100: numLine("Reading a point on a 0 to 100 line", "MS.Y3.NUM.NS.P1", [...LINE_TENS.map((n) => `read100:t${n}`), ...LINE_OTHERS_100.map((n) => `read100:n${n}`)], (n) => [
		"Read",
		String(n),
		"on",
		"the",
		"100",
		"line"
	], () => "What number is at the arrow?"),
	tens100: numLine("Ten more and ten less on a 0 to 100 line", "MS.Y3.NUM.NS.P1", [...TENS_MORE.map((n) => `tens100:+${n}`), ...TENS_LESS.map((n) => `tens100:-${n}`)], (n, key) => moreLess(n, key, 10)),
	near10: numLine("Which ten a number is closer to", "MS.Y3.NUM.NS.P5", [...NEAR10_OTHERS.map((n) => `near10:n${n}`), ...NEAR10_HALF.map((n) => `near10:h${n}`)], (n, key) => nearest(n, 10, "ten", key.includes(":h"))),
	zoom: numLine("Reading and placing on a zoomed line", "MS.Y3.NUM.NS.P1", ZOOM_KEYS, (n, key) => [
		"Zoom",
		/zoom:(\d+-\d+)/.exec(key)[1],
		"at",
		String(n)
	], (n) => `Where is ${n} on the zoomed line?`),
	place1000: numLine("Where a number goes on a 0 to 1000 line", "MS.Y4.NUM.NS.P1", [...LINE_HUNDREDS.map((n) => `place1000:h${n}`), ...LINE_OTHERS_1000.map((n) => `place1000:n${n}`)], (n) => [
		"Place",
		String(n),
		"on",
		"the",
		"1000",
		"line"
	], (n) => `Where does ${n} go on the line to 1000?`),
	read1000: numLine("Reading a point on a 0 to 1000 line", "MS.Y4.NUM.NS.P1", [...LINE_HUNDREDS.map((n) => `read1000:h${n}`), ...LINE_OTHERS_1000.map((n) => `read1000:n${n}`)], (n) => [
		"Read",
		String(n),
		"on",
		"the",
		"1000",
		"line"
	], () => "What number is at the arrow?"),
	near100: numLine("Which hundred a number is closer to", "MS.Y4.NUM.NS.P5", [...NEAR100_OTHERS.map((n) => `near100:n${n}`), ...NEAR100_HALF.map((n) => `near100:h${n}`)], (n, key) => nearest(n, 100, "hundred", key.includes(":h"))),
	pvbuild: numLine("Build a number with bundles and sticks", "MS.Y2.NUM.NS.P1", [...PV_TENS.map((n) => `pvbuild:t${n}`), ...PV_OTHERS.map((n) => `pvbuild:n${n}`)], (n) => tensOnes(n, true)),
	pvread: numLine("Read bundles and sticks as a number", "MS.Y2.NUM.NS.P1", PV_OTHERS.map((n) => `pvread:n${n}`), (n) => tensOnes(n, false)),
	pvzero: numLine("Read bundles with no sticks left over", "MS.Y2.NUM.NS.P1", PV_TENS.map((n) => `pvzero:n${n}`), (n) => tensOnes(n, false)),
	pvregroup: numLine("Tie sticks into bundles and untie a bundle", "MS.Y2.NUM.NS.P2", [...PV_REGROUP_BUNDLE.map((n) => `pvregroup:b${n}`), ...PV_REGROUP_SWAP.map((n) => `pvregroup:s${n}`)], (n, key) => {
		const [t, o] = digitsOf$3(n);
		return key.includes(":b") ? {
			parts: [
				String(n),
				"sticks",
				"=",
				"?",
				"bundles of ten",
				"and",
				String(o),
				o === 1 ? "stick" : "sticks"
			],
			spoken: `Tie ${n} sticks into bundles of ten. How many bundles, with ${pl(o, "stick")} left over?`,
			answer: t,
			prompt: "Tie the sticks into bundles of ten."
		} : {
			parts: [
				String(n),
				"=",
				String(t - 1),
				t - 1 === 1 ? "ten" : "tens",
				"and",
				"?",
				"ones"
			],
			spoken: `${n} is ${pl(t - 1, "ten")} and how many ones?`,
			answer: o + 10,
			prompt: "Untie one ten into ten ones."
		};
	}),
	pvten: numLine("Ten more and ten less with bundles", "MS.Y2.NUM.NS.P1", [...PV_TEN_MORE.map((n) => `pvten:+${n}`), ...PV_TEN_LESS.map((n) => `pvten:-${n}`)], (n, key) => {
		const more = key.includes("+");
		return {
			parts: [
				String(n),
				more ? "+" : "−",
				"1",
				"bundle of ten",
				"=",
				"?"
			],
			spoken: `${n} ${more ? "and one more bundle of ten" : "take away one bundle of ten"}. How many now?`,
			answer: more ? n + 10 : n - 10
		};
	}),
	pvbuild3: numLine("Build a number with rafts, bundles and sticks", "MS.Y3.NUM.NS.P1", [...PV_HUNDREDS.map((n) => `pvbuild3:t${n}`), ...PV3_OTHERS.map((n) => `pvbuild3:n${n}`)], (n) => hundredsTensOnes(n, true)),
	pvread3: numLine("Read rafts, bundles and sticks as a number", "MS.Y3.NUM.NS.P1", [...PV_HUNDREDS.map((n) => `pvread3:t${n}`), ...PV3_OTHERS.map((n) => `pvread3:n${n}`)], (n) => hundredsTensOnes(n, false)),
	pvhun: numLine("A hundred more and a hundred less", "MS.Y3.NUM.NS.P1", [...PV_HUN_MORE.map((n) => `pvhun:+${n}`), ...PV_HUN_LESS.map((n) => `pvhun:-${n}`)], (n, key) => moreLess(n, key, 100))
};
var LINE_FAMILY_NAMES = Object.keys(lineFamilies);
/** A number-line or tens-and-ones question read back from its parts (["4", "tens", "and", "7", "ones", "=", "?"]): its answer and key, or null when it isn't one. */
function solveLine(parts) {
	if (!parts.some((p) => /^\d{1,3}$/.test(p))) return null;
	for (const family of Object.values(lineFamilies)) for (const key of family.keys) {
		const n = lineNumber(key);
		const made = family.make(key, [n]);
		if (made && made.parts.length === parts.length && made.parts.every((x, i) => x === parts[i])) return {
			answer: made.answer,
			key
		};
	}
	return null;
}
var equalsNumbers = (key) => (key.split(":")[1].match(/\d+/g) ?? []).map(Number);
var equalsParts = (key, n) => {
	const w = (...x) => [
		"Level",
		"see-saw:",
		...x.map(String)
	];
	if (key.startsWith("eqmiss:")) return w(n[0], "=", n[1], "+", "?");
	if (key.startsWith("eqswap:")) return w(n[0], "+", n[1], "=", n[1], "+", "?");
	if (key.startsWith("eqboth:")) return w(n[0], "+", n[1], "=", n[2], "+", "?");
	if (key.startsWith("eqtf:")) return [
		"True",
		"or",
		"false?",
		String(n[0]),
		"+",
		String(n[1]),
		"=",
		String(n[2]),
		"+",
		String(n[3])
	];
	return key.includes("-?") ? w(n[0], "=", n[1], "-", "?") : w(n[0], "-", n[1], "=", n[2], "+", "?");
};
var equalsAnswer = (key, n) => {
	if (key.startsWith("eqmiss:")) return n[0] - n[1];
	if (key.startsWith("eqswap:")) return n[0];
	if (key.startsWith("eqboth:")) return n[0] + n[1] - n[2];
	if (key.startsWith("eqtf:")) return n[0] + n[1] === n[2] + n[3] ? 0 : 1;
	return key.includes("-?") ? n[1] - n[0] : n[0] - n[1] - n[2];
};
var equals = (label, keys) => ({
	label,
	curriculumTags: [],
	keys,
	roll: (key) => equalsNumbers(key),
	make: (key, params) => {
		const n = equalsNumbers(key);
		if (!keys.includes(key) || n.length !== params.length || n.some((x, i) => x !== params[i])) return null;
		const answer = equalsAnswer(key, n);
		const parts = equalsParts(key, n);
		if (key.startsWith("eqtf:")) return {
			parts,
			spoken: `True or false: ${n[0]} plus ${n[1]} equals ${n[2]} plus ${n[3]}?`,
			answer,
			pick: ["True", "False"]
		};
		return {
			parts,
			spoken: `${key.startsWith("eqmiss:") ? `${n[1]} plus what equals ${n[0]}` : key.startsWith("eqswap:") ? `${n[1]} plus what equals ${n[0]} plus ${n[1]}` : key.startsWith("eqboth:") ? `${n[2]} plus what equals ${n[0]} plus ${n[1]}` : key.includes("-?") ? `${n[1]} minus what equals ${n[0]}` : `${n[2]} plus what equals ${n[0]} minus ${n[1]}`}? What number keeps the see-saw level?`,
			answer,
			wrong: [
				answer + 1,
				answer - 1,
				answer + 2
			]
		};
	}
});
var equalsFamilies = {
	eqmiss: equals("See-saw with a missing number (to 10)", KEYS.miss),
	eqswap: equals("Swapping the two numbers of a sum", KEYS.swap),
	eqboth: equals("See-saw with two numbers on each side (to 20)", KEYS.both),
	eqsub: equals("See-saw with taking away", KEYS.sub),
	eqtf: equals("True or false: is the see-saw level?", KEYS.tf)
};
/** An equals-sign question read back from its parts (["Level", "see-saw:", "8", "=", "5", "+", "?"]): its answer and key, or null when it isn't one. */
function solveEquals(parts) {
	if (!parts.some((x) => x === "see-saw:" || x === "false?")) return null;
	for (const family of Object.values(equalsFamilies)) for (const key of family.keys) {
		const n = equalsNumbers(key);
		const made = family.make(key, n);
		if (made && made.parts.length === parts.length && made.parts.every((x, k) => x === parts[k])) return {
			answer: made.answer,
			key
		};
	}
	return null;
}
var countingTyped = (key, n) => {
	if (key.startsWith("give:")) return {
		parts: [
			"Count",
			"out",
			String(n[0]),
			"berries:",
			"how",
			"many?"
		],
		spoken: `Count out ${n[0]} ${n[0] === 1 ? "berry" : "berries"}. How many is that?`,
		answer: n[0]
	};
	if (key.startsWith("counton:")) return {
		parts: [
			"Plate",
			"of",
			String(n[0]),
			"and",
			"one",
			"more:",
			"how",
			"many?"
		],
		spoken: `A plate of ${n[0]} berries and one more. How many now?`,
		answer: n[0] + 1
	};
	const layout = key.split(":")[2];
	return {
		parts: [
			"Count",
			String(n[0]),
			...layout ? [layout] : [],
			"berries:",
			"how",
			"many?"
		],
		spoken: `Count the ${n[0]} berries. How many are there?`,
		answer: n[0]
	};
};
var counting = (label, keys) => ({
	label,
	curriculumTags: [],
	keys,
	roll: (key) => countNumbers(key),
	make: (key, params) => {
		const n = countNumbers(key);
		if (!keys.includes(key) || n.length !== params.length || n.some((x, i) => x !== params[i])) return null;
		const { parts, spoken, answer } = countingTyped(key, n);
		return {
			parts,
			spoken,
			answer,
			wrong: [
				answer + 1,
				answer - 1,
				answer + 2,
				answer - 2
			]
		};
	}
});
var countingFamilies = {
	give: counting("Giving exactly N (count out a set)", COUNT_KEYS.give),
	howMany: counting("How many berries? (count a set, 1 to 10)", COUNT_KEYS.howmany),
	countOn: counting("One more (count on from a covered plate)", COUNT_KEYS.counton),
	across: counting("How many berries? (11 to 20, past ten)", COUNT_KEYS.across)
};
/** A counting question read back from its parts (["Count", "out", "6", "berries:", "how", "many?"]): its answer and key, or null when it isn't one. */
function solveCounting(parts) {
	if (!parts.some((x) => x === "berries:" || x === "more:")) return null;
	for (const family of Object.values(countingFamilies)) for (const key of family.keys) {
		const made = family.make(key, countNumbers(key));
		if (made && made.parts.length === parts.length && made.parts.every((x, k) => x === parts[k])) return {
			answer: made.answer,
			key
		};
	}
	return null;
}
var ROWS_KEYS = range$7(2, 5).flatMap((r) => range$7(2, 10).map((c) => `rows:${r}x${c}`));
var TURN_PAIRS = range$7(2, 6).flatMap((r) => range$7(2, 6).filter((c) => c !== r).map((c) => [r, c]));
var SHARE_KEYS = [
	2,
	3,
	4,
	5,
	10
].flatMap((r) => range$7(2, 7).map((a) => `share:${r * a}/${r}`));
var CUT_KEYS = range$7(6, 9).flatMap((r) => range$7(3, 9).map((c) => `cut:${r}x${c}`));
var keyPair = (key) => {
	const m = /(\d+)[x/](\d+)$/.exec(key);
	return [Number(m[1]), Number(m[2])];
};
var rowsWords = (r, c) => `${r} rows of ${c}`;
var arrayFamily = (label, tag, keys, parts, spoken, answer, wrong) => ({
	label,
	curriculumTags: [tag],
	keys,
	roll: (key) => keyPair(key),
	make: (key, [a, b]) => {
		if (!keys.includes(key)) return null;
		const [ka, kb] = keyPair(key);
		if (ka !== a || kb !== b) return null;
		return {
			parts: parts(a, b),
			spoken: spoken(a, b),
			answer: answer(a, b),
			wrong: wrong(a, b)
		};
	}
});
var product = (a, b) => a * b;
var arrayFamilies = {
	rows: arrayFamily("Equal rows (4 rows of 6)", "MS.Y2.NUM.OP.P3", ROWS_KEYS, (r, c) => [
		"Plant",
		String(r),
		"rows",
		"of",
		String(c)
	], (r, c) => `Plant ${rowsWords(r, c)}. How many shoots?`, product, (r, c) => [
		r + c,
		(r - 1) * c,
		Number(`${r}${c}`),
		r * c + r
	]),
	turn: arrayFamily("The same array turned round (3 rows of 5 is 5 rows of 3)", "MS.Y2.NUM.OP.P3", TURN_PAIRS.map(([r, c]) => `turn:${r}x${c}`), (r, c) => [
		"Turn",
		String(r),
		"rows",
		"of",
		String(c)
	], (r, c) => `Turn ${rowsWords(r, c)}. How many shoots?`, product, (r, c) => [
		r + c,
		(r - 1) * c,
		Number(`${r}${c}`),
		r * c + c
	]),
	share: arrayFamily("Sharing into equal rows (24 into 4 rows)", "MS.Y3.NUM.OP.P4", SHARE_KEYS, (t, r) => [
		"Share",
		String(t),
		"into",
		String(r),
		"rows"
	], (t, r) => `${t} shoots in ${r} equal rows. How many in each row?`, (t, r) => t / r, (t, r) => [
		t - r,
		t + r,
		r,
		t / r + r
	]),
	cut: arrayFamily("Cutting an array into parts you know (6 rows of 7)", "MS.Y3.NUM.OP.P3", CUT_KEYS, (r, c) => [
		"Cut",
		String(r),
		"rows",
		"of",
		String(c)
	], (r, c) => `Cut ${rowsWords(r, c)}. How many shoots?`, product, (r, c) => [
		(r - 1) * c,
		r + c,
		r * c + 6,
		r * c - r
	]),
	which: arrayFamily("Which picture is 3 rows of 5", "MS.Y2.NUM.OP.P3", TURN_PAIRS.map(([r, c]) => `which:${r}x${c}`), (r, c) => [
		"Which",
		"is",
		String(r),
		"rows",
		"of",
		String(c)
	], (r, c) => `Which garden is ${rowsWords(r, c)}?`, product, (r, c) => [
		r + c,
		c * r + r,
		(r - 1) * c,
		Number(`${r}${c}`)
	])
};
var ARRAY_FAMILY_NAMES = Object.keys(arrayFamilies);
/** An equal-rows question read back from its parts (["Plant", "4", "rows", "of", "6"]): its answer and key, or null when it isn't one. */
function solveArray(parts) {
	const nums = parts.filter((p) => /^\d{1,3}$/.test(p)).map(Number);
	if (nums.length !== 2) return null;
	for (const family of Object.values(arrayFamilies)) for (const key of family.keys) {
		const [a, b] = keyPair(key);
		if (a !== nums[0] || b !== nums[1]) continue;
		const made = family.make(key, [a, b]);
		if (made && made.parts.length === parts.length && made.parts.every((x, i) => x === parts[i])) return {
			answer: made.answer,
			key
		};
	}
	return null;
}
var families$2 = {
	...lineFamilies,
	...equalsFamilies,
	...countingFamilies,
	...arrayFamilies,
	tenAnd,
	tenLess,
	tenUp: tenMove(true),
	tenDown: tenMove(false),
	oddEven,
	parts5: partWhole("Parts of 3, 4 and 5 (5 is 2 and 3)", ...PART_WHOLES.parts5),
	parts10: partWhole("Parts of 6 to 10 (7 is 4 and 3)", ...PART_WHOLES.parts10),
	...skipFamilies$1,
	bond10: bonds("Pairs that make 10", "MS.Y1.NUM.OP.P1", "bond10", 10, 0),
	dblHalf10: doublesHalves("Doubles and halves to 10", "MS.Y1.NUM.OP.P2", 1, 5, 2, 10),
	bond20: bonds("Pairs that make 20", "MS.Y2.NUM.OP.P1", "bond20", 20, 1),
	dblHalf20: doublesHalves("Doubles and halves to 20", "MS.Y2.NUM.OP.P2", 6, 10, 12, 20)
};
var EARLY_FACTS = {
	id: "early-facts",
	label: "Early number facts",
	families: families$2,
	bands: [
		["bond10"],
		["dblHalf10"],
		["bond20"],
		["dblHalf20"]
	],
	ladderOnly: [
		"tenAnd",
		"tenLess",
		"tenUp",
		"tenDown",
		"oddEven",
		"parts5",
		"parts10",
		...SKIP_STEPS.map(({ step }) => `skip${step}`),
		...SKIP_MORE_FAMILY_NAMES,
		...LINE_FAMILY_NAMES,
		...Object.keys(equalsFamilies),
		...ARRAY_FAMILY_NAMES,
		...Object.keys(countingFamilies)
	]
};
var earlyFactsPack = (saved, random, now) => new BandedPack(EARLY_FACTS, saved, random, now);
//#endregion
//#region shared/maths/skillPacks/bedmas.ts
/**
* Order of operations (the ladder skill "bedmas"). NZ Curriculum order: brackets first, then × and ÷ left to right, then
* + and − left to right. (Exponents have their own skill, squares and cubes; a square isn't written in these questions.)
*
* Question types (one mastery record each), from the first two-step questions to the mixed ones:
*   bedmas:mul-first       2 + 3 × 4       times before adding or taking away
*   bedmas:div-first       12 − 8 ÷ 4      dividing before adding or taking away
*   bedmas:left-to-right   12 − 4 + 2      same rank: left to right
*   bedmas:brackets-first  (2 + 3) × 4     brackets, then times
*   bedmas:brackets-div    (10 − 4) ÷ 3    brackets, then divide
*   bedmas:mixed           2 + 3 × 4 − 5   three steps, no brackets
*   bedmas:mixed-brackets  (2 + 3) × 4 − 5 three steps with brackets
*
* Small numbers (James, 19 Nov 2026: "test order of operations, not get kids hung up on big numbers"): in every step worked the
* right way, an add or take-away step has a number under 10 (3 + 20, 20 − 7, never 23 + 15), and every × or ÷ step is a fact
* from the 2, 3, 4 or 5 times tables (4 × 7, 35 ÷ 5). New questions are only rolled like that; `build` still accepts the bigger
* numbers of questions rolled before, so they are still marked.
*
* Every question is four choices to tap (James, 19 Oct 2026). The wrong choices are what a student gets by following a named
* mistake (working left to right gives 20 for 2 + 3 × 4), never a random number, and they are always different from the right
* answer and from each other. A question where fewer than three mistakes give a different whole number is never asked.
*/
var isOp = (t) => t === "+" || t === "−" || t === "×" || t === "÷";
var TEMPLATES = [
	...[
		"a + b × c",
		"a − b × c",
		"a × b + c",
		"a × b − c"
	].map((src) => ({
		key: "bedmas:mul-first",
		src
	})),
	...[
		"a + b ÷ c",
		"a − b ÷ c",
		"a ÷ b + c",
		"a ÷ b − c"
	].map((src) => ({
		key: "bedmas:div-first",
		src
	})),
	...[
		"a − b + c",
		"a − b − c",
		"a ÷ b × c",
		"a × b ÷ c"
	].map((src) => ({
		key: "bedmas:left-to-right",
		src
	})),
	...[
		"(a + b) × c",
		"(a − b) × c",
		"a × (b + c)",
		"a × (b − c)"
	].map((src) => ({
		key: "bedmas:brackets-first",
		src
	})),
	...[
		"(a + b) ÷ c",
		"(a − b) ÷ c",
		"a ÷ (b + c)",
		"a ÷ (b − c)"
	].map((src) => ({
		key: "bedmas:brackets-div",
		src
	})),
	...[
		"a + b × c − d",
		"a × b + c × d",
		"a × b − c × d",
		"a − b ÷ c + d",
		"a + b × c + d"
	].map((src) => ({
		key: "bedmas:mixed",
		src
	})),
	...[
		"(a + b) × c − d",
		"a + b × (c − d)",
		"(a − b) × c + d",
		"a × (b + c) − d",
		"(a + b) × (c − d)",
		"(a + b) ÷ c + d"
	].map((src) => ({
		key: "bedmas:mixed-brackets",
		src
	}))
];
var BEDMAS_KEYS = [...new Set(TEMPLATES.map((t) => t.key))];
var lettersOf = (src) => (src.match(/[a-d]/g) ?? []).length;
/** The template with its numbers put in, as tokens. */
function tokensOf(src, nums) {
	let next = 0;
	return (src.match(/[a-d]|[+−×÷]|[()]/g) ?? []).map((t) => /[a-d]/.test(t) ? nums[next++] : t);
}
/** What the student sees: a bracket group is one part, '(2 + 3)'. */
function partsOf(tokens) {
	const parts = [];
	let group = null;
	for (const t of tokens) if (t === "(") group = [];
	else if (t === ")") {
		parts.push(`(${group.join(" ")})`);
		group = null;
	} else (group ?? parts).push(String(t));
	return [
		...parts,
		"=",
		"?"
	];
}
var words$3 = (tokens) => tokens.map((t) => t === "+" ? "plus" : t === "−" ? "minus" : t === "×" ? "times" : t === "÷" ? "divided by" : t === "(" ? "open bracket" : t === ")" ? "close bracket" : String(t)).join(" ");
var RIGHT = {
	rank: "normal",
	brackets: true,
	exact: true
};
function evaluate(all, way) {
	const tokens = way.brackets ? all : all.filter((t) => t !== "(" && t !== ")");
	let i = 0;
	const level = (op) => way.rank === "flat" ? 1 : (op === "×" || op === "÷") === (way.rank === "normal") ? 2 : 1;
	const apply = (op, a, b) => {
		way.steps?.push([
			op,
			a,
			b
		]);
		const v = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : b === 0 ? NaN : a / b;
		return way.exact && (!Number.isInteger(v) || v < 0) ? NaN : v;
	};
	const atom = () => {
		const t = tokens[i++];
		if (t === "(") {
			const v = expr(1);
			i++;
			return v;
		}
		return typeof t === "number" ? t : NaN;
	};
	const expr = (min) => {
		let left = atom();
		while (i < tokens.length) {
			const op = tokens[i];
			if (!isOp(op) || level(op) < min) break;
			i++;
			const right = expr(way.right ? level(op) : level(op) + 1);
			left = apply(op, left, right);
		}
		return left;
	};
	const value = expr(1);
	return i === tokens.length ? value : NaN;
}
/** The tokens with the first number (or bracket group) and the sign after it taken off. */
function withoutFirst(tokens) {
	let i = 0;
	if (tokens[0] === "(") i = tokens.indexOf(")") + 1;
	else i = 1;
	return tokens.slice(i + 1);
}
/** The tokens with the last number (or bracket group) and the sign before it taken off. */
function withoutLast(tokens) {
	let end = tokens.length;
	if (tokens[end - 1] === ")") end = tokens.lastIndexOf("(");
	else end -= 1;
	return tokens.slice(0, end - 1);
}
/** The named mistakes, as the number each one gives for this expression. */
function mistakesFor(tokens) {
	const left = {
		rank: "flat",
		brackets: true
	};
	const noBrackets = { rank: "normal" };
	const sum = tokens.filter((t) => typeof t === "number").reduce((a, b) => a + b, 0);
	const hasBrackets = tokens.includes("(");
	const named = {
		"worked left to right": evaluate(tokens, left),
		"did adding and taking away first": evaluate(tokens, {
			rank: "reversed",
			brackets: true
		}),
		"worked right to left": evaluate(tokens, {
			rank: "flat",
			right: true,
			brackets: true
		}),
		"worked equal steps right to left": evaluate(tokens, {
			rank: "normal",
			right: true,
			brackets: true
		}),
		"added every number": sum,
		"left out the first number": evaluate(withoutFirst(tokens), {
			rank: "normal",
			brackets: true
		}),
		"left out the last number": evaluate(withoutLast(tokens), {
			rank: "normal",
			brackets: true
		})
	};
	if (hasBrackets) {
		named["ignored the brackets"] = evaluate(tokens, noBrackets);
		named["ignored the brackets and worked left to right"] = evaluate(tokens, { rank: "flat" });
	}
	return named;
}
/** A × or ÷ step from the 2, 3, 4 or 5 times tables: 4 × 7, 7 × 4, 35 ÷ 5 (the other number 1 to 10). */
var SMALL_TABLES = [
	2,
	3,
	4,
	5
];
var tableFact = (a, b) => SMALL_TABLES.includes(a) && isInt(b, 1, 10) || SMALL_TABLES.includes(b) && isInt(a, 1, 10);
/**
* Every step of the right way is small: adding or taking away with a number under 10, × from the 2 to 5 tables, ÷ by 2 to 5
* with an answer up to 10. Every number written is 10 or under, except a number that is divided (35 ÷ 5).
*/
function smallSteps(tokens) {
	const steps = [];
	const value = evaluate(tokens, {
		...RIGHT,
		steps
	});
	if (!Number.isInteger(value)) return false;
	return steps.every(([op, a, b]) => {
		if (op === "×") return tableFact(a, b);
		if (op === "÷") return SMALL_TABLES.includes(b) && Number.isInteger(a / b) && isInt(a / b, 1, 10);
		return Math.min(a, b) < 10 && Math.max(a, b) <= 50;
	}) && tokens.every((t, i) => typeof t !== "number" || t <= 10 || tokens[i + 1] === "÷");
}
var MAX_NUMBER = 50;
var MAX_ANSWER = 300;
function build(templateIndex, nums) {
	const template = TEMPLATES[templateIndex];
	if (!template || nums.length !== lettersOf(template.src) || !nums.every((n) => isInt(n, 2, MAX_NUMBER))) return null;
	const tokens = tokensOf(template.src, nums);
	const answer = evaluate(tokens, RIGHT);
	if (!Number.isInteger(answer) || answer < 1 || answer > MAX_ANSWER) return null;
	return {
		tokens,
		answer
	};
}
function bedmasFamily(key, label) {
	const mine = TEMPLATES.map((t, i) => ({
		...t,
		i
	})).filter((t) => t.key === key);
	return oneKey(key, label, ["MS.Y6.NUM.OP.P1"], null, (_k, r) => {
		for (;;) {
			const t = pickOne(r, mine);
			const nums = Array.from({ length: lettersOf(t.src) }, () => r() < .25 ? int(r, 11, 50) : int(r, 2, 10));
			const made = build(t.i, nums);
			if (made && smallSteps(made.tokens) && withMistakes({
				parts: [],
				spoken: "",
				answer: made.answer
			}, mistakesFor(made.tokens))) return [t.i, ...nums];
		}
	}, (k, [index, ...nums]) => {
		if (TEMPLATES[index]?.key !== k) return null;
		const made = build(index, nums);
		if (!made) return null;
		const parts = partsOf(made.tokens);
		return withMistakes({
			parts,
			spoken: `What is ${words$3(made.tokens)}?`,
			answer: made.answer,
			choose: true,
			fact: `${parts.slice(0, -2).join(" ")} = ${made.answer}`
		}, mistakesFor(made.tokens));
	});
}
var LABELS = {
	"bedmas:mul-first": "Times before adding or taking away (2 + 3 × 4)",
	"bedmas:div-first": "Dividing before adding or taking away (12 − 8 ÷ 4)",
	"bedmas:left-to-right": "Same-rank steps from left to right (12 − 4 + 2)",
	"bedmas:brackets-first": "Brackets first, then times ((2 + 3) × 4)",
	"bedmas:brackets-div": "Brackets first, then divide ((10 − 4) ÷ 3)",
	"bedmas:mixed": "Three steps without brackets (2 + 3 × 4 − 5)",
	"bedmas:mixed-brackets": "Three steps with brackets ((2 + 3) × 4 − 5)"
};
var BEDMAS_FAMILIES = Object.fromEntries(BEDMAS_KEYS.map((k) => [k, bedmasFamily(k, LABELS[k])]));
/** The expression of a template as a pattern for reading it back: '(a + b) × c' → /^\((\d+) \+ (\d+)\) × (\d+)$/. */
var PATTERNS = TEMPLATES.map((t) => new RegExp("^" + t.src.replace(/[()+×÷]/g, "\\$&").replace(/[a-d]/g, "(\\d{1,2})") + "$"));
/** Reads '2 + 3 × 4 = ?' (as shown) back into its type and numbers. */
var parseBedmas = (parts) => {
	if (parts.length < 4 || parts[parts.length - 2] !== "=" || parts[parts.length - 1] !== "?") return null;
	const text = parts.slice(0, -2).join(" ");
	for (let i = 0; i < TEMPLATES.length; i++) {
		const m = PATTERNS[i].exec(text);
		if (!m) continue;
		const nums = m.slice(1).map(Number);
		const made = BEDMAS_FAMILIES[TEMPLATES[i].key].make(TEMPLATES[i].key, [i, ...nums]);
		if (made && sameParts(made.parts, parts)) return {
			key: TEMPLATES[i].key,
			params: [i, ...nums]
		};
	}
	return null;
};
TEMPLATES.length;
//#endregion
//#region shared/maths/skillPacks/pickKit.ts
/**
* Tools for the fraction, decimal and percentage skills (F.6): questions where the student taps one of several text choices
* ("3/4", "0.25", "25%"), and spoken text that reads fractions, decimals and percentages well.
*
* A pick question is made from its numbers like every other: the numbers end with two more, `slot` (where the right choice sits)
* and `salt` (which of the named mistakes are used), both rolled once and kept in `Question.params`. So the same numbers always
* make the same question, choices in the same order, and the server can rebuild it to mark the tap (the answer is the index of
* the choice, 0 to 3).
*
* Wrong choices are always the answer a student gets by following a named mistake, never a random number. Fractions stay under
* one (James, 19 Oct 2026): no 7/4 or 1 3/4 as a question or a choice.
*/
/** The value a choice shows: "3/4" → 0.75, "25%" → 0.25, "0.25" → 0.25. Null for anything else. */
function labelValue(label) {
	const f = /^(\d+)\/(\d+)$/.exec(label);
	if (f) return Number(f[2]) > 0 ? Number(f[1]) / Number(f[2]) : null;
	const p = /^(\d+(?:\.\d+)?)%$/.exec(label);
	if (p) return Number(p[1]) / 100;
	return /^\d+(?:\.\d+)?$/.test(label) ? Number(label) : null;
}
var frac = (n, d) => `${n}/${d}`;
var gcd$2 = (a, b) => b === 0 ? a : gcd$2(b, a % b);
/** A question's parts spoken for a screen reader: "3/4" is "3 quarters", "25%" is "25 percent", "0.25" is "0 point 2 5". */
function talk(parts) {
	const words = {
		"+": "plus",
		"−": "minus",
		"×": "times",
		"÷": "divided by",
		"=": "equals",
		"?": "what",
		"%": "percent"
	};
	const text = parts.map((p) => words[p] ?? (/^\d+\.\d+$/.test(p) ? say$1(Number(p)) : spokenLabel(p))).join(" ").replace(/\s+/g, " ").trim();
	return /[?.!:]$/.test(text) ? text : `${text}?`;
}
/** The two numbers every pick question ends with. */
var rollPick = (random, wrong = 3) => [int(random, 0, wrong), int(random, 0, 9)];
/** Are `slot` and `salt` numbers a roll could have given? */
var goodPick = (slot, salt, wrong = 3) => isInt(slot, 0, wrong) && isInt(salt, 0, 9);
/**
* A question with the right choice and choices from named mistakes. `named` maps the name of each mistake to the choice it
* gives. Choices that repeat the right one (or each other, in value) are dropped; null when fewer than needed are left, so the
* generator rolls again.
*/
function pick(base, right, named, opts) {
	const need = opts.wrong ?? 3;
	if (!goodPick(opts.slot, opts.salt, need)) return null;
	const kept = [];
	const labels = /* @__PURE__ */ new Set([right]);
	const values = [];
	const rightValue = labelValue(right);
	if (rightValue !== null) values.push(rightValue);
	for (const [name, label] of Object.entries(named)) {
		if (labels.has(label)) continue;
		const v = labelValue(label);
		if (/^\d+\/\d+$/.test(label) && (v === null || v > 1 || v === 0)) continue;
		if (!opts.allowEqual && v !== null && values.some((x) => Math.abs(x - v) < 1e-9)) continue;
		labels.add(label);
		if (v !== null) values.push(v);
		kept.push([name, label]);
	}
	if (kept.length < need) return null;
	const start = opts.salt % kept.length;
	const used = Array.from({ length: need }, (_, i) => kept[(start + i) % kept.length]);
	const choices = used.map(([, label]) => label);
	choices.splice(opts.slot, 0, right);
	return {
		...base,
		answer: opts.slot,
		pick: choices,
		namedLabels: Object.fromEntries(used),
		fact: base.fact
	};
}
//#endregion
//#region shared/maths/skillPacks/bondSkills.ts
/**
* Decimal and fraction bonds (ladder skills `fraction-bonds` and `decimal-bonds`, stage M.5 of docs/BOND-MATCH-PLAN.md): pairs
* that make 1 or 10. Bonds to 10, 20, 100 and 1000 are elsewhere (earlyFacts.ts, placeSkills.ts); tenths that make 1 is
* `addten:to-one` in decimalSkills.ts.
*
* Decimal answers are typed on the pad with the point key; fraction answers are four choices to tap ("5/8"), except the missing
* top number ("3/8 + ?/8 = 1"), which is typed. Wrong choices are the answer a named mistake gives, never a random number.
* Decimals are made from whole numbers of tenths or hundredths (0.35 is 35 hundredths), so no question is made from a number
* that carries floating-point dust. Fractions stay at or under one.
*
* These are asked only by the other maths games. Bond Match never counts towards them (James, 19 and 20 Oct 2026).
*
* Types:
*   fraction-bonds  bondf1:whole  bondf1:missing-top  bondf1:small  bondf1:big  bondf1:take
*   decimal-bonds   bondd1:next-whole  bondd1:hundredths  bondd1:take  bondd10:tenths  bondd10:take
*/
var range$6 = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
var notTen$1 = (n) => n % 10 !== 0;
var FRACTION_TAGS = ["MS.Y3.NUM.RN.P6", "MS.Y3.NUM.RN.K6"];
var ALL_DENS = [
	2,
	3,
	4,
	5,
	6,
	8,
	10
];
var SMALL_DENS = [
	3,
	4,
	5
];
var BIG_DENS = [
	6,
	8,
	10
];
/** A top number and bottom number under one: 1/d up to (d - 1)/d. */
var goodFraction = (n, d, dens) => dens.includes(d) && isInt(n, 1, d - 1);
var rollFraction = (r, dens) => {
	const d = pickOne(r, dens);
	return [Math.min(d - 1, 1 + Math.floor(r() * (d - 1))), d];
};
/** The wrong fractions a student gets by following each named mistake, when the answer is (d - n)/d. */
function fractionMistakes(n, d) {
	return {
		"gave the same fraction": frac(n, d),
		"thought a whole is 10 parts": frac(10 - n, 10),
		...d - n + 1 < d ? { "one part too many": frac(d - n + 1, d) } : {},
		"one part too few": frac(d - n - 1, d),
		"used 10 as the bottom number": frac(d - n, 10),
		"made the top number up to 10": frac(10 - n, d),
		"gave one part": frac(1, d)
	};
}
/** "3/8 + ? = 1" (or "? + 3/8 = 1"): tap the fraction that makes 1. */
function pairFamily(key, label, dens) {
	return oneKey(key, label, FRACTION_TAGS, 5, (_k, r) => [
		...rollFraction(r, dens),
		Math.floor(r() * 2),
		...rollPick(r)
	], (_k, [n, d, v, slot, salt]) => {
		if (!goodFraction(n, d, dens) || !isInt(v, 0, 1) || !goodPick(slot, salt)) return null;
		const right = frac(d - n, d);
		const parts = v === 0 ? [
			frac(n, d),
			"+",
			"?",
			"=",
			"1"
		] : [
			"?",
			"+",
			frac(n, d),
			"=",
			"1"
		];
		return pick({
			parts,
			spoken: talk(parts),
			fact: `${frac(n, d)} + ${right} = 1`
		}, right, fractionMistakes(n, d), {
			slot,
			salt
		});
	});
}
var fractionFamilies = [
	oneKey("bondf1:whole", "One whole as a fraction (1 = ?/8)", FRACTION_TAGS, 1, (_k, r) => [pickOne(r, ALL_DENS)], (_k, [d]) => {
		if (!ALL_DENS.includes(d)) return null;
		const parts = [
			"1",
			"=",
			`?/${d}`
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: d
		}, {
			"thought one whole is one part": 1,
			"thought a whole is 10 parts": 10,
			"one part too many": d + 1,
			"one part too few": d - 1,
			"doubled the bottom number": d * 2
		});
	}),
	oneKey("bondf1:missing-top", "The missing top number (3/8 + ?/8 = 1)", FRACTION_TAGS, 3, (_k, r) => [...rollFraction(r, ALL_DENS), Math.floor(r() * 2)], (_k, [n, d, v]) => {
		if (!goodFraction(n, d, ALL_DENS) || !isInt(v, 0, 1)) return null;
		const blank = `?/${d}`;
		const parts = v === 0 ? [
			frac(n, d),
			"+",
			blank,
			"=",
			"1"
		] : [
			blank,
			"+",
			frac(n, d),
			"=",
			"1"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: d - n
		}, {
			"gave the same top number": n,
			"gave the bottom number": d,
			"added the top and bottom": n + d,
			"made the top number up to 10": 10 - n,
			"one part too many": d - n + 1,
			"one part too few": d - n - 1
		});
	}),
	pairFamily("bondf1:small", "Thirds, quarters and fifths that make 1 (1/4 + 3/4)", SMALL_DENS),
	pairFamily("bondf1:big", "Sixths, eighths and tenths that make 1 (3/8 + 5/8)", BIG_DENS),
	oneKey("bondf1:take", "A fraction taken from 1 (1 − 3/8)", FRACTION_TAGS, 4, (_k, r) => [...rollFraction(r, ALL_DENS.slice(1)), ...rollPick(r)], (_k, [n, d, slot, salt]) => {
		if (!goodFraction(n, d, ALL_DENS.slice(1)) || !goodPick(slot, salt)) return null;
		const right = frac(d - n, d);
		const parts = [
			"1",
			"−",
			frac(n, d),
			"=",
			"?"
		];
		return pick({
			parts,
			spoken: talk(parts),
			fact: `1 − ${frac(n, d)} = ${right}`
		}, right, fractionMistakes(n, d), {
			slot,
			salt
		});
	})
];
var DECIMAL_TAGS = ["MS.Y4.NUM.RN.P10", "MS.Y5.NUM.RN.P12"];
/** Hundredths that are not whole tenths (0.01 to 0.99, not 0.3): those are tenths to 1, in add-tenths. */
var HUNDREDTHS = range$6(1, 99).filter(notTen$1);
/** Tenths from 0.1 to 9.9 that are not whole numbers. */
var TENTHS = range$6(1, 99).filter(notTen$1);
/**
* A number of small units (hundredths or tenths) and a target of `whole` such units: the answer is `whole - u`, written with
* `scale` (100 for hundredths, 10 for tenths). Every value is worked out in whole units and only divided at the end.
*/
function decimalBond(u, whole, scale, target) {
	const tens = Math.floor(u / 10);
	const ones = u % 10;
	const answer = whole - u;
	return {
		answer: answer / scale,
		shown: show$3(u / scale),
		named: {
			"made each digit up to 10": ((10 - tens) * 10 + (10 - ones)) / scale,
			"made each digit up to 9": (whole - 1 - u) / scale,
			"forgot the point": answer,
			"made it up to ten times as much": (whole * 10 - u) / scale,
			"added instead": (target * scale + u) / scale,
			"one too many in the last place": (answer + 1) / scale
		}
	};
}
/** "0.35 + ? = 1" or "? + 0.35 = 1", and the take-away "1 − 0.35 = ?", for one target. */
function decimalFamilies(prefix, word, labels, pool, scale, target) {
	const whole = target * scale;
	return [oneKey(`${prefix}:${word}`, labels[0], DECIMAL_TAGS, 2, (_k, r) => [pickOne(r, pool), Math.floor(r() * 2)], (_k, [u, v]) => {
		if (!pool.includes(u) || !isInt(v, 0, 1)) return null;
		const b = decimalBond(u, whole, scale, target);
		const parts = v === 0 ? [
			b.shown,
			"+",
			"?",
			"=",
			String(target)
		] : [
			"?",
			"+",
			b.shown,
			"=",
			String(target)
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: b.answer,
			input: "decimal"
		}, b.named);
	}), oneKey(`${prefix}:take`, labels[1], DECIMAL_TAGS, 1, (_k, r) => [pickOne(r, pool)], (_k, [u]) => {
		if (!pool.includes(u)) return null;
		const b = decimalBond(u, whole, scale, target);
		const parts = [
			String(target),
			"−",
			b.shown,
			"=",
			"?"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: b.answer,
			input: "decimal"
		}, b.named);
	})];
}
/** Tenths up to the next whole number, the step that makes 10 easy: 6.3 + ? = 7. Tenth counts 11 to 89 that are not whole. */
var PAST_ONE = range$6(11, 89).filter(notTen$1);
var decimalBondFamilies = [
	oneKey("bondd1:next-whole", "Tenths up to the next whole number (6.3 + ? = 7)", DECIMAL_TAGS, 1, (_k, r) => [pickOne(r, PAST_ONE)], (_k, [u]) => {
		if (!PAST_ONE.includes(u)) return null;
		const next = Math.floor(u / 10) + 1;
		const answer = next * 10 - u;
		const parts = [
			show$3(u / 10),
			"+",
			"?",
			"=",
			String(next)
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: answer / 10,
			input: "decimal"
		}, {
			"made it up to the whole number before": (u - Math.floor(u / 10) * 10) / 10,
			"made it up to 10": (100 - u) / 10,
			"forgot the point": answer,
			"made it up to 9 tenths": (answer - 1) / 10,
			"one tenth too many": (answer + 1) / 10,
			"added instead": (next * 10 + u) / 10
		});
	}),
	...decimalFamilies("bondd1", "hundredths", ["Hundredths that make 1 (0.35 + 0.65)", "Hundredths taken from 1 (1 − 0.35)"], HUNDREDTHS, 100, 1),
	...decimalFamilies("bondd10", "tenths", ["Tenths that make 10 (3.4 + 6.6)", "Tenths taken from 10 (10 − 3.4)"], TENTHS, 10, 10)
];
var BOND_FAMILIES = Object.fromEntries([...fractionFamilies, ...decimalBondFamilies].map((f) => [f.keys[0], f]));
var BOND_SKILL_KEYS = {
	"fraction-bonds": [
		"bondf1:whole",
		"bondf1:missing-top",
		"bondf1:small",
		"bondf1:big",
		"bondf1:take"
	],
	"decimal-bonds": [
		"bondd1:next-whole",
		"bondd1:hundredths",
		"bondd1:take",
		"bondd10:tenths",
		"bondd10:take"
	]
};
//#endregion
//#region shared/maths/skillPacks/dataSkills.ts
/**
* Data and chance, Year 7 (docs/plans/ladder-7-8/PLAN.md, card Y8).
*
* `averages`: mean, median, mode and range of up to 5 small numbers (1 to 20) shown in the prompt, "The numbers 3, 7, 7, 9, 4".
* Every answer is a whole number, typed. `probability`: a bag of counters, a dice (tap a fraction), the chance something
* doesn't happen (typed decimal) and a chance as a percent (typed). Fractions stay at or under one and in simplest form.
*
* Types:
*   averages     avg:mode  avg:range  avg:median (slow)  avg:mean (slow)
*   probability  prob:bag  prob:dice  prob:not  prob:percent
*/
var AVG = ["MS.Y7.STA.DK.P2", "MS.Y7.STA.DK.P3"];
var PROB = ["MS.Y7.PRO.TP.P1", "MS.Y7.PRO.TP.P3"];
var sum = (nums) => nums.reduce((a, b) => a + b, 0);
var sorted = (nums) => [...nums].sort((a, b) => a - b);
var inRange = (nums) => nums.every((n) => isInt(n, 1, 20));
/** `count` different numbers from 1 to 20. */
function distinct(r, count) {
	const set = /* @__PURE__ */ new Set();
	while (set.size < count) set.add(int(r, 1, 20));
	return [...set];
}
/** The numbers as a prompt: "The numbers 3, 7, 7, 9, 4". */
var listPrompt$1 = (nums) => `The numbers ${nums.join(", ")}`;
/** A typed question about a list of numbers: "Median = ?" under "The numbers 3, 7, 7, 9, 4". */
function about$1(word, nums, answer, named) {
	return withMistakes({
		parts: [
			word,
			"=",
			"?"
		],
		spoken: `${listPrompt$1(nums)}. What is the ${word.toLowerCase()}?`,
		answer,
		prompt: listPrompt$1(nums)
	}, named);
}
/** The number that comes up most often, from five numbers. */
var mode = oneKey("avg:mode", "The mode of five numbers", AVG, 5, (_k, r) => {
	const m = int(r, 1, 20);
	const copies = int(r, 2, 3);
	const others = [];
	while (others.length < 5 - copies) {
		const n = int(r, 1, 20);
		if (n !== m && !others.includes(n)) others.push(n);
	}
	return shuffle$1([...Array(copies).fill(m), ...others], r);
}, (_k, nums) => {
	if (!inRange(nums)) return null;
	const counts = /* @__PURE__ */ new Map();
	for (const n of nums) counts.set(n, (counts.get(n) ?? 0) + 1);
	const top = Math.max(...counts.values());
	const winners = [...counts].filter(([, c]) => c === top);
	if (top < 2 || top > 3 || winners.length !== 1) return null;
	return about$1("Mode", nums, winners[0][0], {
		"picked the biggest number": Math.max(...nums),
		"picked the smallest number": Math.min(...nums),
		"gave how many times it comes up": top,
		"picked the middle of the list": nums[2],
		"gave the range": Math.max(...nums) - Math.min(...nums)
	});
});
/** Biggest take smallest, from four or five numbers. */
var range$5 = oneKey("avg:range", "The range of four or five numbers", AVG, null, (_k, r) => distinct(r, int(r, 4, 5)), (_k, nums) => {
	if (!isInt(nums.length, 4, 5) || !inRange(nums) || new Set(nums).size !== nums.length) return null;
	const hi = Math.max(...nums);
	const lo = Math.min(...nums);
	if (hi - lo < 3) return null;
	return about$1("Range", nums, hi - lo, {
		"gave the biggest number": hi,
		"gave the smallest number": lo,
		"added the biggest and smallest": hi + lo,
		"took the first from the last": Math.abs(nums[nums.length - 1] - nums[0]),
		"one too many": hi - lo + 1,
		"one too few": hi - lo - 1
	});
});
/** The middle number once they are in order: three or five numbers (slow: it needs sorting). */
var median = oneKey("avg:median", "The median of three or five numbers", AVG, null, (_k, r) => distinct(r, pickOne(r, [
	3,
	5,
	5
])), (_k, nums) => {
	if (!(nums.length === 3 || nums.length === 5) || !inRange(nums) || new Set(nums).size !== nums.length) return null;
	const mid = (nums.length - 1) / 2;
	const answer = sorted(nums)[mid];
	if (nums[mid] === answer) return null;
	return about$1("Median", nums, answer, {
		"picked the middle of the unsorted list": nums[mid],
		"gave the biggest number": Math.max(...nums),
		"gave the smallest number": Math.min(...nums),
		"gave the first number": nums[0],
		"gave the mean": sum(nums) / nums.length,
		"gave the range": Math.max(...nums) - Math.min(...nums)
	});
});
/** The mean of three or four numbers that share out evenly (slow: add, then divide). */
var mean = oneKey("avg:mean", "The mean of three or four numbers (a whole number)", AVG, null, (_k, r) => {
	const n = int(r, 3, 4);
	for (;;) {
		const nums = Array.from({ length: n }, () => int(r, 1, 20));
		if (sum(nums) % n === 0) return nums;
	}
}, (_k, nums) => {
	if (!isInt(nums.length, 3, 4) || !inRange(nums) || sum(nums) % nums.length !== 0 || new Set(nums).size === 1) return null;
	const total = sum(nums);
	const n = nums.length;
	return about$1("Mean", nums, total / n, {
		"gave the total, not divided": total,
		"divided by one too many": total / (n + 1),
		"divided by one too few": total / (n - 1),
		"gave the middle number": sorted(nums)[Math.floor(n / 2)],
		"gave the biggest number": Math.max(...nums),
		"gave the range": Math.max(...nums) - Math.min(...nums)
	});
});
/** n/d in simplest form. */
var simple$1 = (n, d) => {
	const g = gcd$2(n, d);
	return frac(n / g, d / g);
};
/** Fraction labels worth showing as a wrong choice: more than none and less than all. Anything else is left out. */
var fractions = (named) => {
	const out = {};
	for (const [name, [n, d]] of Object.entries(named)) if (n > 0 && d > 0 && n < d) out[name] = simple$1(n, d);
	return out;
};
var COLOURS$1 = [
	["red", "blue"],
	["green", "yellow"],
	["black", "white"],
	["pink", "orange"]
];
/** "A bag has 3 red and 5 blue counters. Chance of red = ?" (tap 3/8). */
var bag = oneKey("prob:bag", "Chance of a colour from a bag (3 red, 5 blue: chance of red)", PROB, 6, (_k, r) => [
	int(r, 1, 7),
	int(r, 1, 7),
	int(r, 0, COLOURS$1.length - 1),
	int(r, 0, 1),
	...rollPick(r)
], (_k, [a, b, pair, which, slot, salt]) => {
	if (!isInt(a, 1, 7) || !isInt(b, 1, 7) || !isInt(pair, 0, COLOURS$1.length - 1) || !isInt(which, 0, 1) || !goodPick(slot, salt)) return null;
	const total = a + b;
	if (a === b || total > 10) return null;
	const [first, second] = COLOURS$1[pair];
	const want = which === 0 ? a : b;
	const other = which === 0 ? b : a;
	if (gcd$2(want, total) !== 1) return null;
	const colour = which === 0 ? first : second;
	const right = frac(want, total);
	const made = pick({
		parts: [
			`Chance of ${colour}`,
			"=",
			"?"
		],
		spoken: `A bag has ${a} ${first} and ${b} ${second} counters. You take one without looking. What is the chance of ${colour}?`,
		fact: `The chance of ${colour} is ${right}`
	}, right, fractions({
		"put it over the other colour": [want, other],
		"gave the other colour": [other, total],
		"one over the counters": [1, total],
		"one over the colour": [1, want],
		"the other colour over this one": [other, want]
	}), {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: `A bag has ${a} ${first} and ${b} ${second} counters. Take one without looking.`
	} : null;
});
var DICE_KINDS = [
	"not",
	"more than",
	"less than"
];
/** "A fair dice is rolled. Chance of not a 6 = ?" (tap 5/6). */
var dice = oneKey("prob:dice", "Chance on a dice (not a 6, more than 3)", PROB, 4, (_k, r) => {
	const kind = int(r, 0, 2);
	return [
		kind,
		kind === 0 ? int(r, 1, 6) : kind === 1 ? int(r, 2, 4) : int(r, 3, 5),
		...rollPick(r)
	];
}, (_k, [kind, n, slot, salt]) => {
	if (!isInt(kind, 0, 2) || !goodPick(slot, salt)) return null;
	if (!(kind === 0 ? isInt(n, 1, 6) : kind === 1 ? isInt(n, 2, 4) : isInt(n, 3, 5))) return null;
	const k = kind === 0 ? 5 : kind === 1 ? 6 - n : n - 1;
	const word = DICE_KINDS[kind];
	const phrase = kind === 0 ? `not rolling a ${n}` : `rolling ${word} ${n}`;
	const right = simple$1(k, 6);
	const named = kind === 0 ? {
		"gave the chance of the number": [1, 6],
		"put it over the five others": [1, 5],
		"gave the number over six": [n, 6],
		"took away two faces": [4, 6]
	} : {
		"counted the other side": [6 - k, 6],
		"counted the number itself": [k + 1, 6],
		"left one face out": [k - 1, 6],
		"put it over five": [k, 5],
		"gave one face": [1, 6]
	};
	const made = pick({
		parts: [
			`Chance of ${kind === 0 ? `not a ${n}` : `${word} ${n}`}`,
			"=",
			"?"
		],
		spoken: `A fair dice is rolled. What is the chance of ${phrase}?`,
		fact: `The chance of ${phrase} is ${right}`
	}, right, fractions(named), {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "A fair dice is rolled."
	} : null;
});
var EVENTS$1 = [
	["rain", "no rain"],
	["a win", "no win"],
	["being late", "not being late"],
	["a goal", "no goal"]
];
/** "The chance of rain is 0.3. Chance of no rain = ?" (type 0.7). */
var not = oneKey("prob:not", "Chance it does not happen (chance of rain 0.3, chance of no rain)", PROB, 2, (_k, r) => [int(r, 1, 9), int(r, 0, EVENTS$1.length - 1)], (_k, [tenths, event]) => {
	if (!isInt(tenths, 1, 9) || tenths === 5 || !isInt(event, 0, EVENTS$1.length - 1)) return null;
	const [yes, no] = EVENTS$1[event];
	const p = tenths / 10;
	const answer = (10 - tenths) / 10;
	return withMistakes({
		parts: [
			`Chance of ${no}`,
			"=",
			"?"
		],
		spoken: `The chance of ${yes} is ${say$1(p)}. What is the chance of ${no}?`,
		answer,
		input: "decimal",
		prompt: `The chance of ${yes} is ${show$3(p)}`
	}, {
		"gave the same chance": p,
		"added it to one": 1 + p,
		"took the tenths from ten": 10 - tenths,
		"one tenth too many": answer + .1,
		"one tenth too few": answer - .1
	});
});
/** [top, bottom] pairs whose "top in bottom" is a whole percent, kept easy. */
var IN = [
	[1, 4],
	[3, 4],
	[1, 5],
	[2, 5],
	[3, 5],
	[4, 5],
	[1, 10],
	[3, 10],
	[7, 10],
	[9, 10]
];
/** "1 in 4 = ?%" (type 25). */
var percent = oneKey("prob:percent", "A chance as a percent (1 in 4 is what percent)", PROB, 2, (_k, r) => pickOne(r, IN), (_k, [a, d]) => {
	if (!IN.some(([x, y]) => x === a && y === d)) return null;
	const answer = a * 100 / d;
	return withMistakes({
		parts: [
			`${a} in ${d}`,
			"=",
			"?",
			"%"
		],
		spoken: `${a} in ${d} is what percent?`,
		answer
	}, {
		"gave the bottom number": d,
		"gave the top number": a,
		"divided 100 by the top": 100 / a,
		"multiplied the two": a * d,
		"doubled it": answer * 2,
		"halved it": answer / 2
	});
});
var DATA_FAMILIES = Object.fromEntries([
	mode,
	range$5,
	median,
	mean,
	bag,
	dice,
	not,
	percent
].map((f) => [f.keys[0], f]));
var DATA_SKILL_KEYS = {
	averages: [
		"avg:mode",
		"avg:range",
		"avg:median",
		"avg:mean"
	],
	probability: [
		"prob:bag",
		"prob:dice",
		"prob:not",
		"prob:percent"
	]
};
/** The two-step types: sort first, or add then divide. They get 12 s to count as quick. */
var DATA_SLOW_KEYS = ["avg:median", "avg:mean"];
/** One row per skill, in ladder order (`tiny` is the 20-character name for tight places). */
var DATA_LADDER = [{
	id: "averages",
	label: "Mean, median, mode and range",
	tiny: "Averages",
	stage: "data-chance",
	year: 7,
	tags: AVG
}, {
	id: "probability",
	label: "Chance as a fraction, decimal or percent",
	tiny: "Chance",
	stage: "data-chance",
	year: 7,
	tags: PROB
}];
//#endregion
//#region shared/maths/skillPacks/powerSkills.ts
/**
* Powers, primes and factors, Year 7 and 8 (docs/plans/ladder-7-8/PLAN.md section 3b, card Y4).
*
* Quick recall only: one number to type or one of four choices to tap. Powers and roots are written with Unicode
* superscripts (10⁴, 2³, 10⁻²). A blank power can't be a superscript, so those questions show "10 000 = 10ⁿ. What is n?" above the sum and ask n = ?.
*
* Types:
*   powers-10     (Y7) pow:ten  pow:zeros  pow:times  pow:same
*   exponents     (Y7) exp:value  exp:repeat  exp:plus
*   primes        (Y7) prime:which  prime:not
*   divisibility  (Y7) divis:by
*   hcf-lcm       (Y7) hcf:of  hcf:lcm
*   prime-factors (Y8) pf:mult  pf:power  pf:which
*   neg-powers    (Y8) negpow:dec  negpow:exp
*/
var Y7_POW = [
	"MS.Y7.NUM.NSO.P1",
	"MS.Y7.NUM.NSO.P23",
	"MS.Y7.NUM.NSO.P3"
];
var Y7_PRIME = ["MS.Y7.NUM.NSO.P6"];
var Y7_FACT = ["MS.Y7.NUM.NSO.P5", "MS.Y7.NUM.NSO.P7"];
var Y8$2 = ["MS.Y8.NUM.NSO.P7", "MS.Y8.NUM.NSO.P3"];
var SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** 4 → "⁴", -2 → "⁻²". */
var sup = (n) => (n < 0 ? "⁻" : "") + [...String(Math.abs(n))].map((d) => SUP[Number(d)]).join("");
/** pw(10, 4) → "10⁴"; a power of 1 is just the base. */
var pw = (base, e) => e === 1 ? String(base) : `${base}${sup(e)}`;
/** 10000 → "10 000" (NZ style for 5 or more digits, like the rest of the ladder). */
var spaced = (n) => n >= 1e4 ? String(n).replace(/\B(?=(\d{3})+$)/g, " ") : String(n);
var gcd$1 = (a, b) => b === 0 ? a : gcd$1(b, a % b);
var lcm = (a, b) => a / gcd$1(a, b) * b;
var isPrime = (n) => {
	if (n < 2) return false;
	for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
	return true;
};
var smallestFactor$1 = (n) => {
	for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
	return n;
};
/** The two pick numbers every pick family here ends with. */
var withPick$3 = (random, ...params) => [...params, ...rollPick(random)];
var pickOf = (random, items) => items[int(random, 0, items.length - 1)];
/** A pick question with its prompt and fact filled in. */
function choose(parts, prompt, spoken, right, named, slot, salt, fact) {
	const made = pick({
		parts,
		spoken,
		fact
	}, right, named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt
	} : null;
}
/** "10⁴ = ?" (typed). */
var powTen = oneKey("pow:ten", "A power of ten written out (10⁴ = 10 000)", Y7_POW, 1, (_k, r) => [int(r, 2, 6)], (_k, [n]) => {
	if (!isInt(n, 2, 6)) return null;
	const parts = [
		pw(10, n),
		"=",
		"?"
	];
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer: 10 ** n
	}, {
		"wrote n × 10": n * 10,
		"one zero too many": 10 ** (n + 1),
		"one zero too few": 10 ** (n - 1),
		"added n to 10": 10 + n,
		"wrote n": n
	});
});
/** "10 000 = 10ⁿ, n = ?" (typed): the number of zeros. */
var powZeros = oneKey("pow:zeros", "Which power of ten a number is (10 000 = 10ⁿ)", Y7_POW, 1, (_k, r) => [int(r, 2, 6)], (_k, [n]) => {
	if (!isInt(n, 2, 6)) return null;
	const v = spaced(10 ** n);
	return withMistakes({
		parts: [
			"n",
			"=",
			"?"
		],
		prompt: `${v} = 10ⁿ. What is n?`,
		spoken: `${v} equals 10 to the power of n. What is n?`,
		answer: n
	}, {
		"counted the digits": n + 1,
		"one zero too few": n - 1,
		"times 10": n * 10,
		"two too many": n + 2
	});
});
/** "3 × 10³ = ?" (typed). */
var powTimes = oneKey("pow:times", "A number times a power of ten (3 × 10³)", Y7_POW, 2, (_k, r) => [int(r, 2, 9), int(r, 2, 4)], (_k, [a, n]) => {
	if (!isInt(a, 2, 9) || !isInt(n, 2, 4)) return null;
	const parts = [
		String(a),
		"×",
		pw(10, n),
		"=",
		"?"
	];
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer: a * 10 ** n
	}, {
		"left out the number": 10 ** n,
		"one zero too many": a * 10 ** (n + 1),
		"one zero too few": a * 10 ** (n - 1),
		"multiplied the two numbers": a * n
	});
});
/** "Which power of 10 is 10 000?" (tap 10⁴). */
var powSame = oneKey("pow:same", "Which power of ten a number is (tap 10⁴)", Y7_POW, 3, (_k, r) => withPick$3(r, int(r, 2, 6)), (_k, [n, slot, salt]) => {
	if (!isInt(n, 2, 6) || !goodPick(slot, salt)) return null;
	const v = spaced(10 ** n);
	return choose([
		v,
		"=",
		"?"
	], "Which power of 10 is it?", `Which power of 10 is ${v}?`, pw(10, n), {
		"counted the digits": pw(10, n + 1),
		"one zero too few": pw(10, n - 1),
		"two zeros too many": pw(10, n + 2),
		"two zeros too few": n > 2 ? pw(10, n - 2) : pw(10, n + 3)
	}, slot, salt, `${v} = ${pw(10, n)}`);
});
/** "2⁵ = ?" (typed, answer 256 or less). */
var expValue = oneKey("exp:value", "Working out a small power (2⁵, 3³, 5²)", Y7_POW, 2, (_k, r) => [int(r, 2, 12), int(r, 2, 8)], (_k, [b, e]) => {
	if (!isInt(b, 2, 12) || !isInt(e, 2, 8) || b ** e > 256) return null;
	const parts = [
		pw(b, e),
		"=",
		"?"
	];
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer: b ** e
	}, {
		"multiplied the base by the power": b * e,
		"one power too many": b ** (e + 1),
		"one power too few": b ** (e - 1),
		"added the base and the power": b + e
	});
});
/** "5 × 5 × 5 = ?" (tap 5³). */
var expRepeat = oneKey("exp:repeat", "Repeated multiplying as a power (5 × 5 × 5 = 5³)", Y7_POW, 4, (_k, r) => withPick$3(r, int(r, 2, 9), int(r, 2, 4)), (_k, [b, e, slot, salt]) => {
	if (!isInt(b, 2, 9) || !isInt(e, 2, 4) || !goodPick(slot, salt)) return null;
	const product = Array(e).fill(b).join(" × ");
	const named = {
		"one power too many": pw(b, e + 1),
		"one power too few": pw(b, e - 1)
	};
	if (e ** b !== b ** e) named["swapped the base and the power"] = pw(e, b);
	if (b * e !== b ** e) named["multiplied the base by the count"] = String(b * e);
	return choose([
		product,
		"=",
		"?"
	], "Which is the same?", `Which is the same as ${product.replace(/×/g, "times")}?`, pw(b, e), named, slot, salt, `${product} = ${pw(b, e)}`);
});
/** "6² + 1 = ?" (typed, two steps). */
var expPlus = oneKey("exp:plus", "A power plus or take away a small number (6² + 1)", Y7_POW, 4, (_k, r) => [
	int(r, 2, 10),
	int(r, 2, 3),
	int(r, 1, 9),
	int(r, 0, 1)
], (_k, [b, e, c, minus]) => {
	if (!isInt(b, 2, 10) || !isInt(e, 2, 3) || !isInt(c, 1, 9) || !isInt(minus, 0, 1) || b ** e > 100 || minus === 1 && b ** e <= c) return null;
	const sign = minus ? -1 : 1;
	const parts = [
		pw(b, e),
		minus ? "−" : "+",
		String(c),
		"=",
		"?"
	];
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer: b ** e + sign * c
	}, {
		"forgot the power": b + sign * c,
		"multiplied the base by the power": b * e + sign * c,
		"did the sum first": (b + sign * c) ** e,
		"ignored the last number": b ** e,
		"went the other way": b ** e - sign * c
	});
});
/** Primes a pupil should know to 100, and odd composites that look prime. */
var PRIMES = [
	11,
	13,
	17,
	19,
	23,
	29,
	31,
	37,
	41,
	43,
	47,
	53,
	59,
	61,
	67,
	71,
	73,
	79,
	83,
	89,
	97
];
var LOOKS_PRIME = [
	21,
	27,
	33,
	39,
	49,
	51,
	55,
	57,
	63,
	65,
	69,
	77,
	81,
	85,
	87,
	91,
	93,
	95
];
var oddButFactors = (n) => `${n} is odd but ${smallestFactor$1(n)} × ${n / smallestFactor$1(n)}`;
/** "Which is prime?" (tap the prime among three odd composites). */
var primeWhich = oneKey("prime:which", "Which number is prime (49, 53, 57, 63)", Y7_PRIME, 6, (_k, r) => {
	const cs = /* @__PURE__ */ new Set();
	while (cs.size < 3) cs.add(pickOf(r, LOOKS_PRIME));
	return withPick$3(r, pickOf(r, PRIMES), ...cs);
}, (_k, [p, c1, c2, c3, slot, salt]) => {
	const cs = [
		c1,
		c2,
		c3
	];
	if (!PRIMES.includes(p) || !cs.every((c) => LOOKS_PRIME.includes(c)) || new Set(cs).size !== 3 || !goodPick(slot, salt)) return null;
	const named = Object.fromEntries(cs.map((c) => [oddButFactors(c), String(c)]));
	return choose([
		"Prime number",
		"=",
		"?"
	], "Which is prime?", "Which of these numbers is prime?", String(p), named, slot, salt, `${p} is prime`);
});
/** "Which is NOT prime?" (tap the odd composite among three primes). */
var primeNot = oneKey("prime:not", "Which number is not prime (53, 59, 61, 51)", Y7_PRIME, 6, (_k, r) => {
	const ps = /* @__PURE__ */ new Set();
	while (ps.size < 3) ps.add(pickOf(r, PRIMES));
	return withPick$3(r, pickOf(r, LOOKS_PRIME), ...ps);
}, (_k, [c, p1, p2, p3, slot, salt]) => {
	const ps = [
		p1,
		p2,
		p3
	];
	if (!LOOKS_PRIME.includes(c) || !ps.every((p) => PRIMES.includes(p)) || new Set(ps).size !== 3 || !goodPick(slot, salt)) return null;
	const named = Object.fromEntries(ps.map((p) => [`picked ${p}, which is prime`, String(p)]));
	return choose([
		"Not prime",
		"=",
		"?"
	], "Which is NOT prime?", "Which of these numbers is not prime?", String(c), named, slot, salt, `${oddButFactors(c)}, so ${c} is not prime`);
});
var DIVISORS = [
	3,
	4,
	6,
	8,
	9
];
/** The slips for "which is divisible by d?", from a true multiple `m`. `t` makes the "ends in d" number (10t + d). */
function divisibleSlips(d, m, t) {
	const ends = 10 * t + d;
	const slips = d === 3 ? {
		"digit sum one too many": m + 1,
		"digit sum one too few": m - 1,
		"ends in 3": ends,
		"digit sum two too many": m + 2
	} : d === 4 ? {
		"even but not a multiple of 4": m + 2,
		"even but not a multiple of 4 (below)": m - 2,
		"ends in 4": ends,
		"one more than a multiple of 4": m + 1
	} : d === 6 ? {
		"divisible by 3 only": m + 3,
		"divisible by 3 only (below)": m - 3,
		"divisible by 2 only": m + 2,
		"ends in 6": ends
	} : d === 8 ? {
		"divisible by 4 only": m + 4,
		"divisible by 4 only (below)": m - 4,
		"even but not a multiple of 8": m + 2,
		"ends in 8": ends
	} : {
		"divisible by 3 only": m + 3,
		"divisible by 3 only (below)": m - 3,
		"digit sum 8": m - 1,
		"ends in 9": ends
	};
	return Object.fromEntries(Object.entries(slips).filter(([, n]) => n > 0 && n % d !== 0));
}
/** "Which is divisible by 9?" (tap the multiple). */
var divBy = oneKey("divis:by", "Which number is divisible by 3, 4, 6, 8 or 9", Y7_FACT, 5, (_k, r) => {
	const d = pickOf(r, DIVISORS);
	return withPick$3(r, d, int(r, Math.ceil(24 / d), Math.floor(198 / d)), int(r, 1, 19));
}, (_k, [d, k, t, slot, salt]) => {
	if (!DIVISORS.includes(d) || !isInt(k, 1, 66) || !isInt(t, 1, 19) || !goodPick(slot, salt)) return null;
	const m = d * k;
	if (m < 24 || m > 198) return null;
	const named = Object.fromEntries(Object.entries(divisibleSlips(d, m, t)).map(([name, n]) => [name, String(n)]));
	return choose([
		`Divisible by ${d}`,
		"=",
		"?"
	], `Which is divisible by ${d}?`, `Which of these numbers is divisible by ${d}?`, String(m), named, slot, salt, `${m} is divisible by ${d}`);
});
/** "HCF of 24 and 36 = ?" (typed). */
var hcfOf = oneKey("hcf:of", "Highest common factor of two numbers to 60 (24 and 36)", Y7_FACT, 2, (_k, r) => {
	const a = int(r, 6, 48);
	return [a, int(r, a + 2, 60)];
}, (_k, [a, b]) => {
	if (!isInt(a, 6, 48) || !isInt(b, a + 2, 60)) return null;
	const g = gcd$1(a, b);
	if (g < 2 || g >= a) return null;
	const parts = [
		`HCF of ${a} and ${b}`,
		"=",
		"?"
	];
	const sp = smallestFactor$1(g);
	return withMistakes({
		parts,
		spoken: `What is the highest common factor of ${a} and ${b}?`,
		answer: g
	}, {
		"gave the LCM": lcm(a, b),
		"gave the smaller number": a,
		"gave the difference": b - a,
		"gave 1": 1,
		"a common factor, not the highest": sp < g ? g / sp : NaN
	});
});
/** "LCM of 4 and 6 = ?" (typed). */
var hcfLcm = oneKey("hcf:lcm", "Least common multiple of two numbers to 12 (4 and 6)", Y7_FACT, 2, (_k, r) => {
	const a = int(r, 2, 11);
	return [a, int(r, a + 1, 12)];
}, (_k, [a, b]) => {
	if (!isInt(a, 2, 11) || !isInt(b, a + 1, 12) || b % a === 0) return null;
	return withMistakes({
		parts: [
			`LCM of ${a} and ${b}`,
			"=",
			"?"
		],
		spoken: `What is the least common multiple of ${a} and ${b}?`,
		answer: lcm(a, b)
	}, {
		"multiplied them": a * b,
		"gave the HCF": gcd$1(a, b),
		"added them": a + b,
		"gave the bigger number": b,
		"doubled the bigger number": 2 * b
	});
});
var PF_PRIMES = [
	2,
	3,
	5,
	7
];
/** "2³ × 3 = ?" (typed, two steps). */
var pfMult = oneKey("pf:mult", "Prime factors with powers, multiplied out (2³ × 3)", Y8$2, 4, (_k, r) => {
	const p = pickOf(r, PF_PRIMES.slice(0, 3));
	return [
		p,
		int(r, 2, 3),
		pickOf(r, PF_PRIMES.filter((q) => q > p)),
		int(r, 1, 2)
	];
}, (_k, [p, e, q, f]) => {
	if (!PF_PRIMES.includes(p) || !PF_PRIMES.includes(q) || q <= p || !isInt(e, 2, 3) || !isInt(f, 1, 2)) return null;
	const answer = p ** e * q ** f;
	if (answer > 300) return null;
	const parts = [
		pw(p, e),
		"×",
		pw(q, f),
		"=",
		"?"
	];
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer
	}, {
		"multiplied the base by the power": p * e * q ** f,
		"added the two": p ** e + q ** f,
		"one power too many": p ** (e + 1) * q ** f,
		"one power too few": p ** (e - 1) * q ** f,
		"multiplied the bases": p * q
	});
});
/** "36 = 2² × 3ⁿ, n = ?" (typed, two steps). */
var pfPower = oneKey("pf:power", "A missing power in prime factors (36 = 2² × 3ⁿ)", Y8$2, 4, (_k, r) => {
	const p = pickOf(r, PF_PRIMES.slice(0, 2));
	return [
		p,
		int(r, 2, 3),
		pickOf(r, PF_PRIMES.filter((q) => q > p)),
		int(r, 2, 3)
	];
}, (_k, [p, e, q, f]) => {
	if (!PF_PRIMES.includes(p) || !PF_PRIMES.includes(q) || q <= p || !isInt(e, 2, 3) || !isInt(f, 2, 3)) return null;
	const v = p ** e * q ** f;
	if (v > 200) return null;
	return withMistakes({
		parts: [
			"n",
			"=",
			"?"
		],
		prompt: `${v} = ${pw(p, e)} × ${q}ⁿ. What is n?`,
		spoken: `${v} equals ${p} to the power of ${e} times ${q} to the power of n. What is n?`,
		answer: f
	}, {
		"added the powers": e + f,
		"one too many": f + 1,
		"one too few": f - 1,
		"gave the other prime": q,
		"gave the first power": e
	});
});
/** Numbers whose prime factors are quick to find. */
var PF_NUMBERS = [
	12,
	18,
	20,
	24,
	28,
	30,
	36,
	40,
	45,
	48,
	50,
	60,
	63,
	72,
	75,
	90,
	100
];
/** n as [prime, power] pairs, smallest prime first. */
function primeFactors(n) {
	const out = [];
	let rest = n;
	for (let p = 2; rest > 1; p++) {
		let e = 0;
		while (rest % p === 0) {
			rest /= p;
			e++;
		}
		if (e) out.push([p, e]);
	}
	return out;
}
var asPrimes = (fs) => fs.filter(([, e]) => e > 0).map(([p, e]) => pw(p, e)).join(" × ");
/** "Which is 60 as primes?" (tap 2² × 3 × 5). */
var pfWhich = oneKey("pf:which", "A number written with prime factors (60 = 2² × 3 × 5)", Y8$2, 3, (_k, r) => withPick$3(r, pickOf(r, PF_NUMBERS)), (_k, [n, slot, salt]) => {
	if (!PF_NUMBERS.includes(n) || !goodPick(slot, salt)) return null;
	const fs = primeFactors(n);
	const bump = (i, by) => fs.map(([p, e], j) => [p, j === i ? e + by : e]);
	const last = fs.length - 1;
	const named = {
		"left out a prime": asPrimes(bump(0, -1)),
		"left out a prime (the last)": asPrimes(bump(last, -1)),
		"one prime too many": asPrimes(bump(0, 1)),
		"one prime too many (the last)": asPrimes(bump(last, 1))
	};
	const [p0, e0] = fs[0];
	if (e0 >= 2) named["wrote a square number, not a prime"] = [String(p0 ** e0), ...fs.slice(1).map(([p, e]) => pw(p, e))].join(" × ");
	if (n / p0 > 3 && !isPrime(n / p0)) named["stopped before all primes"] = `${p0} × ${n / p0}`;
	return choose([
		"" + n,
		"=",
		"?"
	], `Which is ${n} as primes?`, `Which of these is ${n} written as a product of prime numbers?`, asPrimes(fs), named, slot, salt, `${n} = ${asPrimes(fs)}`);
});
/** 3 → "0.001". */
var tenth$1 = (n) => n <= 0 ? String(10 ** -n) : `0.${"0".repeat(n - 1)}1`;
/** "10⁻² = ?" (tap 0.01). */
var negDec = oneKey("negpow:dec", "A negative power of ten as a decimal (10⁻² = 0.01)", Y8$2, 3, (_k, r) => withPick$3(r, int(r, 2, 4)), (_k, [n, slot, salt]) => {
	if (!isInt(n, 2, 4) || !goodPick(slot, salt)) return null;
	return choose([
		pw(10, -n),
		"=",
		"?"
	], "Write it as a decimal.", `${pw(10, -n).replace(/⁻.*/, "")} to the power of negative ${n} equals what?`, tenth$1(n), {
		"one place too few": tenth$1(n - 1),
		"one place too many": tenth$1(n + 1),
		"went big instead of small": String(10 ** n),
		"wrote n tenths": `0.${n}`
	}, slot, salt, `${pw(10, -n)} = ${tenth$1(n)}`);
});
/** "0.001 = ?" (tap 10⁻³). */
var negExp = oneKey("negpow:exp", "A decimal as a negative power of ten (0.001 = 10⁻³)", Y8$2, 3, (_k, r) => withPick$3(r, int(r, 2, 4)), (_k, [n, slot, salt]) => {
	if (!isInt(n, 2, 4) || !goodPick(slot, salt)) return null;
	return choose([
		tenth$1(n),
		"=",
		"?"
	], "Write it as a power of 10.", `0 point ${"0 ".repeat(n - 1)}1 equals 10 to the power of what?`, pw(10, -n), {
		"forgot the minus": pw(10, n),
		"one too few": pw(10, -(n - 1)),
		"one too far": pw(10, -(n + 1)),
		"two too far": pw(10, -(n + 2))
	}, slot, salt, `${tenth$1(n)} = ${pw(10, -n)}`);
});
var POWER_FAMILIES = Object.fromEntries([
	powTen,
	powZeros,
	powTimes,
	powSame,
	expValue,
	expRepeat,
	expPlus,
	primeWhich,
	primeNot,
	divBy,
	hcfOf,
	hcfLcm,
	pfMult,
	pfPower,
	pfWhich,
	negDec,
	negExp
].map((f) => [f.keys[0], f]));
var POWER_SKILL_KEYS = {
	"powers-10": [
		"pow:ten",
		"pow:zeros",
		"pow:times",
		"pow:same"
	],
	exponents: [
		"exp:value",
		"exp:repeat",
		"exp:plus"
	],
	primes: ["prime:which", "prime:not"],
	divisibility: ["divis:by"],
	"hcf-lcm": ["hcf:of", "hcf:lcm"],
	"prime-factors": [
		"pf:mult",
		"pf:power",
		"pf:which"
	],
	"neg-powers": ["negpow:dec", "negpow:exp"]
};
/** The two-step types: 12 seconds counts as quick (slow.ts). */
var POWER_SLOW_KEYS = [
	"exp:plus",
	"hcf:of",
	"hcf:lcm",
	"pf:mult",
	"pf:power",
	"pf:which"
];
var POWER_LADDER = [
	{
		id: "powers-10",
		label: "Powers of ten",
		tiny: "Powers of ten",
		stage: "place-value",
		year: 7,
		tags: ["MS.Y7.NUM.NSO.P1", "MS.Y7.NUM.NSO.P23"]
	},
	{
		id: "exponents",
		label: "Exponents (2⁵, 3³)",
		tiny: "Exponents",
		stage: "place-value",
		year: 7,
		tags: ["MS.Y7.NUM.NSO.P3"]
	},
	{
		id: "primes",
		label: "Prime numbers to 100",
		tiny: "Prime numbers",
		stage: "place-value",
		year: 7,
		tags: Y7_PRIME
	},
	{
		id: "divisibility",
		label: "Divisibility rules",
		tiny: "Divisibility rules",
		stage: "place-value",
		year: 7,
		tags: ["MS.Y7.NUM.NSO.P5"]
	},
	{
		id: "hcf-lcm",
		label: "Highest common factor and least common multiple",
		tiny: "HCF and LCM",
		stage: "place-value",
		year: 7,
		tags: ["MS.Y7.NUM.NSO.P7"]
	},
	{
		id: "prime-factors",
		label: "Prime factors with powers",
		tiny: "Prime factors",
		stage: "place-value",
		year: 8,
		tags: ["MS.Y8.NUM.NSO.P7"]
	},
	{
		id: "neg-powers",
		label: "Negative powers of ten",
		tiny: "Negative powers",
		stage: "place-value",
		year: 8,
		tags: ["MS.Y8.NUM.NSO.P3"]
	}
];
//#endregion
//#region shared/maths/skillPacks/integerSkills.ts
/**
* Negative numbers, Year 7 and 8 (docs/plans/ladder-7-8/PLAN.md, card Y3).
*
* James, 24 Nov 2026: a negative answer is always four choices to tap, never typed (no minus key). So a question whose answer
* is below zero is a pick question (`signed` below); one whose answer is zero or more is typed as usual. Every question rolls
* its pick numbers (slot, salt) either way, so a family always takes the same count of numbers.
*
* Numbers below zero are written with the minus sign "−" (U+2212) stuck to the digits: −4. Small numbers only (to 20): this
* is recall on a number line, not working out.
*
* Types:
*   int-compare   (Y7) int:smallest  int:inverse  int:inverse-pick
*   int-add-sub   (Y7) int:up  int:down  int:neg-minus  int:temp-up  int:temp-down
*   int-negatives (Y8) int:add-neg  int:sub-neg  int:compare-dec
*/
var Y7$1 = ["MS.Y7.NUM.NSO.P9", "MS.Y7.NUM.NSO.P10"];
var Y7_OPS = ["MS.Y7.NUM.NSO.P11", "MS.Y7.NUM.NSO.P12"];
var Y8$1 = ["MS.Y8.NUM.NSO.P10", "MS.Y8.NUM.NSO.P9"];
/** −4, 0, 7: how a whole or decimal number is shown, with the real minus sign. */
var signedText = (n) => n < 0 ? `−${String(Math.round(-n * 100) / 100)}` : String(Math.round(n * 100) / 100);
/**
* The question as a typed one when the answer is zero or more, or as four choices to tap when it is below zero. `named` maps
* each named mistake to the number it gives; a typed question keeps the mistakes that are zero or more (the pad has no minus),
* a pick question shows them as labels.
*/
function signed$1(base, answer, named, slot, salt) {
	const spoken = base.spoken ?? talk(base.parts);
	if (answer >= 0) return withMistakes({
		parts: base.parts,
		spoken,
		answer,
		...base.prompt ? { prompt: base.prompt } : {}
	}, named);
	const labels = {};
	for (const [name, n] of Object.entries(named)) if (Number.isFinite(n) && n !== answer) labels[name] = signedText(n);
	const filled = base.parts.map((p) => p.replace("?", signedText(answer))).join(" ");
	const made = pick({
		parts: base.parts,
		spoken,
		fact: filled
	}, signedText(answer), labels, {
		slot,
		salt
	});
	return made && base.prompt ? {
		...made,
		prompt: base.prompt
	} : made;
}
/** The two pick numbers every family here ends with. */
var withPick$2 = (random, ...params) => [...params, ...rollPick(random)];
/** "Which is the smallest?" from four numbers, at least two of them below zero. */
var smallest = oneKey("int:smallest", "The smallest of four numbers, some below zero", Y7$1, 6, (_k, r) => {
	const set = /* @__PURE__ */ new Set();
	while (set.size < 4) set.add(set.size < 2 ? -int(r, 1, 12) : int(r, -12, 12));
	return [...set, ...rollPick(r)];
}, (_k, params) => {
	const nums = params.slice(0, 4);
	const [slot, salt] = params.slice(4);
	if (!nums.every((n) => isInt(n, -12, 12)) || new Set(nums).size !== 4 || nums.filter((n) => n < 0).length < 2) return null;
	if (!goodPick(slot, salt)) return null;
	const answer = Math.min(...nums);
	const others = nums.filter((n) => n !== answer);
	const nearest = [...others].sort((x, y) => Math.abs(x) - Math.abs(y) || x - y)[0];
	const namedLabels = {};
	for (const n of others) {
		const why = n === Math.max(...nums) ? "picked the biggest" : n === nearest ? "picked the one nearest zero" : n < 0 ? "picked a number below zero nearer zero" : "ignored the minus signs";
		namedLabels[why in namedLabels ? `${why} (again)` : why] = signedText(n);
	}
	const parts = [
		"Smallest",
		"=",
		"?"
	];
	const choices = others.map(signedText);
	choices.splice(slot, 0, signedText(answer));
	return {
		parts,
		prompt: `Which is the smallest? ${nums.map(signedText).join(", ")}`,
		spoken: `Which is the smallest: ${nums.map((n) => n < 0 ? `negative ${-n}` : String(n)).join(", ")}?`,
		answer: slot,
		pick: choices,
		namedLabels,
		fact: `${signedText(answer)} is the smallest`
	};
});
/** "−7 + ? = 0": the additive inverse of a number below zero (typed, 7). */
var inverse = oneKey("int:inverse", "What adds to a negative number to make zero (−7 + ? = 0)", Y7$1, 1, (_k, r) => [int(r, 2, 20)], (_k, [n]) => {
	if (!isInt(n, 2, 20)) return null;
	const parts = [
		signedText(-n),
		"+",
		"?",
		"=",
		"0"
	];
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer: n
	}, {
		"gave zero": 0,
		"doubled it": 2 * n,
		"one more": n + 1,
		"one less": n - 1
	});
});
/** "9 + ? = 0": the additive inverse of a number above zero (tap −9). */
var inversePick = oneKey("int:inverse-pick", "What adds to a number to make zero (9 + ? = 0)", Y7$1, 3, (_k, r) => withPick$2(r, int(r, 2, 20)), (_k, [n, slot, salt]) => {
	if (!isInt(n, 2, 20)) return null;
	return signed$1({ parts: [
		String(n),
		"+",
		"?",
		"=",
		"0"
	] }, -n, {
		"forgot the minus": n,
		"gave zero": 0,
		"doubled it": -2 * n,
		"one too far": -(n + 1),
		"one short": -(n - 1)
	}, slot, salt);
});
/** "−4 + 9 = ?": up from below zero, ending at zero or above (typed). */
var up$1 = oneKey("int:up", "Adding up from below zero (−4 + 9)", Y7_OPS, 4, (_k, r) => {
	const a = int(r, 1, 12);
	return withPick$2(r, a, int(r, a, a + 12));
}, (_k, [a, b, slot, salt]) => {
	if (!isInt(a, 1, 12) || !isInt(b, a, a + 12)) return null;
	return signed$1({ parts: [
		signedText(-a),
		"+",
		String(b),
		"=",
		"?"
	] }, b - a, {
		"added both numbers": a + b,
		"one too many": b - a + 1,
		"one too few": b - a - 1,
		"went the wrong way": -a - b
	}, slot, salt);
});
/** "3 − 7 = ?": down past zero (tap −4). */
var down$1 = oneKey("int:down", "Taking away past zero (3 − 7)", Y7_OPS, 4, (_k, r) => {
	const a = int(r, 1, 10);
	return withPick$2(r, a, int(r, a + 1, a + 12));
}, (_k, [a, b, slot, salt]) => {
	if (!isInt(a, 1, 10) || !isInt(b, a + 1, a + 12)) return null;
	return signed$1({ parts: [
		String(a),
		"−",
		String(b),
		"=",
		"?"
	] }, a - b, {
		"forgot the minus": b - a,
		"added them": -(a + b),
		"stopped at zero": 0,
		"one too far": a - b - 1,
		"one short": a - b + 1
	}, slot, salt);
});
/** "−2 − 5 = ?": further below zero (tap −7). */
var negMinus = oneKey("int:neg-minus", "Taking away from a negative number (−2 − 5)", Y7_OPS, 4, (_k, r) => withPick$2(r, int(r, 1, 10), int(r, 1, 10)), (_k, [a, b, slot, salt]) => {
	if (!isInt(a, 1, 10) || !isInt(b, 1, 10)) return null;
	return signed$1({ parts: [
		signedText(-a),
		"−",
		String(b),
		"=",
		"?"
	] }, -a - b, {
		"forgot the minus": a + b,
		"went up instead": b - a,
		"took the smaller from the bigger": -Math.abs(a - b) || 1,
		"one too far": -a - b - 1,
		"one short": -a - b + 1
	}, slot, salt);
});
/** Temperature: "−3°C, warms up 8°": up from below zero (typed 5). */
var tempUp = oneKey("int:temp-up", "Temperature going up from below zero", Y7_OPS, 4, (_k, r) => {
	const a = int(r, 1, 10);
	return withPick$2(r, a, int(r, a, a + 10));
}, (_k, [a, b, slot, salt]) => {
	if (!isInt(a, 1, 10) || !isInt(b, a, a + 10)) return null;
	return signed$1({
		parts: [
			`${signedText(-a)}°`,
			"+",
			`${b}°`,
			"=",
			"?°"
		],
		spoken: `It is negative ${a} degrees and it warms up by ${b} degrees. What is the temperature now, in degrees?`,
		prompt: `It is ${signedText(-a)}°C. It warms up by ${b}°.`
	}, b - a, {
		"added both numbers": a + b,
		"one too many": b - a + 1,
		"one too few": b - a - 1,
		"went the wrong way": -a - b
	}, slot, salt);
});
/** Temperature: "4°C, drops 9°": down past zero (tap −5). */
var tempDown = oneKey("int:temp-down", "Temperature dropping below zero", Y7_OPS, 4, (_k, r) => {
	const a = int(r, 1, 10);
	return withPick$2(r, a, int(r, a + 1, a + 10));
}, (_k, [a, b, slot, salt]) => {
	if (!isInt(a, 1, 10) || !isInt(b, a + 1, a + 10)) return null;
	return signed$1({
		parts: [
			`${a}°`,
			"−",
			`${b}°`,
			"=",
			"?°"
		],
		spoken: `It is ${a} degrees and it drops by ${b} degrees. What is the temperature now, in degrees?`,
		prompt: `It is ${a}°C. It drops by ${b}°.`
	}, a - b, {
		"forgot the minus": b - a,
		"added them": -(a + b),
		"stopped at zero": 0,
		"one too far": a - b - 1,
		"one short": a - b + 1
	}, slot, salt);
});
/** "3 + −7 = ?" or "9 + −4 = ?": adding a negative is taking away. */
var addNeg = oneKey("int:add-neg", "Adding a negative number (3 + −7)", Y8$1, 4, (_k, r) => withPick$2(r, int(r, -10, 12), int(r, 1, 12)), (_k, [a, b, slot, salt]) => {
	if (!isInt(a, -10, 12) || !isInt(b, 1, 12) || a === 0) return null;
	const parts = [
		signedText(a),
		"+",
		signedText(-b),
		"=",
		"?"
	];
	const answer = a - b;
	return signed$1({ parts }, answer, {
		"added instead": a + b,
		"forgot the minus on the answer": -answer,
		"one too far": answer - 1,
		"one short": answer + 1
	}, slot, salt);
});
/** "5 − −2 = ?" or "−6 − −4 = ?": taking away a negative is adding. */
var subNeg = oneKey("int:sub-neg", "Taking away a negative number (5 − −2)", Y8$1, 4, (_k, r) => withPick$2(r, int(r, -10, 12), int(r, 1, 12)), (_k, [a, b, slot, salt]) => {
	if (!isInt(a, -10, 12) || !isInt(b, 1, 12) || a === 0) return null;
	const parts = [
		signedText(a),
		"−",
		signedText(-b),
		"=",
		"?"
	];
	const answer = a + b;
	if (answer === 0) return null;
	return signed$1({ parts }, answer, {
		"took away instead": a - b,
		"forgot the minus on the answer": -answer,
		"one too far": answer + 1,
		"one short": answer - 1
	}, slot, salt);
});
/** "Which is smaller?" with decimals below zero: −3.4 or −3 (four choices around one whole number). */
var compareDec = oneKey("int:compare-dec", "The smallest of four decimals below zero (−3.4, −3)", Y8$1, 3, (_k, r) => withPick$2(r, int(r, 1, 9)), (_k, [w, slot, salt]) => {
	if (!isInt(w, 1, 9) || !goodPick(slot, salt)) return null;
	const right = -(w + .5);
	const named = {
		"picked the whole number": signedText(-w),
		"picked the smallest digit after the point": signedText(-(w + .1)),
		"picked the one nearest zero": signedText(-(w - .5)),
		"ignored the minus sign": signedText(w + .5)
	};
	const made = pick({
		parts: [
			"Smallest",
			"=",
			"?"
		],
		spoken: `Which is the smallest of these numbers?`,
		fact: `${signedText(right)} is the smallest`
	}, signedText(right), named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which is the smallest?"
	} : null;
});
var INTEGER_FAMILIES = Object.fromEntries([
	smallest,
	inverse,
	inversePick,
	up$1,
	down$1,
	negMinus,
	tempUp,
	tempDown,
	addNeg,
	subNeg,
	compareDec
].map((f) => [f.keys[0], f]));
var INTEGER_SKILL_KEYS = {
	"int-compare": [
		"int:smallest",
		"int:inverse",
		"int:inverse-pick"
	],
	"int-add-sub": [
		"int:up",
		"int:down",
		"int:neg-minus",
		"int:temp-up",
		"int:temp-down"
	],
	"int-negatives": [
		"int:add-neg",
		"int:sub-neg",
		"int:compare-dec"
	]
};
var INTEGER_SLOW_KEYS = [];
var INTEGER_LADDER = [
	{
		id: "int-compare",
		label: "Negative numbers in order",
		tiny: "Negatives in order",
		stage: "integers",
		year: 7,
		tags: Y7$1
	},
	{
		id: "int-add-sub",
		label: "Adding and taking away across zero",
		tiny: "Across zero",
		stage: "integers",
		year: 7,
		tags: Y7_OPS
	},
	{
		id: "int-negatives",
		label: "Adding and taking away negatives",
		tiny: "Adding negatives",
		stage: "integers",
		year: 8,
		tags: Y8$1
	}
];
//#endregion
//#region shared/maths/skillPacks/algebraSkills.ts
/**
* Algebra, Year 7 and 8 (docs/plans/ladder-7-8/PLAN.md section 3d, card Y6).
*
* Fluency, not method: every question is one number to type or four choices to tap, from small numbers. A letter is a plain
* letter (x, t, a). A question that asks for an unknown shows the equation in the prompt ("If t + 7 = 12") and the sum under
* it is "t = ?", so the blank is always the thing to find. A negative answer is four choices to tap (no minus key), as in
* integerSkills.ts; one that is zero or more is typed.
*
* Types (key prefix `alg`):
*   substitute            (Y7) alg:sub-sq  alg:sub-area  alg:sub-lin*
*   equations-1           (Y7) alg:eq-add  alg:eq-mul  alg:eq-div  alg:eq-two*
*   like-terms            (Y7) alg:like-add  alg:like-sub
*   patterns-rule         (Y7) alg:pat-next  alg:pat-term*  alg:pat-rule
*   true-false-sentences  (Y7) alg:tf-whole*  alg:tf-dec*
*   equations-2           (Y8) alg:eq2-dec  alg:eq2-ineq  alg:eq2-two*
* (* = two steps, in ALGEBRA_SLOW_KEYS.)
*/
var Y7 = [
	"MS.Y7.ALG.ER.P3",
	"MS.Y7.ALG.ER.P1",
	"MS.Y7.ALG.ER.P5",
	"MS.Y7.ALG.ER.P8",
	"MS.Y7.ALG.ER.P2"
];
var Y8 = ["MS.Y8.ALG.ER.P1", "MS.Y8.ALG.ER.P2"];
/** The letters a question may use (a number from a roll picks one). */
var LETTERS = [
	"x",
	"t",
	"a",
	"n",
	"b",
	"p",
	"y",
	"s"
];
var letterOk = (i) => isInt(i, 0, LETTERS.length - 1);
var rollLetter = (r) => int(r, 0, LETTERS.length - 1);
/** "3x", or "x" for one of them. */
var coef = (c, v) => c === 1 ? v : `${c}${v}`;
var SIGN_WORDS = {
	"+": "plus",
	"−": "minus",
	"×": "times",
	"÷": "divided by",
	"=": "equals",
	"≥": "is at least",
	"≤": "is at most",
	"<": "is less than",
	">": "is more than"
};
/** An expression read aloud: "3x + 2" is "3 x plus 2", "−5" is "negative 5", "0.8" is "0 point 8", "a²" is "a squared". */
function sayAlg(text) {
	return text.replace(/−(?=\d)/g, "negative ").replace(/(\d+)\.(\d+)/g, (_, w, f) => `${w} point ${f.split("").join(" ")}`).replace(/²/g, " squared").replace(/(\d)([a-z])/g, "$1 $2").replace(/[+−×÷=≥≤<>]/g, (c) => ` ${SIGN_WORDS[c]} `).replace(/\s+/g, " ").trim();
}
/**
* Typed when the answer is zero or more, four choices to tap when it is below zero (as integerSkills.ts). A mistake that is
* not a whole number is dropped from a whole-number question, so a choice never looks like a different kind of answer.
*/
function signed(base, answer, named, slot, salt) {
	const keep = {};
	for (const [name, n] of Object.entries(named)) if (Number.isFinite(n) && (base.decimal || Number.isInteger(n))) keep[name] = Math.round(n * 100) / 100;
	const extra = base.prompt ? { prompt: base.prompt } : {};
	if (answer >= 0) return withMistakes({
		parts: base.parts,
		spoken: base.spoken,
		answer,
		...base.decimal ? { input: "decimal" } : {},
		...extra
	}, keep);
	const labels = {};
	for (const [name, n] of Object.entries(keep)) if (n !== answer) labels[name] = signedText(n);
	const fact = `${base.prompt ? `${base.prompt}, ` : ""}${base.parts.map((p) => p.replace("?", signedText(answer))).join(" ")}`;
	const made = pick({
		parts: base.parts,
		spoken: base.spoken,
		fact
	}, signedText(answer), labels, {
		slot,
		salt
	});
	return made ? {
		...made,
		...extra
	} : null;
}
var withPick$1 = (random, ...params) => [...params, ...rollPick(random)];
/** "a² when a = 6". */
var subSq = oneKey("alg:sub-sq", "Putting a number in a square (a² when a = 6)", Y7, 2, (_k, r) => [rollLetter(r), int(r, 2, 12)], (_k, [li, a]) => {
	if (!letterOk(li) || !isInt(a, 2, 12)) return null;
	const v = LETTERS[li];
	return withMistakes({
		parts: [
			`${v}²`,
			"=",
			"?"
		],
		prompt: `When ${v} = ${a}`,
		spoken: `When ${v} equals ${a}, ${v} squared equals what?`,
		answer: a * a
	}, {
		"doubled instead of squared": 2 * a,
		"added 2": a + 2,
		"cubed": a * a * a,
		"one more": a * a + 1,
		"one less": a * a - 1
	});
});
/** "A = lw with l = 6, w = 4". */
var subArea = oneKey("alg:sub-area", "Putting numbers in a formula (A = lw)", Y7, 2, (_k, r) => [int(r, 3, 12), int(r, 2, 9)], (_k, [l, w]) => {
	if (!isInt(l, 3, 12) || !isInt(w, 2, 9)) return null;
	return withMistakes({
		parts: [
			"A",
			"=",
			"?"
		],
		prompt: `A = lw, when l = ${l} and w = ${w}`,
		spoken: `A equals l w, when l equals ${l} and w equals ${w}. What is A?`,
		answer: l * w
	}, {
		"added them": l + w,
		"found the distance round (perimeter)": 2 * (l + w),
		"squared the length": l * l,
		"joined the digits": Number(`${l}${w}`),
		"one more row": l * w + l
	});
});
/** "3x + 2 when x = 5" (two steps). */
var subLin = oneKey("alg:sub-lin", "Putting a number in (3x + 2 when x = 5)", Y7, 5, (_k, r) => {
	const a = int(r, 2, 9);
	const x = int(r, 2, 9);
	const minus = int(r, 0, 1);
	return [
		rollLetter(r),
		a,
		x,
		int(r, 1, minus ? Math.min(9, a * x - 1) : 9),
		minus
	];
}, (_k, [li, a, x, b, minus]) => {
	if (!letterOk(li) || !isInt(a, 2, 9) || !isInt(x, 2, 9) || !isInt(b, 1, 9) || !isInt(minus, 0, 1)) return null;
	if (minus && a * x - b < 1) return null;
	const v = LETTERS[li];
	const s = minus ? -1 : 1;
	const expr = `${a}${v} ${minus ? "−" : "+"} ${b}`;
	return withMistakes({
		parts: [
			expr,
			"=",
			"?"
		],
		prompt: `When ${v} = ${x}`,
		spoken: `When ${v} equals ${x}, ${sayAlg(expr)} equals what?`,
		answer: a * x + s * b
	}, {
		"added instead of multiplied": a + x + s * b,
		"forgot the last number": a * x,
		"multiplied the lot": a * (x + s * b),
		"joined the digits": Number(`${a}${x}`) + s * b,
		"one more": a * x + s * b + 1,
		"one less": a * x + s * b - 1
	});
});
var eqParts = (v) => [
	v,
	"=",
	"?"
];
/** "t + 7 = 12" or "t − 3 = 5". */
var eqAdd = oneKey("alg:eq-add", "One-step equation with + or − (t + 7 = 12)", Y7, 4, (_k, r) => {
	const minus = int(r, 0, 1);
	const a = int(r, 2, 12);
	return [
		rollLetter(r),
		minus,
		a,
		minus ? int(r, a + 1, a + 12) : int(r, 2, 12)
	];
}, (_k, [li, minus, a, t]) => {
	if (!letterOk(li) || !isInt(minus, 0, 1) || !isInt(a, 2, 12) || !isInt(t, 2, 24) || (minus ? t <= a : t > 12)) return null;
	const v = LETTERS[li];
	const rhs = minus ? t - a : t + a;
	const eq = `${v} ${minus ? "−" : "+"} ${a} = ${rhs}`;
	return withMistakes({
		parts: eqParts(v),
		prompt: `If ${eq}`,
		spoken: `If ${sayAlg(eq)}, what is ${v}?`,
		answer: t
	}, {
		"did the wrong operation": minus ? rhs - a : rhs + a,
		"gave the number in the equation": a,
		"gave the right-hand side": rhs,
		"one more": t + 1,
		"one less": t - 1
	});
});
/** "3a = 18". */
var eqMul = oneKey("alg:eq-mul", "One-step equation with × (3a = 18)", Y7, 3, (_k, r) => [
	rollLetter(r),
	int(r, 2, 9),
	int(r, 2, 9)
], (_k, [li, a, v]) => {
	if (!letterOk(li) || !isInt(a, 2, 9) || !isInt(v, 2, 9)) return null;
	const x = LETTERS[li];
	const eq = `${a}${x} = ${a * v}`;
	return withMistakes({
		parts: eqParts(x),
		prompt: `If ${eq}`,
		spoken: `If ${sayAlg(eq)}, what is ${x}?`,
		answer: v
	}, {
		"took away": a * v - a,
		"added": a * v + a,
		"gave the number in front": a,
		"gave the right-hand side": a * v,
		"one more": v + 1,
		"one less": v - 1
	});
});
/** "x ÷ 4 = 6". */
var eqDiv = oneKey("alg:eq-div", "One-step equation with ÷ (x ÷ 4 = 6)", Y7, 3, (_k, r) => [
	rollLetter(r),
	int(r, 2, 9),
	int(r, 2, 9)
], (_k, [li, a, v]) => {
	if (!letterOk(li) || !isInt(a, 2, 9) || !isInt(v, 2, 9)) return null;
	const x = LETTERS[li];
	const eq = `${x} ÷ ${a} = ${v}`;
	return withMistakes({
		parts: eqParts(x),
		prompt: `If ${eq}`,
		spoken: `If ${sayAlg(eq)}, what is ${x}?`,
		answer: a * v
	}, {
		"added": v + a,
		"took away": v - a,
		"gave the number divided by": a,
		"gave the right-hand side": v,
		"one more": a * v + 1,
		"one less": a * v - 1
	});
});
/** "5s + 3 = 18" (two steps). */
var eqTwo = oneKey("alg:eq-two", "Two-step equation (5s + 3 = 18)", Y7, 5, (_k, r) => [
	rollLetter(r),
	int(r, 2, 6),
	int(r, 2, 9),
	int(r, 1, 9),
	int(r, 0, 1)
], (_k, [li, a, s, b, minus]) => {
	if (!letterOk(li) || !isInt(a, 2, 6) || !isInt(s, 2, 9) || !isInt(b, 1, 9) || !isInt(minus, 0, 1)) return null;
	if (minus && a * s - b < 1) return null;
	const v = LETTERS[li];
	const rhs = minus ? a * s - b : a * s + b;
	const eq = `${a}${v} ${minus ? "−" : "+"} ${b} = ${rhs}`;
	return withMistakes({
		parts: eqParts(v),
		prompt: `If ${eq}`,
		spoken: `If ${sayAlg(eq)}, what is ${v}?`,
		answer: s
	}, {
		"forgot to divide": a * s,
		"did the wrong operation first": minus ? rhs - b : rhs + b,
		"gave the number in front": a,
		"gave the right-hand side": rhs,
		"one more": s + 1,
		"one less": s - 1
	});
});
/** "3a + a + a = ?a". */
var likeAdd = oneKey("alg:like-add", "Adding like terms (3a + a + a = ?a)", Y7, 4, (_k, r) => [
	rollLetter(r),
	int(r, 1, 6),
	int(r, 1, 6),
	int(r, 0, 6)
], (_k, [li, c1, c2, c3]) => {
	if (!letterOk(li) || !isInt(c1, 1, 6) || !isInt(c2, 1, 6) || !isInt(c3, 0, 6)) return null;
	const cs = c3 ? [
		c1,
		c2,
		c3
	] : [c1, c2];
	const sum = cs.reduce((x, y) => x + y, 0);
	if (sum > 12 || Math.max(...cs) === 1) return null;
	const v = LETTERS[li];
	const expr = cs.map((c) => coef(c, v)).join(" + ");
	return withMistakes({
		parts: [
			expr,
			"=",
			`?${v}`
		],
		spoken: `${sayAlg(expr)} equals what ${v}?`,
		answer: sum
	}, {
		"multiplied": cs.reduce((x, y) => x * y, 1),
		"counted the letters": cs.length,
		"ignored the lone letters": cs.filter((c) => c > 1).reduce((x, y) => x + y, 0),
		"one more": sum + 1,
		"one less": sum - 1
	});
});
/** "7b − 2b = ?b". */
var likeSub = oneKey("alg:like-sub", "Taking away like terms (7b − 2b = ?b)", Y7, 3, (_k, r) => {
	const p = int(r, 3, 12);
	return [
		rollLetter(r),
		p,
		int(r, 1, p - 1)
	];
}, (_k, [li, p, q]) => {
	if (!letterOk(li) || !isInt(p, 3, 12) || !isInt(q, 1, p - 1)) return null;
	const v = LETTERS[li];
	const expr = `${coef(p, v)} − ${coef(q, v)}`;
	return withMistakes({
		parts: [
			expr,
			"=",
			`?${v}`
		],
		spoken: `${sayAlg(expr)} equals what ${v}?`,
		answer: p - q
	}, {
		"added": p + q,
		"gave the first number": p,
		"gave the second number": q,
		"one more": p - q + 1,
		"one less": p - q - 1
	});
});
/** "4, 7, 10, 13, ?": the next term, going up or down. */
var patNext$1 = oneKey("alg:pat-next", "The next number in a pattern (4, 7, 10, 13)", Y7, 3, (_k, r) => {
	const down = int(r, 0, 1);
	const step = int(r, 2, down ? 7 : 9);
	return [
		down,
		down ? 4 * step + int(r, 1, 9) : int(r, 1, 10),
		step
	];
}, (_k, [down, start, step]) => {
	if (!isInt(down, 0, 1) || !isInt(step, 2, 9) || !isInt(start, 1, 50)) return null;
	const s = down ? -step : step;
	if (down && start + 4 * s < 1) return null;
	const shown = [
		0,
		1,
		2,
		3
	].map((i) => start + i * s);
	const last = shown[3];
	return withMistakes({
		parts: [...shown.map((n) => `${n},`), "?"],
		prompt: "What comes next?",
		spoken: `${shown.join(", ")}, what comes next?`,
		answer: last + s
	}, {
		"repeated the last number": last,
		"went the other way": last - s,
		"added the last two numbers": last + shown[2],
		"one more": last + s + 1,
		"one less": last + s - 1,
		"jumped twice": last + 2 * s
	});
});
var ordinal$2 = (n) => `${n}th`;
/** "Rule t = 3n + 4, the 10th term" (two steps). */
var patTerm = oneKey("alg:pat-term", "A term from its rule (t = 3n + 4, the 10th term)", Y7, 3, (_k, r) => [
	int(r, 2, 6),
	int(r, 1, 9),
	int(r, 6, 10)
], (_k, [a, b, n]) => {
	if (!isInt(a, 2, 6) || !isInt(b, 1, 9) || !isInt(n, 6, 10)) return null;
	const rule = `${a}n + ${b}`;
	return withMistakes({
		parts: [
			`${ordinal$2(n)} term`,
			"=",
			"?"
		],
		prompt: `Rule: t = ${rule}`,
		spoken: `The rule is t equals ${sayAlg(rule)}. What is the ${n}th term?`,
		answer: a * n + b
	}, {
		"forgot the last number": a * n,
		"added everything": a + n + b,
		"added before multiplying": a * (n + b),
		"took the next term": a * (n + 1) + b,
		"took the one before": a * (n - 1) + b
	});
});
/** "Which rule makes 5, 9, 13, 17?" (pick the rule). */
var patRule = oneKey("alg:pat-rule", "Which rule makes a pattern (5, 9, 13, 17)", Y7, 4, (_k, r) => {
	const d = int(r, 2, 6);
	const b = int(r, -3, 6);
	return withPick$1(r, d, b === 0 ? 1 : b);
}, (_k, [d, b, slot, salt]) => {
	if (!isInt(d, 2, 6) || !isInt(b, -3, 6) || b === 0 || !goodPick(slot, salt)) return null;
	const rule = (m, c) => `${coef(m, "n")}${c === 0 ? "" : ` ${c < 0 ? "−" : "+"} ${Math.abs(c)}`}`;
	const first = d + b;
	if (first < 1) return null;
	const terms = [
		0,
		1,
		2,
		3
	].map((i) => first + i * d);
	const right = rule(d, b);
	const named = {
		"added the step to n": rule(1, d),
		"forgot the start": rule(d, 0),
		"used the first term as the start": rule(d, first),
		"used the first term as the multiplier": rule(first, 0),
		"swapped the numbers": b > 0 ? rule(b, d) : rule(d, -b)
	};
	const made = pick({
		parts: [
			"t",
			"=",
			"?"
		],
		spoken: `Which rule makes ${terms.join(", ")}?`,
		fact: `${right} makes ${terms.join(", ")}`
	}, right, named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: `Which rule makes ${terms.join(", ")}?`
	} : null;
});
/**
* "Which sign makes it true?" two sides and four signs to tap. The right one is < or ≤ (or > or ≥) the right way round; the
* others are the turned-round signs and "=". The sides are never equal, so only one sentence is true.
*/
function sentences(left, lv, right, rv, lenient, swap, slot, salt) {
	if (lv === rv || !isInt(lenient, 0, 1) || !isInt(swap, 0, 1) || !goodPick(slot, salt)) return null;
	const [first, second, fv, sv] = swap ? [
		right,
		left,
		rv,
		lv
	] : [
		left,
		right,
		lv,
		rv
	];
	const less = fv < sv;
	const say = (sign) => `${first} ${sign} ${second}`;
	const truth = less ? lenient ? "≤" : "<" : lenient ? "≥" : ">";
	const wrongSigns = less ? [
		">",
		"≥",
		"="
	] : [
		"<",
		"≤",
		"="
	];
	const names = [
		"turned the sign round",
		"turned the sign round (or equal)",
		"thought they were equal"
	];
	const named = Object.fromEntries(wrongSigns.map((s, i) => [names[i], s]));
	const spoken = `Which sign goes between ${sayAlg(first)} and ${sayAlg(second)}?`;
	const made = pick({
		parts: [
			first,
			"?",
			second
		],
		spoken,
		fact: `${say(truth)} is true`
	}, truth, named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which sign makes it true?"
	} : null;
}
/** "6 × 4 < 9 + 18". */
var tfWhole = oneKey("alg:tf-whole", "True or false with <, ≤, ≥, > (6 × 4 < 9 + 18)", Y7, 8, (_k, r) => withPick$1(r, int(r, 2, 9), int(r, 2, 9), int(r, 2, 20), int(r, 2, 20), int(r, 0, 1), int(r, 0, 1)), (_k, [a, b, c, d, lenient, swap, slot, salt]) => {
	if (!isInt(a, 2, 9) || !isInt(b, 2, 9) || !isInt(c, 2, 20) || !isInt(d, 2, 20)) return null;
	const lv = a * b;
	const rv = c + d;
	if (Math.abs(lv - rv) < 1 || Math.abs(lv - rv) > 8 || lv < 8 || rv < 8) return null;
	return sentences(`${a} × ${b}`, lv, `${c} + ${d}`, rv, lenient, swap, slot, salt);
});
/** "0.8 × 12 ≤ 8 + 4". */
var tfDec = oneKey("alg:tf-dec", "True or false with decimals (0.8 × 12 ≤ 8 + 4)", Y7, 8, (_k, r) => withPick$1(r, int(r, 2, 9), int(r, 4, 15), int(r, 2, 9), int(r, 2, 9), int(r, 0, 1), int(r, 0, 1)), (_k, [tenths, q, c, d, lenient, swap, slot, salt]) => {
	if (!isInt(tenths, 2, 9) || !isInt(q, 4, 15) || !isInt(c, 2, 9) || !isInt(d, 2, 9)) return null;
	const diff = tenths * q - 10 * (c + d);
	if (Math.abs(diff) < 5 || Math.abs(diff) > 60) return null;
	return sentences(`0.${tenths} × ${q}`, tenths * q, `${c} + ${d}`, 10 * (c + d), lenient, swap, slot, salt);
});
/** "t + 7 = 6.5": a decimal answer, below zero as often as not. */
var eq2Dec = oneKey("alg:eq2-dec", "Equation with a decimal answer (t + 7 = 6.5)", Y8, 5, (_k, r) => {
	const a = int(r, 2, 9);
	let h = int(r, -4, 4) * 2 + 1;
	if (a + h / 2 < .5) h = -h;
	return withPick$1(r, int(r, 0, 7), a, h);
}, (_k, [li, a, h, slot, salt]) => {
	if (!letterOk(li) || !isInt(a, 2, 9) || !isInt(h, -9, 9) || Math.abs(h) % 2 !== 1) return null;
	const ans = h / 2;
	const rhs = a + ans;
	if (rhs < .5) return null;
	const v = LETTERS[li];
	const eq = `${v} + ${a} = ${rhs}`;
	return signed({
		parts: eqParts(v),
		prompt: `If ${eq}`,
		spoken: `If ${sayAlg(eq)}, what is ${v}?`,
		decimal: true
	}, ans, {
		"added instead": rhs + a,
		"turned the answer round": -ans,
		"gave the right-hand side": rhs,
		"gave the number in the equation": a,
		"one more": ans + 1,
		"one less": ans - 1,
		"half a unit more": ans + .5
	}, slot, salt);
});
/** "t − 3 ≥ −5, so t ≥ ?". */
var eq2Ineq = oneKey("alg:eq2-ineq", "Inequality with a negative answer (t − 3 ≥ −5)", Y8, 7, (_k, r) => withPick$1(r, rollLetter(r), int(r, 0, 1), int(r, 1, 9), int(r, -8, 8), int(r, 0, 1)), (_k, [li, minus, b, c, atMost, slot, salt]) => {
	if (!letterOk(li) || !isInt(minus, 0, 1) || !isInt(b, 1, 9) || !isInt(c, -8, 8) || !isInt(atMost, 0, 1)) return null;
	const v = LETTERS[li];
	const ans = minus ? c + b : c - b;
	if (ans === c) return null;
	const sign = atMost ? "≤" : "≥";
	const eq = `${v} ${minus ? "−" : "+"} ${b} ${sign} ${signedText(c)}`;
	const words = `${sayAlg(`${v} ${minus ? "−" : "+"} ${b}`)} ${SIGN_WORDS[sign]} ${sayAlg(signedText(c))}`;
	return signed({
		parts: [
			v,
			sign,
			"?"
		],
		prompt: `If ${eq}`,
		spoken: `If ${words}, then ${v} ${SIGN_WORDS[sign]} what?`
	}, ans, {
		"did the wrong operation": minus ? c - b : c + b,
		"turned the answer round": -ans,
		"gave the right-hand side": c,
		"gave the number in the equation": b,
		"one more": ans + 1,
		"one less": ans - 1
	}, slot, salt);
});
/** "2x + 9 = 1": two steps, an answer below zero as often as not. */
var eq2Two = oneKey("alg:eq2-two", "Two-step equation with a negative answer (2x + 9 = 1)", Y8, 6, (_k, r) => {
	for (;;) {
		const a = int(r, 2, 5);
		const x = int(r, -6, 5);
		const b = int(r, 1, 9);
		if (x !== 0 && a * x + b >= 0) return withPick$1(r, rollLetter(r), a, x, b);
	}
}, (_k, [li, a, x, b, slot, salt]) => {
	if (!letterOk(li) || !isInt(a, 2, 5) || !isInt(x, -6, 5) || x === 0 || !isInt(b, 1, 9) || a * x + b < 0) return null;
	const v = LETTERS[li];
	const rhs = a * x + b;
	const eq = `${a}${v} + ${b} = ${rhs}`;
	return signed({
		parts: eqParts(v),
		prompt: `If ${eq}`,
		spoken: `If ${sayAlg(eq)}, what is ${v}?`,
		decimal: false
	}, x, {
		"forgot to divide": rhs - b,
		"added the number": (rhs + b) / a,
		"turned the answer round": -x,
		"gave the right-hand side": rhs,
		"one more": x + 1,
		"one less": x - 1,
		"did not take it away": rhs / a
	}, slot, salt);
});
var ALGEBRA_FAMILIES = Object.fromEntries([
	subSq,
	subArea,
	subLin,
	eqAdd,
	eqMul,
	eqDiv,
	eqTwo,
	likeAdd,
	likeSub,
	patNext$1,
	patTerm,
	patRule,
	tfWhole,
	tfDec,
	eq2Dec,
	eq2Ineq,
	eq2Two
].map((f) => [f.keys[0], f]));
var ALGEBRA_SKILL_KEYS = {
	substitute: [
		"alg:sub-sq",
		"alg:sub-area",
		"alg:sub-lin"
	],
	"equations-1": [
		"alg:eq-add",
		"alg:eq-mul",
		"alg:eq-div",
		"alg:eq-two"
	],
	"like-terms": ["alg:like-add", "alg:like-sub"],
	"patterns-rule": [
		"alg:pat-next",
		"alg:pat-term",
		"alg:pat-rule"
	],
	"true-false-sentences": ["alg:tf-whole", "alg:tf-dec"],
	"equations-2": [
		"alg:eq2-dec",
		"alg:eq2-ineq",
		"alg:eq2-two"
	]
};
/** The two-step types: 12 seconds to count as quick. */
var ALGEBRA_SLOW_KEYS = [
	"alg:sub-lin",
	"alg:eq-two",
	"alg:pat-term",
	"alg:tf-whole",
	"alg:tf-dec",
	"alg:eq2-two"
];
var ALGEBRA_LADDER = [
	{
		id: "substitute",
		label: "Putting a number in a letter",
		tiny: "Putting in a number",
		stage: "algebra",
		year: 7,
		tags: ["MS.Y7.ALG.ER.P3"]
	},
	{
		id: "equations-1",
		label: "One- and two-step equations",
		tiny: "Solving equations",
		stage: "algebra",
		year: 7,
		tags: ["MS.Y7.ALG.ER.P1"]
	},
	{
		id: "like-terms",
		label: "Collecting like terms",
		tiny: "Collecting terms",
		stage: "algebra",
		year: 7,
		tags: ["MS.Y7.ALG.ER.P5"]
	},
	{
		id: "patterns-rule",
		label: "Pattern rules",
		tiny: "Pattern rules",
		stage: "algebra",
		year: 7,
		tags: ["MS.Y7.ALG.ER.P8"]
	},
	{
		id: "true-false-sentences",
		label: "True or false with < and ≤",
		tiny: "True or false, < ≤",
		stage: "algebra",
		year: 7,
		tags: ["MS.Y7.ALG.ER.P2"]
	},
	{
		id: "equations-2",
		label: "Equations below zero",
		tiny: "Equations below 0",
		stage: "algebra",
		year: 8,
		tags: Y8
	}
];
//#endregion
//#region shared/maths/skillPacks/numberFactSkills.ts
/**
* Number facts for Year 7 and 8: decimals, estimating, fractions, percent change, ratio and money (docs/plans/ladder-7-8/PLAN.md
* section 3c, card Y5). Recall, not working: small friendly numbers, one number to type or one of four choices to tap.
*
* Typed answers are decimals where a point can be needed (`input: 'decimal'`) and are tidied to 3 places so no floating dust
* is ever shown. A fraction answer is four choices to tap in its simplest form, always under one. Wrong choices are the answers
* named slips give, never random numbers. Money parts read '$40', and the blank is '$' then '?'.
*
* Types (all keys start `nf:`):
*   decimal-facts     (Y7) nf:dec-tenth  nf:dec-tens  nf:dec-hund  nf:dec-div
*   estimate          (Y7) nf:est-times
*   fraction-add-easy (Y7) nf:fadd  nf:fsub
*   fraction-divide   (Y7) nf:fdiv-whole  nf:fdiv-frac
*   percent-change    (Y7) nf:pc-off*  nf:pc-more*  nf:pc-swap
*   ratio             (Y7) nf:ratio-eq  nf:ratio-share*  nf:ratio-blue*
*   money             (Y7) nf:change  nf:cash
*   round-thousandth  (Y8) nf:round-3dp
*   fraction-times    (Y8) nf:ftimes
* (* two-step: NUMFACT_SLOW_KEYS)
*/
var DEC_TAGS = ["MS.Y7.NUM.NSO.P25"];
var EST_TAGS$1 = ["MS.Y7.NUM.NSO.P13"];
var FADD_TAGS = ["MS.Y7.NUM.NSO.P21", "MS.Y5.NUM.RN.P11"];
var FDIV_TAGS = ["MS.Y7.NUM.NSO.P26", "MS.Y7.NUM.NSO.P27"];
var PCT_TAGS = ["MS.Y7.NUM.FM.P2", "MS.Y8.NUM.NSO.P25"];
var RATIO_TAGS = ["MS.Y7.NUM.NSO.P32", "MS.Y8.NUM.NSO.P26"];
var MONEY_TAGS = ["MS.Y7.NUM.FM.P1"];
var ROUND_TAGS = ["MS.Y8.NUM.NSO.P12"];
var FTIMES_TAGS = ["MS.Y8.NUM.NSO.P18"];
/** The two pick numbers every pick family here ends with. */
var withPick = (random, ...params) => [...params, ...rollPick(random)];
/** A fraction label in its simplest form ("6/12" → "1/2"). */
var simple = (n, d) => {
	const g = gcd$2(n, d);
	return frac(n / g, d / g);
};
/** A fraction label, or an empty one (dropped later) when it has no top or bottom. */
var lab = (n, d) => n > 0 && d > n && Number.isInteger(n) && Number.isInteger(d) ? frac(n, d) : "";
/**
* A fraction pick: the right label (simplest form) and slips by name. A slip with the right value but a different shape
* ("did not simplify") is a wrong choice on purpose; any other slip that has the right value, or the value of an earlier slip, is dropped.
*/
function fracPick(base, right, named, slot, salt) {
	const rightValue = labelValue(right);
	if (rightValue === null) return null;
	const clean = {};
	const seen = [];
	for (const [name, label] of Object.entries(named)) {
		const v = label ? labelValue(label) : null;
		if (v === null || label === right) continue;
		if (name !== "did not simplify") {
			if (Math.abs(v - rightValue) < 1e-9 || seen.some((x) => Math.abs(x - v) < 1e-9)) continue;
			seen.push(v);
		}
		clean[name] = label;
	}
	const made = pick(base, right, clean, {
		slot,
		salt,
		allowEqual: true
	});
	return made ? {
		...made,
		prompt: "Give the answer in its simplest form."
	} : null;
}
var RIGHT10 = "point one place too far right (10 times too big)";
var LEFT10 = "point one place too far left (10 times too small)";
/** 0.7 × 5 = 3.5: tenths times a single digit. */
var decTenth = oneKey("nf:dec-tenth", "A tenth number times a single digit (0.7 × 5)", DEC_TAGS, 2, (_k, r) => [int(r, 2, 9), int(r, 2, 9)], (_k, [a, b]) => {
	if (!isInt(a, 2, 9) || !isInt(b, 2, 9)) return null;
	const parts = [
		show$3(a / 10),
		"×",
		String(b),
		"=",
		"?"
	];
	const answer = tidy(a * b / 10);
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer,
		input: "decimal"
	}, {
		[RIGHT10]: answer * 10,
		[LEFT10]: answer / 10,
		"added the numbers": tidy(a / 10 + b),
		"one tenth too many": answer + .1,
		"one tenth too few": answer - .1
	});
});
/** 0.7 × 50 = 35: tenths times a multiple of ten. */
var decTens = oneKey("nf:dec-tens", "A tenth number times a multiple of ten (0.7 × 50)", DEC_TAGS, 2, (_k, r) => [int(r, 2, 9), int(r, 2, 9)], (_k, [a, m]) => {
	if (!isInt(a, 2, 9) || !isInt(m, 2, 9)) return null;
	const parts = [
		show$3(a / 10),
		"×",
		String(m * 10),
		"=",
		"?"
	];
	const answer = a * m;
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer,
		input: "decimal"
	}, {
		[RIGHT10]: answer * 10,
		[LEFT10]: answer / 10,
		"added the numbers": tidy(a / 10 + m * 10),
		"one too many": answer + 1,
		"one too few": answer - 1
	});
});
/** 0.04 × 6 = 0.24: hundredths times a single digit. */
var decHund = oneKey("nf:dec-hund", "A hundredth number times a single digit (0.04 × 6)", DEC_TAGS, 2, (_k, r) => [int(r, 2, 9), int(r, 2, 9)], (_k, [a, b]) => {
	if (!isInt(a, 2, 9) || !isInt(b, 2, 9)) return null;
	const parts = [
		show$3(a / 100),
		"×",
		String(b),
		"=",
		"?"
	];
	const answer = tidy(a * b / 100);
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer,
		input: "decimal"
	}, {
		[RIGHT10]: answer * 10,
		[LEFT10]: answer / 10,
		"one hundredth too many": answer + .01,
		"one hundredth too few": answer - .01
	});
});
/** 2.4 ÷ 8 = 0.3: a tenths number divided by a single digit, from the fact 24 ÷ 8 = 3. */
var decDiv = oneKey("nf:dec-div", "A decimal divided by a single digit (2.4 ÷ 8)", DEC_TAGS, 2, (_k, r) => [int(r, 2, 9), int(r, 2, 9)], (_k, [b, k]) => {
	if (!isInt(b, 2, 9) || !isInt(k, 2, 9) || b * k % 10 === 0) return null;
	const parts = [
		show$3(b * k / 10),
		"÷",
		String(b),
		"=",
		"?"
	];
	const answer = k / 10;
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer,
		input: "decimal"
	}, {
		[RIGHT10]: k,
		[LEFT10]: k / 100,
		"one tenth too many": answer + .1,
		"one tenth too few": answer - .1
	});
});
/** 19.8 × 5 is about 100: round the decimal to the nearest ten first, four round-number choices. */
var estTimes = oneKey("nf:est-times", "Estimating a times by rounding (19.8 × 5 is about 100)", EST_TAGS$1, 5, (_k, r) => withPick(r, int(r, 2, 9), int(r, -4, 4), int(r, 2, 9)), (_k, [k, d, b, slot, salt]) => {
	if (!isInt(k, 2, 9) || !isInt(d, -4, 4) || d === 0 || !isInt(b, 2, 9) || !goodPick(slot, salt)) return null;
	const a = show$3(10 * k + d / 10);
	const right = 10 * k * b;
	const parts = [
		a,
		"×",
		String(b),
		"≈",
		"?"
	];
	const named = {
		"zero in the wrong place (10 times too big)": String(right * 10),
		"zero left off (10 times too small)": String(right / 10),
		"rounded the wrong way": String(10 * (d < 0 ? k - 1 : k + 1) * b),
		"added instead of multiplying": String(10 * k + b)
	};
	const made = pick({
		parts,
		spoken: `${say$1(10 * k + d / 10)} times ${b} is about what?`,
		fact: `${a} × ${b} is about ${right}`
	}, String(right), named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Round first, then estimate."
	} : null;
});
/** Bottoms where one is a multiple of the other, the bigger one at most 12. */
var RELATED = [
	[2, 4],
	[2, 6],
	[2, 8],
	[3, 6],
	[3, 9],
	[3, 12],
	[4, 8],
	[4, 12],
	[5, 10],
	[4, 2],
	[6, 2],
	[8, 2],
	[6, 3],
	[9, 3],
	[12, 3],
	[8, 4],
	[12, 4],
	[10, 5]
];
var propers = (b) => Array.from({ length: b - 1 }, (_, i) => i + 1).filter((a) => gcd$2(a, b) === 1);
/** Every a/b ± c/d with related bottoms. Sums stay under one; differences stay above zero. */
var pairs = (keep) => RELATED.flatMap(([b, d]) => propers(b).flatMap((a) => propers(d).map((c) => ({
	a,
	b,
	c,
	d
})))).filter(keep);
var ADDS = pairs(({ a, b, c, d }) => a / b + c / d < 1);
var SUBS = pairs(({ a, b, c, d }) => a / b - c / d > 0);
/** ½ + ¼ = ¾ (four fraction labels). */
var fAdd = oneKey("nf:fadd", "Adding fractions with related bottoms (½ + ¼)", FADD_TAGS, 3, (_k, r) => withPick(r, int(r, 0, ADDS.length - 1)), (_k, [i, slot, salt]) => {
	if (!isInt(i, 0, ADDS.length - 1) || !goodPick(slot, salt)) return null;
	const { a, b, c, d } = ADDS[i];
	const bottom = Math.max(b, d);
	const top = a * (bottom / b) + c * (bottom / d);
	const g = gcd$2(top, bottom);
	const right = simple(top, bottom);
	const parts = [
		frac(a, b),
		"+",
		frac(c, d),
		"=",
		"?"
	];
	const named = {
		"added the tops and the bottoms": lab(a + c, b + d),
		"added the tops, kept the bigger bottom": lab(a + c, bottom),
		"added the tops, kept the smaller bottom": lab(a + c, Math.min(b, d)),
		"did not simplify": lab(top, bottom),
		"took away instead": lab(Math.abs(a * (bottom / b) - c * (bottom / d)), bottom),
		"one too many on the top": lab(top / g + 1, bottom / g)
	};
	return fracPick({
		parts,
		spoken: talk(parts),
		fact: `${parts[0]} + ${parts[2]} = ${right}`
	}, right, named, slot, salt);
});
/** ⅔ − ⅙ = ½. */
var fSub = oneKey("nf:fsub", "Taking away fractions with related bottoms (⅔ − ⅙)", FADD_TAGS, 3, (_k, r) => withPick(r, int(r, 0, SUBS.length - 1)), (_k, [i, slot, salt]) => {
	if (!isInt(i, 0, SUBS.length - 1) || !goodPick(slot, salt)) return null;
	const { a, b, c, d } = SUBS[i];
	const bottom = Math.max(b, d);
	const top = a * (bottom / b) - c * (bottom / d);
	const g = gcd$2(top, bottom);
	const right = simple(top, bottom);
	const parts = [
		frac(a, b),
		"−",
		frac(c, d),
		"=",
		"?"
	];
	const named = {
		"took the tops away, kept the bigger bottom": lab(a - c, bottom),
		"took the tops away, kept the first bottom": lab(a - c, b),
		"took the tops and the bottoms away": lab(a - c, b - d),
		"did not simplify": lab(top, bottom),
		"added instead": lab(a * (bottom / b) + c * (bottom / d), bottom),
		"one too many on the top": lab(top / g + 1, bottom / g),
		"one too few on the top": lab(top / g - 1, bottom / g)
	};
	return fracPick({
		parts,
		spoken: talk(parts),
		fact: `${parts[0]} − ${parts[2]} = ${right}`
	}, right, named, slot, salt);
});
/** 4 ÷ 1/3 = 12 (typed). */
var fDivWhole = oneKey("nf:fdiv-whole", "A whole number divided by a unit fraction (4 ÷ ⅓)", FDIV_TAGS, 2, (_k, r) => [int(r, 2, 9), int(r, 2, 6)], (_k, [w, d]) => {
	if (!isInt(w, 2, 9) || !isInt(d, 2, 6)) return null;
	const parts = [
		String(w),
		"÷",
		frac(1, d),
		"=",
		"?"
	];
	const answer = w * d;
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer
	}, {
		"divided by the bottom number": w / d,
		"gave the bottom number": d,
		"added them": w + d,
		"gave the whole number": w,
		"one too many": answer + 1,
		"one too few": answer - 1
	});
});
/** 1/2 ÷ 3 = 1/6 (tap). */
var fDivFrac = oneKey("nf:fdiv-frac", "A unit fraction divided by a whole number (½ ÷ 3)", FDIV_TAGS, 4, (_k, r) => withPick(r, int(r, 2, 4), int(r, 2, 5)), (_k, [b, c, slot, salt]) => {
	if (!isInt(b, 2, 4) || !isInt(c, 2, 5) || !goodPick(slot, salt)) return null;
	const parts = [
		frac(1, b),
		"÷",
		String(c),
		"=",
		"?"
	];
	const right = frac(1, b * c);
	const named = {
		"used the whole number as the bottom": lab(1, c),
		"added the bottoms": lab(1, b + c),
		"did nothing to it": lab(1, b),
		"multiplied instead of dividing": c <= b ? lab(c, b) : "",
		"divided the bottom by the number": b % c === 0 ? lab(1, b / c) : ""
	};
	return fracPick({
		parts,
		spoken: talk(parts),
		fact: `${parts[0]} ÷ ${c} = ${right}`
	}, right, named, slot, salt);
});
var CHANGES = [
	10,
	20,
	25,
	50
];
var worth = (p, k) => p === 25 ? 20 * k : 10 * k;
/** 20% off $40 = $32 (two steps). */
var pcOff = oneKey("nf:pc-off", "A percent off a price (20% off $40)", PCT_TAGS, 2, (_k, r) => [int(r, 0, 3), int(r, 2, 10)], (_k, [pi, k]) => {
	if (!isInt(pi, 0, 3) || !isInt(k, 2, 10)) return null;
	const p = CHANGES[pi];
	const amount = worth(p, k);
	const off = amount * p / 100;
	return withMistakes({
		parts: [
			"Sale price",
			"=",
			"$",
			"?"
		],
		spoken: `${p} percent off ${amount} dollars. What is the sale price in dollars?`,
		answer: amount - off,
		prompt: `${p}% off $${show$3(amount)}`
	}, {
		"gave the discount": off,
		"added it on": amount + off,
		"took the percent number off": amount - p,
		"took off 10% only": amount * 90 / 100,
		"took it off twice": amount - 2 * off
	});
});
/** 10% more than $30 = $33 (two steps). */
var pcMore = oneKey("nf:pc-more", "A percent more than a price (10% more than $30)", PCT_TAGS, 2, (_k, r) => [int(r, 0, 3), int(r, 2, 10)], (_k, [pi, k]) => {
	if (!isInt(pi, 0, 3) || !isInt(k, 2, 10)) return null;
	const p = CHANGES[pi];
	const amount = worth(p, k);
	const extra = amount * p / 100;
	return withMistakes({
		parts: [
			"New price",
			"=",
			"$",
			"?"
		],
		spoken: `${p} percent more than ${amount} dollars. What is the new price in dollars?`,
		answer: amount + extra,
		prompt: `${p}% more than $${show$3(amount)}`
	}, {
		"gave the increase": extra,
		"took it off instead": amount - extra,
		"added the percent number": amount + p,
		"added 10% only": amount * 110 / 100,
		"added it on twice": amount + 2 * extra
	});
});
var SWAP_BOTTOMS = [
	10,
	20,
	25,
	30,
	40,
	50,
	60
];
/** 45% of 20 = 20% of ? (the swap trick: 45). */
var pcSwap = oneKey("nf:pc-swap", "The swap trick (45% of 20 = 20% of ?)", PCT_TAGS, 2, (_k, r) => [int(r, 11, 89), pickOne(r, SWAP_BOTTOMS)], (_k, [a, b]) => {
	if (!isInt(a, 11, 89) || !SWAP_BOTTOMS.includes(b) || a === b) return null;
	return withMistakes({
		parts: [
			`${a}%`,
			"×",
			String(b),
			"=",
			`${b}%`,
			"×",
			"?"
		],
		spoken: `${a} percent of ${b} equals ${b} percent of what?`,
		answer: a
	}, {
		"gave the other number": b,
		"worked out the first side": a * b / 100,
		"added the numbers": a + b,
		"multiplied the numbers": a * b,
		"took it from 100": 100 - a
	});
});
/** Pairs in their simplest form, the smaller first. */
var RATIOS = [
	[1, 2],
	[1, 3],
	[1, 4],
	[1, 5],
	[2, 3],
	[2, 5],
	[3, 4],
	[3, 5],
	[4, 5]
];
/** 6 : 9 = 2 : ? (typed 3). */
var ratioEq = oneKey("nf:ratio-eq", "An equal ratio (6 : 9 = 2 : ?)", RATIO_TAGS, 3, (_k, r) => [
	int(r, 0, RATIOS.length - 1),
	int(r, 2, 5),
	int(r, 0, 1)
], (_k, [ri, k, flip]) => {
	if (!isInt(ri, 0, RATIOS.length - 1) || !isInt(k, 2, 5) || !isInt(flip, 0, 1)) return null;
	const [lo, hi] = RATIOS[ri];
	const [a, b] = flip ? [hi, lo] : [lo, hi];
	return withMistakes({
		parts: [
			String(k * a),
			":",
			String(k * b),
			"=",
			String(a),
			":",
			"?"
		],
		spoken: `${k * a} to ${k * b} equals ${a} to what?`,
		answer: b
	}, {
		"kept the same difference": a + k * (b - a),
		"gave the big number": k * b,
		"gave the scale factor": k,
		"gave the top number": a,
		"one too many": b + 1,
		"one too few": b - 1
	});
});
/** Share 20 in the ratio 2 : 3, the bigger part (typed 12, two steps). */
var ratioShare = oneKey("nf:ratio-share", "Sharing in a ratio, the bigger part (share 20 as 2 : 3)", RATIO_TAGS, 2, (_k, r) => [int(r, 0, RATIOS.length - 1), int(r, 2, 6)], (_k, [ri, k]) => {
	if (!isInt(ri, 0, RATIOS.length - 1) || !isInt(k, 2, 6)) return null;
	const [a, b] = RATIOS[ri];
	const total = k * (a + b);
	return withMistakes({
		parts: [
			"Bigger part",
			"=",
			"?"
		],
		prompt: `Share ${total} in the ratio ${a} : ${b}.`,
		spoken: `Share ${total} in the ratio ${a} to ${b}. How much is the bigger part?`,
		answer: k * b
	}, {
		"gave the smaller part": k * a,
		"gave one share": k,
		"gave the number of shares": a + b,
		"took the bigger ratio number off the total": total - b,
		"halved the total": total / 2
	});
});
/** 3 red to 7 blue and 18 red: how many blue (typed 42, two steps). */
var ratioBlue = oneKey("nf:ratio-blue", "Using a ratio to find a count (3 red to 7 blue, 18 red)", RATIO_TAGS, 3, (_k, r) => [
	int(r, 2, 8),
	int(r, 2, 9),
	int(r, 2, 6)
], (_k, [a, b, k]) => {
	if (!isInt(a, 2, 8) || !isInt(b, 2, 9) || !isInt(k, 2, 6) || a === b) return null;
	return withMistakes({
		parts: [
			"Blue",
			"=",
			"?"
		],
		prompt: `${a} red to ${b} blue. There are ${k * a} red.`,
		spoken: `${a} red to ${b} blue. There are ${k * a} red. How many blue?`,
		answer: k * b
	}, {
		"kept the same difference": k * a + (b - a),
		"gave the ratio number": b,
		"gave the scale factor": k,
		"gave the total shares times the scale": (a + b) * k,
		"added the ratio number to the red": k * a + b
	});
});
var NOTES$3 = [
	10,
	20,
	50
];
/** Change from $20 for $13.60 (typed 6.4). */
var change = oneKey("nf:change", "Change from a note ($20 for $13.60)", MONEY_TAGS, 2, (_k, r) => [pickOne(r, NOTES$3), int(r, 11, 79)], (_k, [pay, t]) => {
	if (!NOTES$3.includes(pay) || !isInt(t, 11, 79) || t % 10 === 0) return null;
	const cost = pay * 100 - t * 10;
	const whole = Math.floor(cost / 100);
	const answer = tidy(t * 10 / 100);
	return withMistakes({
		parts: [
			`$${pay}`,
			"−",
			dollars(cost),
			"=",
			"$",
			"?"
		],
		spoken: `You pay ${pay} dollars for something that costs ${whole} dollars ${cost % 100}. What is the change in dollars?`,
		answer,
		input: "decimal",
		prompt: "What is the change?"
	}, {
		"ignored the cents": pay - whole,
		"took the cents the wrong way round": tidy(pay - whole - 1 + cost % 100 / 100),
		[RIGHT10]: answer * 10,
		[LEFT10]: answer / 10,
		"one dollar too many": answer + 1,
		"one dollar too few": answer - 1
	});
});
/** $4.37 in cash is $4.40 (typed 4.4). A cent digit of 5 is left out: only clear cases. */
var CENTS = [
	1,
	2,
	3,
	4,
	6,
	7,
	8,
	9
];
var cash = oneKey("nf:cash", "Cash rounding to the nearest 10c ($4.37)", MONEY_TAGS, 3, (_k, r) => [
	int(r, 1, 19),
	int(r, 0, 9),
	pickOne(r, CENTS)
], (_k, [d, t, u]) => {
	if (!isInt(d, 1, 19) || !isInt(t, 0, 9) || !CENTS.includes(u)) return null;
	const cents = d * 100 + t * 10 + u;
	const down = d * 100 + t * 10;
	const answer = tidy((u < 5 ? down : down + 10) / 100);
	return withMistakes({
		parts: [
			dollars(cents),
			"≈",
			"$",
			"?"
		],
		spoken: `${d} dollars and ${t * 10 + u} cents, rounded to the nearest 10 cents, is how many dollars?`,
		answer,
		input: "decimal",
		prompt: "Cash rounding: nearest 10c."
	}, {
		"rounded the wrong way": tidy((u < 5 ? down + 10 : down) / 100),
		"rounded to the nearest dollar": Math.round(cents / 100),
		"rounded to the nearest 5c": tidy(Math.round(cents / 5) * 5 / 100),
		[RIGHT10]: answer * 10
	});
});
/** 3.4567 to 3 decimal places = 3.457 (typed). */
var round3 = oneKey("nf:round-3dp", "Rounding to 3 decimal places (3.4567)", ROUND_TAGS, 2, (_k, r) => [int(r, 1, 9), int(r, 1, 9999)], (_k, [w, n]) => {
	if (!isInt(w, 1, 9) || !isInt(n, 1, 9999) || n % 10 === 0) return null;
	const digits = String(n).padStart(4, "0");
	const total = w * 1e4 + n;
	const answer = tidy(Math.round(total / 10) / 1e3);
	return withMistakes({
		parts: [
			`${w}.${digits}`,
			"≈",
			"?"
		],
		spoken: `${w} point ${digits.split("").join(" ")}, rounded to 3 decimal places, is what?`,
		answer,
		input: "decimal",
		prompt: "Round to 3 decimal places."
	}, {
		"cut off after 3 places (truncated)": tidy(Math.floor(total / 10) / 1e3),
		"rounded to 2 places": tidy(Math.round(total / 100) / 100),
		"rounded to 1 place": tidy(Math.round(total / 1e3) / 10),
		"rounded up every time": tidy((Math.floor(total / 10) + 1) / 1e3)
	});
});
var FTIMES = [
	2,
	3,
	4,
	5,
	6
].flatMap((b) => [
	2,
	3,
	4,
	5,
	6
].flatMap((d) => propers(b).flatMap((a) => propers(d).map((c) => ({
	a,
	b,
	c,
	d
})))));
/** 2/3 × 3/4 = 1/2. */
var fTimes = oneKey("nf:ftimes", "A fraction times a fraction (⅔ × ¾)", FTIMES_TAGS, 3, (_k, r) => withPick(r, int(r, 0, FTIMES.length - 1)), (_k, [i, slot, salt]) => {
	if (!isInt(i, 0, FTIMES.length - 1) || !goodPick(slot, salt)) return null;
	const { a, b, c, d } = FTIMES[i];
	const right = simple(a * c, b * d);
	const parts = [
		frac(a, b),
		"×",
		frac(c, d),
		"=",
		"?"
	];
	const named = {
		"added the tops and the bottoms": lab(a + c, b + d),
		"did not simplify": lab(a * c, b * d),
		"crossed the wrong way (flipped the second fraction)": lab(a * d, b * c),
		"multiplied the tops, added the bottoms": lab(a * c, b + d),
		"multiplied the tops, kept one bottom": lab(a * c, b),
		"multiplied the tops, kept the other bottom": lab(a * c, d)
	};
	return fracPick({
		parts,
		spoken: talk(parts),
		fact: `${parts[0]} × ${parts[2]} = ${right}`
	}, right, named, slot, salt);
});
var NUMFACT_FAMILIES = Object.fromEntries([
	decTenth,
	decTens,
	decHund,
	decDiv,
	estTimes,
	fAdd,
	fSub,
	fDivWhole,
	fDivFrac,
	pcOff,
	pcMore,
	pcSwap,
	ratioEq,
	ratioShare,
	ratioBlue,
	change,
	cash,
	round3,
	fTimes
].map((f) => [f.keys[0], f]));
var NUMFACT_SKILL_KEYS = {
	"decimal-facts": [
		"nf:dec-tenth",
		"nf:dec-tens",
		"nf:dec-hund",
		"nf:dec-div"
	],
	estimate: ["nf:est-times"],
	"fraction-add-easy": ["nf:fadd", "nf:fsub"],
	"fraction-divide": ["nf:fdiv-whole", "nf:fdiv-frac"],
	"percent-change": [
		"nf:pc-off",
		"nf:pc-more",
		"nf:pc-swap"
	],
	ratio: [
		"nf:ratio-eq",
		"nf:ratio-share",
		"nf:ratio-blue"
	],
	money: ["nf:change", "nf:cash"],
	"round-thousandth": ["nf:round-3dp"],
	"fraction-times": ["nf:ftimes"]
};
/** The two-step types: 12 seconds to count as quick. */
var NUMFACT_SLOW_KEYS = [
	"nf:pc-off",
	"nf:pc-more",
	"nf:ratio-share",
	"nf:ratio-blue"
];
/** The ladder rows, in order (Year 7 first). `tiny` is the short name (20 characters at most). */
var NUMFACT_LADDER = [
	{
		id: "decimal-facts",
		label: "Decimals times and divided by a whole number (0.7 × 5)",
		tiny: "Decimal facts",
		stage: "fractions-decimals-percentages",
		year: 7,
		tags: DEC_TAGS
	},
	{
		id: "estimate",
		label: "Estimating by rounding (14.7 × 5)",
		tiny: "Estimating",
		stage: "fractions-decimals-percentages",
		year: 7,
		tags: EST_TAGS$1
	},
	{
		id: "fraction-add-easy",
		label: "Adding and taking away fractions with related bottoms (½ + ¼)",
		tiny: "Add easy fractions",
		stage: "fractions-decimals-percentages",
		year: 7,
		tags: FADD_TAGS
	},
	{
		id: "fraction-divide",
		label: "Dividing with fractions (4 ÷ ⅓, ½ ÷ 3)",
		tiny: "Divide fractions",
		stage: "fractions-decimals-percentages",
		year: 7,
		tags: FDIV_TAGS
	},
	{
		id: "percent-change",
		label: "Discounts, increases and the swap trick (20% off $40)",
		tiny: "Percent change",
		stage: "fractions-decimals-percentages",
		year: 7,
		tags: PCT_TAGS
	},
	{
		id: "ratio",
		label: "Ratio (6 : 9 = 2 : ?, share 20 as 2 : 3)",
		tiny: "Ratio",
		stage: "fractions-decimals-percentages",
		year: 7,
		tags: RATIO_TAGS
	},
	{
		id: "money",
		label: "Change and cash rounding ($20 for $13.60)",
		tiny: "Change, cash round",
		stage: "fractions-decimals-percentages",
		year: 7,
		tags: MONEY_TAGS
	},
	{
		id: "round-thousandth",
		label: "Rounding to a thousandth (3.4567)",
		tiny: "Round to thousandth",
		stage: "fractions-decimals-percentages",
		year: 8,
		tags: ROUND_TAGS
	},
	{
		id: "fraction-times",
		label: "A fraction times a fraction (⅔ × ¾)",
		tiny: "Fraction times",
		stage: "fractions-decimals-percentages",
		year: 8,
		tags: FTIMES_TAGS
	}
];
//#endregion
//#region shared/maths/skillPacks/measureSkills.ts
/**
* Measurement and geometry facts, Year 7 and 8 (docs/plans/ladder-7-8/PLAN.md section 3e, card Y7).
*
* Every question is one number to type, answerable in about 8 seconds (12 for the two-step types in MEASURE_SLOW_KEYS). Angle
* and shape questions come with a small picture (shared/maths/figure.ts): the parts and prompt say everything, the picture is
* extra and its '?' label is the thing asked. All answers are typed (never below zero); decimals use the decimal pad.
*
* Types:
*   metric             (Y7) metric:km-m  metric:l-ml  metric:mm-cm  metric:cm-m  metric:g-kg
*   time-convert       (Y7) mtime:frac-h  mtime:h-min  mtime:min-h
*   formulas           (Y7) formula:rect-area  formula:rect-perim  formula:tri-area  formula:cube-vol  formula:cuboid-vol  formula:square-side
*   angle-facts        (Y7) angle:tri-third  angle:line  angle:line3  angle:point  angle:isosceles
*   polygon-angles     (Y7) polygon:exterior  polygon:sum
*   compass-degrees    (Y7) compass:turn  compass:from-n
*   metric-area-volume (Y8) unitsq:cm2  unitsq:m2  unitsq:ml-cm3  unitsq:l-cm3  unitsq:m3-l
*   circle-parts       (Y8) circle:diam  circle:radius
*/
var Y7_METRIC = ["MS.Y7.MEA.ME.P1"];
var Y7_TIME = ["MS.Y8.MEA.ME.P10"];
var Y7_FORMULA = [
	"MS.Y7.MEA.ME.P2",
	"MS.Y7.MEA.ME.P3",
	"MS.Y7.MEA.ME.P4"
];
var Y7_ANGLE = ["MS.Y7.GEO.SR.P5"];
var Y7_POLY = ["MS.Y8.GEO.SR.P2", "MS.Y8.GEO.SR.P3"];
var Y7_COMPASS = ["MS.Y7.GEO.PW.P1"];
var Y8_UNITS = ["MS.Y8.MEA.ME.P2", "MS.Y8.MEA.ME.P3"];
var Y8_CIRCLE = ["MS.Y8.GEO.SH.P1"];
/** A number as shown: 8.5, 0.45, 3500. */
var show$2 = (n) => String(tidy(n));
/** A typed question: decimal pad when the answer isn't whole. Null when fewer than three named mistakes are left. */
function typed$6(base, named) {
	const answer = tidy(base.answer);
	return withMistakes({
		...base,
		answer,
		...Number.isInteger(answer) ? {} : { input: "decimal" }
	}, named);
}
var SAY$2 = {
	km: "kilometres",
	m: "metres",
	mm: "millimetres",
	cm: "centimetres",
	L: "litres",
	mL: "millilitres",
	g: "grams",
	kg: "kilograms"
};
/** "3.5 km = ? m": a number and a unit, and the unit it is asked in. `value` comes from the first number, `answer` from it. */
function metric(key, label, from, to, lo, hi, value, answer) {
	return oneKey(key, label, Y7_METRIC, 1, (_k, r) => {
		for (;;) {
			const n = int(r, lo, hi);
			if (n % 10 !== 0) return [n];
		}
	}, (_k, [n]) => {
		if (!isInt(n, lo, hi) || n % 10 === 0) return null;
		const v = value(n);
		const a = tidy(answer(n));
		const parts = [
			`${show$2(v)} ${from}`,
			"=",
			"?",
			to
		];
		const spoken = `${show$2(v)} ${SAY$2[from]} equals how many ${SAY$2[to]}?`;
		const wrongPower = {
			"one zero too many": a * 10,
			"one zero too few": a / 10,
			"two zeros too many": a * 100,
			"two zeros too few": a / 100,
			"forgot to convert": v
		};
		return typed$6({
			parts,
			spoken,
			answer: a
		}, wrongPower);
	});
}
var kmM = metric("metric:km-m", "Kilometres to metres (3.5 km)", "km", "m", 11, 99, (n) => n / 10, (n) => n * 100);
var lMl = metric("metric:l-ml", "Litres to millilitres (2.4 L)", "L", "mL", 11, 99, (n) => n / 10, (n) => n * 100);
var mmCm = metric("metric:mm-cm", "Millimetres to centimetres (85 mm)", "mm", "cm", 11, 99, (n) => n, (n) => n / 10);
var cmM = metric("metric:cm-m", "Centimetres to metres (240 cm)", "cm", "m", 11, 49, (n) => n * 10, (n) => n / 10);
/** "450 g = ? kg": grams in steps of 50, to under a kilogram. */
var gKg = oneKey("metric:g-kg", "Grams to kilograms (450 g)", Y7_METRIC, 1, (_k, r) => [int(r, 1, 19)], (_k, [k]) => {
	if (!isInt(k, 1, 19)) return null;
	const g = k * 50;
	const a = g / 1e3;
	return typed$6({
		parts: [
			`${g} g`,
			"=",
			"?",
			"kg"
		],
		spoken: `${g} grams equals how many kilograms?`,
		answer: a
	}, {
		"one zero too many": a * 10,
		"two zeros too many": a * 100,
		"one zero too few": a / 10,
		"three zeros too many": a * 1e3,
		"forgot to convert": g
	});
});
var FRACS = [
	[1, 4],
	[1, 2],
	[3, 4],
	[1, 3],
	[2, 3],
	[1, 6],
	[1, 5],
	[2, 5]
];
/** "3/4 h = ? min". */
var fracH = oneKey("mtime:frac-h", "Part of an hour in minutes (3/4 h)", Y7_TIME, 1, (_k, r) => [int(r, 0, FRACS.length - 1)], (_k, [i]) => {
	if (!isInt(i, 0, FRACS.length - 1)) return null;
	const [n, d] = FRACS[i];
	const a = 60 * n / d;
	return typed$6({
		parts: [
			`${n}/${d} h`,
			"=",
			"?",
			"min"
		],
		spoken: `${n === 1 && d === 2 ? "Half an hour" : `${spokenFraction(`${n}/${d}`)} of an hour`} equals how many minutes?`,
		answer: a
	}, {
		"took it of 100 minutes": 100 * n / d,
		"gave the top number": n,
		"gave the bottom number": d,
		"one step too many": 60 * (n + 1) / d,
		"one step too few": 60 * (n - 1) / d || NaN,
		doubled: a * 2
	});
});
/** "2 h 15 min = ? min". */
var hMin = oneKey("mtime:h-min", "Hours and minutes in minutes (2 h 15 min)", Y7_TIME, 2, (_k, r) => [int(r, 1, 4), int(r, 1, 11) * 5], (_k, [h, m]) => {
	if (!isInt(h, 1, 4) || !isInt(m, 5, 55) || m % 5 !== 0) return null;
	const a = h * 60 + m;
	return typed$6({
		parts: [
			`${h} h ${m} min`,
			"=",
			"?",
			"min"
		],
		spoken: `${h} ${h === 1 ? "hour" : "hours"} ${m} minutes equals how many minutes?`,
		answer: a
	}, {
		"100 minutes in an hour": h * 100 + m,
		"added the numbers": h + m,
		"forgot the hours": m,
		"one hour short": a - 60,
		"one hour too many": a + 60
	});
});
/** "150 min = 2 h ? min". */
var minH = oneKey("mtime:min-h", "Minutes as hours and minutes (150 min)", Y7_TIME, 2, (_k, r) => [int(r, 1, 4), int(r, 1, 11) * 5], (_k, [h, m]) => {
	if (!isInt(h, 1, 4) || !isInt(m, 5, 55) || m % 5 !== 0) return null;
	const total = h * 60 + m;
	return typed$6({
		parts: [
			`${total} min`,
			"=",
			`${h} h`,
			"?",
			"min"
		],
		spoken: `${total} minutes equals ${h} ${h === 1 ? "hour" : "hours"} and how many minutes?`,
		answer: m
	}, {
		"100 minutes in an hour": total - 100 * h,
		"took off 100 once": total - 100,
		"did not take off the hours": total,
		"counted back to the next hour": 60 - m,
		"left an hour in": m + 60
	});
});
var cm$1 = (n) => `${n} cm`;
/** "Area = ? cm²" for a rectangle. */
var rectArea = oneKey("formula:rect-area", "Area of a rectangle (6 cm by 4 cm)", Y7_FORMULA, 2, (_k, r) => rectRoll(r), (_k, [w, h]) => {
	if (!isInt(w, 3, 12) || !isInt(h, 2, 9) || w === h) return null;
	return typed$6({
		parts: [
			"Area",
			"=",
			"?",
			"cm²"
		],
		spoken: `A rectangle is ${w} centimetres by ${h} centimetres. What is its area in square centimetres?`,
		prompt: `A rectangle ${w} cm by ${h} cm`,
		figure: {
			kind: "rectangle",
			width: cm$1(w),
			height: cm$1(h),
			inside: "?"
		},
		answer: w * h
	}, {
		"added the sides": w + h,
		"found the perimeter": 2 * (w + h),
		"doubled the product": 2 * w * h,
		"one row short": w * (h - 1),
		"one row too many": w * (h + 1)
	});
});
/** "Perimeter = ? cm" for a rectangle (two steps). */
var rectPerim = oneKey("formula:rect-perim", "Perimeter of a rectangle (6 cm by 4 cm)", Y7_FORMULA, 2, (_k, r) => rectRoll(r), (_k, [w, h]) => {
	if (!isInt(w, 3, 12) || !isInt(h, 2, 9) || w === h) return null;
	return typed$6({
		parts: [
			"Perimeter",
			"=",
			"?",
			"cm"
		],
		spoken: `A rectangle is ${w} centimetres by ${h} centimetres. What is its perimeter in centimetres?`,
		prompt: `A rectangle ${w} cm by ${h} cm`,
		figure: {
			kind: "rectangle",
			width: cm$1(w),
			height: cm$1(h),
			inside: "Perimeter\n?"
		},
		answer: 2 * (w + h)
	}, {
		"added two sides only": w + h,
		"found the area": w * h,
		"added three sides": 2 * w + h,
		"doubled the longer side": 2 * Math.max(w, h),
		"one side left out": w + 2 * h
	});
});
function rectRoll(r) {
	for (;;) {
		const w = int(r, 3, 12);
		const h = int(r, 2, 9);
		if (w !== h) return [w, h];
	}
}
/** "Area = ? cm²" for a triangle from its base and height (two steps). */
var triArea = oneKey("formula:tri-area", "Area of a triangle (base 8 cm, height 5 cm)", Y7_FORMULA, 2, (_k, r) => {
	for (;;) {
		const b = int(r, 4, 14);
		const h = int(r, 3, 9);
		if (b * h % 2 === 0) return [b, h];
	}
}, (_k, [b, h]) => {
	if (!isInt(b, 4, 14) || !isInt(h, 3, 9) || b * h % 2 !== 0) return null;
	return typed$6({
		parts: [
			"Area",
			"=",
			"?",
			"cm²"
		],
		spoken: `A triangle has a base of ${b} centimetres and a height of ${h} centimetres. What is its area in square centimetres?`,
		prompt: `A triangle: base ${b} cm, height ${h} cm`,
		figure: {
			kind: "triangle-area",
			base: cm$1(b),
			height: cm$1(h),
			inside: "?"
		},
		answer: b * h / 2
	}, {
		"forgot to halve": b * h,
		"added them": b + h,
		"halved twice": b * h / 4,
		"doubled it": 2 * b * h,
		"halved one and added": b / 2 + h
	});
});
/** "Volume = ? cm³" for a cube. */
var cubeVol = oneKey("formula:cube-vol", "Volume of a cube (3 cm sides)", Y7_FORMULA, 1, (_k, r) => [int(r, 2, 6)], (_k, [s]) => {
	if (!isInt(s, 2, 6)) return null;
	return typed$6({
		parts: [
			"Volume",
			"=",
			"?",
			"cm³"
		],
		spoken: `A cube has sides of ${s} centimetres. What is its volume in cubic centimetres?`,
		prompt: `A cube with ${s} cm sides`,
		figure: {
			kind: "cuboid",
			length: cm$1(s),
			width: "",
			height: "",
			cube: true
		},
		answer: s ** 3
	}, {
		"times three": 3 * s,
		"squared it": s * s,
		"found the surface": 6 * s * s,
		"added three sides": s * 3 + 3,
		"times two": 2 * s
	});
});
/** "Volume = ? cm³" for a box: length, width, height (two steps). */
var cuboidVol = oneKey("formula:cuboid-vol", "Volume of a box (5 by 3 by 2 cm)", Y7_FORMULA, 3, (_k, r) => [
	int(r, 2, 8),
	int(r, 2, 5),
	int(r, 2, 5)
], (_k, [l, w, h]) => {
	if (!isInt(l, 2, 8) || !isInt(w, 2, 5) || !isInt(h, 2, 5)) return null;
	return typed$6({
		parts: [
			"Volume",
			"=",
			"?",
			"cm³"
		],
		spoken: `A box is ${l} ${l === 1 ? "centimetre" : "centimetres"} long, ${w} ${w === 1 ? "centimetre" : "centimetres"} wide and ${h} ${h === 1 ? "centimetre" : "centimetres"} high. What is its volume in cubic centimetres?`,
		prompt: `A box: length ${l} cm, width ${w} cm, height ${h} cm`,
		figure: {
			kind: "cuboid",
			length: cm$1(l),
			width: cm$1(w),
			height: cm$1(h)
		},
		answer: l * w * h
	}, {
		"added the sides": l + w + h,
		"only length times width": l * w,
		"only width times height": w * h,
		"only length times height": l * h,
		"times two sides and added": l * w + h
	});
});
/** "Square, perimeter 36 cm: side = ? cm". */
var squareSide = oneKey("formula:square-side", "Side of a square from its perimeter (36 cm)", Y7_FORMULA, 1, (_k, r) => [int(r, 2, 12) * 4], (_k, [p]) => {
	if (!isInt(p, 8, 48) || p % 4 !== 0) return null;
	const s = p / 4;
	return typed$6({
		parts: [
			"Side",
			"=",
			"?",
			"cm"
		],
		spoken: `A square has a perimeter of ${p} centimetres. How long is one side in centimetres?`,
		prompt: `A square with a perimeter of ${p} cm`,
		figure: {
			kind: "rectangle",
			width: "?",
			height: "?",
			inside: `Perimeter\n${p} cm`
		},
		answer: s
	}, {
		"halved it": p / 2,
		"gave the perimeter": p,
		"divided by 3": p / 3,
		"squared the side": s * s,
		"took off 4": p - 4
	});
});
var deg$2 = (n) => `${n}°`;
var round5 = (r, lo, hi) => int(r, lo / 5, hi / 5) * 5;
/** "50° + 60° + ?° = 180°". */
var triThird = oneKey("angle:tri-third", "The third angle of a triangle (50°, 60°)", Y7_ANGLE, 2, (_k, r) => {
	for (;;) {
		const a = round5(r, 20, 100);
		const b = round5(r, 20, 100);
		if (a + b <= 150) return [a, b];
	}
}, (_k, [a, b]) => {
	if (!isInt(a, 20, 100) || !isInt(b, 20, 100) || a % 5 || b % 5 || a + b > 150) return null;
	return typed$6({
		parts: [
			deg$2(a),
			"+",
			deg$2(b),
			"+",
			"?°",
			"=",
			"180°"
		],
		spoken: `A triangle has angles of ${a} degrees and ${b} degrees. What is the third angle?`,
		prompt: "The angles in a triangle",
		figure: {
			kind: "triangle",
			angles: [
				deg$2(a),
				deg$2(b),
				"?"
			]
		},
		answer: 180 - a - b
	}, {
		"used 360": 360 - a - b,
		"added them": a + b,
		"forgot one angle": 180 - a,
		"forgot the other angle": 180 - b,
		"used 90": 90 - a - b || NaN
	});
});
/** "115° + ?° = 180°". */
var lineAngle = oneKey("angle:line", "Angles on a straight line (115°)", Y7_ANGLE, 1, (_k, r) => {
	for (;;) {
		const a = round5(r, 20, 160);
		if (a !== 90) return [a];
	}
}, (_k, [a]) => {
	if (!isInt(a, 20, 160) || a % 5 || a === 90) return null;
	return typed$6({
		parts: [
			deg$2(a),
			"+",
			"?°",
			"=",
			"180°"
		],
		spoken: `Angles on a straight line: ${a} degrees and what?`,
		prompt: "Angles on a straight line",
		figure: {
			kind: "line",
			angles: [deg$2(a), "?"]
		},
		answer: 180 - a
	}, {
		"used 360": 360 - a,
		"used 90": 90 - a,
		"added to 180": 180 + a,
		"gave the angle itself": a,
		"off by 10": 180 - a + 10
	});
});
/** "40° + 75° + ?° = 180°" on a line (three angles). */
var line3 = oneKey("angle:line3", "Three angles on a straight line (40°, 75°)", Y7_ANGLE, 2, (_k, r) => {
	for (;;) {
		const a = round5(r, 20, 100);
		const b = round5(r, 20, 100);
		if (a + b <= 150) return [a, b];
	}
}, (_k, [a, b]) => {
	if (!isInt(a, 20, 100) || !isInt(b, 20, 100) || a % 5 || b % 5 || a + b > 150) return null;
	return typed$6({
		parts: [
			deg$2(a),
			"+",
			deg$2(b),
			"+",
			"?°",
			"=",
			"180°"
		],
		spoken: `Angles on a straight line: ${a} degrees, ${b} degrees and what?`,
		prompt: "Angles on a straight line",
		figure: {
			kind: "line",
			angles: [
				deg$2(a),
				deg$2(b),
				"?"
			]
		},
		answer: 180 - a - b
	}, {
		"used 360": 360 - a - b,
		"added them": a + b,
		"forgot one angle": 180 - a,
		"forgot the other angle": 180 - b
	});
});
/** "130° + 100° + ?° = 360°" round a point. */
var pointAngle = oneKey("angle:point", "Angles round a point (130°, 100°)", Y7_ANGLE, 2, (_k, r) => {
	for (;;) {
		const a = round5(r, 60, 150);
		const b = round5(r, 60, 150);
		if (a + b <= 280) return [a, b];
	}
}, (_k, [a, b]) => {
	if (!isInt(a, 60, 150) || !isInt(b, 60, 150) || a % 5 || b % 5 || a + b > 280) return null;
	return typed$6({
		parts: [
			deg$2(a),
			"+",
			deg$2(b),
			"+",
			"?°",
			"=",
			"360°"
		],
		spoken: `Angles round a point: ${a} degrees, ${b} degrees and what?`,
		prompt: "Angles round a point",
		figure: {
			kind: "point",
			angles: [
				deg$2(a),
				deg$2(b),
				"?"
			]
		},
		answer: 360 - a - b
	}, {
		"used 180": 180 - a - b || NaN,
		"added them": a + b,
		"forgot one angle": 360 - a,
		"forgot the other angle": 360 - b,
		"off by 10": 360 - a - b + 10
	});
});
/** Isosceles triangle: the top angle is given, the two base angles are equal, find one of them (two steps). */
var isosceles = oneKey("angle:isosceles", "A base angle of an isosceles triangle (top angle 40°)", Y7_ANGLE, 1, (_k, r) => {
	for (;;) {
		const t = 20 + 10 * int(r, 0, 8);
		if (t !== 60) return [t];
	}
}, (_k, [t]) => {
	if (!isInt(t, 20, 100) || t % 10 || t === 60) return null;
	const base = (180 - t) / 2;
	return typed$6({
		parts: [
			"Base angle",
			"=",
			"?°"
		],
		spoken: `An isosceles triangle has a top angle of ${t} degrees. The two base angles are equal. What is one base angle?`,
		prompt: `An isosceles triangle: the top angle is ${t}° and the two base angles are equal`,
		figure: {
			kind: "triangle",
			angles: [
				"?",
				"?",
				deg$2(t)
			],
			equal: "two"
		},
		answer: base
	}, {
		"forgot to share": 180 - t,
		"used 360": (360 - t) / 2,
		"gave the top angle": t,
		"halved the top angle": t / 2,
		"used 90": 90 - t
	});
});
var POLYGONS$1 = [
	[3, "triangle"],
	[4, "square"],
	[5, "pentagon"],
	[6, "hexagon"],
	[8, "octagon"],
	[9, "nonagon"],
	[10, "decagon"],
	[12, "dodecagon"]
];
var SUM_SIDES = [
	4,
	5,
	6,
	7,
	8,
	9,
	10,
	12
];
var polyName$1 = (n) => POLYGONS$1.find(([s]) => s === n)?.[1] ?? { 7: "heptagon" }[n] ?? `${n}-sided shape`;
/** "Exterior angle of a regular hexagon = ?°". */
var exterior = oneKey("polygon:exterior", "Exterior angle of a regular polygon (hexagon)", Y7_POLY, 1, (_k, r) => [POLYGONS$1[int(r, 0, POLYGONS$1.length - 1)][0]], (_k, [n]) => {
	const found = POLYGONS$1.find(([s]) => s === n);
	if (!found) return null;
	const a = 360 / n;
	return typed$6({
		parts: [
			"Exterior angle",
			"=",
			"?°"
		],
		spoken: `What is the exterior angle of a regular ${found[1]} with ${n} sides?`,
		prompt: `A regular ${found[1]} (${n} sides)`,
		figure: {
			kind: "polygon",
			sides: n,
			label: "?"
		},
		answer: a
	}, {
		"found the inside angle": 180 - a,
		"found the angle sum": (n - 2) * 180,
		"divided 180 by the sides": 180 / n,
		"gave the number of sides": n,
		"one side too many": 360 / (n + 1),
		"one side too few": 360 / (n - 1)
	});
});
/** "Angle sum = ?°": the inside angles of a polygon (two steps). */
var interiorSum = oneKey("polygon:sum", "Interior angle sum of a polygon (pentagon)", Y7_POLY, 1, (_k, r) => [SUM_SIDES[int(r, 0, SUM_SIDES.length - 1)]], (_k, [n]) => {
	if (!SUM_SIDES.includes(n)) return null;
	const name = polyName$1(n);
	return typed$6({
		parts: [
			"Angle sum",
			"=",
			"?°"
		],
		spoken: `What do the inside angles of a ${name} with ${n} sides add up to?`.replace(" a octagon", " an octagon"),
		prompt: `Inside angles of ${/^[aeiou]/.test(name) ? "an" : "a"} ${name} (${n} sides)`,
		figure: {
			kind: "polygon",
			sides: n,
			label: ""
		},
		answer: (n - 2) * 180
	}, {
		"sides times 180": n * 180,
		"one triangle too many": (n - 1) * 180,
		"one triangle too few": (n - 3) * 180,
		"sides times 90": n * 90,
		"gave the outside angles": 360,
		"took 2 off after": n * 180 - 2
	});
});
var POINTS = [
	"N",
	"NE",
	"E",
	"SE",
	"S",
	"SW",
	"W",
	"NW"
];
var POINT_SAY = [
	"north",
	"north-east",
	"east",
	"south-east",
	"south",
	"south-west",
	"west",
	"north-west"
];
/** "N to SE clockwise = ?°". */
var turn = oneKey("compass:turn", "Turning clockwise between compass points (N to SE)", Y7_COMPASS, 2, (_k, r) => [int(r, 0, 7), int(r, 1, 7)], (_k, [from, steps]) => {
	if (!isInt(from, 0, 7) || !isInt(steps, 1, 7)) return null;
	const to = (from + steps) % 8;
	const a = steps * 45;
	return typed$6({
		parts: [
			POINTS[from],
			"to",
			POINTS[to],
			"=",
			"?°"
		],
		spoken: `Turning clockwise from ${POINT_SAY[from]} to ${POINT_SAY[to]} is how many degrees?`,
		prompt: "Turn clockwise",
		figure: {
			kind: "compass",
			from: POINTS[from],
			to: POINTS[to]
		},
		answer: a
	}, {
		"turned anticlockwise": 360 - a,
		"counted the points": steps,
		"one point too far": a + 45,
		"one point short": a - 45,
		"used 90 a point": steps * 90
	});
});
/** "NE is ?° from N". */
var fromN = oneKey("compass:from-n", "Compass point in degrees from north (NE is 45°)", Y7_COMPASS, 1, (_k, r) => [int(r, 1, 7)], (_k, [k]) => {
	if (!isInt(k, 1, 7)) return null;
	const a = k * 45;
	return typed$6({
		parts: [
			POINTS[k],
			"is",
			"?°",
			"from",
			"N"
		],
		spoken: `${POINT_SAY[k]} is how many degrees clockwise from north?`,
		prompt: "Turn clockwise from north",
		figure: {
			kind: "compass",
			from: "N",
			to: POINTS[k]
		},
		answer: a
	}, {
		"turned anticlockwise": 360 - a,
		"counted the points": k,
		"one point too far": a + 45,
		"one point short": a - 45,
		"used 90 a point": k * 90
	});
});
/** "1 m² = ? cm²" and the like: the unit pair's factor times a small number. */
/** Square and cubic units said in full, one and many: "1 square metre", "how many square centimetres". */
var UNIT_SAY = {
	"mm²": ["square millimetre", "square millimetres"],
	"cm²": ["square centimetre", "square centimetres"],
	"m²": ["square metre", "square metres"],
	"cm³": ["cubic centimetre", "cubic centimetres"],
	"m³": ["cubic metre", "cubic metres"],
	mL: ["millilitre", "millilitres"],
	L: ["litre", "litres"]
};
function unitPair(key, label, from, to, factor, nums, named) {
	return oneKey(key, label, Y8_UNITS, 1, (_k, r) => [nums[int(r, 0, nums.length - 1)]], (_k, [n]) => {
		if (!nums.includes(n)) return null;
		return typed$6({
			parts: [
				`${n} ${from}`,
				"=",
				"?",
				to
			],
			spoken: `${n} ${UNIT_SAY[from][n === 1 ? 0 : 1]} equals how many ${UNIT_SAY[to][1]}?`,
			answer: n * factor
		}, named(n));
	});
}
var cm2 = unitPair("unitsq:cm2", "Square centimetres to square millimetres", "cm²", "mm²", 100, [
	1,
	2,
	3,
	5,
	10
], (n) => ({
	"used 10": n * 10,
	"one zero too many": n * 1e3,
	"two zeros too many": n * 1e4,
	"forgot to convert": n
}));
var m2 = unitPair("unitsq:m2", "Square metres to square centimetres", "m²", "cm²", 1e4, [
	1,
	2,
	3,
	5
], (n) => ({
	"used 100": n * 100,
	"used 1000": n * 1e3,
	"one zero too many": n * 1e5,
	"forgot to convert": n
}));
var mlCm3 = unitPair("unitsq:ml-cm3", "Millilitres to cubic centimetres", "mL", "cm³", 1, [
	1,
	2,
	5,
	10,
	25,
	50,
	250,
	500
], (n) => ({
	"times 10": n * 10,
	"times 100": n * 100,
	"times 1000": n * 1e3,
	"one more": n + 1
}));
var lCm3 = unitPair("unitsq:l-cm3", "Litres to cubic centimetres", "L", "cm³", 1e3, [
	1,
	2,
	3,
	5
], (n) => ({
	"used 100": n * 100,
	"used 10": n * 10,
	"one zero too many": n * 1e4,
	"forgot to convert": n
}));
var m3L = unitPair("unitsq:m3-l", "Cubic metres to litres", "m³", "L", 1e3, [
	1,
	2,
	3,
	5
], (n) => ({
	"used 100": n * 100,
	"used 10000": n * 1e4,
	"used a million": n * 1e6,
	"forgot to convert": n
}));
/** "Radius 7 cm: diameter = ? cm". */
var diameter = oneKey("circle:diam", "Diameter from the radius (radius 7)", Y8_CIRCLE, 1, (_k, r) => [int(r, 2, 25)], (_k, [rad]) => {
	if (!isInt(rad, 2, 25)) return null;
	return typed$6({
		parts: [
			"Diameter",
			"=",
			"?",
			"cm"
		],
		spoken: `A circle has a radius of ${rad} centimetres. What is its diameter in centimetres?`,
		prompt: `A circle with radius ${rad} cm`,
		figure: {
			kind: "circle",
			radius: cm$1(rad),
			diameter: "?"
		},
		answer: 2 * rad
	}, {
		"halved it": rad / 2,
		"squared it": rad * rad,
		"added 2": rad + 2,
		"times three": 3 * rad,
		"gave the radius": rad
	});
});
/** "Diameter 18 cm: radius = ? cm". */
var radius = oneKey("circle:radius", "Radius from the diameter (diameter 18)", Y8_CIRCLE, 1, (_k, r) => [int(r, 2, 25) * 2], (_k, [d]) => {
	if (!isInt(d, 4, 50) || d % 2 !== 0) return null;
	return typed$6({
		parts: [
			"Radius",
			"=",
			"?",
			"cm"
		],
		spoken: `A circle has a diameter of ${d} centimetres. What is its radius in centimetres?`,
		prompt: `A circle with diameter ${d} cm`,
		figure: {
			kind: "circle",
			radius: "?",
			diameter: cm$1(d)
		},
		answer: d / 2
	}, {
		"doubled it": 2 * d,
		"quartered it": d / 4,
		"took off 2": d - 2,
		"added 2": d + 2,
		"gave the diameter": d
	});
});
var MEASURE_FAMILIES$1 = Object.fromEntries([
	kmM,
	lMl,
	mmCm,
	cmM,
	gKg,
	fracH,
	hMin,
	minH,
	rectArea,
	rectPerim,
	triArea,
	cubeVol,
	cuboidVol,
	squareSide,
	triThird,
	lineAngle,
	line3,
	pointAngle,
	isosceles,
	exterior,
	interiorSum,
	turn,
	fromN,
	cm2,
	m2,
	mlCm3,
	lCm3,
	m3L,
	diameter,
	radius
].map((f) => [f.keys[0], f]));
//#endregion
//#region shared/maths/skillPacks/y78.ts
var CARDS$1 = [
	{
		name: "Negative numbers",
		families: INTEGER_FAMILIES,
		keys: INTEGER_SKILL_KEYS,
		slow: INTEGER_SLOW_KEYS,
		ladder: INTEGER_LADDER
	},
	{
		name: "Powers, primes and factors",
		families: POWER_FAMILIES,
		keys: POWER_SKILL_KEYS,
		slow: POWER_SLOW_KEYS,
		ladder: POWER_LADDER
	},
	{
		name: "Decimals, fractions, percentages, ratio and money",
		families: NUMFACT_FAMILIES,
		keys: NUMFACT_SKILL_KEYS,
		slow: NUMFACT_SLOW_KEYS,
		ladder: NUMFACT_LADDER
	},
	{
		name: "Algebra",
		families: ALGEBRA_FAMILIES,
		keys: ALGEBRA_SKILL_KEYS,
		slow: ALGEBRA_SLOW_KEYS,
		ladder: ALGEBRA_LADDER
	},
	{
		name: "Measurement and angles",
		families: MEASURE_FAMILIES$1,
		keys: {
			metric: [
				"metric:km-m",
				"metric:l-ml",
				"metric:mm-cm",
				"metric:cm-m",
				"metric:g-kg"
			],
			"time-convert": [
				"mtime:frac-h",
				"mtime:h-min",
				"mtime:min-h"
			],
			formulas: [
				"formula:rect-area",
				"formula:rect-perim",
				"formula:tri-area",
				"formula:cube-vol",
				"formula:cuboid-vol",
				"formula:square-side"
			],
			"angle-facts": [
				"angle:tri-third",
				"angle:line",
				"angle:line3",
				"angle:point",
				"angle:isosceles"
			],
			"polygon-angles": ["polygon:exterior", "polygon:sum"],
			"compass-degrees": ["compass:turn", "compass:from-n"],
			"metric-area-volume": [
				"unitsq:cm2",
				"unitsq:m2",
				"unitsq:ml-cm3",
				"unitsq:l-cm3",
				"unitsq:m3-l"
			],
			"circle-parts": ["circle:diam", "circle:radius"]
		},
		slow: [
			"mtime:h-min",
			"mtime:min-h",
			"formula:rect-perim",
			"formula:tri-area",
			"formula:cuboid-vol",
			"angle:isosceles",
			"polygon:sum"
		],
		ladder: [
			{
				id: "metric",
				label: "Metric conversions (3.5 km in m)",
				tiny: "Metric units",
				stage: "measurement-geometry",
				year: 7,
				tags: Y7_METRIC
			},
			{
				id: "time-convert",
				label: "Time conversions (2 h 15 min in min)",
				tiny: "Hours and minutes",
				stage: "measurement-geometry",
				year: 7,
				tags: Y7_TIME
			},
			{
				id: "formulas",
				label: "Area, perimeter and volume formulas",
				tiny: "Area and volume",
				stage: "measurement-geometry",
				year: 7,
				tags: Y7_FORMULA
			},
			{
				id: "angle-facts",
				label: "Missing angles",
				tiny: "Missing angles",
				stage: "measurement-geometry",
				year: 7,
				tags: Y7_ANGLE
			},
			{
				id: "polygon-angles",
				label: "Angles in polygons",
				tiny: "Polygon angles",
				stage: "measurement-geometry",
				year: 7,
				tags: Y7_POLY
			},
			{
				id: "compass-degrees",
				label: "Compass points in degrees",
				tiny: "Compass degrees",
				stage: "measurement-geometry",
				year: 7,
				tags: Y7_COMPASS
			},
			{
				id: "metric-area-volume",
				label: "Area and volume units (1 m² in cm²)",
				tiny: "Area, volume units",
				stage: "measurement-geometry",
				year: 8,
				tags: Y8_UNITS
			},
			{
				id: "circle-parts",
				label: "Radius and diameter",
				tiny: "Radius, diameter",
				stage: "measurement-geometry",
				year: 8,
				tags: Y8_CIRCLE
			}
		]
	},
	{
		name: "Averages and chance",
		families: DATA_FAMILIES,
		keys: DATA_SKILL_KEYS,
		slow: DATA_SLOW_KEYS,
		ladder: DATA_LADDER
	}
];
var Y78_FAMILIES = Object.assign({}, ...CARDS$1.map((c) => c.families));
var Y78_SKILL_KEYS = Object.assign({}, ...CARDS$1.map((c) => c.keys));
var Y78_SLOW_KEYS = CARDS$1.flatMap((c) => c.slow);
var rows = CARDS$1.flatMap((c) => c.ladder);
var Y78_LADDER = [...rows.filter((r) => r.year === 7), ...rows.filter((r) => r.year === 8)];
Object.fromEntries(rows.map((r) => [r.id, r.tiny]));
CARDS$1.map((c) => ({
	name: c.name,
	skills: c.ladder
}));
//#endregion
//#region shared/maths/skillPacks/y6Chance.ts
/**
* Year 6 ladder skills: Chance, data, patterns and fractions (docs/plans/ladder-y6/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
* James: fluency, not working out. Every question is one typed number or one tap of four, from facts a pupil just knows.
*
* Types:
*   chance-words    chw:event  chw:number
*   spinner         spin:part  spin:rest
*   mean-range-y6   mr6:range  mr6:mean (slow)
*   pattern-next    pat6:next  pat6:step  pat6:gap
*   true-false-y6   tf6:fact  tf6:sides
*   fraction-add-y6 fa6:same  fa6:double
*/
var CHW_TAGS = ["MS.Y5.PRO.EP.P2", "MS.Y5.PRO.EP.P3"];
var SPIN_TAGS = ["MS.Y6.PRO.EP.P3", "MS.Y6.PRO.EP.P4"];
var MR_TAGS = ["MS.Y6.STA.DK.P2", "MS.Y6.STA.DK.P3"];
var PAT_TAGS$3 = ["MS.Y6.ALG.ER.P2"];
var TF_TAGS$1 = ["MS.Y6.ALG.ER.P1"];
var FA_TAGS$1 = ["MS.Y5.NUM.RN.P11"];
var WORDS = [
	"impossible",
	"unlikely",
	"even chance",
	"likely",
	"certain"
];
var NUMBERS = [
	"0",
	"0.1",
	"0.5",
	"0.9",
	"1"
];
var cap$2 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Everyday events with a clear answer (an index into WORDS). */
var EVENTS = [
	["Rolling a 7 on a dice", 0],
	["Rolling a 10 on a dice", 0],
	["A coin landing heads", 2],
	["A coin landing tails", 2],
	["Rolling an even number on a dice", 2],
	["Rolling a number less than 6 on a dice", 3],
	["Rolling a number more than 1 on a dice", 3],
	["Rolling a 6 on a dice", 1],
	["Rolling a 1 on a dice", 1],
	["Monday coming after Sunday", 4],
	["Rolling a number less than 7 on a dice", 4],
	["Winter coming after autumn", 4]
];
var WORD_SLIPS$1 = {
	impossible: [
		"thought it was unlikely",
		"thought it was an even chance",
		"thought it was likely",
		"thought it was certain"
	],
	unlikely: [
		"thought it was impossible",
		"thought it was an even chance",
		"thought it was likely",
		"thought it was certain"
	],
	"even chance": [
		"thought it was impossible",
		"thought it was unlikely",
		"thought it was likely",
		"thought it was certain"
	],
	likely: [
		"thought it was impossible",
		"thought it was unlikely",
		"thought it was an even chance",
		"thought it was certain"
	],
	certain: [
		"thought it was impossible",
		"thought it was unlikely",
		"thought it was an even chance",
		"thought it was likely"
	]
};
var wordNamed = (right) => {
	const others = WORDS.filter((w) => w !== right);
	return Object.fromEntries(others.map((w, i) => [WORD_SLIPS$1[right][i], w]));
};
var chwEvent = oneKey("chw:event", "Chance word for an everyday event (rolling a 7 on a dice)", CHW_TAGS, 3, (_k, r) => [int(r, 0, EVENTS.length - 1), ...rollPick(r)], (_k, [i, slot, salt]) => {
	if (!isInt(i, 0, EVENTS.length - 1) || !goodPick(slot, salt)) return null;
	const [event, w] = EVENTS[i];
	const right = WORDS[w];
	const made = pick({
		parts: [
			event,
			"is",
			"?"
		],
		spoken: `${event}. How likely is it?`,
		fact: `${event} is ${right}`
	}, right, wordNamed(right), {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "How likely is it?"
	} : null;
});
var chwNumber = oneKey("chw:number", "Chance word and its number on the 0 to 1 scale (a chance of 0.9 is likely)", CHW_TAGS, 4, (_k, r) => [
	int(r, 0, 1),
	int(r, 0, 4),
	...rollPick(r)
], (_k, [dir, w, slot, salt]) => {
	if (!isInt(dir, 0, 1) || !isInt(w, 0, 4) || !goodPick(slot, salt)) return null;
	const word = WORDS[w];
	const num = NUMBERS[w];
	if (dir === 0) {
		const made = pick({
			parts: [
				`A chance of ${num}`,
				"means",
				"?"
			],
			spoken: `The chance is ${num}. Which chance word fits?`,
			fact: `A chance of ${num} means ${word}`
		}, word, wordNamed(word), {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: "Which chance word fits?"
		} : null;
	}
	const named = {};
	NUMBERS.forEach((n, i) => {
		if (i !== w) named[`gave the number for ${WORDS[i]}`] = n;
	});
	const made = pick({
		parts: [
			cap$2(word),
			"is a chance of",
			"?"
		],
		spoken: `What number is the chance "${word}"?`,
		fact: `${cap$2(word)} is a chance of ${num}`
	}, num, named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which number fits?"
	} : null;
});
var COLOURS = [
	"red",
	"blue",
	"green",
	"yellow"
];
var simpleFrac = (n, d) => {
	const g = gcd$2(n, d);
	return frac(n / g, d / g);
};
/** A fraction label under one, or nothing (dropped) when it would be one or more, or zero. */
var labUnder = (n, d) => Number.isInteger(n) && Number.isInteger(d) && n > 0 && d > n ? simpleFrac(n, d) : "";
var labels = (named) => Object.fromEntries(Object.entries(named).filter(([, v]) => v !== ""));
/** n equal parts, k shaded, with no shortening needed. */
var spinOk = (n, k, c) => isInt(n, 2, 10) && isInt(k, 1, 9) && k < n && gcd$2(k, n) === 1 && isInt(c, 0, COLOURS.length - 1);
var spinPart = oneKey("spin:part", "Chance of a colour on a spinner (3 of 8 parts red: chance of red)", SPIN_TAGS, 5, (_k, r) => [
	int(r, 2, 10),
	int(r, 1, 9),
	int(r, 0, COLOURS.length - 1),
	...rollPick(r)
], (_k, [n, k, c, slot, salt]) => {
	if (!spinOk(n, k, c) || !goodPick(slot, salt)) return null;
	const colour = COLOURS[c];
	const right = frac(k, n);
	const text = `A spinner has ${n} equal parts. ${k} ${k === 1 ? "is" : "are"} ${colour}.`;
	const made = pick({
		parts: [
			`Chance of ${colour}`,
			"=",
			"?"
		],
		spoken: `${text} What is the chance of ${colour}?`,
		fact: `The chance of ${colour} is ${right}`
	}, right, labels({
		["gave the chance of not " + colour]: labUnder(n - k, n),
		"put it over the other parts": labUnder(k, n - k),
		"one over the number shaded": labUnder(1, k),
		"one over the number of parts": labUnder(1, n),
		"other parts over the shaded": labUnder(n - k, k)
	}), {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: text,
		figure: {
			kind: "spinner",
			parts: n,
			shaded: k,
			colour
		}
	} : null;
});
var spinRest = oneKey("spin:rest", "Chance of not (chance of red is 3/8, chance of not red)", SPIN_TAGS, 5, (_k, r) => [
	int(r, 2, 10),
	int(r, 1, 9),
	int(r, 0, COLOURS.length - 1),
	...rollPick(r)
], (_k, [n, k, c, slot, salt]) => {
	if (!spinOk(n, k, c) || !goodPick(slot, salt)) return null;
	const colour = COLOURS[c];
	const given = frac(k, n);
	const right = frac(n - k, n);
	const made = pick({
		parts: [
			`Chance of not ${colour}`,
			"=",
			"?"
		],
		spoken: `The chance of ${colour} is ${spokenLabel(given)}. What is the chance of not ${colour}?`,
		fact: `The chance of not ${colour} is ${right}`
	}, right, labels({
		["gave the chance of " + colour]: labUnder(k, n),
		"one over the number of parts": labUnder(1, n),
		"one over the top": labUnder(1, k),
		"put the top over what is left": labUnder(k, n - k)
	}), {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: `The chance of ${colour} is ${given}`,
		figure: {
			kind: "spinner",
			parts: n,
			shaded: k,
			colour
		}
	} : null;
});
var listPrompt = (nums) => `The numbers ${nums.join(", ")}`;
function about(word, nums, answer, named) {
	return withMistakes({
		parts: [
			word,
			"=",
			"?"
		],
		spoken: `${listPrompt(nums)}. What is the ${word.toLowerCase()}?`,
		answer,
		prompt: listPrompt(nums)
	}, named);
}
var mr6Range = oneKey("mr6:range", "The range of four or five numbers up to 20", MR_TAGS, null, (_k, r) => {
	const set = /* @__PURE__ */ new Set();
	const count = int(r, 4, 5);
	while (set.size < count) set.add(int(r, 1, 20));
	return [...set];
}, (_k, nums) => {
	if (!isInt(nums.length, 4, 5) || !nums.every((n) => isInt(n, 1, 20)) || new Set(nums).size !== nums.length) return null;
	const hi = Math.max(...nums);
	const lo = Math.min(...nums);
	if (hi - lo < 3) return null;
	return about("Range", nums, hi - lo, {
		"gave the biggest number": hi,
		"gave the smallest number": lo,
		"added the biggest and smallest": hi + lo,
		"took the first from the last": Math.abs(nums[nums.length - 1] - nums[0]),
		"one too many": hi - lo + 1,
		"one too few": hi - lo - 1
	});
});
var mr6Mean = oneKey("mr6:mean", "The mean of two or three small numbers (total 30 or less)", MR_TAGS, null, (_k, r) => {
	for (;;) {
		const count = int(r, 2, 3);
		const nums = Array.from({ length: count }, () => int(r, 1, 15));
		const total = nums.reduce((a, b) => a + b, 0);
		if (total <= 30 && total % count === 0 && total / count >= 2 && new Set(nums).size > 1) return nums;
	}
}, (_k, nums) => {
	const count = nums.length;
	if (!isInt(count, 2, 3) || !nums.every((n) => isInt(n, 1, 15))) return null;
	const total = nums.reduce((a, b) => a + b, 0);
	if (total > 30 || total % count !== 0 || total / count < 2 || new Set(nums).size < 2) return null;
	return about("Mean", nums, total / count, {
		"gave the total": total,
		"divided by one too many": total / (count + 1),
		"gave the biggest number": Math.max(...nums),
		"gave the range": Math.max(...nums) - Math.min(...nums),
		"one too many": total / count + 1,
		"one too few": total / count - 1,
		"gave the middle number": [...nums].sort((a, b) => a - b)[Math.floor(count / 2)]
	});
});
var terms = (start, step) => [
	0,
	1,
	2,
	3
].map((i) => start + i * step);
var patOk$3 = (start, step) => isInt(start, 1, 20) && isInt(step, 2, 10);
var pat6Next = oneKey("pat6:next", "The next number in a growing pattern (4, 7, 10, 13)", PAT_TAGS$3, 2, (_k, r) => [int(r, 1, 20), int(r, 2, 10)], (_k, [start, step]) => {
	if (!patOk$3(start, step)) return null;
	const shown = terms(start, step);
	const last = shown[3];
	return withMistakes({
		parts: [...shown.map((n) => `${n},`), "?"],
		prompt: "What comes next?",
		spoken: `${shown.join(", ")}, what comes next?`,
		answer: last + step
	}, {
		"repeated the last number": last,
		"added the last two numbers": last + shown[2],
		"one more": last + step + 1,
		"one less": last + step - 1,
		"jumped twice": last + 2 * step,
		"went back a step": last - step,
		"added one": last + 1
	});
});
var pat6Step = oneKey("pat6:step", "How much a growing pattern goes up by (4, 7, 10, 13)", PAT_TAGS$3, 2, (_k, r) => [int(r, 1, 20), int(r, 2, 10)], (_k, [start, step]) => {
	if (!patOk$3(start, step)) return null;
	const shown = terms(start, step);
	return withMistakes({
		parts: [
			shown.join(", "),
			"goes up by",
			"?"
		],
		prompt: "How much does it go up by?",
		spoken: `${shown.join(", ")}. How much does it go up by each time?`,
		answer: step
	}, {
		"gave the last number": shown[3],
		"gave the first number": shown[0],
		"gave the total change": 3 * step,
		"one more": step + 1,
		"one less": step - 1,
		"counted the numbers": 4,
		"added the first two": shown[0] + shown[1]
	});
});
var pat6Gap = oneKey("pat6:gap", "The missing number in a growing pattern (4, 7, ?, 13)", PAT_TAGS$3, 3, (_k, r) => [
	int(r, 1, 20),
	int(r, 2, 10),
	int(r, 1, 2)
], (_k, [start, step, gap]) => {
	if (!patOk$3(start, step) || !isInt(gap, 1, 2)) return null;
	const shown = terms(start, step);
	const answer = shown[gap];
	return withMistakes({
		parts: shown.map((n, i) => i === gap ? "?," : i === 3 ? String(n) : `${n},`),
		prompt: "What number is missing?",
		spoken: `${shown.map((n, i) => i === gap ? "what" : String(n)).join(", ")}. What number is missing?`,
		answer
	}, {
		"repeated the number before": shown[gap - 1],
		"gave the number after": shown[gap + 1],
		"one more": answer + 1,
		"one less": answer - 1,
		"gave the step": step,
		"added the two neighbours": shown[gap - 1] + shown[gap + 1]
	});
});
var spokenSide = (s) => s.replace(/×/g, "times").replace(/\+/g, "plus");
/** Two sides and four signs to tap: the right one is < or ≤ (or > or ≥) the right way round; the sides are never equal. */
function sentence(left, lv, right, rv, lenient, swap, slot, salt) {
	if (lv === rv || !isInt(lenient, 0, 1) || !isInt(swap, 0, 1) || !goodPick(slot, salt)) return null;
	const [first, second, fv, sv] = swap ? [
		right,
		left,
		rv,
		lv
	] : [
		left,
		right,
		lv,
		rv
	];
	const less = fv < sv;
	const truth = less ? lenient ? "≤" : "<" : lenient ? "≥" : ">";
	const wrongSigns = less ? [
		">",
		"≥",
		"="
	] : [
		"<",
		"≤",
		"="
	];
	const names = [
		"turned the sign round",
		"turned the sign round (or equal)",
		"thought they were equal"
	];
	const named = Object.fromEntries(wrongSigns.map((s, i) => [names[i], s]));
	const spoken = `Which sign goes between ${spokenSide(first)} and ${spokenSide(second)}?`;
	const made = pick({
		parts: [
			first,
			"?",
			second
		],
		spoken,
		fact: `${first} ${truth} ${second} is true`
	}, truth, named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which sign makes it true?"
	} : null;
}
var tf6Fact = oneKey("tf6:fact", "True or false: a times-table fact against a round number (8 × 7 ≤ 60)", TF_TAGS$1, 7, (_k, r) => [
	int(r, 2, 10),
	int(r, 2, 10),
	int(r, 2, 20),
	int(r, 0, 1),
	int(r, 0, 1),
	...rollPick(r)
], (_k, [a, b, c5, lenient, swap, slot, salt]) => {
	if (!isInt(a, 2, 10) || !isInt(b, 2, 10) || !isInt(c5, 2, 20)) return null;
	const lv = a * b;
	const c = c5 * 5;
	if (lv < 12 || Math.abs(lv - c) > 8) return null;
	return sentence(`${a} × ${b}`, lv, String(c), c, lenient, swap, slot, salt);
});
var tf6Sides = oneKey("tf6:sides", "True or false: two easy facts (6 × 4 ≥ 5 × 5, 30 + 12 > 6 × 7)", TF_TAGS$1, 9, (_k, r) => [
	int(r, 2, 9),
	int(r, 2, 9),
	int(r, 0, 1),
	int(r, 2, 9),
	int(r, 2, 12),
	int(r, 0, 1),
	int(r, 0, 1),
	...rollPick(r)
], (_k, [a, b, kind, c, d, lenient, swap, slot, salt]) => {
	if (!isInt(a, 2, 9) || !isInt(b, 2, 9) || !isInt(kind, 0, 1) || !isInt(c, 2, 9) || !isInt(d, 2, 12)) return null;
	const lv = a * b;
	const [rightText, rv] = kind === 0 ? [`${c} × ${d}`, c * d] : [`${c * 5} + ${d}`, c * 5 + d];
	if (kind === 0 && d > 9) return null;
	if (lv < 12 || rv < 12 || Math.abs(lv - rv) > 8) return null;
	return sentence(`${a} × ${b}`, lv, rightText, rv, lenient, swap, slot, salt);
});
var fracBase = (parts, right, named, slot, salt) => {
	const made = pick({
		parts,
		spoken: talk(parts),
		fact: `${parts.slice(0, 3).join(" ")} = ${right}`
	}, right, labels(named), {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Give the answer as a fraction."
	} : null;
};
/** Same bottom: 2/5 + 1/5, 5/8 − 2/8. The answer is under one and needs no shortening. */
var SAME$2 = [];
for (let b = 3; b <= 10; b++) for (let a = 1; a < b; a++) for (let c = 1; c < b; c++) {
	if (gcd$2(a, b) !== 1 || gcd$2(c, b) !== 1) continue;
	if (a + c < b && gcd$2(a + c, b) === 1) SAME$2.push({
		op: "add",
		a,
		b,
		c,
		d: b
	});
	if (a > c && gcd$2(a - c, b) === 1) SAME$2.push({
		op: "sub",
		a,
		b,
		c,
		d: b
	});
}
/** One bottom twice the other: 1/2 + 1/4, 1/4 + 1/8, 1/5 + 1/10, 1/2 − 1/4, 1 − 1/4. */
var DOUBLE = [];
for (const [b, d] of [
	[2, 4],
	[4, 8],
	[5, 10]
]) for (let a = 1; a < b; a++) for (let c = 1; c < d; c++) {
	if (gcd$2(a, b) !== 1 || gcd$2(c, d) !== 1) continue;
	const big = a * (d / b);
	if (big + c < d && gcd$2(big + c, d) === 1) {
		DOUBLE.push({
			op: "add",
			a,
			b,
			c,
			d
		});
		DOUBLE.push({
			op: "add",
			a: c,
			b: d,
			c: a,
			d: b
		});
	}
	if (big > c && gcd$2(big - c, d) === 1) DOUBLE.push({
		op: "sub",
		a,
		b,
		c,
		d
	});
}
for (const d of [
	2,
	4,
	5,
	8,
	10
]) for (let c = 1; c < d; c++) if (gcd$2(c, d) === 1 && c * 2 <= d + 1) DOUBLE.push({
	op: "one",
	a: 1,
	b: 1,
	c,
	d
});
function makeSum(list, i, slot, salt) {
	if (!isInt(i, 0, list.length - 1) || !goodPick(slot, salt)) return null;
	const { op, a, b, c, d } = list[i];
	if (op === "one") return fracBase([
		"1",
		"−",
		frac(c, d),
		"=",
		"?"
	], frac(d - c, d), {
		"gave the fraction taken away": labUnder(c, d),
		"one over what is left": labUnder(1, d - c),
		"one too many on the top": labUnder(d - c + 1, d),
		"one too few on the top": labUnder(d - c - 1, d)
	}, slot, salt);
	const bottom = Math.max(b, d);
	const x = a * (bottom / b);
	const y = c * (bottom / d);
	const parts = [
		frac(a, b),
		op === "add" ? "+" : "−",
		frac(c, d),
		"=",
		"?"
	];
	const topRight = op === "add" ? x + y : x - y;
	const right = frac(topRight, bottom);
	const named = op === "add" ? {
		"added the tops and the bottoms": labUnder(a + c, b + d),
		"added the tops, kept the bigger bottom": labUnder(a + c, bottom),
		"added the tops, kept the smaller bottom": labUnder(a + c, Math.min(b, d)),
		"took away instead": labUnder(Math.abs(x - y), bottom),
		"one too many on the top": labUnder(topRight + 1, bottom)
	} : {
		"subtracted the tops, kept the bigger bottom": labUnder(a - c, bottom),
		"subtracted the tops and the bottoms": labUnder(a - c, Math.abs(b - d) || 0),
		"added instead": labUnder(x + y, bottom),
		"gave the first fraction": labUnder(a, b),
		"one too many on the top": labUnder(topRight + 1, bottom),
		"one too few on the top": labUnder(topRight - 1, bottom)
	};
	return fracBase(parts, right, Object.fromEntries(Object.entries(named).map(([k, v]) => [k, v])), slot, salt);
}
var fa6Same = oneKey("fa6:same", "Adding or taking away fractions with the same bottom (2/5 + 1/5)", FA_TAGS$1, 3, (_k, r) => [int(r, 0, SAME$2.length - 1), ...rollPick(r)], (_k, [i, slot, salt]) => makeSum(SAME$2, i, slot, salt));
var fa6Double = oneKey("fa6:double", "Adding or taking away simple fractions (½ + ¼, 1 − ¼)", FA_TAGS$1, 3, (_k, r) => [int(r, 0, DOUBLE.length - 1), ...rollPick(r)], (_k, [i, slot, salt]) => makeSum(DOUBLE, i, slot, salt));
var CHANCE_FAMILIES = Object.fromEntries([
	chwEvent,
	chwNumber,
	spinPart,
	spinRest,
	mr6Range,
	mr6Mean,
	pat6Next,
	pat6Step,
	pat6Gap,
	tf6Fact,
	tf6Sides,
	fa6Same,
	fa6Double
].map((f) => [f.keys[0], f]));
var CHANCE_SKILL_KEYS = {
	"chance-words": ["chw:event", "chw:number"],
	spinner: ["spin:part", "spin:rest"],
	"mean-range-y6": ["mr6:range", "mr6:mean"],
	"pattern-next": [
		"pat6:next",
		"pat6:step",
		"pat6:gap"
	],
	"true-false-y6": ["tf6:fact", "tf6:sides"],
	"fraction-add-y6": ["fa6:same", "fa6:double"]
};
var CHANCE_SLOW_KEYS = ["mr6:mean"];
var CHANCE_LADDER = [
	{
		id: "chance-words",
		label: "Chance words and the 0 to 1 scale",
		tiny: "Chance words",
		stage: "data-chance",
		after: "fdp-equivalents",
		tags: CHW_TAGS,
		year: 5
	},
	{
		id: "spinner",
		label: "Chance on a spinner",
		tiny: "Spinner chance",
		stage: "data-chance",
		after: "chance-words",
		tags: SPIN_TAGS
	},
	{
		id: "mean-range-y6",
		label: "Mean and range",
		tiny: "Mean and range",
		stage: "data-chance",
		after: "percent-of",
		tags: MR_TAGS
	},
	{
		id: "pattern-next",
		label: "Growing patterns",
		tiny: "Growing patterns",
		stage: "algebra",
		after: "whole-from-fraction",
		tags: PAT_TAGS$3
	},
	{
		id: "true-false-y6",
		label: "True or false with < > ≤ ≥",
		tiny: "True or false ≤ ≥",
		stage: "algebra",
		after: "bedmas",
		tags: TF_TAGS$1
	},
	{
		id: "fraction-add-y6",
		label: "Adding simple fractions (½ + ¼)",
		tiny: "Add simple fractions",
		stage: "fractions-decimals-percentages",
		after: "equivalent-fractions",
		tags: FA_TAGS$1,
		year: 5
	}
];
//#endregion
//#region shared/maths/skillPacks/y6Measure.ts
/**
* Year 6 ladder skills: Measurement and angles (docs/plans/ladder-y6/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
*
* Fluency only: one typed number in about 8 seconds, friendly numbers (halves, quarters, times-table facts, multiples of 10).
* Only the two-step area and volume types are in MEASURE_SLOW_KEYS.
*
* Types:
*   metric-y6 : m6:small  m6:big  m6:mixed
*   area-y6   : area6:rect  area6:tri  area6:box
*   angles-y6 : ang6:line  ang6:point  ang6:opposite
*/
var METRIC_TAGS$1 = ["MS.Y6.MEA.ME.P3"];
var AREA_TAGS = [
	"MS.Y6.MEA.ME.P5",
	"MS.Y6.MEA.ME.P4",
	"MS.Y5.MEA.ME.P4"
];
var ANGLE_TAGS$1 = ["MS.Y6.MEA.ME.P8", "MS.Y6.MEA.ME.P7"];
/** A number as shown: 2.5, 0.25, 3500. */
var show$1 = (n) => String(tidy(n));
/** At most two decimal places: nothing odder than 0.25 is shown or offered. */
var twoDp$1 = (n) => Math.round(n * 100) / 100 === n;
/** A typed question: decimal pad when the answer isn't whole. Null when fewer than three named mistakes are left. */
function typed$5(base, named) {
	const answer = tidy(base.answer);
	return withMistakes({
		...base,
		answer,
		...Number.isInteger(answer) ? {} : { input: "decimal" }
	}, named, { ok: twoDp$1 });
}
var SAY$1 = {
	m: "metres",
	cm: "centimetres",
	L: "litres",
	mL: "millilitres",
	g: "grams",
	kg: "kilograms",
	"cm²": "square centimetres",
	"m²": "square metres"
};
/** [big unit, small unit, small units in one big unit]. */
var UNITS$3 = [
	[
		"kg",
		"g",
		1e3
	],
	[
		"L",
		"mL",
		1e3
	],
	[
		"m",
		"cm",
		100
	]
];
/** "2.5 kg = ? g": a half-step or tenth-step number of the big unit, asked in the small one. */
var small = oneKey("m6:small", "Big unit to small unit (2.5 kg in g)", METRIC_TAGS$1, 2, (_k, r) => {
	const u = int(r, 0, 2);
	return u === 2 ? [u, int(r, 2, 30)] : [u, int(r, 1, 18)];
}, (_k, [u, k]) => {
	if (!isInt(u, 0, 2) || !isInt(k, u === 2 ? 2 : 1, u === 2 ? 30 : 18)) return null;
	const [big, little, per] = UNITS$3[u];
	const v = tidy(k / (u === 2 ? 10 : 2));
	const a = tidy(v * per);
	return typed$5({
		parts: [
			`${show$1(v)} ${big}`,
			"=",
			"?",
			little
		],
		spoken: `${show$1(v)} ${SAY$1[big]} equals how many ${SAY$1[little]}?`,
		answer: a
	}, {
		"one zero too few": a / 10,
		"one zero too many": a * 10,
		"forgot to convert": v,
		"two zeros too many": a * 100,
		"used 100 for 1000": v * (per === 1e3 ? 100 : 1e3)
	});
});
/** "2500 g = ? kg": quarter-steps (or half-metres) of the big unit, asked in the big one. */
var big = oneKey("m6:big", "Small unit to big unit (2500 g in kg)", METRIC_TAGS$1, 2, (_k, r) => [int(r, 0, 2), int(r, 1, 12)], (_k, [u, k]) => {
	if (!isInt(u, 0, 2) || !isInt(k, 1, 12)) return null;
	const [bigU, little, per] = UNITS$3[u];
	const v = u === 2 ? k * 50 : k * 250;
	const a = tidy(v / per);
	return typed$5({
		parts: [
			`${v} ${little}`,
			"=",
			"?",
			bigU
		],
		spoken: `${v} ${SAY$1[little]} equals how many ${SAY$1[bigU]}?`,
		answer: a
	}, {
		"one zero too many": a * 10,
		"one zero too few": a / 10,
		"two zeros too many": a * 100,
		"forgot to convert": v,
		"used 1000 for 100": v / (per === 1e3 ? 100 : 1e3)
	});
});
var SMALL_PARTS = [
	[
		250,
		500,
		750
	],
	[
		250,
		500,
		750
	],
	[
		25,
		50,
		75
	]
];
/** "10 kg 500 g = ? kg". */
var mixed$1 = oneKey("m6:mixed", "Mixed units to one unit (10 kg 500 g in kg)", METRIC_TAGS$1, 3, (_k, r) => [
	int(r, 0, 2),
	int(r, 1, 12),
	int(r, 0, 2)
], (_k, [u, x, i]) => {
	if (!isInt(u, 0, 2) || !isInt(x, 1, 12) || !isInt(i, 0, 2)) return null;
	const [bigU, little, per] = UNITS$3[u];
	const y = SMALL_PARTS[u][i];
	const a = tidy(x + y / per);
	return typed$5({
		parts: [
			`${x} ${bigU} ${y} ${little}`,
			"=",
			"?",
			bigU
		],
		spoken: `${x} ${SAY$1[bigU]} ${y} ${SAY$1[little]} equals how many ${SAY$1[bigU]}?`,
		answer: a
	}, {
		"forgot the small part": x,
		"added the two numbers": x + y,
		"ran the digits together": Number(`${x}${y}`),
		"small part ten times too big": x + y / (per / 10),
		"small part ten times too small": x + y / (per * 10),
		"ten times too big": a * 10
	});
});
var UNIT_SIZES = ["cm", "m"];
/** "Area = ? cm²" for a rectangle with times-table sides. */
var rect$1 = oneKey("area6:rect", "Area of a rectangle (4 cm by 6 cm)", AREA_TAGS, 3, (_k, r) => [
	int(r, 2, 10),
	int(r, 2, 10),
	int(r, 0, 1)
], (_k, [w, h, u]) => {
	if (!isInt(w, 2, 10) || !isInt(h, 2, 10) || !isInt(u, 0, 1)) return null;
	const unit = UNIT_SIZES[u];
	return typed$5({
		parts: [
			"Area",
			"=",
			"?",
			`${unit}²`
		],
		spoken: `A rectangle is ${w} ${SAY$1[unit]} by ${h} ${SAY$1[unit]}. What is its area in ${SAY$1[`${unit}²`]}?`,
		prompt: `A rectangle ${w} ${unit} by ${h} ${unit}`,
		figure: {
			kind: "rectangle",
			width: `${w} ${unit}`,
			height: `${h} ${unit}`,
			inside: "?"
		},
		answer: w * h
	}, {
		"added the sides": w + h,
		"found the perimeter": 2 * (w + h),
		"doubled the product": 2 * w * h,
		"one row short": w * (h - 1),
		"one row too many": w * (h + 1)
	});
});
/** "Area = ? cm²" for a right-angled triangle: base times height, halved. Base is even so the half is whole. */
var tri = oneKey("area6:tri", "Area of a right-angled triangle (base 8 cm, height 5 cm)", AREA_TAGS, 3, (_k, r) => [
	int(r, 1, 5) * 2,
	int(r, 2, 10),
	int(r, 0, 1)
], (_k, [b, h, u]) => {
	if (!isInt(b, 2, 10) || b % 2 !== 0 || !isInt(h, 2, 10) || !isInt(u, 0, 1)) return null;
	const unit = UNIT_SIZES[u];
	return typed$5({
		parts: [
			"Area",
			"=",
			"?",
			`${unit}²`
		],
		spoken: `A right-angled triangle has a base of ${b} ${SAY$1[unit]} and a height of ${h} ${SAY$1[unit]}. What is its area in ${SAY$1[`${unit}²`]}?`,
		prompt: `A right-angled triangle: base ${b} ${unit}, height ${h} ${unit}`,
		figure: {
			kind: "triangle-area",
			base: `${b} ${unit}`,
			height: `${h} ${unit}`,
			inside: "?",
			right: true
		},
		answer: b * h / 2
	}, {
		"forgot to halve": b * h,
		"added them": b + h,
		"doubled it": 2 * b * h,
		"halved one and added": b / 2 + h,
		"halved the height only": b * Math.floor(h / 2)
	});
});
/** "Volume = ? cm³" for a small box. */
var box = oneKey("area6:box", "Volume of a box (4 by 3 by 2 cm)", AREA_TAGS, 3, (_k, r) => {
	for (;;) {
		const p = [
			int(r, 1, 5),
			int(r, 1, 5),
			int(r, 1, 5)
		];
		if (p[0] * p[1] * p[2] <= 60 && p[0] * p[1] * p[2] > 1) return p;
	}
}, (_k, [l, w, h]) => {
	if (!isInt(l, 1, 5) || !isInt(w, 1, 5) || !isInt(h, 1, 5) || l * w * h > 60) return null;
	return typed$5({
		parts: [
			"Volume",
			"=",
			"?",
			"cm³"
		],
		spoken: `A box is ${l} ${l === 1 ? "centimetre" : "centimetres"} long, ${w} ${w === 1 ? "centimetre" : "centimetres"} wide and ${h} ${h === 1 ? "centimetre" : "centimetres"} high. What is its volume in cubic centimetres?`,
		prompt: `A box: length ${l} cm, width ${w} cm, height ${h} cm`,
		figure: {
			kind: "cuboid",
			length: `${l} cm`,
			width: `${w} cm`,
			height: `${h} cm`
		},
		answer: l * w * h
	}, {
		"added the sides": l + w + h,
		"only length times width": l * w,
		"only width times height": w * h,
		"only length times height": l * h,
		"times two sides and added": l * w + h
	});
});
var deg$1 = (n) => `${n}°`;
var tens$1 = (r, lo, hi) => int(r, lo / 10, hi / 10) * 10;
var isTens$1 = (n, lo, hi) => isInt(n, lo, hi) && n % 10 === 0;
var MEASURE_FAMILIES = {
	"m6:small": small,
	"m6:big": big,
	"m6:mixed": mixed$1,
	"area6:rect": rect$1,
	"area6:tri": tri,
	"area6:box": box,
	"ang6:line": oneKey("ang6:line", "Two angles on a straight line (130°)", ANGLE_TAGS$1, 1, (_k, r) => {
		for (;;) {
			const a = tens$1(r, 20, 160);
			if (a !== 90) return [a];
		}
	}, (_k, [a]) => {
		if (!isTens$1(a, 20, 160) || a === 90) return null;
		return typed$5({
			parts: [
				deg$1(a),
				"+",
				"?°",
				"=",
				"180°"
			],
			spoken: `Angles on a straight line: ${a} degrees and what?`,
			prompt: "Angles on a straight line",
			figure: {
				kind: "crossing",
				angles: [deg$1(a), "?"],
				next: true
			},
			answer: 180 - a
		}, {
			"used 360": 360 - a,
			"used 90": 90 - a,
			"added to 180": 180 + a,
			"gave the angle itself": a,
			"off by 10": 180 - a + 10
		});
	}),
	"ang6:point": oneKey("ang6:point", "Angles round a point (90°, 90°, 100°)", ANGLE_TAGS$1, 3, (_k, r) => {
		if (int(r, 0, 1) === 0) for (;;) {
			const a = tens$1(r, 100, 300);
			if (a !== 180) return [
				a,
				0,
				0
			];
		}
		for (;;) {
			const a = tens$1(r, 60, 130);
			const b = tens$1(r, 60, 130);
			const c = tens$1(r, 60, 130);
			if (a + b + c >= 240 && a + b + c <= 300) return [
				a,
				b,
				c
			];
		}
	}, (_k, [a, b, c]) => {
		if (b === 0 && c === 0) {
			if (!isTens$1(a, 100, 300) || a === 180) return null;
			return typed$5({
				parts: [
					deg$1(a),
					"+",
					"?°",
					"=",
					"360°"
				],
				spoken: `Angles round a point: ${a} degrees and what?`,
				prompt: "Angles round a point",
				figure: {
					kind: "point",
					angles: [deg$1(a), "?"]
				},
				answer: 360 - a
			}, {
				"used 180": 180 - a,
				"used 90": 90 - a,
				"gave the angle itself": a,
				"added to 360": 360 + a,
				"off by 10": 360 - a + 10,
				"off by 10 the other way": 360 - a - 10
			});
		}
		if (!isTens$1(a, 60, 130) || !isTens$1(b, 60, 130) || !isTens$1(c, 60, 130) || a + b + c < 240 || a + b + c > 300) return null;
		const s = a + b + c;
		return typed$5({
			parts: [
				deg$1(a),
				"+",
				deg$1(b),
				"+",
				deg$1(c),
				"+",
				"?°",
				"=",
				"360°"
			],
			spoken: `Angles round a point: ${a} degrees, ${b} degrees, ${c} degrees and what?`,
			prompt: "Angles round a point",
			figure: {
				kind: "point",
				angles: [
					deg$1(a),
					deg$1(b),
					deg$1(c),
					"?"
				]
			},
			answer: 360 - s
		}, {
			"used 180": 180 - s,
			"added them": s,
			"left one angle out": 360 - (s - c),
			"off by 10": 360 - s + 10,
			"off by 10 the other way": 360 - s - 10
		});
	}),
	"ang6:opposite": oneKey("ang6:opposite", "Angles at crossing lines (opposite 40°)", ANGLE_TAGS$1, 2, (_k, r) => {
		for (;;) {
			const a = tens$1(r, 20, 160);
			if (a !== 90) return [int(r, 0, 1), a];
		}
	}, (_k, [kind, a]) => {
		if (!isInt(kind, 0, 1) || !isTens$1(a, 20, 160) || a === 90) return null;
		if (kind === 0) return typed$5({
			parts: [
				"Opposite angle",
				"=",
				"?°"
			],
			spoken: `Two straight lines cross. One angle is ${a} degrees. What is the angle vertically opposite it?`,
			prompt: `Two lines cross: the angle vertically opposite ${deg$1(a)}`,
			figure: {
				kind: "crossing",
				angles: [deg$1(a), "?"]
			},
			answer: a
		}, {
			"gave the angle next to it": 180 - a,
			"used 90": 90 - a,
			"used 360": 360 - a,
			doubled: 2 * a,
			"off by 10": a + 10,
			"off by 10 the other way": a - 10
		});
		return typed$5({
			parts: [
				"Next angle",
				"=",
				"?°"
			],
			spoken: `Two straight lines cross. One angle is ${a} degrees. What is the angle next to it on the straight line?`,
			prompt: `Two lines cross: the angle next to ${deg$1(a)} on a straight line`,
			figure: {
				kind: "crossing",
				angles: [deg$1(a), "?"],
				next: true
			},
			answer: 180 - a
		}, {
			"gave the opposite angle": a,
			"used 90": 90 - a,
			"used 360": 360 - a,
			"off by 10": 180 - a + 10,
			"off by 10 the other way": 180 - a - 10
		});
	})
};
var MEASURE_SKILL_KEYS = {
	"metric-y6": [
		"m6:small",
		"m6:big",
		"m6:mixed"
	],
	"area-y6": [
		"area6:rect",
		"area6:tri",
		"area6:box"
	],
	"angles-y6": [
		"ang6:line",
		"ang6:point",
		"ang6:opposite"
	]
};
/** The two-step types: 12 seconds to count as quick. */
var MEASURE_SLOW_KEYS = ["area6:tri", "area6:box"];
var MEASURE_LADDER = [
	{
		id: "metric-y6",
		label: "Metric units: kg and g, m and cm, L and mL",
		tiny: "Metric units",
		stage: "measurement-geometry",
		after: "decimal-order",
		tags: METRIC_TAGS$1
	},
	{
		id: "area-y6",
		label: "Area of rectangles and right-angled triangles, volume of boxes",
		tiny: "Area and volume",
		stage: "measurement-geometry",
		after: "squares-cubes",
		tags: AREA_TAGS
	},
	{
		id: "angles-y6",
		label: "Angles on a line, at a point and vertically opposite",
		tiny: "Angles line, point",
		stage: "measurement-geometry",
		after: "area-y6",
		tags: ANGLE_TAGS$1
	}
];
//#endregion
//#region shared/maths/skillPacks/y6Number.ts
/**
* Year 6 ladder skills: Number (docs/plans/ladder-y6/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
* James, 25 Nov 2026: fluency, not working out. Easier copies of Year 7 topics, friendly numbers, one number or one tap.
*
* Types:
*   round-huge     huge:tenk  huge:hundredk
*   remainders     rem:left  rem:times
*   thousandths    thou:times  thou:divide  thou:frac
*   decimal-order  dorder:biggest  dorder:smallest
*/
var roundTo$1 = (n, unit) => Math.floor((n + unit / 2) / unit) * unit;
/** A decimal answer is only a real slip if it still reads exactly (nothing smaller than a thousandth). */
var exact = (named) => Object.fromEntries(Object.entries(named).filter(([, v]) => v >= .001 && Math.abs(Math.round(v * 1e3) / 1e3 - v) < 1e-9));
var HUGE_TAGS = ["MS.Y5.NUM.NS.P3"];
var unitText$1 = (unit) => `to the nearest ${unit === 1e4 ? "ten thousand" : "hundred thousand"}`;
function hugeFamily(key, label, unit, lo, hi) {
	const ok = (n) => isInt(n, lo, hi) && n % unit !== 0 && n % unit !== unit / 2;
	return oneKey(key, label, HUGE_TAGS, 1, (_k, r) => {
		for (;;) {
			const n = int(r, lo, hi);
			if (ok(n)) return [n];
		}
	}, (_k, [n]) => {
		if (!ok(n)) return null;
		const down = n - n % unit;
		const answer = n % unit > unit / 2 ? down + unit : down;
		const named = {
			"rounded the wrong way": answer === down ? down + unit : down,
			"rounded to a smaller place": roundTo$1(n, unit / 10),
			...unit < 1e5 ? { "rounded to a bigger place": roundTo$1(n, unit * 10) } : {},
			"rounded to the thousands": roundTo$1(n, 1e3),
			"kept the digits": n
		};
		return withMistakes({
			parts: [
				"Round",
				show$3(n),
				unitText$1(unit),
				"=",
				"?"
			],
			spoken: `Round ${n} ${unitText$1(unit)}. What is it?`,
			answer,
			fact: `${show$3(n)} rounded ${unitText$1(unit)} is ${show$3(answer)}`
		}, named);
	});
}
var hugeFamilies = [hugeFamily("huge:tenk", "Rounding to the nearest 10 000", 1e4, 10001, 999999), hugeFamily("huge:hundredk", "Rounding to the nearest 100 000", 1e5, 100001, 999999)];
var REM_TAGS = ["MS.Y5.NUM.OP.P5", "MS.Y6.NUM.OP.P6"];
var rollRem = (_k, r) => {
	const d = int(r, 2, 9);
	return [
		d,
		int(r, 2, 10),
		int(r, 1, d - 1)
	];
};
var goodRem = (d, q, rem) => isInt(d, 2, 9) && isInt(q, 2, 10) && isInt(rem, 1, d - 1);
var remFamilies = [oneKey("rem:left", "The remainder (38 ÷ 5 = 7 r ?)", REM_TAGS, 3, rollRem, (_k, [d, q, rem]) => {
	if (!goodRem(d, q, rem)) return null;
	const n = d * q + rem;
	return withMistakes({
		parts: [
			String(n),
			"÷",
			String(d),
			"=",
			`${q} r`,
			"?"
		],
		spoken: `${n} divided by ${d} equals ${q} remainder what?`,
		answer: rem,
		fact: `${n} ÷ ${d} = ${q} r ${rem}`
	}, {
		"counted the gap to the next multiple": d - rem,
		"gave the answer to the division": q,
		"one too many": rem + 1,
		"one too few": rem - 1,
		"gave the number divided by": d
	});
}), oneKey("rem:times", "How many whole groups (38 ÷ 5 = ? r 3)", REM_TAGS, 3, rollRem, (_k, [d, q, rem]) => {
	if (!goodRem(d, q, rem)) return null;
	const n = d * q + rem;
	return withMistakes({
		parts: [
			String(n),
			"÷",
			String(d),
			"=",
			"?",
			"r",
			String(rem)
		],
		spoken: `${n} divided by ${d} equals what remainder ${rem}?`,
		answer: q,
		fact: `${n} ÷ ${d} = ${q} r ${rem}`
	}, {
		"rounded up": q + 1,
		"one too few": q - 1,
		"gave the remainder": rem,
		"two too many": q + 2,
		"gave the number divided by": d
	});
})];
var THOU_TAGS = ["MS.Y6.NUM.RN.P1", "MS.Y6.NUM.RN.P5"];
/** A decimal as k over 10^dp, with a last digit that is not zero (4.7, 0.25, 0.006). */
var decOk = (dp, k, kLo, kHi) => isInt(dp, 1, 3) && isInt(k, kLo, kHi) && k % 10 !== 0;
var dpText = (dp, k) => show$3(k / 10 ** dp);
var rollDec = (kLo, kHi = () => 99) => (_k, r) => {
	for (;;) {
		const dp = int(r, 1, 3);
		const k = int(r, kLo(dp), kHi(dp));
		if (k % 10 !== 0) return [dp, k];
	}
};
var thouFamilies = [
	oneKey("thou:times", "Times 1000 (4.7 × 1000)", THOU_TAGS, 2, rollDec((dp) => dp === 3 ? 2 : 11), (_k, [dp, k]) => {
		if (!decOk(dp, k, dp === 3 ? 2 : 11, 99)) return null;
		const value = k / 10 ** dp;
		const answer = k * 10 ** (3 - dp);
		const parts = [
			dpText(dp, k),
			"×",
			"1000",
			"=",
			"?"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer,
			input: "decimal",
			fact: `${dpText(dp, k)} × 1000 = ${show$3(answer)}`
		}, exact({
			"moved the point the wrong way": value / 1e3,
			"moved it only 2 places": value * 100,
			"moved it only 1 place": value * 10,
			"moved it 4 places": value * 1e4,
			"did not move the point": value
		}));
	}),
	oneKey("thou:divide", "Divide by 1000 (3500 ÷ 1000)", THOU_TAGS, 2, rollDec((dp) => dp === 2 ? 11 : 2), (_k, [dp, k]) => {
		if (!decOk(dp, k, dp === 2 ? 11 : 2, 99)) return null;
		const n = k * 10 ** (3 - dp);
		const value = n / 1e3;
		const parts = [
			show$3(n),
			"÷",
			"1000",
			"=",
			"?"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: value,
			input: "decimal",
			fact: `${show$3(n)} ÷ 1000 = ${show$3(value)}`
		}, exact({
			"moved the point the wrong way": n * 1e3,
			"moved it only 2 places": n / 100,
			"moved it only 1 place": n / 10,
			"moved it 4 places": n / 1e4,
			"did not move the point": n
		}));
	}),
	oneKey("thou:frac", "A decimal as thousandths (0.035 = ?/1000)", THOU_TAGS, 2, rollDec((dp) => dp === 1 ? 1 : 11, (dp) => dp === 1 ? 9 : 99), (_k, [dp, k]) => {
		if (!isInt(dp, 1, 3) || !isInt(k, dp === 1 ? 1 : 11, dp === 1 ? 9 : 99) || dp > 1 && k % 10 === 0) return null;
		const answer = k * 10 ** (3 - dp);
		const parts = [
			dpText(dp, k),
			"=",
			"?/1000"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer,
			fact: `${dpText(dp, k)} = ${answer}/1000`
		}, {
			"one zero too few": answer / 10,
			"one zero too many": answer * 10,
			"two zeros too many": answer * 100,
			"wrote the digits only": k,
			"two zeros too few": answer / 100
		});
	})
];
var DORDER_TAGS = ["MS.Y6.NUM.RN.P2"];
/** Sets of four decimals between 0 and 1 where "longer means bigger" or "shorter means smaller" is a trap. */
var SETS$1 = [
	[
		.45,
		.405,
		.5,
		.054
	],
	[
		.3,
		.28,
		.275,
		.09
	],
	[
		.6,
		.65,
		.065,
		.605
	],
	[
		.7,
		.07,
		.077,
		.707
	],
	[
		.2,
		.25,
		.205,
		.052
	],
	[
		.8,
		.08,
		.88,
		.808
	],
	[
		.4,
		.34,
		.043,
		.304
	],
	[
		.9,
		.19,
		.099,
		.91
	],
	[
		.5,
		.15,
		.055,
		.51
	],
	[
		.1,
		.12,
		.102,
		.021
	],
	[
		.35,
		.3,
		.053,
		.305
	],
	[
		.75,
		.7,
		.075,
		.705
	]
];
var places$1 = (v) => (String(v).split(".")[1] ?? "").length;
var lastDigit = (v) => Number(String(v).slice(-1));
var asWhole = (v) => Number(String(v).split(".")[1] ?? "0");
var only = (set, score, best) => {
	const top = (best === "max" ? Math.max : Math.min)(...set.map(score));
	const hits = set.filter((v) => score(v) === top);
	return hits.length === 1 ? hits[0] : null;
};
/** The slip each wrong choice stands for, or null when a wrong choice has no real slip behind it. */
function slips$1(set, biggest) {
	const right = biggest ? Math.max(...set) : Math.min(...set);
	const candidates = biggest ? [
		["thought the longest number is the biggest", only(set, places$1, "max")],
		["read the digits as whole numbers", only(set, asWhole, "max")],
		["went by the biggest last digit", only(set, lastDigit, "max")],
		["thought a number with fewer digits is bigger", only(set, places$1, "min")],
		["picked the smallest", Math.min(...set)]
	] : [
		["thought the shortest number is the smallest", only(set, places$1, "min")],
		["read the digits as whole numbers", only(set, asWhole, "min")],
		["went by the smallest last digit", only(set, lastDigit, "min")],
		["thought a number with more digits is smaller", only(set, places$1, "max")],
		["picked the biggest", Math.max(...set)]
	];
	const named = {};
	const used = /* @__PURE__ */ new Set([right]);
	for (const [name, v] of candidates) {
		if (v === null || used.has(v)) continue;
		used.add(v);
		named[name] = v;
	}
	return Object.keys(named).length >= 3 ? named : null;
}
var goodSets = (biggest) => SETS$1.map((_, i) => i).filter((i) => slips$1(SETS$1[i], biggest));
function dorderFamily(key, biggest) {
	const word = biggest ? "biggest" : "smallest";
	const valid = goodSets(biggest);
	return oneKey(key, `The ${word} of four decimals (0.45, 0.405, 0.5, 0.054)`, DORDER_TAGS, 3, (_k, r) => [valid[int(r, 0, valid.length - 1)], ...rollPick(r)], (_k, [i, slot, salt]) => {
		if (!valid.includes(i) || !goodPick(slot, salt)) return null;
		const set = SETS$1[i];
		const named = slips$1(set, biggest);
		const right = biggest ? Math.max(...set) : Math.min(...set);
		const made = pick({
			parts: [
				biggest ? "Biggest" : "Smallest",
				"=",
				"?"
			],
			spoken: `Which of these decimals is the ${word}?`,
			fact: `${show$3(right)} is the ${word}`
		}, show$3(right), Object.fromEntries(Object.entries(named).map(([name, v]) => [name, show$3(v)])), {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: `Which is the ${word}?`
		} : null;
	});
}
var dorderFamilies = [dorderFamily("dorder:biggest", true), dorderFamily("dorder:smallest", false)];
var NUMBER_FAMILIES = Object.fromEntries([
	...hugeFamilies,
	...remFamilies,
	...thouFamilies,
	...dorderFamilies
].map((f) => [f.keys[0], f]));
var NUMBER_SKILL_KEYS = {
	"round-huge": ["huge:tenk", "huge:hundredk"],
	remainders: ["rem:left", "rem:times"],
	thousandths: [
		"thou:times",
		"thou:divide",
		"thou:frac"
	],
	"decimal-order": ["dorder:biggest", "dorder:smallest"]
};
var NUMBER_SLOW_KEYS = [];
var NUMBER_LADDER = [
	{
		id: "round-huge",
		label: "Rounding to the nearest 10 000 and 100 000",
		tiny: "Round 10 000s",
		stage: "rounding",
		after: "round-1000",
		tags: HUGE_TAGS,
		year: 5
	},
	{
		id: "remainders",
		label: "Division with a remainder (38 ÷ 5)",
		tiny: "Remainders",
		stage: "place-value",
		after: "factor-pairs",
		tags: REM_TAGS,
		year: 5
	},
	{
		id: "thousandths",
		label: "Times and divide by 1000, and thousandths",
		tiny: "×1000 ÷1000",
		stage: "fractions-decimals-percentages",
		after: "times-decimals",
		tags: THOU_TAGS
	},
	{
		id: "decimal-order",
		label: "Ordering decimals to 3 places",
		tiny: "Order decimals",
		stage: "fractions-decimals-percentages",
		after: "thousandths",
		tags: DORDER_TAGS
	}
];
//#endregion
//#region shared/maths/skillPacks/y6Shape.ts
/**
* Year 6 ladder skills: Shapes and coordinates (docs/plans/ladder-y6/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
* Instant recall only: name a shape from its clue, the order of turn symmetry of a common shape, and one step on a grid.
*
*   shape-clue    shp:quad  shp:tri  shp:faces
*   rot-symmetry  rot:order
*   coordinates   coord:move  coord:axis
*/
var SHAPE_TAGS$1 = ["MS.Y6.GEO.SH.P1"];
var ROT_TAGS = ["MS.Y6.GEO.SH.P3"];
var COORD_TAGS = ["MS.Y6.ALG.ER.P3"];
var QUADS = [
	{
		clue: "one pair of parallel sides",
		right: "trapezium",
		wrong: [
			["mixed it up with a parallelogram", "parallelogram"],
			["thought of a kite", "kite"],
			["thought of a rectangle", "rectangle"],
			["thought of a rhombus", "rhombus"]
		]
	},
	{
		clue: "two pairs of parallel sides, no right angles, not all sides equal",
		right: "parallelogram",
		wrong: [
			["mixed it up with a rhombus", "rhombus"],
			["thought of a rectangle", "rectangle"],
			["thought of a trapezium", "trapezium"],
			["thought of a kite", "kite"]
		]
	},
	{
		clue: "four equal sides, no right angles",
		right: "rhombus",
		wrong: [
			["mixed it up with a square", "square"],
			["mixed it up with a parallelogram", "parallelogram"],
			["thought of a kite", "kite"],
			["thought of a trapezium", "trapezium"]
		]
	},
	{
		clue: "two pairs of equal sides next to each other",
		right: "kite",
		wrong: [
			["mixed it up with a parallelogram", "parallelogram"],
			["mixed it up with a rhombus", "rhombus"],
			["thought of a rectangle", "rectangle"],
			["thought of a trapezium", "trapezium"]
		]
	},
	{
		clue: "four right angles, four equal sides",
		right: "square",
		wrong: [
			["mixed it up with a rectangle", "rectangle"],
			["mixed it up with a rhombus", "rhombus"],
			["thought of a parallelogram", "parallelogram"],
			["thought of a kite", "kite"]
		]
	},
	{
		clue: "four right angles, opposite sides equal, not a square",
		right: "rectangle",
		wrong: [
			["mixed it up with a square", "square"],
			["mixed it up with a parallelogram", "parallelogram"],
			["thought of a rhombus", "rhombus"],
			["thought of a trapezium", "trapezium"]
		]
	}
];
var TRIS = [
	{
		clue: "three equal sides",
		right: "equilateral",
		wrong: [
			["mixed it up with isosceles", "isosceles"],
			["thought of scalene", "scalene"],
			["thought of right-angled", "right-angled"]
		]
	},
	{
		clue: "exactly two equal sides",
		right: "isosceles",
		wrong: [
			["mixed it up with equilateral", "equilateral"],
			["thought of scalene", "scalene"],
			["thought of right-angled", "right-angled"]
		]
	},
	{
		clue: "no equal sides",
		right: "scalene",
		wrong: [
			["mixed it up with isosceles", "isosceles"],
			["thought of equilateral", "equilateral"],
			["thought of right-angled", "right-angled"]
		]
	},
	{
		clue: "one right angle",
		right: "right-angled",
		wrong: [
			["thought of scalene", "scalene"],
			["thought of isosceles", "isosceles"],
			["thought of equilateral", "equilateral"]
		]
	}
];
/** A name-the-shape question: the clue is the prompt, the choices are shape names. */
function clueFamily(key, label, list, word) {
	return oneKey(key, label, SHAPE_TAGS$1, 3, (_k, r) => [int(r, 0, list.length - 1), ...rollPick(r)], (_k, [i, slot, salt]) => {
		if (!isInt(i, 0, list.length - 1) || !goodPick(slot, salt)) return null;
		const c = list[i];
		const named = {};
		for (const [why, shape] of c.wrong) named[why] = shape;
		const made = pick({
			parts: [
				word[0].toUpperCase() + word.slice(1),
				"=",
				"?"
			],
			spoken: `Which ${word} has ${c.clue}?`,
			fact: `${c.right} has ${c.clue}`
		}, c.right, named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: `Which ${word} has ${c.clue}?`
		} : null;
	});
}
var SOLIDS$1 = [
	{
		name: "cube",
		faces: 6,
		vertices: 8,
		edges: 12,
		forgot: 5
	},
	{
		name: "square-based pyramid",
		faces: 5,
		vertices: 5,
		edges: 8,
		forgot: 4
	},
	{
		name: "triangular prism",
		faces: 5,
		vertices: 6,
		edges: 9,
		forgot: 3
	},
	{
		name: "triangular pyramid",
		faces: 4,
		vertices: 4,
		edges: 6,
		forgot: 3
	}
];
var faces = oneKey("shp:faces", "Faces of a 3D shape (cube, pyramid, prism)", SHAPE_TAGS$1, 1, (_k, r) => [int(r, 0, SOLIDS$1.length - 1)], (_k, [i]) => {
	if (!isInt(i, 0, SOLIDS$1.length - 1)) return null;
	const s = SOLIDS$1[i];
	return withMistakes({
		parts: [
			`Faces of a ${s.name}`,
			"=",
			"?"
		],
		spoken: `How many faces has a ${s.name}?`,
		answer: s.faces
	}, {
		"counted the corners": s.vertices,
		"counted the edges": s.edges,
		"forgot the base": s.faces - 1,
		"forgot the ends": s.forgot,
		"one more": s.faces + 1
	});
});
var TURNS$1 = [
	{
		name: "square",
		fig: "square",
		order: 4,
		sides: 4,
		lines: 4
	},
	{
		name: "rectangle",
		fig: "rectangle",
		order: 2,
		sides: 4,
		lines: 2
	},
	{
		name: "equilateral triangle",
		fig: "equilateral",
		order: 3,
		sides: 3,
		lines: 3
	},
	{
		name: "regular pentagon",
		fig: "pentagon",
		order: 5,
		sides: 5,
		lines: 5
	},
	{
		name: "regular hexagon",
		fig: "hexagon",
		order: 6,
		sides: 6,
		lines: 6
	},
	{
		name: "regular octagon",
		fig: "octagon",
		order: 8,
		sides: 8,
		lines: 8
	},
	{
		name: "rhombus",
		fig: "rhombus",
		order: 2,
		sides: 4,
		lines: 2
	},
	{
		name: "parallelogram",
		fig: "parallelogram",
		order: 2,
		sides: 4,
		lines: 0
	},
	{
		name: "kite",
		fig: "kite",
		order: 1,
		sides: 4,
		lines: 1
	},
	{
		name: "isosceles triangle",
		fig: "isosceles",
		order: 1,
		sides: 3,
		lines: 1
	}
];
var order = oneKey("rot:order", "Order of rotational symmetry of a common shape", ROT_TAGS, 1, (_k, r) => [int(r, 0, TURNS$1.length - 1)], (_k, [i]) => {
	if (!isInt(i, 0, TURNS$1.length - 1)) return null;
	const t = TURNS$1[i];
	const made = withMistakes({
		parts: [
			t.name[0].toUpperCase() + t.name.slice(1),
			"=",
			"?"
		],
		spoken: `What is the order of rotational symmetry of ${/^[aeiou]/.test(t.name) ? "an" : "a"} ${t.name}?`,
		answer: t.order,
		figure: {
			kind: "shape",
			name: t.fig
		}
	}, {
		"gave the number of sides": t.sides,
		"gave the lines of symmetry": t.lines,
		"said 1": 1,
		"one more": t.order + 1,
		"one less": t.order - 1,
		"doubled it": t.order * 2
	});
	return made ? {
		...made,
		prompt: "Order of rotational symmetry"
	} : null;
});
var DIRS$1 = [
	"right",
	"left",
	"up",
	"down"
];
var move = oneKey("coord:move", "Moving a point on a grid (start at (2, 3), 4 right)", COORD_TAGS, 4, (_k, r) => {
	for (;;) {
		const x = int(r, 0, 10);
		const y = int(r, 0, 10);
		const d = int(r, 0, 3);
		const n = int(r, 1, 6);
		const [ex, ey] = end(x, y, d, n);
		if (ex >= 0 && ex <= 10 && ey >= 0 && ey <= 10) return [
			x,
			y,
			d,
			n
		];
	}
}, (_k, [x, y, d, n]) => {
	if (!isInt(x, 0, 10) || !isInt(y, 0, 10) || !isInt(d, 0, 3) || !isInt(n, 1, 6)) return null;
	const [ex, ey] = end(x, y, d, n);
	if (ex < 0 || ex > 10 || ey < 0 || ey > 10) return null;
	const horizontal = d < 2;
	const answer = horizontal ? ex : ey;
	const other = horizontal ? y : x;
	const start = horizontal ? x : y;
	const sign = d === 0 || d === 2 ? 1 : -1;
	const parts = [
		`Start at (${x}, ${y}).`,
		`Move ${n} ${DIRS$1[d]}.`,
		horizontal ? `Now at (?, ${ey})` : `Now at (${ex}, ?)`
	];
	const named = {
		"went the other way": start - sign * n,
		"gave the starting number": start,
		"gave the other coordinate": other,
		"gave the move": n,
		"one too many": answer + 1,
		"one too few": answer - 1
	};
	const figure = {
		kind: "grid",
		size: 10,
		points: [{
			x,
			y
		}]
	};
	return withMistakes({
		parts,
		spoken: `Start at x ${x}, y ${y}. Move ${n} ${DIRS$1[d]}. What is the new ${horizontal ? "x" : "y"} coordinate?`,
		answer,
		figure
	}, named);
});
function end(x, y, d, n) {
	return d === 0 ? [x + n, y] : d === 1 ? [x - n, y] : d === 2 ? [x, y + n] : [x, y - n];
}
/**
* One point marked on a big grid; the pupil reads its x value (how far across) or its y value (how far up). James, 26 Nov
* 2026: "a single marked point on the graph and asking the kids to identify one of the values of x or y" (it was "which of
* four points sits on the x-axis", with four labelled points crowded on a small grid). The key stays coord:axis, so the
* ladder and pupils' records carry on. The two numbers are never the same, so mixing up x and y is always wrong.
*/
var axis = oneKey("coord:axis", "Reading the x or y value of a point", COORD_TAGS, 5, (_k, r) => {
	const which = int(r, 0, 1);
	const a = int(r, 1, 9);
	let b = int(r, 1, 9);
	if (b === a) b = a === 9 ? 1 : a + 1;
	return [
		which,
		a,
		b,
		...rollPick(r)
	];
}, (_k, [which, a, b]) => {
	if (!isInt(which, 0, 1) || !isInt(a, 1, 9) || !isInt(b, 1, 9) || a === b) return null;
	const name = which === 0 ? "x" : "y";
	const answer = which === 0 ? a : b;
	const figure = {
		kind: "grid",
		size: 10,
		points: [{
			x: a,
			y: b
		}]
	};
	const named = {
		"mixed up x and y": which === 0 ? b : a,
		"one too many": answer + 1,
		"one too few": answer - 1
	};
	const made = withMistakes({
		parts: [
			name,
			"=",
			"?"
		],
		spoken: `Look at the point on the grid. What is its ${name} value, how far ${which === 0 ? "across" : "up"}?`,
		answer,
		figure
	}, named);
	return made ? {
		...made,
		prompt: `What is the ${name} value of the point? (How far ${which === 0 ? "across" : "up"}?)`
	} : null;
});
var SHAPE_FAMILIES = Object.fromEntries([
	clueFamily("shp:quad", "Naming a quadrilateral from a clue", QUADS, "quadrilateral"),
	clueFamily("shp:tri", "Naming a triangle from a clue", TRIS, "triangle"),
	faces,
	order,
	move,
	axis
].map((f) => [f.keys[0], f]));
var SHAPE_SKILL_KEYS = {
	"shape-clue": [
		"shp:quad",
		"shp:tri",
		"shp:faces"
	],
	"rot-symmetry": ["rot:order"],
	coordinates: ["coord:move", "coord:axis"]
};
var SHAPE_SLOW_KEYS = [];
var SHAPE_LADDER = [{
	id: "coordinates",
	label: "Coordinates (x, y)",
	tiny: "Coordinates",
	stage: "algebra",
	after: "angles-y6",
	tags: COORD_TAGS
}];
//#endregion
//#region shared/maths/skillPacks/y6Time.ts
/**
* Year 6 ladder skills: Negative numbers and time (docs/plans/ladder-y6/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
*
* James: fluency, not working out. So counting through zero is in 1s, 2s, 5s and 10s, and every time question uses round times
* (5-minute marks), half and whole hours, and small gaps. Negative answers are taps (`signed`), the rest are typed.
*
* Types:
*   count-zero  cz:back  cz:on  cz:temp
*   time-y6     tunit:hmin  tunit:mins  tunit:minh
*   time-24     t24:to12  t24:to24
*   elapsed     elap:tohour  elap:gap
*/
var NS = ["MS.Y6.NUM.NS.P7"];
var MEASURE = ["MS.Y6.MEA.ME.P9", "MS.Y4.MEA.ME.P11"];
var H24 = ["MS.Y5.MEA.ME.P11", "MS.Y6.MEA.ME.P10"];
var ELAPSED = ["MS.Y6.MEA.ME.P11"];
/** Spoken numbers: no minus sign. */
var sayInt = (n) => n < 0 ? `negative ${-n}` : String(n);
var typed$4 = (base, named) => withMistakes({
	...base,
	answer: tidy(base.answer)
}, named);
var pad$2 = (n) => String(n).padStart(2, "0");
var STEPS$5 = [
	1,
	2,
	5,
	10
];
/** "4, 2, 0, ?": counting back in 1s, 2s, 5s or 10s across zero (tap −2). */
var back = oneKey("cz:back", "Counting back through zero (4, 2, 0, ?)", NS, 5, (_k, r) => {
	const si = int(r, 0, 3);
	return [
		si,
		int(r, 1, 2),
		si === 1 ? int(r, 0, 1) : 0,
		...rollPick(r)
	];
}, (_k, [si, m, o, slot, salt]) => {
	if (!isInt(si, 0, 3) || !isInt(m, 1, 2) || !isInt(o, 0, 1) || o === 1 && si !== 1) return null;
	const s = STEPS$5[si];
	const a = -m * s + o;
	const shown = [
		a + 3 * s,
		a + 2 * s,
		a + s
	].map(signedText);
	return signed$1({
		parts: [
			`${shown[0]},`,
			`${shown[1]},`,
			`${shown[2]},`,
			"?"
		],
		spoken: `Count back in ${s}s: ${[
			a + 3 * s,
			a + 2 * s,
			a + s
		].map(sayInt).join(", ")}, what comes next?`,
		prompt: "Count back."
	}, a, {
		"forgot the minus": -a,
		"stopped at zero": 0,
		"one step too far": a - s,
		"repeated the last number": a + s
	}, slot, salt);
});
/** "−7, −5, −3, ?": counting on from below zero (tap −1, or type a number above zero). */
var on = oneKey("cz:on", "Counting on from below zero (−7, −5, −3, ?)", NS, 5, (_k, r) => {
	for (;;) {
		const si = int(r, 0, 3);
		const k = [
			1,
			2,
			4,
			5
		][int(r, 0, 3)];
		if (k * STEPS$5[si] > 20) continue;
		return [
			si,
			k,
			si === 1 ? int(r, 0, 1) : 0,
			...rollPick(r)
		];
	}
}, (_k, [si, k, o, slot, salt]) => {
	if (!isInt(si, 0, 3) || ![
		1,
		2,
		4,
		5
	].includes(k) || !isInt(o, 0, 1) || o === 1 && si !== 1) return null;
	const s = STEPS$5[si];
	if (k * s > 20) return null;
	const t0 = -k * s + o;
	const a = t0 + 3 * s;
	return signed$1({
		parts: [
			t0,
			t0 + s,
			t0 + 2 * s
		].map((n) => `${signedText(n)},`).concat("?"),
		spoken: `Count on in ${s}s: ${[
			t0,
			t0 + s,
			t0 + 2 * s
		].map(sayInt).join(", ")}, what comes next?`,
		prompt: "Count on."
	}, a, {
		"forgot the minus": Math.abs(a),
		"stopped at zero": 0,
		"one step too far": a + s,
		"repeated the last number": a - s,
		"two steps too far": a + 2 * s,
		"one too many": a + 1
	}, slot, salt);
});
/** "It is 3°C. It gets 5° colder.": the temperature now (tap −2), or warmer from below zero. */
var temp = oneKey("cz:temp", "Temperature across zero (3° and 5° colder)", NS, 5, (_k, r) => {
	for (;;) {
		const warm = int(r, 0, 1);
		const a = int(r, 1, warm ? 9 : 8);
		const b = int(r, 1, 10);
		if (a !== b) return [
			warm,
			a,
			b,
			...rollPick(r)
		];
	}
}, (_k, [warm, a, b, slot, salt]) => {
	if (!isInt(warm, 0, 1) || !isInt(a, 1, warm ? 9 : 8) || !isInt(b, 1, 10) || a === b) return null;
	if (warm) {
		const parts = [
			`${signedText(-a)}°`,
			"+",
			`${b}°`,
			"=",
			"?°"
		];
		const spoken = `It is negative ${a} degrees and it gets ${b} degrees warmer. What is the temperature now, in degrees?`;
		const ans = b - a;
		return signed$1({
			parts,
			spoken,
			prompt: `It is ${signedText(-a)}°C. It gets ${b}° warmer.`
		}, ans, {
			"added both numbers": a + b,
			"one too many": ans + 1,
			"one too few": ans - 1,
			"went the wrong way": -a - b,
			"stopped at zero": 0
		}, slot, salt);
	}
	const parts = [
		`${a}°`,
		"−",
		`${b}°`,
		"=",
		"?°"
	];
	const spoken = `It is ${a} degrees and it gets ${b} degrees colder. What is the temperature now, in degrees?`;
	const ans = a - b;
	return signed$1({
		parts,
		spoken,
		prompt: `It is ${a}°C. It gets ${b}° colder.`
	}, ans, {
		"took the smaller from the bigger": Math.abs(ans),
		"added them": a + b,
		"stopped at zero": 0,
		"one too far": ans - 1,
		"one short": ans + 1,
		"one too many": ans + 2
	}, slot, salt);
});
/** Words for a number of half hours: 1 → "half an hour", 3 → "1 and a half hours". */
var halfHours = (m) => m === 1 ? "half an hour" : m % 2 === 0 ? `${m / 2} ${m === 2 ? "hour" : "hours"}` : `${(m - 1) / 2} and a half hours`;
/** "2 h = ? min", "1½ h = ? min", "½ h", "2 h 30 min": whole and half hours up to 3 h. */
var hmin = oneKey("tunit:hmin", "Hours to minutes (2 h, 1½ h, ½ h)", MEASURE, 2, (_k, r) => {
	for (;;) {
		const m = int(r, 1, 6);
		const v = int(r, 0, 1);
		if (v === 0 || m % 2 === 1 && m >= 3) return [m, v];
	}
}, (_k, [m, v]) => {
	if (!isInt(m, 1, 6) || !isInt(v, 0, 1) || v === 1 && (m % 2 === 0 || m < 3)) return null;
	const whole = Math.floor(m / 2);
	const text = v === 1 ? `${whole} h 30 min` : m === 1 ? "½ h" : m % 2 === 1 ? `${whole}½ h` : `${whole} h`;
	const spoken = v === 1 ? `${whole} hours 30 minutes equals how many minutes?` : `${halfHours(m)} equals how many minutes?`;
	const a = m * 30;
	return typed$4({
		parts: [
			text,
			"=",
			"?",
			"min"
		],
		spoken,
		answer: a
	}, {
		"used 100 minutes in an hour": m * 100 / 2,
		"forgot the half": whole * 60,
		"counted the half hour as 50": whole * 60 + 50,
		"one hour too many": a + 60,
		"one hour short": a - 60,
		"half an hour too many": a + 30,
		"half an hour short": a - 30
	});
});
var MINS = [
	.5,
	1,
	2,
	3,
	4,
	5
];
/** "3 min = ? s", "½ min = ? s". */
var mins = oneKey("tunit:mins", "Minutes to seconds (3 min, ½ min)", MEASURE, 1, (_k, r) => [int(r, 0, 5)], (_k, [i]) => {
	if (!isInt(i, 0, 5)) return null;
	const n = MINS[i];
	const text = n === .5 ? "½ min" : `${n} min`;
	const a = n * 60;
	return typed$4({
		parts: [
			text,
			"=",
			"?",
			"s"
		],
		spoken: `${n === .5 ? "half a minute" : `${n} ${n === 1 ? "minute" : "minutes"}`} equals how many seconds?`,
		answer: a
	}, {
		"used 100 seconds in a minute": n * 100,
		"used 10 seconds": n * 10,
		"one minute too many": a + 60,
		"one minute short": a - 60,
		"doubled it": a * 2,
		"gave the minutes": n
	});
});
/** "120 min = ? h". */
var minh = oneKey("tunit:minh", "Minutes to hours (120 min)", MEASURE, 1, (_k, r) => [int(r, 1, 4)], (_k, [h]) => {
	if (!isInt(h, 1, 4)) return null;
	return typed$4({
		parts: [
			`${h * 60} min`,
			"=",
			"?",
			"h"
		],
		spoken: `${h * 60} minutes equals how many hours?`,
		answer: h
	}, {
		"divided by 30": h * 2,
		"divided by 10": h * 6,
		"one hour too many": h + 1,
		"one hour short": h - 1,
		"gave the minutes": h * 60
	});
});
/** The hour of a 24-hour time (6 to 11 in the morning, 13 to 23 after noon): the pm ones come up more. */
var rollHour = (r) => int(r, 0, 3) === 0 ? int(r, 6, 11) : int(r, 13, 23);
var goodHour = (h) => isInt(h, 6, 23) && h !== 12;
/** "3:40 pm" for 24-hour 15 and 40. */
var label12 = (h, m, ampm = h >= 12 ? "pm" : "am") => `${h}:${pad$2(m)} ${ampm}`;
var okHour12 = (h) => h >= 1 && h <= 12;
/** "15:40 = ?": tap the same time in 12-hour time. */
var to12 = oneKey("t24:to12", "24-hour time as 12-hour time (15:40)", H24, 4, (_k, r) => [
	rollHour(r),
	int(r, 0, 11),
	...rollPick(r)
], (_k, [h, mi, slot, salt]) => {
	if (!goodHour(h) || !isInt(mi, 0, 11) || !goodPick(slot, salt)) return null;
	const m = mi * 5;
	const pm = h >= 12;
	const right = label12(pm ? h - 12 : h, m, pm ? "pm" : "am");
	const named = {};
	if (pm) {
		named["swapped am and pm"] = label12(h - 12, m, "am");
		if (okHour12(h - 10)) named["took 10 off, not 12"] = label12(h - 10, m, "pm");
		if (okHour12(h - 11)) named["took 11 off, not 12"] = label12(h - 11, m, "pm");
		if (okHour12(h - 14)) named["took 14 off, not 12"] = label12(h - 14, m, "pm");
	} else {
		named["swapped am and pm"] = label12(h, m, "pm");
		named["one hour out"] = label12(h + 1, m, "am");
		named["one hour out the other way"] = label12(h - 1, m, "am");
	}
	named["read the minutes the other way round"] = label12(pm ? h - 12 : h, (60 - m) % 60, pm ? "pm" : "am");
	const time = `${pad$2(h)}:${pad$2(m)}`;
	const made = pick({
		parts: [
			time,
			"=",
			"?"
		],
		spoken: `${time} in 12-hour time is what?`,
		fact: `${time} is ${right}`
	}, right, named, {
		slot,
		salt
	});
	return made && {
		...made,
		prompt: "Which is the same time in 12-hour time?"
	};
});
/** "9:15 pm = ?": tap the same time in 24-hour time. */
var to24 = oneKey("t24:to24", "12-hour time as 24-hour time (9:15 pm)", H24, 4, (_k, r) => [
	rollHour(r),
	int(r, 0, 11),
	...rollPick(r)
], (_k, [h, mi, slot, salt]) => {
	if (!goodHour(h) || !isInt(mi, 0, 11) || !goodPick(slot, salt)) return null;
	const m = mi * 5;
	const pm = h >= 12;
	const h12v = pm ? h - 12 : h;
	const c = (x, mm = m) => `${pad$2(x)}:${pad$2(mm)}`;
	const named = {};
	if (pm) {
		named["forgot to add 12"] = c(h12v);
		for (const [name, add] of [
			["added 10, not 12", 10],
			["added 11, not 12", 11],
			["added 14, not 12", 14],
			["added 13, not 12", 13]
		]) if (h12v + add <= 23) named[name] = c(h12v + add);
	} else {
		named["added 12 to a morning time"] = c(h + 12);
		named["one hour out"] = c(h + 1);
		named["one hour out the other way"] = c(h - 1);
	}
	named["read the minutes the other way round"] = c(h, (60 - m) % 60);
	const shown = label12(h12v, m, pm ? "pm" : "am");
	const made = pick({
		parts: [
			shown,
			"=",
			"?"
		],
		spoken: `${shown} in 24-hour time is what?`,
		fact: `${shown} is ${c(h)}`
	}, c(h), named, {
		slot,
		salt
	});
	return made && {
		...made,
		prompt: "Which is the same time in 24-hour time?"
	};
});
var ampmOf = (ap) => ap === 0 ? "am" : "pm";
var at = (h, m, ap) => `${h}:${pad$2(m)} ${ampmOf(ap)}`;
var sayAt = (h, m, ap) => `${h}${m === 0 ? "" : m < 10 ? ` oh ${m}` : ` ${m}`} ${ampmOf(ap)}`;
/** "2:35 pm to 3:00 pm = ? min": up to the next hour. */
var toHour$1 = oneKey("elap:tohour", "Minutes up to the next hour (2:35 pm to 3:00 pm)", ELAPSED, 3, (_k, r) => [
	int(r, 1, 10),
	int(r, 1, 11),
	int(r, 0, 1)
], (_k, [h, mi, ap]) => {
	if (!isInt(h, 1, 10) || !isInt(mi, 1, 11) || !isInt(ap, 0, 1)) return null;
	const m = mi * 5;
	const a = 60 - m;
	return typed$4({
		parts: [
			at(h, m, ap),
			"to",
			at(h + 1, 0, ap),
			"=",
			"?",
			"min"
		],
		spoken: `How many minutes from ${sayAt(h, m, ap)} to ${h + 1} ${ampmOf(ap)}?`,
		answer: a
	}, {
		"used 100 minutes in an hour": 100 - m,
		"gave the minutes past the hour": m,
		"miscounted by one mark": a + 5,
		"miscounted by one mark the other way": a - 5,
		"gave the whole hour": 60
	});
});
/** "2:50 pm to 3:20 pm = ? min": a small gap across the hour. */
var gap = oneKey("elap:gap", "Time across the hour (2:50 pm to 3:20 pm)", ELAPSED, 4, (_k, r) => {
	for (;;) {
		const mi = int(r, 1, 11);
		const gi = int(r, 2, 12);
		if (mi * 5 + gi * 5 > 60) return [
			int(r, 1, 10),
			mi,
			gi,
			int(r, 0, 1)
		];
	}
}, (_k, [h, mi, gi, ap]) => {
	if (!isInt(h, 1, 10) || !isInt(mi, 1, 11) || !isInt(gi, 2, 12) || !isInt(ap, 0, 1)) return null;
	const m1 = mi * 5;
	const g = gi * 5;
	if (m1 + g <= 60) return null;
	const m2 = m1 + g - 60;
	return typed$4({
		parts: [
			at(h, m1, ap),
			"to",
			at(h + 1, m2, ap),
			"=",
			"?",
			"min"
		],
		spoken: `How many minutes from ${sayAt(h, m1, ap)} to ${sayAt(h + 1, m2, ap)}?`,
		answer: g
	}, {
		"used 100 minutes in an hour": g + 40,
		"took the smaller minutes from the bigger": Math.abs(m1 - m2),
		"gave the minutes after the hour": m2,
		"gave the minutes up to the hour": 60 - m1,
		"added the minutes": m1 + m2,
		"miscounted by one mark": g + 5,
		"miscounted by one mark the other way": g - 5
	});
});
var TIME_FAMILIES = Object.fromEntries([
	back,
	on,
	temp,
	hmin,
	mins,
	minh,
	to12,
	to24,
	toHour$1,
	gap
].map((f) => [f.keys[0], f]));
var TIME_SKILL_KEYS = {
	"count-zero": [
		"cz:back",
		"cz:on",
		"cz:temp"
	],
	"time-y6": [
		"tunit:hmin",
		"tunit:mins",
		"tunit:minh"
	],
	"time-24": ["t24:to12", "t24:to24"],
	elapsed: ["elap:tohour", "elap:gap"]
};
/** The gap across the hour is two steps. */
var TIME_SLOW_KEYS = ["elap:gap"];
var TIME_LADDER = [
	{
		id: "count-zero",
		label: "Counting through zero (−6, −8, −10, …)",
		tiny: "Count past zero",
		stage: "integers",
		after: "remainders",
		tags: NS
	},
	{
		id: "time-y6",
		label: "Hours, minutes and seconds",
		tiny: "Time units",
		stage: "measurement-geometry",
		after: "count-zero",
		tags: MEASURE
	},
	{
		id: "time-24",
		label: "24-hour time",
		tiny: "24-hour time",
		stage: "measurement-geometry",
		after: "time-y6",
		tags: H24,
		year: 5
	},
	{
		id: "elapsed",
		label: "Time across the hour",
		tiny: "Time across hour",
		stage: "measurement-geometry",
		after: "time-24",
		tags: ELAPSED
	}
];
//#endregion
//#region shared/maths/skillPacks/y5Fraction.ts
/**
* Year 5 ladder skills: Fraction card (docs/plans/ladder-y5/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
* James, 26 Nov 2026: fluency, not working out. Easy, tidy numbers, one number or one tap.
*
* Types:
*   mixed-improper    mix5:top  mix5:whole  mix5:tap
*   add-hundredths    hund5:add  hund5:take  hund5:cross
*   money-y5          cash5:total  cash5:change  cash5:near
*   pattern-decimal   pat5:next  pat5:gap  pat5:step
*
* Decimals are built from whole numbers of hundredths (or tenths) so no float dust gets in, and shown with `show`.
*/
var MIX_TAGS$1 = ["MS.Y5.NUM.RN.P10"];
var BOTTOMS$2 = [
	2,
	3,
	4,
	5,
	6,
	8,
	10
];
var mixOk = (w, d, n) => isInt(w, 1, 4) && BOTTOMS$2.includes(d) && isInt(n, 1, d - 1);
var rollMix = (_k, r) => {
	const d = pickOne(r, BOTTOMS$2);
	return [
		int(r, 1, 4),
		d,
		int(r, 1, d - 1)
	];
};
var mixTop = oneKey("mix5:top", "Mixed number to improper fraction (2 1/3 = ?/3)", MIX_TAGS$1, 3, rollMix, (_k, [w, d, n]) => {
	if (!mixOk(w, d, n)) return null;
	const top = w * d + n;
	const parts = [
		`${w} ${frac(n, d)}`,
		"=",
		`?/${d}`
	];
	return withMistakes({
		parts,
		spoken: speak(parts),
		answer: top,
		fact: `${w} ${frac(n, d)} = ${frac(top, d)}`
	}, {
		"only did the whole times the bottom": w * d,
		"added all three numbers": w + n + d,
		"copied the top only": n,
		"times the whole by the top": w * n,
		"added the whole to the top": w + n,
		"one too many": top + 1,
		"one too few": top - 1
	});
});
var mixWhole = oneKey("mix5:whole", "Wholes in an improper fraction (11/4 = ? 3/4)", MIX_TAGS$1, 3, rollMix, (_k, [w, d, n]) => {
	if (!mixOk(w, d, n)) return null;
	const top = w * d + n;
	const parts = [
		frac(top, d),
		"=",
		`? ${frac(n, d)}`
	];
	return withMistakes({
		parts,
		spoken: speak(parts),
		answer: w,
		fact: `${frac(top, d)} = ${w} ${frac(n, d)}`
	}, {
		"rounded up": w + 1,
		"gave the leftover top": n,
		"gave the bottom": d,
		"gave the top take the leftover": top - n,
		"one too few": w - 1
	});
});
var mixTap = oneKey("mix5:tap", "Improper fraction to mixed number (tap 11/4)", MIX_TAGS$1, 5, (_k, r) => {
	for (;;) {
		const [w, d, n] = rollMix(_k, r);
		if (gcd$2(n, d) === 1) return [
			w,
			d,
			n,
			...rollPick(r)
		];
	}
}, (_k, [w, d, n, slot, salt]) => {
	if (!mixOk(w, d, n) || gcd$2(n, d) !== 1 || !goodPick(slot, salt)) return null;
	const top = w * d + n;
	const label = (a, b, c) => `${a} ${b}/${c}`;
	const named = {
		"rounded the whole up": label(w + 1, n, d),
		"flipped the leftover": label(w, d - n, d),
		"put the top over the old bottom": label(w, d, top),
		"kept the top as the bottom": label(w, n, top),
		...w < d ? { "swapped the whole and the leftover": label(n, w, d) } : {}
	};
	const parts = [
		frac(top, d),
		"=",
		"?"
	];
	const made = pick({
		parts,
		spoken: `${speak(parts)} Which mixed number?`,
		fact: `${frac(top, d)} = ${label(w, n, d)}`
	}, label(w, n, d), named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which mixed number is it?"
	} : null;
});
var HUND_TAGS = ["MS.Y5.NUM.RN.P12"];
var d2 = (h) => show$3(tidy(h / 100));
/** The second number of a tidy sum: tenths (0.3, 0.5) or hundredths (0.22), as whole hundredths. */
var rollSecond = (r) => r() < .5 ? int(r, 1, 9) * 10 : int(r, 11, 99);
var secondOk = (b) => isInt(b, 10, 99) && (b % 10 === 0 || b > 10);
var rollFirst = (r) => int(r, 11, 489);
var firstOk = (a) => isInt(a, 11, 489) && a % 10 !== 0 && a % 100 >= 11;
var tens = (h) => Math.floor(h / 10) % 10;
var addOk = (a, b) => firstOk(a) && secondOk(b) && a % 10 + b % 10 <= 9 && tens(a) + tens(b) <= 9;
var takeOk$1 = (a, b) => firstOk(a) && secondOk(b) && a % 10 >= b % 10 && tens(a) >= tens(b) && b < a % 100;
/** Named slips as hundredths, made into decimals. */
var hundredths$1 = (named) => Object.fromEntries(Object.entries(named).map(([k, v]) => [k, tidy(v / 100)]));
var hundAdd = oneKey("hund5:add", "Adding hundredths, no carrying (1.31 + 0.22)", HUND_TAGS, 2, (_k, r) => {
	for (;;) {
		const a = rollFirst(r);
		const b = rollSecond(r);
		if (addOk(a, b)) return [a, b];
	}
}, (_k, [a, b]) => {
	if (!addOk(a, b)) return null;
	const parts = [
		d2(a),
		"+",
		d2(b),
		"=",
		"?"
	];
	const sum = a + b;
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer: tidy(sum / 100),
		input: "decimal",
		fact: `${d2(a)} + ${d2(b)} = ${d2(sum)}`
	}, hundredths$1({
		...b % 10 === 0 ? { "lined the tenths up as hundredths": a + b / 10 } : {},
		"dropped the whole number": a % 100 + b,
		"left out the second number": a,
		"took away instead": a - b,
		"a tenth too many": sum + 10,
		"a tenth too few": sum - 10,
		"a hundredth too many": sum + 1,
		"a hundredth too few": sum - 1
	}));
});
var hundTake = oneKey("hund5:take", "Taking away hundredths, no borrowing (3.75 − 0.5)", HUND_TAGS, 2, (_k, r) => {
	for (;;) {
		const a = rollFirst(r);
		const b = rollSecond(r);
		if (takeOk$1(a, b)) return [a, b];
	}
}, (_k, [a, b]) => {
	if (!takeOk$1(a, b)) return null;
	const parts = [
		d2(a),
		"−",
		d2(b),
		"=",
		"?"
	];
	const diff = a - b;
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer: tidy(diff / 100),
		input: "decimal",
		fact: `${d2(a)} − ${d2(b)} = ${d2(diff)}`
	}, hundredths$1({
		...b % 10 === 0 ? { "lined the tenths up as hundredths": a - b / 10 } : {},
		"added instead": a + b,
		"dropped the whole number": a % 100 - b,
		"a tenth too many": diff + 10,
		"a tenth too few": diff - 10,
		"a hundredth too many": diff + 1,
		"a hundredth too few": diff - 1
	}));
});
/** 4.8 + 0.3 or 5.2 − 0.4, in tenths: t is the first number, s the second, sub is 1 for taking away. */
var crossOk = (t, s, sub) => {
	if (!isInt(t, 11, 89) || t % 10 === 0 || !isInt(s, 1, 9) || !isInt(sub, 0, 1)) return false;
	return sub === 0 ? t % 10 + s >= 10 : t % 10 < s;
};
var hundCross = oneKey("hund5:cross", "Crossing the whole (4.8 + 0.3, 5.2 − 0.4)", HUND_TAGS, 3, (_k, r) => {
	for (;;) {
		const t = int(r, 11, 89);
		const s = int(r, 1, 9);
		const sub = int(r, 0, 1);
		if (crossOk(t, s, sub)) return [
			t,
			s,
			sub
		];
	}
}, (_k, [t, s, sub]) => {
	if (!crossOk(t, s, sub)) return null;
	const whole = Math.floor(t / 10);
	const dig = t % 10;
	const tn = (x) => tidy(x / 10);
	const parts = [
		tn(t).toString(),
		sub ? "−" : "+",
		tn(s).toString(),
		"=",
		"?"
	].map((p, i) => i === 0 || i === 2 ? show$3(Number(p)) : p);
	const answer = tn(sub ? t - s : t + s);
	const named = sub ? {
		"took the smaller digit from the bigger": tn(whole * 10 + (s - dig)),
		"borrowed but kept the whole": tn(whole * 10 + dig + 10 - s),
		"added instead": tn(t + s),
		"took it off the whole number": tn((whole - s) * 10 + dig),
		"a tenth too many": tn(t - s + 1),
		"a tenth too few": tn(t - s - 1)
	} : {
		"forgot to carry the one": tn(whole * 10 + (dig + s - 10)),
		"joined the tenths digits": Number(`${whole}.${dig + s}`),
		"added to the whole number": tn(t + 10 * s),
		"a tenth too many": tn(t + s + 1),
		"a tenth too few": tn(t + s - 1)
	};
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer,
		input: "decimal",
		fact: `${parts[0]} ${parts[1]} ${parts[2]} = ${show$3(answer)}`
	}, named);
});
var CASH_TAGS$1 = ["MS.Y5.NUM.FM.P1", "MS.Y5.NUM.FM.P3"];
/** An amount in 10c units, mostly a multiple of 50c. */
var rollUnits = (r, lo, hi) => r() < .7 ? 5 * int(r, Math.ceil(lo / 5), Math.floor(hi / 5)) : int(r, lo, hi);
var NOTES$2 = [
	5,
	10,
	20
];
var cashTotal$1 = oneKey("cash5:total", "Adding two round amounts ($2.50 + $1.50)", CASH_TAGS$1, 2, (_k, r) => {
	for (;;) {
		const a = rollUnits(r, 10, 99);
		const b = rollUnits(r, 10, 99);
		if ((a % 10 !== 0 || b % 10 !== 0) && a + b <= 150) return [a, b];
	}
}, (_k, [a, b]) => {
	if (!isInt(a, 10, 99) || !isInt(b, 10, 99) || a % 10 === 0 && b % 10 === 0 || a + b > 150) return null;
	const parts = [
		dollars(a * 10),
		"+",
		dollars(b * 10),
		"=",
		"$",
		"?"
	];
	const sum = a + b;
	const dollarsOnly = Math.floor(a / 10) + Math.floor(b / 10);
	const noCarry = dollarsOnly + (a % 10 + b % 10) % 10 / 10;
	return withMistakes({
		parts,
		spoken: `${parts[0]} plus ${parts[2]} equals how many dollars?`,
		answer: tidy(sum / 10),
		input: "decimal",
		fact: `${parts[0]} + ${parts[2]} = ${dollars(sum * 10)}`
	}, {
		"did not carry the cents into a dollar": noCarry,
		"ignored the cents": dollarsOnly,
		"one dollar too many": sum / 10 + 1,
		"one dollar too few": sum / 10 - 1,
		"ten cents too many": sum / 10 + .1,
		"ten cents too few": sum / 10 - .1
	});
});
var cashChange$1 = oneKey("cash5:change", "Change from a note ($10 for $7.50)", CASH_TAGS$1, 2, (_k, r) => {
	const pay = pickOne(r, NOTES$2);
	for (;;) {
		const cost = rollUnits(r, 10, pay * 10 - 5);
		if (cost % 10 !== 0) return [pay, cost];
	}
}, (_k, [pay, cost]) => {
	if (!NOTES$2.includes(pay) || !isInt(cost, 10, pay * 10 - 5) || cost % 10 === 0) return null;
	const left = pay * 10 - cost;
	const whole = Math.floor(cost / 10);
	const parts = [
		`$${pay}`,
		"−",
		dollars(cost * 10),
		"=",
		"$",
		"?"
	];
	return withMistakes({
		parts,
		prompt: "What is the change?",
		spoken: `You pay $${pay} for something that costs ${parts[2]}. What is the change in dollars?`,
		answer: tidy(left / 10),
		input: "decimal",
		fact: `Change from $${pay} for ${parts[2]} is ${dollars(left * 10)}`
	}, {
		"ignored the cents": pay - whole,
		"took the cents the wrong way round": pay - whole + cost % 10 / 10,
		"gave the cents only": cost % 10 / 10,
		"one dollar too few": left / 10 - 1,
		"one dollar too many": left / 10 + 1,
		"ten cents too many": left / 10 + .1,
		"ten cents too few": left / 10 - .1
	});
});
var NEAR_TENS = [
	1,
	2,
	3,
	4,
	6,
	7,
	8,
	9
];
var cashNear = oneKey("cash5:near", "Nearest dollar ($4.80)", CASH_TAGS$1, 2, (_k, r) => [int(r, 1, 19), pickOne(r, NEAR_TENS)], (_k, [d, t]) => {
	if (!isInt(d, 1, 19) || !NEAR_TENS.includes(t)) return null;
	const up = t > 5;
	const answer = up ? d + 1 : d;
	const parts = [
		dollars(d * 100 + t * 10),
		"≈",
		"$",
		"?"
	];
	return withMistakes({
		parts,
		prompt: "Round to the nearest dollar.",
		spoken: `${parts[0]}, to the nearest dollar, is how many dollars?`,
		answer,
		input: "decimal",
		fact: `${parts[0]} is about $${answer}`
	}, {
		"rounded the wrong way": up ? d : d + 1,
		"one dollar too many": answer + 1,
		"one dollar too few": answer - 1,
		"read the cents digit as dollars": t,
		"rounded to the nearest 50c": up && t < 8 ? d + .5 : !up && t > 2 ? d + .5 : d
	});
});
var PAT_TAGS$2 = ["MS.Y5.ALG.ER.P3"];
/** Steps in hundredths: 0.5, 0.2, 0.25, 1.5, 0.1. */
var STEPS$4 = [
	50,
	20,
	25,
	150,
	10
];
var patOk$2 = (step, j) => STEPS$4.includes(step) && isInt(j, 1, 8);
var rollPat$1 = (_k, r) => [pickOne(r, STEPS$4), int(r, 1, 8)];
/** The terms j×step, (j+1)×step, ... as hundredths. */
var termsOf = (step, j, count) => Array.from({ length: count }, (_, i) => (j + i) * step);
var patNext = oneKey("pat5:next", "The next number (3, 4.5, 6, 7.5)", PAT_TAGS$2, 2, rollPat$1, (_k, [step, j]) => {
	if (!patOk$2(step, j)) return null;
	const t = termsOf(step, j, 5);
	const shown = t.slice(0, 4).map(d2);
	const last = t[3];
	return withMistakes({
		parts: [...shown.map((s) => `${s},`), "?"],
		prompt: "What comes next?",
		spoken: `${shown.map((s) => say$1(Number(s))).join(", ")}, what comes next?`,
		answer: tidy(t[4] / 100),
		input: "decimal",
		fact: `Next is ${d2(t[4])}`
	}, hundredths$1({
		"repeated the last number": last,
		"jumped two steps": last + 2 * step,
		"added one": last + 100,
		"added the last two numbers": last + t[2],
		"a tenth too many": t[4] + 10,
		"a tenth too few": t[4] - 10,
		"went back a step": t[2]
	}));
});
var patGap = oneKey("pat5:gap", "The missing number (0.2, 0.4, ?, 0.8)", PAT_TAGS$2, 3, (_k, r) => [...rollPat$1(_k, r), int(r, 1, 2)], (_k, [step, j, gap]) => {
	if (!patOk$2(step, j) || !isInt(gap, 1, 2)) return null;
	const t = termsOf(step, j, 4);
	return withMistakes({
		parts: t.map((h, i) => i === gap ? "?," : i === 3 ? d2(h) : `${d2(h)},`),
		prompt: "What number is missing?",
		spoken: `${t.map((h, i) => i === gap ? "what" : say$1(h / 100)).join(", ")}. What number is missing?`,
		answer: tidy(t[gap] / 100),
		input: "decimal",
		fact: `The missing number is ${d2(t[gap])}`
	}, hundredths$1({
		"repeated the number before": t[gap - 1],
		"gave the number after": t[gap + 1],
		"gave the step": step,
		"added the two neighbours": t[gap - 1] + t[gap + 1],
		"a tenth too many": t[gap] + 10,
		"a tenth too few": t[gap] - 10
	}));
});
var patStep = oneKey("pat5:step", "How much it goes up by (3, 4.5, 6, 7.5)", PAT_TAGS$2, 2, rollPat$1, (_k, [step, j]) => {
	if (!patOk$2(step, j)) return null;
	const t = termsOf(step, j, 4);
	return withMistakes({
		parts: [
			t.map(d2).join(", "),
			"goes up by",
			"?"
		],
		prompt: "How much does it go up by?",
		spoken: `${t.map((h) => say$1(h / 100)).join(", ")}. How much does it go up by each time?`,
		answer: tidy(step / 100),
		input: "decimal",
		fact: `It goes up by ${d2(step)}`
	}, hundredths$1({
		"gave the first number": t[0],
		"gave the last number": t[3],
		"gave the total change": 3 * step,
		"a tenth too many": step + 10,
		"a tenth too few": step - 10,
		"counted the numbers": 400,
		"added the first two": t[0] + t[1]
	}));
});
var Y5_FRACTION_FAMILIES = Object.fromEntries([
	mixTop,
	mixWhole,
	mixTap,
	hundAdd,
	hundTake,
	hundCross,
	cashTotal$1,
	cashChange$1,
	cashNear,
	patNext,
	patGap,
	patStep
].map((f) => [f.keys[0], f]));
var Y5_FRACTION_SKILL_KEYS = {
	"mixed-improper": [
		"mix5:top",
		"mix5:whole",
		"mix5:tap"
	],
	"add-hundredths": [
		"hund5:add",
		"hund5:take",
		"hund5:cross"
	],
	"money-y5": [
		"cash5:total",
		"cash5:change",
		"cash5:near"
	],
	"pattern-decimal": [
		"pat5:next",
		"pat5:gap",
		"pat5:step"
	]
};
/** Two-step types (12 s): multiply or divide and then add, or carry across a whole. */
var Y5_FRACTION_SLOW_KEYS = [
	"mix5:top",
	"mix5:whole",
	"mix5:tap",
	"hund5:cross"
];
var Y5_FRACTION_LADDER = [
	{
		id: "mixed-improper",
		label: "Mixed numbers and improper fractions",
		tiny: "Mixed numbers",
		stage: "fractions-decimals-percentages",
		after: "fraction-add-y6",
		tags: MIX_TAGS$1,
		year: 5
	},
	{
		id: "add-hundredths",
		label: "Adding and taking away hundredths",
		tiny: "Add hundredths",
		stage: "fractions-decimals-percentages",
		after: "decimal-bonds",
		tags: HUND_TAGS,
		year: 5
	},
	{
		id: "money-y5",
		label: "Money: totals, change and the nearest dollar",
		tiny: "Money totals",
		stage: "fractions-decimals-percentages",
		after: "add-hundredths",
		tags: CASH_TAGS$1,
		year: 5
	},
	{
		id: "pattern-decimal",
		label: "Patterns that go up in halves and decimals",
		tiny: "Decimal patterns",
		stage: "algebra",
		after: "pattern-next",
		tags: PAT_TAGS$2,
		year: 5
	}
];
//#endregion
//#region shared/maths/skillPacks/y5Measure.ts
/**
* Year 5 card (Measure), docs/plans/ladder-y5/PLAN.md. Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
*
* Fluency only: one typed number or one tap of four in about 8 seconds, friendly numbers. Nothing here is two-step, so
* Y5_MEASURE_SLOW_KEYS is empty.
*
* Types:
*   perimeter    : per5:sq  per5:rect  per5:reg
*   angle-types  : ang5:size  ang5:pic  ang5:clue
*   metric-mm-km : mmkm5:down  mmkm5:up  mmkm5:half
*   compass-4    : comp5:quarter  comp5:half  comp5:three
*   clock-read   : clock5:read  clock5:words
*/
var PERIMETER_TAGS = ["MS.Y5.MEA.ME.P6"];
var ANGLE_TAGS = ["MS.Y5.MEA.ME.P8"];
var METRIC_TAGS = ["MS.Y5.MEA.ME.P2"];
var COMPASS_TAGS = ["MS.Y5.GEO.PW.P1"];
var CLOCK_TAGS$2 = [
	"MS.Y3.MEA.ME.P7",
	"MS.Y2.MEA.ME.P8",
	"MS.Y4.MEA.ME.P9"
];
var show = (n) => String(tidy(n));
var twoDp = (n) => Math.round(n * 100) / 100 === n;
var pad$1 = (n) => String(n).padStart(2, "0");
/** A typed question: decimal pad when the answer isn't whole. Null when fewer than three named mistakes are left. */
function typed$3(base, named) {
	const answer = tidy(base.answer);
	return withMistakes({
		...base,
		answer,
		...Number.isInteger(answer) ? {} : { input: "decimal" }
	}, named, { ok: twoDp });
}
/** A pick question with a prompt and (optionally) a picture. */
function tap$5(made, extra) {
	return made && {
		...made,
		...extra
	};
}
/** "Square, side 7 cm: perimeter = ? cm". */
var sq = oneKey("per5:sq", "Perimeter of a square (side 7 cm)", PERIMETER_TAGS, 1, (_k, r) => [int(r, 2, 12)], (_k, [s]) => {
	if (!isInt(s, 2, 12)) return null;
	return typed$3({
		prompt: `A square with sides of ${s} cm`,
		parts: [
			"Perimeter",
			"=",
			"?",
			"cm"
		],
		spoken: `A square has sides of ${s} centimetres. What is its perimeter in centimetres?`,
		figure: {
			kind: "shape",
			name: "square",
			side: `${s} cm`
		},
		answer: 4 * s
	}, {
		"added two sides": 2 * s,
		"counted three sides": 3 * s,
		"found the area": s * s,
		"added four to the side": s + 4,
		"five sides": 5 * s
	});
});
/** "Rectangle 6 cm by 4 cm: perimeter = ? cm". */
var rect = oneKey("per5:rect", "Perimeter of a rectangle (6 cm by 4 cm)", PERIMETER_TAGS, 2, (_k, r) => {
	for (;;) {
		const w = int(r, 2, 10);
		const h = int(r, 2, 10);
		if (w > h) return [w, h];
	}
}, (_k, [w, h]) => {
	if (!isInt(w, 3, 10) || !isInt(h, 2, 9) || w <= h) return null;
	return typed$3({
		prompt: `A rectangle ${w} cm by ${h} cm`,
		parts: [
			"Perimeter",
			"=",
			"?",
			"cm"
		],
		spoken: `A rectangle is ${w} centimetres by ${h} centimetres. What is its perimeter in centimetres?`,
		figure: {
			kind: "rectangle",
			width: `${w} cm`,
			height: `${h} cm`,
			inside: ""
		},
		answer: 2 * (w + h)
	}, {
		"added two sides": w + h,
		"found the area": w * h,
		"doubled one side only": 2 * w + h,
		"doubled the other side only": w + 2 * h,
		"doubled the area": 2 * w * h
	});
});
/** [sides, name for the screen, name for the picture]. */
var REGULAR = [
	[
		3,
		"Equilateral triangle",
		"equilateral"
	],
	[
		5,
		"Regular pentagon",
		"pentagon"
	],
	[
		6,
		"Regular hexagon",
		"hexagon"
	],
	[
		8,
		"Regular octagon",
		"octagon"
	]
];
/** "Regular hexagon, side 5 cm: perimeter = ? cm": the number of sides times the side. */
var reg = oneKey("per5:reg", "Perimeter of a regular shape (hexagon, side 5 cm)", PERIMETER_TAGS, 2, (_k, r) => [int(r, 0, 3), int(r, 2, 10)], (_k, [i, s]) => {
	if (!isInt(i, 0, 3) || !isInt(s, 2, 10)) return null;
	const [n, name, fig] = REGULAR[i];
	return typed$3({
		prompt: `${/^E/.test(name) ? "An" : "A"} ${name.toLowerCase()} with sides of ${s} cm`,
		parts: [
			"Perimeter",
			"=",
			"?",
			"cm"
		],
		spoken: `${/^E/.test(name) ? "An" : "A"} ${name.toLowerCase()} has sides of ${s} centimetres. What is its perimeter in centimetres?`,
		figure: {
			kind: "shape",
			name: fig,
			side: `${s} cm`
		},
		answer: n * s
	}, {
		"counted one side too few": (n - 1) * s,
		"counted one side too many": (n + 1) * s,
		"added the sides to the side": n + s,
		"found the side squared": s * s,
		"added two sides": 2 * s
	});
});
var KINDS = [
	"acute",
	"right",
	"obtuse",
	"straight",
	"reflex"
];
var ANGLE_VALUES = {
	acute: [
		20,
		30,
		40,
		50,
		60,
		70
	],
	right: [90],
	obtuse: [
		110,
		120,
		130,
		140,
		150,
		160
	],
	straight: [180],
	reflex: [
		200,
		210,
		220,
		240,
		250,
		270,
		300,
		330
	]
};
var kindOf = (deg) => KINDS.find((k) => ANGLE_VALUES[k].includes(deg)) ?? null;
function rollAngle(r) {
	const list = ANGLE_VALUES[KINDS[int(r, 0, 4)]];
	return list[int(r, 0, list.length - 1)];
}
/** The other kinds as the slips a pupil makes with the right one (every one of the four others is a real mix-up). */
function kindSlips(right) {
	const named = {};
	const order = KINDS.map((k, i) => [k, Math.abs(i - KINDS.indexOf(right))]).filter(([k]) => k !== right).sort((a, b) => a[1] - b[1]).map(([k]) => k);
	for (const k of order) named[`mixed up ${right} with ${k}`] = k;
	return named;
}
function kindQuestion(deg, slot, salt, parts, spoken, prompt, figure) {
	const right = kindOf(deg);
	if (!right || !goodPick(slot, salt)) return null;
	return tap$5(pick({
		parts,
		spoken,
		fact: `${parts.slice(0, -1).join(" ")} is ${right}`
	}, right, kindSlips(right), {
		slot,
		salt
	}), {
		prompt,
		...figure ? { figure } : {}
	});
}
/** "An angle of 130° is ?": from the size alone. */
var size = oneKey("ang5:size", "Kind of angle from its size (130°)", ANGLE_TAGS, 3, (_k, r) => [rollAngle(r), ...rollPick(r)], (_k, [deg, slot, salt]) => kindQuestion(deg, slot, salt, [
	`An angle of ${deg}°`,
	"is",
	"?"
], `An angle of ${deg} degrees is what kind of angle?`, "What kind of angle is it?"));
/** A picture of the angle, and its size in the parts too. */
var pic = oneKey("ang5:pic", "Kind of angle from a picture (130°)", ANGLE_TAGS, 3, (_k, r) => [rollAngle(r), ...rollPick(r)], (_k, [deg, slot, salt]) => kindQuestion(deg, slot, salt, [
	`This ${deg}° angle`,
	"is",
	"?"
], `This angle is ${deg} degrees. What kind of angle is it?`, "What kind of angle is this?", {
	kind: "angle",
	degrees: deg
}));
var CLUES = {
	acute: "Less than 90°",
	right: "Exactly 90°",
	obtuse: "Between 90° and 180°",
	straight: "Exactly 180°",
	reflex: "More than 180°"
};
/** "Between 90° and 180°: ?": the rule for each kind. */
var clue = oneKey("ang5:clue", "Kind of angle from its size rule (between 90° and 180°)", ANGLE_TAGS, 3, (_k, r) => [int(r, 0, 4), ...rollPick(r)], (_k, [k, slot, salt]) => {
	if (!isInt(k, 0, 4) || !goodPick(slot, salt)) return null;
	const right = KINDS[k];
	return tap$5(pick({
		parts: [
			CLUES[right],
			"is",
			"?"
		],
		spoken: `An angle that is ${CLUES[right].replace(/°/g, " degrees").toLowerCase()} is what kind of angle?`,
		fact: `${CLUES[right]} is ${right}`
	}, right, kindSlips(right), {
		slot,
		salt
	}), { prompt: "What kind of angle is it?" });
});
/** [big unit, small unit, small units in one big unit]. */
var UNITS$2 = [
	[
		"cm",
		"mm",
		10
	],
	[
		"m",
		"cm",
		100
	],
	[
		"km",
		"m",
		1e3
	]
];
var SAY = {
	mm: "millimetres",
	cm: "centimetres",
	m: "metres",
	km: "kilometres"
};
/** "4 cm = ? mm": a whole number of the big unit in the small one. */
var down = oneKey("mmkm5:down", "Big unit to small unit (4 cm in mm)", METRIC_TAGS, 2, (_k, r) => {
	const u = int(r, 0, 2);
	return [u, int(r, 2, u === 0 ? 12 : 9)];
}, (_k, [u, k]) => {
	if (!isInt(u, 0, 2) || !isInt(k, 2, u === 0 ? 12 : 9)) return null;
	const [bigU, little, per] = UNITS$2[u];
	const a = k * per;
	return typed$3({
		parts: [
			`${k} ${bigU}`,
			"=",
			"?",
			little
		],
		spoken: `${k} ${SAY[bigU]} equals how many ${SAY[little]}?`,
		answer: a
	}, {
		"one zero too few": a / 10,
		"one zero too many": a * 10,
		"forgot to convert": k,
		"used 10": k * 10,
		"used 100": k * 100,
		"used 1000": k * 1e3
	});
});
/** "30 mm = ? cm": tidy multiples of the unit, asked in the bigger one. */
var up = oneKey("mmkm5:up", "Small unit to big unit (30 mm in cm)", METRIC_TAGS, 2, (_k, r) => [int(r, 0, 2), int(r, 2, 9)], (_k, [u, k]) => {
	if (!isInt(u, 0, 2) || !isInt(k, 2, 9)) return null;
	const [bigU, little, per] = UNITS$2[u];
	const v = k * per;
	return typed$3({
		parts: [
			`${v} ${little}`,
			"=",
			"?",
			bigU
		],
		spoken: `${v} ${SAY[little]} equals how many ${SAY[bigU]}?`,
		answer: k
	}, {
		"forgot to convert": v,
		"one zero too many": k * 10,
		"two zeros too many": k * 100,
		"divided by ten only": v / 10,
		"divided by a hundred only": v / 100,
		"three zeros too many": k * 1e3
	});
});
/** "250 cm = ? m" (2.5), or "2.5 m = ? cm" (250): halves. */
var half$2 = oneKey("mmkm5:half", "Halves between units (250 cm in m)", METRIC_TAGS, 3, (_k, r) => [
	int(r, 0, 2),
	int(r, 0, 8),
	int(r, 0, 1)
], (_k, [u, k, dir]) => {
	if (!isInt(u, 0, 2) || !isInt(k, 0, 8) || !isInt(dir, 0, 1)) return null;
	const [bigU, little, per] = UNITS$2[u];
	const b = k + .5;
	const v = b * per;
	if (dir === 0) return typed$3({
		parts: [
			`${v} ${little}`,
			"=",
			"?",
			bigU
		],
		spoken: `${v} ${SAY[little]} equals how many ${SAY[bigU]}?`,
		answer: b
	}, {
		"forgot to convert": v,
		"one zero too many": b * 10,
		"one zero too few": b / 10,
		"ignored the half": k,
		"rounded the half up": k + 1
	});
	return typed$3({
		parts: [
			`${show(b)} ${bigU}`,
			"=",
			"?",
			little
		],
		spoken: `${show(b)} ${SAY[bigU]} equals how many ${SAY[little]}?`,
		answer: v
	}, {
		"one zero too many": v * 10,
		"one zero too few": v / 10,
		"ignored the half": k * per,
		"rounded the half up": (k + 1) * per,
		"two zeros too many": v * 100
	});
});
var DIRS = [
	"north",
	"east",
	"south",
	"west"
];
var cap$1 = (s) => s[0].toUpperCase() + s.slice(1);
/** Quarter turns clockwise, 0 to 3, and how a pupil would have turned instead. */
var TURN_SLIP = [
	"did not turn",
	"turned a quarter turn clockwise",
	"turned a half turn",
	"turned a quarter turn anticlockwise"
];
/** The pick question for a start direction and a number of clockwise quarter turns (3 is one quarter turn anticlockwise). */
function compass(start, turns, turn, slot, salt) {
	const right = DIRS[(start + turns) % 4];
	const parts = [`You face ${DIRS[start]}.`, `You make ${turn}.`];
	const spoken = `${parts.join(" ")} Which way are you facing now?`;
	const named = {};
	for (let t = 0; t < 4; t++) if (t !== turns) named[`${TURN_SLIP[t]} instead`] = DIRS[(start + t) % 4];
	return tap$5(pick({
		parts,
		spoken,
		fact: `${cap$1(DIRS[start])} then ${turn} is ${right}`
	}, right, named, {
		slot,
		salt
	}), {
		prompt: "Which way are you facing now?",
		figure: {
			kind: "compass",
			from: "NESW"[start]
		}
	});
}
/** "You face east. You make a quarter turn clockwise." */
var quarter$1 = oneKey("comp5:quarter", "Quarter turn from a compass point (face east, quarter turn clockwise)", COMPASS_TAGS, 4, (_k, r) => [
	int(r, 0, 3),
	int(r, 0, 1),
	...rollPick(r)
], (_k, [s, anti, slot, salt]) => {
	if (!isInt(s, 0, 3) || !isInt(anti, 0, 1) || !goodPick(slot, salt)) return null;
	return compass(s, anti ? 3 : 1, `a quarter turn ${anti ? "anticlockwise" : "clockwise"}`, slot, salt);
});
/** "You face south. You make a half turn clockwise." */
var halfTurn = oneKey("comp5:half", "Half turn from a compass point (face south, half turn)", COMPASS_TAGS, 3, (_k, r) => [int(r, 0, 3), ...rollPick(r)], (_k, [s, slot, salt]) => {
	if (!isInt(s, 0, 3) || !goodPick(slot, salt)) return null;
	return compass(s, 2, "a half turn clockwise", slot, salt);
});
/** "You face west. You make 3 quarter turns clockwise." */
var three = oneKey("comp5:three", "Three quarter turns from a compass point (face west, three quarter turns)", COMPASS_TAGS, 4, (_k, r) => [
	int(r, 0, 3),
	int(r, 0, 1),
	...rollPick(r)
], (_k, [s, anti, slot, salt]) => {
	if (!isInt(s, 0, 3) || !isInt(anti, 0, 1) || !goodPick(slot, salt)) return null;
	return compass(s, anti ? 1 : 3, `3 quarter turns ${anti ? "anticlockwise" : "clockwise"}`, slot, salt);
});
var wrap12$3 = (h) => (h - 1 + 12) % 12 + 1;
var clockTime$1 = (h, m) => `${h}:${pad$1(m)}`;
var CLOCK_PROMPT$2 = "What time does the clock show?";
/** "Short hand between 7 and 8, long hand on 5: ?": a time to the nearest five minutes. */
var read$2 = oneKey("clock5:read", "Read a clock to five minutes (7:25)", CLOCK_TAGS$2, 4, (_k, r) => [
	int(r, 1, 12),
	int(r, 1, 11),
	...rollPick(r)
], (_k, [h, f, slot, salt]) => {
	if (!isInt(h, 1, 12) || !isInt(f, 1, 11) || !goodPick(slot, salt)) return null;
	const m = f * 5;
	const next = wrap12$3(h + 1);
	const right = clockTime$1(h, m);
	return tap$5(pick({
		parts: [
			`Short hand between ${h} and ${next},`,
			`long hand on ${f}:`,
			"?"
		],
		spoken: `The short hand is between ${h} and ${next}. The long hand is on the ${f}. What time does the clock show?`,
		fact: `Short hand between ${h} and ${next}, long hand on ${f} is ${right}`
	}, right, {
		"swapped the two hands": clockTime$1(wrap12$3(f), h * 5 % 60),
		"read the hour as the next one": clockTime$1(next, m),
		"read the minute hand number as minutes": clockTime$1(h, f),
		"read the other side of the clock": clockTime$1(h, 60 - m),
		"forgot the minutes": clockTime$1(h, 0)
	}, {
		slot,
		salt
	}), {
		prompt: CLOCK_PROMPT$2,
		figure: {
			kind: "clock",
			hour: h,
			minute: m
		}
	});
});
/** Quarter-hour words: [minute, the short hand in words, the long hand number]. */
var WORD_TIMES = [
	0,
	15,
	30,
	45
];
/** "Short hand just past 7, long hand on 3: ?" with "quarter past 7" among the choices. */
/** "Short hand on 11," as a sentence: "The short hand is on 11". */
var spokenShort = (short) => short.replace(/,$/, "").replace(/^Short hand halfway (\d+) to (\d+)$/, "The short hand is halfway between $1 and $2").replace(/^Short hand /, "The short hand is ");
var Y5_MEASURE_FAMILIES = {
	"per5:sq": sq,
	"per5:rect": rect,
	"per5:reg": reg,
	"ang5:size": size,
	"ang5:pic": pic,
	"ang5:clue": clue,
	"mmkm5:down": down,
	"mmkm5:up": up,
	"mmkm5:half": half$2,
	"comp5:quarter": quarter$1,
	"comp5:half": halfTurn,
	"comp5:three": three,
	"clock5:read": read$2,
	"clock5:words": oneKey("clock5:words", "Read a clock in words (quarter past 7, half past 7, 7 o'clock)", CLOCK_TAGS$2, 4, (_k, r) => [
		int(r, 1, 12),
		int(r, 0, 3),
		...rollPick(r)
	], (_k, [h, q, slot, salt]) => {
		if (!isInt(h, 1, 12) || !isInt(q, 0, 3) || !goodPick(slot, salt)) return null;
		const next = wrap12$3(h + 1);
		const label = [
			`${h} o'clock`,
			`quarter past ${h}`,
			`half past ${h}`,
			`quarter to ${next}`
		];
		const short = [
			`Short hand on ${h},`,
			`Short hand just past ${h},`,
			`Short hand halfway ${h} to ${next},`,
			`Short hand nearly at ${next},`
		][q];
		const long = WORD_TIMES[q] / 5;
		const right = label[q];
		const named = [
			{
				"read the 12 as a 6": `half past ${h}`,
				"read the 12 as a 3": `quarter past ${h}`,
				"read the hour as the next one": `${next} o'clock`,
				"read the 12 as a 9": `quarter to ${h}`
			},
			{
				"mixed up past and to": `quarter to ${h}`,
				"read the hour as the next one": `quarter past ${next}`,
				"read the 3 as a 6": `half past ${h}`,
				"forgot the minutes": `${h} o'clock`
			},
			{
				"read the hour as the next one": `half past ${next}`,
				"read the 6 as a 3": `quarter past ${h}`,
				"read the 6 as a 9": `quarter to ${next}`,
				"forgot the minutes": `${h} o'clock`
			},
			{
				"mixed up past and to": `quarter past ${next}`,
				"used the hour the short hand left": `quarter to ${h}`,
				"read the 9 as a 3": `quarter past ${h}`,
				"forgot the minutes": `${next} o'clock`
			}
		];
		return tap$5(pick({
			parts: [
				short,
				`long hand on ${long === 0 ? 12 : long}:`,
				"?"
			],
			spoken: `${spokenShort(short)}. The long hand is on the ${long === 0 ? 12 : long}. What time does the clock show?`,
			fact: `${short} long hand on ${long === 0 ? 12 : long} is ${right}`
		}, right, named[q], {
			slot,
			salt
		}), {
			prompt: CLOCK_PROMPT$2,
			figure: {
				kind: "clock",
				hour: h,
				minute: WORD_TIMES[q]
			}
		});
	})
};
var Y5_MEASURE_SKILL_KEYS = {
	perimeter: [
		"per5:sq",
		"per5:rect",
		"per5:reg"
	],
	"angle-types": [
		"ang5:size",
		"ang5:pic",
		"ang5:clue"
	],
	"metric-mm-km": [
		"mmkm5:down",
		"mmkm5:up",
		"mmkm5:half"
	],
	"compass-4": [
		"comp5:quarter",
		"comp5:half",
		"comp5:three"
	],
	"clock-read": ["clock5:read", "clock5:words"]
};
/** Every type is one step: none needs the longer 12 seconds. */
var Y5_MEASURE_SLOW_KEYS = [];
var Y5_MEASURE_LADDER = [
	{
		id: "perimeter",
		label: "Perimeter of squares, rectangles and regular shapes",
		tiny: "Perimeter",
		stage: "measurement-geometry",
		after: "round-big",
		tags: PERIMETER_TAGS,
		year: 5
	},
	{
		id: "angle-types",
		label: "Kinds of angles (acute, right, obtuse, reflex)",
		tiny: "Kinds of angles",
		stage: "measurement-geometry",
		after: "perimeter",
		tags: ANGLE_TAGS,
		year: 5
	},
	{
		id: "metric-mm-km",
		label: "Millimetres, centimetres, metres and kilometres",
		tiny: "mm, cm, m, km",
		stage: "measurement-geometry",
		after: "angle-types",
		tags: METRIC_TAGS,
		year: 5
	},
	{
		id: "compass-4",
		label: "Compass points and quarter turns",
		tiny: "Compass turns",
		stage: "measurement-geometry",
		after: "metric-mm-km",
		tags: COMPASS_TAGS,
		year: 5
	},
	{
		id: "clock-read",
		label: "Telling the time on a clock face",
		tiny: "Read a clock",
		stage: "measurement-geometry",
		after: "tables-8",
		tags: CLOCK_TAGS$2,
		year: 3
	}
];
//#endregion
//#region shared/maths/skillPacks/y5Number.ts
/**
* Year 5 ladder skills: Number (docs/plans/ladder-y5/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
* James: fluency and instant recall only. Easy, tidy numbers; one number to type or one tap of four; nothing to stop and work out.
*
* Types:
*   place-million  pv5:worth  pv5:split
*   compare-big    big5:biggest  big5:smallest
*   count-big      cnt5:more  cnt5:less  cnt5:next
*   mental-big     ment5:add  ment5:take  ment5:big
*   missing-big    miss5:add  miss5:sub  miss5:nines
*   times-2by1     mul5:times  mul5:flip  mul5:split
*/
var plain$6 = (n) => String(n);
var dig$4 = (n, unit) => Math.floor(n / unit) % 10;
var digitsOf$2 = (n) => String(n).split("").map(Number);
var PV_TAGS$2 = ["MS.Y5.NUM.NS.P1"];
var rollWorth = (_k, r) => {
	for (;;) {
		const len = int(r, 5, 6);
		const n = int(r, 10 ** (len - 1), 10 ** len - 1);
		const pos = int(r, 0, len - 2);
		const ds = digitsOf$2(n);
		if (ds[pos] >= 1 && ds.filter((d) => d === ds[pos]).length === 1) return [n, pos];
	}
};
/** Three non-zero digits, so there are exactly three parts: 305 040 = 300 000 + 5 000 + 40. */
var parts3 = (n) => {
	if (!isInt(n, 1e4, 999999)) return null;
	const ds = digitsOf$2(n);
	const out = ds.map((d, i) => d * 10 ** (ds.length - 1 - i)).filter((v) => v > 0);
	return out.length === 3 ? out : null;
};
var rollSplit = (_k, r) => {
	for (;;) {
		const len = int(r, 5, 6);
		const at = [
			int(r, 0, len - 1),
			int(r, 0, len - 1),
			int(r, 0, len - 1)
		];
		if (new Set(at).size < 3) continue;
		return [at.reduce((sum, p) => sum + int(r, 1, 9) * 10 ** p, 0)];
	}
};
var pvFamilies$2 = [oneKey("pv5:worth", "What a digit is worth (in 482 316, the 8 is worth ?)", PV_TAGS$2, 2, rollWorth, (_k, [n, pos]) => {
	if (!isInt(n, 1e4, 999999)) return null;
	const ds = digitsOf$2(n);
	if (!isInt(pos, 0, ds.length - 2)) return null;
	const d = ds[pos];
	if (d < 1 || ds.filter((x) => x === d).length !== 1) return null;
	const answer = d * 10 ** (ds.length - 1 - pos);
	return withMistakes({
		parts: [
			"In",
			`${show$3(n)},`,
			"the",
			String(d),
			"is worth",
			"?"
		],
		spoken: `In ${n}, the ${d} is worth what?`,
		answer,
		fact: `In ${show$3(n)}, the ${d} is worth ${show$3(answer)}`
	}, {
		"gave the digit": d,
		"one place too small": answer / 10,
		"one place too big": answer * 10,
		"counted the places from the wrong end": d * 10 ** pos,
		"two places too big": answer * 100
	});
}), oneKey("pv5:split", "Splitting a number (305 040 = 300 000 + ? + 40)", PV_TAGS$2, 1, rollSplit, (_k, [n]) => {
	const comps = parts3(n);
	if (!comps) return null;
	const [a, b, c] = comps;
	return withMistakes({
		parts: [
			show$3(n),
			"=",
			show$3(a),
			"+",
			"?",
			"+",
			show$3(c)
		],
		spoken: `${n} equals ${a} plus what plus ${c}?`,
		answer: b,
		fact: `${show$3(n)} = ${show$3(a)} + ${show$3(b)} + ${show$3(c)}`
	}, {
		"gave the digit only": Number(String(b)[0]),
		"one place too small": b / 10,
		"one place too big": b * 10,
		"two places too big": b * 100,
		"two places too small": b / 100
	});
})];
var BIG_TAGS$1 = ["MS.Y5.NUM.NS.P1"];
var swapAt = (n, i) => {
	const ds = digitsOf$2(n);
	[ds[i], ds[i + 1]] = [ds[i + 1], ds[i]];
	return Number(ds.join(""));
};
/**
* Biggest: R is 6 digits; F has 5 digits but a bigger first digit; S is R with two digits swapped; T shares R's first digit.
* Smallest: R is 5 digits; F has 6 digits but a smaller first digit; S is R with two digits swapped; T shares R's first digit.
*/
function goodBig$2(biggest, [R, F, S, T]) {
	const lo = biggest ? 1e5 : 1e4;
	const hi = biggest ? 999999 : 99999;
	if (![
		R,
		S,
		T
	].every((v) => isInt(v, lo, hi)) || !isInt(F, biggest ? 1e4 : 1e5, biggest ? 99999 : 999999)) return false;
	if ((/* @__PURE__ */ new Set([
		R,
		F,
		S,
		T
	])).size !== 4) return false;
	const rs = String(R);
	const len = rs.length;
	const first = Number(rs[0]);
	const firstF = Number(String(F)[0]);
	if (biggest ? !(first <= 8 && firstF > first) : !(first >= 2 && firstF < first && firstF >= 1)) return false;
	let swapped = false;
	for (let i = 1; i < len - 1; i++) if (swapAt(R, i) === S && (biggest ? rs[i] > rs[i + 1] : rs[i] < rs[i + 1])) swapped = true;
	if (!swapped) return false;
	const ts = String(T);
	if (Number(ts[0]) !== first) return false;
	return biggest ? Number(ts[1]) < Number(rs[1]) : Number(ts[1]) > Number(rs[1]);
}
var rollBig = (biggest) => (_k, r) => {
	const len = biggest ? 6 : 5;
	for (;;) {
		const ds = [int(r, biggest ? 1 : 2, biggest ? 8 : 9), ...Array.from({ length: len - 1 }, () => int(r, 0, 9))];
		const R = Number(ds.join(""));
		const swaps = [];
		for (let i = 1; i < len - 1; i++) if (biggest ? ds[i] > ds[i + 1] : ds[i] < ds[i + 1]) swaps.push(i);
		if (!swaps.length || (biggest ? ds[1] < 1 : ds[1] > 8)) continue;
		const S = swapAt(R, swaps[int(r, 0, swaps.length - 1)]);
		const t2 = biggest ? int(r, 0, ds[1] - 1) : int(r, ds[1] + 1, 9);
		const T = Number([
			ds[0],
			t2,
			...Array.from({ length: len - 2 }, () => int(r, 0, 9))
		].join(""));
		const f = biggest ? int(r, ds[0] + 1, 9) : int(r, 1, ds[0] - 1);
		const F = Number([f, ...Array.from({ length: biggest ? 4 : 5 }, () => int(r, 0, 9))].join(""));
		if (goodBig$2(biggest, [
			R,
			F,
			S,
			T
		])) return [
			R,
			F,
			S,
			T,
			...rollPick(r)
		];
	}
};
function bigFamily$3(key, biggest) {
	const word = biggest ? "biggest" : "smallest";
	return oneKey(key, `The ${word} of four numbers (482 316, 95 810 ...)`, BIG_TAGS$1, 6, rollBig(biggest), (_k, [R, F, S, T, slot, salt]) => {
		if (!goodBig$2(biggest, [
			R,
			F,
			S,
			T
		]) || !goodPick(slot, salt)) return null;
		const made = pick({
			parts: [
				biggest ? "Biggest" : "Smallest",
				"=",
				"?"
			],
			spoken: `Which of these numbers is the ${word}?`,
			fact: `${show$3(R)} is the ${word}`
		}, show$3(R), {
			"went by the first digit only": show$3(F),
			"mixed up the order of two digits": show$3(S),
			"stopped at the first digit": show$3(T)
		}, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: `Which is the ${word}?`
		} : null;
	});
}
var bigFamilies$1 = [bigFamily$3("big5:biggest", true), bigFamily$3("big5:smallest", false)];
var CNT_TAGS$3 = ["MS.Y5.NUM.NS.P6"];
var STEPS$3 = [
	1e3,
	1e4,
	1e5
];
var unitFor = (step) => step === 1e5 ? 1e3 : 50;
/** Changes one place, or crosses just one place along (49 000 + 1000, 70 250 − 1000). Checks a question's numbers. */
function stepOk$2(n, step, up) {
	if (!STEPS$3.includes(step) || !isInt(n, Math.max(step, 1e4), 999999) || n % unitFor(step) !== 0) return false;
	if (!isInt(up ? n + step : n - step, 1e3, 999999)) return false;
	const d = dig$4(n, step);
	if (up) return d <= 8 || dig$4(n, step * 10) <= 8;
	return d >= 1 || dig$4(n, step * 10) >= 1;
}
/**
* New questions change one place only, never carrying or borrowing (46 300 + 10 000, 70 250 − 1000). James, 26 Nov 2026:
* "10 000 less than 503 800" needed borrowing from the column above. (stepOk stays wider so older answers still read back.)
*/
var noCarry = (n, step, up) => up ? dig$4(n, step) <= 8 : dig$4(n, step) >= 1;
var rollStep$2 = (up) => (_k, r) => {
	for (;;) {
		const step = STEPS$3[int(r, 0, 2)];
		const u = unitFor(step);
		const n = u * int(r, Math.ceil(Math.max(step, 1e4) / u), Math.floor(999999 / u));
		if (stepOk$2(n, step, up) && noCarry(n, step, up)) return [n, step];
	}
};
var stepNames$2 = (n, step, up) => {
	const sign = up ? 1 : -1;
	return {
		"went the wrong way": n - sign * step,
		"changed the next place along": n + sign * step * 10,
		"changed the place below": n + sign * (step / 10),
		"counted in the wrong size": n + sign * (step === 1e3 ? 1e4 : 1e3),
		"left the number as it was": n
	};
};
var SEQ_STEP_OK = (a, step, up) => {
	if (!STEPS$3.includes(step) || !isInt(a, 1e3, 999999) || a % unitFor(step) !== 0) return false;
	const d = dig$4(a, step);
	return isInt(up ? a + 3 * step : a - 3 * step, 1e3, 999999) && (up ? d + 3 <= 9 : d - 3 >= 0);
};
var cntFamilies$3 = [
	oneKey("cnt5:more", "Adding 1000, 10 000 or 100 000 (46 300 + 10 000)", CNT_TAGS$3, 2, rollStep$2(true), (_k, [n, step]) => {
		if (!stepOk$2(n, step, true)) return null;
		const answer = n + step;
		return withMistakes({
			parts: [
				show$3(n),
				"+",
				show$3(step),
				"=",
				"?"
			],
			spoken: `${n} plus ${step} equals what?`,
			answer,
			fact: `${show$3(n)} + ${show$3(step)} = ${show$3(answer)}`
		}, stepNames$2(n, step, true));
	}),
	oneKey("cnt5:less", "Taking away 1000, 10 000 or 100 000 (1000 less than 70 250)", CNT_TAGS$3, 2, rollStep$2(false), (_k, [n, step]) => {
		if (!stepOk$2(n, step, false)) return null;
		const answer = n - step;
		return withMistakes({
			parts: [
				show$3(step),
				"less than",
				show$3(n),
				"=",
				"?"
			],
			spoken: `${step} less than ${n} equals what?`,
			answer,
			fact: `${show$3(step)} less than ${show$3(n)} is ${show$3(answer)}`
		}, stepNames$2(n, step, false));
	}),
	oneKey("cnt5:next", "Counting on in 1000s, 10 000s or 100 000s (23 500, 33 500, 43 500, ?)", CNT_TAGS$3, 3, (_k, r) => {
		for (;;) {
			const step = STEPS$3[int(r, 0, 2)];
			const u = unitFor(step);
			const a = u * int(r, Math.ceil(1e3 / u), Math.floor(999999 / u));
			const dir = int(r, 0, 1);
			if (SEQ_STEP_OK(a, step, dir === 0)) return [
				a,
				step,
				dir
			];
		}
	}, (_k, [a, step, dir]) => {
		if (!isInt(dir, 0, 1) || !SEQ_STEP_OK(a, step, dir === 0)) return null;
		const sign = dir === 0 ? 1 : -1;
		const seq = [
			0,
			1,
			2,
			3
		].map((i) => a + sign * step * i);
		const answer = seq[3];
		const last = seq[2];
		return withMistakes({
			parts: [
				`${show$3(seq[0])},`,
				`${show$3(seq[1])},`,
				`${show$3(seq[2])},`,
				"?"
			],
			prompt: "What comes next?",
			spoken: `${seq.slice(0, 3).join(", ")}, what comes next?`,
			answer,
			fact: `${seq.map(show$3).join(", ")}`
		}, {
			"repeated the last number": last,
			"went backwards": last - sign * step,
			"changed the next place along": last + sign * step * 10,
			"changed the place below": last + sign * (step / 10),
			"skipped one": last + sign * 2 * step
		});
	})
];
var MENT_TAGS = ["MS.Y5.NUM.OP.P1"];
var rollAdd = (_k, r) => {
	for (;;) {
		const a = 500 * int(r, 2, 19);
		const b = 500 * int(r, 2, 19);
		if (a % 1e3 === 500 || b % 1e3 === 500) return [a, b];
	}
};
var goodAdd$1 = (a, b) => isInt(a, 1e3, 9500) && isInt(b, 1e3, 9500) && a % 500 === 0 && b % 500 === 0 && (a % 1e3 === 500 || b % 1e3 === 500);
var rollTake = (_k, r) => {
	for (;;) {
		const a = 500 * int(r, 4, 40);
		const b = 100 * int(r, 1, 99);
		if (b % 1e3 !== 0 && a - b >= 500 && b <= 9900) return [a, b];
	}
};
var goodTake$2 = (a, b) => isInt(a, 2e3, 2e4) && a % 500 === 0 && isInt(b, 100, 9900) && b % 100 === 0 && b % 1e3 !== 0 && a - b >= 500;
var goodBigStep = (n, k, op) => {
	if (!isInt(n, 1e4, 9e4) || n % 1e3 !== 0 || !isInt(k, 2, 9) || !isInt(op, 0, 1)) return false;
	const u = dig$4(n, 1e3);
	return op === 0 ? u + k >= 10 && n + k * 1e3 <= 1e5 : u < k;
};
var mentFamilies = [
	oneKey("ment5:add", "Adding thousands in your head (4 500 + 3 500)", MENT_TAGS, 2, rollAdd, (_k, [a, b]) => {
		if (!goodAdd$1(a, b)) return null;
		const answer = a + b;
		return withMistakes({
			parts: [
				show$3(a),
				"+",
				show$3(b),
				"=",
				"?"
			],
			spoken: `${a} plus ${b} equals what?`,
			answer,
			fact: `${show$3(a)} + ${show$3(b)} = ${show$3(answer)}`
		}, {
			"forgot the two halves make a thousand": answer - 1e3,
			"added the thousands only": a - a % 1e3 + (b - b % 1e3),
			"one thousand too many": answer + 1e3,
			"took away instead": Math.abs(a - b),
			"one zero too few": answer / 10
		});
	}),
	oneKey("ment5:take", "Taking away thousands in your head (7 000 − 2 400)", MENT_TAGS, 2, rollTake, (_k, [a, b]) => {
		if (!goodTake$2(a, b)) return null;
		const answer = a - b;
		const slip = Math.abs(Math.floor(a / 1e3) - Math.floor(b / 1e3)) * 1e3 + Math.abs(a % 1e3 - b % 1e3);
		return withMistakes({
			parts: [
				show$3(a),
				"−",
				show$3(b),
				"=",
				"?"
			],
			spoken: `${a} take away ${b} equals what?`,
			answer,
			fact: `${show$3(a)} − ${show$3(b)} = ${show$3(answer)}`
		}, {
			"took the smaller digit from the bigger": slip,
			"one thousand too many": answer + 1e3,
			"one thousand too few": answer - 1e3,
			"added instead": a + b,
			"one zero too few": answer / 10
		});
	}),
	oneKey("ment5:big", "Thousands across a ten thousand (36 000 + 9 000)", MENT_TAGS, 3, (_k, r) => {
		for (;;) {
			const n = 1e3 * int(r, 10, 90);
			const k = int(r, 2, 9);
			const op = int(r, 0, 1);
			if (goodBigStep(n, k, op)) return [
				n,
				k,
				op
			];
		}
	}, (_k, [n, k, op]) => {
		if (!goodBigStep(n, k, op)) return null;
		const add = op === 0;
		const answer = add ? n + k * 1e3 : n - k * 1e3;
		const u = dig$4(n, 1e3);
		const parts = [
			show$3(n),
			add ? "+" : "−",
			show$3(k * 1e3),
			"=",
			"?"
		];
		const named = add ? {
			"forgot to carry": answer - 1e4,
			"took away instead": n - k * 1e3,
			"one thousand too many": answer + 1e3,
			"one thousand too few": answer - 1e3,
			"added hundreds": n + k * 100
		} : {
			"took the smaller digit from the bigger": Math.floor(n / 1e4) * 1e4 + (k - u) * 1e3,
			"added instead": n + k * 1e3,
			"one thousand too many": answer + 1e3,
			"one thousand too few": answer - 1e3,
			"took away hundreds": n - k * 100
		};
		return withMistakes({
			parts,
			spoken: `${n} ${add ? "plus" : "take away"} ${k * 1e3} equals what?`,
			answer,
			fact: `${show$3(n)} ${add ? "+" : "−"} ${show$3(k * 1e3)} = ${show$3(answer)}`
		}, named);
	})
];
var MISS_TAGS$2 = ["MS.Y5.ALG.ER.P2"];
/** u is the size of the missing number's unit: 1000 or 10 000. The total is a whole 10u (50 000, 800 000). */
var goodMiss = (u, t, k) => (u === 1e3 || u === 1e4) && isInt(t, 2, 9) && isInt(k, 1, 10);
var rollMiss = (_k, r) => [
	r() < .5 ? 1e3 : 1e4,
	int(r, 2, 9),
	int(r, 1, 10)
];
var NINES = [99999, 999999];
var goodNines = (len, p, d) => (len === 5 || len === 6) && isInt(p, 0, len - 1) && isInt(d, 1, 8);
var missFamilies$2 = [
	oneKey("miss5:add", "Missing number to a tidy total (45 000 + ? = 50 000)", MISS_TAGS$2, 3, rollMiss, (_k, [u, t, k]) => {
		if (!goodMiss(u, t, k)) return null;
		const total = t * 10 * u;
		const answer = k * u;
		const a = total - answer;
		return withMistakes({
			parts: [
				show$3(a),
				"+",
				"?",
				"=",
				show$3(total)
			],
			spoken: `${a} plus what equals ${total}?`,
			answer,
			fact: `${show$3(a)} + ${show$3(answer)} = ${show$3(total)}`
		}, {
			"one place too big": answer * 10,
			"one place too small": answer / 10,
			"added the two numbers": a + total,
			"gave the total": total,
			"one step too few": answer - u,
			"one step too many": answer + u
		});
	}),
	oneKey("miss5:sub", "Missing number taken away (900 000 − ? = 800 000)", MISS_TAGS$2, 3, rollMiss, (_k, [u, t, k]) => {
		if (!goodMiss(u, t, k)) return null;
		const total = t * 10 * u;
		const answer = k * u;
		const b = total - answer;
		return withMistakes({
			parts: [
				show$3(total),
				"−",
				"?",
				"=",
				show$3(b)
			],
			spoken: `${total} take away what equals ${b}?`,
			answer,
			fact: `${show$3(total)} − ${show$3(answer)} = ${show$3(b)}`
		}, {
			"one place too big": answer * 10,
			"one place too small": answer / 10,
			"added the two numbers": total + b,
			"gave the number it makes": b,
			"one step too few": answer - u,
			"one step too many": answer + u
		});
	}),
	oneKey("miss5:nines", "Missing number with nines (999 999 − ? = 899 999)", MISS_TAGS$2, 3, (_k, r) => {
		for (;;) {
			const len = int(r, 5, 6);
			const p = int(r, 0, len - 1);
			const d = int(r, 1, 8);
			if (goodNines(len, p, d)) return [
				len,
				p,
				d
			];
		}
	}, (_k, [len, p, d]) => {
		if (!goodNines(len, p, d)) return null;
		const top = NINES[len - 5];
		const answer = d * 10 ** p;
		const b = top - answer;
		return withMistakes({
			parts: [
				show$3(top),
				"−",
				"?",
				"=",
				show$3(b)
			],
			spoken: `${top} take away what equals ${b}?`,
			answer,
			fact: `${show$3(top)} − ${show$3(answer)} = ${show$3(b)}`
		}, {
			"gave the digit only": d,
			"gave the digit that changed to": 9 - d,
			"one place too big": answer * 10,
			"one place too small": answer / 10,
			"two places too big": answer * 100
		});
	})
];
var MUL_TAGS = ["MS.Y5.NUM.OP.P3"];
/** Tens digit 1 to 4, ones digit 1 to 5, ones times n at most 15 (one small carry), answer 100 or less. */
var goodMul = (x, n) => {
	if (!isInt(x, 11, 45) || !isInt(n, 2, 9)) return false;
	const t = Math.floor(x / 10);
	const o = x % 10;
	return isInt(t, 1, 4) && isInt(o, 1, 5) && o * n <= 15 && x * n <= 100;
};
var rollMul = (_k, r) => {
	for (;;) {
		const x = 10 * int(r, 1, 4) + int(r, 1, 5);
		const n = int(r, 2, 9);
		if (goodMul(x, n)) return [x, n];
	}
};
var mulNames = (x, n) => {
	const t = Math.floor(x / 10);
	const o = x % 10;
	const answer = x * n;
	return {
		"forgot the ones": t * n * 10,
		"times-ed the tens and added the ones": t * n * 10 + o,
		"forgot to carry": t * n * 10 + o * n % 10,
		"one group too many": answer + n,
		"one group too few": answer - n,
		"added instead": x + n
	};
};
var mulFamilies = [
	oneKey("mul5:times", "2-digit times 1-digit (23 × 4)", MUL_TAGS, 2, rollMul, (_k, [x, n]) => {
		if (!goodMul(x, n)) return null;
		const answer = x * n;
		return withMistakes({
			parts: [
				plain$6(x),
				"×",
				plain$6(n),
				"=",
				"?"
			],
			spoken: `${x} times ${n} equals what?`,
			answer,
			fact: `${x} × ${n} = ${answer}`
		}, mulNames(x, n));
	}),
	oneKey("mul5:flip", "1-digit times 2-digit (4 × 23)", MUL_TAGS, 2, rollMul, (_k, [x, n]) => {
		if (!goodMul(x, n)) return null;
		const answer = x * n;
		return withMistakes({
			parts: [
				plain$6(n),
				"×",
				plain$6(x),
				"=",
				"?"
			],
			spoken: `${n} times ${x} equals what?`,
			answer,
			fact: `${n} × ${x} = ${answer}`
		}, mulNames(x, n));
	}),
	oneKey("mul5:split", "The ones part of a times (23 × 4 = 80 + ?)", MUL_TAGS, 2, rollMul, (_k, [x, n]) => {
		if (!goodMul(x, n)) return null;
		const t = Math.floor(x / 10);
		const o = x % 10;
		const answer = o * n;
		return withMistakes({
			parts: [
				plain$6(x),
				"×",
				plain$6(n),
				"=",
				plain$6(t * n * 10),
				"+",
				"?"
			],
			spoken: `${x} times ${n} equals ${t * n * 10} plus what?`,
			answer,
			fact: `${x} × ${n} = ${t * n * 10} + ${answer}`
		}, {
			"gave the ones digit": o,
			"times-ed the tens digit": t * n,
			"added instead": o + n,
			"gave the whole answer": x * n,
			"gave the tens part again": t * n * 10
		});
	})
];
var Y5_NUMBER_FAMILIES = Object.fromEntries([
	...pvFamilies$2,
	...bigFamilies$1,
	...cntFamilies$3,
	...mentFamilies,
	...missFamilies$2,
	...mulFamilies
].map((f) => [f.keys[0], f]));
var Y5_NUMBER_SKILL_KEYS = {
	"place-million": ["pv5:worth", "pv5:split"],
	"compare-big": ["big5:biggest", "big5:smallest"],
	"count-big": [
		"cnt5:more",
		"cnt5:less",
		"cnt5:next"
	],
	"mental-big": [
		"ment5:add",
		"ment5:take",
		"ment5:big"
	],
	"missing-big": [
		"miss5:add",
		"miss5:sub",
		"miss5:nines"
	],
	"times-2by1": [
		"mul5:times",
		"mul5:flip",
		"mul5:split"
	]
};
var Y5_NUMBER_SLOW_KEYS = [
	"mul5:times",
	"mul5:flip",
	"mul5:split"
];
var Y5_NUMBER_LADDER = [
	{
		id: "place-million",
		label: "Place value to a million",
		tiny: "Place value to 1M",
		stage: "place-value",
		after: "add-tenths",
		tags: PV_TAGS$2,
		year: 5
	},
	{
		id: "compare-big",
		label: "Biggest and smallest to a million",
		tiny: "Biggest to 1M",
		stage: "place-value",
		after: "place-million",
		tags: BIG_TAGS$1,
		year: 5
	},
	{
		id: "count-big",
		label: "Counting in 1000s, 10 000s and 100 000s",
		tiny: "Count in 1000s",
		stage: "place-value",
		after: "compare-big",
		tags: CNT_TAGS$3,
		year: 5
	},
	{
		id: "mental-big",
		label: "Adding and taking away thousands in your head",
		tiny: "Thousands in head",
		stage: "place-value",
		after: "count-big",
		tags: MENT_TAGS,
		year: 5
	},
	{
		id: "missing-big",
		label: "Missing numbers with big numbers",
		tiny: "Missing big numbers",
		stage: "algebra",
		after: "mental-big",
		tags: MISS_TAGS$2,
		year: 5
	},
	{
		id: "times-2by1",
		label: "2-digit times 1-digit in your head (23 × 4)",
		tiny: "2-digit × 1-digit",
		stage: "place-value",
		after: "times-tens",
		tags: MUL_TAGS,
		year: 5
	}
];
//#endregion
//#region shared/maths/skillPacks/y4Number.ts
/**
* Year 4 ladder skills: Number (docs/plans/ladder-y4/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
* James: fluency and instant recall only, and every one EASY with tidy numbers: no carrying or borrowing, nothing to stop and work out.
*
* Types:
*   times-0-1         zero4:zero  zero4:one  zero4:divone
*   count-25-50       skip4:up  skip4:down  skip4:gap
*   double-half-big   dh4:double  dh4:half
*   place-10000       pv4:worth  pv4:make  pv4:split
*   compare-10000     big4:biggest  big4:smallest
*   count-4digit      cnt4:more  cnt4:less  cnt4:next
*   open-sentences    open4:add  open4:sub  open4:true
*   pattern-times     pat4:double  pat4:triple  pat4:down
*/
var plain$5 = (n) => String(n);
var dig$3 = (n, unit) => Math.floor(n / unit) % 10;
var digitsOf$1 = (n) => String(n).split("").map(Number);
var pickFrom$4 = (r, list) => list[int(r, 0, list.length - 1)];
var ZERO_TAGS = ["MS.Y4.NUM.OP.P3"];
var goodZero = (n, flip) => isInt(n, 2, 100) && isInt(flip, 0, 1);
var rollZero = (_k, r) => [int(r, 2, 100), int(r, 0, 1)];
var zeroFamilies = [
	oneKey("zero4:zero", "Times 0 (7 × 0, 0 × 54)", ZERO_TAGS, 2, rollZero, (_k, [n, flip]) => {
		if (!goodZero(n, flip)) return null;
		const parts = flip ? [
			"0",
			"×",
			plain$5(n),
			"=",
			"?"
		] : [
			plain$5(n),
			"×",
			"0",
			"=",
			"?"
		];
		return withMistakes({
			parts,
			spoken: `${flip ? "0" : n} times ${flip ? n : "0"} equals what?`,
			answer: 0,
			fact: `${parts[0]} × ${parts[2]} = 0`
		}, {
			"gave the other number": n,
			"thought times 0 is 1": 1,
			"put a zero on the end": n * 10,
			"one more than the number": n + 1
		});
	}),
	oneKey("zero4:one", "Times 1 (1 × 9, 36 × 1)", ZERO_TAGS, 2, rollZero, (_k, [n, flip]) => {
		if (!goodZero(n, flip)) return null;
		const parts = flip ? [
			"1",
			"×",
			plain$5(n),
			"=",
			"?"
		] : [
			plain$5(n),
			"×",
			"1",
			"=",
			"?"
		];
		return withMistakes({
			parts,
			spoken: `${flip ? "1" : n} times ${flip ? n : "1"} equals what?`,
			answer: n,
			fact: `${parts[0]} × ${parts[2]} = ${n}`
		}, {
			"thought times 1 is 0": 0,
			"gave the 1": 1,
			"added instead": n + 1,
			"one less than the number": n - 1,
			"put a zero on the end": n * 10
		});
	}),
	oneKey("zero4:divone", "Divide by 1 (8 ÷ 1, 45 ÷ 1)", ZERO_TAGS, 1, (_k, r) => [int(r, 2, 100)], (_k, [n]) => {
		if (!isInt(n, 2, 100)) return null;
		return withMistakes({
			parts: [
				plain$5(n),
				"÷",
				"1",
				"=",
				"?"
			],
			spoken: `${n} divided by 1 equals what?`,
			answer: n,
			fact: `${n} ÷ 1 = ${n}`
		}, {
			"thought dividing by 1 is 1": 1,
			"thought dividing by 1 is 0": 0,
			"one less than the number": n - 1,
			"one more than the number": n + 1
		});
	})
];
var SKIP_TAGS = ["MS.Y4.NUM.NS.P4"];
/** The step is 25 or 50; every number is a multiple of 25 from 0 to 1000. */
var goodStep = (step) => step === 25 || step === 50;
var otherStep = (step) => step === 25 ? 50 : 25;
/** Four numbers a, a + step, a + 2 step, a + 3 step. Going up they start at 25 or more; going down they never pass 0. */
var upSeq = (a, step) => goodStep(step) && a % step === 0 && isInt(a, step, 1e3 - 3 * step);
var downSeq = (a, step) => goodStep(step) && a % 25 === 0 && a % step === 0 && isInt(a, 3 * step, 1e3);
var rollUp = (_k, r) => {
	for (;;) {
		const step = pickFrom$4(r, [25, 50]);
		const a = step * int(r, 1, Math.floor(1e3 / step));
		if (upSeq(a, step)) return [a, step];
	}
};
var skipFamilies = [
	oneKey("skip4:up", "Counting on in 25s or 50s (25, 50, 75, ?)", SKIP_TAGS, 2, rollUp, (_k, [a, step]) => {
		if (!upSeq(a, step)) return null;
		const seq = [
			0,
			1,
			2,
			3
		].map((i) => a + i * step);
		const last = seq[2];
		return withMistakes({
			parts: [...seq.slice(0, 3).map((n) => `${n},`), "?"],
			prompt: "What comes next?",
			spoken: `${seq.slice(0, 3).join(", ")}, what comes next?`,
			answer: seq[3],
			fact: seq.join(", ")
		}, {
			"repeated the last number": last,
			"counted in the wrong size": last + otherStep(step),
			"went back a step": last - step,
			"jumped twice": last + 2 * step,
			"added 10": last + 10
		});
	}),
	oneKey("skip4:down", "Counting back in 25s or 50s (350, 300, 250, ?)", SKIP_TAGS, 2, (_k, r) => {
		for (;;) {
			const step = pickFrom$4(r, [25, 50]);
			const a = step * int(r, 3, Math.floor(1e3 / step));
			if (downSeq(a, step)) return [a, step];
		}
	}, (_k, [a, step]) => {
		if (!downSeq(a, step)) return null;
		const seq = [
			0,
			1,
			2,
			3
		].map((i) => a - i * step);
		const last = seq[2];
		return withMistakes({
			parts: [...seq.slice(0, 3).map((n) => `${n},`), "?"],
			prompt: "What comes next?",
			spoken: `${seq.slice(0, 3).join(", ")}, what comes next?`,
			answer: seq[3],
			fact: seq.join(", ")
		}, {
			"repeated the last number": last,
			"counted up instead": last + step,
			"counted in the wrong size": last - otherStep(step),
			"jumped twice": last - 2 * step,
			"took away 10": last - 10
		});
	}),
	oneKey("skip4:gap", "The missing number when counting in 25s or 50s (125, 150, ?, 200)", SKIP_TAGS, 3, (_k, r) => {
		for (;;) {
			const [a, step] = rollUp("", r);
			return [
				a,
				step,
				int(r, 1, 2)
			];
		}
	}, (_k, [a, step, gap]) => {
		if (!upSeq(a, step) || !isInt(gap, 1, 2)) return null;
		const seq = [
			0,
			1,
			2,
			3
		].map((i) => a + i * step);
		return withMistakes({
			parts: seq.map((n, i) => i === gap ? "?," : i === 3 ? String(n) : `${n},`),
			prompt: "What number is missing?",
			spoken: `${seq.map((n, i) => i === gap ? "what" : String(n)).join(", ")}. What number is missing?`,
			answer: seq[gap],
			fact: seq.join(", ")
		}, {
			"repeated the number before": seq[gap - 1],
			"gave the number after": seq[gap + 1],
			"counted in the wrong size": seq[gap - 1] + otherStep(step),
			"gave the step": step,
			"added 10": seq[gap - 1] + 10
		});
	})
];
var DH_TAGS = ["MS.Y4.NUM.OP.P3", "MS.Y4.NUM.RN.P11"];
/** Doubles: multiples of 5 to 50, tens to 100, fifties to 250, and 2-digit numbers with both digits 1 to 4 (23 → 46, no carrying). */
var DOUBLE_LIST = [];
for (let n = 5; n <= 50; n += 5) DOUBLE_LIST.push(n);
for (let n = 60; n <= 100; n += 10) DOUBLE_LIST.push(n);
for (const n of [
	150,
	200,
	250
]) DOUBLE_LIST.push(n);
for (let t = 1; t <= 4; t++) for (let o = 1; o <= 4; o++) DOUBLE_LIST.push(t * 10 + o);
/** Halves: even tens to 200, even hundreds to 800, and 2-digit numbers with both digits even (68 → 34). */
var HALF_LIST = [];
for (let n = 20; n <= 200; n += 20) HALF_LIST.push(n);
for (const n of [
	400,
	600,
	800
]) HALF_LIST.push(n);
for (const t of [
	2,
	4,
	6,
	8
]) for (const o of [
	2,
	4,
	6,
	8
]) HALF_LIST.push(t * 10 + o);
var dhFamilies = [oneKey("dh4:double", "Doubling tidy numbers (double 35, double 250)", DH_TAGS, 1, (_k, r) => [pickFrom$4(r, DOUBLE_LIST)], (_k, [n]) => {
	if (!DOUBLE_LIST.includes(n)) return null;
	const answer = n * 2;
	const named = {
		"gave the number": n,
		"halved instead": n / 2,
		"one ten too many": answer + 10,
		"one ten too few": answer - 10,
		"one zero too many": answer * 10,
		"one zero too few": answer / 10
	};
	if (n < 100 && n % 10 !== 0) {
		named["doubled the tens only"] = Math.floor(n / 10) * 20 + n % 10;
		named["doubled the ones only"] = Math.floor(n / 10) * 10 + n % 10 * 2;
	}
	return withMistakes({
		parts: [
			"Double",
			plain$5(n),
			"=",
			"?"
		],
		spoken: `Double ${n} equals what?`,
		answer,
		fact: `Double ${n} = ${answer}`
	}, named);
}), oneKey("dh4:half", "Halving tidy numbers (half of 140, half of 68)", DH_TAGS, 1, (_k, r) => [pickFrom$4(r, HALF_LIST)], (_k, [n]) => {
	if (!HALF_LIST.includes(n)) return null;
	const answer = n / 2;
	const named = {
		"gave the number": n,
		"doubled instead": n * 2,
		"one zero too many": answer * 10,
		"one zero too few": answer / 10,
		"one ten too many": answer + 10,
		"one ten too few": answer - 10
	};
	if (n < 100 && n % 10 !== 0) {
		named["halved the tens only"] = Math.floor(n / 10) / 2 * 10 + n % 10;
		named["halved the ones only"] = Math.floor(n / 10) * 10 + n % 10 / 2;
	}
	return withMistakes({
		parts: [
			"Half",
			"of",
			plain$5(n),
			"=",
			"?"
		],
		spoken: `Half of ${n} equals what?`,
		answer,
		fact: `Half of ${n} = ${answer}`
	}, named);
})];
var PV_TAGS$1 = ["MS.Y4.NUM.NS.P1"];
var goodWorth$1 = (n, pos) => {
	if (!isInt(n, 1e3, 9999) || !isInt(pos, 0, 2)) return false;
	const ds = digitsOf$1(n);
	return ds[pos] >= 1 && ds.filter((d) => d === ds[pos]).length === 1;
};
var nonZero = (n) => digitsOf$1(n).filter((d) => d > 0).length;
var pvFamilies$1 = [
	oneKey("pv4:worth", "What a digit is worth (in 4 382, the 3 is worth ?)", PV_TAGS$1, 2, (_k, r) => {
		for (;;) {
			const n = int(r, 1e3, 9999);
			const pos = int(r, 0, 2);
			if (goodWorth$1(n, pos)) return [n, pos];
		}
	}, (_k, [n, pos]) => {
		if (!goodWorth$1(n, pos)) return null;
		const d = digitsOf$1(n)[pos];
		const answer = d * 10 ** (3 - pos);
		return withMistakes({
			parts: [
				"In",
				`${show$3(n)},`,
				"the",
				String(d),
				"is worth",
				"?"
			],
			spoken: `In ${n}, the ${d} is worth what?`,
			answer,
			fact: `In ${show$3(n)}, the ${d} is worth ${show$3(answer)}`
		}, {
			"gave the digit": d,
			"one place too small": answer / 10,
			"one place too big": answer * 10,
			"counted the places from the wrong end": d * 10 ** pos,
			"two places too small": answer / 100
		});
	}),
	oneKey("pv4:make", "Putting a number together (6000 + 400 + 5 = ?)", PV_TAGS$1, 1, (_k, r) => {
		for (;;) {
			const n = int(r, 1e3, 9999);
			if (nonZero(n) === 3) return [n];
		}
	}, (_k, [n]) => {
		if (!isInt(n, 1e3, 9999) || nonZero(n) !== 3) return null;
		const ds = digitsOf$1(n);
		const comps = ds.map((d, i) => d * 10 ** (3 - i)).filter((v) => v > 0);
		const zeroAt = ds.indexOf(0);
		const move = (to) => {
			const rest = ds.filter((d) => d !== 0);
			rest.splice(to, 0, 0);
			return Number(rest.join(""));
		};
		const named = { "left out the zero": Number(ds.filter((d) => d !== 0).join("")) };
		let k = 0;
		for (const to of [
			1,
			2,
			3
		]) if (to !== zeroAt) named[`put the zero in the wrong place${k++ ? " (2)" : ""}`] = move(to);
		named["added the digits"] = ds.reduce((a, b) => a + b, 0);
		return withMistakes({
			parts: [
				...comps.flatMap((c, i) => i ? ["+", plain$5(c)] : [plain$5(c)]),
				"=",
				"?"
			],
			spoken: `${comps.join(" plus ")} equals what?`,
			answer: n,
			fact: `${comps.join(" + ")} = ${show$3(n)}`
		}, named);
	}),
	oneKey("pv4:split", "Splitting a number (7050 = 7000 + ?)", PV_TAGS$1, 1, (_k, r) => {
		for (;;) {
			const n = int(r, 1e3, 9999);
			if (nonZero(n) === 2) return [n];
		}
	}, (_k, [n]) => {
		if (!isInt(n, 1e3, 9999) || nonZero(n) !== 2) return null;
		const [a, b] = digitsOf$1(n).map((d, i) => d * 10 ** (3 - i)).filter((v) => v > 0);
		return withMistakes({
			parts: [
				show$3(n),
				"=",
				plain$5(a),
				"+",
				"?"
			],
			spoken: `${n} equals ${a} plus what?`,
			answer: b,
			fact: `${show$3(n)} = ${a} + ${b}`
		}, {
			"gave the digit only": Number(String(b)[0]),
			"one place too small": b / 10,
			"one place too big": b * 10,
			"two places too big": b * 100,
			"gave the whole number": n
		});
	})
];
var BIG_TAGS = ["MS.Y4.NUM.NS.P1"];
/** Four different digits, the biggest number they make (5430) or the smallest (3045: the zero can't lead). */
var bigOf = (ds) => Number([...ds].sort((a, b) => b - a).join(""));
var smallOf = (ds) => {
	const s = [...ds].sort((a, b) => a - b);
	if (s[0] === 0) [s[0], s[1]] = [s[1], s[0]];
	return Number(s.join(""));
};
var fromDigits = (ds) => ds[0] === 0 ? null : Number(ds.join(""));
function goodBig$1(biggest, R) {
	if (!isInt(R, 1e3, 9999)) return false;
	const ds = digitsOf$1(R);
	return new Set(ds).size === 4 && R === (biggest ? bigOf(ds) : smallOf(ds));
}
/** The slips: two neighbouring digits swapped, the digits read backwards, the digits in the opposite order. */
function bigSlips$1(biggest, R) {
	const ds = digitsOf$1(R);
	const out = {};
	const swapped = (i) => {
		const c = [...ds];
		[c[i], c[i + 1]] = [c[i + 1], c[i]];
		return fromDigits(c);
	};
	const add = (name, v) => {
		if (v !== null && v !== R) out[name] = show$3(v);
	};
	add("swapped the middle two digits", swapped(1));
	add("swapped the last two digits", swapped(2));
	add("swapped the first two digits", swapped(0));
	add("read the digits backwards", fromDigits([...ds].reverse()));
	add(biggest ? "put the digits in the smallest order" : "put the digits in the biggest order", biggest ? smallOf(ds) : bigOf(ds));
	return out;
}
function bigFamily$2(key, biggest) {
	const word = biggest ? "biggest" : "smallest";
	return oneKey(key, `The ${word} of four numbers (3405, 3540, 4035, 3054)`, BIG_TAGS, 3, (_k, r) => {
		for (;;) {
			const pool = [
				0,
				1,
				2,
				3,
				4,
				5,
				6,
				7,
				8,
				9
			];
			const ds = Array.from({ length: 4 }, () => pool.splice(int(r, 0, pool.length - 1), 1)[0]);
			const R = biggest ? bigOf(ds) : smallOf(ds);
			if (goodBig$1(biggest, R)) return [R, ...rollPick(r)];
		}
	}, (_k, [R, slot, salt]) => {
		if (!goodBig$1(biggest, R) || !goodPick(slot, salt)) return null;
		const made = pick({
			parts: [
				biggest ? "Biggest" : "Smallest",
				"=",
				"?"
			],
			spoken: `Which of these numbers is the ${word}?`,
			fact: `${show$3(R)} is the ${word}`
		}, show$3(R), bigSlips$1(biggest, R), {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: `Which is ${word}?`
		} : null;
	});
}
var bigFamilies = [bigFamily$2("big4:biggest", true), bigFamily$2("big4:smallest", false)];
var CNT_TAGS$2 = ["MS.Y4.NUM.NS.P5"];
var STEPS$2 = [
	10,
	100,
	1e3
];
/** Only one digit changes: going up it is never a 9, going down never a 0 (3456 + 100, 7205 − 1000). */
var stepOk$1 = (n, step, up) => STEPS$2.includes(step) && isInt(n, 1e3, 9999) && (up ? dig$3(n, step) <= 8 : dig$3(n, step) >= 1);
var rollStep$1 = (up) => (_k, r) => {
	for (;;) {
		const n = int(r, 1e3, 9999);
		const step = pickFrom$4(r, STEPS$2);
		if (stepOk$1(n, step, up)) return [n, step];
	}
};
var stepNames$1 = (n, step, up) => {
	const sign = up ? 1 : -1;
	return {
		"went the wrong way": n - sign * step,
		"changed the next place along": n + sign * step * 10,
		"changed the place below": n + sign * (step / 10),
		"counted in the wrong size": n + sign * (step === 100 ? 10 : 100),
		"left the number as it was": n
	};
};
/** Four numbers a, a ± step, ...: the changing digit stays in 0 to 9, so no count crosses a hundred or a thousand. */
var seqOk$1 = (a, step, up) => {
	if (!STEPS$2.includes(step) || !isInt(a, 1e3, 9999) || a % 10 !== 0) return false;
	const d = dig$3(a, step);
	return up ? d + 3 <= 9 : d - 3 >= (step === 1e3 ? 1 : 0);
};
var cntFamilies$2 = [
	oneKey("cnt4:more", "Adding 10, 100 or 1000 (3456 + 100)", CNT_TAGS$2, 2, rollStep$1(true), (_k, [n, step]) => {
		if (!stepOk$1(n, step, true)) return null;
		const answer = n + step;
		return withMistakes({
			parts: [
				show$3(n),
				"+",
				plain$5(step),
				"=",
				"?"
			],
			spoken: `${n} plus ${step} equals what?`,
			answer,
			fact: `${show$3(n)} + ${step} = ${show$3(answer)}`
		}, stepNames$1(n, step, true));
	}),
	oneKey("cnt4:less", "Taking away 10, 100 or 1000 (1000 less than 7205)", CNT_TAGS$2, 2, rollStep$1(false), (_k, [n, step]) => {
		if (!stepOk$1(n, step, false)) return null;
		const answer = n - step;
		return withMistakes({
			parts: [
				plain$5(step),
				"less than",
				show$3(n),
				"=",
				"?"
			],
			spoken: `${step} less than ${n} equals what?`,
			answer,
			fact: `${step} less than ${show$3(n)} is ${show$3(answer)}`
		}, stepNames$1(n, step, false));
	}),
	oneKey("cnt4:next", "Counting on or back in 10s, 100s or 1000s (4320, 4330, 4340, ?)", CNT_TAGS$2, 3, (_k, r) => {
		for (;;) {
			const a = 10 * int(r, 100, 999);
			const step = pickFrom$4(r, STEPS$2);
			const dir = int(r, 0, 1);
			if (seqOk$1(a, step, dir === 0)) return [
				a,
				step,
				dir
			];
		}
	}, (_k, [a, step, dir]) => {
		if (!isInt(dir, 0, 1) || !seqOk$1(a, step, dir === 0)) return null;
		const sign = dir === 0 ? 1 : -1;
		const seq = [
			0,
			1,
			2,
			3
		].map((i) => a + sign * step * i);
		const last = seq[2];
		return withMistakes({
			parts: [...seq.slice(0, 3).map((n) => `${show$3(n)},`), "?"],
			prompt: "What comes next?",
			spoken: `${seq.slice(0, 3).join(", ")}, what comes next?`,
			answer: seq[3],
			fact: seq.map(show$3).join(", ")
		}, {
			"repeated the last number": last,
			"went backwards": last - sign * step,
			"changed the next place along": last + sign * step * 10,
			"changed the place below": last + sign * (step / 10),
			"skipped one": last + sign * 2 * step
		});
	})
];
var OPEN_TAGS = ["MS.Y4.ALG.ER.P1"];
/** A bond to 100 (tens) or to 1000 (hundreds): known is 1 to 9 tens or hundreds. */
var goodBond = (total, k, flip) => (total === 100 || total === 1e3) && isInt(k, 1, 9) && isInt(flip, 0, 1);
/** Take away one round amount: n is a whole 10, 100 or 1000 and the digit being taken from is at least k (no borrowing). */
var goodTake$1 = (n, step, k) => STEPS$2.includes(step) && isInt(n, 1e3, 9990) && n % step === 0 && isInt(k, 1, 5) && dig$3(n, step) >= k && n - k * step >= 1e3;
/** kind 0 is a × b (3 to 9, different), kind 1 is a + b (3 to 9, different), kind 2 is a + b in tens (total 100 or less). */
function truthOk(kind, a, b) {
	if (!isInt(kind, 0, 2) || a === b) return false;
	if (kind < 2) return isInt(a, 3, 9) && isInt(b, 3, 9);
	return a % 10 === 0 && b % 10 === 0 && isInt(a, 20, 80) && isInt(b, 20, 80) && a + b <= 100;
}
var openFamilies = [
	oneKey("open4:add", "Missing number to make 100 or 1000 (? + 30 = 100, 400 + ? = 1000)", OPEN_TAGS, 3, (_k, r) => [
		pickFrom$4(r, [100, 1e3]),
		int(r, 1, 9),
		int(r, 0, 1)
	], (_k, [total, k, flip]) => {
		if (!goodBond(total, k, flip)) return null;
		const known = k * total / 10;
		const answer = total - known;
		return withMistakes({
			parts: flip ? [
				plain$5(known),
				"+",
				"?",
				"=",
				plain$5(total)
			] : [
				"?",
				"+",
				plain$5(known),
				"=",
				plain$5(total)
			],
			spoken: flip ? `${known} plus what equals ${total}?` : `What plus ${known} equals ${total}?`,
			answer,
			fact: `${answer} + ${known} = ${total}`
		}, {
			"gave the total": total,
			"added the two numbers": total + known,
			"gave the number in the sum": known,
			"one place too small": answer / 10,
			"one place too big": answer * 10,
			"one step too many": answer + total / 10,
			"one step too few": answer - total / 10
		});
	}),
	oneKey("open4:sub", "Missing number taken away (4200 − ? = 4100)", OPEN_TAGS, 3, (_k, r) => {
		for (;;) {
			const step = pickFrom$4(r, STEPS$2);
			const n = step * int(r, Math.ceil(1e3 / step), Math.floor(9990 / step));
			const k = int(r, 1, 5);
			if (goodTake$1(n, step, k)) return [
				n,
				step,
				k
			];
		}
	}, (_k, [n, step, k]) => {
		if (!goodTake$1(n, step, k)) return null;
		const answer = k * step;
		const b = n - answer;
		return withMistakes({
			parts: [
				show$3(n),
				"−",
				"?",
				"=",
				show$3(b)
			],
			spoken: `${n} take away what equals ${b}?`,
			answer,
			fact: `${show$3(n)} − ${answer} = ${show$3(b)}`
		}, {
			"gave the number it makes": b,
			"added the two numbers": n + b,
			"gave the digit only": k,
			"one place too small": answer / 10,
			"one place too big": answer * 10,
			"one step too many": answer + step,
			"one step too few": answer - step
		});
	}),
	oneKey("open4:true", "Which fact is true? (? = 42: 6 × 7, 6 × 8, 7 × 7 ...)", OPEN_TAGS, 5, (_k, r) => {
		for (;;) {
			const kind = int(r, 0, 2);
			const a = kind < 2 ? int(r, 3, 9) : int(r, 2, 8) * 10;
			const b = kind < 2 ? int(r, 3, 9) : int(r, 2, 8) * 10;
			if (truthOk(kind, a, b)) return [
				kind,
				a,
				b,
				...rollPick(r)
			];
		}
	}, (_k, [kind, a, b, slot, salt]) => {
		if (!truthOk(kind, a, b) || !goodPick(slot, salt)) return null;
		const one = kind === 2 ? 10 : 1;
		const op = kind === 0 ? "×" : "+";
		const text = (x, y) => `${x} ${op} ${y}`;
		const total = kind === 0 ? a * b : a + b;
		const named = {
			[kind === 0 ? "one lot of the second number too many" : "one too many on the first number"]: text(a + one, b),
			[kind === 0 ? "one lot of the second number too few" : "one too few on the first number"]: text(a - one, b),
			[kind === 0 ? "one lot of the first number too many" : "one too many on the second number"]: text(a, b + one),
			[kind === 0 ? "one lot of the first number too few" : "one too few on the second number"]: text(a, b - one)
		};
		const made = pick({
			parts: [
				"?",
				"=",
				plain$5(total)
			],
			spoken: `Which one equals ${total}?`,
			fact: `${text(a, b)} = ${total}`
		}, text(a, b), named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: `Which one makes ${total}?`
		} : null;
	})
];
var PAT_TAGS$1 = ["MS.Y4.ALG.ER.P3"];
var seqSpoken$2 = (shown) => `${shown.join(", ")}, what comes next?`;
var seqParts$1 = (shown) => [...shown.map((n) => `${n},`), "?"];
var patFamilies$2 = [
	oneKey("pat4:double", "A pattern that doubles (3, 6, 12, 24, ?)", PAT_TAGS$1, 1, (_k, r) => [int(r, 1, 5)], (_k, [s]) => {
		if (!isInt(s, 1, 5)) return null;
		const shown = [
			1,
			2,
			4,
			8
		].map((m) => s * m);
		const last = shown[3];
		return withMistakes({
			parts: seqParts$1(shown),
			prompt: "What comes next?",
			spoken: seqSpoken$2(shown),
			answer: last * 2,
			fact: `${shown.join(", ")}, ${last * 2}`
		}, {
			"added the same each time": last + (last - shown[2]),
			"added the start number": last + s,
			"repeated the last number": last,
			"doubled twice": last * 4,
			"added 10": last + 10,
			"added the last two numbers": last + shown[2]
		});
	}),
	oneKey("pat4:triple", "A pattern that triples (1, 3, 9, ?)", PAT_TAGS$1, 2, (_k, r) => pickFrom$4(r, [[1, 3]]), (_k, [s, count]) => {
		if (!(s === 1 && count === 3)) return null;
		const shown = Array.from({ length: count }, (_, i) => s * 3 ** i);
		const last = shown[count - 1];
		return withMistakes({
			parts: seqParts$1(shown),
			prompt: "What comes next?",
			spoken: seqSpoken$2(shown),
			answer: last * 3,
			fact: `${shown.join(", ")}, ${last * 3}`
		}, {
			"added the same each time": last + (last - shown[count - 2]),
			"doubled instead": last * 2,
			"repeated the last number": last,
			"added 3": last + 3,
			"added the last two numbers": last + shown[count - 2],
			"tripled twice": last * 9
		});
	}),
	oneKey("pat4:down", "A pattern that goes down (50, 45, 40, ?)", PAT_TAGS$1, 2, (_k, r) => {
		for (;;) {
			const step = pickFrom$4(r, [
				2,
				5,
				10
			]);
			const start = step * int(r, 3, Math.floor(100 / step));
			if (isInt(start, 3 * step, 100)) return [start, step];
		}
	}, (_k, [start, step]) => {
		if (![
			2,
			5,
			10
		].includes(step) || start % step !== 0 || !isInt(start, 3 * step, 100)) return null;
		const shown = [
			0,
			1,
			2
		].map((i) => start - i * step);
		const last = shown[2];
		return withMistakes({
			parts: seqParts$1(shown),
			prompt: "What comes next?",
			spoken: seqSpoken$2(shown),
			answer: last - step,
			fact: `${shown.join(", ")}, ${last - step}`
		}, {
			"repeated the last number": last,
			"counted up instead": last + step,
			"jumped twice": last - 2 * step,
			"took away 1": last - 1,
			"took away 10": last - 10,
			"took away 5": last - 5
		});
	})
];
var Y4_NUMBER_FAMILIES = Object.fromEntries([
	...zeroFamilies,
	...skipFamilies,
	...dhFamilies,
	...pvFamilies$1,
	...bigFamilies,
	...cntFamilies$2,
	...openFamilies,
	...patFamilies$2
].map((f) => [f.keys[0], f]));
var Y4_NUMBER_SKILL_KEYS = {
	"times-0-1": [
		"zero4:zero",
		"zero4:one",
		"zero4:divone"
	],
	"count-25-50": [
		"skip4:up",
		"skip4:down",
		"skip4:gap"
	],
	"double-half-big": ["dh4:double", "dh4:half"],
	"place-10000": [
		"pv4:worth",
		"pv4:make",
		"pv4:split"
	],
	"compare-10000": ["big4:biggest", "big4:smallest"],
	"count-4digit": [
		"cnt4:more",
		"cnt4:less",
		"cnt4:next"
	],
	"open-sentences": [
		"open4:add",
		"open4:sub",
		"open4:true"
	],
	"pattern-times": [
		"pat4:double",
		"pat4:triple",
		"pat4:down"
	]
};
var Y4_NUMBER_SLOW_KEYS = [];
var Y4_NUMBER_LADDER = [
	{
		id: "times-0-1",
		label: "Times and divide by 0 and 1",
		tiny: "×0, ×1, ÷1",
		stage: "place-value",
		after: "tables-10",
		tags: ZERO_TAGS,
		year: 4
	},
	{
		id: "count-25-50",
		label: "Counting in 25s and 50s",
		tiny: "Count in 25s, 50s",
		stage: "place-value",
		after: "bonds-100",
		tags: SKIP_TAGS,
		year: 4
	},
	{
		id: "double-half-big",
		label: "Doubling and halving bigger numbers",
		tiny: "Double and half",
		stage: "place-value",
		after: "count-25-50",
		tags: DH_TAGS,
		year: 4
	},
	{
		id: "place-10000",
		label: "Place value to 10 000",
		tiny: "Place value to 10K",
		stage: "place-value",
		after: "bonds-1000",
		tags: PV_TAGS$1,
		year: 4
	},
	{
		id: "compare-10000",
		label: "Biggest and smallest to 10 000",
		tiny: "Biggest to 10K",
		stage: "place-value",
		after: "place-10000",
		tags: BIG_TAGS,
		year: 4
	},
	{
		id: "count-4digit",
		label: "Counting in 10s, 100s and 1000s",
		tiny: "Count in 10s, 100s",
		stage: "place-value",
		after: "compare-10000",
		tags: CNT_TAGS$2,
		year: 4
	},
	{
		id: "open-sentences",
		label: "Missing numbers and true or false",
		tiny: "Missing, true/false",
		stage: "algebra",
		after: "count-4digit",
		tags: OPEN_TAGS,
		year: 4
	},
	{
		id: "pattern-times",
		label: "Patterns that double, triple or go down",
		tiny: "Number patterns",
		stage: "algebra",
		after: "tables-4",
		tags: PAT_TAGS$1,
		year: 4
	}
];
//#endregion
//#region shared/maths/skillPacks/y4Fraction.ts
/**
* Year 4 ladder skills: Fraction card (docs/plans/ladder-y4/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
* James: Year 4 is fluency and instant recall only. Easy, tidy numbers, one number or one tap, nothing to work out.
*
* Types:
*   tenths-compare         tc4:biggest  tc4:smallest
*   fraction-compare-same  fc4:bottom  fc4:bottom-small  fc4:top  fc4:top-small
*   fraction-add-same      fa4:add  fa4:past  fa4:take
*   money-y4               cash4:total  cash4:times  cash4:change  cash4:coins
*/
/** k different items of a list, in a random order. */
var sample = (r, items, k) => {
	const left = [...items];
	const out = [];
	while (out.length < k) out.push(left.splice(int(r, 0, left.length - 1), 1)[0]);
	return out;
};
var allDifferent = (xs) => new Set(xs).size === xs.length;
var TC_TAGS = ["MS.Y4.NUM.RN.P1", "MS.Y4.NUM.RN.P2"];
/** A tenth as the screen shows it: bit 1 is a decimal (0.7), bit 0 is a fraction (7/10). */
var tenth = (t, asDecimal) => asDecimal ? `0.${t}` : `${t}/10`;
function tenthsFamily(key, biggest) {
	const word = biggest ? "biggest" : "smallest";
	return oneKey(key, `The ${word} of four tenths (0.7, 4/10, 0.5, 3/10)`, TC_TAGS, 7, (_k, r) => [
		...sample(r, [
			1,
			2,
			3,
			4,
			5,
			6,
			7,
			8,
			9
		], 4),
		int(r, 1, 14),
		...rollPick(r)
	], (_k, params) => {
		const ts = params.slice(0, 4);
		const [mask, slot, salt] = params.slice(4);
		if (!ts.every((t) => isInt(t, 1, 9)) || !allDifferent(ts) || !isInt(mask, 1, 14) || !goodPick(slot, salt)) return null;
		const labels = ts.map((t, i) => tenth(t, (mask >> i & 1) === 1));
		const target = biggest ? Math.max(...ts) : Math.min(...ts);
		const opposite = biggest ? Math.min(...ts) : Math.max(...ts);
		const right = labels[ts.indexOf(target)];
		const named = {};
		ts.forEach((t, i) => {
			if (t === target) return;
			const label = labels[i];
			const isFraction = label.includes("/");
			const why = t === opposite ? `picked the ${biggest ? "smallest" : "biggest"} instead (${label})` : isFraction ? `thought ${label} was ${biggest ? "big" : "small"} because of the 10 on the bottom` : `compared ${label} with the fractions by its look, not its tenths`;
			named[why] = label;
		});
		const made = pick({
			parts: [
				biggest ? "Biggest" : "Smallest",
				"=",
				"?"
			],
			spoken: `Which of these is the ${word}?`,
			fact: `${right} is the ${word}`
		}, right, named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: `Which is ${word}?`
		} : null;
	});
}
var FC_TAGS = ["MS.Y4.NUM.RN.P6"];
var SAME_BOTTOMS = [
	5,
	6,
	7,
	8,
	9,
	10,
	12
];
var UNIT_BOTTOMS = [
	2,
	3,
	4,
	5,
	6,
	8,
	10,
	12
];
var compareMade = (labels, target, values, slot, salt, biggest, slip) => {
	const word = biggest ? "biggest" : "smallest";
	const at = values.indexOf(target);
	const named = {};
	labels.forEach((label, i) => {
		if (i !== at) named[slip(i)] = label;
	});
	const made = pick({
		parts: [
			biggest ? "Biggest" : "Smallest",
			"=",
			"?"
		],
		spoken: `Which of these fractions is the ${word}?`,
		fact: `${labels[at]} is the ${word}`
	}, labels[at], named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: `Which fraction is ${word}?`
	} : null;
};
function sameBottomFamily(key, biggest) {
	return oneKey(key, `The ${biggest ? "biggest" : "smallest"} of fractions with the same bottom (3/8, 5/8, 1/8, 7/8)`, FC_TAGS, 7, (_k, r) => {
		const d = pickOne(r, SAME_BOTTOMS);
		return [
			d,
			...sample(r, Array.from({ length: d - 1 }, (_, i) => i + 1), 4),
			...rollPick(r)
		];
	}, (_k, params) => {
		const [d, ...rest] = params;
		const tops = rest.slice(0, 4);
		const [slot, salt] = rest.slice(4);
		if (!SAME_BOTTOMS.includes(d) || !tops.every((t) => isInt(t, 1, d - 1)) || !allDifferent(tops) || !goodPick(slot, salt)) return null;
		const target = biggest ? Math.max(...tops) : Math.min(...tops);
		const opposite = biggest ? Math.min(...tops) : Math.max(...tops);
		return compareMade(tops.map((t) => frac(t, d)), target, tops, slot, salt, biggest, (i) => tops[i] === opposite ? `picked the ${biggest ? "smallest" : "biggest"} instead (${frac(tops[i], d)})` : `picked ${frac(tops[i], d)}, not the ${biggest ? "biggest" : "smallest"} top number`);
	});
}
function sameTopFamily(key, biggest) {
	return oneKey(key, `The ${biggest ? "biggest" : "smallest"} of fractions with 1 on the top (1/3, 1/5, 1/2, 1/8)`, FC_TAGS, 6, (_k, r) => [...sample(r, UNIT_BOTTOMS, 4), ...rollPick(r)], (_k, params) => {
		const bottoms = params.slice(0, 4);
		const [slot, salt] = params.slice(4);
		if (!bottoms.every((b) => UNIT_BOTTOMS.includes(b)) || !allDifferent(bottoms) || !goodPick(slot, salt)) return null;
		const target = biggest ? Math.min(...bottoms) : Math.max(...bottoms);
		const opposite = biggest ? Math.max(...bottoms) : Math.min(...bottoms);
		return compareMade(bottoms.map((b) => frac(1, b)), target, bottoms, slot, salt, biggest, (i) => bottoms[i] === opposite ? `thought the ${biggest ? "bigger" : "smaller"} bottom number is the ${biggest ? "bigger" : "smaller"} fraction (${frac(1, bottoms[i])})` : `went by the bottom number being ${biggest ? "big" : "small"} (${frac(1, bottoms[i])})`);
	});
}
var FA_TAGS = ["MS.Y4.NUM.RN.P9"];
var ADD_BOTTOMS = [
	3,
	4,
	5,
	6,
	8,
	10
];
var faAdd = oneKey("fa4:add", "Adding fractions with the same bottom (2/8 + 3/8 = ?/8)", FA_TAGS, 3, (_k, r) => {
	const d = pickOne(r, ADD_BOTTOMS);
	const a = int(r, 1, d - 2);
	return [
		d,
		a,
		int(r, 1, d - 1 - a)
	];
}, (_k, [d, a, b]) => {
	if (!ADD_BOTTOMS.includes(d) || !isInt(a, 1, d - 2) || !isInt(b, 1, d - 1 - a)) return null;
	const parts = [
		frac(a, d),
		"+",
		frac(b, d),
		"=",
		`?/${d}`
	];
	const total = a + b;
	return withMistakes({
		parts,
		spoken: `${a} over ${d} plus ${b} over ${d} equals what over ${d}?`,
		answer: total,
		fact: `${frac(a, d)} + ${frac(b, d)} = ${frac(total, d)}`
	}, {
		"added the bottoms too": 2 * d,
		"multiplied the tops": a * b,
		"took away instead": Math.abs(a - b),
		"gave the bottom": d,
		"one too many": total + 1,
		"one too few": total - 1
	});
});
var pastOk = (d, a, b) => ADD_BOTTOMS.includes(d) && isInt(a, 2, d - 1) && isInt(b, 2, d - 1) && a + b > d && a + b - d <= d - 1;
var faPast = oneKey("fa4:past", "Adding past one whole (5/8 + 6/8 = 1 ?/8)", FA_TAGS, 3, (_k, r) => {
	for (;;) {
		const d = pickOne(r, ADD_BOTTOMS);
		const a = int(r, 2, d - 1);
		const b = int(r, 2, d - 1);
		if (pastOk(d, a, b)) return [
			d,
			a,
			b
		];
	}
}, (_k, [d, a, b]) => {
	if (!pastOk(d, a, b)) return null;
	const parts = [
		frac(a, d),
		"+",
		frac(b, d),
		"=",
		`1 ?/${d}`
	];
	const left = a + b - d;
	return withMistakes({
		parts,
		spoken: `${a} over ${d} plus ${b} over ${d} equals 1 and what over ${d}?`,
		answer: left,
		fact: `${frac(a, d)} + ${frac(b, d)} = 1 ${frac(left, d)}`
	}, {
		"gave the whole top number": a + b,
		"gave the bottom": d,
		"took away instead": Math.abs(a - b),
		"added the bottoms too": 2 * d,
		"one too many": left + 1,
		"one too few": left - 1
	});
});
var takeOk = (d, a, b) => ADD_BOTTOMS.includes(d) && isInt(a, d + 1, Math.min(2 * d - 1, d + 4)) && isInt(b, 1, d - 1) && a - b >= 1 && a - b < d;
var faTake = oneKey("fa4:take", "Taking away fractions with the same bottom (7/5 − 3/5 = ?/5)", FA_TAGS, 3, (_k, r) => {
	for (;;) {
		const d = pickOne(r, ADD_BOTTOMS);
		const a = int(r, d + 1, Math.min(2 * d - 1, d + 4));
		const b = int(r, 1, d - 1);
		if (takeOk(d, a, b)) return [
			d,
			a,
			b
		];
	}
}, (_k, [d, a, b]) => {
	if (!takeOk(d, a, b)) return null;
	const parts = [
		frac(a, d),
		"−",
		frac(b, d),
		"=",
		`?/${d}`
	];
	const left = a - b;
	return withMistakes({
		parts,
		spoken: `${a} over ${d} minus ${b} over ${d} equals what over ${d}?`,
		answer: left,
		fact: `${frac(a, d)} − ${frac(b, d)} = ${frac(left, d)}`
	}, {
		"added instead": a + b,
		"gave the bottom": d,
		"gave the first top": a,
		"took the bottoms away too": a - b - d,
		"one too many": left + 1,
		"one too few": left - 1,
		"took the second top off the bottom": d - b
	});
});
var CASH_TAGS = ["MS.Y4.NUM.FM.P1", "MS.Y4.NUM.FM.P2"];
/** "1 dollar", "5 dollars". */
var dl = (n) => `${n} dollar${n === 1 ? "" : "s"}`;
var ITEMS = [
	"books",
	"pens",
	"apples",
	"rulers",
	"cards",
	"stickers"
];
/** The things for each price, so $10 is a book and $2 a pen, never a $10 apple (James, 6 Dec 2026: realistic prices). */
var ITEMS_AT = {
	2: [
		"pens",
		"apples",
		"packs of stickers",
		"rulers"
	],
	3: [
		"rulers",
		"muffins",
		"notebooks",
		"packs of cards"
	],
	4: [
		"notebooks",
		"sandwiches",
		"packs of pens",
		"ice creams"
	],
	5: [
		"books",
		"sandwiches",
		"toy cars",
		"packs of pens"
	],
	10: [
		"books",
		"T-shirts",
		"kites",
		"board games"
	]
};
var itemAt = (p, i) => (ITEMS_AT[p] ?? ITEMS)[i % (ITEMS_AT[p] ?? ITEMS).length];
var PRICES = [
	2,
	3,
	4,
	5,
	10
];
var totalOk = (a, b, c) => isInt(a, 1, 9) && isInt(b, 1, 9) && isInt(c, 1, 9) && a + b + c <= 20;
var cashTotal = oneKey("cash4:total", "Adding three whole-dollar amounts ($4 + $7 + $3)", CASH_TAGS, 3, (_k, r) => {
	for (;;) {
		const [a, b, c] = [
			int(r, 1, 9),
			int(r, 1, 9),
			int(r, 1, 9)
		];
		if (totalOk(a, b, c)) return [
			a,
			b,
			c
		];
	}
}, (_k, [a, b, c]) => {
	if (!totalOk(a, b, c)) return null;
	const parts = [
		`$${a}`,
		"+",
		`$${b}`,
		"+",
		`$${c}`,
		"=",
		"$",
		"?"
	];
	const total = a + b + c;
	return withMistakes({
		parts,
		spoken: `${dl(a)} plus ${dl(b)} plus ${dl(c)} equals how many dollars?`,
		answer: total,
		fact: `$${a} + $${b} + $${c} = $${total}`
	}, {
		"left one out": total - c,
		"left the first one out": total - a,
		"one dollar too many": total + 1,
		"one dollar too few": total - 1,
		"ten dollars too many": total + 10,
		"ten dollars too few": total - 10,
		"put the digits side by side": a * 10 + b
	});
});
var cashTimes = oneKey("cash4:times", "Lots of the same price (3 books at $5 each)", CASH_TAGS, 3, (_k, r) => [
	int(r, 2, 5),
	pickOne(r, PRICES),
	int(r, 0, ITEMS.length - 1)
], (_k, [n, p, i]) => {
	if (!isInt(n, 2, 5) || !PRICES.includes(p) || !isInt(i, 0, ITEMS.length - 1)) return null;
	const parts = [
		`${n}`,
		"×",
		`$${p}`,
		"=",
		"$",
		"?"
	];
	const total = n * p;
	return withMistakes({
		parts,
		prompt: `${n} ${itemAt(p, i)} at $${p} each. How much altogether?`,
		spoken: `${n} ${itemAt(p, i)} at ${dl(p)} each. How many dollars altogether?`,
		answer: total,
		fact: `${n} ${itemAt(p, i)} at $${p} each cost $${total}`
	}, {
		"added instead": n + p,
		"gave the price of one": p,
		"gave the number of things": n,
		"one lot too many": total + p,
		"one lot too few": total - p,
		"one dollar too many": total + 1,
		"one dollar too few": total - 1
	});
});
var NOTES$1 = [10, 20];
var changeOk = (pay, cost) => NOTES$1.includes(pay) && (pay === 10 ? isInt(cost, 1, 9) : isInt(cost, 11, 19));
var cashChange = oneKey("cash4:change", "Change from $10 or $20 ($20 for $13)", CASH_TAGS, 2, (_k, r) => {
	const pay = pickOne(r, NOTES$1);
	return [pay, pay === 10 ? int(r, 1, 9) : int(r, 11, 19)];
}, (_k, [pay, cost]) => {
	if (!changeOk(pay, cost)) return null;
	const parts = [
		`$${pay}`,
		"−",
		`$${cost}`,
		"=",
		"$",
		"?"
	];
	const change = pay - cost;
	return withMistakes({
		parts,
		prompt: "What is the change?",
		spoken: `You pay ${dl(pay)} for something that costs ${dl(cost)}. What is the change in dollars?`,
		answer: change,
		fact: `Change from $${pay} for $${cost} is $${change}`
	}, {
		"gave the price": cost,
		"added instead": pay + cost,
		"one dollar too many": change + 1,
		"one dollar too few": change - 1,
		"ten dollars too many": change + 10,
		"gave the note": pay
	});
});
/** Coin sizes (cents) and the dollars they are asked in: 20c in $1, 50c in $2. */
var COINS$1 = {
	10: [1, 2],
	20: [1, 2],
	50: [
		1,
		2,
		3
	]
};
var cashCoins = oneKey("cash4:coins", "How many coins make a dollar amount (20c coins in $1)", CASH_TAGS, 2, (_k, r) => {
	const coin = pickOne(r, Object.keys(COINS$1).map(Number));
	return [coin, pickOne(r, COINS$1[coin])];
}, (_k, [coin, dol]) => {
	if (!Object.hasOwn(COINS$1, coin) || !COINS$1[coin].includes(dol)) return null;
	const count = dol * 100 / coin;
	return withMistakes({
		parts: [
			"?",
			"×",
			`${coin}c`,
			"=",
			`$${dol}`
		],
		prompt: `How many ${coin}c coins make $${dol}?`,
		spoken: `How many ${coin} cent coins make ${dol} dollar${dol === 1 ? "" : "s"}?`,
		answer: count,
		fact: `${count} coins of ${coin}c make $${dol}`
	}, {
		"gave the size of the coin": coin,
		"gave the cents in the dollars": dol * 100,
		"one coin too many": count + 1,
		"one coin too few": count - 1,
		"doubled it": count * 2,
		"counted the coins for one dollar": 100 / coin,
		"divided the dollars by the coin": dol
	});
});
var Y4_FRACTION_FAMILIES = Object.fromEntries([
	tenthsFamily("tc4:biggest", true),
	tenthsFamily("tc4:smallest", false),
	sameBottomFamily("fc4:bottom", true),
	sameBottomFamily("fc4:bottom-small", false),
	sameTopFamily("fc4:top", true),
	sameTopFamily("fc4:top-small", false),
	faAdd,
	faPast,
	faTake,
	cashTotal,
	cashTimes,
	cashChange,
	cashCoins
].map((f) => [f.keys[0], f]));
var Y4_FRACTION_SKILL_KEYS = {
	"tenths-compare": ["tc4:biggest", "tc4:smallest"],
	"fraction-compare-same": [
		"fc4:bottom",
		"fc4:top",
		"fc4:bottom-small",
		"fc4:top-small"
	],
	"fraction-add-same": [
		"fa4:add",
		"fa4:past",
		"fa4:take"
	],
	"money-y4": [
		"cash4:total",
		"cash4:times",
		"cash4:change",
		"cash4:coins"
	]
};
/** None of these are two-step: each is one fact or one tap. */
var Y4_FRACTION_SLOW_KEYS = [];
var Y4_FRACTION_LADDER = [
	{
		id: "tenths-compare",
		label: "Comparing tenths",
		tiny: "Comparing tenths",
		stage: "fractions-decimals-percentages",
		after: "tenths",
		tags: TC_TAGS,
		year: 4
	},
	{
		id: "fraction-compare-same",
		label: "Comparing fractions with the same top or bottom",
		tiny: "Compare fractions",
		stage: "fractions-decimals-percentages",
		after: "fraction-bonds",
		tags: FC_TAGS,
		year: 4
	},
	{
		id: "fraction-add-same",
		label: "Adding fractions with the same bottom",
		tiny: "Add same bottoms",
		stage: "fractions-decimals-percentages",
		after: "fraction-compare-same",
		tags: FA_TAGS,
		year: 4
	},
	{
		id: "money-y4",
		label: "Money in whole dollars",
		tiny: "Whole dollar money",
		stage: "fractions-decimals-percentages",
		after: "round-10-100",
		tags: CASH_TAGS,
		year: 4
	}
];
//#endregion
//#region shared/maths/skillPacks/y2Number.ts
/**
* Year 2 ladder skills: Number (docs/plans/ladder-y2/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
* James (4 Dec 2026): easy, tidy numbers; fluency only. Year 2 children are 6 to 7.
*
* Types:
*   add-three        add32:pair10  add32:small
*   add-tens-ones    tens2:add-tens  tens2:sub-tens  tens2:ones
*   numbers-120      num2:hundred-plus  num2:parts  num2:next
*   compare-120      cmp2:biggest  cmp2:smallest  cmp2:truefalse
*   say-numbers      say2:tap  say2:hundred
*   odd-even-120     odd2:which  odd2:tap-even
*   missing-20       miss2:add  miss2:sub  miss2:div
*   story-20         story2:one-step  story2:two-step (12 s)
*   repeat-pattern   rep2:next  rep2:ahead  rep2:unit
*
* Every tap question has exactly four choices (y78.test), so "true or false" is "which one is true?" with four statements,
* and "is 47 odd or even?" is "tap the odd one" among four numbers.
*/
var plain$4 = (n) => String(n);
var pickFrom$3 = (r, list) => list[int(r, 0, list.length - 1)];
var tap$4 = (made, prompt) => made && {
	...made,
	prompt
};
var ADD3_TAGS = ["MS.Y2.NUM.OP.P4"];
var TENS_TAGS$1 = ["MS.Y2.NUM.OP.P3", "MS.Y2.NUM.OP.P6"];
var N120_TAGS = ["MS.Y2.NUM.NS.P1", "MS.Y2.NUM.OP.P5"];
var CMP_TAGS$2 = ["MS.Y2.NUM.NS.P2", "MS.Y2.ALG.ER.P1"];
var SAY_TAGS = ["MS.Y2.NUM.NS.P1"];
var ODD_TAGS = ["MS.Y2.NUM.NS.P10"];
var MISS_TAGS$1 = ["MS.Y2.ALG.ER.P2"];
var STORY_TAGS$1 = ["MS.Y2.NUM.OP.P6", "MS.Y2.NUM.OP.P7"];
var REP_TAGS$1 = ["MS.Y2.ALG.ER.P3"];
/** pos says where the single number sits: first, middle or last; the other two make 10. */
var pairOrder = (x, o, pos) => pos === 0 ? [
	o,
	x,
	10 - x
] : pos === 1 ? [
	x,
	o,
	10 - x
] : [
	x,
	10 - x,
	o
];
var sumLine = (ns) => ns.flatMap((n, i) => i ? ["+", plain$4(n)] : [plain$4(n)]);
var add3Families = [oneKey("add32:pair10", "Adding three numbers, two make 10 (7 + 3 + 6)", ADD3_TAGS, 3, (_k, r) => [
	int(r, 1, 9),
	int(r, 1, 9),
	int(r, 0, 2)
], (_k, [x, o, pos]) => {
	if (!isInt(x, 1, 9) || !isInt(o, 1, 9) || !isInt(pos, 0, 2)) return null;
	const ns = pairOrder(x, o, pos);
	const answer = 10 + o;
	return withMistakes({
		parts: [
			...sumLine(ns),
			"=",
			"?"
		],
		spoken: `${ns.join(" plus ")} equals what?`,
		answer,
		fact: `${ns.join(" + ")} = ${answer}`
	}, {
		"left out the last number": ns[0] + ns[1],
		"left out the first number": ns[1] + ns[2],
		"left out the middle number": ns[0] + ns[2],
		"one too many": answer + 1,
		"one too few": answer - 1,
		"one ten too many": answer + 10
	});
}), oneKey("add32:small", "Adding three small numbers that make less than 10 (2 + 3 + 1)", ADD3_TAGS, 3, (_k, r) => [
	int(r, 1, 7),
	int(r, 1, 7),
	int(r, 1, 7)
], (_k, [a, b, c]) => {
	if (!isInt(a, 1, 7) || !isInt(b, 1, 7) || !isInt(c, 1, 7) || a + b + c > 9) return null;
	const answer = a + b + c;
	return withMistakes({
		parts: [
			...sumLine([
				a,
				b,
				c
			]),
			"=",
			"?"
		],
		spoken: `${a} plus ${b} plus ${c} equals what?`,
		answer,
		fact: `${a} + ${b} + ${c} = ${answer}`
	}, {
		"left out the last number": a + b,
		"left out the first number": b + c,
		"left out the middle number": a + c,
		"one too many": answer + 1,
		"one too few": answer - 1,
		"one ten too many": answer + 10
	});
})];
var tensFamilies = [
	oneKey("tens2:add-tens", "Adding tens to a 2-digit number (32 + 20)", TENS_TAGS$1, 3, (_k, r) => [
		int(r, 1, 8),
		int(r, 1, 9),
		int(r, 1, 5)
	], (_k, [t, o, j]) => {
		if (!isInt(t, 1, 8) || !isInt(o, 1, 9) || !isInt(j, 1, 5) || t + j > 9) return null;
		const n = 10 * t + o;
		const answer = n + 10 * j;
		return withMistakes({
			parts: [
				plain$4(n),
				"+",
				plain$4(10 * j),
				"=",
				"?"
			],
			spoken: `${n} plus ${10 * j} equals what?`,
			answer,
			fact: `${n} + ${10 * j} = ${answer}`
		}, {
			"added the tens to the ones": n + j,
			"forgot the ones": 10 * (t + j),
			"one ten too many": answer + 10,
			"one ten too few": answer - 10,
			"took away instead": n - 10 * j
		});
	}),
	oneKey("tens2:sub-tens", "Taking away tens from a 2-digit number (74 − 30)", TENS_TAGS$1, 3, (_k, r) => [
		int(r, 2, 9),
		int(r, 1, 9),
		int(r, 1, 5)
	], (_k, [t, o, j]) => {
		if (!isInt(t, 2, 9) || !isInt(o, 1, 9) || !isInt(j, 1, 5) || j > t - 1) return null;
		const n = 10 * t + o;
		const answer = n - 10 * j;
		return withMistakes({
			parts: [
				plain$4(n),
				"−",
				plain$4(10 * j),
				"=",
				"?"
			],
			spoken: `${n} take away ${10 * j} equals what?`,
			answer,
			fact: `${n} − ${10 * j} = ${answer}`
		}, {
			"took the tens off the ones": n - j,
			"forgot the ones": 10 * (t - j),
			"one ten too many": answer + 10,
			"one ten too few": answer - 10,
			"added instead": n + 10 * j
		});
	}),
	oneKey("tens2:ones", "Adding or taking away ones, no crossing a ten (45 + 3, 68 − 5)", TENS_TAGS$1, 4, (_k, r) => {
		for (;;) {
			const dir = int(r, 0, 1);
			const t = int(r, 1, 9);
			const o = int(r, 1, 9);
			const k = int(r, 1, 9);
			if (dir === 0 ? o + k <= 9 : k <= o - 1) return [
				t,
				o,
				k,
				dir
			];
		}
	}, (_k, [t, o, k, dir]) => {
		if (!isInt(t, 1, 9) || !isInt(o, 1, 9) || !isInt(k, 1, 9) || !isInt(dir, 0, 1)) return null;
		if (dir === 0 ? o + k > 9 : k > o - 1) return null;
		const n = 10 * t + o;
		const answer = dir === 0 ? n + k : n - k;
		return withMistakes({
			parts: [
				plain$4(n),
				dir === 0 ? "+" : "−",
				plain$4(k),
				"=",
				"?"
			],
			spoken: `${n} ${dir === 0 ? "plus" : "take away"} ${k} equals what?`,
			answer,
			fact: `${n} ${dir === 0 ? "+" : "−"} ${k} = ${answer}`
		}, {
			"changed the tens": dir === 0 ? n + 10 * k : n - 10 * k,
			"did the opposite": dir === 0 ? n - k : n + k,
			"one too many": answer + 1,
			"one too few": answer - 1,
			"one ten too many": answer + 10,
			"one ten too few": answer - 10
		});
	})
];
var AFTER_LIST = [
	99,
	100,
	101,
	103,
	105,
	107,
	108,
	109,
	110,
	111,
	113,
	115,
	117,
	118,
	119
];
var BEFORE_LIST = [
	101,
	102,
	104,
	105,
	106,
	108,
	109,
	110,
	111,
	112,
	114,
	116,
	118,
	119,
	120
];
var n120Families = [
	oneKey("num2:hundred-plus", "A hundred and some ones (100 + 7)", N120_TAGS, 2, (_k, r) => [int(r, 1, 9), int(r, 0, 1)], (_k, [o, flip]) => {
		if (!isInt(o, 1, 9) || !isInt(flip, 0, 1)) return null;
		const answer = 100 + o;
		return withMistakes({
			parts: flip ? [
				plain$4(o),
				"+",
				"100",
				"=",
				"?"
			] : [
				"100",
				"+",
				plain$4(o),
				"=",
				"?"
			],
			spoken: flip ? `${o} plus 100 equals what?` : `100 plus ${o} equals what?`,
			answer,
			fact: `100 + ${o} = ${answer}`
		}, {
			"put the ones in the tens place": 100 + 10 * o,
			"gave the ones only": o,
			"added a zero": 1e3 + o,
			"took away instead": 100 - o,
			"one too many": answer + 1,
			"one ten too many": answer + 10
		});
	}),
	oneKey("num2:parts", "A hundred, a ten and some ones (100 + 10 + 5)", N120_TAGS, 2, (_k, r) => [int(r, 1, 9), int(r, 0, 1)], (_k, [o, perm]) => {
		if (!isInt(o, 1, 9) || !isInt(perm, 0, 1)) return null;
		const answer = 110 + o;
		const terms = perm === 0 ? [
			100,
			10,
			o
		] : [
			100,
			o,
			10
		];
		return withMistakes({
			parts: [
				...sumLine(terms),
				"=",
				"?"
			],
			spoken: `${terms.join(" plus ")} equals what?`,
			answer,
			fact: `${terms.join(" + ")} = ${answer}`
		}, {
			"left out the ten": 100 + o,
			"left out the hundred": 10 + o,
			"put the hundred in the thousands": 1010 + o,
			"one ten too many": answer + 10,
			"one ten too few": answer - 10,
			"one too many": answer + 1
		});
	}),
	oneKey("num2:next", "The number after or before (after 109, before 120)", N120_TAGS, 2, (_k, r) => {
		const dir = int(r, 0, 1);
		return [dir, pickFrom$3(r, dir === 0 ? AFTER_LIST : BEFORE_LIST)];
	}, (_k, [dir, n]) => {
		if (!isInt(dir, 0, 1) || !(dir === 0 ? AFTER_LIST : BEFORE_LIST).includes(n)) return null;
		const o = n % 10;
		const sign = dir === 0 ? 1 : -1;
		const answer = n + sign;
		const sameTens = dir === 0 ? n - o + (o + 1) % 10 : n - o + (o + 9) % 10;
		return withMistakes({
			parts: [
				dir === 0 ? "After" : "Before",
				plain$4(n),
				"comes",
				"?"
			],
			spoken: dir === 0 ? `What comes after ${n}?` : `What comes before ${n}?`,
			answer,
			fact: `${dir === 0 ? "After" : "Before"} ${n} is ${answer}`
		}, {
			"went the wrong way": n - sign,
			"forgot to change the tens": sameTens,
			"moved a whole ten": n + 10 * sign,
			"moved two": n + 2 * sign,
			"gave the same number": n
		});
	})
];
/** t > o: 10t + o, its digits swapped 10o + t, the round 10t, and 100 + t (or 110 + t). */
var goodSet = (t, o, h) => isInt(t, 3, 9) && isInt(o, 1, t - 1) && (h === 100 || h === 110);
var setOf = (t, o, h) => ({
	a: 10 * t + o,
	swap: 10 * o + t,
	round: 10 * t,
	big: h + t
});
var rollSet = (_k, r) => {
	for (;;) {
		const t = int(r, 3, 9);
		const o = int(r, 1, 9);
		const h = pickFrom$3(r, [100, 110]);
		if (goodSet(t, o, h)) return [
			t,
			o,
			h,
			...rollPick(r)
		];
	}
};
function extremeFamily(key, biggest) {
	const word = biggest ? "biggest" : "smallest";
	return oneKey(key, `The ${word} of four numbers (61, 16, 106, 60)`, CMP_TAGS$2, 5, rollSet, (_k, [t, o, h, slot, salt]) => {
		if (!goodSet(t, o, h) || !goodPick(slot, salt)) return null;
		const s = setOf(t, o, h);
		const right = biggest ? s.big : s.swap;
		const named = biggest ? {
			"looked at the first digit only": plain$4(s.a),
			"picked the round number": plain$4(s.round),
			"read the digits the wrong way round": plain$4(s.swap)
		} : {
			"thought the one with a 1 first is smallest": plain$4(s.big),
			"picked the round number": plain$4(s.round),
			"read the digits the wrong way round": plain$4(s.a)
		};
		return tap$4(pick({
			parts: [
				biggest ? "Biggest" : "Smallest",
				"=",
				"?"
			],
			spoken: biggest ? "Which number is bigger than all the others?" : "Which number is smaller than all the others?",
			fact: `${right} is the ${word}`
		}, plain$4(right), named, {
			slot,
			salt
		}), `Which is the ${word}?`);
	});
}
/** Statement choices: "61 > 16" is true. The shown sign is the one pupils will use. */
var statement = (x, sign, y) => `${x} ${sign} ${y}`;
var trueFalse = oneKey("cmp2:truefalse", "Which is true? (16 > 60 or 60 > 16)", CMP_TAGS$2, 5, rollSet, (_k, [t, o, h, slot, salt]) => {
	if (!goodSet(t, o, h) || !goodPick(slot, salt)) return null;
	const { a, swap, big } = setOf(t, o, h);
	const [hi, lo] = (t + o) % 2 === 0 ? [a, swap] : [big, a];
	const flip = t % 2 === 0;
	const right = flip ? statement(lo, "<", hi) : statement(hi, ">", lo);
	const named = {
		"read the sign the wrong way round": flip ? statement(lo, ">", hi) : statement(hi, "<", lo),
		"put the numbers the wrong way round": flip ? statement(hi, "<", lo) : statement(lo, ">", hi),
		"thought the same digits mean equal": statement(hi, "=", lo),
		"looked at the digits, not the places": flip ? statement(big, "<", swap) : statement(swap, ">", big)
	};
	return tap$4(pick({
		parts: [
			"True",
			"=",
			"?"
		],
		spoken: "Which one is true? Look at which number is bigger than the other.",
		fact: `${right} is true`
	}, right, named, {
		slot,
		salt
	}), "Which one is true?");
});
var cmpFamilies$1 = [
	extremeFamily("cmp2:biggest", true),
	extremeFamily("cmp2:smallest", false),
	trueFalse
];
var ONES_W = [
	"",
	"one",
	"two",
	"three",
	"four",
	"five",
	"six",
	"seven",
	"eight",
	"nine"
];
var TEENS_W = [
	"ten",
	"eleven",
	"twelve",
	"thirteen",
	"fourteen",
	"fifteen",
	"sixteen",
	"seventeen",
	"eighteen",
	"nineteen"
];
var TENS_W = [
	"",
	"",
	"twenty",
	"thirty",
	"forty",
	"fifty",
	"sixty",
	"seventy",
	"eighty",
	"ninety"
];
/** The number word for 1 to 119 (the card's range). */
function words$1(n) {
	if (n >= 100) return `one hundred and ${words$1(n - 100)}`;
	if (n >= 20) return TENS_W[Math.floor(n / 10)] + (n % 10 ? ` ${ONES_W[n % 10]}` : "");
	return n >= 10 ? TEENS_W[n - 10] : ONES_W[n];
}
var goodSay = (kind, x) => kind === 0 ? isInt(x, 3, 9) : kind === 1 ? isInt(x, 3, 9) : false;
var sayTap = oneKey("say2:tap", "Tap the number said (fourteen or forty)", SAY_TAGS, 4, (_k, r) => [
	int(r, 0, 1),
	int(r, 3, 9),
	...rollPick(r)
], (_k, [kind, d, slot, salt]) => {
	if (!goodSay(kind, d) || !goodPick(slot, salt)) return null;
	const teen = kind === 0;
	const right = teen ? 10 + d : 10 * d;
	const named = teen ? {
		"heard teen as ty": plain$4(10 * d),
		"wrote the digits the wrong way round": plain$4(10 * d + 1),
		"heard only the first part": plain$4(d)
	} : {
		"heard ty as teen": plain$4(10 + d),
		"heard only the first part": plain$4(d),
		"wrote the first digit twice": plain$4(11 * d)
	};
	return tap$4(pick({
		parts: [
			words$1(right),
			"=",
			"?"
		],
		spoken: `Tap ${words$1(right)}.`,
		fact: `${words$1(right)} is ${right}`
	}, plain$4(right), named, {
		slot,
		salt
	}), "Tap the number");
});
var goodHundred = (n) => isInt(n, 101, 109) || isInt(n, 113, 119);
var sayFamilies = [sayTap, oneKey("say2:hundred", "Tap the number said (one hundred and six)", SAY_TAGS, 3, (_k, r) => [pickFrom$3(r, [
	101,
	102,
	103,
	104,
	105,
	106,
	107,
	108,
	109,
	113,
	114,
	115,
	116,
	117,
	118,
	119
]), ...rollPick(r)], (_k, [n, slot, salt]) => {
	if (!goodHundred(n) || !goodPick(slot, salt)) return null;
	const rest = n - 100;
	const named = rest < 10 ? {
		"put the ones in the tens place": plain$4(100 + 10 * rest),
		"left out the zero": plain$4(10 + rest),
		"wrote the digits backwards": plain$4(100 * rest + 1),
		"dropped the hundred": plain$4(rest)
	} : {
		"heard teen as ty": plain$4(100 + 10 * (rest - 10)),
		"heard teen as ones": plain$4(100 + (rest - 10)),
		"dropped the hundred": plain$4(rest),
		"wrote the digits backwards": plain$4(100 * (rest - 10) + 11)
	};
	return tap$4(pick({
		parts: [
			words$1(n),
			"=",
			"?"
		],
		spoken: `Tap ${words$1(n)}.`,
		fact: `${words$1(n)} is ${n}`
	}, plain$4(n), named, {
		slot,
		salt
	}), "Tap the number");
})];
/** R has the parity wanted; `a` is a decoy that has the right look for a tens-digit slip; `b` for an ending slip. */
var tensDigit = (n) => Math.floor(n / 10) % 10;
function oddFamily(key, odd) {
	const word = odd ? "odd" : "even";
	const ok = (n, wantOdd) => isInt(n, 10, 120) && n % 2 === 1 === wantOdd;
	const goodA = (a) => ok(a, !odd) && (odd ? tensDigit(a) % 2 === 1 : tensDigit(a) % 2 === 0);
	const goodB = (b) => ok(b, !odd) && b % 10 === (odd ? 0 : 5);
	return oneKey(key, `Tap the ${word} one of four numbers (35, 51, 68, 79)`, ODD_TAGS, 5, (_k, r) => {
		for (;;) {
			const R = int(r, 11, 119);
			const a = int(r, 10, 120);
			const b = int(r, 10, 120);
			if (ok(R, odd) && goodA(a) && goodB(b) && (/* @__PURE__ */ new Set([
				R,
				a,
				b,
				R + 1,
				R - 1
			])).size === 5) return [
				R,
				a,
				b,
				...rollPick(r)
			];
		}
	}, (_k, [R, a, b, slot, salt]) => {
		if (!ok(R, odd) || !goodA(a) || !goodB(b) || !goodPick(slot, salt)) return null;
		const rev = R < 100 ? 10 * (R % 10) + Math.floor(R / 10) : null;
		const named = {
			"looked at the tens digit, not the ones": plain$4(a),
			[odd ? "thought a number ending in 0 is odd" : "thought a number ending in 5 is even"]: plain$4(b),
			"tapped the number just after": plain$4(R + 1),
			"tapped the number just before": plain$4(R - 1)
		};
		if (rev !== null && rev >= 10 && ok(rev, !odd)) named["swapped the digits"] = plain$4(rev);
		return tap$4(pick({
			parts: [
				odd ? "Odd" : "Even",
				"=",
				"?"
			],
			spoken: `Which number is ${word}?`,
			fact: `${R} is ${word}`
		}, plain$4(R), named, {
			slot,
			salt
		}), `Tap the ${word} one`);
	});
}
var oddFamilies = [oddFamily("odd2:which", true), oddFamily("odd2:tap-even", false)];
var missFamilies$1 = [
	oneKey("miss2:add", "A missing number in an addition (8 + ? = 15)", MISS_TAGS$1, 3, (_k, r) => {
		for (;;) {
			const t = int(r, 6, 20);
			return [
				t,
				int(r, 2, t - 2),
				int(r, 0, 1)
			];
		}
	}, (_k, [t, a, flip]) => {
		if (!isInt(t, 6, 20) || !isInt(a, 2, t - 2) || !isInt(flip, 0, 1)) return null;
		const answer = t - a;
		return withMistakes({
			parts: flip ? [
				"?",
				"+",
				plain$4(a),
				"=",
				plain$4(t)
			] : [
				plain$4(a),
				"+",
				"?",
				"=",
				plain$4(t)
			],
			spoken: flip ? `What plus ${a} equals ${t}?` : `${a} plus what equals ${t}?`,
			answer,
			fact: `${flip ? `${answer} + ${a}` : `${a} + ${answer}`} = ${t}`
		}, {
			"added the two numbers": t + a,
			"gave the number in the sum": a,
			"gave the total": t,
			"one too many": answer + 1,
			"one too few": answer - 1,
			"one ten too many": answer + 10
		});
	}),
	oneKey("miss2:sub", "A missing number in a take away (? − 4 = 9, 15 − ? = 6)", MISS_TAGS$1, 3, (_k, r) => {
		const kind = int(r, 0, 1);
		if (kind === 0) {
			const a = int(r, 2, 9);
			return [
				kind,
				a,
				int(r, 2, 20 - a)
			];
		}
		const t = int(r, 6, 20);
		return [
			kind,
			t,
			int(r, 2, t - 2)
		];
	}, (_k, [kind, x, y]) => {
		if (!isInt(kind, 0, 1)) return null;
		if (kind === 0) {
			if (!isInt(x, 2, 9) || !isInt(y, 2, 20 - x)) return null;
			const answer = x + y;
			return withMistakes({
				parts: [
					"?",
					"−",
					plain$4(x),
					"=",
					plain$4(y)
				],
				spoken: `What take away ${x} equals ${y}?`,
				answer,
				fact: `${answer} − ${x} = ${y}`
			}, {
				"took away instead of adding": Math.abs(y - x),
				"gave the number in the sum": x,
				"gave the answer shown": y,
				"one too many": answer + 1,
				"one too few": answer - 1,
				"one ten too few": answer - 10
			});
		}
		if (!isInt(x, 6, 20) || !isInt(y, 2, x - 2)) return null;
		const answer = x - y;
		return withMistakes({
			parts: [
				plain$4(x),
				"−",
				"?",
				"=",
				plain$4(y)
			],
			spoken: `${x} take away what equals ${y}?`,
			answer,
			fact: `${x} − ${answer} = ${y}`
		}, {
			"added the two numbers": x + y,
			"gave the number in the sum": y,
			"gave the start": x,
			"one too many": answer + 1,
			"one too few": answer - 1,
			"one ten too many": answer + 10
		});
	}),
	oneKey("miss2:div", "A missing number in sharing or lots of (10 ÷ ? = 5, 2 + 2 + 2 = ? × 2)", MISS_TAGS$1, 3, (_k, r) => {
		for (;;) {
			const kind = int(r, 0, 2);
			const d = pickFrom$3(r, [
				2,
				5,
				10
			]);
			const q = int(r, 2, 10);
			if (kind === 2 ? groupOk(d, q) : divOk(d, q)) return [
				kind,
				d,
				q
			];
		}
	}, (_k, [kind, d, q]) => {
		if (!isInt(kind, 0, 2) || ![
			2,
			5,
			10
		].includes(d)) return null;
		if (kind === 2) {
			if (!groupOk(d, q)) return null;
			return withMistakes({
				parts: [
					...Array.from({ length: q }, () => plain$4(d)).flatMap((s, i) => i ? ["+", s] : [s]),
					"=",
					"?",
					"×",
					plain$4(d)
				],
				spoken: `${Array.from({ length: q }, () => d).join(" plus ")} equals what times ${d}?`,
				answer: q,
				fact: `${d * q} = ${q} × ${d}`
			}, {
				"gave the total": d * q,
				"gave the number added": d,
				"one group too many": q + 1,
				"one group too few": q - 1,
				"counted the plus signs": q - 1
			});
		}
		if (!divOk(d, q)) return null;
		const n = d * q;
		if (kind === 0) return withMistakes({
			parts: [
				plain$4(n),
				"÷",
				"?",
				"=",
				plain$4(q)
			],
			spoken: `${n} divided by what equals ${q}?`,
			answer: d,
			fact: `${n} ÷ ${d} = ${q}`
		}, {
			"gave the answer shown": q,
			"gave the number being shared": n,
			"took away instead": n - q,
			"added instead": n + q,
			"one too many": d + 1,
			"one too few": d - 1
		});
		return withMistakes({
			parts: [
				"?",
				"÷",
				plain$4(d),
				"=",
				plain$4(q)
			],
			spoken: `What divided by ${d} equals ${q}?`,
			answer: n,
			fact: `${n} ÷ ${d} = ${q}`
		}, {
			"added the two numbers": d + q,
			"gave the divisor": d,
			"gave the answer shown": q,
			"one lot too many": n + d,
			"one lot too few": n - d
		});
	})
];
/** n ÷ d = q facts: only ÷2, ÷5, ÷10, with n within 20 and q at least 2. */
function divOk(d, q) {
	return [
		2,
		5,
		10
	].includes(d) && isInt(q, 2, 10) && d * q <= 20;
}
/** d + d + ... (q times) = ? × d: short enough to show, within 20. */
function groupOk(d, q) {
	return [
		2,
		5,
		10
	].includes(d) && isInt(q, 2, 4) && d * q <= 20 && (d === 2 ? q >= 3 : true);
}
var GIRLS$1 = [
	"Mia",
	"Aroha",
	"Kiri",
	"Ana"
];
var BOYS$1 = [
	"Tama",
	"Hemi",
	"Manu",
	"Liam"
];
var NAMES$2 = [...GIRLS$1, ...BOYS$1];
var THINGS = [
	"stickers",
	"marbles",
	"shells",
	"cards",
	"stamps",
	"books"
];
/** Verbs 0 and 1 add, 2 and 3 take away. Every add phrase has "more"; take away phrases do not. */
var VERBS = [
	["gets", "more"],
	["finds", "more"],
	["gives away", ""],
	["loses", ""]
];
var goodOne = (nm, th, v, s, c) => {
	if (!isInt(nm, 0, 7) || !isInt(th, 0, 5) || !isInt(v, 0, 3) || !isInt(s, 10, 90) || s % 5 !== 0 || ![
		5,
		10,
		20,
		30
	].includes(c)) return false;
	return v < 2 ? s + c <= 100 : s - c >= 5;
};
var oneStep = oneKey("story2:one-step", "A story with tens or fives (Mia has 30 stickers and gets 20 more)", STORY_TAGS$1, 5, (_k, r) => {
	for (;;) {
		const nm = int(r, 0, 7);
		const th = int(r, 0, 5);
		const v = int(r, 0, 3);
		const s = 5 * int(r, 2, 18);
		const c = pickFrom$3(r, [
			5,
			10,
			10,
			20,
			20,
			30
		]);
		if (goodOne(nm, th, v, s, c)) return [
			nm,
			th,
			v,
			s,
			c
		];
	}
}, (_k, [nm, th, v, s, c]) => {
	if (!goodOne(nm, th, v, s, c)) return null;
	const name = NAMES$2[nm];
	const pron = nm < 4 ? "She" : "He";
	const add = v < 2;
	const answer = add ? s + c : s - c;
	const [verb, tail] = VERBS[v];
	const prompt = `${name} has ${s} ${THINGS[th]}. ${pron} ${verb} ${c}${tail ? ` ${tail}` : ""}.`;
	return withMistakes({
		parts: [
			name,
			"has",
			"?",
			THINGS[th],
			"now"
		],
		prompt,
		spoken: `${prompt} How many ${THINGS[th]} does ${name} have now?`,
		answer,
		fact: `${name} has ${answer} ${THINGS[th]} now`
	}, {
		[add ? "took away instead of adding" : "added instead of taking away"]: add ? s - c : s + c,
		"gave the number at the start": s,
		"gave the number changed": c,
		"one ten too many": answer + 10,
		"one ten too few": answer - 10,
		"one five too many": answer + 5,
		"one five too few": answer - 5
	});
});
var SCENES = [
	{
		noun: "ducks",
		place: "on the pond",
		out: "fly away",
		inn: "come"
	},
	{
		noun: "fish",
		place: "in the tank",
		out: "swim away",
		inn: "swim in"
	},
	{
		noun: "birds",
		place: "in the tree",
		out: "fly away",
		inn: "land there"
	},
	{
		noun: "kids",
		place: "on the bus",
		out: "get off",
		inn: "get on"
	},
	{
		noun: "frogs",
		place: "on the log",
		out: "hop away",
		inn: "hop on"
	}
];
var goodTwo = (sc, kind, s, b, c) => {
	if (!isInt(sc, 0, 4) || !isInt(kind, 0, 1) || !isInt(s, 5, 12) || !isInt(b, 2, 5) || !isInt(c, 2, 6)) return false;
	return kind === 0 ? s - b >= 1 && s - b + c <= 20 : s + c <= 20 && s + c - b >= 1;
};
var storyFamilies$1 = [oneStep, oneKey("story2:two-step", "A two-step story within 20 (9 ducks, 3 fly away, then 5 more come)", STORY_TAGS$1, 5, (_k, r) => {
	for (;;) {
		const p = [
			int(r, 0, 4),
			int(r, 0, 1),
			int(r, 5, 12),
			int(r, 2, 5),
			int(r, 2, 6)
		];
		if (goodTwo(p[0], p[1], p[2], p[3], p[4])) return p;
	}
}, (_k, [sc, kind, s, b, c]) => {
	if (!goodTwo(sc, kind, s, b, c)) return null;
	const scene = SCENES[sc];
	const answer = s - b + c;
	const first = `${s} ${scene.noun} are ${scene.place}.`;
	const out = `${b} ${scene.out}.`;
	const inn = `${c} more ${scene.inn}.`;
	const prompt = kind === 0 ? `${first} ${out} Then ${inn}` : `${first} ${inn} Then ${out}`;
	return withMistakes({
		parts: [
			scene.noun.charAt(0).toUpperCase() + scene.noun.slice(1),
			"now",
			"=",
			"?"
		],
		prompt,
		spoken: `${prompt} How many ${scene.noun} are there now?`,
		answer,
		fact: `There are ${answer} ${scene.noun} now`
	}, {
		"added all three numbers": s + b + c,
		"took away both numbers": s - b - c,
		"did only the first change": kind === 0 ? s - b : s + c,
		"did only the second change": kind === 0 ? s + c : s - b,
		"one too many": answer + 1,
		"one too few": answer - 1
	});
})];
var SETS = [
	[
		"▲",
		"●",
		"■",
		"★"
	],
	[
		"🐱",
		"🐶",
		"🐟",
		"🐦"
	],
	[
		"🟥",
		"🔷",
		"💚",
		"⭐"
	]
];
var SPOKEN_TOKEN = {
	"▲": "triangle",
	"●": "circle",
	"■": "square",
	"★": "star",
	"🐱": "cat",
	"🐶": "dog",
	"🐟": "fish",
	"🐦": "bird",
	"🟥": "red",
	"🔷": "blue",
	"💚": "green",
	"⭐": "yellow"
};
var sp = (t) => SPOKEN_TOKEN[t] ?? t;
/** The unit's token numbers, padded with zeros to 4 (the params). */
var unitOf = (set, L, u) => u.slice(0, L).map((i) => SETS[set][i]);
/** A unit of 2 to 4 tokens that is not itself a shorter pattern repeated (A B A B is just A B). */
function goodUnit(set, L, u) {
	if (!isInt(set, 0, 2) || !isInt(L, 2, 4) || u.length !== 4) return false;
	if (u.some((x, i) => !isInt(x, 0, 3) || i >= L && x !== 0)) return false;
	for (let d = 1; d < L; d++) if (L % d === 0 && u.slice(0, L).every((x, i) => x === u[i % d])) return false;
	return true;
}
var rollUnit = (r) => {
	for (;;) {
		const set = int(r, 0, 2);
		const L = int(r, 2, 4);
		const u = [
			0,
			1,
			2,
			3
		].map((i) => i < L ? int(r, 0, 3) : 0);
		if (goodUnit(set, L, u)) return [
			set,
			L,
			...u
		];
	}
};
/** The shown run: the unit over and over, n items long. */
var run = (unit, n) => Array.from({ length: n }, (_, i) => unit[i % unit.length]);
var goodRun = (L, n, max) => isInt(n, 2 * L, max);
function nextFamily(key, ahead) {
	const size = ahead ? 10 : 9;
	return oneKey(key, ahead ? "A pattern 2 or 3 on from the end (▲ ● ● ▲ ● ● ▲ ● then 2 on)" : "What comes next in a repeating pattern (▲ ● ● ▲ ● ● ▲ ●)", REP_TAGS$1, size, (_k, r) => {
		for (;;) {
			const [set, L, ...u] = rollUnit(r);
			const n = int(r, 2 * L, ahead ? 9 : 10);
			const k = ahead ? int(r, 2, 3) : 1;
			return ahead ? [
				set,
				L,
				...u,
				n,
				k,
				...rollPick(r)
			] : [
				set,
				L,
				...u,
				n,
				...rollPick(r)
			];
		}
	}, (_k, params) => {
		const [set, L] = params;
		const u = params.slice(2, 6);
		const n = params[6];
		const k = ahead ? params[7] : 1;
		const slot = params[size - 2];
		const salt = params[size - 1];
		if (!goodUnit(set, L, u) || !goodRun(L, n, ahead ? 9 : 10) || !isInt(k, ahead ? 2 : 1, ahead ? 3 : 1) || !goodPick(slot, salt)) return null;
		const unit = unitOf(set, L, u);
		const shown = run(unit, n);
		const at = (i) => unit[(i % L + L) % L];
		const right = at(n - 1 + k);
		const tokens = SETS[set];
		const named = {
			"repeated the last one": shown[n - 1],
			[k === 1 ? "skipped one" : "counted one too far"]: at(n + k),
			[k === 1 ? "went back one" : "counted one too short"]: at(n - 2 + k),
			"started the pattern again": unit[0]
		};
		tokens.filter((t) => !unit.includes(t)).forEach((t, i) => named[`used one not in the pattern${i ? " (2)" : ""}`] = t);
		const skipBoxes = Array.from({ length: k - 1 }, () => "□");
		const prompt = k === 1 ? "What comes next?" : `Keep going. What is the ${k === 2 ? "2nd" : "3rd"} one after the end?`;
		return tap$4(pick({
			parts: [
				...shown,
				...skipBoxes,
				"?"
			],
			spoken: `${shown.map(sp).join(", ")}. ${k === 1 ? "What comes next?" : `Keep going. What is the ${k === 2 ? "second" : "third"} one after the end?`}`,
			fact: `${right} comes ${k === 1 ? "next" : `${k === 2 ? "2nd" : "3rd"} after the end`}`
		}, right, named, {
			slot,
			salt
		}), prompt);
	});
}
var repUnit = oneKey("rep2:unit", "Which part repeats (▲ ● ● ▲ ● ● ▲ ● ●: ▲ ● ●)", REP_TAGS$1, 9, (_k, r) => {
	for (;;) {
		const [set, L, ...u] = rollUnit(r);
		const reps = int(r, 2, 3);
		if (reps * L <= 11) return [
			set,
			L,
			...u,
			reps,
			...rollPick(r)
		];
	}
}, (_k, params) => {
	const [set, L] = params;
	const u = params.slice(2, 6);
	const reps = params[6];
	const [slot, salt] = params.slice(7);
	if (!goodUnit(set, L, u) || !isInt(reps, 2, 3) || reps * L > 11 || !goodPick(slot, salt)) return null;
	const unit = unitOf(set, L, u);
	const shown = run(unit, reps * L);
	const tokens = SETS[set];
	const label = (xs) => xs.join(" ");
	const rotations = new Set(unit.map((_, i) => label([...unit.slice(i), ...unit.slice(0, i)])));
	const swapLast = [...unit.slice(0, L - 1), tokens[(tokens.indexOf(unit[L - 1]) + 1) % 4]];
	const swapFirst = [tokens[(tokens.indexOf(unit[0]) + 1) % 4], ...unit.slice(1)];
	const candidates = {
		"stopped too soon": unit.slice(0, L - 1),
		"went on too long": shown.slice(0, L + 1),
		"changed the last one": swapLast,
		"changed the first one": swapFirst
	};
	const named = {};
	for (const [name, c] of Object.entries(candidates)) {
		const l = label(c);
		if (c.length > 0 && shown.every((t, i) => t === c[i % c.length]) || rotations.has(l)) continue;
		named[name] = l;
	}
	return tap$4(pick({
		parts: [...shown, "?"],
		spoken: `${shown.map(sp).join(", ")}. Which part repeats?`,
		fact: `${label(unit)} repeats`
	}, label(unit), named, {
		slot,
		salt
	}), "Which part repeats?");
});
var repFamilies$1 = [
	nextFamily("rep2:next", false),
	nextFamily("rep2:ahead", true),
	repUnit
];
var Y2_NUMBER_FAMILIES = Object.fromEntries([
	...add3Families,
	...tensFamilies,
	...n120Families,
	...cmpFamilies$1,
	...sayFamilies,
	...oddFamilies,
	...missFamilies$1,
	...storyFamilies$1,
	...repFamilies$1
].map((f) => [f.keys[0], f]));
var Y2_NUMBER_SKILL_KEYS = {
	"add-three": ["add32:pair10", "add32:small"],
	"add-tens-ones": [
		"tens2:add-tens",
		"tens2:sub-tens",
		"tens2:ones"
	],
	"numbers-120": [
		"num2:hundred-plus",
		"num2:parts",
		"num2:next"
	],
	"compare-120": [
		"cmp2:biggest",
		"cmp2:smallest",
		"cmp2:truefalse"
	],
	"say-numbers": ["say2:tap", "say2:hundred"],
	"odd-even-120": ["odd2:which", "odd2:tap-even"],
	"missing-20": [
		"miss2:add",
		"miss2:sub",
		"miss2:div"
	],
	"story-20": ["story2:one-step", "story2:two-step"],
	"repeat-pattern": [
		"rep2:next",
		"rep2:ahead",
		"rep2:unit"
	]
};
/** The two-step story gets 12 seconds. */
var Y2_NUMBER_SLOW_KEYS = ["story2:two-step"];
var Y2_NUMBER_LADDER = [
	{
		id: "add-three",
		label: "Adding three small numbers",
		tiny: "Add three numbers",
		stage: "place-value",
		after: "dbl-half-20",
		tags: ADD3_TAGS,
		year: 2
	},
	{
		id: "add-tens-ones",
		label: "Adding and taking away tens or ones, to 100",
		tiny: "Add tens or ones",
		stage: "place-value",
		after: "count-on",
		tags: TENS_TAGS$1,
		year: 2
	},
	{
		id: "numbers-120",
		label: "Numbers past 100",
		tiny: "Numbers past 100",
		stage: "place-value",
		after: "add-tens-ones",
		tags: N120_TAGS,
		year: 2
	},
	{
		id: "compare-120",
		label: "Bigger, smaller, true or false to 120",
		tiny: "Bigger or smaller",
		stage: "place-value",
		after: "numbers-120",
		tags: CMP_TAGS$2,
		year: 2
	},
	{
		id: "say-numbers",
		label: "Numbers that sound alike",
		tiny: "Sound-alike numbers",
		stage: "place-value",
		after: "compare-120",
		tags: SAY_TAGS,
		year: 2
	},
	{
		id: "odd-even-120",
		label: "Odd and even to 120",
		tiny: "Odd and even",
		stage: "place-value",
		after: "say-numbers",
		tags: ODD_TAGS,
		year: 2
	},
	{
		id: "missing-20",
		label: "Missing numbers to 20",
		tiny: "Missing numbers",
		stage: "algebra",
		after: "odd-even-120",
		tags: MISS_TAGS$1,
		year: 2
	},
	{
		id: "story-20",
		label: "Short story sums",
		tiny: "Story sums",
		stage: "algebra",
		after: "missing-20",
		tags: STORY_TAGS$1,
		year: 2
	},
	{
		id: "repeat-pattern",
		label: "Repeating patterns",
		tiny: "Repeating patterns",
		stage: "algebra",
		after: "story-20",
		tags: REP_TAGS$1,
		year: 2
	}
];
//#endregion
//#region shared/maths/skillPacks/y2Measure.ts
/**
* Year 2 ladder skills: Measure and money (docs/plans/ladder-y2/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
*
* Fluency only: one typed number or one tap of four in about 8 seconds, easy tidy numbers. Nothing is two-step, so
* Y2_MEASURE_SLOW_KEYS is empty.
*
* Types:
*   coins-notes     : coin2:most  coin2:same  note2:add  coin2:in-dollar
*   clock-quarters  : clk2:read  clk2:say
*   months-seasons  : mon2:after  mon2:before  mon2:nth  mon2:season
*   time-units-y2   : tim2:fact  tim2:longer
*/
var COIN_TAGS = ["MS.Y2.NUM.FM.P1", "MS.Y2.NUM.FM.P2"];
var CLOCK_TAGS$1 = ["MS.Y2.MEA.ME.P8"];
var MONTH_TAGS = [
	"MS.Y2.MEA.ME.P6",
	"MS.Y2.MEA.ME.P9",
	"MS.Y2.MEA.ME.P10"
];
var UNIT_TAGS$1 = ["MS.Y2.MEA.ME.P7"];
var plural$1 = (n, one, many) => n === 1 ? one : many;
/** A typed question: whole-number answer, wrong choices only from named slips (and never zero). */
function typed$2(base, named) {
	return withMistakes({
		...base,
		answer: tidy(base.answer)
	}, named, { ok: (n) => n > 0 });
}
/** A pick question with a prompt and (optionally) a picture. */
function tap$3(made, extra) {
	return made && {
		...made,
		...extra
	};
}
/** New Zealand coins (in cents) and notes (in dollars), smallest first. */
var COINS = [
	["10c", 10],
	["20c", 20],
	["50c", 50],
	["$1", 100],
	["$2", 200]
];
var NOTES = [
	["$5", 5],
	["$10", 10],
	["$20", 20],
	["$50", 50],
	["$100", 100]
];
var numberOf = (label) => Number(label.replace(/\D/g, ""));
/** "Which coin is worth the most?": four of the five coins (or notes). 50c looks bigger than $1 but is worth less. */
var most$1 = oneKey("coin2:most", "Which coin or note is worth the most", COIN_TAGS, 4, (_k, r) => [
	int(r, 0, 1),
	int(r, 0, 4),
	...rollPick(r)
], (_k, [kind, omit, slot, salt]) => {
	if (!isInt(kind, 0, 1) || !isInt(omit, 0, 4) || !goodPick(slot, salt)) return null;
	const set = (kind === 0 ? COINS : NOTES).filter((_, i) => i !== omit);
	const right = set[set.length - 1][0];
	const named = {};
	for (const [label] of set.slice(0, -1)) named[numberOf(label) > numberOf(right) ? `went by the bigger number, ${label}` : `picked ${label}`] = label;
	const what = kind === 0 ? "coin" : "note";
	return tap$3(pick({
		parts: [
			`The ${what} worth the most`,
			"is",
			"?"
		],
		spoken: `Which ${what} is worth the most?`,
		fact: `${right} is worth the most`
	}, right, named, {
		slot,
		salt
	}), { prompt: `Which ${what} is worth the most?` });
});
/** [what is said, cents or dollars (as shown), how many coins at most, is it dollars]. */
var SAME$1 = [
	[
		"10c",
		10,
		10,
		false
	],
	[
		"20c",
		20,
		5,
		false
	],
	[
		"50c",
		50,
		2,
		false
	],
	[
		"$1",
		1,
		5,
		true
	],
	[
		"$2",
		2,
		5,
		true
	]
];
/** "3 coins of 20c make ?c" and "3 coins of $2 make $?". */
var same$1 = oneKey("coin2:same", "Coins of the same kind (3 coins of 20c)", COIN_TAGS, 2, (_k, r) => {
	const c = int(r, 0, 4);
	return [c, int(r, 2, SAME$1[c][2])];
}, (_k, [c, n]) => {
	if (!isInt(c, 0, 4) || !isInt(n, 2, SAME$1[c]?.[2] ?? 0)) return null;
	const [coin, v, , dollars] = SAME$1[c];
	const a = v * n;
	const parts = dollars ? [
		`${n} coins of ${coin}`,
		"make",
		"$",
		"?"
	] : [
		`${n} coins of ${coin}`,
		"make",
		"?",
		"c"
	];
	const unit = dollars ? "dollars" : "cents";
	return typed$2({
		parts,
		spoken: `${n} coins of ${v} ${dollars ? plural$1(v, "dollar", "dollars") : "cents"} make how many ${unit}?`,
		answer: a
	}, {
		"added the number of coins to the coin": n + v,
		"one coin too many": v * (n + 1),
		"one coin too few": v * (n - 1),
		"gave the one coin": v,
		"gave the number of coins": n,
		"counted in tens": 10 * n,
		"left a zero off": a / 10
	});
});
/** Two or three notes: "$10 + $10 + $5 = $?". At most $100, and never just $5s (those are Year 4's whole dollars). */
var noteSum = (i, j, k) => NOTES[i][1] + NOTES[j][1] + (k === 0 ? 0 : NOTES[k - 1][1]);
var notesOk = (i, j, k) => isInt(i, 0, 3) && isInt(j, 0, i) && isInt(k, 0, 4) && (k === 0 || k - 1 <= j) && noteSum(i, j, k) <= 100 && i >= 1;
/** "$10 + $10 + $5 = $?": the notes, biggest first. */
var noteAdd = oneKey("note2:add", "Adding notes ($10 + $10 + $5)", COIN_TAGS, 3, (_k, r) => {
	for (;;) {
		const [i, j, k] = [
			int(r, 1, 3),
			int(r, 0, 3),
			int(r, 0, 4)
		];
		if (notesOk(i, j, k)) return [
			i,
			j,
			k
		];
	}
}, (_k, [i, j, k]) => {
	if (!notesOk(i, j, k)) return null;
	const values = [
		NOTES[i][1],
		NOTES[j][1],
		...k === 0 ? [] : [NOTES[k - 1][1]]
	];
	const total = values.reduce((a, b) => a + b, 0);
	const parts = [];
	values.forEach((v, n) => parts.push(...n === 0 ? [`$${v}`] : ["+", `$${v}`]));
	parts.push("=", "$", "?");
	const last = values[values.length - 1];
	return typed$2({
		parts,
		spoken: `${values.map((v) => `${v} dollars`).join(" plus ")} equals how many dollars?`,
		answer: total
	}, {
		"left the last note out": total - last,
		"left the first note out": total - values[0],
		"five dollars too many": total + 5,
		"five dollars too few": total - 5,
		"ten dollars too many": total + 10,
		"ten dollars too few": total - 10,
		"counted every note as ten": 10 * values.length,
		"counted the notes": values.length
	});
});
/** [coin in cents, the amount in dollars]. */
var FIT = [
	[10, 1],
	[20, 1],
	[50, 1],
	[50, 2],
	[100, 2]
];
var showCoin = (c) => c >= 100 ? `$${c / 100}` : `${c}c`;
/** "$1 = ? coins of 10c". */
var inDollar = oneKey("coin2:in-dollar", "How many coins make a dollar ($1 = ? coins of 10c)", COIN_TAGS, 1, (_k, r) => [int(r, 0, 4)], (_k, [f]) => {
	if (!isInt(f, 0, 4)) return null;
	const [c, d] = FIT[f];
	const a = 100 * d / c;
	return typed$2({
		parts: [
			`$${d}`,
			"=",
			"?",
			`coins of ${showCoin(c)}`
		],
		spoken: `${d} ${plural$1(d, "dollar", "dollars")} equals how many coins of ${c >= 100 ? `${c / 100} dollar` : `${c} cents`}?`,
		answer: a
	}, {
		"gave the coin": c >= 100 ? c / 100 : c,
		"gave the cents in the dollars": 100 * d,
		"one coin too many": a + 1,
		"one coin too few": a - 1,
		"doubled it": 2 * a,
		"gave the dollars": d,
		"halved it": a / 2
	});
});
var wrap12$2 = (h) => (h - 1 + 12) % 12 + 1;
var CLOCK_PROMPT$1 = "What time does the clock show?";
/** "Short hand between 3 and 4, long hand on the 6: ?" with the clock: half past 3. */
var read$1 = oneKey("clk2:read", "Read half past and quarter past on a clock", CLOCK_TAGS$1, 4, (_k, r) => [
	int(r, 1, 12),
	int(r, 0, 1),
	...rollPick(r)
], (_k, [h, q, slot, salt]) => {
	if (!isInt(h, 1, 12) || !isInt(q, 0, 1) || !goodPick(slot, salt)) return null;
	const next = wrap12$2(h + 1);
	const before = wrap12$2(h - 1);
	const say = q === 0 ? "half past" : "quarter past";
	const right = `${say} ${h}`;
	const named = {
		"read the hour as the next one": `${say} ${next}`,
		"read the hour as the one before": `${say} ${before}`,
		[q === 0 ? "used quarter past for half past" : "used half past for quarter past"]: `${q === 0 ? "quarter" : "half"} past ${h}`,
		"forgot the long hand": `${h} o'clock`
	};
	if (h !== (q === 0 ? 6 : 3)) named["read the long hand number as the hour"] = `${say} ${q === 0 ? 6 : 3}`;
	return tap$3(pick({
		parts: [
			q === 0 ? `Short hand between ${h} and ${next},` : `Short hand just past ${h},`,
			`long hand on the ${q === 0 ? 6 : 3}:`,
			"?"
		],
		spoken: `${q === 0 ? `The short hand is between ${h} and ${next}.` : `The short hand is just past ${h}.`} The long hand is on the ${q === 0 ? 6 : 3}. What time does the clock show?`,
		fact: `The clock shows ${right}`
	}, right, named, {
		slot,
		salt
	}), {
		prompt: CLOCK_PROMPT$1,
		figure: {
			kind: "clock",
			hour: h,
			minute: q === 0 ? 30 : 15
		}
	});
});
/** "Half past 4 is 4:?" and "Quarter past 7 is 7:?". */
var say = oneKey("clk2:say", "Half past and quarter past in numbers (half past 4 is 4:?)", CLOCK_TAGS$1, 2, (_k, r) => [int(r, 0, 1), int(r, 1, 12)], (_k, [q, h]) => {
	if (!isInt(q, 0, 1) || !isInt(h, 1, 12)) return null;
	const words = q === 0 ? "Half past" : "Quarter past";
	const named = q === 0 ? {
		"used quarter past": 15,
		"used quarter to": 45,
		"said half is 50": 50,
		"wrote the hour as the minutes": h,
		"said half is 25": 25
	} : {
		"used half past": 30,
		"used quarter to": 45,
		"said a quarter is 25": 25,
		"wrote the hour as the minutes": h,
		"said a quarter is 5": 5
	};
	return typed$2({
		parts: [
			`${words} ${h}`,
			"is",
			`${h}:`,
			"?"
		],
		prompt: "On a digital clock",
		spoken: `${words} ${h} is ${h} and how many minutes?`,
		answer: q === 0 ? 30 : 15
	}, named);
});
var MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
var month = (i) => MONTHS[(i % 12 + 12) % 12];
var ORDINAL = [
	"1st",
	"2nd",
	"3rd",
	"4th",
	"5th",
	"6th",
	"7th",
	"8th",
	"9th",
	"10th",
	"11th",
	"12th"
];
/** "The month after March is ?" (m is 0 to 11). */
var after = oneKey("mon2:after", "The month after (after March)", MONTH_TAGS, 3, (_k, r) => [int(r, 0, 11), ...rollPick(r)], (_k, [m, slot, salt]) => {
	if (!isInt(m, 0, 11) || !goodPick(slot, salt)) return null;
	const right = month(m + 1);
	return tap$3(pick({
		parts: [
			`The month after ${month(m)}`,
			"is",
			"?"
		],
		spoken: `The month after ${month(m)} is which month?`,
		fact: `The month after ${month(m)} is ${right}`
	}, right, {
		"gave the same month": month(m),
		"went back a month": month(m - 1),
		"skipped a month": month(m + 2),
		"went back two months": month(m - 2)
	}, {
		slot,
		salt
	}), { prompt: "Which month comes next?" });
});
/** "The month before March is ?". */
var before = oneKey("mon2:before", "The month before (before March)", MONTH_TAGS, 3, (_k, r) => [int(r, 0, 11), ...rollPick(r)], (_k, [m, slot, salt]) => {
	if (!isInt(m, 0, 11) || !goodPick(slot, salt)) return null;
	const right = month(m - 1);
	return tap$3(pick({
		parts: [
			`The month before ${month(m)}`,
			"is",
			"?"
		],
		spoken: `The month before ${month(m)} is which month?`,
		fact: `The month before ${month(m)} is ${right}`
	}, right, {
		"gave the same month": month(m),
		"went on a month": month(m + 1),
		"skipped a month": month(m - 2),
		"went on two months": month(m + 2)
	}, {
		slot,
		salt
	}), { prompt: "Which month comes just before?" });
});
/** "The 5th month is ?" (n is 1 to 12). */
var nth = oneKey("mon2:nth", "Which month is the 5th", MONTH_TAGS, 3, (_k, r) => [int(r, 1, 12), ...rollPick(r)], (_k, [n, slot, salt]) => {
	if (!isInt(n, 1, 12) || !goodPick(slot, salt)) return null;
	const right = MONTHS[n - 1];
	const named = {};
	if (n > 1) named["counted one too few"] = MONTHS[n - 2];
	if (n < 12) named["counted one too many"] = MONTHS[n];
	if (n > 2) named["counted two too few"] = MONTHS[n - 3];
	if (n < 11) named["counted two too many"] = MONTHS[n + 1];
	named["counted from December"] = MONTHS[12 - n];
	return tap$3(pick({
		parts: [
			`The ${ORDINAL[n - 1]} month`,
			"is",
			"?"
		],
		spoken: `The ${ORDINAL[n - 1]} month of the year is which month?`,
		fact: `The ${ORDINAL[n - 1]} month is ${right}`
	}, right, named, {
		slot,
		salt
	}), { prompt: "Count the months from January." });
});
var SEASONS = [
	"Summer",
	"Autumn",
	"Winter",
	"Spring"
];
/** New Zealand: Summer is Dec, Jan, Feb; Autumn Mar, Apr, May; Winter Jun, Jul, Aug; Spring Sep, Oct, Nov. */
var SEASON_OF = [
	"Summer",
	"Summer",
	"Autumn",
	"Autumn",
	"Autumn",
	"Winter",
	"Winter",
	"Winter",
	"Spring",
	"Spring",
	"Spring",
	"Summer"
];
/** "July is in ?": winter in New Zealand. */
var season = oneKey("mon2:season", "The New Zealand season of a month (July)", MONTH_TAGS, 3, (_k, r) => [int(r, 0, 11), ...rollPick(r)], (_k, [m, slot, salt]) => {
	if (!isInt(m, 0, 11) || !goodPick(slot, salt)) return null;
	const right = SEASON_OF[m];
	const i = SEASONS.indexOf(right);
	const named = {
		"used the Northern Hemisphere season": SEASONS[(i + 2) % 4],
		"picked the season before": SEASONS[(i + 3) % 4],
		"picked the season after": SEASONS[(i + 1) % 4]
	};
	return tap$3(pick({
		parts: [`${month(m)} is in`, "?"],
		spoken: `${month(m)} is in which season in New Zealand?`,
		fact: `${right} is the season for ${month(m)} in New Zealand`
	}, right, named, {
		slot,
		salt
	}), { prompt: "Which season is it in New Zealand?" });
});
/** [what is shown, the unit, the answer, mistakes]. */
var FACTS = [
	[
		"1 year",
		"months",
		12,
		{
			"used the 4 seasons": 4,
			"used 10": 10,
			"used the days in a week": 7,
			"used the weeks in a year": 52,
			"one too many": 13,
			"one too few": 11,
			"used 24": 24
		}
	],
	[
		"1 hour",
		"minutes",
		60,
		{
			"used 100": 100,
			"used 30": 30,
			"used 12": 12,
			"used the hours in a day": 24,
			"used 50": 50,
			"used 10": 10
		}
	],
	[
		"1 day",
		"hours",
		24,
		{
			"used the hours on a clock": 12,
			"used the minutes in an hour": 60,
			"used 10": 10,
			"used 100": 100,
			"one too many": 25,
			"used the days in a week": 7
		}
	],
	[
		"half an hour",
		"minutes",
		30,
		{
			"gave the whole hour": 60,
			"used a quarter hour": 15,
			"used 50": 50,
			"used 25": 25,
			"used 20": 20,
			"used 12": 12
		}
	]
];
/** "1 year has ? months". */
var fact = oneKey("tim2:fact", "Months in a year, minutes in an hour, hours in a day", UNIT_TAGS$1, 1, (_k, r) => [int(r, 0, 3)], (_k, [f]) => {
	if (!isInt(f, 0, 3)) return null;
	const [what, unit, a, named] = FACTS[f];
	return typed$2({
		parts: [
			what,
			"has",
			"?",
			unit
		],
		spoken: `${what} has how many ${unit}?`,
		answer: a
	}, named);
});
/** [big unit, small unit, how many small make one big, counts of the small unit shorter than one big, counts longer than one big]. */
var UNITS$1 = [
	[
		"week",
		"day",
		7,
		[
			2,
			3,
			4,
			5,
			6
		],
		[
			8,
			9,
			10
		]
	],
	[
		"hour",
		"minute",
		60,
		[
			10,
			20,
			30,
			40,
			50
		],
		[
			90,
			100,
			120
		]
	],
	[
		"year",
		"month",
		12,
		[
			3,
			4,
			6,
			8,
			10
		],
		[
			14,
			15,
			18
		]
	]
];
/** The 10 ways to choose 3 of 5. */
var THREES = [
	[
		0,
		1,
		2
	],
	[
		0,
		1,
		3
	],
	[
		0,
		1,
		4
	],
	[
		0,
		2,
		3
	],
	[
		0,
		2,
		4
	],
	[
		0,
		3,
		4
	],
	[
		1,
		2,
		3
	],
	[
		1,
		2,
		4
	],
	[
		1,
		3,
		4
	],
	[
		2,
		3,
		4
	]
];
var amount = (n, unit) => `${n} ${plural$1(n, unit, `${unit}s`)}`;
var Y2_MEASURE_FAMILIES = {
	"coin2:most": most$1,
	"coin2:same": same$1,
	"note2:add": noteAdd,
	"coin2:in-dollar": inDollar,
	"clk2:read": read$1,
	"clk2:say": say,
	"mon2:after": after,
	"mon2:before": before,
	"mon2:nth": nth,
	"mon2:season": season,
	"tim2:fact": fact,
	"tim2:longer": oneKey("tim2:longer", "Which is longer (1 week or 5 days)", UNIT_TAGS$1, 6, (_k, r) => [
		int(r, 0, 2),
		int(r, 0, 1),
		int(r, 0, 2),
		int(r, 0, 9),
		...rollPick(r)
	], (_k, [u, d, x, c, slot, salt]) => {
		if (!isInt(u, 0, 2) || !isInt(d, 0, 1) || !isInt(x, 0, 2) || !isInt(c, 0, 9) || !goodPick(slot, salt)) return null;
		const [big, small, , shorter, longerThan] = UNITS$1[u];
		const counts = THREES[c].map((i) => shorter[i]);
		const wrongs = counts.map((n) => amount(n, small));
		const named = {};
		if (d === 0) {
			wrongs.forEach((label, i) => {
				named[i === counts.length - 1 ? `went by the biggest number, ${label}` : `picked ${label}, which is shorter`] = label;
			});
			const right = `1 ${big}`;
			return tap$3(pick({
				parts: [
					"The longest time",
					"is",
					"?"
				],
				spoken: "Which is the longest time?",
				fact: `${right} is the longest time`
			}, right, named, {
				slot,
				salt
			}), { prompt: "Which is the longest time?" });
		}
		wrongs.forEach((label) => {
			named[`picked ${label}, which is shorter`] = label;
		});
		const right = amount(longerThan[x], small);
		return tap$3(pick({
			parts: [
				`Longer than 1 ${big}`,
				"is",
				"?"
			],
			spoken: `Which is longer than 1 ${big}?`,
			fact: `${right} is longer than 1 ${big}`
		}, right, named, {
			slot,
			salt
		}), { prompt: `Which is longer than 1 ${big}?` });
	})
};
var Y2_MEASURE_SKILL_KEYS = {
	"coins-notes": [
		"coin2:most",
		"coin2:same",
		"note2:add",
		"coin2:in-dollar"
	],
	"clock-quarters": ["clk2:read", "clk2:say"],
	"months-seasons": [
		"mon2:after",
		"mon2:before",
		"mon2:nth",
		"mon2:season"
	],
	"time-units-y2": ["tim2:fact", "tim2:longer"]
};
/** Every type is one step: none needs the longer 12 seconds. */
var Y2_MEASURE_SLOW_KEYS = [];
var Y2_MEASURE_LADDER = [
	{
		id: "coins-notes",
		label: "New Zealand coins and notes",
		tiny: "Coins and notes",
		stage: "place-value",
		after: "repeat-pattern",
		tags: COIN_TAGS,
		year: 2
	},
	{
		id: "clock-quarters",
		label: "Half past and quarter past",
		tiny: "Half, quarter past",
		stage: "measurement-geometry",
		after: "coins-notes",
		tags: CLOCK_TAGS$1,
		year: 2
	},
	{
		id: "months-seasons",
		label: "Months and seasons",
		tiny: "Months and seasons",
		stage: "measurement-geometry",
		after: "clock-quarters",
		tags: MONTH_TAGS,
		year: 2
	},
	{
		id: "time-units-y2",
		label: "Months, days, hours and minutes",
		tiny: "Time units",
		stage: "measurement-geometry",
		after: "months-seasons",
		tags: UNIT_TAGS$1,
		year: 2
	}
];
//#endregion
//#region shared/maths/skillPacks/y2Fraction.ts
/**
* Year 2 ladder skills: Fraction card (docs/plans/ladder-y2/PLAN.md, James's picks 4 Dec 2026). Built the way
* docs/plans/ladder-7-8/BUILD-SPEC.md says. Year 2 children, aged 6-7: halves, thirds and quarters only, one tap or one
* typed number, nothing to work out at length.
*
* Types:
*   name-fractions         fname2:shape  fname2:left  fname2:word
*   fraction-compare-small fcmp2:unit  fcmp2:same  fcmp2:half
*   half-quarter-of        fof2:half  fof2:quarter  fof2:third  fof2:whole
*   shape-names-y2         shape2:flat  shape2:solid
*
* Every "tap" question has exactly four choices (the test's rule), so "which is bigger: ½ or ¼?" is asked as "which is the
* biggest of these four?" and "½ or 2/4?" as "½ is the same as ?". There is no "a set of counters" type: no figure or picture
* kind draws a set without the question's own words saying how many are shaded.
*/
var NAME_TAGS = ["MS.Y2.NUM.RN.P1", "MS.Y2.NUM.RN.P2"];
var CMP_TAGS$1 = ["MS.Y2.NUM.RN.P2", "MS.Y2.NUM.RN.P3"];
var OF_TAGS$1 = ["MS.Y2.NUM.RN.P4", "MS.Y2.NUM.RN.P5"];
var SHAPE_TAGS = ["MS.Y2.GEO.SH.P1"];
/** A pick question with a prompt and (optionally) a picture. */
function tap$2(made, extra) {
	return made && {
		...made,
		...extra
	};
}
/** Fractions a Year 2 choice may show: halves, thirds, quarters, and the whole ("2/2") as a slip. */
var SMALL = /* @__PURE__ */ new Set([
	"1/2",
	"1/3",
	"2/3",
	"1/4",
	"2/4",
	"3/4",
	"2/2",
	"3/3",
	"4/4"
]);
var BOTTOMS$1 = [
	2,
	3,
	4
];
var WORD_NAMES = {
	"1/2": "one half",
	"1/3": "one third",
	"2/3": "two thirds",
	"1/4": "one quarter",
	"2/4": "two quarters",
	"3/4": "three quarters"
};
/** The slips behind the wrong choices for "t of n equal parts" (t is the number of parts the answer counts). */
function slips(n, t) {
	const named = {};
	const add = (reason, top, bottom) => {
		if (top < 1 || bottom < 1) return;
		const label = frac(top, bottom);
		if (SMALL.has(label)) named[reason] = label;
	};
	add("counted the parts that are left over", n - t, n);
	add("forgot how many parts there are to count (just 1 on top)", 1, n);
	add("used the parts counted as the bottom number", 1, t);
	add("compared the parts counted with the parts left over", t, n - t);
	for (const m of BOTTOMS$1) if (m !== n) add(`thought the whole was cut into ${m} parts, not ${n}`, t, m);
	add("counted one part too many", t + 1, n);
	add("counted one part too few", t - 1, n);
	add("put the number of parts on the top as well", n, n);
	return named;
}
var nameOk = (n, t, slot, salt) => BOTTOMS$1.includes(n) && isInt(t, 1, n - 1) && goodPick(slot, salt);
var rollName = (r) => {
	const n = pickOne(r, BOTTOMS$1);
	return [
		n,
		int(r, 1, n - 1),
		...rollPick(r)
	];
};
var nameShape = oneKey("fname2:shape", "Name the shaded part of a circle (3 of 4 parts: 3/4)", NAME_TAGS, 4, (_k, r) => rollName(r), (_k, [n, k, slot, salt]) => {
	if (!nameOk(n, k, slot, salt)) return null;
	const right = frac(k, n);
	return tap$2(pick({
		parts: [
			"Fraction shaded",
			"=",
			"?"
		],
		spoken: "What fraction of the circle is shaded?",
		fact: `${right} of the circle is shaded`
	}, right, slips(n, k), {
		slot,
		salt
	}), {
		prompt: "What fraction of the circle is shaded?",
		figure: {
			kind: "spinner",
			parts: n,
			shaded: k
		}
	});
});
var nameLeft = oneKey("fname2:left", "Name the part of a circle that is not shaded (1 of 4 shaded: 3/4)", NAME_TAGS, 4, (_k, r) => rollName(r), (_k, [n, k, slot, salt]) => {
	if (!nameOk(n, k, slot, salt)) return null;
	const right = frac(n - k, n);
	return tap$2(pick({
		parts: [
			"Fraction not shaded",
			"=",
			"?"
		],
		spoken: "What fraction of the circle is not shaded?",
		fact: `${right} of the circle is not shaded`
	}, right, slips(n, n - k), {
		slot,
		salt
	}), {
		prompt: "What fraction of the circle is not shaded?",
		figure: {
			kind: "spinner",
			parts: n,
			shaded: k
		}
	});
});
var nameWord = oneKey("fname2:word", "Tap the fraction for its name (three quarters: 3/4)", NAME_TAGS, 4, (_k, r) => rollName(r), (_k, [n, t, slot, salt]) => {
	if (!nameOk(n, t, slot, salt)) return null;
	const right = frac(t, n);
	const word = WORD_NAMES[right];
	return tap$2(pick({
		parts: [
			word,
			"=",
			"?"
		],
		spoken: `${word}. Which fraction is it?`,
		fact: `${word} is ${right}`
	}, right, slips(n, t), {
		slot,
		salt
	}), { prompt: "Which fraction is it?" });
});
/** The five fractions asked about, smallest first: [top, bottom]. */
var POOL = [
	[1, 4],
	[1, 3],
	[1, 2],
	[2, 3],
	[3, 4]
];
var value = (i) => POOL[i][0] / POOL[i][1];
/** The four of the five that are shown, and the slip for each wrong one. */
var unit = oneKey("fcmp2:unit", "Biggest or smallest of four fractions (1/2, 1/3, 1/4, 3/4)", CMP_TAGS$1, 4, (_k, r) => {
	for (;;) {
		const params = [
			int(r, 0, 4),
			int(r, 0, 1),
			...rollPick(r)
		];
		if (unitOk$1(params[0], params[1])) return params;
	}
}, (_k, [out, small, slot, salt]) => {
	if (!unitOk$1(out, small) || !goodPick(slot, salt)) return null;
	const shown = [
		0,
		1,
		2,
		3,
		4
	].filter((i) => i !== out);
	const ranked = [...shown].sort((a, b) => value(a) - value(b));
	const target = small === 1 ? ranked[0] : ranked[3];
	const opposite = small === 1 ? ranked[3] : ranked[0];
	const label = (i) => frac(POOL[i][0], POOL[i][1]);
	const word = small === 1 ? "smallest" : "biggest";
	const named = {};
	for (const i of shown) {
		if (i === target) continue;
		const bigBottom = small === 1 ? POOL[i][1] < POOL[target][1] : POOL[i][1] > POOL[target][1];
		const why = i === opposite ? `picked the ${small === 1 ? "biggest" : "smallest"} instead (${label(i)})` : bigBottom ? `thought a ${small === 1 ? "smaller" : "bigger"} bottom number makes the ${word} fraction (${label(i)})` : `only looked at the top number of ${label(i)}`;
		named[why] = label(i);
	}
	return tap$2(pick({
		parts: [
			small === 1 ? "Smallest" : "Biggest",
			"=",
			"?"
		],
		spoken: `Which of these fractions is the ${word}?`,
		fact: `${label(target)} is the ${word}`
	}, label(target), named, {
		slot,
		salt
	}), { prompt: `Which fraction is the ${word}?` });
});
/** One of the five is left out; asking for the biggest never has both 2/3 and 3/4 (too close for Year 2). */
function unitOk$1(out, small) {
	return isInt(out, 0, 4) && isInt(small, 0, 1) && (small === 1 || out === 3 || out === 4);
}
var SAME = {
	0: {
		ask: "1/2",
		right: "2/4",
		named: {
			"matched the top number only": "1/4",
			"matched the bottom number only": "3/4",
			"matched the 2 on the top": "2/3",
			"thought a third is the same as a half": "1/3"
		}
	},
	1: {
		ask: "2/4",
		right: "1/2",
		named: {
			"matched the bottom number only": "3/4",
			"matched the top number only": "2/3",
			"saw the 4 and took a quarter": "1/4",
			"thought a third is the same as a half": "1/3"
		}
	}
};
var same = oneKey("fcmp2:same", "Which fraction is the same as a half (1/2 is the same as 2/4)", CMP_TAGS$1, 3, (_k, r) => [int(r, 0, 1), ...rollPick(r)], (_k, [dir, slot, salt]) => {
	if (!isInt(dir, 0, 1) || !goodPick(slot, salt)) return null;
	const { ask, right, named } = SAME[dir];
	return tap$2(pick({
		parts: [
			ask,
			"is the same as",
			"?"
		],
		spoken: `${dir === 0 ? "1 half" : "2 quarters"} is the same as which fraction?`,
		fact: `${ask} is the same as ${right}`
	}, right, named, {
		slot,
		salt
	}), { prompt: "Which fraction is the same?" });
});
var HALF = {
	more: {
		rights: ["2/3", "3/4"],
		named: {
			"thought a bigger bottom number is more (1/4)": "1/4",
			"thought a bigger bottom number is more (1/3)": "1/3",
			"a half is the same, not more (2/4)": "2/4"
		}
	},
	less: {
		rights: ["1/3", "1/4"],
		named: {
			"went by the top number (2/3)": "2/3",
			"went by the top number (3/4)": "3/4",
			"a half is the same, not less (2/4)": "2/4"
		}
	}
};
var half$1 = oneKey("fcmp2:half", "More or less than a half (3/4 is more than 1/2)", CMP_TAGS$1, 4, (_k, r) => [
	int(r, 0, 1),
	int(r, 0, 1),
	...rollPick(r)
], (_k, [less, which, slot, salt]) => {
	if (!isInt(less, 0, 1) || !isInt(which, 0, 1) || !goodPick(slot, salt)) return null;
	const set = less === 1 ? HALF.less : HALF.more;
	const right = set.rights[which];
	const word = less === 1 ? "less" : "more";
	return tap$2(pick({
		parts: [
			`Which is ${word} than`,
			"1/2",
			"?"
		],
		spoken: `Which fraction is ${word} than one half?`,
		fact: `${right} is ${word} than 1/2`
	}, right, set.named, {
		slot,
		salt
	}), { prompt: `Which fraction is ${word} than a half?` });
});
var HALF_OF = [
	2,
	4,
	6,
	8,
	10,
	12,
	14,
	16,
	18,
	20
];
var QUARTER_OF = [
	4,
	8,
	12,
	16,
	20
];
var THIRD_OF = [
	3,
	6,
	9,
	12,
	15,
	18
];
function groupFamily$1(key, label, name, bottom, totals, word) {
	return oneKey(key, label, OF_TAGS$1, 1, (_k, r) => [pickOne(r, totals)], (_k, [total]) => {
		if (!totals.includes(total)) return null;
		const a = total / bottom;
		const named = {
			"gave the whole group": total,
			"took away the number of groups": total - bottom,
			"one too many": a + 1,
			"one too few": a - 1,
			"times, not share": total * bottom
		};
		if (bottom === 4) named["found a half, not a quarter"] = total / 2;
		if (bottom === 3) named["found a half, not a third"] = total / 2;
		if (bottom === 2) named["found a quarter, not a half"] = total / 4;
		return withMistakes({
			parts: [
				`${name} of ${total}`,
				"=",
				"?"
			],
			spoken: `${word} of ${total} equals what?`,
			answer: a,
			fact: `${name} of ${total} is ${a}`
		}, named, { ok: (n) => n > 0 });
	});
}
var ofHalf = groupFamily$1("fof2:half", "Half of an even number to 20 (half of 12)", "Half", 2, HALF_OF, "Half");
var ofQuarter = groupFamily$1("fof2:quarter", "A quarter of 4, 8, 12, 16 or 20 (a quarter of 12)", "A quarter", 4, QUARTER_OF, "A quarter");
var ofThird = groupFamily$1("fof2:third", "A third of 3 to 18 (a third of 9)", "A third", 3, THIRD_OF, "A third");
var PART_WORDS$1 = {
	2: "half",
	3: "third",
	4: "quarter"
};
var wholeOk = (b, v) => BOTTOMS$1.includes(b) && isInt(v, 1, 20) && b * v <= 20 && (b !== 3 || b * v <= 18);
var ofWhole = oneKey("fof2:whole", "The whole from a half, third or quarter (half is 5, the whole is 10)", OF_TAGS$1, 2, (_k, r) => {
	for (;;) {
		const b = pickOne(r, BOTTOMS$1);
		const v = int(r, 1, Math.floor(20 / b));
		if (wholeOk(b, v)) return [b, v];
	}
}, (_k, [b, v]) => {
	if (!wholeOk(b, v)) return null;
	const w = b * v;
	const word = PART_WORDS$1[b];
	const a = b === 4 ? "A quarter" : `A ${word}`;
	return withMistakes({
		parts: [
			`${a} is ${v}`,
			"so the whole is",
			"?"
		],
		prompt: "What is the whole?",
		spoken: `${a} is ${v}. What is the whole?`,
		answer: w,
		fact: `${a} is ${v}, so the whole is ${w}`
	}, {
		"added the number of parts": v + b,
		"gave the part": v,
		"one group too many": w + v,
		"one group too few": w - v,
		"doubled it": v * 2,
		"one too many": w + 1,
		"one too few": w - 1,
		"used one more part": v * (b + 1)
	}, { ok: (n) => n > 0 });
});
/** [name, picture, [wrong name, why]...]: the neighbours a 6-year-old mixes it up with. */
var FLAT$1 = [
	{
		name: "pentagon",
		figure: {
			kind: "shape",
			name: "pentagon"
		},
		slips: [
			["hexagon", "counted one side too many"],
			["octagon", "mixed up pentagon with octagon"],
			["square", "thought it had four sides"],
			["triangle", "thought it had three sides"]
		]
	},
	{
		name: "hexagon",
		figure: {
			kind: "shape",
			name: "hexagon"
		},
		slips: [
			["pentagon", "counted one side too few"],
			["octagon", "counted two sides too many"],
			["square", "thought it had four sides"],
			["circle", "thought it was round"]
		]
	},
	{
		name: "octagon",
		figure: {
			kind: "shape",
			name: "octagon"
		},
		slips: [
			["hexagon", "counted two sides too few"],
			["pentagon", "mixed up octagon with pentagon"],
			["circle", "thought it was round"],
			["square", "thought it had four sides"]
		]
	},
	{
		name: "oval",
		figure: {
			kind: "shape",
			name: "oval"
		},
		slips: [
			["circle", "thought it was a circle"],
			["semicircle", "thought it was half a circle"],
			["rectangle", "thought a long shape is a rectangle"],
			["square", "thought it was a square"]
		]
	},
	{
		name: "semicircle",
		figure: {
			kind: "shape",
			name: "semicircle"
		},
		slips: [
			["circle", "thought it was a whole circle"],
			["oval", "thought a curved shape is an oval"],
			["triangle", "thought a flat bottom with a curve is a triangle"],
			["rectangle", "thought a flat bottom is a rectangle"]
		]
	}
];
var SOLID = [
	{
		name: "cone",
		figure: {
			kind: "solid",
			name: "cone"
		},
		slips: [
			["square-based pyramid", "thought any pointed top is a pyramid"],
			["cylinder", "thought a round flat face is a cylinder"],
			["sphere", "thought round means sphere"],
			["triangle", "named a flat shape, not a solid"]
		]
	},
	{
		name: "square-based pyramid",
		figure: {
			kind: "solid",
			name: "pyramid"
		},
		slips: [
			["cone", "thought any pointed top is a cone"],
			["cuboid", "thought a square bottom is a cuboid"],
			["cube", "thought a square bottom is a cube"],
			["triangle", "named a flat shape, not a solid"]
		]
	},
	{
		name: "cylinder",
		figure: {
			kind: "solid",
			name: "cylinder"
		},
		slips: [
			["cone", "thought a round flat face is a cone"],
			["sphere", "thought round means sphere"],
			["cuboid", "thought a tall shape is a cuboid"],
			["circle", "named a flat shape, not a solid"]
		]
	},
	{
		name: "cuboid",
		figure: {
			kind: "solid",
			name: "cuboid"
		},
		slips: [
			["cube", "thought a box is a cube"],
			["square-based pyramid", "mixed up cuboid with pyramid"],
			["cylinder", "thought a tall shape is a cylinder"],
			["rectangle", "named a flat shape, not a solid"]
		]
	}
];
function shapeFamily(key, label, list) {
	return oneKey(key, label, SHAPE_TAGS, 3, (_k, r) => [int(r, 0, list.length - 1), ...rollPick(r)], (_k, [i, slot, salt]) => {
		if (!isInt(i, 0, list.length - 1) || !goodPick(slot, salt)) return null;
		const s = list[i];
		const named = {};
		for (const [wrong, why] of s.slips) named[why] = wrong;
		return tap$2(pick({
			parts: ["This shape is called", "?"],
			spoken: "What is this shape called?",
			fact: `The shape is called ${s.name}`
		}, s.name, named, {
			slot,
			salt
		}), {
			prompt: "Tap its name.",
			figure: s.figure
		});
	});
}
var shapeFlat = shapeFamily("shape2:flat", "Name a flat shape from its picture (hexagon, oval)", FLAT$1);
var shapeSolid = shapeFamily("shape2:solid", "Name a solid shape from its picture (cone, cylinder)", SOLID);
var Y2_FRACTION_FAMILIES = Object.fromEntries([
	nameShape,
	nameLeft,
	nameWord,
	unit,
	same,
	half$1,
	ofHalf,
	ofQuarter,
	ofThird,
	ofWhole,
	shapeFlat,
	shapeSolid
].map((f) => [f.keys[0], f]));
var Y2_FRACTION_SKILL_KEYS = {
	"name-fractions": [
		"fname2:shape",
		"fname2:word",
		"fname2:left"
	],
	"fraction-compare-small": [
		"fcmp2:unit",
		"fcmp2:same",
		"fcmp2:half"
	],
	"half-quarter-of": [
		"fof2:half",
		"fof2:quarter",
		"fof2:third",
		"fof2:whole"
	],
	"shape-names-y2": ["shape2:flat", "shape2:solid"]
};
/** None of these is two-step: each is one fact or one tap. */
var Y2_FRACTION_SLOW_KEYS = [];
var Y2_FRACTION_LADDER = [
	{
		id: "name-fractions",
		label: "Halves, thirds and quarters from a picture",
		tiny: "Name fractions",
		stage: "fractions-decimals-percentages",
		after: "time-units-y2",
		tags: NAME_TAGS,
		year: 2
	},
	{
		id: "fraction-compare-small",
		label: "Which is bigger: halves, thirds, quarters",
		tiny: "Bigger fraction",
		stage: "fractions-decimals-percentages",
		after: "name-fractions",
		tags: CMP_TAGS$1,
		year: 2
	},
	{
		id: "half-quarter-of",
		label: "A half, third or quarter of a small group",
		tiny: "Half or quarter of",
		stage: "fractions-decimals-percentages",
		after: "fraction-compare-small",
		tags: OF_TAGS$1,
		year: 2
	},
	{
		id: "shape-names-y2",
		label: "Naming shapes",
		tiny: "Name shapes",
		stage: "measurement-geometry",
		after: "half-quarter-of",
		tags: SHAPE_TAGS,
		year: 2
	}
];
//#endregion
//#region shared/maths/skillPacks/y3Measure.ts
/**
* Year 3 ladder skills: fractions, time and measure (docs/plans/ladder-y3/PLAN.md, James's picks 4 Dec 2026, batch 2).
* Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says: one tap or one typed number, small tidy numbers.
*
* Types:
*   fraction-names       fn3:shaded  fn3:unshaded  fn3:whole
*   count-fractions      cf3:on  cf3:back
*   fraction-half-whole  hw3:half  hw3:whole  hw3:bottom
*   time-facts           tf3:short  tf3:long
*   units-y3             un3:length  un3:mass  un3:capacity
*   area-squares         ar3:count
*/
var plain$3 = (n) => String(n);
var PART_WORDS = {
	2: "halves",
	3: "thirds",
	4: "quarters",
	5: "fifths",
	6: "sixths",
	8: "eighths",
	10: "tenths",
	12: "twelfths"
};
var BOTTOMS = [
	2,
	3,
	4,
	5,
	6,
	8,
	10
];
var FN_TAGS = ["MS.Y3.NUM.RN.P1", "MS.Y3.NUM.RN.K2"];
var goodShaded = (d, n) => BOTTOMS.includes(d) && isInt(n, 1, d - 1);
function shadedFamily(key, unshaded) {
	return oneKey(key, unshaded ? "The fraction not shaded (3 of 8 shaded: 5/8 not shaded)" : "The fraction shaded (3 of 8 parts: 3/8)", FN_TAGS, 4, (_k, r) => {
		const d = BOTTOMS[int(r, 0, BOTTOMS.length - 1)];
		return [
			d,
			int(r, 1, d - 1),
			...rollPick(r)
		];
	}, (_k, [d, n, slot, salt]) => {
		if (!goodShaded(d, n) || !goodPick(slot, salt)) return null;
		const k = unshaded ? d - n : n;
		const other = d - k;
		const named = {
			[unshaded ? "gave the shaded part" : "gave the part not shaded"]: frac(other, d),
			[unshaded ? "not shaded over shaded" : "shaded over not shaded"]: frac(k, other),
			"one part too many": frac(k + 1, d),
			"one part too few": frac(k - 1, d),
			"counted one part too many altogether": frac(k, d + 1)
		};
		const word = unshaded ? "not shaded" : "shaded";
		const made = pick({
			parts: [
				unshaded ? "Not shaded" : "Shaded",
				"=",
				"?"
			],
			spoken: `A shape has ${d} equal parts. ${n} ${n === 1 ? "is" : "are"} shaded. What fraction is ${word}?`,
			fact: `${frac(k, d)} is ${word}`
		}, frac(k, d), named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: `${d} equal parts, ${n} shaded. What fraction is ${word}?`,
			figure: {
				kind: "spinner",
				parts: d,
				shaded: n
			}
		} : null;
	});
}
var fnFamilies = [
	shadedFamily("fn3:shaded", false),
	shadedFamily("fn3:unshaded", true),
	oneKey("fn3:whole", "How many parts make a whole (sixths in a whole: 6)", FN_TAGS, 1, (_k, r) => [BOTTOMS[int(r, 0, BOTTOMS.length - 1)]], (_k, [d]) => {
		if (!BOTTOMS.includes(d)) return null;
		const word = PART_WORDS[d];
		return withMistakes({
			parts: [
				"How many",
				word,
				"make a whole?",
				"?"
			],
			spoken: `How many ${word} make a whole?`,
			answer: d,
			fact: `${d} ${word} make a whole`
		}, {
			"gave 1": 1,
			"one too many": d + 1,
			"one too few": d - 1,
			"doubled it": d * 2,
			"halved it": d / 2
		});
	})
];
var CF_TAGS = ["MS.Y3.NUM.RN.P2"];
/** Three of 1/d, 2/d, ... d/d in a row (going on) and the next, never past one whole or below one part. */
var goodCount = (d, s, back) => BOTTOMS.includes(d) && d >= 3 && (back ? isInt(s, 4, d) : isInt(s, 1, d - 3));
function countFamily(key, back) {
	return oneKey(key, back ? "Counting back in fractions (5/6, 4/6, 3/6, ?)" : "Counting on in fractions (1/5, 2/5, 3/5, ?)", CF_TAGS, 4, (_k, r) => {
		for (;;) {
			const d = BOTTOMS[int(r, 0, BOTTOMS.length - 1)];
			const s = back ? int(r, 4, d) : int(r, 1, Math.max(1, d - 3));
			if (goodCount(d, s, back)) return [
				d,
				s,
				...rollPick(r)
			];
		}
	}, (_k, [d, s, slot, salt]) => {
		if (!goodCount(d, s, back) || !goodPick(slot, salt)) return null;
		const sign = back ? -1 : 1;
		const shown = [
			0,
			1,
			2
		].map((i) => s + sign * i);
		const next = shown[2] + sign;
		const named = {
			"repeated the last one": frac(shown[2], d),
			"went the wrong way": frac(shown[2] - sign, d),
			"jumped two": frac(next + sign, d),
			"changed the bottom number": frac(next, d + sign),
			"counted the bottom too": frac(next, d + 1)
		};
		const made = pick({
			parts: [...shown.map((n) => `${frac(n, d)},`), "?"],
			spoken: `${shown.map((n) => spokenFraction(`${n}/${d}`)).join(", ")}, what comes next?`,
			fact: `${shown.map((n) => frac(n, d)).join(", ")}, ${frac(next, d)}`
		}, frac(next, d), named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: "What comes next?"
		} : null;
	});
}
var cfFamilies = [countFamily("cf3:on", false), countFamily("cf3:back", true)];
var HW_TAGS = ["MS.Y3.NUM.RN.P5", "MS.Y3.NUM.RN.K6"];
var hwFamilies = [
	oneKey("hw3:half", "Which fraction is a half? (3/6, 3/5, 1/3, 2/8)", HW_TAGS, 3, (_k, r) => [int(r, 2, 5), ...rollPick(r)], (_k, [n, slot, salt]) => {
		if (!isInt(n, 2, 5) || !goodPick(slot, salt)) return null;
		const d = 2 * n;
		const named = {
			"one more on the bottom": frac(n, d - 1),
			"one less on the bottom": frac(n, d + 1),
			"one more on the top": frac(n + 1, d),
			"one less on the top": frac(n - 1, d),
			"a quarter, not a half": frac(n, 4 * n)
		};
		const made = pick({
			parts: [
				"½",
				"=",
				"?"
			],
			spoken: "Which fraction is the same as one half?",
			fact: `${frac(n, d)} = ½`
		}, frac(n, d), named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: "Which is the same as one half?"
		} : null;
	}),
	oneKey("hw3:whole", "A whole written as a fraction (5/5 = 1)", HW_TAGS, 1, (_k, r) => [BOTTOMS[int(r, 0, BOTTOMS.length - 1)]], (_k, [d]) => {
		if (!BOTTOMS.includes(d)) return null;
		return withMistakes({
			parts: [
				frac(d, d),
				"=",
				"?"
			],
			spoken: `${d} ${PART_WORDS[d]} equals how many wholes?`,
			answer: 1,
			fact: `${frac(d, d)} = 1`
		}, {
			"gave the top": d,
			"thought it was nothing": 0,
			"added top and bottom": 2 * d,
			"two wholes": 2
		});
	}),
	oneKey("hw3:bottom", "A half with a missing bottom (4/8 = 1/?)", HW_TAGS, 1, (_k, r) => [int(r, 2, 6)], (_k, [n]) => {
		if (!isInt(n, 2, 6)) return null;
		const named = {
			"gave the top": n,
			"gave the bottom": 2 * n,
			"gave 1": 1,
			"one too many": 3
		};
		return withMistakes({
			parts: [
				frac(n, 2 * n),
				"=",
				"1/?"
			],
			spoken: `${n} ${PART_WORDS[2 * n] ?? `out of ${2 * n}`} equals 1 over what?`,
			answer: 2,
			fact: `${frac(n, 2 * n)} = 1/2`
		}, named);
	})
];
var TF_TAGS = [
	"MS.Y3.MEA.ME.K7",
	"MS.Y3.MEA.ME.K8",
	"MS.Y3.MEA.ME.K9",
	"MS.Y3.MEA.ME.K10",
	"MS.Y3.MEA.ME.K13",
	"MS.Y3.MEA.ME.P6",
	"MS.Y3.MEA.ME.P8"
];
/** [small unit, big unit, how many]: "Seconds in a minute". */
var TIME_FACTS_SHORT = [
	[
		"Seconds",
		"a minute",
		60
	],
	[
		"Minutes",
		"an hour",
		60
	],
	[
		"Hours",
		"a day",
		24
	],
	[
		"Days",
		"a week",
		7
	],
	[
		"Minutes",
		"half an hour",
		30
	],
	[
		"Minutes",
		"a quarter of an hour",
		15
	]
];
var TIME_FACTS_LONG = [
	[
		"Months",
		"a year",
		12
	],
	[
		"Weeks",
		"a year",
		52
	],
	[
		"Days",
		"a year",
		365
	],
	[
		"Days",
		"a leap year",
		366
	],
	[
		"Years",
		"a decade",
		10
	],
	[
		"Years",
		"a century",
		100
	],
	[
		"Years",
		"a millennium",
		1e3
	]
];
var ALL_FACT_NUMBERS = [
	7,
	10,
	12,
	15,
	24,
	30,
	52,
	60,
	100,
	365,
	366,
	1e3
];
function factFamily(key, list) {
	return oneKey(key, `${list === TIME_FACTS_SHORT ? "Seconds, minutes, hours and days" : "Months, weeks, days and years"} (${list[0][0].toLowerCase()} in ${list[0][1]})`, TF_TAGS, 1, (_k, r) => [int(r, 0, list.length - 1)], (_k, [i]) => {
		if (!isInt(i, 0, list.length - 1)) return null;
		const [small, big, answer] = list[i];
		const near = ALL_FACT_NUMBERS.filter((x) => x !== answer).sort((a, b) => Math.abs(a - answer) - Math.abs(b - answer));
		const named = Object.fromEntries(near.slice(0, 5).map((x) => [`mixed it up with another time fact (${x})`, x]));
		return withMistakes({
			parts: [
				small,
				"in",
				big,
				"=",
				"?"
			],
			spoken: `How many ${small.toLowerCase()} are in ${big}?`,
			answer,
			fact: `${small} in ${big} = ${answer}`
		}, named);
	});
}
var tfFamilies = [factFamily("tf3:short", TIME_FACTS_SHORT), factFamily("tf3:long", TIME_FACTS_LONG)];
var UN_TAGS = ["MS.Y3.MEA.ME.P1"];
/** [question, amount, right unit]. Every amount is about right for a real thing. */
var UNIT_THINGS = {
	length: [
		[
			"A pencil is about",
			15,
			"cm"
		],
		[
			"A door is about",
			2,
			"m"
		],
		[
			"A book is about",
			25,
			"cm"
		],
		[
			"A bus is about",
			12,
			"m"
		],
		[
			"A rubber is about",
			5,
			"cm"
		],
		[
			"A classroom is about",
			9,
			"m"
		],
		[
			"A fork is about",
			20,
			"cm"
		],
		[
			"A swimming pool is about",
			25,
			"m"
		]
	],
	mass: [
		[
			"An apple weighs about",
			150,
			"g"
		],
		[
			"A bag of flour weighs about",
			1,
			"kg"
		],
		[
			"A dog weighs about",
			20,
			"kg"
		],
		[
			"A pencil weighs about",
			5,
			"g"
		],
		[
			"A watermelon weighs about",
			4,
			"kg"
		],
		[
			"A slice of bread weighs about",
			30,
			"g"
		],
		[
			"A bike weighs about",
			12,
			"kg"
		],
		[
			"A biscuit weighs about",
			10,
			"g"
		]
	],
	capacity: [
		[
			"A bath holds about",
			150,
			"L"
		],
		[
			"A teaspoon holds about",
			5,
			"mL"
		],
		[
			"A bucket holds about",
			10,
			"L"
		],
		[
			"A cup holds about",
			250,
			"mL"
		],
		[
			"A drink can holds about",
			330,
			"mL"
		],
		[
			"A watering can holds about",
			8,
			"L"
		],
		[
			"A glass holds about",
			200,
			"mL"
		],
		[
			"A paddling pool holds about",
			500,
			"L"
		]
	]
};
var PAIRS = {
	cm: "m",
	m: "cm",
	g: "kg",
	kg: "g",
	mL: "L",
	L: "mL"
};
var OTHER_KINDS = {
	length: ["kg", "mL"],
	mass: ["cm", "L"],
	capacity: ["g", "m"]
};
function unitFamily$1(key, kind) {
	const list = UNIT_THINGS[kind];
	return oneKey(key, `Choosing the unit for ${kind} (${list[0][0].toLowerCase()} ${list[0][1]} ${list[0][2]})`, UN_TAGS, 3, (_k, r) => [int(r, 0, list.length - 1), ...rollPick(r)], (_k, [i, slot, salt]) => {
		if (!isInt(i, 0, list.length - 1) || !goodPick(slot, salt)) return null;
		const [text, amount, unit] = list[i];
		const [x, y] = OTHER_KINDS[kind];
		const named = {
			"the other unit for the same thing": PAIRS[unit],
			"a unit for a different thing": x,
			"a unit for another different thing": y
		};
		const made = pick({
			parts: [
				text,
				plain$3(amount),
				"?"
			],
			spoken: `${text} ${amount} what?`,
			fact: `${text} ${amount} ${unit}`
		}, unit, named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: "Which unit fits?"
		} : null;
	});
}
var unFamilies = [
	unitFamily$1("un3:length", "length"),
	unitFamily$1("un3:mass", "mass"),
	unitFamily$1("un3:capacity", "capacity")
];
var AR_TAGS = ["MS.Y3.MEA.ME.P4"];
var ROWS = [
	2,
	3,
	4,
	5
];
var goodArea = (rows, cols) => ROWS.includes(rows) && isInt(cols, 2, 10);
var arFamilies = [oneKey("ar3:count", "Area by counting squares (3 rows of 5 squares)", AR_TAGS, 2, (_k, r) => [ROWS[int(r, 0, ROWS.length - 1)], int(r, 2, 10)], (_k, [rows, cols]) => {
	if (!goodArea(rows, cols)) return null;
	const answer = rows * cols;
	const made = withMistakes({
		parts: [
			"Area",
			"=",
			"?",
			"squares"
		],
		spoken: `A rectangle is ${rows} rows of ${cols} squares. How many squares is its area?`,
		answer,
		fact: `${rows} rows of ${cols} = ${answer} squares`
	}, {
		"added the rows and the squares in a row": rows + cols,
		"counted the outside (perimeter)": 2 * (rows + cols),
		"one row too many": answer + cols,
		"one row too few": answer - cols,
		"counted one row": cols
	});
	return made ? {
		...made,
		prompt: `A rectangle of squares: ${rows} rows of ${cols}.`
	} : null;
})];
var Y3_MEASURE_FAMILIES = Object.fromEntries([
	...fnFamilies,
	...cfFamilies,
	...hwFamilies,
	...tfFamilies,
	...unFamilies,
	...arFamilies
].map((f) => [f.keys[0], f]));
var Y3_MEASURE_SKILL_KEYS = {
	"fraction-names": [
		"fn3:shaded",
		"fn3:unshaded",
		"fn3:whole"
	],
	"count-fractions": ["cf3:on", "cf3:back"],
	"fraction-half-whole": [
		"hw3:half",
		"hw3:whole",
		"hw3:bottom"
	],
	"time-facts": ["tf3:short", "tf3:long"],
	"units-y3": [
		"un3:length",
		"un3:mass",
		"un3:capacity"
	],
	"area-squares": ["ar3:count"]
};
var Y3_MEASURE_SLOW_KEYS = [];
var Y3_MEASURE_LADDER = [
	{
		id: "fraction-names",
		label: "Naming fractions from a picture",
		tiny: "Naming fractions",
		stage: "fractions-decimals-percentages",
		after: "unit-fraction-of",
		tags: FN_TAGS,
		year: 3
	},
	{
		id: "count-fractions",
		label: "Counting in fractions up to 1",
		tiny: "Count in fractions",
		stage: "fractions-decimals-percentages",
		after: "fraction-names",
		tags: CF_TAGS,
		year: 3
	},
	{
		id: "fraction-half-whole",
		label: "Fractions that are a half or a whole",
		tiny: "Halves and wholes",
		stage: "fractions-decimals-percentages",
		after: "count-fractions",
		tags: HW_TAGS,
		year: 3
	},
	{
		id: "area-squares",
		label: "Area by counting squares",
		tiny: "Area in squares",
		stage: "measurement-geometry",
		after: "pattern-times",
		tags: AR_TAGS,
		year: 3
	},
	{
		id: "time-facts",
		label: "Time facts to know",
		tiny: "Time facts",
		stage: "measurement-geometry",
		after: "polygon-sides",
		tags: TF_TAGS,
		year: 3
	},
	{
		id: "units-y3",
		label: "Choosing cm or m, g or kg, mL or L",
		tiny: "Which unit?",
		stage: "measurement-geometry",
		after: "time-facts",
		tags: UN_TAGS,
		year: 3
	}
];
//#endregion
//#region shared/maths/groupStories.ts
var GROUP_STORIES = [
	{
		holders: "plates",
		prep: "on",
		holder: "plate",
		things: "cakes",
		emoji: "🧁"
	},
	{
		holders: "bags",
		prep: "in",
		holder: "bag",
		things: "apples",
		emoji: "🍎"
	},
	{
		holders: "boxes",
		prep: "in",
		holder: "box",
		things: "crayons",
		emoji: "🖍️"
	},
	{
		holders: "trays",
		prep: "on",
		holder: "tray",
		things: "cookies",
		emoji: "🍪"
	},
	{
		holders: "rows",
		prep: "in",
		holder: "row",
		things: "chairs",
		emoji: "🪑"
	},
	{
		holders: "shelves",
		prep: "on",
		holder: "shelf",
		things: "books",
		emoji: "📚"
	},
	{
		holders: "baskets",
		prep: "in",
		holder: "basket",
		things: "eggs",
		emoji: "🥚"
	},
	{
		holders: "tubs",
		prep: "in",
		holder: "tub",
		things: "shells",
		emoji: "🐚"
	}
];
/** A story picked by the numbers, so a question's words never need an extra roll. */
var storyFor = (a, b) => GROUP_STORIES[(a * 7 + b) % GROUP_STORIES.length];
/** "4 tubs with 6 shells in each". */
var groupsWords = (g, s, st) => `${g} ${st.holders} with ${s} ${st.things} ${st.prep} each`;
/** "Share 12 cakes between 3 plates". */
var shareWords = (total, g, st) => `Share ${total} ${st.things} between ${g} ${st.holders}`;
var byHolders = (holders) => GROUP_STORIES.find((st) => st.holders === holders);
/** "4 tubs with 6 shells in each", "3 plates with 2 cakes on each" (a full stop allowed): the groups, the size and the story. */
function readGroups(text) {
	const m = /^(\d+) ([a-z]+) with (\d+) ([a-z]+) (?:in|on) each\.?$/.exec(text);
	const story = m ? byHolders(m[2]) : void 0;
	return m && story && story.things === m[4] ? {
		g: Number(m[1]),
		s: Number(m[3]),
		story
	} : null;
}
/** "Share 12 cakes between 3 plates": the total, the number of holders and the story. */
function readShare(text) {
	const m = /^Share (\d+) ([a-z]+) between (\d+) ([a-z]+)\.?$/.exec(text);
	const story = m ? byHolders(m[4]) : void 0;
	return m && story && story.things === m[2] ? {
		total: Number(m[1]),
		g: Number(m[3]),
		story
	} : null;
}
//#endregion
//#region shared/maths/skillPacks/y1Number.ts
/**
* Year 1 ladder skills: Number (docs/plans/ladder-y1/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
* James, 4 Dec 2026: all ten Year 1 skills on the ladder; te reo "with really good help and numbers less than 20", equal
* groups "with really good help". Five-year-olds: tiny numbers, one step, every question read aloud.
*
* Types:
*   before-after-20     ba1:after  ba1:before  ba1:gap
*   teens-add           teen1:add  teen1:sub  teen1:zero
*   count-on-back-100   cnt1:on  cnt1:back  cnt1:next
*   te-reo-20           reo1:read  reo1:say
*   equal-groups-20     grp1:groups  grp1:share  grp1:howmany
*/
var plain$2 = (n) => String(n);
var BA_TAGS = ["MS.Y1.NUM.OP.P3"];
var baFamilies = [
	oneKey("ba1:after", "The number after (13 → 14)", BA_TAGS, 1, (_k, r) => [int(r, 0, 19)], (_k, [n]) => {
		if (!isInt(n, 0, 19)) return null;
		return withMistakes({
			parts: [
				"After",
				plain$2(n),
				"comes",
				"?"
			],
			prompt: "What number comes next?",
			spoken: `What number comes after ${n}?`,
			answer: n + 1,
			fact: `After ${n} comes ${n + 1}`
		}, {
			"said the same number": n,
			"gave the number before": n - 1,
			"skipped a number": n + 2,
			"added ten": n + 10
		});
	}),
	oneKey("ba1:before", "The number before (20 → 19)", BA_TAGS, 1, (_k, r) => [int(r, 1, 20)], (_k, [n]) => {
		if (!isInt(n, 1, 20)) return null;
		return withMistakes({
			parts: [
				"Before",
				plain$2(n),
				"comes",
				"?"
			],
			prompt: "What number comes just before?",
			spoken: `What number comes just before ${n}?`,
			answer: n - 1,
			fact: `Before ${n} comes ${n - 1}`
		}, {
			"said the same number": n,
			"gave the number after": n + 1,
			"skipped a number": n - 2,
			"took away ten": n - 10
		});
	}),
	oneKey("ba1:gap", "The missing number in a count (11, 12, ?, 14)", BA_TAGS, 1, (_k, r) => [int(r, 0, 17)], (_k, [a]) => {
		if (!isInt(a, 0, 17)) return null;
		const seq = [
			a,
			a + 1,
			a + 2,
			a + 3
		];
		return withMistakes({
			parts: [
				`${a},`,
				`${a + 1},`,
				"?,",
				plain$2(a + 3)
			],
			prompt: "What number is missing?",
			spoken: `${a}, ${a + 1}, what, ${a + 3}. What number is missing?`,
			answer: a + 2,
			fact: seq.join(", ")
		}, {
			"said the number before again": a + 1,
			"said the number after": a + 3,
			"skipped a number": a + 4,
			"counted back": a
		});
	})
];
var TEEN_TAGS = ["MS.Y1.NUM.OP.P4"];
var teenFamilies = [
	oneKey("teen1:add", "A teen number add a small number (14 + 3)", TEEN_TAGS, 2, (_k, r) => {
		const t = int(r, 1, 8);
		return [t, int(r, 1, 9 - t)];
	}, (_k, [t, b]) => {
		if (!isInt(t, 1, 8) || !isInt(b, 1, 9 - t)) return null;
		const a = 10 + t;
		return withMistakes({
			parts: [
				plain$2(a),
				"+",
				plain$2(b),
				"=",
				"?"
			],
			spoken: `${a} plus ${b} equals what?`,
			answer: a + b
		}, {
			"took away instead": a - b,
			"forgot the ten": t + b,
			"counted one too many": a + b + 1,
			"counted one too few": a + b - 1,
			"added to the tens": a + 10 * b
		});
	}),
	oneKey("teen1:sub", "A teen number take away a small number (18 − 5)", TEEN_TAGS, 2, (_k, r) => {
		const t = int(r, 2, 9);
		return [t, int(r, 1, t)];
	}, (_k, [t, b]) => {
		if (!isInt(t, 2, 9) || !isInt(b, 1, t)) return null;
		const a = 10 + t;
		return withMistakes({
			parts: [
				plain$2(a),
				"−",
				plain$2(b),
				"=",
				"?"
			],
			spoken: `${a} take away ${b} equals what?`,
			answer: a - b
		}, {
			"added instead": a + b,
			"forgot the ten": t - b,
			"took one too many": a - b - 1,
			"took one too few": a - b + 1,
			"took it from the ten": a - 10 * b
		});
	}),
	oneKey("teen1:zero", "Adding and taking away 0, and n − n (16 + 0, 9 − 9)", TEEN_TAGS, 2, (_k, r) => [int(r, 2, 19), int(r, 0, 3)], (_k, [n, kind]) => {
		if (!isInt(n, 2, 19) || !isInt(kind, 0, 3)) return null;
		const parts = kind === 0 ? [
			plain$2(n),
			"+",
			"0",
			"=",
			"?"
		] : kind === 1 ? [
			"0",
			"+",
			plain$2(n),
			"=",
			"?"
		] : kind === 2 ? [
			plain$2(n),
			"−",
			"0",
			"=",
			"?"
		] : [
			plain$2(n),
			"−",
			plain$2(n),
			"=",
			"?"
		];
		const words = `${parts[0]} ${parts[1] === "+" ? "plus" : "take away"} ${parts[2]} equals what?`;
		if (kind === 3) return withMistakes({
			parts,
			spoken: words,
			answer: 0
		}, {
			"gave the number": n,
			"thought it makes 1": 1,
			"added instead": 2 * n,
			"took one away": n - 1
		});
		return withMistakes({
			parts,
			spoken: words,
			answer: n
		}, {
			"thought 0 makes it 0": 0,
			"counted one on": n + 1,
			"counted one back": n - 1,
			"put a 0 on the end": n * 10
		});
	})
];
var CNT_TAGS$1 = ["MS.Y1.NUM.NS.P2"];
/** Half the counts cross a ten (47, 48, 49, ?), the part that trips children up. */
var crossing = (r, lo, hi) => int(r, 0, 1) ? int(r, Math.ceil(lo / 10), Math.floor(hi / 10)) * 10 : int(r, lo, hi);
var cntFamilies$1 = [
	oneKey("cnt1:on", "Counting on in ones to 100 (47, 48, 49, ?)", CNT_TAGS$1, 1, (_k, r) => [crossing(r, 23, 100)], (_k, [ans]) => {
		if (!isInt(ans, 23, 100)) return null;
		const seq = [
			ans - 3,
			ans - 2,
			ans - 1
		];
		const named = {
			"said the last number again": ans - 1,
			"skipped a number": ans + 1,
			"jumped ten": ans - 1 + 10,
			"counted back": ans - 2
		};
		if (ans % 10 === 0) named["forgot to change the ten"] = ans - 10;
		return withMistakes({
			parts: [...seq.map((n) => `${n},`), "?"],
			prompt: "What comes next?",
			spoken: `${seq.join(", ")}, what comes next?`,
			answer: ans,
			fact: [...seq, ans].join(", ")
		}, named);
	}),
	oneKey("cnt1:back", "Counting back in ones to 100 (63, 62, 61, ?)", CNT_TAGS$1, 1, (_k, r) => [int(r, 0, 1) ? int(r, 2, 9) * 10 - 1 : crossing(r, 20, 96)], (_k, [ans]) => {
		if (!isInt(ans, 19, 96)) return null;
		const seq = [
			ans + 3,
			ans + 2,
			ans + 1
		];
		const named = {
			"said the last number again": ans + 1,
			"skipped a number": ans - 1,
			"counted up": ans + 2,
			"jumped back ten": ans + 1 - 10
		};
		if (ans % 10 === 9) named["forgot to change the ten"] = ans + 10;
		return withMistakes({
			parts: [...seq.map((n) => `${n},`), "?"],
			prompt: "Count back. What comes next?",
			spoken: `Counting back: ${seq.join(", ")}, what comes next?`,
			answer: ans,
			fact: [...seq, ans].join(", ")
		}, named);
	}),
	oneKey("cnt1:next", "The number before or after, to 100 (before 40)", CNT_TAGS$1, 2, (_k, r) => {
		const after = int(r, 0, 1);
		return [after ? crossing(r, 21, 99) - 1 : crossing(r, 21, 99), after];
	}, (_k, [n, after]) => {
		if (!isInt(n, 20, 99) || !isInt(after, 0, 1)) return null;
		const ans = after ? n + 1 : n - 1;
		const named = after ? {
			"said the same number": n,
			"gave the number before": n - 1,
			"skipped a number": n + 2,
			"added ten": n + 10
		} : {
			"said the same number": n,
			"gave the number after": n + 1,
			"skipped a number": n - 2,
			"took away ten": n - 10
		};
		if (!after && n % 10 === 0) named["kept the ten the same"] = n + 9;
		if (after && n % 10 === 9) named["kept the ten the same"] = n - 9;
		return withMistakes({
			parts: [
				after ? "After" : "Before",
				plain$2(n),
				"comes",
				"?"
			],
			prompt: after ? "What number comes next?" : "What number comes just before?",
			spoken: after ? `What number comes after ${n}?` : `What number comes just before ${n}?`,
			answer: ans,
			fact: `${after ? "After" : "Before"} ${n} comes ${ans}`
		}, named);
	})
];
var REO_TAGS = ["MS.Y1.NUM.NS.P4"];
var REO_ONES = [
	"",
	"tahi",
	"rua",
	"toru",
	"whā",
	"rima",
	"ono",
	"whitu",
	"waru",
	"iwa"
];
/** 1-20 in te reo: tahi … iwa, tekau, tekau mā tahi … tekau mā iwa, rua tekau. */
function reo(n) {
	if (n === 20) return "rua tekau";
	if (n === 10) return "tekau";
	return n < 10 ? REO_ONES[n] : `tekau mā ${REO_ONES[n - 10]}`;
}
var reoFamilies = [oneKey("reo1:read", "A te reo number as a numeral (tekau mā toru)", REO_TAGS, 1, (_k, r) => [int(r, 0, 2) ? int(r, 11, 20) : int(r, 1, 10)], (_k, [n]) => {
	if (!isInt(n, 1, 20)) return null;
	const named = {
		"one too many": n + 1,
		"one too few": n - 1
	};
	if (n > 10 && n < 20) Object.assign(named, {
		"forgot the tekau": n - 10,
		"read tekau as twenty": n + 10
	});
	else if (n === 20) Object.assign(named, {
		"read rua tekau as 12": 12,
		"read it as 2": 2
	});
	else if (n === 10) Object.assign(named, {
		"read tekau as 1": 1,
		"read tekau as 20": 20
	});
	else Object.assign(named, {
		"thought it was tekau mā": n + 10,
		"mixed it up with the next one": n + 2
	});
	return withMistakes({
		parts: [
			reo(n),
			"=",
			"?"
		],
		prompt: "What number is this in te reo?",
		spoken: `${reo(n)}. What number is that?`,
		answer: n,
		fact: `${reo(n)} is ${n}`
	}, named);
}), oneKey("reo1:say", "A number in te reo (13 → tekau mā toru)", REO_TAGS, 3, (_k, r) => [int(r, 0, 2) ? int(r, 11, 19) : int(r, 2, 9), ...rollPick(r)], (_k, [n, slot, salt]) => {
	if (!isInt(n, 2, 19) || n === 10 || !goodPick(slot, salt)) return null;
	const named = n > 10 ? {
		"forgot the tekau": reo(n - 10),
		"one too many": reo(n + 1),
		"one too few": reo(n - 1),
		"said twenty-something": `rua tekau mā ${REO_ONES[n - 10]}`
	} : {
		"one too many": reo(n + 1),
		"one too few": reo(n - 1),
		"added tekau": reo(n + 10)
	};
	const made = pick({
		parts: [
			plain$2(n),
			"in te reo is",
			"?"
		],
		spoken: `How do you say ${n} in te reo?`,
		fact: `${n} in te reo is ${reo(n)}`
	}, reo(n), named, {
		slot,
		salt
	});
	return made && {
		...made,
		prompt: "Say it in te reo Māori"
	};
})];
var GRP_TAGS$1 = ["MS.Y1.NUM.OP.P8"];
var goodGroups$1 = (g, s) => isInt(g, 2, 5) && isInt(s, 2, 5) && g * s <= 20;
var rollGroups$1 = (_k, r) => {
	for (;;) {
		const g = int(r, 2, 5), s = int(r, 2, 5);
		if (goodGroups$1(g, s)) return [g, s];
	}
};
var grpFamilies$1 = [
	oneKey("grp1:groups", "Equal groups (3 plates with 2 cakes in each)", GRP_TAGS$1, 2, rollGroups$1, (_k, [g, s]) => {
		if (!goodGroups$1(g, s)) return null;
		const st = storyFor(g, s);
		const words = groupsWords(g, s, st);
		const things = `${st.things[0].toUpperCase()}${st.things.slice(1)}`;
		return withMistakes({
			parts: [
				`${words}.`,
				`${things} altogether:`,
				"?"
			],
			prompt: "How many altogether?",
			spoken: `${words}. How many ${st.things} altogether?`,
			answer: g * s,
			fact: `${words} make ${g * s} ${st.things}`
		}, {
			"added the two numbers": g + s,
			"counted one group": s,
			"one group too many": (g + 1) * s,
			"one group too few": (g - 1) * s
		});
	}),
	oneKey("grp1:share", "Sharing equally (share 12 cakes between 2 plates)", GRP_TAGS$1, 2, rollGroups$1, (_k, [g, s]) => {
		if (!goodGroups$1(g, s)) return null;
		const total = g * s;
		const st = storyFor(g, s);
		const words = shareWords(total, g, st);
		return withMistakes({
			parts: [
				`${words}.`,
				`Each ${st.holder} gets`,
				"?"
			],
			prompt: "How many does each one get?",
			spoken: `${words}. How many does each ${st.holder} get?`,
			answer: s,
			fact: `${total} ${st.things} shared between ${g} ${st.holders} is ${s} on each`
		}, {
			"gave how many there are": total,
			"took away instead": total - g,
			"gave the number to share between": g,
			"one too many each": s + 1,
			"one too few each": s - 1
		});
	}),
	oneKey("grp1:howmany", "How many groups (how many 2s in 10?)", GRP_TAGS$1, 2, (_k, r) => {
		const step = [
			2,
			5,
			10
		][int(r, 0, 2)];
		return [step, int(r, 2, Math.floor(20 / step))];
	}, (_k, [step, k]) => {
		if (![
			2,
			5,
			10
		].includes(step) || !isInt(k, 2, Math.floor(20 / step))) return null;
		const total = step * k;
		return withMistakes({
			parts: [
				`How many ${step}s in ${total}`,
				"=",
				"?"
			],
			prompt: "How many groups?",
			spoken: `How many ${step}s are in ${total}?`,
			answer: k,
			fact: `There are ${k} ${step}s in ${total}`
		}, {
			"gave the total": total,
			"gave the group size": step,
			"counted one too many": k + 1,
			"counted one too few": k - 1,
			"took away instead": total - step
		});
	})
];
var Y1_NUMBER_FAMILIES = Object.fromEntries([
	...baFamilies,
	...teenFamilies,
	...cntFamilies$1,
	...reoFamilies,
	...grpFamilies$1
].map((f) => [f.keys[0], f]));
var Y1_NUMBER_SKILL_KEYS = {
	"before-after-20": [
		"ba1:after",
		"ba1:before",
		"ba1:gap"
	],
	"teens-add": [
		"teen1:add",
		"teen1:sub",
		"teen1:zero"
	],
	"count-on-back-100": [
		"cnt1:on",
		"cnt1:back",
		"cnt1:next"
	],
	"te-reo-20": ["reo1:read", "reo1:say"],
	"equal-groups-20": [
		"grp1:groups",
		"grp1:share",
		"grp1:howmany"
	]
};
var Y1_NUMBER_SLOW_KEYS = [];
var Y1_NUMBER_LADDER = [
	{
		id: "before-after-20",
		label: "The number before and after (to 20)",
		tiny: "Before and after",
		stage: "early-facts",
		after: "facts-5",
		tags: BA_TAGS,
		year: 1
	},
	{
		id: "teens-add",
		label: "Adding and taking away in the teens, and zero",
		tiny: "Teens + and −",
		stage: "early-facts",
		after: "ten-and",
		tags: TEEN_TAGS,
		year: 1
	},
	{
		id: "count-on-back-100",
		label: "Counting on and back in ones to 100",
		tiny: "Count on to 100",
		stage: "early-facts",
		after: "teens-add",
		tags: CNT_TAGS$1,
		year: 1
	},
	{
		id: "te-reo-20",
		label: "Numbers in te reo to 20",
		tiny: "Te reo numbers",
		stage: "early-facts",
		after: "count-on-back-100",
		tags: REO_TAGS,
		year: 1
	},
	{
		id: "equal-groups-20",
		label: "Equal groups and sharing to 20",
		tiny: "Equal groups",
		stage: "early-facts",
		after: "skip-2",
		tags: GRP_TAGS$1,
		year: 1
	}
];
//#endregion
//#region shared/maths/skillPacks/y1Other.ts
/**
* Year 1 ladder skills: patterns, time and shape (docs/plans/ladder-y1/PLAN.md). Built the way
* docs/plans/ladder-7-8/BUILD-SPEC.md says. Every one is a tap of four, read aloud: five-year-olds can't type words.
*
* Types:
*   pattern-repeat   rep1:next  rep1:gap
*   days-week        day1:after  day1:before  day1:tomorrow
*   ordinals         ord1:next  ord1:row
*   shapes-2d-3d     shp1:name  shp1:sides  shp1:solid
*   oclock           oc1:read  oc1:digital  oc1:later
*/
var tap$1 = (made, extra) => made && {
	...made,
	...extra
};
var REP_TAGS = ["MS.Y1.ALG.ER.P3"];
/** Sets of things a pattern is made from, with the word Bella says for each. */
var PATTERN_SETS = [
	[
		{
			show: "🟥",
			say: "red"
		},
		{
			show: "🔷",
			say: "blue"
		},
		{
			show: "💚",
			say: "green"
		},
		{
			show: "⭐",
			say: "yellow"
		},
		{
			show: "🟣",
			say: "purple"
		}
	],
	[
		{
			show: "🐱",
			say: "cat"
		},
		{
			show: "🐶",
			say: "dog"
		},
		{
			show: "🐟",
			say: "fish"
		},
		{
			show: "🐦",
			say: "bird"
		},
		{
			show: "🐸",
			say: "frog"
		}
	],
	[
		{
			show: "▲",
			say: "triangle"
		},
		{
			show: "●",
			say: "circle"
		},
		{
			show: "■",
			say: "square"
		},
		{
			show: "★",
			say: "star"
		},
		{
			show: "♥",
			say: "heart"
		}
	]
];
/** The 60 ways to pick an ordered unit of three from five, and the one left out that is not in the pattern. */
var UNITS = [];
for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) {
	if (a === b || b === c || a === c) continue;
	const out = [
		0,
		1,
		2,
		3,
		4
	].find((x) => x !== a && x !== b && x !== c);
	UNITS.push([
		a,
		b,
		c,
		out
	]);
}
/** A pattern of `shown` things then the blank (next), or with the blank at `gap`. */
function pattern(set, unit, length, gap, slot, salt) {
	if (!isInt(set, 0, PATTERN_SETS.length - 1) || !isInt(unit, 0, UNITS.length - 1) || !goodPick(slot, salt)) return null;
	const things = PATTERN_SETS[set];
	const [a, b, c, out] = UNITS[unit];
	const seq = Array.from({ length }, (_, i) => things[[
		a,
		b,
		c
	][i % 3]]);
	const at = gap ?? length - 1;
	const right = seq[at];
	const before = at > 0 ? seq[at - 1] : null;
	const named = {};
	if (before) named["said the one before again"] = before.show;
	named["went back to the start"] = things[a].show === right.show ? things[b].show : things[a].show;
	named["picked one that is not in the pattern"] = things[out].show;
	const others = [
		a,
		b,
		c
	].map((i) => things[i]).filter((t) => t.show !== right.show);
	for (const t of others) if (!Object.values(named).includes(t.show)) named[`picked ${t.say}`] = t.show;
	const parts = seq.map((t, i) => (i === at ? "?" : t.show) + (i < length - 1 ? "," : ""));
	const said = seq.map((t, i) => i === at ? "what" : t.say);
	return tap$1(pick({
		parts,
		spoken: gap === null ? `${said.slice(0, -1).join(", ")}. What comes next?` : `${said.join(", ")}. What is missing?`,
		fact: `The pattern goes ${[
			a,
			b,
			c
		].map((i) => things[i].say).join(", ")}, again and again, so it is ${right.say} ${right.show}`
	}, right.show, named, {
		slot,
		salt
	}), { prompt: gap === null ? "What comes next?" : "What is missing?" });
}
var repFamilies = [oneKey("rep1:next", "What comes next in a pattern of three (red, blue, green, red, blue, ?)", REP_TAGS, 5, (_k, r) => [
	int(r, 0, 2),
	int(r, 0, UNITS.length - 1),
	int(r, 5, 7),
	...rollPick(r)
], (_k, [set, unit, length, slot, salt]) => isInt(length, 5, 7) ? pattern(set, unit, length, null, slot, salt) : null), oneKey("rep1:gap", "What is missing in a pattern of three (cat, dog, fish, cat, ?, fish)", ["MS.Y1.ALG.ER.P4"], 5, (_k, r) => [
	int(r, 0, 2),
	int(r, 0, UNITS.length - 1),
	int(r, 3, 5),
	...rollPick(r)
], (_k, [set, unit, gap, slot, salt]) => isInt(gap, 3, 5) ? pattern(set, unit, 6, gap, slot, salt) : null)];
var DAY_TAGS = ["MS.6M.MEA.ME.P3"];
var DAYS$1 = [
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
	"Sunday"
];
var day$1 = (i) => DAYS$1[(i % 7 + 7) % 7];
/** The day after (way 1) or before (way −1) day `d`: the slips are going the wrong way, two days, and the same day. */
function dayPick(d, way, slot, salt, parts, spoken, fact) {
	if (!isInt(d, 0, 6) || !goodPick(slot, salt)) return null;
	return pick({
		parts,
		spoken,
		fact
	}, day$1(d + way), {
		"went the wrong way": day$1(d - way),
		"went two days": day$1(d + 2 * way),
		"said the same day": day$1(d)
	}, {
		slot,
		salt
	});
}
var dayFamilies = [
	oneKey("day1:after", "The day after (Tuesday → Wednesday)", ["MS.6M.MEA.ME.P3"], 3, (_k, r) => [int(r, 0, 6), ...rollPick(r)], (_k, [d, slot, salt]) => tap$1(dayPick(d, 1, slot, salt, [
		"The day after",
		DAYS$1[d] ?? "",
		"is",
		"?"
	], `What is the day after ${DAYS$1[d]}?`, `The day after ${DAYS$1[d]} is ${day$1(d + 1)}`), { prompt: "Days of the week" })),
	oneKey("day1:before", "The day before (Monday → Sunday)", DAY_TAGS, 3, (_k, r) => [int(r, 0, 6), ...rollPick(r)], (_k, [d, slot, salt]) => tap$1(dayPick(d, -1, slot, salt, [
		"The day before",
		DAYS$1[d] ?? "",
		"is",
		"?"
	], `What is the day before ${DAYS$1[d]}?`, `The day before ${DAYS$1[d]} is ${day$1(d - 1)}`), { prompt: "Days of the week" })),
	oneKey("day1:tomorrow", "Tomorrow and yesterday (today is Friday)", ["MS.Y1.MEA.ME.P7"], 4, (_k, r) => [
		int(r, 0, 6),
		int(r, 0, 1),
		...rollPick(r)
	], (_k, [d, back, slot, salt]) => {
		if (!isInt(back, 0, 1) || !isInt(d, 0, 6)) return null;
		const word = back ? "Yesterday was" : "Tomorrow is";
		return tap$1(dayPick(d, back ? -1 : 1, slot, salt, [
			`Today is ${DAYS$1[d]}.`,
			word,
			"?"
		], `Today is ${DAYS$1[d]}. ${back ? "What day was yesterday?" : "What day is tomorrow?"}`, `Today is ${DAYS$1[d]}, so ${word.toLowerCase()} ${day$1(d + (back ? -1 : 1))}`), { prompt: "Days of the week" });
	})
];
var ORD_TAGS$1 = ["MS.Y1.NUM.NS.P3"];
var ORDINALS = [
	"1st",
	"2nd",
	"3rd",
	"4th",
	"5th",
	"6th",
	"7th",
	"8th",
	"9th",
	"10th"
];
var ORDINAL_WORDS = [
	"first",
	"second",
	"third",
	"fourth",
	"fifth",
	"sixth",
	"seventh",
	"eighth",
	"ninth",
	"tenth"
];
var ordFamilies = [oneKey("ord1:next", "What comes after 3rd?", ORD_TAGS$1, 3, (_k, r) => [int(r, 1, 8), ...rollPick(r)], (_k, [i, slot, salt]) => {
	if (!isInt(i, 1, 8) || !goodPick(slot, salt)) return null;
	return tap$1(pick({
		parts: [
			"After",
			ORDINALS[i],
			"comes",
			"?"
		],
		spoken: `What comes after ${ORDINAL_WORDS[i]}?`,
		fact: `After ${ORDINALS[i]} comes ${ORDINALS[i + 1]}`
	}, ORDINALS[i + 1], {
		"said the same place": ORDINALS[i],
		"went back one": ORDINALS[i - 1],
		...i + 2 < ORDINALS.length ? { "skipped one": ORDINALS[i + 2] } : { "went back two": ORDINALS[i - 2] }
	}, {
		slot,
		salt
	}), { prompt: "First, second, third …" });
}), oneKey("ord1:row", "Which one is 2nd in a row?", ORD_TAGS$1, 4, (_k, r) => [
	int(r, 0, UNITS.length - 1),
	int(r, 1, 4),
	...rollPick(r)
], (_k, [unit, k, slot, salt]) => {
	if (!isInt(unit, 0, UNITS.length - 1) || !isInt(k, 1, 4) || !goodPick(slot, salt)) return null;
	const animals = PATTERN_SETS[1];
	const [a, b, c, out] = UNITS[unit];
	const row = [
		a,
		b,
		c,
		out,
		[
			0,
			1,
			2,
			3,
			4
		].find((x) => ![
			a,
			b,
			c,
			out
		].includes(x))
	].map((i) => animals[i]);
	const named = {
		"counted one too far": row[k].show,
		"counted from the right": row[5 - k].show
	};
	if (k >= 2) named["counted one too few"] = row[k - 2].show;
	for (const t of row) if (t !== row[k - 1] && !Object.values(named).includes(t.show)) named[`picked the ${t.say}`] = t.show;
	return tap$1(pick({
		parts: [
			row.map((t) => t.show).join(" "),
			`The ${ORDINALS[k - 1]} is`,
			"?"
		],
		spoken: `Counting from the left: ${row.map((t) => t.say).join(", ")}. Which one is ${ORDINAL_WORDS[k - 1]}?`,
		fact: `The ${ORDINALS[k - 1]} from the left is the ${row[k - 1].say} ${row[k - 1].show}`
	}, row[k - 1].show, named, {
		slot,
		salt
	}), { prompt: "Count from the left" });
})];
var SHP_TAGS = ["MS.Y1.GEO.SH.P1"];
/** The flat shapes: name, how it's described in words, and its picture. */
var FLAT = [
	{
		name: "circle",
		clue: "Round, with no corners",
		sides: 0,
		figure: { kind: "circle" }
	},
	{
		name: "triangle",
		clue: "3 straight sides",
		sides: 3,
		figure: {
			kind: "shape",
			name: "equilateral"
		}
	},
	{
		name: "square",
		clue: "4 sides, all the same",
		sides: 4,
		figure: {
			kind: "shape",
			name: "square"
		}
	},
	{
		name: "rectangle",
		clue: "4 sides, 2 long and 2 short",
		sides: 4,
		figure: {
			kind: "shape",
			name: "rectangle"
		}
	}
];
/** The solids: name and an everyday thing shaped like it. */
var SOLIDS = [
	{
		name: "cube",
		like: [
			"a dice",
			"a sugar lump",
			"a toy block"
		]
	},
	{
		name: "sphere",
		like: [
			"a ball",
			"an orange",
			"a marble"
		]
	},
	{
		name: "cylinder",
		like: [
			"a tin can",
			"a candle",
			"a drink bottle"
		]
	},
	{
		name: "cone",
		like: [
			"a party hat",
			"a wafer for ice cream",
			"a witch’s hat"
		]
	}
];
var shpFamilies = [
	oneKey("shp1:name", "Name a flat shape (circle, triangle, square, rectangle)", SHP_TAGS, 3, (_k, r) => [int(r, 0, 3), ...rollPick(r)], (_k, [i, slot, salt]) => {
		if (!isInt(i, 0, 3) || !goodPick(slot, salt)) return null;
		const s = FLAT[i];
		const named = Object.fromEntries(FLAT.filter((o) => o !== s).map((o) => [`mixed it up with a ${o.name}`, o.name]));
		return tap$1(pick({
			parts: [
				s.clue,
				"is a",
				"?"
			],
			spoken: `${s.clue}. What is this shape called?`,
			fact: `${s.clue}: a ${s.name}`
		}, s.name, named, {
			slot,
			salt
		}), {
			prompt: "What is this shape called?",
			figure: s.figure
		});
	}),
	oneKey("shp1:sides", "Sides and corners of a flat shape (a triangle has ? sides)", SHP_TAGS, 2, (_k, r) => [int(r, 1, 3), int(r, 0, 1)], (_k, [i, corners]) => {
		if (!isInt(i, 1, 3) || !isInt(corners, 0, 1)) return null;
		const s = FLAT[i];
		const what = corners ? "corners" : "sides";
		const other = s.sides === 3 ? 4 : 3;
		return withMistakes({
			parts: [
				`A ${s.name}`,
				"has",
				"?",
				what
			],
			spoken: `How many ${what} does a ${s.name} have?`,
			answer: s.sides,
			figure: s.figure,
			fact: `A ${s.name} has ${s.sides} ${what}`
		}, {
			[`mixed it up with a ${s.sides === 3 ? "square" : "triangle"}`]: other,
			"counted one twice": s.sides + 1,
			"missed one": s.sides - 1,
			"counted the sides and corners together": 2 * s.sides
		}, { ok: (n) => n > 0 });
	}),
	oneKey("shp1:solid", "Name a solid shape from a thing (a ball is a sphere)", SHP_TAGS, 4, (_k, r) => [
		int(r, 0, 3),
		int(r, 0, 2),
		...rollPick(r)
	], (_k, [i, j, slot, salt]) => {
		if (!isInt(i, 0, 3) || !isInt(j, 0, 2) || !goodPick(slot, salt)) return null;
		const s = SOLIDS[i];
		const named = Object.fromEntries(SOLIDS.filter((o) => o !== s).map((o) => [`mixed it up with a ${o.name}`, o.name]));
		const like = s.like[j];
		return tap$1(pick({
			parts: [
				`${like[0].toUpperCase()}${like.slice(1)}`,
				"is shaped like a",
				"?"
			],
			spoken: `What shape is ${like}?`,
			fact: `${like[0].toUpperCase()}${like.slice(1)} is shaped like a ${s.name}`
		}, s.name, named, {
			slot,
			salt
		}), { prompt: "What solid shape is it?" });
	})
];
var OC_TAGS = ["MS.Y1.MEA.ME.P5"];
var wrap12$1 = (h) => (h - 1 + 12) % 12 + 1;
var oclock = (h) => `${h} o’clock`;
var OC_PROMPT = "What time does the clock show?";
var ocFamilies = [
	oneKey("oc1:read", "Read an o'clock time on a clock", OC_TAGS, 3, (_k, r) => [int(r, 1, 11), ...rollPick(r)], (_k, [h, slot, salt]) => {
		if (!isInt(h, 1, 11) || !goodPick(slot, salt)) return null;
		return tap$1(pick({
			parts: [
				`Short hand on ${h},`,
				"long hand on 12:",
				"?"
			],
			spoken: `The short hand points to ${h}. The long hand points to 12. What time is it?`,
			fact: `Short hand on ${h}, long hand on 12 is ${oclock(h)}`
		}, oclock(h), {
			"read the long hand": oclock(12),
			"one hour on": oclock(wrap12$1(h + 1)),
			"one hour back": oclock(wrap12$1(h - 1))
		}, {
			slot,
			salt
		}), {
			prompt: OC_PROMPT,
			figure: {
				kind: "clock",
				hour: h,
				minute: 0
			}
		});
	}),
	oneKey("oc1:digital", "An o'clock time on a digital clock (4:00)", OC_TAGS, 3, (_k, r) => [int(r, 1, 12), ...rollPick(r)], (_k, [h, slot, salt]) => {
		if (!isInt(h, 1, 12) || !goodPick(slot, salt)) return null;
		return tap$1(pick({
			parts: [
				oclock(h),
				"on a digital clock is",
				"?"
			],
			spoken: `What does ${h} o'clock look like on a digital clock?`,
			fact: `${oclock(h)} is ${h}:00`
		}, `${h}:00`, {
			"wrote the 12 as minutes": `${h}:12`,
			"one hour on": `${wrap12$1(h + 1)}:00`,
			"one hour back": `${wrap12$1(h - 1)}:00`
		}, {
			slot,
			salt
		}), {
			prompt: "Digital clocks",
			figure: {
				kind: "clock",
				hour: h,
				minute: 0
			}
		});
	}),
	oneKey("oc1:later", "One hour after or before an o'clock time", OC_TAGS, 4, (_k, r) => [
		int(r, 1, 12),
		int(r, 0, 1),
		...rollPick(r)
	], (_k, [h, back, slot, salt]) => {
		if (!isInt(h, 1, 12) || !isInt(back, 0, 1) || !goodPick(slot, salt)) return null;
		const way = back ? -1 : 1;
		const right = oclock(wrap12$1(h + way));
		return tap$1(pick({
			parts: [
				`1 hour ${back ? "before" : "after"}`,
				oclock(h),
				"is",
				"?"
			],
			spoken: `What time is 1 hour ${back ? "before" : "after"} ${h} o'clock?`,
			fact: `1 hour ${back ? "before" : "after"} ${oclock(h)} is ${right}`
		}, right, {
			"went the wrong way": oclock(wrap12$1(h - way)),
			"said the same time": oclock(h),
			"went 2 hours": oclock(wrap12$1(h + 2 * way))
		}, {
			slot,
			salt
		}), {
			prompt: `The clock shows the time now. What time ${back ? "was it" : "will it be"}?`,
			figure: {
				kind: "clock",
				hour: h,
				minute: 0
			}
		});
	})
];
var Y1_OTHER_FAMILIES = Object.fromEntries([
	...repFamilies,
	...dayFamilies,
	...ordFamilies,
	...shpFamilies,
	...ocFamilies
].map((f) => [f.keys[0], f]));
var Y1_OTHER_SKILL_KEYS = {
	"pattern-repeat": ["rep1:next", "rep1:gap"],
	"days-week": [
		"day1:after",
		"day1:before",
		"day1:tomorrow"
	],
	ordinals: ["ord1:next", "ord1:row"],
	"shapes-2d-3d": [
		"shp1:name",
		"shp1:sides",
		"shp1:solid"
	],
	oclock: [
		"oc1:read",
		"oc1:digital",
		"oc1:later"
	]
};
var Y1_OTHER_SLOW_KEYS = [];
var Y1_OTHER_LADDER = [
	{
		id: "pattern-repeat",
		label: "Repeating patterns of three",
		tiny: "Repeating patterns",
		stage: "algebra",
		after: "before-after-20",
		tags: REP_TAGS,
		year: 1
	},
	{
		id: "days-week",
		label: "Days of the week",
		tiny: "Days of the week",
		stage: "measurement-geometry",
		after: "pattern-repeat",
		tags: DAY_TAGS,
		year: 1
	},
	{
		id: "ordinals",
		label: "First, second, third … tenth",
		tiny: "1st, 2nd, 3rd",
		stage: "place-value",
		after: "days-week",
		tags: ORD_TAGS$1,
		year: 1
	},
	{
		id: "shapes-2d-3d",
		label: "Naming flat and solid shapes",
		tiny: "Shapes and solids",
		stage: "measurement-geometry",
		after: "ordinals",
		tags: SHP_TAGS,
		year: 1
	},
	{
		id: "oclock",
		label: "O’clock times",
		tiny: "O’clock",
		stage: "measurement-geometry",
		after: "dbl-half-10",
		tags: OC_TAGS,
		year: 1
	}
];
//#endregion
//#region shared/maths/skillPacks/y3Number.ts
/**
* Year 3 ladder skills: Number (docs/plans/ladder-y3/PLAN.md, James's picks 4 Dec 2026). Built the way
* docs/plans/ladder-7-8/BUILD-SPEC.md says. James: easy, tidy, small numbers; no carrying or borrowing anywhere.
*
* Types:
*   place-1000      pv3:worth  pv3:make  pv3:split
*   compare-1000    cmp3:biggest  cmp3:smallest  cmp3:true
*   count-10-100    cnt3:more  cnt3:less  cnt3:next
*   odd-even-1000   oe3:even  oe3:odd  oe3:next
*   facts-hundreds  fh3:add  fh3:take  fh3:missing  fh3:cross
*   add-sub-1000    as3:ones  as3:tens  as3:hundreds  as3:two
*   missing-y3      miss3:add  miss3:take  miss3:times  miss3:true
*   count-back-y3   back3:twos  back3:threes
*   pattern-y3      pat3:up  pat3:down  pat3:gap
*   estimate-y3     est3:add  est3:take
*/
var plain$1 = (n) => String(n);
var dig$2 = (n, unit) => Math.floor(n / unit) % 10;
var digitsOf = (n) => String(n).split("").map(Number);
var pickFrom$2 = (r, list) => list[int(r, 0, list.length - 1)];
var seqParts = (shown) => [...shown.map((n) => `${n},`), "?"];
var seqSpoken$1 = (shown) => `${shown.join(", ")}, what comes next?`;
var PV_TAGS = ["MS.Y3.NUM.NS.P1", "MS.Y3.NUM.NS.P3"];
/** A 3-digit number and the hundreds (0) or tens (1) digit, which is not 0 and is the only one of its kind. */
var goodWorth = (n, pos) => {
	if (!isInt(n, 100, 999) || !isInt(pos, 0, 1)) return false;
	const ds = digitsOf(n);
	return ds[pos] >= 1 && ds.filter((d) => d === ds[pos]).length === 1;
};
var noZero = (n) => isInt(n, 111, 999) && !digitsOf(n).includes(0);
/** 608, 450, 720: one of the tens or ones is 0 and the other isn't. */
var twoParts = (n) => isInt(n, 100, 999) && dig$2(n, 10) === 0 !== (dig$2(n, 1) === 0);
var pvFamilies = [
	oneKey("pv3:worth", "What a digit is worth (in 472, the 7 is worth ?)", PV_TAGS, 2, (_k, r) => [int(r, 100, 999), int(r, 0, 1)], (_k, [n, pos]) => {
		if (!goodWorth(n, pos)) return null;
		const d = digitsOf(n)[pos];
		const answer = d * 10 ** (2 - pos);
		return withMistakes({
			parts: [
				"In",
				`${n},`,
				"the",
				String(d),
				"is worth",
				"?"
			],
			spoken: `In ${n}, the ${d} is worth what?`,
			answer,
			fact: `In ${n}, the ${d} is worth ${answer}`
		}, {
			"gave the digit": d,
			"one place too small": answer / 10,
			"one place too big": answer * 10,
			"counted the places from the wrong end": d * 10 ** pos,
			"gave the whole number": n
		});
	}),
	oneKey("pv3:make", "Putting a number together (300 + 40 + 6 = ?)", PV_TAGS, 1, (_k, r) => [int(r, 111, 999)], (_k, [n]) => {
		if (!noZero(n)) return null;
		const [h, t, o] = digitsOf(n);
		return withMistakes({
			parts: [
				plain$1(h * 100),
				"+",
				plain$1(t * 10),
				"+",
				plain$1(o),
				"=",
				"?"
			],
			spoken: `${h * 100} plus ${t * 10} plus ${o} equals what?`,
			answer: n,
			fact: `${h * 100} + ${t * 10} + ${o} = ${n}`
		}, {
			"added the digits": h + t + o,
			"swapped the tens and ones": h * 100 + o * 10 + t,
			"read it backwards": o * 100 + t * 10 + h,
			"left out the ones": h * 100 + t * 10
		});
	}),
	oneKey("pv3:split", "Splitting a number (608 = 600 + ?)", PV_TAGS, 1, (_k, r) => [int(r, 100, 999)], (_k, [n]) => {
		if (!twoParts(n)) return null;
		const h = Math.floor(n / 100) * 100;
		const answer = n - h;
		const d = Number(String(answer)[0]);
		return withMistakes({
			parts: [
				plain$1(n),
				"=",
				plain$1(h),
				"+",
				"?"
			],
			spoken: `${n} equals ${h} plus what?`,
			answer,
			fact: `${n} = ${h} + ${answer}`
		}, {
			"gave the digit only": d,
			"one place too small": answer / 10,
			"one place too big": answer * 10,
			"gave the whole number": n,
			"added instead": n + h
		});
	})
];
var CMP_TAGS = ["MS.Y3.NUM.NS.P2", "MS.Y3.ALG.ER.P1"];
/** Three different digits, none 0: the biggest number they make, or the smallest. */
var goodBig = (biggest, R) => {
	if (!noZero(R)) return false;
	const ds = digitsOf(R);
	if (new Set(ds).size !== 3) return false;
	const sorted = [...ds].sort((a, b) => biggest ? b - a : a - b).join("");
	return String(R) === sorted;
};
function bigSlips(R) {
	const [a, b, c] = digitsOf(R);
	return {
		"swapped the first two digits": `${b}${a}${c}`,
		"swapped the last two digits": `${a}${c}${b}`,
		"read the digits backwards": `${c}${b}${a}`,
		"went by the last digit": `${b}${c}${a}`,
		"went by the middle digit": `${c}${a}${b}`
	};
}
function bigFamily$1(key, biggest) {
	const word = biggest ? "biggest" : "smallest";
	return oneKey(key, `The ${word} of four numbers (403, 430, 340, 304)`, CMP_TAGS, 3, (_k, r) => {
		const pool = [
			1,
			2,
			3,
			4,
			5,
			6,
			7,
			8,
			9
		];
		const ds = Array.from({ length: 3 }, () => pool.splice(int(r, 0, pool.length - 1), 1)[0]).sort((a, b) => biggest ? b - a : a - b);
		return [Number(ds.join("")), ...rollPick(r)];
	}, (_k, [R, slot, salt]) => {
		if (!goodBig(biggest, R) || !goodPick(slot, salt)) return null;
		const made = pick({
			parts: [
				biggest ? "Biggest" : "Smallest",
				"=",
				"?"
			],
			spoken: `Which of these numbers is the ${word}?`,
			fact: `${R} is the ${word}`
		}, String(R), bigSlips(R), {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: `Which is ${word}?`
		} : null;
	});
}
/** Two 3-digit numbers with the same hundreds, a below b: 313 and 330. */
var goodPair = (a, b) => isInt(a, 100, 999) && isInt(b, 100, 999) && a < b && Math.floor(a / 100) === Math.floor(b / 100);
var cmpFamilies = [
	bigFamily$1("cmp3:biggest", true),
	bigFamily$1("cmp3:smallest", false),
	oneKey("cmp3:true", "Which one is true? (313 < 330, 313 > 330 ...)", CMP_TAGS, 4, (_k, r) => {
		for (;;) {
			const h = int(r, 1, 9) * 100;
			const a = h + int(r, 0, 99);
			const b = h + int(r, 0, 99);
			if (goodPair(Math.min(a, b), Math.max(a, b))) return [
				Math.min(a, b),
				Math.max(a, b),
				...rollPick(r)
			];
		}
	}, (_k, [a, b, slot, salt]) => {
		if (!goodPair(a, b) || !goodPick(slot, salt)) return null;
		const right = salt % 2 ? `${b} > ${a}` : `${a} < ${b}`;
		const named = salt % 2 ? {
			"the sign the wrong way": `${b} < ${a}`,
			"thought they were equal": `${b} = ${a}`,
			"the numbers swapped": `${a} > ${b}`,
			"read the sign backwards": `${a} = ${b}`
		} : {
			"the sign the wrong way": `${a} > ${b}`,
			"thought they were equal": `${a} = ${b}`,
			"the numbers swapped": `${b} < ${a}`,
			"read the sign backwards": `${b} = ${a}`
		};
		const made = pick({
			parts: [
				"Which",
				"is",
				"true?"
			],
			spoken: "Which one is true?",
			fact: `${right} is true`
		}, right, named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: "Which one is true?"
		} : null;
	})
];
var CNT_TAGS = ["MS.Y3.NUM.NS.P8"];
/** Only one digit changes: going up it is never a 9, going down never a 0. */
var stepOk = (n, step, up) => (step === 10 || step === 100) && isInt(n, 100, 999) && (up ? dig$2(n, step) <= 8 : dig$2(n, step) >= (step === 100 ? 2 : 1));
var stepNames = (n, step, up) => {
	const sign = up ? 1 : -1;
	return {
		"went the wrong way": n - sign * step,
		"changed the wrong place": n + sign * (step === 10 ? 100 : 10),
		"changed the ones": n + sign,
		"left the number as it was": n,
		"jumped twice": n + sign * 2 * step
	};
};
var rollStep = (_k, r) => [int(r, 100, 999), pickFrom$2(r, [10, 100])];
/** a, a ± step, a ± 2 step, a ± 3 step: the changing digit stays 0 to 9 (and the hundreds stays at least 1). */
var seqOk = (a, step, up) => {
	if (step !== 10 && step !== 100 || !isInt(a, 100, 999)) return false;
	const d = dig$2(a, step);
	return up ? d + 3 <= 9 : d - 3 >= (step === 100 ? 1 : 0);
};
var cntFamilies = [
	oneKey("cnt3:more", "Adding 10 or 100 (347 + 10)", CNT_TAGS, 2, rollStep, (_k, [n, step]) => {
		if (!stepOk(n, step, true)) return null;
		return withMistakes({
			parts: [
				plain$1(n),
				"+",
				plain$1(step),
				"=",
				"?"
			],
			spoken: `${n} plus ${step} equals what?`,
			answer: n + step,
			fact: `${n} + ${step} = ${n + step}`
		}, stepNames(n, step, true));
	}),
	oneKey("cnt3:less", "Taking away 10 or 100 (100 less than 562)", CNT_TAGS, 2, rollStep, (_k, [n, step]) => {
		if (!stepOk(n, step, false)) return null;
		return withMistakes({
			parts: [
				plain$1(step),
				"less than",
				plain$1(n),
				"=",
				"?"
			],
			spoken: `${step} less than ${n} equals what?`,
			answer: n - step,
			fact: `${step} less than ${n} is ${n - step}`
		}, stepNames(n, step, false));
	}),
	oneKey("cnt3:next", "Counting on or back in 10s or 100s (235, 245, 255, ?)", CNT_TAGS, 3, (_k, r) => [
		int(r, 100, 999),
		pickFrom$2(r, [10, 100]),
		int(r, 0, 1)
	], (_k, [a, step, dir]) => {
		if (!isInt(dir, 0, 1) || !seqOk(a, step, dir === 0)) return null;
		const sign = dir === 0 ? 1 : -1;
		const seq = [
			0,
			1,
			2,
			3
		].map((i) => a + sign * step * i);
		const last = seq[2];
		return withMistakes({
			parts: seqParts(seq.slice(0, 3)),
			prompt: "What comes next?",
			spoken: seqSpoken$1(seq.slice(0, 3)),
			answer: seq[3],
			fact: seq.join(", ")
		}, {
			"repeated the last number": last,
			"went backwards": last - sign * step,
			"changed the wrong place": last + sign * (step === 10 ? 100 : 10),
			"changed the ones": last + sign,
			"skipped one": last + sign * 2 * step
		});
	})
];
var OE_TAGS = ["MS.Y3.NUM.NS.K9"];
var isEven = (n) => n % 2 === 0;
/** Which of four numbers is even (or odd)? The other three end in digits of the other kind. Numbers 100 to 999. */
function oddEvenFamily(key, even) {
	const word = even ? "even" : "odd";
	return oneKey(key, `Which number is ${word}? (135, 278, 403, 999)`, OE_TAGS, 5, (_k, r) => {
		for (;;) {
			const R = int(r, 100, 999);
			const w1 = int(r, 100, 999);
			const w2 = int(r, 100, 999);
			if (isEven(R) === even && isEven(w1) !== even && isEven(w2) !== even && (/* @__PURE__ */ new Set([
				R,
				w1,
				w2
			])).size === 3) return [
				R,
				w1,
				w2,
				...rollPick(r)
			];
		}
	}, (_k, [R, w1, w2, slot, salt]) => {
		if (!([
			R,
			w1,
			w2
		].every((n) => isInt(n, 100, 999)) && isEven(R) === even && isEven(w1) !== even && isEven(w2) !== even && (/* @__PURE__ */ new Set([
			R,
			w1,
			w2
		])).size === 3) || !goodPick(slot, salt)) return null;
		const [x, y, z] = digitsOf(R);
		const named = {
			"a number of the wrong kind": String(w1),
			"another number of the wrong kind": String(w2),
			"one next to the answer": String(R + 1 <= 999 ? R + 1 : R - 1)
		};
		if (z > 0 && isEven(x) !== even) named["looked at the first digit"] = `${z}${y}${x}`;
		const made = pick({
			parts: [
				even ? "Even" : "Odd",
				"=",
				"?"
			],
			spoken: `Which number is ${word}?`,
			fact: `${R} is ${word}`
		}, String(R), named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: `Which number is ${word}?`
		} : null;
	});
}
var oeFamilies = [
	oddEvenFamily("oe3:even", true),
	oddEvenFamily("oe3:odd", false),
	oneKey("oe3:next", "The next even or odd number (the next even number after 586)", OE_TAGS, 2, (_k, r) => [int(r, 100, 996), int(r, 0, 1)], (_k, [n, even]) => {
		if (!isInt(n, 100, 996) || !isInt(even, 0, 1)) return null;
		if (isEven(n) !== (even === 1)) return null;
		const word = even ? "even" : "odd";
		const answer = n + 2;
		return withMistakes({
			parts: [
				"The",
				"next",
				word,
				"number",
				"after",
				plain$1(n),
				"is",
				"?"
			],
			spoken: `What is the next ${word} number after ${n}?`,
			answer,
			fact: `The next ${word} number after ${n} is ${answer}`
		}, {
			"gave the next number": n + 1,
			"gave the number": n,
			"went back": n - 2,
			"jumped too far": n + 4,
			"added 10": n + 10
		});
	})
];
var FH_TAGS = ["MS.Y3.NUM.OP.K1"];
var unitOk = (u) => u === 10 || u === 100;
var fhFamilies = [
	oneKey("fh3:add", "Adding tens or hundreds (700 + 200, 30 + 50)", FH_TAGS, 3, (_k, r) => [
		pickFrom$2(r, [10, 100]),
		int(r, 1, 8),
		int(r, 1, 8)
	], (_k, [u, a, b]) => {
		if (!unitOk(u) || !isInt(a, 1, 8) || !isInt(b, 1, 8) || a + b > 9) return null;
		const answer = (a + b) * u;
		return withMistakes({
			parts: [
				plain$1(a * u),
				"+",
				plain$1(b * u),
				"=",
				"?"
			],
			spoken: `${a * u} plus ${b * u} equals what?`,
			answer,
			fact: `${a * u} + ${b * u} = ${answer}`
		}, {
			"added the digits only": a + b,
			"one zero too many": answer * 10,
			"one zero too few": answer / 10,
			"one lot too many": answer + u,
			"one lot too few": answer - u
		});
	}),
	oneKey("fh3:take", "Taking away tens or hundreds (900 − 300, 90 − 40)", FH_TAGS, 3, (_k, r) => [
		pickFrom$2(r, [10, 100]),
		int(r, 2, 9),
		int(r, 1, 8)
	], (_k, [u, a, b]) => {
		if (!unitOk(u) || !isInt(a, 2, 9) || !isInt(b, 1, 8) || b >= a) return null;
		const answer = (a - b) * u;
		return withMistakes({
			parts: [
				plain$1(a * u),
				"−",
				plain$1(b * u),
				"=",
				"?"
			],
			spoken: `${a * u} take away ${b * u} equals what?`,
			answer,
			fact: `${a * u} − ${b * u} = ${answer}`
		}, {
			"took away the digits only": a - b,
			"added instead": (a + b) * u,
			"one zero too many": answer * 10,
			"one zero too few": answer / 10,
			"one lot too many": answer + u,
			"one lot too few": answer - u
		});
	}),
	oneKey("fh3:missing", "A missing ten or hundred (500 + ? = 800)", FH_TAGS, 3, (_k, r) => [
		pickFrom$2(r, [10, 100]),
		int(r, 1, 8),
		int(r, 2, 9)
	], (_k, [u, a, c]) => {
		if (!unitOk(u) || !isInt(a, 1, 8) || !isInt(c, 2, 9) || a >= c) return null;
		const answer = (c - a) * u;
		return withMistakes({
			parts: [
				plain$1(a * u),
				"+",
				"?",
				"=",
				plain$1(c * u)
			],
			spoken: `${a * u} plus what equals ${c * u}?`,
			answer,
			fact: `${a * u} + ${answer} = ${c * u}`
		}, {
			"gave the total": c * u,
			"added the two numbers": (a + c) * u,
			"gave the digit only": c - a,
			"one zero too many": answer * 10,
			"one lot too many": answer + u,
			"one lot too few": answer - u
		});
	}),
	oneKey("fh3:cross", "Tens past 100 (60 + 70 = 130)", FH_TAGS, 2, (_k, r) => [int(r, 2, 9), int(r, 2, 9)], (_k, [a, b]) => {
		if (!isInt(a, 2, 9) || !isInt(b, 2, 9) || a + b <= 10) return null;
		const answer = (a + b) * 10;
		return withMistakes({
			parts: [
				plain$1(a * 10),
				"+",
				plain$1(b * 10),
				"=",
				"?"
			],
			spoken: `${a * 10} plus ${b * 10} equals what?`,
			answer,
			fact: `${a * 10} + ${b * 10} = ${answer}`
		}, {
			"added the digits only": a + b,
			"forgot the hundred": answer - 100,
			"wrote the ones as hundreds": (a + b) * 100,
			"one ten too many": answer + 10,
			"one ten too few": answer - 10
		});
	})
];
var AS_TAGS = ["MS.Y3.NUM.OP.P2"];
var asFamilies = [
	oneKey("as3:ones", "Adding ones (329 + 3)", AS_TAGS, 2, (_k, r) => [int(r, 101, 998), int(r, 1, 8)], (_k, [n, k]) => {
		if (!isInt(n, 101, 998) || !isInt(k, 1, 8) || dig$2(n, 1) + k > 9) return null;
		const answer = n + k;
		return withMistakes({
			parts: [
				plain$1(n),
				"+",
				plain$1(k),
				"=",
				"?"
			],
			spoken: `${n} plus ${k} equals what?`,
			answer,
			fact: `${n} + ${k} = ${answer}`
		}, {
			"added to the tens": n + 10 * k,
			"added to the hundreds": n + 100 * k,
			"one too many": answer + 1,
			"one too few": answer - 1,
			"took away instead": n - k
		});
	}),
	oneKey("as3:tens", "Adding or taking away tens (329 + 60, 548 − 20)", AS_TAGS, 3, (_k, r) => [
		int(r, 100, 999),
		int(r, 1, 8),
		int(r, 0, 1)
	], (_k, [n, k, take]) => {
		if (!isInt(n, 100, 999) || !isInt(k, 1, 8) || !isInt(take, 0, 1)) return null;
		const t = dig$2(n, 10);
		if (take ? t < k : t + k > 9) return null;
		const sign = take ? -1 : 1;
		const answer = n + sign * 10 * k;
		return withMistakes({
			parts: [
				plain$1(n),
				take ? "−" : "+",
				plain$1(10 * k),
				"=",
				"?"
			],
			spoken: `${n} ${take ? "take away" : "plus"} ${10 * k} equals what?`,
			answer,
			fact: `${n} ${take ? "−" : "+"} ${10 * k} = ${answer}`
		}, {
			"changed the ones": n + sign * k,
			"changed the hundreds": n + sign * 100 * k,
			"went the wrong way": n - sign * 10 * k,
			"one ten too many": answer + sign * 10,
			"one ten too few": answer - sign * 10
		});
	}),
	oneKey("as3:hundreds", "Adding or taking away hundreds (548 − 200, 329 + 300)", AS_TAGS, 3, (_k, r) => [
		int(r, 100, 999),
		int(r, 1, 8),
		int(r, 0, 1)
	], (_k, [n, k, take]) => {
		if (!isInt(n, 100, 999) || !isInt(k, 1, 8) || !isInt(take, 0, 1)) return null;
		const h = dig$2(n, 100);
		if (take ? h <= k : h + k > 9) return null;
		const sign = take ? -1 : 1;
		const answer = n + sign * 100 * k;
		return withMistakes({
			parts: [
				plain$1(n),
				take ? "−" : "+",
				plain$1(100 * k),
				"=",
				"?"
			],
			spoken: `${n} ${take ? "take away" : "plus"} ${100 * k} equals what?`,
			answer,
			fact: `${n} ${take ? "−" : "+"} ${100 * k} = ${answer}`
		}, {
			"changed the tens": n + sign * 10 * k,
			"changed the ones": n + sign * k,
			"went the wrong way": n - sign * 100 * k,
			"one hundred too many": answer + sign * 100,
			"one hundred too few": answer - sign * 100
		});
	}),
	oneKey("as3:two", "Adding a 2-digit number, no carrying (132 + 45)", AS_TAGS, 2, (_k, r) => [int(r, 101, 988), int(r, 11, 88)], (_k, [n, m]) => {
		if (!isInt(n, 101, 988) || !isInt(m, 11, 88) || m % 10 === 0 || dig$2(n, 1) + dig$2(m, 1) > 9 || dig$2(n, 10) + dig$2(m, 10) > 9) return null;
		const answer = n + m;
		const t = Math.floor(m / 10), o = m % 10;
		return withMistakes({
			parts: [
				plain$1(n),
				"+",
				plain$1(m),
				"=",
				"?"
			],
			spoken: `${n} plus ${m} equals what?`,
			answer,
			fact: `${n} + ${m} = ${answer}`
		}, {
			"added the tens only": n + 10 * t,
			"added the ones only": n + o,
			"added the tens to the hundreds": n + 100 * t + o,
			"one ten too many": answer + 10,
			"one too many": answer + 1
		});
	})
];
var MISS_TAGS = ["MS.Y3.ALG.ER.P2"];
var TABLES$1 = [
	2,
	3,
	4,
	5,
	10
];
var missFamilies = [
	oneKey("miss3:add", "Missing number in an adding fact (8 + ? = 15)", MISS_TAGS, 3, (_k, r) => [
		int(r, 2, 9),
		int(r, 2, 9),
		int(r, 0, 1)
	], (_k, [a, b, flip]) => {
		if (!isInt(a, 2, 9) || !isInt(b, 2, 9) || !isInt(flip, 0, 1)) return null;
		const c = a + b;
		return withMistakes({
			parts: flip ? [
				"?",
				"+",
				plain$1(a),
				"=",
				plain$1(c)
			] : [
				plain$1(a),
				"+",
				"?",
				"=",
				plain$1(c)
			],
			spoken: flip ? `What plus ${a} equals ${c}?` : `${a} plus what equals ${c}?`,
			answer: b,
			fact: `${a} + ${b} = ${c}`
		}, {
			"gave the total": c,
			"added the two numbers": a + c,
			"gave the number in the sum": a === b ? a + 2 : a,
			"one too many": b + 1,
			"one too few": b - 1
		});
	}),
	oneKey("miss3:take", "Missing number in a take-away fact (? − 4 = 9, 15 − ? = 8)", MISS_TAGS, 3, (_k, r) => [
		int(r, 2, 9),
		int(r, 2, 9),
		int(r, 0, 1)
	], (_k, [a, b, front]) => {
		if (!isInt(a, 2, 9) || !isInt(b, 2, 9) || !isInt(front, 0, 1)) return null;
		const c = a + b;
		const answer = front ? c : a;
		return withMistakes({
			parts: front ? [
				"?",
				"−",
				plain$1(a),
				"=",
				plain$1(b)
			] : [
				plain$1(c),
				"−",
				"?",
				"=",
				plain$1(b)
			],
			spoken: front ? `What take away ${a} equals ${b}?` : `${c} take away what equals ${b}?`,
			answer,
			fact: `${c} − ${a} = ${b}`
		}, front ? {
			"took away instead": Math.abs(b - a),
			"gave a number in the sum": b,
			"one too many": c + 1,
			"one too few": c - 1,
			"gave the other number": a
		} : {
			"gave the answer of the sum": b,
			"added the two numbers": c + b,
			"one too many": a + 1,
			"one too few": a - 1,
			"gave the start number": c
		});
	}),
	oneKey("miss3:times", "Missing number in a times fact (? × 4 = 20)", MISS_TAGS, 3, (_k, r) => [
		pickFrom$2(r, TABLES$1),
		int(r, 2, 10),
		int(r, 0, 1)
	], (_k, [t, n, flip]) => {
		if (!TABLES$1.includes(t) || !isInt(n, 2, 10) || !isInt(flip, 0, 1) || n === t) return null;
		const c = t * n;
		return withMistakes({
			parts: flip ? [
				plain$1(t),
				"×",
				"?",
				"=",
				plain$1(c)
			] : [
				"?",
				"×",
				plain$1(t),
				"=",
				plain$1(c)
			],
			spoken: flip ? `${t} times what equals ${c}?` : `What times ${t} equals ${c}?`,
			answer: n,
			fact: `${n} × ${t} = ${c}`
		}, {
			"gave the total": c,
			"took away instead": c - t,
			"gave the table": t,
			"one too many": n + 1,
			"one too few": n - 1
		});
	}),
	oneKey("miss3:true", "Which fact is true? (? = 12: 7 + 5, 7 + 6, 8 + 5 ...)", MISS_TAGS, 5, (_k, r) => [
		int(r, 0, 1),
		int(r, 3, 9),
		int(r, 3, 9),
		...rollPick(r)
	], (_k, [kind, a, b, slot, salt]) => {
		if (!isInt(kind, 0, 1) || !isInt(a, 3, 9) || !isInt(b, 3, 9) || a === b || !goodPick(slot, salt)) return null;
		if (kind === 0 && a * b > 50) return null;
		if (kind === 0 && ![a, b].some((x) => [
			3,
			4,
			5
		].includes(x))) return null;
		const op = kind === 0 ? "×" : "+";
		const text = (x, y) => `${x} ${op} ${y}`;
		const total = kind === 0 ? a * b : a + b;
		const named = {
			[kind === 0 ? "one lot of the second number too many" : "one too many on the first number"]: text(a + 1, b),
			[kind === 0 ? "one lot of the second number too few" : "one too few on the first number"]: text(a - 1, b),
			[kind === 0 ? "one lot of the first number too many" : "one too many on the second number"]: text(a, b + 1),
			[kind === 0 ? "one lot of the first number too few" : "one too few on the second number"]: text(a, b - 1)
		};
		const made = pick({
			parts: [
				"?",
				"=",
				plain$1(total)
			],
			spoken: `Which one equals ${total}?`,
			fact: `${text(a, b)} = ${total}`
		}, text(a, b), named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: `Which one makes ${total}?`
		} : null;
	})
];
var BACK_TAGS = ["MS.Y3.NUM.NS.P7"];
/** From a multiple of the step, three numbers going down; the next one is 0 or more. */
var backOk = (step, a) => (step === 2 || step === 3) && a % step === 0 && isInt(a, 3 * step, step === 2 ? 40 : 36);
function backFamily(key, step) {
	return oneKey(key, `Counting back in ${step === 2 ? "twos" : "threes"} (${step === 2 ? "20, 18, 16, ?" : "27, 24, 21, ?"})`, BACK_TAGS, 1, (_k, r) => [step * int(r, 3, step === 2 ? 20 : 12)], (_k, [a]) => {
		if (!backOk(step, a)) return null;
		const shown = [
			a,
			a - step,
			a - 2 * step
		];
		const last = shown[2];
		return withMistakes({
			parts: seqParts(shown),
			prompt: "What comes next?",
			spoken: seqSpoken$1(shown),
			answer: last - step,
			fact: `${shown.join(", ")}, ${last - step}`
		}, {
			"repeated the last number": last,
			"counted up instead": last + step,
			"took away 1": last - 1,
			"jumped twice": last - 2 * step,
			"counted in the wrong size": last - (step === 2 ? 3 : 2)
		});
	});
}
var backFamilies = [backFamily("back3:twos", 2), backFamily("back3:threes", 3)];
var PAT_TAGS = ["MS.Y3.ALG.ER.P3"];
var patOk$1 = (start, step, up) => (step === 1 || step === 2) && (up ? isInt(start, 1, 100 - 4 * step) : isInt(start, 4 * step + 1, 100));
var patFamilies$1 = [
	oneKey("pat3:up", "A pattern that goes up in 1s or 2s (37, 39, 41, ?)", PAT_TAGS, 2, (_k, r) => [int(r, 1, 92), int(r, 1, 2)], (_k, [s, step]) => {
		if (!patOk$1(s, step, true)) return null;
		const shown = [
			s,
			s + step,
			s + 2 * step
		];
		const last = shown[2];
		return withMistakes({
			parts: seqParts(shown),
			prompt: "What comes next?",
			spoken: seqSpoken$1(shown),
			answer: last + step,
			fact: `${shown.join(", ")}, ${last + step}`
		}, {
			"repeated the last number": last,
			"went back": last - step,
			"jumped twice": last + 2 * step,
			"added 10": last + 10,
			"counted in the wrong size": last + (step === 1 ? 2 : 1)
		});
	}),
	oneKey("pat3:down", "A pattern that goes down in 1s or 2s (50, 48, 46, ?)", PAT_TAGS, 2, (_k, r) => [int(r, 9, 100), int(r, 1, 2)], (_k, [s, step]) => {
		if (!patOk$1(s, step, false)) return null;
		const shown = [
			s,
			s - step,
			s - 2 * step
		];
		const last = shown[2];
		return withMistakes({
			parts: seqParts(shown),
			prompt: "What comes next?",
			spoken: seqSpoken$1(shown),
			answer: last - step,
			fact: `${shown.join(", ")}, ${last - step}`
		}, {
			"repeated the last number": last,
			"counted up instead": last + step,
			"jumped twice": last - 2 * step,
			"took away 10": last - 10,
			"counted in the wrong size": last - (step === 1 ? 2 : 1)
		});
	}),
	oneKey("pat3:gap", "The missing number in a pattern (22, 24, ?, 28)", PAT_TAGS, 3, (_k, r) => [
		int(r, 1, 92),
		int(r, 1, 2),
		int(r, 1, 2)
	], (_k, [s, step, gap]) => {
		if (!patOk$1(s, step, true) || !isInt(gap, 1, 2)) return null;
		const seq = [
			0,
			1,
			2,
			3
		].map((i) => s + i * step);
		return withMistakes({
			parts: seq.map((n, i) => i === gap ? "?," : i === 3 ? String(n) : `${n},`),
			prompt: "What number is missing?",
			spoken: `${seq.map((n, i) => i === gap ? "what" : String(n)).join(", ")}. What number is missing?`,
			answer: seq[gap],
			fact: seq.join(", ")
		}, {
			"repeated the number before": seq[gap - 1],
			"gave the number after": seq[gap + 1],
			"gave the step": step,
			"added 10": seq[gap - 1] + 10,
			"jumped twice": seq[gap - 1] + 2 * step + (step === 2 ? 0 : 1)
		});
	})
];
var EST_TAGS = ["MS.Y3.NUM.NS.P6"];
/** A number close to a round one: within 2 of a ten (2-digit) or within 10 of a hundred (3-digit), and not round itself. */
var nearRound = (n, unit) => {
	const r = Math.round(n / unit) * unit;
	return n !== r && Math.abs(n - r) <= (unit === 10 ? 2 : 10) && r > 0;
};
var estOk = (unit, a, b, take) => {
	if (unit === 10 ? !(isInt(a, 11, 98) && isInt(b, 11, 98)) : !(isInt(a, 101, 989) && isInt(b, 101, 989))) return false;
	if (unit !== 10 && unit !== 100) return false;
	if (!nearRound(a, unit) || !nearRound(b, unit)) return false;
	const ra = Math.round(a / unit) * unit, rb = Math.round(b / unit) * unit;
	return take ? ra > rb : ra + rb <= 10 * unit;
};
function estFamily(key, take) {
	return oneKey(key, take ? "Estimating a take-away (702 − 298 is about ?)" : "Estimating a sum (198 + 403 is about ?)", EST_TAGS, 5, (_k, r) => {
		const unit = pickFrom$2(r, [10, 100]);
		const near = (lo, hi) => int(r, lo, hi) * unit + (int(r, 0, 1) ? 1 : -1) * int(r, 1, unit === 10 ? 2 : 10);
		return [
			unit,
			near(1, 9),
			near(1, 9),
			...rollPick(r)
		];
	}, (_k, [unit, a, b, slot, salt]) => {
		if (!estOk(unit, a, b, take) || !goodPick(slot, salt)) return null;
		const ra = Math.round(a / unit) * unit, rb = Math.round(b / unit) * unit;
		const right = take ? ra - rb : ra + rb;
		const named = {
			"rounded one number the wrong way": String(right + unit),
			"rounded the other number the wrong way": String(right - unit),
			[take ? "added instead" : "took away instead"]: String(take ? ra + rb : Math.abs(ra - rb)),
			"rounded both the wrong way": String(right + 2 * unit)
		};
		for (const [k, v] of Object.entries(named)) if (Number(v) <= 0) delete named[k];
		const op = take ? "−" : "+";
		const made = pick({
			parts: [
				plain$1(a),
				op,
				plain$1(b),
				"is about",
				"?"
			],
			spoken: `${a} ${take ? "take away" : "plus"} ${b} is about what?`,
			fact: `${a} ${op} ${b} is about ${ra} ${op} ${rb} = ${right}`
		}, String(right), named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: `Round each number to the nearest ${unit}.`
		} : null;
	});
}
var estFamilies = [estFamily("est3:add", false), estFamily("est3:take", true)];
var Y3_NUMBER_FAMILIES = Object.fromEntries([
	...pvFamilies,
	...cmpFamilies,
	...cntFamilies,
	...oeFamilies,
	...fhFamilies,
	...asFamilies,
	...missFamilies,
	...backFamilies,
	...patFamilies$1,
	...estFamilies
].map((f) => [f.keys[0], f]));
var Y3_NUMBER_SKILL_KEYS = {
	"place-1000": [
		"pv3:worth",
		"pv3:make",
		"pv3:split"
	],
	"compare-1000": [
		"cmp3:biggest",
		"cmp3:smallest",
		"cmp3:true"
	],
	"count-10-100": [
		"cnt3:more",
		"cnt3:less",
		"cnt3:next"
	],
	"odd-even-1000": [
		"oe3:even",
		"oe3:odd",
		"oe3:next"
	],
	"facts-hundreds": [
		"fh3:add",
		"fh3:take",
		"fh3:missing",
		"fh3:cross"
	],
	"add-sub-1000": [
		"as3:ones",
		"as3:tens",
		"as3:hundreds",
		"as3:two"
	],
	"missing-y3": [
		"miss3:add",
		"miss3:take",
		"miss3:times",
		"miss3:true"
	],
	"count-back-y3": ["back3:twos", "back3:threes"],
	"pattern-y3": [
		"pat3:up",
		"pat3:down",
		"pat3:gap"
	],
	"estimate-y3": ["est3:add", "est3:take"]
};
/** 132 + 45: two places to add. */
var Y3_NUMBER_SLOW_KEYS = ["as3:two"];
var Y3_NUMBER_LADDER = [
	{
		id: "place-1000",
		label: "Place value to 1000",
		tiny: "Place value to 1000",
		stage: "place-value",
		after: "times-0-1",
		tags: PV_TAGS,
		year: 3
	},
	{
		id: "compare-1000",
		label: "Comparing numbers to 1000",
		tiny: "Compare to 1000",
		stage: "place-value",
		after: "place-1000",
		tags: CMP_TAGS,
		year: 3
	},
	{
		id: "count-10-100",
		label: "Counting in 10s and 100s from any number",
		tiny: "Count in 10s, 100s",
		stage: "place-value",
		after: "compare-1000",
		tags: CNT_TAGS,
		year: 3
	},
	{
		id: "odd-even-1000",
		label: "Odd and even numbers to 1000",
		tiny: "Odd and even",
		stage: "place-value",
		after: "count-10-100",
		tags: OE_TAGS,
		year: 3
	},
	{
		id: "facts-hundreds",
		label: "Facts with tens and hundreds (700 + 200)",
		tiny: "Tens and hundreds",
		stage: "place-value",
		after: "double-half-big",
		tags: FH_TAGS,
		year: 3
	},
	{
		id: "add-sub-1000",
		label: "Adding and taking away to 1000 in your head",
		tiny: "+ and − to 1000",
		stage: "place-value",
		after: "facts-hundreds",
		tags: AS_TAGS,
		year: 3
	},
	{
		id: "missing-y3",
		label: "Missing numbers and true or false (8 + ? = 15)",
		tiny: "Missing numbers",
		stage: "algebra",
		after: "add-sub-1000",
		tags: MISS_TAGS,
		year: 3
	},
	{
		id: "count-back-y3",
		label: "Counting back in 2s and 3s",
		tiny: "Count back 2s, 3s",
		stage: "place-value",
		after: "tables-3",
		tags: BACK_TAGS,
		year: 3
	},
	{
		id: "pattern-y3",
		label: "Growing patterns in 1s and 2s",
		tiny: "Patterns in 1s, 2s",
		stage: "algebra",
		after: "count-back-y3",
		tags: PAT_TAGS,
		year: 3
	},
	{
		id: "estimate-y3",
		label: "Estimating by rounding to 10 or 100",
		tiny: "Estimating",
		stage: "rounding",
		after: "money-y4",
		tags: EST_TAGS,
		year: 3
	}
];
//#endregion
//#region shared/maths/skillPacks/y4Measure.ts
/**
* Year 4 card (Measure), docs/plans/ladder-y4/PLAN.md. Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
*
* Fluency and instant recall only (James): one typed number or one tap of four in about 8 seconds, easy tidy numbers,
* nothing to stop and work out. Nothing here is two-step, so Y4_MEASURE_SLOW_KEYS is empty.
*
* Types:
*   time-days-weeks : days4:weeks  days4:hours  days4:minutes
*   metric-mixed    : mix4:cm  mix4:ml  mix4:g
*   turns-degrees   : turn4:deg  turn4:name
*   polygon-sides   : poly4:sides  poly4:name
*   clock-minute    : clk4:read
*   time-past-to    : pt4:to  pt4:quarter  pt4:words
*/
var DAYS_TAGS = ["MS.Y4.MEA.ME.P11"];
var MIX_TAGS = ["MS.Y4.MEA.ME.P2"];
var TURN_TAGS$1 = ["MS.Y4.MEA.ME.P8"];
var POLY_TAGS = ["MS.Y4.GEO.SH.P1"];
var CLOCK_TAGS = ["MS.Y3.MEA.ME.P7", "MS.Y4.MEA.ME.P9"];
var PASTTO_TAGS = ["MS.Y3.MEA.ME.P7", "MS.Y4.MEA.ME.P9"];
var pad = (n) => String(n).padStart(2, "0");
var wrap12 = (h) => (h - 1 + 12) % 12 + 1;
var clockTime = (h, m) => `${h}:${pad(m)}`;
var plural = (n, one, many) => n === 1 ? one : many;
/** A typed question: whole-number answer, wrong choices only from named slips (and never zero). */
function typed$1(base, named) {
	return withMistakes({
		...base,
		answer: tidy(base.answer)
	}, named, { ok: (n) => n > 0 });
}
/** A pick question with a prompt and (optionally) a picture. */
function tap(made, extra) {
	return made && {
		...made,
		...extra
	};
}
/** "3 weeks = ? days": a week is 7 days. */
var weeks = oneKey("days4:weeks", "Weeks to days (3 weeks)", DAYS_TAGS, 1, (_k, r) => [int(r, 1, 4)], (_k, [k]) => {
	if (!isInt(k, 1, 4)) return null;
	const a = 7 * k;
	return typed$1({
		parts: [
			`${k} ${plural(k, "week", "weeks")}`,
			"=",
			"?",
			"days"
		],
		spoken: `${k} ${plural(k, "week", "weeks")} equals how many days?`,
		answer: a
	}, {
		"used 5 days in a week": 5 * k,
		"used 6 days in a week": 6 * k,
		"used 10 days in a week": 10 * k,
		"used 8 days in a week": 8 * k,
		"added 7 to the weeks": k + 7,
		"gave the weeks": k
	});
});
/** "2 days = ? hours" (1 or 2 days) and "48 hours = ? days" (24, 48 or 72): a day is 24 hours. */
var hours = oneKey("days4:hours", "Days and hours (2 days, 48 hours)", DAYS_TAGS, 2, (_k, r) => {
	const dir = int(r, 0, 1);
	return [dir, int(r, 1, dir === 0 ? 2 : 3)];
}, (_k, [dir, n]) => {
	if (!isInt(dir, 0, 1) || !isInt(n, 1, dir === 0 ? 2 : 3)) return null;
	if (dir === 0) return typed$1({
		parts: [
			`${n} ${plural(n, "day", "days")}`,
			"=",
			"?",
			"hours"
		],
		spoken: `${n} ${plural(n, "day", "days")} equals how many hours?`,
		answer: 24 * n
	}, {
		"used 12 hours in a day": 12 * n,
		"used 60 hours in a day": 60 * n,
		"used 20 hours in a day": 20 * n,
		"used 100 hours in a day": 100 * n,
		"gave the days": n,
		"used 10 hours in a day": 10 * n
	});
	const h = 24 * n;
	return typed$1({
		parts: [
			`${h} hours`,
			"=",
			"?",
			"days"
		],
		spoken: `${h} hours equals how many days?`,
		answer: n
	}, {
		"used 12 hours in a day": h / 12,
		"used 8 hours in a day": h / 8,
		"used 6 hours in a day": h / 6,
		"gave the hours": h,
		"one day too many": n + 1,
		"two days too many": n + 2
	});
});
/** "2 minutes = ? seconds" (1 to 3 minutes) and "120 seconds = ? minutes": a minute is 60 seconds. */
var minutes = oneKey("days4:minutes", "Minutes and seconds (2 minutes, 120 seconds)", DAYS_TAGS, 2, (_k, r) => [int(r, 0, 1), int(r, 1, 3)], (_k, [dir, n]) => {
	if (!isInt(dir, 0, 1) || !isInt(n, 1, 3)) return null;
	if (dir === 0) return typed$1({
		parts: [
			`${n} ${plural(n, "minute", "minutes")}`,
			"=",
			"?",
			"seconds"
		],
		spoken: `${n} ${plural(n, "minute", "minutes")} equals how many seconds?`,
		answer: 60 * n
	}, {
		"used 100 seconds in a minute": 100 * n,
		"used 10 seconds in a minute": 10 * n,
		"used 30 seconds in a minute": 30 * n,
		"gave the minutes": n,
		"one minute too many": 60 * (n + 1),
		"one minute too few": 60 * (n - 1)
	});
	const s = 60 * n;
	return typed$1({
		parts: [
			`${s} seconds`,
			"=",
			"?",
			"minutes"
		],
		spoken: `${s} seconds equals how many minutes?`,
		answer: n
	}, {
		"gave the seconds": s,
		"divided by 10": s / 10,
		"divided by 30": s / 30,
		"one minute too many": n + 1,
		"two minutes too many": n + 2,
		"divided by 20": s / 20
	});
});
/** [big unit, small unit, small units in one big unit, how the big unit is said, how the small unit is said]. */
var MIX = {
	cm: [
		"m",
		"cm",
		100,
		["metre", "metres"],
		["centimetre", "centimetres"]
	],
	ml: [
		"L",
		"mL",
		1e3,
		["litre", "litres"],
		["millilitre", "millilitres"]
	],
	g: [
		"kg",
		"g",
		1e3,
		["kilogram", "kilograms"],
		["gram", "grams"]
	]
};
/** `big` of the big unit and `small` left over: "1 m 23 cm = ? cm", "2 L 500 mL = ? mL", or (small 0) "3 kg = ? g". */
function mixed(kind, big, small) {
	const [B, S, per, bigWords, smallWords] = MIX[kind];
	const tens = kind === "cm";
	if (small === 0) {
		if (!isInt(big, 2, 9)) return null;
	} else {
		if (!isInt(big, 1, 4)) return null;
		if (tens ? !isInt(small, 10, 99) : small % 100 !== 0 || !isInt(small / 100, 1, 9)) return null;
	}
	const a = big * per + small;
	const shown = small === 0 ? `${big} ${B}` : `${big} ${B} ${small} ${S}`;
	const said = small === 0 ? `${big} ${plural(big, ...bigWords)}` : `${big} ${plural(big, ...bigWords)} ${small} ${plural(small, ...smallWords)}`;
	const named = small === 0 ? {
		[`gave the ${B}`]: big,
		"used 10 for each": 10 * big,
		"used 100 for each": 100 * big,
		"used 1000 for each": 1e3 * big,
		"used 10 000 for each": 1e4 * big
	} : {
		[`forgot the ${B}`]: small,
		"added the two numbers": big + small,
		"one zero too few": big * per / 10 + small,
		"one zero too many": big * per * 10 + small,
		"wrote the small number first": Number(`${small}${big}`)
	};
	return typed$1({
		parts: [
			shown,
			"=",
			"?",
			S
		],
		spoken: `${said} equals how many ${smallWords[1]}?`,
		answer: a
	}, named);
}
var mixRoll = (kind) => (_k, r) => {
	if (int(r, 0, 2) === 0) return [int(r, 2, 9), 0];
	return [int(r, 1, 4), kind === "cm" ? int(r, 10, 99) : 100 * int(r, 1, 9)];
};
var cm = oneKey("mix4:cm", "Metres and centimetres (1 m 23 cm in cm)", MIX_TAGS, 2, mixRoll("cm"), (_k, [b, s]) => mixed("cm", b, s));
var ml = oneKey("mix4:ml", "Litres and millilitres (2 L 500 mL in mL)", MIX_TAGS, 2, mixRoll("ml"), (_k, [b, s]) => mixed("ml", b, s));
var gr = oneKey("mix4:g", "Kilograms and grams (1 kg 500 g in g)", MIX_TAGS, 2, mixRoll("g"), (_k, [b, s]) => mixed("g", b, s));
/** [what the turn is called on the screen, its label as a pick, degrees]. */
var TURNS = [
	[
		"A quarter turn",
		"quarter",
		90
	],
	[
		"A half turn",
		"half",
		180
	],
	[
		"A three-quarter turn",
		"three-quarter",
		270
	],
	[
		"A whole turn",
		"whole",
		360
	]
];
/** The angle picture for a turn under a whole one (a whole turn is back where you began: nothing to draw). */
var turnFigure = (deg) => deg < 360 ? { figure: {
	kind: "angle",
	degrees: deg
} } : {};
/** "A quarter turn is ?°". */
var deg = oneKey("turn4:deg", "Degrees in a turn (a quarter turn)", TURN_TAGS$1, 1, (_k, r) => [int(r, 0, 3)], (_k, [i]) => {
	if (!isInt(i, 0, 3)) return null;
	const [name, , d] = TURNS[i];
	const named = {};
	for (const [, label, od] of TURNS) if (od !== d) named[`gave the ${label} turn`] = od;
	return withMistakes({
		parts: [
			name,
			"is",
			"?°"
		],
		spoken: `${name} is how many degrees?`,
		answer: d,
		...turnFigure(d)
	}, named);
});
/** "270° is a ? turn": quarter, half, three-quarter or whole. */
var turnName = oneKey("turn4:name", "Name of a turn from degrees (270°)", TURN_TAGS$1, 3, (_k, r) => [int(r, 0, 3), ...rollPick(r)], (_k, [i, slot, salt]) => {
	if (!isInt(i, 0, 3) || !goodPick(slot, salt)) return null;
	const [, right, d] = TURNS[i];
	const named = {};
	for (const [, label] of TURNS) if (label !== right) named[`mixed up ${right} with ${label}`] = label;
	return tap(pick({
		parts: [
			`${d}°`,
			"is a",
			"?",
			"turn"
		],
		spoken: `${d} degrees is what kind of turn?`,
		fact: `${d}° is a ${right} turn`
	}, right, named, {
		slot,
		salt
	}), {
		prompt: "What kind of turn is it?",
		...turnFigure(d)
	});
});
/** [sides, name]: 11 (hendecagon) is left out. */
var POLYGONS = [
	[3, "triangle"],
	[4, "quadrilateral"],
	[5, "pentagon"],
	[6, "hexagon"],
	[7, "heptagon"],
	[8, "octagon"],
	[9, "nonagon"],
	[10, "decagon"],
	[12, "dodecagon"]
];
/** The other shapes, nearest first (by place in the list). */
var neighbours = (i, count) => POLYGONS.map((p, k) => [p, k]).filter(([, k]) => k !== i).sort((a, b) => Math.abs(a[1] - i) - Math.abs(b[1] - i) || a[1] - b[1]).slice(0, count).map(([p]) => p);
/** "An octagon has ? sides". */
var sides = oneKey("poly4:sides", "Sides of a named shape (an octagon)", POLY_TAGS, 1, (_k, r) => [int(r, 0, 8)], (_k, [i]) => {
	if (!isInt(i, 0, 8)) return null;
	const [n, name] = POLYGONS[i];
	const a = name === "octagon" ? "An" : "A";
	const named = {};
	for (const [on, oname] of neighbours(i, 4)) named[`mixed up with a ${oname}`] = on;
	return withMistakes({
		parts: [
			`${a} ${name}`,
			"has",
			"?",
			"sides"
		],
		spoken: `How many sides has ${a.toLowerCase()} ${name}?`,
		answer: n
	}, named);
});
/** A plain picture for the shapes the figure kit can draw. */
var POLY_FIGURE = {
	3: {
		kind: "shape",
		name: "equilateral"
	},
	4: {
		kind: "shape",
		name: "square"
	},
	5: {
		kind: "shape",
		name: "pentagon"
	},
	6: {
		kind: "shape",
		name: "hexagon"
	},
	8: {
		kind: "shape",
		name: "octagon"
	}
};
/** "A shape with 6 sides is a ?": hexagon, with its neighbours as the other choices. */
var polyName = oneKey("poly4:name", "Name of a shape from its sides (6 sides)", POLY_TAGS, 3, (_k, r) => [int(r, 0, 8), ...rollPick(r)], (_k, [i, slot, salt]) => {
	if (!isInt(i, 0, 8) || !goodPick(slot, salt)) return null;
	const [n, name] = POLYGONS[i];
	const named = {};
	for (const [, oname] of neighbours(i, 4)) named[`mixed up ${name} with ${oname}`] = oname;
	return tap(pick({
		parts: [
			`A shape with ${n} sides`,
			"is a",
			"?"
		],
		spoken: `A shape with ${n} sides is a what?`,
		fact: `A shape with ${n} sides is a ${name}`
	}, name, named, {
		slot,
		salt
	}), {
		prompt: "What is the shape called?",
		...POLY_FIGURE[n] ? { figure: POLY_FIGURE[n] } : {}
	});
});
var CLOCK_PROMPT = "What time does the clock show?";
/** "Short hand between 4 and 5, long hand 2 marks past the 7: ?": a time to the nearest minute (4:37). */
var read = oneKey("clk4:read", "Read a clock to the minute (4:37)", CLOCK_TAGS, 5, (_k, r) => [
	int(r, 1, 12),
	int(r, 0, 11),
	int(r, 1, 4),
	...rollPick(r)
], (_k, [h, f, e, slot, salt]) => {
	if (!isInt(h, 1, 12) || !isInt(f, 0, 11) || !isInt(e, 1, 4) || !goodPick(slot, salt)) return null;
	const m = 5 * f + e;
	const next = wrap12(h + 1);
	const right = clockTime(h, m);
	const number = f === 0 ? 12 : f;
	const parts = [
		`Short hand between ${h} and ${next},`,
		`long hand ${e} ${plural(e, "mark", "marks")} past the ${number}:`,
		"?"
	];
	const named = {
		"read the hour as the next one": clockTime(next, m),
		"counted the minutes the wrong way from 12": clockTime(h, 60 - m),
		"swapped the two hands": clockTime(wrap12(f), h * 5 % 60),
		"left off the little marks": clockTime(h, 5 * f),
		"read the minute hand number as minutes": clockTime(h, number)
	};
	if (5 * f - e > 0) named["counted the marks back from the number"] = clockTime(h, 5 * f - e);
	return tap(pick({
		parts,
		spoken: `The short hand is between ${h} and ${next}. The long hand is ${e} ${plural(e, "mark", "marks")} past the ${number}. What time does the clock show?`,
		fact: `Short hand between ${h} and ${next}, long hand ${e} ${plural(e, "mark", "marks")} past the ${number} is ${right}`
	}, right, named, {
		slot,
		salt
	}), {
		prompt: CLOCK_PROMPT,
		figure: {
			kind: "clock",
			hour: h,
			minute: m
		}
	});
});
/** "7:50 is ? minutes to 8": minutes in fives, with the clock. */
var toHour = oneKey("pt4:to", "Minutes to the next hour (7:50)", PASTTO_TAGS, 2, (_k, r) => [int(r, 1, 12), int(r, 0, 4)], (_k, [h, k]) => {
	if (!isInt(h, 1, 12) || !isInt(k, 0, 4)) return null;
	const m = 35 + 5 * k;
	const next = wrap12(h + 1);
	const a = 60 - m;
	return typed$1({
		parts: [
			clockTime(h, m),
			"is",
			"?",
			`minutes to ${next}`
		],
		spoken: `${h}:${pad(m)} is how many minutes to ${next}?`,
		figure: {
			kind: "clock",
			hour: h,
			minute: m
		},
		answer: a
	}, {
		"gave the minutes": m,
		"took the minutes from 100": 100 - m,
		"counted from half past": m - 30,
		"counted five too many": a + 5,
		"counted five too few": a - 5,
		"counted ten too many": a + 10
	});
});
/** [what is said, minutes after the hour]. */
var QUARTERS = [
	["Quarter to", 45],
	["Quarter past", 15],
	["Half past", 30]
];
/** "Quarter to 4 is 3:?", "Quarter past 4 is 4:?", "Half past 4 is 4:?". */
var quarter = oneKey("pt4:quarter", "Quarter and half past or to (quarter to 4)", PASTTO_TAGS, 2, (_k, r) => [int(r, 0, 2), int(r, 1, 12)], (_k, [t, h]) => {
	if (!isInt(t, 0, 2) || !isInt(h, 1, 12)) return null;
	const [say, a] = QUARTERS[t];
	const hour = t === 0 ? wrap12(h - 1) : h;
	const named = t === 0 ? {
		"mixed up to and past": 15,
		"used half past": 30,
		"said a quarter is 25": 25,
		"wrote the hour as the minutes": h
	} : t === 1 ? {
		"mixed up past and to": 45,
		"used half past": 30,
		"said a quarter is 25": 25,
		"wrote the hour as the minutes": h
	} : {
		"used a quarter past": 15,
		"used a quarter to": 45,
		"said half is 50": 50,
		"wrote the hour as the minutes": h
	};
	return typed$1({
		parts: [
			`${say} ${h}`,
			"is",
			`${hour}:`,
			"?"
		],
		prompt: "On a digital clock",
		spoken: `${say} ${h} is the same as ${hour} and how many minutes, on a digital clock?`,
		answer: a
	}, named);
});
/** [how many minutes, shown] for the "25 past 3" words. */
var MINUTE_WORDS = [
	5,
	10,
	20,
	25
];
var Y4_MEASURE_FAMILIES = {
	"days4:weeks": weeks,
	"days4:hours": hours,
	"days4:minutes": minutes,
	"mix4:cm": cm,
	"mix4:ml": ml,
	"mix4:g": gr,
	"turn4:deg": deg,
	"turn4:name": turnName,
	"poly4:sides": sides,
	"poly4:name": polyName,
	"clk4:read": read,
	"pt4:to": toHour,
	"pt4:quarter": quarter,
	"pt4:words": oneKey("pt4:words", "Minutes past and to in words (25 past 3)", PASTTO_TAGS, 5, (_k, r) => [
		int(r, 0, 1),
		int(r, 0, 3),
		int(r, 1, 12),
		...rollPick(r)
	], (_k, [to, mi, h, slot, salt]) => {
		if (!isInt(to, 0, 1) || !isInt(mi, 0, 3) || !isInt(h, 1, 12) || !goodPick(slot, salt)) return null;
		const m = MINUTE_WORDS[mi];
		const before = wrap12(h - 1);
		const next = wrap12(h + 1);
		const swapped = clockTime(wrap12(m / 5), h * 5 % 60);
		let right;
		let named;
		if (to === 0) {
			right = clockTime(h, m);
			named = {
				"used to instead of past": clockTime(before, 60 - m),
				"counted the minutes from 60": clockTime(h, 60 - m),
				"swapped the two hands": swapped,
				"read the hour as the next one": clockTime(next, m)
			};
		} else {
			right = clockTime(before, 60 - m);
			named = {
				"used past instead of to": clockTime(h, m),
				"forgot to go back an hour": clockTime(h, 60 - m),
				"swapped the two hands": swapped,
				"read the hour as the next one": clockTime(next, 60 - m)
			};
		}
		const say = `${m} ${to === 0 ? "past" : "to"} ${h}`;
		return tap(pick({
			parts: [
				say,
				"is",
				"?"
			],
			spoken: `${say} is which time?`,
			fact: `${say} is ${right}`
		}, right, named, {
			slot,
			salt
		}), { prompt: "Which time is it?" });
	})
};
var Y4_MEASURE_SKILL_KEYS = {
	"time-days-weeks": [
		"days4:weeks",
		"days4:hours",
		"days4:minutes"
	],
	"metric-mixed": [
		"mix4:cm",
		"mix4:ml",
		"mix4:g"
	],
	"turns-degrees": ["turn4:deg", "turn4:name"],
	"polygon-sides": ["poly4:sides", "poly4:name"],
	"clock-minute": ["clk4:read"],
	"time-past-to": [
		"pt4:to",
		"pt4:quarter",
		"pt4:words"
	]
};
/** Every type is one step: none needs the longer 12 seconds. */
var Y4_MEASURE_SLOW_KEYS = [];
var Y4_MEASURE_LADDER = [
	{
		id: "time-days-weeks",
		label: "Days, weeks and hours",
		tiny: "Days and weeks",
		stage: "measurement-geometry",
		after: "tables-7",
		tags: DAYS_TAGS,
		year: 4
	},
	{
		id: "metric-mixed",
		label: "Metres and centimetres, litres and millilitres, kilograms and grams",
		tiny: "Mixed units",
		stage: "measurement-geometry",
		after: "time-days-weeks",
		tags: MIX_TAGS,
		year: 4
	},
	{
		id: "turns-degrees",
		label: "Turns and degrees",
		tiny: "Turns and degrees",
		stage: "measurement-geometry",
		after: "metric-mixed",
		tags: TURN_TAGS$1,
		year: 4
	},
	{
		id: "polygon-sides",
		label: "Shape names up to 12 sides",
		tiny: "Shape names",
		stage: "measurement-geometry",
		after: "turns-degrees",
		tags: POLY_TAGS,
		year: 4
	},
	{
		id: "clock-minute",
		label: "Clock to the nearest minute",
		tiny: "Clock to the minute",
		stage: "measurement-geometry",
		after: "clock-read",
		tags: CLOCK_TAGS,
		year: 3
	},
	{
		id: "time-past-to",
		label: "Minutes past and minutes to",
		tiny: "Minutes past and to",
		stage: "measurement-geometry",
		after: "clock-minute",
		tags: PASTTO_TAGS,
		year: 3
	}
];
//#endregion
//#region shared/maths/skillPacks/patNumber.ts
/**
* PAT Maths gap skills (patNumber), docs/plans/ladder-pat/PLAN.md. James's picks 5 Dec 2026 NZ. Built the way
* docs/plans/ladder-7-8/BUILD-SPEC.md says. Fluency only: one typed number or one tap of four, friendly numbers.
* These close gaps found in a real PAT Maths test: every question here is our own (never a copy of a PAT item).
*
* Types:
*   order-numbers   ord3:list  ord3:between
*   tens-in         tensin:tens  tensin:money  tensin:hundreds
*   ordinals-big    ordb:after  ordb:line
*   add-2digit      add2d:add  add2d:take  add2d:take1                       (all 12 s)
*   story-100       sty3:add  sty3:take  sty3:three  sty3:times  sty3:share  (all 12 s)
*   tidy-tricks     tidy:minus99  tidy:plus98 (12 s)  tidy:which
*/
var plain = (n) => String(n);
var pickFrom$1 = (r, list) => list[int(r, 0, list.length - 1)];
var dig$1 = (n, unit) => Math.floor(n / unit) % 10;
/** 1st, 2nd, 3rd, 4th ... 11th, 12th, 13th ... 21st, 22nd, 23rd ... 111th, 112th, 113th. */
function ordinal$1(n) {
	const last2 = n % 100;
	if (last2 >= 11 && last2 <= 13) return `${n}th`;
	const last = n % 10;
	return `${n}${last === 1 ? "st" : last === 2 ? "nd" : last === 3 ? "rd" : "th"}`;
}
var GIRLS = [
	"Aroha",
	"Mere",
	"Ana",
	"Kiri",
	"Mia"
];
var BOYS = [
	"Tama",
	"Sione",
	"Leo",
	"Sam"
];
var NAMES$1 = [...GIRLS, ...BOYS];
/** The pronoun for NAMES[i]: the first five are girls. */
var subj = (i) => i < GIRLS.length ? "she" : "he";
var ORD_TAGS = ["MS.Y3.NUM.NS.P2"];
/** Four numbers from 10 to 999, smallest first, at least 3 apart. */
var goodFour = (a, b, c, d) => [
	a,
	b,
	c,
	d
].every((n) => isInt(n, 10, 999)) && b - a >= 3 && c - b >= 3 && d - c >= 3;
function rollFour(r) {
	for (;;) {
		const threeDigit = pickFrom$1(r, [
			0,
			1,
			1,
			2,
			2,
			3
		]);
		const pool = [...Array.from({ length: 4 - threeDigit }, () => int(r, 10, 99)), ...Array.from({ length: threeDigit }, () => int(r, 100, 499))].sort((x, y) => x - y);
		if (goodFour(pool[0], pool[1], pool[2], pool[3])) return pool;
	}
}
var listLabel = (xs) => xs.join(", ");
var listFamily = oneKey("ord3:list", "Putting four numbers in order (smallest to largest)", ORD_TAGS, 6, (_k, r) => [...rollFour(r), ...rollPick(r)], (_k, [a, b, c, d, slot, salt]) => {
	if (!goodFour(a, b, c, d) || !goodPick(slot, salt)) return null;
	const right = [
		a,
		b,
		c,
		d
	];
	const swap = (i) => {
		const x = [...right];
		[x[i], x[i + 1]] = [x[i + 1], x[i]];
		return x;
	};
	const byFirstDigit = [...right].sort((x, y) => String(x) < String(y) ? -1 : String(x) > String(y) ? 1 : 0);
	const made = pick({
		parts: [
			"Smallest to largest",
			"=",
			"?"
		],
		spoken: "Which list goes from smallest to largest?",
		fact: `Smallest to largest: ${listLabel(right)}`
	}, listLabel(right), {
		"put the largest first": listLabel([...right].reverse()),
		"looked at the first digit only": listLabel(byFirstDigit),
		"swapped the first two": listLabel(swap(0)),
		"swapped the middle two": listLabel(swap(1)),
		"swapped the last two": listLabel(swap(2))
	}, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which list goes from smallest to largest?"
	} : null;
});
var goodBetween = (lo, gap, off) => isInt(lo, 12, 490) && isInt(gap, 6, 14) && gap % 2 === 0 && isInt(off, 2, gap - 2);
var orderFamilies = [listFamily, oneKey("ord3:between", "The number in between (which number is between 36 and 46?)", ORD_TAGS, 5, (_k, r) => {
	for (;;) {
		const lo = int(r, 0, 3) === 0 ? int(r, 100, 490) : int(r, 12, 90);
		const gap = 2 * int(r, 3, 7);
		const off = int(r, 2, gap - 2);
		if (goodBetween(lo, gap, off)) return [
			lo,
			gap,
			off,
			...rollPick(r)
		];
	}
}, (_k, [lo, gap, off, slot, salt]) => {
	if (!goodBetween(lo, gap, off) || !goodPick(slot, salt)) return null;
	const hi = lo + gap;
	const right = lo + off;
	const prompt = `Which number is between ${lo} and ${hi}?`;
	const made = pick({
		parts: [
			"In between",
			"=",
			"?"
		],
		spoken: prompt,
		fact: `${right} is between ${lo} and ${hi}`
	}, plain(right), {
		"gave the smaller number": plain(lo),
		"gave the bigger number": plain(hi),
		"a number just below": plain(lo - 5),
		"a number just above": plain(hi + 5)
	}, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt
	} : null;
})];
var TENS_TAGS = ["MS.Y4.NUM.NS.P1"];
var goodTens$1 = (n, kind) => isInt(kind, 0, 1) && isInt(n, 101, 999) && (kind === 0 ? n % 10 === 0 : n % 10 !== 0);
var tensFamily = oneKey("tensin:tens", "How many tens in a number (340 → 34, packs of 10 from 528 → 52)", TENS_TAGS, 2, (_k, r) => {
	for (;;) {
		const kind = int(r, 0, 1);
		const n = kind === 0 ? 10 * int(r, 11, 99) : int(r, 101, 999);
		if (goodTens$1(n, kind)) return [n, kind];
	}
}, (_k, [n, kind]) => {
	if (!goodTens$1(n, kind)) return null;
	const answer = Math.floor(n / 10);
	const prompt = kind === 0 ? `How many tens are in ${n}?` : `How many packs of 10 can you make from ${n}?`;
	const named = {
		"gave the tens digit only": dig$1(n, 10),
		"gave the number itself": n,
		"put a zero on the end": n * 10,
		"counted the hundreds": Math.floor(n / 100)
	};
	if (kind === 1) named["rounded up"] = answer + 1;
	return withMistakes({
		parts: [
			plain(n),
			"=",
			"?",
			kind === 0 ? "tens" : "packs of 10"
		],
		prompt,
		spoken: prompt,
		answer,
		fact: `${n} has ${answer} tens`
	}, named);
});
var goodMoney = (n) => isInt(n, 110, 490) && n % 10 === 0;
var moneyFamily = oneKey("tensin:money", "How many $10 notes make an amount ($160 → 16)", TENS_TAGS, 1, (_k, r) => [10 * int(r, 11, 49)], (_k, [n]) => {
	if (!goodMoney(n)) return null;
	const answer = n / 10;
	const prompt = `How many $10 notes make $${n}?`;
	return withMistakes({
		parts: [
			`$${n}`,
			"=",
			"?",
			"$10 notes"
		],
		prompt,
		spoken: `How many ten dollar notes make ${n} dollars?`,
		answer,
		fact: `$${n} is ${answer} notes of $10`
	}, {
		"gave the tens digit only": dig$1(n, 10),
		"gave the amount itself": n,
		"put a zero on the end": n * 10,
		"one note too many": answer + 1,
		"one note too few": answer - 1
	});
});
var goodHundreds = (n) => isInt(n, 1100, 9900) && n % 100 === 0;
var tensInFamilies = [
	tensFamily,
	moneyFamily,
	oneKey("tensin:hundreds", "How many hundreds in a number (boxes of 100 from 3 700 → 37)", TENS_TAGS, 1, (_k, r) => [100 * int(r, 11, 99)], (_k, [n]) => {
		if (!goodHundreds(n)) return null;
		const answer = n / 100;
		const prompt = `How many boxes of 100 can you fill from ${show$3(n)}?`;
		return withMistakes({
			parts: [
				show$3(n),
				"=",
				"?",
				"boxes of 100"
			],
			prompt,
			spoken: `How many boxes of 100 can you fill from ${n}?`,
			answer,
			fact: `${show$3(n)} fills ${answer} boxes of 100`
		}, {
			"gave the hundreds digit only": dig$1(n, 100),
			"gave the thousands digit only": Math.floor(n / 1e3),
			"gave the number itself": n,
			"counted tens instead": n / 10,
			"one box too many": answer + 1,
			"one box too few": answer - 1
		});
	})
];
var ORDB_TAGS = ["MS.Y3.NUM.NS.P1"];
var goodAfter = (n) => isInt(n, 11, 120);
var afterFamily = oneKey("ordb:after", "What comes after (after 39th comes 40th)", ORDB_TAGS, 3, (_k, r) => [int(r, 0, 4) === 0 ? int(r, 100, 120) : int(r, 11, 99), ...rollPick(r)], (_k, [n, slot, salt]) => {
	if (!goodAfter(n) || !goodPick(slot, salt)) return null;
	return pick({
		parts: [
			"After",
			ordinal$1(n),
			"comes",
			"?"
		],
		spoken: `What comes after ${ordinal$1(n)}?`,
		fact: `After ${ordinal$1(n)} comes ${ordinal$1(n + 1)}`
	}, ordinal$1(n + 1), {
		"said the same place": ordinal$1(n),
		"went back one": ordinal$1(n - 1),
		"skipped one": ordinal$1(n + 2),
		"went on ten": ordinal$1(n + 10)
	}, {
		slot,
		salt
	});
});
/** A starts at place n; B is k places behind (dir 0) or k places in front (dir 1). Both places are past tenth. */
var goodLine = (a, b, n, k, dir) => isInt(a, 0, NAMES$1.length - 1) && isInt(b, 0, NAMES$1.length - 1) && a !== b && isInt(dir, 0, 1) && isInt(k, 2, 9) && isInt(n, 12, 98) && n - k >= 11 && n + k <= 120;
var ordinalFamilies = [afterFamily, oneKey("ordb:line", "Places in a line (Sam is 25th, Mia is 6 places behind → 31st)", ORDB_TAGS, 7, (_k, r) => {
	for (;;) {
		const a = int(r, 0, NAMES$1.length - 1);
		const b = int(r, 0, NAMES$1.length - 1);
		const n = int(r, 12, 98);
		const k = int(r, 2, 9);
		const dir = int(r, 0, 1);
		if (goodLine(a, b, n, k, dir)) return [
			a,
			b,
			n,
			k,
			dir,
			...rollPick(r)
		];
	}
}, (_k, [a, b, n, k, dir, slot, salt]) => {
	if (!goodLine(a, b, n, k, dir) || !goodPick(slot, salt)) return null;
	const behind = dir === 0;
	const right = behind ? n + k : n - k;
	const wrongWay = behind ? n - k : n + k;
	const prompt = `${NAMES$1[a]} is ${ordinal$1(n)} in the line. ${NAMES$1[b]} is ${k} places ${behind ? "behind" : "in front"}.`;
	const made = pick({
		parts: [`${NAMES$1[b]} is`, "?"],
		spoken: `${prompt} What place is ${NAMES$1[b]} in?`,
		fact: `${NAMES$1[b]} is ${ordinal$1(right)}`
	}, ordinal$1(right), {
		"went the wrong way": ordinal$1(wrongWay),
		"one place too far": ordinal$1(right + 1),
		"one place too short": ordinal$1(right - 1),
		"gave the first place": ordinal$1(n)
	}, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt
	} : null;
})];
var ADD_TAGS$1 = ["MS.Y3.NUM.OP.P2"];
/** Both 2-digit; the ones add to 10 or more (a ten is carried) and the total stays within 99. */
var goodAdd = (a, b) => isInt(a, 13, 89) && isInt(b, 13, 89) && a % 10 + b % 10 >= 10 && Math.floor(a / 10) + Math.floor(b / 10) + 1 <= 9;
/** 2-digit take 2-digit: the ones need renaming (72 − 37), and the answer is at least 5. */
var goodTake = (a, b) => isInt(a, 31, 99) && isInt(b, 12, 89) && a % 10 >= 1 && a % 10 < b % 10 && Math.floor(a / 10) > Math.floor(b / 10) && a - b >= 5;
/** 2-digit take 1-digit across a ten (43 − 8): the answer stays 2-digit. */
var goodTake1 = (a, b) => isInt(a, 21, 99) && isInt(b, 4, 9) && a % 10 >= 1 && a % 10 < b && a - b >= 10;
var addFamilies$1 = [
	oneKey("add2d:add", "Adding 2-digit numbers across a ten (38 + 24)", ADD_TAGS$1, 2, (_k, r) => {
		for (;;) {
			const a = int(r, 13, 89);
			const b = int(r, 13, 89);
			if (goodAdd(a, b)) return [a, b];
		}
	}, (_k, [a, b]) => {
		if (!goodAdd(a, b)) return null;
		const answer = a + b;
		return withMistakes({
			parts: [
				plain(a),
				"+",
				plain(b),
				"=",
				"?"
			],
			spoken: `${a} plus ${b} equals what?`,
			answer,
			fact: `${a} + ${b} = ${answer}`
		}, {
			"forgot the carried ten": answer - 10,
			"carried the ten twice": answer + 10,
			"wrote the tens then the ones": (Math.floor(a / 10) + Math.floor(b / 10)) * 100 + a % 10 + b % 10,
			"took away instead": Math.abs(a - b),
			"added the ones and dropped the tens": a % 10 + b % 10
		});
	}),
	oneKey("add2d:take", "Taking away 2-digit numbers with renaming (72 − 37)", ADD_TAGS$1, 2, (_k, r) => {
		for (;;) {
			const a = int(r, 31, 99);
			const b = int(r, 12, 89);
			if (goodTake(a, b)) return [a, b];
		}
	}, (_k, [a, b]) => {
		if (!goodTake(a, b)) return null;
		const answer = a - b;
		return withMistakes({
			parts: [
				plain(a),
				"−",
				plain(b),
				"=",
				"?"
			],
			spoken: `${a} take away ${b} equals what?`,
			answer,
			fact: `${a} − ${b} = ${answer}`
		}, {
			"took the smaller digit from the bigger": (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + b % 10 - a % 10,
			"forgot to rename a ten": answer + 10,
			"took the ten off twice": answer - 10,
			"added instead": a + b
		});
	}),
	oneKey("add2d:take1", "Taking a 1-digit number from a 2-digit number across a ten (43 − 8)", ADD_TAGS$1, 2, (_k, r) => {
		for (;;) {
			const a = int(r, 21, 99);
			const b = int(r, 4, 9);
			if (goodTake1(a, b)) return [a, b];
		}
	}, (_k, [a, b]) => {
		if (!goodTake1(a, b)) return null;
		const answer = a - b;
		return withMistakes({
			parts: [
				plain(a),
				"−",
				plain(b),
				"=",
				"?"
			],
			spoken: `${a} take away ${b} equals what?`,
			answer,
			fact: `${a} − ${b} = ${answer}`
		}, {
			"took the smaller digit from the bigger": Math.floor(a / 10) * 10 + b - a % 10,
			"forgot to rename a ten": answer + 10,
			"took the ten off twice": answer - 10,
			"added instead": a + b,
			"one too many": answer + 1
		});
	})
];
var STORY_TAGS = ["MS.Y3.NUM.OP.P2"];
var cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Add scenes: the verb for the first and the second amount. */
var ADD_SCENES = [
	{
		thing: "apples",
		first: (n, a) => `${n} picks ${a} apples.`,
		second: (p, b) => `Then ${p} picks ${b} more.`
	},
	{
		thing: "stickers",
		first: (n, a) => `${n} has ${a} stickers.`,
		second: (p, b) => `Then ${p} gets ${b} more.`
	},
	{
		thing: "shells",
		first: (n, a) => `${n} finds ${a} shells.`,
		second: (p, b) => `Then ${p} finds ${b} more.`
	},
	{
		thing: "cards",
		first: (n, a) => `${n} has ${a} cards.`,
		second: (p, b) => `${cap(p)} is given ${b} more.`
	},
	{
		thing: "books",
		first: (n, a) => `${n} reads ${a} books.`,
		second: (p, b) => `Then ${p} reads ${b} more.`
	}
];
var goodStoryAdd = (s, nm, a, b) => isInt(s, 0, ADD_SCENES.length - 1) && isInt(nm, 0, NAMES$1.length - 1) && isInt(a, 21, 69) && isInt(b, 11, 39) && a + b <= 99;
var stAdd = oneKey("sty3:add", "A story that adds two amounts (36 apples, then 27 more)", STORY_TAGS, 4, (_k, r) => {
	for (;;) {
		const p = [
			int(r, 0, ADD_SCENES.length - 1),
			int(r, 0, NAMES$1.length - 1),
			int(r, 21, 69),
			int(r, 11, 39)
		];
		if (goodStoryAdd(p[0], p[1], p[2], p[3])) return p;
	}
}, (_k, [s, nm, a, b]) => {
	if (!goodStoryAdd(s, nm, a, b)) return null;
	const sc = ADD_SCENES[s];
	const answer = a + b;
	const prompt = `${sc.first(NAMES$1[nm], a)} ${sc.second(subj(nm), b)}`;
	return withMistakes({
		parts: [
			cap(sc.thing),
			"altogether",
			"=",
			"?"
		],
		prompt,
		spoken: `${prompt} How many ${sc.thing} altogether?`,
		answer,
		fact: `${answer} ${sc.thing} altogether`
	}, {
		"took away instead": a - b,
		"forgot the carried ten": a % 10 + b % 10 >= 10 ? answer - 10 : answer + 10,
		"gave the first amount": a,
		"gave the second amount": b,
		"carried the ten twice": answer + 10
	});
});
var TAKE_SCENES = [
	{
		thing: "People",
		first: (a) => `There are ${a} people on a bus.`,
		second: (_p, b) => `${b} get off.`,
		label: "People now"
	},
	{
		thing: "Fish",
		first: (a) => `There are ${a} fish in a tank.`,
		second: (_p, b) => `${b} are sold.`,
		label: "Fish left"
	},
	{
		thing: "Stickers",
		first: (a, n = "") => `${n} has ${a} stickers.`,
		second: (p, b) => `${cap(p)} gives ${b} away.`,
		label: "Stickers left"
	},
	{
		thing: "Eggs",
		first: (a) => `A shop has ${a} eggs.`,
		second: (_p, b) => `${b} are sold today.`,
		label: "Eggs left"
	},
	{
		thing: "Cards",
		first: (a, n = "") => `${n} has ${a} cards.`,
		second: (p, b) => `${cap(p)} loses ${b}.`,
		label: "Cards left"
	}
];
var goodStoryTake = (s, nm, a, b) => isInt(s, 0, TAKE_SCENES.length - 1) && isInt(nm, 0, NAMES$1.length - 1) && isInt(a, 41, 99) && isInt(b, 12, 39) && a - b >= 10;
var stTake = oneKey("sty3:take", "A story that takes away (64 on a bus, 28 get off)", STORY_TAGS, 4, (_k, r) => {
	for (;;) {
		const p = [
			int(r, 0, TAKE_SCENES.length - 1),
			int(r, 0, NAMES$1.length - 1),
			int(r, 41, 99),
			int(r, 12, 39)
		];
		if (goodStoryTake(p[0], p[1], p[2], p[3])) return p;
	}
}, (_k, [s, nm, a, b]) => {
	if (!goodStoryTake(s, nm, a, b)) return null;
	const sc = TAKE_SCENES[s];
	const answer = a - b;
	const prompt = `${sc.first(a, NAMES$1[nm])} ${sc.second(subj(nm), b)}`;
	return withMistakes({
		parts: [
			sc.label,
			"=",
			"?"
		],
		prompt,
		spoken: `${prompt} How many ${sc.thing.toLowerCase()} are left?`,
		answer,
		fact: `${answer} ${sc.thing.toLowerCase()} are left`
	}, {
		"added instead": a + b,
		"gave the first amount": a,
		"gave the second amount": b,
		"took the smaller digit from the bigger": (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs(a % 10 - b % 10),
		"forgot to rename a ten": a % 10 < b % 10 ? answer + 10 : answer - 10
	});
});
var THREE_SCENES = [
	{
		thing: "pages",
		make: (n, a, b, c) => `${n} reads ${a} pages on Monday, ${b} on Tuesday and ${c} on Wednesday.`
	},
	{
		thing: "shells",
		make: (n, a, b, c) => `${n} finds ${a} shells, then ${b}, then ${c}.`
	},
	{
		thing: "stickers",
		make: (n, a, b, c) => `${n} gets ${a} stickers, then ${b}, then ${c}.`
	},
	{
		thing: "cards",
		make: (n, a, b, c) => `${n} has ${a} red cards, ${b} blue cards and ${c} green cards.`
	},
	{
		thing: "marbles",
		make: (n, a, b, c) => `${n} has ${a} marbles, then wins ${b}, then wins ${c}.`
	}
];
var goodThree = (s, nm, a, b, c) => isInt(s, 0, THREE_SCENES.length - 1) && isInt(nm, 0, NAMES$1.length - 1) && [
	a,
	b,
	c
].every((n) => isInt(n, 5, 20)) && a + b + c <= 50 && a + b + c >= 25;
var stThree = oneKey("sty3:three", "A story that adds three amounts (14 pages, then 8, then 13)", STORY_TAGS, 5, (_k, r) => {
	for (;;) {
		const p = [
			int(r, 0, THREE_SCENES.length - 1),
			int(r, 0, NAMES$1.length - 1),
			int(r, 5, 20),
			int(r, 5, 20),
			int(r, 5, 20)
		];
		if (goodThree(p[0], p[1], p[2], p[3], p[4])) return p;
	}
}, (_k, [s, nm, a, b, c]) => {
	if (!goodThree(s, nm, a, b, c)) return null;
	const sc = THREE_SCENES[s];
	const answer = a + b + c;
	const prompt = sc.make(NAMES$1[nm], a, b, c);
	return withMistakes({
		parts: [
			cap(sc.thing),
			"altogether",
			"=",
			"?"
		],
		prompt,
		spoken: `${prompt} How many ${sc.thing} altogether?`,
		answer,
		fact: `${answer} ${sc.thing} altogether`
	}, {
		"left out the first number": b + c,
		"left out the second number": a + c,
		"left out the last number": a + b,
		"forgot the carried ten": answer - 10,
		"carried the ten twice": answer + 10
	});
});
var TIMES_SCENES = [
	{
		group: "plates",
		thing: "biscuits",
		on: "on each plate"
	},
	{
		group: "bags",
		thing: "marbles",
		on: "in each bag"
	},
	{
		group: "boxes",
		thing: "pencils",
		on: "in each box"
	},
	{
		group: "vases",
		thing: "flowers",
		on: "in each vase"
	},
	{
		group: "trays",
		thing: "muffins",
		on: "on each tray"
	},
	{
		group: "baskets",
		thing: "apples",
		on: "in each basket"
	}
];
var goodTimes = (s, nm, g, e) => isInt(s, 0, TIMES_SCENES.length - 1) && isInt(nm, 0, NAMES$1.length - 1) && isInt(g, 2, 10) && isInt(e, 2, 10);
var stTimes = oneKey("sty3:times", "A story with equal groups (5 plates with 6 biscuits on each)", STORY_TAGS, 4, (_k, r) => [
	int(r, 0, TIMES_SCENES.length - 1),
	int(r, 0, NAMES$1.length - 1),
	int(r, 2, 10),
	int(r, 2, 10)
], (_k, [s, nm, g, e]) => {
	if (!goodTimes(s, nm, g, e)) return null;
	const sc = TIMES_SCENES[s];
	const answer = g * e;
	const prompt = `${NAMES$1[nm]} has ${g} ${sc.group} with ${e} ${sc.thing} ${sc.on}.`;
	return withMistakes({
		parts: [
			cap(sc.thing),
			"altogether",
			"=",
			"?"
		],
		prompt,
		spoken: `${prompt} How many ${sc.thing} altogether?`,
		answer,
		fact: `${answer} ${sc.thing} altogether`
	}, {
		"added the two numbers": g + e,
		"one group too many": (g + 1) * e,
		"one group too few": (g - 1) * e,
		"one in each too many": g * (e + 1),
		"one in each too few": g * (e - 1)
	});
});
var SHARE_SCENES = [
	{
		make: (n, d) => `${n} kids sit in ${d} equal rows.`,
		label: "In each row",
		say: "How many kids are in each row?"
	},
	{
		make: (n, d) => `${n} sweets are shared equally between ${d} friends.`,
		label: "Each friend gets",
		say: "How many sweets does each friend get?"
	},
	{
		make: (n, d) => `${n} eggs go into ${d} equal boxes.`,
		label: "In each box",
		say: "How many eggs are in each box?"
	},
	{
		make: (n, d) => `${n} pencils are put in ${d} equal pots.`,
		label: "In each pot",
		say: "How many pencils are in each pot?"
	},
	{
		make: (n, d) => `${n} cards are dealt equally to ${d} players.`,
		label: "Each player gets",
		say: "How many cards does each player get?"
	}
];
var goodShare = (s, d, q) => isInt(s, 0, SHARE_SCENES.length - 1) && isInt(d, 2, 10) && isInt(q, 2, 10);
var storyFamilies = [
	stAdd,
	stTake,
	stThree,
	stTimes,
	oneKey("sty3:share", "A story that shares equally (18 kids in 3 equal rows)", STORY_TAGS, 3, (_k, r) => [
		int(r, 0, SHARE_SCENES.length - 1),
		int(r, 2, 10),
		int(r, 2, 10)
	], (_k, [s, d, q]) => {
		if (!goodShare(s, d, q)) return null;
		const sc = SHARE_SCENES[s];
		const n = d * q;
		const prompt = sc.make(n, d);
		return withMistakes({
			parts: [
				sc.label,
				"=",
				"?"
			],
			prompt,
			spoken: `${prompt} ${sc.say}`,
			answer: q,
			fact: `${q} each`
		}, {
			"gave the total": n,
			"gave the number of groups": d,
			"took away instead": n - d,
			"added instead": n + d,
			"one too many": q + 1,
			"one too few": q - 1
		});
	})
];
var TIDY_TAGS = ["MS.Y4.NUM.OP.P1", "MS.Y4.NUM.OP.K1"];
var goodMinus99 = (a) => isInt(a, 110, 399);
var goodPlus98 = (a, b) => isInt(a, 110, 399) && (b === 98 || b === 99);
var tidyMinus = oneKey("tidy:minus99", "Taking away 99 (123 − 99)", TIDY_TAGS, 1, (_k, r) => [int(r, 110, 399)], (_k, [a]) => {
	if (!goodMinus99(a)) return null;
	const answer = a - 99;
	return withMistakes({
		parts: [
			plain(a),
			"−",
			"99",
			"=",
			"?"
		],
		spoken: `${a} take away 99 equals what?`,
		answer,
		fact: `${a} − 99 = ${answer}`
	}, {
		"took 100 and forgot to give 1 back": a - 100,
		"took 1 more instead of giving 1 back": a - 101,
		"took 90 instead": a - 90,
		"took 9 instead": a - 9
	});
});
var tidyPlus = oneKey("tidy:plus98", "Adding 98 or 99 (256 + 98)", TIDY_TAGS, 2, (_k, r) => [int(r, 110, 399), pickFrom$1(r, [
	98,
	98,
	99
])], (_k, [a, b]) => {
	if (!goodPlus98(a, b)) return null;
	const answer = a + b;
	return withMistakes({
		parts: [
			plain(a),
			"+",
			plain(b),
			"=",
			"?"
		],
		spoken: `${a} plus ${b} equals what?`,
		answer,
		fact: `${a} + ${b} = ${answer}`
	}, {
		"added 100 and forgot to take some back": a + 100,
		"took the wrong amount back": a + 100 + (100 - b),
		"added 90 instead": a + 90,
		"added only the ones": a + b % 10
	});
});
/** b is just under (or over) a round ten: 38 = 40 − 2, 29 = 30 − 1. */
var goodWhich = (add, a, round, k) => isInt(add, 0, 1) && isInt(round, 20, 80) && round % 10 === 0 && isInt(k, 1, 2) && isInt(a, 41, 99) && (add === 1 ? a + round - k <= 150 : a - round >= 1);
var tidyFamilies = [
	tidyMinus,
	tidyPlus,
	oneKey("tidy:which", "Which way works (65 − 38: 65 − 40 + 2)", TIDY_TAGS, 6, (_k, r) => {
		for (;;) {
			const add = int(r, 0, 1);
			const round = 10 * int(r, 2, 8);
			const k = int(r, 1, 2);
			const a = int(r, 41, 99);
			if (goodWhich(add, a, round, k)) return [
				add,
				a,
				round,
				k,
				...rollPick(r)
			];
		}
	}, (_k, [add, a, round, k, slot, salt]) => {
		if (!goodWhich(add, a, round, k) || !goodPick(slot, salt)) return null;
		const b = round - k;
		const tens = round - 10;
		const ones = b - tens;
		const sign = add === 1 ? "+" : "−";
		const other = add === 1 ? "−" : "+";
		const sum = `${a} ${sign} ${b}`;
		const right = `${a} ${sign} ${round} ${other} ${k}`;
		const named = add === 1 ? {
			"fixed up the wrong way": `${a} + ${round} + ${k}`,
			"took the round number away": `${a} − ${round} + ${k}`,
			"took the ones away": `${a} + ${tens} − ${ones}`,
			"took away the round number and the ones": `${a} − ${round} − ${k}`
		} : {
			"fixed up the wrong way": `${a} − ${round} − ${k}`,
			"added the ones instead": `${a} − ${tens} + ${ones}`,
			"added the round number": `${a} + ${round} − ${k}`,
			"added both": `${a} + ${round} + ${k}`
		};
		const prompt = `Which way works for ${sum}?`;
		const made = pick({
			parts: [
				sum,
				"=",
				"?"
			],
			spoken: `Which way works for ${a} ${add === 1 ? "plus" : "take away"} ${b}?`,
			fact: `${right} is the same as ${sum}`
		}, right, named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt
		} : null;
	})
];
var PAT_NUMBER_FAMILIES = Object.fromEntries([
	...orderFamilies,
	...tensInFamilies,
	...ordinalFamilies,
	...addFamilies$1,
	...storyFamilies,
	...tidyFamilies
].map((f) => [f.keys[0], f]));
var PAT_NUMBER_SKILL_KEYS = {
	"order-numbers": ["ord3:list", "ord3:between"],
	"tens-in": [
		"tensin:tens",
		"tensin:money",
		"tensin:hundreds"
	],
	"ordinals-big": ["ordb:after", "ordb:line"],
	"add-2digit": [
		"add2d:add",
		"add2d:take",
		"add2d:take1"
	],
	"story-100": [
		"sty3:add",
		"sty3:take",
		"sty3:three",
		"sty3:times",
		"sty3:share"
	],
	"tidy-tricks": [
		"tidy:minus99",
		"tidy:plus98",
		"tidy:which"
	]
};
/** Two-step types get 12 seconds. */
var PAT_NUMBER_SLOW_KEYS = [
	"add2d:add",
	"add2d:take",
	"add2d:take1",
	"sty3:add",
	"sty3:take",
	"sty3:three",
	"sty3:times",
	"sty3:share",
	"tidy:minus99",
	"tidy:plus98"
];
var PAT_NUMBER_LADDER = [
	{
		id: "order-numbers",
		label: "Putting numbers in order",
		tiny: "Numbers in order",
		stage: "place-value",
		after: "odd-even-1000",
		tags: ORD_TAGS,
		year: 3
	},
	{
		id: "tens-in",
		label: "How many tens or hundreds in a number",
		tiny: "Tens in a number",
		stage: "place-value",
		after: "order-numbers",
		tags: TENS_TAGS,
		year: 4
	},
	{
		id: "ordinals-big",
		label: "Ordinals past tenth",
		tiny: "21st, 34th …",
		stage: "place-value",
		after: "tens-in",
		tags: ORDB_TAGS,
		year: 3
	},
	{
		id: "add-2digit",
		label: "Adding and taking away 2-digit numbers",
		tiny: "2-digit + and −",
		stage: "early-facts",
		after: "missing-y3",
		tags: ADD_TAGS$1,
		year: 3
	},
	{
		id: "story-100",
		label: "Story sums to 100",
		tiny: "Story sums",
		stage: "early-facts",
		after: "add-2digit",
		tags: STORY_TAGS,
		year: 3
	},
	{
		id: "tidy-tricks",
		label: "Tidy-number tricks (− 99, + 98)",
		tiny: "Tidy-number tricks",
		stage: "early-facts",
		after: "story-100",
		tags: TIDY_TAGS,
		year: 4
	}
];
//#endregion
//#region shared/maths/skillPacks/patFacts.ts
/**
* PAT Maths gap skills (patFacts), docs/plans/ladder-pat/PLAN.md. James's picks 5 Dec 2026 NZ. Built the way
* docs/plans/ladder-7-8/BUILD-SPEC.md says: fluency only, one typed number or one tap of four, easy tidy numbers.
* These close gaps found in a real PAT Maths test; every question here uses its own numbers and contexts.
*
* Types:
*   groups-sentence   grps:times  grps:add
*   pattern-steps     pats:next  pats:three  pats:gap
*   balance-sides     bal4:right  bal4:ten  bal4:undo
*   multiples         mult4:in  mult4:not
*   derived-facts     derv:double  derv:more  derv:less
*   hundred-frame     hfr:block  hfr:tens
*/
var pickFrom = (r, list) => list[int(r, 0, list.length - 1)];
var GRP_TAGS = ["MS.Y3.NUM.OP.P6"];
/** The times stories are GROUP_STORIES 0-3 (plates of cakes …), the adding ones 4-7 (rows of chairs …). */
var timesStory = (noun) => GROUP_STORIES[noun];
var addStory = (noun) => GROUP_STORIES[4 + noun];
/** 2 to 5 groups of 2 to 10, never the same number twice (3 × 3 would be a right answer in disguise). */
var goodGroups = (g, s, noun) => isInt(g, 2, 5) && isInt(s, 2, 10) && g !== s && isInt(noun, 0, 3);
var rollGroups = (_k, r) => {
	for (;;) {
		const g = int(r, 2, 5);
		const s = int(r, 2, 10);
		if (g !== s) return [
			g,
			s,
			int(r, 0, 3),
			...rollPick(r)
		];
	}
};
/** Adding sentences stay short enough for one line on a phone: 2 to 4 groups of 2 to 9 (James, 5 Dec 2026). */
var goodAddGroups = (g, s, noun) => isInt(g, 2, 4) && isInt(s, 2, 9) && g !== s && isInt(noun, 0, 3);
var rollAddGroups = (_k, r) => {
	for (;;) {
		const g = int(r, 2, 4);
		const s = int(r, 2, 9);
		if (g !== s) return [
			g,
			s,
			int(r, 0, 3),
			...rollPick(r)
		];
	}
};
/**
* "5 trays with 4 cookies in each. All the cookies: ?": a story, so the numbers are things (James, 5 Dec 2026: "4 runs of 6
* what? Questions like this need context").
*/
var storyParts = (words, things) => [
	`${words}.`,
	`All the ${things}:`,
	"?"
];
/** "5 + 5 + 5" is the number 5 written `copies` times. */
var copies = (n, count) => Array.from({ length: count }, () => String(n)).join(" + ");
/** The value of "3 × 6" or "5 + 5 + 5", for keeping out a wrong choice that really adds up the same. */
function valueOf(label) {
	const times = /^(\d+) × (\d+)$/.exec(label);
	return times ? Number(times[1]) * Number(times[2]) : label.split(" + ").reduce((a, n) => a + Number(n), 0);
}
var onlyDifferent = (total, named) => Object.fromEntries(Object.entries(named).filter(([, l]) => l.length <= 40 && valueOf(l) !== total));
var grpFamilies = [oneKey("grps:times", "Equal groups as a times sentence (3 plates of 6: 3 × 6)", GRP_TAGS, 5, rollGroups, (_k, [g, s, noun, slot, salt]) => {
	if (!goodGroups(g, s, noun) || !goodPick(slot, salt)) return null;
	const st = timesStory(noun);
	const words = groupsWords(g, s, st);
	const right = `${g} × ${s}`;
	const named = onlyDifferent(g * s, {
		"added the two numbers": `${g} + ${s}`,
		"used the number of groups twice": `${g} × ${g}`,
		"used the size of a group twice": `${s} × ${s}`,
		"added the size of a group to itself": `${s} + ${s}`
	});
	const made = pick({
		parts: storyParts(words, st.things),
		spoken: `${words}. Which number sentence matches?`,
		fact: `${words} is ${right}`
	}, right, named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which number sentence matches?"
	} : null;
}), oneKey("grps:add", "Equal groups as an adding sentence (4 rows of 5: 5 + 5 + 5 + 5)", GRP_TAGS, 5, rollAddGroups, (_k, [g, s, noun, slot, salt]) => {
	if (!goodAddGroups(g, s, noun) || !goodPick(slot, salt)) return null;
	const st = addStory(noun);
	const words = groupsWords(g, s, st);
	const right = copies(s, g);
	const named = {
		"added the two numbers": `${g} + ${s}`,
		"used the number of groups as the size": copies(g, g)
	};
	if (g <= 3) named["one group too many"] = copies(s, g + 1);
	if (g >= 3) named["one group too few"] = copies(s, g - 1);
	if (s <= 4) named["used the size of a group as the number of groups"] = copies(s, s);
	const made = pick({
		parts: storyParts(words, st.things),
		spoken: `${words}. Which number sentence matches?`,
		fact: `${words} is ${right}`
	}, right, onlyDifferent(g * s, named), {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which number sentence matches?"
	} : null;
})];
var PATS_TAGS = ["MS.Y4.ALG.ER.P3"];
var STEPS$1 = [
	3,
	4,
	5
];
var seqOf = (start, step, dir, count) => Array.from({ length: count }, (_, i) => start + (dir === 0 ? i : -i) * step);
var commas = (nums) => nums.map((n) => `${n},`);
var seqSpoken = (shown) => shown.join(", ");
/** Four numbers shown going up (a to 100 at most, five steps in all) or down (never below 0). */
var patOk = (start, step, dir, count) => {
	if (!STEPS$1.includes(step) || !isInt(dir, 0, 1) || !isInt(start, 0, 100)) return false;
	return isInt(start + (dir === 0 ? 1 : -1) * (count - 1) * step, 0, 100) && (dir === 1 || start >= 1);
};
var rollPat = (count, extra = () => []) => (_k, r) => {
	for (;;) {
		const start = int(r, 1, 100);
		const step = pickFrom(r, STEPS$1);
		const dir = int(r, 0, 1);
		if (patOk(start, step, dir, count)) return [
			start,
			step,
			dir,
			...extra(r)
		];
	}
};
var patFamilies = [
	oneKey("pats:next", "The next number in a pattern of 3s, 4s or 5s (5, 9, 13, 17, ?)", PATS_TAGS, 3, rollPat(5), (_k, [start, step, dir]) => {
		if (!patOk(start, step, dir, 5)) return null;
		const sign = dir === 0 ? 1 : -1;
		const seq = seqOf(start, step, dir, 5);
		const last = seq[3];
		return withMistakes({
			parts: [...commas(seq.slice(0, 4)), "?"],
			prompt: "What comes next in the pattern?",
			spoken: `${seqSpoken(seq.slice(0, 4))}. What comes next in the pattern?`,
			answer: seq[4],
			fact: seq.join(", ")
		}, {
			"repeated the last number": last,
			"counted on by 1": last + sign,
			"jumped one too big": last + sign * (step + 1),
			"jumped one too small": last + sign * (step - 1),
			"went the wrong way": last - sign * step,
			"jumped twice": last + 2 * sign * step
		});
	}),
	oneKey("pats:three", "Tap the next three numbers in a pattern (2, 5, 8, 11: 14, 17, 20)", PATS_TAGS, 5, rollPat(7, rollPick), (_k, [start, step, dir, slot, salt]) => {
		if (!patOk(start, step, dir, 7) || !goodPick(slot, salt)) return null;
		const sign = dir === 0 ? 1 : -1;
		const seq = seqOf(start, step, dir, 7);
		const last = seq[3];
		const three = (jump, from = last) => [
			1,
			2,
			3
		].map((k) => from + sign * jump * k);
		const label = (nums) => nums.some((n) => n < 0 || n > 100) ? null : nums.join(", ");
		const named = {};
		const add = (name, nums) => {
			const l = label(nums);
			if (l) named[name] = l;
		};
		add("counted on by 1", three(1));
		add("jumped one too big", three(step + 1));
		add("jumped one too small", three(step - 1));
		add("started with the last number again", [
			last,
			last + sign * step,
			last + 2 * sign * step
		]);
		add("went the wrong way", three(-step));
		const right = seq.slice(4).join(", ");
		const made = pick({
			parts: [
				seq.slice(0, 4).join(", "),
				"then",
				"?"
			],
			spoken: `${seqSpoken(seq.slice(0, 4))}. Which are the next three numbers?`,
			fact: `${seq.slice(0, 4).join(", ")}, then ${right}`
		}, right, named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: "Tap the next three numbers."
		} : null;
	}),
	oneKey("pats:gap", "The missing number in a pattern of 3s, 4s or 5s (10, 14, ?, 22)", PATS_TAGS, 4, rollPat(4, (r) => [int(r, 1, 2)]), (_k, [start, step, dir, gap]) => {
		if (!patOk(start, step, dir, 4) || !isInt(gap, 1, 2)) return null;
		const sign = dir === 0 ? 1 : -1;
		const seq = seqOf(start, step, dir, 4);
		return withMistakes({
			parts: seq.map((n, i) => i === gap ? "?," : i === 3 ? String(n) : `${n},`),
			prompt: "Which number is missing from the pattern?",
			spoken: `${seq.map((n, i) => i === gap ? "what" : String(n)).join(", ")}. Which number is missing from the pattern?`,
			answer: seq[gap],
			fact: seq.join(", ")
		}, {
			"repeated the number before": seq[gap - 1],
			"gave the number after": seq[gap + 1],
			"counted on by 1": seq[gap - 1] + sign,
			"jumped one too big": seq[gap - 1] + sign * (step + 1),
			"jumped one too small": seq[gap - 1] + sign * (step - 1),
			"gave the jump": step
		});
	})
];
var BAL_TAGS = ["MS.Y4.ALG.ER.P1"];
var BALANCE_PROMPT = "Make both sides equal.";
var goodRight = (a, b, c, flip) => isInt(a, 2, 10) && isInt(b, 2, 10) && isInt(c, 2, 9) && c !== a && c !== b && a + b <= 20 && a + b > c && isInt(flip, 0, 1);
var goodTen = (a, b) => isInt(a, 2, 9) && isInt(b, 2, 9) && isInt(a + b, 11, 19);
var UNDO_TOTALS = [
	20,
	30,
	40,
	50,
	60,
	70,
	80,
	90
];
var goodUndo = (a, t, kind) => isInt(a, 2, 9) && UNDO_TOTALS.includes(t) && isInt(kind, 0, 2);
var balFamilies = [
	oneKey("bal4:right", "Both sides equal, a missing number on the right (4 + 6 = ? + 3)", BAL_TAGS, 4, (_k, r) => {
		for (;;) {
			const p = [
				int(r, 2, 10),
				int(r, 2, 10),
				int(r, 2, 9),
				int(r, 0, 1)
			];
			if (goodRight(p[0], p[1], p[2], p[3])) return p;
		}
	}, (_k, [a, b, c, flip]) => {
		if (!goodRight(a, b, c, flip)) return null;
		const answer = a + b - c;
		return withMistakes({
			parts: flip ? [
				String(a),
				"+",
				String(b),
				"=",
				String(c),
				"+",
				"?"
			] : [
				String(a),
				"+",
				String(b),
				"=",
				"?",
				"+",
				String(c)
			],
			prompt: BALANCE_PROMPT,
			spoken: flip ? `${a} plus ${b} equals ${c} plus what? Make both sides equal.` : `${a} plus ${b} equals what plus ${c}? Make both sides equal.`,
			answer,
			fact: `${a} + ${b} = ${a + b}, and ${answer} + ${c} = ${a + b}`
		}, {
			"gave the total of the left side": a + b,
			"added the number on the right as well": a + b + c,
			"gave the number on the right": c,
			"took it from the first number only": a - c,
			"one too many": answer + 1,
			"one too few": answer - 1
		});
	}),
	oneKey("bal4:ten", "Both sides equal, 10 and a missing number (9 + 5 = 10 + ?)", BAL_TAGS, 2, (_k, r) => {
		for (;;) {
			const a = int(r, 2, 9);
			const b = int(r, 2, 9);
			if (goodTen(a, b)) return [a, b];
		}
	}, (_k, [a, b]) => {
		if (!goodTen(a, b)) return null;
		const answer = a + b - 10;
		return withMistakes({
			parts: [
				String(a),
				"+",
				String(b),
				"=",
				"10",
				"+",
				"?"
			],
			prompt: BALANCE_PROMPT,
			spoken: `${a} plus ${b} equals 10 plus what? Make both sides equal.`,
			answer,
			fact: `${a} + ${b} = ${a + b}, and 10 + ${answer} = ${a + b}`
		}, {
			"gave the total of the left side": a + b,
			"added the 10 on as well": a + b + 10,
			"gave the first number": a,
			"gave the second number": b,
			"one too many": answer + 1,
			"one too few": answer - 1
		});
	}),
	oneKey("bal4:undo", "Which sum finds the missing number (8 + ? = 30: ? = 30 − 8)", BAL_TAGS, 5, (_k, r) => {
		for (;;) {
			const p = [
				int(r, 2, 9),
				pickFrom(r, UNDO_TOTALS),
				int(r, 0, 2),
				...rollPick(r)
			];
			if (goodUndo(p[0], p[1], p[2])) return p;
		}
	}, (_k, [a, t, kind, slot, salt]) => {
		if (!goodUndo(a, t, kind) || !goodPick(slot, salt)) return null;
		const parts = kind === 0 ? [
			String(a),
			"+",
			"?",
			"=",
			String(t)
		] : kind === 1 ? [
			"?",
			"+",
			String(a),
			"=",
			String(t)
		] : [
			"?",
			"−",
			String(a),
			"=",
			String(t)
		];
		const right = kind === 2 ? `? = ${t} + ${a}` : `? = ${t} − ${a}`;
		const said = kind === 0 ? `${a} plus what equals ${t}?` : kind === 1 ? `What plus ${a} equals ${t}?` : `What take away ${a} equals ${t}?`;
		const named = {
			[kind === 2 ? "took away instead of adding" : "added instead of taking away"]: kind === 2 ? `? = ${t} − ${a}` : `? = ${t} + ${a}`,
			"took the big number from the small one": `? = ${a} − ${t}`,
			"divided instead": `? = ${t} ÷ ${a}`,
			"multiplied instead": `? = ${t} × ${a}`
		};
		const made = pick({
			parts,
			spoken: `${said} Which sum finds the missing number?`,
			fact: `Undo it: ${right}`
		}, right, named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: "Which one finds the missing number?"
		} : null;
	})
];
var MULT_TAGS = ["MS.Y4.NUM.OP.P2"];
var TABLES = [
	3,
	4,
	6,
	7,
	8,
	9
];
var goodIn = (n, k) => TABLES.includes(n) && isInt(k, 2, 10);
var goodNot = (n, k, d) => TABLES.includes(n) && isInt(k, 3, 8) && [
	-2,
	-1,
	1,
	2
].includes(d);
var multFamilies = [oneKey("mult4:in", "Which number is in the times table (in the 6 times table: 42)", MULT_TAGS, 4, (_k, r) => [
	pickFrom(r, TABLES),
	int(r, 2, 10),
	...rollPick(r)
], (_k, [n, k, slot, salt]) => {
	if (!goodIn(n, k) || !goodPick(slot, salt)) return null;
	const m = n * k;
	const near = [
		m + 1,
		m - 1,
		n * (k + 1) - 2,
		n * (k - 1) + 2,
		m + 2,
		m - 2,
		n * (k + 1) - 1,
		n * (k - 1) + 1
	];
	const named = Object.fromEntries(near.filter((v) => v > 0 && v <= n * 10 + 2).map((v) => [`${v} is next to a multiple of ${n}`, String(v)]));
	const made = pick({
		parts: [`In the ${n} times table:`, "?"],
		spoken: `Which number is in the ${n} times table?`,
		fact: `${m} is in the ${n} times table`
	}, String(m), named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: `Which is in the ${n} times table?`
	} : null;
}), oneKey("mult4:not", "Which number is NOT in the times table (not in the 4 times table: 18)", MULT_TAGS, 5, (_k, r) => [
	pickFrom(r, TABLES),
	int(r, 3, 8),
	pickFrom(r, [
		-2,
		-1,
		1,
		2
	]),
	...rollPick(r)
], (_k, [n, k, d, slot, salt]) => {
	if (!goodNot(n, k, d) || !goodPick(slot, salt)) return null;
	const odd = n * k + d;
	const named = Object.fromEntries([
		n * (k - 1),
		n * (k + 1),
		n * k,
		n * (k + 2),
		n * (k - 2)
	].map((v) => [`${v} is in the ${n} times table`, String(v)]));
	const made = pick({
		parts: [`Not in the ${n} times table:`, "?"],
		spoken: `Which number is not in the ${n} times table?`,
		fact: `${odd} is not in the ${n} times table`
	}, String(odd), named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: `Which is NOT in the ${n} times table?`
	} : null;
})];
var DERV_TAGS = ["MS.Y5.NUM.OP.P3"];
var knownFact = (a, b) => `You know ${a} × ${b} = ${a * b}.`;
var knownSpoken = (a, b) => `You know ${a} times ${b} equals ${a * b}.`;
var LESS_B = [
	4,
	5,
	6,
	7,
	8,
	9,
	10,
	11,
	12,
	20,
	30,
	40,
	50
];
var goodDouble = (a, b) => isInt(a, 2, 6) && isInt(b, 3, 12);
var goodMore = (a, b) => isInt(a, 2, 10) && isInt(b, 3, 11);
var goodLess = (a, b) => isInt(a, 2, 9) && LESS_B.includes(b);
var dervFamilies = [
	oneKey("derv:double", "Double a fact you know (3 × 12 = 36, so 6 × 12 = ?)", DERV_TAGS, 2, (_k, r) => [int(r, 2, 6), int(r, 3, 12)], (_k, [a, b]) => {
		if (!goodDouble(a, b)) return null;
		const p = a * b;
		return withMistakes({
			parts: [
				`${2 * a} × ${b}`,
				"=",
				"?"
			],
			prompt: knownFact(a, b),
			spoken: `${knownSpoken(a, b)} What does ${2 * a} times ${b} equal?`,
			answer: 2 * p,
			fact: `${2 * a} × ${b} = 2 × ${p} = ${2 * p}`
		}, {
			"gave the fact you know": p,
			"doubled both numbers": 4 * p,
			"tripled it": 3 * p,
			"added the first number": p + a,
			"added the other number": p + b,
			"doubled but a ten out": 2 * p + 10
		});
	}),
	oneKey("derv:more", "One more group (5 × 8 = 40, so 5 × 9 = ?)", DERV_TAGS, 2, (_k, r) => [int(r, 2, 10), int(r, 3, 11)], (_k, [a, b]) => {
		if (!goodMore(a, b)) return null;
		const p = a * b;
		return withMistakes({
			parts: [
				`${a} × ${b + 1}`,
				"=",
				"?"
			],
			prompt: knownFact(a, b),
			spoken: `${knownSpoken(a, b)} What does ${a} times ${b + 1} equal?`,
			answer: p + a,
			fact: `${a} × ${b + 1} = ${p} + ${a} = ${p + a}`
		}, {
			"gave the fact you know": p,
			"added 1": p + 1,
			"added the other number": p + b,
			"added two groups": p + 2 * a,
			"took a group away": p - a
		});
	}),
	oneKey("derv:less", "One less group (7 × 40 = 280, so 7 × 39 = ?)", DERV_TAGS, 2, (_k, r) => [int(r, 2, 9), pickFrom(r, LESS_B)], (_k, [a, b]) => {
		if (!goodLess(a, b)) return null;
		const p = a * b;
		return withMistakes({
			parts: [
				`${a} × ${b - 1}`,
				"=",
				"?"
			],
			prompt: knownFact(a, b),
			spoken: `${knownSpoken(a, b)} What does ${a} times ${b - 1} equal?`,
			answer: p - a,
			fact: `${a} × ${b - 1} = ${p} − ${a} = ${p - a}`
		}, {
			"gave the fact you know": p,
			"took away 1": p - 1,
			"took away the other number": p - b,
			"took away two groups": p - 2 * a,
			"added a group": p + a
		});
	})
];
var HFR_TAGS = ["MS.Y5.NUM.OP.P2"];
var goodBlock = (a, b) => isInt(a, 2, 9) && isInt(b, 2, 9);
var goodTens = (n) => isInt(n, 1, 9);
var FRAME = "How many beads are covered?";
var hfrFamilies = [oneKey("hfr:block", "Hundred frame with a block showing (4 by 6 showing: 76 covered)", HFR_TAGS, 2, (_k, r) => [int(r, 2, 9), int(r, 2, 9)], (_k, [a, b]) => {
	if (!goodBlock(a, b)) return null;
	const n = a * b;
	const answer = 100 - n;
	return withMistakes({
		parts: [
			`100 beads, ${a} by ${b} showing`,
			"=",
			"?"
		],
		prompt: FRAME,
		spoken: `A frame of 100 beads. A ${a} by ${b} block is showing. ${FRAME}`,
		answer,
		fact: `${a} × ${b} = ${n} showing, so 100 − ${n} = ${answer} covered`
	}, {
		"gave how many are showing": n,
		"added the two numbers to take away": 100 - (a + b),
		"added instead of taking away": 100 + n,
		"a ten out": answer + 10,
		"a ten out the other way": answer - 10,
		"one out": answer + 1
	});
}), oneKey("hfr:tens", "Hundred frame with tens showing (30 showing: 70 covered)", HFR_TAGS, 1, (_k, r) => [int(r, 1, 9)], (_k, [t]) => {
	if (!goodTens(t)) return null;
	const n = t * 10;
	const answer = 100 - n;
	return withMistakes({
		parts: [
			`100 beads, ${n} showing`,
			"=",
			"?"
		],
		prompt: FRAME,
		spoken: `A frame of 100 beads. ${n} are showing. ${FRAME}`,
		answer,
		fact: `100 − ${n} = ${answer} covered`
	}, {
		"gave how many are showing": n,
		"added instead of taking away": 100 + n,
		"a ten out": answer + 10,
		"a ten out the other way": answer - 10,
		"gave the tens only": 10 - t
	});
})];
var PAT_FACTS_FAMILIES = Object.fromEntries([
	...grpFamilies,
	...patFamilies,
	...balFamilies,
	...multFamilies,
	...dervFamilies,
	...hfrFamilies
].map((f) => [f.keys[0], f]));
var PAT_FACTS_SKILL_KEYS = {
	"groups-sentence": ["grps:times", "grps:add"],
	"pattern-steps": [
		"pats:next",
		"pats:three",
		"pats:gap"
	],
	"balance-sides": [
		"bal4:right",
		"bal4:ten",
		"bal4:undo"
	],
	multiples: ["mult4:in", "mult4:not"],
	"derived-facts": [
		"derv:double",
		"derv:more",
		"derv:less"
	],
	"hundred-frame": ["hfr:block", "hfr:tens"]
};
/** Two-step types: 12 s to count as quick. */
var PAT_FACTS_SLOW_KEYS = ["derv:less", "hfr:block"];
var PAT_FACTS_LADDER = [
	{
		id: "groups-sentence",
		label: "Which number sentence matches the groups",
		tiny: "Groups to a sum",
		stage: "times-tables",
		after: "tables-5",
		tags: GRP_TAGS,
		year: 3
	},
	{
		id: "pattern-steps",
		label: "Number patterns in 3s, 4s and 5s",
		tiny: "Patterns in 3s to 5s",
		stage: "algebra",
		after: "pattern-y3",
		tags: PATS_TAGS,
		year: 4
	},
	{
		id: "balance-sides",
		label: "Making both sides equal",
		tiny: "Both sides equal",
		stage: "algebra",
		after: "open-sentences",
		tags: BAL_TAGS,
		year: 4
	},
	{
		id: "multiples",
		label: "Is it in the times table?",
		tiny: "In the times table?",
		stage: "times-tables",
		after: "tables-9",
		tags: MULT_TAGS,
		year: 4
	},
	{
		id: "derived-facts",
		label: "Using a fact you know",
		tiny: "Use a fact you know",
		stage: "times-tables",
		after: "tables-12",
		tags: DERV_TAGS,
		year: 5
	},
	{
		id: "hundred-frame",
		label: "Hundred frame: how many are covered",
		tiny: "Hundred frame",
		stage: "times-tables",
		after: "tables-11",
		tags: HFR_TAGS,
		year: 5
	}
];
//#endregion
//#region shared/maths/figure.ts
/** Bag colours and the shape each is drawn as (the same shape as its emoji on the choices: 🟥 🔷 🟢 ⭐ 💜). */
var BAG_SHAPES = {
	red: ["square", "🟥"],
	blue: ["diamond", "🔷"],
	green: ["circle", "🟢"],
	yellow: ["star", "⭐"],
	purple: ["heart", "💜"]
};
/** "🟥 red": a colour choice with its swatch. */
var bagLabel = (colour) => `${BAG_SHAPES[colour][1]} ${colour}`;
/** "🟥 red" back to "red". */
var bagColourOf = (label) => label.split(" ").pop() ?? label;
/** True when this looks like a figure the box can draw. Anything odd is dropped, never shown half-drawn. */
function isFigure(value) {
	if (!value || typeof value !== "object") return false;
	const kind = value.kind;
	if (typeof kind !== "string" || !FIGURE_KINDS.includes(kind)) return false;
	if (kind === "graph") return goodGraph(value);
	if (kind === "scale") return goodScale(value);
	if (kind === "bag") {
		const items = value.items;
		return Array.isArray(items) && items.length >= 2 && items.length <= 5 && items.every((it) => it && typeof it === "object" && Object.hasOwn(BAG_SHAPES, it.colour ?? "") && whole(it.n, 1, 8)) && items.reduce((a, it) => a + it.n, 0) <= 16;
	}
	return true;
}
var num = (n, lo, hi) => typeof n === "number" && Number.isFinite(n) && n >= lo && n <= hi;
var whole = (n, lo, hi) => num(n, lo, hi) && Number.isInteger(n);
var shortText = (t, most) => typeof t === "string" && t.length > 0 && t.length <= most;
/** A graph the box can draw in full: 3-6 short labels, a whole number for each, and every bar or row fitting the picture. */
function goodGraph(g) {
	const { type, labels, values } = g;
	if (!Array.isArray(labels) || !Array.isArray(values) || labels.length !== values.length || !whole(labels.length, 3, 6)) return false;
	if (!labels.every((l) => shortText(l, 10)) || !values.every((v) => whole(v, 0, 20))) return false;
	if (type === "bar") return labels.length <= 5 && (g.step === 1 || g.step === 2 || g.step === 5) && (g.title === void 0 || shortText(g.title, 24));
	if (type === "pictogram") {
		const each = g.each;
		return whole(each, 1, 2) && shortText(g.symbol, 4) && values.every((v) => v % each === 0 && v / each <= 10);
	}
	if (type === "table") return Array.isArray(g.head) && g.head.length === 2 && g.head.every((h) => shortText(h, 10));
	return false;
}
/** A ruler from 0 to 15 cm (whole or half cm), or a jug of at most 20 marks with the water inside it. */
function goodScale(s) {
	if (s.tool === "ruler") {
		const { from, to } = s;
		return num(from, 0, 15) && num(to, 0, 15) && from < to && Number.isInteger(from * 2) && Number.isInteger(to * 2) && (s.thing === void 0 || s.thing === "pencil" || s.thing === "bar");
	}
	if (s.tool === "jug") {
		const { max, step, label, level } = s;
		return whole(max, 10, 1e3) && whole(step, 1, 500) && whole(label, 1, 1e3) && whole(level, 0, max) && max % step === 0 && max / step <= 20 && label % step === 0 && max % label === 0;
	}
	return false;
}
var FIGURE_KINDS = [
	"bag",
	"triangle",
	"line",
	"point",
	"crossing",
	"right-angle",
	"rectangle",
	"triangle-area",
	"parallelogram",
	"trapezium",
	"cuboid",
	"prism",
	"circle",
	"polygon",
	"compass",
	"shape",
	"solid",
	"grid",
	"spinner",
	"angle",
	"clock",
	"graph",
	"scale"
];
//#endregion
//#region shared/maths/skillPacks/patPicture.ts
/**
* PAT Maths gap skills, the picture card (docs/plans/ladder-pat/PLAN.md, James's picks 5 Dec 2026 NZ). One tap of four, or one
* typed number, small tidy numbers (docs/plans/ladder-7-8/BUILD-SPEC.md).
*
* Types:
*   fraction-group  fgrp:part  fgrp:not
*   coins-make      coinm:make  coinm:change
*   cube-stack      cube4:stack  cube4:layers     (both two-step: 12 s)
*   calendar        cal3:week  cal3:next  cal3:before
*   turns-lr        turn3:arrow  turn3:face  turn3:twice
*   symmetry        symm:letter  symm:mirror
*   likely-y4       lik4:least  lik4:most  lik4:word
*/
var ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : [
	"th",
	"st",
	"nd",
	"rd"
][n % 10] ?? "th"}`;
var mod = (n, m) => (n % m + m) % m;
var FG_TAGS = ["MS.Y3.NUM.RN.P1", "MS.Y3.NUM.RN.K2"];
/** Two different things (never two colours: a colour-blind child must still be able to tell them apart). */
var GROUP_PAIRS = [
	[
		"🍎",
		"apples",
		"🍌",
		"bananas"
	],
	[
		"🐱",
		"cats",
		"🐶",
		"dogs"
	],
	[
		"🐟",
		"fish",
		"🐢",
		"turtles"
	],
	[
		"⚽",
		"balls",
		"🧸",
		"teddies"
	],
	[
		"⭐",
		"stars",
		"🌙",
		"moons"
	],
	[
		"🚗",
		"cars",
		"🚲",
		"bikes"
	]
];
/** The row of things: the asked kind first, last, or taking turns with the other kind. */
function groupRow(asked, other, k, n, mix) {
	const rest = n - k;
	if (mix === 0) return asked.repeat(k) + other.repeat(rest);
	if (mix === 1) return other.repeat(rest) + asked.repeat(k);
	let a = k;
	let o = rest;
	let row = "";
	while (a > 0 || o > 0) {
		if (a > 0) {
			row += asked;
			a--;
		}
		if (o > 0) {
			row += other;
			o--;
		}
	}
	return row;
}
var goodGroup = (pair, n, k, ask, mix) => isInt(pair, 0, GROUP_PAIRS.length - 1) && isInt(n, 3, 8) && isInt(k, 1, n - 1) && isInt(ask, 0, 1) && isInt(mix, 0, 2);
function groupFamily(key, not) {
	return oneKey(key, not ? "Fraction of a group that are NOT one kind (3 of 5 are apples: 2/5 are not)" : "Fraction of a group that are one kind (2 of 5 are apples: 2/5)", FG_TAGS, 7, (_k, r) => {
		const n = int(r, 3, 8);
		return [
			int(r, 0, GROUP_PAIRS.length - 1),
			n,
			int(r, 1, n - 1),
			int(r, 0, 1),
			int(r, 0, 2),
			...rollPick(r)
		];
	}, (_k, [pair, n, k, ask, mix, slot, salt]) => {
		if (!goodGroup(pair, n, k, ask, mix) || !goodPick(slot, salt)) return null;
		const [e1, w1, e2, w2] = GROUP_PAIRS[pair];
		const [asked, askedWord, other] = ask === 0 ? [
			e1,
			w1,
			e2
		] : [
			e2,
			w2,
			e1
		];
		const mine = not ? n - k : k;
		const rest = n - mine;
		const named = {
			[not ? "counted the ones that are the kind" : "counted the ones that are the other kind"]: frac(rest, n),
			"put the other kind on the bottom": frac(mine, rest),
			"one more on the bottom": frac(mine, n + 1),
			"put 1 on the top": frac(1, n),
			"said a half": frac(1, 2),
			"put the other count on the top and the first on the bottom": frac(rest, mine),
			"counted one too many": frac(mine + 1, n)
		};
		const word = not ? `not ${askedWord}` : askedWord;
		const made = pick({
			parts: [
				groupRow(asked, other, k, n, mix),
				word,
				"=",
				"?"
			],
			spoken: `There are ${n} things in the group. What fraction of the group are ${word}?`,
			fact: `${frac(mine, n)} of the group are ${word}`
		}, frac(mine, n), named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: not ? `What fraction of the group are NOT ${askedWord}?` : `What fraction of the group are ${askedWord}?`
		} : null;
	});
}
var fgFamilies = [groupFamily("fgrp:part", false), groupFamily("fgrp:not", true)];
var CM_TAGS = ["MS.Y3.NUM.FM.P1", "MS.Y3.NUM.FM.P2"];
/** NZ coins, biggest first (there is no 5c coin any more). */
var COIN_VALUES = [
	200,
	100,
	50,
	20,
	10
];
var coinLabel = (c) => c >= 100 ? `$${c / 100}` : `${c}c`;
/** An amount as written: 70c, $3, $2.40. */
var moneyLabel = (c) => c < 100 ? `${c}c` : c % 100 === 0 ? `$${c / 100}` : `$${(c / 100).toFixed(2)}`;
var spokenMoney = (c) => c < 100 ? `${c} cents` : `${Math.floor(c / 100)} ${c < 200 ? "dollar" : "dollars"}${c % 100 ? ` ${c % 100} cents` : ""}`;
/** A set of coins as a choice: "50c + 20c" (biggest first). */
var setLabel = (set) => [...set].sort((a, b) => b - a).map(coinLabel).join(" + ");
/** Every set of `min` to `max` coins worth `amount`, in a fixed order (biggest coins first). */
function coinSets(amount, min, max) {
	const out = [];
	const go = (left, from, set) => {
		if (left === 0) {
			if (set.length >= min) out.push(set);
			return;
		}
		if (set.length === max) return;
		for (let i = from; i < COIN_VALUES.length; i++) if (COIN_VALUES[i] <= left) go(left - COIN_VALUES[i], i, [...set, COIN_VALUES[i]]);
	};
	go(amount, 0, []);
	return out;
}
var overlap = (a, b) => {
	const left = [...b];
	let n = 0;
	for (const c of a) {
		const at = left.indexOf(c);
		if (at >= 0) {
			n++;
			left.splice(at, 1);
		}
	}
	return n;
};
/** Wrong sets: worth 10c, 20c or 50c too much or too little, built to look like the right one. */
function offSets(amount, right) {
	const out = {};
	for (const [delta, name] of [
		[10, "10c"],
		[-10, "10c"],
		[20, "20c"],
		[-20, "20c"],
		[50, "50c"],
		[-50, "50c"]
	]) {
		const total = amount + delta;
		if (total < 10 || total > 600) continue;
		const sets = coinSets(total, 1, 3);
		if (!sets.length) continue;
		const best = sets.reduce((a, b) => overlap(b, right) > overlap(a, right) ? b : a);
		out[`a set worth ${name} ${delta > 0 ? "too much" : "too little"} (${setLabel(best)})`] = setLabel(best);
	}
	return out;
}
var makeFamily = oneKey("coinm:make", "Which coins make an amount (70c: 50c + 20c)", CM_TAGS, 4, (_k, r) => [
	int(r, 2, 50),
	int(r, 0, 5),
	...rollPick(r)
], (_k, [tens, variant, slot, salt]) => {
	if (!isInt(tens, 2, 50) || !isInt(variant, 0, 5) || !goodPick(slot, salt)) return null;
	const amount = tens * 10;
	const sets = coinSets(amount, 2, 3);
	if (!sets.length) return null;
	const right = sets[variant % sets.length];
	const made = pick({
		parts: [
			"Which coins make exactly",
			moneyLabel(amount),
			"?"
		],
		spoken: `Which coins make exactly ${spokenMoney(amount)}?`,
		fact: `${setLabel(right)} makes ${moneyLabel(amount)}`
	}, setLabel(right), offSets(amount, right), {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: `Which coins add up to exactly ${moneyLabel(amount)}?`
	} : null;
});
/**
* What is bought in "Milk costs $3.40", by price, so the thing fits what it costs (James, 6 Dec 2026: "Change to a lolly,
* not a pie, unrealistic context"): under $1, $1 to $2.90, $3 and up. The rolled index picks within the price's list.
*/
var SHOP_THINGS = [
	"Milk",
	"A pie",
	"Bread",
	"A sandwich",
	"A toy car",
	"A drink bottle"
];
var CHEAP_THINGS = [
	"A lolly",
	"A sticker",
	"A balloon",
	"An eraser",
	"A lollipop",
	"A bouncy ball"
];
var MIDDLE_THINGS = [
	"An ice block",
	"A pencil",
	"A juice box",
	"A bread roll",
	"A muffin",
	"A notebook"
];
var shopThing = (thing, price) => (price < 100 ? CHEAP_THINGS : price < 300 ? MIDDLE_THINGS : SHOP_THINGS)[thing];
var goodChange = (thing, pay, ct) => isInt(thing, 0, SHOP_THINGS.length - 1) && isInt(pay, 1, 5) && isInt(ct, 1, 25) && pay * 100 - ct * 10 >= 30;
var cmFamilies = [makeFamily, oneKey("coinm:change", "Which coins are the change (milk $2.30, pay $3: 50c + 20c)", CM_TAGS, 6, (_k, r) => {
	for (;;) {
		const pay = [
			1,
			2,
			3,
			5
		][int(r, 0, 3)];
		const ct = int(r, 1, pay === 5 ? 25 : 9);
		if (goodChange(0, pay, ct)) return [
			int(r, 0, SHOP_THINGS.length - 1),
			pay,
			ct,
			int(r, 0, 5),
			...rollPick(r)
		];
	}
}, (_k, [thing, pay, ct, variant, slot, salt]) => {
	if (!goodChange(thing, pay, ct) || !isInt(variant, 0, 5) || !goodPick(slot, salt)) return null;
	const price = pay * 100 - ct * 10;
	const change = ct * 10;
	const sets = coinSets(change, 1, 3);
	if (!sets.length) return null;
	const right = sets[variant % sets.length];
	const named = offSets(change, right);
	const spent = price % 100;
	if (spent > 0 && spent !== change) {
		const cents = coinSets(spent, 1, 3)[0];
		if (cents) named["made the cents of the price into coins"] = setLabel(cents);
	}
	const made = pick({
		parts: [
			`${shopThing(thing, price)} costs ${moneyLabel(price)}`,
			`You pay ${moneyLabel(pay * 100)}`,
			"Change",
			"=",
			"?"
		],
		spoken: `${shopThing(thing, price)} costs ${spokenMoney(price)}. You pay ${spokenMoney(pay * 100)}. Which coins are your change?`,
		fact: `The change is ${setLabel(right)}`
	}, setLabel(right), named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which coins are your change?"
	} : null;
})];
var CS_TAGS = ["MS.Y5.MEA.ME.P5"];
var csFamilies = [oneKey("cube4:stack", "Cubes in a stack (3 long, 2 wide, 2 high: 12)", CS_TAGS, 3, (_k, r) => {
	for (;;) {
		const [l, w, h] = [
			int(r, 1, 4),
			int(r, 1, 4),
			int(r, 1, 4)
		];
		if (l * w * h >= 6 && l * w * h <= 36) return [
			l,
			w,
			h
		];
	}
}, (_k, [l, w, h]) => {
	if (!isInt(l, 1, 4) || !isInt(w, 1, 4) || !isInt(h, 1, 4) || l * w * h < 6 || l * w * h > 36) return null;
	const layer = l * w;
	const figure = {
		kind: "cuboid",
		length: String(l),
		width: String(w),
		height: String(h)
	};
	return withMistakes({
		parts: [
			"Cubes in the stack",
			"=",
			"?"
		],
		spoken: `A stack of cubes is ${l} long, ${w} wide and ${h} high. How many cubes are in the stack?`,
		answer: l * w * h,
		prompt: `A stack of cubes: ${l} long, ${w} wide, ${h} high.`,
		figure
	}, {
		"added the three sides": l + w + h,
		"counted one layer only": layer,
		"one layer too few": layer * (h - 1),
		"one layer too many": layer * (h + 1),
		"only length times height": l * h,
		"only width times height": w * h
	}, { ok: (n) => n > 0 });
}), oneKey("cube4:layers", "Cubes in layers (2 layers of 6 cubes: 12)", CS_TAGS, 2, (_k, r) => {
	for (;;) {
		const [n, per] = [int(r, 2, 4), int(r, 4, 9)];
		if (n * per <= 36) return [n, per];
	}
}, (_k, [n, per]) => {
	if (!isInt(n, 2, 4) || !isInt(per, 4, 9) || n * per > 36) return null;
	return withMistakes({
		parts: [
			"Cubes in all",
			"=",
			"?"
		],
		spoken: `A stack has ${n} layers. Each layer has ${per} cubes. How many cubes are in the stack?`,
		answer: n * per,
		prompt: `A stack has ${n} layers. Each layer has ${per} cubes.`
	}, {
		"added the two numbers": n + per,
		"counted one layer only": per,
		"one layer too few": per * (n - 1),
		"one layer too many": per * (n + 1),
		"counted the layers twice": n * n
	}, { ok: (x) => x > 0 });
})];
var CAL_TAGS = ["MS.Y3.MEA.ME.P6", "MS.Y4.MEA.ME.P11"];
var DAY_NAMES = [
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
	"Sunday"
];
var MONTH_NAMES = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
/** Months with 30 or 31 days (February has its own rules and is left out). */
var LONG_MONTHS = [
	0,
	2,
	3,
	4,
	5,
	6,
	7,
	8,
	9,
	10,
	11
];
var MONTH_DAYS = [
	31,
	28,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
];
var day = (i) => DAY_NAMES[mod(i, 7)];
var goodWeek = (d, d0, k, off) => isInt(d, 0, 6) && isInt(d0, 1, 7) && isInt(k, 1, 3) && isInt(off, 0, 2) && d0 + 7 * k + off - 1 <= 28;
var week = oneKey("cal3:week", "Day of the month from another date (the 3rd is Wednesday: the 17th)", CAL_TAGS, 6, (_k, r) => {
	for (;;) {
		const p = [
			int(r, 0, 6),
			int(r, 1, 7),
			int(r, 1, 3),
			[
				0,
				1,
				1,
				2
			][int(r, 0, 3)]
		];
		if (goodWeek(p[0], p[1], p[2], p[3])) return [...p, ...rollPick(r)];
	}
}, (_k, [d, d0, k, offCode, slot, salt]) => {
	if (!goodWeek(d, d0, k, offCode) || !goodPick(slot, salt)) return null;
	const date = d0 + 7 * k + (offCode - 1);
	const right = mod(d + offCode - 1, 7);
	const named = {
		"one day too early": day(right - 1),
		"one day too late": day(right + 1),
		"two days too late": day(right + 2),
		"two days too early": day(right - 2)
	};
	const made = pick({
		parts: [
			`The ${ordinal(d0)} is a ${DAY_NAMES[d]}`,
			`The ${ordinal(date)} is a`,
			"?"
		],
		spoken: `The ${ordinal(d0)} is a ${DAY_NAMES[d]}. What day is the ${ordinal(date)}?`,
		fact: `The ${ordinal(date)} is a ${day(right)}`
	}, day(right), named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: `What day is the ${ordinal(date)}?`
	} : null;
});
var next = oneKey("cal3:next", "Day after the last day of a month (30 June is Monday: 1 July)", CAL_TAGS, 4, (_k, r) => [
	LONG_MONTHS[int(r, 0, LONG_MONTHS.length - 1)],
	int(r, 0, 6),
	...rollPick(r)
], (_k, [m, d, slot, salt]) => {
	if (!LONG_MONTHS.includes(m) || !isInt(d, 0, 6) || !goodPick(slot, salt)) return null;
	const n = MONTH_DAYS[m];
	const after = MONTH_NAMES[(m + 1) % 12];
	const named = {
		"stayed on the same day": DAY_NAMES[d],
		"jumped two days": day(d + 2),
		"went back a day": day(d - 1),
		"jumped three days": day(d + 3)
	};
	const made = pick({
		parts: [
			`${MONTH_NAMES[m]} has ${n} days`,
			`${n} ${MONTH_NAMES[m]} is a ${DAY_NAMES[d]}`,
			`1 ${after} is a`,
			"?"
		],
		spoken: `${MONTH_NAMES[m]} has ${n} days. ${n} ${MONTH_NAMES[m]} is a ${DAY_NAMES[d]}. What day is 1 ${after}?`,
		fact: `1 ${after} is a ${day(d + 1)}`
	}, day(d + 1), named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: `What day is 1 ${after}?`
	} : null;
});
var KIDS = [
	"Mere",
	"Tama",
	"Aroha",
	"Hemi",
	"Ana",
	"Sam"
];
var calFamilies = [
	week,
	next,
	oneKey("cal3:before", "A week before a date (20 May: 13 May)", CAL_TAGS, 5, (_k, r) => [
		int(r, 0, KIDS.length - 1),
		int(r, 0, 11),
		int(r, 15, 21),
		...rollPick(r)
	], (_k, [kid, m, date, slot, salt]) => {
		if (!isInt(kid, 0, KIDS.length - 1) || !isInt(m, 0, 11) || !isInt(date, 15, 21) || !goodPick(slot, salt)) return null;
		const month = MONTH_NAMES[m];
		const at = (n) => `${n} ${month}`;
		const named = {
			"went back one day, not a week": at(date - 1),
			"went forward a week": at(date + 7),
			"went back two weeks": at(date - 14),
			"went back six days": at(date - 6),
			"went back eight days": at(date - 8)
		};
		const made = pick({
			parts: [
				`${KIDS[kid]}'s birthday is ${at(date)}`,
				"One week before is",
				"?"
			],
			spoken: `${KIDS[kid]}'s birthday is ${at(date)}. What date is one week before?`,
			fact: `One week before ${at(date)} is ${at(date - 7)}`
		}, at(date - 7), named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: "What date is one week before?"
		} : null;
	})
];
var TURN_TAGS = ["MS.Y3.MEA.ME.P5", "MS.Y3.GEO.PW.P1"];
var ARROWS = [
	["⬆️", "up"],
	["➡️", "right"],
	["⬇️", "down"],
	["⬅️", "left"]
];
var arrowLabel = (i) => `${ARROWS[mod(i, 4)][0]} ${ARROWS[mod(i, 4)][1]}`;
var TURN_NAMES = [
	"quarter turn",
	"half turn",
	"three-quarter turn"
];
var arrow = oneKey("turn3:arrow", "Where an arrow points after a turn (up arrow, quarter turn clockwise: right)", TURN_TAGS, 5, (_k, r) => [
	int(r, 0, 3),
	int(r, 1, 3),
	int(r, 0, 1),
	...rollPick(r)
], (_k, [start, amount, dir, slot, salt]) => {
	if (!isInt(start, 0, 3) || !isInt(amount, 1, 3) || !isInt(dir, 0, 1) || !goodPick(slot, salt)) return null;
	const step = dir === 0 ? amount : -amount;
	const turn = `${TURN_NAMES[amount - 1]} ${dir === 0 ? "clockwise" : "anticlockwise"}`;
	const named = {
		"turned the other way": arrowLabel(start - step),
		"did not turn": arrowLabel(start),
		"turned a quarter turn clockwise": arrowLabel(start + 1),
		"turned a quarter turn anticlockwise": arrowLabel(start - 1),
		"turned a half turn": arrowLabel(start + 2)
	};
	const made = pick({
		parts: [
			`Arrow ${ARROWS[start][0]}`,
			turn,
			"?"
		],
		spoken: `An arrow points ${ARROWS[start][1]}. It makes a ${turn}. Which way does it point now?`,
		fact: `The arrow points ${arrowLabel(start + step)}`
	}, arrowLabel(start + step), named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which way does the arrow point after the turn?"
	} : null;
});
var COMPASS_WORDS = [
	"north",
	"east",
	"south",
	"west"
];
/** The turns in "Turn right" and "Turn right, then right again": the sum of quarter turns (right is +1). */
var FACE_TURNS = [
	["Turn right", 1],
	["Turn left", -1],
	["Turn right, then right again", 2],
	["Turn left, then left again", -2]
];
var face = oneKey("turn3:face", "Which way you face after a turn (face north, turn right: east)", TURN_TAGS, 4, (_k, r) => [
	int(r, 0, 3),
	int(r, 0, FACE_TURNS.length - 1),
	...rollPick(r)
], (_k, [d, t, slot, salt]) => {
	if (!isInt(d, 0, 3) || !isInt(t, 0, FACE_TURNS.length - 1) || !goodPick(slot, salt)) return null;
	const [text, net] = FACE_TURNS[t];
	const word = (i) => COMPASS_WORDS[mod(i, 4)];
	const named = {
		"did not turn": word(d),
		"turned the wrong way": word(d - net),
		"went a quarter turn right": word(d + 1),
		"went a quarter turn left": word(d - 1),
		"went half way round": word(d + 2)
	};
	const made = pick({
		parts: [
			`You face ${COMPASS_WORDS[d]}`,
			text,
			"Now you face",
			"?"
		],
		spoken: `You face ${COMPASS_WORDS[d]}. ${text}. Which way do you face now?`,
		fact: `You face ${word(d + net)}`
	}, word(d + net), named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which way are you facing now?"
	} : null;
});
var PLACES = [
	"hall",
	"gym",
	"library",
	"office",
	"pool"
];
/** [what is said, the net quarter turns right]. */
var TWICE_TURNS = [
	["Turn right, then right again", 2],
	["Turn left, then left again", 2],
	["Turn right, then turn left", 0],
	["Turn left, then turn right", 0]
];
var turnFamilies = [
	arrow,
	face,
	oneKey("turn3:twice", "Facing after two turns (turn right, then right again: away from it)", TURN_TAGS, 4, (_k, r) => [
		int(r, 0, PLACES.length - 1),
		int(r, 0, TWICE_TURNS.length - 1),
		...rollPick(r)
	], (_k, [place, t, slot, salt]) => {
		if (!isInt(place, 0, PLACES.length - 1) || !isInt(t, 0, TWICE_TURNS.length - 1) || !goodPick(slot, salt)) return null;
		const p = PLACES[place];
		const [text, net] = TWICE_TURNS[t];
		const at = `at the ${p}`;
		const away = `away from the ${p}`;
		const rightSide = "sideways, to the right";
		const leftSide = "sideways, to the left";
		const right = net === 2 ? away : at;
		const named = {
			"did not turn": at,
			"turned only once, to the right": rightSide,
			"turned only once, to the left": leftSide,
			"turned right round": away
		};
		const made = pick({
			parts: [
				`You face the ${p}`,
				text,
				"Now you face",
				"?"
			],
			spoken: `You face the ${p}. ${text}. Which way do you face now?`,
			fact: `You face ${right}`
		}, right, named, {
			slot,
			salt
		});
		return made ? {
			...made,
			prompt: "Which way are you facing now?"
		} : null;
	})
];
var SYM_TAGS = ["MS.Y4.GEO.SH.P2", "MS.Y3.GEO.SR.P1"];
/** Letters with a line of symmetry straight down the middle, and letters without one (a hard-to-see slant or turn is not a fold). */
var FOLD_LETTERS = [
	"A",
	"H",
	"I",
	"M",
	"O",
	"T",
	"U",
	"V",
	"W",
	"X",
	"Y"
];
var NO_FOLD_LETTERS = [
	"F",
	"G",
	"J",
	"L",
	"N",
	"P",
	"R",
	"S",
	"Z"
];
var letter = oneKey("symm:letter", "Which letter matches when folded down the middle (A, not F)", SYM_TAGS, 4, (_k, r) => [
	int(r, 0, FOLD_LETTERS.length - 1),
	int(r, 0, NO_FOLD_LETTERS.length - 1),
	...rollPick(r)
], (_k, [at, rot, slot, salt]) => {
	if (!isInt(at, 0, FOLD_LETTERS.length - 1) || !isInt(rot, 0, NO_FOLD_LETTERS.length - 1) || !goodPick(slot, salt)) return null;
	const right = FOLD_LETTERS[at];
	const named = {};
	for (let i = 0; i < NO_FOLD_LETTERS.length; i++) {
		const l = NO_FOLD_LETTERS[(i + rot) % NO_FOLD_LETTERS.length];
		named[`${l} does not fold to match`] = l;
	}
	const made = pick({
		parts: ["Folded down the middle", "?"],
		spoken: "Which letter matches when it is folded down the middle?",
		fact: `${right} matches when folded down the middle`
	}, right, named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "Which letter matches when folded down the middle?"
	} : null;
});
/** [picture, its mirror picture, two turned pictures that are not mirrors]. */
var MIRRORS = [
	[
		"▶",
		"◀",
		"▲",
		"▼"
	],
	[
		"◀",
		"▶",
		"▲",
		"▼"
	],
	[
		"👉",
		"👈",
		"👆",
		"👇"
	],
	[
		"👈",
		"👉",
		"👆",
		"👇"
	],
	[
		"↗",
		"↖",
		"↘",
		"↙"
	],
	[
		"↖",
		"↗",
		"↙",
		"↘"
	],
	[
		"↘",
		"↙",
		"↗",
		"↖"
	],
	[
		"↙",
		"↘",
		"↖",
		"↗"
	]
];
/** How each mirror picture is said aloud (a voice cannot read ▶ or ↗). */
var MIRROR_WORDS = {
	"▶": "a right-pointing triangle",
	"◀": "a left-pointing triangle",
	"👉": "a hand pointing right",
	"👈": "a hand pointing left",
	"↗": "an arrow pointing up and right",
	"↖": "an arrow pointing up and left",
	"↘": "an arrow pointing down and right",
	"↙": "an arrow pointing down and left"
};
var symFamilies = [letter, oneKey("symm:mirror", "Picture in a mirror (▶ becomes ◀)", SYM_TAGS, 3, (_k, r) => [int(r, 0, MIRRORS.length - 1), ...rollPick(r)], (_k, [i, slot, salt]) => {
	if (!isInt(i, 0, MIRRORS.length - 1) || !goodPick(slot, salt)) return null;
	const [shape, mirrored, turnA, turnB] = MIRRORS[i];
	const named = {
		"said it does not change": shape,
		"turned it a quarter turn": turnA,
		"turned it the other quarter turn": turnB
	};
	const made = pick({
		parts: [
			shape,
			"in a mirror is",
			"?"
		],
		spoken: `Which is ${MIRROR_WORDS[shape] ?? "the picture"} in a mirror? The mirror flips left and right.`,
		fact: `${shape} in a mirror is ${mirrored}`
	}, mirrored, named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: `Which is ${shape} in a mirror?`
	} : null;
})];
var LK_TAGS = ["MS.Y5.PRO.EP.P2"];
/** Five colours, each with its own shape in the picture and on the choices (colour-blind safe, James 5 Dec 2026). */
var BAG_COLOURS = [
	"red",
	"blue",
	"green",
	"yellow",
	"purple"
];
/** Four colours with four different counts, in the order the bag lists them. */
var goodBag = (from, counts) => isInt(from, 0, 4) && counts.length === 4 && counts.every((c) => isInt(c, 1, 8)) && new Set(counts).size === 4 && counts.reduce((a, b) => a + b, 0) <= 14;
function bagFamily(key, least) {
	return oneKey(key, least ? "Least likely colour from a bag (6 red, 3 blue, 2 green, 1 yellow: yellow)" : "Most likely colour from a bag (6 red, 3 blue, 2 green, 1 yellow: red)", LK_TAGS, 7, (_k, r) => {
		for (;;) {
			const counts = [
				int(r, 1, 8),
				int(r, 1, 8),
				int(r, 1, 8),
				int(r, 1, 8)
			];
			const from = int(r, 0, 4);
			if (goodBag(from, counts)) return [
				from,
				...counts,
				...rollPick(r)
			];
		}
	}, (_k, [from, c1, c2, c3, c4, slot, salt]) => {
		const counts = [
			c1,
			c2,
			c3,
			c4
		];
		if (!goodBag(from, counts) || !goodPick(slot, salt)) return null;
		const colours = counts.map((_, i) => BAG_COLOURS[(from + i) % 5]);
		const order = counts.map((_, i) => i).sort((a, b) => counts[a] - counts[b]);
		const ranked = least ? order : [...order].reverse();
		const right = colours[ranked[0]];
		const named = {
			[least ? "chose the most likely" : "chose the least likely"]: bagLabel(colours[ranked[3]]),
			[least ? "chose the second least likely" : "chose the second most likely"]: bagLabel(colours[ranked[1]]),
			[least ? "chose the second most likely" : "chose the second least likely"]: bagLabel(colours[ranked[2]])
		};
		const list = counts.map((c, i) => `${c} ${colours[i]}`);
		const text = `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
		const word = least ? "least" : "most";
		const made = pick({
			parts: [
				"A bag has",
				text,
				`${least ? "Least" : "Most"} likely`,
				"?"
			],
			spoken: `A bag has ${text}. Which colour is ${word} likely to be picked?`,
			fact: `${bagLabel(right)} is ${word} likely`
		}, bagLabel(right), named, {
			slot,
			salt
		});
		const figure = {
			kind: "bag",
			items: counts.map((n, i) => ({
				colour: colours[i],
				n
			}))
		};
		return made ? {
			...made,
			prompt: `Which colour is ${word} likely to be picked?`,
			figure
		} : null;
	});
}
var CHANCE_THINGS = [
	[
		"cards",
		"card",
		"a star"
	],
	[
		"balls",
		"ball",
		"a stripe"
	],
	[
		"tickets",
		"ticket",
		"a prize"
	],
	[
		"counters",
		"counter",
		"a spot"
	]
];
var LK_WORDS = [
	"impossible",
	"unlikely",
	"likely",
	"certain"
];
var goodWord = (n, k, thing) => [
	4,
	5,
	6,
	8,
	10,
	12
].includes(n) && isInt(k, 0, n) && 2 * k !== n && isInt(thing, 0, CHANCE_THINGS.length - 1);
var wordFor = (n, k) => k === 0 ? "impossible" : k === n ? "certain" : 2 * k < n ? "unlikely" : "likely";
var WORD_SLIPS = {
	impossible: "thought none could be picked",
	unlikely: "thought a few was impossible or unlikely",
	likely: "thought most was certain or likely",
	certain: "thought all was just likely"
};
var word = oneKey("lik4:word", "Chance word from a count (2 of 10 cards have a star: unlikely)", LK_TAGS, 5, (_k, r) => {
	for (;;) {
		const n = [
			4,
			5,
			6,
			8,
			10,
			12
		][int(r, 0, 5)];
		const kind = int(r, 0, 3);
		const k = kind === 0 ? 0 : kind === 1 ? n : kind === 2 ? int(r, 1, Math.floor((n - 1) / 2)) : int(r, Math.floor(n / 2) + 1, n - 1);
		if (goodWord(n, k, 0)) return [
			n,
			k,
			int(r, 0, CHANCE_THINGS.length - 1),
			...rollPick(r)
		];
	}
}, (_k, [n, k, thing, slot, salt]) => {
	if (!goodWord(n, k, thing) || !goodPick(slot, salt)) return null;
	const [many, one, has] = CHANCE_THINGS[thing];
	const right = wordFor(n, k);
	const named = {};
	for (const w of LK_WORDS) if (w !== right) named[`${WORD_SLIPS[w]} (${w})`] = w;
	const count = k === 0 ? `None of the ${n} ${many} have ${has}` : k === n ? `All ${n} ${many} have ${has}` : `${k} of ${n} ${many} have ${has}`;
	const pickText = `Picking a ${one} with ${has} is`;
	const made = pick({
		parts: [
			count,
			pickText,
			"?"
		],
		spoken: `${count}. ${pickText} what?`,
		fact: `${pickText} ${right}`
	}, right, named, {
		slot,
		salt
	});
	return made ? {
		...made,
		prompt: "How likely is it?"
	} : null;
});
var lkFamilies = [
	bagFamily("lik4:least", true),
	bagFamily("lik4:most", false),
	word
];
var PAT_PICTURE_FAMILIES = Object.fromEntries([
	...fgFamilies,
	...cmFamilies,
	...csFamilies,
	...calFamilies,
	...turnFamilies,
	...symFamilies,
	...lkFamilies
].map((f) => [f.keys[0], f]));
var PAT_PICTURE_SKILL_KEYS = {
	"fraction-group": ["fgrp:part", "fgrp:not"],
	"coins-make": ["coinm:make", "coinm:change"],
	"cube-stack": ["cube4:stack", "cube4:layers"],
	calendar: [
		"cal3:week",
		"cal3:next",
		"cal3:before"
	],
	"turns-lr": [
		"turn3:arrow",
		"turn3:face",
		"turn3:twice"
	],
	symmetry: ["symm:letter", "symm:mirror"],
	"likely-y4": [
		"lik4:least",
		"lik4:most",
		"lik4:word"
	]
};
/** Two-step types (12 s to count as quick): add the layers up, after finding one layer. */
var PAT_PICTURE_SLOW_KEYS = ["cube4:stack", "cube4:layers"];
var PAT_PICTURE_LADDER = [
	{
		id: "fraction-group",
		label: "What fraction of the group",
		tiny: "Fraction of a group",
		stage: "fractions-decimals-percentages",
		after: "fraction-half-whole",
		tags: FG_TAGS,
		year: 3
	},
	{
		id: "coins-make",
		label: "Coins that make an amount",
		tiny: "Coins for an amount",
		stage: "fractions-decimals-percentages",
		after: "estimate-y3",
		tags: CM_TAGS,
		year: 3
	},
	{
		id: "cube-stack",
		label: "Counting cubes in a stack",
		tiny: "Cubes in a stack",
		stage: "measurement-geometry",
		after: "area-squares",
		tags: CS_TAGS,
		year: 4
	},
	{
		id: "calendar",
		label: "Using a calendar",
		tiny: "Using a calendar",
		stage: "measurement-geometry",
		after: "units-y3",
		tags: CAL_TAGS,
		year: 3
	},
	{
		id: "turns-lr",
		label: "Left, right and turns",
		tiny: "Left, right, turns",
		stage: "measurement-geometry",
		after: "calendar",
		tags: TURN_TAGS,
		year: 3
	},
	{
		id: "symmetry",
		label: "Lines of symmetry and mirror pictures",
		tiny: "Symmetry",
		stage: "measurement-geometry",
		after: "turns-lr",
		tags: SYM_TAGS,
		year: 4
	},
	{
		id: "likely-y4",
		label: "Most and least likely",
		tiny: "Most, least likely",
		stage: "data-chance",
		after: "symmetry",
		tags: LK_TAGS,
		year: 4
	}
];
//#endregion
//#region shared/maths/skillPacks/patData.ts
/**
* PAT Maths gap skills: reading measuring tools and graphs (docs/plans/ladder-pat/PLAN.md, James's picks 5 Dec 2026 NZ).
* Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says: one typed number or one tap of four, small tidy numbers.
*
* Here the reading IS the skill, so the numbers live only in the picture (figure.ts 'scale' and 'graph'); the words say what
* to do ("How long is the pencil?"). The server still marks from the numbers each question is made from.
*
* Types:
*   scales  scale:ruler0  scale:ruler (slow)  scale:half  scale:jug  scale:jug50
*   graphs  graph:most  graph:more (slow)  graph:key2 (slow)  graph:table (slow)
*/
/** Reading a ruler and a measuring jug: Year 3 metric units, and the Year 5 test items that read a ruler and a jug. */
var SCALE_TAGS = ["MS.Y3.MEA.ME.P1", "MS.Y5.MEA.ME.P1"];
/** Reading a table, a bar graph and a pictogram: answering questions about a graph (Year 3) and interpreting one (Year 4). */
var GRAPH_TAGS = ["MS.Y4.STA.ID.P3", "MS.Y3.STA.ID.P2"];
/** A typed question: whole (or decimal) answer, wrong choices only from named slips. */
function typed(base, named) {
	return withMistakes(base, named);
}
/** Things that lie on the ruler, and how each is drawn. */
var RULER_THINGS = [
	["pencil", "pencil"],
	["crayon", "pencil"],
	["straw", "bar"],
	["ribbon", "bar"],
	["stick", "bar"]
];
var goodThing = (t) => isInt(t, 0, RULER_THINGS.length - 1);
function ruler(t, from, to, answer, named, decimal = false) {
	const [name, thing] = RULER_THINGS[t];
	return typed({
		parts: [
			`The ${name} is`,
			"?",
			"cm long"
		],
		prompt: `How long is the ${name}?`,
		spoken: `Look at the ruler. How long is the ${name}, in centimetres?`,
		answer,
		figure: {
			kind: "scale",
			tool: "ruler",
			from,
			to,
			thing
		},
		...decimal ? { input: "decimal" } : {}
	}, named);
}
/** A pencil from 0 to 6 on the ruler: 6 cm. */
var ruler0 = oneKey("scale:ruler0", "Reading a ruler from 0 (a pencil from 0 to 6 cm)", SCALE_TAGS, 2, (_k, r) => [int(r, 0, RULER_THINGS.length - 1), int(r, 3, 14)], (_k, [t, len]) => {
	if (!goodThing(t) || !isInt(len, 3, 14)) return null;
	return ruler(t, 0, len, len, {
		"counted the marks, not the spaces": len + 1,
		"started counting at 1": len - 1,
		"counted the half-cm marks": 2 * len,
		"read the ruler from the wrong end": 15 - len
	});
});
/** A straw from 2 to 7 on the ruler: 5 cm, not 7 (the PAT gap: a ruler not starting at 0). */
var rulerFrom = oneKey("scale:ruler", "Reading a ruler that does not start at 0 (a straw from 2 to 7 cm)", SCALE_TAGS, 3, (_k, r) => {
	const a = int(r, 1, 6);
	return [
		int(r, 0, RULER_THINGS.length - 1),
		a,
		int(r, 3, Math.min(8, 14 - a))
	];
}, (_k, [t, a, len]) => {
	if (!goodThing(t) || !isInt(a, 1, 6) || !isInt(len, 3, 8) || a + len > 14) return null;
	return ruler(t, a, a + len, len, {
		"read the end mark": a + len,
		"read the start mark": a,
		"added the start and the end": 2 * a + len,
		"counted the marks, not the spaces": len + 1
	});
});
/** A crayon from 0 to 6½ on the ruler: 6.5 cm. */
var half = oneKey("scale:half", "Reading a ruler to the half cm (a crayon from 0 to 6.5 cm)", SCALE_TAGS, 2, (_k, r) => [int(r, 0, RULER_THINGS.length - 1), int(r, 2, 12)], (_k, [t, n]) => {
	if (!goodThing(t) || !isInt(n, 2, 12)) return null;
	return ruler(t, 0, n + .5, n + .5, {
		"left off the half": n,
		"went up to the next cm": n + 1,
		"counted the half-cm marks": 2 * n + 1,
		"read the ruler from the wrong end": 14.5 - n
	}, true);
});
function jug(max, step, label, level, named) {
	return typed({
		parts: [
			"The jug has",
			"?",
			"mL of water"
		],
		prompt: "How much water is in the jug?",
		spoken: "Look at the jug. How many millilitres of water are in it?",
		answer: level,
		figure: {
			kind: "scale",
			tool: "jug",
			max,
			step,
			label,
			level
		}
	}, named);
}
/** A jug marked every 10 mL, numbered every 50 (to 100 or 200), water at 70: 70 mL. */
var jug10 = oneKey("scale:jug", "Reading a jug marked every 10 mL (water at 70 mL)", SCALE_TAGS, 2, (_k, r) => {
	for (;;) {
		const big = int(r, 0, 1);
		const k = int(r, 6, big ? 19 : 9);
		if (k % 5 !== 0) return [big, k];
	}
}, (_k, [big, k]) => {
	if (!isInt(big, 0, 1) || !isInt(k, 6, big ? 19 : 9) || k % 5 === 0) return null;
	const level = 10 * k;
	const below = 50 * Math.floor(k / 5);
	const marks = k % 5;
	return jug(big ? 200 : 100, 10, 50, level, {
		"counted each mark as 1": below + marks,
		"counted each mark as 5": below + 5 * marks,
		"read the number below": below,
		"read the number above": below + 50,
		"counted one mark too many": level + 10
	});
});
/** A jug marked every 50 mL, numbered every 100 (to 500), water at 350: 350 mL. */
var jug50 = oneKey("scale:jug50", "Reading a jug marked every 50 mL (water at 350 mL)", SCALE_TAGS, 1, (_k, r) => [int(r, 1, 4)], (_k, [k]) => {
	if (!isInt(k, 1, 4)) return null;
	const below = 100 * k;
	return jug(500, 50, 100, below + 50, {
		"counted the mark as 1": below + 1,
		"counted the mark as 10": below + 10,
		"read the number below": below,
		"read the number above": below + 100
	});
});
var DAYS = [
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday"
];
var NAMES = [
	"Kiri",
	"Ben",
	"Mere",
	"Sione",
	"Ana",
	"Tama"
];
var BAR_CONTEXTS = [
	{
		labels: [
			"Mon",
			"Tue",
			"Wed",
			"Thu"
		],
		title: "Rain (mm)",
		say: (l) => DAYS.find((d) => d.startsWith(l)) ?? l,
		most: (least) => `Which day had the ${least ? "least" : "most"} rain?`,
		start: (least) => `The day with the ${least ? "least" : "most"} rain is`,
		more: (a, b) => [`${a} had`, `mm more rain than ${b}`],
		moreAsk: (a, b) => `How much more rain fell on ${a} than on ${b}?`
	},
	{
		labels: [
			"Apple",
			"Banana",
			"Kiwi",
			"Grape"
		],
		title: "Votes for fruit",
		say: (l) => l,
		most: (least) => `Which fruit got the ${least ? "fewest" : "most"} votes?`,
		start: (least) => `The fruit with the ${least ? "fewest" : "most"} votes is`,
		more: (a, b) => [`${a} got`, `more votes than ${b}`],
		moreAsk: (a, b) => `How many more votes did ${a} get than ${b}?`
	},
	{
		labels: [
			"Ana",
			"Ben",
			"Mere",
			"Tama"
		],
		title: "Books read",
		say: (l) => l,
		most: (least) => `Who read the ${least ? "fewest" : "most"} books?`,
		start: (least) => `The one who read the ${least ? "fewest" : "most"} books is`,
		more: (a, b) => [`${a} read`, `more books than ${b}`],
		moreAsk: (a, b) => `How many more books did ${a} read than ${b}?`
	}
];
/** A pictogram of children's names: what each picture stands for. */
var PICTO_CONTEXTS = [
	{
		symbol: "⭐",
		noun: "stars",
		verb: "got",
		past: "get"
	},
	{
		symbol: "🍎",
		noun: "apples",
		verb: "picked",
		past: "pick"
	},
	{
		symbol: "⚽",
		noun: "goals",
		verb: "scored",
		past: "score"
	},
	{
		symbol: "📚",
		noun: "books",
		verb: "read",
		past: "read"
	}
];
var PICTO_NAMES = NAMES.slice(0, 4);
/** Bar gridlines: every 1 (bars to 10), every 2 (to 20) or every 5 (to 20). */
var STEPS = [
	1,
	2,
	5
];
var goodBar = (step, v) => step === 5 ? isInt(v, 1, 4) : isInt(v, 1, 10);
/** "Which day had the least rain?": tap the label of the shortest (or tallest) of four bars. */
var most = oneKey("graph:most", "Reading a bar graph: which is the most or least (which day had the least rain?)", GRAPH_TAGS, 9, (_k, r) => {
	for (;;) {
		const s = int(r, 0, 2);
		const hi = STEPS[s] === 5 ? 4 : 10;
		const vs = [
			int(r, 1, hi),
			int(r, 1, hi),
			int(r, 1, hi),
			int(r, 1, hi)
		];
		if (new Set(vs).size === 4) return [
			int(r, 0, BAR_CONTEXTS.length - 1),
			int(r, 0, 1),
			s,
			...vs,
			...rollPick(r)
		];
	}
}, (_k, [c, least, s, a, b, cc, d, slot, salt]) => {
	if (!isInt(c, 0, BAR_CONTEXTS.length - 1) || !isInt(least, 0, 1) || !isInt(s, 0, 2) || !goodPick(slot, salt)) return null;
	const step = STEPS[s];
	const units = [
		a,
		b,
		cc,
		d
	];
	if (!units.every((v) => goodBar(step, v)) || new Set(units).size !== 4) return null;
	const ctx = BAR_CONTEXTS[c];
	const values = units.map((v) => v * step);
	const [right, next, third, last] = [
		0,
		1,
		2,
		3
	].sort((x, y) => least ? values[x] - values[y] : values[y] - values[x]).map((i) => ctx.labels[i]);
	const made = pick({
		parts: [ctx.start(!!least), "?"],
		spoken: ctx.most(!!least),
		fact: `${right} has the ${least ? "shortest" : "tallest"} bar`
	}, right, {
		[`picked the next ${least ? "shortest" : "tallest"} bar`]: next,
		"picked a bar in the middle": third,
		[`mixed up ${least ? "least and most" : "most and least"}`]: last
	}, {
		slot,
		salt
	});
	return made && {
		...made,
		prompt: ctx.most(!!least),
		figure: {
			kind: "graph",
			type: "bar",
			labels: ctx.labels,
			values,
			step,
			title: ctx.title
		}
	};
});
/** "How many more votes did Kiwi get than Apple?" from a pictogram (each picture is 1) or a bar graph. */
var more = oneKey("graph:more", "Reading a pictogram or bar graph: how many more (6 stars and 3 stars: 3 more)", GRAPH_TAGS, 9, (_k, r) => {
	for (;;) {
		const bar = int(r, 0, 1);
		const s = bar ? int(r, 0, 1) : 0;
		const vs = [
			int(r, 1, 10),
			int(r, 1, 10),
			int(r, 1, 10),
			int(r, 1, 10)
		];
		const i = int(r, 0, 3);
		const j = int(r, 0, 3);
		if (vs[i] > vs[j]) return [
			bar,
			bar ? int(r, 0, BAR_CONTEXTS.length - 1) : int(r, 0, PICTO_CONTEXTS.length - 1),
			s,
			...vs,
			i,
			j
		];
	}
}, (_k, [bar, c, s, a, b, cc, d, i, j]) => {
	if (!isInt(bar, 0, 1) || !isInt(c, 0, (bar ? BAR_CONTEXTS : PICTO_CONTEXTS).length - 1) || !isInt(s, 0, bar ? 1 : 0)) return null;
	const units = [
		a,
		b,
		cc,
		d
	];
	if (!units.every((v) => isInt(v, 1, 10)) || !isInt(i, 0, 3) || !isInt(j, 0, 3) || units[i] <= units[j]) return null;
	const step = STEPS[s];
	const values = units.map((v) => v * step);
	const [big, small] = [values[i], values[j]];
	const named = {
		"gave the bigger number": big,
		"gave the smaller number": small,
		"added them": big + small,
		"one too many": big - small + 1,
		"one too few": big - small - 1
	};
	if (bar) {
		const ctx = BAR_CONTEXTS[c];
		const [x, y] = [ctx.say(ctx.labels[i]), ctx.say(ctx.labels[j])];
		const [lead, tail] = ctx.more(x, y);
		return typed({
			parts: [
				lead,
				"?",
				tail
			],
			prompt: ctx.moreAsk(x, y),
			spoken: ctx.moreAsk(x, y),
			answer: big - small,
			figure: {
				kind: "graph",
				type: "bar",
				labels: ctx.labels,
				values,
				step,
				title: ctx.title
			}
		}, named);
	}
	const ctx = PICTO_CONTEXTS[c];
	const [x, y] = [PICTO_NAMES[i], PICTO_NAMES[j]];
	const ask = `How many more ${ctx.noun} did ${x} ${ctx.past} than ${y}?`;
	return typed({
		parts: [
			`${x} ${ctx.verb}`,
			"?",
			`more ${ctx.noun} than ${y}`
		],
		prompt: ask,
		spoken: ask,
		answer: big - small,
		figure: {
			kind: "graph",
			type: "pictogram",
			labels: PICTO_NAMES,
			values,
			symbol: ctx.symbol,
			each: 1
		}
	}, named);
});
/** "Each ⭐ = 2. How many stars did Mere get?" Mere has 4 stars in the pictogram: 8. */
var key2 = oneKey("graph:key2", "Reading a pictogram where each picture is 2 (4 pictures: 8)", GRAPH_TAGS, 6, (_k, r) => [
	int(r, 0, PICTO_CONTEXTS.length - 1),
	int(r, 1, 8),
	int(r, 1, 8),
	int(r, 1, 8),
	int(r, 1, 8),
	int(r, 0, 3)
], (_k, [c, a, b, cc, d, i]) => {
	if (!isInt(c, 0, PICTO_CONTEXTS.length - 1) || ![
		a,
		b,
		cc,
		d
	].every((v) => isInt(v, 1, 8)) || !isInt(i, 0, 3)) return null;
	const pics = [
		a,
		b,
		cc,
		d
	][i];
	if (pics < 2) return null;
	const ctx = PICTO_CONTEXTS[c];
	const name = PICTO_NAMES[i];
	const ask = `Each ${ctx.symbol} is 2 ${ctx.noun}. How many ${ctx.noun} did ${name} ${ctx.past}?`;
	return typed({
		parts: [
			`${name} ${ctx.verb}`,
			"?",
			ctx.noun
		],
		prompt: ask,
		spoken: `Each picture is 2 ${ctx.noun}. How many ${ctx.noun} did ${name} ${ctx.past}?`,
		answer: 2 * pics,
		figure: {
			kind: "graph",
			type: "pictogram",
			labels: PICTO_NAMES,
			values: [
				a,
				b,
				cc,
				d
			].map((v) => 2 * v),
			symbol: ctx.symbol,
			each: 2
		}
	}, {
		"counted the pictures, not 2 each": pics,
		"added 2": pics + 2,
		"one picture too many": 2 * pics + 2,
		"one picture too few": 2 * pics - 2
	});
});
/** A table of five children and a number each. */
var TABLE_CONTEXTS = [{
	head: ["Name", "Goals"],
	noun: "goals",
	verb: "scored"
}, {
	head: ["Name", "Books"],
	noun: "books",
	verb: "read"
}];
var TABLE_NAMES = [
	"Ari",
	"Bo",
	"Kiri",
	"Leo",
	"Tui"
];
/** "How many children scored fewer than 4 goals?" from a table of five names and numbers. */
var table = oneKey("graph:table", "Reading a table: how many fewer or more than a number (scored fewer than 4)", GRAPH_TAGS, 8, (_k, r) => {
	for (;;) {
		const t = int(r, 2, 7);
		const vs = Array.from({ length: 5 }, () => int(r, 0, 9));
		const fewer = int(r, 0, 1);
		const count = vs.filter((v) => fewer ? v < t : v > t).length;
		if (count >= 1 && count <= 4) return [
			int(r, 0, TABLE_CONTEXTS.length - 1),
			fewer,
			t,
			...vs
		];
	}
}, (_k, [c, fewer, t, ...vs]) => {
	if (!isInt(c, 0, TABLE_CONTEXTS.length - 1) || !isInt(fewer, 0, 1) || !isInt(t, 2, 7) || vs.length !== 5 || !vs.every((v) => isInt(v, 0, 9))) return null;
	const count = vs.filter((v) => fewer ? v < t : v > t).length;
	if (count < 1 || count > 4) return null;
	const ctx = TABLE_CONTEXTS[c];
	const way = fewer ? "fewer" : "more";
	const ask = `How many children ${ctx.verb} ${way} than ${t} ${ctx.noun}?`;
	return typed({
		parts: ["?", `children ${ctx.verb} ${way} than ${t} ${ctx.noun}`],
		prompt: ask,
		spoken: ask,
		answer: count,
		figure: {
			kind: "graph",
			type: "table",
			head: ctx.head,
			labels: TABLE_NAMES,
			values: vs
		}
	}, {
		[`counted ${t} too`]: vs.filter((v) => fewer ? v <= t : v >= t).length,
		"counted the others": 5 - count,
		"gave the number in the question": t,
		"one too many": count + 1,
		"one too few": count - 1
	});
});
var PAT_DATA_FAMILIES = Object.fromEntries([
	ruler0,
	rulerFrom,
	half,
	jug10,
	jug50,
	most,
	more,
	key2,
	table
].map((f) => [f.keys[0], f]));
//#endregion
//#region shared/maths/skillPacks/y6.ts
var CARDS = [
	{
		families: NUMBER_FAMILIES,
		keys: NUMBER_SKILL_KEYS,
		slow: NUMBER_SLOW_KEYS,
		ladder: NUMBER_LADDER
	},
	{
		families: TIME_FAMILIES,
		keys: TIME_SKILL_KEYS,
		slow: TIME_SLOW_KEYS,
		ladder: TIME_LADDER
	},
	{
		families: MEASURE_FAMILIES,
		keys: MEASURE_SKILL_KEYS,
		slow: MEASURE_SLOW_KEYS,
		ladder: MEASURE_LADDER
	},
	{
		families: SHAPE_FAMILIES,
		keys: SHAPE_SKILL_KEYS,
		slow: SHAPE_SLOW_KEYS,
		ladder: SHAPE_LADDER
	},
	{
		families: CHANCE_FAMILIES,
		keys: CHANCE_SKILL_KEYS,
		slow: CHANCE_SLOW_KEYS,
		ladder: CHANCE_LADDER
	},
	{
		families: Y5_NUMBER_FAMILIES,
		keys: Y5_NUMBER_SKILL_KEYS,
		slow: Y5_NUMBER_SLOW_KEYS,
		ladder: Y5_NUMBER_LADDER
	},
	{
		families: Y5_FRACTION_FAMILIES,
		keys: Y5_FRACTION_SKILL_KEYS,
		slow: Y5_FRACTION_SLOW_KEYS,
		ladder: Y5_FRACTION_LADDER
	},
	{
		families: Y5_MEASURE_FAMILIES,
		keys: Y5_MEASURE_SKILL_KEYS,
		slow: Y5_MEASURE_SLOW_KEYS,
		ladder: Y5_MEASURE_LADDER
	},
	{
		families: Y4_NUMBER_FAMILIES,
		keys: Y4_NUMBER_SKILL_KEYS,
		slow: Y4_NUMBER_SLOW_KEYS,
		ladder: Y4_NUMBER_LADDER
	},
	{
		families: Y4_FRACTION_FAMILIES,
		keys: Y4_FRACTION_SKILL_KEYS,
		slow: Y4_FRACTION_SLOW_KEYS,
		ladder: Y4_FRACTION_LADDER
	},
	{
		families: Y4_MEASURE_FAMILIES,
		keys: Y4_MEASURE_SKILL_KEYS,
		slow: Y4_MEASURE_SLOW_KEYS,
		ladder: Y4_MEASURE_LADDER
	},
	{
		families: Y2_NUMBER_FAMILIES,
		keys: Y2_NUMBER_SKILL_KEYS,
		slow: Y2_NUMBER_SLOW_KEYS,
		ladder: Y2_NUMBER_LADDER
	},
	{
		families: Y2_MEASURE_FAMILIES,
		keys: Y2_MEASURE_SKILL_KEYS,
		slow: Y2_MEASURE_SLOW_KEYS,
		ladder: Y2_MEASURE_LADDER
	},
	{
		families: Y2_FRACTION_FAMILIES,
		keys: Y2_FRACTION_SKILL_KEYS,
		slow: Y2_FRACTION_SLOW_KEYS,
		ladder: Y2_FRACTION_LADDER
	},
	{
		families: Y1_NUMBER_FAMILIES,
		keys: Y1_NUMBER_SKILL_KEYS,
		slow: Y1_NUMBER_SLOW_KEYS,
		ladder: Y1_NUMBER_LADDER
	},
	{
		families: Y1_OTHER_FAMILIES,
		keys: Y1_OTHER_SKILL_KEYS,
		slow: Y1_OTHER_SLOW_KEYS,
		ladder: Y1_OTHER_LADDER
	},
	{
		families: Y3_NUMBER_FAMILIES,
		keys: Y3_NUMBER_SKILL_KEYS,
		slow: Y3_NUMBER_SLOW_KEYS,
		ladder: Y3_NUMBER_LADDER
	},
	{
		families: Y3_MEASURE_FAMILIES,
		keys: Y3_MEASURE_SKILL_KEYS,
		slow: Y3_MEASURE_SLOW_KEYS,
		ladder: Y3_MEASURE_LADDER
	},
	{
		families: PAT_NUMBER_FAMILIES,
		keys: PAT_NUMBER_SKILL_KEYS,
		slow: PAT_NUMBER_SLOW_KEYS,
		ladder: PAT_NUMBER_LADDER
	},
	{
		families: PAT_FACTS_FAMILIES,
		keys: PAT_FACTS_SKILL_KEYS,
		slow: PAT_FACTS_SLOW_KEYS,
		ladder: PAT_FACTS_LADDER
	},
	{
		families: PAT_PICTURE_FAMILIES,
		keys: PAT_PICTURE_SKILL_KEYS,
		slow: PAT_PICTURE_SLOW_KEYS,
		ladder: PAT_PICTURE_LADDER
	},
	{
		families: PAT_DATA_FAMILIES,
		keys: {
			scales: [
				"scale:ruler0",
				"scale:ruler",
				"scale:half",
				"scale:jug",
				"scale:jug50"
			],
			graphs: [
				"graph:most",
				"graph:more",
				"graph:key2",
				"graph:table"
			]
		},
		slow: [
			"scale:ruler",
			"graph:more",
			"graph:key2",
			"graph:table"
		],
		ladder: [{
			id: "scales",
			label: "Reading rulers, jugs and scales",
			tiny: "Rulers and jugs",
			stage: "measurement-geometry",
			after: "likely-y4",
			tags: SCALE_TAGS,
			year: 4
		}, {
			id: "graphs",
			label: "Reading pictograms, bar graphs and tables",
			tiny: "Graphs and tables",
			stage: "data-chance",
			after: "scales",
			tags: GRAPH_TAGS,
			year: 4
		}]
	}
];
var Y6_FAMILIES = Object.assign({}, ...CARDS.map((c) => c.families));
var Y6_SKILL_KEYS = Object.assign({}, ...CARDS.map((c) => c.keys));
var Y6_SLOW_KEYS = CARDS.flatMap((c) => c.slow);
var Y6_LADDER = CARDS.flatMap((c) => c.ladder);
Object.fromEntries(Y6_LADDER.map((r) => [r.id, r.tiny]));
//#endregion
//#region shared/maths/skillPacks/decimalSkills.ts
/**
* Tenths and decimals (ladder skills `tenths`, `add-tenths`, `decimal-equivalents` and `times-decimals`).
*
* Number answers (1.3 + 0.2, 34 ÷ 10) are typed on the pad with the point key. A question whose answer is a fraction or a
* decimal that is picked from a list is always four choices to tap, with text labels ("3/10", "0.3"). Wrong choices are the
* answer a named mistake gives ("put it in the hundredths place", "thought the longer decimal is bigger"), never a random number.
*
* Decimals are made from whole numbers of tenths or hundredths (1.3 is 13 tenths), so no question is ever made from a number that
* carries floating-point dust.
*
* Types:
*   tenths              tenth:to-fraction  tenth:to-decimal  tenth:divide  tenth:count  tenth:half
*   add-tenths          addten:add  addten:carry  addten:take  addten:borrow  addten:whole  addten:to-one
*   decimal-equivalents deceq:common  deceq:pick  deceq:hundredths  deceq:to-fraction  deceq:compare
*   times-decimals      timesdec:ten  timesdec:hundred  timesdec:div-ten  timesdec:div-hundred  timesdec:missing
*/
var range$4 = (from, to, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
var tenths = (n) => show$3(n / 10);
var hundredths = (n) => show$3(n / 100);
var notTen = (n) => n % 10 !== 0;
var TENTH_TAGS = ["MS.Y4.NUM.RN.P3", "MS.Y4.NUM.RN.P5"];
/** Whole tenths, which a tenth count of 1 to 39 that is not a whole number can be shown as (0.7, 1.4, 3.9). */
var COUNTS = range$4(1, 39).filter(notTen);
var tenthFamilies = [
	oneKey("tenth:to-fraction", "A decimal as tenths (0.3 = 3/10)", TENTH_TAGS, 3, (_k, r) => [int(r, 2, 9), ...rollPick(r)], (_k, [d, slot, salt]) => {
		if (!isInt(d, 2, 9) || !goodPick(slot, salt)) return null;
		const right = frac(d, 10);
		const parts = [
			tenths(d),
			"=",
			"?"
		];
		return pick({
			parts,
			spoken: talk(parts),
			fact: `${tenths(d)} = ${right}`
		}, right, {
			"put it over 100": frac(d, 100),
			"put 1 over the digit": frac(1, d),
			"counted from the other end": frac(10 - d, 10),
			"put 1 over the digit with a zero": frac(1, d * 10)
		}, {
			slot,
			salt
		});
	}),
	oneKey("tenth:to-decimal", "Tenths as a decimal (3/10 = 0.3)", TENTH_TAGS, 3, (_k, r) => [int(r, 1, 9), ...rollPick(r)], (_k, [d, slot, salt]) => {
		if (!isInt(d, 1, 9) || !goodPick(slot, salt)) return null;
		const right = tenths(d);
		const parts = [
			frac(d, 10),
			"=",
			"?"
		];
		return pick({
			parts,
			spoken: talk(parts),
			fact: `${frac(d, 10)} = ${right}`
		}, right, {
			"put it in the hundredths place": hundredths(d),
			"read it as a whole number and a tenth": `${d}.1`,
			"counted from the other end": tenths(10 - d),
			"wrote just the top number": String(d)
		}, {
			slot,
			salt
		});
	}),
	oneKey("tenth:divide", "Dividing by 10 to make tenths (27 ÷ 10 = 2.7)", TENTH_TAGS, 1, (_k, r) => [pickOne(r, range$4(1, 99).filter(notTen))], (_k, [n]) => {
		if (!isInt(n, 1, 99) || !notTen(n)) return null;
		const parts = [
			show$3(n),
			"÷",
			"10",
			"=",
			"?"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: n / 10,
			input: "decimal"
		}, {
			"multiplied by 10 instead": n * 10,
			"moved the point two places": n / 100,
			"left it as it was": n,
			"moved the point two places the wrong way": n * 100
		});
	}),
	oneKey("tenth:count", "How many tenths (1.4 = ?/10)", TENTH_TAGS, 1, (_k, r) => [pickOne(r, COUNTS)], (_k, [t]) => {
		if (!COUNTS.includes(t)) return null;
		const parts = [
			tenths(t),
			"=",
			"?/10"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: t
		}, {
			"used the digit after the point only": t % 10,
			"added a zero": t * 10,
			"used the whole number only": Math.floor(t / 10),
			"one tenth too many": t + 1,
			"one tenth too few": t - 1
		});
	}),
	oneKey("tenth:half", "Half and double of tenths (half of 1.4 = 0.7)", TENTH_TAGS, 2, (_k, r) => r() < .5 ? [pickOne(r, range$4(2, 38, 2)), 0] : [int(r, 1, 24), 1], (_k, [t, v]) => {
		if (v === 0) {
			if (!isInt(t, 2, 38) || t % 2 !== 0) return null;
			const parts = [
				"Half",
				"of",
				tenths(t),
				"=",
				"?"
			];
			const whole = Math.floor(t / 10);
			const part = t % 10;
			return withMistakes({
				parts,
				spoken: talk(parts),
				answer: t / 20,
				input: "decimal"
			}, {
				"halved only the whole number": whole / 2 + part / 10,
				"halved only the tenths": whole + part / 20,
				"doubled instead of halving": t / 5,
				"gave the number back": t / 10,
				"took half off the number": t / 10 - .5
			});
		}
		if (v !== 1 || !isInt(t, 1, 24)) return null;
		const parts = [
			"Double",
			tenths(t),
			"=",
			"?"
		];
		const whole = Math.floor(t / 10);
		const part = t % 10;
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: t / 5,
			input: "decimal"
		}, {
			"doubled only the whole number": whole * 2 + part / 10,
			"doubled only the tenths": whole + part / 5,
			"halved instead of doubling": t / 20,
			"gave the number back": t / 10,
			"added 2": t / 10 + 2
		});
	})
];
var ADD_TAGS = ["MS.Y4.NUM.RN.P10"];
var ones = (t) => Math.floor(t / 10);
var dig = (t) => t % 10;
/** A pair of tenth counts for "a + b" or "a − b", made by `make`; the type checks which kind of pair it is. */
function twoTenths(key, label, ok, sign, named, aLo, aHi) {
	const pool = range$4(aLo, aHi).flatMap((a) => range$4(1, aHi).filter((b) => ok(a, b)).map((b) => [a, b]));
	return oneKey(key, label, ADD_TAGS, 2, (_k, r) => pickOne(r, pool), (_k, [a, b]) => {
		if (!isInt(a, 1, 99) || !isInt(b, 1, 99) || !ok(a, b)) return null;
		const parts = [
			tenths(a),
			sign,
			tenths(b),
			"=",
			"?"
		];
		const answer = (sign === "+" ? a + b : a - b) / 10;
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer,
			input: "decimal"
		}, {
			...named(a, b),
			"one tenth too many": answer + .1,
			"one tenth too few": answer - .1
		});
	});
}
var addFamilies = [
	twoTenths("addten:add", "Adding tenths (1.3 + 0.2)", (a, b) => dig(a) > 0 && dig(b) > 0 && dig(a) + dig(b) < 10 && a + b <= 49, "+", (a, b) => ({
		"forgot the point": a + b,
		"put the point in the hundredths place": (a + b) / 100
	}), 1, 49),
	twoTenths("addten:carry", "Adding tenths that make a whole (0.7 + 0.5)", (a, b) => dig(a) > 0 && dig(b) > 0 && dig(a) + dig(b) >= 10 && a + b <= 59, "+", (a, b) => ({
		"wrote the tenths total after the point": Number(`${ones(a) + ones(b)}.${dig(a) + dig(b)}`),
		"forgot to carry the ten tenths": ones(a) + ones(b) + (dig(a) + dig(b) - 10) / 10,
		"carried to the wrong place": ones(a) + ones(b) + (dig(a) + dig(b)) / 10,
		"forgot the point": a + b
	}), 1, 49),
	twoTenths("addten:take", "Taking away tenths (1.5 − 0.2)", (a, b) => a > b && dig(b) > 0 && dig(b) <= dig(a) && a - b >= 1, "−", (a, b) => ({
		"added instead": (a + b) / 10,
		"forgot the point": a - b
	}), 2, 49),
	twoTenths("addten:borrow", "Taking away tenths across a whole (1.2 − 0.5)", (a, b) => a > b && dig(b) > dig(a) && a - b >= 1 && a <= 49, "−", (a, b) => ({
		"took the smaller tenths digit from the bigger": ones(a) - ones(b) + Math.abs(dig(a) - dig(b)) / 10,
		"did not take one off the whole after borrowing": (a - b) / 10 + 1,
		"added instead": (a + b) / 10,
		"forgot the point": a - b
	}), 2, 49),
	oneKey("addten:whole", "A whole number and tenths (3 + 0.4, 5 − 0.3)", ADD_TAGS, 3, (_k, r) => [
		int(r, 1, 9),
		int(r, 1, 9),
		int(r, 0, 2)
	], (_k, [w, t, v]) => {
		if (!isInt(w, 1, 9) || !isInt(t, 1, 9) || !isInt(v, 0, 2)) return null;
		const small = tenths(t);
		if (v === 2) {
			const parts = [
				String(w),
				"−",
				small,
				"=",
				"?"
			];
			const answer = w - t / 10;
			return withMistakes({
				parts,
				spoken: talk(parts),
				answer,
				input: "decimal"
			}, {
				"took off whole ones, not tenths": w - t,
				"added instead": w + t / 10,
				"took one off the whole and kept the tenths": w - 1 + t / 10,
				"one tenth too many": answer + .1,
				"one tenth too few": answer - .1
			});
		}
		const parts = v === 0 ? [
			String(w),
			"+",
			small,
			"=",
			"?"
		] : [
			small,
			"+",
			String(w),
			"=",
			"?"
		];
		const answer = w + t / 10;
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer,
			input: "decimal"
		}, {
			"ignored the point": w * 10 + t,
			"put the tenths in the hundredths place": w + t / 100,
			"added the digits": w + t,
			"one tenth too many": answer + .1,
			"one tenth too few": answer - .1
		});
	}),
	oneKey("addten:to-one", "Tenths that make a whole (0.4 + ? = 1)", ADD_TAGS, 3, (_k, r) => [
		int(r, 1, 9),
		int(r, 1, 2),
		int(r, 0, 2)
	], (_k, [t, target, v]) => {
		if (!isInt(t, 1, 9) || !isInt(target, 1, 2) || !isInt(v, 0, 2)) return null;
		const small = tenths(t);
		const parts = v === 0 ? [
			small,
			"+",
			"?",
			"=",
			String(target)
		] : v === 1 ? [
			"?",
			"+",
			small,
			"=",
			String(target)
		] : [
			String(target),
			"−",
			small,
			"=",
			"?"
		];
		const answer = target - t / 10;
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer,
			input: "decimal"
		}, {
			"wrote the same tenths": t / 10,
			"added instead": target + t / 10,
			"forgot the point": answer * 10,
			"put it in the hundredths place": answer / 10,
			"one tenth too many": answer + .1,
			"one tenth too few": answer - .1
		});
	})
];
var EQUIV_TAGS$1 = ["MS.Y5.NUM.RN.P4"];
/** Fractions with an easy decimal: [top, bottom]. */
var COMMON = [
	[1, 2],
	[1, 4],
	[3, 4],
	[1, 5],
	[2, 5],
	[3, 5],
	[4, 5]
];
var isCommon = (n, d) => COMMON.some(([a, b]) => a === n && b === d);
var decimalOf = (n, d) => n / d;
/** What a student gets by following each named mistake, as a decimal. */
function decimalMistakes(n, d) {
	return {
		"put the top and bottom either side of the point": Number(`${n}.${d}`),
		"put the top and bottom after a zero point": Number(`0.${n}${d}`),
		"put the bottom and top either side of the point": Number(`${d}.${n}`),
		"gave the part that is left": 1 - n / d,
		"used the bottom number after the point": Number(`0.${d}`),
		"used the top number after the point": Number(`0.${n}`)
	};
}
var fractionOf = {
	"0.5": {
		"put 1 over the digit": "1/5",
		"put 1 over the number": "1/50",
		"put it over 100": "5/100",
		"mixed up with 0.25": "1/4"
	},
	"0.25": {
		"put 1 over the digits": "1/25",
		"used the digits as top and bottom": "2/5",
		"mixed up with 0.5": "1/2",
		"mixed up with 0.2": "1/5"
	},
	"0.75": {
		"put 1 over the digits": "1/75",
		"swapped the digits": "5/7",
		"mixed up with 0.25": "1/4",
		"used only the tenths digit": "7/10"
	},
	"0.2": {
		"swapped the digit and the point": "1/2",
		"put it over 100": "2/100",
		"put 1 over the number with a zero": "1/20",
		"mixed up with 0.4": "2/5"
	}
};
var FRACTION_DECIMALS = [
	["0.5", "1/2"],
	["0.25", "1/4"],
	["0.75", "3/4"],
	["0.2", "1/5"]
];
var equivFamilies$1 = [
	oneKey("deceq:common", "A fraction as a decimal (3/4 = 0.75)", EQUIV_TAGS$1, 2, (_k, r) => pickOne(r, COMMON), (_k, [n, d]) => {
		if (!isCommon(n, d)) return null;
		const parts = [
			frac(n, d),
			"=",
			"?"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			prompt: AS_DECIMAL,
			answer: decimalOf(n, d),
			input: "decimal"
		}, decimalMistakes(n, d));
	}),
	oneKey("deceq:pick", "Which decimal is the same as the fraction? (3/4 = 0.75)", EQUIV_TAGS$1, 4, (_k, r) => [...pickOne(r, COMMON), ...rollPick(r)], (_k, [n, d, slot, salt]) => {
		if (!isCommon(n, d) || !goodPick(slot, salt)) return null;
		const right = show$3(decimalOf(n, d));
		const parts = [
			frac(n, d),
			"=",
			"?"
		];
		const named = Object.fromEntries(Object.entries(decimalMistakes(n, d)).map(([name, v]) => [name, show$3(v)]));
		return pick({
			parts,
			spoken: talk(parts),
			fact: `${frac(n, d)} = ${right}`
		}, right, named, {
			slot,
			salt
		});
	}),
	oneKey("deceq:hundredths", "Hundredths as a decimal (7/100 = 0.07)", EQUIV_TAGS$1, 1, (_k, r) => [pickOne(r, range$4(1, 99).filter(notTen))], (_k, [n]) => {
		if (!isInt(n, 1, 99) || !notTen(n)) return null;
		const parts = [
			frac(n, 100),
			"=",
			"?"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			prompt: AS_DECIMAL,
			answer: n / 100,
			input: "decimal"
		}, {
			"put it in the tenths place": n / 10,
			"wrote it as a whole number": n,
			"put it in the thousandths place": n / 1e3,
			...n >= 10 ? { "swapped the digits": Number(`0.${String(n).split("").reverse().join("")}`) } : {}
		});
	}),
	oneKey("deceq:to-fraction", "A decimal as a fraction (0.75 = 3/4)", EQUIV_TAGS$1, 3, (_k, r) => [int(r, 0, FRACTION_DECIMALS.length - 1), ...rollPick(r)], (_k, [i, slot, salt]) => {
		const pair = FRACTION_DECIMALS[i];
		if (!pair || !isInt(i, 0, FRACTION_DECIMALS.length - 1) || !goodPick(slot, salt)) return null;
		const [decimal, right] = pair;
		const parts = [
			decimal,
			"=",
			"?"
		];
		return pick({
			parts,
			spoken: talk(parts),
			fact: `${decimal} = ${right}`
		}, right, fractionOf[decimal], {
			slot,
			salt
		});
	}),
	oneKey("deceq:compare", "Which decimal is bigger? (0.25 or 0.3)", EQUIV_TAGS$1, 5, (_k, r) => {
		if (r() < .5) {
			const x = pickOne(r, range$4(1, 98).filter(notTen));
			return [
				x,
				int(r, Math.floor(x / 10) + 1, 9),
				0,
				...rollPick(r, 1)
			];
		}
		const x = pickOne(r, range$4(11, 99).filter(notTen));
		return [
			x,
			Math.floor(x / 10),
			1,
			...rollPick(r, 1)
		];
	}, (_k, [x, y, v, slot, salt]) => {
		if (!goodPick(slot, salt, 1) || !isInt(x, 1, 99) || !notTen(x) || !isInt(v, 0, 1)) return null;
		const smaller = v === 0 ? x : y * 10;
		const bigger = v === 0 ? y * 10 : x;
		if (v === 0 && !(isInt(y, 1, 9) && y * 10 > x)) return null;
		if (v === 1 && !(isInt(y, 1, 9) && y === Math.floor(x / 10))) return null;
		const right = hundredths(bigger);
		const wrong = hundredths(smaller);
		return pick({
			parts: ["Which is bigger?"],
			spoken: "Which is bigger?",
			fact: `${right} is bigger than ${wrong}`
		}, right, { [v === 0 ? "thought the longer decimal is bigger" : "ignored the last digit"]: wrong }, {
			slot,
			salt,
			wrong: 1
		});
	})
];
var TIMES_TAGS = ["MS.Y5.NUM.RN.P7"];
/** The four ways a student gets the number of zeros or places wrong. */
var places = (answer) => {
	const all = {
		"moved the point one place too far": answer * 10,
		"moved the point one place too few": answer / 10,
		"moved the point two places too far": answer * 100,
		"moved the point two places too few": answer / 100
	};
	return Object.fromEntries(Object.entries(all).filter(([, v]) => v >= .01));
};
function moveFamily(key, label, make, check, build) {
	return oneKey(key, label, TIMES_TAGS, 1, (_k, r) => make(r), (_k, [n]) => {
		if (!isInt(n, 1, 1e5) || !check(n)) return null;
		const { parts, answer, named } = build(n);
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer,
			input: "decimal"
		}, named);
	});
}
var timesFamilies = [
	moveFamily("timesdec:ten", "Times 10 with a decimal (3.4 × 10)", (r) => [pickOne(r, range$4(11, 99).filter(notTen))], (t) => t >= 11 && t <= 99 && notTen(t), (t) => ({
		parts: [
			tenths(t),
			"×",
			"10",
			"=",
			"?"
		],
		answer: t,
		named: {
			"moved the point the wrong way": t / 100,
			"did not move the point": t / 10,
			"moved the point two places": t * 10,
			"moved the point two places the wrong way": t / 1e3
		}
	})),
	moveFamily("timesdec:hundred", "Times 100 with a decimal (0.35 × 100)", (r) => [pickOne(r, range$4(11, 999).filter((h) => h % 100 !== 0))], (h) => h >= 11 && h <= 999 && h % 100 !== 0, (h) => ({
		parts: [
			hundredths(h),
			"×",
			"100",
			"=",
			"?"
		],
		answer: h,
		named: {
			"moved the point only one place": h / 10,
			"moved the point the wrong way": h / 1e4,
			"did not move the point": h / 100,
			"moved the point three places": h * 10
		}
	})),
	moveFamily("timesdec:div-ten", "Dividing a decimal by 10 (3.4 ÷ 10)", (r) => [pickOne(r, range$4(11, 199).filter(notTen))], (t) => t >= 11 && t <= 199 && notTen(t), (t) => ({
		parts: [
			tenths(t),
			"÷",
			"10",
			"=",
			"?"
		],
		answer: t / 100,
		named: {
			"moved the point the wrong way": t,
			"moved the point two places": t / 1e3,
			"did not move the point": t / 10,
			"moved the point two places the wrong way": t * 10
		}
	})),
	moveFamily("timesdec:div-hundred", "Dividing by 100 (345 ÷ 100)", (r) => [pickOne(r, range$4(12, 999).filter((n) => n % 100 !== 0))], (n) => n >= 12 && n <= 999 && n % 100 !== 0, (n) => ({
		parts: [
			show$3(n),
			"÷",
			"100",
			"=",
			"?"
		],
		answer: n / 100,
		named: {
			"moved the point only one place": n / 10,
			"moved the point the wrong way": n * 100,
			"moved the point three places": n / 1e3,
			"did not move the point": n
		}
	})),
	oneKey("timesdec:missing", "A missing 10 or 100 (0.6 × ? = 60)", TIMES_TAGS, 2, (_k, r) => [pickOne(r, range$4(11, 99).filter(notTen)), int(r, 0, 3)], (_k, [t, v]) => {
		if (!isInt(t, 11, 99) || !notTen(t) || !isInt(v, 0, 3)) return null;
		const small = tenths(t);
		const [parts, answer] = v === 0 ? [[
			small,
			"×",
			"?",
			"=",
			String(t)
		], 10] : v === 1 ? [[
			small,
			"×",
			"?",
			"=",
			String(t * 10)
		], 100] : v === 2 ? [[
			"?",
			"×",
			"10",
			"=",
			small
		], t / 100] : [[
			"?",
			"÷",
			"10",
			"=",
			small
		], t];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer,
			input: "decimal"
		}, places(answer));
	})
];
var DECIMAL_FAMILIES = Object.fromEntries([
	...tenthFamilies,
	...addFamilies,
	...equivFamilies$1,
	...timesFamilies
].map((f) => [f.keys[0], f]));
var DECIMAL_SKILL_KEYS = {
	tenths: [
		"tenth:to-fraction",
		"tenth:to-decimal",
		"tenth:divide",
		"tenth:count",
		"tenth:half"
	],
	"add-tenths": [
		"addten:add",
		"addten:carry",
		"addten:take",
		"addten:borrow",
		"addten:whole",
		"addten:to-one"
	],
	"decimal-equivalents": [
		"deceq:common",
		"deceq:pick",
		"deceq:hundredths",
		"deceq:to-fraction",
		"deceq:compare"
	],
	"times-decimals": [
		"timesdec:ten",
		"timesdec:hundred",
		"timesdec:div-ten",
		"timesdec:div-hundred",
		"timesdec:missing"
	]
};
//#endregion
//#region shared/maths/skillPacks/fdpSkills.ts
/**
* Fractions, decimals and percentages that mean the same thing (ladder skill `fdp-equivalents`): fifths, tenths, twentieths and
* hundredths as percentages and decimals.
*
* A number answer (3/5 = ?%) is typed on the pad; picking the fraction or the percentage is always four choices to tap. Wrong
* choices are the answer a named mistake gives, never a random number. Fractions stay under one.
*
* Types: fdp:frac-to-pct  fdp:pct-to-frac  fdp:dec-to-pct  fdp:pct-to-dec  fdp:match
*/
var TAGS = ["MS.Y6.NUM.RN.P3", "MS.Y6.NUM.RN.P4"];
var range$3 = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
var reversed = (n) => Number(String(n).split("").reverse().join(""));
/** Fractions with an easy percentage: [top, bottom]. */
var FRACTIONS = [
	[1, 5],
	[2, 5],
	[3, 5],
	[4, 5],
	[1, 20],
	[3, 10],
	[7, 10],
	[9, 10]
];
var percentOf = (n, d) => n * 100 / d;
/** The fraction for each percentage in `pct:pct-to-frac`, and what a student gets by following a named mistake. */
var FRACTION_FOR = {
	20: {
		right: "1/5",
		named: {
			"put 1 over the percent": "1/20",
			"mixed up with 50%": "1/2",
			"mixed up with 25%": "1/4",
			"mixed up with 10%": "1/10"
		}
	},
	40: {
		right: "2/5",
		named: {
			"put 1 over the percent": "1/40",
			"doubled the right fraction": "4/5",
			"put 1 over the tens digit": "1/4",
			"mixed up with 50%": "1/2"
		}
	},
	60: {
		right: "3/5",
		named: {
			"put 1 over the percent": "1/60",
			"put 1 over the tens digit": "1/6",
			"mixed up with 40%": "2/5",
			"mixed up with 75%": "3/4"
		}
	},
	80: {
		right: "4/5",
		named: {
			"put 1 over the percent": "1/80",
			"put 1 over the tens digit": "1/8",
			"mixed up with 75%": "3/4",
			"mixed up with 40%": "2/5"
		}
	},
	5: {
		right: "1/20",
		named: {
			"put 1 over the digit": "1/5",
			"put 1 over the number with a zero": "1/50",
			"mixed up with 50%": "1/2",
			"mixed up with 10%": "1/10"
		}
	},
	30: {
		right: "3/10",
		named: {
			"put 1 over the percent": "1/30",
			"put 1 over the tens digit": "1/3",
			"put it over 100": "3/100",
			"counted from the other end": "7/10"
		}
	},
	70: {
		right: "7/10",
		named: {
			"put 1 over the percent": "1/70",
			"put 1 over the tens digit": "1/7",
			"put it over 100": "7/100",
			"counted from the other end": "3/10"
		}
	},
	90: {
		right: "9/10",
		named: {
			"put 1 over the percent": "1/90",
			"put 1 over the tens digit": "1/9",
			"put it over 100": "9/100",
			"counted from the other end": "1/10"
		}
	}
};
var FRACTION_PERCENTS = Object.keys(FRACTION_FOR).map(Number);
/** Percentages for the typed percentage-to-decimal and the match question: not the ones other skills already ask. */
var OTHERS = range$3(1, 99).filter((p) => ![
	10,
	25,
	50,
	75
].includes(p));
var MATCH = range$3(1, 99).filter((h) => h % 10 !== 0 && h !== 25 && h !== 75);
var families$1 = [
	oneKey("fdp:frac-to-pct", "A fraction as a percentage (3/5 = 60%)", TAGS, 2, (_k, r) => pickOne(r, FRACTIONS), (_k, [n, d]) => {
		if (!FRACTIONS.some(([a, b]) => a === n && b === d)) return null;
		const p = percentOf(n, d);
		const parts = [
			frac(n, d),
			"=",
			"?",
			"%"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: p
		}, {
			"used the bottom number": d,
			"used the top number": n,
			"gave the part that is left": 100 - p,
			"ten times too big": p * 10,
			"ten times too small": p / 10,
			"multiplied the top number by 10": n * 10
		});
	}),
	oneKey("fdp:pct-to-frac", "A percentage as a fraction (60% = 3/5)", TAGS, 3, (_k, r) => [pickOne(r, FRACTION_PERCENTS), ...rollPick(r)], (_k, [p, slot, salt]) => {
		const f = FRACTION_FOR[p];
		if (!f || !goodPick(slot, salt)) return null;
		const parts = [
			`${p}%`,
			"=",
			"?"
		];
		return pick({
			parts,
			spoken: talk(parts),
			fact: `${p}% = ${f.right}`
		}, f.right, f.named, {
			slot,
			salt
		});
	}),
	oneKey("fdp:dec-to-pct", "A decimal as a percentage (0.35 = 35%)", TAGS, 1, (_k, r) => [pickOne(r, range$3(1, 99))], (_k, [h]) => {
		if (!isInt(h, 1, 99)) return null;
		const parts = [
			show$3(h / 100),
			"=",
			"?",
			"%"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: h,
			input: "decimal"
		}, {
			"moved the point one place only": h / 10,
			"did not move the point": h / 100,
			"moved the point three places": h * 10,
			...h >= 10 && h % 11 !== 0 && h % 10 !== 0 ? { "swapped the digits": reversed(h) } : {}
		});
	}),
	oneKey("fdp:pct-to-dec", "A percentage as a decimal (35% = 0.35)", TAGS, 1, (_k, r) => [pickOne(r, OTHERS)], (_k, [p]) => {
		if (!OTHERS.includes(p)) return null;
		const parts = [
			`${p}%`,
			"=",
			"?"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			prompt: AS_DECIMAL,
			answer: p / 100,
			input: "decimal"
		}, {
			"moved the point one place only": p / 10,
			"did not move the point": p,
			"moved the point three places": p / 1e3,
			...p >= 10 && p % 11 !== 0 && p % 10 !== 0 ? { "swapped the digits": Number(`0.${reversed(p)}`) } : {}
		});
	}),
	oneKey("fdp:match", "Which percentage is the same as the decimal? (0.35 = 35%)", TAGS, 3, (_k, r) => [pickOne(r, MATCH), ...rollPick(r)], (_k, [h, slot, salt]) => {
		if (!MATCH.includes(h) || !goodPick(slot, salt)) return null;
		const right = `${h}%`;
		const parts = [
			show$3(h / 100),
			"=",
			"?"
		];
		return pick({
			parts,
			spoken: talk(parts),
			fact: `${show$3(h / 100)} = ${right}`
		}, right, {
			"did not move the point": `${show$3(h / 100)}%`,
			"moved the point one place only": `${show$3(h / 10)}%`,
			"moved the point three places": `${h * 10}%`,
			...h >= 10 && h % 11 !== 0 ? { "swapped the digits": `${reversed(h)}%` } : {}
		}, {
			slot,
			salt
		});
	})
];
var FDP_FAMILIES = Object.fromEntries(families$1.map((f) => [f.keys[0], f]));
var FDP_SKILL_KEYS = { "fdp-equivalents": [
	"fdp:frac-to-pct",
	"fdp:pct-to-frac",
	"fdp:dec-to-pct",
	"fdp:pct-to-dec",
	"fdp:match"
] };
//#endregion
//#region shared/maths/skillPacks/fractionSkills.ts
/**
* Fractions of an amount, equivalent fractions and finding the whole (ladder skills `unit-fraction-of`, `fraction-of`,
* `equivalent-fractions` and `whole-from-fraction`). Fractions stay under one: no 7/4 or 1 3/4 as a question or a choice.
*
* One mastery record per question type (generatedKit.ts). Number answers are typed on the pad (and become four choices when the
* class has multiple choice on); fraction answers are always four choices to tap, with text labels ("3/4"). Wrong choices are
* the answer a named mistake gives, never a random number.
*
* Types:
*   unit-fraction-of     fracof:half  fracof:third  fracof:quarter  fracof:fifth  fracof:tenth  fracof:big
*   fraction-of          fracof:non:thirds  :quarters  :fifths  :sixths  :eighths  :tenths
*   equivalent-fractions equiv:missing-top  equiv:missing-bottom  equiv:same-as  equiv:simplify  equiv:simplify-blank
*   whole-from-fraction  whole:half  whole:unit  whole:thirds  whole:quarters  whole:other
*/
var range$2 = (from, to, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
var UNIT_TAGS = ["MS.Y3.NUM.RN.P7"];
/** 1/d of an amount that d goes into exactly. `dens` are the bottom numbers this type uses. */
function unitFamily(key, label, dens, qLo, qHi) {
	return oneKey(key, label, UNIT_TAGS, 2, (_k, r) => [pickOne(r, dens), int(r, qLo, qHi)], (_k, [d, q]) => {
		if (!dens.includes(d) || !isInt(q, qLo, qHi)) return null;
		const amount = d * q;
		const parts = [
			frac(1, d),
			"of",
			show$3(amount),
			"=",
			"?"
		];
		const named = {
			"used the bottom number as the answer": d,
			"took one share away from the amount": amount - q,
			"one share too many": q + 1,
			"one share too few": q - 1,
			"multiplied instead of dividing": amount * d,
			"took the bottom number off the amount": amount - d,
			"halved the amount": amount / 2
		};
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: q
		}, named);
	});
}
var NON_TAGS = ["MS.Y5.NUM.RN.P13"];
/** The fractions each non-unit type uses (all under one, all in their simplest form). */
var NON_UNIT = {
	thirds: {
		d: 3,
		tops: [2],
		label: "Two thirds of an amount (2/3 of 24)"
	},
	quarters: {
		d: 4,
		tops: [3],
		label: "Three quarters of an amount (3/4 of 20)"
	},
	fifths: {
		d: 5,
		tops: [
			2,
			3,
			4
		],
		label: "Fifths of an amount (3/5 of 40)"
	},
	sixths: {
		d: 6,
		tops: [5],
		label: "Five sixths of an amount (5/6 of 30)"
	},
	eighths: {
		d: 8,
		tops: [
			3,
			5,
			7
		],
		label: "Eighths of an amount (3/8 of 40)"
	},
	tenths: {
		d: 10,
		tops: [
			3,
			7,
			9
		],
		label: "Tenths of an amount (7/10 of 50)"
	}
};
function nonUnitFamily(word) {
	const { d, tops, label } = NON_UNIT[word];
	return oneKey(`fracof:non:${word}`, label, NON_TAGS, 3, (_k, r) => [
		pickOne(r, tops),
		d,
		int(r, 1, 10)
	], (_k, [n, den, q]) => {
		if (den !== d || !tops.includes(n) || !isInt(q, 1, 10)) return null;
		const parts = [
			frac(n, d),
			"of",
			show$3(d * q),
			"=",
			"?"
		];
		const named = {
			"stopped at one share": q,
			"divided by the top number": d * q / n,
			"one share too many": n * q + q,
			"one share too few": n * q - q,
			"found the part that is left": (d - n) * q,
			"added the top number to one share": q + n,
			"multiplied the amount by the top number": n * d * q
		};
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: n * q
		}, named);
	});
}
var EQUIV_TAGS = ["MS.Y5.NUM.RN.P9", "MS.Y6.NUM.RN.P6"];
/** Fractions in their simplest form, under one, with a bottom number up to 6. */
var SIMPLEST = range$2(2, 6).flatMap((d) => range$2(1, d - 1).filter((n) => gcd$2(n, d) === 1).map((n) => [n, d]));
var isSimplest = (n, d) => isInt(d, 2, 6) && isInt(n, 1, d - 1) && gcd$2(n, d) === 1;
/** Smallest number that divides k other than 1, if k is not prime (so 12/16 can be "only halved"). */
var smallestFactor = (k) => range$2(2, k - 1).find((p) => k % p === 0);
var equivFamilies = [
	oneKey("equiv:missing-top", "Equivalent fractions, the top number (1/2 = ?/8)", EQUIV_TAGS, 3, (_k, r) => {
		const [n, d] = pickOne(r, SIMPLEST);
		return [
			n,
			d,
			int(r, 2, 6)
		];
	}, (_k, [n, d, k]) => {
		if (!isSimplest(n, d) || !isInt(k, 2, 6)) return null;
		const parts = [
			frac(n, d),
			"=",
			`?/${d * k}`
		];
		const named = {
			"added the same to the top as the bottom grew by": n + (d * k - d),
			"kept the top the same": n,
			"top one too many": n * k + 1,
			"top one too few": n * k - 1,
			"used the multiplier": k,
			"added the multiplier to the top": n + k
		};
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: n * k
		}, named);
	}),
	oneKey("equiv:missing-bottom", "Equivalent fractions, the bottom number (3/4 = 9/?)", EQUIV_TAGS, 3, (_k, r) => {
		const [n, d] = pickOne(r, SIMPLEST);
		return [
			n,
			d,
			int(r, 2, 6)
		];
	}, (_k, [n, d, k]) => {
		if (!isSimplest(n, d) || !isInt(k, 2, 6)) return null;
		const parts = [
			frac(n, d),
			"=",
			`${n * k}/?`
		];
		const named = {
			"added the same to the bottom as the top grew by": d + (n * k - n),
			"kept the bottom the same": d,
			"bottom one too many": d * k + 1,
			"bottom one too few": d * k - 1,
			"used the multiplier": k,
			"added the multiplier to the bottom": d + k,
			"used the new top number": n * k
		};
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: d * k
		}, named);
	}),
	oneKey("equiv:same-as", "Which fraction is the same? (1/2 = 4/8)", EQUIV_TAGS, 5, (_k, r) => {
		const [n, d] = pickOne(r, SIMPLEST);
		return [
			n,
			d,
			int(r, 2, 5),
			...rollPick(r)
		];
	}, (_k, [n, d, k, slot, salt]) => {
		if (!isSimplest(n, d) || !isInt(k, 2, 5) || !goodPick(slot, salt)) return null;
		const right = frac(n * k, d * k);
		const parts = [
			frac(n, d),
			"=",
			"?"
		];
		return pick({
			parts,
			spoken: talk(parts),
			fact: `${frac(n, d)} = ${right}`
		}, right, {
			"added the same number to the top and bottom": frac(n + k, d + k),
			"changed only the bottom": frac(n, d * k),
			"changed only the top": frac(n * k, d),
			"top and bottom not changed the same": frac(n * k, d * k + 1),
			"top one too many": frac(n * k + 1, d * k)
		}, {
			slot,
			salt
		});
	}),
	oneKey("equiv:simplify", "Simplifying a fraction (6/8 = 3/4)", EQUIV_TAGS, 5, (_k, r) => {
		const [n, d] = pickOne(r, SIMPLEST);
		return [
			n,
			d,
			int(r, 2, 5),
			...rollPick(r)
		];
	}, (_k, [n, d, k, slot, salt]) => {
		if (!isSimplest(n, d) || !isInt(k, 2, 5) || !goodPick(slot, salt)) return null;
		const shown = frac(n * k, d * k);
		const parts = [
			"Simplify",
			shown,
			"=",
			"?"
		];
		const p = smallestFactor(k);
		return pick({
			parts,
			spoken: talk(parts),
			fact: `${shown} = ${frac(n, d)} in its simplest form`
		}, frac(n, d), {
			"divided only the top": frac(n, d * k),
			"divided only the bottom": frac(n * k, d),
			"took the same off the top and bottom": frac(n * k - k, d * k - k),
			...p ? { "stopped before the simplest": frac(n * k / p, d * k / p) } : {},
			"top and bottom not divided the same": frac(n, d + 1)
		}, {
			slot,
			salt,
			allowEqual: true
		});
	}),
	oneKey("equiv:simplify-blank", "Simplifying with a missing number (6/8 = 3/?)", EQUIV_TAGS, 4, (_k, r) => {
		const [n, d] = pickOne(r, SIMPLEST);
		return [
			n,
			d,
			int(r, 2, 5),
			int(r, 0, 1)
		];
	}, (_k, [n, d, k, v]) => {
		if (!isSimplest(n, d) || !isInt(k, 2, 5) || !isInt(v, 0, 1)) return null;
		const shown = frac(n * k, d * k);
		if (v === 0) {
			const parts = [
				shown,
				"=",
				`${n}/?`
			];
			return withMistakes({
				parts,
				spoken: talk(parts),
				answer: d
			}, {
				"took the same off the bottom as the top": d * k - (n * k - n),
				"bottom one too many": d + 1,
				"bottom one too few": d - 1,
				"kept the bottom the same": d * k,
				"used the divisor": k
			});
		}
		const parts = [
			shown,
			"=",
			`?/${d}`
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: n
		}, {
			"took the same off the top as the bottom": n * k - (d * k - d),
			"top one too many": n + 1,
			"top one too few": n - 1,
			"kept the top the same": n * k,
			"used the divisor": k
		});
	})
];
var WHOLE_TAGS = ["MS.Y6.NUM.RN.P12"];
/** "3/4 of ? = 90": the part shown is n × q, the whole to find is d × q. */
function wholeFamily$2(key, label, shapes, qLo, qHi) {
	return oneKey(key, label, WHOLE_TAGS, 3, (_k, r) => {
		const [n, d] = pickOne(r, shapes);
		return [
			n,
			d,
			int(r, qLo, qHi)
		];
	}, (_k, [n, d, q]) => {
		if (!shapes.some(([a, b]) => a === n && b === d) || !isInt(q, qLo, qHi)) return null;
		const part = n * q;
		const whole = d * q;
		const parts = [
			frac(n, d),
			"of",
			"?",
			"=",
			show$3(part)
		];
		const named = {
			"gave the part back as the answer": part,
			"found the fraction of the number instead": part * n / d,
			"multiplied the part by the bottom number": part * d,
			"stopped at one share": q,
			"one share too few": whole - q,
			"one share too many": whole + q,
			"added the bottom number to the part": part + d
		};
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: whole
		}, named);
	});
}
var FRACTION_FAMILIES = Object.fromEntries([
	unitFamily("fracof:half", "Half of an amount (1/2 of 18)", [2], 1, 12),
	unitFamily("fracof:third", "A third of an amount (1/3 of 15)", [3], 1, 10),
	unitFamily("fracof:quarter", "A quarter of an amount (1/4 of 20)", [4], 1, 10),
	unitFamily("fracof:fifth", "A fifth of an amount (1/5 of 35)", [5], 1, 10),
	unitFamily("fracof:tenth", "A tenth of an amount (1/10 of 70)", [10], 1, 10),
	unitFamily("fracof:big", "A unit fraction of a bigger amount (1/4 of 80)", [
		2,
		3,
		4,
		5,
		10
	], 11, 25),
	...Object.keys(NON_UNIT).map(nonUnitFamily),
	...equivFamilies,
	wholeFamily$2("whole:half", "The whole from a half (1/2 of ? = 14)", [[1, 2]], 2, 30),
	wholeFamily$2("whole:unit", "The whole from a unit fraction (1/4 of ? = 6)", [
		[1, 3],
		[1, 4],
		[1, 5],
		[1, 10]
	], 2, 12),
	wholeFamily$2("whole:thirds", "The whole from two thirds (2/3 of ? = 12)", [[2, 3]], 2, 12),
	wholeFamily$2("whole:quarters", "The whole from three quarters (3/4 of ? = 90)", [[3, 4]], 2, 12),
	wholeFamily$2("whole:other", "The whole from another fraction (3/5 of ? = 18)", [
		[2, 5],
		[3, 5],
		[4, 5],
		[3, 8],
		[5, 8],
		[3, 10],
		[7, 10],
		[5, 6]
	], 2, 10)
].map((f) => [f.keys[0], f]));
var FRACTION_SKILL_KEYS = {
	"unit-fraction-of": [
		"fracof:half",
		"fracof:third",
		"fracof:quarter",
		"fracof:fifth",
		"fracof:tenth",
		"fracof:big"
	],
	"fraction-of": Object.keys(NON_UNIT).map((w) => `fracof:non:${w}`),
	"equivalent-fractions": [
		"equiv:missing-top",
		"equiv:missing-bottom",
		"equiv:same-as",
		"equiv:simplify",
		"equiv:simplify-blank"
	],
	"whole-from-fraction": [
		"whole:half",
		"whole:unit",
		"whole:thirds",
		"whole:quarters",
		"whole:other"
	]
};
//#endregion
//#region shared/maths/skillPacks/percentSkills.ts
/**
* Percentages (ladder skills `percent-basic` and `percent-of`).
*
* `percent-basic`: 50%, 10% and 25% of an amount, and what those percentages are as a fraction and as a decimal (75% comes in
* beside 25%). `percent-of`: 1%, 20% and 75% of an amount, bigger amounts, and finding the whole from a percentage.
*
* Number answers are typed on the pad (four choices when the class has multiple choice on); a percentage as a fraction is
* always four choices to tap. Wrong choices are the answer a named mistake gives ("found 25% instead", "divided by the percent").
*
* Types:
*   percent-basic  pct:half  pct:ten  pct:quarter  pct:to-fraction  pct:from-fraction  pct:to-decimal
*   percent-of     pct:one  pct:twenty  pct:three-quarters  pct:big  pct:whole:ten  pct:whole:fifty  pct:whole:quarter
*/
var BASIC_TAGS = ["MS.Y5.NUM.RN.P5", "MS.Y5.NUM.RN.P15"];
var OF_TAGS = ["MS.Y6.NUM.RN.P13", "MS.Y6.NUM.RN.P14"];
var pct = (p) => `${p}%`;
var range$1 = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
/** The answer a student gets by following a named mistake, for "p% of a". */
function ofMistakes(p, a) {
	const named = {};
	for (const other of [
		1,
		10,
		20,
		25,
		50,
		75
	]) if (other !== p) named[`found ${other}% instead`] = a * other / 100;
	named["took the percent off the amount"] = a - p;
	named["multiplied by the percent"] = a * p;
	named["divided by the percent"] = a / p;
	return named;
}
/**
* "p% of an amount that is q × step". `tidy` lists the q a new question rolls, when not every q in range is quick to work out
* (James, 19 Nov 2026: "nice and tidy" numbers, for fluency). Any q in range still makes a question, so questions rolled
* before keep working.
*/
function ofFamily(key, label, tags, p, step, qLo, qHi, tidy) {
	return oneKey(key, label, tags, 1, (_k, r) => [tidy ? pickOne(r, tidy) : int(r, qLo, qHi)], (_k, [q]) => {
		if (!isInt(q, qLo, qHi)) return null;
		const amount = q * step;
		const parts = [
			pct(p),
			"of",
			show$3(amount),
			"=",
			"?"
		];
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: amount * p / 100
		}, ofMistakes(p, amount));
	});
}
/** "p% of an amount" for bigger amounts: 10%, 25% or 50%. */
var BIG = {
	10: {
		step: 10,
		lo: 21,
		hi: 100
	},
	25: {
		step: 4,
		lo: 26,
		hi: 100
	},
	50: {
		step: 2,
		lo: 51,
		hi: 250
	}
};
var bigFamily = oneKey("pct:big", "A simple percentage of a bigger amount (25% of 360)", OF_TAGS, 2, (_k, r) => {
	const p = pickOne(r, [
		10,
		25,
		50
	]);
	return [p, int(r, BIG[p].lo, BIG[p].hi)];
}, (_k, [p, q]) => {
	const shape = BIG[p];
	if (!shape || !isInt(q, shape.lo, shape.hi)) return null;
	const amount = q * shape.step;
	const parts = [
		pct(p),
		"of",
		show$3(amount),
		"=",
		"?"
	];
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer: amount * p / 100
	}, ofMistakes(p, amount));
});
/**
* "p% of ? = x": the whole from a percentage. New questions roll the part x as a multiple of `step`, so the whole is a
* tidy round number (25% of ? = 35 → 140, not 25% of ? = 37 → 148). Any whole number part in range still makes a question,
* so questions rolled before this change keep working.
*/
function wholeFamily$1(key, label, p, xLo, xHi, step = 1) {
	return oneKey(key, label, OF_TAGS, 1, (_k, r) => [step * int(r, Math.ceil(xLo / step), Math.floor(xHi / step))], (_k, [x]) => {
		if (!isInt(x, xLo, xHi)) return null;
		const parts = [
			pct(p),
			"of",
			"?",
			"=",
			show$3(x)
		];
		const named = {
			"gave the part back as the answer": x,
			"found the percentage of it instead": x * p / 100,
			"multiplied the part by the percent": x * p,
			"added the percent to the part": x + p
		};
		for (const other of [
			10,
			20,
			25,
			50
		]) if (other !== p) named[`used ${other}% instead`] = x * 100 / other;
		return withMistakes({
			parts,
			spoken: talk(parts),
			answer: x * 100 / p
		}, named);
	});
}
/** The percentages in these conversions, with the fraction each one is. */
var CONVERT = {
	10: [1, 10],
	25: [1, 4],
	50: [1, 2],
	75: [3, 4]
};
var CONVERT_PERCENTS = Object.keys(CONVERT).map(Number);
var toFraction = oneKey("pct:to-fraction", "A percentage as a fraction (25% = 1/4)", BASIC_TAGS, 3, (_k, r) => [pickOne(r, CONVERT_PERCENTS), ...rollPick(r)], (_k, [p, slot, salt]) => {
	const f = CONVERT[p];
	if (!f || !goodPick(slot, salt)) return null;
	const right = frac(...f);
	const parts = [
		pct(p),
		"=",
		"?"
	];
	return pick({
		parts,
		spoken: talk(parts),
		fact: `${pct(p)} = ${right}`
	}, right, {
		10: {
			"put 1 over 100": "1/100",
			"mixed up with 20%": "1/5",
			"mixed up with 25%": "1/4",
			"mixed up with 50%": "1/2"
		},
		25: {
			"put 1 over the percent": "1/25",
			"used the digits as top and bottom": "2/5",
			"mixed up with 50%": "1/2",
			"mixed up with 10%": "1/10",
			"mixed up with 75%": "3/4"
		},
		50: {
			"put 1 over the percent": "1/50",
			"dropped the zero": "1/5",
			"mixed up with 25%": "1/4",
			"mixed up with 10%": "1/10"
		},
		75: {
			"put 1 over the percent": "1/75",
			"swapped the digits": "5/7",
			"mixed up with 25%": "1/4",
			"mixed up with 50%": "1/2",
			"used only the tens digit": "7/10"
		}
	}[p], {
		slot,
		salt
	});
});
var fromFraction = oneKey("pct:from-fraction", "A fraction as a percentage (1/4 = ?%)", BASIC_TAGS, 1, (_k, r) => [pickOne(r, CONVERT_PERCENTS)], (_k, [p]) => {
	const f = CONVERT[p];
	if (!f) return null;
	const [n, d] = f;
	const parts = [
		frac(n, d),
		"=",
		"?",
		"%"
	];
	return withMistakes({
		parts,
		spoken: talk(parts),
		answer: p
	}, {
		"used the bottom number": d,
		"used the top number": n,
		"gave the part that is left": 100 - p,
		"ten times too big": p * 10,
		"ten times too small": p / 10
	});
});
var swapDigits = (p) => Number(`0.${String(p).split("").reverse().join("")}`);
var toDecimal = oneKey("pct:to-decimal", "A percentage as a decimal (25% = 0.25)", BASIC_TAGS, 1, (_k, r) => [pickOne(r, CONVERT_PERCENTS)], (_k, [p]) => {
	if (!CONVERT[p]) return null;
	const parts = [
		pct(p),
		"=",
		"?"
	];
	return withMistakes({
		parts,
		spoken: talk(parts),
		prompt: AS_DECIMAL,
		answer: p / 100,
		input: "decimal"
	}, {
		"ten times too big": p / 10,
		"ten times too small": p / 1e3,
		"used the percent number as it is": p,
		"swapped the digits": swapDigits(p)
	});
});
var PERCENT_FAMILIES = Object.fromEntries([
	ofFamily("pct:half", "50% of an amount (50% of 60)", BASIC_TAGS, 50, 2, 1, 50, [
		...range$1(1, 10),
		15,
		20,
		25,
		30,
		35,
		40,
		45,
		50
	]),
	ofFamily("pct:ten", "10% of an amount (10% of 70)", BASIC_TAGS, 10, 10, 1, 20),
	ofFamily("pct:quarter", "25% of an amount (25% of 80)", BASIC_TAGS, 25, 4, 1, 25, [
		...range$1(1, 10),
		15,
		20,
		25
	]),
	toFraction,
	fromFraction,
	toDecimal,
	ofFamily("pct:one", "1% of an amount (1% of 300)", OF_TAGS, 1, 100, 1, 10),
	ofFamily("pct:twenty", "20% of an amount (20% of 45)", OF_TAGS, 20, 5, 2, 40),
	ofFamily("pct:three-quarters", "75% of an amount (75% of 60)", OF_TAGS, 75, 4, 2, 50),
	bigFamily,
	wholeFamily$1("pct:whole:ten", "The whole from 10% (10% of ? = 7)", 10, 2, 30),
	wholeFamily$1("pct:whole:fifty", "The whole from 50% (50% of ? = 15)", 50, 5, 60, 5),
	wholeFamily$1("pct:whole:quarter", "The whole from 25% (25% of ? = 15)", 25, 3, 40, 5)
].map((f) => [f.keys[0], f]));
var PERCENT_SKILL_KEYS = {
	"percent-basic": [
		"pct:half",
		"pct:ten",
		"pct:quarter",
		"pct:to-fraction",
		"pct:from-fraction",
		"pct:to-decimal"
	],
	"percent-of": [
		"pct:one",
		"pct:twenty",
		"pct:three-quarters",
		"pct:big",
		"pct:whole:ten",
		"pct:whole:fifty",
		"pct:whole:quarter"
	]
};
//#endregion
//#region shared/maths/skillPacks/placeSkills.ts
/**
* The generated place-value skills of the ladder: pairs that make 100 (bonds-100) and 1000 (bonds-1000), times with tens and
* hundreds (times-tens), factor pairs (factor-pairs), and square and cube numbers (squares-cubes).
*
* One mastery record per question type (generatedKit.ts). Every question here can be worked out again from how it is shown
* (its parts), because the server marks solo-game and placement answers that way. That is why no question here asks the
* student to pick from choices that aren't in the parts. Wrong choices (when the class has multiple choice on) come from
* named common mistakes.
*
* Types:
*   bonds-100    bond100:tens  bond100:fives  bond100:any  bond100:take
*   bonds-1000   bond1000:hundreds  bond1000:fifties  bond1000:tens  bond1000:take
*   times-tens   times:tens  times:hundreds  times:tens-tens  times:shift  times:powers  times:div-tens
*   factor-pairs factor:pair  factor:pick (factor:count, factor:largest and factor:common are no longer asked)
*   squares-cubes square:of  cube:of  square:root  cube:root  square:next
*/
var range = (from, to, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
var gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
var divisorsOf = (n) => range(1, n).filter((d) => n % d === 0);
/** Which type "a + ? = total" is, from the number shown (a pair of tens, of fives, or any). */
function bondTypeOf(total, a) {
	if (!Number.isInteger(a) || a < 1 || a >= total) return null;
	if (total === 100) return a % 10 === 0 ? "tens" : a % 5 === 0 ? "fives" : "any";
	return a % 100 === 0 ? "tens" : a % 50 === 0 ? "fives" : a % 10 === 0 ? "any" : null;
}
/** Bond1000 names its types for hundreds (100s), fifties (50s) and tens, so its type words differ. */
var BOND_WORD = {
	100: {
		tens: "tens",
		fives: "fives",
		any: "any",
		take: "take"
	},
	1e3: {
		tens: "hundreds",
		fives: "fifties",
		any: "tens",
		take: "take"
	}
};
function bondFamily(total, type, label, tags) {
	const key = `bond${total}:${BOND_WORD[total][type]}`;
	const valid = (a) => type === "take" ? total === 100 ? isInt(a, 1, 99) : isInt(a, 10, 990) && a % 10 === 0 : bondTypeOf(total, a) === type;
	const candidates = range(1, total - 1).filter(valid);
	return oneKey(key, label, tags, 2, (_k, r) => [pickOne(r, candidates), int(r, 0, 1)], (_k, [a, v]) => {
		if (!valid(a) || !isInt(v, 0, 1)) return null;
		const t = String(total);
		const answer = total - a;
		const parts = type === "take" ? [
			t,
			"−",
			String(a),
			"=",
			"?"
		] : v === 0 ? [
			String(a),
			"+",
			"?",
			"=",
			t
		] : [
			"?",
			"+",
			String(a),
			"=",
			t
		];
		const named = total === 100 ? {
			"forgot to carry the one": answer - 1,
			"made both digits add to ten": (10 - Math.floor(a / 10)) * 10 + (10 - a % 10),
			"ignored the ones": 100 - Math.floor(a / 10) * 10,
			"one ten too many": answer + 10,
			"one ten too few": answer - 10
		} : {
			"one hundred too many": answer + 100,
			"one hundred too few": answer - 100,
			"one ten too many": answer + 10,
			"one ten too few": answer - 10,
			"made the hundreds add to ten": a % 100 === 0 ? 10 - a / 100 : -1
		};
		return withMistakes({
			parts,
			spoken: speak(parts),
			answer
		}, named, { ok: (n) => n >= 1 && n < total });
	});
}
var parseBond = (total) => (parts) => {
	const t = String(total);
	if (parts.length !== 5 || parts[3] !== "=") return null;
	let a = null;
	let type = null;
	if (parts[1] === "+" && parts[0] === "?" && parts[2] !== "?" && parts[4] === t) a = readNumber(parts[2]);
	else if (parts[1] === "+" && parts[2] === "?" && parts[0] !== "?" && parts[4] === t) a = readNumber(parts[0]);
	else if (parts[1] === "−" && parts[0] === t && parts[4] === "?") {
		a = readNumber(parts[2]);
		type = "take";
	}
	if (a === null) return null;
	type ??= bondTypeOf(total, a);
	if (!type) return null;
	return {
		key: `bond${total}:${BOND_WORD[total][type]}`,
		params: [a, parts[0] === "?" ? 1 : 0]
	};
};
var TENS = range(20, 90, 10);
var HUNDREDS = range(200, 900, 100);
var POWERS = [
	10,
	100,
	1e3
];
var isTens = (n) => TENS.includes(n);
var isHundreds = (n) => HUNDREDS.includes(n);
/** The type of "x × y" (in the order shown), or null. A fact from the times tables is never one of these. */
function timesKeyOf(x, y) {
	const pair = (test, other) => test(x) && other(y) || test(y) && other(x);
	const digit = (n) => n >= 2 && n <= 9;
	if (pair(digit, isTens)) return "times:tens";
	if (pair(digit, isHundreds)) return "times:hundreds";
	if (isTens(x) && isTens(y)) return "times:tens-tens";
	if (pair((n) => n >= 13 && n <= 99 && n % 10 !== 0, (n) => n === 10 || n === 100)) return "times:shift";
	if (POWERS.includes(x) && POWERS.includes(y) && !(x === 10 && y === 10)) return "times:powers";
	return null;
}
function timesFamily(key, label, pools) {
	return oneKey(key, label, ["MS.Y4.NUM.OP.P3"], 2, (_k, r) => {
		const pair = [pickOne(r, pools[0]), pickOne(r, pools[1])];
		return r() < .5 ? pair : pair.reverse();
	}, (_k, [x, y]) => {
		if (!isInt(x, 1, 1e3) || !isInt(y, 1, 1e3) || timesKeyOf(x, y) !== key) return null;
		const answer = x * y;
		const parts = [
			show$3(x),
			"×",
			show$3(y),
			"=",
			"?"
		];
		const named = {
			"left out a zero": answer / 10,
			"put in an extra zero": answer * 10,
			"added instead of multiplying": x + y,
			"one step too many": answer + Math.max(x, y),
			"one step too few": answer - Math.max(x, y)
		};
		if (key === "times:tens-tens") named["multiplied the tens only"] = x / 10 * (y / 10);
		if (key === "times:powers") named["two zeros too many"] = answer * 100;
		return withMistakes({
			parts,
			spoken: speak(parts),
			answer
		}, named);
	});
}
var divTens = oneKey("times:div-tens", "Dividing tens (240 ÷ 6)", ["MS.Y4.NUM.OP.P3"], 2, (_k, r) => [int(r, 2, 9), pickOne(r, TENS)], (_k, [d, q]) => {
	if (!isInt(d, 2, 9) || !isTens(q)) return null;
	const n = d * q;
	const parts = [
		show$3(n),
		"÷",
		String(d),
		"=",
		"?"
	];
	return withMistakes({
		parts,
		spoken: speak(parts),
		answer: q
	}, {
		"left out a zero": q / 10,
		"put in an extra zero": q * 10,
		"took away instead of dividing": n - d,
		"one ten too many": q + 10,
		"one ten too few": q - 10
	});
});
var parseTimes = (parts) => {
	if (parts.length !== 5 || parts[3] !== "=" || parts[4] !== "?") return null;
	const x = readNumber(parts[0]);
	const y = readNumber(parts[2]);
	if (x === null || y === null) return null;
	if (parts[1] === "×") {
		const key = timesKeyOf(x, y);
		return key ? {
			key,
			params: [x, y]
		} : null;
	}
	return parts[1] === "÷" && y >= 2 && y <= 9 && isTens(x / y) ? {
		key: "times:div-tens",
		params: [y, x / y]
	} : null;
};
var PAIR_NUMBERS = [
	12,
	14,
	15,
	16,
	18,
	20,
	21,
	24,
	27,
	28,
	30,
	32,
	35,
	36,
	40,
	42,
	45,
	48,
	50,
	54,
	56,
	60,
	63,
	64,
	72,
	80,
	81,
	84,
	90,
	96,
	100
];
var COUNT_NUMBERS = [
	6,
	8,
	10,
	12,
	14,
	15,
	16,
	18,
	20,
	21,
	24,
	28,
	30,
	32,
	36,
	40,
	42,
	45,
	48
];
var LARGEST_NUMBERS = [
	6,
	8,
	9,
	10,
	12,
	14,
	15,
	16,
	18,
	20,
	21,
	24,
	25,
	27,
	28,
	30,
	32,
	35,
	36,
	40,
	42,
	45,
	48,
	49,
	50,
	54,
	56,
	60,
	63,
	64,
	72,
	81
];
var factorTags = ["MS.Y5.NUM.NS.P2"];
var smallestPrime = (n) => range(2, n).find((d) => n % d === 0);
/** Two numbers whose biggest shared factor is `g`, found as g × a and g × b with a and b sharing nothing. */
var commonPairs = range(2, 12).flatMap((g) => range(2, 6).flatMap((a) => range(a + 1, 7).filter((b) => gcd(a, b) === 1 && g * b <= 60).map((b) => [g * a, g * b])));
/** "3 and 7": how a pair is shown as a choice. */
var pairLabel = (a, b) => `${Math.min(a, b)} and ${Math.max(a, b)}`;
/**
* The wrong pairs for "Which is a factor pair of n?", from named mistakes: a pair that adds to n, a pair one off, a pair of a
* number next to n, and two factors of n that don't multiply to it. None of them multiplies to n.
*/
function wrongPairs(n, a) {
	const b = n / a;
	const named = {
		"adds to the number": [a, n - a],
		"one too many": [a, b + 1],
		"one too few": [a, b - 1],
		"the other one off": [a + 1, b]
	};
	for (const near of [
		n - 1,
		n + 1,
		n - 2,
		n + 2
	]) {
		const d = divisorsOf(near).find((x) => x >= 2 && x * x <= near && x !== a);
		if (d) {
			named[`a pair of ${near}`] = [d, near / d];
			break;
		}
	}
	const factors = divisorsOf(n).filter((x) => x >= 2 && x < n);
	for (const x of factors) {
		const y = factors.find((f) => f > x && x * f !== n);
		if (y) {
			named["two factors that do not make it"] = [x, y];
			break;
		}
	}
	return Object.fromEntries(Object.entries(named).filter(([, [x, y]]) => x >= 1 && y >= 1 && x * y !== n).map(([name, [x, y]]) => [name, pairLabel(x, y)]));
}
var factorFamilies = [
	oneKey("factor:pair", "Finding the other number in a factor pair", factorTags, 2, (_k, r) => {
		const n = pickOne(r, PAIR_NUMBERS);
		return [n, pickOne(r, divisorsOf(n).filter((d) => d >= 2 && d < n))];
	}, (_k, [n, a]) => {
		if (!PAIR_NUMBERS.includes(n) || !isInt(a, 2, n - 1) || n % a !== 0) return null;
		const answer = n / a;
		return withMistakes({
			parts: [
				String(a),
				"and",
				"?",
				"are a factor pair of",
				String(n)
			],
			spoken: `${a} and what are a factor pair of ${n}?`,
			answer,
			fact: `${a} × ${answer} = ${n}, so ${a} and ${answer} are a factor pair of ${n}`
		}, {
			"took away": n - a,
			"added": n + a,
			"one too many": answer + 1,
			"one too few": answer - 1,
			"the number itself": n
		});
	}),
	oneKey("factor:pick", "Picking a factor pair (which pair makes 21?)", factorTags, 4, (_k, r) => {
		const n = pickOne(r, PAIR_NUMBERS);
		return [
			n,
			pickOne(r, divisorsOf(n).filter((d) => d >= 2 && d * d <= n)),
			...rollPick(r)
		];
	}, (_k, [n, a, slot, salt]) => {
		if (!PAIR_NUMBERS.includes(n) || !isInt(a, 2, n - 1) || n % a !== 0 || a * a > n || !goodPick(slot, salt)) return null;
		const right = pairLabel(a, n / a);
		return pick({
			parts: ["Which is a factor pair of", `${n}?`],
			spoken: `Which is a factor pair of ${n}?`,
			fact: `${a} × ${n / a} = ${n}, so ${right} are a factor pair of ${n}`
		}, right, wrongPairs(n, a), {
			slot,
			salt
		});
	}),
	oneKey("factor:count", "Counting the factors of a number", factorTags, 1, (_k, r) => [pickOne(r, COUNT_NUMBERS)], (_k, [n]) => {
		if (!COUNT_NUMBERS.includes(n)) return null;
		const answer = divisorsOf(n).length;
		return withMistakes({
			parts: [
				"How many factors does",
				String(n),
				"have",
				"?"
			],
			spoken: `How many factors does ${n} have?`,
			answer,
			fact: `${n} has ${answer} factors: ${divisorsOf(n).join(", ")}`
		}, {
			"left out 1 and the number": answer - 2,
			"counted the pairs": answer / 2,
			"one too many": answer + 1,
			"one too few": answer - 1,
			"two too many": answer + 2
		});
	}),
	oneKey("factor:largest", "The biggest factor of a number apart from itself", factorTags, 1, (_k, r) => [pickOne(r, LARGEST_NUMBERS)], (_k, [n]) => {
		if (!LARGEST_NUMBERS.includes(n)) return null;
		const answer = n / smallestPrime(n);
		return withMistakes({
			parts: [
				"Biggest factor of",
				String(n),
				"except itself",
				"=",
				"?"
			],
			spoken: `What is the biggest factor of ${n}, except ${n} itself?`,
			answer
		}, {
			"one less than the number": n - 1,
			"half of it": n / 2,
			"a third of it": n / 3,
			"the smallest factor": smallestPrime(n),
			"one more": answer + 1,
			"one less": answer - 1
		});
	}),
	oneKey("factor:common", "The biggest number that goes into two numbers", factorTags, 2, (_k, r) => [...pickOne(r, commonPairs)], (_k, [a, b]) => {
		if (!commonPairs.some(([x, y]) => x === a && y === b)) return null;
		const answer = gcd(a, b);
		return withMistakes({
			parts: [
				"Biggest number that goes into",
				String(a),
				"and",
				String(b),
				"=",
				"?"
			],
			spoken: `What is the biggest number that goes into both ${a} and ${b}?`,
			answer
		}, {
			"the smaller number": a,
			"one more": answer + 1,
			"one less": answer - 1,
			"half of it": answer / 2,
			"the difference": b - a,
			"double": answer * 2
		});
	})
];
var parseFactors = (parts) => {
	const n = (i) => readNumber(parts[i] ?? "");
	if (parts.length === 5 && parts[1] === "and" && parts[2] === "?" && parts[3] === "are a factor pair of") {
		const a = n(0);
		const big = n(4);
		return a !== null && big !== null ? {
			key: "factor:pair",
			params: [big, a]
		} : null;
	}
	if (parts.length === 4 && parts[0] === "How many factors does" && parts[2] === "have" && parts[3] === "?") {
		const big = n(1);
		return big !== null ? {
			key: "factor:count",
			params: [big]
		} : null;
	}
	if (parts.length === 5 && parts[0] === "Biggest factor of" && parts[2] === "except itself" && parts[3] === "=" && parts[4] === "?") {
		const big = n(1);
		return big !== null ? {
			key: "factor:largest",
			params: [big]
		} : null;
	}
	if (parts.length === 6 && parts[0] === "Biggest number that goes into" && parts[2] === "and" && parts[4] === "=" && parts[5] === "?") {
		const a = n(1);
		const b = n(3);
		return a !== null && b !== null ? {
			key: "factor:common",
			params: [a, b]
		} : null;
	}
	return null;
};
var squareTags = ["MS.Y6.NUM.NS.P6"];
var SQUARES = range(2, 12).map((n) => n * n);
var CUBES = range(2, 5).map((n) => n ** 3);
var isSquare = (n) => Number.isInteger(Math.sqrt(n));
var squareFamilies = [
	oneKey("square:of", "Square numbers (7 squared)", squareTags, 1, (_k, r) => [int(r, 2, 12)], (_k, [n]) => {
		if (!isInt(n, 2, 12)) return null;
		return withMistakes({
			parts: [
				String(n),
				"squared",
				"=",
				"?"
			],
			spoken: `${n} squared equals what?`,
			answer: n * n,
			fact: `${n} squared is ${n} × ${n} = ${n * n}`
		}, {
			"doubled it": 2 * n,
			"cubed it": n ** 3,
			"the square before": (n - 1) ** 2,
			"the square after": (n + 1) ** 2,
			"times the next number": n * (n + 1)
		});
	}),
	oneKey("cube:of", "Cube numbers (4 cubed)", squareTags, 1, (_k, r) => [int(r, 2, 5)], (_k, [n]) => {
		if (!isInt(n, 2, 5)) return null;
		return withMistakes({
			parts: [
				String(n),
				"cubed",
				"=",
				"?"
			],
			spoken: `${n} cubed equals what?`,
			answer: n ** 3,
			fact: `${n} cubed is ${n} × ${n} × ${n} = ${n ** 3}`
		}, {
			"times 3": 3 * n,
			"squared it": n * n,
			"the cube before": (n - 1) ** 3,
			"the cube after": (n + 1) ** 3,
			"doubled the square": 2 * n * n
		});
	}),
	oneKey("square:root", "Square roots of square numbers", squareTags, 1, (_k, r) => [pickOne(r, SQUARES)], (_k, [sq]) => {
		if (!SQUARES.includes(sq)) return null;
		const root = Math.sqrt(sq);
		return withMistakes({
			parts: [
				"Square root of",
				String(sq),
				"=",
				"?"
			],
			spoken: `What is the square root of ${sq}?`,
			answer: root,
			fact: `The square root of ${sq} is ${root}, because ${root} × ${root} = ${sq}`
		}, {
			"half of it": sq / 2,
			"one root too many": root + 1,
			"one root too few": root - 1,
			"a quarter of it": sq / 4,
			"two roots too many": root + 2
		});
	}),
	oneKey("cube:root", "Cube roots of cube numbers", squareTags, 1, (_k, r) => [pickOne(r, CUBES)], (_k, [cube]) => {
		if (!CUBES.includes(cube)) return null;
		const root = Math.round(Math.cbrt(cube));
		return withMistakes({
			parts: [
				"Cube root of",
				String(cube),
				"=",
				"?"
			],
			spoken: `What is the cube root of ${cube}?`,
			answer: root,
			fact: `The cube root of ${cube} is ${root}, because ${root} × ${root} × ${root} = ${cube}`
		}, {
			"one root too many": root + 1,
			"one root too few": root - 1,
			"a third of it": cube / 3,
			"the square root": Math.sqrt(cube),
			"two roots too many": root + 2
		});
	}),
	oneKey("square:next", "The next square number", squareTags, 1, (_k, r) => {
		for (;;) {
			const x = int(r, 5, 143);
			if (!isSquare(x)) return [x];
		}
	}, (_k, [x]) => {
		if (!isInt(x, 5, 143) || isSquare(x)) return null;
		const root = Math.floor(Math.sqrt(x)) + 1;
		return withMistakes({
			parts: [
				"The next square number after",
				String(x),
				"=",
				"?"
			],
			spoken: `What is the next square number after ${x}?`,
			answer: root * root
		}, {
			"the square before": (root - 1) ** 2,
			"the square after that": (root + 1) ** 2,
			"the root, not the square": root,
			"one more": x + 1,
			"one less than the square": root * root - 1
		});
	})
];
var parseSquares = (parts) => {
	const n = (i) => readNumber(parts[i] ?? "");
	if (!(parts[parts.length - 2] === "=" && parts[parts.length - 1] === "?")) return null;
	if (parts.length === 4 && parts[1] === "squared") return n(0) === null ? null : {
		key: "square:of",
		params: [n(0)]
	};
	if (parts.length === 4 && parts[1] === "cubed") return n(0) === null ? null : {
		key: "cube:of",
		params: [n(0)]
	};
	if (parts.length === 4 && parts[0] === "Square root of") return n(1) === null ? null : {
		key: "square:root",
		params: [n(1)]
	};
	if (parts.length === 4 && parts[0] === "Cube root of") return n(1) === null ? null : {
		key: "cube:root",
		params: [n(1)]
	};
	if (parts.length === 4 && parts[0] === "The next square number after") return n(1) === null ? null : {
		key: "square:next",
		params: [n(1)]
	};
	return null;
};
var bondTags100 = ["MS.Y3.NUM.OP.P1"];
var bondTags1000 = [];
var PLACE_FAMILIES = Object.fromEntries([
	bondFamily(100, "tens", "Pairs of tens that make 100", bondTags100),
	bondFamily(100, "fives", "Pairs that make 100, ending in 5", bondTags100),
	bondFamily(100, "any", "Any pair that makes 100", bondTags100),
	bondFamily(100, "take", "Taking a number away from 100", bondTags100),
	bondFamily(1e3, "tens", "Hundreds that make 1000", bondTags1000),
	bondFamily(1e3, "fives", "Pairs ending in 50 that make 1000", bondTags1000),
	bondFamily(1e3, "any", "Pairs of tens that make 1000", bondTags1000),
	bondFamily(1e3, "take", "Taking a number away from 1000", bondTags1000),
	timesFamily("times:tens", "Times a number of tens (4 × 30)", [range(2, 9), TENS]),
	timesFamily("times:hundreds", "Times a number of hundreds (6 × 300)", [range(2, 9), HUNDREDS]),
	timesFamily("times:tens-tens", "Tens times tens (20 × 30)", [TENS, TENS]),
	timesFamily("times:shift", "Times 10 and 100 (34 × 10)", [range(13, 99).filter((n) => n % 10 !== 0), [10, 100]]),
	timesFamily("times:powers", "Times 10, 100 and 1000 together (10 × 100)", [POWERS, POWERS]),
	divTens,
	...factorFamilies,
	...squareFamilies
].map((f) => [f.keys[0], f]));
var PLACE_SKILL_KEYS = {
	"bonds-100": [
		"bond100:tens",
		"bond100:fives",
		"bond100:any",
		"bond100:take"
	],
	"bonds-1000": [
		"bond1000:hundreds",
		"bond1000:fifties",
		"bond1000:tens",
		"bond1000:take"
	],
	"times-tens": [
		"times:tens",
		"times:hundreds",
		"times:tens-tens",
		"times:shift",
		"times:powers",
		"times:div-tens"
	],
	"factor-pairs": ["factor:pair", "factor:pick"],
	"squares-cubes": [
		"square:of",
		"cube:of",
		"square:root",
		"cube:root",
		"square:next"
	]
};
/** Reads a question back into its type and numbers, or null when none of these skills asks it. */
var parsePlace = (parts) => parseBond(100)(parts) ?? parseBond(1e3)(parts) ?? parseTimes(parts) ?? parseFactors(parts) ?? parseSquares(parts);
//#endregion
//#region shared/maths/skillPacks/rounding.ts
/**
* Rounding, for the ladder skills round-10-100, round-1000, round-big and round-million.
*
* One mastery record per question TYPE (see generatedKit.ts). The type says how big the number is and whether it is the tricky
* "exactly halfway" or "close to halfway" kind:
*   whole numbers   round:<unit>:<n>digit   round:<unit>:halfway   round:<unit>:near-halfway     (unit 10 to 1 000 000)
*   decimals        round:whole:tenths  round:whole:hundredths  round:whole:halfway             (to a whole number)
*                   round:tenth:hundredths  round:tenth:halfway                                  (to a tenth, decimal answer)
*                   round:hundredth:thousandths  round:hundredth:halfway                         (to a hundredth, decimal answer)
* Halfway rounds up (65 → 70, 4.15 → 4.2). Wrong choices come from named mistakes: rounding the wrong way, rounding to a
* smaller or bigger place, and being a whole step out.
*/
var TAG = {
	r10: ["MS.Y3.NUM.NS.P5"],
	r1000: ["MS.Y4.NUM.NS.K4"],
	big: ["MS.Y5.NUM.NS.P3", "MS.Y5.NUM.NS.P4"],
	million: ["MS.Y6.NUM.NS.P3", "MS.Y6.NUM.NS.P4"]
};
var roundTo = (n, unit) => Math.floor((n + unit / 2) / unit) * unit;
/** The question type of rounding n to the nearest unit, or null if n is already a multiple of it. */
function wholeKeyOf(unit, n) {
	const mod = n % unit;
	if (mod === 0) return null;
	const half = unit / 2;
	if (mod === half) return `round:${unit}:halfway`;
	if (Math.abs(mod - half) <= unit / 10) return `round:${unit}:near-halfway`;
	return `round:${unit}:${String(n).length}digit`;
}
var unitText = (unit) => `to the nearest ${show$3(unit)}`;
function wholeFamily(unit, suffix, lo, hi, tags, label) {
	const key = `round:${unit}:${suffix}`;
	const half = unit / 2;
	const zone = unit / 10;
	return oneKey(key, label, tags, 1, (_k, r) => {
		for (;;) {
			let n = int(r, lo, hi);
			if (suffix === "halfway") n = n - n % unit + half;
			else if (suffix === "near-halfway") n = n - n % unit + half + int(r, 1, zone) * (r() < .5 ? -1 : 1);
			if (n >= lo && n <= hi && wholeKeyOf(unit, n) === key) return [n];
		}
	}, (_k, [n]) => {
		if (!isInt(n, lo, hi) || wholeKeyOf(unit, n) !== key) return null;
		const down = n - n % unit;
		const up = down + unit;
		const answer = n % unit >= half ? up : down;
		const named = {
			"rounded the wrong way": answer === up ? down : up,
			"rounded to a smaller place": unit >= 100 ? roundTo(n, unit / 10) : n,
			"rounded to a bigger place": roundTo(n, unit * 10),
			"one step too far": answer + unit,
			"one step too few": answer - unit
		};
		return withMistakes({
			parts: [
				"Round",
				show$3(n),
				unitText(unit),
				"=",
				"?"
			],
			spoken: `Round ${n} ${unitText(unit)}. What is it?`,
			answer,
			fact: `${show$3(n)} rounded ${unitText(unit)} is ${show$3(answer)}`
		}, named);
	});
}
/** How many units of the answer fit in 1 (a tenth: 10). */
var UNIT_SCALE = {
	whole: 1,
	tenth: 10,
	hundredth: 100
};
var UNIT_WORDS = {
	whole: "to the nearest whole number",
	tenth: "to the nearest tenth",
	hundredth: "to the nearest hundredth"
};
/** The question type of a decimal (written with `dp` places, as m units of 1/10^dp), or null if it ends in 0. */
function decimalKeyOf(unit, dp, m) {
	if (m % 10 === 0) return null;
	const half = m % 10 === 5;
	if (unit === "whole") {
		if (dp === 1) return half ? "round:whole:halfway" : "round:whole:tenths";
		return dp === 2 ? "round:whole:hundredths" : null;
	}
	if (unit === "tenth") return dp === 2 ? half ? "round:tenth:halfway" : "round:tenth:hundredths" : null;
	return dp === 3 ? half ? "round:hundredth:halfway" : "round:hundredth:thousandths" : null;
}
function decimalFamily({ key, unit, dp, lo, hi, label, tags }) {
	const scale = 10 ** dp;
	const step = scale / UNIT_SCALE[unit];
	const halfway = key.endsWith(":halfway");
	const unitScale = UNIT_SCALE[unit];
	return oneKey(key, label, tags, 1, (_k, r) => {
		for (;;) {
			let m = int(r, lo, hi);
			if (halfway) m = m - m % 10 + 5;
			if (m >= lo && m <= hi && decimalKeyOf(unit, dp, m) === key) return [m];
		}
	}, (_k, [m]) => {
		if (!isInt(m, lo, hi) || decimalKeyOf(unit, dp, m) !== key) return null;
		const lower = Math.floor(m / step);
		const upper = lower + 1;
		const up = m % step >= step / 2;
		const answer = (up ? upper : lower) / unitScale;
		const value = m / scale;
		const shown = show$3(value);
		const named = { "rounded the wrong way": (up ? lower : upper) / unitScale };
		if (unit === "whole") {
			named["one too many"] = answer + 1;
			named["one too few"] = answer - 1;
			named["two too many"] = answer + 2;
		} else {
			named[unit === "tenth" ? "rounded to a whole number" : "rounded to a tenth"] = Math.floor((m + 50) / 100) / (unit === "tenth" ? 1 : 10);
			named["did not round"] = value;
			named["one place too many"] = answer + 1 / unitScale;
			named["one place too few"] = answer - 1 / unitScale;
		}
		return withMistakes({
			parts: [
				"Round",
				shown,
				UNIT_WORDS[unit],
				"=",
				"?"
			],
			spoken: `Round ${say$1(value)} ${UNIT_WORDS[unit]}. What is it?`,
			answer,
			input: unit === "whole" ? "whole" : "decimal",
			fact: `${shown} rounded ${UNIT_WORDS[unit]} is ${show$3(answer)}`
		}, named);
	});
}
var W = wholeFamily;
var D = decimalFamily;
/** Every rounding question type, by key. */
var ROUNDING_FAMILIES = Object.fromEntries([
	W(10, "2digit", 11, 99, TAG.r10, "Rounding 2-digit numbers to the nearest 10"),
	W(10, "3digit", 101, 999, TAG.r10, "Rounding 3-digit numbers to the nearest 10"),
	W(10, "halfway", 15, 995, TAG.r10, "Rounding to the nearest 10 when the last digit is 5"),
	W(10, "near-halfway", 14, 996, TAG.r10, "Rounding to the nearest 10 when the last digit is 4 or 6"),
	W(100, "3digit", 101, 999, TAG.r10, "Rounding 3-digit numbers to the nearest 100"),
	W(100, "4digit", 1001, 9999, TAG.r10, "Rounding 4-digit numbers to the nearest 100"),
	W(100, "halfway", 150, 9950, TAG.r10, "Rounding to the nearest 100 when it is exactly halfway"),
	W(100, "near-halfway", 140, 9960, TAG.r10, "Rounding to the nearest 100 when it is close to halfway"),
	W(1e3, "4digit", 1001, 9999, TAG.r1000, "Rounding 4-digit numbers to the nearest 1000"),
	W(1e3, "5digit", 10001, 99999, TAG.r1000, "Rounding 5-digit numbers to the nearest 1000"),
	W(1e3, "halfway", 1500, 99500, TAG.r1000, "Rounding to the nearest 1000 when it is exactly halfway"),
	W(1e3, "near-halfway", 1400, 99600, TAG.r1000, "Rounding to the nearest 1000 when it is close to halfway"),
	W(1e4, "5digit", 10001, 99999, TAG.big, "Rounding to the nearest 10 000"),
	W(1e4, "halfway", 15e3, 95e3, TAG.big, "Rounding to the nearest 10 000 when it is exactly halfway"),
	W(1e5, "6digit", 100001, 999999, TAG.big, "Rounding to the nearest 100 000"),
	W(1e5, "halfway", 15e4, 95e4, TAG.big, "Rounding to the nearest 100 000 when it is exactly halfway"),
	D({
		key: "round:whole:tenths",
		unit: "whole",
		dp: 1,
		lo: 21,
		hi: 989,
		label: "Rounding tenths to a whole number",
		tags: TAG.big
	}),
	D({
		key: "round:whole:hundredths",
		unit: "whole",
		dp: 2,
		lo: 201,
		hi: 9899,
		label: "Rounding hundredths to a whole number",
		tags: TAG.big
	}),
	D({
		key: "round:whole:halfway",
		unit: "whole",
		dp: 1,
		lo: 25,
		hi: 985,
		label: "Rounding to a whole number when the tenths digit is 5",
		tags: TAG.big
	}),
	D({
		key: "round:tenth:hundredths",
		unit: "tenth",
		dp: 2,
		lo: 101,
		hi: 2999,
		label: "Rounding hundredths to the nearest tenth",
		tags: TAG.big
	}),
	D({
		key: "round:tenth:halfway",
		unit: "tenth",
		dp: 2,
		lo: 105,
		hi: 2995,
		label: "Rounding to the nearest tenth when the hundredths digit is 5",
		tags: TAG.big
	}),
	W(1e6, "7digit", 1000001, 9999999, TAG.million, "Rounding to the nearest million"),
	W(1e6, "halfway", 15e5, 95e5, TAG.million, "Rounding to the nearest million when it is exactly halfway"),
	W(1e6, "near-halfway", 14e5, 96e5, TAG.million, "Rounding to the nearest million when it is close to halfway"),
	W(1e5, "7digit", 1000001, 9999999, TAG.million, "Rounding a 7-digit number to the nearest 100 000"),
	D({
		key: "round:hundredth:thousandths",
		unit: "hundredth",
		dp: 3,
		lo: 1001,
		hi: 19999,
		label: "Rounding thousandths to the nearest hundredth",
		tags: TAG.million
	}),
	D({
		key: "round:hundredth:halfway",
		unit: "hundredth",
		dp: 3,
		lo: 1005,
		hi: 19995,
		label: "Rounding to the nearest hundredth when the thousandths digit is 5",
		tags: TAG.million
	})
].map((f) => [f.keys[0], f]));
var WHOLE_UNITS = [
	10,
	100,
	1e3,
	1e4,
	1e5,
	1e6
];
var DECIMAL_UNITS = Object.entries(UNIT_WORDS);
/** Reads ['Round', '347', 'to the nearest 100', '=', '?'] back into its type and number. */
var parseRounding = (parts) => {
	if (parts.length !== 5 || parts[0] !== "Round" || parts[3] !== "=" || parts[4] !== "?") return null;
	const n = readNumber(parts[1]);
	if (n === null) return null;
	const check = (key, params) => {
		const made = key ? ROUNDING_FAMILIES[key]?.make(key, params) : null;
		return key && made && sameParts(made.parts, parts) ? {
			key,
			params
		} : null;
	};
	const whole = WHOLE_UNITS.find((u) => unitText(u) === parts[2]);
	if (whole !== void 0) return Number.isInteger(n) ? check(wholeKeyOf(whole, n), [n]) : null;
	const decimal = DECIMAL_UNITS.find(([, words]) => words === parts[2]);
	if (!decimal) return null;
	const dp = decimalPlaces(parts[1]);
	const m = Math.round(n * 10 ** dp);
	return check(decimalKeyOf(decimal[0], dp, m), [m]);
};
/** The keys of each ladder skill, in the order they are listed here. */
var ROUNDING_SKILL_KEYS = {
	"round-10-100": Object.keys(ROUNDING_FAMILIES).filter((k) => /^round:(10|100):/.test(k)),
	"round-1000": Object.keys(ROUNDING_FAMILIES).filter((k) => k.startsWith("round:1000:")),
	"round-big": Object.keys(ROUNDING_FAMILIES).filter((k) => /^round:whole:|^round:tenth:/.test(k)),
	"round-million": Object.keys(ROUNDING_FAMILIES).filter((k) => /^round:1000000:|^round:100000:7digit$|^round:hundredth:/.test(k))
};
//#endregion
//#region shared/maths/skillPacks/generated.ts
/**
* The generated skills of the ladder as one pack: bonds to 100 and 1000, rounding, times with tens and hundreds, factor
* pairs, squares and cubes, and order of operations. They make endless questions, so a mastery record is a question TYPE
* (see generatedKit.ts for the key format), kept in the same table as the facts under the pack name "generated".
*
* The pack's families sit outside every band: only the auto ladder and a focus ask for them, so Maths Monsters and the
* other games that ask by band are unchanged.
*
* `solveGenerated` is what the server uses to mark an answer it did not see being asked: it reads the question's parts
* back into a type and numbers, builds the question again from them, and only accepts it if it comes out exactly as shown.
*/
var families = {
	...PLACE_FAMILIES,
	...ROUNDING_FAMILIES,
	...BEDMAS_FAMILIES,
	...FRACTION_FAMILIES,
	...PERCENT_FAMILIES,
	...DECIMAL_FAMILIES,
	...FDP_FAMILIES,
	...BOND_FAMILIES,
	...Y6_FAMILIES,
	...Y78_FAMILIES
};
for (const key of Object.keys(families)) if (!RECORD_KEY.test(key)) throw new Error(`generated skill key "${key}" is not a valid record key`);
var GENERATED = {
	id: "generated",
	label: "Place value, rounding, order of operations, fractions, decimals and percentages",
	families,
	bands: [],
	ladderOnly: Object.keys(families),
	quickMs: quickMsForPack("generated")
};
var generatedPack = (saved, random, now) => new BandedPack(GENERATED, saved, random, now);
/** The question types of each ladder skill built here, in the order the skills are asked. */
var GENERATED_SKILL_KEYS = {
	...PLACE_SKILL_KEYS,
	...ROUNDING_SKILL_KEYS,
	bedmas: BEDMAS_KEYS,
	...FRACTION_SKILL_KEYS,
	...PERCENT_SKILL_KEYS,
	...DECIMAL_SKILL_KEYS,
	...FDP_SKILL_KEYS,
	...BOND_SKILL_KEYS,
	...Y6_SKILL_KEYS,
	...Y78_SKILL_KEYS
};
/** Every question type this pack owns. */
var GENERATED_KEYS = new Set(Object.keys(families));
/** A question type, or one bonds-to-100/1000 pair (`bond100:30+70`, kept beside the old `bond100:tens`: bondPairs.ts). */
var isGeneratedKey = (key) => GENERATED_KEYS.has(key) || isBondPairKey(key);
var PARSERS = [
	parseRounding,
	parsePlace,
	parseBedmas
];
/**
* A question as it was shown (its parts) worked out again: its right answer and the record it counts towards.
* Null if no generated skill asks that question.
*/
function solveGenerated(parts) {
	for (const parse of PARSERS) {
		const found = parse(parts);
		if (!found) continue;
		const made = families[found.key]?.make(found.key, found.params);
		if (made && sameParts(made.parts, parts)) return {
			answer: tidy(made.answer),
			key: found.key
		};
	}
	return null;
}
//#endregion
//#region shared/maths/ladder.ts
/**
* The maths ladder: one ordered list of skills, easiest first (docs/MATHS-FOCUS-PLAN.md,
* sections 3 and 12). Auto mode walks a student up it, and `ladderProgress` tells a student
* (and a teacher) how far along they are.
*
* It's only data: to change the order, move a line in `LADDER`. A skill owns a set of mastery
* keys (the facts or question types that make it up) and its questions come from the pack
* that owns those keys. Skills with `built: true` are stubs for the later stages: they hold
* their place in the list, but auto skips them and they don't count towards progress yet.
*/
var earlyKeys = (family) => EARLY_FACTS.families[family].keys;
var addKeys = (test) => Object.values(BANDED_PACKS["add-sub"].families).flatMap((f) => f.keys).filter((k) => {
	const m = /^add:(\d+)\+(\d+)$/.exec(k);
	return m && test(Number(m[1]) + Number(m[2]));
});
/** Division fact keys ("div:56/8") whose divisor is one of these. */
var divKeys = (divisors) => Object.values(BANDED_PACKS.division.families).flatMap((f) => f.keys).filter((k) => {
	const m = /^div:(\d+)\/(\d+)$/.exec(k);
	return m && divisors.includes(Number(m[2]));
});
/**
* Times tables, one skill per table (James, 19 Nov 2026: "split them apart"), in the order of `CAMPAIGN_STEPS`: ×2, ×5, ×10,
* ×3, ×4, ×8, ×6, ×9, ×7, ×11, ×12. The multiplication and division facts of a table go together. A fact like 3 × 4 sits in
* the first table that uses it, so a later table is only its new facts. `tablesStep` says which campaign step a table came
* from: Training and missing-factor questions still go by the old steps.
*/
function tablesSkills() {
	const tags = [
		"MS.Y2.NUM.OP.P9",
		"MS.Y3.NUM.OP.P6",
		"MS.Y4.NUM.OP.P2",
		"MS.Y4.NUM.OP.P2",
		"MS.Y5.NUM.OP.P2"
	];
	const seen = /* @__PURE__ */ new Set();
	return CAMPAIGN_STEPS.flatMap((step, i) => {
		const upTo = step.upTo ?? 12;
		return step.add.map((table, j) => {
			const mul = [...factsIn([table])].filter((k) => parseFactKey(k).b <= upTo && !seen.has(k));
			mul.forEach((k) => seen.add(k));
			const div = divKeys([table]).filter((k) => !seen.has(k));
			div.forEach((k) => seen.add(k));
			return {
				id: `tables-${table}`,
				label: `Times tables: ×${table}`,
				stage: "times-tables",
				curriculumTags: [tags[i] ?? tags[tags.length - 1]],
				keys: [...mul, ...div],
				built: true,
				table,
				tablesStep: i,
				...j > 0 ? { inWarmUp: false } : {}
			};
		});
	});
}
/** A skill made of generated question types (kept per type, not per fact). */
var generated = (id, label, stage, keys, ...curriculumTags) => ({
	id,
	label,
	stage,
	curriculumTags,
	keys: [...keys],
	built: true
});
var tables = tablesSkills();
var tablesOfStep = (step) => tables.filter((s) => s.tablesStep === step);
/**
* The Year 6 skills (docs/plans/ladder-y6/PLAN.md) slotted in by difficulty (James, 25 Nov 2026), each straight after the
* skill its row names. They stay out of the warm-up so its ten questions still reach as high as before; a pupil whose place
* is already past one has it as passed over and meets it in review, while a pupil below it meets it as their current skill.
*/
function slotYear6(base, rows) {
	const out = [...base];
	const used = /* @__PURE__ */ new Set();
	for (const r of rows) {
		if (used.has(r.after)) throw new Error(`Two Year 6 skills go after ${r.after}: chain them (the second goes after the first)`);
		used.add(r.after);
		const at = out.findIndex((s) => s.id === r.after);
		if (at < 0) throw new Error(`Year 6 skill ${r.id} goes after ${r.after}, which isn't on the ladder yet`);
		out.splice(at + 1, 0, {
			...generated(r.id, r.label, r.stage, Y6_SKILL_KEYS[r.id], ...r.tags),
			year: r.year ?? 6,
			inWarmUp: false
		});
	}
	return out;
}
/** Easiest first. Table skills are in the order of `CAMPAIGN_STEPS`. */
var LADDER = slotYear6([
	{
		id: "parts-5",
		label: "Parts of numbers to 5",
		stage: "early-facts",
		curriculumTags: ["MS.6M.NUM.OP.P1"],
		keys: earlyKeys("parts5"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "parts-10",
		label: "Parts of numbers to 10",
		stage: "early-facts",
		curriculumTags: ["MS.Y1.NUM.OP.P1"],
		keys: earlyKeys("parts10"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "facts-5",
		label: "Number facts to 5",
		stage: "early-facts",
		curriculumTags: ["MS.6M.NUM.OP.P1"],
		keys: addKeys((s) => s <= 5),
		built: true
	},
	{
		id: "facts-10",
		label: "Number facts to 10",
		stage: "early-facts",
		curriculumTags: ["MS.Y1.NUM.OP.P1"],
		keys: [...earlyKeys("bond10"), ...addKeys((s) => s > 5 && s <= 10)],
		built: true
	},
	{
		id: "dbl-half-10",
		label: "Doubles and halves to 10",
		stage: "early-facts",
		curriculumTags: ["MS.Y1.NUM.OP.P2"],
		keys: earlyKeys("dblHalf10"),
		built: true
	},
	{
		id: "ten-and",
		label: "Ten and a number (10 + 4)",
		stage: "early-facts",
		curriculumTags: ["MS.Y1.NUM.OP.P6"],
		keys: [...earlyKeys("tenAnd"), ...earlyKeys("tenLess")],
		built: true
	},
	{
		id: "facts-20",
		label: "Number facts to 20",
		stage: "early-facts",
		curriculumTags: ["MS.Y2.NUM.OP.P1"],
		keys: [...earlyKeys("bond20"), ...addKeys((s) => s > 10)],
		built: true
	},
	{
		id: "dbl-half-20",
		label: "Doubles and halves to 20",
		stage: "early-facts",
		curriculumTags: ["MS.Y2.NUM.OP.P2"],
		keys: earlyKeys("dblHalf20"),
		built: true
	},
	...SKIP_STEPS.map(({ step, word }) => ({
		id: `skip-${step}`,
		label: `Counting in ${word}`,
		stage: "early-facts",
		curriculumTags: [],
		keys: earlyKeys(`skip${step}`),
		built: true,
		inWarmUp: false
	})),
	{
		id: "odd-even",
		label: "Odd and even numbers to 20",
		stage: "early-facts",
		curriculumTags: ["MS.Y2.NUM.NS.P10"],
		keys: earlyKeys("oddEven"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	...SKIP_MORE_STEPS.map(({ step, word }) => ({
		id: `skip-${step}`,
		label: `Counting in ${word}`,
		stage: "early-facts",
		curriculumTags: [],
		keys: earlyKeys(`skip${step}`),
		built: true,
		inWarmUp: false,
		inAuto: false
	})),
	{
		id: "skip-10-past-100",
		label: "Counting in tens past 100",
		stage: "early-facts",
		curriculumTags: [],
		keys: earlyKeys("skip10h"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "skip-from",
		label: "Counting on from a start (3, 13, 23)",
		stage: "early-facts",
		curriculumTags: [],
		keys: SKIP_FROM_STEPS.flatMap(({ step }) => earlyKeys(`skip${step}o`)),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "ten-more-less-teens",
		label: "Ten more and ten less (14 + 10, 24 − 10)",
		stage: "early-facts",
		curriculumTags: ["MS.Y2.NUM.OP.P3"],
		keys: [...earlyKeys("tenUp"), ...earlyKeys("tenDown")],
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "number-line-100",
		label: "The number line to 100",
		stage: "place-value",
		curriculumTags: ["MS.Y2.NUM.NS.P5"],
		keys: [
			...earlyKeys("place100"),
			...earlyKeys("read100"),
			...earlyKeys("near10"),
			...earlyKeys("zoom")
		],
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "ten-more-less",
		label: "Ten more and ten less",
		stage: "place-value",
		curriculumTags: ["MS.Y2.NUM.OP.P3"],
		keys: earlyKeys("tens100"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "number-line-1000",
		label: "The number line to 1000",
		stage: "place-value",
		curriculumTags: ["MS.Y3.NUM.NS.P1"],
		keys: [
			...earlyKeys("place1000"),
			...earlyKeys("read1000"),
			...earlyKeys("near100")
		],
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "balance-10",
		label: "The equals sign: a missing number to 10",
		stage: "early-facts",
		curriculumTags: [],
		keys: [...earlyKeys("eqmiss"), ...earlyKeys("eqswap")],
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "balance-20",
		label: "The equals sign: two numbers each side, and taking away",
		stage: "early-facts",
		curriculumTags: [],
		keys: [...earlyKeys("eqboth"), ...earlyKeys("eqsub")],
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "true-false",
		label: "The equals sign: true or false",
		stage: "early-facts",
		curriculumTags: [],
		keys: earlyKeys("eqtf"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "bundles-50",
		label: "Bundles of ten and tens and ones to 50",
		stage: "place-value",
		curriculumTags: ["MS.Y1.NUM.NS.P1"],
		keys: [...earlyKeys("pvbuild"), ...earlyKeys("pvread")].filter((k) => Number(/(\d+)$/.exec(k)[1]) <= 50),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "place-value-100",
		label: "Tens and ones to 100, and zero",
		stage: "place-value",
		curriculumTags: ["MS.Y2.NUM.NS.P1"],
		keys: [...[...earlyKeys("pvbuild"), ...earlyKeys("pvread")].filter((k) => Number(/(\d+)$/.exec(k)[1]) > 50), ...earlyKeys("pvzero")],
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "regroup-100",
		label: "Tying and untying bundles",
		stage: "place-value",
		curriculumTags: ["MS.Y2.NUM.NS.P4"],
		keys: earlyKeys("pvregroup"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "ten-more-less-100",
		label: "Ten more and ten less with bundles",
		stage: "place-value",
		curriculumTags: ["MS.Y2.NUM.NS.P1"],
		keys: earlyKeys("pvten"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "place-value-1000",
		label: "Hundreds, tens and ones",
		stage: "place-value",
		curriculumTags: ["MS.Y3.NUM.NS.P1"],
		keys: [
			...earlyKeys("pvbuild3"),
			...earlyKeys("pvread3"),
			...earlyKeys("pvhun")
		],
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "equal-rows",
		label: "Equal rows (4 rows of 6)",
		stage: "early-facts",
		curriculumTags: ["MS.Y2.NUM.OP.P10"],
		keys: earlyKeys("rows"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "arrays-turn",
		label: "Turning an array round",
		stage: "early-facts",
		curriculumTags: ["MS.Y2.NUM.OP.P10"],
		keys: [...earlyKeys("turn"), ...earlyKeys("which")],
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "sharing-rows",
		label: "Sharing into equal rows",
		stage: "early-facts",
		curriculumTags: ["MS.Y2.NUM.OP.P10"],
		keys: earlyKeys("share"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "cut-arrays",
		label: "Cutting an array into known parts",
		stage: "early-facts",
		curriculumTags: ["MS.Y3.NUM.OP.P5"],
		keys: earlyKeys("cut"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "count-out-10",
		label: "Counting out and counting a set to 10",
		stage: "early-facts",
		curriculumTags: [],
		keys: [...earlyKeys("give").filter((k) => Number(k.slice(6)) <= 10), ...earlyKeys("howMany")],
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "count-out-20",
		label: "Counting out and counting a set to 20",
		stage: "early-facts",
		curriculumTags: [],
		keys: [...earlyKeys("give").filter((k) => Number(k.slice(6)) > 10), ...earlyKeys("across")],
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	{
		id: "count-on",
		label: "One more: counting on from a covered plate",
		stage: "early-facts",
		curriculumTags: [],
		keys: earlyKeys("countOn"),
		built: true,
		inWarmUp: false,
		inAuto: false
	},
	...tablesOfStep(0),
	generated("bonds-100", "Pairs that make 100", "place-value", GENERATED_SKILL_KEYS["bonds-100"], "MS.Y3.NUM.OP.P1"),
	...tablesOfStep(1),
	generated("round-10-100", "Rounding to the nearest 10 and 100", "rounding", GENERATED_SKILL_KEYS["round-10-100"], "MS.Y3.NUM.NS.P5"),
	generated("bonds-1000", "Hundreds that make 1000", "place-value", GENERATED_SKILL_KEYS["bonds-1000"]),
	generated("unit-fraction-of", "A fraction of an amount (⅓ of 15)", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["unit-fraction-of"], "MS.Y3.NUM.RN.P7"),
	generated("fraction-bonds", "Fractions that make 1 (⅜ + ⅝)", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["fraction-bonds"], "MS.Y3.NUM.RN.P6", "MS.Y3.NUM.RN.K6"),
	...tablesOfStep(2),
	...tablesOfStep(3),
	generated("times-tens", "Times with tens and hundreds (30 × 4)", "place-value", GENERATED_SKILL_KEYS["times-tens"], "MS.Y4.NUM.OP.P3"),
	generated("tenths", "Tenths and decimals of a half", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["tenths"], "MS.Y4.NUM.RN.P3", "MS.Y4.NUM.RN.P5"),
	generated("add-tenths", "Adding and taking away tenths", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["add-tenths"], "MS.Y4.NUM.RN.P10"),
	generated("round-1000", "Rounding to the nearest 1000", "rounding", GENERATED_SKILL_KEYS["round-1000"], "MS.Y4.NUM.NS.P2"),
	...tablesOfStep(4),
	generated("factor-pairs", "Factor pairs", "place-value", GENERATED_SKILL_KEYS["factor-pairs"], "MS.Y5.NUM.NS.P2"),
	generated("round-big", "Rounding decimals", "rounding", GENERATED_SKILL_KEYS["round-big"], "MS.Y5.NUM.NS.P3", "MS.Y5.NUM.NS.P4"),
	generated("decimal-equivalents", "Fractions as decimals", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["decimal-equivalents"], "MS.Y5.NUM.RN.P4"),
	generated("decimal-bonds", "Decimals that make 1 and 10 (0.35 + 0.65)", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["decimal-bonds"], "MS.Y4.NUM.RN.P10", "MS.Y5.NUM.RN.P12"),
	generated("percent-basic", "10%, 25% and 50%", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["percent-basic"], "MS.Y5.NUM.RN.P5", "MS.Y5.NUM.RN.P15"),
	generated("fraction-of", "Fractions of an amount (⅔ of 24)", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["fraction-of"], "MS.Y5.NUM.RN.P13"),
	generated("times-decimals", "Times 10 and 100 with decimals", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["times-decimals"], "MS.Y5.NUM.RN.P7"),
	generated("equivalent-fractions", "Equivalent fractions and simplifying", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["equivalent-fractions"], "MS.Y5.NUM.RN.P9", "MS.Y6.NUM.RN.P6"),
	generated("squares-cubes", "Square and cube numbers", "place-value", GENERATED_SKILL_KEYS["squares-cubes"], "MS.Y6.NUM.NS.P6"),
	generated("fdp-equivalents", "Fractions, decimals and percentages", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["fdp-equivalents"], "MS.Y6.NUM.RN.P3", "MS.Y6.NUM.RN.P4"),
	generated("percent-of", "Percentages of an amount", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["percent-of"], "MS.Y6.NUM.RN.P13", "MS.Y6.NUM.RN.P14"),
	generated("whole-from-fraction", "Finding the whole from a fraction", "fractions-decimals-percentages", GENERATED_SKILL_KEYS["whole-from-fraction"], "MS.Y6.NUM.RN.P12"),
	generated("bedmas", "Order of operations", "order-of-operations", GENERATED_SKILL_KEYS.bedmas, "MS.Y6.NUM.OP.P1"),
	...Y78_LADDER.map((r) => ({
		...generated(r.id, r.label, r.stage, Y78_SKILL_KEYS[r.id], ...r.tags),
		year: r.year
	}))
], Y6_LADDER);
/**
* Skills that were renamed or taken out (19 Nov 2026: the times-table steps split into one table each, and rounding to a million
* dropped). Teachers' focuses, placements and furthest places saved before then still name the old ids, so they are read as the
* new ones. An old id with no new ones (round-million) is just dropped from a focus, and `place` names the skill a saved place
* on it moves to (the one that came after it), so nobody's place moves back. A skill taken off the ladder MUST get a line
* here (docs/game-guide/ladder-skills.md, "Taking a skill off"); scripts/ladder-guard.test.ts fails without one.
*/
var FORMER_SKILLS = {
	"tables-2-5-10": {
		label: "Times tables: ×2, ×5, ×10",
		now: [
			"tables-2",
			"tables-5",
			"tables-10"
		]
	},
	"tables-3-4-8": {
		label: "Times tables: ×3, ×4, ×8",
		now: [
			"tables-3",
			"tables-4",
			"tables-8"
		]
	},
	"tables-6-9": {
		label: "Times tables: ×6, ×9",
		now: ["tables-6", "tables-9"]
	},
	"tables-11-12": {
		label: "Times tables: ×11, ×12",
		now: ["tables-11", "tables-12"]
	},
	"round-million": {
		label: "Rounding to the nearest million",
		now: [],
		place: "fdp-equivalents"
	},
	"shape-clue": {
		label: "Naming shapes from a clue",
		now: [],
		place: "coordinates"
	},
	"rot-symmetry": {
		label: "Order of rotational symmetry",
		now: [],
		place: "coordinates"
	}
};
/** Skill ids as they are now: an old id becomes the skills it was split into. Order kept, no repeats. */
function currentSkillIds(ids) {
	return [...new Set(ids.flatMap((id) => Object.hasOwn(FORMER_SKILLS, id) ? FORMER_SKILLS[id].now : [id]))];
}
/**
* A saved place (placement or furthest) as a skill id now: the first table an old step was split into, or for a dropped skill
* the one that came after it, so nobody's place moves back.
*/
function currentPlaceId(id) {
	if (!Object.hasOwn(FORMER_SKILLS, id)) return id;
	const former = FORMER_SKILLS[id];
	return former.place ?? former.now[0] ?? id;
}
/** A Year 7 or 8 skill, left out for a pupil stopped at Year 6. */
var pastYear6 = (skill) => (skill.year ?? 0) >= 7;
/** A Year 7 or 8 skill this pupil doesn't get on auto: stopped at Year 6, or their class hasn't been taught it yet. */
var offY78 = (skill, opts) => pastYear6(skill) && (opts.capAtYear6 === true || !(opts.y78Taught ?? []).includes(skill.id));
/** The skill's keys once switched-off tables are taken out. */
function activeKeys(skill, enabledTables, division = true) {
	const on = new Set(enabledTables);
	return skill.keys.filter((k) => {
		const mul = parseFactKey(k);
		if (mul) return on.has(mul.a) || on.has(mul.b);
		const div = /^div:\d+\/(\d+)$/.exec(k);
		return div ? division && on.has(Number(div[1])) : true;
	});
}
function checkState(keys, byKey) {
	const asked = keys.map((k) => byKey.get(k)).filter((f) => !!f && f.attempts > 0);
	if (!asked.every((f) => f.correct === f.attempts && f.box >= 1)) return "failed";
	return asked.length >= Math.min(3, keys.length) && asked.length > 0 ? "passed" : "open";
}
/**
* Where a student is on the ladder, worked out from their records: the first built skill that
* isn't secure yet (70% of its facts in box 2 or higher, the same rule as the times-table
* campaign) is the one they're on. A skill with all its tables switched off is left out: it never becomes the
* current skill and doesn't count towards progress (it shows as 'upcoming' with a share of 1). With a `floor` (placement or the furthest place reached, see place.ts) the
* built skills before it are behind the student (passed over, and secure only if their records say so), so forgetting a fact brings more review but never
* drops the student's place below the floor.
*/
function ladderProgress(stats, opts = {}) {
	const byKey = new Map(foldBondPairs(stats).map((s) => [s.key, s]));
	const enabled = opts.enabledTables ?? TABLES$2;
	let current = null;
	let secureCount = 0;
	let builtCount = 0;
	const floor = opts.floor ?? 0;
	return {
		skills: LADDER.map((skill, index) => {
			if (!skill.built || offY78(skill, opts)) return {
				skill,
				status: "later",
				share: 0
			};
			const keys = activeKeys(skill, enabled, opts.division !== false);
			if (keys.length === 0) return {
				skill,
				status: "upcoming",
				share: 1
			};
			const share = keys.filter((k) => (byKey.get(k)?.box ?? 0) >= 2).length / keys.length;
			if (skill.inAuto === false) return {
				skill,
				status: "secure",
				share,
				passedOver: share < STEP_SECURE_SHARE
			};
			builtCount++;
			if (index < floor) {
				const real = share >= STEP_SECURE_SHARE;
				const checked = !real && checkState(keys, byKey) === "passed";
				if (real || checked) secureCount++;
				return {
					skill,
					status: "secure",
					share,
					passedOver: !real && !checked,
					...checked ? { checked } : {}
				};
			}
			if (current === null && share < .7) {
				current = skill;
				return {
					skill,
					status: "current",
					share
				};
			}
			if (current === null) secureCount++;
			return {
				skill,
				status: current === null ? "secure" : "upcoming",
				share
			};
		}),
		current,
		secureCount,
		builtCount,
		percent: builtCount ? Math.round(100 * secureCount / builtCount) : 0
	};
}
/** The focus, review and stretch keys auto draws from for these records. */
function autoPools(progress, opts = {}) {
	const enabled = opts.enabledTables ?? TABLES$2;
	const live = progress.skills.filter((p) => p.skill.built && p.skill.inAuto !== false && p.status !== "later").map((p) => ({
		...p,
		keys: activeKeys(p.skill, enabled, opts.division !== false)
	})).filter((p) => p.keys.length);
	const at = live.findIndex((p) => p.status === "current");
	if (at < 0) return {
		focus: [],
		review: live.flatMap((p) => p.keys),
		stretch: []
	};
	return {
		focus: live[at].keys,
		review: live.slice(0, at).flatMap((p) => p.keys),
		stretch: live[at + 1]?.keys ?? []
	};
}
/**
* For each review key, how many review keys its skill has, so review can pick a skill first and then a fact from it.
* A key that belongs to more than one skill counts with the first (easiest) one.
*/
function reviewSkillSizes(review, opts = {}) {
	const enabled = opts.enabledTables ?? TABLES$2;
	const inReview = new Set(review);
	const sizes = /* @__PURE__ */ new Map();
	for (const skill of LADDER) {
		if (!skill.built) continue;
		const keys = activeKeys(skill, enabled, opts.division !== false).filter((k) => inReview.has(k) && !sizes.has(k));
		for (const k of keys) sizes.set(k, keys.length);
	}
	return sizes;
}
/** The built ladder skills a focus really names, in ladder order. Unknown or not-yet-built names are ignored. */
function focusSkills(spec) {
	const wanted = new Set(currentSkillIds(spec.skills));
	return LADDER.filter((s) => s.built && wanted.has(s.id));
}
/**
* The keys a focus draws from. The chosen skills are the focus; earlier skills come up as review
* (about 30% of questions) unless the focus is "only these"; there is no stretch, so a teacher's
* ×6 never drifts on to ×7. Switched-off tables, and division when it's off, are left out.
*/
function focusPools(spec, opts = {}) {
	const enabled = opts.enabledTables ?? TABLES$2;
	const keysOf = (skill) => activeKeys(skill, enabled).filter((k) => opts.division !== false || !k.startsWith("div:"));
	const chosen = focusSkills(spec);
	if (chosen.length === 0) return {
		focus: [],
		review: [],
		stretch: []
	};
	const focus = [...new Set(chosen.flatMap(keysOf))];
	if (spec.onlyThese) return {
		focus,
		review: [],
		stretch: []
	};
	const mine = new Set(focus);
	return {
		focus,
		review: LADDER.slice(0, LADDER.indexOf(chosen[0])).filter((s) => s.built && (s.inAuto !== false || chosen[0].inAuto === false)).flatMap(keysOf).filter((k) => !mine.has(k)),
		stretch: []
	};
}
/** Which skill pack records a mastery key ("mul:7x8" → "times-tables"), or null if it isn't a ladder key. */
function packIdOfKey(key) {
	if (/^mul:\d+x\d+$/.test(key)) return "times-tables";
	if (/^(rows|turn|share|cut|which):/.test(key)) return "early-facts";
	if (isGeneratedKey(key)) return "generated";
	if (/^eq(miss|swap|both|sub|tf):/.test(key)) return "early-facts";
	if (/^(give|howmany|counton|across):/.test(key)) return "early-facts";
	if (/^(bond10|bond20|dbl|half|tenand|tenless|tenup|tendown|skip\d+(?:o\d+|h)?|part\d+|oddeven|place100|read100|tens100|near10|near100|zoom|place1000|read1000|pvbuild3?|pvread3?|pvzero|pvregroup|pvten|pvhun):/.test(key)) return "early-facts";
	if (key.startsWith("add:")) return "add-sub";
	if (key.startsWith("div:")) return "division";
	return null;
}
/** Every mastery key the built ladder asks, with the pack that keeps its record. */
function ladderKeyPacks() {
	const out = /* @__PURE__ */ new Map();
	for (const skill of LADDER) {
		if (!skill.built) continue;
		for (const key of skill.keys) {
			const pack = packIdOfKey(key);
			if (pack) out.set(key, pack);
		}
	}
	return out;
}
/**
* One skill pack for the whole ladder. It picks the next fact (60% the skill the student is
* on, 30% review, 10% stretch, hard tables a bit likelier in review) and asks whichever pack
* owns that fact for the question, so records stay in the same keys the other games use.
*/
var AutoPack = class {
	random;
	opts;
	id = "auto";
	label = "Auto";
	curriculumTags = [...new Set(LADDER.filter((s) => s.built).flatMap((s) => s.curriculumTags))];
	packs;
	memory = newMemory();
	/** Each pack numbers its own questions, so the ladder numbers them again: a question box tells questions apart by this. */
	asked = 0;
	listeners = /* @__PURE__ */ new Set();
	constructor(saved = [], random = Math.random, now = Date.now, opts = {}) {
		this.random = random;
		this.opts = opts;
		const only = (pack) => saved.filter((s) => pack.owns(s.key));
		const shells = [
			earlyFactsPack(),
			new BandedPack(BANDED_PACKS["add-sub"]),
			new TimesTables(),
			new BandedPack(BANDED_PACKS.division),
			generatedPack()
		];
		this.packs = [
			earlyFactsPack(only(shells[0]), random, now),
			new BandedPack(BANDED_PACKS["add-sub"], only(shells[1]), random, now),
			new TimesTables(only(shells[2]), random, now),
			new BandedPack(BANDED_PACKS.division, only(shells[3]), random, now),
			generatedPack(only(shells[4]), random, now)
		];
		for (const pack of this.packs) pack.onAnswer((a) => this.listeners.forEach((l) => l(a)));
	}
	ownerOf(key) {
		const pack = this.packs.find((p) => p.owns(key));
		if (!pack) throw new Error(`auto: nothing owns "${key}"`);
		return pack;
	}
	onAnswer(listener) {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	}
	stats() {
		return this.packs.flatMap((p) => p.stats());
	}
	/** The pack that keeps the record for a key (so saving can sort answers by pack). */
	static packOf(key) {
		return packIdOfKey(key);
	}
	/** Where the student is on the ladder right now. */
	progress() {
		return ladderProgress(this.stats(), this.opts);
	}
	nextQuestion(ctx = {}) {
		const progress = this.progress();
		const focusSpec = this.opts.focus && focusSkills(this.opts.focus).length ? this.opts.focus : null;
		let pools = focusSpec ? focusPools(focusSpec, this.opts) : autoPools(progress, this.opts);
		if (ctx.stretchOnly) {
			if (!pools.stretch.length) return null;
			pools = {
				focus: pools.stretch,
				review: [],
				stretch: []
			};
		}
		const focus = new Set(pools.focus);
		const hardTable = (key) => {
			const mul = parseFactKey(key);
			if (mul) return HARD_TABLES.includes(mul.a) || HARD_TABLES.includes(mul.b);
			const div = /^div:\d+\/(\d+)$/.exec(key);
			return !!div && HARD_TABLES.includes(Number(div[1]));
		};
		const skillSize = reviewSkillSizes(pools.review, this.opts);
		const weight = (key) => focus.has(key) ? 1 : (hardTable(key) ? HARD_TABLE_WEIGHT : 1) / (skillSize.get(key) ?? 1);
		const byKey = new Map(this.stats().map((s) => [s.key, s]));
		const folded = new Map(foldBondPairs(this.stats()).map((st) => [st.key, st]));
		const checking = !focusSpec && !ctx.onlyFocus && !ctx.stretchOnly ? progress.skills.find((p) => p.passedOver && p.skill.inAuto !== false && checkState(activeKeys(p.skill, this.opts.enabledTables ?? TABLES$2, this.opts.division !== false), folded) === "open") : void 0;
		const unasked = checking ? activeKeys(checking.skill, this.opts.enabledTables ?? TABLES$2, this.opts.division !== false).filter((k) => !folded.get(k)?.attempts) : [];
		const picked = unasked.length && this.random() < .25 ? {
			key: unasked[Math.floor(this.random() * unasked.length)],
			band: "review"
		} : pickFromPools(pools, ctx, byKey, this.memory, this.random, weight);
		if (!picked) return null;
		const pack = this.ownerOf(picked.key);
		let firstTables = -1;
		progress.skills.forEach((p, i) => {
			if (p.skill.tablesStep === 0) firstTables = i;
		});
		const at = focusSpec ? LADDER.indexOf(focusSkills(focusSpec)[0]) : progress.skills.findIndex((p) => p.status === "current");
		const missingFactor = focusSpec && ctx.missingFactor !== void 0 ? ctx.missingFactor : at < 0 || at > firstTables;
		return {
			...pack.questionFor(picked.key, picked.band, {
				...ctx,
				missingFactor
			}),
			id: ++this.asked
		};
	}
	recordAnswer(q, answer, ms) {
		const result = this.ownerOf(q.factKey).recordAnswer(q, answer, ms);
		if (!result.correct) scheduleRepeat(this.memory, q.factKey, this.random);
		return result;
	}
};
//#endregion
export { spokenLabel as $, parseSkip as A, countNumbers as B, isFigure as C, Y78_SLOW_KEYS as D, readShare as E, solveOddEven as F, TOPICS as G, ALL_KEYS as H, solvePart as I, addSubPack as J, makePack as K, solveSkip as L, solveCounting as M, solveEquals as N, EARLY_FACTS as O, solveLine as P, spokenFraction as Q, ALL_COUNT_KEYS as R, bagColourOf as S, readGroups as T, KEYS as U, kindOfCountKey as V, BANDED_PACKS as W, choicesFor$1 as X, BandedPack as Y, show$3 as Z, DAY_NAMES as _, currentPlaceId as a, foldBondPairs as at, moneyLabel as b, ladderKeyPacks as c, readyLevel as ct, GENERATED as d, tableFacts as dt, afterAnswer as et, solveGenerated as f, CAMPAIGN_STEPS as ft, COMPASS_WORDS as g, quickMsForPack as gt, COIN_VALUES as h, UNTIMED_PACK_IDS as ht, activeKeys as i, wrongNote as it, solveArray as j, earlyFactsPack as k, ladderProgress as l, factKey as lt, ARROWS as m, TABLES$2 as mt, FORMER_SKILLS as n, newStats as nt, currentSkillIds as o, isBondPairKey as ot, Y6_SLOW_KEYS as p, LONGEST_ANSWER_MS as pt, TimesTables as q, LADDER as r, nzDay as rt, focusSkills as s, STEP_SECURE_SHARE as st, AutoPack as t, mastery as tt, packIdOfKey as u, parseFactKey as ut, GROUP_PAIRS as v, PATTERN_SETS as w, BAG_SHAPES as x, MIRRORS as y, COUNT_KEYS as z };
