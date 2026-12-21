import { n as __exportAll } from "./rolldown-runtime-Bk_YeHJf.js";
//#region shared/marble/maths.ts
var maths_exports = /* @__PURE__ */ __exportAll({
	QUESTION_TARGET: () => 10,
	doorsFromMask: () => doorsFromMask,
	gateLayout: () => gateLayout,
	gemLayout: () => gemLayout,
	openDoors: () => openDoors,
	plainSetup: () => plainSetup,
	publicQuestion: () => publicQuestion,
	rightGems: () => rightGems,
	runSetup: () => runSetup,
	seededRandom: () => seededRandom,
	slotPlan: () => slotPlan
});
function slotPlan(course) {
	const gates = course.gates.length;
	const pits = course.pitCount;
	const trails = course.gems.length;
	const rescues = Math.max(2, 10 - gates - pits - trails);
	return {
		gates,
		pits,
		trails,
		rescues,
		pitStart: gates,
		gemStart: gates + pits,
		rescueStart: gates + pits + trails,
		total: gates + pits + trails + rescues
	};
}
function publicQuestion(q, slot) {
	return {
		slot,
		parts: q.parts,
		spoken: q.spoken,
		...q.choices ? { choices: q.choices } : {},
		...q.choiceLabels ? { choiceLabels: q.choiceLabels } : {},
		...q.input ? { input: q.input } : {},
		...q.maxLength ? { maxLength: q.maxLength } : {}
	};
}
function hashSeed(text) {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}
/** A small seeded random number generator. The same text always gives the same numbers. */
function seededRandom(text) {
	let a = hashSeed(text);
	return () => {
		a = a + 1831565813 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function shuffled(items, random) {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}
var DELTAS = [
	1,
	-1,
	2,
	-2,
	10,
	-10,
	3,
	-3,
	5,
	-5,
	20,
	-20,
	100,
	-100
];
/** How many digits a number has after the point (a decimal question's answer, like 0.45). */
function decimalPlaces(n) {
	const text = String(n);
	const dot = text.indexOf(".");
	return dot < 0 ? 0 : text.length - dot - 1;
}
/** Wrong answers a student could believe: the right answer nudged by a little, never below zero, never the same. */
function nearMisses(answer, random) {
	const places = decimalPlaces(answer);
	const step = places > 0 ? 10 ** -places : 1;
	const out = [];
	for (const d of shuffled(DELTAS.slice(0, 6), random).concat(DELTAS.slice(6))) {
		const v = Number((answer + d * step).toFixed(places));
		if (v >= 0 && v !== answer && !out.includes(v)) out.push(v);
	}
	return out;
}
/** What each of `k` signs (tunnels or gems) shows: the right answer in place `right`, the others wrong. */
function choicesFor(q, k, right, random) {
	const labelOf = /* @__PURE__ */ new Map();
	const options = q.choices && q.choices.length >= k ? q.choices : null;
	options?.forEach((value, i) => labelOf.set(value, q.choiceLabels?.[i] ?? String(value)));
	const wrongs = options ? shuffled(options.filter((v) => v !== q.answer), random) : nearMisses(q.answer, random);
	const values = [];
	let w = 0;
	for (let t = 0; t < k; t++) values.push(t === right ? q.answer : wrongs[w++]);
	return {
		labels: values.map((v) => labelOf.get(v) ?? String(v)),
		values
	};
}
/**
* How each gate of a course looks for a run. `questions` is the run's question list, or null with maths off (arrows).
* Everything comes from the seed and the list, so it can be made again whenever it is needed.
*/
function gateLayout(course, seed, questions) {
	return course.gates.map((gate, g) => {
		const k = gate.tunnels.length;
		const random = seededRandom(`${seed}:gate:${g}`);
		const right = Math.floor(random() * k);
		const q = questions?.[g];
		if (!q) return {
			gate: g,
			slot: g,
			right,
			labels: null,
			values: null
		};
		const { labels, values } = choicesFor(q, k, right, random);
		return {
			gate: g,
			slot: g,
			right,
			labels,
			values
		};
	});
}
/** How each number-gem trail looks for a run. With maths off there are no gems. */
function gemLayout(course, seed, questions) {
	if (!questions) return [];
	const plan = slotPlan(course);
	return course.gems.map((trail, t) => {
		const q = questions[plan.gemStart + t];
		return {
			trail: t,
			slot: plan.gemStart + t,
			groups: trail.groups.map((group, g) => {
				const random = seededRandom(`${seed}:gem:${t}:${g}`);
				const right = Math.floor(random() * group.spots.length);
				return {
					right,
					labels: q ? choicesFor(q, group.spots.length, right, random).labels : []
				};
			})
		};
	});
}
/** The numbers (in `course.gemList`) of the right gems. */
function rightGems(course, layout) {
	const out = [];
	for (const t of layout) t.groups.forEach((g, gi) => {
		const id = course.gemList.findIndex((s) => s.trail === t.trail && s.group === gi && s.spot === g.right);
		if (id >= 0) out.push(id);
	});
	return out.sort((a, b) => a - b);
}
/** The shortcut doors (0 = A) that are open for a run. */
function openDoors(course, layout) {
	return layout.map((l) => course.gates[l.gate].tunnels[l.right].door).sort((a, b) => a - b);
}
/** Reads a mask back as a list of numbers. Doors use 8 bits, gems 16. */
function doorsFromMask(mask, bits = 8) {
	const out = [];
	for (let d = 0; d < bits; d++) if (mask & 1 << d) out.push(d);
	return out;
}
/** The setup for a run. `questions` is the run's list (maths on) or null (maths off: arrows). */
function runSetup(course, seed, questions, rescue) {
	const layout = gateLayout(course, seed, questions);
	const gems = gemLayout(course, seed, questions);
	const plan = slotPlan(course);
	const pub = (slot) => publicQuestion(questions[slot], slot);
	return {
		maths: questions !== null,
		rescue: questions !== null && rescue,
		doors: openDoors(course, layout),
		gates: layout.map((l) => ({
			slot: l.slot,
			labels: l.labels,
			arrow: questions ? null : l.right,
			question: questions ? pub(l.slot) : null
		})),
		pits: questions ? Array.from({ length: plan.pits }, (_, i) => pub(plan.pitStart + i)) : [],
		rescues: questions && rescue ? Array.from({ length: plan.rescues }, (_, i) => pub(plan.rescueStart + i)) : [],
		gems: gems.map((t) => ({
			slot: t.slot,
			question: pub(t.slot),
			groups: t.groups.map((g) => ({ labels: g.labels }))
		})),
		rightGems: rightGems(course, gems)
	};
}
/** A run with no maths and no server (offline, or two players on one keyboard): arrows, with the open doors chosen from a local seed. */
function plainSetup(course, random = Math.random) {
	return runSetup(course, `local-${Math.floor(random() * 1e9)}`, null, false);
}
//#endregion
export { maths_exports as n, plainSetup as r, doorsFromMask as t };
