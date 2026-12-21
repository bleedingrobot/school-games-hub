import { i as SUPABASE_URL, r as SUPABASE_PUBLISHABLE_KEY, t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region shared/bond-match/exact.ts
var gcd = (a, b) => b === 0 ? Math.abs(a) : gcd(b, a % b);
function exact(n, d = 1) {
	const g = gcd(n, d) || 1;
	return {
		n: n / g,
		d: d / g
	};
}
var addExact = (a, b) => exact(a.n * b.d + b.n * a.d, a.d * b.d);
var sameExact = (a, b) => a.n === b.n && a.d === b.d;
function sideValue(side) {
	if (side.kind === "whole") return exact(side.n);
	if (side.kind === "decimal") return exact(side.units, 10 ** side.places);
	return exact(side.num, side.den);
}
var formatUnits = (units, places) => {
	if (places === 0) return String(units);
	const scale = 10 ** places;
	return `${Math.floor(units / scale)}.${String(units % scale).padStart(places, "0")}`;
};
/** How a side is written: "7", "0.30", "3/8". */
function sideText(side) {
	if (side.kind === "whole") return String(side.n);
	if (side.kind === "decimal") return formatUnits(side.units, side.places);
	return `${side.num}/${side.den}`;
}
/** The sum of some sides written exactly: "1.0", "0.75", "100", "9/8". Never has floating point noise. */
function sumText(sides) {
	const sum = sides.map(sideValue).reduce(addExact, exact(0));
	if (sides.some((s) => s.kind === "fraction")) return sum.d === 1 ? String(sum.n) : `${sum.n}/${sum.d}`;
	const places = Math.max(0, ...sides.map((s) => s.kind === "decimal" ? s.places : 0));
	return formatUnits(sum.n * 10 ** places / sum.d, places);
}
//#endregion
//#region shared/bond-match/bonds.ts
/**
* The bond sets: what a player can choose to practise. A bond set is data, so a new bond is one
* entry in BOND_SETS. A pair is two sides that add up to the target; each side can be a whole
* number, a decimal or a fraction, so the "mixed forms" shelf (1/4 with 0.75) fits the same shape.
*/
var range = (from, to, step = 1) => {
	const out = [];
	for (let n = from; n <= to; n += step) out.push(n);
	return out;
};
var whole = (n) => ({
	kind: "whole",
	n
});
var decimal = (units, places) => ({
	kind: "decimal",
	units,
	places
});
var fraction = (num, den) => ({
	kind: "fraction",
	num,
	den
});
/** Whole numbers a + (total - a), for a = from, from + step, ... up to half of the total. */
function wholeSet(id, label, total, from, step) {
	return {
		id,
		label,
		shelf: "whole",
		target: exact(total),
		pairs: range(from, total / 2, step).map((a) => [whole(a), whole(total - a)])
	};
}
/** Decimals with a fixed number of places: `totalUnits` is the target in units of 10^-places. */
function decimalSet(id, label, places, totalUnits) {
	return {
		id,
		label,
		shelf: "decimal",
		target: exact(totalUnits, 10 ** places),
		pairs: range(1, totalUnits / 2).map((a) => [decimal(a, places), decimal(totalUnits - a, places)])
	};
}
/** Fractions that make 1 whole, all over the same denominator. */
function fractionSet(id, label, den) {
	return {
		id,
		label,
		shelf: "fraction",
		target: exact(1),
		pairs: range(1, Math.floor(den / 2)).map((a) => [fraction(a, den), fraction(den - a, den)])
	};
}
var BOND_SETS = [
	wholeSet("whole-10", "To 10", 10, 1, 1),
	wholeSet("whole-20", "To 20", 20, 1, 1),
	wholeSet("whole-100-tens", "To 100 (tens)", 100, 10, 10),
	wholeSet("whole-100-any", "To 100 (any)", 100, 1, 1),
	wholeSet("whole-1000-hundreds", "To 1000 (hundreds)", 1e3, 100, 100),
	wholeSet("whole-1000-tens", "To 1000 (tens)", 1e3, 10, 10),
	decimalSet("decimal-1-tenths", "To 1 (tenths)", 1, 10),
	decimalSet("decimal-1-hundredths", "To 1 (hundredths)", 2, 100),
	decimalSet("decimal-10-tenths", "To 10 (tenths)", 1, 100),
	fractionSet("fraction-halves", "Halves", 2),
	fractionSet("fraction-thirds", "Thirds", 3),
	fractionSet("fraction-quarters", "Quarters", 4),
	fractionSet("fraction-fifths", "Fifths", 5),
	fractionSet("fraction-sixths", "Sixths", 6),
	fractionSet("fraction-eighths", "Eighths", 8),
	fractionSet("fraction-tenths", "Tenths", 10)
];
//#endregion
//#region src/data/bondMatch.ts
/**
* Bond Match's saving and loading.
*
* A finished game goes into a queue kept in this browser (one per student), and the queue is sent
* to the bond-match server function straight away and again later if it can't be: when the game
* opens, and after the next finished game. A dropped Wi-Fi connection just means it goes later.
* Sending a game twice is safe: each has its own run id, and the server keeps it once.
*
* Bond Match never writes to a student's fact records: only the game, its bests, stars and points.
*/
var queueKey = (player) => `sgh-bond-match-queue:${player}`;
function read(key) {
	try {
		const text = localStorage.getItem(key);
		return text ? JSON.parse(text) : null;
	} catch {
		return null;
	}
}
function write(key, value) {
	try {
		if (value === null) localStorage.removeItem(key);
		else localStorage.setItem(key, JSON.stringify(value));
	} catch {}
}
/** Kept in memory as well, in case storage is blocked. */
var memoryQueues = /* @__PURE__ */ new Map();
function queuedGames(player) {
	return memoryQueues.get(player) ?? read(queueKey(player)) ?? [];
}
function setQueue(player, items) {
	memoryQueues.set(player, items);
	write(queueKey(player), items.length ? items : null);
}
function enqueue(player, item) {
	const items = queuedGames(player);
	if (items.some((i) => i.runId === item.runId)) return;
	setQueue(player, [...items, item].slice(-100));
}
/** One send at a time, so two saves can't race each other. */
var chain = Promise.resolve();
/**
* Sends the queue. Games the server has dealt with leave it; the rest wait for next time.
* Never throws. Says what the server answered for each game it dealt with.
*/
function flushGames(player, keepalive = false) {
	const next = chain.then(() => sendQueue(player, keepalive));
	chain = next.catch(() => void 0);
	return next;
}
async function sendQueue(player, keepalive) {
	const answers = /* @__PURE__ */ new Map();
	try {
		for (;;) {
			const items = queuedGames(player);
			if (items.length === 0) return answers;
			const { data } = await supabase.auth.getSession();
			const token = data.session?.access_token;
			if (!token) return answers;
			const batch = items.slice(0, 20);
			const response = await fetch(`${SUPABASE_URL}/functions/v1/bond-match`, {
				method: "POST",
				keepalive,
				headers: {
					Authorization: `Bearer ${token}`,
					apikey: SUPABASE_PUBLISHABLE_KEY,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({ items: batch })
			});
			if (!response.ok) return answers;
			const body = await response.json();
			const handled = Math.max(0, Math.min(batch.length, body.handled ?? 0));
			if (handled === 0) return answers;
			batch.slice(0, handled).forEach((item, i) => body.results[i] && answers.set(item.runId, body.results[i]));
			const gone = new Set(batch.slice(0, handled).map((i) => i.runId));
			setQueue(player, queuedGames(player).filter((i) => !gone.has(i.runId)));
			if (handled < batch.length) return answers;
		}
	} catch {
		return answers;
	}
}
function makeSaver(player) {
	return {
		async save(item) {
			enqueue(player, item);
			return (await flushGames(player)).get(item.runId) ?? null;
		},
		async loadBests() {
			await flushGames(player);
			try {
				const { data, error } = await supabase.rpc("my_bond_match");
				if (error || !data) return null;
				return data.bests;
			} catch {
				return null;
			}
		}
	};
}
async function fetchStudentBondMatch(student) {
	const { data, error } = await supabase.rpc("teacher_bond_match_student", { student });
	if (error || !data) throw new Error("We couldn’t load their Bond Match.");
	return data;
}
/** Is Bond Match switched on for this class (or, with no class given, for the signed-in person's own)? */
async function fetchBondMatchEnabled(classId) {
	const data = await readSettings(["bond_match_enabled"], classId);
	if (!data) throw new FriendlyError("We couldn’t load the Bond Match setting.");
	return data.bond_match_enabled === true;
}
async function saveBondMatchEnabled(enabled, classId) {
	const { error } = await supabase.rpc("teacher_set_bond_match", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (!error) return;
	if ((error.code === "22023" || error.code === "42501") && error.message) throw new FriendlyError(error.message);
	throw new FriendlyError("We couldn’t save the Bond Match setting.");
}
//#endregion
export { BOND_SETS as a, sideText as c, saveBondMatchEnabled as i, sideValue as l, fetchStudentBondMatch as n, addExact as o, makeSaver as r, sameExact as s, fetchBondMatchEnabled as t, sumText as u };
