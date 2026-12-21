import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { et as fetchMathsSwitch } from "./registry-CrLE76EO.js";
import { q as TimesTables } from "./ladder-DXE0-xb9.js";
import { i as focusNote, n as currentFocus, r as focusKey } from "./focus-BKraHPbi.js";
import { c as skipRule, d as useSkipRule, l as spendSkip } from "./questionLog-BICzmRF_.js";
import { n as pickSpaceQuestion, t as makeSpacePack } from "./mathsQuestion-DdVGBEsE.js";
import { n as TurnPhoneCard } from "./PhoneKit-D21PSKR1.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { i as tryFetchMyFocus } from "./focus-DrfIQcIq.js";
import { l as saveSpaceGame, o as saveAbandonedGame, r as fetchSpaceSeed } from "./botGames-D8xilbyv.js";
import { n as useSearchParams } from "./lib-BpAMa-ZI.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { n as randomAvatar, t as AvatarImage } from "./AvatarImage-CyRJFL-N.js";
import { i as seededDice, n as pickWeighted, r as randomFromSeed, t as diceFrom } from "./random-CLhr3UEc.js";
import { o as loadGemKeep } from "./gemKeep-BWkGF_kB.js";
import "./claim-Y0npbySI.js";
//#region src/games/space/mathsMode.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* What the teacher allows for Mission Control maths (the switch on the Teacher page), read the
* way the emoji reactions switch is. Null while it loads. The bot game and the classmates
* lobby both ask here; the server checks the switch too, so this only decides what's shown.
*/
function useMathsMode() {
	const [mode, setMode] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		fetchMathsSwitch().catch(() => "off").then((value) => current && setMode(value));
		return () => {
			current = false;
		};
	}, []);
	return mode;
}
/** Where a square is drawn: row 0 is the top row, col 0 the left. */
function squareXY(square, size) {
	const fromBottom = Math.floor((square - 1) / 10);
	const along = (square - 1) % 10;
	const col = fromBottom % 2 === 0 ? along : 9 - along;
	return {
		row: size / 10 - 1 - fromBottom,
		col
	};
}
function isLink(square) {
	return square?.kind === "wormhole" || square?.kind === "black-hole";
}
/** The squares the comet's tail covers (not its head). */
function cometTail(comet) {
	const tail = [];
	for (let i = 1; i < comet.length; i++) tail.push(comet.head - i);
	return tail;
}
/** Where the comet's head goes next round: forward, wrapping round to the start. */
function moveComet(comet, size) {
	const lowest = comet.length + 1;
	const highest = size - 1;
	let head = comet.head + comet.speed;
	if (head > highest) head = lowest + (head - highest - 1);
	return {
		...comet,
		head
	};
}
/** Wormhole distance up divided by black hole distance down must be in this range. */
var BALANCE_RANGE = [.75, 1.35];
/** Every problem with a board, in plain words. An empty list means it's fair. */
function checkBoard(board, options = {}) {
	const problems = [];
	const { size } = board;
	if (size !== 100 && size !== 50) problems.push(`size ${size} isn't 100 or 50`);
	const entries = Object.entries(board.squares).map(([key, square]) => [Number(key), square]);
	const mouths = new Set(entries.filter(([, s]) => isLink(s)).map(([n]) => n));
	let up = 0;
	let down = 0;
	let mysteries = 0;
	for (const [n, square] of entries) {
		if (!Number.isInteger(n) || n < 2 || n > size - 1) {
			problems.push(`square ${n} can't be special (only 2 to ${size - 1})`);
			continue;
		}
		if (square.kind === "wormhole") {
			if (!(square.to > n && square.to <= size - 1)) problems.push(`wormhole ${n} goes to ${square.to}`);
			if (mouths.has(square.to)) problems.push(`wormhole ${n} lands on another hole at ${square.to}`);
			up += square.to - n;
		} else if (square.kind === "black-hole") {
			if (n <= 5) problems.push(`black hole on square ${n} (none on 1 to 5)`);
			if (!(square.to >= 2 && square.to < n)) problems.push(`black hole ${n} goes to ${square.to}`);
			if (mouths.has(square.to)) problems.push(`black hole ${n} lands on another hole at ${square.to}`);
			down += n - square.to;
		} else if (square.kind === "gate") {
			const twin = board.squares[square.twin];
			if (twin?.kind !== "gate" || twin.twin !== n || square.twin === n) problems.push(`gate ${n} has no twin`);
			if (Math.abs(square.twin - n) > size / 4) problems.push(`gates ${n} and ${square.twin} are too far apart`);
		} else if (square.kind === "mystery") mysteries++;
	}
	if (mysteries > 1) problems.push(`${mysteries} mystery stations (at most 1)`);
	const special = entries.map(([n]) => n).sort((a, b) => a - b);
	for (let i = 1; i < special.length; i++) if (special[i] - special[i - 1] < 2) problems.push(`squares ${special[i - 1]} and ${special[i]} are side by side`);
	if (board.comet) {
		const { head, length, speed } = board.comet;
		if (!(length >= 3 && length <= 8 && speed >= 1 && speed <= 6)) problems.push("the comet is the wrong size or speed");
		if (!(head - length + 1 >= 2 && head <= size - 1)) problems.push(`the comet at ${head} is off the board`);
	}
	if (!(board.missionRounds >= 10 && board.missionRounds <= 200)) problems.push(`mission clock ${board.missionRounds} rounds`);
	if (options.balanced) {
		const ratio = down === 0 ? Infinity : up / down;
		if (ratio < BALANCE_RANGE[0] || ratio > BALANCE_RANGE[1]) problems.push(`wormholes go up ${up} and black holes down ${down}: not balanced`);
	}
	return problems;
}
/**
* The average number of rolls one rocket needs to dock, counting only wormholes and black
* holes (any roll finishes). Worked out exactly, not by playing, so it's quick enough to
* check every Random Galaxy as it's made.
*/
function expectedRolls(board) {
	const { size } = board;
	const follow = (n) => {
		const square = board.squares[n];
		return isLink(square) ? square.to : n;
	};
	const expected = new Array(size + 1).fill(0);
	for (let pass = 0; pass < 500; pass++) {
		let change = 0;
		for (let n = size - 1; n >= 1; n--) {
			let total = 0;
			for (let die = 1; die <= 6; die++) total += expected[follow(Math.min(size, n + die))];
			const value = 1 + total / 6;
			change = Math.max(change, Math.abs(value - expected[n]));
			expected[n] = value;
		}
		if (change < 1e-6) break;
	}
	return expected[1];
}
//#endregion
//#region shared/space/items.ts
var ITEMS = {
	booster: {
		name: "Booster",
		kind: "help",
		automatic: false,
		targeted: false,
		rare: false
	},
	hyperdrive: {
		name: "Hyperdrive",
		kind: "help",
		automatic: false,
		targeted: false,
		rare: true
	},
	navigator: {
		name: "Navigator",
		kind: "help",
		automatic: false,
		targeted: false,
		rare: true
	},
	"force-field": {
		name: "Force Field",
		kind: "help",
		automatic: true,
		targeted: false,
		rare: false
	},
	"escape-pod": {
		name: "Escape Pod",
		kind: "help",
		automatic: true,
		targeted: false,
		rare: false
	},
	"repair-kit": {
		name: "Repair Kit",
		kind: "help",
		automatic: false,
		targeted: false,
		rare: false
	},
	"warp-key": {
		name: "Warp Key",
		kind: "help",
		automatic: false,
		targeted: false,
		rare: false
	},
	"rescue-beacon": {
		name: "Rescue Beacon",
		kind: "help",
		automatic: false,
		targeted: false,
		rare: false
	},
	"tractor-beam": {
		name: "Tractor Beam",
		kind: "hinder",
		automatic: false,
		targeted: true,
		rare: false
	},
	"gravity-anchor": {
		name: "Gravity Anchor",
		kind: "hinder",
		automatic: false,
		targeted: true,
		rare: false
	},
	"space-mine": {
		name: "Space Mine",
		kind: "hinder",
		automatic: false,
		targeted: false,
		rare: false
	},
	"quantum-swap": {
		name: "Quantum Swap",
		kind: "hinder",
		automatic: false,
		targeted: true,
		rare: true
	}
};
/**
* Which items each tier can give, and how often (bigger number = more often).
* The Rescue Beacon never comes from a star: it's only given to a rocket far behind.
*/
var ITEM_TIERS = {
	common: [
		["booster", 3],
		["force-field", 2],
		["escape-pod", 2],
		["repair-kit", 1],
		["space-mine", 2],
		["tractor-beam", 2]
	],
	random: [
		["booster", 3],
		["force-field", 2],
		["escape-pod", 2],
		["repair-kit", 1],
		["space-mine", 2],
		["tractor-beam", 2],
		["gravity-anchor", 2],
		["warp-key", 1],
		["hyperdrive", 1],
		["navigator", 1],
		["quantum-swap", 1]
	],
	rare: [
		["hyperdrive", 1],
		["navigator", 1],
		["quantum-swap", 1],
		["warp-key", 1]
	]
};
/** Catch-up help: the rocket in last place gets one tier better. */
function betterTier(tier) {
	return tier === "common" ? "random" : "rare";
}
//#endregion
//#region shared/space/engine.ts
/**
* The Wormholes & Black Holes rules engine, shared by the website, the bots and the server.
*
* `play(state, action, dice)` is a pure function: it never changes the state it's given,
* never reads the clock and never makes up random numbers. Every random thing (dice, item
* draws, mystery cards, cosmic events) comes from `dice`. So the same state, action and
* dice always give the same new state and the same list of events, which is how the
* server can replay a bot game and check it.
*
* A turn: the rocket whose turn it is may use one item, then rolls. Squares it lands on
* can carry it on to other squares (at most CHAIN_CAP effects per move, so nothing can
* loop). Some squares stop and ask for a choice ("pending"); the turn carries on once
* it's made. The screen animates the events and never works out results itself.
*/
var DEFAULT_SETTINGS = {
	mode: "cosmic",
	finish: "any",
	rollAgainOnSix: false,
	cosmicEvents: false,
	maths: false
};
/** Never reached (a test checks): stops a bug from looping for ever. */
var SAFETY_STOP = 25;
/** Where the mystery station can send you, and how likely each is. */
var MYSTERY_OFFSETS = [
	[3, 2],
	[5, 2],
	[8, 2],
	[12, 1],
	[-3, 2],
	[-6, 1]
];
/** A move the rules don't allow. The message is fine to show a student. */
var SpaceRuleError = class extends Error {};
var newTurnInfo = () => ({
	itemUsed: false,
	rolled: false,
	booster: false,
	hyperdrive: false,
	navigator: null,
	effects: 0,
	rolledSix: false,
	rollAgainUsed: false
});
/** Classic mode keeps only the wormholes and black holes. */
function classicBoard(board) {
	const squares = {};
	for (const [n, square] of Object.entries(board.squares)) if (isLink(square)) squares[Number(n)] = square;
	return {
		...board,
		squares,
		comet: null
	};
}
/** A new game, everyone on square 1, the first seat to play. */
function newGame(board, settings, players) {
	if (!Number.isInteger(players) || players < 2 || players > 4) throw new SpaceRuleError(`A game needs 2 to 4 rockets.`);
	const playBoard = settings.mode === "classic" ? classicBoard(board) : structuredClone(board);
	return {
		state: {
			board: playBoard,
			settings: {
				...settings,
				cosmicEvents: settings.mode === "cosmic" && settings.cosmicEvents
			},
			rockets: Array.from({ length: players }, () => ({
				position: 1,
				items: [],
				gravity: null,
				anchored: false,
				solarWind: false,
				binary: false,
				shielded: false,
				lastTarget: null,
				beaconRound: null
			})),
			turn: 0,
			round: 1,
			turnsTaken: 0,
			phase: "ready",
			pending: null,
			turnInfo: newTurnInfo(),
			comet: playBoard.comet ? { ...playBoard.comet } : null,
			mines: [],
			asteroids: [],
			places: null,
			ending: null
		},
		events: [{
			kind: "round-start",
			round: 1
		}, {
			kind: "turn-start",
			seat: 0,
			round: 1
		}]
	};
}
function play(previous, action, dice) {
	const s = structuredClone(previous);
	const events = [];
	new Game(s, dice, events).act(action);
	return {
		state: s,
		events
	};
}
/**
* How many rounds before the fuel runs out. The board's number is for 4 rockets; fewer
* rockets have quicker rounds, so they get a few more.
*/
function missionRounds(s) {
	return s.board.missionRounds + (4 - s.rockets.length) * 5;
}
/** The lowest square any rocket is on. */
var lastPosition = (s) => Math.min(...s.rockets.map((r) => r.position));
var leaderPosition = (s) => Math.max(...s.rockets.map((r) => r.position));
/** True if this rocket is in last place (tied counts). */
function isLast(s, seat) {
	return s.rockets[seat].position === lastPosition(s);
}
/** The rockets this one could aim this item at right now. */
function validTargets(s, item, seat = s.turn) {
	if (!ITEMS[item].targeted) return [];
	const me = s.rockets[seat];
	const last = lastPosition(s);
	const targets = [];
	s.rockets.forEach((other, i) => {
		if (i === seat || other.shielded || i === me.lastTarget) return;
		if (other.position === last) return;
		if (item === "tractor-beam" && other.position <= 1) return;
		if (item === "quantum-swap") {
			const ahead = other.position - me.position;
			if (ahead <= 0 || ahead > 15) return;
			if (other.position >= s.board.size - 10) return;
		}
		targets.push(i);
	});
	return targets;
}
/** The nearest wormhole mouth ahead of a square, or null. */
function nextWormhole(s, from) {
	for (let n = from + 1; n < s.board.size; n++) if (s.board.squares[n]?.kind === "wormhole") return n;
	return null;
}
/** Why an item can't be used right now, or null if it can. */
function itemProblem(s, item, seat = s.turn) {
	const r = s.rockets[seat];
	if (s.phase !== "ready" || seat !== s.turn) return "It isn't your turn.";
	if (!r.items.includes(item)) return "You don't have that item.";
	if (s.turnInfo.itemUsed) return "You can only use one item a turn.";
	if (s.turnInfo.rolled) return "Use items before you roll.";
	if (ITEMS[item].automatic) return "That one works by itself.";
	if (item === "repair-kit" && !r.gravity && !r.anchored) return "Nothing to repair.";
	if (item === "warp-key" && nextWormhole(s, r.position) === null) return "No wormholes ahead.";
	if (item === "space-mine") {
		if (s.mines.some((m) => m.owner === seat)) return "You already have a mine out there.";
		if (r.position <= 1) return "You can't leave a mine on Earth.";
		if (s.mines.some((m) => m.square === r.position)) return "There's already a mine here.";
	}
	if (ITEMS[item].targeted && validTargets(s, item, seat).length === 0) return "No rockets you can aim at.";
	return null;
}
/** True if the rocket whose turn it is may send its charge answer now (maths on, after its first turn, before rolling, once). */
function canCharge(s) {
	return s.settings.maths && s.phase === "ready" && !s.turnInfo.rolled && !s.turnInfo.chargeDone && s.rockets[s.turn].hasPlayed === true;
}
/** The items this rocket could use right now. */
function usableItems(s, seat = s.turn) {
	return [...new Set(s.rockets[seat].items)].filter((item) => itemProblem(s, item, seat) === null);
}
/**
* How far a die roll moves this rocket, and what changed it.
* Order: Navigator picks the die; doubles (Hyperdrive, slingshot); halves rounded up
* (heavy gravity, Gravity Anchor); then pluses (Booster, low gravity, solar wind). Never 0.
*/
function stepsFor(r, t, die) {
	let steps = die;
	const changes = [];
	if (t.hyperdrive) {
		steps *= 2;
		changes.push("hyperdrive");
	}
	if (r.gravity?.kind === "slingshot") {
		steps *= 2;
		changes.push("slingshot");
	}
	if (r.gravity?.kind === "heavy") {
		steps = Math.ceil(steps / 2);
		changes.push("heavy-gravity");
	}
	if (r.anchored) {
		steps = Math.ceil(steps / 2);
		changes.push("gravity-anchor");
	}
	if (t.booster) {
		steps += 2;
		changes.push("booster");
	}
	if (t.mathsCharge) {
		steps += 2;
		changes.push("maths-charge");
	}
	if (r.gravity?.kind === "low") {
		steps += 2;
		changes.push("low-gravity");
	}
	if (r.solarWind) {
		steps += 1;
		changes.push("solar-wind");
	}
	return {
		steps: Math.max(1, steps),
		changes
	};
}
/** Where moving this many squares forward from a square ends, before any square acts. */
function moveTarget(s, from, steps) {
	const size = s.board.size;
	const to = from + steps;
	if (to <= size) return {
		to,
		bounced: false
	};
	if (s.settings.finish === "any") return {
		to: size,
		bounced: false
	};
	return {
		to: Math.max(1, size - (to - size)),
		bounced: true
	};
}
/** Everyone's place by how far they got (a docked rocket is always 1st). Ties share. */
function placesFor(s) {
	return s.rockets.map((r) => 1 + s.rockets.filter((o) => o.position > r.position).length);
}
/** True if landing here would make something happen (used for the chain cap). */
function somethingAt(s, seat, n) {
	if (n >= s.board.size) return false;
	if (s.mines.some((m) => m.square === n && m.owner !== seat)) return true;
	if (s.asteroids.includes(n)) return true;
	if (s.comet && cometTail(s.comet).includes(n)) return true;
	const square = s.board.squares[n];
	return square !== void 0 && square.kind !== "nebula";
}
var Game = class {
	s;
	dice;
	events;
	constructor(s, dice, events) {
		this.s = s;
		this.dice = dice;
		this.events = events;
	}
	get seat() {
		return this.s.turn;
	}
	get me() {
		return this.s.rockets[this.s.turn];
	}
	emit(event) {
		this.events.push(event);
	}
	act(action) {
		const s = this.s;
		if (s.phase === "over") throw new SpaceRuleError("This game is over.");
		switch (action.kind) {
			case "use-item": return this.useItem(action.item, action.target, action.value);
			case "roll":
				if (s.phase !== "ready") throw new SpaceRuleError("Make your choice first.");
				return this.roll();
			case "charge":
				if (!canCharge(s)) throw new SpaceRuleError("There's no charge question to answer now.");
				s.turnInfo.chargeDone = true;
				if (action.right) s.turnInfo.mathsCharge = true;
				return this.emit({
					kind: "charge",
					seat: this.seat,
					right: action.right
				});
			case "choose":
				if (s.phase !== "choice" || !s.pending) throw new SpaceRuleError("There's nothing to choose.");
				return this.choose(action.option);
			case "timeout":
				this.emit({
					kind: "timeout",
					seat: this.seat
				});
				if (s.phase === "choice" && s.pending) return this.choose(defaultOption(s.pending));
				return this.roll();
			default: throw new SpaceRuleError("That isn't something you can do.");
		}
	}
	useItem(item, target, value) {
		const problem = ITEMS[item] ? itemProblem(this.s, item) : "That isn't an item.";
		if (problem) throw new SpaceRuleError(problem);
		const s = this.s;
		const me = this.me;
		if (ITEMS[item].targeted) {
			if (target === void 0 || !validTargets(s, item).includes(target)) throw new SpaceRuleError("You can't aim at that rocket.");
		}
		if (item === "navigator" && !(Number.isInteger(value) && value >= 1 && value <= 6)) throw new SpaceRuleError("Pick a number from 1 to 6.");
		me.items.splice(me.items.indexOf(item), 1);
		s.turnInfo.itemUsed = true;
		this.emit({
			kind: "item-used",
			seat: this.seat,
			item,
			...target !== void 0 && ITEMS[item].targeted ? { target } : {},
			...item === "navigator" ? { value } : {}
		});
		switch (item) {
			case "booster":
				s.turnInfo.booster = true;
				return;
			case "hyperdrive":
				s.turnInfo.hyperdrive = true;
				return;
			case "navigator":
				s.turnInfo.navigator = value;
				return;
			case "repair-kit":
				me.gravity = null;
				me.anchored = false;
				this.emit({
					kind: "repaired",
					seat: this.seat
				});
				return;
			case "space-mine":
				s.mines.push({
					square: me.position,
					owner: this.seat,
					round: s.round
				});
				this.emit({
					kind: "mine-placed",
					seat: this.seat,
					square: me.position
				});
				return;
			case "tractor-beam": {
				const other = s.rockets[target];
				const from = other.position;
				other.position = Math.max(1, from - 3);
				this.emit({
					kind: "pushed",
					seat: target,
					from,
					to: other.position,
					by: "tractor-beam",
					source: this.seat
				});
				this.hit(target);
				return;
			}
			case "gravity-anchor":
				s.rockets[target].anchored = true;
				this.emit({
					kind: "anchored",
					seat: target,
					source: this.seat
				});
				this.hit(target);
				return;
			case "quantum-swap": {
				const other = s.rockets[target];
				const [mine, theirs] = [me.position, other.position];
				me.position = theirs;
				other.position = mine;
				this.emit({
					kind: "swapped",
					seat: this.seat,
					target,
					from: mine,
					to: theirs
				});
				this.hit(target);
				return;
			}
			case "warp-key": {
				const mouth = nextWormhole(s, me.position);
				this.moveMe(mouth, "warp-key");
				return this.afterMove();
			}
			case "rescue-beacon":
				this.moveMe(Math.min(s.board.size, me.position + 10), "rescue-beacon");
				return this.afterMove();
			default: throw new SpaceRuleError("That works by itself.");
		}
	}
	/** A hinder hit this rocket: it's shielded until its next turn. */
	hit(target) {
		this.s.rockets[target].shielded = true;
		this.me.lastTarget = target;
	}
	gainItem(seat, tier, from, item) {
		const got = item ?? pickWeighted(this.dice, ITEM_TIERS[tier]);
		const r = this.s.rockets[seat];
		if (r.items.length < 3) {
			r.items.push(got);
			this.emit({
				kind: "item-gained",
				seat,
				item: got,
				from
			});
		} else if (seat === this.seat && from !== "rescue") this.ask({
			kind: "inventory",
			item: got
		});
		else this.emit({
			kind: "pockets-full",
			seat,
			item: got
		});
	}
	roll() {
		const s = this.s;
		const me = this.me;
		if (me.binary && s.turnInfo.navigator === null) {
			me.binary = false;
			const two = [this.dice(6), this.dice(6)];
			this.emit({
				kind: "dice",
				seat: this.seat,
				dice: two
			});
			this.ask({
				kind: "binary",
				dice: two
			});
			return;
		}
		const die = s.turnInfo.navigator ?? this.dice(6);
		if (s.turnInfo.navigator === null) this.emit({
			kind: "dice",
			seat: this.seat,
			dice: [die]
		});
		this.rollWith(die, s.turnInfo.navigator === null);
	}
	rollWith(die, realDie) {
		const s = this.s;
		const me = this.me;
		const t = s.turnInfo;
		const { steps, changes } = stepsFor(me, t, die);
		this.emit({
			kind: "roll",
			seat: this.seat,
			die,
			steps,
			changes
		});
		t.booster = t.hyperdrive = false;
		t.mathsCharge = false;
		t.navigator = null;
		me.anchored = false;
		me.solarWind = false;
		if (me.gravity && --me.gravity.rolls <= 0) me.gravity = null;
		t.rolled = true;
		t.rolledSix = realDie && die === 6;
		t.effects = 0;
		const { to, bounced } = moveTarget(s, me.position, steps);
		this.emit({
			kind: "move",
			seat: this.seat,
			from: me.position,
			to,
			cause: bounced ? "bounce" : "roll",
			...bounced ? { bounced } : {}
		});
		me.position = to;
		this.land();
		this.afterMove();
	}
	/** Moves the rocket whose turn it is (by an item or a square), then lets squares act. */
	moveMe(to, cause) {
		const me = this.me;
		this.s.turnInfo.effects = 0;
		this.emit({
			kind: "move",
			seat: this.seat,
			from: me.position,
			to,
			cause
		});
		me.position = to;
		this.land();
	}
	/** Lets the square the rocket landed on act, and the next, up to CHAIN_CAP. */
	land() {
		const s = this.s;
		const me = this.me;
		const seat = this.seat;
		for (let guard = 0;; guard++) {
			if (guard > SAFETY_STOP) throw new Error("Wormholes & Black Holes: safety stop reached");
			const n = me.position;
			if (n >= s.board.size) {
				this.emit({
					kind: "docked",
					seat
				});
				this.endGame("docked");
				return;
			}
			if (!somethingAt(s, seat, n)) return;
			if (s.turnInfo.effects >= 3) {
				this.emit({
					kind: "chain-cap",
					seat,
					square: n
				});
				return;
			}
			s.turnInfo.effects++;
			const mine = s.mines.find((m) => m.square === n && m.owner !== seat);
			if (mine) {
				s.mines.splice(s.mines.indexOf(mine), 1);
				me.position = Math.max(1, n - 3);
				this.emit({
					kind: "pushed",
					seat,
					from: n,
					to: me.position,
					by: "space-mine",
					source: mine.owner
				});
				continue;
			}
			if (s.asteroids.includes(n)) {
				this.emit({
					kind: "asteroid",
					seat,
					square: n
				});
				if (me.items.length > 0) {
					this.emit({
						kind: "item-lost",
						seat,
						item: me.items.pop()
					});
					return;
				}
				me.position = Math.max(1, n - 1);
				this.emit({
					kind: "move",
					seat,
					from: n,
					to: me.position,
					cause: "bounce"
				});
				continue;
			}
			if (s.comet && cometTail(s.comet).includes(n)) {
				me.position = s.comet.head;
				this.emit({
					kind: "comet",
					seat,
					from: n,
					to: me.position
				});
				continue;
			}
			const square = s.board.squares[n];
			switch (square.kind) {
				case "wormhole":
					if (s.settings.maths) return this.ask({
						kind: "question",
						square: n
					});
					me.position = square.to;
					this.emit({
						kind: "wormhole",
						seat,
						from: n,
						to: square.to
					});
					continue;
				case "black-hole": {
					const ff = me.items.indexOf("force-field");
					if (ff >= 0) {
						me.items.splice(ff, 1);
						this.emit({
							kind: "force-field",
							seat,
							square: n
						});
						return;
					}
					if (s.settings.maths) return this.ask({
						kind: "question",
						square: n,
						moment: "black-hole"
					});
					this.fallIn(n, square.to);
					continue;
				}
				case "star":
					this.emit({
						kind: "star",
						seat,
						square: n,
						star: square.star
					});
					if (this.star(square.star, n)) continue;
					return;
				case "gravity":
					me.gravity = {
						kind: square.gravity,
						rolls: square.gravity === "slingshot" ? 1 : 2
					};
					this.emit({
						kind: "gravity",
						seat,
						gravity: square.gravity,
						source: "square"
					});
					return;
				case "gate": return this.ask({
					kind: "gate",
					square: n,
					twin: square.twin
				});
				case "mystery": return this.ask({
					kind: "mystery",
					square: n
				});
				case "nebula": return;
			}
		}
	}
	/** Falls into the black hole at `n`: half way with an Escape Pod (used up), else all the way. */
	fallIn(n, to) {
		const me = this.me;
		const pod = me.items.indexOf("escape-pod");
		if (pod >= 0) {
			me.items.splice(pod, 1);
			me.position = n - halfFall(n, to);
			this.emit({
				kind: "black-hole",
				seat: this.seat,
				from: n,
				to: me.position,
				escapePod: true
			});
		} else {
			me.position = to;
			this.emit({
				kind: "black-hole",
				seat: this.seat,
				from: n,
				to
			});
		}
	}
	/** A star square acts. Returns true if it moved the rocket (so the new square acts too). */
	star(star, n) {
		const s = this.s;
		const me = this.me;
		const seat = this.seat;
		const tier = (base) => isLast(s, seat) ? betterTier(base) : base;
		switch (star) {
			case "red-dwarf":
				this.gainItem(seat, tier("common"), "star");
				return false;
			case "yellow-star":
				this.gainItem(seat, tier("random"), "star");
				return false;
			case "blue-giant":
				this.gainItem(seat, "rare", "star");
				return false;
			case "white-dwarf":
				this.gainItem(seat, "common", "star", "force-field");
				return false;
			case "binary-star":
				me.binary = true;
				this.emit({
					kind: "binary-ready",
					seat
				});
				return false;
			case "neutron-star":
				me.gravity = {
					kind: "heavy",
					rolls: 2
				};
				this.emit({
					kind: "gravity",
					seat,
					gravity: "heavy",
					source: "neutron-star"
				});
				return false;
			case "pulsar":
				this.pushNear(n, 5, 2, "pulsar");
				return false;
			case "supernova":
				this.pushNear(n, 10, 2, "supernova");
				s.board.squares[n] = { kind: "nebula" };
				this.emit({
					kind: "supernova-spent",
					square: n
				});
				me.position = Math.min(s.board.size, n + 5);
				this.emit({
					kind: "move",
					seat,
					from: n,
					to: me.position,
					cause: "supernova"
				});
				return true;
			case "matariki":
				for (let i = 1; i < s.rockets.length; i++) this.gainItem((seat + i) % s.rockets.length, "common", "matariki");
				this.gainItem(seat, "common", "matariki");
				return false;
		}
	}
	/** Every other rocket within `range` squares (either way) goes back. */
	pushNear(n, range, push, by) {
		this.s.rockets.forEach((r, i) => {
			if (i === this.seat || Math.abs(r.position - n) > range || r.position <= 1) return;
			const from = r.position;
			r.position = Math.max(1, from - push);
			this.emit({
				kind: "pushed",
				seat: i,
				from,
				to: r.position,
				by,
				source: this.seat
			});
		});
	}
	ask(pending) {
		this.s.phase = "choice";
		this.s.pending = pending;
		this.emit({
			kind: "choice",
			seat: this.seat,
			pending
		});
	}
	choose(option) {
		const s = this.s;
		const me = this.me;
		const seat = this.seat;
		const pending = s.pending;
		if (!Number.isInteger(option) || !choiceOptions(pending).includes(option)) throw new SpaceRuleError("That isn't one of the choices.");
		s.phase = "ready";
		s.pending = null;
		switch (pending.kind) {
			case "binary": return this.rollWith(pending.dice[option], true);
			case "gate":
				if (option === 1) {
					me.position = pending.twin;
					this.emit({
						kind: "gate",
						seat,
						from: pending.square,
						to: pending.twin
					});
				} else this.emit({
					kind: "gate-stay",
					seat,
					square: pending.square
				});
				return this.afterMove();
			case "mystery": {
				const offset = pickWeighted(this.dice, MYSTERY_OFFSETS);
				const to = Math.min(s.board.size - 1, Math.max(2, pending.square + offset));
				me.position = to;
				this.emit({
					kind: "mystery",
					seat,
					card: option,
					from: pending.square,
					to
				});
				this.land();
				return this.afterMove();
			}
			case "inventory":
				if (option === 3) this.emit({
					kind: "item-declined",
					seat,
					item: pending.item
				});
				else {
					const [dropped] = me.items.splice(option, 1, pending.item);
					this.emit({
						kind: "item-swapped",
						seat,
						dropped,
						item: pending.item
					});
				}
				return this.afterMove();
			case "question": {
				const right = option === 1;
				const moment = pending.moment ?? "wormhole";
				if (moment === "black-hole") {
					const square = s.board.squares[pending.square];
					if (right) {
						me.position = pending.square - halfFall(pending.square, square.to);
						this.emit({
							kind: "question",
							seat,
							correct: true,
							from: pending.square,
							to: me.position,
							moment
						});
					} else {
						this.emit({
							kind: "question",
							seat,
							correct: false,
							from: pending.square,
							to: pending.square,
							moment
						});
						this.fallIn(pending.square, square.to);
					}
					this.land();
					return this.afterMove();
				}
				const square = s.board.squares[pending.square];
				const bonus = square.to + 3;
				const to = right && bonus < s.board.size && !isLink(s.board.squares[bonus]) ? bonus : square.to;
				me.position = to;
				this.emit({
					kind: "question",
					seat,
					correct: right,
					from: pending.square,
					to,
					...pending.moment ? { moment } : {}
				});
				this.land();
				return this.afterMove();
			}
		}
	}
	/** After a move (or a choice) has finished: wait for a choice, carry on the turn, or end it. */
	afterMove() {
		const s = this.s;
		if (s.phase === "over" || s.phase === "choice") return;
		if (!s.turnInfo.rolled) return;
		const t = s.turnInfo;
		if (s.settings.rollAgainOnSix && t.rolledSix && !t.rollAgainUsed) {
			t.rollAgainUsed = true;
			t.rolled = false;
			t.rolledSix = false;
			this.emit({
				kind: "roll-again",
				seat: this.seat
			});
			return;
		}
		this.nextTurn();
	}
	nextTurn() {
		const s = this.s;
		s.turnsTaken++;
		if (s.settings.maths) this.me.hasPlayed = true;
		s.turn = (s.turn + 1) % s.rockets.length;
		if (s.turn === 0) {
			this.newRound();
			if (s.phase === "over") return;
		}
		s.turnInfo = newTurnInfo();
		const me = this.me;
		me.shielded = false;
		this.emit({
			kind: "turn-start",
			seat: s.turn,
			round: s.round
		});
		if (s.settings.mode === "cosmic" && isLast(s, s.turn) && leaderPosition(s) - me.position >= 30 && (me.beaconRound === null || s.round - me.beaconRound >= 8) && me.items.length < 3 && !me.items.includes("rescue-beacon")) {
			me.beaconRound = s.round;
			this.gainItem(s.turn, "common", "rescue", "rescue-beacon");
		}
	}
	newRound() {
		const s = this.s;
		if (s.round >= missionRounds(s)) {
			this.endGame("mission-clock");
			return;
		}
		s.round++;
		s.asteroids = [];
		this.emit({
			kind: "round-start",
			round: s.round
		});
		const roundsLeft = missionRounds(s) - s.round + 1;
		if (roundsLeft === 5) this.emit({
			kind: "fuel-warning",
			roundsLeft
		});
		if (s.comet) {
			s.comet = moveComet(s.comet, s.board.size);
			this.emit({
				kind: "comet-moved",
				head: s.comet.head
			});
		}
		for (const mine of [...s.mines]) if (s.round - mine.round >= 5) {
			s.mines.splice(s.mines.indexOf(mine), 1);
			this.emit({
				kind: "mine-fizzled",
				owner: mine.owner,
				square: mine.square
			});
		}
		if (s.settings.cosmicEvents && (s.round - 1) % 5 === 0) this.cosmicEvent();
	}
	cosmicEvent() {
		const s = this.s;
		const event = pickWeighted(this.dice, [
			["solar-wind", 1],
			["meteor-shower", 1],
			["wormhole-shift", 1]
		]);
		if (event === "solar-wind") {
			for (const r of s.rockets) r.solarWind = true;
			this.emit({
				kind: "cosmic",
				event
			});
		} else if (event === "meteor-shower") {
			const empty = [];
			for (let n = 2; n < s.board.size; n++) if (!somethingAt(s, -1, n) && !s.rockets.some((r) => r.position === n)) empty.push(n);
			const squares = [];
			for (let i = 0; i < 5 && empty.length > 0; i++) squares.push(empty.splice(this.dice(empty.length) - 1, 1)[0]);
			s.asteroids = squares.sort((a, b) => a - b);
			this.emit({
				kind: "cosmic",
				event,
				squares: s.asteroids
			});
		} else {
			const wormholes = Object.entries(s.board.squares).filter(([, sq]) => sq.kind === "wormhole").map(([n]) => Number(n));
			if (wormholes.length === 0) return this.emit({
				kind: "cosmic",
				event
			});
			const wormhole = wormholes[this.dice(wormholes.length) - 1];
			const square = s.board.squares[wormhole];
			const options = [];
			for (let d = -5; d <= 5; d++) {
				const to = square.to + d;
				if (d !== 0 && to > wormhole + 1 && to < s.board.size && s.board.squares[to] === void 0) options.push(to);
			}
			if (options.length === 0) return this.emit({
				kind: "cosmic",
				event,
				wormhole,
				from: square.to,
				to: square.to
			});
			const to = options[this.dice(options.length) - 1];
			this.emit({
				kind: "cosmic",
				event,
				wormhole,
				from: square.to,
				to
			});
			square.to = to;
		}
	}
	endGame(ending) {
		const s = this.s;
		s.phase = "over";
		s.pending = null;
		s.ending = ending;
		s.places = placesFor(s);
		this.emit({
			kind: "game-over",
			ending,
			places: s.places
		});
	}
};
/** How far an Escape Pod (or a right answer) saves you from a black hole at `n` going to `to`. */
function halfFall(n, to) {
	return Math.max(1, Math.floor((n - to) / 2));
}
/** The options a choice has (see SpaceAction). */
function choiceOptions(pending) {
	switch (pending.kind) {
		case "gate": return [0, 1];
		case "mystery": return [
			0,
			1,
			2
		];
		case "inventory": return [
			0,
			1,
			2,
			3
		];
		case "binary": return [0, 1];
		case "question": return [0, 1];
	}
}
/** What happens when a choice times out: stay, card 1, keep your items, the higher die, "wrong". */
function defaultOption(pending) {
	switch (pending.kind) {
		case "gate": return 0;
		case "mystery": return 0;
		case "inventory": return 3;
		case "binary": return pending.dice[1] > pending.dice[0] ? 1 : 0;
		case "question": return 0;
	}
}
//#endregion
//#region shared/space/names.ts
var BOT_NAMES = {
	"very-easy": "Cadet",
	easy: "Pilot",
	medium: "Commander"
};
var ORDINAL = [
	"",
	"1st",
	"2nd",
	"3rd",
	"4th"
];
//#endregion
//#region shared/space/bot.ts
/** How often each bot answers Mission Control's questions right (so maths doesn't just beat bots). */
var BOT_MATHS = {
	"very-easy": .6,
	easy: .75,
	medium: .9
};
/** How much a bot likes holding each item (for "pockets full" choices). */
var ITEM_VALUE = {
	"rescue-beacon": 10,
	navigator: 9,
	hyperdrive: 8,
	"quantum-swap": 7,
	"warp-key": 6,
	"force-field": 6,
	booster: 4,
	"escape-pod": 4,
	"tractor-beam": 3,
	"gravity-anchor": 3,
	"space-mine": 2,
	"repair-kit": 2
};
/**
* Roughly how good it is to end up on a square after moving this many steps: just the
* wormhole, black hole, comet or mine there (not chains). Docking scores highest.
*/
function landingValue(s, seat, steps) {
	const r = s.rockets[seat];
	const { to } = moveTarget(s, r.position, steps);
	const size = s.board.size;
	if (to >= size) return size + 20;
	const square = s.board.squares[to];
	if (s.mines.some((m) => m.square === to && m.owner !== seat)) return to - 3;
	if (s.comet && cometTail(s.comet).includes(to)) return s.comet.head;
	if (square?.kind === "wormhole") return square.to;
	if (square?.kind === "black-hole") {
		if (r.items.includes("force-field")) return to - 1;
		if (r.items.includes("escape-pod")) return to - Math.max(1, Math.floor((to - square.to) / 2));
		return square.to;
	}
	if (square?.kind === "star") return to + 1.5;
	if (square?.kind === "gate" && square.twin > to) return square.twin;
	return to;
}
/** The average landing value over the six die faces, with these turn boosts. */
function averageLanding(s, seat, boosts) {
	const t = {
		...s.turnInfo,
		...boosts
	};
	let total = 0;
	for (let die = 1; die <= 6; die++) total += landingValue(s, seat, stepsFor(s.rockets[seat], t, die).steps);
	return total / 6;
}
function pick(random, list) {
	return list[Math.floor(random() * list.length)];
}
/** The target a bot aims a hinder at: Commander and Pilot pick whoever is furthest ahead. */
function bestTarget(s, item) {
	return validTargets(s, item).reduce((best, i) => s.rockets[i].position > s.rockets[best].position ? i : best);
}
function itemPlans(s, level) {
	const seat = s.turn;
	const me = s.rockets[seat];
	const size = s.board.size;
	const commander = level === "medium";
	const plain = averageLanding(s, seat, {});
	const plans = [];
	for (const item of usableItems(s)) switch (item) {
		case "rescue-beacon":
			plans.push({
				action: {
					kind: "use-item",
					item
				},
				worth: 10
			});
			break;
		case "repair-kit":
			plans.push({
				action: {
					kind: "use-item",
					item
				},
				worth: me.gravity?.kind === "heavy" || me.anchored ? 3 : 0
			});
			break;
		case "booster":
			plans.push({
				action: {
					kind: "use-item",
					item
				},
				worth: averageLanding(s, seat, { booster: true }) - plain
			});
			break;
		case "hyperdrive":
			plans.push({
				action: {
					kind: "use-item",
					item
				},
				worth: averageLanding(s, seat, { hyperdrive: true }) - plain
			});
			break;
		case "navigator": {
			let best = 1;
			let bestValue = -Infinity;
			for (let value = 1; value <= 6; value++) {
				const v = landingValue(s, seat, stepsFor(me, s.turnInfo, value).steps);
				if (v > bestValue) [best, bestValue] = [value, v];
			}
			const worth = commander && !(bestValue > size) && bestValue - plain < 12 ? 0 : bestValue - plain;
			plans.push({
				action: {
					kind: "use-item",
					item,
					value: best
				},
				worth
			});
			break;
		}
		case "warp-key": {
			const mouth = nextWormhole(s, me.position);
			const square = s.board.squares[mouth];
			plans.push({
				action: {
					kind: "use-item",
					item
				},
				worth: square.to - me.position - (commander ? 4 : 2)
			});
			break;
		}
		case "quantum-swap": {
			const target = bestTarget(s, item);
			const gain = s.rockets[target].position - me.position;
			plans.push({
				action: {
					kind: "use-item",
					item,
					target
				},
				worth: gain - (commander ? 5 : 3)
			});
			break;
		}
		case "tractor-beam":
		case "gravity-anchor": {
			const target = bestTarget(s, item);
			const ahead = s.rockets[target].position > me.position;
			const leader = s.rockets.every((r) => r.position <= s.rockets[target].position);
			const worth = !ahead ? 0 : item === "tractor-beam" ? 2 : 1.5;
			plans.push({
				action: {
					kind: "use-item",
					item,
					target
				},
				worth: commander && !leader ? 0 : worth
			});
			break;
		}
		case "space-mine": {
			const chasers = s.rockets.filter((r, i) => i !== seat && me.position - r.position >= 1 && me.position - r.position <= 6).length;
			plans.push({
				action: {
					kind: "use-item",
					item
				},
				worth: chasers > 0 ? 1.2 : 0
			});
			break;
		}
	}
	return plans;
}
/** What a bot does next, when it's its turn (or its choice). `random` gives 0–1. */
function botAction(s, level, random) {
	if (s.phase === "choice" && s.pending) return {
		kind: "choose",
		option: botChoice(s, level, random)
	};
	if (canCharge(s)) return {
		kind: "charge",
		right: random() < BOT_MATHS[level]
	};
	if (level === "very-easy") {
		const usable = usableItems(s);
		if (usable.length > 0 && random() < .4) {
			const item = pick(random, usable);
			const targets = validTargets(s, item);
			return {
				kind: "use-item",
				item,
				...targets.length > 0 ? { target: pick(random, targets) } : {},
				...item === "navigator" ? { value: 1 + Math.floor(random() * 6) } : {}
			};
		}
		return { kind: "roll" };
	}
	const plans = itemPlans(s, level).filter((p) => p.worth >= 1);
	if (plans.length === 0) return { kind: "roll" };
	return plans.reduce((best, p) => p.worth > best.worth ? p : best).action;
}
function botChoice(s, level, random) {
	const pending = s.pending;
	const seat = s.turn;
	if (pending.kind === "question") return random() < BOT_MATHS[level] ? 1 : 0;
	if (level === "very-easy") return pick(random, choiceOptions(pending));
	switch (pending.kind) {
		case "gate": return pending.twin > pending.square ? 1 : 0;
		case "mystery": return Math.floor(random() * 3);
		case "binary": {
			const [a, b] = pending.dice.map((die) => landingValue(s, seat, stepsFor(s.rockets[seat], s.turnInfo, die).steps));
			return b > a ? 1 : 0;
		}
		case "inventory": {
			const items = s.rockets[seat].items;
			let worst = 0;
			items.forEach((item, i) => {
				if (ITEM_VALUE[item] < ITEM_VALUE[items[worst]]) worst = i;
			});
			return ITEM_VALUE[pending.item] > ITEM_VALUE[items[worst]] ? worst : 3;
		}
	}
}
//#endregion
//#region shared/space/galaxy.ts
/**
* Random Galaxy: boards made by a generator that follows the fairness rules, named by easy
* "galaxy codes" like Comet-Kiwi-48 so a whole class can type one in and play the same board.
*/
var SPACE_WORDS = [
	"Comet",
	"Rocket",
	"Nova",
	"Orbit",
	"Lunar",
	"Solar",
	"Star",
	"Astro",
	"Nebula",
	"Quasar",
	"Meteor",
	"Galaxy",
	"Cosmo",
	"Pulsar",
	"Rover",
	"Saturn",
	"Jupiter",
	"Mars",
	"Venus",
	"Pluto",
	"Aurora",
	"Eclipse",
	"Zenith",
	"Photon",
	"Vega",
	"Sirius",
	"Titan",
	"Apollo",
	"Gemini",
	"Orion",
	"Halley",
	"Kepler"
];
var FRIENDLY_WORDS = [
	"Kiwi",
	"Kea",
	"Weka",
	"Ruru",
	"Moa",
	"Kauri",
	"Rimu",
	"Tuatara",
	"Fantail",
	"Fern",
	"Penguin",
	"Gecko",
	"Dolphin",
	"Orca",
	"Whale",
	"Seal",
	"Gannet",
	"Albatross",
	"Pipi",
	"Kelp",
	"Pavlova",
	"Jandal",
	"Glacier",
	"Volcano",
	"Harbour",
	"Otter",
	"Falcon",
	"Robin",
	"Panda",
	"Tiger",
	"Koala",
	"Puffin"
];
/** How many different galaxy codes there are (32 × 32 × 90 = 92,160). */
var GALAXY_CODE_COUNT = SPACE_WORDS.length * FRIENDLY_WORDS.length * 90;
/** Galaxy code number 0, 1, 2… as words: "Comet-Kiwi-10". */
function galaxyCodeAt(index) {
	const n = (Math.floor(index) % GALAXY_CODE_COUNT + GALAXY_CODE_COUNT) % GALAXY_CODE_COUNT;
	const number = 10 + n % 90;
	const rest = Math.floor(n / 90);
	return `${SPACE_WORDS[Math.floor(rest / FRIENDLY_WORDS.length)]}-${FRIENDLY_WORDS[rest % FRIENDLY_WORDS.length]}-${number}`;
}
/**
* Tidies what a student typed into a galaxy code, or null if it isn't one.
* Forgives capitals, spaces instead of dashes and extra spaces: "comet kiwi 48" works.
*/
function parseGalaxyCode(text) {
	const parts = text.trim().split(/[\s\-_.]+/).filter(Boolean);
	if (parts.length !== 3) return null;
	const find = (words, word) => words.find((w) => w.toLowerCase() === word.toLowerCase());
	const space = find(SPACE_WORDS, parts[0]);
	const friendly = find(FRIENDLY_WORDS, parts[1]);
	const number = /^\d{2}$/.test(parts[2]) ? Number(parts[2]) : NaN;
	if (!space || !friendly || !(number >= 10 && number <= 99)) return null;
	return `${space}-${friendly}-${number}`;
}
/** A new random galaxy code. */
function randomGalaxyCode(dice) {
	return galaxyCodeAt(dice(GALAXY_CODE_COUNT) - 1);
}
/** Today's date in New Zealand as "2026-10-15", so "Galaxy of the day" changes at NZ midnight. */
function nzDateKey(date) {
	return new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland" }).format(date);
}
/** Everyone gets the same galaxy on the same NZ day. */
function galaxyOfTheDay(date) {
	return galaxyCodeAt(seededDice(`galaxy-of-the-day:${nzDateKey(date)}`)(GALAXY_CODE_COUNT) - 1);
}
var ALL_STARS = [
	["red-dwarf", 4],
	["yellow-star", 3],
	["blue-giant", 1],
	["white-dwarf", 2],
	["binary-star", 2],
	["neutron-star", 2],
	["pulsar", 1],
	["supernova", 1],
	["matariki", 1]
];
var RANDOM_GALAXY = {
	100: {
		size: 100,
		wormholes: 8,
		blackHoles: 8,
		wormholeLength: [8, 30],
		blackHoleLength: [8, 30],
		stars: 10,
		starWeights: ALL_STARS,
		onlyOne: [
			"supernova",
			"matariki",
			"pulsar"
		],
		gravity: [
			"heavy",
			"low",
			"slingshot",
			"heavy"
		],
		gatePairs: 1,
		mystery: true,
		comet: true,
		missionRounds: 45,
		cosmicEvents: false,
		balanced: true,
		rolls: [26, 38]
	},
	50: {
		size: 50,
		wormholes: 4,
		blackHoles: 4,
		wormholeLength: [5, 15],
		blackHoleLength: [5, 15],
		stars: 5,
		starWeights: ALL_STARS,
		onlyOne: [
			"supernova",
			"matariki",
			"pulsar"
		],
		gravity: ["heavy", "low"],
		gatePairs: 1,
		mystery: true,
		comet: false,
		missionRounds: 30,
		cosmicEvents: false,
		balanced: true,
		rolls: [13, 18]
	}
};
var between = (dice, low, high) => low + dice(high - low + 1) - 1;
/** How far apart a pair of gates is, nearest and furthest. */
var GATE_GAP = {
	100: [8, 20],
	50: [5, 12]
};
/** One attempt at a board. Returns null if it ran out of room. */
function tryBoard(dice, recipe, id, name) {
	const { size } = recipe;
	const squares = {};
	const landings = /* @__PURE__ */ new Set();
	const taken = (n) => squares[n] !== void 0;
	const free = (n) => n >= 2 && n <= size - 1 && !taken(n) && !taken(n - 1) && !taken(n + 1) && !landings.has(n);
	const placeSpecial = (low, high) => {
		for (let attempt = 0; attempt < 60; attempt++) {
			const n = between(dice, Math.max(2, low), Math.min(size - 1, high));
			if (free(n)) return n;
		}
		return null;
	};
	const placeLink = (kind, [shortest, longest]) => {
		for (let attempt = 0; attempt < 80; attempt++) {
			const length = between(dice, shortest, longest);
			const from = kind === "wormhole" ? between(dice, 2, size - 1 - length) : between(dice, Math.max(6, 2 + length), size - 1);
			const to = kind === "wormhole" ? from + length : from - length;
			if (!free(from) || taken(to) || to === from) continue;
			squares[from] = {
				kind,
				to
			};
			landings.add(to);
			return true;
		}
		return false;
	};
	for (let i = 0; i < recipe.wormholes; i++) if (!placeLink("wormhole", recipe.wormholeLength)) return null;
	for (let i = 0; i < recipe.blackHoles; i++) if (!placeLink("black-hole", recipe.blackHoleLength)) return null;
	const [nearest, furthest] = GATE_GAP[size];
	for (let i = 0; i < recipe.gatePairs; i++) {
		let placed = false;
		for (let attempt = 0; attempt < 60 && !placed; attempt++) {
			const low = between(dice, 4, size - 4 - nearest);
			const high = low + between(dice, nearest, furthest);
			if (high > size - 4 || !free(low) || !free(high)) continue;
			squares[low] = {
				kind: "gate",
				twin: high
			};
			squares[high] = {
				kind: "gate",
				twin: low
			};
			placed = true;
		}
		if (!placed) return null;
	}
	if (recipe.mystery) {
		const n = placeSpecial(Math.floor(size * .2), Math.floor(size * .8));
		if (n === null) return null;
		squares[n] = { kind: "mystery" };
	}
	for (const gravity of recipe.gravity) {
		const n = placeSpecial(3, size - 3);
		if (n === null) return null;
		squares[n] = {
			kind: "gravity",
			gravity
		};
	}
	const placedStars = [];
	for (let i = 0; i < recipe.stars; i++) {
		const weights = recipe.starWeights.filter(([star]) => !(recipe.onlyOne.includes(star) && placedStars.includes(star)));
		const star = pickWeighted(dice, weights);
		const n = placeSpecial(3, size - 2);
		if (n === null) return null;
		squares[n] = {
			kind: "star",
			star
		};
		placedStars.push(star);
	}
	return {
		id,
		name,
		size,
		squares,
		comet: recipe.comet ? {
			head: between(dice, 20, size - 20),
			length: 5,
			speed: 3
		} : null,
		missionRounds: recipe.missionRounds,
		cosmicEvents: recipe.cosmicEvents
	};
}
/** Makes a board from any text. The same text and recipe always make the same board. */
function generateBoard(seed, recipe, id, name) {
	for (let attempt = 0; attempt < 500; attempt++) {
		const board = tryBoard(seededDice(`${seed}#${attempt}`), recipe, id, name);
		if (!board || checkBoard(board, { balanced: recipe.balanced }).length > 0) continue;
		const rolls = expectedRolls(board);
		if (!recipe.rolls || rolls >= recipe.rolls[0] && rolls <= recipe.rolls[1]) return board;
	}
	throw new Error(`Couldn't make a fair board from "${seed}"`);
}
/** The Random Galaxy for a galaxy code. */
function galaxyBoard(code, size) {
	const tidy = parseGalaxyCode(code);
	if (!tidy) throw new Error(`"${code}" isn't a galaxy code`);
	return generateBoard(`galaxy:${tidy}:${size}`, RANDOM_GALAXY[size], `galaxy-${size}`, `Random Galaxy ${tidy}`);
}
//#endregion
//#region shared/space/boards.ts
var DESIGNED_BOARD_IDS = [
	"inner-solar-system",
	"nebula",
	"deep-space",
	"asteroid-belt"
];
var DESIGNED_BOARDS = {
	"inner-solar-system": {
		id: "inner-solar-system",
		name: "Inner Solar System",
		size: 100,
		missionRounds: 40,
		cosmicEvents: false,
		comet: null,
		squares: {
			3: {
				kind: "wormhole",
				to: 27
			},
			8: {
				kind: "star",
				star: "yellow-star"
			},
			12: {
				kind: "star",
				star: "red-dwarf"
			},
			18: {
				kind: "wormhole",
				to: 37
			},
			21: {
				kind: "wormhole",
				to: 41
			},
			23: {
				kind: "wormhole",
				to: 33
			},
			28: {
				kind: "black-hole",
				to: 20
			},
			31: {
				kind: "black-hole",
				to: 17
			},
			36: {
				kind: "black-hole",
				to: 25
			},
			40: {
				kind: "star",
				star: "red-dwarf"
			},
			44: {
				kind: "wormhole",
				to: 57
			},
			48: {
				kind: "gravity",
				gravity: "heavy"
			},
			50: {
				kind: "wormhole",
				to: 73
			},
			56: {
				kind: "star",
				star: "blue-giant"
			},
			59: {
				kind: "wormhole",
				to: 82
			},
			62: {
				kind: "black-hole",
				to: 52
			},
			64: {
				kind: "star",
				star: "binary-star"
			},
			66: {
				kind: "wormhole",
				to: 80
			},
			70: {
				kind: "star",
				star: "matariki"
			},
			72: {
				kind: "wormhole",
				to: 96
			},
			75: {
				kind: "star",
				star: "red-dwarf"
			},
			77: {
				kind: "star",
				star: "white-dwarf"
			},
			79: {
				kind: "star",
				star: "red-dwarf"
			},
			81: {
				kind: "gravity",
				gravity: "slingshot"
			},
			83: {
				kind: "gravity",
				gravity: "low"
			},
			91: {
				kind: "gravity",
				gravity: "low"
			},
			93: {
				kind: "star",
				star: "yellow-star"
			},
			95: {
				kind: "black-hole",
				to: 84
			},
			99: {
				kind: "black-hole",
				to: 89
			}
		}
	},
	nebula: {
		id: "nebula",
		name: "Nebula",
		size: 100,
		missionRounds: 40,
		cosmicEvents: false,
		comet: null,
		squares: {
			6: {
				kind: "gravity",
				gravity: "slingshot"
			},
			9: {
				kind: "star",
				star: "white-dwarf"
			},
			13: {
				kind: "gravity",
				gravity: "heavy"
			},
			20: {
				kind: "star",
				star: "red-dwarf"
			},
			23: {
				kind: "wormhole",
				to: 41
			},
			25: {
				kind: "star",
				star: "yellow-star"
			},
			30: {
				kind: "star",
				star: "blue-giant"
			},
			33: {
				kind: "star",
				star: "red-dwarf"
			},
			35: {
				kind: "black-hole",
				to: 15
			},
			37: {
				kind: "star",
				star: "neutron-star"
			},
			39: {
				kind: "black-hole",
				to: 10
			},
			42: {
				kind: "black-hole",
				to: 17
			},
			44: {
				kind: "wormhole",
				to: 69
			},
			47: {
				kind: "black-hole",
				to: 38
			},
			49: {
				kind: "wormhole",
				to: 63
			},
			51: {
				kind: "wormhole",
				to: 65
			},
			53: {
				kind: "gravity",
				gravity: "heavy"
			},
			57: {
				kind: "black-hole",
				to: 34
			},
			61: {
				kind: "black-hole",
				to: 48
			},
			64: {
				kind: "gate",
				twin: 82
			},
			66: {
				kind: "wormhole",
				to: 84
			},
			68: {
				kind: "wormhole",
				to: 96
			},
			70: {
				kind: "wormhole",
				to: 95
			},
			73: { kind: "mystery" },
			78: {
				kind: "wormhole",
				to: 93
			},
			80: {
				kind: "black-hole",
				to: 55
			},
			82: {
				kind: "gate",
				twin: 64
			},
			85: {
				kind: "star",
				star: "yellow-star"
			},
			87: {
				kind: "star",
				star: "matariki"
			},
			89: {
				kind: "black-hole",
				to: 63
			},
			91: {
				kind: "gravity",
				gravity: "low"
			},
			94: {
				kind: "star",
				star: "binary-star"
			},
			97: {
				kind: "star",
				star: "white-dwarf"
			}
		}
	},
	"deep-space": {
		id: "deep-space",
		name: "Deep Space",
		size: 100,
		missionRounds: 45,
		cosmicEvents: true,
		comet: {
			head: 33,
			length: 5,
			speed: 3
		},
		squares: {
			4: {
				kind: "wormhole",
				to: 32
			},
			6: {
				kind: "wormhole",
				to: 24
			},
			9: {
				kind: "wormhole",
				to: 30
			},
			11: {
				kind: "star",
				star: "neutron-star"
			},
			13: {
				kind: "star",
				star: "binary-star"
			},
			16: {
				kind: "wormhole",
				to: 32
			},
			18: {
				kind: "wormhole",
				to: 53
			},
			21: {
				kind: "black-hole",
				to: 7
			},
			25: {
				kind: "star",
				star: "red-dwarf"
			},
			29: {
				kind: "black-hole",
				to: 17
			},
			31: {
				kind: "star",
				star: "red-dwarf"
			},
			33: {
				kind: "wormhole",
				to: 69
			},
			37: {
				kind: "black-hole",
				to: 10
			},
			44: {
				kind: "wormhole",
				to: 68
			},
			48: {
				kind: "wormhole",
				to: 75
			},
			51: {
				kind: "black-hole",
				to: 26
			},
			57: {
				kind: "star",
				star: "matariki"
			},
			59: { kind: "mystery" },
			62: {
				kind: "star",
				star: "blue-giant"
			},
			64: {
				kind: "star",
				star: "pulsar"
			},
			66: {
				kind: "gravity",
				gravity: "low"
			},
			70: {
				kind: "star",
				star: "yellow-star"
			},
			72: {
				kind: "black-hole",
				to: 43
			},
			74: {
				kind: "gravity",
				gravity: "slingshot"
			},
			78: {
				kind: "black-hole",
				to: 58
			},
			80: {
				kind: "star",
				star: "white-dwarf"
			},
			82: {
				kind: "gravity",
				gravity: "heavy"
			},
			85: {
				kind: "gravity",
				gravity: "heavy"
			},
			87: {
				kind: "gate",
				twin: 95
			},
			90: {
				kind: "black-hole",
				to: 61
			},
			93: {
				kind: "star",
				star: "supernova"
			},
			95: {
				kind: "gate",
				twin: 87
			},
			99: {
				kind: "black-hole",
				to: 84
			}
		}
	},
	"asteroid-belt": {
		id: "asteroid-belt",
		name: "Asteroid Belt",
		size: 50,
		missionRounds: 25,
		cosmicEvents: false,
		comet: null,
		squares: {
			5: {
				kind: "gravity",
				gravity: "heavy"
			},
			7: {
				kind: "wormhole",
				to: 14
			},
			9: {
				kind: "star",
				star: "white-dwarf"
			},
			12: {
				kind: "gravity",
				gravity: "low"
			},
			15: {
				kind: "wormhole",
				to: 23
			},
			18: {
				kind: "black-hole",
				to: 10
			},
			21: {
				kind: "black-hole",
				to: 11
			},
			24: {
				kind: "star",
				star: "yellow-star"
			},
			27: {
				kind: "black-hole",
				to: 19
			},
			30: {
				kind: "wormhole",
				to: 40
			},
			33: {
				kind: "gate",
				twin: 45
			},
			35: {
				kind: "wormhole",
				to: 46
			},
			37: {
				kind: "star",
				star: "binary-star"
			},
			39: {
				kind: "star",
				star: "yellow-star"
			},
			42: {
				kind: "star",
				star: "red-dwarf"
			},
			45: {
				kind: "gate",
				twin: 33
			},
			48: {
				kind: "black-hole",
				to: 38
			}
		}
	}
};
function isDesignedBoardId(value) {
	return DESIGNED_BOARD_IDS.includes(value);
}
function boardFor(choice) {
	if ("id" in choice) {
		if (!isDesignedBoardId(choice.id)) throw new Error(`No board called "${choice.id}"`);
		return DESIGNED_BOARDS[choice.id];
	}
	return galaxyBoard(choice.galaxy, choice.size);
}
//#endregion
//#region shared/space/replay.ts
/** Starts a bot game from its setup. */
function startSolo(setup) {
	const players = setup.bots + 1;
	const { state, events } = newGame(boardFor(setup.board), setup.settings, players);
	return {
		state,
		events,
		studentSeat: seededDice(`${setup.seed}:order`)(players) - 1,
		dice: seededDice(`${setup.seed}:dice`),
		botRandom: randomFromSeed(`${setup.seed}:bots`)
	};
}
//#endregion
//#region shared/space/save.ts
/** "roll", "charge:1" (right) or "charge:0", "choose:1", "use:booster", "use:tractor-beam@2", "use:navigator=6". */
function encodeAction(action) {
	switch (action.kind) {
		case "roll": return "roll";
		case "charge": return action.right ? "charge:1" : "charge:0";
		case "timeout": return "timeout";
		case "choose": return `choose:${action.option}`;
		case "use-item": return `use:${action.item}${action.target !== void 0 ? `@${action.target}` : ""}${action.value !== void 0 ? `=${action.value}` : ""}`;
	}
}
//#endregion
//#region src/games/space/soloRun.ts
/** A fresh seed for a game played on this device. */
function newSeed() {
	const bytes = /* @__PURE__ */ new Uint8Array(12);
	crypto.getRandomValues(bytes);
	return `local-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}
function startRun(setup) {
	const game = startSolo(setup);
	return {
		run: {
			setup,
			state: game.state,
			studentSeat: game.studentSeat,
			dice: game.dice,
			botDraws: 0,
			studentActions: [],
			passAndPlay: false,
			mathsAnswers: []
		},
		events: game.events
	};
}
/**
* Pass-and-play: 2–4 people take turns on one device. Seat 0 goes first. Never saved, so
* the seed is only for the dice.
*/
function startPassRun(setup, players) {
	const { state, events } = newGame(boardFor(setup.board), setup.settings, players);
	return {
		run: {
			setup: {
				...setup,
				bots: 0,
				level: "very-easy"
			},
			state,
			studentSeat: 0,
			dice: seededDice(`${setup.seed}:dice`),
			botDraws: 0,
			studentActions: [],
			passAndPlay: true,
			mathsAnswers: []
		},
		events
	};
}
/** True when a person (not a bot) is to move. */
var isStudentsTurn = (run) => run.state.phase !== "over" && (run.passAndPlay || run.state.turn === run.studentSeat);
/** Plays the student's action. Throws SpaceRuleError (with a message for the student) if it's not allowed. */
function studentPlay(run, action) {
	if (!isStudentsTurn(run)) throw new Error("Not the student’s turn");
	const { state, events } = play(run.state, action, run.dice);
	run.state = state;
	run.studentActions.push(action);
	return events;
}
function botQuestion(run) {
	return {
		state: run.state,
		level: run.setup.level,
		seed: run.setup.seed,
		draws: run.botDraws
	};
}
/** A bot's decision. The same question always gets the same answer, in a worker or on the page. */
function decideBot(question) {
	const stream = randomFromSeed(`${question.seed}:bots`);
	for (let i = 0; i < question.draws; i++) stream();
	let used = 0;
	return {
		action: botAction(question.state, question.level, () => {
			used++;
			return stream();
		}),
		draws: question.draws + used
	};
}
/** Plays a bot's decision. */
function botPlay(run, answer) {
	if (run.state.phase === "over" || isStudentsTurn(run)) throw new Error("Not a bot’s turn");
	const { state, events } = play(run.state, answer.action, run.dice);
	run.state = state;
	run.botDraws = answer.draws;
	return events;
}
//#endregion
//#region src/games/space/botThread.ts
/**
* Asks a Wormholes & Black Holes bot what to do. In the browser it thinks in a Web Worker;
* if workers aren't available (or one breaks), it thinks on the page instead. Both give
* exactly the same answer, because the decision only depends on the question.
*/
function onThePage(question) {
	return new Promise((resolve) => setTimeout(() => resolve(decideBot(question)), 0));
}
function startSpaceBot() {
	let worker = null;
	try {
		worker = new Worker(new URL(
			/* @vite-ignore */
			new URL("botWorker-BKHvjX6E.js", import.meta.url).href,
			"" + import.meta.url
		), { type: "module" });
	} catch {
		worker = null;
	}
	let nextId = 0;
	const waiting = /* @__PURE__ */ new Map();
	if (worker) {
		worker.onmessage = (event) => {
			waiting.get(event.data.id)?.(event.data.answer);
			waiting.delete(event.data.id);
		};
		worker.onerror = () => {
			worker?.terminate();
			worker = null;
			for (const answer of waiting.values()) answer(null);
			waiting.clear();
		};
	}
	return {
		async decide(question) {
			if (!worker) return onThePage(question);
			const id = nextId++;
			return await new Promise((resolve) => {
				waiting.set(id, resolve);
				worker.postMessage({
					id,
					question
				});
			}) ?? onThePage(question);
		},
		close() {
			worker?.terminate();
			worker = null;
		}
	};
}
//#endregion
//#region src/games/space/Dice.tsx
var import_jsx_runtime = require_jsx_runtime();
var PIPS = {
	1: [[50, 50]],
	2: [[28, 28], [72, 72]],
	3: [
		[28, 28],
		[50, 50],
		[72, 72]
	],
	4: [
		[28, 28],
		[72, 28],
		[28, 72],
		[72, 72]
	],
	5: [
		[28, 28],
		[72, 28],
		[50, 50],
		[28, 72],
		[72, 72]
	],
	6: [
		[28, 26],
		[72, 26],
		[28, 50],
		[72, 50],
		[28, 74],
		[72, 74]
	]
};
function DieFace({ value, size = 64 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 100 100",
		"aria-hidden": "true",
		className: "die",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: 4,
			y: 4,
			width: 92,
			height: 92,
			rx: 20,
			fill: "#fff",
			stroke: "#14112e",
			strokeWidth: 6
		}), (PIPS[value] ?? []).map(([x, y], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: x,
			cy: y,
			r: 9,
			fill: "#14112e"
		}, i))]
	});
}
/**
* The dice tray. While `rolling`, the faces flicker for show (the real number is already
* decided by the engine); then the real faces appear.
*/
function Dice({ values, rolling, calm }) {
	const [flicker, setFlicker] = (0, import_react.useState)(values);
	(0, import_react.useEffect)(() => {
		if (!rolling || calm) return;
		const timer = setInterval(() => setFlicker(values.map(() => 1 + Math.floor(Math.random() * 6))), 70);
		return () => clearInterval(timer);
	}, [
		rolling,
		calm,
		values
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `dice${rolling ? " is-rolling" : ""}`,
		children: (rolling && !calm ? flicker : values).map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DieFace, { value: v }, i))
	});
}
//#endregion
//#region src/games/space/SpaceBoard.tsx
/**
* The Wormholes & Black Holes board: squares, wormholes, black holes and stars drawn in
* SVG, with the rockets on top as HTML (so CSS can move them). The board never works out
* any rules: it draws the state it's given and puts each rocket where `positions` says,
* which the game screen updates step by step from the engine's events.
*/
var CELL = 100;
function centre(n, size) {
	const { row, col } = squareXY(n, size);
	return {
		x: col * CELL + CELL / 2,
		y: row * CELL + CELL / 2
	};
}
/** The square under a point on the board (0–1 across and down), the opposite of squareXY. */
function squareAt(fx, fy, size) {
	const rows = size / 10;
	const col = Math.floor(fx * 10);
	const row = Math.floor(fy * rows);
	if (col < 0 || col >= 10 || row < 0 || row >= rows) return null;
	const fromBottom = rows - 1 - row;
	const along = fromBottom % 2 === 0 ? col : 9 - col;
	return fromBottom * 10 + along + 1;
}
function SeatShapeIcon({ shape, colour, size = 18 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 20 20",
		"aria-hidden": "true",
		className: "seat-shape",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShapePath, {
			shape,
			cx: 10,
			cy: 10,
			r: 8,
			fill: colour
		})
	});
}
function ShapePath({ shape, cx, cy, r, fill }) {
	const stroke = {
		fill,
		stroke: "#14112e",
		strokeWidth: r * .28,
		strokeLinejoin: "round"
	};
	switch (shape) {
		case "circle": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx,
			cy,
			r: r * .9,
			...stroke
		});
		case "triangle": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: `${cx},${cy - r} ${cx + r},${cy + r * .8} ${cx - r},${cy + r * .8}`,
			...stroke
		});
		case "square": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: cx - r * .8,
			y: cy - r * .8,
			width: r * 1.6,
			height: r * 1.6,
			...stroke
		});
		case "diamond": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`,
			...stroke
		});
	}
}
function starPoints(cx, cy, points, outer, inner) {
	const out = [];
	for (let i = 0; i < points * 2; i++) {
		const r = i % 2 === 0 ? outer : inner;
		const a = Math.PI * i / points - Math.PI / 2;
		out.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
	}
	return out.join(" ");
}
/** One square's picture on its own, for How to play and the Star chart. */
function SquarePicture({ square, size = 52 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 100 100",
		"aria-hidden": "true",
		className: "space-square-picture",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: 3,
			y: 3,
			width: 94,
			height: 94,
			rx: 14,
			fill: "#1d1850"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareIcon, {
			square,
			cx: 50,
			cy: 50
		})]
	});
}
function SquareIcon({ square, cx, cy }) {
	switch (square.kind) {
		case "wormhole": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			className: "sq-wormhole",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx,
					cy,
					rx: 30,
					ry: 22,
					fill: "#0b3b4a",
					stroke: "#3ff2e0",
					strokeWidth: 4
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx,
					cy,
					rx: 20,
					ry: 14,
					fill: "none",
					stroke: "#7ffcf0",
					strokeWidth: 3
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx,
					cy,
					rx: 10,
					ry: 7,
					fill: "#c9fffa"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: `M${cx - 9} ${cy - 30} L${cx} ${cy - 40} L${cx + 9} ${cy - 30}`,
					fill: "none",
					stroke: "#7ffcf0",
					strokeWidth: 5,
					strokeLinecap: "round"
				})
			]
		});
		case "black-hole": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			className: "sq-black-hole",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx,
					cy,
					rx: 34,
					ry: 13,
					fill: "none",
					stroke: "#ff8a3d",
					strokeWidth: 5
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx,
					cy,
					r: 18,
					fill: "#000",
					stroke: "#ffb36b",
					strokeWidth: 2.5
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: `M${cx - 34} ${cy} A34 13 0 0 0 ${cx + 34} ${cy}`,
					fill: "none",
					stroke: "#ffcf8a",
					strokeWidth: 4
				})
			]
		});
		case "star":
			switch (square.star) {
				case "red-dwarf": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx,
					cy,
					r: 14,
					fill: "#ff5a4e",
					stroke: "#ffb3a8",
					strokeWidth: 4
				});
				case "yellow-star": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: starPoints(cx, cy, 5, 28, 12),
					fill: "#ffd84a",
					stroke: "#fff3b0",
					strokeWidth: 3
				});
				case "blue-giant": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: starPoints(cx, cy, 8, 34, 22),
					fill: "#7fb8ff"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx,
					cy,
					r: 21,
					fill: "#3d7bff",
					stroke: "#cfe3ff",
					strokeWidth: 3
				})] });
				case "white-dwarf": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: `M${cx} ${cy - 28} L${cx + 22} ${cy - 18} L${cx + 18} ${cy + 12} L${cx} ${cy + 26} L${cx - 18} ${cy + 12} L${cx - 22} ${cy - 18} Z`,
					fill: "none",
					stroke: "#bfe9ff",
					strokeWidth: 4
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx,
					cy,
					r: 10,
					fill: "#fff"
				})] });
				case "binary-star": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx,
						cy,
						rx: 28,
						ry: 10,
						fill: "none",
						stroke: "#ffffff88",
						strokeWidth: 2.5,
						strokeDasharray: "5 5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: cx - 15,
						cy,
						r: 11,
						fill: "#ffb03b",
						stroke: "#fff",
						strokeWidth: 2
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: cx + 15,
						cy,
						r: 8,
						fill: "#8fd0ff",
						stroke: "#fff",
						strokeWidth: 2
					})
				] });
				case "neutron-star": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx,
						cy,
						rx: 30,
						ry: 11,
						fill: "none",
						stroke: "#c8b6ff",
						strokeWidth: 3,
						transform: `rotate(30 ${cx} ${cy})`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx,
						cy,
						rx: 30,
						ry: 11,
						fill: "none",
						stroke: "#c8b6ff",
						strokeWidth: 3,
						transform: `rotate(-30 ${cx} ${cy})`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: 8,
						fill: "#fff",
						stroke: "#9b7bff",
						strokeWidth: 3
					})
				] });
				case "pulsar": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: `${cx},${cy} ${cx - 10},${cy - 36} ${cx + 10},${cy - 36}`,
						fill: "#9ef0ff",
						opacity: .8
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: `${cx},${cy} ${cx - 10},${cy + 36} ${cx + 10},${cy + 36}`,
						fill: "#9ef0ff",
						opacity: .8
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: 10,
						fill: "#fff",
						stroke: "#3fd0ff",
						strokeWidth: 3
					})
				] });
				case "supernova": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: starPoints(cx, cy, 12, 36, 18),
					fill: "#ff7b2e"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: starPoints(cx, cy, 12, 22, 11),
					fill: "#ffe14d"
				})] });
				case "matariki": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
					fill: "#e8f1ff",
					children: [
						[0, -16],
						[-14, -6],
						[12, -8],
						[-6, 6],
						[10, 8],
						[-18, 14],
						[2, 22],
						[20, 20],
						[-2, -2]
					].map(([dx, dy], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: cx + dx,
						cy: cy + dy,
						r: i === 8 ? 6 : 4.5
					}, i))
				});
			}
			return null;
		case "gravity":
			if (square.gravity === "heavy") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				fill: "none",
				stroke: "#ff9f6b",
				strokeWidth: 6,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${cx - 18} ${cy - 18} L${cx} ${cy - 2} L${cx + 18} ${cy - 18}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${cx - 18} ${cy + 2} L${cx} ${cy + 18} L${cx + 18} ${cy + 2}` })]
			});
			if (square.gravity === "low") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				fill: "none",
				stroke: "#9dffb0",
				strokeWidth: 4,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: cx - 10,
						cy: cy + 12,
						r: 9
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: cx + 12,
						cy,
						r: 7
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: cx - 2,
						cy: cy - 16,
						r: 5
					})
				]
			});
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				fill: "none",
				stroke: "#ffd36b",
				strokeWidth: 5,
				strokeLinecap: "round",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: cx - 6,
						cy: cy + 6,
						r: 9,
						fill: "#ffd36b"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${cx - 24} ${cy + 8} A20 20 0 1 1 ${cx + 20} ${cy - 18}` }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${cx + 8} ${cy - 22} L${cx + 22} ${cy - 20} L${cx + 22} ${cy - 6}` })
				]
			});
		case "gate": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: cx - 22,
			y: cy - 26,
			width: 44,
			height: 52,
			rx: 22,
			fill: "#3a0f4f",
			stroke: "#ff6bf0",
			strokeWidth: 5
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: cx - 11,
			y: cy - 15,
			width: 22,
			height: 30,
			rx: 11,
			fill: "#ffb3f6",
			opacity: .75
		})] });
		case "mystery": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: cx - 20,
			y: cy - 26,
			width: 40,
			height: 52,
			rx: 7,
			fill: "#2f2a7a",
			stroke: "#b9b2ff",
			strokeWidth: 4
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: cx,
			y: cy + 12,
			textAnchor: "middle",
			fontSize: 34,
			fontWeight: 900,
			fill: "#fff",
			children: "?"
		})] });
		case "nebula": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			fill: "#c58bff",
			opacity: .45,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: cx - 10,
					cy,
					rx: 20,
					ry: 13
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: cx + 12,
					cy: cy - 6,
					rx: 16,
					ry: 11
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: cx + 6,
					cy: cy + 10,
					rx: 14,
					ry: 9
				})
			]
		});
	}
}
/** A wavy "spaghetti" line for a black hole, or a smooth tunnel for a wormhole. */
function linkPath(from, to, wavy) {
	const dx = to.x - from.x;
	const dy = to.y - from.y;
	const length = Math.hypot(dx, dy);
	const [nx, ny] = [-dy / length, dx / length];
	if (!wavy) {
		const bend = Math.min(60, length * .18);
		const mx = (from.x + to.x) / 2 + nx * bend;
		const my = (from.y + to.y) / 2 + ny * bend;
		return `M${from.x} ${from.y} Q${mx.toFixed(1)} ${my.toFixed(1)} ${to.x} ${to.y}`;
	}
	const waves = Math.max(2, Math.round(length / 70));
	const points = [];
	for (let i = 0; i <= waves * 8; i++) {
		const t = i / (waves * 8);
		const wobble = Math.sin(t * waves * Math.PI * 2) * 12 * Math.sin(t * Math.PI);
		points.push(`${(from.x + dx * t + nx * wobble).toFixed(1)},${(from.y + dy * t + ny * wobble).toFixed(1)}`);
	}
	return `M${points.join(" L")}`;
}
/** The starfield behind the board: the same every time. */
var STARS = (() => {
	const random = randomFromSeed("starfield");
	return Array.from({ length: 140 }, () => ({
		x: random() * 1e3,
		y: random() * 1e3,
		r: .8 + random() * 2.2,
		o: .3 + random() * .6
	}));
})();
var BoardDrawing = (0, import_react.memo)(function BoardDrawing({ board, size }) {
	const height = size / 10 * CELL;
	const entries = Object.entries(board.squares).map(([n, sq]) => [Number(n), sq]);
	const gates = entries.filter(([n, sq]) => sq.kind === "gate" && n < sq.twin);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
				id: "space-bg",
				cx: "30%",
				cy: "20%",
				r: "100%",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0",
						stopColor: "#2c1f6b"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0.55",
						stopColor: "#141038"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "1",
						stopColor: "#07061a"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
				id: "space-nebula",
				cx: "75%",
				cy: "70%",
				r: "45%",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0",
					stopColor: "#d4427a",
					stopOpacity: "0.28"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "1",
					stopColor: "#d4427a",
					stopOpacity: "0"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
				id: "space-station",
				cx: "50%",
				cy: "50%",
				r: "50%",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0",
					stopColor: "#fff6c4"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "1",
					stopColor: "#ffb703"
				})]
			})
		] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: 1e3,
			height,
			fill: "url(#space-bg)"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: 1e3,
			height,
			fill: "url(#space-nebula)"
		}),
		STARS.filter((s) => s.y < height).map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: s.x,
			cy: s.y,
			r: s.r,
			fill: "#fff",
			opacity: s.o
		}, i)),
		Array.from({ length: size }, (_, i) => {
			const n = i + 1;
			const { row, col } = squareXY(n, size);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: col * CELL + 3,
				y: row * CELL + 3,
				width: 94,
				height: 94,
				rx: 14,
				className: "space-square",
				fill: (row + col) % 2 === 0 ? "rgba(255,255,255,0.07)" : "rgba(150,140,255,0.11)"
			}, n);
		}),
		(() => {
			const earth = centre(1, size);
			const station = centre(size, size);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: earth.x,
					cy: earth.y + 6,
					r: 30,
					fill: "#2f8fff",
					stroke: "#bfe0ff",
					strokeWidth: 3
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: `M${earth.x - 20} ${earth.y - 4} q12 -10 22 0 q8 8 -4 14 q-10 4 -18 -4 Z M${earth.x + 8} ${earth.y + 16} q10 -4 16 4 q-6 10 -16 6 Z`,
					fill: "#3ddc84"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: station.x - 36,
					y: station.y - 4,
					width: 72,
					height: 10,
					rx: 3,
					fill: "#9fb4d8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: station.x,
					cy: station.y + 1,
					r: 20,
					fill: "url(#space-station)",
					stroke: "#fff",
					strokeWidth: 3
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: station.x - 44,
					y: station.y - 18,
					width: 14,
					height: 38,
					rx: 3,
					fill: "#5c8dd6",
					stroke: "#cfe0ff",
					strokeWidth: 2
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: station.x + 30,
					y: station.y - 18,
					width: 14,
					height: 38,
					rx: 3,
					fill: "#5c8dd6",
					stroke: "#cfe0ff",
					strokeWidth: 2
				})
			] });
		})(),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			className: "space-links",
			pointerEvents: "none",
			children: [entries.map(([n, sq]) => {
				if (sq.kind !== "wormhole" && sq.kind !== "black-hole") return null;
				const from = centre(n, size);
				const to = centre(sq.to, size);
				const wavy = sq.kind === "black-hole";
				const d = linkPath(from, to, wavy);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [wavy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d,
					fill: "none",
					stroke: "#000",
					strokeOpacity: .45,
					strokeWidth: 14,
					strokeLinecap: "round"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d,
					fill: "none",
					stroke: "#ff8a3d",
					strokeOpacity: .6,
					strokeWidth: 6,
					strokeLinecap: "round"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d,
					fill: "none",
					stroke: "#3ff2e0",
					strokeOpacity: .16,
					strokeWidth: 22,
					strokeLinecap: "round"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d,
					fill: "none",
					stroke: "#7ffcf0",
					strokeOpacity: .75,
					strokeWidth: 5,
					strokeDasharray: "2 12",
					strokeLinecap: "round"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: to.x,
					cy: to.y,
					r: 9,
					fill: wavy ? "#ff8a3d" : "#7ffcf0",
					stroke: "#07061a",
					strokeWidth: 3
				})] }, n);
			}), gates.map(([n, sq]) => {
				const a = centre(n, size);
				const b = centre(sq.twin, size);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: linkPath(a, b, false),
					fill: "none",
					stroke: "#ff6bf0",
					strokeOpacity: .55,
					strokeWidth: 4,
					strokeDasharray: "10 10"
				}, n);
			})]
		}),
		entries.map(([n, sq]) => {
			const c = centre(n, size);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareIcon, {
				square: sq,
				cx: c.x,
				cy: c.y + 6
			}, n);
		}),
		Array.from({ length: size }, (_, i) => {
			const n = i + 1;
			const { row, col } = squareXY(n, size);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: col * CELL + 11,
				y: row * CELL + 27,
				className: "space-square__number",
				children: n
			}, n);
		})
	] });
});
function Rocket({ seat, fx, isTurn, style, target, onTarget, bubble }) {
	const className = [
		"rocket",
		fx && `fx-${fx}`,
		isTurn && "is-turn",
		target && "is-target"
	].filter(Boolean).join(" ");
	const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 60 100",
		className: "rocket__svg",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				className: "rocket__flame",
				d: "M20 76 Q30 112 40 76 Z",
				fill: seat.colour
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				className: "rocket__flame",
				d: "M25 76 Q30 98 35 76 Z",
				fill: "#fff3a6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M12 50 L2 80 L16 72 Z M48 50 L58 80 L44 72 Z",
				fill: seat.colour,
				stroke: "#14112e",
				strokeWidth: 3,
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 3 C47 18 51 44 47 74 L13 74 C9 44 13 18 30 3 Z",
				fill: "#f4f2ff",
				stroke: "#14112e",
				strokeWidth: 3,
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 3 C38 10 43 18 45 26 L15 26 C17 18 22 10 30 3 Z",
				fill: seat.colour,
				stroke: "#14112e",
				strokeWidth: 3,
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: 30,
				cy: 40,
				r: 14.5,
				fill: "#14112e"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
				transform: "translate(17 27)",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: seat.avatar,
					size: 26
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: 30,
				cy: 40,
				r: 14.5,
				fill: "none",
				stroke: seat.colour,
				strokeWidth: 3
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShapePath, {
				shape: seat.shape,
				cx: 30,
				cy: 63,
				r: 7,
				fill: seat.colour
			})
		]
	});
	const pop = bubble ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "rocket__bubble",
		children: bubble
	}, bubble) : null;
	if (target) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className,
		style,
		tabIndex: -1,
		"aria-label": `Aim at ${seat.name}`,
		onClick: onTarget,
		children: [body, pop]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className,
		style,
		"aria-hidden": "true",
		children: [body, pop]
	});
}
/** Where each rocket sits: in the middle of its square, or in a corner if it's sharing. */
function rocketPlaces(positions, size) {
	const rows = size / 10;
	return positions.map((n, seat) => {
		const { row, col } = squareXY(Math.min(size, Math.max(1, n)), size);
		const sharing = positions.map((p, i) => [p, i]).filter(([p]) => p === n).map(([, i]) => i);
		const alone = sharing.length === 1;
		const slot = sharing.indexOf(seat);
		const [ox, oy] = alone ? [.5, .5] : [
			[.3, .32],
			[.7, .32],
			[.3, .72],
			[.7, .72]
		][slot];
		return {
			left: `${(col + ox) / 10 * 100}%`,
			top: `${(row + oy) / rows * 100}%`,
			width: alone ? "7.2%" : "4.6%",
			z: alone ? 2 : 3 + slot
		};
	});
}
function SpaceBoard({ state, seats, positions, fx, moveMs, turn, targets, onTarget, onSquare, selected, label, bubbles }) {
	const { board } = state;
	const size = board.size;
	const rows = size / 10;
	const height = rows * CELL;
	const places = rocketPlaces(positions, size);
	const tail = state.comet ? cometTail(state.comet).filter((n) => n >= 2) : [];
	function click(event) {
		const box = event.currentTarget.getBoundingClientRect();
		const n = squareAt((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height, size);
		if (n) onSquare(n);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-board",
		style: { aspectRatio: `10 / ${rows}` },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: `0 0 1000 ${height}`,
			className: "space-board__svg",
			role: "img",
			"aria-label": label,
			onClick: click,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardDrawing, {
					board,
					size
				}),
				state.comet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: "space-comet",
					pointerEvents: "none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
						points: [...tail].reverse().concat(state.comet.head).map((n) => {
							const c = centre(n, size);
							return `${c.x},${c.y}`;
						}).join(" "),
						fill: "none",
						stroke: "#bdf3ff",
						strokeOpacity: .35,
						strokeWidth: 30,
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}), (() => {
						const c = centre(state.comet.head, size);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: c.x,
							cy: c.y,
							r: 22,
							fill: "#e6fbff",
							opacity: .5
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: c.x,
							cy: c.y,
							r: 13,
							fill: "#ffffff",
							stroke: "#7fe3ff",
							strokeWidth: 4
						})] });
					})()]
				}),
				state.asteroids.map((n) => {
					const c = centre(n, size);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "space-asteroid",
						pointerEvents: "none",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: `M${c.x - 24} ${c.y + 2} L${c.x - 12} ${c.y - 20} L${c.x + 10} ${c.y - 22} L${c.x + 26} ${c.y - 4} L${c.x + 18} ${c.y + 20} L${c.x - 10} ${c.y + 22} Z`,
								fill: "#8c8278",
								stroke: "#3b342d",
								strokeWidth: 4
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: c.x - 4,
								cy: c.y - 4,
								r: 5,
								fill: "#5e554c"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: c.x + 10,
								cy: c.y + 8,
								r: 4,
								fill: "#5e554c"
							})
						]
					}, `a${n}`);
				}),
				state.mines.map((m) => {
					const c = centre(m.square, size);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "space-mine",
						pointerEvents: "none",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
								points: starPoints(c.x + 26, c.y - 24, 8, 17, 10),
								fill: "#ff3b3b",
								stroke: "#2b0000",
								strokeWidth: 3
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: c.x + 26,
								cy: c.y - 24,
								r: 6,
								fill: "#ffd0d0"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShapePath, {
								shape: seats[m.owner].shape,
								cx: c.x + 26,
								cy: c.y + 2,
								r: 7,
								fill: seats[m.owner].colour
							})
						]
					}, `m${m.square}`);
				}),
				selected !== null && (() => {
					const { row, col } = squareXY(selected, size);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: col * CELL + 3,
						y: row * CELL + 3,
						width: 94,
						height: 94,
						rx: 14,
						fill: "none",
						stroke: "#ffd23f",
						strokeWidth: 6,
						pointerEvents: "none"
					});
				})()
			]
		}), seats.map((seat, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, {
			seat,
			fx: fx[i],
			isTurn: turn === i,
			target: targets.includes(i),
			onTarget: () => onTarget(i),
			bubble: bubbles?.[i],
			style: {
				left: places[i].left,
				top: places[i].top,
				width: places[i].width,
				zIndex: turn === i ? 10 : places[i].z,
				"--move-ms": `${moveMs[i]}ms`
			}
		}, i))]
	});
}
//#endregion
//#region shared/space/facts.ts
var FACTS = [
	{
		id: "red-dwarf",
		name: "Red dwarf",
		emoji: "🔴",
		star: true,
		fact: "Red dwarfs are the most common stars in our galaxy. They are small and cool, and they use their fuel so slowly that some will shine for trillions of years."
	},
	{
		id: "yellow-star",
		name: "Yellow star",
		emoji: "🌞",
		star: true,
		fact: "Our Sun is a yellow star. Its light takes about 8 minutes to reach Earth, so you always see the Sun as it was 8 minutes ago."
	},
	{
		id: "blue-giant",
		name: "Blue giant",
		emoji: "🔵",
		star: true,
		fact: "Blue giants are some of the hottest, brightest stars. They burn so fast that they last only millions of years. The Sun will last about 10 billion."
	},
	{
		id: "white-dwarf",
		name: "White dwarf",
		emoji: "⚪",
		star: true,
		fact: "A white dwarf is what is left when a star like the Sun runs out of fuel. It is about as big as Earth, but a teaspoon of it would weigh as much as an elephant."
	},
	{
		id: "binary-star",
		name: "Binary star",
		emoji: "♊",
		star: true,
		fact: "A binary star is two stars that circle each other. About half of the stars like our Sun have a partner star."
	},
	{
		id: "neutron-star",
		name: "Neutron star",
		emoji: "🧲",
		star: true,
		fact: "A neutron star is the squashed core of a giant star that exploded. It is only about 20 kilometres across, the size of a city, but heavier than the whole Sun."
	},
	{
		id: "pulsar",
		name: "Pulsar",
		emoji: "📡",
		star: true,
		fact: "A pulsar is a spinning neutron star. It sweeps beams of radio waves across space like a lighthouse. Some spin hundreds of times every second."
	},
	{
		id: "supernova",
		name: "Supernova",
		emoji: "💥",
		star: true,
		fact: "A supernova is a giant star exploding. For a few weeks it can shine brighter than a whole galaxy of billions of stars."
	},
	{
		id: "matariki",
		name: "Matariki",
		emoji: "✨",
		star: true,
		fact: "Matariki is the Māori name for the star cluster also called the Pleiades. In midwinter it rises low in the north-east just before dawn."
	},
	{
		id: "earth",
		name: "Earth",
		emoji: "🌏",
		star: false,
		fact: "Earth is the third planet from the Sun, and the only place we know of with living things."
	},
	{
		id: "space-station",
		name: "Space station",
		emoji: "🛰️",
		star: false,
		fact: "The International Space Station flies about 400 kilometres above Earth. It goes all the way round about 16 times a day, so the crew see 16 sunrises."
	},
	{
		id: "wormhole",
		name: "Wormhole",
		emoji: "🌀",
		star: false,
		fact: "A wormhole would be a shortcut through space. Scientists have worked out on paper how one might exist, but nobody has ever found one."
	},
	{
		id: "black-hole",
		name: "Black hole",
		emoji: "🕳️",
		star: false,
		fact: "A black hole pulls so hard that not even light can get out. The one in the middle of our galaxy is about 4 million times heavier than the Sun."
	},
	{
		id: "comet",
		name: "Comet",
		emoji: "☄️",
		star: false,
		fact: "Comets are balls of ice and dust. Near the Sun, the ice turns into gas and makes a glowing tail that can stretch for millions of kilometres."
	},
	{
		id: "nebula",
		name: "Nebula",
		emoji: "🌫️",
		star: false,
		fact: "A nebula is a giant cloud of gas and dust. Some nebulae are left behind by exploding stars, and new stars are born inside others."
	},
	{
		id: "asteroid",
		name: "Asteroid",
		emoji: "🪨",
		star: false,
		fact: "Asteroids are rocky leftovers from when the planets formed. Most of the ones in our solar system circle the Sun between Mars and Jupiter."
	},
	{
		id: "heavy-gravity",
		name: "Heavy gravity",
		emoji: "🐢",
		star: false,
		fact: "Jupiter is so big that its gravity is much stronger than Earth’s. On Jupiter you would weigh about two and a half times as much as you do here."
	},
	{
		id: "low-gravity",
		name: "Low gravity",
		emoji: "🎈",
		star: false,
		fact: "The Moon’s gravity is about one sixth of Earth’s. Astronauts there bounced along in big, slow hops."
	},
	{
		id: "slingshot",
		name: "Slingshot",
		emoji: "🪃",
		star: false,
		fact: "Space probes swing past planets and use their gravity like a slingshot to speed up. Voyager 2 did this at Jupiter, Saturn and Uranus on its way to Neptune."
	}
];
var FACT_BY_ID = Object.fromEntries(FACTS.map((f) => [f.id, f]));
//#endregion
//#region src/games/space/text.ts
var SEAT_SHAPES = [
	"circle",
	"triangle",
	"square",
	"diamond"
];
var SEAT_COLOURS = [
	"#ff6b6b",
	"#ffc93c",
	"#3ddc97",
	"#5cc8ff"
];
var SHAPE_NAMES = {
	circle: "circle",
	triangle: "triangle",
	square: "square",
	diamond: "diamond"
};
var ITEM_EMOJI = {
	booster: "⏩",
	hyperdrive: "⚡",
	navigator: "🧭",
	"force-field": "🛡️",
	"escape-pod": "🪂",
	"repair-kit": "🔧",
	"warp-key": "🗝️",
	"rescue-beacon": "🆘",
	"tractor-beam": "🧲",
	"gravity-anchor": "⚓",
	"space-mine": "💣",
	"quantum-swap": "🔀"
};
var ITEM_HELP = {
	booster: "+2 on this roll.",
	hyperdrive: "Doubles this roll.",
	navigator: "Pick your roll, 1 to 6.",
	"force-field": "Works by itself: blocks the next black hole you land on.",
	"escape-pod": "Works by itself: a black hole only drops you half as far.",
	"repair-kit": "Clears heavy gravity or a Gravity Anchor.",
	"warp-key": "Jump to the next wormhole ahead and ride it.",
	"rescue-beacon": "Jump forward 10 squares.",
	"tractor-beam": "Pull another rocket back 3.",
	"gravity-anchor": "Halve another rocket’s next roll.",
	"space-mine": "Leave it here. The next rocket to land on it goes back 3.",
	"quantum-swap": "Swap places with a rocket up to 15 squares ahead."
};
/** A few words for the item tiles (the full help is in ITEM_HELP). */
var ITEM_SHORT = {
	booster: "+2 on this roll",
	hyperdrive: "Double this roll",
	navigator: "Pick your roll",
	"force-field": "Blocks a black hole",
	"escape-pod": "Halves a black hole",
	"repair-kit": "Fixes gravity",
	"warp-key": "To the next wormhole",
	"rescue-beacon": "Jump forward 10",
	"tractor-beam": "Pull a rocket back 3",
	"gravity-anchor": "Halve a rocket’s roll",
	"space-mine": "Leave a trap here",
	"quantum-swap": "Swap with a rocket ahead"
};
var itemName = (item) => ITEMS[item].name;
/** "a Booster" or "an Escape Pod". */
function withA(name) {
	return `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`;
}
var STAR_NAMES = {
	"red-dwarf": "Red dwarf",
	"yellow-star": "Yellow star",
	"blue-giant": "Blue giant",
	"white-dwarf": "White dwarf",
	"binary-star": "Binary star",
	"neutron-star": "Neutron star",
	pulsar: "Pulsar",
	supernova: "Supernova",
	matariki: "Matariki"
};
var STAR_HELP = {
	"red-dwarf": "Gain an item.",
	"yellow-star": "Gain a random item.",
	"blue-giant": "Gain a rare item.",
	"white-dwarf": "Gain a Force Field.",
	"binary-star": "Next turn, roll two dice and pick one.",
	"neutron-star": "Heavy gravity: your next 2 rolls are halved.",
	pulsar: "Every other rocket within 5 squares goes back 2.",
	supernova: "Blast forward 5, and rockets within 10 go back 2. Only once!",
	matariki: "Matariki is a cluster of stars that rises in midwinter. For many people in Aotearoa it marks the Māori New Year, a time to remember, celebrate and share. Everyone gets a gift!"
};
var GRAVITY_NAMES = {
	heavy: "Heavy gravity",
	low: "Low gravity",
	slingshot: "Slingshot"
};
var GRAVITY_HELP = {
	heavy: "Your next 2 rolls are halved.",
	low: "+2 on your next 2 rolls.",
	slingshot: "Your next roll is doubled."
};
var GRAVITY_BADGE = {
	heavy: "🐢",
	low: "🎈",
	slingshot: "🪃"
};
/** What a square does, in one line, for the "tap a square" box (with a space fact if it has one). */
function squareInfo(state, n, names) {
	const info = squareBasics(state, n, names);
	const fact = info.factId && FACT_BY_ID[info.factId];
	return {
		title: info.title,
		text: info.text,
		...fact ? { fact: fact.fact } : {}
	};
}
var GRAVITY_FACT = {
	heavy: "heavy-gravity",
	low: "low-gravity",
	slingshot: "slingshot"
};
function squareBasics(state, n, names) {
	const size = state.board.size;
	if (n === 1) return {
		title: "Square 1: Earth",
		text: "Every rocket launches from here.",
		factId: "earth"
	};
	if (n === size) return {
		title: `Square ${size}: the space station`,
		text: "Dock here first to win!",
		factId: "space-station"
	};
	const mine = state.mines.find((m) => m.square === n);
	if (mine) return {
		title: `Square ${n}: Space Mine`,
		text: `${names[mine.owner]}’s mine. Any other rocket that lands here goes back 3.`
	};
	if (state.asteroids.includes(n)) return {
		title: `Square ${n}: asteroid`,
		text: "Landing here costs an item (or 1 square if you have none). Gone next round.",
		factId: "asteroid"
	};
	if (state.comet) {
		if (state.comet.head === n) return {
			title: `Square ${n}: the comet’s head`,
			text: "Land on the comet’s tail to ride up here. It moves every round.",
			factId: "comet"
		};
		const tail = state.comet.head - n;
		if (tail > 0 && tail < state.comet.length) return {
			title: `Square ${n}: comet tail`,
			text: `Land here to ride the comet up to square ${state.comet.head}.`,
			factId: "comet"
		};
	}
	const square = state.board.squares[n];
	if (!square) return {
		title: `Square ${n}`,
		text: "Empty space."
	};
	const factId = square.kind === "star" ? square.star : square.kind === "gravity" ? GRAVITY_FACT[square.gravity] : square.kind === "wormhole" || square.kind === "black-hole" || square.kind === "nebula" ? square.kind : void 0;
	return {
		title: `Square ${n}: ${squareName(square)}`,
		text: squareHelp(square),
		...factId ? { factId } : {}
	};
}
function squareName(square) {
	switch (square.kind) {
		case "wormhole": return "Wormhole";
		case "black-hole": return "Black hole";
		case "star": return STAR_NAMES[square.star];
		case "gravity": return GRAVITY_NAMES[square.gravity];
		case "gate": return "Gate";
		case "mystery": return "Mystery coordinates";
		case "nebula": return "Nebula";
	}
}
function squareHelp(square) {
	switch (square.kind) {
		case "wormhole": return `Zooms you up to square ${square.to}.`;
		case "black-hole": return `Pulls you down to square ${square.to}. A Force Field blocks it.`;
		case "star": return STAR_HELP[square.star];
		case "gravity": return GRAVITY_HELP[square.gravity];
		case "gate": return `You can jump through to its twin gate on square ${square.twin}, or stay.`;
		case "mystery": return "Pick one of three cards to be sent somewhere new.";
		case "nebula": return "What’s left of a supernova. Nothing happens here.";
	}
}
var ROLL_CHANGES = {
	hyperdrive: "Hyperdrive ×2",
	slingshot: "slingshot ×2",
	"heavy-gravity": "heavy gravity ½",
	"gravity-anchor": "Gravity Anchor ½",
	booster: "Booster +2",
	"maths-charge": "Maths charge +1",
	"low-gravity": "low gravity +2",
	"solar-wind": "solar wind +1"
};
var COSMIC_BANNERS = {
	"solar-wind": {
		emoji: "☀️",
		title: "Solar wind!",
		text: "Everyone gets +1 on their next roll."
	},
	"meteor-shower": {
		emoji: "🌠",
		title: "Meteor shower!",
		text: "Asteroids this round. Landing on one costs an item."
	},
	"wormhole-shift": {
		emoji: "🌀",
		title: "Wormhole shift!",
		text: "A wormhole has moved where it comes out."
	}
};
/** The big banner for a cosmic event or the fuel warning, or null. */
function bannerFor(event) {
	if (event.kind === "cosmic") {
		const banner = COSMIC_BANNERS[event.event];
		if (event.event === "wormhole-shift") return {
			...banner,
			text: event.from === event.to ? "The wormholes held steady this time." : `The wormhole on ${event.wormhole} now goes to ${event.to}.`
		};
		if (event.event === "meteor-shower" && !event.squares?.length) return {
			...banner,
			text: "But every meteor missed!"
		};
		return banner;
	}
	if (event.kind === "fuel-warning") return {
		emoji: "⏱",
		title: `${event.roundsLeft} rounds of fuel left!`,
		text: "After that, places go by how far everyone got."
	};
	return null;
}
/** The round the next cosmic event comes at, or null if they're off. */
function nextCosmicRound(state) {
	if (!state.settings.cosmicEvents) return null;
	return state.round + 5 - (state.round - 1) % 5;
}
/** The question a choice asks, in plain words. */
function choiceQuestion(pending) {
	switch (pending.kind) {
		case "gate": return `Jump through the gate to square ${pending.twin}, or stay on ${pending.square}?`;
		case "mystery": return "Pick a card. Where will it send you?";
		case "inventory": return `Your pockets are full! Swap something for ${withA(itemName(pending.item))}?`;
		case "binary": return "Binary star: pick which die to use.";
		case "question": switch (pending.moment) {
			case "black-hole": return "Mission Control! Answer to fall only half as far.";
			default: return "Mission Control! Answer to power up the wormhole.";
		}
	}
}
/**
* The mission log line for an event, or null if it doesn't need one (the screen shows it).
* `names` is every seat's name, with the student's as "You" where that reads better.
*/
function describe(event, names) {
	const who = (seat) => names[seat];
	switch (event.kind) {
		case "round-start": return `— Round ${event.round} —`;
		case "turn-start": return null;
		case "item-gained":
			if (event.from === "rescue") return `${who(event.seat)} got a Rescue Beacon to help catch up.`;
			if (event.from === "matariki") return `${who(event.seat)} got ${withA(itemName(event.item))}.`;
			return `${who(event.seat)} got ${withA(itemName(event.item))}!`;
		case "pockets-full": return `${who(event.seat)}’s pockets were full, so ${withA(itemName(event.item))} floated away.`;
		case "item-swapped": return `${who(event.seat)} dropped ${withA(itemName(event.dropped))} to take ${withA(itemName(event.item))}.`;
		case "item-declined": return `${who(event.seat)} kept their items and let ${withA(itemName(event.item))} float away.`;
		case "item-used":
			if (event.item === "navigator") return `${who(event.seat)} used the Navigator and picked ${event.value}.`;
			if (event.target !== void 0) return `${who(event.seat)} aimed ${withA(itemName(event.item))} at ${who(event.target)}!`;
			return `${who(event.seat)} used ${withA(itemName(event.item))}.`;
		case "item-lost": return `The asteroid knocked away ${who(event.seat)}’s ${itemName(event.item)}.`;
		case "dice": return event.dice.length === 2 ? `${who(event.seat)} rolled ${event.dice[0]} and ${event.dice[1]}.` : `${who(event.seat)} rolled ${event.dice[0]}.`;
		case "roll": return event.changes.length === 0 ? null : `${event.die} became ${event.steps} (${event.changes.map((c) => ROLL_CHANGES[c] ?? c).join(", ")}).`;
		case "move":
			switch (event.cause) {
				case "roll": return `${who(event.seat)} flew from ${event.from} to ${event.to}.`;
				case "bounce": return event.bounced ? `${who(event.seat)} overshot and bounced back to ${event.to}.` : `${who(event.seat)} was knocked back to ${event.to}.`;
				case "warp-key": return `${who(event.seat)} warped from ${event.from} to the wormhole on ${event.to}.`;
				case "rescue-beacon": return `${who(event.seat)} was beamed forward from ${event.from} to ${event.to}.`;
				case "supernova": return `${who(event.seat)} blasted forward to ${event.to}!`;
			}
			return null;
		case "wormhole": return `${who(event.seat)} rode a wormhole from ${event.from} up to ${event.to}!`;
		case "black-hole": return event.escapePod ? `${who(event.seat)} hit a black hole, but the Escape Pod stopped the fall at ${event.to}.` : `${who(event.seat)} hit a black hole and fell from ${event.from} to ${event.to}.`;
		case "force-field": return `${who(event.seat)}’s Force Field blocked the black hole on ${event.square}!`;
		case "star": return event.star === "matariki" ? `${who(event.seat)} landed on Matariki: gifts for everyone!` : `${who(event.seat)} landed on a ${STAR_NAMES[event.star].toLowerCase()}.`;
		case "pushed":
			switch (event.by) {
				case "pulsar": return `The pulsar pushed ${who(event.seat)} back to ${event.to}.`;
				case "supernova": return `The supernova blew ${who(event.seat)} back to ${event.to}.`;
				case "tractor-beam": return `${who(event.seat)} was pulled back from ${event.from} to ${event.to}.`;
				case "space-mine": return `${who(event.seat)} hit ${who(event.source)}’s Space Mine and went back to ${event.to}.`;
			}
			return null;
		case "swapped": return `${who(event.seat)} swapped places with ${who(event.target)}: now on ${event.to}!`;
		case "gravity":
			if (event.gravity === "heavy") return `Heavy gravity! ${who(event.seat)}’s next 2 rolls are halved.`;
			if (event.gravity === "low") return `Low gravity: ${who(event.seat)} gets +2 on the next 2 rolls.`;
			return `Slingshot! ${who(event.seat)}’s next roll is doubled.`;
		case "anchored": return `${who(event.seat)}’s next roll will be halved.`;
		case "repaired": return `${who(event.seat)} is all fixed up.`;
		case "binary-ready": return `Next turn ${who(event.seat)} rolls two dice and picks one.`;
		case "gate": return `${who(event.seat)} jumped through the gate from ${event.from} to ${event.to}.`;
		case "gate-stay": return `${who(event.seat)} stayed by the gate on ${event.square}.`;
		case "mystery": return `${who(event.seat)} picked card ${event.card + 1}: off to square ${event.to}!`;
		case "comet": return `${who(event.seat)} caught the comet and rode it to ${event.to}!`;
		case "comet-moved": return null;
		case "mine-placed": return `${who(event.seat)} left a Space Mine on ${event.square}.`;
		case "mine-fizzled": return `${who(event.owner)}’s Space Mine on ${event.square} fizzled out.`;
		case "asteroid": return `${who(event.seat)} hit an asteroid on ${event.square}!`;
		case "supernova-spent": return `The supernova on ${event.square} burned out into a nebula.`;
		case "question":
			if ((event.moment ?? "wormhole") === "black-hole") return event.correct ? `${who(event.seat)} beat the black hole and only fell to ${event.to}!` : null;
			return event.correct ? `${who(event.seat)} powered up the wormhole from ${event.from} all the way to ${event.to}!` : `${who(event.seat)} rode a wormhole from ${event.from} up to ${event.to}!`;
		case "charge": return event.right ? `${who(event.seat)} is charged up: +2 on this roll!` : null;
		case "chain-cap": return `That’s enough for one turn: square ${event.square} will have to wait.`;
		case "choice": return null;
		case "timeout": return null;
		case "roll-again": return `${who(event.seat)} rolled a 6: roll again!`;
		case "cosmic":
			if (event.event === "solar-wind") return "Solar wind! Everyone gets +1 on their next roll.";
			if (event.event === "meteor-shower") return `Meteor shower! Asteroids on ${event.squares?.join(", ") || "no squares"} this round.`;
			return event.from === event.to ? "Wormhole shift! But the wormholes held steady." : `Wormhole shift! The wormhole on ${event.wormhole} now goes to ${event.to}.`;
		case "fuel-warning": return `⏱ Only ${event.roundsLeft} rounds of fuel left!`;
		case "docked": return `🚀 ${who(event.seat)} docked at the space station!`;
		case "game-over": return event.ending === "mission-clock" ? "The fuel ran out! Places go by how far everyone got." : null;
	}
}
/** The class's "Skip button" switch is off (or its 3 skips are used): the Mission Control card must be answered before rolling. */
var ANSWER_FIRST = "Answer the Mission Control question first, then roll.";
var ANSWER_FIRST_BUTTON = "🎲 Answer first, then roll";
//#endregion
//#region src/games/space/parts.tsx
/**
* Pieces of the Wormholes & Black Holes screen shared by the bot game and the classmates
* game: the choice buttons, the item tiles, the rockets list, the mission log and the podium.
*/
/** Arrow keys move between the buttons in a group. */
function arrowKeys(event) {
	const back = event.key === "ArrowLeft" || event.key === "ArrowUp";
	const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
	if (!back && !forward) return;
	const buttons = Array.from(event.currentTarget.querySelectorAll("button:not(:disabled)"));
	if (buttons.length === 0) return;
	const i = buttons.indexOf(document.activeElement);
	buttons[i < 0 ? 0 : (i + (forward ? 1 : -1) + buttons.length) % buttons.length].focus();
	event.preventDefault();
}
function Choice({ pending, items, onChoose, disabled = false }) {
	const buttons = [];
	switch (pending.kind) {
		case "gate":
			buttons.push({
				option: 1,
				label: `🌀 Jump to ${pending.twin}`
			}, {
				option: 0,
				label: `Stay on ${pending.square}`
			});
			break;
		case "mystery":
			for (const option of [
				0,
				1,
				2
			]) buttons.push({
				option,
				label: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "space-card",
					children: "?"
				}),
				aria: `Card ${option + 1}`,
				className: "space-card-button"
			});
			break;
		case "inventory":
			items.forEach((item, option) => buttons.push({
				option,
				label: `Drop ${ITEM_EMOJI[item]} ${itemName(item)}`
			}));
			buttons.push({
				option: 3,
				label: "Keep my items"
			});
			break;
		case "binary":
			pending.dice.forEach((value, option) => buttons.push({
				option,
				label: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DieFace, {
					value,
					size: 56
				}),
				aria: `Use the ${value}`,
				className: "space-die-button"
			}));
			break;
		case "question": buttons.push({
			option: 1,
			label: "Answer"
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `space-choice space-choice--${pending.kind}`,
		role: "group",
		"aria-label": choiceQuestion(pending),
		onKeyDown: arrowKeys,
		children: [pending.kind === "inventory" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "space-choice__new",
			children: [
				"New: ",
				ITEM_EMOJI[pending.item],
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: itemName(pending.item) }),
				". ",
				ITEM_HELP[pending.item]
			]
		}), buttons.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: b.className ?? "button button--light space-choice__button",
			onClick: () => onChoose(b.option),
			"aria-label": b.aria,
			disabled,
			children: b.label
		}, b.option))]
	});
}
/** "Who should it hit?" and "Pick your roll" for items that need one. */
function ItemPicker({ picking, targets, seats, positions, onTarget, onNumber, onCancel }) {
	if (picking.kind === "target") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-choice",
		role: "group",
		"aria-label": "Pick a rocket to aim at",
		onKeyDown: arrowKeys,
		children: [targets.map((seat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "button button--light space-choice__button",
			onClick: () => onTarget(seat),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeatShapeIcon, {
					shape: seats[seat].shape,
					colour: seats[seat].colour
				}),
				seats[seat].name,
				" (square ",
				positions[seat],
				")"
			]
		}, seat)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "link-button",
			onClick: onCancel,
			children: "Cancel"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-choice space-choice--numbers",
		role: "group",
		"aria-label": "Pick your roll",
		onKeyDown: arrowKeys,
		children: [[
			1,
			2,
			3,
			4,
			5,
			6
		].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "space-die-button",
			onClick: () => onNumber(n),
			"aria-label": `Roll ${n}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DieFace, {
				value: n,
				size: 48
			})
		}, n)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "link-button",
			onClick: onCancel,
			children: "Cancel"
		})]
	});
}
/** Your items, as big tiles. Keys 1–3 use them. */
function ItemTiles({ items, usable, onUse }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-items",
		role: "group",
		"aria-label": `Your items, ${items.length} of 3`,
		children: items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "space-panel__empty",
			children: "No items yet. Land on a star to get one!"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-items__list",
			onKeyDown: arrowKeys,
			children: items.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `space-item${ITEMS[item].kind === "hinder" ? " is-hinder" : ""}${ITEMS[item].rare ? " is-rare" : ""}`,
				disabled: !usable(item),
				onClick: () => onUse(item),
				"aria-keyshortcuts": String(i + 1),
				title: ITEM_HELP[item],
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "space-item__top",
						"aria-hidden": "true",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "space-item__key",
							children: i + 1
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "space-item__emoji",
							children: ITEM_EMOJI[item]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: itemName(item) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: ": "
					}), ITEM_SHORT[item]] })
				]
			}) }, `${item}-${i}`))
		})
	});
}
/** Every rocket: shape, avatar, name, effects, items (not yours: those are the tiles), square. */
function RocketsPanel({ view, seats, positions, turnSeat, over, note }) {
	const cosmic = view.settings.mode === "cosmic";
	const totalRounds = missionRounds(view);
	const roundsLeft = Math.max(0, totalRounds - view.round + 1);
	const places = view.places ?? [];
	const cosmicRound = over ? null : nextCosmicRound(view);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-panel space-players",
		"aria-labelledby": "space-players-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				id: "space-players-title",
				className: "space-panel__title",
				children: ["Rockets", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: `space-fuel${roundsLeft <= 5 ? " is-low" : ""}`,
					children: [
						"Round ",
						view.round,
						" · ⛽ ",
						roundsLeft,
						" left",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "space-fuel__bar",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${roundsLeft / totalRounds * 100}%` } })
						})
					]
				})]
			}),
			cosmicRound !== null && cosmicRound <= totalRounds && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "space-players__cosmic",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🌠"
					}),
					" ",
					cosmicRound === view.round + 1 ? "Cosmic event next round!" : `Next cosmic event: round ${cosmicRound}`
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "space-players__list",
				children: seats.map((seat, i) => {
					const r = view.rockets[i];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: turnSeat === i && !over ? "is-turn" : void 0,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeatShapeIcon, {
								shape: seat.shape,
								colour: seat.colour,
								size: 20
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
								avatar: seat.avatar,
								size: 28
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "space-players__name",
								children: [
									seat.name,
									seat.isStudent && " (you)",
									note?.(i),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "sr-only",
										children: [
											", ",
											SHAPE_NAMES[seat.shape],
											" rocket"
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "space-players__badges",
								children: [
									r.gravity && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										title: `${r.gravity.kind} gravity`,
										children: GRAVITY_BADGE[r.gravity.kind]
									}),
									r.anchored && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										title: "Next roll halved",
										children: "⚓"
									}),
									r.shielded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										title: "Shielded until their next turn",
										children: "✨"
									}),
									r.binary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										title: "Two dice next turn",
										children: "🎲"
									}),
									r.solarWind && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										title: "Solar wind: +1 on the next roll",
										children: "☀️"
									}),
									cosmic && !seat.isStudent && r.items.map((item, k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										title: itemName(item),
										children: ITEM_EMOJI[item]
									}, k))
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "space-players__square",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "sr-only",
										children: "square "
									}),
									positions[i],
									over && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "space-players__place",
										children: [" ", ORDINAL[places[i]]]
									})
								]
							})
						]
					}, i);
				})
			})
		]
	});
}
/**
* The mission log: newest at the bottom, kept scrolled down, read out by screen readers.
* It can take keyboard focus so it can be scrolled with the arrow keys.
*/
function MissionLog({ lines }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const box = ref.current;
		if (box) box.scrollTop = box.scrollHeight;
	}, [lines]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-log__list",
		ref,
		role: "log",
		"aria-live": "polite",
		"aria-relevant": "additions",
		"aria-label": "Mission log",
		tabIndex: 0,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: line.mine ? "is-mine" : line.text.startsWith("—") ? "is-round" : void 0,
			children: line.text
		}, line.id)) })
	});
}
var MEDALS = [
	"",
	"🥇",
	"🥈",
	"🥉",
	"🚀"
];
/** The places at the end, with every rocket on a podium step. `mine` is null for someone who left. */
function Podium({ seats, places, mine, ending, saveNote, heading, children }) {
	const title = heading?.title ?? (ending === "abandoned" ? "Everyone left" : mine === null ? "The game is over" : mine === 1 ? ending === "docked" ? "You docked first!" : "You got the furthest!" : `You came ${ORDINAL[mine]}!`);
	const about = heading?.about ?? (ending === "abandoned" ? "Nobody was left flying, so the game stopped." : mine === null ? "Autopilot flew your rocket to the end." : ending === "mission-clock" ? "The fuel ran out, so places go by how far everyone got." : mine === 1 ? "First to the space station. Brilliant flying!" : "Dice are luck. Have another go!");
	const steps = [
		2,
		1,
		3
	].filter((p) => places.includes(p));
	const fourth = seats.map((_, i) => i).filter((i) => places[i] >= 4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "chess-result space-podium",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "space-result-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `chess-result__card chess-result__card--${mine === 1 || heading ? "won" : "drawn"}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "chess-result__emoji",
					"aria-hidden": "true",
					children: mine === 1 || heading ? "🏆" : mine ? MEDALS[mine] : "🚀"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "space-result-title",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: about }),
				places.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "space-podium__steps",
					children: steps.map((place) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `space-podium__step is-${place}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "space-podium__rockets",
							children: seats.map((seat, i) => places[i] === place ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "space-podium__who",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
										avatar: seat.avatar,
										size: 44
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeatShapeIcon, {
										shape: seat.shape,
										colour: seat.colour
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seat.isStudent ? "You" : seat.name })
								]
							}, i) : null)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "space-podium__block",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: MEDALS[place]
								}),
								" ",
								ORDINAL[place]
							]
						})]
					}, place))
				}),
				fourth.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "space-podium__fourth",
					children: fourth.map((i) => `${ORDINAL[places[i]]}: ${seats[i].isStudent ? "You" : seats[i].name}`).join(" · ")
				}),
				saveNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "space-podium__save",
					role: "status",
					children: saveNote
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "chess-result__buttons",
					children
				})
			]
		})
	});
}
/** How long a space fact stays on the board (it's on the Star chart after). */
var FACT_MS = 12e3;
/** What sits on top of the board: the cosmic banner, the item toast, a space fact and the "tap a square" box. */
function BoardOverlays({ banner, toast, info, onCloseInfo, fact, onCloseFact, onOpenChart }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		banner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-banner",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "space-banner__title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "space-banner__emoji",
						children: banner.emoji
					}),
					" ",
					banner.title
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "space-banner__text",
				children: banner.text
			})]
		}),
		toast && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-toast",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "space-toast__emoji",
					children: toast.emoji
				}),
				" ",
				toast.text
			]
		}, toast.id),
		info ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-info",
			role: "note",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: info.title }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: info.text }),
				info.fact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "space-info__fact",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "💡"
						}),
						" ",
						info.fact
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "space-info__close",
					onClick: onCloseInfo,
					"aria-label": "Close",
					children: "✕"
				})
			]
		}) : fact && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FactCard, {
			fact,
			onClose: onCloseFact,
			onOpenChart
		}, fact.key)
	] });
}
/** "Did you know?": the space fact for what your rocket just landed on. It goes by itself after a while. */
function FactCard({ fact, onClose, onOpenChart }) {
	const f = FACT_BY_ID[fact.id];
	const close = (0, import_react.useRef)(onClose);
	close.current = onClose;
	(0, import_react.useEffect)(() => {
		const timer = setTimeout(() => close.current(), FACT_MS);
		return () => clearTimeout(timer);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `space-info space-fact${fact.isNew ? " is-new" : ""}`,
		role: "note",
		"aria-label": `Space fact: ${f.name}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "space-fact__title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: f.emoji
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Did you know?" }),
					fact.isNew && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "space-fact__new",
						onClick: onOpenChart,
						children: "⭐ New on your Star chart!"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: f.fact }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "space-info__close",
				onClick: onClose,
				"aria-label": "Close the space fact",
				children: "✕"
			})
		]
	});
}
//#endregion
//#region src/games/space/starChart.ts
var STORAGE_KEY = "sgh-space-star-chart";
var KNOWN = new Set(FACTS.map((f) => f.id));
function loadStarChart() {
	try {
		const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
		if (Array.isArray(saved)) return new Set(saved.filter((id) => typeof id === "string" && KNOWN.has(id)));
	} catch {}
	return /* @__PURE__ */ new Set();
}
/** Adds a fact to the chart. Returns true if it's new. */
function discover(id) {
	const chart = loadStarChart();
	if (chart.has(id)) return false;
	chart.add(id);
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify([...chart]));
	} catch {}
	return true;
}
/** The fact an event shows, if it's about your own rocket landing on something (or a supernova burning out). */
function factFor(event, me) {
	if (event.kind === "supernova-spent") return "nebula";
	if (me === null || !("seat" in event) || event.seat !== me) return null;
	switch (event.kind) {
		case "star": return event.star;
		case "wormhole": return "wormhole";
		case "black-hole":
		case "force-field": return "black-hole";
		case "comet": return "comet";
		case "asteroid": return "asteroid";
		case "gravity":
			if (event.source === "neutron-star") return null;
			return event.gravity === "heavy" ? "heavy-gravity" : event.gravity === "low" ? "low-gravity" : "slingshot";
		case "docked": return "space-station";
		default: return null;
	}
}
//#endregion
//#region src/games/space/Guide.tsx
/**
* How to play and the Star chart for Wormholes & Black Holes, in one pop-up with two tabs.
* Opens from the settings screen, the game (the "How to play" button or the ? key) and the
* waiting room. Escape or ✕ closes it, and focus goes back to where it was.
*/
var STAR_ORDER = [
	"red-dwarf",
	"yellow-star",
	"blue-giant",
	"white-dwarf",
	"binary-star",
	"neutron-star",
	"pulsar",
	"supernova",
	"matariki"
];
var ITEM_ORDER = [
	"booster",
	"hyperdrive",
	"navigator",
	"force-field",
	"escape-pod",
	"repair-kit",
	"warp-key",
	"rescue-beacon",
	"tractor-beam",
	"gravity-anchor",
	"space-mine",
	"quantum-swap"
];
function Row({ picture, name, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "space-guide__row",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "space-guide__picture",
			children: picture
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: name }),
			" ",
			children
		] })]
	});
}
var Emoji = ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
	className: "space-guide__emoji",
	"aria-hidden": "true",
	children
});
function HowToPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-guide__body",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The race" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Every rocket launches from Earth on square 1. Roll the dice and fly that many squares. The first rocket to dock at the space station on the last square wins, and everyone else gets a place by how far they got." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Your turn:" }),
					" use one item if you want to, then press ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Roll" }),
					". Tap any square on the board to see what it does."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Squares" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "space-guide__list",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePicture, { square: {
								kind: "wormhole",
								to: 0
							} }),
							name: "Wormhole.",
							children: "Land on its mouth to zoom up to where it comes out."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePicture, { square: {
								kind: "black-hole",
								to: 0
							} }),
							name: "Black hole.",
							children: "Land on it and you fall down. A Force Field blocks it."
						}),
						STAR_ORDER.map((star) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePicture, { square: {
								kind: "star",
								star
							} }),
							name: `${STAR_NAMES[star]}.`,
							children: star === "matariki" ? "A sharing star: everyone gets a gift!" : STAR_HELP[star]
						}, star)),
						[
							"heavy",
							"low",
							"slingshot"
						].map((gravity) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePicture, { square: {
								kind: "gravity",
								gravity
							} }),
							name: `${GRAVITY_NAMES[gravity]}.`,
							children: GRAVITY_HELP[gravity]
						}, gravity)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePicture, { square: {
								kind: "gate",
								twin: 0
							} }),
							name: "Gate.",
							children: "Jump through to its twin gate, or stay where you are."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePicture, { square: { kind: "mystery" } }),
							name: "Mystery coordinates.",
							children: "Pick one of three cards. Most send you forward, but not all!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Emoji, { children: "☄️" }),
							name: "Comet.",
							children: "Land anywhere on its tail to ride up to its head. It moves forward every round."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePicture, { square: { kind: "nebula" } }),
							name: "Nebula.",
							children: "What’s left after a supernova. Nothing happens here."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "space-guide__note",
					children: "A rocket can only do 3 squares’ worth of zooming in one turn. After that, squares wait until next time."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Items" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Stars give you items. You can hold 3. Use one before you roll: tap it, or press 1, 2 or 3. ⭐ means rare. Items marked 🎯 slow another rocket down." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-guide__list space-guide__list--items",
					children: ITEM_ORDER.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Emoji, { children: ITEM_EMOJI[item] }),
						name: `${ITEMS[item].name}${ITEMS[item].rare ? " ⭐" : ""}${ITEMS[item].kind === "hinder" ? " 🎯" : ""}.`,
						children: item === "rescue-beacon" ? "Jump forward 10. Only for the rocket in last place, a long way behind." : ITEM_HELP[item]
					}, item))
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Playing fair" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "space-guide__bullets",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Nobody can aim at the rocket in last place." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "A rocket that gets hit is shielded ✨ until its next turn." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "You can’t aim at the same rocket twice in a row." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "No Quantum Swap with a rocket that’s nearly at the station." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "One Space Mine each at a time, and it fizzles out after 5 rounds." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "The rocket in last place gets better items from stars." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Classic mode has no items at all: just wormholes and black holes." })
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Cosmic events" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "If they’re switched on, something happens to everyone every 5 rounds:" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "space-guide__list",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Emoji, { children: "☀️" }),
							name: "Solar wind.",
							children: "Everyone gets +1 on their next roll."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Emoji, { children: "🌠" }),
							name: "Meteor shower.",
							children: "Asteroids land on 5 squares for one round. Landing on one costs an item (or 1 square if you have none)."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Emoji, { children: "🌀" }),
							name: "Wormhole shift.",
							children: "One wormhole changes where it comes out."
						})
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Fuel ⛽" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Every game has a fuel gauge, so it can’t go on forever. If the fuel runs out before anyone docks, places go by how far everyone got. You’ll get a warning 5 rounds before." })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Mission Control maths 🧮" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "If maths is on, you get maths questions. They come from your own maths practice, or from the focus your teacher picked, so they match what you’re learning. A wrong answer never costs you anything: the worst that happens is a normal move." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "space-guide__bullets",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "After your turn:" }),
							" a question appears on a small card while the others take their turns. Answer it and a right answer gives you ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								"+",
								2,
								" on your next roll"
							] }),
							". You can skip it."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Wormhole:" }),
							" land on a wormhole and you get a question. Right, and you’re ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "powered up" }),
							": you come out a few squares further on. Wrong, and you ride the wormhole as usual."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Black hole:" }),
							" land on a black hole and you get a question. Right, and you only fall ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "half as far" }),
							". Wrong, and you fall all the way."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"Type your answer and press ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }),
							". Your answers go into your maths records."
						] })
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Playing classmates" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You have 30 seconds for a turn and 15 seconds for a choice. If you miss 3 turns in a row, autopilot flies your rocket so the game goes on for everyone (and you won’t get points for that game). You can take the controls back." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"With maths on, a wormhole or black hole question has a ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "20-second" }),
					" timer. If time runs out, you move as usual and nothing is marked wrong."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Keys" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "space-guide__bullets",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Space" }),
						" or ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }),
						": roll."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "1" }),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "2" }),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "3" }),
						": use an item, or pick a mystery card. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "1" }),
						" to ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "6" }),
						": pick your Navigator roll."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Arrow keys: move between buttons, like the cards or the rockets to aim at." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }),
						": close things. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "?" }),
						": open this help."
					] })
				]
			})] })
		]
	});
}
function StarChart() {
	const [found] = (0, import_react.useState)(loadStarChart);
	const count = FACTS.filter((f) => found.has(f.id)).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-guide__body",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"Land your rocket on things to discover space facts. You’ve found ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: count }),
			" of ",
			FACTS.length,
			".",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "space-guide__note",
				children: " (Your Star chart is kept on this device only.)"
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-chart",
			children: FACTS.map((f) => {
				const known = found.has(f.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: `space-chart__card${known ? "" : " is-hidden"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "space-chart__emoji",
							"aria-hidden": "true",
							children: known ? f.emoji : "❔"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: f.name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: known ? f.fact : `Not found yet. Land on ${f.star ? "this star" : "one"} to find out.` })
					]
				}, f.id);
			})
		})]
	});
}
function SpaceGuide({ tab: startTab, onClose }) {
	const [tab, setTab] = (0, import_react.useState)(startTab);
	const box = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const before = document.activeElement;
		box.current?.querySelector("[role=\"tab\"][aria-selected=\"true\"]")?.focus();
		return () => before?.focus?.();
	}, []);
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
	function tabKeys(event) {
		if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
		const next = tab === "how" ? "chart" : "how";
		setTab(next);
		box.current?.querySelector(`#space-guide-tab-${next}`)?.focus();
		event.preventDefault();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-guide",
		onClick: (e) => e.target === e.currentTarget && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-guide__card",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "space-guide-title",
			ref: box,
			onKeyDown,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-guide__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "space-guide-title",
						className: "sr-only",
						children: "Wormholes & Black Holes help"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-guide__tabs",
						role: "tablist",
						"aria-label": "Help",
						onKeyDown: tabKeys,
						children: [["how", "📖 How to play"], ["chart", "⭐ Star chart"]].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							id: `space-guide-tab-${id}`,
							type: "button",
							role: "tab",
							"aria-selected": tab === id,
							"aria-controls": "space-guide-panel",
							tabIndex: tab === id ? 0 : -1,
							className: "space-guide__tab",
							onClick: () => setTab(id),
							children: label
						}, id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "space-info__close space-guide__close",
						onClick: onClose,
						"aria-label": "Close help",
						children: "✕"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				id: "space-guide-panel",
				role: "tabpanel",
				"aria-labelledby": `space-guide-tab-${tab}`,
				tabIndex: 0,
				className: "space-guide__panel",
				children: tab === "how" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarChart, {})
			})]
		})
	});
}
//#endregion
//#region src/games/space/prefs.ts
/** How long animations take compared with Normal. */
var SPEED_SCALE = {
	relaxed: 1.5,
	normal: 1,
	zippy: .5
};
var DEFAULT_PREFS = {
	board: "nebula",
	galaxy: "",
	galaxySize: 100,
	mode: DEFAULT_SETTINGS.mode,
	finish: DEFAULT_SETTINGS.finish,
	rollAgainOnSix: DEFAULT_SETTINGS.rollAgainOnSix,
	cosmicEvents: DESIGNED_BOARDS.nebula.cosmicEvents,
	speed: "normal",
	maths: true,
	bots: 3,
	who: "bots",
	players: 2,
	names: [
		"",
		"",
		"",
		""
	]
};
var PREFS_KEY = "sgh-space-settings";
var CALM_KEY = "sgh-space-less-motion";
var pickOne = (value, options, fallback) => options.includes(value) ? value : fallback;
function loadPrefs() {
	let saved = {};
	try {
		saved = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}") ?? {};
	} catch {
		saved = {};
	}
	const d = DEFAULT_PREFS;
	return {
		board: saved.board === "galaxy" || isDesignedBoardId(saved.board) ? saved.board : d.board,
		galaxy: typeof saved.galaxy === "string" ? saved.galaxy.slice(0, 40) : d.galaxy,
		galaxySize: pickOne(saved.galaxySize, [100, 50], d.galaxySize),
		mode: pickOne(saved.mode, ["cosmic", "classic"], d.mode),
		finish: pickOne(saved.finish, ["any", "exact"], d.finish),
		rollAgainOnSix: typeof saved.rollAgainOnSix === "boolean" ? saved.rollAgainOnSix : d.rollAgainOnSix,
		cosmicEvents: typeof saved.cosmicEvents === "boolean" ? saved.cosmicEvents : d.cosmicEvents,
		speed: pickOne(saved.speed, [
			"relaxed",
			"normal",
			"zippy"
		], d.speed),
		maths: typeof saved.maths === "boolean" ? saved.maths : d.maths,
		bots: pickOne(saved.bots, [
			1,
			2,
			3
		], d.bots),
		who: pickOne(saved.who, ["bots", "pass"], d.who),
		players: pickOne(saved.players, [
			2,
			3,
			4
		], d.players),
		names: d.names.map((blank, i) => {
			const name = Array.isArray(saved.names) ? saved.names[i] : void 0;
			return typeof name === "string" ? name.slice(0, 14) : blank;
		})
	};
}
function savePrefs(prefs) {
	try {
		localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
	} catch {}
}
/** "Less motion": on if the student switched it on here, or if their device asks for less motion. */
function loadLessMotion() {
	try {
		const saved = localStorage.getItem(CALM_KEY);
		if (saved !== null) return saved === "true";
	} catch {}
	return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function saveLessMotion(on) {
	try {
		localStorage.setItem(CALM_KEY, String(on));
	} catch {}
}
var todaysGalaxy = () => galaxyOfTheDay(/* @__PURE__ */ new Date());
var mathsOn = (mode, prefs) => mode === "on" || mode === "choose" && prefs.maths;
/** The board and rules for a game from these choices, or a problem to show. */
function setupFrom(prefs, mathsOn = false) {
	let board;
	if (prefs.board === "galaxy") {
		const code = parseGalaxyCode(prefs.galaxy);
		if (!code) return { problem: "That galaxy code doesn’t look right. It’s three parts, like Comet-Kiwi-48." };
		board = {
			galaxy: code,
			size: prefs.galaxySize
		};
	} else board = { id: prefs.board };
	return {
		board,
		settings: {
			...DEFAULT_SETTINGS,
			mode: prefs.mode,
			finish: prefs.finish,
			rollAgainOnSix: prefs.rollAgainOnSix,
			cosmicEvents: prefs.mode === "cosmic" && prefs.cosmicEvents,
			maths: mathsOn
		}
	};
}
/** Pass-and-play names for each seat: what was typed, or the student's own name for the first, or "Player 2". */
function passNames(prefs, firstName) {
	return Array.from({ length: prefs.players }, (_, i) => {
		const typed = prefs.names[i]?.trim().replace(/\s+/g, " ").slice(0, 14);
		if (typed) return typed;
		return i === 0 ? firstName : `Player ${i + 1}`;
	});
}
//#endregion
//#region src/games/space/SpaceSettings.tsx
var BOARD_ABOUT = {
	"inner-solar-system": "Gentle: lots of wormholes, short black holes.",
	nebula: "Medium: gates and the mystery station.",
	"deep-space": "Wild: long black holes, a comet and a supernova.",
	"asteroid-belt": "Quick game: 50 squares."
};
var LEVEL_ABOUT = {
	"very-easy": "Uses items at random.",
	easy: "Uses items sensibly.",
	medium: "Saves the best items and aims at the leader."
};
var LEVEL_ORDER = [
	"very-easy",
	"easy",
	"medium"
];
function Chips({ legend, name, value, options, onChange, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "choice-group",
		disabled,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: legend }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "choice-group__chips",
			children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "chip",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "radio",
					name,
					checked: value === o.value,
					onChange: () => onChange(o.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: o.label })]
			}, String(o.value)))
		})]
	});
}
function SpaceSettings({ prefs, onChange, level, onLevelChange, lessMotion, onLessMotion, problem, onStart, starting = false, saving = false, onHelp, playerName, mathsMode = "off", focusNote = null }) {
	const set = (key, value) => onChange({
		...prefs,
		[key]: value
	});
	const galaxyOk = prefs.board !== "galaxy" || parseGalaxyCode(prefs.galaxy) !== null;
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef);
	const pass = prefs.who === "pass";
	const setName = (i, name) => set("names", prefs.names.map((n, k) => k === i ? name : n));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "chess-setup space-setup",
		"aria-labelledby": "space-setup-title",
		ref: rootRef,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			id: "space-setup-title",
			className: "page-title",
			children: "🚀 Wormholes & Black Holes"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "chess-setup__card",
			onSubmit: (e) => {
				e.preventDefault();
				onStart();
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "space-setup__intro",
					children: "Race your rocket from Earth to the space station. Wormholes zoom you up, black holes pull you down, and stars give you items to help you (or slow the others down)."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
					className: "choice-group",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: "Board" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-setup__boards",
						children: [...DESIGNED_BOARD_IDS, "galaxy"].map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "space-board-choice",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "radio",
								name: "space-board",
								checked: prefs.board === id,
								onChange: () => onChange({
									...prefs,
									board: id,
									cosmicEvents: id === "galaxy" ? prefs.cosmicEvents : DESIGNED_BOARDS[id].cosmicEvents,
									galaxy: id === "galaxy" && !prefs.galaxy ? todaysGalaxy() : prefs.galaxy
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: id === "galaxy" ? "Random Galaxy" : DESIGNED_BOARDS[id].name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: id === "galaxy" ? "Type a galaxy code, so your class can all play the same one." : BOARD_ABOUT[id] })] })]
						}, id))
					})]
				}),
				prefs.board === "galaxy" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-setup__galaxy",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "galaxy-code",
							children: "Galaxy code"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-setup__galaxy-row",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "galaxy-code",
									className: "code-form__input",
									value: prefs.galaxy,
									onChange: (e) => set("galaxy", e.target.value),
									placeholder: "Comet-Kiwi-48",
									autoComplete: "off",
									spellCheck: false,
									"aria-invalid": !galaxyOk,
									"aria-describedby": "galaxy-help"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--light-outline",
									onClick: () => set("galaxy", todaysGalaxy()),
									children: "Galaxy of the day"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--light-outline",
									onClick: () => set("galaxy", randomGalaxyCode(diceFrom(Math.random))),
									children: "New code"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							id: "galaxy-help",
							className: `space-setup__hint${galaxyOk ? "" : " is-bad"}`,
							children: galaxyOk ? `Galaxy of the day is ${todaysGalaxy()}.` : "Three parts, like Comet-Kiwi-48."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
							legend: "Galaxy size",
							name: "space-galaxy-size",
							value: prefs.galaxySize,
							onChange: (v) => set("galaxySize", v),
							options: [{
								value: 100,
								label: "100 squares"
							}, {
								value: 50,
								label: "50 squares (quick)"
							}]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
					legend: "Who’s playing",
					name: "space-who",
					value: prefs.who,
					onChange: (v) => set("who", v),
					options: [{
						value: "bots",
						label: "🤖 Me vs bots"
					}, {
						value: "pass",
						label: "👫 Pass-and-play"
					}]
				}),
				mathsMode === "on" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "space-setup__hint",
					children: [
						"🧮 ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Mission Control maths is on." }),
						" A right answer powers you up. A wrong answer never costs you anything."
					]
				}),
				mathsMode === "choose" && prefs.maths && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "space-setup__hint",
					children: "A right answer powers you up at wormholes and black holes. A wrong answer never costs you anything."
				}),
				mathsMode !== "off" && (mathsMode === "on" || prefs.maths) && focusNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "space-setup__hint",
					role: "status",
					children: [
						"🎯 ",
						focusNote,
						"."
					]
				}),
				pass && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "space-setup__hint",
					children: "2 to 4 of you take turns on this device. Pass-and-play games aren’t saved and don’t earn points."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-setup__grid",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
							legend: "Mode",
							name: "space-mode",
							value: prefs.mode,
							onChange: (v) => set("mode", v),
							options: [{
								value: "cosmic",
								label: "✨ Cosmic"
							}, {
								value: "classic",
								label: "Classic"
							}]
						}),
						mathsMode === "choose" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
							legend: "Mission Control maths",
							name: "space-maths",
							value: prefs.maths,
							onChange: (v) => set("maths", v),
							options: [{
								value: true,
								label: "🧮 On"
							}, {
								value: false,
								label: "Off"
							}]
						}),
						pass ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
							legend: "Players",
							name: "space-players",
							value: prefs.players,
							onChange: (v) => set("players", v),
							options: [
								{
									value: 2,
									label: "2"
								},
								{
									value: 3,
									label: "3"
								},
								{
									value: 4,
									label: "4"
								}
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
							legend: "Bots",
							name: "space-bots",
							value: prefs.bots,
							onChange: (v) => set("bots", v),
							options: [
								{
									value: 1,
									label: "1"
								},
								{
									value: 2,
									label: "2"
								},
								{
									value: 3,
									label: "3"
								}
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "space-setup__hint",
					children: prefs.mode === "cosmic" ? "Cosmic: stars, items, gravity, gates and everything else." : "Classic: just wormholes and black holes. No items."
				}),
				pass ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
					className: "choice-group space-setup__names",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: "Names (first one goes first)" }), Array.from({ length: prefs.players }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-setup__name",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							"aria-hidden": "true",
							children: [i + 1, "."]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							"aria-label": `Player ${i + 1}`,
							className: "code-form__input",
							value: prefs.names[i] ?? "",
							onChange: (e) => setName(i, e.target.value),
							placeholder: i === 0 ? playerName : `Player ${i + 1}`,
							maxLength: 14,
							autoComplete: "off",
							spellCheck: false
						})]
					}, i))]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
					legend: "Bot level",
					name: "space-level",
					value: level,
					onChange: onLevelChange,
					options: LEVEL_ORDER.map((l) => ({
						value: l,
						label: BOT_NAMES[l]
					}))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "space-setup__hint",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [BOT_NAMES[level], ":"] }),
						" ",
						LEVEL_ABOUT[level],
						" Dice are luck, so any bot can win!"
					]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
					className: "space-setup__more",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "More settings" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-setup__more-body",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
								legend: "Finishing",
								name: "space-finish",
								value: prefs.finish,
								onChange: (v) => set("finish", v),
								options: [{
									value: "any",
									label: "Any roll wins"
								}, {
									value: "exact",
									label: "Exact roll"
								}]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
								legend: "Roll a 6, roll again",
								name: "space-six",
								value: prefs.rollAgainOnSix,
								onChange: (v) => set("rollAgainOnSix", v),
								options: [{
									value: false,
									label: "Off"
								}, {
									value: true,
									label: "On"
								}]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
								legend: "Cosmic events (every 5 rounds)",
								name: "space-cosmic",
								value: prefs.mode === "cosmic" && prefs.cosmicEvents,
								onChange: (v) => set("cosmicEvents", v),
								disabled: prefs.mode === "classic",
								options: [{
									value: false,
									label: "Off"
								}, {
									value: true,
									label: "On"
								}]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
								legend: "Speed",
								name: "space-speed",
								value: prefs.speed,
								onChange: (v) => set("speed", v),
								options: [
									{
										value: "relaxed",
										label: "Relaxed"
									},
									{
										value: "normal",
										label: "Normal"
									},
									{
										value: "zippy",
										label: "Zippy"
									}
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
								legend: "Less motion",
								name: "space-calm",
								value: lessMotion,
								onChange: onLessMotion,
								options: [{
									value: false,
									label: "Off"
								}, {
									value: true,
									label: "On"
								}]
							})
						]
					})]
				}),
				problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "space-setup__hint is-bad",
					role: "alert",
					children: problem
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "submit",
					className: "button button--play chess-setup__start",
					"data-key": "enter",
					disabled: starting,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🚀"
						}),
						" ",
						starting ? "Getting ready…" : "Launch!"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chess-setup__help",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "How to play:" }),
							" press ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Roll" }),
							" (or Space) to move. Land on a wormhole’s mouth to zoom up it, or a black hole to fall down. Stars give you items: use one before you roll (keys 1, 2 and 3). First to the space station wins, and everyone gets a place."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Tap any square on the board to see what it does.",
							" ",
							pass ? "Pass-and-play games are just for fun: they aren’t saved." : saving ? "Every game you finish earns points for taking part, whether you win or not." : "This is a practice copy: games aren’t saved."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-setup__help-buttons",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "button button--light-outline",
								onClick: () => onHelp("how"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "📖"
								}), " How to play"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "button button--light-outline",
								onClick: () => onHelp("chart"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "⭐"
								}), " Star chart"]
							})]
						})
					]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/space/useEventPlayer.ts
/**
* Plays the rules engine's events on screen, one at a time: dice, hops, wormholes, items…
* Used by both the bot game (SpaceSolo) and the classmates game (SpaceLive). Rocket
* positions on screen come from the events, and the board catches up with the engine's
* state at the end of each batch. The screen never works out results itself.
*/
/** Squares a rocket hops through, one at a time (bouncing back off the end if it overshot). */
function hopPath(from, to, size, steps, bounced) {
	const path = [];
	if (bounced && steps !== null) {
		for (let n = from + 1; n <= size; n++) path.push(n);
		for (let n = size - 1; n >= to; n--) path.push(n);
		return path;
	}
	const step = to >= from ? 1 : -1;
	for (let n = from + step; step > 0 ? n <= to : n >= to; n += step) path.push(n);
	return path;
}
function useEventPlayer(settings) {
	const [view, setView] = (0, import_react.useState)(null);
	const [rockets, setRockets] = (0, import_react.useState)([]);
	const [turnSeat, setTurnSeat] = (0, import_react.useState)(null);
	const [dice, setDice] = (0, import_react.useState)(null);
	const [log, setLog] = (0, import_react.useState)([]);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [fact, setFact] = (0, import_react.useState)(null);
	const rocketsRef = (0, import_react.useRef)([]);
	const nextId = (0, import_react.useRef)(0);
	const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms * settings.current.scale));
	const sound = (name) => {
		if (settings.current.sound) playSound(name);
	};
	function setRocket(seat, patch) {
		rocketsRef.current = rocketsRef.current.map((r, i) => i === seat ? {
			...r,
			...patch
		} : r);
		setRockets(rocketsRef.current);
	}
	function addLog(text, mine) {
		const line = {
			id: nextId.current++,
			text,
			mine
		};
		setLog((lines) => [...lines.slice(-79), line]);
	}
	function showToast(emoji, text) {
		setToast({
			emoji,
			text,
			id: nextId.current++
		});
	}
	/** Slides a rocket straight to a square (wormholes, black holes, pushes, items). */
	async function slide(seat, to, ms) {
		setRocket(seat, {
			pos: to,
			ms: ms * settings.current.scale,
			fx: rocketsRef.current[seat].fx ?? "slide"
		});
		await wait(ms + 60);
	}
	async function hop(seat, from, to, steps, bounced, size) {
		if (settings.current.calm) {
			await slide(seat, to, 450);
			setRocket(seat, { fx: null });
			return;
		}
		const hopMs = 170;
		setRocket(seat, { fx: "hop" });
		for (const n of hopPath(from, to, size, steps, bounced)) {
			setRocket(seat, {
				pos: n,
				ms: hopMs * .8 * settings.current.scale
			});
			sound("hop");
			await wait(hopMs);
		}
		setRocket(seat, { fx: null });
	}
	async function effect(seat, fx, ms) {
		setRocket(seat, { fx });
		await wait(ms);
	}
	function patchView(change) {
		setView((v) => v ? change(v) : v);
	}
	/** The mission log line for an event (if it has one), marked if it's about "you". */
	function logEvent(event, cast) {
		const line = describe(event, cast.names);
		const seatOf = "seat" in event ? event.seat : null;
		if (line) addLog(line, cast.me !== null && (seatOf === cast.me || event.kind === "pushed" && event.source === cast.me));
	}
	async function show(event, cast, lastSteps, size) {
		const names = cast.names;
		logEvent(event, cast);
		const factId = factFor(event, cast.me);
		if (factId) setFact({
			id: factId,
			isNew: discover(factId),
			key: nextId.current++
		});
		switch (event.kind) {
			case "round-start": return;
			case "turn-start":
				setTurnSeat(event.seat);
				return wait(event.seat === cast.me ? 100 : 250);
			case "dice":
				setDice({
					values: event.dice,
					rolling: true,
					seat: event.seat
				});
				sound("dice");
				await wait(600);
				setDice({
					values: event.dice,
					rolling: false,
					seat: event.seat
				});
				return wait(250);
			case "roll":
				lastSteps.value = event.steps;
				if (event.changes.length > 0) {
					showToast("🎲", `${event.die} → ${event.steps}`);
					return wait(700);
				}
				return;
			case "move":
				if (event.cause === "roll" || event.cause === "bounce") return hop(event.seat, event.from, event.to, lastSteps.value, !!event.bounced, size);
				await slide(event.seat, event.to, 650);
				return setRocket(event.seat, { fx: null });
			case "wormhole":
				sound("wormhole");
				await effect(event.seat, "swirl", 450);
				await slide(event.seat, event.to, 750);
				return setRocket(event.seat, { fx: null });
			case "black-hole":
				sound("black-hole");
				await effect(event.seat, "spaghetti", 550);
				await slide(event.seat, event.to, 750);
				return setRocket(event.seat, { fx: null });
			case "force-field":
				showToast("🛡️", "Force Field!");
				sound("shield");
				await effect(event.seat, "shield", 900);
				return setRocket(event.seat, { fx: null });
			case "star":
				await effect(event.seat, "sparkle", 450);
				return setRocket(event.seat, { fx: null });
			case "item-gained":
				if (event.seat === cast.me || event.from !== "matariki") {
					showToast(ITEM_EMOJI[event.item], `${names[event.seat]} got ${itemName(event.item)}`);
					sound("item");
				}
				return wait(event.from === "matariki" ? 350 : 900);
			case "item-used":
				showToast(ITEM_EMOJI[event.item], `${itemName(event.item)}!`);
				if (event.target !== void 0) sound("zap");
				return wait(800);
			case "item-lost":
			case "pockets-full":
			case "item-swapped":
			case "item-declined": return wait(500);
			case "pushed":
				sound("zap");
				setRocket(event.seat, { fx: "bump" });
				await slide(event.seat, event.to, 450);
				return setRocket(event.seat, { fx: null });
			case "swapped":
				setRocket(event.seat, {
					pos: event.to,
					ms: 600 * settings.current.scale,
					fx: "slide"
				});
				await slide(event.target, event.from, 600);
				setRocket(event.seat, { fx: null });
				return setRocket(event.target, { fx: null });
			case "gravity":
			case "anchored":
			case "repaired":
			case "binary-ready":
				await effect(event.seat, "sparkle", 500);
				return setRocket(event.seat, { fx: null });
			case "gate":
			case "mystery":
			case "comet":
				sound("wormhole");
				await effect(event.seat, "swirl", 300);
				await slide(event.seat, event.to, 650);
				return setRocket(event.seat, { fx: null });
			case "gate-stay": return wait(300);
			case "comet-moved":
				patchView((v) => v.comet ? {
					...v,
					comet: {
						...v.comet,
						head: event.head
					}
				} : v);
				return wait(200);
			case "mine-placed":
				patchView((v) => ({
					...v,
					mines: [...v.mines, {
						square: event.square,
						owner: event.seat,
						round: v.round
					}]
				}));
				return wait(500);
			case "mine-fizzled":
				patchView((v) => ({
					...v,
					mines: v.mines.filter((m) => m.square !== event.square)
				}));
				return wait(300);
			case "asteroid":
				sound("capture");
				await effect(event.seat, "bump", 500);
				return setRocket(event.seat, { fx: null });
			case "supernova-spent":
				patchView((v) => ({
					...v,
					board: {
						...v.board,
						squares: {
							...v.board.squares,
							[event.square]: { kind: "nebula" }
						}
					}
				}));
				return wait(300);
			case "chain-cap": return wait(500);
			case "roll-again":
				showToast("🎲", "Roll again!");
				return wait(700);
			case "cosmic": {
				const squares = event.squares;
				if (event.event === "meteor-shower" && squares) patchView((v) => ({
					...v,
					asteroids: squares
				}));
				const { wormhole, to } = event;
				if (event.event === "wormhole-shift" && wormhole !== void 0 && to !== void 0) patchView((v) => ({
					...v,
					board: {
						...v.board,
						squares: {
							...v.board.squares,
							[wormhole]: {
								kind: "wormhole",
								to
							}
						}
					}
				}));
				sound("cosmic");
				setBanner(bannerFor(event));
				await wait(2400);
				return setBanner(null);
			}
			case "fuel-warning":
				sound("alert");
				setBanner(bannerFor(event));
				await wait(2e3);
				return setBanner(null);
			case "docked":
				sound(event.seat === cast.me ? "win" : "end");
				await effect(event.seat, "docked", 1e3);
				return;
			case "question":
				if (event.from === event.to) return;
				if (event.moment === "black-hole") {
					sound("shield");
					await effect(event.seat, "sparkle", 450);
				} else {
					sound("wormhole");
					await effect(event.seat, "swirl", 450);
				}
				await slide(event.seat, event.to, 750);
				return setRocket(event.seat, { fx: null });
			case "game-over":
			case "choice":
			case "timeout": return;
		}
	}
	/** Puts the board straight to a state, with no animation. */
	function jumpTo(state) {
		setView(state);
		rocketsRef.current = state.rockets.map((r, i) => ({
			pos: r.position,
			fx: state.phase === "over" ? rocketsRef.current[i]?.fx ?? null : null,
			ms: 0
		}));
		setRockets(rocketsRef.current);
		if (state.phase !== "over") setTurnSeat(state.turn);
		setToast(null);
	}
	/**
	* Plays a batch of events, then catches up with the state they lead to. `current` says
	* whether this game is still the one on screen (stop if not).
	*/
	async function animate(batch, cast, current) {
		const lastSteps = { value: null };
		const size = batch.state.board.size;
		for (const event of batch.events) {
			if (!current()) return;
			await show(event, cast, lastSteps, size);
		}
		if (!current()) return;
		jumpTo(batch.state);
	}
	/** A fresh board: everyone where the state says, nothing in the log. */
	function reset(state) {
		discover("earth");
		rocketsRef.current = state.rockets.map((r) => ({
			pos: r.position,
			fx: null,
			ms: 0
		}));
		setRockets(rocketsRef.current);
		setView(state);
		setTurnSeat(state.turn);
		setLog([]);
		setDice(null);
		setToast(null);
		setBanner(null);
		setFact(null);
	}
	return {
		view,
		setView,
		rockets,
		turnSeat,
		setTurnSeat,
		dice,
		log,
		toast,
		setToast,
		banner,
		fact,
		setFact,
		animate,
		jumpTo,
		reset,
		addLog,
		logEvent,
		showToast
	};
}
//#endregion
//#region src/games/space/SpaceSolo.tsx
/**
* Wormholes & Black Holes against 1–3 bots, played on this device from a seed.
*
* The rules engine decides everything. This screen only shows what happened: each action
* gives a list of events, and they're played one at a time (dice, hops, wormholes, items…)
* before the next action. Rocket positions on screen come from the events, and the panels
* catch up with the engine's state at the end of each list.
*
* Saving: with `saving`, each game is played from a stamped seed the server hands out, and
* at the end the student's actions go back to the server, which replays the game before
* saving it (shared/space/save.ts). No seed (no Wi-Fi, or the stand-alone preview) means a
* practice game that isn't saved.
*/
var MOMENT_TITLE = {
	wormhole: "Wormhole boost",
	"black-hole": "Black hole escape"
};
var MOMENT_NOTE = {
	wormhole: "A right answer flies you 3 squares further.",
	"black-hole": "A right answer means you only fall half as far."
};
var isOver = (run) => run.state.phase === "over";
var CALLSIGNS = [
	"Kea",
	"Tūī",
	"Weka"
];
/** Bots think for about a second (Normal speed). */
var BOT_THINK_MS = {
	min: 800,
	extra: 400
};
function makeSeats(run, player, level, names) {
	if (run.passAndPlay) return run.state.rockets.map((_, i) => ({
		colour: SEAT_COLOURS[i],
		shape: SEAT_SHAPES[i],
		isStudent: false,
		name: names[i],
		avatar: i === 0 && names[0] === player.name ? player.avatar : randomAvatar(randomFromSeed(`${run.setup.seed}:avatar:${i}`))
	}));
	let bot = 0;
	return run.state.rockets.map((_, i) => {
		const isStudent = i === run.studentSeat;
		const base = {
			colour: SEAT_COLOURS[i],
			shape: SEAT_SHAPES[i],
			isStudent
		};
		if (isStudent) return {
			...base,
			name: player.name,
			avatar: player.avatar
		};
		const callsign = CALLSIGNS[bot++];
		return {
			...base,
			name: `${BOT_NAMES[level]} ${callsign}`,
			avatar: randomAvatar(randomFromSeed(`${run.setup.seed}:avatar:${i}`))
		};
	});
}
function SpaceSolo({ player, level, onLevelChange, saving, maths, timeScale = 1 }) {
	const { soundOn } = useSound();
	const [prefs, setPrefsState] = (0, import_react.useState)(loadPrefs);
	const [lessMotion, setLessMotionState] = (0, import_react.useState)(loadLessMotion);
	const [problem, setProblem] = (0, import_react.useState)("");
	const [game, setGame] = (0, import_react.useState)(null);
	const [phase, setPhaseState] = (0, import_react.useState)("animating");
	const [picking, setPicking] = (0, import_react.useState)(null);
	const [confirming, setConfirming] = (0, import_react.useState)(false);
	const [showPodium, setShowPodium] = (0, import_react.useState)(false);
	const [info, setInfo] = (0, import_react.useState)(null);
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [hint, setHint] = (0, import_react.useState)("");
	const [starting, setStarting] = (0, import_react.useState)(false);
	const [saveStatus, setSaveStatus] = (0, import_react.useState)("practice");
	const [saveMessage, setSaveMessage] = (0, import_react.useState)("");
	const [packFocus, setPackFocus] = (0, import_react.useState)(() => currentFocus(maths?.focus));
	const [pack, setPack] = (0, import_react.useState)(() => makeSpacePack(maths?.facts ?? [], packFocus, maths));
	const passPack = (0, import_react.useRef)(null);
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [charge, setCharge] = (0, import_react.useState)(null);
	const skips = useSkipRule();
	const mathsMode = maths?.mode ?? "off";
	const runRef = (0, import_react.useRef)(null);
	const gameRef = (0, import_react.useRef)(null);
	const keyRef = (0, import_react.useRef)(0);
	const queue = (0, import_react.useRef)([]);
	const pumpingFor = (0, import_react.useRef)(null);
	const phaseRef = (0, import_react.useRef)("animating");
	const botRef = (0, import_react.useRef)(null);
	const panelRef = (0, import_react.useRef)(null);
	const live = (0, import_react.useRef)({
		scale: 1,
		calm: false,
		sound: false
	});
	const screen = useEventPlayer(live);
	const { view, setView, rockets, turnSeat, setTurnSeat, dice, log, toast, banner, fact, setFact } = screen;
	/** The current game's stamp; null for a practice game. */
	const stampRef = (0, import_react.useRef)(null);
	/** Seeds already sent to the server (finished or left), so nothing is sent twice. */
	const sentRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const startingRef = (0, import_react.useRef)(false);
	live.current = {
		scale: SPEED_SCALE[prefs.speed] * timeScale,
		calm: lessMotion,
		sound: soundOn
	};
	(0, import_react.useEffect)(() => {
		botRef.current = startSpaceBot();
		return () => {
			keyRef.current++;
			botRef.current?.close();
			botRef.current = null;
		};
	}, []);
	function reportFor(run, ending) {
		const stamp = stampRef.current;
		if (!stamp) return null;
		const { seed, board, settings, bots, level: botLevel } = run.setup;
		return {
			game: "space",
			seed,
			stamp,
			board,
			settings,
			bots,
			level: botLevel,
			actions: run.studentActions.map(encodeAction),
			ending,
			...run.mathsAnswers.length > 0 ? { answers: run.mathsAnswers } : {}
		};
	}
	/** Saves the game once the rules engine says it's over (before the animations finish). */
	async function saveFinished(run) {
		const report = reportFor(run, "finished");
		if (!saving || !report || sentRef.current.has(report.seed)) return;
		sentRef.current.add(report.seed);
		if (runRef.current === run) setSaveStatus("saving");
		try {
			const answer = await saving.save(report);
			if (runRef.current === run) setSaveStatus(answer && answer.countsForPoints === false ? "saved-no-points" : "saved");
		} catch (error) {
			if (runRef.current !== run) return;
			setSaveMessage(error instanceof Error && error.message ? error.message : "We couldn’t save this game.");
			setSaveStatus("error");
		}
	}
	/** If the student leaves a game part-way (after doing something), it's recorded as left early. */
	const leftEarly = (0, import_react.useRef)(() => {});
	leftEarly.current = () => {
		const run = runRef.current;
		if (!saving || !run || run.state.phase === "over" || run.studentActions.length === 0) return;
		const report = reportFor(run, "abandoned");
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
	function setPrefs(next) {
		setPrefsState(next);
		savePrefs(next);
	}
	function setLessMotion(on) {
		setLessMotionState(on);
		saveLessMotion(on);
	}
	function setPhase(next) {
		phaseRef.current = next;
		setPhaseState(next);
	}
	const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms * live.current.scale));
	async function animate(batch, key) {
		const g = gameRef.current;
		const me = g.pass ? batch.me ?? null : g.studentSeat;
		await screen.animate(batch, {
			names: g.seats.map((seat) => seat.name),
			me
		}, () => key === keyRef.current);
	}
	/** Plays queued events, then the bots, until it's the student's turn or the game ends. */
	async function pump() {
		const key = keyRef.current;
		if (pumpingFor.current === key) return;
		pumpingFor.current = key;
		try {
			for (;;) {
				if (key !== keyRef.current) return;
				const batch = queue.current.shift();
				if (batch) {
					setPhase("animating");
					await animate(batch, key);
					continue;
				}
				const run = runRef.current;
				if (run.state.phase === "over") {
					saveFinished(run);
					setPhase("over");
					setTurnSeat(null);
					await wait(400);
					if (key === keyRef.current) setShowPodium(true);
					return;
				}
				if (isStudentsTurn(run)) {
					setPhase("student");
					return;
				}
				setPhase("thinking");
				const started = Date.now();
				botRef.current ??= startSpaceBot();
				const question = botQuestion(run);
				const answer = await botRef.current.decide(question);
				const think = (BOT_THINK_MS.min + Math.random() * BOT_THINK_MS.extra) * Math.min(1, live.current.scale);
				await new Promise((resolve) => setTimeout(resolve, Math.max(0, think - (Date.now() - started))));
				if (key !== keyRef.current) return;
				let events;
				try {
					events = botPlay(run, answer);
				} catch {
					events = botPlay(run, decideBot(question));
				}
				queue.current.push({
					events,
					state: run.state
				});
				if (isOver(run)) saveFinished(run);
			}
		} finally {
			if (pumpingFor.current === key) pumpingFor.current = null;
		}
	}
	async function start() {
		if (startingRef.current) return;
		const setup = setupFrom(prefs, mathsOn(mathsMode, prefs));
		if ("problem" in setup) {
			setProblem(setup.problem);
			return;
		}
		leftEarly.current();
		const pass = prefs.who === "pass";
		if (maths?.refreshFocus && !pass) {
			const latest = await Promise.race([maths.refreshFocus().catch(() => null), new Promise((done) => window.setTimeout(() => done(null), 1500))]);
			const next = currentFocus(latest ?? packFocus);
			if (focusKey(next) !== focusKey(packFocus)) {
				const records = new Map((maths?.facts ?? []).map((f) => [f.key, f]));
				for (const s of pack.stats()) records.set(s.key, s);
				setPack(makeSpacePack([...records.values()], next, maths));
				setPackFocus(next);
			}
		}
		let stamped = null;
		if (saving && !pass) {
			startingRef.current = true;
			setStarting(true);
			keyRef.current++;
			stamped = await saving.seed(!!setup.settings.maths).catch(() => null);
			startingRef.current = false;
			setStarting(false);
		}
		let started;
		try {
			const seed = stamped?.seed ?? newSeed();
			started = pass ? startPassRun({
				seed,
				board: setup.board,
				settings: setup.settings
			}, prefs.players) : startRun({
				seed,
				board: setup.board,
				settings: setup.settings,
				bots: prefs.bots,
				level
			});
		} catch {
			setProblem("We couldn’t make that galaxy. Try another code.");
			return;
		}
		stampRef.current = stamped?.stamp ?? null;
		passPack.current = pass ? new TimesTables() : null;
		setQuestion(null);
		setCharge(null);
		setSaveStatus(stamped ? "playing" : "practice");
		setSaveMessage("");
		const { run, events } = started;
		const next = {
			key: ++keyRef.current,
			seats: makeSeats(run, player, level, passNames(prefs, player.name)),
			studentSeat: run.studentSeat,
			level,
			pass
		};
		runRef.current = run;
		gameRef.current = next;
		queue.current = [{
			events,
			state: run.state
		}];
		screen.reset(run.state);
		setProblem("");
		setGame(next);
		setPicking(null);
		setConfirming(false);
		setShowPodium(false);
		setInfo(null);
		setHint("");
		window.scrollTo({ top: 0 });
		pump();
	}
	function leave() {
		leftEarly.current();
		keyRef.current++;
		runRef.current = null;
		gameRef.current = null;
		setCharge(null);
		setGame(null);
		setView(null);
	}
	function act(action) {
		const run = runRef.current;
		if (!run || phaseRef.current !== "student") return;
		const seat = run.state.turn;
		const pastCard = action.kind === "roll" && !!charge && !charge.done && !run.state.turnInfo.rolled;
		if (pastCard && !skipRule().canSkip) {
			setHint(ANSWER_FIRST);
			return;
		}
		let events;
		try {
			events = studentPlay(run, action);
		} catch (error) {
			if (error instanceof SpaceRuleError) {
				setHint(error.message);
				return;
			}
			throw error;
		}
		if (pastCard) spendSkip();
		setPhase("animating");
		setHint("");
		setPicking(null);
		setInfo(null);
		if (action.kind === "roll") setCharge(null);
		if (run.state.settings.maths && !run.passAndPlay && seat === run.studentSeat && run.state.turn !== seat && run.state.phase !== "over") {
			const q = pickQuestion();
			setCharge(q ? { question: q } : null);
		}
		queue.current.push({
			events,
			state: run.state,
			me: seat
		});
		pump();
	}
	function chooseItem(item) {
		const run = runRef.current;
		if (!run || phaseRef.current !== "student") return;
		const problem = itemProblem(run.state, item);
		if (problem) {
			setHint(problem);
			return;
		}
		if (ITEMS[item].targeted) setPicking({
			item,
			kind: "target"
		});
		else if (item === "navigator") setPicking({
			item,
			kind: "navigator"
		});
		else act({
			kind: "use-item",
			item
		});
	}
	const keys = (0, import_react.useRef)(() => {});
	keys.current = (event) => {
		if (!game || !view) return;
		const target = event.target;
		if (guide || target?.closest("input, textarea, select")) return;
		if (event.key === "?") {
			setGuide("how");
			return;
		}
		if (event.key === "Escape") {
			if (picking) setPicking(null);
			else if (info) setInfo(null);
			else if (fact) setFact(null);
			else if (confirming) setConfirming(false);
			else if (showPodium) setShowPodium(false);
			return;
		}
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		const myTurn = phaseRef.current === "student";
		if (event.key === " " || event.key === "Enter") {
			if (target?.closest("button, a, summary")) return;
			if (myTurn && view.phase === "ready" && !picking) {
				event.preventDefault();
				act({ kind: "roll" });
			}
			return;
		}
		if (!/^[1-6]$/.test(event.key) || !myTurn) return;
		const n = Number(event.key);
		if (picking?.kind === "navigator") {
			event.preventDefault();
			act({
				kind: "use-item",
				item: "navigator",
				value: n
			});
		} else if (view.phase === "choice" && view.pending) {
			const kind = view.pending.kind;
			if (kind === "mystery" && n <= 3 || kind === "binary" && n <= 2) {
				event.preventDefault();
				act({
					kind: "choose",
					option: n - 1
				});
			}
		} else if (view.phase === "ready" && !picking && n <= 3) {
			const g = gameRef.current;
			const item = view.rockets[g.pass ? view.turn : g.studentSeat].items[n - 1];
			if (item) {
				event.preventDefault();
				chooseItem(item);
			}
		}
	};
	(0, import_react.useEffect)(() => {
		if (!game) return;
		const onKey = (event) => keys.current(event);
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [game]);
	const gameRoot = (0, import_react.useRef)(null);
	useGameKeys(gameRoot, view?.phase === "over" && phase === "over");
	const choiceKey = phase === "student" && view ? `${view.turnsTaken}:${view.phase}:${view.pending?.kind ?? ""}:${picking?.item ?? ""}` : "";
	(0, import_react.useEffect)(() => {
		if (!choiceKey) return;
		panelRef.current?.querySelector(".space-choice button")?.focus({ preventScroll: true });
	}, [choiceKey]);
	const askingKey = phase === "student" && view?.phase === "choice" && view.pending?.kind === "question" ? `${view.turnsTaken}:${view.pending.moment ?? "wormhole"}:${view.pending.square}` : "";
	(0, import_react.useEffect)(() => {
		if (!askingKey) {
			setQuestion(null);
			return;
		}
		setQuestion(pickQuestion());
	}, [askingKey]);
	(0, import_react.useEffect)(() => {
		const run = runRef.current;
		const done = charge?.done;
		if (!run || !charge || !done || phase !== "student" || run.passAndPlay || !canCharge(run.state)) return;
		run.mathsAnswers.push({
			parts: charge.question.parts,
			given: done.answer,
			ms: done.ms,
			at: done.at,
			key: charge.question.factKey,
			...charge.question.params?.length ? { params: charge.question.params } : {}
		});
		setCharge(null);
		act({
			kind: "charge",
			right: done.right
		});
	}, [charge, phase]);
	const answered = (0, import_react.useRef)(null);
	/** The next question for this student, from their records at the step they're ready for. */
	function pickQuestion() {
		return pickSpaceQuestion(passPack.current ?? pack, maths);
	}
	if (!game || !view) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpaceSettings, {
			onHelp: setGuide,
			prefs,
			onChange: setPrefs,
			level,
			onLevelChange,
			lessMotion,
			onLessMotion: setLessMotion,
			problem,
			onStart: () => void start(),
			starting,
			saving: !!saving,
			playerName: player.name,
			mathsMode,
			focusNote: focusNote(packFocus)
		}),
		guide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpaceGuide, {
			tab: guide,
			onClose: () => setGuide(null)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "portrait" })
	] });
	const { seats, pass } = game;
	const studentSeat = pass ? view.turn : game.studentSeat;
	const me = view.rockets[studentSeat];
	const who = pass ? seats[studentSeat].name : "You";
	const myTurn = phase === "student";
	const pending = myTurn && view.phase === "choice" ? view.pending : null;
	const canRoll = myTurn && view.phase === "ready" && !picking;
	const chargeWaiting = canRoll && !!charge && !charge.done && !view.turnInfo.rolled;
	const answerFirst = chargeWaiting && !skips.canSkip;
	const usable = myTurn && view.phase === "ready" ? usableItems(view, studentSeat) : [];
	const targets = myTurn && picking?.kind === "target" ? validTargets(view, picking.item, studentSeat) : [];
	const positions = rockets.map((r) => r.pos);
	const cosmic = view.settings.mode === "cosmic";
	const over = view.phase === "over" && phase === "over";
	const places = view.places ?? [];
	const winner = seats[places.indexOf(1)]?.name ?? "";
	let status;
	if (over && pass) status = `${winner} won! 🏆`;
	else if (over) {
		const place = places[studentSeat];
		status = place === 1 ? "You won! 🏆" : `You came ${ORDINAL[place]}.`;
	} else if (pending) status = pass ? `${who}: ${choiceQuestion(pending)}` : choiceQuestion(pending);
	else if (picking?.kind === "target") status = `Who should the ${itemName(picking.item)} hit? Tap a rocket.`;
	else if (picking?.kind === "navigator") status = "Navigator: pick your roll.";
	else if (myTurn && view.turnInfo.rollAgainUsed && !view.turnInfo.rolled) status = `${who} rolled a 6: roll again!`;
	else if (myTurn && view.turnInfo.itemUsed) status = pass ? `${who}: now roll!` : "Now roll!";
	else if (myTurn && pass) status = `${who}’s turn! ${usable.length > 0 ? "Use an item, or roll." : "Roll the dice."}`;
	else if (myTurn) status = usable.length > 0 ? "Your turn! Use an item, or roll." : "Your turn! Roll the dice.";
	else if (phase === "thinking" && turnSeat !== null) status = `${seats[turnSeat].name} is thinking…`;
	else if (turnSeat !== null && turnSeat !== studentSeat) status = `${seats[turnSeat].name}’s turn`;
	else status = "Off you go…";
	const boardLabel = `${view.board.name} board, ${view.board.size} squares. ${seats.map((s, i) => `${s.isStudent ? "You are" : `${s.name} is`} on square ${positions[i]}`).join(". ")}.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: gameRoot,
		className: `space-game${lessMotion ? " is-calm" : ""}`,
		style: { "--rows": view.board.size / 10 },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "sr-only",
				children: "Wormholes & Black Holes"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-game__board",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpaceBoard, {
						state: view,
						seats,
						positions,
						fx: rockets.map((r) => r.fx),
						moveMs: rockets.map((r) => r.ms),
						turn: over ? null : turnSeat,
						targets,
						onTarget: (seat) => picking && act({
							kind: "use-item",
							item: picking.item,
							target: seat
						}),
						onSquare: (n) => setInfo(info?.n === n ? null : {
							n,
							...squareInfo(view, n, seats.map((s) => s.name))
						}),
						selected: info?.n ?? null,
						label: boardLabel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardOverlays, {
						banner,
						toast,
						info,
						onCloseInfo: () => setInfo(null),
						fact,
						onCloseFact: () => setFact(null),
						onOpenChart: () => setGuide("chart")
					}),
					over && showPodium && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Podium, {
						seats,
						places,
						mine: pass ? null : places[studentSeat],
						ending: view.ending,
						saveNote: pass ? "Pass-and-play games aren’t saved." : saveNote(saveStatus, saveMessage, !!saving),
						heading: pass ? {
							title: view.ending === "docked" ? `${winner} docked first!` : `${winner} got the furthest!`,
							about: view.ending === "mission-clock" ? "The fuel ran out, so places go by how far everyone got." : "First to the space station. Great flying, everyone!"
						} : void 0,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								"data-key": "enter",
								type: "button",
								className: "button button--primary",
								onClick: () => void start(),
								autoFocus: true,
								children: "Play again"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light",
								onClick: () => setShowPodium(false),
								children: "Look at the board"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "link-button",
								onClick: leave,
								children: "Change settings"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "space-game__side",
				"aria-label": "Game controls",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-panel space-turn",
						ref: panelRef,
						"aria-label": "Your turn",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `turn-status${myTurn ? " is-mine" : ""}`,
								role: "status",
								"aria-live": "polite",
								children: status
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-turn__row",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-turn__dice",
									children: [dice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dice, {
										values: dice.values,
										rolling: dice.rolling,
										calm: lessMotion
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DieFace, { value: 6 }), dice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "space-turn__who",
										children: seats[dice.seat].isStudent ? "You" : seats[dice.seat].name
									})]
								}), over ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--primary space-roll",
									onClick: () => setShowPodium(true),
									children: "🏆 Places"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--play space-roll",
									disabled: !canRoll || answerFirst,
									onClick: () => act({ kind: "roll" }),
									"aria-keyshortcuts": "Space",
									children: answerFirst ? ANSWER_FIRST_BUTTON : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										"🎲 ",
										view.turnInfo.rollAgainUsed && myTurn && !view.turnInfo.rolled ? "Roll again" : "Roll",
										chargeWaiting && ` without the +2`
									] })
								})]
							}),
							hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "chess-note",
								role: "alert",
								children: hint
							}),
							pending && pending.kind !== "question" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choice, {
								pending,
								items: me.items,
								onChoose: (option) => act({
									kind: "choose",
									option
								})
							}),
							picking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemPicker, {
								picking,
								targets,
								seats,
								positions,
								onTarget: (seat) => act({
									kind: "use-item",
									item: picking.item,
									target: seat
								}),
								onNumber: (n) => act({
									kind: "use-item",
									item: "navigator",
									value: n
								}),
								onCancel: () => setPicking(null)
							}),
							cosmic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemTiles, {
								items: me.items,
								usable: (item) => usable.includes(item) && !picking,
								onUse: chooseItem
							})
						]
					}),
					view.settings.maths && !pass && !over && (view.turnInfo.mathsCharge && myTurn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "space-panel space-charge",
						"aria-label": "Mission Control charge",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "space-charge__note",
							role: "status",
							children: [
								"⚡ +",
								2,
								" charged from your answer"
							]
						})
					}) : charge?.done?.right ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "space-panel space-charge",
						"aria-label": "Mission Control charge",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "space-charge__note",
							role: "status",
							children: [
								"⚡ Right! +",
								2,
								" is ready for your next roll"
							]
						})
					}) : charge && !charge.done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "space-panel space-charge",
						"aria-label": "Mission Control question",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
							inline: true,
							question: charge.question,
							title: "Mission Control",
							note: `Answer for +2 on your next roll. It’s up to you.`,
							onSubmit: (answer, ms) => {
								answered.current = {
									answer,
									ms
								};
								return pack.recordAnswer(charge.question, answer, ms);
							},
							onDone: (result) => {
								const given = answered.current;
								if (given) setCharge({
									question: charge.question,
									done: {
										right: result.correct,
										answer: given.answer,
										ms: Math.round(given.ms),
										at: Date.now()
									}
								});
								else setCharge(null);
							},
							onClose: () => setCharge(null),
							closeLabel: "Skip",
							timeScale
						}, charge.question.id)
					})),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RocketsPanel, {
						view,
						seats,
						positions,
						turnSeat,
						over
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-panel space-log",
						"aria-labelledby": "space-log-title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "space-log-title",
							className: "space-panel__title",
							children: ["Mission log ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: pass ? "Pass-and-play: not saved" : LOG_SAVE_NOTE[saveStatus] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionLog, { lines: log })]
					}),
					confirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "chess-confirm",
						role: "group",
						"aria-label": "Are you sure?",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Start again? This game will end." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "chess-actions",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--danger",
								onClick: () => void start(),
								disabled: starting,
								children: "Yes, start again"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light",
								onClick: () => setConfirming(false),
								autoFocus: true,
								children: "Keep playing"
							})]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-actions",
						children: [
							over ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "space-action is-main",
								"data-key": "enter",
								onClick: () => void start(),
								disabled: starting,
								children: starting ? "Getting ready…" : "Play again"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "space-action",
								onClick: () => setConfirming(true),
								children: "New game"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "space-action",
								onClick: () => setLessMotion(!lessMotion),
								"aria-pressed": lessMotion,
								children: lessMotion ? "✓ Less motion" : "Less motion"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "space-action",
								onClick: () => setGuide("how"),
								"aria-keyshortcuts": "?",
								children: "How to play"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "space-action",
								onClick: leave,
								children: "Settings"
							})
						]
					})
				]
			}),
			question && pending?.kind === "question" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question,
				title: MOMENT_TITLE[pending.moment ?? "wormhole"],
				note: MOMENT_NOTE[pending.moment ?? "wormhole"],
				onSubmit: (answer, ms) => {
					answered.current = {
						answer,
						ms
					};
					return (passPack.current ?? pack).recordAnswer(question, answer, ms);
				},
				onDone: (result) => {
					const given = answered.current;
					const run = runRef.current;
					if (given && run && !run.passAndPlay) run.mathsAnswers.push({
						parts: question.parts,
						given: given.answer,
						ms: Math.round(given.ms),
						at: Date.now(),
						key: question.factKey,
						...question.params?.length ? { params: question.params } : {}
					});
					setQuestion(null);
					act({
						kind: "choose",
						option: result.correct ? 1 : 0
					});
				},
				timeScale
			}, question.id),
			guide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpaceGuide, {
				tab: guide,
				onClose: () => setGuide(null)
			})
		]
	});
}
var LOG_SAVE_NOTE = {
	practice: "Practice game: not saved",
	playing: "Saved when you finish",
	saving: "Saving…",
	saved: "Saved ✓",
	"saved-no-points": "Saved ✓",
	error: "Not saved"
};
/** The line on the podium about saving. */
function saveNote(status, message, canSave) {
	switch (status) {
		case "practice": return canSave ? "Practice game: we couldn’t reach the server at the start, so this one isn’t saved." : null;
		case "playing":
		case "saving": return "Saving…";
		case "saved": return "Saved! You earned points for taking part.";
		case "saved-no-points": return "Saved. That game was too short to earn points.";
		case "error": return message;
	}
}
//#endregion
//#region src/games/space/SpacePlay.tsx
var saving = {
	seed: fetchSpaceSeed,
	save: saveSpaceGame,
	abandon: saveAbandonedGame
};
/** Wormholes & Black Holes against bots, for the signed-in student. Finished games are saved. */
function SpacePlay({ level }) {
	const { profile } = useAuth();
	const [, setParams] = useSearchParams();
	const mode = useMathsMode();
	const player = profile?.id ?? "";
	const [maths, setMaths] = (0, import_react.useState)(void 0);
	(0, import_react.useEffect)(() => {
		if (mode === null) return;
		if (mode === "off") {
			setMaths(null);
			return;
		}
		let current = true;
		loadGemKeep(player).then((data) => {
			if (!current) return;
			const { enabledTables, division, missingFactor, multipleChoice } = data.settings;
			setMaths({
				mode,
				enabledTables,
				division,
				missingFactor,
				multipleChoice,
				facts: data.facts,
				focus: data.focus,
				refreshFocus: data.offline ? void 0 : tryFetchMyFocus
			});
		});
		return () => {
			current = false;
		};
	}, [mode, player]);
	if (maths === void 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		role: "status",
		children: "Getting Mission Control ready…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpaceSolo, {
		player: {
			name: profile?.display_name ?? "You",
			avatar: profile?.avatar
		},
		level,
		onLevelChange: (next) => setParams((p) => ({
			...Object.fromEntries(p),
			bot: next
		}), { replace: true }),
		saving,
		maths: maths ?? void 0
	});
}
//#endregion
export { SpacePlay };
