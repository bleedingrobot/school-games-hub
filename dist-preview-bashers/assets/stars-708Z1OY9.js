var showdownOn = () => true;
//#endregion
//#region shared/classlive/stars.ts
var ARMS = [
	"turn",
	"divide",
	"double",
	"halve",
	"tens",
	"near",
	"wild"
];
/** Stars an arm needs before it counts as lit (the turn-around arm only has one fact to find). */
var ARM_GOAL = {
	turn: 1,
	divide: 3,
	double: 3,
	halve: 3,
	tens: 3,
	near: 3,
	wild: 3
};
var ARM_NAMES = {
	turn: "Turn around",
	divide: "Divide",
	double: "Double",
	halve: "Halve",
	tens: "Tens",
	near: "Near facts",
	wild: "Wild links"
};
/** 420 → "4.2", 4200 → "42". */
function show(h) {
	const sign = h < 0 ? "-" : "";
	const v = Math.abs(h);
	const whole = Math.floor(v / 100);
	const frac = v % 100;
	if (!frac) return `${sign}${whole}`;
	return `${sign}${whole}.${String(frac).padStart(2, "0").replace(/0$/, "")}`;
}
var factText = (f) => `${show(f.a)} ${f.op === "-" ? "−" : f.op} ${show(f.b)} = ${show(f.c)}`;
var NUM = "(\\d{1,6}(?:\\.\\d{1,2})?)";
var OPS = "([+\\-−–×xX*÷/:])";
var LEFT = new RegExp(`^${NUM}${OPS}${NUM}=${NUM}$`);
var RIGHT = new RegExp(`^${NUM}=${NUM}${OPS}${NUM}$`);
var hundredths = (s) => {
	const [w, f = ""] = s.split(".");
	return Number(w) * 100 + Number((f + "00").slice(0, 2));
};
var opOf = (s) => s === "+" ? "+" : "-−–".includes(s) ? "-" : "×xX*".includes(s) ? "×" : "÷";
/** A typed fact ("12 × 7 = 84", "84 = 12x7", "4.2÷0.6=7"), or null if it can't be read. */
function readFact(text) {
	if (typeof text !== "string" || text.length > 40) return null;
	const s = text.replace(/\s+/g, "");
	let m = LEFT.exec(s);
	let fact = null;
	if (m) fact = {
		a: hundredths(m[1]),
		op: opOf(m[2]),
		b: hundredths(m[3]),
		c: hundredths(m[4])
	};
	else if (m = RIGHT.exec(s)) fact = {
		a: hundredths(m[2]),
		op: opOf(m[3]),
		b: hundredths(m[4]),
		c: hundredths(m[1])
	};
	if (!fact) return null;
	if ([
		fact.a,
		fact.b,
		fact.c
	].some((n) => n > 1e7)) return null;
	return fact;
}
/** Is it true? (exact, in hundredths) */
function isTrue(f) {
	if (f.op === "+") return f.a + f.b === f.c;
	if (f.op === "-") return f.a - f.b === f.c;
	if (f.op === "×") return f.a * f.b === f.c * 100;
	return f.b !== 0 && f.a * 100 === f.c * f.b;
}
/** The same fact written another way gets the same key (6 + 7 and 7 + 6; 12 × 7 and 7 × 12). */
function factKey(f) {
	if (f.op === "+" || f.op === "×") return `${f.op}${Math.min(f.a, f.b)},${Math.max(f.a, f.b)}`;
	return `${f.op}${f.a},${f.b}`;
}
/** A ratio n / 100x as 2^i × 10^j, if it is one (i from -2 to 3, j from -3 to 3). */
function ratioOf(h, whole) {
	for (let ten = -3; ten <= 3; ten++) for (let two = -2; two <= 3; two++) {
		const num = 2 ** Math.max(0, two) * 10 ** Math.max(0, ten);
		if (h * (2 ** Math.max(0, -two) * 10 ** Math.max(0, -ten)) === 100 * whole * num) return {
			two,
			ten
		};
	}
	return null;
}
var times = (r) => {
	const parts = [];
	if (r.ten > 0) parts.push(`× ${10 ** r.ten}`);
	if (r.ten < 0) parts.push(`÷ ${10 ** -r.ten}`);
	if (r.two === 1) parts.push("double");
	if (r.two === 2) parts.push("double twice");
	if (r.two === 3) parts.push("double three times");
	if (r.two === -1) parts.push("half");
	if (r.two === -2) parts.push("half of half");
	return parts.join(", then ");
};
/** How a true multiplication u × v = w links to the anchor, if it does. */
function multiplyLink(u, v, w, k) {
	const pairs = k.x === k.y ? [[k.x, k.y]] : [[k.x, k.y], [k.y, k.x]];
	for (const [px, py] of pairs) if (u === px * 100 && v === py * 100) return px === k.x ? "same" : {
		arm: "turn",
		how: `Turn it around: ${px} × ${py} is the same as ${k.x} × ${k.y}.`
	};
	let best = null;
	for (const [px, py] of pairs) {
		const r1 = ratioOf(u, px);
		const r2 = ratioOf(v, py);
		if (r1 && r2 && !(r1.two === 0 && r1.ten === 0 && r2.two === 0 && r2.ten === 0)) {
			const steps = [r1, r2].map((r, i) => r.two || r.ten ? `${i ? py : px} → ${show(i ? v : u)} is ${times(r)}` : "").filter(Boolean);
			const total = {
				two: r1.two + r2.two,
				ten: r1.ten + r2.ten
			};
			const sameAnswer = total.two === 0 && total.ten === 0;
			const after = sameAnswer ? `so the answer stays ${show(w)}.` : `so ${k.p} → ${show(w)}.`;
			let arm;
			if (r1.ten || r2.ten) arm = "tens";
			else if (r1.two >= 0 && r2.two >= 0) arm = "double";
			else arm = "halve";
			const how = sameAnswer && (r1.two || r2.two) && !(r1.ten || r2.ten) ? `Double one, halve the other: ${steps.join(" and ")}, ${after}` : `${steps.join(" and ")}, ${after}`;
			best = {
				arm,
				how: how.charAt(0).toUpperCase() + how.slice(1)
			};
			break;
		}
		for (const [same, other, sv, ov] of [[
			px,
			py,
			u,
			v
		], [
			py,
			px,
			v,
			u
		]]) {
			if (sv !== same * 100 || ov % 100) continue;
			const d = ov / 100 - other;
			if (d !== 0 && Math.abs(d) <= 2) {
				const groups = Math.abs(d) === 1 ? "one group" : "two groups";
				const more = d > 0 ? "more" : "fewer";
				return {
					arm: "near",
					how: `${same} × ${ov / 100} is ${groups} of ${same} ${more}: ${k.p} ${d > 0 ? "+" : "−"} ${same * Math.abs(d)} = ${show(w)}.`
				};
			}
		}
	}
	return best;
}
/** Multiples of the answer that count as "using" it for a wild link (×1, ×2, ×4, ÷2, ×10, ×100, ÷10). */
var usesAnswer = (h, p) => [
	1,
	2,
	4,
	.5,
	10,
	100,
	.1
].some((m) => Math.abs(h - p * 100 * m) < 1e-6);
/** How a true fact links to the anchor: its arm and "how we know", 'same' for the anchor itself, or null for no link. */
function linkOf(f, k) {
	const P = k.p * 100;
	if (f.op === "×") {
		const m = multiplyLink(f.a, f.b, f.c, k);
		if (m) return m;
	}
	if (f.op === "÷") {
		const m = multiplyLink(f.b, f.c, f.a, k) ?? multiplyLink(f.c, f.b, f.a, k);
		if (m === "same" || m && m.arm === "turn") return {
			arm: "divide",
			how: `Division undoes it: ${show(f.b)} × ${show(f.c)} = ${show(f.a)}, so ${show(f.a)} ÷ ${show(f.b)} = ${show(f.c)}.`
		};
		if (m) return {
			arm: "divide",
			how: `${show(f.b)} × ${show(f.c)} = ${show(f.a)} (${m.how.charAt(0).toLowerCase()}${m.how.slice(1)}) So ${show(f.a)} ÷ ${show(f.b)} = ${show(f.c)}.`
		};
	}
	if (f.op === "+" || f.op === "-") {
		const factors = [k.x * 100, k.y * 100];
		if (f.op === "+" && f.a === P && f.b === P) return {
			arm: "double",
			how: `${k.p} + ${k.p} is double ${k.p}: ${k.x} × ${k.y * 2} = ${show(f.c)}.`
		};
		if (f.op === "+" && (f.a === P && factors.includes(f.b) || f.b === P && factors.includes(f.a))) {
			const g = f.a === P ? f.b : f.a;
			return {
				arm: "near",
				how: `Add one more group of ${show(g)}: ${k.p} + ${show(g)} = ${show(f.c)}.`
			};
		}
		if (f.op === "-" && f.a === P && factors.includes(f.b)) return {
			arm: "near",
			how: `Take one group of ${show(f.b)} away: ${k.p} − ${show(f.b)} = ${show(f.c)}.`
		};
	}
	if (!(f.a === 0 || f.b === 0 || (f.op === "×" || f.op === "÷") && (f.a === 100 || f.b === 100)) && [
		f.a,
		f.b,
		f.c
	].some((h) => usesAnswer(h, k.p))) return {
		arm: "wild",
		how: `Another way to reach ${[
			f.a,
			f.b,
			f.c
		].some((h) => h === P) ? k.p : show([
			f.a,
			f.b,
			f.c
		].find((h) => usesAnswer(h, k.p)))}.`
	};
	return null;
}
/**
* The arm lagging well behind the rest (for a gentle hint on how to find its facts), or null. Works from the counts
* alone, so the pupils' screens (RoomView arms) and the projector agree. An arm lags when it is not lit and its share of
* its goal is at least 0.45 below the average of the other arms (each capped at lit).
*/
function laggingArm(arms, total) {
	if (total < 6) return null;
	const share = (a) => Math.min(1, arms[a] / ARM_GOAL[a]);
	let worst = null;
	for (const arm of ARMS) {
		if (share(arm) >= 1) continue;
		if (worst === null || share(arm) < share(worst)) worst = arm;
	}
	if (worst === null) return null;
	const others = ARMS.filter((a) => a !== worst);
	return others.reduce((n, a) => n + share(a), 0) / others.length - share(worst) >= .45 ? worst : null;
}
//#endregion
export { factText as a, linkOf as c, showdownOn as d, factKey as i, readFact as l, ARM_GOAL as n, isTrue as o, ARM_NAMES as r, laggingArm as s, ARMS as t, show as u };
