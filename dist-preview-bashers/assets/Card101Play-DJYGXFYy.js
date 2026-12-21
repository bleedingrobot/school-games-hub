import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as save101Game, o as saveAbandonedGame, t as fetch101Seed } from "./botGames-D8xilbyv.js";
import { n as useSearchParams } from "./lib-BpAMa-ZI.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { C as century_100_default, E as hasUnlock, n as useCenturyDays, t as CenturyLock } from "./unlocks-BMuyowh_.js";
import { n as sparkle_default, r as card_back_default, t as pip_wave_default } from "./pip-wave-BkB8Xzgo.js";
import { t as fetchMyProgress } from "./progress-DN0h5dVW.js";
import { n as randomAvatar, t as AvatarImage } from "./AvatarImage-CyRJFL-N.js";
import { a as shuffled, i as seededDice, r as randomFromSeed } from "./random-CLhr3UEc.js";
//#region src/games/card101/backsData.ts
/** The signed-in pupil's achievements, for the card backs (server-earned: the browser only picks which back to show). */
async function fetchMyAchievements() {
	return (await fetchMyProgress()).achievements.map((a) => ({
		id: a.id,
		earnedAt: a.earnedAt,
		progress: a.progress,
		goal: a.goal
	}));
}
//#endregion
//#region shared/card101/cards.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* The pack for 101: 52 cards, each written as two characters, rank then suit.
* Ranks: A 2 3 4 5 6 7 8 9 T(en) J Q K. Suits: C(lubs) D(iamonds) H(earts) S(pades).
* So "QH" is the Queen of hearts and "TS" the 10 of spades.
*
* Two characters, always upper case, so a test can find every card in any message
* with one pattern (CARD_PATTERN) and prove no hidden card ever leaves the server.
*/
var RANKS = [
	"A",
	"2",
	"3",
	"4",
	"5",
	"6",
	"7",
	"8",
	"9",
	"T",
	"J",
	"Q",
	"K"
];
/** Every card, in a fixed order (shuffle a copy). */
var PACK = [
	"C",
	"D",
	"H",
	"S"
].flatMap((suit) => RANKS.map((rank) => `${rank}${suit}`));
var rankOf = (card) => card[0];
var suitOf = (card) => card[1];
/** What a card scores on its own: King 0, 3 0, Ace 1, 2 and 4–10 face value, Jack and Queen 10. */
function cardValue(card) {
	const rank = rankOf(card);
	if (rank === "K" || rank === "3") return 0;
	if (rank === "A") return 1;
	if (rank === "T" || rank === "J" || rank === "Q") return 10;
	return Number(rank);
}
var RANK_NAMES = {
	A: "Ace",
	"2": "2",
	"3": "3",
	"4": "4",
	"5": "5",
	"6": "6",
	"7": "7",
	"8": "8",
	"9": "9",
	T: "10",
	J: "Jack",
	Q: "Queen",
	K: "King"
};
var SUIT_NAMES = {
	C: "clubs",
	D: "diamonds",
	H: "hearts",
	S: "spades"
};
/** "Queen of hearts". */
var cardName = (card) => `${RANK_NAMES[rankOf(card)]} of ${SUIT_NAMES[suitOf(card)]}`;
var rankName = (rank) => RANK_NAMES[rank];
/** Where each of your four cards sits. The bottom two (nearest you) are the ones you peek at. */
var SLOTS = [
	0,
	1,
	2,
	3
];
var PEEK_SLOTS = [2, 3];
var SLOT_NAMES = {
	0: "top left",
	1: "top right",
	2: "bottom left",
	3: "bottom right"
};
var isSlot = (value) => SLOTS.includes(value);
//#endregion
//#region shared/card101/score.ts
/**
* Scoring a hand of four cards, the way James's family plays (docs/101-RULES.md):
*
*   1. Three or four of a kind: the whole hand scores 0.
*   2. Pairs: two cards of the same rank, anywhere, cancel each other (both score 0).
*   3. 3s: each 3 scores 0 and cancels the highest card still counting. A tie for highest
*      cancels just one card. Two 3s cancel two cards (even though they're also a pair).
*   4. Add up what's left.
*
* Besides the total, it returns each step, so the end-of-round screen can show the
* working: "the 7s cancel", "the 3 cancels the Queen", "4 + 0 = 4".
*/
function scoreHand(hand) {
	const values = hand.map(cardValue);
	const steps = [];
	const slotsByRank = /* @__PURE__ */ new Map();
	hand.forEach((card, slot) => {
		const rank = rankOf(card);
		slotsByRank.set(rank, [...slotsByRank.get(rank) ?? [], slot]);
	});
	for (const [rank, slots] of slotsByRank) if (slots.length >= 3) {
		steps.push({
			kind: "triple",
			rank,
			slots
		});
		return {
			total: 0,
			values: values.map(() => 0),
			steps
		};
	}
	const cancelled = /* @__PURE__ */ new Set();
	for (const [rank, slots] of slotsByRank) if (slots.length === 2) {
		steps.push({
			kind: "pair",
			rank,
			slots: [slots[0], slots[1]]
		});
		for (const slot of slots) cancelled.add(slot);
	}
	for (const three of slotsByRank.get("3") ?? []) {
		let highest = -1;
		hand.forEach((_, slot) => {
			if (cancelled.has(slot) || values[slot] === 0) return;
			if (highest < 0 || values[slot] > values[highest]) highest = slot;
		});
		if (highest < 0) break;
		steps.push({
			kind: "three-cancels",
			three,
			cancels: highest,
			value: values[highest]
		});
		cancelled.add(highest);
	}
	const finalValues = values.map((value, slot) => cancelled.has(slot) ? 0 : value);
	return {
		total: finalValues.reduce((a, b) => a + b, 0),
		values: finalValues,
		steps
	};
}
var TARGETS = [101, 50];
var RuleError = class extends Error {};
var fail = (message) => {
	throw new RuleError(message);
};
var activeSeats = (game) => game.totals.map((_, seat) => seat).filter((seat) => !game.out[seat]);
/** Starts a game. The first round is dealt straight away; `dice` shuffles and picks who starts. */
function newGame(players, settings, dice) {
	if (!Number.isInteger(players) || players < 2 || players > 4) fail("2 to 4 players");
	if (!TARGETS.includes(settings.target)) fail("Unknown target");
	const game = {
		settings: { target: settings.target },
		players,
		totals: Array(players).fill(0),
		out: Array(players).fill(false),
		round: 0,
		starter: dice(players) - 1,
		phase: "round-over",
		hands: Array.from({ length: players }, () => []),
		faceUp: Array.from({ length: players }, () => []),
		stack: [],
		discard: [],
		turn: 0,
		holding: null,
		turnsThisRound: Array(players).fill(0),
		knocker: null,
		owesLastTurn: Array(players).fill(false),
		peeked: Array(players).fill(false),
		skips: Array(players).fill(0),
		results: [],
		winners: null
	};
	const events = [];
	deal(game, dice, events, false);
	return {
		game,
		events
	};
}
/** Plays one action. Throws RuleError (and changes nothing) if it isn't allowed. */
function play(game, actor, action, dice) {
	const g = structuredClone(game);
	const events = [];
	apply(g, actor, action, dice, events);
	return {
		game: g,
		events
	};
}
function apply(g, actor, action, dice, events) {
	if (g.phase === "over") fail("The game is over");
	const seat = actor === "system" ? null : actor;
	if (seat !== null && (!Number.isInteger(seat) || seat < 0 || seat >= g.players)) fail("No such player");
	if (seat !== null && g.out[seat]) fail("You're out of this game");
	switch (action.type) {
		case "peek-done":
			if (seat === null) fail("Only a player can finish their peek");
			if (g.phase !== "peek") fail("It isn't peek time");
			if (g.peeked[seat]) fail("Your peek is already over");
			g.peeked[seat] = true;
			events.push({
				kind: "peek-done",
				seat
			});
			startPlayIfPeeksDone(g, events);
			return;
		case "end-peek":
			if (seat !== null) fail("Only the referee can end the peek");
			if (g.phase !== "peek") fail("It isn't peek time");
			for (const s of activeSeats(g)) g.peeked[s] = true;
			startPlayIfPeeksDone(g, events);
			return;
		case "next-round":
			if (seat !== null) fail("Only the referee deals");
			if (g.phase !== "round-over") fail("The round isn't over");
			deal(g, dice, events, true);
			return;
		case "leave":
			if (seat === null) fail("Only a player can leave");
			putOut(g, seat, "left", events);
			return;
		case "skip": {
			if (seat !== null) fail("Only the referee can skip a turn");
			if (g.phase !== "play") fail("Nobody's turn to skip");
			const skipped = g.turn;
			const discarded = g.holding ? g.holding.card : null;
			if (g.holding) g.discard.push(g.holding.card);
			g.holding = null;
			events.push({
				kind: "skip",
				seat: skipped,
				discarded
			});
			g.skips[skipped] += 1;
			if (g.skips[skipped] >= 3) {
				putOut(g, skipped, "skipped", events);
				return;
			}
			endTurn(g, events);
			return;
		}
	}
	if (g.phase !== "play") fail("It isn't time to play");
	if (seat === null) fail("Only a player can do that");
	if (seat !== g.turn) fail("It isn't your turn");
	g.skips[seat] = 0;
	switch (action.type) {
		case "draw":
			if (g.holding) fail("You're already holding a card");
			if (action.from === "discard") {
				const card = g.discard.pop() ?? fail("The discard pile is empty");
				g.holding = {
					card,
					from: "discard"
				};
				events.push({
					kind: "draw",
					seat,
					from: "discard",
					card
				});
			} else if (action.from === "stack") {
				if (g.stack.length === 0) reshuffle(g, dice, events);
				const card = g.stack.pop() ?? fail("There are no cards left to draw");
				g.holding = {
					card,
					from: "stack"
				};
				events.push({
					kind: "draw",
					seat,
					from: "stack",
					card
				});
			} else fail("Draw from the stack or the discard pile");
			return;
		case "swap": {
			if (!g.holding) fail("Take a card first");
			if (!isSlot(action.slot)) fail("Pick one of your four cards");
			if (g.faceUp[seat][action.slot]) fail("That card is face up, so it stays. Pick a face-down card, or throw it away");
			const discarded = g.hands[seat][action.slot];
			const placed = g.holding.card;
			g.hands[seat][action.slot] = placed;
			g.faceUp[seat][action.slot] = true;
			g.discard.push(discarded);
			g.holding = null;
			events.push({
				kind: "swap",
				seat,
				slot: action.slot,
				placed,
				discarded
			});
			endTurn(g, events);
			return;
		}
		case "throw": {
			if (!g.holding) fail("Take a card first");
			const card = g.holding.card;
			g.discard.push(card);
			g.holding = null;
			events.push({
				kind: "throw",
				seat,
				card
			});
			endTurn(g, events);
			return;
		}
		case "knock":
			if (!canKnock(g, seat)) fail(g.knocker !== null ? "Someone has already knocked" : "You can knock once everyone has had a turn");
			g.knocker = seat;
			for (const s of activeSeats(g)) g.owesLastTurn[s] = s !== seat;
			events.push({
				kind: "knock",
				seat
			});
			endTurn(g, events);
			return;
		default: fail("Unknown move");
	}
}
/** The slots this player may still swap into (face-down ones). */
var swappableSlots = (g, seat) => [
	0,
	1,
	2,
	3
].filter((slot) => !g.faceUp[seat][slot]);
/** Whether this player could knock right now. */
function canKnock(g, seat) {
	return g.phase === "play" && g.turn === seat && !g.holding && g.knocker === null && activeSeats(g).every((s) => g.turnsThisRound[s] >= 1);
}
function startPlayIfPeeksDone(g, events) {
	if (activeSeats(g).some((s) => !g.peeked[s])) return;
	g.phase = "play";
	g.turn = g.out[g.starter] ? nextActive(g, g.starter) : g.starter;
	events.push({
		kind: "play-starts",
		turn: g.turn
	});
}
/** Shuffles a fresh pack and deals a round. `moveStarter`: the start moves one player along. */
function deal(g, dice, events, moveStarter) {
	g.round += 1;
	if (moveStarter) g.starter = nextActive(g, g.starter);
	const pack = shuffled(dice, PACK);
	g.hands = g.totals.map((_, seat) => g.out[seat] ? [] : pack.splice(0, 4));
	g.faceUp = g.hands.map((hand) => hand.map(() => false));
	g.discard = [pack.pop()];
	g.stack = pack;
	g.holding = null;
	g.turn = g.starter;
	g.turnsThisRound = Array(g.players).fill(0);
	g.knocker = null;
	g.owesLastTurn = Array(g.players).fill(false);
	g.peeked = g.out.map((out) => out);
	g.phase = "peek";
	events.push({
		kind: "deal",
		round: g.round,
		starter: g.starter,
		discardTop: g.discard[g.discard.length - 1]
	});
}
/** The stack is empty: shuffle the discard pile, except its top card, into a new stack. */
function reshuffle(g, dice, events) {
	const top = g.discard.pop();
	if (top === void 0 || g.discard.length === 0) {
		if (top !== void 0) g.discard.push(top);
		fail("There are no cards left to draw");
	}
	g.stack = shuffled(dice, g.discard);
	g.discard = [top];
	events.push({
		kind: "reshuffle",
		cards: g.stack.length
	});
}
function nextActive(g, from) {
	for (let step = 1; step <= g.players; step++) {
		const seat = (from + step) % g.players;
		if (!g.out[seat]) return seat;
	}
	return from;
}
/** The current player's turn is over: pass it on, or score the round after the last turns. */
function endTurn(g, events) {
	const finished = g.turn;
	g.turnsThisRound[finished] += 1;
	if (g.knocker !== null) g.owesLastTurn[finished] = false;
	passTurn(g, finished, events);
}
function passTurn(g, from, events) {
	if (g.knocker !== null) {
		for (let step = 1; step <= g.players; step++) {
			const seat = (from + step) % g.players;
			if (!g.out[seat] && g.owesLastTurn[seat]) {
				g.turn = seat;
				events.push({
					kind: "turn",
					seat,
					lastTurn: true
				});
				return;
			}
		}
		scoreRound(g, events);
		return;
	}
	g.turn = nextActive(g, from);
	events.push({
		kind: "turn",
		seat: g.turn,
		lastTurn: false
	});
}
function scoreRound(g, events) {
	const scores = g.hands.map((hand, seat) => g.out[seat] ? null : scoreHand(hand));
	const live = activeSeats(g);
	const lowest = Math.min(...live.map((s) => scores[s].total));
	for (const s of live) g.totals[s] += scores[s].total;
	const result = {
		round: g.round,
		hands: g.hands.map((hand, seat) => g.out[seat] ? [] : [...hand]),
		scores,
		winners: live.filter((s) => scores[s].total === lowest),
		knocker: g.knocker,
		totals: [...g.totals]
	};
	g.results.push(result);
	g.phase = "round-over";
	g.holding = null;
	events.push({
		kind: "round-end",
		result
	});
	if (live.some((s) => g.totals[s] >= g.settings.target)) finishGame(g, events);
}
function finishGame(g, events) {
	const live = activeSeats(g);
	const best = Math.min(...live.map((s) => g.totals[s]));
	g.winners = live.filter((s) => g.totals[s] === best);
	g.phase = "over";
	events.push({
		kind: "game-over",
		winners: g.winners,
		totals: [...g.totals]
	});
}
/** A player leaves or is skipped out: their cards leave the table and the others carry on. */
function putOut(g, seat, reason, events) {
	if (g.out[seat]) fail("You're out of this game");
	const wasTheirTurn = g.phase === "play" && g.turn === seat;
	if (wasTheirTurn && g.holding) {
		g.discard.push(g.holding.card);
		g.holding = null;
	}
	g.out[seat] = true;
	g.hands[seat] = [];
	g.faceUp[seat] = [];
	g.owesLastTurn[seat] = false;
	g.peeked[seat] = true;
	events.push({
		kind: "out",
		seat,
		reason
	});
	const live = activeSeats(g);
	if (live.length < 2) {
		g.winners = live;
		g.phase = "over";
		events.push({
			kind: "game-over",
			winners: live,
			totals: [...g.totals]
		});
		return;
	}
	if (g.phase === "peek") startPlayIfPeeksDone(g, events);
	else if (wasTheirTurn) passTurn(g, seat, events);
}
//#endregion
//#region shared/card101/bot.ts
function newMemory(seat, players) {
	return {
		seat,
		round: 0,
		own: [
			null,
			null,
			null,
			null
		],
		others: Array.from({ length: players }, () => [
			null,
			null,
			null,
			null
		]),
		othersKept: Array.from({ length: players }, () => [
			false,
			false,
			false,
			false
		]),
		discardPile: [],
		lastSeenHolding: null
	};
}
/** Updates a bot's memory from what its seat was just shown. Pure: returns a new memory. */
function observe(memory, view, events) {
	const m = structuredClone(memory);
	for (const event of events) switch (event.kind) {
		case "deal":
			m.round = event.round;
			m.own = [
				null,
				null,
				null,
				null
			];
			m.others = m.others.map(() => [
				null,
				null,
				null,
				null
			]);
			m.othersKept = m.othersKept.map(() => [
				false,
				false,
				false,
				false
			]);
			m.discardPile = [event.discardTop];
			break;
		case "draw":
			if (event.from === "discard") m.discardPile.pop();
			break;
		case "swap": {
			const held = heldCard(m, event.seat, events, event);
			if (event.seat === m.seat) m.own[event.slot] = held;
			else {
				m.others[event.seat][event.slot] = held;
				m.othersKept[event.seat][event.slot] = held === null;
			}
			m.discardPile.push(event.discarded);
			break;
		}
		case "throw":
			m.discardPile.push(event.card);
			break;
		case "skip":
			if (event.discarded) m.discardPile.push(event.discarded);
			break;
		case "reshuffle":
			m.discardPile = m.discardPile.slice(-1);
			break;
		case "out":
			m.others[event.seat] = [
				null,
				null,
				null,
				null
			];
			m.othersKept[event.seat] = [
				false,
				false,
				false,
				false
			];
	}
	if (view.peek) view.peek.slots.forEach((slot, i) => m.own[slot] = view.peek.cards[i]);
	view.faceUp.forEach((hand, seat) => hand.forEach((card, slot) => {
		if (!card) return;
		if (seat === m.seat) m.own[slot] = card;
		else {
			m.others[seat][slot] = card;
			m.othersKept[seat][slot] = false;
		}
	}));
	m.lastSeenHolding = view.holding ? {
		seat: view.holding.seat,
		card: view.holding.card
	} : null;
	return m;
}
/**
* The card a player put into their hand with a swap: the one they were last seen holding
* (known if it's the bot's own, or came off the discard pile), or found in the same batch.
*/
function heldCard(m, seat, events, swap) {
	const at = events.indexOf(swap);
	for (let i = at - 1; i >= 0; i--) {
		const e = events[i];
		if (e.kind === "draw" && e.seat === seat) return e.card ?? null;
		if (e.kind === "turn" || e.kind === "deal") break;
	}
	if (m.lastSeenHolding && m.lastSeenHolding.seat === seat) return m.lastSeenHolding.card;
	return null;
}
/** Decides the bot's next action. `random` gives numbers from 0 up to 1. */
function decide(view, memory, level, random) {
	if (view.phase === "peek") return { type: "peek-done" };
	if (view.phase !== "play" || view.turn !== view.seat) throw new Error("It isn't this bot's turn");
	const up = view.faceUp[view.seat] ?? [];
	const known = memory.own.map((c, slot) => up[slot] ?? (level === "very-easy" && c && random() < .4 ? null : c));
	const open = SLOTS.filter((slot) => !up[slot]);
	if (view.holding) {
		const card = view.holding.card;
		return level === "very-easy" ? veryEasyPlace(card, known, open, random) : bestPlace(card, known, open, pool(view, memory, level), level, random);
	}
	const dragging = view.turnsThisRound[view.seat] >= 10;
	if (view.canKnock && (open.length === 0 || dragging || wantsToKnock(view, memory, known, level, random))) return { type: "knock" };
	const top = view.discardTop;
	if (top) {
		if (level === "very-easy") {
			if (cardValue(top) <= 2) return {
				type: "draw",
				from: "discard"
			};
		} else {
			const cards = pool(view, memory, level);
			const now = expectedScore(known, cards, random, samplesFor(level));
			const place = bestPlace(top, known, open, cards, level, random);
			if (place.type === "swap") {
				const after = [...known];
				after[place.slot] = top;
				const gain = now - expectedScore(after, cards, random, samplesFor(level));
				if (level === "easy" ? gain >= 3 : gain >= stackGain(known, open, cards, random) + MEDIUM_TUNING.stackBonus) return {
					type: "draw",
					from: "discard"
				};
			}
		}
	}
	return {
		type: "draw",
		from: "stack"
	};
}
/** Medium's settings, tuned with the simulation (docs/101-PLAN.md section 13): knocking only on a low hand wins most. */
var MEDIUM_TUNING = {
	knockCap: 5,
	knockMargin: 0,
	guessOffset: 1.5,
	stackBonus: .5,
	alwaysKnockAt: 3
};
var samplesFor = (level) => level === "medium" ? 32 : 10;
function veryEasyPlace(card, known, open, random) {
	if (open.length === 0 || cardValue(card) > 4 && rankOf(card) !== "3") return { type: "throw" };
	const high = open.filter((s) => known[s] && cardValue(known[s]) >= 7);
	const slots = high.length ? high : open;
	return {
		type: "swap",
		slot: slots[Math.floor(random() * slots.length)]
	};
}
/** Swap into the spot that lowers the expected hand most, or throw it away. */
function bestPlace(card, known, open, cards, level, random) {
	const fills = sampleFills(known, cards.filter((c) => c !== card), random, samplesFor(level));
	const now = averageScore(known, fills);
	let best = null;
	let bestScore = now - (level === "easy" ? .5 : .25);
	for (const slot of open) {
		const after = [...known];
		after[slot] = card;
		const score = averageScore(after, fills);
		if (score < bestScore) {
			bestScore = score;
			best = slot;
		}
	}
	return best === null ? { type: "throw" } : {
		type: "swap",
		slot: best
	};
}
/**
* The cards an unknown card could be. Medium leaves out everything it knows is somewhere
* else (the discard pile, other players' known cards). Easy only leaves out its own cards.
*/
function pool(view, memory, level) {
	const elsewhere = new Set(memory.own.filter((c) => c !== null));
	if (view.holding?.card) elsewhere.add(view.holding.card);
	if (level === "medium") {
		for (const c of memory.discardPile) elsewhere.add(c);
		for (const hand of memory.others) for (const c of hand) if (c) elsewhere.add(c);
	} else if (view.discardTop) elsewhere.add(view.discardTop);
	return PACK.filter((c) => !elsewhere.has(c));
}
/** Random guesses for the unknown spots, drawn without repeats from `cards`. */
function sampleFills(known, cards, random, samples) {
	const unknown = known.filter((c) => c === null).length;
	const fills = [];
	for (let n = 0; n < samples; n++) {
		const picked = [];
		const left = [...cards];
		for (let i = 0; i < unknown && left.length; i++) picked.push(left.splice(Math.floor(random() * left.length), 1)[0]);
		fills.push(picked);
	}
	return fills;
}
function averageScore(known, fills) {
	let sum = 0;
	for (const fill of fills) {
		let i = 0;
		sum += scoreHand(known.map((c) => c ?? fill[i++] ?? "KS")).total;
	}
	return sum / fills.length;
}
function expectedScore(known, cards, random, samples) {
	return averageScore(known, sampleFills(known, cards, random, samples));
}
function wantsToKnock(view, memory, known, level, random) {
	if (level === "very-easy") return random() < .2;
	const cards = pool(view, memory, level);
	const mine = expectedScore(known, cards, random, samplesFor(level));
	if (level === "easy") return mine <= 9;
	if (mine <= MEDIUM_TUNING.alwaysKnockAt) return true;
	const others = view.totals.map((_, seat) => seat).filter((seat) => seat !== view.seat && !view.out[seat]).map((seat) => guessHand(memory, seat, cards, random) - MEDIUM_TUNING.guessOffset);
	const theirBest = Math.min(...others);
	return mine <= MEDIUM_TUNING.knockCap && mine < theirBest - MEDIUM_TUNING.knockMargin;
}
/** Medium's guess at another player's hand: known cards, low guesses for kept stack cards. */
function guessHand(memory, seat, cards, random) {
	const low = cards.filter((c) => cardValue(c) <= 5);
	let sum = 0;
	const samples = 16;
	for (let n = 0; n < samples; n++) {
		const used = /* @__PURE__ */ new Set();
		const pick = (from) => {
			for (let tries = 0; tries < 20; tries++) {
				const c = from[Math.floor(random() * from.length)];
				if (!used.has(c)) {
					used.add(c);
					return c;
				}
			}
			return "KS";
		};
		const hand = SLOTS.map((slot) => memory.others[seat][slot] ?? pick(memory.othersKept[seat][slot] && low.length ? low : cards));
		sum += scoreHand(hand).total;
	}
	return sum / samples;
}
/** Medium: how much a card off the stack would lower its hand, on average. */
function stackGain(known, open, cards, random) {
	const fills = sampleFills(known, cards, random, 16);
	const now = averageScore(known, fills);
	let gain = 0;
	const draws = 10;
	for (let n = 0; n < draws; n++) {
		const card = cards[Math.floor(random() * cards.length)];
		let best = now;
		for (const slot of open) {
			const after = [...known];
			after[slot] = card;
			best = Math.min(best, averageScore(after, fills));
		}
		gain += now - best;
	}
	return gain / draws;
}
//#endregion
//#region shared/card101/view.ts
/**
* What one player is allowed to know. This is the ONLY way card information leaves the
* server in a classmates game: every function reply, every live update and every bot
* goes through `viewFor` and `eventsFor`.
*
* A player may see: the top of the discard pile; a card they've just drawn, while they
* hold it; a card anyone took from the discard pile (everyone saw it face up); every
* card swapped into a hand (those go in face up); their bottom two cards during the
* peek, and never again; and everyone's cards once a round is over. Nothing else: never
* the stack, never anyone's face-down cards, not even their own. `view.test.ts` plays thousands of games and checks every view for leaks.
*/
function viewFor(game, seat) {
	const holding = game.holding ? {
		seat: game.turn,
		from: game.holding.from,
		card: game.turn === seat || game.holding.from === "discard" ? game.holding.card : null
	} : null;
	const peekOn = game.phase === "peek" && !game.out[seat] && !game.peeked[seat];
	const roundShown = game.phase === "round-over" || game.phase === "over";
	const last = game.results[game.results.length - 1];
	return {
		seat,
		players: game.players,
		settings: { ...game.settings },
		round: game.round,
		phase: game.phase,
		turn: game.turn,
		starter: game.starter,
		totals: [...game.totals],
		out: [...game.out],
		cardsOnTable: game.hands.map((hand) => hand.length),
		faceUp: game.hands.map((hand, s) => hand.map((card, slot) => game.faceUp[s][slot] ? card : null)),
		stackCount: game.stack.length,
		discardTop: game.discard.length ? game.discard[game.discard.length - 1] : null,
		holding,
		peek: peekOn ? {
			slots: PEEK_SLOTS,
			cards: PEEK_SLOTS.map((slot) => game.hands[seat][slot])
		} : null,
		peeked: [...game.peeked],
		turnsThisRound: [...game.turnsThisRound],
		knocker: game.knocker,
		owesLastTurn: [...game.owesLastTurn],
		canKnock: canKnock(game, seat),
		skips: [...game.skips],
		lastRound: roundShown && last && last.round === game.round ? structuredClone(last) : null,
		history: game.results.map((r) => ({
			round: r.round,
			hands: r.scores.map((s) => s ? s.total : null),
			winners: [...r.winners],
			knocker: r.knocker,
			totals: [...r.totals]
		})),
		winners: game.winners ? [...game.winners] : null
	};
}
/**
* The events one player may see. A card drawn from the stack is shown only to the
* player who drew it, and only while they're still holding it (`game` is the game
* after the events), so once it's swapped in it's gone from their screen too.
*/
function eventsFor(events, seat, game) {
	return events.map((event) => {
		if (event.kind === "round-end") return (game.phase === "round-over" || game.phase === "over") && game.round === event.result.round ? structuredClone(event) : {
			kind: "round-end",
			result: {
				...structuredClone(event.result),
				hands: []
			}
		};
		if (event.kind !== "draw" || event.from !== "stack") return structuredClone(event);
		const stillHolding = game.phase === "play" && game.turn === seat && game.holding?.card === event.card;
		if (event.seat === seat && stillHolding) return { ...event };
		return {
			kind: "draw",
			seat: event.seat,
			from: "stack"
		};
	});
}
function parseStudentAction(text) {
	switch (text) {
		case "peek": return {
			actor: 0,
			action: { type: "peek-done" }
		};
		case "draw:stack": return {
			actor: 0,
			action: {
				type: "draw",
				from: "stack"
			}
		};
		case "draw:discard": return {
			actor: 0,
			action: {
				type: "draw",
				from: "discard"
			}
		};
		case "throw": return {
			actor: 0,
			action: { type: "throw" }
		};
		case "knock": return {
			actor: 0,
			action: { type: "knock" }
		};
		case "leave": return {
			actor: 0,
			action: { type: "leave" }
		};
		case "next": return {
			actor: "system",
			action: { type: "next-round" }
		};
		default: {
			if (typeof text !== "string" || !text.startsWith("swap:")) return null;
			const slot = Number(text.slice(5));
			return isSlot(slot) && text === `swap:${slot}` ? {
				actor: 0,
				action: {
					type: "swap",
					slot
				}
			} : null;
		}
	}
}
function startSolo(setup) {
	if (!Number.isInteger(setup.bots) || setup.bots < 1 || setup.bots > 3) throw new RuleError("1 to 3 bots");
	const dice = seededDice(`${setup.seed}:deck`);
	const { game, events } = newGame(setup.bots + 1, setup.settings, dice);
	const solo = {
		setup,
		game,
		dice,
		memories: Array.from({ length: game.players }, (_, seat) => seat === 0 ? null : newMemory(seat, game.players)),
		decisions: 0
	};
	tellBots(solo, events);
	return {
		solo,
		events: eventsFor(events, 0, game)
	};
}
/** Plays one action and shows every bot what its seat saw. Returns the student's events. */
function applySolo(solo, actor, action) {
	const { game, events } = play(solo.game, actor, action, solo.dice);
	solo.game = game;
	tellBots(solo, events);
	return eventsFor(events, 0, game);
}
function tellBots(solo, events) {
	solo.memories = solo.memories.map((memory, seat) => memory ? observe(memory, viewFor(solo.game, seat), eventsFor(events, seat, solo.game)) : null);
}
/** The next thing a bot wants to do, or null when it's the student's move (or between rounds). */
function nextBotMove(solo) {
	const g = solo.game;
	if (g.phase === "peek") {
		const seat = solo.memories.findIndex((m, s) => m && !g.out[s] && !g.peeked[s]);
		return seat >= 0 ? {
			seat,
			action: { type: "peek-done" }
		} : null;
	}
	if (g.phase !== "play" || g.turn === 0) return null;
	const random = randomFromSeed(`${solo.setup.seed}:bot:${solo.decisions}`);
	const action = decide(viewFor(g, g.turn), solo.memories[g.turn], solo.setup.level, random);
	return {
		seat: g.turn,
		action
	};
}
/**
* Plays the next bot move, if a bot is to move. Returns what happened (the student's
* events), or null when it's the student's move. The screen calls this one move at a
* time, with a pause between, so it plays exactly what `playBots` would.
*/
function playOneBot(solo) {
	const move = nextBotMove(solo);
	if (!move) return null;
	if (move.action.type !== "peek-done") solo.decisions += 1;
	return {
		...move,
		events: applySolo(solo, move.seat, move.action)
	};
}
//#endregion
//#region src/games/card101/text.ts
var BOT_LEVEL_NAMES = {
	"very-easy": "Very Easy",
	easy: "Easy",
	medium: "Medium"
};
/** The bots' names (NZ birds). */
var BOT_BIRDS = [
	"Kea",
	"Tūī",
	"Weka"
];
var ORDINAL = [
	"",
	"1st",
	"2nd",
	"3rd",
	"4th"
];
/** "your" for the student, "their" for everyone else. */
var whose = (isMe) => isMe ? "your" : "their";
/** One line for the game log, or null for events that don't need one. `me` is the student's seat. */
function eventLine(event, names, me) {
	const who = (seat) => seat === me ? "You" : names[seat];
	switch (event.kind) {
		case "deal": return `Round ${event.round}. ${event.starter === me ? "You start" : `${names[event.starter]} starts`}.`;
		case "play-starts": return null;
		case "peek-done": return null;
		case "draw":
			if (event.from === "discard") return `${who(event.seat)} took the ${cardName(event.card)} from the discard pile.`;
			return event.card && event.seat === me ? `You took the ${cardName(event.card)} from the stack.` : `${who(event.seat)} took a card from the stack.`;
		case "swap": return `${who(event.seat)} put the ${cardName(event.placed)} face up in ${whose(event.seat === me)} ${SLOT_NAMES[event.slot]} spot, and threw away the ${cardName(event.discarded)}.`;
		case "throw": return `${who(event.seat)} threw away the ${cardName(event.card)}.`;
		case "knock": return `${who(event.seat)} knocked! Everyone else gets one last turn.`;
		case "skip": return `${who(event.seat)} ran out of time.`;
		case "reshuffle": return `The stack ran out, so the discard pile was shuffled into a new stack.`;
		case "out": return event.reason === "left" ? `${who(event.seat)} left the game.` : `${who(event.seat)} missed too many turns and is out.`;
		case "turn": return null;
		case "round-end": {
			const winners = event.result.winners.map(who);
			return `Round ${event.result.round} over: ${listNames(winners)} ${winners.length > 1 ? "share" : event.result.winners[0] === me ? "win" : "wins"} it.`;
		}
		case "game-over": {
			const winners = event.winners.map(who);
			return `Game over! ${listNames(winners)} ${winners.length > 1 ? "share the win" : event.winners[0] === me ? "win" : "wins"}.`;
		}
	}
}
function listNames(names) {
	if (names.length <= 1) return names.join("");
	return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
/** The scoring working for one hand, one sentence per step, then the sum. */
function scoreLines(hand, score) {
	const steps = [];
	let triple = false;
	for (const step of score.steps) if (step.kind === "triple") {
		triple = true;
		steps.push(`${step.slots.length === 4 ? "Four" : "Three"} ${rankName(step.rank)}s: the whole hand scores 0!`);
	} else if (step.kind === "pair") steps.push(step.rank === "3" ? "Two 3s: each one cancels a card." : `The ${rankName(step.rank)}s are a pair, so they cancel out.`);
	else steps.push(`The 3 cancels the ${rankName(rankOf(hand[step.cancels]))}: ${step.value} → 0.`);
	const crossed = cancelledSlots(score);
	const left = hand.flatMap((card, slot) => crossed.has(slot) || rankOf(card) === "3" ? [] : [score.values[slot]]);
	return {
		steps,
		sum: triple || left.length === 0 ? "Hand: 0" : left.length === 1 ? `Hand: ${score.total}` : `Hand: ${left.join(" + ")} = ${score.total}`
	};
}
/** The slots a hand's working crossed out (cancelled by a pair, a 3 or three of a kind). */
function cancelledSlots(score) {
	const out = /* @__PURE__ */ new Set();
	for (const step of score.steps) {
		if (step.kind === "triple" || step.kind === "pair") step.slots.forEach((s) => out.add(s));
		if (step.kind === "three-cancels") out.add(step.cancels);
	}
	return out;
}
//#endregion
//#region src/games/card101/art/paint/back/bach-day-800.webp?url
var bach_day_800_default = new URL("bach-day-800-DA7VNCGo.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/back/bach-day.webp?url
var bach_day_default = new URL("bach-day-B6E6adH5.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/back/bach-evening-800.webp?url
var bach_evening_800_default = new URL("bach-evening-800-BK8HMS7d.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/back/bach-evening.webp?url
var bach_evening_default = new URL("bach-evening-B1PYcE0F.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/backs/classic.webp?url
var classic_default = new URL("classic-CWLdM79E.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/backs/golden.webp?url
var golden_default = new URL("golden-BSF5RZ74.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/backs/kea.webp?url
var kea_default$1 = new URL("kea-CpyPIXKI.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/backs/koru.webp?url
var koru_default = new URL("koru-CMLN8ZkM.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/backs/matariki.webp?url
var matariki_default = new URL("matariki-DKka3Hck.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/backs/paua.webp?url
var paua_default = new URL("paua-CQrJCXCE.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/backs/pohutukawa.webp?url
var pohutukawa_default = new URL("pohutukawa-BcbEjBn_.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/backs/wave.webp?url
var wave_default = new URL("wave-Pdt2jvNf.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/birds/kea.webp?url
var kea_default = new URL("kea-BnrBeL07.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/birds/tui.webp?url
var tui_default = new URL("tui-D6lfDqVe.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/birds/weka.webp?url
var weka_default = new URL("weka-WBGVA2L8.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/fx/knock-burst.webp?url
var knock_burst_default = new URL("knock-burst-DzlZ9fdA.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/rewards/trophy-bronze.webp?url
var trophy_bronze_default = new URL("trophy-bronze-CzLAtCe0.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/rewards/trophy-gold.webp?url
var trophy_gold_default = new URL("trophy-gold-Bs-LJyDe.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/rewards/trophy-silver.webp?url
var trophy_silver_default = new URL("trophy-silver-DdhVuep4.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/table/felt.webp?url
var felt_default = new URL("felt-CrIOghhc.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/table/wood.webp?url
var wood_default = new URL("wood-raXITjot.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/back/bach-day-800.webp": bach_day_800_default,
	"./art/paint/back/bach-day.webp": bach_day_default,
	"./art/paint/back/bach-evening-800.webp": bach_evening_800_default,
	"./art/paint/back/bach-evening.webp": bach_evening_default,
	"./art/paint/backs/century-100.webp": century_100_default,
	"./art/paint/backs/classic.webp": classic_default,
	"./art/paint/backs/golden.webp": golden_default,
	"./art/paint/backs/kea.webp": kea_default$1,
	"./art/paint/backs/koru.webp": koru_default,
	"./art/paint/backs/matariki.webp": matariki_default,
	"./art/paint/backs/paua.webp": paua_default,
	"./art/paint/backs/pohutukawa.webp": pohutukawa_default,
	"./art/paint/backs/wave.webp": wave_default,
	"./art/paint/birds/kea.webp": kea_default,
	"./art/paint/birds/tui.webp": tui_default,
	"./art/paint/birds/weka.webp": weka_default,
	"./art/paint/fx/knock-burst.webp": knock_burst_default,
	"./art/paint/rewards/trophy-bronze.webp": trophy_bronze_default,
	"./art/paint/rewards/trophy-gold.webp": trophy_gold_default,
	"./art/paint/rewards/trophy-silver.webp": trophy_silver_default,
	"./art/paint/table/felt.webp": felt_default,
	"./art/paint/table/wood.webp": wood_default
});
var paint = (path) => FILES[`./art/paint/${path}.webp`];
function scene(name) {
	const big = paint(`back/${name}`);
	if (!big) return void 0;
	const small = paint(`back/${name}-800`);
	return {
		src: big,
		srcSet: small ? `${small} 800w, ${big} 1600w` : void 0
	};
}
/** The table's wood and the felt mat (tiling textures). */
var texture = (name) => paint(`table/${name}`);
/** A painted card back (the art inside the white frame). */
var backPicture = (name) => paint(`backs/${name}`);
/** A bot's bird portrait. */
var bird = (name) => paint(`birds/${name}`);
var trophy = (medal) => paint(`rewards/trophy-${medal}`);
var knockBurst = () => paint("fx/knock-burst");
/** Borrowed from Bond Match. */
var BORROWED = {
	seaGlass: card_back_default,
	pip: pip_wave_default,
	sparkle: sparkle_default
};
//#endregion
//#region src/games/card101/CardBack.tsx
var import_jsx_runtime = require_jsx_runtime();
/** The art area inside the white frame. */
var IN = {
	x: 6,
	y: 6,
	w: 88,
	h: 128,
	r: 6
};
function Frame({ id, children, fill }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("clipPath", {
			id: `c101-${id}-clip`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: IN.x,
				y: IN.y,
				width: IN.w,
				height: IN.h,
				rx: IN.r
			})
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "1.5",
			y: "1.5",
			width: "97",
			height: "137",
			rx: "9",
			fill: "#fff",
			stroke: "rgba(0,0,0,0.18)",
			strokeWidth: "1.5"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			clipPath: `url(#c101-${id}-clip)`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: IN.x,
				y: IN.y,
				width: IN.w,
				height: IN.h,
				fill
			}), children]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: IN.x,
			y: IN.y,
			width: IN.w,
			height: IN.h,
			rx: IN.r,
			fill: "none",
			stroke: "rgba(255,255,255,0.35)",
			strokeWidth: "1.2"
		})
	] });
}
var grad = (id, stops, x2 = 1, y2 = 1) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
	id,
	x1: "0",
	y1: "0",
	x2,
	y2,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
		offset: "0",
		stopColor: stops[0]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
		offset: "1",
		stopColor: stops[1]
	})]
});
/** A five-petal pōhutukawa pom-pom. */
function Pom({ x, y, r }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		transform: `translate(${x} ${y})`,
		children: [Array.from({ length: 12 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
			x1: "0",
			y1: "0",
			x2: r * Math.cos(i * Math.PI / 6),
			y2: r * Math.sin(i * Math.PI / 6),
			stroke: "#e53935",
			strokeWidth: r / 5,
			strokeLinecap: "round"
		}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			r: r * .35,
			fill: "#ffcdd2"
		})]
	});
}
function Koru({ x, y, s, flip = false, colour }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
		transform: `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`,
		d: "M0 20 C0 4 22 -6 30 8 C36 18 26 28 18 22 C12 18 16 10 21 13",
		fill: "none",
		stroke: colour,
		strokeWidth: 4 / s,
		strokeLinecap: "round"
	});
}
function Star({ x, y, r, fill = "#fff" }) {
	const pts = Array.from({ length: 10 }, (_, i) => {
		const a = -Math.PI / 2 + i * Math.PI / 5;
		const d = i % 2 ? r * .45 : r;
		return `${(x + d * Math.cos(a)).toFixed(2)},${(y + d * Math.sin(a)).toFixed(2)}`;
	}).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
		points: pts,
		fill
	});
}
function Drawn({ id }) {
	const g = `c101-${id}-g`;
	switch (id) {
		case "classic": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
			id,
			fill: `url(#${g})`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [grad(g, ["#5b3cc4", "#2b1d7a"]), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pattern", {
					id: `${g}-dots`,
					width: "10",
					height: "10",
					patternUnits: "userSpaceOnUse",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "5",
						cy: "5",
						r: "1.6",
						fill: "rgba(255,210,63,0.35)"
					})
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "6",
					y: "6",
					width: "88",
					height: "128",
					fill: `url(#${g}-dots)`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M50 38 L78 70 L50 102 L22 70 Z",
					fill: "#2b1d7a",
					stroke: "#ffd23f",
					strokeWidth: "2.5"
				})
			]
		});
		case "seaglass": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
			id,
			fill: `url(#${g})`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: grad(g, ["#0f766e", "#134e4a"]) }),
				[
					14,
					30,
					46,
					62,
					78,
					94,
					110,
					126
				].map((y, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: i % 2 ? 22 : 78,
					cy: y,
					r: "2",
					fill: "rgba(253,230,138,0.45)"
				}, y)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "70",
					r: "34",
					fill: "rgba(153,246,228,0.25)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
					href: BORROWED.seaGlass,
					x: "18",
					y: "38",
					width: "64",
					height: "64",
					preserveAspectRatio: "xMidYMid meet"
				})
			]
		});
		case "rockpool": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
			id,
			fill: `url(#${g})`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: grad(g, ["#22d3ee", "#0e7490"], 0, 1) }),
				[
					18,
					30,
					42
				].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "50",
					cy: "74",
					rx: r * 1.1,
					ry: r * .8,
					fill: "none",
					stroke: "rgba(255,255,255,0.35)",
					strokeWidth: "2"
				}, r)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "16",
					cy: "18",
					r: "9",
					fill: "#94a3b8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "86",
					cy: "124",
					r: "11",
					fill: "#94a3b8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
					href: BORROWED.pip,
					x: "16",
					y: "40",
					width: "68",
					height: "68",
					preserveAspectRatio: "xMidYMid meet"
				})
			]
		});
		case "pohutukawa": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
			id,
			fill: `url(#${g})`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: grad(g, ["#1b5e20", "#0b3d12"]) }),
				[
					[
						24,
						26,
						9
					],
					[
						76,
						26,
						9
					],
					[
						24,
						114,
						9
					],
					[
						76,
						114,
						9
					],
					[
						50,
						70,
						16
					]
				].map(([x, y, r]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pom, {
					x,
					y,
					r
				}, `${x}-${y}`)),
				[
					[50, 34],
					[50, 106],
					[20, 70],
					[80, 70]
				].map(([x, y]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: x,
					cy: y,
					rx: "7",
					ry: "3.5",
					fill: "#43a047",
					transform: `rotate(${x === 50 ? 0 : 90} ${x} ${y})`
				}, `${x}${y}`))
			]
		});
		case "koru": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
			id,
			fill: `url(#${g})`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: grad(g, ["#065f46", "#064e3b"]) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Koru, {
					x: 14,
					y: 14,
					s: 1,
					colour: "#34d399"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Koru, {
					x: 86,
					y: 14,
					s: 1,
					flip: true,
					colour: "#5eead4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Koru, {
					x: 14,
					y: 100,
					s: 1,
					colour: "#5eead4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Koru, {
					x: 86,
					y: 100,
					s: 1,
					flip: true,
					colour: "#34d399"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Koru, {
					x: 30,
					y: 56,
					s: 1.3,
					colour: "#a7f3d0"
				})
			]
		});
		case "kea": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
			id,
			fill: "#4d5d23",
			children: Array.from({ length: 7 }, (_, row) => Array.from({ length: 5 }, (_, col) => {
				const x = 10 + col * 20 + row % 2 * 10;
				const y = 12 + row * 19;
				const mid = row >= 2 && row <= 4 && col >= 1 && col <= 3;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: `M${x} ${y - 10} Q${x + 10} ${y} ${x} ${y + 12} Q${x - 10} ${y} ${x} ${y - 10} Z`,
					fill: mid ? "#f97316" : row % 2 ? "#6b7f2a" : "#7c9431",
					stroke: "#2f3a12",
					strokeWidth: "0.8"
				}, `${row}-${col}`);
			}))
		});
		case "paua": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
			id,
			fill: `url(#${g})`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
				id: g,
				x1: "0",
				y1: "0",
				x2: "1",
				y2: "1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0",
						stopColor: "#1e3a8a"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0.35",
						stopColor: "#0d9488"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0.7",
						stopColor: "#7c3aed"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "1",
						stopColor: "#0369a1"
					})
				]
			}) }), [
				12,
				22,
				32,
				42,
				52
			].map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "50",
				cy: "70",
				rx: r,
				ry: r * 1.35,
				fill: "none",
				stroke: [
					"#67e8f9",
					"#a78bfa",
					"#6ee7b7",
					"#93c5fd",
					"#f0abfc"
				][i],
				strokeWidth: "3",
				opacity: "0.65",
				transform: `rotate(${i * 9} 50 70)`
			}, r))]
		});
		case "matariki": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
			id,
			fill: `url(#${g})`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: grad(g, ["#1e1b4b", "#020617"], 0, 1) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M0 120 C30 90 70 60 100 20",
					stroke: "rgba(199,210,254,0.18)",
					strokeWidth: "18",
					fill: "none"
				}),
				[
					[14, 20],
					[84, 16],
					[22, 118],
					[80, 110],
					[12, 76],
					[90, 64]
				].map(([x, y]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: x,
					cy: y,
					r: "1.2",
					fill: "#e0e7ff"
				}, `${x}-${y}`)),
				[
					[
						50,
						60,
						6
					],
					[
						40,
						70,
						4.5
					],
					[
						60,
						72,
						4.5
					],
					[
						46,
						82,
						4
					],
					[
						58,
						52,
						3.5
					],
					[
						36,
						56,
						3
					],
					[
						52,
						92,
						3
					],
					[
						64,
						86,
						3
					],
					[
						44,
						46,
						2.5
					]
				].map(([x, y, r]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
					x,
					y,
					r: r * 1.5,
					fill: "#fef9c3"
				}, `${x}-${y}`))
			]
		});
		case "wave": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
			id,
			fill: `url(#${g})`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: grad(g, ["#38bdf8", "#1d4ed8"], 0, 1) }), [
				20,
				44,
				68,
				92,
				116,
				140
			].map((y, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: `M-4 ${y} q12 -16 24 0 t24 0 t24 0 t24 0 t24 0`,
				fill: "none",
				stroke: i % 2 ? "#e0f2fe" : "#7dd3fc",
				strokeWidth: "5",
				strokeLinecap: "round"
			}, y))]
		});
		case "century": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
			id,
			fill: `url(#${g})`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: grad(g, ["#fde047", "#b45309"], .3, 1) }),
				[
					24,
					44,
					96,
					116
				].map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "14",
					y,
					width: "72",
					height: "4",
					rx: "2",
					fill: "rgba(120,53,15,0.35)"
				}, y)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "22",
					y: "14",
					width: "5",
					height: "112",
					rx: "2.5",
					fill: "rgba(120,53,15,0.3)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "73",
					y: "14",
					width: "5",
					height: "112",
					rx: "2.5",
					fill: "rgba(120,53,15,0.3)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "70",
					r: "30",
					fill: "#fff7c2",
					stroke: "#92400e",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: "50",
					y: "79",
					textAnchor: "middle",
					fill: "#92400e",
					stroke: "#fff7c2",
					strokeWidth: "0.8",
					fontSize: "26",
					fontWeight: "900",
					fontFamily: "inherit",
					children: "100"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
					x: 50,
					y: 30,
					r: 6,
					fill: "#fff7c2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
					x: 50,
					y: 110,
					r: 6,
					fill: "#fff7c2"
				})
			]
		});
		case "golden": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
			id,
			fill: `url(#${g})`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: grad(g, ["#fbbf24", "#b45309"]) }),
				Array.from({ length: 16 }, (_, i) => {
					const a = i * Math.PI / 8;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: `M50 70 L${50 + 90 * Math.cos(a - .09)} ${70 + 90 * Math.sin(a - .09)} L${50 + 90 * Math.cos(a + .09)} ${70 + 90 * Math.sin(a + .09)} Z`,
						fill: "rgba(255,247,200,0.35)"
					}, i);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "70",
					r: "20",
					fill: "#fde68a",
					stroke: "#92400e",
					strokeWidth: "1.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M37 78 L35 62 L43 69 L50 58 L57 69 L65 62 L63 78 Z",
					fill: "#f59e0b",
					stroke: "#78350f",
					strokeWidth: "1.5",
					strokeLinejoin: "round"
				})
			]
		});
	}
}
/** One card back, painted if its picture is in, else drawn. Classic always keeps its "101". */
function CardBackArt({ id }) {
	const painted = backPicture(id === "century" ? "century-100" : id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [painted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
		id: `${id}-p`,
		fill: "#2b1d7a",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
			href: painted,
			x: IN.x,
			y: IN.y,
			width: IN.w,
			height: IN.h,
			preserveAspectRatio: "xMidYMid slice"
		})
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawn, { id }), id === "classic" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
		x: "50",
		y: "80",
		textAnchor: "middle",
		fill: "#ffd23f",
		stroke: "#2b1d7a",
		strokeWidth: "1",
		fontSize: "26",
		fontWeight: "900",
		fontFamily: "inherit",
		children: "101"
	})] });
}
/** A back on its own (the picker and the fan on the setup screen). */
function CardBackSvg({ id, className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className: `playing-card is-down ${className}`,
		viewBox: "0 0 100 140",
		"aria-hidden": "true",
		focusable: "false",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBackArt, { id })
	});
}
//#endregion
//#region src/games/card101/backs.ts
/**
* Card backs a pupil can unlock (docs/101-ART-PLAN.md "Card backs"). Each one is earned by an achievement the server
* already awards, so the browser only chooses which unlocked back to show. The choice is remembered on this device.
*/
var BACKS = [
	{
		id: "classic",
		name: "Classic"
	},
	{
		id: "seaglass",
		name: "Sea Glass",
		needs: {
			achievement: "101-first-game",
			emoji: "🃏",
			how: "Finish your first game of 101."
		}
	},
	{
		id: "pohutukawa",
		name: "Pōhutukawa",
		needs: {
			achievement: "101-first-win",
			emoji: "🏆",
			how: "Win a game of 101."
		}
	},
	{
		id: "koru",
		name: "Koru",
		needs: {
			achievement: "101-ten-games",
			emoji: "🔟",
			how: "Finish 10 games of 101."
		}
	},
	{
		id: "kea",
		name: "Kea Feathers",
		needs: {
			achievement: "101-knock-win",
			emoji: "✊",
			how: "Knock to end a round, and win it."
		}
	},
	{
		id: "paua",
		name: "Pāua",
		needs: {
			achievement: "101-triples",
			emoji: "🎰",
			how: "Get three cards of the same kind in your hand."
		}
	},
	{
		id: "matariki",
		name: "Matariki",
		needs: {
			achievement: "101-perfect-zero",
			emoji: "0️⃣",
			how: "Finish a round holding a hand worth exactly 0."
		}
	},
	{
		id: "wave",
		name: "Big Wave",
		needs: {
			achievement: "101-saved-by-3",
			emoji: "3️⃣",
			how: "Play a 3 to cancel a 10-point card."
		}
	},
	{
		id: "golden",
		name: "Golden Crown",
		needs: {
			achievement: "101-classmates-win",
			emoji: "👫",
			how: "Win a game of 101 against classmates."
		}
	},
	{
		id: "rockpool",
		name: "Rock Pool",
		needs: {
			achievement: "bond-first",
			emoji: "🦀",
			how: "Finish a game of Bond Match."
		}
	},
	{
		id: "century",
		name: "\"100\" card back",
		century: "card101-back"
	}
];
var backInfo = (id) => BACKS.find((b) => b.id === id) ?? BACKS[0];
/** Which backs are open to this pupil: Classic always, the rest from earned achievements (not the Century back). */
function unlockedBacks(achievements) {
	const earned = new Set(achievements.filter((a) => a.earnedAt).map((a) => a.id));
	return new Set(BACKS.filter((b) => !b.century && (!b.needs || earned.has(b.needs.achievement))).map((b) => b.id));
}
/** The Century back is open once the pupil has done their daily 100 on enough days (null or 0 = locked). */
var centuryOpen = (days) => hasUnlock("card101-back", days ?? 0);
/** "3 of 10" for a locked back whose achievement counts up, else null. */
function progressFor(back, achievements) {
	if (!back.needs) return null;
	const a = achievements.find((x) => x.id === back.needs.achievement);
	if (!a || a.earnedAt || !a.goal || a.goal <= 1) return null;
	return `${Math.min(a.progress ?? 0, a.goal)} of ${a.goal}`;
}
var CHOSEN_KEY = "sgh-101-back";
var SEEN_KEY = "sgh-101-backs-seen";
function loadChosenBack() {
	try {
		const id = localStorage.getItem(CHOSEN_KEY);
		return BACKS.some((b) => b.id === id) ? id : "classic";
	} catch {
		return "classic";
	}
}
function saveChosenBack(id) {
	try {
		localStorage.setItem(CHOSEN_KEY, id);
	} catch {}
}
/** Backs the pupil has already been shown as unlocked (so a new one gets its moment once). Null: never stored. */
function loadSeenBacks() {
	try {
		const raw = localStorage.getItem(SEEN_KEY);
		if (raw === null) return null;
		const list = JSON.parse(raw);
		return new Set(Array.isArray(list) ? list.filter((id) => BACKS.some((b) => b.id === id)) : []);
	} catch {
		return null;
	}
}
function saveSeenBacks(ids) {
	try {
		localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set(ids)]));
	} catch {}
}
/** The back every face-down card on this screen uses (the pupil's own pick). */
var CardBackContext = (0, import_react.createContext)("classic");
var useCardBack = () => (0, import_react.useContext)(CardBackContext);
//#endregion
//#region src/games/card101/Window.tsx
/**
* 101 fills the whole window over the hub's bar (game guide "Full window"): card night at the bach. The scene behind
* is painted (art/paint/back/) or drawn in CSS until it is. The ⌂ Hub and sound buttons sit in the top corner.
* Every face-down card inside uses the pupil's own card back (CardBackContext).
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "c101-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "c101-hubbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "c101-hubbtn c101-hubbtn--round",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sr-only",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "c101-hubbtn c101-hubbtn--round" })
		]
	});
}
function Card101Window({ mode, back, children }) {
	const day = scene("bach-day");
	const wood = texture("wood");
	const felt = texture("felt");
	const style = {
		...wood ? { "--c101-wood": `url(${wood})` } : {},
		...felt ? { "--c101-felt": `url(${felt})` } : {}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBackContext.Provider, {
		value: back,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `c101-window c101-window--${mode}`,
			style,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `c101-scene c101-scene--${mode}${mode === "setup" && day ? " is-painted" : ""}`,
					"aria-hidden": "true",
					children: mode === "setup" && day && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "c101-scene__img",
						src: day.src,
						srcSet: day.srcSet,
						sizes: "100vw",
						alt: ""
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "c101-window__corner",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
				}),
				children
			]
		})
	});
}
/** Choose your card back: every back, locked ones with how to earn them. */
function BackPicker({ backs, onClose }) {
	const closeRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		closeRef.current?.focus({ preventScroll: true });
		const onKey = (e) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [onClose]);
	const count = BACKS.filter((b) => backs.unlocked.has(b.id)).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "c101-guide c101-backs",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "c101-backs-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "c101-guide__card",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "c101-guide__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "c101-backs-title",
					children: ["Card backs ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
						count,
						" of ",
						BACKS.length,
						" unlocked"
					] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					ref: closeRef,
					type: "button",
					className: "c101-guide__close",
					onClick: onClose,
					"aria-label": "Close",
					children: "✕"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "c101-guide__body",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "c101-backs__about",
					children: "Your back is on every face-down card you see. Earn more by playing."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "c101-backs__grid",
					children: BACKS.map((b) => {
						const open = backs.unlocked.has(b.id);
						const on = backs.back === b.id;
						const progress = progressFor(b, backs.achievements);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `c101-backs__item${on ? " is-on" : ""}${open ? "" : " is-locked"}`,
							disabled: !open,
							"aria-pressed": on,
							onClick: () => backs.choose(b.id),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "c101-backs__card",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBackSvg, { id: b.id }), !open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "c101-backs__lock",
										"aria-hidden": "true",
										children: "🔒"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: b.name }),
								open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: on ? "✓ Using" : "Tap to use" }) : b.century ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: b.century }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
									b.needs.emoji,
									" ",
									b.needs.how,
									progress && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("em", { children: [
										" (",
										progress,
										")"
									] })
								] })
							]
						}) }, b.id);
					})
				})]
			})]
		})
	});
}
/** The "Card back" row on the setup screen: a fan of your back and the button to change it. */
function BackRow({ backs }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const fresh = backs.unseen.length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "c101-backrow",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "c101-fan",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBackSvg, { id: backs.back }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBackSvg, { id: backs.back }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBackSvg, { id: backs.back })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "c101-backrow__text",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Card back" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: backInfo(backs.back).name })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "button button--light c101-backrow__btn",
				onClick: () => {
					setOpen(true);
					backs.markSeen();
				},
				children: ["Change", fresh && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "c101-new",
					children: "New!"
				})]
			}),
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackPicker, {
				backs,
				onClose: () => setOpen(false)
			})
		]
	});
}
/** On the podium: a back unlocked by the game just played. */
function NewBacks({ ids, backs }) {
	if (ids.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "c101-newback",
		role: "status",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "c101-newback__title",
			children: ids.length > 1 ? "New card backs!" : "New card back!"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "c101-newback__list",
			children: ids.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "c101-newback__item",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBackSvg, {
						id,
						className: "c101-newback__card"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: backInfo(id).name }),
					backs.back === id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "✓ Using" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: () => {
							backs.choose(id);
							backs.markSeen();
						},
						children: "Use it"
					})
				]
			}, id))
		})]
	});
}
//#endregion
//#region src/games/card101/Card101Settings.tsx
var LEVEL_ABOUT = {
	"very-easy": "Forgets its cards and knocks at random.",
	easy: "Remembers its own cards.",
	medium: "Watches everyone and knocks at the right time."
};
var LEVEL_ORDER = [
	"very-easy",
	"easy",
	"medium"
];
function Chips({ legend, name, value, options, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "choice-group",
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
/** The card values, shown on the settings screen and beside the table. */
function CardValues() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
		className: "c101-values",
		children: [
			["K", "0"],
			["3", "0 + cancels your highest"],
			["A", "1"],
			["2–10", "the number"],
			["J Q", "10"]
		].map(([card, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: card }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: value })] }, card))
	});
}
function Card101Settings({ prefs, onChange, level, onLevelChange, onStart, starting = false, saves = false, onHelp, backs }) {
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "chess-setup c101-setup",
		"aria-labelledby": "c101-setup-title",
		ref: rootRef,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
			id: "c101-setup-title",
			className: "c101-setup__title",
			children: ["101 ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Card night at the bach" })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "chess-setup__card",
			onSubmit: (e) => {
				e.preventDefault();
				onStart();
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "c101-setup__intro",
					children: [
						"Get the ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "lowest" }),
						" hand. Peek at your bottom two cards once, then swap cards in to bring your hand down. Cards you swap in go face up for everyone to see. Pairs cancel out and a 3 cancels your highest card. When someone reaches ",
						prefs.target,
						", the lowest total wins."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardValues, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackRow, { backs }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
					legend: "Bots",
					name: "c101-level",
					value: level,
					onChange: onLevelChange,
					options: LEVEL_ORDER.map((id) => ({
						value: id,
						label: BOT_LEVEL_NAMES[id]
					}))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "c101-setup__hint",
					children: LEVEL_ABOUT[level]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
					legend: "How many bots",
					name: "c101-bots",
					value: prefs.bots,
					onChange: (bots) => onChange({
						...prefs,
						bots
					}),
					options: [
						1,
						2,
						3
					].map((n) => ({
						value: n,
						label: String(n)
					}))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
					legend: "Game length",
					name: "c101-target",
					value: prefs.target,
					onChange: (target) => onChange({
						...prefs,
						target
					}),
					options: [{
						value: 101,
						label: "Normal: to 101"
					}, {
						value: 50,
						label: "Quick: to 50"
					}]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "c101-setup__hint",
					children: saves ? "Games you finish are saved and earn points: more for harder bots, and more for winning." : "This is a practice copy: games aren’t saved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "button button--play c101-setup__start",
					"data-key": "enter",
					disabled: starting,
					children: starting ? "Shuffling…" : "▶ Deal the cards"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "button button--light c101-setup__help",
					onClick: onHelp,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "📖"
					}), " How to play"]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/card101/PlayingCard.tsx
/**
* Our own playing cards: big rank, big suit, nothing fussy, so a Year 4 can read them at
* a glance on a Chromebook. (The plan's CC0 card set was checked first: its corner
* numbers came out 6–10 pixels tall at table size, too small to read. See 101-PLAN.md.)
*
* Suits are drawn as shapes, not text, so they look the same on every computer, and
* hearts and diamonds are red as usual: the shape tells them apart, not the colour.
* Cards are pictures only (aria-hidden): the button around a card says what it is.
*/
var RED = "#c62828";
var BLACK = "#1d1b3a";
/** Each suit drawn in a 100 × 100 box. */
function SuitShape({ suit, x, y, size, fill }) {
	const t = `translate(${x} ${y}) scale(${size / 100})`;
	switch (suit) {
		case "H": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			transform: t,
			fill,
			d: "M50 92 C22 70 4 54 4 33 C4 16 16 6 30 6 C40 6 46 12 50 21 C54 12 60 6 70 6 C84 6 96 16 96 33 C96 54 78 70 50 92 Z"
		});
		case "D": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			transform: t,
			fill,
			d: "M50 2 L90 50 L50 98 L10 50 Z"
		});
		case "S": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			transform: t,
			fill,
			d: "M50 3 C32 28 6 42 6 62 C6 76 17 84 29 84 C37 84 43 80 46 74 C45 84 41 92 33 97 L67 97 C59 92 55 84 54 74 C57 80 63 84 71 84 C83 84 94 76 94 62 C94 42 68 28 50 3 Z"
		});
		case "C": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			transform: t,
			fill,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "27",
					r: "21"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "25",
					cy: "59",
					r: "21"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "75",
					cy: "59",
					r: "21"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "52",
					r: "12"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M46 56 C45 76 41 88 33 97 L67 97 C59 88 55 76 54 56 Z" })
			]
		});
	}
}
var RANK_TEXT = { T: "10" };
/** A crown for the King and Queen: K gets five points, Q three. */
function Crown({ points, fill }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
		d: points === 5 ? "M28 62 L24 36 L36 48 L43 30 L50 46 L57 30 L64 48 L76 36 L72 62 Z" : "M30 62 L26 38 L40 50 L50 30 L60 50 L74 38 L70 62 Z",
		fill,
		stroke: BLACK,
		strokeWidth: "1.5",
		strokeLinejoin: "round"
	});
}
function Face({ card }) {
	const rank = rankOf(card);
	const suit = suitOf(card);
	const ink = suit === "H" || suit === "D" ? RED : BLACK;
	const text = RANK_TEXT[rank] ?? rank;
	const court = rank === "J" || rank === "Q" || rank === "K";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "1.5",
			y: "1.5",
			width: "97",
			height: "137",
			rx: "9",
			fill: "#fff",
			stroke: "#b9b4d6",
			strokeWidth: "3"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "9",
			y: "35",
			fill: ink,
			fontSize: text.length > 1 ? 30 : 34,
			fontWeight: "900",
			letterSpacing: text.length > 1 ? -2 : 0,
			fontFamily: "inherit",
			children: text
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SuitShape, {
			suit,
			x: 10,
			y: 41,
			size: 22,
			fill: ink
		}),
		court ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "34",
				y: "50",
				width: "56",
				height: "78",
				rx: "8",
				fill: ink === RED ? "#fde7e7" : "#e8e6f7"
			}),
			rank !== "J" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
				transform: "translate(37 32) scale(0.5)",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
					points: rank === "K" ? 5 : 3,
					fill: "#ffd23f"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "62",
				y: "102",
				textAnchor: "middle",
				fill: ink,
				fontSize: "40",
				fontWeight: "900",
				fontFamily: "inherit",
				children: rank
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SuitShape, {
				suit,
				x: 52,
				y: 106,
				size: 20,
				fill: ink
			})
		] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SuitShape, {
			suit,
			x: 36,
			y: 58,
			size: 56,
			fill: ink
		})
	] });
}
/** One card, face up (`card`) or face down (`card` null). Sized by its container's width. */
function PlayingCard({ card, className = "" }) {
	const back = useCardBack();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className: `playing-card ${card ? "is-up" : "is-down"} ${className}`,
		viewBox: "0 0 100 140",
		"aria-hidden": "true",
		focusable: "false",
		children: card ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, { card }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBackArt, { id: back })
	});
}
//#endregion
//#region src/games/card101/Guide.tsx
/**
* How to play 101, in a pop-up. Written from docs/101-RULES.md. The examples are scored by
* the real scoring code (shared/card101/score.ts), so they always match the game.
* Opens from the settings screen, the game (the "How to play" button or the ? key) and the
* waiting room. Escape or ✕ closes it, and focus goes back to where it was.
*/
/** The examples from the rules: hands that show each scoring rule. */
var EXAMPLES = [
	[
		"7H",
		"7S",
		"4D",
		"KC"
	],
	[
		"5H",
		"5S",
		"5D",
		"QC"
	],
	[
		"3H",
		"QS",
		"6D",
		"AC"
	],
	[
		"3S",
		"9H",
		"9C",
		"5D"
	],
	[
		"3H",
		"3C",
		"9S",
		"7D"
	],
	[
		"3D",
		"JS",
		"QH",
		"2C"
	]
];
function Card101Guide({ onClose, live = false }) {
	const box = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const before = document.activeElement;
		box.current?.querySelector(".c101-guide__close")?.focus();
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "c101-guide",
		onClick: (e) => e.target === e.currentTarget && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "c101-guide__card",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "c101-guide-title",
			ref: box,
			onKeyDown,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "c101-guide__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "c101-guide-title",
					children: "📖 How to play 101"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "c101-guide__close",
					onClick: onClose,
					"aria-label": "Close help",
					children: "✕"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "c101-guide__body",
				tabIndex: 0,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The aim" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Get the ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "lowest" }),
							" hand each round. Your hands add up from round to round. When anyone’s total reaches",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "101" }),
							" (or 50 in a Quick game), the game ends and the ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "lowest total wins" }),
							"."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardValues, {})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Each round" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Everyone gets 4 cards face down, in a square." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Peek" }),
							" at your ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "bottom two" }),
							" cards. You only see them once, so remember them!"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"On your turn, take the top card of the ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "stack" }),
							" (only you see it) or the ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "discard pile" }),
							"."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Swap" }),
							" it for one of your face-down cards, or ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "throw it away" }),
							". A card you swap in goes",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "face up" }),
							" for everyone to see, and it stays there for the rest of the round."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"Think you’re lowest? ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Knock" }),
							" instead of taking a card (once everyone has had a turn). Everyone else gets ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "one last turn" }),
							", then all the cards turn over and the hands are scored."
						] })
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Scoring a hand" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Three of a kind" }), " (or four): the whole hand is 0."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Pairs" }), " anywhere in your square cancel out: both are 0."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								"Each ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "3" }),
								" is 0 ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "and" }),
								" cancels your highest card that’s still counting."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Add up what’s left." })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "c101-guide__examples",
							children: EXAMPLES.map((hand) => {
								const { steps, sum } = scoreLines(hand, scoreHand(hand));
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "sr-only",
										children: [hand.map(cardName).join(", "), ":"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "c101-guide__hand",
										children: hand.map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayingCard, { card }, card))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "c101-guide__working",
										children: [steps.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [line, " "] }, line)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: sum.replace("Hand: ", "Scores ") })]
									})
								] }, hand.join(""));
							})
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: live ? "Playing classmates" : "Good to know" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Two players with the same lowest hand both win the round." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "A shared lowest total at the end is a shared win." }),
						live ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "You have 60 seconds for each turn. Run out of time 3 turns in a row, or press Leave, and you’re out." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "The peek lasts 15 seconds. After that nobody can show you those cards again, not even a reload." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Bots only see what you would see. They can’t peek at your cards!" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"Keys: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "S" }),
							" stack, ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "D" }),
							" discard pile, ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "K" }),
							" knock, ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "T" }),
							" throw away, arrow keys and",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }),
							" to swap, ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "?" }),
							" this help."
						] })
					] })] })
				]
			})]
		})
	});
}
//#endregion
//#region src/games/card101/SeatFace.tsx
/** A player's face: a bot's painted bird once it's painted (docs/101-ART-PLAN.md U.3), else their avatar. */
function SeatFace({ seat, size }) {
	if (seat.picture) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "c101-bird",
		src: seat.picture,
		alt: "",
		"aria-hidden": "true",
		width: size,
		height: size,
		style: {
			width: size,
			height: size
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
		avatar: seat.avatar,
		size
	});
}
//#endregion
//#region src/games/card101/parts.tsx
/**
* Pieces of the 101 screen shared by games against bots (Card101Solo) and with classmates
* (Card101Live): the scores, the card values, the "What happened" list and the podium.
*/
/** Places from totals: lowest is 1st, ties share a place. */
function placesFrom(totals, out) {
	return totals.map((t, i) => out[i] ? 0 : 1 + totals.filter((u, j) => !out[j] && u < t).length);
}
/** The colour of a score bar: green, then amber after 75% of the way, then red after 90%. */
function barLevel(total, target) {
	const share = total / target;
	return share >= .9 ? "danger" : share >= .75 ? "warn" : "ok";
}
/** Everyone's total, with a bar filling towards the target. */
function ScoresPanel({ seats, view, turnSeat }) {
	const target = view.settings.target;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "c101-panel",
		"aria-labelledby": "c101-scores-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			id: "c101-scores-title",
			className: "c101-panel__title",
			children: ["Scores ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				"Round ",
				view.round,
				" · to ",
				target
			] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "c101-scores",
			children: seats.map((seat, i) => {
				const total = view.totals[i];
				const last = view.history.at(-1)?.hands[i];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: `c101-score${turnSeat === i ? " is-turn" : ""}${view.out[i] ? " is-out" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeatFace, {
							seat,
							size: 30
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "c101-score__name",
							children: i === view.seat ? "You" : seat.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "c101-score__total",
							"aria-label": `${total} of ${target}${last != null ? `, last hand ${last}` : ""}`,
							children: [total, last != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["+", last] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `c101-bar is-${barLevel(total, target)}`,
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.min(100, total / target * 100)}%` } })
						})
					]
				}, i);
			})
		})]
	});
}
function ValuesPanel() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "c101-panel c101-panel--values",
		"aria-labelledby": "c101-values-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "c101-values-title",
				className: "c101-panel__title",
				children: "Card values"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardValues, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "c101-panel__note",
				children: "Pairs cancel out. Three of a kind: the whole hand is 0."
			})
		]
	});
}
/** The game log, read out as it grows, with the newest line kept in sight. */
function LogPanel({ lines, note }) {
	const listRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const list = listRef.current;
		if (list) list.scrollTop = list.scrollHeight;
	}, [lines]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "c101-panel c101-log",
		"aria-labelledby": "c101-log-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			id: "c101-log-title",
			className: "c101-panel__title",
			children: ["What happened ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: note })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			ref: listRef,
			"aria-live": "polite",
			"aria-relevant": "additions",
			tabIndex: 0,
			"aria-labelledby": "c101-log-title",
			children: lines.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, i))
		})]
	});
}
var MEDALS = [
	"",
	"🥇",
	"🥈",
	"🥉",
	"4️⃣"
];
/** The end of the game: everyone's place and total. `me` is the viewer's seat. */
function Podium({ seats, places, totals, me, shared, note, about, extra, children }) {
	const mine = places[me];
	const title = mine === 1 ? shared ? "You shared the win!" : "You won!" : mine ? `You came ${ORDINAL[mine]}` : "The game is over";
	const line = about ?? (mine === 1 ? "Lowest total wins. Great remembering!" : "Lowest total wins. Have another go!");
	const order = seats.map((_, i) => i).filter((i) => places[i] > 0).sort((a, b) => places[a] - places[b] || totals[a] - totals[b]);
	const evening = scene("bach-evening");
	const medal = mine === 1 ? "gold" : mine === 2 ? "silver" : mine === 3 ? "bronze" : null;
	const cup = medal ? trophy(medal) : void 0;
	const steps = [
		order[1],
		order[0],
		order[2]
	].filter((i) => i !== void 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `chess-result c101-podium${evening ? " is-painted" : ""}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "c101-result-title",
		children: [
			evening && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "c101-podium__scene",
				src: evening.src,
				srcSet: evening.srcSet,
				sizes: "100vw",
				alt: "",
				"aria-hidden": "true"
			}),
			mine === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confetti, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `chess-result__card chess-result__card--${mine === 1 ? "won" : "drawn"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "chess-result__emoji c101-podium__cup",
						"aria-hidden": "true",
						children: cup ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: cup,
							alt: ""
						}) : mine === 1 ? "🏆" : mine ? MEDALS[mine] : "🃏"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "c101-result-title",
						children: title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: line }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "c101-steps",
						"aria-hidden": "true",
						children: steps.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `c101-step c101-step--${places[i]}${i === me ? " is-me" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeatFace, {
									seat: seats[i],
									size: places[i] === 1 ? 48 : 38
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "c101-step__name",
									children: i === me ? "You" : seats[i].name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "c101-step__block",
									children: places[i]
								})
							]
						}, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "c101-podium__list",
						children: order.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: i === me ? "is-me" : "",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: MEDALS[places[i]]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "sr-only",
									children: [ORDINAL[places[i]], ":"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeatFace, {
									seat: seats[i],
									size: 32
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: i === me ? "You" : seats[i].name }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: totals[i] })
							]
						}, i))
					}),
					note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "c101-podium__save",
						role: "status",
						children: note
					}),
					extra,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "chess-result__buttons",
						children
					})
				]
			})
		]
	});
}
var CONFETTI = [
	"#ffd23f",
	"#e53935",
	"#2e9e5b",
	"#38bdf8",
	"#a78bfa",
	"#fb923c"
];
/** A burst of paper confetti when you win (CSS only; none with reduced motion). */
function Confetti() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "c101-confetti",
		"aria-hidden": "true",
		children: Array.from({ length: 36 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: {
			left: `${i * 37 % 100}%`,
			background: CONFETTI[i % CONFETTI.length],
			animationDelay: `${i % 9 * .12}s`,
			animationDuration: `${2.2 + i * 7 % 10 / 10}s`,
			["--c101-drift"]: `${i * 53 % 120 - 60}px`
		} }, i))
	});
}
//#endregion
//#region src/games/card101/prefs.ts
var DEFAULT_PREFS = {
	bots: 2,
	target: 101
};
var KEY = "sgh-101-prefs";
function loadPrefs() {
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
		return {
			bots: saved?.bots === 1 || saved?.bots === 2 || saved?.bots === 3 ? saved.bots : DEFAULT_PREFS.bots,
			target: saved?.target === 50 ? 50 : 101
		};
	} catch {
		return DEFAULT_PREFS;
	}
}
function savePrefs(prefs) {
	try {
		localStorage.setItem(KEY, JSON.stringify(prefs));
	} catch {}
}
//#endregion
//#region src/games/card101/Scoring.tsx
/**
* The end-of-round scoring show: one player at a time, their four cards turn over and the
* working appears ("The 7s cancel", "The 3 cancels the Queen: 10 → 0", "Hand: 4 + 0 = 4"),
* then their total goes up. A Skip button shows everyone at once.
*/
/** How long each player's hand stays on its own before the next one turns over (Normal speed). */
var STEP_MS = 1600;
function Scoring({ result, seats, me, gameOver, onNext, timeScale, onRevealed }) {
	const order = seats.map((_, i) => i).filter((i) => result.scores[i]);
	const [shown, setShown] = (0, import_react.useState)(timeScale === 0 ? order.length : 1);
	const nextRef = (0, import_react.useRef)(null);
	const told = (0, import_react.useRef)(false);
	const all = shown >= order.length;
	(0, import_react.useEffect)(() => {
		if (all) return;
		const timer = setTimeout(() => setShown((n) => n + 1), STEP_MS * timeScale);
		return () => clearTimeout(timer);
	}, [
		shown,
		all,
		timeScale
	]);
	(0, import_react.useEffect)(() => {
		if (!all) return;
		nextRef.current?.focus({ preventScroll: true });
		if (!told.current) {
			told.current = true;
			onRevealed?.();
		}
	}, [all, onRevealed]);
	const name = (i) => i === me ? "You" : seats[i].name;
	const winners = result.winners.map(name);
	const iWon = result.winners.includes(me);
	const perfect = result.winners.some((i) => result.scores[i].total === 0);
	const before = (i) => result.totals[i] - result.scores[i].total;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "c101-scoring",
		role: "dialog",
		"aria-modal": "false",
		"aria-labelledby": "c101-scoring-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "c101-scoring__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "c101-scoring-title",
					children: [
						"Round ",
						result.round,
						" scores"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "c101-scoring__rows",
					children: order.slice(0, shown).map((i) => {
						const hand = result.hands[i];
						const score = result.scores[i];
						const crossed = cancelledSlots(score);
						const { steps, sum } = scoreLines(hand, score);
						const won = result.winners.includes(i);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `c101-score-row${won ? " is-winner" : ""}${score.total === 0 ? " is-zero" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "c101-score-row__who",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeatFace, {
											seat: seats[i],
											size: 32
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: name(i) }),
										result.knocker === i && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "c101-badge c101-badge--knock",
											children: "✊ Knocked"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "c101-score-row__cards",
									role: "list",
									"aria-label": `${name(i) === "You" ? "Your" : `${name(i)}’s`} cards`,
									children: hand.map((card, slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										role: "listitem",
										className: `c101-score-card${crossed.has(slot) ? " is-crossed" : ""}`,
										style: { animationDelay: `${slot * 120 * timeScale}ms` },
										"aria-label": `${cardName(card)}${crossed.has(slot) ? ", cancelled" : `, ${score.values[slot]}`}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayingCard, { card }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "c101-score-card__value",
											"aria-hidden": "true",
											children: crossed.has(slot) ? "0" : score.values[slot]
										})]
									}, slot))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "c101-score-row__working",
									children: [steps.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: line }, line)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "c101-score-row__sum",
										children: sum
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "c101-score-row__total",
									"aria-label": `Total: ${before(i)} plus ${score.total} makes ${result.totals[i]}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: before(i) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											"aria-hidden": "true",
											children: [
												"+",
												score.total,
												" →"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: result.totals[i] })
									]
								})
							]
						}, i);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "c101-scoring__footer",
					"aria-live": "polite",
					children: all ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: `c101-scoring__winner${perfect ? " is-perfect" : ""}${iWon ? " is-mine" : ""}`,
						children: [
							iWon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								className: "c101-sparkle",
								src: BORROWED.sparkle,
								alt: "",
								"aria-hidden": "true"
							}),
							iWon && winners.length === 1 ? "🏆 You win the round!" : `🏆 ${listNames(winners)} ${winners.length > 1 ? "share" : "wins"} the round!`,
							perfect && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: " A perfect zero! ✨" })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						"data-key": "enter",
						ref: nextRef,
						type: "button",
						className: "button button--play",
						onClick: onNext,
						children: gameOver ? "🏆 See who won" : "Next round ▶"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: () => setShown(order.length),
						children: "Skip"
					})
				})
			]
		})
	});
}
//#endregion
//#region src/games/card101/motion.ts
var reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
var boxOf = (el) => {
	if (!el) return null;
	const r = el.getBoundingClientRect();
	return r.width ? {
		x: r.left + r.width / 2,
		y: r.top + r.height / 2,
		w: r.width,
		h: r.height
	} : null;
};
/** Slides `el` from `from` to where it is now. */
function flyFrom(el, from, opts = {}) {
	const to = boxOf(el);
	if (!el || !from || !to || typeof el.animate !== "function") return;
	const dx = from.x - to.x;
	const dy = from.y - to.y;
	const s = from.w / to.w;
	const spin = opts.spin ?? 0;
	el.animate([
		{
			transform: `translate(${dx}px, ${dy}px) scale(${s}) rotate(${spin}deg)${opts.flip ? " rotateY(90deg)" : ""}`,
			offset: 0
		},
		...opts.flip ? [{
			transform: `translate(${dx * .4}px, ${dy * .4}px) scale(${(s + 1) / 2 + .08}) rotateY(0deg)`,
			offset: .55
		}] : [],
		{
			transform: "none",
			offset: 1
		}
	], {
		duration: opts.duration ?? 380,
		delay: opts.delay ?? 0,
		easing: "cubic-bezier(0.25, 0.8, 0.35, 1)",
		fill: "backwards"
	});
}
var q = (root, sel) => root.querySelector(sel);
/** Plays one motion. `held` is where each seat's held card was before this change. */
function playMotion(root, motion, held, players, me) {
	if (reduced()) return;
	const stack = boxOf(q(root, "[data-pile=\"stack\"] .c101-pile__cards"));
	switch (motion.kind) {
		case "deal":
			for (let slot = 0; slot < 4; slot++) for (let k = 0; k < players; k++) flyFrom(q(root, `[data-seat="${(me + k) % players}"] [data-card-slot="${slot}"] .playing-card`), stack, {
				delay: (slot * players + k) * 70,
				duration: 360,
				spin: -14
			});
			break;
		case "draw": {
			const from = motion.from === "stack" ? stack : boxOf(q(root, "[data-pile=\"discard\"] .c101-pile__cards"));
			flyFrom(q(root, `[data-held-seat="${motion.seat}"] .playing-card`), from, {
				duration: 420,
				flip: motion.seat === me && motion.from === "stack"
			});
			break;
		}
		case "swap": {
			const was = held.get(motion.seat) ?? null;
			const spot = q(root, `[data-seat="${motion.seat}"] [data-card-slot="${motion.slot}"] .playing-card`);
			flyFrom(spot, was, {
				duration: 420,
				spin: 8
			});
			flyFrom(q(root, "[data-pile=\"discard\"] .playing-card"), boxOf(spot), {
				duration: 460,
				delay: 80,
				spin: -20
			});
			break;
		}
		case "throw":
			flyFrom(q(root, "[data-pile=\"discard\"] .playing-card"), held.get(motion.seat) ?? null, {
				duration: 420,
				spin: -18
			});
			break;
		case "knock": root.animate?.([
			{ transform: "none" },
			{ transform: "translateY(4px)" },
			{ transform: "translateY(-2px)" },
			{ transform: "translateY(2px)" },
			{ transform: "none" }
		], {
			duration: 420,
			easing: "ease-out"
		});
	}
}
/** The motion a batch of game events calls for (the last one that moves a card). */
function motionFor(events, n) {
	for (let i = events.length - 1; i >= 0; i--) {
		const e = events[i];
		if (e.kind === "deal") return {
			n,
			kind: "deal"
		};
		if (e.kind === "draw") return {
			n,
			kind: "draw",
			seat: e.seat,
			from: e.from === "discard" ? "discard" : "stack"
		};
		if (e.kind === "swap") return {
			n,
			kind: "swap",
			seat: e.seat,
			slot: e.slot
		};
		if (e.kind === "throw") return {
			n,
			kind: "throw",
			seat: e.seat
		};
		if (e.kind === "knock") return {
			n,
			kind: "knock",
			seat: e.seat
		};
	}
	return null;
}
//#endregion
//#region src/games/card101/Table.tsx
/**
* The 101 table: green felt, your 2×2 square at the bottom, the other players round the
* table, the stack and discard pile in the middle. It only draws what the student's
* view (shared/card101/view.ts) says they can see; the screen around it decides what
* happens when something is tapped.
*/
/** Where each seat sits, going clockwise from the student at the bottom. */
var PLACES = {
	2: ["me", "top"],
	3: [
		"me",
		"left",
		"right"
	],
	4: [
		"me",
		"left",
		"top",
		"right"
	]
};
/** What one seat's four cards look like right now: a card face up, or null for face down. */
function shownCards(view, seat) {
	if (view.cardsOnTable[seat] === 0) return [];
	const round = view.lastRound;
	if (round && round.hands[seat]?.length) return round.hands[seat];
	return SLOTS.map((slot) => {
		if (seat === view.seat && view.peek) {
			const i = view.peek.slots.indexOf(slot);
			if (i >= 0) return view.peek.cards[i];
		}
		return view.faceUp[seat]?.[slot] ?? null;
	});
}
/** Arrow keys move round your four cards like the square they're in (0 1 / 2 3). */
function squareKeys(event) {
	const move = {
		ArrowLeft: -1,
		ArrowRight: 1,
		ArrowUp: -2,
		ArrowDown: 2
	}[event.key];
	if (move === void 0) return;
	const buttons = Array.from(event.currentTarget.querySelectorAll("button[data-slot]"));
	const at = buttons.findIndex((b) => b === document.activeElement);
	const from = at < 0 ? 0 : Number(buttons[at].dataset.slot);
	for (let step = 1; step <= 4; step++) {
		const slot = ((from + move * step) % 4 + 4) % 4;
		const target = buttons.find((b) => Number(b.dataset.slot) === slot && !b.disabled);
		if (target) {
			target.focus();
			event.preventDefault();
			return;
		}
	}
}
function cardLabel(owner, slot, card) {
	return `${owner} card, ${SLOT_NAMES[slot]}: ${card ? `${cardName(card)}, face up` : "face down"}`;
}
function SeatInfo({ seat, view, index, thinking }) {
	const knocked = view.knocker === index;
	const out = view.out[index];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "c101-seat__info",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeatFace, {
				seat,
				size: 36
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "c101-seat__name",
				children: [seat.isStudent ? "You" : seat.name, seat.about && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: seat.about })]
			}),
			knocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "c101-badge c101-badge--knock",
				children: "✊ Knocked"
			}),
			out && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "c101-badge",
				children: "Left"
			}),
			thinking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "c101-thinking",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
				]
			})
		]
	});
}
function Table({ view, seats, turnSeat, thinking, flash, canSwap, canDraw, onDraw, onSwap, children, overlay, motion = null }) {
	const me = view.seat;
	const rootRef = (0, import_react.useRef)(null);
	/** Where each seat's held card was drawn last time, so a swap or throw can fly from there. */
	const heldBoxes = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const played = (0, import_react.useRef)(0);
	const [ringSeat, setRingSeat] = (0, import_react.useState)(null);
	(0, import_react.useLayoutEffect)(() => {
		const root = rootRef.current;
		if (root && motion && motion.n !== played.current) {
			played.current = motion.n;
			playMotion(root, motion, heldBoxes.current, view.players, me);
			if (motion.kind === "knock") setRingSeat(motion.seat);
		}
		if (root) root.querySelectorAll("[data-held-seat]").forEach((el) => {
			const box = boxOf(el.querySelector(".playing-card"));
			if (box) heldBoxes.current.set(Number(el.dataset.heldSeat), box);
		});
	});
	(0, import_react.useLayoutEffect)(() => {
		if (ringSeat === null) return;
		const timer = setTimeout(() => setRingSeat(null), 1400);
		return () => clearTimeout(timer);
	}, [ringSeat]);
	const placeOf = (index) => PLACES[view.players][(index - me + view.players) % view.players];
	const holding = view.holding;
	const myHolding = holding && holding.seat === me ? holding : null;
	const between = view.phase === "round-over" || view.phase === "over";
	const renderSeat = (index) => {
		const seat = seats[index];
		const cards = shownCards(view, index);
		const isMe = index === me;
		const isTurn = turnSeat === index && !between;
		const theirHolding = !isMe && holding && holding.seat === index ? holding : null;
		const owner = isMe ? "Your" : `${seat.name}’s`;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"data-seat": index,
			className: `c101-seat c101-seat--${placeOf(index)}${isTurn ? " is-turn" : ""}${view.out[index] ? " is-out" : ""}${ringSeat === index ? " is-knocking" : ""}`,
			"aria-label": isMe ? "Your cards" : `${seat.name}’s cards`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeatInfo, {
					seat,
					view,
					index,
					thinking: thinking && isTurn && !isMe
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "c101-seat__row",
					children: [cards.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "c101-square",
						role: isMe ? "group" : void 0,
						"aria-label": isMe ? "Your four cards" : void 0,
						onKeyDown: isMe ? squareKeys : void 0,
						children: SLOTS.map((slot) => {
							const card = cards[slot];
							const flashing = flash && flash.seat === index && flash.slot === slot;
							const peeking = isMe && view.peek?.slots.includes(slot);
							const cls = `c101-slot${card ? " is-up" : ""}${peeking ? " is-peek" : ""}`;
							const face = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayingCard, {
								card,
								className: flashing ? "is-new" : ""
							}, flashing ? `f${flash.n}` : "c");
							if (!isMe) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								"data-card-slot": slot,
								className: cls,
								role: "img",
								"aria-label": cardLabel(owner, slot, card),
								children: face
							}, slot);
							const swappable = canSwap && !view.faceUp[me]?.[slot];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-slot": slot,
								"data-card-slot": slot,
								className: `${cls}${swappable ? " is-pickable" : ""}`,
								disabled: !swappable,
								onClick: () => onSwap(slot),
								"aria-label": swappable ? `Swap with your ${SLOT_NAMES[slot]} card (face down)` : cardLabel(owner, slot, card),
								children: [face, peeking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "c101-slot__tag",
									children: "Remember!"
								})]
							}, slot);
						})
					}), theirHolding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "c101-held c101-held--small",
						"data-held-seat": index,
						role: "img",
						"aria-label": `${seat.name} is holding ${theirHolding.card ? `the ${cardName(theirHolding.card)}` : "a card from the stack"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayingCard, { card: theirHolding.card })
					})]
				}),
				isMe && children
			]
		}, index);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: rootRef,
		className: `c101-table c101-table--${view.players}`,
		children: [
			seats.map((_, i) => i === me ? null : renderSeat(i)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "c101-middle",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "c101-pile c101-pile--stack",
						"data-pile": "stack",
						disabled: !canDraw || view.stackCount === 0,
						onClick: () => onDraw("stack"),
						"aria-label": `Stack: ${view.stackCount} cards. Take the top card`,
						"aria-keyshortcuts": "S",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "c101-pile__cards",
							children: [view.stackCount > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayingCard, {
								card: null,
								className: "c101-pile__under"
							}), view.stackCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayingCard, { card: null }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "c101-pile__empty" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "c101-pile__label",
							children: ["Stack ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: view.stackCount })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "c101-pile c101-pile--discard",
						"data-pile": "discard",
						disabled: !canDraw || !view.discardTop,
						onClick: () => onDraw("discard"),
						"aria-label": view.discardTop ? `Discard pile: ${cardName(view.discardTop)}. Take it` : "Discard pile: empty",
						"aria-keyshortcuts": "D",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "c101-pile__cards",
							children: view.discardTop ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayingCard, {
								card: view.discardTop,
								className: "is-landing"
							}, view.discardTop) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "c101-pile__empty" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "c101-pile__label",
							children: "Discard"
						})]
					}),
					myHolding && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "c101-held c101-held--mine",
						"data-held-seat": me,
						role: "img",
						"aria-label": `Your new card: ${cardName(myHolding.card)}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayingCard, {
							card: myHolding.card,
							className: "is-drawn"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "c101-pile__label",
							children: "Your new card"
						})]
					})
				]
			}),
			renderSeat(me),
			overlay
		]
	});
}
//#endregion
//#region src/games/card101/useCardBacks.ts
var ALL = new Set(BACKS.map((b) => b.id));
function useCardBacks(load) {
	const [chosen, setChosen] = (0, import_react.useState)(loadChosenBack);
	const [unlocked, setUnlocked] = (0, import_react.useState)(() => load ? /* @__PURE__ */ new Set(["classic"]) : ALL);
	const [achievements, setAchievements] = (0, import_react.useState)([]);
	const [seen, setSeen] = (0, import_react.useState)(() => loadSeenBacks() ?? /* @__PURE__ */ new Set(["classic"]));
	const days = useCenturyDays();
	const shown = new Set(unlocked);
	if (!load || centuryOpen(days)) shown.add("century");
	else shown.delete("century");
	const unlockedRef = (0, import_react.useRef)(unlocked);
	unlockedRef.current = unlocked;
	const shownRef = (0, import_react.useRef)(shown);
	shownRef.current = shown;
	const loadRef = (0, import_react.useRef)(load);
	loadRef.current = load;
	const refresh = (0, import_react.useCallback)(async () => {
		const read = loadRef.current;
		if (!read) return [];
		let list;
		try {
			list = await read();
		} catch {
			return [];
		}
		const before = unlockedRef.current;
		const next = unlockedBacks(list);
		unlockedRef.current = next;
		setAchievements(list);
		setUnlocked(next);
		return [...next].filter((id) => !before.has(id));
	}, []);
	(0, import_react.useEffect)(() => {
		if (load) refresh();
	}, []);
	const choose = (0, import_react.useCallback)((id) => {
		setChosen(id);
		saveChosenBack(id);
	}, []);
	const markSeen = (0, import_react.useCallback)(() => {
		setSeen((old) => {
			const next = /* @__PURE__ */ new Set([...old, ...shownRef.current]);
			saveSeenBacks(next);
			return next;
		});
	}, []);
	return {
		back: shown.has(chosen) ? chosen : "classic",
		choose,
		unlocked: shown,
		achievements,
		unseen: load ? [...shown].filter((id) => !seen.has(id)) : [],
		markSeen,
		refresh
	};
}
//#endregion
//#region src/games/card101/Card101Solo.tsx
/**
* 101 against 1–3 bots, played on this device from a seed.
*
* The rules engine (shared/card101) decides everything; this screen shows the student's
* view of it. It plays exactly the way `replaySolo` replays a game, so the server can
* check it in Stage 10.3: the same seeded shuffles, and bots moved with `playOneBot`, one
* move at a time, with a pause between so the student can follow what they did.
*
* Bots think on the page: Medium takes about 2 thousandths of a second a move, so a
* Web Worker would only add waiting.
*
* Saving (Stage 10.3): before a game the page asks the server for a stamped seed. At the
* end it sends the seed, the stamp and the student's actions, and the server replays the
* game before saving it (shared/card101/save.ts). No seed (no Wi-Fi, or the stand-alone
* preview) means a practice game, and the page says so.
*/
var BIRD_PICTURES = [
	"kea",
	"tui",
	"weka"
];
/** How long bots take over each step (Normal speed). */
var BOT_DRAW_MS = 900;
var BOT_PLACE_MS = 1e3;
/** A fresh seed for a game played on this device. */
function newSeed() {
	const bytes = /* @__PURE__ */ new Uint8Array(12);
	crypto.getRandomValues(bytes);
	return `local-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}
function makeSeats(solo, player, level) {
	return Array.from({ length: solo.game.players }, (_, i) => i === 0 ? {
		name: player.name,
		avatar: player.avatar,
		isStudent: true
	} : {
		name: BOT_BIRDS[i - 1],
		picture: bird(BIRD_PICTURES[i - 1]),
		avatar: randomAvatar(randomFromSeed(`${solo.setup.seed}:avatar:${i}`)),
		isStudent: false,
		about: `${BOT_LEVEL_NAMES[level]} bot`
	});
}
var EVENT_SOUND = {
	draw: "flick",
	swap: "tap",
	throw: "tap",
	knock: "knock",
	deal: "flick"
};
function Card101Solo({ player, level, onLevelChange, saving, achievements, timeScale = 1 }) {
	const { soundOn } = useSound();
	const [prefs, setPrefsState] = (0, import_react.useState)(loadPrefs);
	const [game, setGame] = (0, import_react.useState)(null);
	const [view, setView] = (0, import_react.useState)(null);
	const [phase, setPhaseState] = (0, import_react.useState)("bots");
	const [log, setLog] = (0, import_react.useState)([]);
	const [hint, setHint] = (0, import_react.useState)("");
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [flash, setFlash] = (0, import_react.useState)(null);
	const [scoringRound, setScoringRound] = (0, import_react.useState)(null);
	const [showPodium, setShowPodium] = (0, import_react.useState)(false);
	const [confirming, setConfirming] = (0, import_react.useState)(false);
	const [peekLeft, setPeekLeft] = (0, import_react.useState)(15);
	const [help, setHelp] = (0, import_react.useState)(false);
	const [starting, setStarting] = (0, import_react.useState)(false);
	const [saveStatus, setSaveStatus] = (0, import_react.useState)("practice");
	const [saveMessage, setSaveMessage] = (0, import_react.useState)("");
	const backs = useCardBacks(achievements);
	/** Backs this game unlocked, for the podium. */
	const [newBacks, setNewBacks] = (0, import_react.useState)([]);
	const soloRef = (0, import_react.useRef)(null);
	const gameRef = (0, import_react.useRef)(null);
	const keyRef = (0, import_react.useRef)(0);
	const phaseRef = (0, import_react.useRef)("bots");
	/** Everything the student did, in order: what's sent to the server. */
	const actionsRef = (0, import_react.useRef)([]);
	/** The current game's stamp; null for a practice game. */
	const stampRef = (0, import_react.useRef)(null);
	/** Seeds already sent to the server (finished or left), so nothing is sent twice. */
	const sentRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const startingRef = (0, import_react.useRef)(false);
	const flashN = (0, import_react.useRef)(0);
	const [motion, setMotion] = (0, import_react.useState)(null);
	const motionN = (0, import_react.useRef)(0);
	const live = (0, import_react.useRef)({
		scale: timeScale,
		sound: soundOn
	});
	live.current = {
		scale: timeScale,
		sound: soundOn
	};
	(0, import_react.useEffect)(() => () => {
		keyRef.current++;
	}, []);
	function reportFor(solo, ending) {
		const stamp = stampRef.current;
		if (!stamp) return null;
		const { seed, bots, level: botLevel, settings } = solo.setup;
		return {
			game: "101",
			seed,
			stamp,
			bots,
			level: botLevel,
			settings,
			actions: [...actionsRef.current],
			ending
		};
	}
	/** Saves the game as soon as the rules engine says it's over (while the scoring shows). */
	async function saveFinished(solo) {
		const report = reportFor(solo, "finished");
		if (!saving || !report || sentRef.current.has(report.seed)) return;
		sentRef.current.add(report.seed);
		setSaveStatus("saving");
		try {
			const answer = await saving.save(report);
			if (soloRef.current === solo) setSaveStatus(answer && answer.countsForPoints === false ? "saved-no-points" : "saved");
			const fresh = await backs.refresh();
			if (soloRef.current === solo && fresh.length) setNewBacks(fresh);
		} catch (error) {
			if (soloRef.current !== solo) return;
			setSaveMessage(error instanceof Error && error.message ? error.message : "We couldn’t save this game.");
			setSaveStatus("error");
		}
	}
	/** If the student leaves a game part-way (after doing something), it's recorded as left early. */
	const leftEarly = (0, import_react.useRef)(() => {});
	leftEarly.current = () => {
		const solo = soloRef.current;
		if (!saving || !solo || solo.game.phase === "over" || actionsRef.current.length === 0) return;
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
	function setPrefs(next) {
		setPrefsState(next);
		savePrefs(next);
	}
	function setPhase(next) {
		phaseRef.current = next;
		setPhaseState(next);
	}
	const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms * live.current.scale));
	/** Shows what just happened: log lines, a flash on a swapped card, the knock banner, sounds. */
	function show(events) {
		const g = gameRef.current;
		if (!g) return;
		const names = g.seats.map((s) => s.name);
		const lines = events.map((e) => eventLine(e, names, 0)).filter((l) => !!l);
		if (lines.length) setLog((prev) => [...prev, ...lines].slice(-60));
		const moved = motionFor(events, motionN.current + 1);
		if (moved) {
			motionN.current = moved.n;
			setMotion(moved);
		}
		for (const event of events) {
			const sound = EVENT_SOUND[event.kind];
			if (sound && live.current.sound) playSound(sound);
			if (event.kind === "swap") setFlash({
				seat: event.seat,
				slot: event.slot,
				n: ++flashN.current
			});
			if (event.kind === "knock") {
				setBanner(event.seat === 0 ? "You knocked! Last turn for everyone else." : `${names[event.seat]} knocked! Last turn!`);
				const key = keyRef.current;
				setTimeout(() => key === keyRef.current && setBanner(null), 2600 * Math.max(live.current.scale, .01));
			}
			if (event.kind === "deal") setFlash(null);
			if (event.kind === "round-end") setScoringRound(event.result.round);
		}
		const solo = soloRef.current;
		setView(viewFor(solo.game, 0));
		if (solo.game.phase === "over") saveFinished(solo);
	}
	/** Plays the bots until it's the student's move, or the round is over. */
	async function run() {
		const key = keyRef.current;
		const solo = soloRef.current;
		if (!solo) return;
		for (let guard = 0; guard < 5e3; guard++) {
			if (key !== keyRef.current) return;
			const g = solo.game;
			if (g.phase === "over" || g.phase === "round-over") {
				setPhase("between");
				return;
			}
			if (!(g.phase === "peek" ? g.peeked.some((done, s) => !done && s !== 0) : g.turn !== 0)) {
				setPhase("student");
				return;
			}
			setPhase("bots");
			if (g.phase === "play") await wait(g.holding ? BOT_PLACE_MS : BOT_DRAW_MS);
			if (key !== keyRef.current) return;
			const move = playOneBot(solo);
			if (!move) continue;
			show(move.events);
		}
	}
	async function start() {
		if (startingRef.current) return;
		leftEarly.current();
		let stamped = null;
		if (saving) {
			startingRef.current = true;
			setStarting(true);
			keyRef.current++;
			stamped = await saving.seed().catch(() => null);
			startingRef.current = false;
			setStarting(false);
		}
		const key = ++keyRef.current;
		const { solo, events } = startSolo({
			seed: stamped?.seed ?? newSeed(),
			bots: prefs.bots,
			level,
			settings: { target: prefs.target }
		});
		const next = {
			key,
			seats: makeSeats(solo, player, level),
			level
		};
		stampRef.current = stamped?.stamp ?? null;
		setSaveStatus(stamped ? "playing" : "practice");
		setSaveMessage("");
		soloRef.current = solo;
		gameRef.current = next;
		actionsRef.current = [];
		setGame(next);
		setLog([]);
		setHint("");
		setBanner(null);
		setFlash(null);
		setScoringRound(null);
		setShowPodium(false);
		setConfirming(false);
		setNewBacks([]);
		setPeekLeft(15);
		show(events);
		window.scrollTo({ top: 0 });
		run();
	}
	function leave() {
		leftEarly.current();
		keyRef.current++;
		soloRef.current = null;
		gameRef.current = null;
		setGame(null);
		setView(null);
	}
	const act = (0, import_react.useRef)(() => {});
	act.current = (text) => {
		const solo = soloRef.current;
		if (!solo) return;
		const isNext = text === "next";
		if (!isNext && phaseRef.current !== "student") return;
		if (isNext && phaseRef.current !== "between") return;
		const parsed = parseStudentAction(text);
		let events;
		try {
			events = applySolo(solo, parsed.actor, parsed.action);
		} catch (error) {
			if (error instanceof RuleError) {
				setHint(error.message);
				return;
			}
			throw error;
		}
		actionsRef.current.push(text);
		setHint("");
		if (isNext) {
			setScoringRound(null);
			setPeekLeft(15);
		}
		show(events);
		run();
	};
	const doAct = (0, import_react.useCallback)((text) => act.current(text), []);
	const peeking = phase === "student" && !!view?.peek;
	(0, import_react.useEffect)(() => {
		if (!peeking || timeScale === 0) return;
		if (peekLeft <= 0) {
			doAct("peek");
			return;
		}
		const timer = setTimeout(() => setPeekLeft((n) => n - 1), 1e3 * timeScale);
		return () => clearTimeout(timer);
	}, [
		peeking,
		peekLeft,
		timeScale,
		doAct
	]);
	const keys = (0, import_react.useRef)(() => {});
	keys.current = (event) => {
		if (!view || event.altKey || event.ctrlKey || event.metaKey) return;
		if (event.target?.closest("input, textarea, select")) return;
		if (event.key === "Escape") {
			if (confirming) setConfirming(false);
			else if (showPodium) setShowPodium(false);
			return;
		}
		if (event.key === "?") {
			setHelp(true);
			event.preventDefault();
			return;
		}
		if (help || phaseRef.current !== "student" || view.phase !== "play") return;
		const key = event.key.toLowerCase();
		const holding = view.holding?.seat === 0;
		if (!holding && key === "s") doAct("draw:stack");
		else if (!holding && key === "d") doAct("draw:discard");
		else if (!holding && key === "k") doAct("knock");
		else if (holding && key === "t") doAct("throw");
		else return;
		event.preventDefault();
	};
	(0, import_react.useEffect)(() => {
		if (!game) return;
		const onKey = (event) => keys.current(event);
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [game]);
	const gameRoot = (0, import_react.useRef)(null);
	useGameKeys(gameRoot);
	const placing = phase === "student" && view?.phase === "play" && view.holding?.seat === 0;
	(0, import_react.useEffect)(() => {
		if (!placing) return;
		document.querySelector(".c101-seat--me button.is-pickable, .c101-throw")?.focus({ preventScroll: true });
	}, [placing]);
	if (!game || !view) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card101Window, {
		mode: "setup",
		back: backs.back,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card101Settings, {
				prefs,
				onChange: setPrefs,
				level,
				onLevelChange,
				onStart: () => void start(),
				starting,
				saves: !!saving,
				onHelp: () => setHelp(true),
				backs
			}),
			help && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card101Guide, { onClose: () => setHelp(false) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "portrait" })
		]
	});
	const { seats } = game;
	const myTurn = phase === "student" && view.phase === "play" && view.turn === 0;
	const holding = view.holding?.seat === 0 ? view.holding : null;
	const open = swappableSlots({ faceUp: view.faceUp.map((h) => h.map((c) => c !== null)) }, 0);
	const lastTurn = view.knocker !== null && view.knocker !== 0;
	const over = view.phase === "over";
	const between = view.phase === "round-over" || over;
	const turnSeat = view.phase === "play" ? view.turn : null;
	const places = placesFrom(view.totals, view.out);
	let status;
	if (peeking) status = "Peek! Remember your bottom two cards.";
	else if (view.phase === "peek") status = "Everyone’s peeking…";
	else if (over) status = view.winners?.includes(0) ? "You won! 🏆" : `You came ${ORDINAL[places[0]]}.`;
	else if (between) status = `Round ${view.round} is over.`;
	else if (myTurn && holding) status = open.length ? "Tap a face-down card to swap it in, or throw this one away." : "All your cards are face up, so throw this one away.";
	else if (myTurn) status = `${lastTurn ? "Last turn! " : "Your turn! "}Take a card from the stack or the discard pile${view.canKnock ? ", or knock" : ""}.`;
	else if (turnSeat !== null) status = `${seats[turnSeat].name} is thinking…`;
	else status = "…";
	let knockReason = "";
	if (myTurn && !holding && !view.canKnock) knockReason = view.knocker !== null ? "Someone has already knocked." : "You can knock once everyone has had a turn.";
	const scoring = between && view.lastRound && scoringRound === view.lastRound.round;
	const overlay = scoring ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scoring, {
		result: view.lastRound,
		seats,
		me: 0,
		gameOver: over,
		timeScale,
		onRevealed: () => live.current.sound && view.lastRound.winners.includes(0) && playSound("win"),
		onNext: () => {
			if (over) {
				setScoringRound(null);
				setShowPodium(true);
			} else doAct("next");
		}
	}, `round-${view.lastRound.round}`) : over && showPodium ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Podium, {
		seats,
		places,
		totals: view.totals,
		me: 0,
		shared: (view.winners?.length ?? 0) > 1,
		note: saveNote(saveStatus, saveMessage, !!saving),
		extra: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewBacks, {
			ids: newBacks,
			backs
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				"data-key": "enter",
				type: "button",
				className: "button button--primary",
				onClick: () => void start(),
				disabled: starting,
				autoFocus: true,
				children: "Play again"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light",
				onClick: () => setShowPodium(false),
				children: "Look at the table"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "link-button",
				onClick: leave,
				children: "Change settings"
			})
		]
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card101Window, {
		mode: "play",
		back: backs.back,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "c101-game",
			ref: gameRoot,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "sr-only",
					children: "101"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "c101-game__felt",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table, {
						view,
						seats,
						turnSeat,
						thinking: phase === "bots",
						flash,
						motion,
						canSwap: myTurn && !!holding,
						canDraw: myTurn && !holding,
						onDraw: (from) => doAct(from === "stack" ? "draw:stack" : "draw:discard"),
						onSwap: (slot) => doAct(`swap:${slot}`),
						overlay,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "c101-controls",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: `c101-status${myTurn || peeking ? " is-mine" : ""}`,
									role: "status",
									"aria-live": "polite",
									children: status
								}),
								peeking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									"data-key": "enter",
									type: "button",
									className: "button button--play",
									onClick: () => doAct("peek"),
									autoFocus: true,
									children: ["I’ve remembered them ", timeScale > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "c101-countdown",
										children: peekLeft
									})]
								}),
								myTurn && holding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--light c101-throw",
									onClick: () => doAct("throw"),
									"aria-keyshortcuts": "T",
									children: "🗑 Throw it away"
								}),
								myTurn && !holding && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "c101-knock-wrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--light c101-knock",
										disabled: !view.canKnock,
										onClick: () => doAct("knock"),
										"aria-keyshortcuts": "K",
										"aria-describedby": knockReason ? "c101-knock-why" : void 0,
										children: "✊ Knock"
									}), knockReason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
										id: "c101-knock-why",
										className: "c101-knock-why",
										children: knockReason
									})]
								}),
								between && !scoring && !showPodium && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									"data-key": "enter",
									type: "button",
									className: "button button--play",
									onClick: () => over ? setShowPodium(true) : setScoringRound(view.round),
									children: over ? "🏆 Places" : "Scores"
								}),
								hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "chess-note",
									role: "alert",
									children: hint
								})
							]
						})
					}), banner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "c101-banner",
						role: "alert",
						children: [
							knockBurst() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								className: "c101-banner__burst",
								src: knockBurst(),
								alt: "",
								"aria-hidden": "true"
							}),
							"✊ ",
							banner
						]
					})]
				}),
				help && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card101Guide, { onClose: () => setHelp(false) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "c101-game__side",
					"aria-label": "Scores and game log",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoresPanel, {
							seats,
							view,
							turnSeat
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ValuesPanel, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogPanel, {
							lines: log,
							note: LOG_SAVE_NOTE[saveStatus]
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
							className: "c101-actions",
							children: [
								over ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									"data-key": "enter",
									type: "button",
									className: "c101-action is-main",
									onClick: () => void start(),
									disabled: starting,
									children: "Play again"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "c101-action",
									onClick: () => setConfirming(true),
									children: "New game"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "c101-action",
									onClick: () => setHelp(true),
									"aria-keyshortcuts": "?",
									children: "How to play"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "c101-action",
									onClick: leave,
									children: "Settings"
								})
							]
						})
					]
				})
			]
		})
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
		case "saved": return "Saved! Points added.";
		case "saved-no-points": return "Saved. That game was too short to earn points (it needs 2 full rounds).";
		case "error": return message;
	}
}
//#endregion
//#region src/games/card101/Card101Play.tsx
var saving = {
	seed: fetch101Seed,
	save: save101Game,
	abandon: saveAbandonedGame
};
/** 101 against bots, for the signed-in student. Finished games are saved. */
function Card101Play({ level }) {
	const { profile } = useAuth();
	const [, setParams] = useSearchParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card101Solo, {
		player: {
			name: profile?.display_name ?? "You",
			avatar: profile?.avatar
		},
		level,
		onLevelChange: (next) => setParams({ bot: next }, { replace: true }),
		saving,
		achievements: fetchMyAchievements
	});
}
//#endregion
export { Card101Play };
