import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { cd as SIZE_NAMES, dd as clock, fd as playerName, ld as STAR_NAMES, od as BOT_LEVEL_NAMES, sd as SHELVES, ud as TEXT } from "./registry-CrLE76EO.js";
import { at as foldBondPairs, r as LADDER } from "./ladder-DXE0-xb9.js";
import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { i as placeProgress } from "./place-3nR5JgA_.js";
import { c as isTeacherFocus, n as currentFocus, o as hasFocus } from "./focus-BKraHPbi.js";
import { t as fetchMyLadder } from "./ladder-B3nY03dU.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { a as BOND_SETS, c as sideText, l as sideValue, o as addExact, r as makeSaver, s as sameExact, u as sumText } from "./bondMatch-YY4Ly5d2.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, o as useReadAloud, r as readSaved } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { a as KeyBadge, o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { n as sparkle_default, r as card_back_default, t as pip_wave_default } from "./pip-wave-BkB8Xzgo.js";
import { t as BOT_LEVEL_IDS } from "./botGame-BvHy3GAU.js";
//#region shared/bond-match/deck.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Building a deck: which pairs go on the board and where the cards lie. Everything comes from
* (bond set, board size, seed), so the same inputs always give the same deck.
*/
var BOARD_SIZES = [
	"small",
	"medium",
	"large"
];
/** Pairs wanted on each board: 12, 16 and 20 cards. */
var BOARD_PAIRS = {
	small: 6,
	medium: 8,
	large: 10
};
/** Seeds are whole numbers from 0 up to 2^31 - 1, which is the range the hub's random generator handles exactly. */
var MAX_SEED = 2147483647;
var isSeed = (n) => Number.isInteger(n) && n >= 0 && n <= 2147483647;
/**
* How many pairs the board can really hold: what was asked for, but no more than every pair twice.
* A set with only one pair (halves) makes a board of 2 pairs, not 6.
*/
var pairsOnBoard = (set, size) => Math.min(BOARD_PAIRS[size], set.pairs.length * 2);
function shuffle(items, random) {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}
function buildDeck(set, size, seed) {
	if (!isSeed(seed)) throw new RangeError(`Bad seed ${seed}`);
	const random = seeded(seed);
	random();
	random();
	const wanted = pairsOnBoard(set, size);
	const first = shuffle(set.pairs, random).slice(0, wanted);
	const again = shuffle(set.pairs, random).slice(0, wanted - first.length);
	const cards = [];
	[...first.map((p) => ({
		p,
		set: 0
	})), ...again.map((p) => ({
		p,
		set: 1
	}))].forEach(({ p, set: colour }, pair) => {
		cards.push({
			side: p[0],
			set: colour,
			pair
		}, {
			side: p[1],
			set: colour,
			pair
		});
	});
	return {
		bondId: set.id,
		target: set.target,
		size,
		seed,
		cards: shuffle(cards, random),
		pairCount: wanted
	};
}
/**
* Do these two cards add up to the target? That is all a match needs (James, 20 Oct 2026): any 3 matches any 7, so a
* child who finds a right pair is never told it's wrong. (A card's `set` only says which round of dealing it came from.)
*/
var arePartners = (target, a, b) => sameExact(addExact(sideValue(a.side), sideValue(b.side)), target);
//#endregion
//#region shared/bond-match/engine.ts
/**
* The rules of Bond Match, as pure functions: flip a card, get the new state and what happened.
* No clock, no random, no screen, so the browser and the server run exactly the same game.
*
* A turn is two flips. If the two cards add up to the target they match and stay up. If not they stay face up (so the screen can show "3 + 4 = 7") until the next
* flip, which turns them back first.
*/
var newGame = (deck) => ({
	deck,
	matched: deck.cards.map(() => false),
	pairedWith: deck.cards.map(() => -1),
	matchNo: deck.cards.map(() => -1),
	shown: [],
	flips: 0,
	log: [],
	finished: false
});
function flip(state, index) {
	const { deck } = state;
	const refuse = (refused) => ({
		state,
		events: [],
		refused
	});
	if (!Number.isInteger(index) || index < 0 || index >= deck.cards.length) return refuse("no-such-card");
	if (state.matched[index]) return refuse("already-matched");
	const waiting = state.shown.length === 1 ? state.shown[0] : void 0;
	if (waiting === index) return refuse("same-card");
	const log = [...state.log, index];
	const card = deck.cards[index];
	if (waiting === void 0) return {
		state: {
			...state,
			shown: [index],
			log
		},
		events: [{
			type: "first",
			card: index,
			text: sideText(card.side)
		}]
	};
	const other = deck.cards[waiting];
	const texts = [sideText(other.side), sideText(card.side)];
	const flips = state.flips + 1;
	if (arePartners(deck.target, other, card)) {
		const matched = state.matched.map((m, i) => m || i === index || i === waiting);
		const pairedWith = state.pairedWith.map((p, i) => i === index ? waiting : i === waiting ? index : p);
		const n = Math.max(-1, ...state.matchNo) + 1;
		const matchNo = state.matchNo.map((m, i) => i === index || i === waiting ? n : m);
		const finished = matched.every(Boolean);
		const events = [{
			type: "match",
			cards: [waiting, index],
			texts,
			sumText: sumText([other.side, card.side])
		}];
		if (finished) events.push({
			type: "finish",
			flips
		});
		return {
			state: {
				...state,
				matched,
				pairedWith,
				matchNo,
				shown: [],
				flips,
				log,
				finished
			},
			events
		};
	}
	const values = [sideValue(other.side), sideValue(card.side)];
	const sum = addExact(values[0], values[1]);
	return {
		state: {
			...state,
			shown: [waiting, index],
			flips,
			log
		},
		events: [{
			type: "mismatch",
			cards: [waiting, index],
			texts,
			values,
			sum,
			sumText: sumText([other.side, card.side])
		}]
	};
}
//#endregion
//#region shared/bond-match/score.ts
/** The star thresholds, in one place. Gold: flips within goldWithin x the minimum. Silver: within silverWithin x. Finishing is bronze. */
var STAR_CONFIG = {
	goldWithin: 1.5,
	silverWithin: 2.5
};
/** The fewest flips that can clear this deck: one per pair. */
var minFlips = (state) => state.deck.pairCount;
function starsFor(flips, min, config = STAR_CONFIG) {
	if (flips <= min * config.goldWithin) return 3;
	if (flips <= min * config.silverWithin) return 2;
	return 1;
}
/** The score of a finished game, or null if it isn't finished. `seconds` is rounded down to a whole number. */
function scoreGame(state, seconds) {
	if (!state.finished) return null;
	const min = minFlips(state);
	return {
		flips: state.flips,
		seconds: Math.max(0, Math.floor(seconds)),
		minFlips: min,
		stars: starsFor(state.flips, min)
	};
}
//#endregion
//#region shared/bond-match/bot.ts
var BOT_MEMORY = {
	/** `cards`: how many face-up cards it can keep in mind. `slip`: how often it guesses even when it knows a partner. */
	"very-easy": {
		cards: 2,
		slip: .3
	},
	easy: {
		cards: 5,
		slip: .15
	},
	medium: {
		cards: 8,
		slip: .05
	}
};
/** Write down a card that has just been turned face up, forgetting the oldest if the level's memory is full. */
function remember(memory, index, card, level) {
	return [...memory.filter((s) => s.index !== index), {
		index,
		card
	}].slice(-BOT_MEMORY[level].cards);
}
/** The position of the card to flip next. `random` gives numbers from 0 up to (not including) 1. */
function chooseFlip(view, level, random) {
	const { target, matched, waiting, memory } = view;
	const open = memory.filter((s) => !matched[s.index] && s.index !== waiting);
	if (!(random() < BOT_MEMORY[level].slip)) {
		if (waiting !== void 0) {
			const mine = memory.find((s) => s.index === waiting);
			const partner = mine && open.find((s) => arePartners(target, mine.card, s.card));
			if (partner) return partner.index;
		} else for (const a of open) if (open.find((b) => b.index !== a.index && arePartners(target, a.card, b.card))) return a.index;
	}
	const remembered = new Set(memory.map((s) => s.index));
	const choices = matched.flatMap((m, i) => m || i === waiting ? [] : [i]);
	const fresh = choices.filter((i) => !remembered.has(i));
	const from = fresh.length > 0 ? fresh : choices;
	return from[Math.floor(random() * from.length)];
}
/** What the computer may see of a game: the target, what's matched and what's face up. Never the face-down cards. */
function botView(game, memory) {
	return {
		target: game.deck.target,
		matched: game.matched,
		waiting: game.shown.length === 1 ? game.shown[0] : void 0,
		memory
	};
}
/**
* Writes down every card a flip turned face up (by either player: everyone sees the board). `game` is the state after
* the flip; only cards named in the events, which are face up, are read from it.
*/
function rememberFlip(memory, game, events, level) {
	let next = memory;
	for (const e of events) {
		const faceUp = e.type === "first" ? [e.card] : e.type === "mismatch" ? e.cards : [];
		for (const i of faceUp) next = remember(next, i, game.deck.cards[i], level);
	}
	return next;
}
//#endregion
//#region shared/bond-match/versus.ts
/**
* Two players on one board (pass-and-play, or a player against the computer). Built on the same engine as
* the solo game: this file only adds whose turn it is and how many pairs each player has won.
*
* A match scores a pair and the same player goes again. A mismatch passes the turn.
*/
var newVersus = (deck, first = 0) => ({
	game: newGame(deck),
	turn: first,
	pairs: [0, 0]
});
var otherPlayer = (p) => p === 0 ? 1 : 0;
function versusFlip(state, index) {
	if (state.game.finished) return {
		state,
		events: [],
		refused: "already-matched"
	};
	const r = flip(state.game, index);
	if (r.refused) return {
		state,
		events: [],
		refused: r.refused
	};
	let { turn, pairs } = state;
	for (const e of r.events) {
		if (e.type === "match") pairs = turn === 0 ? [pairs[0] + 1, pairs[1]] : [pairs[0], pairs[1] + 1];
		if (e.type === "mismatch") turn = otherPlayer(turn);
	}
	return {
		state: {
			game: r.state,
			turn,
			pairs
		},
		events: r.events
	};
}
/** The winner once the board is clear, or 'tie'. Undefined while the game is still going. */
function winnerOf(state) {
	if (!state.game.finished) return void 0;
	const [a, b] = state.pairs;
	return a === b ? "tie" : a > b ? 0 : 1;
}
//#endregion
//#region src/games/bond-match/Value.tsx
var import_jsx_runtime = require_jsx_runtime();
/** A number as a card or the mismatch line shows it: "7", "0.30", or a stacked fraction for "3/8". */
function Value({ text }) {
	const m = /^(\d+)\/(\d+)$/.exec(text);
	if (!m) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "bm-num",
		children: text
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "bm-frac",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "bm-frac__top",
			children: m[1]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "bm-frac__bottom",
			children: m[2]
		})]
	});
}
/** A small bar of `den` equal parts with `num` filled in: a hint of how big the fraction is. Never the only information. */
function FractionBar({ num, den }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "bm-bar-pic",
		"aria-hidden": "true",
		"data-testid": "fraction-picture",
		children: Array.from({ length: den }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < num ? "bm-bar-pic__part bm-bar-pic__part--on" : "bm-bar-pic__part" }, i))
	});
}
/** One card: a real button. A matched pair gets its own colour and a tick. */
var Card = (0, import_react.forwardRef)(function Card({ index, card, state, partner, matchNo, pictures = false, art, wobble = false, tabIndex, onFlip }, ref) {
	const text = sideText(card.side);
	const number = index + 1;
	const base = state === "down" ? TEXT.cardDown(number) : state === "up" ? TEXT.cardUp(number, text) : TEXT.cardMatched(number, text, (partner ?? 0) + 1);
	const picture = pictures && card.side.kind === "fraction" ? card.side : null;
	const [splashed, setSplashed] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		ref,
		type: "button",
		className: `bm-card bm-card--${state}${card.side.kind === "fraction" ? " bm-card--frac" : ""}${picture ? " bm-card--pic" : ""}${wobble ? " bm-card--wobble" : ""}`,
		"data-index": index,
		"data-match-colour": state === "matched" ? matchNo % 10 : void 0,
		"aria-label": base,
		tabIndex,
		"aria-disabled": state === "matched" || void 0,
		onClick: () => onFlip(index),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "bm-card__inner",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bm-card__face bm-card__back",
				"aria-hidden": "true",
				children: art?.back ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
					src: art.back,
					className: "bm-card__glass",
					onError: art.onError
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bm-card__logo",
					children: "+"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "bm-card__face bm-card__front",
				"aria-hidden": "true",
				children: [
					art?.stone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
						src: art.stone,
						className: "bm-card__stone",
						onError: art.onError
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Value, { text }),
					picture && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FractionBar, {
						num: picture.num,
						den: picture.den
					}),
					state === "matched" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bm-card__tick",
						children: "✓"
					})
				]
			})]
		}), state === "matched" && !splashed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "bm-card__splash",
			"aria-hidden": "true",
			onAnimationEnd: (e) => {
				if (e.animationName === (art?.sparkle ? "bm-sparkle" : "bm-ripple")) setSplashed(true);
			},
			children: [art?.ripple ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
				src: art.ripple,
				className: "bm-card__ripple",
				onError: art.onError
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "bm-card__ripple bm-card__ripple--css" }), art?.sparkle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
				src: art.sparkle,
				className: "bm-card__sparkle",
				onError: art.onError
			})]
		})]
	});
});
function Pic({ src, className, onError }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className,
		src,
		alt: "",
		draggable: false,
		decoding: "async",
		onError: () => onError(src)
	});
}
//#endregion
//#region src/games/bond-match/art/paint/back/beach-800.webp?url
var beach_800_default = new URL("beach-800-Bf2QeCNi.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/back/beach.webp?url
var beach_default = new URL("beach-oTwOwrk8.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/back/pool-day-800.webp?url
var pool_day_800_default = new URL("pool-day-800-D6t1Tkd5.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/back/pool-day.webp?url
var pool_day_default = new URL("pool-day-86bxlBc-.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/back/pool-evening-800.webp?url
var pool_evening_800_default = new URL("pool-evening-800-7Z3oer6F.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/back/pool-evening.webp?url
var pool_evening_default = new URL("pool-evening-DZwGU4uG.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/back/sunset-800.webp?url
var sunset_800_default = new URL("sunset-800-B_L59z1X.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/back/sunset.webp?url
var sunset_default = new URL("sunset-R_59Kb5y.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/cards/card-back-blue.webp?url
var card_back_blue_default = new URL("card-back-blue-DtYpDoOm.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/cards/card-back-violet.webp?url
var card_back_violet_default = new URL("card-back-violet-DybbTZg3.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/cards/card-stone.webp?url
var card_stone_default = new URL("card-stone-B80kSQb_.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/fx/ripple.webp?url
var ripple_default = new URL("ripple-DpyoGkAL.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/icons/icon-pictures.webp?url
var icon_pictures_default = new URL("icon-pictures-Ba_6KWWM.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/icons/icon-timer.webp?url
var icon_timer_default = new URL("icon-timer-pU9tuK6b.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/icons/shelf-decimal.webp?url
var shelf_decimal_default = new URL("shelf-decimal-pN3jkJ4z.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/icons/shelf-fraction.webp?url
var shelf_fraction_default = new URL("shelf-fraction-OEH9nSVD.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/icons/shelf-whole.webp?url
var shelf_whole_default = new URL("shelf-whole-CgMWW4Kb.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/pip/pip-cheer.webp?url
var pip_cheer_default = new URL("pip-cheer-lKozXjbX.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/pip/pip-think.webp?url
var pip_think_default = new URL("pip-think-C3wERwJW.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/players/shell-blue.webp?url
var shell_blue_default = new URL("shell-blue-C45BFowf.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/players/shell-pink.webp?url
var shell_pink_default = new URL("shell-pink-CvvUv0zp.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/rewards/bucket.webp?url
var bucket_default = new URL("bucket-CVI6lTia.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/rewards/starfish-bronze.webp?url
var starfish_bronze_default = new URL("starfish-bronze-DzFVGT8q.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/rewards/starfish-gold.webp?url
var starfish_gold_default = new URL("starfish-gold-CCRiQSAo.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art/paint/rewards/starfish-silver.webp?url
var starfish_silver_default = new URL("starfish-silver-wM8d42U8.webp", import.meta.url).href;
//#endregion
//#region src/games/bond-match/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/back/beach-800.webp": beach_800_default,
	"./art/paint/back/beach.webp": beach_default,
	"./art/paint/back/pool-day-800.webp": pool_day_800_default,
	"./art/paint/back/pool-day.webp": pool_day_default,
	"./art/paint/back/pool-evening-800.webp": pool_evening_800_default,
	"./art/paint/back/pool-evening.webp": pool_evening_default,
	"./art/paint/back/sunset-800.webp": sunset_800_default,
	"./art/paint/back/sunset.webp": sunset_default,
	"./art/paint/cards/card-back-blue.webp": card_back_blue_default,
	"./art/paint/cards/card-back-violet.webp": card_back_violet_default,
	"./art/paint/cards/card-back.webp": card_back_default,
	"./art/paint/cards/card-stone.webp": card_stone_default,
	"./art/paint/fx/ripple.webp": ripple_default,
	"./art/paint/fx/sparkle.webp": sparkle_default,
	"./art/paint/icons/icon-pictures.webp": icon_pictures_default,
	"./art/paint/icons/icon-timer.webp": icon_timer_default,
	"./art/paint/icons/shelf-decimal.webp": shelf_decimal_default,
	"./art/paint/icons/shelf-fraction.webp": shelf_fraction_default,
	"./art/paint/icons/shelf-whole.webp": shelf_whole_default,
	"./art/paint/pip/pip-cheer.webp": pip_cheer_default,
	"./art/paint/pip/pip-think.webp": pip_think_default,
	"./art/paint/pip/pip-wave.webp": pip_wave_default,
	"./art/paint/players/shell-blue.webp": shell_blue_default,
	"./art/paint/players/shell-pink.webp": shell_pink_default,
	"./art/paint/rewards/bucket.webp": bucket_default,
	"./art/paint/rewards/starfish-bronze.webp": starfish_bronze_default,
	"./art/paint/rewards/starfish-gold.webp": starfish_gold_default,
	"./art/paint/rewards/starfish-silver.webp": starfish_silver_default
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
var cardBack = (glass) => paint(glass === "teal" ? "cards/card-back" : `cards/card-back-${glass}`);
var cardStone = () => paint("cards/card-stone");
/** The glow pictures for a match (light on see-through, painted on black and unscreened by tidy). */
var fx = (name) => paint(`fx/${name}`);
var starfish = (medal) => paint(`rewards/starfish-${medal}`);
/** A player's shell bucket on the versus finish. */
var bucket = () => paint("rewards/bucket");
var pip = (pose) => paint(`pip/pip-${pose}`);
/** A player's shell badge: pink for player 1 (or you), blue for player 2. */
var shell = (colour) => paint(`players/shell-${colour}`);
/** The game bar's toggle icons: the pocket watch (flips and time) and the blocks (fraction pictures). */
var icon = (name) => paint(`icons/icon-${name}`);
/** The little picture beside each shelf's name: a blue pebble, a piece of teal sea glass, a violet clam shell. */
var shelfIcon = (shelf) => paint(`icons/shelf-${shelf}`);
//#endregion
//#region src/games/bond-match/Board.tsx
/** Four cards across (two for a board of four), so Small is 3 rows, Medium 4 and Large 5, and a card stays big on a phone. */
var columnsFor = (cards, sideways = false) => cards <= 4 ? 2 : sideways && cards > 16 ? 5 : 4;
/** A phone held sideways (short and wide): the Large board goes five across so it fits the height. */
var SIDEWAYS = "(max-height: 520px) and (orientation: landscape)";
function useSideways() {
	const [on, setOn] = (0, import_react.useState)(() => typeof matchMedia === "function" && matchMedia(SIDEWAYS).matches);
	(0, import_react.useEffect)(() => {
		if (typeof matchMedia !== "function") return;
		const mq = matchMedia(SIDEWAYS);
		const change = () => setOn(mq.matches);
		mq.addEventListener?.("change", change);
		return () => mq.removeEventListener?.("change", change);
	}, []);
	return on;
}
var MOVES = {
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1]
};
/**
* The grid of cards. It scales to the screen (a card is never under 64px, see bond-match.css).
* One card is in the tab order; the arrow keys move between cards and Enter or Space flips.
*/
function Board({ cards, matched, pairedWith, matchNo, shown, reducedMotion, setLabel, pictures, onFlip }) {
	const glass = cards.some((c) => c.side.kind === "fraction") ? "violet" : cards.some((c) => c.side.kind === "decimal") ? "blue" : "teal";
	const [broken, setBroken] = (0, import_react.useState)([]);
	const ok = (src) => src && !broken.includes(src) ? src : void 0;
	const art = {
		back: ok(cardBack(glass)),
		stone: ok(cardStone()),
		ripple: ok(fx("ripple")),
		sparkle: ok(fx("sparkle")),
		onError: (src) => setBroken((was) => was.includes(src) ? was : [...was, src])
	};
	const missing = shown.length === 2;
	const cols = columnsFor(cards.length, useSideways());
	const rows = Math.ceil(cards.length / cols);
	const [focus, setFocus] = (0, import_react.useState)(0);
	const refs = (0, import_react.useRef)([]);
	function onKeyDown(e) {
		const move = MOVES[e.key];
		if (!move) return;
		e.preventDefault();
		const col = focus % cols + move[0];
		const row = Math.floor(focus / cols) + move[1];
		if (col < 0 || col >= cols || row < 0 || row >= rows) return;
		const next = row * cols + col;
		if (next >= cards.length) return;
		setFocus(next);
		refs.current[next]?.focus();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `bm-board bm-board--${glass}${art.back ? " bm-board--glass" : ""}${art.stone ? " bm-board--stone" : ""}${reducedMotion ? " bm-board--still" : ""}`,
		role: "group",
		"aria-label": TEXT.board(setLabel),
		style: {
			"--bm-cols": cols,
			"--bm-rows": rows
		},
		onKeyDown,
		children: cards.map((card, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			ref: (el) => {
				refs.current[i] = el;
			},
			index: i,
			card,
			state: matched[i] ? "matched" : shown.includes(i) ? "up" : "down",
			partner: matched[i] && pairedWith[i] >= 0 ? pairedWith[i] : void 0,
			matchNo: matchNo[i],
			pictures,
			art,
			wobble: missing && shown.includes(i) && !matched[i],
			tabIndex: i === focus ? 0 : -1,
			onFlip: (index) => {
				setFocus(index);
				onFlip(index);
			}
		}, i))
	});
}
//#endregion
//#region src/games/bond-match/bests.ts
var STORAGE_KEY = "sgh-bond-match-bests";
var keyFor = (bondId, size) => `${bondId}:${size}`;
var isBest = (value) => typeof value === "object" && value !== null && Number.isInteger(value.flips) && value.flips > 0 && Number.isInteger(value.seconds) && value.seconds >= 0;
function readAll() {
	try {
		const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
		if (typeof parsed !== "object" || parsed === null) return {};
		return Object.fromEntries(Object.entries(parsed).filter(([, v]) => isBest(v)));
	} catch {
		return {};
	}
}
/** Remembers a finished game if it beats a best, and says what changed. */
function recordGame(bondId, size, flips, seconds) {
	const all = readAll();
	const key = keyFor(bondId, size);
	const before = all[key];
	const best = before ? {
		flips: Math.min(before.flips, flips),
		seconds: Math.min(before.seconds, seconds)
	} : {
		flips,
		seconds
	};
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({
			...all,
			[key]: best
		}));
	} catch {}
	return {
		best,
		before,
		newFlips: !!before && flips < before.flips,
		newTime: !!before && seconds < before.seconds
	};
}
var HIDE_KEY = "sgh-bond-match-hide-stats";
/** Some kids hate seeing a clock, so flips and time can be hidden. The choice is kept on this device. */
function loadHideStats() {
	try {
		return localStorage.getItem(HIDE_KEY) === "true";
	} catch {
		return false;
	}
}
function saveHideStats(hide) {
	try {
		localStorage.setItem(HIDE_KEY, String(hide));
	} catch {}
}
var PICTURES_KEY = "sgh-bond-match-pictures";
/** Fraction pictures are on unless a student turned them off on this device. */
function loadShowPictures() {
	try {
		return localStorage.getItem(PICTURES_KEY) !== "false";
	} catch {
		return true;
	}
}
function saveShowPictures(show) {
	try {
		localStorage.setItem(PICTURES_KEY, String(show));
	} catch {}
}
//#endregion
//#region src/games/bond-match/useReducedMotion.ts
var QUERY = "(prefers-reduced-motion: reduce)";
/** Has this device asked for less movement? The cards then change without the 3D flip. */
function useReducedMotion() {
	const ask = () => typeof window !== "undefined" && window.matchMedia?.(QUERY).matches === true;
	const [reduced, setReduced] = (0, import_react.useState)(ask);
	(0, import_react.useEffect)(() => {
		const query = window.matchMedia?.(QUERY);
		if (!query?.addEventListener) return;
		const change = () => setReduced(query.matches);
		query.addEventListener("change", change);
		return () => query.removeEventListener("change", change);
	}, []);
	return reduced;
}
//#endregion
//#region src/games/bond-match/voiceLines.ts
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/bond-match/";
/** When a board starts: the goal, then whose turn it is in a game for two. */
function startLines(target, players) {
	return players.mode === "solo" ? [TEXT.makes(target)] : [TEXT.makes(target), TEXT.turn(players, 0)];
}
/** After a flip that turned over the second card: what happened, then whose turn it is if the turn has passed. */
function flipLines(kind, target, players, turnNow) {
	const said = [kind === "match" ? TEXT.match : TEXT.mismatchNeed(target)];
	if (players.mode !== "solo" && turnNow !== null) said.push(TEXT.turn(players, turnNow));
	return said;
}
/** The solo finish: the title, then the stars ("Gold: 3 stars"). Play again and Pick another bond are not read. */
var finishLines = (stars) => [TEXT.finishTitle, TEXT.starsLine(stars)];
/** The two-player or Pip finish: who won. */
var versusFinishLines = (players, winner) => [TEXT.winner(players, winner)];
/**
* Says lines one after another, each from its own clip, stopping whatever was being said. Checks the saved voice choice at
* the moment of speaking, so the speaker button on any screen counts straight away. Speech stops when the screen goes.
*/
function useBella() {
	const { soundOn } = useSound();
	(0, import_react.useEffect)(() => stopSpeaking, []);
	return (0, import_react.useCallback)((lines) => {
		if (!soundOn || !readSaved(true) || lines.length === 0) return;
		const from = (i) => speak(lines[i], VOICE_FOLDER, i < lines.length - 1 ? () => from(i + 1) : void 0);
		from(0);
	}, [soundOn]);
}
//#endregion
//#region src/games/bond-match/HubButtons.tsx
/**
* Bond Match fills the whole window, over the hub's bar (game guide "Full window"), so the way back to the hub, Bella's
* speaker and the sound switch sit on the beach instead. Copied from Dragon Maths (src/games/lord/HubButtons.tsx).
*/
function HubButtons({ hub = true }) {
	const { soundOn, setSoundOn } = useSound();
	const voice = useReadAloud({ defaultOn: true });
	const voiceOn = voice.on && soundOn;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "bm-hubbtns",
		children: [
			hub && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "bm-hubbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			voice.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `bm-hubbtn bm-hubbtn--round bm-voicebtn${voiceOn ? "" : " bm-voicebtn--off"}`,
				"aria-pressed": voice.on,
				"aria-label": "Read aloud",
				onClick: () => voice.setOn(!voice.on),
				title: !soundOn ? "Read aloud: turn the sound on to hear it" : voice.on ? "Read aloud is on: click to stop" : "Read aloud is off: click to turn on",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🗣️"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "bm-hubbtn bm-hubbtn--round" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "bm-hubbtn bm-hubbtn--round",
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "bm-hubbtn bm-hubbtn--round" })
		]
	});
}
//#endregion
//#region src/games/bond-match/Pip.tsx
/**
* Pip the crab: a painted picture that is only decoration (the words around it carry the meaning). Until Pip is painted
* (or if the picture fails) the 🦀 shows. Pip never says or points at an answer or a card.
*/
function Pip({ pose, className = "", still = false }) {
	const src = pip(pose);
	const [failed, setFailed] = (0, import_react.useState)([]);
	const painted = src && !failed.includes(src);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `bm-pip bm-pip--${pose}${still ? " bm-pip--still" : ""} ${className}`.trim(),
		"aria-hidden": "true",
		"data-testid": "bm-pip",
		"data-pose": pose,
		children: painted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "bm-pip__img",
			src,
			alt: "",
			draggable: false,
			onError: () => setFailed((was) => [...was, src])
		}, src) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "bm-pip__emoji",
			children: "🦀"
		})
	});
}
/** A player's badge: the painted shell, or the old emoji if the shell isn't painted or fails to load. */
function ShellBadge({ colour, fallback, className = "" }) {
	const src = shell(colour);
	const [failed, setFailed] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `bm-shell bm-shell--${colour} ${className}`.trim(),
		"aria-hidden": "true",
		children: src && !failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "bm-shell__img",
			src,
			alt: "",
			draggable: false,
			onError: () => setFailed(true)
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "bm-shell__emoji",
			children: fallback
		})
	});
}
/**
* A small painted picture that is only decoration (a toggle's icon, a shelf's picture), or its emoji until it's painted
* or if it fails to load. The words or the button's label carry the meaning.
*/
function Painted({ src, fallback, className }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className,
		"aria-hidden": "true",
		children: src && !failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: `${className}__img`,
			src,
			alt: "",
			draggable: false,
			onError: () => setFailed(true)
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `${className}__emoji`,
			children: fallback
		})
	});
}
//#endregion
//#region src/games/bond-match/BondMatchGame.tsx
/** A mismatch turns back by itself after this long, so nobody gets stuck waiting to flip. */
var MISMATCH_MS = 4e3;
/** The last pair stays on show this long before the finish screen. */
var FINISH_MS = 1200;
/** ...and before its first card after a child's mismatch, so the "3 + 4 = 7" line can be read first. */
var BOT_AFTER_MISMATCH_MS = 2200;
/** Pip cheers this long after a match, then sits back down. */
var PIP_CHEER_MS = 1400;
/** "3 + 4 = 7" in plain text, or stacked fractions with a spoken label when the cards are fractions. */
function Sum({ texts, sum }) {
	if (![...texts, sum].some((t) => t.includes("/"))) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: TEXT.mismatch(texts[0], texts[1], sum) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		role: "img",
		"aria-label": TEXT.spokenMismatch(texts[0], texts[1], sum),
		className: "bm-sum",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Value, { text: texts[0] }),
			" + ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Value, { text: texts[1] }),
			" = ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Value, { text: sum })
		]
	});
}
/** One game on one board. Counts the time (the engine has no clock) and hands the finished game up. */
function BondMatchGame({ set, size, seed, onFinish, onQuit, players = { mode: "solo" }, mismatchMs = MISMATCH_MS, finishMs = FINISH_MS, botMs = 900, botAfterMismatchMs = BOT_AFTER_MISMATCH_MS, random = Math.random }) {
	const { soundOn } = useSound();
	const say = useBella();
	const reducedMotion = useReducedMotion();
	const [vs, setVs] = (0, import_react.useState)(() => newVersus(buildDeck(set, size, seed)));
	const game = vs.game;
	const memory = (0, import_react.useRef)([]);
	const twoPlayers = players.mode !== "solo";
	const botTurn = players.mode === "bot" && vs.turn === 1 && !game.finished;
	const [line, setLine] = (0, import_react.useState)(null);
	const [cheer, setCheer] = (0, import_react.useState)(0);
	const [cheering, setCheering] = (0, import_react.useState)(false);
	const [hideStats, setHideStats] = (0, import_react.useState)(loadHideStats);
	const [pictures, setPictures] = (0, import_react.useState)(loadShowPictures);
	const startedAt = (0, import_react.useRef)(null);
	const finishedAt = (0, import_react.useRef)(null);
	/** When the last bond was found (or the board began), for the question note. */
	const lastBond = (0, import_react.useRef)(null);
	const [now, setNow] = (0, import_react.useState)(() => Date.now());
	const seconds = (at) => startedAt.current === null ? 0 : Math.max(0, Math.floor((at - startedAt.current) / 1e3));
	(0, import_react.useEffect)(() => {
		if (startedAt.current === null || game.finished) return;
		const timer = setInterval(() => setNow(Date.now()), 500);
		return () => clearInterval(timer);
	}, [
		game.flips,
		game.shown.length,
		game.finished
	]);
	(0, import_react.useEffect)(() => {
		if (line?.type !== "mismatch") return;
		const timer = setTimeout(() => setLine(null), mismatchMs);
		return () => clearTimeout(timer);
	}, [line, mismatchMs]);
	(0, import_react.useEffect)(() => {
		if (cheer === 0) return;
		setCheering(true);
		const timer = setTimeout(() => setCheering(false), PIP_CHEER_MS);
		return () => clearTimeout(timer);
	}, [cheer]);
	(0, import_react.useEffect)(() => {
		if (!game.finished) return;
		const timer = setTimeout(() => {
			const score = scoreGame(game, seconds(finishedAt.current ?? Date.now()));
			const winner = winnerOf(vs);
			if (score) onFinish({
				state: game,
				score,
				...twoPlayers && winner !== void 0 ? { versus: {
					pairs: vs.pairs,
					winner
				} } : {}
			});
		}, finishMs);
		return () => clearTimeout(timer);
	}, [game.finished]);
	(0, import_react.useEffect)(() => {
		say(startLines(sumText(set.pairs[0]), players));
	}, []);
	const play = (sound) => {
		if (soundOn) playSound(sound);
	};
	(0, import_react.useEffect)(() => {
		if (!botTurn || players.mode !== "bot") return;
		const level = players.level;
		const wait = game.shown.length === 2 && line?.type === "mismatch" ? botAfterMismatchMs : botMs;
		const timer = setTimeout(() => flipCard(chooseFlip(botView(game, memory.current), level, random)), wait);
		return () => clearTimeout(timer);
	}, [vs, botTurn]);
	/** A child's tap: ignored while it is the computer's go. */
	function onFlip(index) {
		if (botTurn) return;
		flipCard(index);
	}
	function flipCard(index) {
		if (game.finished) return;
		const result = versusFlip(vs, index);
		if (result.refused) return;
		if (players.mode === "bot") memory.current = rememberFlip(memory.current, result.state.game, result.events, players.level);
		const at = Date.now();
		if (startedAt.current === null) startedAt.current = at;
		lastBond.current ??= at;
		setNow(at);
		setVs(result.state);
		let next = null;
		let finished = false;
		for (const event of result.events) {
			if (event.type === "first") play("flick");
			if (event.type === "match") {
				next = event;
				play("item");
				setCheer((n) => n + 1);
				if (!botTurn) noteQuestion({
					spot: "Bond match",
					skipped: false,
					ms: at - (lastBond.current ?? at)
				});
				lastBond.current = at;
			}
			if (event.type === "mismatch") {
				next = event;
				play("tap");
			}
			if (event.type === "finish") {
				finishedAt.current = at;
				play("win");
				finished = true;
			}
		}
		setLine(next);
		if (next && !finished) {
			const turnNow = result.state.turn !== vs.turn ? result.state.turn : null;
			say(flipLines(next.type, sumText(set.pairs[0]), players, turnNow));
		}
	}
	const mismatch = line?.type === "mismatch" ? line : null;
	const shown = game.shown.length === 2 && !mismatch ? [] : game.shown;
	const target = sumText(set.pairs[0]);
	const elapsed = seconds(finishedAt.current ?? now);
	const hasFractions = game.deck.cards.some((c) => c.side.kind === "fraction");
	function togglePictures() {
		setPictures(!pictures);
		saveShowPictures(!pictures);
	}
	function toggleStats() {
		setHideStats(!hideStats);
		saveHideStats(!hideStats);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: twoPlayers ? "bm-game bm-game--two" : "bm-game",
		"aria-label": TEXT.name,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bm-bar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "bm-back",
						"aria-label": TEXT.quit,
						"data-key": "esc",
						onClick: onQuit,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "←"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bm-back__text",
							"aria-hidden": "true",
							children: TEXT.back
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "bm-goal",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bm-goal__make",
								"aria-hidden": "true",
								children: TEXT.make
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bm-goal__num",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Value, { text: target })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bm-goal__set",
								children: set.label
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bm-bar__right",
						children: [
							hideStats ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bm-stats bm-stats--hidden",
								children: TEXT.statsHidden
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "bm-stats",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "bm-stat",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bm-stat__name",
											children: TEXT.flips
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											"data-testid": "flips",
											children: game.flips
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "bm-stat",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bm-stat__name",
											children: TEXT.time
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											"data-testid": "time",
											children: clock(elapsed)
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: `bm-icon-btn${hideStats ? " bm-icon-btn--off" : ""}`,
								"aria-pressed": hideStats,
								"aria-label": hideStats ? TEXT.showStats : TEXT.hideStats,
								title: hideStats ? TEXT.showStats : TEXT.hideStats,
								onClick: toggleStats,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Painted, {
									src: icon("timer"),
									fallback: hideStats ? "🙈" : "⏱️",
									className: "bm-icon"
								})
							}),
							hasFractions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: `bm-icon-btn${pictures ? "" : " bm-icon-btn--off"}`,
								"aria-pressed": pictures,
								"aria-label": pictures ? TEXT.hidePictures : TEXT.showPictures,
								title: pictures ? TEXT.hidePictures : TEXT.showPictures,
								onClick: togglePictures,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Painted, {
									src: icon("pictures"),
									fallback: pictures ? "📊" : "🔢",
									className: "bm-icon"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, { hub: false })
						]
					})
				]
			}),
			twoPlayers && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bm-turn",
				"data-testid": "turn",
				children: [[0, 1].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `bm-player bm-player--${p}${vs.turn === p && !game.finished ? " bm-player--now" : ""}`,
					children: [
						players.mode === "bot" && p === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pip, {
							pose: botTurn ? "think" : "wave",
							className: "bm-player__icon",
							still: true
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShellBadge, {
							colour: p === 0 ? "pink" : "blue",
							fallback: p === 0 ? "🙂" : "😃",
							className: "bm-player__icon"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bm-player__name",
							children: playerName(players, p)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bm-player__pairs",
							children: TEXT.pairs(vs.pairs[p])
						})
					]
				}, p)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bm-turn__now",
					"aria-live": "polite",
					children: game.finished ? TEXT.allPairsFound : TEXT.turn(players, vs.turn)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bm-board-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Board, {
					cards: game.deck.cards,
					matched: game.matched,
					pairedWith: game.pairedWith,
					matchNo: game.matchNo,
					shown,
					reducedMotion,
					setLabel: set.label,
					pictures: hasFractions && pictures,
					onFlip
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bm-line-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pip, {
					pose: cheering ? "cheer" : botTurn ? "think" : "wave",
					className: "bm-game__pip",
					still: reducedMotion
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bm-line",
					role: "status",
					"aria-live": "polite",
					children: [line?.type === "mismatch" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bm-line__pill bm-line__pill--miss",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "bm-line__sum",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sum, {
								texts: line.texts,
								sum: line.sumText
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "bm-line__help",
							children: TEXT.mismatchNeed(target)
						})]
					}), line?.type === "match" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bm-line__pill bm-line__pill--match",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "bm-line__sum bm-line__sum--match",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sum, {
									texts: line.texts,
									sum: line.sumText
								}),
								" ✓",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "sr-only",
									children: [" ", TEXT.match]
								})
							]
						})
					})]
				})]
			})
		]
	});
}
//#endregion
//#region src/games/bond-match/BondPicker.tsx
/** What a set's pairs add up to, as a card would show it: "10", "1", "1000". */
var targetText = (set) => set.target.d === 1 ? String(set.target.n) : `${set.target.n}/${set.target.d}`;
/** One pair from the middle of the set, as an example on its button: "3 + 7", "0.35 + 0.65". */
function examplePair(set) {
	const pair = set.pairs[Math.floor((set.pairs.length - 1) / 2)];
	return [sideText(pair[0]), sideText(pair[1])];
}
/** A tiny board: the shape of the grid for each size, so "Small" means something before you've played. */
function GridIcon({ size }) {
	const cards = BOARD_PAIRS[size] * 2;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `bm-grid-icon bm-grid-icon--${size}`,
		"aria-hidden": "true",
		children: Array.from({ length: cards }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}, i))
	});
}
var PLAYER_CHOICES = [
	{
		mode: "solo",
		label: TEXT.playersSolo
	},
	{
		mode: "pass",
		label: TEXT.playersPass
	},
	{
		mode: "bot",
		label: TEXT.playersBot
	}
];
/** The picture on each "Who's playing?" choice: your pink shell, both shells, or Pip the crab (the computer). */
function PlayersIcon({ mode }) {
	if (mode === "bot") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pip, {
		pose: "wave",
		className: "bm-seg__icon bm-seg__pip",
		still: true
	});
	if (mode === "solo") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShellBadge, {
		colour: "pink",
		fallback: "🙂",
		className: "bm-seg__icon"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "bm-seg__icon bm-seg__shells",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShellBadge, {
			colour: "pink",
			fallback: "🙂"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShellBadge, {
			colour: "blue",
			fallback: "😃"
		})]
	});
}
/** "What are you practising?": who's playing and the board size, then the bond sets on three shelves. Picking a bond starts the game. */
function BondPicker({ onPick, initialSize = "medium", stars, players, onPlayers, suggested }) {
	const [size, setSize] = (0, import_react.useState)(initialSize);
	const still = useReducedMotion();
	const keyOf = /* @__PURE__ */ new Map();
	for (const shelf of SHELVES) {
		const onShelf = BOND_SETS.filter((b) => b.shelf === shelf.id);
		for (const b of [...onShelf.filter((x) => x.id === suggested?.bondId), ...onShelf.filter((x) => x.id !== suggested?.bondId)]) keyOf.set(b.id, keyOf.size + 1);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `bm-picker${still ? " bm-picker--still" : ""}`,
		"aria-labelledby": "bm-pick-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "bm-hero",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bm-hero__text",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "bm-pick-title",
							className: "bm-hero__title",
							children: TEXT.pickTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "bm-hero__help",
							children: TEXT.pickHelp
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bm-hero__cards",
						"aria-hidden": "true",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bm-hero__card bm-hero__card--a",
								children: "3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bm-hero__plus",
								children: "+"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bm-hero__card bm-hero__card--b",
								children: "7"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bm-hero__plus",
								children: "="
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bm-hero__card bm-hero__card--t",
								children: "10"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pip, {
						pose: "wave",
						className: "bm-hero__pip",
						still
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bm-setup",
				children: [players && onPlayers && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bm-setup__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "bm-setup__title",
							id: "bm-players-title",
							children: TEXT.playersTitle
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "group",
							"aria-labelledby": "bm-players-title",
							className: "bm-seg bm-seg--3",
							children: PLAYER_CHOICES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "bm-seg__opt",
								"aria-pressed": players.mode === c.mode,
								"aria-label": c.label,
								onClick: () => onPlayers(c.mode === "bot" ? {
									mode: "bot",
									level: players.mode === "bot" ? players.level : "easy"
								} : { mode: c.mode }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayersIcon, { mode: c.mode }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bm-seg__label",
									children: c.label
								})]
							}, c.mode))
						}),
						players.mode === "bot" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bm-level",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bm-level__title",
								id: "bm-level-title",
								children: TEXT.levelTitle
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								role: "group",
								"aria-labelledby": "bm-level-title",
								className: "bm-chips",
								children: BOT_LEVEL_IDS.map((level) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "bm-chip",
									"aria-pressed": players.level === level,
									onClick: () => onPlayers({
										mode: "bot",
										level
									}),
									children: BOT_LEVEL_NAMES[level]
								}, level))
							})]
						}),
						players.mode !== "solo" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "bm-setup__note",
							children: players.mode === "pass" ? TEXT.playersPassHelp : TEXT.playersBotHelp
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bm-setup__box",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "bm-setup__title",
						id: "bm-size-title",
						children: TEXT.sizeTitle
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "group",
						"aria-labelledby": "bm-size-title",
						className: "bm-seg bm-seg--3",
						children: BOARD_SIZES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "bm-seg__opt",
							"aria-pressed": s === size,
							"aria-label": SIZE_NAMES[s],
							onClick: () => setSize(s),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GridIcon, { size: s }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bm-seg__label",
									children: SIZE_NAMES[s]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bm-seg__sub",
									"aria-hidden": "true",
									children: TEXT.cards(BOARD_PAIRS[s] * 2)
								})
							]
						}, s))
					})]
				})]
			}),
			SHELVES.map((shelf) => {
				const onShelf = BOND_SETS.filter((b) => b.shelf === shelf.id);
				const sets = [...onShelf.filter((b) => b.id === suggested?.bondId), ...onShelf.filter((b) => b.id !== suggested?.bondId)];
				if (sets.length === 0) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `bm-shelf bm-shelf--${shelf.id}`,
					role: "group",
					"aria-label": shelf.name,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "bm-shelf__name",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Painted, {
							src: shelfIcon(shelf.id),
							fallback: "",
							className: "bm-shelf__pic"
						}), shelf.name]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bm-shelf__sets",
						children: sets.map((set) => {
							const mine = stars?.[set.id];
							const best = mine ? BOARD_SIZES.filter((s) => mine[s]).map((s) => TEXT.bestStarsLine(SIZE_NAMES[s], mine[s])).join(", ") : "";
							const here = mine?.[size] ?? 0;
							const [a, b] = examplePair(set);
							const why = suggested?.bondId === set.id ? suggested.why : null;
							const badge = why ? TEXT.suggest[why] : null;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: badge ? "bm-bond bm-bond--suggested" : "bm-bond",
								"data-key": (keyOf.get(set.id) ?? 99) <= 9 ? String(keyOf.get(set.id)) : void 0,
								"aria-label": (why ? `${TEXT.suggestSpoken[why]}: ` : "") + TEXT.bondButton(set.label, size, pairsOnBoard(set, size)) + (best ? `. ${TEXT.bestStarsLabel}: ${best}` : ""),
								onClick: () => onPick(set, size),
								children: [
									(keyOf.get(set.id) ?? 99) <= 9 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(keyOf.get(set.id)) }),
									badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bm-bond__badge",
										"aria-hidden": "true",
										"data-testid": "bond-suggested",
										children: badge
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `bm-bond__target${targetText(set).length >= 4 ? " bm-bond__target--long" : ""}`,
										"aria-hidden": "true",
										children: targetText(set)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "bm-bond__body",
										"aria-hidden": "true",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bm-bond__label",
											children: set.label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "bm-bond__example",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Value, { text: a }),
												" + ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Value, { text: b })
											]
										})]
									}),
									mine && Object.keys(mine).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bm-bond__stars",
										"aria-hidden": "true",
										"data-testid": `stars-${set.id}`,
										title: best,
										children: [
											1,
											2,
											3
										].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: n <= here ? "bm-bond__star bm-bond__star--on" : "bm-bond__star",
											children: "★"
										}, n))
									})
								]
							}, set.id);
						})
					})]
				}, shelf.id);
			})
		]
	});
}
//#endregion
//#region src/games/bond-match/Finish.tsx
/** Stars as words as well as shapes: gold, silver or bronze is said, never just coloured. */
function Finish({ save, setLabel, score, recorded, onAgain, onAnother }) {
	const { best } = recorded;
	const still = useReducedMotion();
	const say = useBella();
	(0, import_react.useEffect)(() => say(finishLines(score.stars)), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `bm-finish bm-finish--${score.stars}${still ? " bm-finish--still" : ""}`,
		"aria-labelledby": "bm-finish-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bm-finish__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "bm-finish-title",
						className: "bm-finish__title",
						children: TEXT.finishTitle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bm-finish__set",
						children: setLabel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `bm-stars bm-stars--${score.stars}`,
						role: "img",
						"aria-label": TEXT.starsLine(score.stars),
						children: [
							(recorded.newFlips || recorded.newTime) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Burst, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "bm-stars__row",
								"aria-hidden": "true",
								children: [[
									1,
									2,
									3
								].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Starfish, {
									on: n <= score.stars,
									medal: MEDALS[score.stars]
								}, n)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pip, {
									pose: "cheer",
									className: "bm-finish__pip",
									still
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bm-stars__name",
								"aria-hidden": "true",
								children: STAR_NAMES[score.stars]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "bm-finish__facts",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: TEXT.flips }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						"data-testid": "finish-flips",
						children: score.flips
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: TEXT.time }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						"data-testid": "finish-time",
						children: clock(score.seconds)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: TEXT.fewest }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: score.minFlips })] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bm-finish__best",
				"data-testid": "best-line",
				children: [
					recorded.newFlips && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bm-finish__new",
						children: ["🎉 ", TEXT.newBestFlips]
					}),
					recorded.newTime && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bm-finish__new",
						children: ["🎉 ", TEXT.newBestTime]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: TEXT.bestLine(best.flips, best.seconds) }),
					!recorded.before && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bm-finish__soft",
						children: TEXT.firstGame
					})
				]
			}),
			save && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: `bm-finish__save bm-finish__save--${save.status}`,
				role: "status",
				"data-testid": "save-line",
				children: [
					save.status === "saving" && TEXT.saving,
					save.status === "later" && TEXT.saveLater,
					save.status === "saved" && (save.points ? TEXT.savedPoints(save.points) : save.points === 0 ? TEXT.savedNoPoints : TEXT.savedLine)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bm-finish__buttons",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--primary",
					"data-key": "enter",
					onClick: onAgain,
					children: TEXT.again
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					"data-key": "esc",
					onClick: onAnother,
					children: TEXT.another
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "bm-finish__how",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: TEXT.howStars }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bm-finish__rule",
						"data-testid": "stars-rule",
						children: TEXT.starsRule(STAR_CONFIG.goldWithin, STAR_CONFIG.silverWithin)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bm-finish__min",
						children: TEXT.minHint(score.minFlips)
					})
				]
			})
		]
	});
}
/** The end of a two-player or computer game: who won and the pairs each found. No stars: those are for solo games. */
function VersusFinish({ save, setLabel, players, pairs, winner, onAgain, onAnother }) {
	const still = useReducedMotion();
	const say = useBella();
	(0, import_react.useEffect)(() => say(versusFinishLines(players, winner)), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `bm-finish bm-finish--versus${winner === "tie" ? " bm-finish--tie" : ` bm-finish--won${winner}`}${still ? " bm-finish--still" : ""}`,
		"aria-labelledby": "bm-finish-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bm-finish__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "bm-finish-title",
						className: "bm-finish__title",
						"data-testid": "winner",
						children: TEXT.winner(players, winner)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bm-finish__set",
						children: setLabel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `bm-buckets bm-buckets--${winner === "tie" ? "tie" : `won${winner}`}`,
						"aria-hidden": "true",
						children: [[0, 1].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bucket, {
							name: playerName(players, p),
							pairs: pairs[p],
							won: winner === p,
							player: p
						}, p)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pip, {
							pose: "cheer",
							className: "bm-finish__pip bm-buckets__pip",
							still
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "bm-finish__pairs bm-sr",
				"data-testid": "pairs-score",
				children: TEXT.pairsScore(players, pairs)
			}),
			save && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: `bm-finish__save bm-finish__save--${save.status}`,
				role: "status",
				"data-testid": "save-line",
				children: [
					save.status === "saving" && TEXT.saving,
					save.status === "later" && TEXT.saveLater,
					save.status === "saved" && (save.points ? TEXT.savedPoints(save.points) : save.points === 0 ? TEXT.savedNoPointsVersus : TEXT.savedLine)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bm-finish__buttons",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--primary",
					"data-key": "enter",
					onClick: onAgain,
					children: TEXT.again
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					"data-key": "esc",
					onClick: onAnother,
					children: TEXT.another
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "bm-finish__soft",
				children: TEXT.versusNote
			})
		]
	});
}
var MEDALS = {
	3: "gold",
	2: "silver",
	1: "bronze"
};
/** One star: a painted starfish in the medal's colour (a faded one for a star not won), or the CSS star until it's painted. */
function Starfish({ on, medal }) {
	const src = starfish(on ? medal : "silver");
	const [failed, setFailed] = (0, import_react.useState)(false);
	const cls = `bm-star${on ? " bm-star--on" : ""}`;
	if (!src || failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cls,
		children: "★"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `${cls} bm-star--painted`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "bm-star__img",
			src,
			alt: "",
			draggable: false,
			onError: () => setFailed(true)
		})
	});
}
/** A little burst of sparkles behind the starfish for a new best (the match sparkle, or CSS specks until it's painted). */
function Burst() {
	const src = fx("sparkle");
	const [failed, setFailed] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `bm-burst${src && !failed ? " bm-burst--painted" : ""}`,
		"aria-hidden": "true",
		"data-testid": "bm-burst",
		children: src && !failed && [
			0,
			1,
			2
		].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: `bm-burst__img bm-burst__img--${n}`,
			src,
			alt: "",
			onError: () => setFailed(true)
		}, n))
	});
}
/** A player's shell bucket, their name and pairs drawn on top in code. The winner's bucket is bigger and has a ribbon. */
function Bucket({ name, pairs, won, player }) {
	const src = bucket();
	const [failed, setFailed] = (0, import_react.useState)(false);
	const painted = src && !failed;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `bm-bucket bm-bucket--p${player}${won ? " bm-bucket--won" : ""}`,
		children: [
			won && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bm-bucket__ribbon",
				children: TEXT.winnerRibbon
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: `bm-bucket__pic${painted ? " bm-bucket__pic--painted" : ""}`,
				children: [painted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "bm-bucket__img",
					src,
					alt: "",
					draggable: false,
					onError: () => setFailed(true)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bm-bucket__pairs",
					children: pairs
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bm-bucket__name",
				children: name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bm-bucket__word",
				children: pairs === 1 ? TEXT.pairWord : TEXT.pairsWord
			})
		]
	});
}
//#endregion
//#region src/games/bond-match/BondMatchPlay.tsx
/** A new seed for each game. It is picked here, in the screen: the engine in shared/ never picks one. */
var randomSeed = () => Math.floor(Math.random() * (MAX_SEED + 1));
var newRunId = () => crypto.randomUUID();
var starsBySet = (bests) => {
	const out = {};
	for (const b of bests) (out[b.bondId] ??= {})[b.size] = b.stars;
	return out;
};
/** Picker, board and finish. With a saver, finished games go to the server; bests are also kept in this browser. */
function BondMatchPlay({ makeSeed = randomSeed, mismatchMs, finishMs, saver, makeRunId = newRunId, random, botMs, botAfterMismatchMs, suggested }) {
	const [screen, setScreen] = (0, import_react.useState)({ name: "pick" });
	const [players, setPlayers] = (0, import_react.useState)({ mode: "solo" });
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef);
	const [lastSize, setLastSize] = (0, import_react.useState)("medium");
	const [saved, setSaved] = (0, import_react.useState)();
	const [saves, setSaves] = (0, import_react.useState)(0);
	const [stars, setStars] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		let live = true;
		saver?.loadBests().then((bests) => {
			if (live && bests) setStars(starsBySet(bests));
		});
		return () => {
			live = false;
		};
	}, [saver]);
	const start = (set, size) => {
		setSaved(void 0);
		setLastSize(size);
		setScreen({
			name: "play",
			set,
			size,
			seed: makeSeed(),
			runId: makeRunId(),
			players
		});
	};
	function save(set, size, seed, runId, game, mode) {
		if (!saver) return;
		setSaved({ status: "saving" });
		saver.save({
			runId,
			seed,
			bondId: set.id,
			size,
			flips: [...game.state.log],
			seconds: game.score.seconds,
			mode
		}).then((result) => {
			if (result === null) setSaved({ status: "later" });
			else if (result.status === "invalid") setSaved(void 0);
			else {
				setSaved({
					status: "saved",
					points: result.points
				});
				setSaves((n) => n + 1);
				const best = result.best;
				if (best) setStars((was) => ({
					...was,
					[set.id]: {
						...was[set.id],
						[size]: best.stars
					}
				}));
			}
		}, () => setSaved({ status: "later" }));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `bm-window bm-window--${screen.name}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beach, { place: screen.name === "play" ? "pool-day" : screen.name === "done" ? "sunset" : "beach" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bm",
			ref: rootRef,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: screen.name === "play" ? "bm-top bm-top--play" : "bm-top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "bm-title",
						children: TEXT.name
					}), screen.name !== "play" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
				}),
				screen.name === "pick" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "portrait" }),
				screen.name === "pick" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BondPicker, {
					initialSize: lastSize,
					onPick: start,
					stars: saver ? stars : void 0,
					players,
					onPlayers: setPlayers,
					suggested
				}),
				screen.name === "play" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BondMatchGame, {
					set: screen.set,
					size: screen.size,
					seed: screen.seed,
					players: screen.players,
					random,
					botMs,
					botAfterMismatchMs,
					mismatchMs,
					finishMs,
					onQuit: () => setScreen({ name: "pick" }),
					onFinish: (game) => {
						const recorded = screen.players.mode === "solo" ? recordGame(screen.set.id, screen.size, game.score.flips, game.score.seconds) : null;
						setScreen({
							name: "done",
							set: screen.set,
							size: screen.size,
							game,
							recorded,
							players: screen.players
						});
						save(screen.set, screen.size, screen.seed, screen.runId, game, screen.players.mode);
					}
				}),
				screen.name === "done" && screen.game.versus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VersusFinish, {
					save: saved,
					setLabel: screen.set.label,
					players: screen.players,
					pairs: screen.game.versus.pairs,
					winner: screen.game.versus.winner,
					onAgain: () => start(screen.set, screen.size),
					onAnother: () => setScreen({ name: "pick" })
				}),
				screen.name === "done" && !screen.game.versus && screen.recorded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Finish, {
					save: saved,
					setLabel: screen.set.label,
					score: screen.game.score,
					recorded: screen.recorded,
					onAgain: () => start(screen.set, screen.size),
					onAnother: () => setScreen({ name: "pick" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["bond-match"],
					watch: saves || null,
					off: !saver
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["bond-match"],
					watch: saves || null,
					off: !saver
				})
			]
		})]
	});
}
/**
* The painted place behind every screen: the beach, looking down into the rock pool while playing, or the pool's edge
* at sunset on the finish. Until it's painted
* (or if it doesn't load) the CSS sky and sand show, and the board keeps its own CSS pool.
*/
function Beach({ place }) {
	const art = scene(place);
	const [failed, setFailed] = (0, import_react.useState)([]);
	const painted = art && !failed.includes(place);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `bm-beach bm-beach--${place}${painted ? " bm-beach--painted" : ""}`,
		"aria-hidden": "true",
		"data-testid": "bm-beach",
		children: painted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "bm-beach__img",
			src: art.src,
			srcSet: art.srcSet,
			sizes: "100vw",
			alt: "",
			onError: () => setFailed((was) => [...was, place])
		}, place)
	});
}
//#endregion
//#region src/games/bond-match/suggest.ts
/**
* Which bond the picker suggests (docs/BOND-MATCH-PLAN.md section 7, stage M.5). Read only: it looks at the student's maths focus
* and ladder place, as `my_ladder()` already gives them, and never writes anything maths-related. Bond Match is never evidence for
* the ladder (James, 19 and 20 Oct 2026).
*
* - A focus (a teacher's, or the student's own) on a skill with a bond set: the picker opens on that bond.
* - No focus, and the class has auto on: the bond for the student's place on the ladder is marked "Good for you now".
* - Otherwise nothing: the picker is exactly as before.
*/
/** Ladder skill → the bond sets that practise it, easiest first. Skills not listed have no bond set. */
var SKILL_BONDS = {
	"facts-10": [{ bond: "whole-10" }],
	"facts-20": [{ bond: "whole-20" }],
	"bonds-100": [{
		bond: "whole-100-tens",
		movesOnAt: "bond100:tens"
	}, { bond: "whole-100-any" }],
	"bonds-1000": [{
		bond: "whole-1000-hundreds",
		movesOnAt: "bond1000:hundreds"
	}, { bond: "whole-1000-tens" }],
	"add-tenths": [{ bond: "decimal-1-tenths" }],
	"decimal-bonds": [{
		bond: "decimal-1-hundredths",
		movesOnAt: "bondd1:hundredths"
	}, { bond: "decimal-10-tenths" }],
	"fraction-bonds": [{
		bond: "fraction-quarters",
		movesOnAt: "bondf1:small"
	}, { bond: "fraction-eighths" }]
};
var SECURE_BOX = 2;
function bondFor(skillId, facts) {
	const steps = SKILL_BONDS[skillId];
	if (!steps) return null;
	const folded = foldBondPairs(facts);
	const box = (key) => folded.find((f) => f.key === key)?.box ?? 0;
	return (steps.find((s) => !s.movesOnAt || box(s.movesOnAt) < SECURE_BOX) ?? steps[steps.length - 1]).bond;
}
/** The bond to open on, or null for none. `ladder` is what `my_ladder()` said (null when it couldn't be read). */
function suggestBond(ladder, now = /* @__PURE__ */ new Date()) {
	if (!ladder) return null;
	const focus = currentFocus(ladder.focus, now);
	const info = focus.ladder;
	if (hasFocus(focus)) {
		const wanted = new Set(focus.skills);
		for (const skill of LADDER) {
			const bondId = wanted.has(skill.id) ? bondFor(skill.id, ladder.facts) : null;
			if (bondId) return {
				bondId,
				why: isTeacherFocus(focus) ? "teacher" : "own"
			};
		}
		return null;
	}
	if (!info?.on) return null;
	const current = placeProgress(ladder.facts, info, ladder.settings).current;
	const at = current ? LADDER.findIndex((s) => s.id === current.id) : LADDER.length - 1;
	for (let i = at; i >= 0; i--) {
		const bondId = bondFor(LADDER[i].id, ladder.facts);
		if (bondId) return {
			bondId,
			why: "auto"
		};
	}
	return null;
}
//#endregion
//#region src/games/bond-match/BondMatchHub.tsx
/**
* Bond Match inside the hub: finished games are saved for the signed-in student (and queued if the server can't be reached).
* The student's maths focus and ladder place are only read, to suggest a bond; Bond Match never writes anything maths-related.
*/
function BondMatchHub({ level }) {
	const { profile } = useAuth();
	const player = profile?.id;
	const saver = (0, import_react.useMemo)(() => player ? makeSaver(player) : void 0, [player]);
	const [suggested, setSuggested] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!player) return;
		let live = true;
		fetchMyLadder().then((ladder) => {
			if (live) setSuggested(suggestBond(ladder));
		}, () => void 0);
		return () => {
			live = false;
		};
	}, [player]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BondMatchPlay, {
		level,
		saver,
		suggested
	});
}
//#endregion
export { BondMatchHub };
