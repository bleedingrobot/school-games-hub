import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { Bn as WILD_ICONS, Fn as BOT_NAMES, Gn as shout, Hn as botLine, In as CHAOS_ICONS, Ln as CHAOS_NAMES, Rn as POWERS, Un as chaosLine, Vn as WILD_NAMES, Wn as powerInfo, zn as TEXT } from "./registry-CrLE76EO.js";
import { n as TurnPhoneCard } from "./PhoneKit-D21PSKR1.js";
import { c as savePowerClashGame, n as fetchPowerClashSeed, o as saveAbandonedGame } from "./botGames-D8xilbyv.js";
import { n as useSearchParams } from "./lib-BpAMa-ZI.js";
import { a as KeyBadge, o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { r as randomFromSeed } from "./random-CLhr3UEc.js";
import { t as BotLevelPicker } from "./BotLevelPicker-DxhNtYPR.js";
//#region shared/power-clash/engine.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var POWER_IDS = [
	"body-swap",
	"freeze-ray",
	"board-wipe",
	"force-field",
	"portal-chaos",
	"wild-card",
	"time-heist"
];
/**
* The dice used when nobody passes any: always the middle choice. Only for a bot looking ahead
* (it can't know how the dice will fall) and for tests. A real game always passes its own.
*/
var FIXED_RANDOM = () => .5;
var LINES = [
	[
		0,
		1,
		2
	],
	[
		3,
		4,
		5
	],
	[
		6,
		7,
		8
	],
	[
		0,
		3,
		6
	],
	[
		1,
		4,
		7
	],
	[
		2,
		5,
		8
	],
	[
		0,
		4,
		8
	],
	[
		2,
		4,
		6
	]
];
var other = (p) => p === "X" ? "O" : "X";
function winningLine(board, player) {
	return LINES.find((line) => line.every((i) => board[i] === player)) ?? null;
}
function validLoadout(powers) {
	return powers.length === 3 && new Set(powers).size === 3 && powers.every((p) => POWER_IDS.includes(p));
}
var pickFrom = (random, list) => list[Math.min(list.length - 1, Math.floor(random() * list.length))];
/** How things stand right now, for Time Heist to come back to. */
function snapshot(state, heist = false) {
	return {
		board: state.board.slice(),
		frozen: state.frozen.map((f) => ({ ...f })),
		shields: state.shields.map((s) => ({ ...s })),
		used: {
			X: [...state.used.X],
			O: [...state.used.O]
		},
		heist
	};
}
function newRound(loadout, starter, chaos = false) {
	if (!validLoadout(loadout.X) || !validLoadout(loadout.O)) throw new Error("Each player needs three different powers");
	const base = {
		board: Array(9).fill(null),
		frozen: [],
		shields: [],
		used: {
			X: [],
			O: []
		}
	};
	return {
		...base,
		active: starter,
		status: "active",
		loadout: {
			X: [...loadout.X],
			O: [...loadout.O]
		},
		powerThisTurn: null,
		placesLeft: 1,
		line: null,
		chaos,
		turns: 0,
		turnStart: snapshot(base),
		rewind: null
	};
}
/** Squares the active player may place on right now. */
function placeableSquares(state) {
	if (state.status !== "active") return [];
	const blocked = new Set(state.frozen.filter((f) => f.blockedFor === state.active).map((f) => f.square));
	return state.board.flatMap((c, i) => c === null && !blocked.has(i) ? [i] : []);
}
function hasPower(state, player, power) {
	return state.loadout[player].includes(power) && !state.used[player].includes(power);
}
var shieldedSquares = (state) => new Set(state.shields.map((s) => s.square));
/** Squares holding a symbol (of `who`, or anyone) that no Force Field protects. */
function unprotected(state, who) {
	const shielded = shieldedSquares(state);
	return state.board.flatMap((c, i) => c !== null && (who === void 0 || c === who) && !shielded.has(i) ? [i] : []);
}
/** Would this board give `me`'s opponent a line and not `me`? The dice never allow that. */
var handsOverWin = (board, me) => winningLine(board, other(me)) !== null && winningLine(board, me) === null;
/**
* Every way the portals can throw the symbols on `a` and `b`: the first goes to `to[0]`, the
* second to `to[1]`, two different squares among a, b and the empty squares that aren't
* frozen. The board always ends up different, and the other player never gets a line from it.
*/
function portalOutcomes(state, a, b, limit = Infinity) {
	const me = state.active;
	const frozen = new Set(state.frozen.map((f) => f.square));
	const pool = [
		a,
		b,
		...state.board.flatMap((c, i) => c === null && !frozen.has(i) ? [i] : [])
	].sort((x, y) => x - y);
	const same = state.board[a] === state.board[b];
	const out = [];
	for (const d1 of pool) for (const d2 of pool) {
		if (d1 === d2 || d1 === a && d2 === b || same && d1 === b && d2 === a) continue;
		const board = state.board.slice();
		board[a] = null;
		board[b] = null;
		board[d1] = state.board[a];
		board[d2] = state.board[b];
		if (handsOverWin(board, me)) continue;
		out.push([d1, d2]);
		if (out.length >= limit) return out;
	}
	return out;
}
var WILD_EFFECTS = [
	"bonus",
	"freeze",
	"swap",
	"remove"
];
var swapped = (board, a, b) => {
	const next = board.slice();
	next[a] = board[b];
	next[b] = board[a];
	return next;
};
/** Everything the Wild Card could do right now: only legal targets, never touching protection, never handing over a win. */
function wildOutcomes(state) {
	const me = state.active;
	const they = other(me);
	const out = [];
	if (placeableSquares(state).length >= 2) out.push({ effect: "bonus" });
	const frozenForThem = new Set(state.frozen.filter((f) => f.blockedFor === they).map((f) => f.square));
	state.board.forEach((c, i) => {
		if (c === null && !frozenForThem.has(i)) out.push({
			effect: "freeze",
			square: i
		});
	});
	for (const a of unprotected(state, me)) for (const b of unprotected(state, they)) if (!handsOverWin(swapped(state.board, a, b), me)) out.push({
		effect: "swap",
		squares: [a, b]
	});
	for (const i of unprotected(state)) out.push({
		effect: "remove",
		square: i
	});
	return out;
}
var CHAOS_KINDS = [
	"earthquake",
	"frost-wave",
	"meteor",
	"lucky-star",
	"recharge"
];
/** The surprises that could happen now, for the player about to move. None of them can make a line. */
function chaosOutcomes(state) {
	const next = state.active;
	const out = [];
	const x = unprotected(state, "X");
	const o = unprotected(state, "O");
	for (const a of x) for (const b of o) {
		const board = swapped(state.board, a, b);
		if (!winningLine(board, "X") && !winningLine(board, "O")) out.push({
			event: "earthquake",
			squares: [a, b]
		});
	}
	const placeable = placeableSquares(state);
	const frozen = new Set(state.frozen.map((f) => f.square));
	if (placeable.length >= 3) {
		for (const i of placeable) if (!frozen.has(i)) out.push({
			event: "frost-wave",
			squares: [i]
		});
	}
	for (const i of unprotected(state)) out.push({
		event: "meteor",
		squares: [i]
	});
	if (placeable.length >= 2) out.push({
		event: "lucky-star",
		squares: []
	});
	for (const power of state.used[next]) out.push({
		event: "recharge",
		squares: [],
		power
	});
	return out;
}
/** The surprise after a finished go. `state.active` is already the player about to move. */
function chaosEvent(state, events, random) {
	const options = chaosOutcomes(state);
	const kinds = CHAOS_KINDS.filter((k) => options.some((o) => o.event === k));
	if (kinds.length === 0) return state;
	const kind = pickFrom(random, kinds);
	const chosen = pickFrom(random, options.filter((o) => o.event === kind));
	const affects = state.active;
	let next = state;
	switch (chosen.event) {
		case "earthquake":
			next = {
				...state,
				board: swapped(state.board, chosen.squares[0], chosen.squares[1])
			};
			break;
		case "frost-wave":
			next = {
				...state,
				frozen: [...state.frozen, {
					square: chosen.squares[0],
					blockedFor: affects
				}]
			};
			break;
		case "meteor": {
			const board = state.board.slice();
			board[chosen.squares[0]] = null;
			next = {
				...state,
				board
			};
			break;
		}
		case "lucky-star":
			next = {
				...state,
				placesLeft: 2
			};
			break;
		case "recharge": next = {
			...state,
			used: {
				...state.used,
				[affects]: state.used[affects].filter((p) => p !== chosen.power)
			}
		};
	}
	events.push({
		kind: "chaos",
		event: chosen.event,
		affects,
		squares: [...chosen.squares],
		...chosen.event === "recharge" ? { power: chosen.power } : {}
	});
	return next;
}
/** Squares the active player can pick for the next target of a power. [] = none. */
function targetChoices(state, power, picked) {
	const me = state.active;
	const they = other(me);
	const all = state.board.map((_, i) => i);
	switch (power) {
		case "wild-card":
		case "time-heist": return [];
		case "body-swap":
			if (picked.length === 0) return unprotected(state, me);
			if (picked.length === 1) return unprotected(state, they);
			return [];
		case "freeze-ray": return picked.length === 0 ? all.filter((i) => state.board[i] === null) : [];
		case "board-wipe": return picked.length === 0 ? unprotected(state) : [];
		case "force-field": return picked.length === 0 ? unprotected(state, me) : [];
		case "portal-chaos":
			if (picked.length === 0) return unprotected(state).filter((a) => unprotected(state).some((b) => b !== a && portalOutcomes(state, a, b, 1).length > 0));
			if (picked.length === 1) return unprotected(state).filter((b) => b !== picked[0] && portalOutcomes(state, picked[0], b, 1).length > 0);
			return [];
	}
}
function targetsNeeded(power) {
	switch (power) {
		case "body-swap":
		case "portal-chaos": return 2;
		case "wild-card":
		case "time-heist": return 0;
		default: return 1;
	}
}
var sameStuff = (a, b) => {
	const key = (s) => JSON.stringify([
		s.board,
		[...s.frozen].sort((p, q) => p.square - q.square),
		[...s.shields].sort((p, q) => p.square - q.square),
		s.used
	]);
	return key(a) === key(b);
};
/** Why the active player can't play this power right now, or null if they can. */
function powerBlockedReason(state, power) {
	if (state.status !== "active") return "The round is over";
	if (!hasPower(state, state.active, power)) return "You have already used this power";
	if (state.powerThisTurn) return "One power per turn";
	switch (power) {
		case "body-swap": return targetChoices(state, power, []).length > 0 && targetChoices(state, power, [0]).length > 0 ? null : state.shields.length > 0 ? "Needs one X and one O that aren’t protected" : "Needs one X and one O on the board";
		case "freeze-ray": return targetChoices(state, power, []).length > 0 ? null : "Needs an empty square";
		case "board-wipe": return targetChoices(state, power, []).length > 0 ? null : state.shields.length > 0 ? "Needs a symbol that isn’t protected" : "Needs a symbol on the board";
		case "force-field": return targetChoices(state, power, []).length > 0 ? null : "Needs one of your symbols that isn’t protected";
		case "portal-chaos": return targetChoices(state, power, []).length > 0 ? null : "Needs two symbols that aren’t protected";
		case "wild-card": return wildOutcomes(state).length > 0 ? null : "Nothing wild can happen right now";
		case "time-heist":
			if (!state.rewind) return "Nobody has finished a go yet";
			if (state.rewind.heist) return "A Time Heist can’t be undone";
			if (sameStuff(state.rewind, snapshot(state))) return "Their last go changed nothing";
			return null;
	}
}
/** Win/draw check after any board change. The player who just acted wins ties. */
function judge(state, mover, events) {
	const lineMover = winningLine(state.board, mover);
	const lineOther = winningLine(state.board, other(mover));
	const winner = lineMover ? mover : lineOther ? other(mover) : null;
	if (winner) {
		const line = lineMover ?? lineOther;
		events.push({
			kind: "win",
			player: winner,
			line
		});
		return {
			...state,
			status: winner,
			line
		};
	}
	if (state.board.every((c) => c !== null)) {
		events.push({ kind: "draw" });
		return {
			...state,
			status: "draw"
		};
	}
	return state;
}
function endTurn(state, events, random) {
	const done = state.active;
	for (const f of state.frozen) if (f.blockedFor === done) events.push({
		kind: "thaw",
		square: f.square
	});
	for (const s of state.shields) if (s.owner !== done) events.push({
		kind: "shield-off",
		square: s.square
	});
	let next = {
		...state,
		frozen: state.frozen.filter((f) => f.blockedFor !== done),
		shields: state.shields.filter((s) => s.owner === done),
		active: other(done),
		powerThisTurn: null,
		placesLeft: 1,
		turns: state.turns + 1,
		rewind: {
			...state.turnStart,
			heist: state.powerThisTurn === "time-heist"
		}
	};
	if (next.chaos && next.turns % 3 === 0) next = chaosEvent(next, events, random);
	return {
		...next,
		turnStart: snapshot(next)
	};
}
function legalSkip(state) {
	return state.status === "active" && state.placesLeft > 0 && placeableSquares(state).length === 0;
}
/** Every action the active player may take right now (what a bot picks from). */
function legalActions(state) {
	if (state.status !== "active") return [];
	const actions = placeableSquares(state).map((square) => ({
		type: "place",
		square
	}));
	if (legalSkip(state)) actions.push({ type: "skip" });
	for (const power of state.loadout[state.active]) {
		if (powerBlockedReason(state, power)) continue;
		const walk = (picked) => {
			if (picked.length === targetsNeeded(power)) {
				actions.push({
					type: "use-power",
					power,
					targets: picked
				});
				return;
			}
			for (const square of targetChoices(state, power, picked)) {
				if (power === "portal-chaos" && picked.length === 1 && square < picked[0]) continue;
				walk([...picked, square]);
			}
		};
		walk([]);
	}
	return actions;
}
function play(state, action, random = FIXED_RANDOM) {
	if (state.status !== "active") return {
		ok: false,
		reason: "The round is over"
	};
	const me = state.active;
	const events = [];
	if (action.type === "skip") {
		if (!legalSkip(state)) return {
			ok: false,
			reason: "You can still place a symbol"
		};
		events.push({
			kind: "skip",
			player: me
		});
		return {
			ok: true,
			state: endTurn(state, events, random),
			events
		};
	}
	if (action.type === "place") {
		if (!placeableSquares(state).includes(action.square)) return {
			ok: false,
			reason: "You cannot place there"
		};
		const board = state.board.slice();
		board[action.square] = me;
		events.push({
			kind: "place",
			player: me,
			square: action.square
		});
		let next = {
			...state,
			board,
			placesLeft: state.placesLeft - 1
		};
		next = judge(next, me, events);
		if (next.status !== "active") return {
			ok: true,
			state: next,
			events
		};
		if (next.placesLeft <= 0 || placeableSquares(next).length === 0) next = endTurn(next, events, random);
		return {
			ok: true,
			state: next,
			events
		};
	}
	const { power, targets } = action;
	const blocked = powerBlockedReason(state, power);
	if (blocked) return {
		ok: false,
		reason: blocked
	};
	if (targets.length !== targetsNeeded(power)) return {
		ok: false,
		reason: "Wrong number of targets"
	};
	for (let i = 0; i < targets.length; i++) if (!targetChoices(state, power, targets.slice(0, i)).includes(targets[i])) return {
		ok: false,
		reason: "That is not a legal target"
	};
	let next = {
		...state,
		used: {
			...state.used,
			[me]: [...state.used[me], power]
		},
		powerThisTurn: power
	};
	switch (power) {
		case "body-swap": {
			const [a, b] = targets;
			next.board = swapped(state.board, a, b);
			events.push({
				kind: "body-swap",
				player: me,
				squares: [a, b]
			});
			break;
		}
		case "freeze-ray":
			next.frozen = [...state.frozen, {
				square: targets[0],
				blockedFor: other(me)
			}];
			events.push({
				kind: "freeze",
				player: me,
				square: targets[0]
			});
			break;
		case "board-wipe": {
			const board = state.board.slice();
			board[targets[0]] = null;
			next.board = board;
			events.push({
				kind: "wipe",
				player: me,
				square: targets[0]
			});
			break;
		}
		case "force-field":
			next.shields = [...state.shields, {
				square: targets[0],
				owner: me
			}];
			events.push({
				kind: "force-field",
				player: me,
				square: targets[0]
			});
			break;
		case "portal-chaos": {
			const [a, b] = targets;
			const [d1, d2] = pickFrom(random, portalOutcomes(state, a, b));
			const board = state.board.slice();
			board[a] = null;
			board[b] = null;
			board[d1] = state.board[a];
			board[d2] = state.board[b];
			next.board = board;
			events.push({
				kind: "portal-chaos",
				player: me,
				from: [a, b],
				to: [d1, d2]
			});
			break;
		}
		case "wild-card": {
			const all = wildOutcomes(state);
			const effect = pickFrom(random, WILD_EFFECTS.filter((e) => all.some((o) => o.effect === e)));
			const chosen = pickFrom(random, all.filter((o) => o.effect === effect));
			events.push({
				kind: "wild-card",
				player: me,
				effect
			});
			switch (chosen.effect) {
				case "bonus":
					next.placesLeft = 2;
					events.push({
						kind: "bonus-move",
						player: me
					});
					break;
				case "freeze":
					next.frozen = [...state.frozen, {
						square: chosen.square,
						blockedFor: other(me)
					}];
					events.push({
						kind: "freeze",
						player: me,
						square: chosen.square
					});
					break;
				case "swap":
					next.board = swapped(state.board, chosen.squares[0], chosen.squares[1]);
					events.push({
						kind: "body-swap",
						player: me,
						squares: chosen.squares
					});
					break;
				case "remove": {
					const board = state.board.slice();
					board[chosen.square] = null;
					next.board = board;
					events.push({
						kind: "wipe",
						player: me,
						square: chosen.square
					});
					break;
				}
			}
			break;
		}
		case "time-heist": {
			const back = state.rewind;
			events.push({
				kind: "time-heist",
				player: me,
				board: state.board.slice()
			});
			next = {
				...next,
				board: back.board.slice(),
				frozen: back.frozen.map((f) => ({ ...f })),
				shields: back.shields.map((s) => ({ ...s })),
				used: {
					...back.used,
					[me]: [...back.used[me], power]
				},
				rewind: null,
				turns: Math.max(0, state.turns - 1)
			};
			break;
		}
	}
	next = judge(next, me, events);
	return {
		ok: true,
		state: next,
		events
	};
}
//#endregion
//#region shared/power-clash/bot.ts
/** Medium's three powers. Chosen by the simulation (scripts/power-clash-sim.mjs). */
var MEDIUM_POWERS = [
	"body-swap",
	"board-wipe",
	"freeze-ray"
];
/** The chance each level does something silly instead of its best idea. */
var EASY_SLIP = .2;
var MEDIUM_SLIP = .15;
/** How often Easy uses a power when it can, and Very Easy. */
var EASY_POWER = .22;
var VERY_EASY_POWER = .12;
var MEDIUM_MAX_DEPTH = 3;
var pick = (random, list) => list[Math.min(list.length - 1, Math.floor(random() * list.length))];
/** The three powers a bot brings to a match. Only Medium has a fixed set. */
function chooseLoadout(level, random) {
	if (level === "medium") return [...MEDIUM_POWERS];
	const pool = [...POWER_IDS];
	const chosen = [];
	while (chosen.length < 3) chosen.push(pool.splice(Math.min(pool.length - 1, Math.floor(random() * pool.length)), 1)[0]);
	return chosen;
}
/** The action the active player's bot takes. Always one of `legalActions(state)`. */
function chooseAction(state, level, random) {
	const actions = legalActions(state);
	if (actions.length === 0) throw new Error("No legal action: the round is over");
	if (actions.length === 1) return actions[0];
	if (level === "very-easy") return veryEasy(actions, random);
	if (level === "easy") return easy(state, actions, random);
	return medium(state, actions, random);
}
var isPower = (a) => a.type === "use-power";
/** A random power action, choosing the card first and then its target (so a card with many targets isn't favoured). */
function pickPower(random, powers) {
	const card = pick(random, [...new Set(powers.map((a) => a.type === "use-power" ? a.power : ""))]);
	return pick(random, powers.filter((a) => a.type === "use-power" && a.power === card));
}
function veryEasy(actions, random) {
	const powers = actions.filter(isPower);
	if (powers.length > 0 && random() < VERY_EASY_POWER) return pickPower(random, powers);
	const rest = actions.filter((a) => !isPower(a));
	return pick(random, rest.length ? rest : actions);
}
/** Does this action win the round for `me` straight away? */
var wins = (state, action, me) => {
	const r = play(state, action);
	return r.ok && r.state.status === me;
};
function easy(state, actions, random) {
	const me = state.active;
	const win = actions.find((a) => wins(state, a, me));
	if (win && random() < .95) return win;
	const powers = actions.filter(isPower);
	if (powers.length > 0 && random() < EASY_POWER) return pickPower(random, powers);
	const places = actions.filter((a) => !isPower(a));
	const pool = places.length ? places : actions;
	if (random() < EASY_SLIP) return pick(random, pool);
	const safe = pool.filter((a) => {
		const r = play(state, a);
		if (!r.ok || r.state.status !== "active" || r.state.active === me) return true;
		return !legalActions(r.state).some((o) => o.type === "place" && wins(r.state, o, other(me)));
	});
	return pick(random, safe.length ? safe : pool);
}
var WIN = 1e4;
/** How good the board looks for `root`, when the search stops looking. */
function evaluate(state, root) {
	const foe = other(root);
	let score = 0;
	for (const line of LINES) {
		let mine = 0;
		let theirs = 0;
		for (const i of line) if (state.board[i] === root) mine++;
		else if (state.board[i] === foe) theirs++;
		if (theirs === 0 && mine > 0) score += mine === 1 ? 1 : 9;
		if (mine === 0 && theirs > 0) score -= theirs === 1 ? 1 : 9;
	}
	if (state.board[4] === root) score += 2;
	else if (state.board[4] === foe) score -= 2;
	score += 2 * (state.loadout[root].length - state.used[root].length);
	score -= 2 * (state.loadout[foe].length - state.used[foe].length);
	return score;
}
var OutOfBudget = class extends Error {};
function medium(state, actions, random) {
	const me = state.active;
	const win = actions.find((a) => wins(state, a, me));
	if (win) return win;
	if (random() < MEDIUM_SLIP) return pick(random, actions);
	let nodes = 0;
	const search = (s, depth, alpha, beta) => {
		if (s.status !== "active") {
			if (s.status === "draw") return 0;
			return s.status === me ? WIN + depth : -(WIN + depth);
		}
		if (++nodes > 2e4) throw new OutOfBudget();
		if (depth === 0) return evaluate(s, me);
		const maximising = s.active === me;
		let best = maximising ? -Infinity : Infinity;
		for (const a of legalActions(s)) {
			const r = play(s, a);
			if (!r.ok) continue;
			const v = search(r.state, depth - 1, alpha, beta);
			if (maximising) {
				if (v > best) best = v;
				if (best > alpha) alpha = best;
			} else {
				if (v < best) best = v;
				if (best < beta) beta = best;
			}
			if (alpha >= beta) break;
		}
		return best;
	};
	let ranked = actions.map((action) => ({
		action,
		value: 0
	}));
	for (let depth = 1; depth <= MEDIUM_MAX_DEPTH; depth++) try {
		const scored = ranked.map(({ action }) => {
			const r = play(state, action);
			return {
				action,
				value: r.ok ? search(r.state, depth - 1, -Infinity, Infinity) : -Infinity
			};
		});
		scored.sort((a, b) => b.value - a.value);
		ranked = scored;
		if (ranked[0].value >= WIN) break;
	} catch (error) {
		if (!(error instanceof OutOfBudget)) throw error;
		break;
	}
	const top = ranked[0].value;
	return pick(random, ranked.filter((r) => r.value === top)).action;
}
function newMatch(loadout, starter = "X", chaos = false) {
	return {
		score: {
			X: 0,
			O: 0
		},
		draws: 0,
		round: 1,
		loadout,
		starter,
		chaos,
		state: newRound(loadout, starter, chaos),
		winner: null,
		counted: false
	};
}
/** Call once the round is over: adds the result to the score. Safe to call more than once. */
function scoreRound(match) {
	const { status } = match.state;
	if (status === "active") return match;
	if (match.counted) return match;
	const score = { ...match.score };
	let draws = match.draws;
	if (status === "draw") draws += 1;
	else score[status] += 1;
	const winner = score.X >= 3 ? "X" : score.O >= 3 ? "O" : null;
	return {
		...match,
		score,
		draws,
		winner,
		counted: true
	};
}
/** Next round: the starter swaps, and powers refresh (loadout may be changed). */
function nextRound(match, loadout = match.loadout) {
	const starter = other(match.starter);
	return {
		...match,
		round: match.round + 1,
		loadout,
		starter,
		state: newRound(loadout, starter, match.chaos),
		counted: false
	};
}
//#endregion
//#region shared/power-clash/solo.ts
/** The bot's three powers for this game: a pure function of the seed and level. */
function botLoadoutFor(seed, level) {
	return chooseLoadout(level, randomFromSeed(`${seed}:powers`));
}
var botSide = (setup) => setup.side === "X" ? "O" : "X";
function startSolo(setup) {
	if (!validLoadout(setup.loadout)) throw new Error("The student needs three different powers");
	const bot = botLoadoutFor(setup.seed, setup.level);
	return {
		setup,
		match: newMatch({
			X: setup.side === "X" ? setup.loadout : bot,
			O: setup.side === "O" ? setup.loadout : bot
		}, "X", setup.chaos === true),
		botMoves: 0,
		studentMoves: 0,
		rolls: 0,
		stats: {
			powersUsed: 0,
			bodySwapWins: 0,
			noPowerWin: false,
			roundsWon: 0,
			roundsLost: 0,
			roundsDrawn: 0
		}
	};
}
var isStudentTurn = (solo) => solo.match.state.status === "active" && solo.match.state.active === solo.setup.side;
var isBotTurn = (solo) => solo.match.state.status === "active" && solo.match.state.active === botSide(solo.setup);
var roundIsOver = (solo) => solo.match.state.status !== "active";
var matchIsOver = (solo) => solo.match.winner !== null;
/** Does the round end between these two states (and how, for the stats)? */
function noteRound(solo, mover, powerThisTurn) {
	const { status } = solo.match.state;
	if (status === "active" || solo.match.counted === false) return;
	const side = solo.setup.side;
	if (status === "draw") solo.stats.roundsDrawn++;
	else if (status === side) {
		solo.stats.roundsWon++;
		if (mover === side && powerThisTurn === "body-swap") solo.stats.bodySwapWins++;
	} else solo.stats.roundsLost++;
}
/** Plays one action for whoever's turn it is, and keeps the score and stats. Throws if it isn't legal. */
function applyAction(solo, action) {
	const before = solo.match.state;
	const result = play(before, action, randomFromSeed(`${solo.setup.seed}:roll:${solo.rolls}`));
	if (!result.ok) throw new Error(result.reason);
	solo.rolls++;
	const mover = before.active;
	const countedBefore = solo.match.counted;
	solo.match = scoreRound({
		...solo.match,
		state: result.state
	});
	if (action.type === "use-power" && mover === solo.setup.side) solo.stats.powersUsed++;
	if (action.type === "use-power" && action.power === "time-heist" && mover !== solo.setup.side) {
		const back = before.used[solo.setup.side].length - result.state.used[solo.setup.side].length;
		solo.stats.powersUsed = Math.max(0, solo.stats.powersUsed - back);
	}
	if (!countedBefore && solo.match.counted) {
		noteRound(solo, mover, result.state.powerThisTurn);
		if (solo.match.winner === solo.setup.side && solo.stats.powersUsed === 0) solo.stats.noPowerWin = true;
	}
	return result.events;
}
/** The student's action text, as the action the engine understands. Null if it isn't well made. */
function parseStudentAction(text) {
	if (text === "next") return "next";
	if (text === "skip") return { type: "skip" };
	const place = /^place:([0-8])$/.exec(text);
	if (place) return {
		type: "place",
		square: Number(place[1])
	};
	const use = /^power:([a-z-]{1,20})(?::([0-8](?:,[0-8]){0,1}))?$/.exec(text);
	if (use && POWER_IDS.includes(use[1])) return {
		type: "use-power",
		power: use[1],
		targets: use[2] ? use[2].split(",").map(Number) : []
	};
	return null;
}
/** The opposite of parseStudentAction. */
function encodeStudentAction(action) {
	if (action === "next") return "next";
	if (action.type === "skip") return "skip";
	if (action.type === "place") return `place:${action.square}`;
	return action.targets.length ? `power:${action.power}:${action.targets.join(",")}` : `power:${action.power}`;
}
/** Applies what the student did. Throws (with a reason a student can read) if it isn't allowed. */
function applyStudent(solo, text) {
	const parsed = parseStudentAction(text);
	if (!parsed) throw new Error("That move could not be read");
	if (matchIsOver(solo)) throw new Error("The match is over");
	if (parsed === "next") {
		if (!roundIsOver(solo)) throw new Error("The round is not over yet");
		solo.match = nextRound(solo.match);
		return [];
	}
	if (!isStudentTurn(solo)) throw new Error("It is not your turn");
	const events = applyAction(solo, parsed);
	solo.studentMoves++;
	return events;
}
/** The bot's next action, without playing it (the screen shows its "thinking" first). */
function pickBotAction(solo) {
	if (!isBotTurn(solo)) return null;
	return chooseAction(solo.match.state, solo.setup.level, randomFromSeed(`${solo.setup.seed}:move:${solo.botMoves}`));
}
/** Plays the bot's move, if it's the bot's turn. Null if not. */
function playOneBot(solo) {
	const action = pickBotAction(solo);
	if (!action) return null;
	const events = applyAction(solo, action);
	solo.botMoves++;
	return {
		action,
		events
	};
}
//#endregion
//#region src/games/power-clash/fx.tsx
var import_jsx_runtime = require_jsx_runtime();
/** How the screen remembers what has just happened. `prev` and `after` are the states before and after. */
function makeFx(key, prev, after, events) {
	const wipe = events.find((e) => e.kind === "wipe");
	const heist = events.some((e) => e.kind === "time-heist");
	return {
		key,
		events,
		wiped: wipe && wipe.kind === "wipe" ? prev.board[wipe.square] : null,
		rewound: heist ? prev.board.flatMap((c, i) => c !== after.board[i] ? [i] : []) : []
	};
}
var SOUNDS = {
	place: "tap",
	"bonus-move": "zap",
	"body-swap": "swap",
	freeze: "freeze",
	wipe: "boom",
	"force-field": "shield",
	"portal-chaos": "portal",
	"wild-card": "wheel",
	"time-heist": "rewind",
	chaos: "chaos",
	skip: "end",
	win: "win",
	draw: "draw"
};
/** The one sound for a move: the biggest thing that happened. */
function soundFor(events) {
	const kinds = events.map((e) => e.kind);
	const first = [
		"win",
		"draw",
		"time-heist",
		"wild-card",
		"portal-chaos",
		"force-field",
		"wipe",
		"freeze",
		"body-swap",
		"bonus-move",
		"chaos",
		"skip",
		"place"
	].find((k) => kinds.includes(k));
	return first ? SOUNDS[first] : null;
}
/** Which shout to put above the board. */
function shoutKindFor(events, matchWon) {
	const kinds = events.map((e) => e.kind);
	if (matchWon) return "match";
	if (kinds.includes("win")) return "win";
	if (kinds.includes("draw")) return "draw";
	const hit = [
		["time-heist", "time-heist"],
		["wild-card", "wild-card"],
		["portal-chaos", "portal-chaos"],
		["force-field", "force-field"],
		["body-swap", "body-swap"],
		["freeze", "freeze-ray"],
		["wipe", "board-wipe"],
		["bonus-move", "bonus-move"]
	].find(([k]) => kinds.includes(k));
	if (hit) return hit[1];
	if (kinds.includes("chaos")) return "chaos";
	return kinds.includes("skip") ? "skip" : null;
}
/** Which animation class a square gets, read from the engine's events. */
function cellFx(fx, i) {
	if (!fx) return "";
	const out = [];
	for (const e of fx.events) {
		if (e.kind === "place" && e.square === i) out.push("pc__cell--pop");
		if (e.kind === "body-swap" && e.squares.includes(i)) out.push("pc__cell--swap");
		if (e.kind === "freeze" && e.square === i) out.push("pc__cell--frosting");
		if (e.kind === "wipe" && e.square === i) out.push("pc__cell--blast");
		if (e.kind === "force-field" && e.square === i) out.push("pc__cell--shielding");
		if (e.kind === "portal-chaos" && (e.from.includes(i) || e.to.includes(i))) out.push("pc__cell--portal");
		if (e.kind === "win" && e.line.includes(i)) out.push("pc__cell--cheer");
		if (e.kind === "chaos" && e.squares.includes(i)) out.push(e.event === "earthquake" ? "pc__cell--swap" : `pc__cell--chaos-${e.event}`);
	}
	if (fx.rewound.includes(i)) out.push("pc__cell--rewind");
	return out.join(" ");
}
/** Classes for the whole board: flash, shake, rewind. */
function boardClasses(fx) {
	const kinds = fx?.events.map((e) => e.kind) ?? [];
	const chaos = fx?.events.find((e) => e.kind === "chaos");
	const quake = chaos && chaos.kind === "chaos" && (chaos.event === "earthquake" || chaos.event === "meteor");
	return [
		kinds.includes("bonus-move") ? "pc__board--zap" : "",
		kinds.includes("wipe") || kinds.includes("win") || quake ? "pc__board--shake" : "",
		kinds.includes("win") ? "pc__board--win" : "",
		kinds.includes("draw") ? "pc__board--draw" : "",
		kinds.includes("time-heist") ? "pc__board--rewind" : ""
	].join(" ");
}
/** For a swap, a portal or an earthquake: how far (in squares) each symbol slides to reach where it now sits. */
function swapVars(fx, i) {
	if (!fx) return void 0;
	const away = (from) => ({
		"--dx": from % 3 - i % 3,
		"--dy": Math.floor(from / 3) - Math.floor(i / 3)
	});
	for (const e of fx.events) {
		if (e.kind === "body-swap" && e.squares.includes(i)) return away(e.squares[0] === i ? e.squares[1] : e.squares[0]);
		if (e.kind === "chaos" && e.event === "earthquake" && e.squares.includes(i)) return away(e.squares[0] === i ? e.squares[1] : e.squares[0]);
		if (e.kind === "portal-chaos") {
			const k = e.to.indexOf(i);
			if (k >= 0) return away(e.from[k]);
		}
	}
}
/** A few short-lived sparks on the square where something big happened. */
function particles(fx, i) {
	if (!fx) return null;
	if (!fx.events.some((e) => e.kind === "wipe" && e.square === i || e.kind === "freeze" && e.square === i || e.kind === "win" && e.line.includes(i) || e.kind === "force-field" && e.square === i || e.kind === "chaos" && e.event === "meteor" && e.squares.includes(i))) return null;
	return Array.from({ length: 6 }, (_, n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "pc__particle",
		"aria-hidden": "true",
		style: { "--a": `${n * 60 + 20}deg` }
	}, n));
}
function cellLabel(i, cell, frozen, shielded = false) {
	return `${`Row ${Math.floor(i / 3) + 1}, column ${i % 3 + 1}`}: ${cell ? `${cell}${shielded ? ", protected" : ""}` : frozen ? "frozen, empty" : "empty"}`;
}
/** The message line: what the last move did, in plain words (also read out). */
function describe(events, names) {
	const parts = [];
	const has = (kind) => events.some((e) => e.kind === kind);
	const wild = events.find((e) => e.kind === "wild-card");
	if (has("time-heist")) parts.push("Time Heist! The last go never happened.");
	else if (wild && wild.kind === "wild-card") parts.push(`Wild Card! The wheel landed on ${WILD_NAMES[wild.effect]}, ${{
		bonus: "a bonus placement: two symbols this turn.",
		freeze: "a freeze: one square is frozen for one turn.",
		swap: "a swap: two symbols traded places.",
		remove: "a blast: one symbol is gone."
	}[wild.effect]}`);
	else if (has("portal-chaos")) parts.push("Portal Chaos! Two symbols were thrown to new squares.");
	else if (has("force-field")) parts.push("Force Field! That symbol is protected for one go.");
	else if (has("bonus-move")) parts.push("Bonus move! Two symbols this turn.");
	else if (has("body-swap")) parts.push("Body Swap! They traded places.");
	else if (has("freeze")) parts.push("Freeze Ray! That square is frozen for one turn.");
	else if (has("wipe")) parts.push("Board Wipe! Gone.");
	else if (has("skip")) parts.push("Missed a go.");
	for (const e of events) if (e.kind === "chaos") parts.push(chaosLine(e, names));
	return parts.join(" ");
}
/** The Chaos Mode banner: the surprise that just happened. The message line says the same in words, so this is hidden from screen readers. */
function ChaosBanner({ fx, show }) {
	const e = fx?.events.find((ev) => ev.kind === "chaos");
	if (!show || !fx || !e || e.kind !== "chaos") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pc__chaos",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "pc__chaos-icon",
			children: CHAOS_ICONS[e.event]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: CHAOS_NAMES[e.event] })]
	}, fx.key);
}
/** The Wild Card wheel: spins, then shows what it landed on. */
function WildWheel({ fx, show }) {
	const e = fx?.events.find((ev) => ev.kind === "wild-card");
	if (!show || !fx || !e || e.kind !== "wild-card") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pc__wheel",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "pc__wheel-spin",
			children: [
				"bonus",
				"freeze",
				"swap",
				"remove"
			].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: WILD_ICONS[k] }, k))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "pc__wheel-result",
			children: [
				WILD_ICONS[e.effect],
				" ",
				WILD_NAMES[e.effect],
				"!"
			]
		})]
	}, fx.key);
}
/** "Chaos Mode · surprise in 2 goes": so nobody is caught out by the rule. */
function chaosCountdown(state) {
	const left = 3 - state.turns % 3;
	return left === 1 ? "a surprise after this go" : `a surprise in ${left} goes`;
}
//#endregion
//#region src/games/power-clash/Guide.tsx
/**
* How to play Power Clash, in a pop-up, for 8-year-olds. Opens from the "How to play" button
* or the ? key. Escape or the close button closes it and focus goes back to the button.
*/
var EXAMPLES = {
	"body-swap": "Example: your X is in the corner and their O is in the middle. Swap them, and now your X is in the middle.",
	"freeze-ray": "Example: freeze the top-middle square. They can’t put anything there on their next turn.",
	"board-wipe": "Example: they have two in a row. Blast one of their symbols off the board before they get three!",
	"force-field": "Example: your X is in the middle and they want to blast it. Put a Force Field on it first. It can’t be swapped or blasted until your next go.",
	"portal-chaos": "Example: pick any two symbols. The portals throw them to two different squares (the two you picked or any empty one). Nobody knows where they will land!",
	"wild-card": "Example: the wheel spins and lands on one of: a bonus symbol, a freeze, a swap or a blast. It never ends the round by handing the other player three in a row.",
	"time-heist": "Example: they just made a great move. Time Heist! It never happened, and they get the power back. Then you place your symbol as normal. You can’t use it on the first go, and it can’t undo another Time Heist."
};
function PowerClashGuide({ onClose, returnTo }) {
	const box = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		box.current?.querySelector(".pc-guide__close")?.focus();
		const back = returnTo.current;
		return () => back?.focus?.();
	}, [returnTo]);
	function onKeyDown(event) {
		if (event.key === "Escape") {
			event.stopPropagation();
			event.nativeEvent.stopImmediatePropagation();
			onClose();
			return;
		}
		if (event.key === "Tab" && box.current) {
			const focusable = Array.from(box.current.querySelectorAll("button, [href], [tabindex=\"0\"]"));
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			if (event.shiftKey && document.activeElement === first) {
				last.focus();
				event.preventDefault();
			} else if (!event.shiftKey && document.activeElement === last) {
				first.focus();
				event.preventDefault();
			}
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pc-guide",
		onClick: (e) => e.target === e.currentTarget && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pc-guide__card",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "pc-guide-title",
			ref: box,
			onKeyDown,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pc-guide__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "pc-guide-title",
					children: "📖 How to play Power Clash"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "pc-guide__close",
					onClick: onClose,
					"aria-label": "Close help",
					children: "✕"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pc-guide__body",
				tabIndex: 0,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The goal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Get ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "three of your symbols in a row" }),
						", like normal noughts and crosses. Win",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [3, " rounds"] }),
						" to win the match."
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "On your go" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"You can use ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "one power" }),
							" on your go (you don’t have to), then place your symbol."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"You pick ",
							3,
							" powers before you start. Each power can be used ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "once in each round" }),
							" (they come back for the next round)."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "If you can’t place anywhere because every square is frozen, you miss your go." })
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The seven powers" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "pc-guide__powers",
						children: POWERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								"aria-hidden": "true",
								children: [p.icon, " "]
							}), p.name] }),
							": ",
							p.blurb,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "pc-guide__example",
								children: EXAMPLES[p.id]
							})
						] }, p.id))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Chaos Mode" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"Pick ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Chaos Mode" }),
							" on the first screen (against a bot, or two players on one screen). It plays just like normal, but there is a ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "surprise after every third go" }),
							"."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"The surprise is chosen at random and a banner tells you what it was: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Earthquake" }),
							" (two symbols trade places), ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Frost wave" }),
							" (a square freezes for the player who is next), ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Meteor" }),
							" (a symbol is blasted away), ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Lucky star" }),
							" (the next player places two symbols) or ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Recharge" }),
							" (the next player gets a used power back)."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "A surprise never makes a line by itself, and it never touches a protected symbol." })
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "What if we both get a line?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"If a power makes ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "both" }),
						" players have three in a row at the same time, the player who",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "just moved wins" }),
						". (Portal Chaos and the Wild Card are kind: they never give ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "only" }),
						" the other player a line.) If the board fills up with no line, it’s a draw."
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Playing a classmate" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"You each pick your ",
							3,
							" powers first. Everyone sees them, and nobody can change them once the match starts."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"You have ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "60 seconds" }),
							" for your go. If time runs out you just miss that go (you don’t lose), but if you miss three goes in a row the game ends."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Leaving a game part-way means nobody earns points for it." })
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Keys" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Tab" }),
						" and ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }),
						" to choose, ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "1" }),
						" to ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "9" }),
						" to place a symbol on a square against a classmate (top left is 1, bottom right is 9), ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }),
						" to cancel a power, ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "?" }),
						" for this help."
					] })] })
				]
			})]
		})
	});
}
//#endregion
//#region src/games/power-clash/PowerClashPlay.tsx
var DEFAULT_LOADOUTS = {
	X: [
		"body-swap",
		"freeze-ray",
		"board-wipe"
	],
	O: [
		"body-swap",
		"freeze-ray",
		"board-wipe"
	]
};
/** How long the bot "thinks" before it moves (a short, visible moment), and with reduced motion just a blink. */
var BOT_THINK_MIN_MS = 600;
var BOT_THINK_SPREAD_MS = 400;
var BOT_THINK_CALM_MS = 150;
var MY_DEFAULT_POWERS = [
	"body-swap",
	"freeze-ray",
	"board-wipe"
];
/** A fresh seed for a game played on this device only. */
function newSeed() {
	const bytes = /* @__PURE__ */ new Uint8Array(12);
	crypto.getRandomValues(bytes);
	return `local-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}
function useReducedMotion() {
	const [reduced, setReduced] = (0, import_react.useState)(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
	(0, import_react.useEffect)(() => {
		const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
		if (!query?.addEventListener) return;
		const onChange = () => setReduced(query.matches);
		query.addEventListener("change", onChange);
		return () => query.removeEventListener("change", onChange);
	}, []);
	return reduced;
}
/**
* Two players on one screen, or one player against a bot. All the rules come from
* shared/power-clash; this only shows them.
*
* A bot game is played through shared/power-clash/solo.ts, exactly the way the server
* replays it: the bot's powers and every move come from the game's seed, so the server can
* check a saved game. Before a game the page asks for a stamped seed; at the end it sends
* the seed, the stamp, both sets of powers and the student's actions. No seed (no Wi-Fi, or
* the stand-alone preview) means a practice game, and the page says so.
*/
function PowerClashPlay({ level: levelProp = "easy", onLevelChange, saving, timeScale = 1 } = {}) {
	const [loadouts, setLoadouts] = (0, import_react.useState)(DEFAULT_LOADOUTS);
	const [mine, setMine] = (0, import_react.useState)(MY_DEFAULT_POWERS);
	const [mode, setMode] = (0, import_react.useState)("pass");
	const [chaos, setChaos] = (0, import_react.useState)(false);
	const [overlay, setOverlay] = (0, import_react.useState)(false);
	const [side, setSide] = (0, import_react.useState)("X");
	const [level, setLevel] = (0, import_react.useState)(levelProp);
	const [bot, setBot] = (0, import_react.useState)(null);
	const [thinking, setThinking] = (0, import_react.useState)(false);
	const [starting, setStarting] = (0, import_react.useState)(false);
	const [saveStatus, setSaveStatus] = (0, import_react.useState)("practice");
	const [saveMessage, setSaveMessage] = (0, import_react.useState)("");
	const [match, setMatch] = (0, import_react.useState)(null);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)("");
	const [fx, setFx] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [shoutText, setShoutText] = (0, import_react.useState)("");
	const [helpOpen, setHelpOpen] = (0, import_react.useState)(false);
	const helpButton = (0, import_react.useRef)(null);
	const gameRoot = (0, import_react.useRef)(null);
	useGameKeys(gameRoot);
	const plays = (0, import_react.useRef)(0);
	const timers = (0, import_react.useRef)([]);
	const botTimer = (0, import_react.useRef)(null);
	const soloRef = (0, import_react.useRef)(null);
	/** Goes up whenever a game is left or started, so a bot still "thinking" about an old game stops. */
	const keyRef = (0, import_react.useRef)(0);
	const actionsRef = (0, import_react.useRef)([]);
	const stampRef = (0, import_react.useRef)(null);
	/** Seeds already sent to the server (finished or left), so nothing is sent twice. */
	const sentRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const startingRef = (0, import_react.useRef)(false);
	const { soundOn } = useSound();
	const calm = useReducedMotion();
	const live = (0, import_react.useRef)({
		soundOn,
		calm,
		timeScale
	});
	live.current = {
		soundOn,
		calm,
		timeScale
	};
	(0, import_react.useEffect)(() => {
		const handler = (e) => {
			if (e.key === "Escape") setSelected(null);
			if (e.key === "?") setHelpOpen(true);
		};
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	}, []);
	(0, import_react.useEffect)(() => () => {
		timers.current.forEach((t) => window.clearTimeout(t));
		if (botTimer.current !== null) window.clearTimeout(botTimer.current);
	}, []);
	function reportFor(solo, ending) {
		const stamp = stampRef.current;
		if (!stamp) return null;
		const { seed, level: botLevel, side: mySide, loadout } = solo.setup;
		const botPowers = botLoadoutFor(seed, botLevel);
		return {
			game: "power-clash",
			seed,
			stamp,
			level: botLevel,
			side: mySide,
			loadouts: mySide === "X" ? {
				X: loadout,
				O: botPowers
			} : {
				X: botPowers,
				O: loadout
			},
			actions: [...actionsRef.current],
			ending,
			chaos: solo.setup.chaos === true
		};
	}
	/** Saves the match as soon as the rules say it's over. */
	async function saveFinished(solo) {
		const report = reportFor(solo, "finished");
		if (!saving || !report || sentRef.current.has(report.seed)) return;
		sentRef.current.add(report.seed);
		setSaveStatus("saving");
		try {
			const answer = await saving.save(report);
			if (soloRef.current === solo) setSaveStatus(answer && answer.countsForPoints === false ? "saved-no-points" : "saved");
		} catch (error) {
			if (soloRef.current !== solo) return;
			setSaveMessage(error instanceof Error && error.message ? error.message : "We couldn’t save this game.");
			setSaveStatus("error");
		}
	}
	/** If the student leaves a match part-way (after doing something), it's recorded as left early. */
	const leftEarly = (0, import_react.useRef)(() => {});
	leftEarly.current = () => {
		const solo = soloRef.current;
		if (!saving || !solo || matchIsOver(solo) || actionsRef.current.length === 0) return;
		const report = reportFor(solo, "abandoned");
		if (!report || sentRef.current.has(report.seed)) return;
		sentRef.current.add(report.seed);
		saving.abandon(report);
	};
	(0, import_react.useEffect)(() => {
		const onHide = () => leftEarly.current();
		window.addEventListener("pagehide", onHide);
		return () => {
			window.removeEventListener("pagehide", onHide);
			onHide();
		};
	}, []);
	function stopBot() {
		keyRef.current++;
		if (botTimer.current !== null) window.clearTimeout(botTimer.current);
		botTimer.current = null;
		setThinking(false);
	}
	function leaveBotGame() {
		leftEarly.current();
		stopBot();
		soloRef.current = null;
		setBot(null);
	}
	/** The bot takes its turn after a short, visible think; then waits for the animation to finish before the next step. */
	function scheduleBot(extraMs = 0) {
		const solo = soloRef.current;
		const key = keyRef.current;
		if (!solo || !isBotTurn(solo)) {
			setThinking(false);
			return;
		}
		setThinking(true);
		const { calm: isCalm, timeScale: scale } = live.current;
		const think = isCalm ? BOT_THINK_CALM_MS : BOT_THINK_MIN_MS + Math.random() * BOT_THINK_SPREAD_MS;
		const wait = Math.max(think, extraMs) * scale;
		botTimer.current = window.setTimeout(() => {
			if (key !== keyRef.current) return;
			const before = solo.match.state;
			const move = playOneBot(solo);
			if (!move) {
				setThinking(false);
				return;
			}
			present(before, move.events, solo.match, "bot");
			if (matchIsOver(solo)) {
				setThinking(false);
				saveFinished(solo);
			} else scheduleBot(live.current.calm ? 150 : 900);
		}, wait);
	}
	const help = helpOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerClashGuide, {
		onClose: () => setHelpOpen(false),
		returnTo: helpButton
	}) : null;
	const helpBtn = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: "button button--light pc__help",
		ref: helpButton,
		onClick: () => setHelpOpen(true),
		children: ["How to play ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
			className: "kb-hint",
			children: "?"
		})]
	});
	async function startBotGame() {
		if (startingRef.current) return;
		leftEarly.current();
		stopBot();
		let stamped = null;
		if (saving) {
			startingRef.current = true;
			setStarting(true);
			stamped = await saving.seed().catch(() => null);
			startingRef.current = false;
			setStarting(false);
		}
		const solo = startSolo({
			seed: stamped?.seed ?? newSeed(),
			level,
			side,
			loadout: mine,
			chaos
		});
		soloRef.current = solo;
		stampRef.current = stamped?.stamp ?? null;
		actionsRef.current = [];
		setSaveStatus(stamped ? "playing" : "practice");
		setSaveMessage("");
		setBot({
			side,
			level
		});
		setMatch(solo.match);
		setMessage("");
		setFx(null);
		setShoutText("");
		setSelected(null);
		setBusy(false);
		scheduleBot();
	}
	if (!match) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Setup, {
		loadouts,
		onChange: setLoadouts,
		helpButton: helpBtn,
		mode,
		onMode: setMode,
		chaos,
		onChaos: setChaos,
		side,
		onSide: setSide,
		mine,
		onMine: setMine,
		level,
		onLevel: (next) => {
			setLevel(next);
			onLevelChange?.(next);
		},
		starting,
		saves: !!saving,
		onStart: () => {
			setMessage("");
			setFx(null);
			setShoutText("");
			if (mode === "bot") startBotGame();
			else setMatch(newMatch(loadouts, "X", chaos));
		}
	}), help] });
	const { state } = match;
	const over = state.status !== "active";
	const me = state.active;
	const mySide = bot?.side ?? null;
	const foe = mySide ? botSide({ side: mySide }) : null;
	/** The bot's turn: the student can't do anything. */
	const botTurn = !!bot && !over && state.active === foe;
	const locked = busy || botTurn;
	/** The short name in the score line: it has to fit on a phone. */
	const shortName = (p) => p === mySide ? "You" : "Bot";
	const nameOf = (p) => bot ? p === mySide ? "You" : BOT_NAMES[bot.level] : `Player ${p}`;
	/** Shows what just happened: the message, animations, shouts and sound. The engine has already decided it. */
	function present(prev, events, scored, actor) {
		setSelected(null);
		setMessage(actor === "bot" ? botLine(events) : describe(events));
		setMatch(scored);
		plays.current += 1;
		setFx(makeFx(plays.current, prev, scored.state, events));
		const big = shoutKindFor(events, scored.winner !== null);
		setShoutText(big ? shout(big, plays.current) : "");
		if (live.current.soundOn) {
			const sound = soundFor(events);
			if (sound) playSound(sound);
		}
		setBusy(true);
		setOverlay(true);
		timers.current.forEach((t) => window.clearTimeout(t));
		timers.current = [
			window.setTimeout(() => setBusy(false), (live.current.calm ? 150 : 900) * live.current.timeScale),
			window.setTimeout(() => setShoutText(""), 1800),
			window.setTimeout(() => setOverlay(false), 2600)
		];
	}
	function apply(action) {
		if (bot) {
			const solo = soloRef.current;
			if (!solo || !isStudentTurn(solo)) return;
			const text = encodeStudentAction(action);
			const before = solo.match.state;
			let events;
			try {
				events = applyStudent(solo, text);
			} catch (error) {
				setMessage(error instanceof Error ? error.message : "That is not allowed");
				return;
			}
			actionsRef.current.push(text);
			present(before, events, solo.match, "you");
			if (matchIsOver(solo)) saveFinished(solo);
			else scheduleBot(live.current.calm ? 150 : 900);
			return;
		}
		const result = play(state, action, Math.random);
		if (!result.ok) {
			setMessage(result.reason);
			return;
		}
		present(state, result.events, scoreRound({
			...match,
			state: result.state
		}), "pass");
	}
	function nextRoundClicked() {
		const solo = soloRef.current;
		if (bot && solo) {
			applyStudent(solo, "next");
			actionsRef.current.push("next");
			setMatch(solo.match);
			setMessage("");
			setFx(null);
			setShoutText("");
			scheduleBot();
			return;
		}
		setMatch(nextRound(match));
		setMessage("");
		setFx(null);
		setShoutText("");
	}
	function choosePower(power) {
		if (locked) return;
		if (selected?.power === power) {
			setSelected(null);
			return;
		}
		const reason = powerBlockedReason(state, power);
		if (reason) {
			setMessage(reason);
			return;
		}
		if (powerInfo(power).steps.length === 0) {
			apply({
				type: "use-power",
				power,
				targets: []
			});
			return;
		}
		setMessage("");
		setSelected({
			power,
			picked: []
		});
	}
	function tapSquare(square) {
		if (over || locked) return;
		if (!selected) {
			apply({
				type: "place",
				square
			});
			return;
		}
		const picked = [...selected.picked, square];
		if (picked.length === powerInfo(selected.power).steps.length) apply({
			type: "use-power",
			power: selected.power,
			targets: picked
		});
		else setSelected({
			...selected,
			picked
		});
	}
	const choices = selected ? targetChoices(state, selected.power, selected.picked) : placeableSquares(state);
	const frozenNow = new Set(state.frozen.map((f) => f.square));
	let prompt;
	if (match.winner) prompt = bot ? match.winner === mySide ? "You win the match!" : `${nameOf(match.winner)} wins the match.` : `Player ${match.winner} wins the match!`;
	else if (state.status === "draw") prompt = "A draw! Nobody wins this round.";
	else if (over) prompt = bot ? state.status === mySide ? "You win the round!" : `${nameOf(state.status)} wins the round.` : `Player ${state.status} wins the round!`;
	else if (botTurn) prompt = `${nameOf(me)} is thinking…`;
	else if (selected) prompt = powerInfo(selected.power).steps[selected.picked.length];
	else if (legalSkip(state)) prompt = bot ? "Every square is frozen, so you miss your go." : `Player ${me}: every square is frozen, so you miss your go.`;
	else {
		const who = bot ? "Your go" : `Player ${me}`;
		if (state.placesLeft === 2) prompt = `${who}: place your first symbol (then one more!)`;
		else if (state.powerThisTurn) prompt = `${who}: now place your symbol`;
		else prompt = bot ? `${who}: pick a power or a square` : `${who}: use a power, or just place a symbol`;
	}
	const fxOf = (i) => cellFx(fx, i);
	const kinds = fx?.events.map((e) => e.kind) ?? [];
	const boardFx = boardClasses(fx);
	const shieldedNow = new Set(state.shields.map((sh) => sh.square));
	const saveNote = {
		practice: "Practice game: this one won’t be saved.",
		playing: "This game will be saved when it’s over.",
		saving: "Saving your game…",
		saved: "Game saved. Thanks for playing!",
		"saved-no-points": "Game saved.",
		error: saveMessage
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		ref: gameRoot,
		className: `pc ${calm ? "pc--calm" : ""} ${state.chaos ? "pc--chaos" : ""}`,
		"aria-label": TEXT.name,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "pc__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: TEXT.name }),
					helpBtn,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "pc__score",
						"aria-label": "Score",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "pc__x",
								children: [
									bot ? shortName("X") : "X",
									" ",
									match.score.X
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "pc__round",
								children: [
									"Round ",
									match.round,
									" · first to ",
									3
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "pc__o",
								children: [
									bot ? shortName("O") : "O",
									" ",
									match.score.O
								]
							})
						]
					})
				]
			}),
			state.chaos ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "pc__chaosbadge",
				children: ["🌀 Chaos Mode: ", over ? "surprises make every round different" : chaosCountdown(state)]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pc__table",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerPanel, {
						player: "X",
						match,
						selected,
						onChoose: choosePower,
						locked,
						name: bot ? nameOf("X") : void 0,
						isBot: foe === "X"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "pc__middle",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "pc__prompt",
								role: "status",
								"aria-live": "polite",
								children: prompt
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "pc__shout",
								"aria-hidden": "true",
								children: shoutText
							}, fx?.key),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pc__stage",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChaosBanner, {
										fx,
										show: overlay
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WildWheel, {
										fx,
										show: overlay
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `pc__board ${boardFx}`,
										role: "group",
										"aria-label": "Board",
										"aria-busy": locked || thinking,
										children: state.board.map((cell, i) => {
											const enabled = !over && !locked && choices.includes(i);
											const winning = state.line?.includes(i);
											const frozen = frozenNow.has(i) && cell === null;
											const chosen = selected?.picked.includes(i);
											const shielded = shieldedNow.has(i) && cell !== null;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: [
													"pc__cell",
													cell ? `pc__cell--${cell}` : "",
													enabled ? "pc__cell--open" : "",
													enabled && selected ? "pc__cell--target" : "",
													winning ? "pc__cell--win" : "",
													frozen ? "pc__cell--frozen" : "",
													shielded ? "pc__cell--shield" : "",
													chosen ? "pc__cell--chosen" : "",
													fxOf(i)
												].join(" "),
												style: swapVars(fx, i),
												disabled: !enabled,
												"aria-label": cellLabel(i, cell, frozen, shielded),
												onClick: () => tapSquare(i),
												children: [
													cell ?? "",
													frozen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "pc__ice",
														"aria-hidden": "true",
														children: "❄️"
													}) : null,
													shielded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "pc__shield",
														"aria-hidden": "true",
														children: "🛡️"
													}) : null,
													fx?.wiped && kinds.includes("wipe") && fx.events.some((e) => e.kind === "wipe" && e.square === i) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `pc__fly pc__fly--${fx.wiped}`,
														"aria-hidden": "true",
														children: fx.wiped
													}) : null,
													!calm ? particles(fx, i) : null
												]
											}, `${i}-${fx?.key ?? 0}`);
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "pc__message",
								role: "status",
								"aria-live": "polite",
								children: message
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pc__actions",
								children: [
									selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--light",
										onClick: () => setSelected(null),
										children: "Cancel power"
									}) : null,
									!over && legalSkip(state) && !botTurn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--primary",
										disabled: locked,
										onClick: () => apply({ type: "skip" }),
										children: "Miss my go"
									}) : null,
									over && !match.winner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"data-key": "enter",
										type: "button",
										className: "button button--play",
										onClick: nextRoundClicked,
										children: "Next round"
									}) : null,
									over ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--light",
										"data-key": match.winner ? "enter" : void 0,
										onClick: () => {
											setFx(null);
											setShoutText("");
											if (bot) {
												if (match.winner) startBotGame();
												else {
													leaveBotGame();
													setMatch(null);
												}
												return;
											}
											if (match.winner) setMatch(newMatch(match.loadout, match.starter === "X" ? "O" : "X", match.chaos));
											else setMatch(null);
										},
										children: match.winner ? "Rematch" : "Change powers"
									}) : null,
									over && match.winner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--light",
										onClick: () => {
											leaveBotGame();
											setMatch(null);
										},
										children: "Change powers"
									}) : null
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pc__col",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerPanel, {
							player: "O",
							match,
							selected,
							onChoose: choosePower,
							locked,
							name: bot ? nameOf("O") : void 0,
							isBot: foe === "O"
						}), bot ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pc__extras",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "pc__save",
								role: "status",
								"aria-live": "polite",
								children: saveNote[saveStatus]
							}), !over ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light pc__leave",
								onClick: () => {
									leaveBotGame();
									setMatch(null);
								},
								children: "Leave game"
							}) : null]
						}) : null]
					})
				]
			}),
			help
		]
	});
}
function PowerPanel({ player, match, selected, onChoose, locked, name, isBot = false, readOnly = false, turnLabel }) {
	const { state } = match;
	const myTurn = state.active === player && state.status === "active";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: `pc__panel pc__panel--${player} ${myTurn ? "pc__panel--turn" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [
			name ? `${name} (${player})` : `Player ${player}`,
			" ",
			myTurn ? turnLabel ?? (isBot ? "← thinking" : "← your go") : ""
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: state.loadout[player].map((id) => {
			const info = powerInfo(id);
			const spent = state.used[player].includes(id);
			const reason = myTurn && !isBot && !readOnly ? powerBlockedReason(state, id) : null;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `pc__power ${selected?.power === id && myTurn ? "pc__power--on" : ""}`,
				disabled: !myTurn || spent || locked || readOnly,
				"aria-pressed": selected?.power === id && myTurn,
				onClick: () => onChoose(id),
				title: reason ?? info.blurb,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pc__power-icon",
						"aria-hidden": "true",
						children: info.icon
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pc__power-name",
						children: info.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pc__power-blurb",
						children: spent ? "Used up" : reason && myTurn ? `Can’t use: ${reason}` : info.blurb
					})
				]
			}) }, id);
		}) })]
	});
}
function Setup({ loadouts, onChange, onStart, helpButton, mode, onMode, chaos, onChaos, side, onSide, mine, onMine, level, onLevel, starting, saves }) {
	const setupRoot = (0, import_react.useRef)(null);
	useGameKeys(setupRoot);
	const vsBot = mode === "bot";
	const ready = vsBot ? validLoadout(mine) : validLoadout(loadouts.X) && validLoadout(loadouts.O);
	const players = (0, import_react.useMemo)(() => ["X", "O"], []);
	const pickIn = (list, id) => list.includes(id) ? list.filter((p) => p !== id) : list.length < 3 ? [...list, id] : list;
	function toggle(player, id) {
		onChange({
			...loadouts,
			[player]: pickIn(loadouts[player], id)
		});
	}
	const panel = (key, title, className, list, onToggle) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `pc__panel ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [
			title,
			" (",
			list.length,
			"/",
			3,
			")"
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: POWERS.map((info) => {
			const on = list.includes(info.id);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `pc__power ${on ? "pc__power--on" : ""}`,
				"aria-pressed": on,
				onClick: () => onToggle(info.id),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pc__power-icon",
						"aria-hidden": "true",
						children: info.icon
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pc__power-name",
						children: info.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pc__power-blurb",
						children: info.blurb
					})
				]
			}) }, info.id);
		}) })]
	}, key);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		ref: setupRoot,
		className: "pc pc--setup",
		"aria-label": TEXT.name,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: TEXT.name }),
			helpButton,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "pc__modes",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: "How do you want to play?" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						"data-key": "1",
						type: "button",
						className: `pc__mode ${!vsBot ? "pc__mode--on" : ""}`,
						"aria-pressed": !vsBot,
						onClick: () => onMode("pass"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: "1" }), "Two players, one screen"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						"data-key": "2",
						type: "button",
						className: `pc__mode ${vsBot ? "pc__mode--on" : ""}`,
						"aria-pressed": vsBot,
						onClick: () => onMode("bot"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: "2" }), "Play a bot"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "pc__modes",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: "Which rules?" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						"data-key": "3",
						type: "button",
						className: `pc__mode ${!chaos ? "pc__mode--on" : ""}`,
						"aria-pressed": !chaos,
						onClick: () => onChaos(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: "3" }), "Normal"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						"data-key": "4",
						type: "button",
						className: `pc__mode pc__mode--chaos ${chaos ? "pc__mode--on" : ""}`,
						"aria-pressed": chaos,
						onClick: () => onChaos(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: "4" }), "🌀 Chaos Mode"]
					})
				]
			}),
			chaos ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "pc__lead pc__lead--chaos",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Chaos Mode:" }), " after every third go, a surprise happens! An earthquake, a meteor, a frost wave, a lucky star or a recharge. Everything else works as normal."]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "pc__lead",
				children: [
					vsBot ? "You and a bot. " : "Two players, one screen. ",
					vsBot ? "Pick" : "Each of you picks",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [3, " different powers"] }),
					". Every power can be used ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "once" }),
					". Get three in a row, first to ",
					3,
					" rounds wins."
				]
			}),
			vsBot ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pc__botsetup",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pc__botrow",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotLevelPicker, {
							name: "level-power-clash",
							legend: "Bot level",
							value: level,
							onChange: onLevel
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
							className: "pc__modes",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: "Your side" }), players.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: `pc__mode ${side === p ? "pc__mode--on" : ""}`,
								"aria-pressed": side === p,
								onClick: () => onSide(p),
								children: p === "X" ? "X (you go first)" : "O (bot goes first)"
							}, p))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pc__setup-cols pc__setup-cols--one",
						children: panel("mine", "Pick your powers", `pc__panel--${side}`, mine, (id) => onMine(pickIn(mine, id)))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "pc__lead",
						children: "The bot brings its own three. You’ll see them when the game starts."
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pc__setup-cols",
				children: players.map((player) => panel(player, `Player ${player}: pick 3`, `pc__panel--${player}`, loadouts[player], (id) => toggle(player, id)))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				"data-key": "enter",
				type: "button",
				className: "button button--play pc__start",
				disabled: !ready || starting,
				onClick: onStart,
				children: starting ? "Getting ready…" : "Start the clash"
			}),
			vsBot && !saves ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "pc__lead",
				children: "This is a practice copy: bot games aren’t saved here."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "portrait" })
		]
	});
}
//#endregion
//#region src/games/power-clash/PowerClashPage.tsx
var saving = {
	seed: () => fetchPowerClashSeed(),
	save: (report) => savePowerClashGame(report),
	abandon: (report) => saveAbandonedGame(report)
};
/** Power Clash for the signed-in student. Finished bot games are saved; two-player games on one screen aren't. */
function PowerClashPage({ level }) {
	const [, setParams] = useSearchParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerClashPlay, {
		level,
		onLevelChange: (next) => setParams({ bot: next }, { replace: true }),
		saving
	});
}
//#endregion
export { PowerClashPage };
