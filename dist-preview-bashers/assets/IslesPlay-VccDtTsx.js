import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Ha as IslesError, za as liveIsles } from "./registry-CrLE76EO.js";
import { n as UNLIMITED_LABEL } from "./unlimited-D6gB6xjU.js";
import { A as WORKSHOP_CRYSTALS, C as KEEPERS, D as LIGHTHOUSE, E as LEVEL_TIMES, O as PLOT_KINDS, S as GIFTS, T as LEVEL_CRYSTALS, _ as COINS, b as FAIR_WIND, g as BUILD_COINS, h as BASES, k as START, v as DECORATIONS, w as LATER_WIN_PRIZE, x as FIRST_WIN_PRIZE, y as DECORATION_PLACES } from "./engine-L9p6a3vm.js";
import "./serverQuestions-Cgvqi0_2.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as useKeyLabels } from "./keyLabels-CTismscV.js";
import { E as hasUnlock, g as century_lookout_default, n as useCenturyDays, t as CenturyLock } from "./unlocks-BMuyowh_.js";
import { n as useOpenFromHub } from "./useAskFromHub-ByxiFns4.js";
//#region shared/isles/themes.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var THEMES = [
	"sky",
	"frost",
	"shore",
	"ember",
	"ngahere",
	"matariki",
	"oasis",
	"coral",
	"candy"
];
var SKY_BUILDINGS = {
	farm: "Farm",
	mine: "Mine",
	dock: "Dock",
	house: "House",
	workshop: "Workshop",
	library: "Library"
};
var SKY_DECOR = {
	flowers: "Flower beds",
	bench: "Picnic bench",
	lantern: "Stone lantern",
	cherry: "Cherry blossom tree",
	chimes: "Wind chimes",
	bridge: "Little bridge",
	fountain: "Fountain",
	balloon: "Hot-air balloon",
	rainbow: "Rainbow arch",
	flags: "Sail flags",
	arch: "Welcome arch",
	telescope: "Star telescope"
};
var decor = (names) => Object.fromEntries(Object.keys(SKY_DECOR).map((id, i) => [id, names[i]]));
var buildings = (names) => Object.fromEntries(Object.keys(SKY_BUILDINGS).map((id, i) => [id, names[i]]));
var THEME = {
	sky: {
		id: "sky",
		name: "Sky Isle",
		line: "Green meadows, cottages and windmills in the clouds.",
		landmark: "Sky Lighthouse",
		done: "Your Sky Lighthouse is lit!",
		doneWord: "lit",
		buildings: SKY_BUILDINGS,
		decorations: SKY_DECOR,
		filter: "none",
		sky: "linear-gradient(#bfe3ff, #fdf6e3)"
	},
	frost: {
		id: "frost",
		name: "Frost Isle",
		line: "Snow, igloos and the northern lights.",
		landmark: "Aurora Beacon",
		done: "Your Aurora Beacon lights up the sky!",
		doneWord: "glowing",
		buildings: buildings([
			"Snow greenhouse",
			"Ice crystal mine",
			"Iceberg dock",
			"Igloo",
			"Snow windmill",
			"Frost library"
		]),
		decorations: decor([
			"Snowman",
			"Ice bench",
			"Icicle lantern",
			"Snowy pine",
			"Ice chimes",
			"Frozen bridge",
			"Frozen fountain",
			"Aurora balloon",
			"Northern-lights arch",
			"Penguin flags",
			"Snow arch",
			"Aurora telescope"
		]),
		filter: "saturate(0.5) hue-rotate(170deg) brightness(1.15)",
		sky: "linear-gradient(#cfe8ff, #eef7ff)"
	},
	shore: {
		id: "shore",
		name: "Sunny Shores",
		line: "Golden sand, rock pools and a beach bach.",
		landmark: "Great Sandcastle",
		done: "The flag flies on your Great Sandcastle!",
		doneWord: "finished",
		buildings: buildings([
			"Fruit grove",
			"Pearl cave",
			"Surf jetty",
			"Bach",
			"Surfboard shed",
			"Shell library"
		]),
		decorations: decor([
			"Sandcastle",
			"Beach umbrella",
			"Shell lantern",
			"Pōhutukawa tree",
			"Shell chimes",
			"Driftwood bridge",
			"Rock pool",
			"Giant kite",
			"Whale-spout arch",
			"Beach bunting",
			"Surfboard arch",
			"Spyglass"
		]),
		filter: "sepia(0.45) saturate(1.3) brightness(1.08)",
		sky: "linear-gradient(#8fd8f0, #fff1c4)"
	},
	ember: {
		id: "ember",
		name: "Ember Isle",
		line: "Black rock, glowing lava and steam.",
		landmark: "Phoenix Nest",
		done: "Your phoenix has hatched!",
		doneWord: "hatched",
		buildings: buildings([
			"Hot-spring garden",
			"Obsidian mine",
			"Basalt dock",
			"Stone hut",
			"Lava forge",
			"Ember observatory"
		]),
		decorations: decor([
			"Glowing rocks",
			"Stone bench",
			"Lava lantern",
			"Fire-flower bush",
			"Obsidian chimes",
			"Stone bridge",
			"Geyser",
			"Steam balloon",
			"Lava-glow arch",
			"Ember flags",
			"Basalt gate",
			"Lava telescope"
		]),
		filter: "sepia(0.6) hue-rotate(-30deg) saturate(1.6) brightness(0.85)",
		sky: "linear-gradient(#ffb38a, #5a2d2d)"
	},
	ngahere: {
		id: "ngahere",
		name: "Ngahere Isle",
		line: "Giant kauri, ferns, tūī and kererū.",
		landmark: "Singing Tree",
		done: "Your Singing Tree is in bloom!",
		doneWord: "blooming",
		buildings: buildings([
			"Kūmara garden",
			"Glow-worm cave",
			"River landing",
			"Treehouse",
			"Water-wheel mill",
			"Treetop library"
		]),
		decorations: decor([
			"Ferns",
			"Log bench",
			"Glow-worm lantern",
			"Kauri sapling",
			"Tūī feeder",
			"Rope bridge",
			"Waterfall",
			"Kererū nest",
			"Fern arch",
			"Leaf flags",
			"Fern gateway",
			"Canopy lookout"
		]),
		filter: "saturate(1.4) hue-rotate(15deg) brightness(0.92)",
		sky: "linear-gradient(#cde8c8, #7fae86)"
	},
	matariki: {
		id: "matariki",
		name: "Matariki Isle",
		line: "Stars, moonlight and glowing mushrooms.",
		landmark: "Star Kite",
		done: "Your Star Kite flies and the nine stars shine!",
		doneWord: "flying",
		buildings: buildings([
			"Moon garden",
			"Star crystal mine",
			"Moonbeam dock",
			"Lantern house",
			"Star workshop",
			"Stargazer library"
		]),
		decorations: decor([
			"Glowing mushrooms",
			"Moon bench",
			"Paper lantern",
			"Glowing tree",
			"Star chimes",
			"Moonbeam bridge",
			"Wishing well",
			"Ruru perch",
			"Star arch",
			"Star flags",
			"Lantern gate",
			"Star telescope"
		]),
		filter: "hue-rotate(200deg) saturate(0.8) brightness(0.75)",
		sky: "linear-gradient(#0d1b3d, #2e3f7a)"
	},
	oasis: {
		id: "oasis",
		name: "Oasis Isle",
		line: "Sand dunes, palm trees and a cool blue pool.",
		landmark: "Sun Fountain",
		done: "Your Sun Fountain bursts into life!",
		doneWord: "flowing",
		buildings: buildings([
			"Date-palm garden",
			"Sandstone quarry",
			"Oasis dock",
			"Sandstone house",
			"Sun workshop",
			"Dome library"
		]),
		decorations: decor([
			"Cactus pots",
			"Rug and cushions",
			"Brass lantern",
			"Palm tree",
			"Bell chimes",
			"Stone bridge",
			"Oasis pool",
			"Flying carpet",
			"Sun arch",
			"Silk flags",
			"Palm gate",
			"Sundial"
		]),
		filter: "sepia(0.7) saturate(1.5) hue-rotate(-10deg)",
		sky: "linear-gradient(#ffd98a, #fff4d6)"
	},
	coral: {
		id: "coral",
		name: "Coral Isle",
		line: "Coral, bubbles and a sunken pearl palace.",
		landmark: "Pearl Palace",
		done: "Your Pearl Palace opens on a glowing pearl!",
		doneWord: "open",
		buildings: buildings([
			"Kelp farm",
			"Pearl mine",
			"Submarine dock",
			"Bubble house",
			"Coral workshop",
			"Shell library"
		]),
		decorations: decor([
			"Sea anemones",
			"Clam bench",
			"Jellyfish lantern",
			"Coral tree",
			"Bubble chimes",
			"Sea-glass bridge",
			"Treasure chest",
			"Little submarine",
			"Whale arch",
			"Fin flags",
			"Coral gate",
			"Periscope"
		]),
		filter: "hue-rotate(140deg) saturate(1.3)",
		sky: "linear-gradient(#6fd3e6, #1d5f8a)"
	},
	candy: {
		id: "candy",
		name: "Candy Isle",
		line: "Gingerbread houses and chocolate fountains.",
		landmark: "Giant Birthday Cake",
		done: "Your Giant Birthday Cake candles are lit!",
		doneWord: "lit",
		buildings: buildings([
			"Candy-cane field",
			"Chocolate mine",
			"Lolly-boat dock",
			"Gingerbread house",
			"Sweet factory",
			"Cake library"
		]),
		decorations: decor([
			"Lollipops",
			"Marshmallow bench",
			"Gumdrop lantern",
			"Candy-floss tree",
			"Candy chimes",
			"Wafer bridge",
			"Chocolate fountain",
			"Cupcake balloon",
			"Lolly rainbow",
			"Lolly flags",
			"Gingerbread gate",
			"Sprinkle telescope"
		]),
		filter: "hue-rotate(290deg) saturate(1.4) brightness(1.1)",
		sky: "linear-gradient(#ffd1ec, #c9e9ff)"
	}
};
//#endregion
//#region shared/isles/engine.ts
/**
* Sky Isles' rules (docs/ISLES-RULES.md, docs/ISLES-COSY-PLAN.md), as pure functions: the same island, choices and
* random numbers always give the same next turn. The server plays every turn with these; the preview runs the same
* functions in the browser.
*
* A turn, in order: collect (with the fair wind if the sky pilot's question was right), the pupil's building (each
* choice checked against the island as it stands at that moment), then the end of the turn (islanders moving in, lucky
* weather). Nothing ever goes wrong: there is no food to run out, nobody leaves and the weather is only ever good.
* Collect has no luck in it, so the browser can show it before the pupil builds; only the end of the turn uses `random`.
*/
function spotCount(island) {
	return island.spots.length;
}
/** The levels of every building of this kind added up: what the island's Farms (or Mines...) make, in level 1 Farms. */
function levels(island, kind) {
	return island.spots.reduce((sum, spot) => spot.kind === kind ? sum + spot.level : sum, 0);
}
/** How many buildings of this kind (or empty spots) there are, whatever their levels. */
function count(island, kind) {
	return island.spots.filter((spot) => spot.kind === kind).length;
}
/** Can land still be anchored? Only until Grand Isle: the biggest painted island has GRAND_ISLE spots. */
function landCanCome(island) {
	return spotCount(island) < 16;
}
function isGrandIsle(island) {
	return spotCount(island) >= 16;
}
/** Does the island own this decoration (on a place or on the shelf)? The helps work either way. */
function owns(island, id) {
	return island.decorations.some((d) => d.id === id);
}
function decoration(id) {
	return DECORATIONS.find((d) => d.id === id);
}
/** Which of the five island bases the art draws for this many spots (0 Little to 4 Grand). */
function baseOf(island) {
	const i = BASES.findIndex((most) => spotCount(island) <= most);
	return i < 0 ? BASES.length - 1 : i;
}
/** Does the island have its sky garden (the Lighthouse is lit)? */
function hasGarden(island) {
	return island.lighthouse >= LIGHTHOUSE.length;
}
/** Decoration places now: they grow with the base, and the sky garden's come after the island's. */
function placeCount(island) {
	return DECORATION_PLACES[baseOf(island)] + (hasGarden(island) ? 20 : 0);
}
/** Sky-boats for racing: one for every Dock level, plus the two every island starts with. */
function boatsOf(island) {
	return 2 + levels(island, "dock");
}
/** What the next chunk of land costs: always the same. */
function chunkPrice(_island) {
	return 300;
}
/** What raising the building on this spot one level costs, or null if it can't be raised. */
function raisePrice(island, spot) {
	const here = island.spots[spot];
	if (!here || here.kind === "empty" || here.level >= 3) return null;
	const next = here.level + 1;
	return {
		coins: BUILD_COINS[here.kind] * LEVEL_TIMES[next],
		crystals: LEVEL_CRYSTALS[next]
	};
}
/** Islanders the island has room for. */
function room(island) {
	return levels(island, "house") * 20 + (spotCount(island) - count(island, "house")) * 2;
}
/** Whole sky crystals (they're kept in quarters). */
var wholeCrystals = (island) => Math.floor(island.crystals);
function newIsland() {
	return {
		turn: 0,
		spots: START.spots.map((kind) => ({
			kind,
			level: kind === "empty" ? 0 : 1
		})),
		coins: START.coins,
		crystals: START.crystals,
		islanders: START.islanders,
		decorations: [],
		lighthouse: 0,
		breeze: false,
		turnsLeft: 6,
		driftLeft: 1,
		racesToday: 0,
		winsToday: 0,
		racedWith: [],
		challengedToday: 0,
		racedTurn: -1,
		racesWon: 0
	};
}
var themeOf = (island) => island.theme ?? "sky";
function collect(island, windy) {
	const wind = windy ? FAIR_WIND : 1;
	const coins = Object.fromEntries(PLOT_KINDS.map((kind) => [kind, levels(island, kind) * COINS[kind]]));
	const made = PLOT_KINDS.reduce((sum, kind) => sum + coins[kind], 0);
	const crystals = Math.floor(levels(island, "workshop") * WORKSHOP_CRYSTALS * wind * 4) / 4;
	return {
		coins,
		wind: Math.floor(made * (wind - 1) + 1e-9),
		crystals,
		windy
	};
}
var coinsCollected = (c) => PLOT_KINDS.reduce((sum, kind) => sum + c.coins[kind], c.wind);
/** The island after collecting, before the pupil builds: what the browser shows on the Build step, and what
* `playTurn` checks the choices against. */
function beforeBuilding(island, windy) {
	const collected = collect(island, windy);
	return {
		island: {
			...island,
			coins: island.coins + coinsCollected(collected),
			crystals: island.crystals + collected.crystals
		},
		collected
	};
}
/** The decoration standing on this place, if any (its index in `decorations`). */
var onPlace = (island, place) => island.decorations.findIndex((d) => d.place === place);
var goodPlace = (island, place) => Number.isInteger(place) && place >= 0 && place < placeCount(island);
/** Why this choice can't be made on this island now, or null if it can. */
function problemWith(island, action) {
	switch (action.kind) {
		case "anchor":
			if (!landCanCome(island)) return "island-full";
			if (island.driftLeft < 1) return "no-drift";
			return island.coins < chunkPrice(island) ? "not-enough-coins" : null;
		case "build": {
			if (!PLOT_KINDS.includes(action.plot)) return "bad-choice";
			const here = Number.isInteger(action.spot) ? island.spots[action.spot] : void 0;
			if (!here) return "no-such-spot";
			if (action.plot === here.kind) return "same-plot";
			return island.coins < BUILD_COINS[action.plot] ? "not-enough-coins" : null;
		}
		case "raise": {
			const here = Number.isInteger(action.spot) ? island.spots[action.spot] : void 0;
			if (!here) return "no-such-spot";
			if (here.kind === "empty") return "nothing-to-raise";
			const price = raisePrice(island, action.spot);
			if (!price) return "top-level";
			if (island.coins < price.coins) return "not-enough-coins";
			return island.crystals < price.crystals ? "not-enough-crystals" : null;
		}
		case "decorate": {
			const d = decoration(action.id);
			if (!d) return "bad-choice";
			if ("help" in d && owns(island, action.id)) return "already-have";
			if (!goodPlace(island, action.place)) return "no-such-place";
			if (onPlace(island, action.place) >= 0) return "place-taken";
			if (island.coins < d.coins) return "not-enough-coins";
			return island.crystals < d.crystals ? "not-enough-crystals" : null;
		}
		case "move": {
			if (!Number.isInteger(action.decoration) || !island.decorations[action.decoration]) return "bad-choice";
			if (action.place === null) return null;
			if (!goodPlace(island, action.place)) return "no-such-place";
			const there = onPlace(island, action.place);
			return there >= 0 && there !== action.decoration ? "place-taken" : null;
		}
		case "lighthouse": {
			if (!isGrandIsle(island)) return "not-grand-yet";
			const stage = LIGHTHOUSE[island.lighthouse];
			if (!stage) return "lighthouse-done";
			if (island.coins < stage.coins) return "not-enough-coins";
			return island.crystals < stage.crystals ? "not-enough-crystals" : null;
		}
		default: return "bad-choice";
	}
}
/** Makes one choice. Call problemWith first: this doesn't check. */
function apply(island, action) {
	switch (action.kind) {
		case "anchor": return {
			...island,
			coins: island.coins - chunkPrice(island),
			driftLeft: island.driftLeft - 1,
			spots: [...island.spots, {
				kind: "empty",
				level: 0
			}]
		};
		case "build": return {
			...island,
			coins: island.coins - BUILD_COINS[action.plot],
			spots: island.spots.map((spot, i) => i === action.spot ? {
				kind: action.plot,
				level: 1
			} : spot)
		};
		case "raise": {
			const price = raisePrice(island, action.spot);
			return {
				...island,
				coins: island.coins - price.coins,
				crystals: island.crystals - price.crystals,
				spots: island.spots.map((spot, i) => i === action.spot ? {
					...spot,
					level: spot.level + 1
				} : spot)
			};
		}
		case "decorate": {
			const d = decoration(action.id);
			return {
				...island,
				coins: island.coins - d.coins,
				crystals: island.crystals - d.crystals,
				decorations: [...island.decorations, {
					id: action.id,
					place: action.place
				}]
			};
		}
		case "move": return {
			...island,
			decorations: island.decorations.map((d, i) => i === action.decoration ? {
				...d,
				place: action.place
			} : d)
		};
		case "lighthouse": {
			const stage = LIGHTHOUSE[island.lighthouse];
			return {
				...island,
				coins: island.coins - stage.coins,
				crystals: island.crystals - stage.crystals,
				lighthouse: island.lighthouse + 1
			};
		}
	}
}
/** What a finished island is worth, for the Hall of the Skies (never anything about maths): 10 a spot, 5 a building
* level, 1 for every 5 islanders, a tenth of each decoration's coin price, 50 a Lighthouse stage. */
function islandWorth(island) {
	const allLevels = island.spots.reduce((sum, spot) => sum + spot.level, 0);
	const decorated = island.decorations.reduce((sum, d) => sum + Math.floor((decoration(d.id)?.coins ?? 0) / 10), 0);
	return spotCount(island) * 10 + allLevels * 5 + Math.floor(island.islanders / 5) + decorated + island.lighthouse * 50;
}
//#endregion
//#region shared/isles/race.ts
/** The Gull Riders' id, used where a classmate's island id would go. */
var GULL_RIDERS = "gull-riders";
/**
* Why this island can't race this opponent now, or null if it can. `opponent` is a classmate's island (with its id),
* or GULL_RIDERS, who are always free.
*/
function raceProblem(island, opponent, myId) {
	if (island.turnsLeft < 1) return "no-turns";
	if (island.racesToday >= 2) return "no-races-left";
	if (island.racedTurn === island.turn) return "raced-this-turn";
	if (opponent === "gull-riders") return null;
	if (opponent.id === myId) return "own-island";
	if (island.racedWith.includes(opponent.id)) return "raced-them-today";
	if (opponent.island.turn < 12) return "calm-start";
	return opponent.island.challengedToday >= 3 ? "challenged-enough" : null;
}
/**
* Where the race stops for each question: the leg each stop comes after, spread evenly (with 3 questions and 8 legs,
* after legs 2, 4 and 6, so a quarter, a half and three quarters of the way). Stop k is at k / (RACE_QUESTIONS + 1).
*/
var RACE_STOPS = Array.from({ length: 3 }, (_, i) => Math.round((i + 1) * 8 / 4));
//#endregion
//#region shared/isles/nextStep.ts
/**
* Pip's next step (docs/ISLES-COSY-PLAN.md, section 13): the one thing a pupil should do now, in one short sentence
* with real names and numbers, worked out fresh from the island each time it changes. The first rule that fits wins.
* `target` names the button it means (a `data-pip` name on screen), so "Show me" can light it up.
*
* Words are kept plain, for a 9-year-old reading on their own.
*/
var KIND_NAME = {
	farm: "Farm",
	mine: "Mine",
	dock: "Dock",
	house: "House",
	workshop: "Workshop",
	library: "Library"
};
var coins = (n) => `${n.toLocaleString("en-NZ")} coin${n === 1 ? "" : "s"}`;
var crystals = (n) => `${n} sky crystal${n === 1 ? "" : "s"}`;
var price = (p) => p.crystals ? `${coins(p.coins)} and ${crystals(p.crystals)}` : coins(p.coins);
/** What to build on an empty spot: a House when the island is nearly full, one Workshop for crystals, and otherwise
* null: the pupil's choice (the coin buildings earn about the same, so it doesn't matter which; James, 16 Nov 2026). */
function wantedKind(island) {
	if (room(island) - island.islanders <= 2) return "house";
	if (count(island, "workshop") === 0) return "workshop";
	return null;
}
/** The cheapest building: enough coins for this builds something. */
var CHEAPEST_BUILD = Math.min(...Object.values(BUILD_COINS));
/** What building `kind` costs (null: any building, so the cheapest). */
var buildPrice = (kind) => kind ? BUILD_COINS[kind] : CHEAPEST_BUILD;
/** "your empty spot", or "an empty spot" when there are more. */
function emptyWords(island) {
	return count(island, "empty") === 1 ? "your empty spot" : "an empty spot";
}
/** "your Mine", or "a Mine" when there are more. */
function buildingWords(island, kind) {
	return count(island, kind) === 1 ? `your ${KIND_NAME[kind]}` : `a ${KIND_NAME[kind]}`;
}
/** What raising a building to `level` does, in a few words. */
function raiseGain(kind, level) {
	const was = level - 1;
	switch (kind) {
		case "house": return `it will have room for ${20 * level} islanders instead of ${20 * was}`;
		case "workshop": return `it will make a sky crystal every ${Math.round(1 / (WORKSHOP_CRYSTALS * level) * 10) / 10} turns`;
		case "dock": return `it will earn ${COINS.dock * level} coins a turn and bring another sky-boat`;
		default: return `it will make ${COINS[kind] * level} coins a turn instead of ${COINS[kind] * was}`;
	}
}
/** The spot whose building is cheapest to raise now, among those the island can pay for. */
function bestRaise(island) {
	let best = null;
	island.spots.forEach((_, spot) => {
		const p = raisePrice(island, spot);
		if (!p || p.coins > island.coins || p.crystals > island.crystals) return;
		if (!best || p.coins < best.coins) best = {
			spot,
			...p
		};
	});
	return best;
}
/** The dearest decoration the island can pay for and has a free place for (helps first, once each). */
function decorationToBuy(island) {
	if (island.decorations.filter((d) => d.place !== null).length >= placeCount(island)) return null;
	const can = DECORATIONS.filter((d) => !("help" in d && owns(island, d.id)) && d.coins <= island.coins && d.crystals <= island.crystals);
	return can.find((d) => "help" in d) ?? can.sort((a, b) => b.coins - a.coins)[0] ?? null;
}
/** "Build a House on your empty spot for 25 coins so more islanders can move in." (fixed words, so Bella can read it)
* With no kind: build whatever they like. */
function buildLine(kind, oneEmpty) {
	if (!kind) return `Build any building you like on ${oneEmpty ? "your empty spot" : "an empty spot"}. They all help your island!`;
	const why = kind === "house" ? " so more islanders can move in" : kind === "workshop" ? " to make sky crystals" : "";
	return `Build a ${KIND_NAME[kind]} on ${oneEmpty ? "your empty spot" : "an empty spot"} for ${coins(BUILD_COINS[kind])}${why}.`;
}
var RESTING_LINE = "Your island is resting. See you tomorrow!";
var RACE_LINE = `Try a Sky Race! Your first win today brings ${coins(FIRST_WIN_PRIZE.coins)} and ${crystals(FIRST_WIN_PRIZE.crystals)}, and nobody loses anything.`;
var END_TURN_LINE = "Press End turn to collect what your island makes.";
/** `racesOn`: the class's teacher has Sky Races switched on (Pip never suggests a race that can't be had). */
function nextStep(island, racesOn = true) {
	if (island.turnsLeft < 1) return { say: RESTING_LINE };
	const empty = island.spots.findIndex((spot) => spot.kind === "empty");
	if (empty >= 0) {
		const kind = wantedKind(island);
		if (island.coins >= buildPrice(kind)) return {
			say: buildLine(kind, count(island, "empty") === 1),
			target: `spot-${empty}`
		};
	}
	const chunk = chunkPrice(island);
	const drifting = island.driftLeft > 0 && landCanCome(island);
	if (drifting && island.coins >= chunk) return {
		say: `A chunk of land is drifting by: anchor it for ${coins(chunk)} to get a new spot.`,
		target: "drift"
	};
	const stage = isGrandIsle(island) ? LIGHTHOUSE[island.lighthouse] : void 0;
	if (stage && island.coins >= stage.coins && island.crystals >= stage.crystals) return {
		say: `Build stage ${island.lighthouse + 1} of the ${THEME[themeOf(island)].landmark} for ${price(stage)}!`,
		target: "lighthouse"
	};
	const saveFor = stage ? stage.coins : drifting ? chunk : 0;
	const raise = bestRaise(island);
	if (raise && (saveFor === 0 || island.coins - raise.coins >= saveFor / 2)) {
		const here = island.spots[raise.spot];
		const kind = here.kind;
		return {
			say: `Raise ${buildingWords(island, kind)} to level ${here.level + 1} for ${price(raise)}: ${raiseGain(kind, here.level + 1)}.`,
			target: `spot-${raise.spot}`
		};
	}
	if (racesOn && island.racesToday === 0 && !raceProblem(island, "gull-riders", "")) return {
		say: RACE_LINE,
		target: "race"
	};
	const pretty = saveFor === 0 ? decorationToBuy(island) : null;
	if (pretty) {
		const does = "help" in pretty ? `: ${pretty.does}` : "";
		return {
			say: `You could put up a ${pretty.name} for ${price(pretty)}${does}.`,
			target: "decorate"
		};
	}
	if (stage) {
		const need = [stage.coins > island.coins ? `${stage.coins - island.coins} more coins` : "", stage.crystals > island.crystals ? `${stage.crystals - wholeCrystals(island)} more sky crystals` : ""].filter(Boolean);
		return {
			say: `Save up for stage ${island.lighthouse + 1} of the ${THEME[themeOf(island)].landmark}: you need ${need.join(" and ")}.`,
			target: "end-turn"
		};
	}
	if (empty >= 0) {
		const kind = wantedKind(island);
		const what = kind ? `a ${KIND_NAME[kind]}` : "something";
		return {
			say: `Save up ${coins(buildPrice(kind))} to build ${what} on ${emptyWords(island)} (you have ${coins(island.coins)}).`,
			target: "end-turn"
		};
	}
	if (drifting) return {
		say: `A chunk of land is drifting by. Save up ${coins(chunk)} to anchor it (you have ${coins(island.coins)}).`,
		target: "end-turn"
	};
	return {
		say: END_TURN_LINE,
		target: "end-turn"
	};
}
//#endregion
//#region shared/isles/names.ts
/**
* Island names (James, 3 Nov 2026): a pupil picks one from made-up names, never types one, so there's nothing rude to
* catch. A name is a first word and a place word ("Cloudberry Hollow"). The server only keeps names this list makes.
* Kept through New Season, like the Sky Keeper.
*/
var NAME_FIRST = [
	"Cloudberry",
	"Misty",
	"Sunny",
	"Moonlit",
	"Starlight",
	"Breezy",
	"Honey",
	"Willow",
	"Pebble",
	"Feather",
	"Rainbow",
	"Maple",
	"Clover",
	"Lantern",
	"Puffin",
	"Bluebell",
	"Thistle",
	"Marigold",
	"Silver",
	"Golden",
	"Drizzle",
	"Seashell",
	"Daisy",
	"Fern"
];
var NAME_PLACE = [
	"Isle",
	"Hollow",
	"Haven",
	"Rise",
	"Nook",
	"Meadow",
	"Cove",
	"Peak",
	"Glen",
	"Harbour",
	"Gardens",
	"Hill",
	"Landing",
	"Springs",
	"Rest",
	"Reach"
];
/** `count` different names to choose from, picked with `random` (0 to 1). */
function nameChoices(random, count = 6) {
	const out = /* @__PURE__ */ new Set();
	while (out.size < count) out.add(`${NAME_FIRST[Math.floor(random() * NAME_FIRST.length)]} ${NAME_PLACE[Math.floor(random() * NAME_PLACE.length)]}`);
	return [...out];
}
//#endregion
//#region shared/isles/server.ts
/** Why a turn or race was refused, in words a 9-year-old reads easily. */
var PROBLEM_TEXT = {
	"no-turns": "Your island is resting. See you tomorrow!",
	"not-enough-coins": "You don't have enough coins for that.",
	"not-enough-crystals": "You don't have enough sky crystals for that.",
	"no-drift": "There is no land left in the drift today.",
	"island-full": `Your island is a Grand Isle: it has all 16 building spots it can hold.`,
	"no-such-spot": "That building spot isn't on your island.",
	"same-plot": "That spot already has that building.",
	"nothing-to-raise": "Build something on that spot first.",
	"top-level": "That building is already as big as it gets.",
	"no-such-place": "That decoration place isn't on your island.",
	"place-taken": "Something is already on that decoration place.",
	"already-have": "You have that one already.",
	"not-grand-yet": `Your landmark needs a Grand Isle (16 building spots).`,
	"lighthouse-done": "Your landmark is already finished!",
	"bad-choice": "That choice couldn't be made.",
	"raced-this-turn": "You've raced this turn. Play a turn first.",
	"no-races-left": "You've raced twice today. More races tomorrow!",
	"raced-them-today": "You've raced that island today already.",
	"calm-start": "That island is new and still having a calm start.",
	"challenged-enough": "That island has raced enough today.",
	"own-island": "You can't race your own island."
};
//#endregion
//#region src/games/isles/art/base-1.webp?url
var base_1_default$8 = new URL("base-1-BrS87gD9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/base-2.webp?url
var base_2_default$8 = new URL("base-2-LXqDlvAO.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/base-3.webp?url
var base_3_default$8 = new URL("base-3-Bn7xKAki.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/base-4.webp?url
var base_4_default$8 = new URL("base-4-BcMe0-Ci.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/base-5.webp?url
var base_5_default$8 = new URL("base-5-De9_Hi9i.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/base-garden.webp?url
var base_garden_default$8 = new URL("base-garden-fpMHfjcB.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bg-island-800.webp?url
var bg_island_800_default$8 = new URL("bg-island-800-CU37k1ai.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bg-island.webp?url
var bg_island_default$8 = new URL("bg-island-DWr_DZoh.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bg-race-800.webp?url
var bg_race_800_default$8 = new URL("bg-race-800-BfKjVlPz.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bg-race.webp?url
var bg_race_default$8 = new URL("bg-race-DGDvzJY0.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bg-sky-800.webp?url
var bg_sky_800_default$8 = new URL("bg-sky-800-CWXTfqWj.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bg-sky.webp?url
var bg_sky_default$8 = new URL("bg-sky-CvaTjAQX.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-dock-1.webp?url
var bld_dock_1_default$8 = new URL("bld-dock-1-BZgWDt7F.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-dock-2.webp?url
var bld_dock_2_default$8 = new URL("bld-dock-2-BWayXj1l.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-dock-3.webp?url
var bld_dock_3_default$8 = new URL("bld-dock-3-DYa7-f1i.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-empty.webp?url
var bld_empty_default$8 = new URL("bld-empty-ClUGH1oL.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-farm-1.webp?url
var bld_farm_1_default$8 = new URL("bld-farm-1-CwvV-N2D.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-farm-2.webp?url
var bld_farm_2_default$8 = new URL("bld-farm-2-3I-yy2YV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-farm-3.webp?url
var bld_farm_3_default$8 = new URL("bld-farm-3-CNVHblJt.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-house-1.webp?url
var bld_house_1_default$8 = new URL("bld-house-1-B0Y2WQe0.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-house-2.webp?url
var bld_house_2_default$8 = new URL("bld-house-2-C3Hr6xrQ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-house-3.webp?url
var bld_house_3_default$8 = new URL("bld-house-3-n9D7aAfR.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-library-1.webp?url
var bld_library_1_default$8 = new URL("bld-library-1-XSsauhwR.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-library-2.webp?url
var bld_library_2_default$8 = new URL("bld-library-2-Gc4hQITg.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-library-3.webp?url
var bld_library_3_default$8 = new URL("bld-library-3-Bb9Ajuoa.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-mine-1.webp?url
var bld_mine_1_default$8 = new URL("bld-mine-1-B1EPGu-a.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-mine-2.webp?url
var bld_mine_2_default$8 = new URL("bld-mine-2-BNc3KCPa.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-mine-3.webp?url
var bld_mine_3_default$8 = new URL("bld-mine-3-z3sqL7sr.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-workshop-1.webp?url
var bld_workshop_1_default$8 = new URL("bld-workshop-1-CnT9QOqK.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-workshop-2.webp?url
var bld_workshop_2_default$8 = new URL("bld-workshop-2-iu9kAEC_.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/bld-workshop-3.webp?url
var bld_workshop_3_default$8 = new URL("bld-workshop-3-B4KMyNgd.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/boat-blue.webp?url
var boat_blue_default = new URL("boat-blue-D-ImUPmS.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/boat-gulls.webp?url
var boat_gulls_default = new URL("boat-gulls-D99L2n4P.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/boat-red.webp?url
var boat_red_default = new URL("boat-red-DV_FEje5.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/boat-yellow.webp?url
var boat_yellow_default = new URL("boat-yellow-EsBFJPzR.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/base-1.webp?url
var base_1_default$7 = new URL("base-1-CQfi7uu6.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/base-2.webp?url
var base_2_default$7 = new URL("base-2-DXp7Rh_B.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/base-3.webp?url
var base_3_default$7 = new URL("base-3-C2C7KC34.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/base-4.webp?url
var base_4_default$7 = new URL("base-4-ZBLBhyjn.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/base-5.webp?url
var base_5_default$7 = new URL("base-5-BL7WkDbx.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/base-garden.webp?url
var base_garden_default$7 = new URL("base-garden-N-9zvbj4.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bg-island-800.webp?url
var bg_island_800_default$7 = new URL("bg-island-800-CBa4X0oA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bg-island.webp?url
var bg_island_default$7 = new URL("bg-island-DzJ4uNcE.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bg-race-800.webp?url
var bg_race_800_default$7 = new URL("bg-race-800-D7_7lW71.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bg-race.webp?url
var bg_race_default$7 = new URL("bg-race-BEKelF94.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bg-sky-800.webp?url
var bg_sky_800_default$7 = new URL("bg-sky-800-C-_xpdDA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bg-sky.webp?url
var bg_sky_default$7 = new URL("bg-sky-1S0sXYHB.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-dock-1.webp?url
var bld_dock_1_default$7 = new URL("bld-dock-1-DYjj8Z1q.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-dock-2.webp?url
var bld_dock_2_default$7 = new URL("bld-dock-2-VHOKuVy3.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-dock-3.webp?url
var bld_dock_3_default$7 = new URL("bld-dock-3-CMI3mf1x.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-empty.webp?url
var bld_empty_default$7 = new URL("bld-empty-DH6j8gug.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-farm-1.webp?url
var bld_farm_1_default$7 = new URL("bld-farm-1-bQSkBVXW.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-farm-2.webp?url
var bld_farm_2_default$7 = new URL("bld-farm-2-BoTOMR8g.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-farm-3.webp?url
var bld_farm_3_default$7 = new URL("bld-farm-3-8kBIIzzB.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-house-1.webp?url
var bld_house_1_default$7 = new URL("bld-house-1-JvN6KMwI.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-house-2.webp?url
var bld_house_2_default$7 = new URL("bld-house-2-CIpY75OE.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-house-3.webp?url
var bld_house_3_default$7 = new URL("bld-house-3-B6A1TVC1.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-library-1.webp?url
var bld_library_1_default$7 = new URL("bld-library-1-DlFzLGhM.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-library-2.webp?url
var bld_library_2_default$7 = new URL("bld-library-2-DRAVApwd.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-library-3.webp?url
var bld_library_3_default$7 = new URL("bld-library-3-Bvo99KQp.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-mine-1.webp?url
var bld_mine_1_default$7 = new URL("bld-mine-1-DbL53MgY.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-mine-2.webp?url
var bld_mine_2_default$7 = new URL("bld-mine-2-D02HIvfC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-mine-3.webp?url
var bld_mine_3_default$7 = new URL("bld-mine-3-B38wcugm.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-workshop-1.webp?url
var bld_workshop_1_default$7 = new URL("bld-workshop-1-jcJtQSjJ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-workshop-2.webp?url
var bld_workshop_2_default$7 = new URL("bld-workshop-2-DRIuF3Rw.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/bld-workshop-3.webp?url
var bld_workshop_3_default$7 = new URL("bld-workshop-3-CCSxtkyN.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-arch.webp?url
var dec_arch_default$8 = new URL("dec-arch-Deb3o0fa.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-balloon.webp?url
var dec_balloon_default$8 = new URL("dec-balloon-iFaPLTQP.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-bench.webp?url
var dec_bench_default$8 = new URL("dec-bench-BC10HTg1.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-bridge.webp?url
var dec_bridge_default$8 = new URL("dec-bridge-Cw3PRBmZ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-cherry.webp?url
var dec_cherry_default$8 = new URL("dec-cherry-DBJjb17U.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-chimes.webp?url
var dec_chimes_default$8 = new URL("dec-chimes-CMhGGmII.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-flags.webp?url
var dec_flags_default$8 = new URL("dec-flags-BbXMnFDH.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-flowers.webp?url
var dec_flowers_default$8 = new URL("dec-flowers-BUKLOqnr.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-fountain.webp?url
var dec_fountain_default$8 = new URL("dec-fountain-BSWT4Uvy.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-lantern.webp?url
var dec_lantern_default$8 = new URL("dec-lantern-09bwspFR.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-rainbow.webp?url
var dec_rainbow_default$8 = new URL("dec-rainbow-B_F1SnyW.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/dec-telescope.webp?url
var dec_telescope_default$8 = new URL("dec-telescope-_vSZulwm.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/landmark-1.webp?url
var landmark_1_default$7 = new URL("landmark-1-A4RozZ5E.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/landmark-2.webp?url
var landmark_2_default$7 = new URL("landmark-2-CSH_zob1.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/landmark-3.webp?url
var landmark_3_default$7 = new URL("landmark-3-B9Gzfieu.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/landmark-4.webp?url
var landmark_4_default$7 = new URL("landmark-4-Bnd_S9XX.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/scene-landmark-800.webp?url
var scene_landmark_800_default$7 = new URL("scene-landmark-800-DHGrueb9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/scene-landmark.webp?url
var scene_landmark_default$7 = new URL("scene-landmark-CCd4zcPZ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/scene-night-800.webp?url
var scene_night_800_default$8 = new URL("scene-night-800-BDUvYWs9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/scene-night.webp?url
var scene_night_default$8 = new URL("scene-night-CJn0CRST.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/walker-1.webp?url
var walker_1_default$8 = new URL("walker-1-B6GvGtkp.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/walker-2.webp?url
var walker_2_default$8 = new URL("walker-2-bnDqr80e.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/walker-3.webp?url
var walker_3_default$8 = new URL("walker-3-7lZddvaw.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/walker-4.webp?url
var walker_4_default$8 = new URL("walker-4-gHH1ain9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/walker-5.webp?url
var walker_5_default$8 = new URL("walker-5-2EP5DmPO.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/candy/walker-6.webp?url
var walker_6_default$8 = new URL("walker-6-CzSVukb2.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/base-1.webp?url
var base_1_default$6 = new URL("base-1-DVR4Tu_i.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/base-2.webp?url
var base_2_default$6 = new URL("base-2-B8TdC_Ih.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/base-3.webp?url
var base_3_default$6 = new URL("base-3-CG9D_rhI.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/base-4.webp?url
var base_4_default$6 = new URL("base-4-DN7XoKsK.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/base-5.webp?url
var base_5_default$6 = new URL("base-5-D5kr3iM0.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/base-garden.webp?url
var base_garden_default$6 = new URL("base-garden-Dj9kvOX9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bg-island-800.webp?url
var bg_island_800_default$6 = new URL("bg-island-800-DOeIZ_gk.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bg-island.webp?url
var bg_island_default$6 = new URL("bg-island-ZqdlIcD3.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bg-race-800.webp?url
var bg_race_800_default$6 = new URL("bg-race-800-0kAMxKjj.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bg-race.webp?url
var bg_race_default$6 = new URL("bg-race-Coj6JldV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bg-sky-800.webp?url
var bg_sky_800_default$6 = new URL("bg-sky-800-CiSM98a3.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bg-sky.webp?url
var bg_sky_default$6 = new URL("bg-sky-C0uj762E.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-dock-1.webp?url
var bld_dock_1_default$6 = new URL("bld-dock-1-jqOu90uJ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-dock-2.webp?url
var bld_dock_2_default$6 = new URL("bld-dock-2-T-9jR-tj.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-dock-3.webp?url
var bld_dock_3_default$6 = new URL("bld-dock-3-CciCzDZe.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-empty.webp?url
var bld_empty_default$6 = new URL("bld-empty-b3wWdmgs.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-farm-1.webp?url
var bld_farm_1_default$6 = new URL("bld-farm-1-bhiaFh38.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-farm-2.webp?url
var bld_farm_2_default$6 = new URL("bld-farm-2-B4L8i0rs.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-farm-3.webp?url
var bld_farm_3_default$6 = new URL("bld-farm-3-ht-4diXt.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-house-1.webp?url
var bld_house_1_default$6 = new URL("bld-house-1-D_8lN7YV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-house-2.webp?url
var bld_house_2_default$6 = new URL("bld-house-2-BSVGNqu6.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-house-3.webp?url
var bld_house_3_default$6 = new URL("bld-house-3-oritMOBq.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-library-1.webp?url
var bld_library_1_default$6 = new URL("bld-library-1-RO6bnjmC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-library-2.webp?url
var bld_library_2_default$6 = new URL("bld-library-2-DDV0-R7c.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-library-3.webp?url
var bld_library_3_default$6 = new URL("bld-library-3-EJmI4mGw.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-mine-1.webp?url
var bld_mine_1_default$6 = new URL("bld-mine-1-zU5XExwF.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-mine-2.webp?url
var bld_mine_2_default$6 = new URL("bld-mine-2-BHOdHCeK.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-mine-3.webp?url
var bld_mine_3_default$6 = new URL("bld-mine-3-DdNjcH-z.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-workshop-1.webp?url
var bld_workshop_1_default$6 = new URL("bld-workshop-1-CqjHZkpT.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-workshop-2.webp?url
var bld_workshop_2_default$6 = new URL("bld-workshop-2-BxmFkZes.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/bld-workshop-3.webp?url
var bld_workshop_3_default$6 = new URL("bld-workshop-3-kvofh6BV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-arch.webp?url
var dec_arch_default$7 = new URL("dec-arch-DR1mxvWz.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-balloon.webp?url
var dec_balloon_default$7 = new URL("dec-balloon-BD2FE3ik.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-bench.webp?url
var dec_bench_default$7 = new URL("dec-bench-JKNVYkq5.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-bridge.webp?url
var dec_bridge_default$7 = new URL("dec-bridge-CpLAno7E.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-cherry.webp?url
var dec_cherry_default$7 = new URL("dec-cherry-CIsfv1sL.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-chimes.webp?url
var dec_chimes_default$7 = new URL("dec-chimes-McLHUdws.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-flags.webp?url
var dec_flags_default$7 = new URL("dec-flags-ByCxblYq.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-flowers.webp?url
var dec_flowers_default$7 = new URL("dec-flowers-cChZMjc4.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-fountain.webp?url
var dec_fountain_default$7 = new URL("dec-fountain-DsowP7rM.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-lantern.webp?url
var dec_lantern_default$7 = new URL("dec-lantern-CzilKqnd.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-rainbow.webp?url
var dec_rainbow_default$7 = new URL("dec-rainbow-BHFW2YPT.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/dec-telescope.webp?url
var dec_telescope_default$7 = new URL("dec-telescope-DKK315FO.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/landmark-1.webp?url
var landmark_1_default$6 = new URL("landmark-1-Bv4svsFE.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/landmark-2.webp?url
var landmark_2_default$6 = new URL("landmark-2-DEXpWak-.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/landmark-3.webp?url
var landmark_3_default$6 = new URL("landmark-3-BU57UM6o.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/landmark-4.webp?url
var landmark_4_default$6 = new URL("landmark-4-C3i2870m.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/scene-landmark-800.webp?url
var scene_landmark_800_default$6 = new URL("scene-landmark-800-DxjFGSuG.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/scene-landmark.webp?url
var scene_landmark_default$6 = new URL("scene-landmark-CX9Ns0Na.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/scene-night-800.webp?url
var scene_night_800_default$7 = new URL("scene-night-800-DzzuwylA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/scene-night.webp?url
var scene_night_default$7 = new URL("scene-night-DJeqUAHV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/walker-1.webp?url
var walker_1_default$7 = new URL("walker-1-CMRxCy8j.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/walker-2.webp?url
var walker_2_default$7 = new URL("walker-2-DnvoLlZA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/walker-3.webp?url
var walker_3_default$7 = new URL("walker-3-Cr_QHgmv.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/walker-4.webp?url
var walker_4_default$7 = new URL("walker-4-0byMK7e3.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/walker-5.webp?url
var walker_5_default$7 = new URL("walker-5-BJLXacyY.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/coral/walker-6.webp?url
var walker_6_default$7 = new URL("walker-6-BzCgkcLT.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-arch.webp?url
var dec_arch_default$6 = new URL("dec-arch-pheKvaug.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-balloon.webp?url
var dec_balloon_default$6 = new URL("dec-balloon-DjXa3roo.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-bench.webp?url
var dec_bench_default$6 = new URL("dec-bench--KQ-NjzZ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-bridge.webp?url
var dec_bridge_default$6 = new URL("dec-bridge-BUGmv95Q.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-cherry.webp?url
var dec_cherry_default$6 = new URL("dec-cherry-BcfFP2-T.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-chimes.webp?url
var dec_chimes_default$6 = new URL("dec-chimes-C0dAK2co.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-flags.webp?url
var dec_flags_default$6 = new URL("dec-flags-AEF-Ra2B.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-flowers.webp?url
var dec_flowers_default$6 = new URL("dec-flowers-BJ1zzS5S.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-fountain.webp?url
var dec_fountain_default$6 = new URL("dec-fountain--0y1Gqbu.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-lantern.webp?url
var dec_lantern_default$6 = new URL("dec-lantern-DJaQ9O7c.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-rainbow.webp?url
var dec_rainbow_default$6 = new URL("dec-rainbow-IcEEhRnZ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/dec-telescope.webp?url
var dec_telescope_default$6 = new URL("dec-telescope-DVO8Ou9R.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/base-1.webp?url
var base_1_default$5 = new URL("base-1-DFy4IVma.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/base-2.webp?url
var base_2_default$5 = new URL("base-2-E2wPB0Yw.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/base-3.webp?url
var base_3_default$5 = new URL("base-3-CmvsGdYb.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/base-4.webp?url
var base_4_default$5 = new URL("base-4-gqX6LsAf.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/base-5.webp?url
var base_5_default$5 = new URL("base-5-7jQ2UuYV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/base-garden.webp?url
var base_garden_default$5 = new URL("base-garden-0Le9HHx8.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bg-island-800.webp?url
var bg_island_800_default$5 = new URL("bg-island-800-d2XiNGUJ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bg-island.webp?url
var bg_island_default$5 = new URL("bg-island-Dggl0JOz.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bg-race-800.webp?url
var bg_race_800_default$5 = new URL("bg-race-800-DmanfWoP.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bg-race.webp?url
var bg_race_default$5 = new URL("bg-race-DUY_cHfY.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bg-sky-800.webp?url
var bg_sky_800_default$5 = new URL("bg-sky-800-D41apecG.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bg-sky.webp?url
var bg_sky_default$5 = new URL("bg-sky-CJbvLVpH.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-dock-1.webp?url
var bld_dock_1_default$5 = new URL("bld-dock-1-Chp1QYs5.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-dock-2.webp?url
var bld_dock_2_default$5 = new URL("bld-dock-2-uNAuL3um.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-dock-3.webp?url
var bld_dock_3_default$5 = new URL("bld-dock-3-Egau3-Kn.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-empty.webp?url
var bld_empty_default$5 = new URL("bld-empty-DNUYC-2-.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-farm-1.webp?url
var bld_farm_1_default$5 = new URL("bld-farm-1-wUZ2mAMc.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-farm-2.webp?url
var bld_farm_2_default$5 = new URL("bld-farm-2-C9g3FSCt.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-farm-3.webp?url
var bld_farm_3_default$5 = new URL("bld-farm-3-BFspaMJ-.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-house-1.webp?url
var bld_house_1_default$5 = new URL("bld-house-1-Nf8QjpFu.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-house-2.webp?url
var bld_house_2_default$5 = new URL("bld-house-2-CLl9X8Qe.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-house-3.webp?url
var bld_house_3_default$5 = new URL("bld-house-3-lu2TFtxW.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-library-1.webp?url
var bld_library_1_default$5 = new URL("bld-library-1-B-hxvi1q.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-library-2.webp?url
var bld_library_2_default$5 = new URL("bld-library-2-Dc0PCLZW.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-library-3.webp?url
var bld_library_3_default$5 = new URL("bld-library-3-Dp6GiwXJ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-mine-1.webp?url
var bld_mine_1_default$5 = new URL("bld-mine-1-CRnISujf.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-mine-2.webp?url
var bld_mine_2_default$5 = new URL("bld-mine-2-DqZ0iNpE.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-mine-3.webp?url
var bld_mine_3_default$5 = new URL("bld-mine-3-C1Amtiy-.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-workshop-1.webp?url
var bld_workshop_1_default$5 = new URL("bld-workshop-1-DjfiH9wR.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-workshop-2.webp?url
var bld_workshop_2_default$5 = new URL("bld-workshop-2-BYtlKCW2.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/bld-workshop-3.webp?url
var bld_workshop_3_default$5 = new URL("bld-workshop-3-Bdpq0J8G.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-arch.webp?url
var dec_arch_default$5 = new URL("dec-arch-DAAPLKO8.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-balloon.webp?url
var dec_balloon_default$5 = new URL("dec-balloon-D-phXMjm.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-bench.webp?url
var dec_bench_default$5 = new URL("dec-bench-C5L_wjwm.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-bridge.webp?url
var dec_bridge_default$5 = new URL("dec-bridge-DMWCr84K.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-cherry.webp?url
var dec_cherry_default$5 = new URL("dec-cherry-BVNhifih.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-chimes.webp?url
var dec_chimes_default$5 = new URL("dec-chimes-DMQfz5yS.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-flags.webp?url
var dec_flags_default$5 = new URL("dec-flags-Dzulg6WY.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-flowers.webp?url
var dec_flowers_default$5 = new URL("dec-flowers-DKih21id.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-fountain.webp?url
var dec_fountain_default$5 = new URL("dec-fountain-BY7wkxRj.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-lantern.webp?url
var dec_lantern_default$5 = new URL("dec-lantern-NY2ajyfJ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-rainbow.webp?url
var dec_rainbow_default$5 = new URL("dec-rainbow-o_MBDU6i.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/dec-telescope.webp?url
var dec_telescope_default$5 = new URL("dec-telescope-D1qR5wE7.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/landmark-1.webp?url
var landmark_1_default$5 = new URL("landmark-1-BKRSycTQ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/landmark-2.webp?url
var landmark_2_default$5 = new URL("landmark-2-Du6plnj9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/landmark-3.webp?url
var landmark_3_default$5 = new URL("landmark-3-CDhD_1eZ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/landmark-4.webp?url
var landmark_4_default$5 = new URL("landmark-4-lsp0a0U4.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/scene-landmark-800.webp?url
var scene_landmark_800_default$5 = new URL("scene-landmark-800-DJ9rnGWi.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/scene-landmark.webp?url
var scene_landmark_default$5 = new URL("scene-landmark-DTaUrbet.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/scene-night-800.webp?url
var scene_night_800_default$6 = new URL("scene-night-800-BxIgLk9z.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/scene-night.webp?url
var scene_night_default$6 = new URL("scene-night-CoQ3xwWF.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/walker-1.webp?url
var walker_1_default$6 = new URL("walker-1-DSzQqAS2.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/walker-2.webp?url
var walker_2_default$6 = new URL("walker-2-Cdb7c5VC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/walker-3.webp?url
var walker_3_default$6 = new URL("walker-3-CUTVGwdf.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/walker-4.webp?url
var walker_4_default$6 = new URL("walker-4-C2ssL9yr.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/walker-5.webp?url
var walker_5_default$6 = new URL("walker-5-CzFiRs_h.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ember/walker-6.webp?url
var walker_6_default$6 = new URL("walker-6-Cj0-KYfp.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/base-1.webp?url
var base_1_default$4 = new URL("base-1-CFK1GuLL.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/base-2.webp?url
var base_2_default$4 = new URL("base-2-B21_d00c.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/base-3.webp?url
var base_3_default$4 = new URL("base-3-BXF5J_uJ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/base-4.webp?url
var base_4_default$4 = new URL("base-4-BmOY6tJ-.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/base-5.webp?url
var base_5_default$4 = new URL("base-5-BMB6VI-m.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/base-garden.webp?url
var base_garden_default$4 = new URL("base-garden-CS9s0-FL.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bg-island-800.webp?url
var bg_island_800_default$4 = new URL("bg-island-800-CvC4O8YZ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bg-island.webp?url
var bg_island_default$4 = new URL("bg-island-ChJTphev.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bg-race-800.webp?url
var bg_race_800_default$4 = new URL("bg-race-800-D58hi_Nf.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bg-race.webp?url
var bg_race_default$4 = new URL("bg-race-BPAgHjgU.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bg-sky-800.webp?url
var bg_sky_800_default$4 = new URL("bg-sky-800-CjH7shJO.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bg-sky.webp?url
var bg_sky_default$4 = new URL("bg-sky-qWEd4-Xu.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-dock-1.webp?url
var bld_dock_1_default$4 = new URL("bld-dock-1-BY5T7kk8.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-dock-2.webp?url
var bld_dock_2_default$4 = new URL("bld-dock-2-D1tVe3Xy.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-dock-3.webp?url
var bld_dock_3_default$4 = new URL("bld-dock-3-1ovigaVN.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-empty.webp?url
var bld_empty_default$4 = new URL("bld-empty-Cuxzvc76.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-farm-1.webp?url
var bld_farm_1_default$4 = new URL("bld-farm-1-CUrRu-ZJ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-farm-2.webp?url
var bld_farm_2_default$4 = new URL("bld-farm-2-CFH8z2xd.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-farm-3.webp?url
var bld_farm_3_default$4 = new URL("bld-farm-3-DrEabcmv.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-house-1.webp?url
var bld_house_1_default$4 = new URL("bld-house-1-CCNKRjti.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-house-2.webp?url
var bld_house_2_default$4 = new URL("bld-house-2-D4Z35oGY.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-house-3.webp?url
var bld_house_3_default$4 = new URL("bld-house-3-C3sf71rH.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-library-1.webp?url
var bld_library_1_default$4 = new URL("bld-library-1-B3zjGIqS.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-library-2.webp?url
var bld_library_2_default$4 = new URL("bld-library-2-DiVscmqA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-library-3.webp?url
var bld_library_3_default$4 = new URL("bld-library-3-R-UAlX-E.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-mine-1.webp?url
var bld_mine_1_default$4 = new URL("bld-mine-1-DuuOhXaB.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-mine-2.webp?url
var bld_mine_2_default$4 = new URL("bld-mine-2-DV42v2hW.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-mine-3.webp?url
var bld_mine_3_default$4 = new URL("bld-mine-3-BQeX1cT0.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-workshop-1.webp?url
var bld_workshop_1_default$4 = new URL("bld-workshop-1-4dRiMppr.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-workshop-2.webp?url
var bld_workshop_2_default$4 = new URL("bld-workshop-2-CnAHVsVz.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/bld-workshop-3.webp?url
var bld_workshop_3_default$4 = new URL("bld-workshop-3-Dw0hxTmx.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-arch.webp?url
var dec_arch_default$4 = new URL("dec-arch-m_cT3Wzd.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-balloon.webp?url
var dec_balloon_default$4 = new URL("dec-balloon-zWC9MrCI.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-bench.webp?url
var dec_bench_default$4 = new URL("dec-bench-CKveBnbP.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-bridge.webp?url
var dec_bridge_default$4 = new URL("dec-bridge-Kq0he-d4.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-cherry.webp?url
var dec_cherry_default$4 = new URL("dec-cherry-CW2L9VrQ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-chimes.webp?url
var dec_chimes_default$4 = new URL("dec-chimes-DzbFKQkR.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-flags.webp?url
var dec_flags_default$4 = new URL("dec-flags-XXDXPgGt.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-flowers.webp?url
var dec_flowers_default$4 = new URL("dec-flowers-3G-21Nz1.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-fountain.webp?url
var dec_fountain_default$4 = new URL("dec-fountain-B4qOxpHC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-lantern.webp?url
var dec_lantern_default$4 = new URL("dec-lantern-D8W_T0w1.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-rainbow.webp?url
var dec_rainbow_default$4 = new URL("dec-rainbow-C0oBMrJC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/dec-telescope.webp?url
var dec_telescope_default$4 = new URL("dec-telescope-CwWmgnyM.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/landmark-1.webp?url
var landmark_1_default$4 = new URL("landmark-1-BsDgbapi.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/landmark-2.webp?url
var landmark_2_default$4 = new URL("landmark-2-eIP-pYFo.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/landmark-3.webp?url
var landmark_3_default$4 = new URL("landmark-3-BzilR2q1.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/landmark-4.webp?url
var landmark_4_default$4 = new URL("landmark-4-B5N0-dWA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/scene-landmark-800.webp?url
var scene_landmark_800_default$4 = new URL("scene-landmark-800-B9AQDqyR.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/scene-landmark.webp?url
var scene_landmark_default$4 = new URL("scene-landmark-CxqMe5ZB.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/scene-night-800.webp?url
var scene_night_800_default$5 = new URL("scene-night-800-DZf7-f8i.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/scene-night.webp?url
var scene_night_default$5 = new URL("scene-night-BRjFtbhL.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/walker-1.webp?url
var walker_1_default$5 = new URL("walker-1-CSBNKrUj.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/walker-2.webp?url
var walker_2_default$5 = new URL("walker-2-C0e59EBW.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/walker-3.webp?url
var walker_3_default$5 = new URL("walker-3-Dp8HkN4f.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/walker-4.webp?url
var walker_4_default$5 = new URL("walker-4-DVmsTPG9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/walker-5.webp?url
var walker_5_default$5 = new URL("walker-5-Cloq0ciC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/frost/walker-6.webp?url
var walker_6_default$5 = new URL("walker-6-Dfrd2Tpf.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/gift-cake.webp?url
var gift_cake_default = new URL("gift-cake-CJ1qlS_Q.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/gift-flowers.webp?url
var gift_flowers_default = new URL("gift-flowers-BbUYAizx.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/gift-lantern.webp?url
var gift_lantern_default = new URL("gift-lantern-BR8adhPM.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/icon-coin.webp?url
var icon_coin_default = new URL("icon-coin-Dr6_A791.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/icon-crystal.webp?url
var icon_crystal_default = new URL("icon-crystal-bptYg1dt.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b01-96.webp?url
var b01_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b01.webp?url
var b01_default = new URL("b01-DSLABymX.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b02-96.webp?url
var b02_96_default = "data:image/webp;base64,UklGRjgIAABXRUJQVlA4ICwIAAAQIwCdASpgAGAAPm0skUWkIqGhLjUOYIANiWYAv+mqfwHPKcK7r5u9gf027uINhZ7cjzL+cH6df9RvtW86V7Di+6GxOqaeCWZIwv0z2Oz0WtD/1h7BabV1PnnSjepSCTvUAf/IeXL7xORsSss4XyPIm9Lj+E7hC8/ASuITldt3lWpk22UEeTh3c7RkzbOSK48ZGdhbcE67xDgqmsUi3LzQyQzc9U4ql2oRX7yIQm9L2k2rQ/1fCRpddaQZ1pF6vMuw+E0MAgY7WtYUq89r4UD1tDdef84BD64qMSdHghiCPmGzH9t6JeiUtT91Wx7198H/tBrJVCuybkXpeKc2YBUr25jPHdend0/8tztZg+y8VmK6de3gF4xQV9mGZCM8VN+gAP7ulg4C0CltRLt4SKSKSICDke7u/Ti67RPeTwLHd0+B1MZHWB3fqn9c2gJyGHWJHZEnZSSV9MjrbdXa1bRmAct6XgaReukwTKEKwXS3+JkEsCkOstxjsaO4j0QaJdXEwA7ZX7Yvw+dAfdvcx4VsKQ3AlvPLuKVjBLAX3NR+/1Uto1nZKQxpK/wi7Rh+f8Et2oCo6nPNyhTLxZeNrH7WMzixbViswUGtDgHtdYoS6pMeYQXp+sxF7Vrnea7x4Mo18zjKgP6090cSqB39IIszcPjo1W5eddhC7+uBiNViqilrCOEs/dIt5TpWcmFdYFzubadvW9T7sTgGuPKwcjGsbUNVaCQ9e+vqYUJeLTzVddXCl2rfWqj4p6Vjz4nmge3TP51mkc4O6RYI0wtKMHvVQXUOrl4P+YtqinsL9yttKuY+IAngpsyGmEcrxSf7oaAqmxyp58SeF/+4Sa6MrUzLN03u+61ASHhSFeMJ0syNPPD+M0CS9zF9vkc5I3ZjeM3aCub8ekg29rpo93Vrx7VU4IaHs6tP+m+a+D4QgrIvS+7M289R5VOy9YnX4+JDWKw6pASMC2J4/AVhYEFt94w2/XC/WjiVRzBAOgsh+evMY8tW6Gj5xQa0XE63CCZ3ywNiqrIb5MmQ0Nts2aEWHI4isbh4mZk0cAkpGBqoXJPRcMpOpKtrHO8mxri3W+8eFTQLiV/xgb391BsOaCwuDcmW5C4mEwaD+huCmuB9PsWqFm+pUsI+Jf08CCCyTQVdNhrgEs00/AOr8c/3R7SeEP4OE2ZG0fWdH84+Z9i2y/WcDzxf3N0nPnKmeNHOURlGMDkzvCHkYLe6SPxsq7w8M/a+b8LiihH8/mchS5xBT67EFXniMQk6AljMOR2AtzLAs6+DdwM+3bVOtDKmD3y7xNhTRv2M9Ks0Wq37zvYc3b4mpySxSngX8b8qzU3wtNwIgfD8o7k77mn1BF50MboiCEKR7SUSByAdGf7m2cj26pZjtxecu3cgaPHQt9gkM8F85Vev2HaB/cUQUn1U6wqqkb7AyRQGtGGfN2X2LaMjqqYU5GOW2cw8rPmLB+2qcDe+Z8+6yHrHiiy1MMccyV+EfkcssK22uaLf63e5f/0V9ASaDg4BDlmcQjO+UWqKfWvs0a59tmj+GyYTqMPpOwhsERzroV8mYOhp63NuO4Ad3qCQrP+mwRY97igH3F+CfwCH5tw9Uhcf6oEp3377wbtRH3V5AQlnPSiznR9FMVvX48ZGXhxZkLSdXPuc1qZSOwA3pwoJf5oXd78CKW+8h0R3AWDQfwXdzTH3yDzPVXsGDBftRljiRCUHBpNjid02qmH6dM0qnd1WkiIZi3mKXWg4DgYk/FcN8/gVJieiHy9bToR0PweVkndwTlf3M3szD21sYNmumJMVTZqBC8GUmH0TQf2cj6nEMysee+Y3zATWaoMUbwPGKfbgmmKmR9lFFPeKjlCmvmYLYnPnAhWqLvZXXWzUuZ1V7fPrqExO5GINL/URtArVo1F18OSpJtt+z35CLASZ982NBtDHfr5pruVcm+bIXMZx91dhiRcgTv4WEBbo13znFBJMw2596cBrSkl/3HimtoOwc92oB2BHjBreVrFNL3QnzPWRFBa/TyncwxG2btvbTWoMQTrSy4SVpjIl+ixWZR/oFUKOwZSQh5y1IiAlmX+h9No4KBmpP3aKN0HQoRVTEyU+SNfPsDs0t8glDy1v4kWX1ELe+M69in25xw4dA1HU0iXsct/Tv5UX5Zcy7mqUu5XqmXeQnYKyChF/jZeP9Z6c0araHkSr9UBgeE68smHZSsNnRjagywnwcD62GVG2PPp34yskbZLJxL5HGLlSpc+LK7Zz3Q/DPpzJ4HAL2FEAApYQTK0JgMRkC4D4ee7vUBhRAXT5LNKACWkfVjjaOuud8ycsiF//XzRQrENTCDZ8CFtAuqgjodPS6Lauip9ewx2rDgdjdE1Jc9a+gSEc3X5qGoDM1HT5dmWKB1qlM5BQL0H7xdgan/WdNZrGFKbOez/fNjtkoUbFbDkMfhRpCpQ9yQtC8twytszDQaNiUCMF/r3b8ec3wtRguEFVIfAsOZLcESSt9dW+PiCOJBkujm1OhpC55pUXtr41sNefaad7T1+anoqKEa+mfjqEYpmNu+K2Outa0uChKY1qGp7fo+0bMm4d7lmO2z7WrED8K3syJQwoRsKXD0Mq/UK2mgjCv5Aul+eEoXS3I/vHMvcGjNg3rIRcWv3P+8rGGiiQeRCAAJ1WnJF3yoTYElh9LpKGcQl9R9YSTMPuWeLOizQW8vIt5SeYxHLtQznjyNWDvFfAy/B1RS/9Q63LyB31u76Xl+CczUR8VUY/QfrUOn67Yc7M1kqSlx+vnNo3fL/uNIXVVf+rVUiBAAAA";
//#endregion
//#region src/games/isles/art/keepers/b02.webp?url
var b02_default = new URL("b02-DihdE6hb.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b03-96.webp?url
var b03_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b03.webp?url
var b03_default = new URL("b03-DIrGEYPG.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b04-96.webp?url
var b04_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b04.webp?url
var b04_default = new URL("b04-BbuiHEBS.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b05-96.webp?url
var b05_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b05.webp?url
var b05_default = new URL("b05-i7AXlVDy.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b06-96.webp?url
var b06_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b06.webp?url
var b06_default = new URL("b06-B066tZtz.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b07-96.webp?url
var b07_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b07.webp?url
var b07_default = new URL("b07-DS9atPxN.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b08-96.webp?url
var b08_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b08.webp?url
var b08_default = new URL("b08-gt_tQ56-.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b09-96.webp?url
var b09_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b09.webp?url
var b09_default = new URL("b09-DR33pOk-.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b10-96.webp?url
var b10_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b10.webp?url
var b10_default = new URL("b10-BaPdpERr.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b11-96.webp?url
var b11_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b11.webp?url
var b11_default = new URL("b11-vdK5zg0o.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b12-96.webp?url
var b12_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b12.webp?url
var b12_default = new URL("b12-8SEjVEcV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b13-96.webp?url
var b13_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b13.webp?url
var b13_default = new URL("b13-BuWh0y9v.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b14-96.webp?url
var b14_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b14.webp?url
var b14_default = new URL("b14-DaTy6DYh.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b15-96.webp?url
var b15_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b15.webp?url
var b15_default = new URL("b15-faH6E1JA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b16-96.webp?url
var b16_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b16.webp?url
var b16_default = new URL("b16-CPd6FoLN.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b17-96.webp?url
var b17_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b17.webp?url
var b17_default = new URL("b17-BSUg4FZt.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b18-96.webp?url
var b18_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b18.webp?url
var b18_default = new URL("b18-trR9DTqD.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b19-96.webp?url
var b19_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b19.webp?url
var b19_default = new URL("b19-CsjiyW9U.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/b20-96.webp?url
var b20_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/b20.webp?url
var b20_default = new URL("b20-s3C4AxYS.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g01-96.webp?url
var g01_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g01.webp?url
var g01_default = new URL("g01-D8AZVma_.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g02-96.webp?url
var g02_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g02.webp?url
var g02_default = new URL("g02-CxSP_2Kc.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g03-96.webp?url
var g03_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g03.webp?url
var g03_default = new URL("g03-CNa1ko1q.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g04-96.webp?url
var g04_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g04.webp?url
var g04_default = new URL("g04-DVqQ_GAO.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g05-96.webp?url
var g05_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g05.webp?url
var g05_default = new URL("g05-BY2Hs_Du.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g06-96.webp?url
var g06_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g06.webp?url
var g06_default = new URL("g06-3EkyxhLd.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g07-96.webp?url
var g07_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g07.webp?url
var g07_default = new URL("g07-B7kW0aJs.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g08-96.webp?url
var g08_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g08.webp?url
var g08_default = new URL("g08-7aRJ8qmy.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g09-96.webp?url
var g09_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g09.webp?url
var g09_default = new URL("g09-8CxeAD4S.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g10-96.webp?url
var g10_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g10.webp?url
var g10_default = new URL("g10-BaGIN8SY.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g11-96.webp?url
var g11_96_default = "data:image/webp;base64,UklGRuAIAABXRUJQVlA4INQIAADQIwCdASpgAGAAPm0skUYkIqGhLVZuEIANiWQAvRNHQe/d+azZu0MH1hI7cLzE+bZ6VP8bvrXoAdLF/d7WU4e44uksWEmbgL+J+TffBYQ6Ymdh/yfJ/9aewT+vKGWjBMhfShG2UjPQVT+Rm12Ik/CdvrPFs5dp4vo22w52i9N7CscNZBzHTBLpAqbDl2CIlORY2jQbXPuU8gcwp/Z64OGTtfqQMMesx4wMQDqUalynNSroAaYX9alQGgjOWtmk3Q2IYCfPhue8Gc8qVdTE0m8mcnm8ynR8+YgG88ISdbZu21bCYoXQQp/fKXx9DrNrk1TCVUgCD8vfZQ25CTYfHcihbOfjHQEQaZCx2fS5OS2tZzz35xzzCvakmWPLBtvnhK/ZqYWCL9UAAP7C0VlQMXZ1uVHw9G2VS+y//SBvdrcNtUNGU//j6uNvOyr5K+dH1Z5FlcHnDo/zV766l4FVkOnDSOpq/FBwfhlfCOTULgYH/iHZgGR3coDzvtm62PujG7T+bjZ7dBZxkJseR1p+Qg8vwLvUYt/EcT+tsxOO+OrGB+Ddfg+XWRhOPA3knOud3xuB1W5vsLkhSSWWzKssWNtCkvGuIDuWqid36gqoO5KCXrfmuJ9srdNp5ygD3N0nmP33x62R+hjsUZF3cOzrdSud+/3OlhJbdnp/u8dazcpbYOxmceLj6qcU7OVElsBuxmqoQKLVa1utfxkeHpetgfrritAXKPxx1u3tACz5UuZABjG+ugI56rdtrMjoLhktQCEtSrkmTpWP/WJYRoGU+E3Ek72zsdyRJSWd8Jzh3IDTE1BObiqqcn7TxhgfdyPuLSIFpmI+MGP997/Vzn7rD6acZjzPurRb7wc06AZYA0nSwMPf4+sWQ3HGQG6H/p+NV4KAeIWbq4S1DAA/9/ecwW/mJumQMMJN+aMglMLmP5wnAkspN05bR/n4UqDL+s0/U35NplZKkvKafRqZTCHCqiZ+4L71YoIVIogftP3J41xsrz3uhUZRzSWVofe6hgyoBkoad72nAx3Goel4VRpMVj7fyUUUncS8RrbD26jKZNzF8PJb410fQJyAjt/kFqZk99xIUD1ZsFy//k80a8z7RcuHLXNaqiPjkkuP9QzBvLPcuSuamRbJ/+2dFPzG8ZLt12r9EBOQtt5z52rSY2utdKuFGamzGYHMhEFhmpQhhmg2juf/nJ8imnyRfvHzR/y65tuA/Fp8UO/l0s52zmBTcVsGthZYxFScrCWUpDGOAn03JZqf/NOkqoQ7JCWPj1xsmg3hdNzjvM0hcV76UlCt45FYSoSRu4xVBA8vLr4cr99UlI1Zv9063/h3GJZ+HD8MbcCsPxzlH0zhW4/4SgZw7x/Oc7wa8o35Na5juHBJDivsbfdmk+5cK8E/1HEdzckR/FQ/kj9FNwcvnoNNq6MKgYZZ7D8Zw82OfyPTGUDEFQeb9ccsvz9DQfbryo+Ju8Xx/BDnmAu1QoL/1h9PHFzlKlUUdMPMZGvUh/CUOzPyivJX1p+cBwpCtu9QwtsapYhO/26hvnBw1k49mrOeVO528g8BD2wtGkXfLfxyIjb0ut6b1ikoYqmvx1PM0IOxeF9nqZ50ct3IJ9S6CQ4KbJfEWbyvJM6WW4epPJFoYdBsQ7+Wdn6P3ml2alPjgcXP1A/Gup9wYNY22+IdNbnVhNjd0TNrmyrp6K2+852tdpWWCUOkbXv9oeriIXWK0N6MTOaU1sMcMxcnoIptw4jw3XL1xaWuDJ6Zvpd3MdrbKzfnDspUXxMJHZSjCFcX8MvS2XI1gtvkyykAD+XRuO/29h0bAzo575waXagOAJO9v0vhQrXixGkbY5AYNWiatV5mB9B6pljmcf6sWaL5ZGBC4HLqj7x8xZz5QNkHt/8wmNdrIN7sBJTp2jgXwwdLrHw3RQYjSYLcgbktWasmJKHBBGgZrEl1dxYEoHdEkHKKKI+NNoufIVCg5GiyLn7xQit3+1okNMWNgRZZsVf7M02EX+5UK4x6rrbinQ/ZFSMq0MflwIdf8a3wkugj+vGXKF1w0jgfFD9E1KQFxNMyv32MC6YOYqxILyAIlteJD7gGt6lidy9i/JiquJKYyGviWV5MaiO0T6R5cGXDhIkkBRgP2uvvNWSyzWzqQoj6vCIYkLTzd4rO7B0yU1d+Mrw/g2hijH6HOASTM01+xujphLkbrg8F91OBR5dm+e4SEq9BFbNxMh1YM9xc/Hoq06yK99rjVKMUW3YaDReUg8vY0zPN3cja+QLG+tJOgAKj3p2XBIhSnoVnhBldaP8R8XjxPE0dhKr+2HoBPjGPgHPDVPthDgp/jMcJMay6Jone4ppcuexFZ+XK6Gf+Am1yNGS9UlF+opk+D6Fc84RlA4O6yiWMeKElPTWvCAt/CRRJYJeEXzS5ldThhTcO5cbSq477UD2xei1bhGKYSbwNbl/AFHYZvbzUpZgx72AZyW52oHDAWyEhfQuX2QohofxGgd8Y8hY5ZJNQghM+cM5ikShJKsHX6cBgoA1X9TRv8achvZgV0x1ZaNgGbmnsZURvplXbkGiII/GGt765G3qIP5if/BNJ76MomTmQ2FC6N/FjXUZ3+RFXYr3I9pvJ8/Mns4B1VWWYjXxmlkD15xT2xouA7aGDsZWE+DMzcecMltn6iKptBEpb8j+OZ+ZL8ZvoDp4o2J3m/RPJPBqduAJrdjxN+U66emvrgKMlXdGaDegmLFjc+BStazERSOZoRbTFSpUtmITSRNS7AmuiNEmef1v5qG2wDJs757yRmIW1OWhQpG8afPpJoHDycSJ2MSPzz+uVP6Z07+EBYjjm7/vLTN7eMl4DPEqBwotQC2ek9i5q6Ath4qCSeLiU8qGId9ILxwYwZJU4f8uwpjvP2aY6Nl/R5YRcWiSZ3+t4P9ECdaPZPcxg1SEYTxbPdJtm30xyKkjCMB+3mr39gyiW7TxDmU2u6GMot5Qbt4jf4nx0JuYPPWATFXePKrhZIdG4icQjTn1tE8poN+MCJWVb6IAA";
//#endregion
//#region src/games/isles/art/keepers/g11.webp?url
var g11_default = new URL("g11-BR1MpPnA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g12-96.webp?url
var g12_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g12.webp?url
var g12_default = new URL("g12-CmDRXtyC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g13-96.webp?url
var g13_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g13.webp?url
var g13_default = new URL("g13-DeCYXEHA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g14-96.webp?url
var g14_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g14.webp?url
var g14_default = new URL("g14-DF5NoG76.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g15-96.webp?url
var g15_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g15.webp?url
var g15_default = new URL("g15-BXq-K6dh.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g16-96.webp?url
var g16_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g16.webp?url
var g16_default = new URL("g16-DYvU3P_T.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g17-96.webp?url
var g17_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g17.webp?url
var g17_default = new URL("g17-H6SLBHe8.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g18-96.webp?url
var g18_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g18.webp?url
var g18_default = new URL("g18-Drm5nYkV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g19-96.webp?url
var g19_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g19.webp?url
var g19_default = new URL("g19-BDI-HKp9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/keepers/g20-96.webp?url
var g20_96_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/isles/art/keepers/g20.webp?url
var g20_default = new URL("g20-fFUNcZfM.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/lighthouse-1.webp?url
var lighthouse_1_default = new URL("lighthouse-1-Bo8lpx04.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/lighthouse-2.webp?url
var lighthouse_2_default = new URL("lighthouse-2-C-ArYlXM.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/lighthouse-3.webp?url
var lighthouse_3_default = new URL("lighthouse-3-Dc7j7c5X.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/lighthouse-4.webp?url
var lighthouse_4_default = new URL("lighthouse-4-D6jZ2y_J.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/base-1.webp?url
var base_1_default$3 = new URL("base-1-CmFMcieF.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/base-2.webp?url
var base_2_default$3 = new URL("base-2-s9yVI8r3.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/base-3.webp?url
var base_3_default$3 = new URL("base-3-C4gP9fyP.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/base-4.webp?url
var base_4_default$3 = new URL("base-4-De-_m3CM.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/base-5.webp?url
var base_5_default$3 = new URL("base-5-CrVurhgT.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/base-garden.webp?url
var base_garden_default$3 = new URL("base-garden-BtHKLom9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bg-island-800.webp?url
var bg_island_800_default$3 = new URL("bg-island-800-CP_4Xwzn.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bg-island.webp?url
var bg_island_default$3 = new URL("bg-island-DbojAWtg.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bg-race-800.webp?url
var bg_race_800_default$3 = new URL("bg-race-800-Io4YN59B.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bg-race.webp?url
var bg_race_default$3 = new URL("bg-race-BYcGbk4r.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bg-sky-800.webp?url
var bg_sky_800_default$3 = new URL("bg-sky-800-CRaE8vxs.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bg-sky.webp?url
var bg_sky_default$3 = new URL("bg-sky-D-DF-BwK.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-dock-1.webp?url
var bld_dock_1_default$3 = new URL("bld-dock-1-B1So0rox.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-dock-2.webp?url
var bld_dock_2_default$3 = new URL("bld-dock-2-DNf-hxaT.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-dock-3.webp?url
var bld_dock_3_default$3 = new URL("bld-dock-3-DecvCcgW.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-empty.webp?url
var bld_empty_default$3 = new URL("bld-empty-B0ifQ_4Y.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-farm-1.webp?url
var bld_farm_1_default$3 = new URL("bld-farm-1-D5zCluPC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-farm-2.webp?url
var bld_farm_2_default$3 = new URL("bld-farm-2-C9OQ2lsH.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-farm-3.webp?url
var bld_farm_3_default$3 = new URL("bld-farm-3-DQeOSVaV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-house-1.webp?url
var bld_house_1_default$3 = new URL("bld-house-1-CHqhziLE.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-house-2.webp?url
var bld_house_2_default$3 = new URL("bld-house-2-BtzA7EEB.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-house-3.webp?url
var bld_house_3_default$3 = new URL("bld-house-3-DoQGTBKX.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-library-1.webp?url
var bld_library_1_default$3 = new URL("bld-library-1-636ZNDur.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-library-2.webp?url
var bld_library_2_default$3 = new URL("bld-library-2-DrokpGrv.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-library-3.webp?url
var bld_library_3_default$3 = new URL("bld-library-3-CTF6apbe.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-mine-1.webp?url
var bld_mine_1_default$3 = new URL("bld-mine-1-DeTiCD7g.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-mine-2.webp?url
var bld_mine_2_default$3 = new URL("bld-mine-2-CYdqBPq0.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-mine-3.webp?url
var bld_mine_3_default$3 = new URL("bld-mine-3-CZVxsbrt.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-workshop-1.webp?url
var bld_workshop_1_default$3 = new URL("bld-workshop-1-BGB5UaZQ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-workshop-2.webp?url
var bld_workshop_2_default$3 = new URL("bld-workshop-2-tpwZjTkG.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/bld-workshop-3.webp?url
var bld_workshop_3_default$3 = new URL("bld-workshop-3-nGa43Z5E.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-arch.webp?url
var dec_arch_default$3 = new URL("dec-arch-BwaPwUPV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-balloon.webp?url
var dec_balloon_default$3 = new URL("dec-balloon-IaAp2tx2.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-bench.webp?url
var dec_bench_default$3 = new URL("dec-bench-rTeWMK9W.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-bridge.webp?url
var dec_bridge_default$3 = new URL("dec-bridge-mE-VYxyK.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-cherry.webp?url
var dec_cherry_default$3 = new URL("dec-cherry-Cy74ZXOH.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-chimes.webp?url
var dec_chimes_default$3 = new URL("dec-chimes-ByNZogdC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-flags.webp?url
var dec_flags_default$3 = new URL("dec-flags-RqL69U4-.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-flowers.webp?url
var dec_flowers_default$3 = new URL("dec-flowers-CzfZNftN.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-fountain.webp?url
var dec_fountain_default$3 = new URL("dec-fountain-HSEvhVI4.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-lantern.webp?url
var dec_lantern_default$3 = new URL("dec-lantern-Csw0OENR.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-rainbow.webp?url
var dec_rainbow_default$3 = new URL("dec-rainbow-B5KSFLgT.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/dec-telescope.webp?url
var dec_telescope_default$3 = new URL("dec-telescope-BhuZ3n2g.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/landmark-1.webp?url
var landmark_1_default$3 = new URL("landmark-1-drc7EZjf.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/landmark-2.webp?url
var landmark_2_default$3 = new URL("landmark-2-v_yrOGZE.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/landmark-3.webp?url
var landmark_3_default$3 = new URL("landmark-3-BMldtP94.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/landmark-4.webp?url
var landmark_4_default$3 = new URL("landmark-4-CJkj2N-l.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/scene-landmark-800.webp?url
var scene_landmark_800_default$3 = new URL("scene-landmark-800--_WNevpo.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/scene-landmark.webp?url
var scene_landmark_default$3 = new URL("scene-landmark-B5qQDQ-U.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/scene-night-800.webp?url
var scene_night_800_default$4 = new URL("scene-night-800-Cr86PPFZ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/scene-night.webp?url
var scene_night_default$4 = new URL("scene-night-Cb3wtJZj.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/walker-1.webp?url
var walker_1_default$4 = new URL("walker-1-C91Te7US.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/walker-2.webp?url
var walker_2_default$4 = new URL("walker-2-DArHM8uS.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/walker-3.webp?url
var walker_3_default$4 = new URL("walker-3-B-pv45VD.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/walker-4.webp?url
var walker_4_default$4 = new URL("walker-4-BNA53ykb.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/walker-5.webp?url
var walker_5_default$4 = new URL("walker-5-DvJnbD_3.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/matariki/walker-6.webp?url
var walker_6_default$4 = new URL("walker-6-CS4pOEgK.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/base-1.webp?url
var base_1_default$2 = new URL("base-1-05wC2bAu.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/base-2.webp?url
var base_2_default$2 = new URL("base-2-Cwv7ZLX4.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/base-3.webp?url
var base_3_default$2 = new URL("base-3-Cut88J1i.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/base-4.webp?url
var base_4_default$2 = new URL("base-4-BjRdpMpM.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/base-5.webp?url
var base_5_default$2 = new URL("base-5-BEDz3jru.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/base-garden.webp?url
var base_garden_default$2 = new URL("base-garden-DgawB4xC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bg-island-800.webp?url
var bg_island_800_default$2 = new URL("bg-island-800-Ds_KZ-yk.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bg-island.webp?url
var bg_island_default$2 = new URL("bg-island-Cm_x_dtR.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bg-race-800.webp?url
var bg_race_800_default$2 = new URL("bg-race-800-Cx-46zhA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bg-race.webp?url
var bg_race_default$2 = new URL("bg-race-BVGqqLAY.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bg-sky-800.webp?url
var bg_sky_800_default$2 = new URL("bg-sky-800-f887QnZ8.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bg-sky.webp?url
var bg_sky_default$2 = new URL("bg-sky-CXu8X7PR.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-dock-1.webp?url
var bld_dock_1_default$2 = new URL("bld-dock-1-Be2g-4gN.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-dock-2.webp?url
var bld_dock_2_default$2 = new URL("bld-dock-2-oDS5t4CO.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-dock-3.webp?url
var bld_dock_3_default$2 = new URL("bld-dock-3-aHAuvwLn.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-empty.webp?url
var bld_empty_default$2 = new URL("bld-empty-CugeXgKW.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-farm-1.webp?url
var bld_farm_1_default$2 = new URL("bld-farm-1-BPLtnnC4.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-farm-2.webp?url
var bld_farm_2_default$2 = new URL("bld-farm-2-Dpv5HyTU.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-farm-3.webp?url
var bld_farm_3_default$2 = new URL("bld-farm-3-DKoVCfPp.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-house-1.webp?url
var bld_house_1_default$2 = new URL("bld-house-1-C7BLMuQ1.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-house-2.webp?url
var bld_house_2_default$2 = new URL("bld-house-2-BBy54dYe.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-house-3.webp?url
var bld_house_3_default$2 = new URL("bld-house-3-nv4kiTxP.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-library-1.webp?url
var bld_library_1_default$2 = new URL("bld-library-1-D0DtxS8K.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-library-2.webp?url
var bld_library_2_default$2 = new URL("bld-library-2-CTGzEmSx.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-library-3.webp?url
var bld_library_3_default$2 = new URL("bld-library-3-t-XXukGO.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-mine-1.webp?url
var bld_mine_1_default$2 = new URL("bld-mine-1-BhsziOUg.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-mine-2.webp?url
var bld_mine_2_default$2 = new URL("bld-mine-2-CPbnPdAy.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-mine-3.webp?url
var bld_mine_3_default$2 = new URL("bld-mine-3-DtXfHPnt.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-workshop-1.webp?url
var bld_workshop_1_default$2 = new URL("bld-workshop-1-DhtH_QEJ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-workshop-2.webp?url
var bld_workshop_2_default$2 = new URL("bld-workshop-2-BqzArG4P.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/bld-workshop-3.webp?url
var bld_workshop_3_default$2 = new URL("bld-workshop-3-Dko9sK92.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-arch.webp?url
var dec_arch_default$2 = new URL("dec-arch-DYWqNXcy.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-balloon.webp?url
var dec_balloon_default$2 = new URL("dec-balloon-C426b9eI.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-bench.webp?url
var dec_bench_default$2 = new URL("dec-bench-Dl5FMSIe.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-bridge.webp?url
var dec_bridge_default$2 = new URL("dec-bridge-BtYNGdfn.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-cherry.webp?url
var dec_cherry_default$2 = new URL("dec-cherry-DzcPjhjP.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-chimes.webp?url
var dec_chimes_default$2 = new URL("dec-chimes-BYDubBFY.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-flags.webp?url
var dec_flags_default$2 = new URL("dec-flags-c07z6KI6.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-flowers.webp?url
var dec_flowers_default$2 = new URL("dec-flowers-eyUijSyK.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-fountain.webp?url
var dec_fountain_default$2 = new URL("dec-fountain-DdoFN2dD.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-lantern.webp?url
var dec_lantern_default$2 = new URL("dec-lantern-J21ksAyS.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-rainbow.webp?url
var dec_rainbow_default$2 = new URL("dec-rainbow-C02Y-QAa.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/dec-telescope.webp?url
var dec_telescope_default$2 = new URL("dec-telescope-xzF5WHcK.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/landmark-1.webp?url
var landmark_1_default$2 = new URL("landmark-1-DJevsSOS.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/landmark-2.webp?url
var landmark_2_default$2 = new URL("landmark-2-CCLGqdEA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/landmark-3.webp?url
var landmark_3_default$2 = new URL("landmark-3-C8-w3cmO.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/landmark-4.webp?url
var landmark_4_default$2 = new URL("landmark-4-CWpr17kD.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/scene-landmark-800.webp?url
var scene_landmark_800_default$2 = new URL("scene-landmark-800-DXhN3jgB.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/scene-landmark.webp?url
var scene_landmark_default$2 = new URL("scene-landmark-CJ4S7lgP.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/scene-night-800.webp?url
var scene_night_800_default$3 = new URL("scene-night-800-CNrp9al5.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/scene-night.webp?url
var scene_night_default$3 = new URL("scene-night-CU7Thits.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/walker-1.webp?url
var walker_1_default$3 = new URL("walker-1-BVfHQc0D.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/walker-2.webp?url
var walker_2_default$3 = new URL("walker-2-C4sYDEAN.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/walker-3.webp?url
var walker_3_default$3 = new URL("walker-3-CKMYBpQA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/walker-4.webp?url
var walker_4_default$3 = new URL("walker-4-CT5kjsq_.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/walker-5.webp?url
var walker_5_default$3 = new URL("walker-5-DUQ2RHOC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/ngahere/walker-6.webp?url
var walker_6_default$3 = new URL("walker-6-DJjWvoaR.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/base-1.webp?url
var base_1_default$1 = new URL("base-1-DJgm75Ol.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/base-2.webp?url
var base_2_default$1 = new URL("base-2-djpiyj6-.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/base-3.webp?url
var base_3_default$1 = new URL("base-3-B9pyJpl9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/base-4.webp?url
var base_4_default$1 = new URL("base-4-C8vehsT1.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/base-5.webp?url
var base_5_default$1 = new URL("base-5-L4f_WVzp.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/base-garden.webp?url
var base_garden_default$1 = new URL("base-garden-DDYF5G5-.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bg-island-800.webp?url
var bg_island_800_default$1 = new URL("bg-island-800-D489dzB1.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bg-island.webp?url
var bg_island_default$1 = new URL("bg-island-DFLF_nTS.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bg-race-800.webp?url
var bg_race_800_default$1 = new URL("bg-race-800-BEltZfwP.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bg-race.webp?url
var bg_race_default$1 = new URL("bg-race-_pt69d4J.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bg-sky-800.webp?url
var bg_sky_800_default$1 = new URL("bg-sky-800-B0rJLGHi.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bg-sky.webp?url
var bg_sky_default$1 = new URL("bg-sky-C_uWXChg.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-dock-1.webp?url
var bld_dock_1_default$1 = new URL("bld-dock-1-B3DsfHfU.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-dock-2.webp?url
var bld_dock_2_default$1 = new URL("bld-dock-2-CbQGHKW6.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-dock-3.webp?url
var bld_dock_3_default$1 = new URL("bld-dock-3-vif-ACs_.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-empty.webp?url
var bld_empty_default$1 = new URL("bld-empty-nGd0rNym.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-farm-1.webp?url
var bld_farm_1_default$1 = new URL("bld-farm-1-pgepaA8B.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-farm-2.webp?url
var bld_farm_2_default$1 = new URL("bld-farm-2-B66BuJYF.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-farm-3.webp?url
var bld_farm_3_default$1 = new URL("bld-farm-3-CFs9mM5g.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-house-1.webp?url
var bld_house_1_default$1 = new URL("bld-house-1-DcghdAyX.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-house-2.webp?url
var bld_house_2_default$1 = new URL("bld-house-2-C7ULJEyL.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-house-3.webp?url
var bld_house_3_default$1 = new URL("bld-house-3-CNCxIcWk.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-library-1.webp?url
var bld_library_1_default$1 = new URL("bld-library-1-DBIjbb2n.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-library-2.webp?url
var bld_library_2_default$1 = new URL("bld-library-2-jMIV5NFJ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-library-3.webp?url
var bld_library_3_default$1 = new URL("bld-library-3-D9-NGGYH.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-mine-1.webp?url
var bld_mine_1_default$1 = new URL("bld-mine-1-nF3yTM-V.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-mine-2.webp?url
var bld_mine_2_default$1 = new URL("bld-mine-2-Byb4G7y3.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-mine-3.webp?url
var bld_mine_3_default$1 = new URL("bld-mine-3-BNey_9zP.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-workshop-1.webp?url
var bld_workshop_1_default$1 = new URL("bld-workshop-1-BQiL_Kqi.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-workshop-2.webp?url
var bld_workshop_2_default$1 = new URL("bld-workshop-2-CjLfWWO5.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/bld-workshop-3.webp?url
var bld_workshop_3_default$1 = new URL("bld-workshop-3-qAS_wSun.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-arch.webp?url
var dec_arch_default$1 = new URL("dec-arch-o-cS5KJm.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-balloon.webp?url
var dec_balloon_default$1 = new URL("dec-balloon-Dew3r4NU.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-bench.webp?url
var dec_bench_default$1 = new URL("dec-bench-kXgC4LC9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-bridge.webp?url
var dec_bridge_default$1 = new URL("dec-bridge-CZcTyVXp.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-cherry.webp?url
var dec_cherry_default$1 = new URL("dec-cherry-DR8tKQxD.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-chimes.webp?url
var dec_chimes_default$1 = new URL("dec-chimes-dkDu_tDB.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-flags.webp?url
var dec_flags_default$1 = new URL("dec-flags-Bt6sUuIQ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-flowers.webp?url
var dec_flowers_default$1 = new URL("dec-flowers-BQa65jmD.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-fountain.webp?url
var dec_fountain_default$1 = new URL("dec-fountain-Bh-1sIy6.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-lantern.webp?url
var dec_lantern_default$1 = new URL("dec-lantern-Be__8lpD.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-rainbow.webp?url
var dec_rainbow_default$1 = new URL("dec-rainbow-BC4Lahbk.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/dec-telescope.webp?url
var dec_telescope_default$1 = new URL("dec-telescope-xMvOTmuQ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/landmark-1.webp?url
var landmark_1_default$1 = new URL("landmark-1-CCsAX-H9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/landmark-2.webp?url
var landmark_2_default$1 = new URL("landmark-2-BuRSKJZM.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/landmark-3.webp?url
var landmark_3_default$1 = new URL("landmark-3-C1SYBCdn.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/landmark-4.webp?url
var landmark_4_default$1 = new URL("landmark-4-BBMcDcuv.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/scene-landmark-800.webp?url
var scene_landmark_800_default$1 = new URL("scene-landmark-800-B46qsdLe.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/scene-landmark.webp?url
var scene_landmark_default$1 = new URL("scene-landmark-BrKNOpYE.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/scene-night-800.webp?url
var scene_night_800_default$2 = new URL("scene-night-800-BcvjOIpW.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/scene-night.webp?url
var scene_night_default$2 = new URL("scene-night-kzI1WDlk.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/walker-1.webp?url
var walker_1_default$2 = new URL("walker-1-D_jlfnP2.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/walker-2.webp?url
var walker_2_default$2 = new URL("walker-2-CYKqi0zY.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/walker-3.webp?url
var walker_3_default$2 = new URL("walker-3-7hSQlNBn.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/walker-4.webp?url
var walker_4_default$2 = new URL("walker-4-D-xTGUb1.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/walker-5.webp?url
var walker_5_default$2 = new URL("walker-5-P_Eq0RqT.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/oasis/walker-6.webp?url
var walker_6_default$2 = new URL("walker-6-BMqhCwtb.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/pip-cheer.webp?url
var pip_cheer_default = new URL("pip-cheer-T-lj7fHz.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/pip-point.webp?url
var pip_point_default = new URL("pip-point-CoeNTqDc.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/pip-think.webp?url
var pip_think_default = new URL("pip-think-DOwj4sYh.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/pip-wave.webp?url
var pip_wave_default = new URL("pip-wave-_cQu3GTL.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/scene-hall-800.webp?url
var scene_hall_800_default = new URL("scene-hall-800-D-ViiBJV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/scene-hall.webp?url
var scene_hall_default = new URL("scene-hall-DQf3RVn5.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/scene-night-800.webp?url
var scene_night_800_default$1 = new URL("scene-night-800-CwEPlM-k.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/scene-night.webp?url
var scene_night_default$1 = new URL("scene-night-DWxalTRd.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/scene-season-800.webp?url
var scene_season_800_default = new URL("scene-season-800-BMYJcRMk.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/scene-season.webp?url
var scene_season_default = new URL("scene-season-BapMTUaC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/base-1.webp?url
var base_1_default = new URL("base-1-T32cODaV.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/base-2.webp?url
var base_2_default = new URL("base-2-Cv9TZnvZ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/base-3.webp?url
var base_3_default = new URL("base-3-zki9v0GJ.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/base-4.webp?url
var base_4_default = new URL("base-4-Dqj44Ag1.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/base-5.webp?url
var base_5_default = new URL("base-5-BdZHp6un.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/base-garden.webp?url
var base_garden_default = new URL("base-garden-C2Yhu6d8.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bg-island-800.webp?url
var bg_island_800_default = new URL("bg-island-800-BnrUC5f3.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bg-island.webp?url
var bg_island_default = new URL("bg-island-CS8Go7KW.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bg-race-800.webp?url
var bg_race_800_default = new URL("bg-race-800-DfWT5FFX.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bg-race.webp?url
var bg_race_default = new URL("bg-race-D3-yd7PA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bg-sky-800.webp?url
var bg_sky_800_default = new URL("bg-sky-800-GdR68cLe.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bg-sky.webp?url
var bg_sky_default = new URL("bg-sky-DrSjvFUo.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-dock-1.webp?url
var bld_dock_1_default = new URL("bld-dock-1-BuXy2Ho3.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-dock-2.webp?url
var bld_dock_2_default = new URL("bld-dock-2-D1Em7EXo.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-dock-3.webp?url
var bld_dock_3_default = new URL("bld-dock-3-DkPtzj-n.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-empty.webp?url
var bld_empty_default = new URL("bld-empty-BG3iz2PE.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-farm-1.webp?url
var bld_farm_1_default = new URL("bld-farm-1-FXs8jJgw.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-farm-2.webp?url
var bld_farm_2_default = new URL("bld-farm-2-5U21xYop.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-farm-3.webp?url
var bld_farm_3_default = new URL("bld-farm-3-COkdZbX7.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-house-1.webp?url
var bld_house_1_default = new URL("bld-house-1-B7hHn26b.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-house-2.webp?url
var bld_house_2_default = new URL("bld-house-2-3XsrlQzt.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-house-3.webp?url
var bld_house_3_default = new URL("bld-house-3-zi9DVDyu.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-library-1.webp?url
var bld_library_1_default = new URL("bld-library-1-Bz7wtxim.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-library-2.webp?url
var bld_library_2_default = new URL("bld-library-2-Df-y83Vq.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-library-3.webp?url
var bld_library_3_default = new URL("bld-library-3-lmgwOa7D.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-mine-1.webp?url
var bld_mine_1_default = new URL("bld-mine-1-Ck296FTf.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-mine-2.webp?url
var bld_mine_2_default = new URL("bld-mine-2-Q_pUJpMK.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-mine-3.webp?url
var bld_mine_3_default = new URL("bld-mine-3-D4FwnMQU.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-workshop-1.webp?url
var bld_workshop_1_default = new URL("bld-workshop-1-CHFH_ZO4.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-workshop-2.webp?url
var bld_workshop_2_default = new URL("bld-workshop-2-C9pJ4rku.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/bld-workshop-3.webp?url
var bld_workshop_3_default = new URL("bld-workshop-3-BPFHIdkg.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-arch.webp?url
var dec_arch_default = new URL("dec-arch-c0rmLPBl.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-balloon.webp?url
var dec_balloon_default = new URL("dec-balloon-BjMqEF8E.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-bench.webp?url
var dec_bench_default = new URL("dec-bench-BT5IhXzx.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-bridge.webp?url
var dec_bridge_default = new URL("dec-bridge-BX7iZ9v9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-cherry.webp?url
var dec_cherry_default = new URL("dec-cherry-C6aXI72Z.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-chimes.webp?url
var dec_chimes_default = new URL("dec-chimes-2S5aVxeb.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-flags.webp?url
var dec_flags_default = new URL("dec-flags-DtXXVh08.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-flowers.webp?url
var dec_flowers_default = new URL("dec-flowers-_EeSAQnC.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-fountain.webp?url
var dec_fountain_default = new URL("dec-fountain-DlOUoDHP.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-lantern.webp?url
var dec_lantern_default = new URL("dec-lantern-C3jxp2o9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-rainbow.webp?url
var dec_rainbow_default = new URL("dec-rainbow-6KcWnj3q.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/dec-telescope.webp?url
var dec_telescope_default = new URL("dec-telescope-nCfaUR14.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/landmark-1.webp?url
var landmark_1_default = new URL("landmark-1-Bw4MbpbM.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/landmark-2.webp?url
var landmark_2_default = new URL("landmark-2-BkvpPSax.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/landmark-3.webp?url
var landmark_3_default = new URL("landmark-3-DIw9mKug.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/landmark-4.webp?url
var landmark_4_default = new URL("landmark-4-spQ5HsPw.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/scene-landmark-800.webp?url
var scene_landmark_800_default = new URL("scene-landmark-800-C2GGkt6W.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/scene-landmark.webp?url
var scene_landmark_default = new URL("scene-landmark-CyT2CZ2E.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/scene-night-800.webp?url
var scene_night_800_default = new URL("scene-night-800-CZpc0LOj.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/scene-night.webp?url
var scene_night_default = new URL("scene-night-C5vVqVM4.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/walker-1.webp?url
var walker_1_default$1 = new URL("walker-1-BZF5FIki.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/walker-2.webp?url
var walker_2_default$1 = new URL("walker-2-LuLavY-j.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/walker-3.webp?url
var walker_3_default$1 = new URL("walker-3-ZuTJqb3T.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/walker-4.webp?url
var walker_4_default$1 = new URL("walker-4-DRRKbRB9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/walker-5.webp?url
var walker_5_default$1 = new URL("walker-5-DLCicjM5.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/shore/walker-6.webp?url
var walker_6_default$1 = new URL("walker-6-DqbWZU9b.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/walker-1.webp?url
var walker_1_default = new URL("walker-1-DT_bVuhf.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/walker-2.webp?url
var walker_2_default = new URL("walker-2-DmNtRMj_.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/walker-3.webp?url
var walker_3_default = new URL("walker-3-CciCvYKA.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/walker-4.webp?url
var walker_4_default = new URL("walker-4-Dy8ECluB.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/walker-5.webp?url
var walker_5_default = new URL("walker-5-BPhqBILT.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/walker-6.webp?url
var walker_6_default = new URL("walker-6-DOfk7fBe.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/weather-breeze-800.webp?url
var weather_breeze_800_default = new URL("weather-breeze-800-D5pva027.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/weather-breeze.webp?url
var weather_breeze_default = new URL("weather-breeze-C5QjZ1sa.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/weather-geese-800.webp?url
var weather_geese_800_default = new URL("weather-geese-800-C_9Tbv5-.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/weather-geese.webp?url
var weather_geese_default = new URL("weather-geese-DHpIaxom.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/weather-rainbow-800.webp?url
var weather_rainbow_800_default = new URL("weather-rainbow-800-C7eM2Oe4.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/weather-rainbow.webp?url
var weather_rainbow_default = new URL("weather-rainbow-BKPj4s8P.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/weather-traveller-800.webp?url
var weather_traveller_800_default = new URL("weather-traveller-800-BLAZPnc9.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/weather-traveller.webp?url
var weather_traveller_default = new URL("weather-traveller-D2iCKw-K.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/base-1.webp": base_1_default$8,
	"./art/base-2.webp": base_2_default$8,
	"./art/base-3.webp": base_3_default$8,
	"./art/base-4.webp": base_4_default$8,
	"./art/base-5.webp": base_5_default$8,
	"./art/base-garden.webp": base_garden_default$8,
	"./art/bg-island-800.webp": bg_island_800_default$8,
	"./art/bg-island.webp": bg_island_default$8,
	"./art/bg-race-800.webp": bg_race_800_default$8,
	"./art/bg-race.webp": bg_race_default$8,
	"./art/bg-sky-800.webp": bg_sky_800_default$8,
	"./art/bg-sky.webp": bg_sky_default$8,
	"./art/bld-dock-1.webp": bld_dock_1_default$8,
	"./art/bld-dock-2.webp": bld_dock_2_default$8,
	"./art/bld-dock-3.webp": bld_dock_3_default$8,
	"./art/bld-empty.webp": bld_empty_default$8,
	"./art/bld-farm-1.webp": bld_farm_1_default$8,
	"./art/bld-farm-2.webp": bld_farm_2_default$8,
	"./art/bld-farm-3.webp": bld_farm_3_default$8,
	"./art/bld-house-1.webp": bld_house_1_default$8,
	"./art/bld-house-2.webp": bld_house_2_default$8,
	"./art/bld-house-3.webp": bld_house_3_default$8,
	"./art/bld-library-1.webp": bld_library_1_default$8,
	"./art/bld-library-2.webp": bld_library_2_default$8,
	"./art/bld-library-3.webp": bld_library_3_default$8,
	"./art/bld-mine-1.webp": bld_mine_1_default$8,
	"./art/bld-mine-2.webp": bld_mine_2_default$8,
	"./art/bld-mine-3.webp": bld_mine_3_default$8,
	"./art/bld-workshop-1.webp": bld_workshop_1_default$8,
	"./art/bld-workshop-2.webp": bld_workshop_2_default$8,
	"./art/bld-workshop-3.webp": bld_workshop_3_default$8,
	"./art/boat-blue.webp": boat_blue_default,
	"./art/boat-gulls.webp": boat_gulls_default,
	"./art/boat-red.webp": boat_red_default,
	"./art/boat-yellow.webp": boat_yellow_default,
	"./art/candy/base-1.webp": base_1_default$7,
	"./art/candy/base-2.webp": base_2_default$7,
	"./art/candy/base-3.webp": base_3_default$7,
	"./art/candy/base-4.webp": base_4_default$7,
	"./art/candy/base-5.webp": base_5_default$7,
	"./art/candy/base-garden.webp": base_garden_default$7,
	"./art/candy/bg-island-800.webp": bg_island_800_default$7,
	"./art/candy/bg-island.webp": bg_island_default$7,
	"./art/candy/bg-race-800.webp": bg_race_800_default$7,
	"./art/candy/bg-race.webp": bg_race_default$7,
	"./art/candy/bg-sky-800.webp": bg_sky_800_default$7,
	"./art/candy/bg-sky.webp": bg_sky_default$7,
	"./art/candy/bld-dock-1.webp": bld_dock_1_default$7,
	"./art/candy/bld-dock-2.webp": bld_dock_2_default$7,
	"./art/candy/bld-dock-3.webp": bld_dock_3_default$7,
	"./art/candy/bld-empty.webp": bld_empty_default$7,
	"./art/candy/bld-farm-1.webp": bld_farm_1_default$7,
	"./art/candy/bld-farm-2.webp": bld_farm_2_default$7,
	"./art/candy/bld-farm-3.webp": bld_farm_3_default$7,
	"./art/candy/bld-house-1.webp": bld_house_1_default$7,
	"./art/candy/bld-house-2.webp": bld_house_2_default$7,
	"./art/candy/bld-house-3.webp": bld_house_3_default$7,
	"./art/candy/bld-library-1.webp": bld_library_1_default$7,
	"./art/candy/bld-library-2.webp": bld_library_2_default$7,
	"./art/candy/bld-library-3.webp": bld_library_3_default$7,
	"./art/candy/bld-mine-1.webp": bld_mine_1_default$7,
	"./art/candy/bld-mine-2.webp": bld_mine_2_default$7,
	"./art/candy/bld-mine-3.webp": bld_mine_3_default$7,
	"./art/candy/bld-workshop-1.webp": bld_workshop_1_default$7,
	"./art/candy/bld-workshop-2.webp": bld_workshop_2_default$7,
	"./art/candy/bld-workshop-3.webp": bld_workshop_3_default$7,
	"./art/candy/dec-arch.webp": dec_arch_default$8,
	"./art/candy/dec-balloon.webp": dec_balloon_default$8,
	"./art/candy/dec-bench.webp": dec_bench_default$8,
	"./art/candy/dec-bridge.webp": dec_bridge_default$8,
	"./art/candy/dec-cherry.webp": dec_cherry_default$8,
	"./art/candy/dec-chimes.webp": dec_chimes_default$8,
	"./art/candy/dec-flags.webp": dec_flags_default$8,
	"./art/candy/dec-flowers.webp": dec_flowers_default$8,
	"./art/candy/dec-fountain.webp": dec_fountain_default$8,
	"./art/candy/dec-lantern.webp": dec_lantern_default$8,
	"./art/candy/dec-rainbow.webp": dec_rainbow_default$8,
	"./art/candy/dec-telescope.webp": dec_telescope_default$8,
	"./art/candy/landmark-1.webp": landmark_1_default$7,
	"./art/candy/landmark-2.webp": landmark_2_default$7,
	"./art/candy/landmark-3.webp": landmark_3_default$7,
	"./art/candy/landmark-4.webp": landmark_4_default$7,
	"./art/candy/scene-landmark-800.webp": scene_landmark_800_default$7,
	"./art/candy/scene-landmark.webp": scene_landmark_default$7,
	"./art/candy/scene-night-800.webp": scene_night_800_default$8,
	"./art/candy/scene-night.webp": scene_night_default$8,
	"./art/candy/walker-1.webp": walker_1_default$8,
	"./art/candy/walker-2.webp": walker_2_default$8,
	"./art/candy/walker-3.webp": walker_3_default$8,
	"./art/candy/walker-4.webp": walker_4_default$8,
	"./art/candy/walker-5.webp": walker_5_default$8,
	"./art/candy/walker-6.webp": walker_6_default$8,
	"./art/century-lookout.webp": century_lookout_default,
	"./art/coral/base-1.webp": base_1_default$6,
	"./art/coral/base-2.webp": base_2_default$6,
	"./art/coral/base-3.webp": base_3_default$6,
	"./art/coral/base-4.webp": base_4_default$6,
	"./art/coral/base-5.webp": base_5_default$6,
	"./art/coral/base-garden.webp": base_garden_default$6,
	"./art/coral/bg-island-800.webp": bg_island_800_default$6,
	"./art/coral/bg-island.webp": bg_island_default$6,
	"./art/coral/bg-race-800.webp": bg_race_800_default$6,
	"./art/coral/bg-race.webp": bg_race_default$6,
	"./art/coral/bg-sky-800.webp": bg_sky_800_default$6,
	"./art/coral/bg-sky.webp": bg_sky_default$6,
	"./art/coral/bld-dock-1.webp": bld_dock_1_default$6,
	"./art/coral/bld-dock-2.webp": bld_dock_2_default$6,
	"./art/coral/bld-dock-3.webp": bld_dock_3_default$6,
	"./art/coral/bld-empty.webp": bld_empty_default$6,
	"./art/coral/bld-farm-1.webp": bld_farm_1_default$6,
	"./art/coral/bld-farm-2.webp": bld_farm_2_default$6,
	"./art/coral/bld-farm-3.webp": bld_farm_3_default$6,
	"./art/coral/bld-house-1.webp": bld_house_1_default$6,
	"./art/coral/bld-house-2.webp": bld_house_2_default$6,
	"./art/coral/bld-house-3.webp": bld_house_3_default$6,
	"./art/coral/bld-library-1.webp": bld_library_1_default$6,
	"./art/coral/bld-library-2.webp": bld_library_2_default$6,
	"./art/coral/bld-library-3.webp": bld_library_3_default$6,
	"./art/coral/bld-mine-1.webp": bld_mine_1_default$6,
	"./art/coral/bld-mine-2.webp": bld_mine_2_default$6,
	"./art/coral/bld-mine-3.webp": bld_mine_3_default$6,
	"./art/coral/bld-workshop-1.webp": bld_workshop_1_default$6,
	"./art/coral/bld-workshop-2.webp": bld_workshop_2_default$6,
	"./art/coral/bld-workshop-3.webp": bld_workshop_3_default$6,
	"./art/coral/dec-arch.webp": dec_arch_default$7,
	"./art/coral/dec-balloon.webp": dec_balloon_default$7,
	"./art/coral/dec-bench.webp": dec_bench_default$7,
	"./art/coral/dec-bridge.webp": dec_bridge_default$7,
	"./art/coral/dec-cherry.webp": dec_cherry_default$7,
	"./art/coral/dec-chimes.webp": dec_chimes_default$7,
	"./art/coral/dec-flags.webp": dec_flags_default$7,
	"./art/coral/dec-flowers.webp": dec_flowers_default$7,
	"./art/coral/dec-fountain.webp": dec_fountain_default$7,
	"./art/coral/dec-lantern.webp": dec_lantern_default$7,
	"./art/coral/dec-rainbow.webp": dec_rainbow_default$7,
	"./art/coral/dec-telescope.webp": dec_telescope_default$7,
	"./art/coral/landmark-1.webp": landmark_1_default$6,
	"./art/coral/landmark-2.webp": landmark_2_default$6,
	"./art/coral/landmark-3.webp": landmark_3_default$6,
	"./art/coral/landmark-4.webp": landmark_4_default$6,
	"./art/coral/scene-landmark-800.webp": scene_landmark_800_default$6,
	"./art/coral/scene-landmark.webp": scene_landmark_default$6,
	"./art/coral/scene-night-800.webp": scene_night_800_default$7,
	"./art/coral/scene-night.webp": scene_night_default$7,
	"./art/coral/walker-1.webp": walker_1_default$7,
	"./art/coral/walker-2.webp": walker_2_default$7,
	"./art/coral/walker-3.webp": walker_3_default$7,
	"./art/coral/walker-4.webp": walker_4_default$7,
	"./art/coral/walker-5.webp": walker_5_default$7,
	"./art/coral/walker-6.webp": walker_6_default$7,
	"./art/dec-arch.webp": dec_arch_default$6,
	"./art/dec-balloon.webp": dec_balloon_default$6,
	"./art/dec-bench.webp": dec_bench_default$6,
	"./art/dec-bridge.webp": dec_bridge_default$6,
	"./art/dec-cherry.webp": dec_cherry_default$6,
	"./art/dec-chimes.webp": dec_chimes_default$6,
	"./art/dec-flags.webp": dec_flags_default$6,
	"./art/dec-flowers.webp": dec_flowers_default$6,
	"./art/dec-fountain.webp": dec_fountain_default$6,
	"./art/dec-lantern.webp": dec_lantern_default$6,
	"./art/dec-rainbow.webp": dec_rainbow_default$6,
	"./art/dec-telescope.webp": dec_telescope_default$6,
	"./art/ember/base-1.webp": base_1_default$5,
	"./art/ember/base-2.webp": base_2_default$5,
	"./art/ember/base-3.webp": base_3_default$5,
	"./art/ember/base-4.webp": base_4_default$5,
	"./art/ember/base-5.webp": base_5_default$5,
	"./art/ember/base-garden.webp": base_garden_default$5,
	"./art/ember/bg-island-800.webp": bg_island_800_default$5,
	"./art/ember/bg-island.webp": bg_island_default$5,
	"./art/ember/bg-race-800.webp": bg_race_800_default$5,
	"./art/ember/bg-race.webp": bg_race_default$5,
	"./art/ember/bg-sky-800.webp": bg_sky_800_default$5,
	"./art/ember/bg-sky.webp": bg_sky_default$5,
	"./art/ember/bld-dock-1.webp": bld_dock_1_default$5,
	"./art/ember/bld-dock-2.webp": bld_dock_2_default$5,
	"./art/ember/bld-dock-3.webp": bld_dock_3_default$5,
	"./art/ember/bld-empty.webp": bld_empty_default$5,
	"./art/ember/bld-farm-1.webp": bld_farm_1_default$5,
	"./art/ember/bld-farm-2.webp": bld_farm_2_default$5,
	"./art/ember/bld-farm-3.webp": bld_farm_3_default$5,
	"./art/ember/bld-house-1.webp": bld_house_1_default$5,
	"./art/ember/bld-house-2.webp": bld_house_2_default$5,
	"./art/ember/bld-house-3.webp": bld_house_3_default$5,
	"./art/ember/bld-library-1.webp": bld_library_1_default$5,
	"./art/ember/bld-library-2.webp": bld_library_2_default$5,
	"./art/ember/bld-library-3.webp": bld_library_3_default$5,
	"./art/ember/bld-mine-1.webp": bld_mine_1_default$5,
	"./art/ember/bld-mine-2.webp": bld_mine_2_default$5,
	"./art/ember/bld-mine-3.webp": bld_mine_3_default$5,
	"./art/ember/bld-workshop-1.webp": bld_workshop_1_default$5,
	"./art/ember/bld-workshop-2.webp": bld_workshop_2_default$5,
	"./art/ember/bld-workshop-3.webp": bld_workshop_3_default$5,
	"./art/ember/dec-arch.webp": dec_arch_default$5,
	"./art/ember/dec-balloon.webp": dec_balloon_default$5,
	"./art/ember/dec-bench.webp": dec_bench_default$5,
	"./art/ember/dec-bridge.webp": dec_bridge_default$5,
	"./art/ember/dec-cherry.webp": dec_cherry_default$5,
	"./art/ember/dec-chimes.webp": dec_chimes_default$5,
	"./art/ember/dec-flags.webp": dec_flags_default$5,
	"./art/ember/dec-flowers.webp": dec_flowers_default$5,
	"./art/ember/dec-fountain.webp": dec_fountain_default$5,
	"./art/ember/dec-lantern.webp": dec_lantern_default$5,
	"./art/ember/dec-rainbow.webp": dec_rainbow_default$5,
	"./art/ember/dec-telescope.webp": dec_telescope_default$5,
	"./art/ember/landmark-1.webp": landmark_1_default$5,
	"./art/ember/landmark-2.webp": landmark_2_default$5,
	"./art/ember/landmark-3.webp": landmark_3_default$5,
	"./art/ember/landmark-4.webp": landmark_4_default$5,
	"./art/ember/scene-landmark-800.webp": scene_landmark_800_default$5,
	"./art/ember/scene-landmark.webp": scene_landmark_default$5,
	"./art/ember/scene-night-800.webp": scene_night_800_default$6,
	"./art/ember/scene-night.webp": scene_night_default$6,
	"./art/ember/walker-1.webp": walker_1_default$6,
	"./art/ember/walker-2.webp": walker_2_default$6,
	"./art/ember/walker-3.webp": walker_3_default$6,
	"./art/ember/walker-4.webp": walker_4_default$6,
	"./art/ember/walker-5.webp": walker_5_default$6,
	"./art/ember/walker-6.webp": walker_6_default$6,
	"./art/frost/base-1.webp": base_1_default$4,
	"./art/frost/base-2.webp": base_2_default$4,
	"./art/frost/base-3.webp": base_3_default$4,
	"./art/frost/base-4.webp": base_4_default$4,
	"./art/frost/base-5.webp": base_5_default$4,
	"./art/frost/base-garden.webp": base_garden_default$4,
	"./art/frost/bg-island-800.webp": bg_island_800_default$4,
	"./art/frost/bg-island.webp": bg_island_default$4,
	"./art/frost/bg-race-800.webp": bg_race_800_default$4,
	"./art/frost/bg-race.webp": bg_race_default$4,
	"./art/frost/bg-sky-800.webp": bg_sky_800_default$4,
	"./art/frost/bg-sky.webp": bg_sky_default$4,
	"./art/frost/bld-dock-1.webp": bld_dock_1_default$4,
	"./art/frost/bld-dock-2.webp": bld_dock_2_default$4,
	"./art/frost/bld-dock-3.webp": bld_dock_3_default$4,
	"./art/frost/bld-empty.webp": bld_empty_default$4,
	"./art/frost/bld-farm-1.webp": bld_farm_1_default$4,
	"./art/frost/bld-farm-2.webp": bld_farm_2_default$4,
	"./art/frost/bld-farm-3.webp": bld_farm_3_default$4,
	"./art/frost/bld-house-1.webp": bld_house_1_default$4,
	"./art/frost/bld-house-2.webp": bld_house_2_default$4,
	"./art/frost/bld-house-3.webp": bld_house_3_default$4,
	"./art/frost/bld-library-1.webp": bld_library_1_default$4,
	"./art/frost/bld-library-2.webp": bld_library_2_default$4,
	"./art/frost/bld-library-3.webp": bld_library_3_default$4,
	"./art/frost/bld-mine-1.webp": bld_mine_1_default$4,
	"./art/frost/bld-mine-2.webp": bld_mine_2_default$4,
	"./art/frost/bld-mine-3.webp": bld_mine_3_default$4,
	"./art/frost/bld-workshop-1.webp": bld_workshop_1_default$4,
	"./art/frost/bld-workshop-2.webp": bld_workshop_2_default$4,
	"./art/frost/bld-workshop-3.webp": bld_workshop_3_default$4,
	"./art/frost/dec-arch.webp": dec_arch_default$4,
	"./art/frost/dec-balloon.webp": dec_balloon_default$4,
	"./art/frost/dec-bench.webp": dec_bench_default$4,
	"./art/frost/dec-bridge.webp": dec_bridge_default$4,
	"./art/frost/dec-cherry.webp": dec_cherry_default$4,
	"./art/frost/dec-chimes.webp": dec_chimes_default$4,
	"./art/frost/dec-flags.webp": dec_flags_default$4,
	"./art/frost/dec-flowers.webp": dec_flowers_default$4,
	"./art/frost/dec-fountain.webp": dec_fountain_default$4,
	"./art/frost/dec-lantern.webp": dec_lantern_default$4,
	"./art/frost/dec-rainbow.webp": dec_rainbow_default$4,
	"./art/frost/dec-telescope.webp": dec_telescope_default$4,
	"./art/frost/landmark-1.webp": landmark_1_default$4,
	"./art/frost/landmark-2.webp": landmark_2_default$4,
	"./art/frost/landmark-3.webp": landmark_3_default$4,
	"./art/frost/landmark-4.webp": landmark_4_default$4,
	"./art/frost/scene-landmark-800.webp": scene_landmark_800_default$4,
	"./art/frost/scene-landmark.webp": scene_landmark_default$4,
	"./art/frost/scene-night-800.webp": scene_night_800_default$5,
	"./art/frost/scene-night.webp": scene_night_default$5,
	"./art/frost/walker-1.webp": walker_1_default$5,
	"./art/frost/walker-2.webp": walker_2_default$5,
	"./art/frost/walker-3.webp": walker_3_default$5,
	"./art/frost/walker-4.webp": walker_4_default$5,
	"./art/frost/walker-5.webp": walker_5_default$5,
	"./art/frost/walker-6.webp": walker_6_default$5,
	"./art/gift-cake.webp": gift_cake_default,
	"./art/gift-flowers.webp": gift_flowers_default,
	"./art/gift-lantern.webp": gift_lantern_default,
	"./art/icon-coin.webp": icon_coin_default,
	"./art/icon-crystal.webp": icon_crystal_default,
	"./art/keepers/b01-96.webp": b01_96_default,
	"./art/keepers/b01.webp": b01_default,
	"./art/keepers/b02-96.webp": b02_96_default,
	"./art/keepers/b02.webp": b02_default,
	"./art/keepers/b03-96.webp": b03_96_default,
	"./art/keepers/b03.webp": b03_default,
	"./art/keepers/b04-96.webp": b04_96_default,
	"./art/keepers/b04.webp": b04_default,
	"./art/keepers/b05-96.webp": b05_96_default,
	"./art/keepers/b05.webp": b05_default,
	"./art/keepers/b06-96.webp": b06_96_default,
	"./art/keepers/b06.webp": b06_default,
	"./art/keepers/b07-96.webp": b07_96_default,
	"./art/keepers/b07.webp": b07_default,
	"./art/keepers/b08-96.webp": b08_96_default,
	"./art/keepers/b08.webp": b08_default,
	"./art/keepers/b09-96.webp": b09_96_default,
	"./art/keepers/b09.webp": b09_default,
	"./art/keepers/b10-96.webp": b10_96_default,
	"./art/keepers/b10.webp": b10_default,
	"./art/keepers/b11-96.webp": b11_96_default,
	"./art/keepers/b11.webp": b11_default,
	"./art/keepers/b12-96.webp": b12_96_default,
	"./art/keepers/b12.webp": b12_default,
	"./art/keepers/b13-96.webp": b13_96_default,
	"./art/keepers/b13.webp": b13_default,
	"./art/keepers/b14-96.webp": b14_96_default,
	"./art/keepers/b14.webp": b14_default,
	"./art/keepers/b15-96.webp": b15_96_default,
	"./art/keepers/b15.webp": b15_default,
	"./art/keepers/b16-96.webp": b16_96_default,
	"./art/keepers/b16.webp": b16_default,
	"./art/keepers/b17-96.webp": b17_96_default,
	"./art/keepers/b17.webp": b17_default,
	"./art/keepers/b18-96.webp": b18_96_default,
	"./art/keepers/b18.webp": b18_default,
	"./art/keepers/b19-96.webp": b19_96_default,
	"./art/keepers/b19.webp": b19_default,
	"./art/keepers/b20-96.webp": b20_96_default,
	"./art/keepers/b20.webp": b20_default,
	"./art/keepers/g01-96.webp": g01_96_default,
	"./art/keepers/g01.webp": g01_default,
	"./art/keepers/g02-96.webp": g02_96_default,
	"./art/keepers/g02.webp": g02_default,
	"./art/keepers/g03-96.webp": g03_96_default,
	"./art/keepers/g03.webp": g03_default,
	"./art/keepers/g04-96.webp": g04_96_default,
	"./art/keepers/g04.webp": g04_default,
	"./art/keepers/g05-96.webp": g05_96_default,
	"./art/keepers/g05.webp": g05_default,
	"./art/keepers/g06-96.webp": g06_96_default,
	"./art/keepers/g06.webp": g06_default,
	"./art/keepers/g07-96.webp": g07_96_default,
	"./art/keepers/g07.webp": g07_default,
	"./art/keepers/g08-96.webp": g08_96_default,
	"./art/keepers/g08.webp": g08_default,
	"./art/keepers/g09-96.webp": g09_96_default,
	"./art/keepers/g09.webp": g09_default,
	"./art/keepers/g10-96.webp": g10_96_default,
	"./art/keepers/g10.webp": g10_default,
	"./art/keepers/g11-96.webp": g11_96_default,
	"./art/keepers/g11.webp": g11_default,
	"./art/keepers/g12-96.webp": g12_96_default,
	"./art/keepers/g12.webp": g12_default,
	"./art/keepers/g13-96.webp": g13_96_default,
	"./art/keepers/g13.webp": g13_default,
	"./art/keepers/g14-96.webp": g14_96_default,
	"./art/keepers/g14.webp": g14_default,
	"./art/keepers/g15-96.webp": g15_96_default,
	"./art/keepers/g15.webp": g15_default,
	"./art/keepers/g16-96.webp": g16_96_default,
	"./art/keepers/g16.webp": g16_default,
	"./art/keepers/g17-96.webp": g17_96_default,
	"./art/keepers/g17.webp": g17_default,
	"./art/keepers/g18-96.webp": g18_96_default,
	"./art/keepers/g18.webp": g18_default,
	"./art/keepers/g19-96.webp": g19_96_default,
	"./art/keepers/g19.webp": g19_default,
	"./art/keepers/g20-96.webp": g20_96_default,
	"./art/keepers/g20.webp": g20_default,
	"./art/lighthouse-1.webp": lighthouse_1_default,
	"./art/lighthouse-2.webp": lighthouse_2_default,
	"./art/lighthouse-3.webp": lighthouse_3_default,
	"./art/lighthouse-4.webp": lighthouse_4_default,
	"./art/matariki/base-1.webp": base_1_default$3,
	"./art/matariki/base-2.webp": base_2_default$3,
	"./art/matariki/base-3.webp": base_3_default$3,
	"./art/matariki/base-4.webp": base_4_default$3,
	"./art/matariki/base-5.webp": base_5_default$3,
	"./art/matariki/base-garden.webp": base_garden_default$3,
	"./art/matariki/bg-island-800.webp": bg_island_800_default$3,
	"./art/matariki/bg-island.webp": bg_island_default$3,
	"./art/matariki/bg-race-800.webp": bg_race_800_default$3,
	"./art/matariki/bg-race.webp": bg_race_default$3,
	"./art/matariki/bg-sky-800.webp": bg_sky_800_default$3,
	"./art/matariki/bg-sky.webp": bg_sky_default$3,
	"./art/matariki/bld-dock-1.webp": bld_dock_1_default$3,
	"./art/matariki/bld-dock-2.webp": bld_dock_2_default$3,
	"./art/matariki/bld-dock-3.webp": bld_dock_3_default$3,
	"./art/matariki/bld-empty.webp": bld_empty_default$3,
	"./art/matariki/bld-farm-1.webp": bld_farm_1_default$3,
	"./art/matariki/bld-farm-2.webp": bld_farm_2_default$3,
	"./art/matariki/bld-farm-3.webp": bld_farm_3_default$3,
	"./art/matariki/bld-house-1.webp": bld_house_1_default$3,
	"./art/matariki/bld-house-2.webp": bld_house_2_default$3,
	"./art/matariki/bld-house-3.webp": bld_house_3_default$3,
	"./art/matariki/bld-library-1.webp": bld_library_1_default$3,
	"./art/matariki/bld-library-2.webp": bld_library_2_default$3,
	"./art/matariki/bld-library-3.webp": bld_library_3_default$3,
	"./art/matariki/bld-mine-1.webp": bld_mine_1_default$3,
	"./art/matariki/bld-mine-2.webp": bld_mine_2_default$3,
	"./art/matariki/bld-mine-3.webp": bld_mine_3_default$3,
	"./art/matariki/bld-workshop-1.webp": bld_workshop_1_default$3,
	"./art/matariki/bld-workshop-2.webp": bld_workshop_2_default$3,
	"./art/matariki/bld-workshop-3.webp": bld_workshop_3_default$3,
	"./art/matariki/dec-arch.webp": dec_arch_default$3,
	"./art/matariki/dec-balloon.webp": dec_balloon_default$3,
	"./art/matariki/dec-bench.webp": dec_bench_default$3,
	"./art/matariki/dec-bridge.webp": dec_bridge_default$3,
	"./art/matariki/dec-cherry.webp": dec_cherry_default$3,
	"./art/matariki/dec-chimes.webp": dec_chimes_default$3,
	"./art/matariki/dec-flags.webp": dec_flags_default$3,
	"./art/matariki/dec-flowers.webp": dec_flowers_default$3,
	"./art/matariki/dec-fountain.webp": dec_fountain_default$3,
	"./art/matariki/dec-lantern.webp": dec_lantern_default$3,
	"./art/matariki/dec-rainbow.webp": dec_rainbow_default$3,
	"./art/matariki/dec-telescope.webp": dec_telescope_default$3,
	"./art/matariki/landmark-1.webp": landmark_1_default$3,
	"./art/matariki/landmark-2.webp": landmark_2_default$3,
	"./art/matariki/landmark-3.webp": landmark_3_default$3,
	"./art/matariki/landmark-4.webp": landmark_4_default$3,
	"./art/matariki/scene-landmark-800.webp": scene_landmark_800_default$3,
	"./art/matariki/scene-landmark.webp": scene_landmark_default$3,
	"./art/matariki/scene-night-800.webp": scene_night_800_default$4,
	"./art/matariki/scene-night.webp": scene_night_default$4,
	"./art/matariki/walker-1.webp": walker_1_default$4,
	"./art/matariki/walker-2.webp": walker_2_default$4,
	"./art/matariki/walker-3.webp": walker_3_default$4,
	"./art/matariki/walker-4.webp": walker_4_default$4,
	"./art/matariki/walker-5.webp": walker_5_default$4,
	"./art/matariki/walker-6.webp": walker_6_default$4,
	"./art/ngahere/base-1.webp": base_1_default$2,
	"./art/ngahere/base-2.webp": base_2_default$2,
	"./art/ngahere/base-3.webp": base_3_default$2,
	"./art/ngahere/base-4.webp": base_4_default$2,
	"./art/ngahere/base-5.webp": base_5_default$2,
	"./art/ngahere/base-garden.webp": base_garden_default$2,
	"./art/ngahere/bg-island-800.webp": bg_island_800_default$2,
	"./art/ngahere/bg-island.webp": bg_island_default$2,
	"./art/ngahere/bg-race-800.webp": bg_race_800_default$2,
	"./art/ngahere/bg-race.webp": bg_race_default$2,
	"./art/ngahere/bg-sky-800.webp": bg_sky_800_default$2,
	"./art/ngahere/bg-sky.webp": bg_sky_default$2,
	"./art/ngahere/bld-dock-1.webp": bld_dock_1_default$2,
	"./art/ngahere/bld-dock-2.webp": bld_dock_2_default$2,
	"./art/ngahere/bld-dock-3.webp": bld_dock_3_default$2,
	"./art/ngahere/bld-empty.webp": bld_empty_default$2,
	"./art/ngahere/bld-farm-1.webp": bld_farm_1_default$2,
	"./art/ngahere/bld-farm-2.webp": bld_farm_2_default$2,
	"./art/ngahere/bld-farm-3.webp": bld_farm_3_default$2,
	"./art/ngahere/bld-house-1.webp": bld_house_1_default$2,
	"./art/ngahere/bld-house-2.webp": bld_house_2_default$2,
	"./art/ngahere/bld-house-3.webp": bld_house_3_default$2,
	"./art/ngahere/bld-library-1.webp": bld_library_1_default$2,
	"./art/ngahere/bld-library-2.webp": bld_library_2_default$2,
	"./art/ngahere/bld-library-3.webp": bld_library_3_default$2,
	"./art/ngahere/bld-mine-1.webp": bld_mine_1_default$2,
	"./art/ngahere/bld-mine-2.webp": bld_mine_2_default$2,
	"./art/ngahere/bld-mine-3.webp": bld_mine_3_default$2,
	"./art/ngahere/bld-workshop-1.webp": bld_workshop_1_default$2,
	"./art/ngahere/bld-workshop-2.webp": bld_workshop_2_default$2,
	"./art/ngahere/bld-workshop-3.webp": bld_workshop_3_default$2,
	"./art/ngahere/dec-arch.webp": dec_arch_default$2,
	"./art/ngahere/dec-balloon.webp": dec_balloon_default$2,
	"./art/ngahere/dec-bench.webp": dec_bench_default$2,
	"./art/ngahere/dec-bridge.webp": dec_bridge_default$2,
	"./art/ngahere/dec-cherry.webp": dec_cherry_default$2,
	"./art/ngahere/dec-chimes.webp": dec_chimes_default$2,
	"./art/ngahere/dec-flags.webp": dec_flags_default$2,
	"./art/ngahere/dec-flowers.webp": dec_flowers_default$2,
	"./art/ngahere/dec-fountain.webp": dec_fountain_default$2,
	"./art/ngahere/dec-lantern.webp": dec_lantern_default$2,
	"./art/ngahere/dec-rainbow.webp": dec_rainbow_default$2,
	"./art/ngahere/dec-telescope.webp": dec_telescope_default$2,
	"./art/ngahere/landmark-1.webp": landmark_1_default$2,
	"./art/ngahere/landmark-2.webp": landmark_2_default$2,
	"./art/ngahere/landmark-3.webp": landmark_3_default$2,
	"./art/ngahere/landmark-4.webp": landmark_4_default$2,
	"./art/ngahere/scene-landmark-800.webp": scene_landmark_800_default$2,
	"./art/ngahere/scene-landmark.webp": scene_landmark_default$2,
	"./art/ngahere/scene-night-800.webp": scene_night_800_default$3,
	"./art/ngahere/scene-night.webp": scene_night_default$3,
	"./art/ngahere/walker-1.webp": walker_1_default$3,
	"./art/ngahere/walker-2.webp": walker_2_default$3,
	"./art/ngahere/walker-3.webp": walker_3_default$3,
	"./art/ngahere/walker-4.webp": walker_4_default$3,
	"./art/ngahere/walker-5.webp": walker_5_default$3,
	"./art/ngahere/walker-6.webp": walker_6_default$3,
	"./art/oasis/base-1.webp": base_1_default$1,
	"./art/oasis/base-2.webp": base_2_default$1,
	"./art/oasis/base-3.webp": base_3_default$1,
	"./art/oasis/base-4.webp": base_4_default$1,
	"./art/oasis/base-5.webp": base_5_default$1,
	"./art/oasis/base-garden.webp": base_garden_default$1,
	"./art/oasis/bg-island-800.webp": bg_island_800_default$1,
	"./art/oasis/bg-island.webp": bg_island_default$1,
	"./art/oasis/bg-race-800.webp": bg_race_800_default$1,
	"./art/oasis/bg-race.webp": bg_race_default$1,
	"./art/oasis/bg-sky-800.webp": bg_sky_800_default$1,
	"./art/oasis/bg-sky.webp": bg_sky_default$1,
	"./art/oasis/bld-dock-1.webp": bld_dock_1_default$1,
	"./art/oasis/bld-dock-2.webp": bld_dock_2_default$1,
	"./art/oasis/bld-dock-3.webp": bld_dock_3_default$1,
	"./art/oasis/bld-empty.webp": bld_empty_default$1,
	"./art/oasis/bld-farm-1.webp": bld_farm_1_default$1,
	"./art/oasis/bld-farm-2.webp": bld_farm_2_default$1,
	"./art/oasis/bld-farm-3.webp": bld_farm_3_default$1,
	"./art/oasis/bld-house-1.webp": bld_house_1_default$1,
	"./art/oasis/bld-house-2.webp": bld_house_2_default$1,
	"./art/oasis/bld-house-3.webp": bld_house_3_default$1,
	"./art/oasis/bld-library-1.webp": bld_library_1_default$1,
	"./art/oasis/bld-library-2.webp": bld_library_2_default$1,
	"./art/oasis/bld-library-3.webp": bld_library_3_default$1,
	"./art/oasis/bld-mine-1.webp": bld_mine_1_default$1,
	"./art/oasis/bld-mine-2.webp": bld_mine_2_default$1,
	"./art/oasis/bld-mine-3.webp": bld_mine_3_default$1,
	"./art/oasis/bld-workshop-1.webp": bld_workshop_1_default$1,
	"./art/oasis/bld-workshop-2.webp": bld_workshop_2_default$1,
	"./art/oasis/bld-workshop-3.webp": bld_workshop_3_default$1,
	"./art/oasis/dec-arch.webp": dec_arch_default$1,
	"./art/oasis/dec-balloon.webp": dec_balloon_default$1,
	"./art/oasis/dec-bench.webp": dec_bench_default$1,
	"./art/oasis/dec-bridge.webp": dec_bridge_default$1,
	"./art/oasis/dec-cherry.webp": dec_cherry_default$1,
	"./art/oasis/dec-chimes.webp": dec_chimes_default$1,
	"./art/oasis/dec-flags.webp": dec_flags_default$1,
	"./art/oasis/dec-flowers.webp": dec_flowers_default$1,
	"./art/oasis/dec-fountain.webp": dec_fountain_default$1,
	"./art/oasis/dec-lantern.webp": dec_lantern_default$1,
	"./art/oasis/dec-rainbow.webp": dec_rainbow_default$1,
	"./art/oasis/dec-telescope.webp": dec_telescope_default$1,
	"./art/oasis/landmark-1.webp": landmark_1_default$1,
	"./art/oasis/landmark-2.webp": landmark_2_default$1,
	"./art/oasis/landmark-3.webp": landmark_3_default$1,
	"./art/oasis/landmark-4.webp": landmark_4_default$1,
	"./art/oasis/scene-landmark-800.webp": scene_landmark_800_default$1,
	"./art/oasis/scene-landmark.webp": scene_landmark_default$1,
	"./art/oasis/scene-night-800.webp": scene_night_800_default$2,
	"./art/oasis/scene-night.webp": scene_night_default$2,
	"./art/oasis/walker-1.webp": walker_1_default$2,
	"./art/oasis/walker-2.webp": walker_2_default$2,
	"./art/oasis/walker-3.webp": walker_3_default$2,
	"./art/oasis/walker-4.webp": walker_4_default$2,
	"./art/oasis/walker-5.webp": walker_5_default$2,
	"./art/oasis/walker-6.webp": walker_6_default$2,
	"./art/pip-cheer.webp": pip_cheer_default,
	"./art/pip-point.webp": pip_point_default,
	"./art/pip-think.webp": pip_think_default,
	"./art/pip-wave.webp": pip_wave_default,
	"./art/scene-hall-800.webp": scene_hall_800_default,
	"./art/scene-hall.webp": scene_hall_default,
	"./art/scene-night-800.webp": scene_night_800_default$1,
	"./art/scene-night.webp": scene_night_default$1,
	"./art/scene-season-800.webp": scene_season_800_default,
	"./art/scene-season.webp": scene_season_default,
	"./art/shore/base-1.webp": base_1_default,
	"./art/shore/base-2.webp": base_2_default,
	"./art/shore/base-3.webp": base_3_default,
	"./art/shore/base-4.webp": base_4_default,
	"./art/shore/base-5.webp": base_5_default,
	"./art/shore/base-garden.webp": base_garden_default,
	"./art/shore/bg-island-800.webp": bg_island_800_default,
	"./art/shore/bg-island.webp": bg_island_default,
	"./art/shore/bg-race-800.webp": bg_race_800_default,
	"./art/shore/bg-race.webp": bg_race_default,
	"./art/shore/bg-sky-800.webp": bg_sky_800_default,
	"./art/shore/bg-sky.webp": bg_sky_default,
	"./art/shore/bld-dock-1.webp": bld_dock_1_default,
	"./art/shore/bld-dock-2.webp": bld_dock_2_default,
	"./art/shore/bld-dock-3.webp": bld_dock_3_default,
	"./art/shore/bld-empty.webp": bld_empty_default,
	"./art/shore/bld-farm-1.webp": bld_farm_1_default,
	"./art/shore/bld-farm-2.webp": bld_farm_2_default,
	"./art/shore/bld-farm-3.webp": bld_farm_3_default,
	"./art/shore/bld-house-1.webp": bld_house_1_default,
	"./art/shore/bld-house-2.webp": bld_house_2_default,
	"./art/shore/bld-house-3.webp": bld_house_3_default,
	"./art/shore/bld-library-1.webp": bld_library_1_default,
	"./art/shore/bld-library-2.webp": bld_library_2_default,
	"./art/shore/bld-library-3.webp": bld_library_3_default,
	"./art/shore/bld-mine-1.webp": bld_mine_1_default,
	"./art/shore/bld-mine-2.webp": bld_mine_2_default,
	"./art/shore/bld-mine-3.webp": bld_mine_3_default,
	"./art/shore/bld-workshop-1.webp": bld_workshop_1_default,
	"./art/shore/bld-workshop-2.webp": bld_workshop_2_default,
	"./art/shore/bld-workshop-3.webp": bld_workshop_3_default,
	"./art/shore/dec-arch.webp": dec_arch_default,
	"./art/shore/dec-balloon.webp": dec_balloon_default,
	"./art/shore/dec-bench.webp": dec_bench_default,
	"./art/shore/dec-bridge.webp": dec_bridge_default,
	"./art/shore/dec-cherry.webp": dec_cherry_default,
	"./art/shore/dec-chimes.webp": dec_chimes_default,
	"./art/shore/dec-flags.webp": dec_flags_default,
	"./art/shore/dec-flowers.webp": dec_flowers_default,
	"./art/shore/dec-fountain.webp": dec_fountain_default,
	"./art/shore/dec-lantern.webp": dec_lantern_default,
	"./art/shore/dec-rainbow.webp": dec_rainbow_default,
	"./art/shore/dec-telescope.webp": dec_telescope_default,
	"./art/shore/landmark-1.webp": landmark_1_default,
	"./art/shore/landmark-2.webp": landmark_2_default,
	"./art/shore/landmark-3.webp": landmark_3_default,
	"./art/shore/landmark-4.webp": landmark_4_default,
	"./art/shore/scene-landmark-800.webp": scene_landmark_800_default,
	"./art/shore/scene-landmark.webp": scene_landmark_default,
	"./art/shore/scene-night-800.webp": scene_night_800_default,
	"./art/shore/scene-night.webp": scene_night_default,
	"./art/shore/walker-1.webp": walker_1_default$1,
	"./art/shore/walker-2.webp": walker_2_default$1,
	"./art/shore/walker-3.webp": walker_3_default$1,
	"./art/shore/walker-4.webp": walker_4_default$1,
	"./art/shore/walker-5.webp": walker_5_default$1,
	"./art/shore/walker-6.webp": walker_6_default$1,
	"./art/walker-1.webp": walker_1_default,
	"./art/walker-2.webp": walker_2_default,
	"./art/walker-3.webp": walker_3_default,
	"./art/walker-4.webp": walker_4_default,
	"./art/walker-5.webp": walker_5_default,
	"./art/walker-6.webp": walker_6_default,
	"./art/weather-breeze-800.webp": weather_breeze_800_default,
	"./art/weather-breeze.webp": weather_breeze_default,
	"./art/weather-geese-800.webp": weather_geese_800_default,
	"./art/weather-geese.webp": weather_geese_default,
	"./art/weather-rainbow-800.webp": weather_rainbow_800_default,
	"./art/weather-rainbow.webp": weather_rainbow_default,
	"./art/weather-traveller-800.webp": weather_traveller_800_default,
	"./art/weather-traveller.webp": weather_traveller_default
});
var file = (name) => FILES[`./art/${name}.webp`];
/**
* An island's own picture (art/<theme>/<name>.webp, docs/plans/isles-expansions/PLAN.md), or Sky Isle's until it's
* painted (the island then wears its stand-in look, `themeLook`).
*/
var themed = (theme, name) => (theme === "sky" ? void 0 : file(`${theme}/${name}`)) ?? file(name);
/** Has this island been painted yet? Until it is, Sky Isle's pictures are shown with the island's colour filter. */
var isPainted = (theme) => theme === "sky" || !!file(`${theme}/base-1`);
/** The stand-in look for an island not painted yet: a colour filter on Sky Isle's pictures and a background. */
function themeLook(theme) {
	return isPainted(theme) ? {} : {
		filter: THEME[theme].filter,
		sky: THEME[theme].sky
	};
}
/** The island base for this many building spots: Little, Growing, Big, Large or Grand (0 to 4). */
function baseFor(spots) {
	const i = BASES.findIndex((most) => spots <= most);
	return i === -1 ? BASES.length - 1 : i;
}
var baseArt = (base, theme = "sky") => themed(theme, `base-${base + 1}`);
/** Each base's width over its height, as cut out (so the spots line up before the picture has loaded). */
var BASE_ASPECT = [
	1008 / 720,
	1108 / 788,
	1143 / 819,
	1200 / 756,
	1200 / 768
];
/**
* Where each building spot sits on each base, as percentages of the cut-out picture from its top-left, in the order
* spots are claimed (docs/isles-art/picks.json, placed by hand on 2 Nov 2026). Spots past a base's painted clearings
* sit on the grass between the paths (James's choice).
*/
var SPOTS = [
	[
		[39, 48],
		[71, 43],
		[20, 31],
		[81, 24],
		[33, 12],
		[65, 11]
	],
	[
		[31, 47],
		[64, 50],
		[18, 31],
		[81, 33],
		[31, 17],
		[73, 18],
		[53, 12],
		[49, 33]
	],
	[
		[26, 41],
		[54, 47],
		[79, 38],
		[19, 21],
		[51, 26],
		[83, 25],
		[36, 11],
		[58, 9],
		[76, 15],
		[34, 29]
	],
	[
		[35, 48],
		[64, 48],
		[17, 35],
		[82, 35],
		[50, 26],
		[17, 20],
		[82, 20],
		[34, 11],
		[54, 7],
		[70, 12],
		[31, 27],
		[50, 40],
		[64, 31]
	],
	[
		[50, 54],
		[29, 48],
		[72, 48],
		[16, 36],
		[84, 35],
		[50, 28],
		[17, 22],
		[82, 21],
		[31, 12],
		[50, 8],
		[69, 12],
		[33, 31],
		[67, 29],
		[61, 43],
		[39, 19],
		[61, 18]
	]
];
/**
* Where each decoration place sits on each base (same measure as SPOTS), around the edges and along the paths, clear of
* the building clearings (placed on 3 Nov 2026, stage C.3). Place n keeps its number as the island grows.
*/
var DECOR_PLACES = [
	[
		[55, 52],
		[10, 38],
		[89, 36],
		[50, 22]
	],
	[
		[47, 55],
		[17, 41],
		[75, 54],
		[88, 43],
		[42, 23],
		[8, 29]
	],
	[
		[44, 52],
		[68, 51],
		[13, 38],
		[89, 45],
		[44, 38],
		[66, 30],
		[24, 11],
		[92, 33]
	],
	[
		[50, 53],
		[26, 43],
		[74, 53],
		[92, 41],
		[8, 28],
		[40, 35],
		[73, 42],
		[60, 20],
		[92, 27],
		[22, 9]
	],
	[
		[40, 58],
		[62, 58],
		[20, 46],
		[82, 49],
		[49, 40],
		[92, 24],
		[6, 34],
		[94, 34],
		[50, 18],
		[21, 10],
		[78, 11],
		[59, 8]
	]
];
/**
* The sky garden's places (it comes once the Lighthouse is lit), same measure as SPOTS: on its painted bare patches
* first, then on the grass between the paths, front to back (placed by hand on 4 Nov 2026).
*/
var GARDEN_SPOTS = [
	[61, 47],
	[43, 49],
	[25, 27],
	[75, 31],
	[43, 18],
	[16, 35],
	[84, 23],
	[57, 12],
	[31, 11],
	[13, 20],
	[79, 17],
	[66, 8],
	[35, 38],
	[70, 41],
	[50, 30],
	[88, 35],
	[8, 28],
	[22, 45],
	[93, 28],
	[47, 6]
];
var gardenArt = (theme = "sky") => themed(theme, "base-garden");
var decorArt = (id, theme = "sky") => themed(theme, `dec-${id}`);
/** The Century Club's Ladder Lookout (a look only, kept on the device: lookout.tsx). */
var lookoutArt = () => file("century-lookout");
var walkerArt = (i, theme = "sky") => themed(theme, `walker-${i % 6 + 1}`);
var coinArt = () => file("icon-coin");
/** The three gifts a pupil can leave on a classmate's island (GIFTS). */
var giftArt = (id) => file(`gift-${id}`);
var buildingArt = (kind, level, theme = "sky") => themed(theme, kind === "empty" ? "bld-empty" : `bld-${kind}-${Math.max(1, level)}`);
var pipArt = (pose) => file(`pip-${pose}`);
var boatArt = (colour) => file(`boat-${colour}`);
var wideAndSmall = (name, theme = "sky") => {
	const wide = theme === "sky" ? file(name) : file(`${theme}/${name}`);
	return {
		wide,
		small: (theme === "sky" ? file(`${name}-800`) : file(`${theme}/${name}-800`)) ?? wide
	};
};
/** A background: the full-size one and a smaller copy for phones (either may be missing: an island not painted yet
* shows its stand-in sky colours instead). */
var backgroundArt = (id, theme = "sky") => wideAndSmall(`bg-${id}`, theme);
/** The weather card on the turn report (WEATHER), full-size and small. */
var weatherArt = (id) => wideAndSmall(`weather-${id}`);
var sceneArt = (id, theme = "sky") => {
	const own = theme === "sky" ? null : wideAndSmall(`scene-${id}`, theme);
	return own?.wide ? own : wideAndSmall(`scene-${id === "landmark" ? "season" : id}`);
};
/** The Sky Lighthouse at stage 1 to 4 (LIGHTHOUSE), on the Grand Isle. */
var lighthouseArt = (stage, theme = "sky") => {
	const n = Math.min(4, Math.max(1, stage));
	return theme === "sky" ? file(`lighthouse-${n}`) : file(`${theme}/landmark-${n}`);
};
/** A Sky Keeper portrait (320 px), or its 96 px copy for small places. */
var keeperArt = (id, small = false) => KEEPERS.includes(id) ? file(`keepers/${id}${small ? "-96" : ""}`) : void 0;
//#endregion
//#region src/games/isles/lookout.tsx
/**
* The Ladder Lookout (Century Club look, shared/century/unlocks.ts): a little tower the pupil can put on one free
* decoration place. It is only a look, so the island saved on the server knows nothing about it: the place is kept on
* this device (localStorage), free, never sold, and it changes no score, coin or turn.
*/
var import_jsx_runtime = require_jsx_runtime();
var LOOKOUT_ID = "isles-lookout";
var KEY = "isles-lookout-place";
var listeners = /* @__PURE__ */ new Set();
function read$1() {
	try {
		return localStorage.getItem(KEY);
	} catch {
		return null;
	}
}
/** Where the lookout stands (a decoration place number), or null for none. */
function setLookoutPlace(place) {
	try {
		if (place === null) localStorage.removeItem(KEY);
		else localStorage.setItem(KEY, String(place));
	} catch {}
	listeners.forEach((l) => l());
}
/** The place the pupil chose, shown only while the look is open to them (else null: the island looks as usual). */
function useLookoutPlace() {
	const days = useCenturyDays();
	const raw = (0, import_react.useSyncExternalStore)((l) => (listeners.add(l), () => void listeners.delete(l)), read$1);
	const place = raw === null ? NaN : Number(raw);
	return Number.isInteger(place) && place >= 0 && hasUnlock("isles-lookout", days ?? 0) ? place : null;
}
/** The tower: the painted picture, or a drawn stand-in (stone tower, ladder up its side, a golden flag). */
function LookoutPicture() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
		src: lookoutArt(),
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "si-lookout__drawn",
			viewBox: "0 0 60 90",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "17",
					y: "34",
					width: "26",
					height: "50",
					rx: "2",
					fill: "#c9b79a",
					stroke: "#6b5a40",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M13 36 L30 22 L47 36 Z",
					fill: "#b5532f",
					stroke: "#6b5a40",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "25",
					y: "42",
					width: "10",
					height: "9",
					rx: "2",
					fill: "#5a86a8",
					stroke: "#6b5a40",
					strokeWidth: "1.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M43 40 V84 M52 40 V84",
					stroke: "#a9743a",
					strokeWidth: "2.5"
				}),
				[
					46,
					54,
					62,
					70,
					78
				].map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: `M43 ${y} H52`,
					stroke: "#a9743a",
					strokeWidth: "2.5"
				}, y)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M30 22 V6",
					stroke: "#6b5a40",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M30 6 L44 10 L30 15 Z",
					fill: "#f2c230",
					stroke: "#b58a00",
					strokeWidth: "1.5"
				})
			]
		})
	});
}
/** The shelf's card for it: locked with the Century Club line, or where to stand it (free places only). */
function LookoutCard({ free }) {
	const days = useCenturyDays();
	const place = useLookoutPlace();
	const open = hasUnlock(LOOKOUT_ID, days ?? 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "si-shelf__item",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "si-shelf__pic",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookoutPicture, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-shelf__words",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Ladder Lookout" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Free, just for you" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-shelf__does",
						children: "Just pretty. Only you see it, on this device."
					}),
					!open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: "isles-lookout" }),
					open && place !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "si-shelf__have",
						children: ["On place ", place + 1]
					})
				]
			}),
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-places",
				role: "group",
				"aria-label": "Where the Ladder Lookout goes",
				children: [free.filter((p) => p !== place).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "button button--light",
					onClick: () => setLookoutPlace(p),
					children: ["Place ", p + 1]
				}, p)), place !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					onClick: () => setLookoutPlace(null),
					children: "Take it down"
				})]
			})
		]
	});
}
//#endregion
//#region src/games/isles/skyClock.ts
/**
* The sky clock (idea from Solis Isle, MIT, AaronSanthosh/solis-isle: its four times of day, src/config.js `phases`).
* The day's 6 turns walk the sky from morning to twilight: turns 1-2 morning, 3-4 noon, 5 golden hour, and the last
* turn and resting with none left, twilight, when lanterns glow by each building and fireflies come out.
*
* Looks only: it never changes coins, races or maths. Saved-up turns (more than 6 left) are still morning.
*/
var SKY_TIME_NAME = {
	morning: "Morning",
	noon: "Sunny noon",
	golden: "Golden hour",
	twilight: "Twilight"
};
var SKY_TIME_ICON = {
	morning: "🌅",
	noon: "☀️",
	golden: "🌇",
	twilight: "🌙"
};
/** The time of day from the turns left today. */
function skyTime(turnsLeft) {
	const used = 6 - Math.min(6, Math.max(0, turnsLeft));
	if (used <= 1) return "morning";
	if (used <= 3) return "noon";
	if (used === 4) return "golden";
	return "twilight";
}
/** Fireflies at twilight: where each one starts (in % of the island) and how it wanders. Fixed, so it never jumps. */
var FIREFLIES = [
	{
		x: 14,
		y: 38,
		dx: 5,
		dy: -4,
		s: 7
	},
	{
		x: 27,
		y: 22,
		dx: -4,
		dy: 5,
		s: 9
	},
	{
		x: 41,
		y: 46,
		dx: 6,
		dy: 3,
		s: 8
	},
	{
		x: 55,
		y: 18,
		dx: -5,
		dy: -3,
		s: 10
	},
	{
		x: 66,
		y: 40,
		dx: 4,
		dy: -5,
		s: 7.5
	},
	{
		x: 79,
		y: 26,
		dx: -6,
		dy: 4,
		s: 9.5
	},
	{
		x: 88,
		y: 48,
		dx: -3,
		dy: -4,
		s: 8.5
	},
	{
		x: 34,
		y: 60,
		dx: 5,
		dy: -3,
		s: 11
	},
	{
		x: 61,
		y: 62,
		dx: -4,
		dy: -5,
		s: 10.5
	},
	{
		x: 47,
		y: 30,
		dx: 3,
		dy: 5,
		s: 8
	}
];
//#endregion
//#region src/games/isles/words.ts
/**
* What Sky Isles' screens say, worked out from the shared rules (shared/isles/engine.ts) so the numbers are always the
* ones the server plays: what a building makes, why a button is greyed out, the collect sum and the island report.
* Words are kept plain, for a 9-year-old reading on their own.
*/
var n = (v) => Math.round(v).toLocaleString("en-NZ");
var plural = (count, one, many = `${one}s`) => `${n(count)} ${Math.round(count) === 1 ? one : many}`;
/** Sky crystals in words, in quarters: "¾ of a sky crystal", "1¼ sky crystals". */
function crystalWords(amount) {
	const whole = Math.floor(amount);
	const part = [
		"",
		"¼",
		"½",
		"¾"
	][Math.round((amount - whole) * 4) % 4];
	if (!whole) return part ? `${part} of a sky crystal` : "0 sky crystals";
	return `${n(whole)}${part} sky crystal${whole === 1 && !part ? "" : "s"}`;
}
/** One line on what each kind of building is for. */
var KIND_JOB = {
	farm: "crops for coins",
	mine: "the steady coin-maker",
	dock: "+1 sky-boat: a little faster in Sky Races",
	house: "room for islanders to move in",
	workshop: "slowly makes sky crystals",
	library: "a pretty building that earns well"
};
/** A little picture for each decoration, used until its painting is in. */
var DECOR_EMOJI = {
	flowers: "🌷",
	bench: "🪑",
	lantern: "🏮",
	cherry: "🌸",
	chimes: "🎐",
	bridge: "🌉",
	fountain: "⛲",
	balloon: "🎈",
	rainbow: "🌈",
	flags: "🚩",
	arch: "🌿",
	telescope: "🔭"
};
/** What the building on this spot makes each turn (with no fair wind). */
function makes(island, spot) {
	const here = island.spots[spot];
	if (!here || here.kind === "empty") return "nothing yet: build something here";
	const coins = plural(COINS[here.kind] * here.level, "coin");
	switch (here.kind) {
		case "house": return `${coins} a turn, and room for ${20 * here.level} islanders`;
		case "dock": return `${coins} a turn, and +${plural(here.level, "sky-boat")}: a little faster in Sky Races`;
		case "workshop": return `${coins} and ${crystalWords(WORKSHOP_CRYSTALS * here.level)} a turn`;
		default: return `${coins} a turn`;
	}
}
/** Coins and crystals, in words ("85 coins", "600 coins and 10 sky crystals"). */
var priceWords = (coins, crystals) => crystals ? `${n(coins)} coins and ${plural(crystals, "sky crystal")}` : `${n(coins)} coins`;
/** What a choice costs: coins and crystals, or null for a free one. */
function priceOf(island, action) {
	switch (action.kind) {
		case "anchor": return {
			coins: chunkPrice(island),
			crystals: 0
		};
		case "build": return {
			coins: BUILD_COINS[action.plot],
			crystals: 0
		};
		case "raise": return raisePrice(island, action.spot);
		case "decorate": {
			const d = decoration(action.id);
			return d ? {
				coins: d.coins,
				crystals: d.crystals
			} : null;
		}
		case "lighthouse": {
			const stage = LIGHTHOUSE[island.lighthouse];
			return stage ? {
				coins: stage.coins,
				crystals: stage.crystals
			} : null;
		}
		default: return null;
	}
}
/** What a choice costs, in words, or null for a free one. */
function costOf(island, action) {
	const price = priceOf(island, action);
	return price ? priceWords(price.coins, price.crystals) : null;
}
/** Why a button is greyed out, with the numbers where there are some ("Needs 85 coins. You have 40."). */
function whyNot(island, action, problem) {
	const price = priceOf(island, action);
	if (problem === "not-enough-coins" && price) return `Needs ${plural(price.coins, "coin")}. You have ${n(island.coins)}.`;
	if (problem === "not-enough-crystals" && price) return `Needs ${plural(price.crystals, "sky crystal")}. You have ${n(wholeCrystals(island))}.`;
	return PROBLEM_TEXT[problem];
}
/** The collect of a turn as sum lines: the working shown, never a question. */
function collectLines(island, windy) {
	const { collected: c } = beforeBuilding(island, windy);
	const lines = [];
	const parts = Object.keys(KIND_NAME).filter((kind) => c.coins[kind]).map((kind) => `${n(c.coins[kind])} from ${KIND_NAME[kind] === "Library" ? "Libraries" : `${KIND_NAME[kind]}s`}`);
	const made = parts.length ? Object.values(c.coins).reduce((a, b) => a + b, 0) : 0;
	if (parts.length > 1) lines.push(`Coins: ${parts.join(" + ")} = ${plural(made, "coin")}`);
	else if (parts.length) lines.push(`Coins: ${parts[0]}`);
	if (c.wind) lines.push(`Fair wind: ${n(made)} + ${n(c.wind)} extra = ${plural(made + c.wind, "coin")}`);
	if (c.crystals) lines.push(`Workshops: ${crystalWords(c.crystals)}`);
	if (!lines.length) lines.push("Nothing to collect yet. Build something!");
	return lines;
}
var WEATHER_TEXT = {
	rainbow: (a) => `A rainbow over the island! +${crystalWords(a)}.`,
	geese: (a) => `Golden geese flew by and dropped ${plural(a, "coin")}!`,
	traveller: (a) => `${plural(a, "lost traveller")} came to live on your island.`,
	breeze: () => `A warm breeze: +2 speed in your next Sky Race.`
};
/** The island report: what happened as the last turn ended. */
function reportLines(report) {
	if (!report) return [];
	const lines = [];
	if (report.weather) lines.push(WEATHER_TEXT[report.weather](report.weatherAmount));
	if (report.arrived) lines.push(`${plural(report.arrived, "islander")} moved in.`);
	if (!lines.length) lines.push("A calm turn. Everything went smoothly.");
	return lines;
}
/** A choice, as a line on the "Your choices" list. */
function actionText(island, action) {
	switch (action.kind) {
		case "anchor": return "Anchor a chunk of land";
		case "build": return `Build a ${KIND_NAME[action.plot]} on spot ${action.spot + 1}`;
		case "raise": {
			const here = island.spots[action.spot];
			return `Upgrade the ${here && here.kind !== "empty" ? KIND_NAME[here.kind] : "building"} on spot ${action.spot + 1}`;
		}
		case "decorate": return `Put up ${decoration(action.id)?.name ?? "a decoration"}`;
		case "move": {
			const placed = island.decorations[action.decoration];
			const name = (placed && decoration(placed.id)?.name) ?? "a decoration";
			return action.place === null ? `Put ${name} on the shelf` : `Move ${name} to place ${action.place + 1}`;
		}
		case "lighthouse": return `Build stage ${island.lighthouse + 1} of the ${THEME[themeOf(island)].landmark}`;
	}
}
/** A little picture for each gift, used until its painting is in. */
var GIFT_EMOJI = {
	flowers: "💐",
	cake: "🎂",
	lantern: "🏮"
};
var giftName = (gift) => GIFTS.find((g) => g.id === gift)?.name ?? "a gift";
/** A gift or a classmate's race, as opened from the post. */
function postLine(p) {
	if (p.kind === "gift") return `${p.fromName} left you ${giftName(p.gift)}! +${plural(p.coins, "coin")}`;
	return p.homeWin ? `${p.fromName} raced your island, and your island won at home! +${plural(p.coins, "coin")} for racing well.` : `${p.fromName} raced your island. +${plural(p.coins, "coin")} for racing well.`;
}
/** A line on the class news board: good news only. */
function newsLine(item) {
	const who = item.me ? "You" : item.name;
	const whose = item.me ? "your" : `${item.name}'s`;
	switch (item.kind) {
		case "spots": return item.spots >= 16 ? `${item.me ? "Your" : whose} island is a Grand Isle!` : `${item.me ? "Your" : whose} island reached ${item.spots} building spots!`;
		case "lighthouse": return `${who} finished an island's landmark!`;
		case "decoration": return `New on ${whose} island: ${decoration(item.id)?.name ?? "a decoration"}!`;
		case "race": return item.gullRiders ? `${who} won a Sky Race against the Gull Riders!` : `${who} won a Sky Race!`;
	}
}
/** "today", "yesterday" or "3 days ago". */
var daysAgo = (day, today) => today - day <= 0 ? "today" : today - day === 1 ? "yesterday" : `${today - day} days ago`;
/**
* The goal on My island (James, 24 Nov 2026: "it's not clear how the game progresses"): where the island is on the
* road (Grand Isle, then the Lighthouse's stages) and what to do next, with the numbers. Shown even when the next step
* can't be paid for yet, so there is always a target.
*/
function goalWords(island) {
	const spots = island.spots.length;
	if (landCanCome(island)) {
		const chunk = chunkPrice(island);
		const label = `Road to Grand Isle: ${spots} of 16 building spots`;
		if (island.driftLeft < 1) return {
			label,
			next: `Next: more land drifts by tomorrow. Save ${n(chunk)} coins to anchor it.`
		};
		if (island.coins >= chunk) return {
			label,
			next: `Next: land is drifting by! Anchor it on your turn for ${n(chunk)} coins.`
		};
		return {
			label,
			next: `Next: save ${n(chunk)} coins to anchor the land drifting by. You have ${n(island.coins)}.`
		};
	}
	const stage = LIGHTHOUSE[island.lighthouse];
	const theme = THEME[themeOf(island)];
	if (!stage) return {
		label: `${theme.landmark} ${theme.doneWord}!`,
		next: "Fill your garden with decorations, race, send gifts, or tap My islands to find a new island."
	};
	const label = `Grand Isle! ${theme.landmark}: ${island.lighthouse} of ${LIGHTHOUSE.length} stages`;
	const crystals = wholeCrystals(island);
	const cost = `Next: ${theme.landmark} stage ${island.lighthouse + 1} costs ${n(stage.coins)} coins and ${n(stage.crystals)} sky crystals.`;
	const need = [island.coins < stage.coins ? plural(stage.coins - island.coins, "more coin") : "", crystals < stage.crystals ? plural(stage.crystals - crystals, "more sky crystal") : ""].filter(Boolean);
	return {
		label,
		next: need.length ? `${cost} You need ${need.join(" and ")}.` : `${cost} You have enough: build it on your turn!`
	};
}
//#endregion
//#region src/games/isles/Island.tsx
/**
* The island picture: the painted base for the island's size, each building standing on its clearing (spot n on the
* base's clearing n, docs/ISLES-ART-PLAN.md), the decorations on their places, islanders strolling between the
* buildings, the drifting chunk of land, the Sky Lighthouse, the sky garden and the Sky Keeper. Each spot, the chunk
* and (when one is being placed) each free decoration place are real buttons. Any picture that hasn't loaded is drawn
* as a coloured shape in the same place.
*/
/** A painted picture, or the drawn shape when it's missing or won't load. */
function Art({ src, alt = "", className, fallback }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	if (!src || failed) return fallback;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className,
		src,
		alt,
		draggable: false,
		onError: () => setFailed(true)
	});
}
/**
* A painted card (a weather card, a scene): the small copy on phones, the full one on wide screens. These were never
* drawn, so when one is missing or won't load the words beside it are enough and nothing shows.
*/
function Card({ art, alt = "", className }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	if (!art.small || failed) return null;
	const both = art.wide && art.wide !== art.small;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `si-card-pic${className ? ` ${className}` : ""}`,
		src: art.small,
		srcSet: both ? `${art.small} 800w, ${art.wide} 1600w` : void 0,
		sizes: both ? "(max-width: 700px) 100vw, 800px" : void 0,
		alt,
		draggable: false,
		onError: () => setFailed(true)
	});
}
/** How wide a building is drawn, as a share of the base's width: smaller on the bigger bases, bigger at higher levels. */
var BUILDING_WIDTH = [
	16,
	13.5,
	12.5,
	11,
	10
];
var LEVEL_GROWTH = [
	.8,
	1,
	1.14,
	1.3
];
/** Seconds between one building's coins and the next at the collect, so they're counted one at a time. */
var POP_GAP = .55;
/** The directions the golden sparkles burst in, round each building's coins. */
/** The golden sparkles round each coin pop (James: "many many more"): a close burst, a wider ring a moment later, and
* glitter that floats down after. Spread by fixed steps, so every pop looks the same and nothing is random. */
var SPARKS = [
	...Array.from({ length: 16 }, (_, i) => ({
		turn: i * 22.5,
		far: 46 + i % 3 * 10,
		size: i % 2 ? 11 : 18,
		wait: i % 4 * .03,
		kind: "burst"
	})),
	...Array.from({ length: 14 }, (_, i) => ({
		turn: i * 25.7 + 11,
		far: 78 + i % 2 * 16,
		size: i % 3 ? 10 : 14,
		wait: .18 + i % 3 * .05,
		kind: "burst"
	})),
	...Array.from({ length: 14 }, (_, i) => ({
		turn: (i - 6.5) * 13,
		far: 40 + i % 4 * 12,
		size: i % 2 ? 8 : 12,
		wait: .3 + i % 5 * .08,
		kind: "fall"
	}))
];
/** The sparkles round new land (James: "lots"): four rings, over and over, each sparkle at its own moment. */
var NEW_LAND_SPARKS = [
	...Array.from({ length: 20 }, (_, i) => ({
		turn: i * 18,
		far: 30 + i % 3 * 10,
		size: i % 2 ? 16 : 26,
		wait: i % 6 * .27
	})),
	...Array.from({ length: 20 }, (_, i) => ({
		turn: i * 18 + 9,
		far: 62 + i % 2 * 16,
		size: i % 3 ? 14 : 22,
		wait: .15 + i % 5 * .31
	})),
	...Array.from({ length: 18 }, (_, i) => ({
		turn: i * 20 + 5,
		far: 96 + i % 3 * 12,
		size: i % 2 ? 12 : 20,
		wait: .4 + i % 4 * .35
	})),
	...Array.from({ length: 14 }, (_, i) => ({
		turn: i * 25.7 + 13,
		far: 130 + i % 2 * 14,
		size: i % 2 ? 10 : 16,
		wait: .6 + i % 5 * .29
	}))
];
/** How far in front of a clearing walkers stroll (in % of the base's height). */
var WALK_AHEAD = 7;
/** "Farm, level 2"; on another island with its own name too: "Farm (Snow greenhouse), level 2". */
var spotName = (kind, level, theme = "sky") => {
	if (kind === "empty") return "Empty spot";
	const own = THEME[theme].buildings[kind];
	return `${KIND_NAME[kind]}${own !== KIND_NAME[kind] ? ` (${own})` : ""}, level ${level}`;
};
/** How many little islanders stroll about: more islanders, more walkers, up to 8. */
var walkerCount = (islanders) => Math.min(8, Math.max(1, Math.floor(islanders / 15)));
/**
* The hot-air balloon floats in the sky beside the island, tied by a rope to the place it was put (James, 24 Nov 2026:
* "float next to the island and be tethered to the spot it was built"). Basket on the nearer side, above the spot.
*/
function balloonFloat(x, y) {
	return {
		x: x < 50 ? 1 : 99,
		y: Math.min(30, Math.max(17, y - 20))
	};
}
/** Where decoration place n is: on the island's base, or (past the base's places) in the sky garden. */
function placeAt(base, place) {
	const own = DECORATION_PLACES[base];
	if (place < own) return {
		garden: false,
		x: DECOR_PLACES[base][place][0],
		y: DECOR_PLACES[base][place][1]
	};
	const [x, y] = GARDEN_SPOTS[place - own] ?? [50, 50];
	return {
		garden: true,
		x,
		y
	};
}
/** A free decoration place, as a button to put the chosen decoration there. */
function PlaceButton({ place, x, y, lit, onPlace }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: `si-place${lit ? " si-lit" : ""}`,
		style: {
			left: `${x}%`,
			top: `${y}%`
		},
		"data-pip": `place-${place}`,
		"aria-label": `Decoration place ${place + 1}`,
		onClick: () => onPlace(place),
		children: place + 1
	});
}
function IslandPicture({ island, keeper, onSpot, tappable, glow, onDrift, selected, lit, free, onPlace, pops, fresh = [], lookout = null, sky, children }) {
	const base = baseFor(island.spots.length);
	const places = SPOTS[base];
	const theme = themeOf(island);
	const baseSrc = baseArt(base, theme);
	const standIn = themeLook(theme);
	const tint = standIn.filter ? { filter: standIn.filter } : {};
	const landmark = THEME[theme].landmark;
	const bg = backgroundArt("island", theme);
	const shown = island.spots.slice(0, places.length);
	const extra = island.spots.length - shown.length;
	const keeperSrc = keeper ? keeperArt(keeper, true) : void 0;
	const choosing = free && onPlace ? free : [];
	const popOrder = pops ? Object.keys(pops).map(Number).filter((spot) => pops[spot] > 0) : [];
	const popDelay = (spot) => `${popOrder.indexOf(spot) * POP_GAP}s`;
	const decor = island.decorations.flatMap((d, i) => d.place === null ? [] : [{
		...d,
		i,
		at: placeAt(base, d.place)
	}]);
	const garden = hasGarden(island);
	const lookoutAt = lookout !== null && lookout < DECOR_PLACES[base].length && !island.decorations.some((d) => d.place === lookout) ? DECOR_PLACES[base][lookout] : null;
	const used = places.slice(0, Math.max(2, shown.length));
	const walkers = Array.from({ length: walkerCount(island.islanders) }, (_, i) => {
		const from = used[i * 3 % used.length];
		return {
			i,
			from,
			to: used.filter((p) => p !== from).sort((a, b) => Math.hypot(a[0] - from[0], a[1] - from[1]) - Math.hypot(b[0] - from[0], b[1] - from[1]))[i % 2] ?? from
		};
	});
	/** In front of a clearing, and drawn above buildings further back but behind those nearer the front. */
	const front = (p) => ({
		y: p[1] + WALK_AHEAD,
		z: Math.round(p[1] + WALK_AHEAD) + 10
	});
	const decorPicture = (d) => {
		const name = THEME[theme].decorations[d.id] ?? decoration(d.id)?.name ?? "Decoration";
		if (d.id === "balloon" && !d.at.garden) {
			const { x, y } = d.at;
			const to = balloonFloat(x, y);
			const sag = {
				x: (x + to.x) / 2,
				y: Math.max(y, to.y) + 4
			};
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "si-balloon",
				style: { zIndex: 140 },
				role: "img",
				"aria-label": name,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "si-balloon__stake",
					style: {
						left: `${x}%`,
						top: `${y}%`
					},
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "si-decor__halo" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "si-balloon__swing",
					style: {
						transformOrigin: `${x}% ${y}%`,
						animationDelay: `${-(d.i % 5) * .8}s`
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
						className: "si-balloon__rope",
						viewBox: "0 0 100 100",
						preserveAspectRatio: "none",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: `M${x} ${y} Q${sag.x} ${sag.y} ${to.x} ${to.y - .5}`,
							vectorEffect: "non-scaling-stroke"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-balloon__pic",
						style: {
							left: `${to.x}%`,
							top: `${to.y}%`
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
							src: decorArt(d.id, theme),
							fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "si-decor__drawn",
								"aria-hidden": "true",
								children: DECOR_EMOJI[d.id]
							})
						})
					})]
				})]
			}, `d${d.i}`);
		}
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "si-decor",
			style: {
				left: `${d.at.x}%`,
				top: `${d.at.y}%`,
				zIndex: Math.round(d.at.y) + 10
			},
			role: "img",
			"aria-label": name,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "si-decor__halo",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "si-decor__pic",
					style: { animationDelay: `${-(d.i % 5) * .8}s` },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
						src: decorArt(d.id, theme),
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "si-decor__drawn",
							"aria-hidden": "true",
							children: DECOR_EMOJI[d.id]
						})
					})
				}),
				[
					0,
					1,
					2
				].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "si-decor__twinkle",
					style: { animationDelay: `${t * .9 + d.i % 4 * .35}s` },
					"aria-hidden": "true"
				}, t))
			]
		}, `d${d.i}`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `si-stage si-theme--${theme}${garden || extra > 0 ? " si-stage--tall" : ""}${sky ? ` si-sky--${sky}` : ""}`,
		style: {
			"--si-bg": bg.wide ? `url(${bg.wide})` : standIn.sky ?? "none",
			"--si-bg-small": bg.small ? `url(${bg.small})` : standIn.sky ?? "none"
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-isle",
				style: {
					aspectRatio: String(BASE_ASPECT[base]),
					"--si-aspect": BASE_ASPECT[base],
					...tint
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
						src: baseSrc,
						className: "si-isle__base",
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "si-isle__drawn",
							"aria-hidden": "true"
						})
					}),
					island.lighthouse > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
						src: lighthouseArt(island.lighthouse, theme),
						className: `si-lighthouse-pic${island.lighthouse >= 4 ? " si-lighthouse-pic--lit" : ""}`,
						alt: `${landmark}, stage ${island.lighthouse} of 4`,
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "si-lighthouse",
							style: { "--si-stage": island.lighthouse },
							"aria-label": `${landmark}, stage ${island.lighthouse} of 4`,
							role: "img",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "si-lighthouse__light" })
						})
					}),
					shown.map((spot, i) => {
						const [x, y] = places[i];
						const width = BUILDING_WIDTH[base] * LEVEL_GROWTH[spot.kind === "empty" ? 0 : spot.level];
						const name = spotName(spot.kind, spot.level, theme);
						const counting = popOrder.includes(i);
						const style = {
							left: `${x}%`,
							top: `${y}%`,
							width: `${width}%`,
							zIndex: Math.round(y) + 10,
							...counting ? { "--si-pop-delay": popDelay(i) } : {}
						};
						const art = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
							src: buildingArt(spot.kind, spot.level, theme),
							fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `si-spot__drawn si-kind--${spot.kind}`,
								"aria-hidden": "true",
								children: spot.kind === "empty" ? "+" : `${KIND_NAME[spot.kind][0]}${spot.level}`
							})
						});
						const look = `si-spot si-spot--${spot.kind}${selected === i ? " si-spot--chosen" : ""}${lit === `spot-${i}` ? " si-lit" : ""}${glow?.includes(i) ? " si-spot--up" : ""}${counting ? " si-spot--counting" : ""}`;
						if (!onSpot || tappable && !tappable.includes(i)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `${look} si-spot--still`,
							style,
							"data-pip": `spot-${i}`,
							role: "img",
							"aria-label": `Spot ${i + 1}: ${name}`,
							children: art
						}, i);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: look,
							style,
							"data-pip": `spot-${i}`,
							"aria-label": `Spot ${i + 1}: ${name}${glow?.includes(i) ? ", can be upgraded" : ""}`,
							"aria-pressed": selected === i,
							onClick: () => onSpot(i),
							children: [art, glow?.includes(i) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "si-spot__up",
								"aria-hidden": "true",
								children: "⬆"
							})]
						}, i);
					}),
					decor.filter((d) => !d.at.garden).map(decorPicture),
					lookoutAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-decor si-lookout",
						style: {
							left: `${lookoutAt[0]}%`,
							top: `${lookoutAt[1]}%`,
							zIndex: Math.round(lookoutAt[1]) + 10
						},
						role: "img",
						"aria-label": "Ladder Lookout",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "si-decor__pic",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookoutPicture, {})
						})
					}),
					walkers.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-walker",
						style: {
							"--x1": `${w.from[0]}%`,
							"--y1": `${front(w.from).y}%`,
							"--z1": front(w.from).z,
							"--x2": `${w.to[0]}%`,
							"--y2": `${front(w.to).y}%`,
							"--z2": front(w.to).z,
							animationDuration: `${14 + w.i * 3}s`,
							animationDelay: `${-w.i * 2.5}s`
						},
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
							src: walkerArt(w.i, theme),
							fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `si-walker__drawn si-walker__drawn--${w.i % 4}` })
						})
					}, `w${w.i}`)),
					fresh.map((spot) => {
						const at = places[spot];
						if (!at) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "si-newland",
							style: {
								left: `${at[0]}%`,
								top: `${at[1]}%`
							},
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "si-newland__glow" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "si-newland__ring" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "si-newland__sparks",
									children: NEW_LAND_SPARKS.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
										"--si-spark": `${s.turn}deg`,
										"--si-far": `${s.far}px`,
										"--si-size": `${s.size}px`,
										"--si-wait": `${s.wait}s`
									} }, i))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "si-newland__tag",
									children: "✨ New land!"
								})
							]
						}, `n${spot}`);
					}),
					popOrder.map((spot) => {
						const at = places[spot];
						if (!at) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "si-pop",
							style: {
								left: `${at[0]}%`,
								top: `${at[1]}%`,
								"--si-pop-delay": popDelay(spot)
							},
							"aria-hidden": "true",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "si-pop__sparks",
								children: SPARKS.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `si-pop__${s.kind}`,
									style: {
										"--si-spark": `${s.turn}deg`,
										"--si-far": `${s.far}px`,
										"--si-size": `${s.size}px`,
										"--si-wait": `${s.wait}s`
									}
								}, i))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "si-pop__label",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
										src: coinArt(),
										className: "si-pop__coin",
										fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, {})
									}),
									"+",
									pops[spot]
								]
							})]
						}, `p${spot}`);
					}),
					choosing.filter((p) => !placeAt(base, p).garden).map((p) => {
						const at = placeAt(base, p);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceButton, {
							place: p,
							x: at.x,
							y: at.y,
							lit: lit === `place-${p}`,
							onPlace
						}, `c${p}`);
					}),
					sky && sky !== "noon" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-skylight",
						style: baseSrc ? {
							maskImage: `url(${baseSrc})`,
							WebkitMaskImage: `url(${baseSrc})`
						} : void 0,
						"aria-hidden": "true"
					}),
					(sky === "golden" || sky === "twilight") && shown.map((spot, i) => spot.kind === "empty" ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-lamp",
						style: {
							left: `${places[i][0]}%`,
							top: `${places[i][1]}%`,
							animationDelay: `${-(i % 5) * .7}s`
						},
						"aria-hidden": "true"
					}, `l${i}`)),
					sky === "twilight" && FIREFLIES.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-firefly",
						style: {
							left: `${f.x}%`,
							top: `${f.y}%`,
							"--si-dx": `${f.dx}cqw`,
							"--si-dy": `${f.dy}cqw`,
							animationDuration: `${f.s}s, 2.${i}s`,
							animationDelay: `${-i * .9}s, ${-i * .4}s`
						},
						"aria-hidden": "true"
					}, `f${i}`)),
					keeperSrc && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "si-isle__keeper",
						src: keeperSrc,
						alt: "Your Sky Keeper"
					})
				]
			}),
			garden && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-garden",
				style: {
					aspectRatio: String(1.5319426336375488),
					...tint
				},
				role: "group",
				"aria-label": "Your sky garden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
						src: gardenArt(theme),
						className: "si-isle__base",
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "si-isle__drawn",
							"aria-hidden": "true"
						})
					}),
					decor.filter((d) => d.at.garden).map(decorPicture),
					choosing.filter((p) => placeAt(base, p).garden).map((p) => {
						const at = placeAt(base, p);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceButton, {
							place: p,
							x: at.x,
							y: at.y,
							lit: lit === `place-${p}`,
							onPlace
						}, `c${p}`);
					})
				]
			}),
			onDrift && island.driftLeft > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `si-drift${lit === "drift" ? " si-lit" : ""}`,
				"data-pip": "drift",
				onClick: onDrift,
				"aria-label": `A chunk of land is drifting by (${island.driftLeft} in the drift). Tap to anchor it.`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
					src: baseArt(0, theme),
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-isle__drawn si-drift__drawn",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "si-drift__count",
					children: island.driftLeft
				})]
			}),
			extra > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "si-more",
				role: "group",
				"aria-label": "More building spots",
				children: island.spots.slice(places.length).map((spot, j) => {
					const i = places.length + j;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `si-more__spot${lit === `spot-${i}` ? " si-lit" : ""}`,
						"data-pip": `spot-${i}`,
						"aria-pressed": selected === i,
						disabled: !onSpot || tappable !== void 0 && !tappable.includes(i),
						onClick: () => onSpot?.(i),
						children: [
							"Spot ",
							i + 1,
							": ",
							spotName(spot.kind, spot.level, theme)
						]
					}, i);
				})
			}),
			island.spots.length >= 16 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "si-stage__badge",
				children: "Grand Isle!"
			}),
			sky && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "si-skyclock",
				"aria-label": `Time of day: ${SKY_TIME_NAME[sky]}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: SKY_TIME_ICON[sky]
					}),
					" ",
					SKY_TIME_NAME[sky]
				]
			}),
			children
		]
	});
}
//#endregion
//#region src/games/isles/Decorations.tsx
/**
* The decoration shelf (docs/ISLES-COSY-PLAN.md, section 8): every decoration, its price and what it does, and the
* ones the island has. In a turn's Build step one can be bought and put on a free decoration place, or one moved
* (free); between turns the shelf just shows where things stand. Every "why not" comes from the rules.
*/
/** The decoration places with nothing on them, in order. */
function freePlaces(island) {
	const taken = new Set(island.decorations.map((d) => d.place));
	return Array.from({ length: placeCount(island) }, (_, i) => i).filter((i) => !taken.has(i));
}
function Picture({ id }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "si-shelf__pic",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
			src: decorArt(id),
			fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				children: DECOR_EMOJI[id]
			})
		})
	});
}
/** Why a decoration can't be bought now, or null if it can. */
function whyNotBuy(island, id) {
	const free = freePlaces(island);
	const action = {
		kind: "decorate",
		id,
		place: free[0] ?? 0
	};
	const problem = problemWith(island, action);
	if (problem === "already-have") return "You have this one. One is all you need.";
	if (!free.length) return "All your decoration places are full. Grow your island for more.";
	return problem ? whyNot(island, action, problem) : null;
}
/** Shown only when the decoration can be bought now (James, 16 Nov 2026: no greyed-out buttons). */
function BuyButton({ id, lit, onBuy }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "si-choice",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: `button button--light si-choice__button${lit === `decorate-${id}` ? " si-lit" : ""}`,
			"data-pip": `decorate-${id}`,
			onClick: () => onBuy(id),
			children: "Put one up"
		})
	});
}
function Shelf({ island, onBuy, onMove, lit }) {
	const free = freePlaces(island).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "si-shelf",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "si-note",
				children: [free ? `You have ${free === 1 ? "1 free decoration place" : `${n(free)} free decoration places`}.` : "All your decoration places are full.", " Decorations make your island prettier, and a few help a little."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "si-shelf__list",
				children: [DECORATIONS.map((d) => {
					const have = island.decorations.filter((x) => x.id === d.id).length;
					const help = "help" in d;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "si-shelf__item",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picture, { id: d.id }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "si-shelf__words",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: d.name }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: priceWords(d.coins, d.crystals) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "si-shelf__does",
										children: help ? `Helps: ${d.does}. One per island.` : "Just pretty."
									}),
									have > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "si-shelf__have",
										children: help || have === 1 ? "You have this" : `You have ${have}`
									})
								]
							}),
							onBuy && whyNotBuy(island, d.id) === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BuyButton, {
								island,
								id: d.id,
								lit,
								onBuy
							})
						]
					}, d.id);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookoutCard, { free: freePlaces(island).filter((p) => p < DECOR_PLACES[baseFor(island.spots.length)].length) })]
			}),
			onMove && island.decorations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
				className: "si-shelf__mine",
				children: "Your decorations"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "si-shelf__list",
				children: island.decorations.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "si-shelf__item",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picture, { id: d.id }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "si-shelf__words",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: decoration(d.id)?.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: d.place === null ? "On the shelf" : `On place ${d.place + 1}` })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light",
							onClick: () => onMove(i),
							children: "Move"
						})
					]
				}, i))
			})] })
		]
	});
}
/** Choosing where a decoration goes: a numbered place on the island (or, for one being moved, back on the shelf). */
function PlacePicker({ island, name, moving, onPlace, onCancel }) {
	const free = freePlaces(island);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"Where should the ",
			name,
			" go? Tap a numbered place on your island, or choose one here."
		] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "si-places",
			role: "group",
			"aria-label": "Free decoration places",
			children: [free.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "button button--light",
				onClick: () => onPlace(p),
				children: ["Place ", p + 1]
			}, p)), moving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light",
				onClick: () => onPlace(null),
				children: "Back on the shelf"
			})]
		}),
		!free.length && !moving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "si-step__why",
			children: "All your decoration places are full."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "button button--light",
			"data-key": "b esc",
			"aria-keyshortcuts": "B Escape",
			onClick: onCancel,
			children: "Cancel"
		})
	] });
}
//#endregion
//#region src/games/isles/HubButtons.tsx
/**
* Sky Isles fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
* hub and the sound switch sit in the game's own top bar instead.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "si-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "button button--light si-hubbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "button button--light si-hubbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light si-hubbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				"aria-label": "Sound",
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔔" : "🔕"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "button button--light si-hubbtn" })
		]
	});
}
//#endregion
//#region src/games/isles/keys.ts
/**
* Keyboard shortcuts for Sky Isles (James, 20 Nov 2026): Enter moves a turn on, B goes to building, and a letter for
* each main button. Each key just presses the button already on screen (found by its data-pip or data-key), so a key
* can only do what a tap could, and a greyed-out button stays greyed out.
*/
/** What each key presses: the first button on screen that matches and isn't disabled. */
var KEYS = {
	enter: "[data-pip=\"play\"], [data-pip=\"next\"], [data-pip=\"end-turn\"], [data-key~=\"enter\"]",
	b: "[data-key~=\"b\"]",
	escape: "[data-key~=\"esc\"]",
	u: "[data-pip=\"upgrade\"]",
	a: "[data-pip=\"drift\"]",
	d: "[data-pip=\"decorate\"]",
	l: "[data-pip=\"lighthouse\"]",
	r: "[data-pip=\"race\"]",
	z: "[data-key~=\"undo\"]",
	c: "[data-key~=\"sky\"]",
	h: "[data-key~=\"howto\"]"
};
/** The shortcuts in words, for How to play. */
var KEY_HELP = [
	["Enter", "Play a turn, Next, Done building, End turn, Set sail or Back from a race"],
	["B", "Go to building (or back to the island while building)"],
	["1 to 9", "Pick a building spot while building"],
	["U, A, D, L", "Upgrade, Anchor land, Decorate, Lighthouse"],
	["Z", "Undo the last thing built"],
	["R", "Sky Race"],
	["C, H", "Class sky, How to play"],
	["Esc", "Back to the island while building"]
];
/** The button a key means right now inside `root` (null: none). */
function buttonFor(root, key) {
	const k = key.toLowerCase();
	const selector = /^[1-9]$/.test(k) ? `[data-pip="spot-${Number(k) - 1}"]` : KEYS[k];
	if (!selector) return null;
	for (const el of root.querySelectorAll(selector)) if (el.tagName === "BUTTON" && !el.disabled) return el;
	return null;
}
function typing(el) {
	if (!(el instanceof HTMLElement)) return false;
	return el.isContentEditable || [
		"INPUT",
		"TEXTAREA",
		"SELECT"
	].includes(el.tagName);
}
/** Listens for the shortcuts while `on` (off while the question is open or a pop-up is showing). */
/** Every key with the buttons it presses, for the labels on the buttons. */
var LABELLED = {
	...KEYS,
	...Object.fromEntries([
		1,
		2,
		3,
		4,
		5,
		6,
		7,
		8,
		9
	].map((n) => [String(n), `[data-pip="spot-${n - 1}"]`]))
};
function useIslesKeys(root, on) {
	useKeyLabels(root, LABELLED, on);
	(0, import_react.useEffect)(() => {
		if (!on) return;
		const onKey = (e) => {
			if (e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
			if (e.key === "Enter" && e.target instanceof HTMLElement && e.target.closest("button, a")) return;
			if (document.querySelector("[aria-modal=\"true\"]")) return;
			const el = root.current && buttonFor(root.current, e.key);
			if (!el) return;
			e.preventDefault();
			el.click();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [root, on]);
}
//#endregion
//#region src/games/isles/HowToPlay.tsx
/**
* How to play, in short sentences a 9-year-old can read on their own (James, 24 Nov 2026: the goal first, then how to
* get there). Every number comes from shared/isles/config.ts, so changing a rule changes this page.
*/
var pct = (x) => `${Math.round((x - 1) * 100)}%`;
function HowToPlayBody() {
	const helps = DECORATIONS.filter((d) => "help" in d);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "si-howto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "What's the goal?" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You look after a little island floating in the sky. Here's how to finish it:" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Build and earn." }), " Your buildings make coins every turn."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Grow your island." }),
					" Buy the land that drifts by until you have ",
					16,
					" building spots. Now it's a ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Grand Isle" }),
					"! That's as big as an island gets."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Build the Sky Lighthouse." }),
					" It has ",
					LIGHTHOUSE.length,
					" parts. Build all ",
					LIGHTHOUSE.length,
					" to light it."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Lighthouse lit!" }),
					" A sky garden floats over with ",
					20,
					" more places for decorations, and you win the Lighthouse picture."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Pick a new island!" }),
					" Every finished island lets you choose a new one to build: Frost Isle, Sunny Shores, Ember Isle, Ngahere Isle, Matariki Isle, Oasis Isle, Coral Isle or Candy Isle. Each has its own landmark instead of a lighthouse. Moving on is up to you: press ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Not yet" }),
					" to stay."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Sail back any time." }),
					" Press ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "My islands" }),
					". Every island keeps its own coins, buildings and decorations. Your turns go with you."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The box at the top of your island always shows how far you've got and what to do next." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nothing bad ever happens. Nobody leaves, and the weather is always good." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Your turns" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"You get ",
				6,
				" turns a day. Turns you don't use are saved, up to ",
				18,
				". Each turn has 4 steps:"
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Question." }),
					" Get it right for a fair wind: ",
					pct(FAIR_WIND),
					" more coins. Get it wrong and you just don't get the wind."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Collect." }), " Your buildings make coins."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Build." }), " Spend your coins. You can do lots of things in one turn."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Race or rest." }), " Have a Sky Race, or end your turn."] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Buildings" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "On your turn, tap an empty spot to build." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Farm" }),
					" costs ",
					BUILD_COINS.farm,
					" coins. Makes ",
					COINS.farm,
					" coins a turn."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Mine" }),
					" costs ",
					BUILD_COINS.mine,
					" coins. Makes ",
					COINS.mine,
					" coins a turn."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Library" }),
					" costs ",
					BUILD_COINS.library,
					" coins. Makes ",
					COINS.library,
					" coins a turn."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "House" }),
					" costs ",
					BUILD_COINS.house,
					" coins. Makes ",
					COINS.house,
					" coins a turn, and ",
					20,
					" islanders can move in."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Dock" }),
					" costs ",
					BUILD_COINS.dock,
					" coins. Makes ",
					COINS.dock,
					" coins a turn, and gives you a sky-boat so you go faster in Sky Races."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Workshop" }),
					" costs ",
					BUILD_COINS.workshop,
					" coins. Makes ",
					COINS.workshop,
					" coins and ",
					crystalWords(WORKSHOP_CRYSTALS),
					" a turn. You need crystals for the Lighthouse!"
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Upgrading" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Upgrade a building to make it earn more. Level 2 makes twice as much. It costs ",
				LEVEL_TIMES[2],
				" times the building's price. Level 3 makes three times as much. It costs ",
				LEVEL_TIMES[3],
				" times the price, plus ",
				LEVEL_CRYSTALS[3],
				" sky crystals."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Getting more land" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Each day, ",
				"a chunk",
				" of land drifts past your island. On your turn, anchor it for ",
				n(300),
				" coins. Each chunk is one new building spot. Missed a day? Up to ",
				3,
				" chunks wait for you. Once you have ",
				16,
				" spots your island is full, and no more land comes."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Sky crystals" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You need sky crystals for level 3 buildings, the Lighthouse and the fanciest decorations. You get them from:" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Workshops" }), ": a little every turn. More Workshops, and higher levels, make more."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Rainbows" }),
					": sometimes after a turn. Each one gives ",
					crystalWords(1),
					"."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Sky Races" }),
					": your first win each day gives ",
					FIRST_WIN_PRIZE.crystals,
					" crystals."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The Sky Lighthouse" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"You can start it once your island is a Grand Isle. On your turn, go to Build and press ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Sky Lighthouse" }),
				". The button shows up when you have enough coins and crystals for the next part."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: LIGHTHOUSE.map((stage, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				"Part ",
				i + 1,
				": ",
				n(stage.coins),
				" coins and ",
				stage.crystals,
				" sky crystals"
			] }, i)) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "If you have enough, you can build more than one part in the same turn." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Decorations" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Put decorations around your island. Most are just pretty. A few help a bit:",
				" ",
				helps.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					i ? "; " : "",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: d.name }),
					": ",
					d.does
				] }, d.id)),
				"."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Sky Races" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Race the Gull Riders or a classmate, up to ",
				2,
				" times a day. You answer ",
				3,
				" questions as you go. Every right answer gives your boat a gust of wind. Your first win each day gives ",
				FIRST_WIN_PRIZE.coins,
				" coins and ",
				FIRST_WIN_PRIZE.crystals,
				" sky crystals. Later wins give ",
				LATER_WIN_PRIZE.coins,
				" coins. Didn't win? You still get ",
				5,
				" coins for racing well. You never lose anything."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Your class" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Open ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Class sky" }),
				" to see your classmates' islands and the Sky news. ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Visit" }),
				" an island to look around. Nobody can see your coins or your maths."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Send a gift" }),
				" once a day: flowers, a cake or a paper lantern. It gives them ",
				10,
				" coins and it's free for you. An island can get up to ",
				3,
				" gifts a day."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Race a classmate's island" }),
				" once a day each. A new island is safe for its first ",
				12,
				" turns. An island can be raced ",
				3,
				" times a day, and it gets ",
				5,
				" coins whoever wins."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "When does it end?" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "It doesn't! Your islands are yours to keep. When a season ends, everyone who finished a landmark that season goes in your class's Hall of the Skies forever, and so do the 3 who grew their islands the most that season. Then you carry on building." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Keyboard shortcuts" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: KEY_HELP.map(([key, does]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: key }),
				": ",
				does
			] }, key)) })
		]
	});
}
//#endregion
//#region src/games/isles/ClassSky.tsx
/**
* The class sky (docs/ISLES-COSY-PLAN.md, section 11): classmates' islands with their name, Sky Keeper, size and
* decorations, who can be raced now (and why not), and the class news board (good news only). A visit shows one
* classmate's island, look only, and is where a free gift can be left. Never a classmate's coins or maths: the server
* doesn't send them.
*/
/** The heading moves focus to itself when the screen opens, as every Sky Isles screen does. */
function useFocusedHeading() {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return heading;
}
function Portrait({ keeper, name }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "si-mate__keeper",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
			src: keeper ? keeperArt(keeper, true) : void 0,
			fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "si-keeper__drawn",
				"aria-hidden": "true",
				children: name.slice(0, 1)
			})
		})
	});
}
/** "12 building spots, 3 decorations, Sky Lighthouse lit". */
function sizeWords(c) {
	const parts = [plural(c.spots, "building spot"), plural(c.decorations, "decoration")];
	if (c.lighthouse >= LIGHTHOUSE.length) parts.push("Sky Lighthouse lit");
	else if (c.lighthouse > 0) parts.push(`Lighthouse stage ${c.lighthouse}`);
	return parts.join(", ");
}
/** Reasons about the pupil's own island (not the classmate's): said once at the top of the class sky, not on every card. */
var OWN_REASONS = [
	PROBLEM_TEXT["no-turns"],
	PROBLEM_TEXT["no-races-left"],
	PROBLEM_TEXT["raced-this-turn"],
	"Sky Races are switched off for your class."
];
/** A Race button, shown only when that island can be raced now (James, 16 Nov 2026: no greyed-out buttons). */
function RaceButton({ card, onRace }) {
	if (card.raceWhy !== null) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "button button--primary",
		onClick: () => onRace(card),
		"aria-label": `Race ${card.name}'s island`,
		children: "Race"
	});
}
function ClassSky({ backend, today, onVisit, onRace, onHall, onBack }) {
	const [sky, setSky] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)(null);
	const heading = useFocusedHeading();
	const own = sky?.classmates.find((c) => c.raceWhy !== null && OWN_REASONS.includes(c.raceWhy))?.raceWhy ?? null;
	(0, import_react.useEffect)(() => {
		backend.send({ action: "sky" }).then((r) => setSky(r), (e) => setProblem(e.message));
	}, [backend]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "si-sky",
		"aria-labelledby": "si-sky-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "si-sky-title",
					ref: heading,
					tabIndex: -1,
					children: "Class sky"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "si-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: onHall,
						children: "🏆 Hall of the Skies"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: onBack,
						children: "Back to my island"
					})]
				})]
			}),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "si-problem",
				role: "alert",
				children: problem
			}),
			!sky && !problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Looking across the sky…" }),
			sky && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-sky__main",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "si-panel si-news",
					"aria-labelledby": "si-news-title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "si-news-title",
						children: "Sky news"
					}), sky.news.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "si-news__list",
						children: sky.news.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: newsLine(item) }),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
								className: "si-note",
								children: daysAgo(item.day, today)
							})
						] }, i))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "si-note",
						children: "No news yet. Grow your island, win a race or put up a decoration to make the news!"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "si-panel",
					"aria-labelledby": "si-mates-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							id: "si-mates-title",
							children: "Your class's islands"
						}),
						own && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "si-step__why",
							children: ["Sky Races: ", own]
						}),
						sky.classmates.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "si-mates",
							children: sky.classmates.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "si-mate",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
										keeper: c.keeper,
										name: c.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "si-mate__words",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: c.name }),
											c.islandName && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "si-mate__isle",
												children: c.islandName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "si-note",
												children: sizeWords(c)
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "si-mate__buttons",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "button button--light",
											onClick: () => onVisit(c.id),
											"aria-label": `Visit ${c.name}'s island`,
											children: "Visit"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RaceButton, {
											card: c,
											onRace
										})]
									})
								]
							}, c.id))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nobody else in your class has an island yet. When they do, their islands float by here." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "si-note",
							children: sky.giftsSentToday ? "You've left a gift today. You can leave another tomorrow." : `Visit an island to leave a free gift: it gives them ${plural(10, "coin")}.`
						})
					]
				})]
			})
		]
	});
}
/** A classmate's island to look at: the island picture needs a whole island, so what isn't sent is left at nothing. */
var lookIsland = (visit) => ({
	...newIsland(),
	...visit.look,
	coins: 0,
	crystals: 0,
	turnsLeft: 0,
	driftLeft: 0
});
function VisitIsland({ backend, who, onRace, onBack }) {
	const [visit, setVisit] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)(null);
	const [sent, setSent] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const heading = useFocusedHeading();
	(0, import_react.useEffect)(() => {
		backend.send({
			action: "visit",
			who
		}).then((r) => setVisit(r.visit), (e) => setProblem(e.message));
	}, [backend, who]);
	const give = async (gift) => {
		setBusy(true);
		setProblem(null);
		try {
			const r = await backend.send({
				action: "gift",
				to: who,
				gift
			});
			setVisit(r.visit);
			setSent(gift);
		} catch (e) {
			setProblem(e instanceof Error ? e.message : "That gift could not be left.");
		} finally {
			setBusy(false);
		}
	};
	const title = visit ? `${visit.name}'s island` : "Visiting…";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "si-visit",
		"aria-labelledby": "si-visit-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "si-visit-title",
					ref: heading,
					tabIndex: -1,
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					onClick: onBack,
					children: "Back to the class sky"
				})]
			}),
			!visit && !problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Sailing over…" }),
			visit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-main",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "si-left",
					children: [
						visit.islandName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "si-isle-name",
							children: ["🏝️ ", visit.islandName]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IslandPicture, {
							island: lookIsland(visit),
							keeper: visit.keeper
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "si-note",
							children: [
								sizeWords(visit),
								", ",
								plural(visit.look.islanders, "islander"),
								". Just looking: everything on ",
								visit.name,
								"'s island stays just as it is."
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "si-right",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "si-panel",
						"aria-labelledby": "si-gift-title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							id: "si-gift-title",
							children: "Leave a gift"
						}), sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "si-wind",
							role: "status",
							children: [
								"You left ",
								visit.name,
								" ",
								giftName(sent),
								"! It gives them ",
								plural(10, "coin"),
								", and it cost you nothing."
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"A gift gives ",
							visit.name,
							" ",
							plural(10, "coin"),
							". It's free to give, one gift a day."
						] }), visit.giftWhy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "si-step__why",
							children: visit.giftWhy
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "si-gifts",
							role: "group",
							"aria-label": "Choose a gift",
							children: GIFTS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "button button--light si-gift",
								disabled: busy,
								onClick: () => void give(g.id),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "si-gift__pic",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
										src: giftArt(g.id),
										fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: GIFT_EMOJI[g.id] })
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Leave ", g.name] })]
							}, g.id))
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "si-panel",
						"aria-labelledby": "si-visit-race-title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							id: "si-visit-race-title",
							children: "Sky Race"
						}), visit.raceWhy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "si-step__why",
							children: visit.raceWhy
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Race your boat against ",
							visit.name,
							"'s island. ",
							visit.name,
							"'s island gets ",
							plural(5, "coin"),
							" for racing well, whoever wins."
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RaceButton, {
							card: visit,
							onRace
						})] })]
					})]
				})]
			}),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "si-problem",
				role: "alert",
				children: problem
			})
		]
	});
}
//#endregion
//#region src/games/isles/Hall.tsx
/**
* The Hall of the Skies (docs/ISLES-PLAN.md, section 6.2): each season's top 3 islands in the class by island worth,
* and everyone who lit their Sky Lighthouse, kept for good. "This season so far" shows who is ahead now, worked out
* from the class sky. Island worth is never anything about maths (islandWorth in shared/isles/engine.ts).
*/
var PLACE = [
	"",
	"🥇 1st",
	"🥈 2nd",
	"🥉 3rd"
];
function Row({ entry }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: `si-hall__row${entry.me ? " si-hall__row--me" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "si-hall__place",
				children: entry.place ? PLACE[entry.place] : "🗼"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "si-mate__keeper",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
					src: entry.keeper ? keeperArt(entry.keeper, true) : void 0,
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-keeper__drawn",
						"aria-hidden": "true",
						children: entry.name.slice(0, 1)
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "si-hall__words",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: entry.islandName ?? (entry.me ? "Your island" : `${entry.name}'s island`) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "si-note",
					children: [
						entry.islandName ? `${entry.me ? "You" : entry.name}, ` : entry.me ? "You, " : "",
						"worth ",
						n(entry.worth),
						entry.lit ? ", landmark finished" : ""
					]
				})]
			})
		]
	});
}
var when = (ended) => (/* @__PURE__ */ new Date(`${ended}T12:00:00Z`)).toLocaleDateString("en-NZ", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "UTC"
});
function HallOfSkies({ backend, mine, onBack }) {
	const [hall, setHall] = (0, import_react.useState)(null);
	const [sky, setSky] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)(null);
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	(0, import_react.useEffect)(() => {
		Promise.all([backend.send({ action: "hall" }), backend.send({ action: "sky" })]).then(([h, s]) => {
			setHall(h.hall);
			setSky(s);
		}, (e) => setProblem(e.message));
	}, [backend]);
	const lit = mine.lighthouse >= LIGHTHOUSE.length;
	const soFar = sky ? [...sky.classmates.map((c) => ({
		name: c.name,
		islandName: c.islandName,
		keeper: c.keeper,
		worth: c.worth,
		lit: c.lighthouse >= LIGHTHOUSE.length,
		me: false
	})), {
		name: "You",
		...mine,
		lit,
		me: true
	}].sort((a, b) => b.worth - a.worth).slice(0, 3).map((e, i) => ({
		...e,
		place: i + 1
	})) : [];
	const meInTop = soFar.some((e) => e.me);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "si-hall",
		"aria-labelledby": "si-hall-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "si-hall-title",
					ref: heading,
					tabIndex: -1,
					children: "Hall of the Skies"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					onClick: onBack,
					children: "Back to the class sky"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				art: sceneArt("hall"),
				className: "si-card-pic--banner"
			}),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "si-problem",
				role: "alert",
				children: problem
			}),
			!hall && !problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening the Hall…" }),
			hall && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-sky__main",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "si-panel",
					"aria-labelledby": "si-hall-now",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							id: "si-hall-now",
							children: "This season so far"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "si-note",
							children: "Island worth: 10 for each building spot, 5 for each building level, 1 for every 5 islanders, a little for each decoration, and 50 for each Lighthouse stage."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "si-hall__list",
							children: soFar.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { entry: e }, e.name))
						}),
						!meInTop && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Your island is worth ",
							n(mine.worth),
							". Keep growing!"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "si-note",
							children: "At the end of the season, the top 3 islands and everyone who lit their Sky Lighthouse go in the Hall for good."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "si-panel",
					"aria-labelledby": "si-hall-past",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							id: "si-hall-past",
							children: "Past seasons"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { art: sceneArt("season") }),
						hall.length ? hall.map((season) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "si-hall__season",
							"aria-label": `Season ending ${when(season.ended)}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", { children: ["Season ending ", when(season.ended)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
								className: "si-hall__list",
								children: season.entries.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { entry: e }, i))
							})]
						}, season.ended)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The first Hall of the Skies is made at the end of this season. Could your island be in it?" })
					]
				})]
			})
		]
	});
}
//#endregion
//#region src/games/isles/Names.tsx
/**
* Naming the island (James, 3 Nov 2026): pick one of six made-up names, or ask for six more. Nothing is typed, so no
* name can be unkind. The name shows on My island, the class sky, visits and the Hall of the Skies, and stays through
* New Season. It can be changed any time.
*/
function NamePicker({ current, onChoose, onBack, busy, random = Math.random }) {
	const [choices, setChoices] = (0, import_react.useState)(() => nameChoices(random));
	const [picked, setPicked] = (0, import_react.useState)(null);
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "si-names",
		"aria-labelledby": "si-names-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "si-names-title",
				ref: heading,
				tabIndex: -1,
				children: "Name your island"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-pipsays",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
					src: pipArt("wave"),
					className: "si-pip",
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-pip si-pip--drawn",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: current ? `Your island is called ${current}. Pick a new name, or keep it.` : "Every island needs a name! Pick one you like. You can change it later." })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "si-names__grid",
				role: "radiogroup",
				"aria-label": "Island names",
				children: choices.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "radio",
					"aria-checked": picked === name,
					className: `si-name${picked === name ? " si-name--on" : ""}`,
					onClick: () => setPicked(name),
					children: name
				}, name))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-keepers__bar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--primary",
						disabled: !picked || busy,
						onClick: () => picked && onChoose(picked),
						children: busy ? "Saving…" : picked ? `Call it ${picked}` : "Tap a name first"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: () => {
							setChoices(nameChoices(random));
							setPicked(null);
						},
						children: "Show other names"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: onBack,
						children: "Back"
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/isles/canDo.ts
/**
* What can actually be done on a turn's Build step right now (James, 16 Nov 2026: only suggest or show what a pupil
* can really do). Every answer comes from the rules (problemWith), so a button is shown only when pressing it works.
*/
/** The choices for one spot that can be made now: raise it, or build or change it. */
function spotActions(island, spot) {
	const here = island.spots[spot];
	if (!here) return [];
	return [...here.kind === "empty" ? [] : [{
		kind: "raise",
		spot
	}], ...PLOT_KINDS.filter((k) => k !== here.kind).map((plot) => ({
		kind: "build",
		spot,
		plot
	}))].filter((a) => problemWith(island, a) === null);
}
/** Can this decoration be bought now (and put on a free place)? */
function canBuyDecoration(island, id) {
	const free = freePlaces(island);
	return free.length > 0 && problemWith(island, {
		kind: "decorate",
		id,
		place: free[0]
	}) === null;
}
function buildChoices(island) {
	const spots = island.spots.map((_, i) => i).filter((i) => spotActions(island, i).length > 0);
	const anchor = problemWith(island, { kind: "anchor" }) === null;
	const lighthouse = problemWith(island, { kind: "lighthouse" }) === null;
	const decorate = DECORATIONS.some((d) => canBuyDecoration(island, d.id));
	return {
		spots,
		anchor,
		lighthouse,
		decorate,
		any: spots.length > 0 || anchor || lighthouse || decorate
	};
}
/**
* The "Upgrade a building" button on the Build step. It is always shown, so pupils know buildings can be upgraded,
* and greyed out with the reason when none can be (James, 18 Nov 2026).
*/
function upgradeChoice(island) {
	const built = island.spots.map((s, i) => ({
		s,
		i
	})).filter(({ s }) => s.kind !== "empty");
	const spots = built.filter(({ i }) => problemWith(island, {
		kind: "raise",
		spot: i
	}) === null).map(({ i }) => i);
	if (spots.length) return {
		spots,
		why: null
	};
	if (!built.length) return {
		spots,
		why: "Build a building first, then you can upgrade it."
	};
	const cheapest = built.flatMap(({ s, i }) => {
		const price = raisePrice(island, i);
		return price && s.kind !== "empty" ? [{
			kind: s.kind,
			level: s.level + 1,
			price
		}] : [];
	}).sort((a, b) => a.price.coins - b.price.coins || a.price.crystals - b.price.crystals)[0];
	if (!cheapest) return {
		spots,
		why: "All your buildings are at the top level. Amazing!"
	};
	const what = `Upgrading your ${KIND_NAME[cheapest.kind]} to level ${cheapest.level}`;
	if (island.coins < cheapest.price.coins) return {
		spots,
		why: `Not enough coins. ${what} needs ${plural(cheapest.price.coins, "coin")}. You have ${n(island.coins)}.`
	};
	return {
		spots,
		why: `Not enough sky crystals. ${what} needs ${plural(cheapest.price.crystals, "sky crystal")}. You have ${n(wholeCrystals(island))}.`
	};
}
//#endregion
//#region src/games/isles/Choice.tsx
/**
* A button for one choice in a turn. If the rules say it can't be made now, it is greyed out and says why underneath,
* with the numbers ("Needs 85 coins. You have 40.").
*/
function Choice({ island, action, onChoose, children, pip, lit, kind = "button--primary" }) {
	const id = (0, import_react.useId)();
	const problem = problemWith(island, action);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "si-choice",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: `button ${kind} si-choice__button${pip && lit === pip ? " si-lit" : ""}`,
			"data-pip": pip,
			disabled: problem !== null,
			"aria-describedby": problem ? id : void 0,
			onClick: () => onChoose(action),
			children
		}), problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			id,
			className: "si-choice__why",
			children: whyNot(island, action, problem)
		})]
	});
}
//#endregion
//#region src/games/isles/Spot.tsx
/**
* A building spot in a turn's Build step: what it makes, and the choices for it that can be made now: raise it, or
* build or change it. Build choices the island can't pay for aren't shown (James, 16 Nov 2026); the upgrade is
* always shown, greyed out with the reason when it can't be paid for (James, 18 Nov 2026).
*/
/** Raise, build or change the building on one spot. */
function SpotChoices({ island, spot, onChoose, lit, upgradeOnly }) {
	const here = island.spots[spot];
	if (!here) return null;
	const can = spotActions(island, spot);
	const raise = here.kind !== "empty" && here.level < 3 ? {
		kind: "raise",
		spot
	} : null;
	const builds = upgradeOnly ? [] : can.flatMap((a) => a.kind === "build" ? [a.plot] : []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: here.kind === "empty" ? "An empty spot, ready to build on." : `It makes ${makes(island, spot)}.` }),
		!can.length && !raise && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "si-step__why",
			children: "You can't change this spot yet. Save up your coins."
		}),
		here.kind !== "empty" && !raise && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "si-note",
			children: "It's at the top level. Amazing!"
		}),
		raise && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Choice, {
			island,
			action: raise,
			onChoose,
			kind: upgradeOnly ? "button--primary" : "button--light",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⬆ "
				}),
				"Upgrade to level ",
				here.level + 1,
				": ",
				costOf(island, raise)
			]
		}),
		builds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "si-note",
			children: here.kind === "empty" ? "Build:" : "Or change it (it starts again at level 1):"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "si-buildgrid",
			children: builds.map((kind) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Choice, {
				island,
				action: {
					kind: "build",
					spot,
					plot: kind
				},
				onChoose,
				kind: "button--light",
				pip: `build-${kind}`,
				lit,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "si-build__name",
					children: [
						KIND_NAME[kind],
						": ",
						n(BUILD_COINS[kind]),
						" coins"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "si-build__job",
					children: KIND_JOB[kind]
				})]
			}, kind))
		})] })
	] });
}
//#endregion
//#region src/games/isles/TurnSteps.tsx
var STEP_NAMES = [
	"The sky pilot's question",
	"Collect",
	"Build",
	"Race or rest"
];
var STEPS = STEP_NAMES.length;
/** Each step's number (1 to 4). */
var Step = {
	Question: 1,
	Collect: 2,
	Build: 3,
	Rest: 4
};
/** What Pip says on each step (when his next step isn't about this step). */
var STEP_PIP = {
	[Step.Question]: "Get it right for a fair wind: more coins this turn!",
	[Step.Collect]: "This is what your island made this turn.",
	[Step.Build]: "Choose something to build, or press Done building.",
	[Step.Rest]: "Race the Gull Riders if you like, then end your turn."
};
/** Pip on the last step when there's no race to be had (races used up, raced this turn, or switched off). */
/** Pip on the Build step once nothing more can be built this turn. */
var BUILD_ALL_DONE = "That's all you can build for now. Press Done building.";
var REST_NO_RACE = "All done! Press End turn to finish your turn.";
/** What the question step says once it's answered (or when there's none). */
var QUESTION_WORDS = {
	none: "There's no question this turn.",
	right: "You got it right: a fair wind is blowing this turn!",
	wrong: "Not this time. You haven't lost anything."
};
/** The step that holds the button a `data-pip` name means (null: it's on My island, between turns). */
function stepOf(target) {
	if (!target) return null;
	if (target.startsWith("spot-") || target.startsWith("decorate") || target === "upgrade" || target.startsWith("place-") || target === "drift" || target === "lighthouse") return Step.Build;
	if (target === "race" || target === "end-turn") return Step.Rest;
	return null;
}
/** Steps 3 and 4 have a way out: back to My island without playing (the turn isn't used). */
var canStop = (step) => step >= Step.Build;
/** The strip at the top of a turn: "Step 3 of 4: Build", with a dot for each step. */
function StepStrip({ step }) {
	const label = `Step ${step} of ${STEPS}: ${STEP_NAMES[step - 1]}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "si-steps",
		role: "img",
		"aria-label": label,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "si-steps__dots",
			"aria-hidden": "true",
			children: STEP_NAMES.map((name, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i + 1 < step ? "si-steps__done" : i + 1 === step ? "si-steps__now" : "" }, name))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "si-steps__words",
			"aria-hidden": "true",
			children: label
		})]
	});
}
/** This turn's choices so far, with Undo. */
function SoFar({ lines, onUndo }) {
	if (!lines.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "si-sofar",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "si-note",
				children: "This turn:"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "si-step__check",
				children: lines.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light",
				"data-key": "undo",
				"aria-keyshortcuts": "Z",
				onClick: onUndo,
				children: "Undo last"
			})
		]
	});
}
function TurnStep(p) {
	const { step, island } = p;
	let title = STEP_NAMES[step - 1];
	let body = null;
	/** The main buttons, right of Back. */
	let main = null;
	const next = (label = "Next") => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: `button button--primary si-step__main${p.lit === "next" ? " si-lit" : ""}`,
		"data-pip": "next",
		"data-key": step === Step.Collect && p.canBuild ? "b" : void 0,
		"aria-keyshortcuts": "Enter",
		onClick: p.onNext,
		children: label
	});
	const doneBuilding = next("Done building");
	const toIsland = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: `button button--light${p.lit === "back-to-island" ? " si-lit" : ""}`,
		"data-pip": "back-to-island",
		"data-key": "b esc",
		"aria-keyshortcuts": "B Escape",
		onClick: () => p.onBuild({ kind: "island" }),
		children: "Back to the island"
	});
	switch (step) {
		case Step.Question: {
			const a = p.question?.answered;
			body = !p.question ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: QUESTION_WORDS.none }) : !a ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The sky pilot is asking…" }) : a.right ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "si-wind",
				children: QUESTION_WORDS.right
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: QUESTION_WORDS.wrong });
			if (!p.question || a) main = next();
			break;
		}
		case Step.Collect:
			title = `Collect${p.windy ? ": fair wind!" : ""}`;
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [p.windy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "si-wind",
				children: "The fair wind is blowing: your coins grow this turn."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-count",
				style: { "--si-after": `${p.countFor}s` },
				children: [p.countFor > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "si-counting",
					"aria-hidden": "true",
					children: ["Counting your coins", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "si-counting__dots",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "." })
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "si-after",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "si-sums",
						children: p.collectLines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["Coins to spend: ", n(island.coins)] }) })]
				})]
			})] });
			main = next();
			break;
		case Step.Build: {
			const b = p.build;
			if (p.again) {
				title = "Build more?";
				body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Done: ",
						p.lines[p.lines.length - 1],
						"."
					] }),
					p.newLand ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "si-newland-words",
						children: [
							"✨ Your island grew! ",
							p.newLand === 1 ? "The new spot is" : `${p.newLand} new spots are`,
							" sparkling on your island, ready for a building."
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"You have ",
						plural(island.coins, "coin"),
						" left."
					] })
				] });
				main = buildChoices(island).any ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light si-step__main",
					"data-key": "b",
					"aria-keyshortcuts": "B",
					onClick: p.onAnother,
					children: "Yes, build more"
				}), doneBuilding] }) : doneBuilding;
			} else if (b.kind === "spot" && island.spots[b.spot]) {
				const here = island.spots[b.spot];
				title = `Spot ${b.spot + 1}: ${spotName(here.kind, here.level)}`;
				body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpotChoices, {
					island,
					spot: b.spot,
					onChoose: p.onChoose,
					lit: p.lit,
					upgradeOnly: b.upgrade
				});
				main = b.upgrade ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					"data-key": "esc",
					"aria-keyshortcuts": "Escape",
					onClick: () => p.onBuild({ kind: "upgrade" }),
					children: "Pick another building"
				}) : toIsland;
			} else if (b.kind === "upgrade") {
				title = "Upgrade a building";
				body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "si-upgrade-pick",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-upgrade-pick__arrow",
						"aria-hidden": "true",
						children: "⬆"
					}), " Tap a glowing building to upgrade it. Upgraded buildings make more!"]
				});
				main = toIsland;
			} else if (b.kind === "shelf") {
				title = "Decorate";
				body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shelf, {
					island,
					lit: p.lit,
					onBuy: (id) => p.onBuild({
						kind: "place",
						id
					}),
					onMove: (i) => p.onBuild({
						kind: "move",
						decoration: i
					})
				});
				main = toIsland;
			} else if (b.kind === "place" || b.kind === "move") {
				const id = b.kind === "place" ? b.id : island.decorations[b.decoration]?.id;
				const name = id && decoration(id)?.name.toLowerCase() || "decoration";
				title = b.kind === "place" ? `Where should it go?` : `Move the ${name}`;
				body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlacePicker, {
					island,
					name,
					moving: b.kind === "move",
					onPlace: (place) => {
						if (b.kind === "place" && place !== null) p.onChoose({
							kind: "decorate",
							id: b.id,
							place
						});
						else if (b.kind === "move") p.onChoose({
							kind: "move",
							decoration: b.decoration,
							place
						});
					},
					onCancel: () => p.onBuild({ kind: "shelf" })
				});
			} else {
				const anchor = { kind: "anchor" };
				const light = { kind: "lighthouse" };
				const can = buildChoices(island);
				const up = upgradeChoice(island);
				body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					can.spots.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Tap a spot on your island to build, change or upgrade a building." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "si-actions",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "si-choice",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `button button--light si-choice__button si-upgrade${p.lit === "upgrade" ? " si-lit" : ""}`,
									"data-pip": "upgrade",
									disabled: up.why !== null,
									"aria-describedby": up.why ? "si-upgrade-why" : void 0,
									onClick: () => p.onBuild({ kind: "upgrade" }),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "si-build__name",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "⬆ "
										}), "Upgrade a building"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "si-build__job",
										children: "Level up a building so it makes more"
									})]
								}), up.why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									id: "si-upgrade-why",
									className: "si-choice__why",
									children: up.why
								})]
							}),
							can.anchor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Choice, {
								island,
								action: anchor,
								onChoose: p.onChoose,
								pip: "drift",
								lit: p.lit,
								kind: "button--light",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "si-build__name",
									children: ["Anchor a chunk of land: ", costOf(island, anchor)]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "si-build__job",
									children: [plural(island.driftLeft, "chunk"), " drifting by. Each one is a new building spot."]
								})]
							}),
							can.decorate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: `button button--light si-choice__button${p.lit === "decorate" ? " si-lit" : ""}`,
								"data-pip": "decorate",
								onClick: () => p.onBuild({ kind: "shelf" }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "si-build__name",
									children: "Decorate"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "si-build__job",
									children: "Pretty things for your island"
								})]
							}),
							can.lighthouse && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Choice, {
								island,
								action: light,
								onChoose: p.onChoose,
								pip: "lighthouse",
								lit: p.lit,
								kind: "button--light",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "si-build__name",
									children: [
										THEME[themeOf(island)].landmark,
										" stage ",
										island.lighthouse + 1
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "si-build__job",
									children: costOf(island, light)
								})]
							})
						]
					}),
					!can.any && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"That's all you can build for now. You have ",
						plural(island.coins, "coin"),
						" left."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SoFar, {
						lines: p.lines,
						onUndo: p.onUndo
					})
				] });
				main = doneBuilding;
			}
			break;
		}
		case Step.Rest:
			if (p.raceWhy !== null) title = "End your turn";
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				p.lines.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "si-step__check",
					children: p.lines.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, i))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No building this turn. Your coins are saved." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["Coins left: ", n(island.coins)] }) }),
				p.raceWhy === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "si-choice",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `button button--light si-step__main${p.lit === "race" ? " si-lit" : ""}`,
						"data-pip": "race",
						disabled: p.busy,
						onClick: p.onRace,
						children: "Sky Race"
					})
				}),
				p.problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "si-problem",
					role: "alert",
					children: p.problem
				})
			] });
			main = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `button button--primary si-step__main si-end${p.lit === "end-turn" ? " si-lit" : ""}`,
				"data-pip": "end-turn",
				"aria-keyshortcuts": "Enter",
				onClick: p.onEnd,
				disabled: p.busy,
				children: p.busy ? "Ending the turn…" : "End turn"
			});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "si-panel si-step",
		"aria-label": STEP_NAMES[step - 1],
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "si-step__body",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				ref: p.headingRef,
				tabIndex: -1,
				children: title
			}), body]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "si-row si-step__nav",
			children: [step === Step.Rest && p.canBuild && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light",
				"data-key": "b",
				"aria-keyshortcuts": "B",
				onClick: p.onBack,
				children: "Back to building"
			}), main]
		})]
	});
}
//#endregion
//#region src/games/isles/guide.ts
/**
* Pip's guided first go (docs/ISLES-PLAN.md, section 6.7, fitted to the cosy 4-step turn): one short line for where
* the pupil is now, and the real button it means, lit up. It's worked out fresh from what's on screen each time, so
* the guide follows the pupil: if they skip ahead, it catches up. It never helps with the maths question.
*
* Words are kept plain, for a 9-year-old reading on their own.
*/
/** Pip's guide lines that never change, so each can have a recording in Bella's voice. */
var GUIDE = {
	welcome: `Welcome to your island! You get 6 turns a day. Press Play a turn to start your first one.`,
	question: "Each turn starts with a question from the sky pilot. When you've answered, press Next.",
	collect: "Every building makes coins each turn. Watch them pop, then press Next to build.",
	rest: "Last step! Press End turn and your island grows. Sky Races can wait until you've had a look around.",
	wellDone: "Well done! That will be built when the turn ends. Press Done building.",
	taken: "This spot has a building already. Go back to the island and tap your empty spot.",
	chooseHere: "Choose what to do here, or go back to the island.",
	decoration: "Choose a decoration, or go back to the island to build."
};
/** "Choose Farm: crops for coins." */
var chooseLine = (kind) => `Choose ${KIND_NAME[kind]}: ${KIND_JOB[kind]}.`;
function guideLine(at) {
	const { island } = at;
	switch (at.step) {
		case null: return {
			say: GUIDE.welcome,
			target: "play"
		};
		case Step.Question: return {
			say: GUIDE.question,
			target: "next"
		};
		case Step.Collect: return {
			say: GUIDE.collect,
			target: "next"
		};
		case Step.Rest: return {
			say: GUIDE.rest,
			target: "end-turn"
		};
	}
	const empty = island.spots.findIndex((s) => s.kind === "empty");
	const kind = wantedKind(island);
	const canBuild = empty >= 0 && island.coins >= buildPrice(kind);
	if (at.again || at.build.kind === "island" && at.picks > 0) return {
		say: GUIDE.wellDone,
		target: "next"
	};
	if (at.build.kind === "island" && !canBuild) return { say: STEP_PIP[Step.Build] };
	if (at.build.kind === "spot") {
		if (island.spots[at.build.spot]?.kind === "empty" && kind && island.coins >= BUILD_COINS[kind]) return {
			say: chooseLine(kind),
			target: `build-${kind}`
		};
		return {
			say: canBuild ? GUIDE.taken : GUIDE.chooseHere,
			target: canBuild ? "back-to-island" : void 0
		};
	}
	if (at.build.kind !== "island") return {
		say: GUIDE.decoration,
		target: "back-to-island"
	};
	return {
		say: `Build time! You have ${island.coins} coins. Tap your empty spot (it's glowing) to build on it.`,
		target: `spot-${empty}`
	};
}
/** What Pip says once the guided first turn is played. */
function celebration(turnsLeft) {
	return [
		"Your island grew!",
		`You have ${turnsLeft} turn${turnsLeft === 1 ? "" : "s"} left today. Each turn: a question, collect, build, then race or rest.`,
		"I'll keep a tip for you next to your island. Tap Show me any time and I'll point to the button."
	];
}
//#endregion
//#region src/games/isles/help.ts
/**
* How much Pip helps (docs/ISLES-PLAN.md, section 6.7): Lots on the first day, then Some, and the pupil can choose
* Lots, Some or Off in How to play. And Pip's first-time tips: a closable bubble the first time something new happens.
* Both are kept in this browser only: they're conveniences, and losing them just brings the help back.
*
*   Lots  Pip's next step with "Show me", and the first-time tips.
*   Some  Pip's next step only.
*   Off   Pip only says when the island is resting.
*/
var HELP_NAMES = {
	lots: "Lots",
	some: "Some",
	off: "Off"
};
var HELP_KEY = "isles-help";
var TIPS_KEY = "isles-tips-seen";
function read(key) {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}
function write(key, value) {
	try {
		localStorage.setItem(key, value);
	} catch {}
}
/** The pupil's choice, or Lots for their first day's turns and Some after that. */
function helpFor(island) {
	const chosen = read(HELP_KEY);
	if (chosen === "lots" || chosen === "some" || chosen === "off") return chosen;
	return !island || island.turn < 6 ? "lots" : "some";
}
var saveHelp = (help) => write(HELP_KEY, help);
/** Pip's first-time tips, each shown once. */
var TIPS = {
	rainbow: "A rainbow! Rainbows bring sky crystals. Crystals raise buildings to level 3 and build the Sky Lighthouse.",
	geese: "Golden geese drop coins as they fly over. The weather in the sky is only ever good.",
	traveller: "Lost travellers move in when there is room. More Houses make more room.",
	breeze: "A warm breeze gives your boat extra speed in your next Sky Race. It lasts until you race.",
	gift: "Classmates can leave you gifts. You can leave them one too: open the Class sky and visit an island.",
	race: "Win or lose, nobody loses anything in a Sky Race. Each right answer is a gust of wind for your boat.",
	lighthouse: "Each stage makes the Sky Lighthouse taller. Build all 4 stages to light it!",
	garden: "Your Lighthouse is lit, and a sky garden floated by! It has more places for decorations."
};
function seenTips() {
	try {
		const list = JSON.parse(read(TIPS_KEY) ?? "[]");
		return Array.isArray(list) ? list.filter((t) => typeof t === "string" && t in TIPS) : [];
	} catch {
		return [];
	}
}
var markTipSeen = (tip) => write(TIPS_KEY, JSON.stringify([.../* @__PURE__ */ new Set([...seenTips(), tip])]));
/** The first tip that fits what just happened and hasn't been seen yet (null: none). */
function tipNow(island, report, gotPost, seen) {
	const fits = [];
	if (gotPost) fits.push("gift");
	if (report?.weather) fits.push(report.weather);
	if (island.racesToday > 0 || island.racesWon > 0) fits.push("race");
	if (hasGarden(island)) fits.push("garden");
	if (island.lighthouse > 0) fits.push("lighthouse");
	return fits.find((t) => !seen.includes(t)) ?? null;
}
//#endregion
//#region src/games/isles/Keepers.tsx
/**
* Choosing a Sky Keeper (docs/ISLES-PLAN.md, section 7): the first thing a new pupil does. A keeper is just for fun and
* can be changed any time from My island.
*/
function Keepers({ current, onChoose, onBack, busy }) {
	const [picked, setPicked] = (0, import_react.useState)(current);
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "si-keepers",
		"aria-labelledby": "si-keepers-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "si-keepers-title",
				ref: heading,
				tabIndex: -1,
				children: "Choose your Sky Keeper"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-pipsays",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
					src: pipArt("wave"),
					className: "si-pip",
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-pip si-pip--drawn",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Who looks after this island? Pick your Sky Keeper. You can change later." })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "si-keepers__grid",
				role: "radiogroup",
				"aria-label": "Sky Keepers",
				children: KEEPERS.map((id, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "radio",
					"aria-checked": picked === id,
					"aria-label": `Sky Keeper ${i + 1}`,
					className: `si-keeper${picked === id ? " si-keeper--on" : ""}`,
					onClick: () => setPicked(id),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
						src: keeperArt(id, true),
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "si-keeper__drawn",
							"aria-hidden": "true",
							children: i + 1
						})
					})
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-keepers__bar",
				children: [
					picked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
						src: keeperArt(picked),
						className: "si-keepers__big",
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--primary",
						disabled: !picked || busy,
						onClick: () => picked && onChoose(picked),
						children: busy ? "Saving…" : picked ? "This is my keeper" : "Tap a keeper first"
					}),
					onBack && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: onBack,
						children: "Back"
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/isles/Say.ts
/** Says `text` each time it changes (rendered where the line is worked out, so no hook runs after an early return). */
function Say({ text, say }) {
	(0, import_react.useEffect)(() => say(text), [text, say]);
	return null;
}
//#endregion
//#region src/games/isles/Race.tsx
/**
* A Sky Race against the Gull Riders or a classmate's island (docs/ISLES-PLAN.md, section 4). The questions come during the race: the boats
* sail a stretch, stop, a question pops up, and a right answer is a gust of wind for your boat on the next stretch.
* After the last stretch comes the prize. Nobody loses anything.
*
* The server sends the race one stretch at a time, worked out from the race's seed and the answers it has marked; this
* screen only shows it. Leaving mid-race and coming back carries on from the same stop. With reduced motion each
* stretch jumps to its end and the boats don't bob.
*/
var LEG_MS = 700;
var STRETCHES = 4;
var reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function Working({ who, speed, boats, home }) {
	const parts = [
		`30 to start`,
		`${n(speed.boats)} from ${plural(boats, "sky-boat")}`,
		speed.sails ? `${n(speed.sails)} from Sail flags` : "",
		speed.breeze ? `${n(speed.breeze)} from a warm breeze` : "",
		speed.wind ? `${n(speed.wind)} from ${home ? "the home wind" : "gusts"}` : "",
		speed.luck >= .5 ? `${n(speed.luck)} luck` : ""
	].filter(Boolean);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "si-working",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
				who,
				": speed ",
				n(speed.total)
			] }),
			" = ",
			parts.join(" + ")
		]
	});
}
/** The race as far as the server has sent it. */
var pathsOf = (race) => race?.result ?? race?.soFar ?? null;
/** Where an open race carries on from: the stop before the stretch still to sail (the start line if nothing's answered). */
function resumeAt(race) {
	if (!race || race.result) return 0;
	const marked = Object.keys(race.answered ?? {}).length;
	return marked === 0 ? 0 : RACE_STOPS[Math.min(marked, 3) - 1];
}
/** Which stretch the boats are on (or have just finished) at this point of the path, from 1. */
var stretchAt = (point) => Math.min(STRETCHES, [...RACE_STOPS, 8].findIndex((stop) => point <= stop) + 1);
/** What Pip says in a race that never changes, so each line can have a recording in Bella's voice. */
var RACE_WORDS = {
	explain: "The race stops for questions on the way. Each right answer is a gust of wind for your boat.",
	welcomeBack: "Welcome back! Your race carries on from where you stopped.",
	offYouGo: "Off you go! The first question comes at the first stop.",
	sailOn: "Sail on to the next stop!",
	won: "You won the Sky Race!",
	wellRaced: "Well raced!",
	gust: (last) => `Whoosh! A gust fills your sails${last ? " for the last stretch" : ""}!`,
	noGust: (last) => `No gust this time, keep sailing!${last ? " Here comes the finish." : ""}`
};
/** The words for the other boat: the Gull Riders, or a classmate's island. */
function rivalWords(name) {
	return name ? {
		who: `${name}'s island`,
		title: `${name}'s island`,
		boat: `${name}'s boat`,
		ahead: `${name}'s boat is ahead.`,
		ready: `${name}'s island is getting ready…`,
		faster: `${name}'s island was faster this time.`
	} : {
		who: "The Gull Riders",
		title: "the Gull Riders",
		boat: "The Gull Riders' boat",
		ahead: "The Gull Riders are ahead.",
		ready: "The Gull Riders are getting ready…",
		faster: "The Gull Riders were faster this time."
	};
}
/** Who's ahead, for a screen reader at each stop. */
function whoLeads(paths, point, ahead) {
	const gap = (paths.youPath[point] ?? 0) - (paths.themPath[point] ?? 0);
	return Math.abs(gap) < .01 ? "The boats are side by side." : gap > 0 ? "Your boat is ahead." : ahead;
}
function Race({ backend, open, keeper, rival, onDone, onProblem, backLabel = "Back to my island", say }) {
	const [race, setRace] = (0, import_react.useState)(open);
	const [point, setPoint] = (0, import_react.useState)(() => resumeAt(open));
	const [sailing, setSailing] = (0, import_react.useState)(false);
	/** Pip's line after a question, for the stretch it blows on. */
	const [said, setSaid] = (0, import_react.useState)(null);
	const [island, setIsland] = (0, import_react.useState)(null);
	const heading = (0, import_react.useRef)(null);
	const started = (0, import_react.useRef)(false);
	const finishing = (0, import_react.useRef)(false);
	/** The race from the server's reply to an answer, used once the box closes. */
	const reply = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (race || started.current) return;
		started.current = true;
		backend.send({
			action: "raceStart",
			opponent: rival?.id ?? "gull-riders"
		}).then((r) => {
			const got = r.race;
			setRace(got);
			setPoint(resumeAt(got));
		}, (e) => onProblem(e.message));
	}, [
		backend,
		race,
		onProblem,
		rival
	]);
	const paths = pathsOf(race);
	const end = paths ? paths.youPath.length - 1 : 0;
	const result = race?.result ?? null;
	const rivalName = (0, import_react.useRef)(open?.opponentName ?? rival?.name);
	if (race?.opponentName) rivalName.current = race.opponentName;
	const them = rivalWords(rivalName.current);
	const next = race?.questions.find((q) => !(String(q.slot) in (race.answered ?? {})));
	const atStop = !!race && sailing && point >= end;
	const asking = atStop && !!next && !result;
	const over = !!result && point >= 8;
	(0, import_react.useEffect)(() => {
		if (!sailing || point >= end) return;
		if (reducedMotion()) {
			setPoint(end);
			return;
		}
		const t = window.setTimeout(() => setPoint((p) => p + 1), LEG_MS);
		return () => window.clearTimeout(t);
	}, [
		sailing,
		point,
		end
	]);
	(0, import_react.useEffect)(() => {
		if (!race || !atStop || next || result || finishing.current) return;
		finishing.current = true;
		backend.send({
			action: "raceFinish",
			race: race.id
		}).then((r) => {
			const done = r.race;
			if (!done.result) return onProblem("That race could not be finished.");
			setIsland(r.island ?? null);
			setRace(done);
		}, (e) => onProblem(e.message));
	}, [
		race,
		atStop,
		next,
		result,
		backend,
		onProblem
	]);
	const bg = backgroundArt("race");
	const at = (path) => `${Math.round((path?.[Math.min(point, path.length - 1)] ?? 0) * 78)}%`;
	const stretch = stretchAt(Math.max(1, point + (sailing && point < end ? 1 : 0)));
	const gust = !!paths && sailing && point > 0 && paths.gustLegs.includes(point - 1) && !asking;
	const title = over ? result.won ? RACE_WORDS.won : RACE_WORDS.wellRaced : sailing ? `Sky Race: stretch ${stretch} of ${STRETCHES}` : `Sky Race: you and ${them.title}`;
	const pipLine = !race ? them.ready : !sailing ? point === 0 ? RACE_WORDS.explain : RACE_WORDS.welcomeBack : said ?? (stretch === 1 ? RACE_WORDS.offYouGo : RACE_WORDS.sailOn);
	const prize = race?.prize ?? {
		coins: 0,
		crystals: 0
	};
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
	}, [title]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `si-race${sailing && !over ? " si-race--sailing" : ""}`,
		"aria-labelledby": "si-race-title",
		children: [
			say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Say, {
				text: over ? title : pipLine,
				say
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "si-race-title",
				ref: heading,
				tabIndex: -1,
				children: title
			}),
			!over && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-pipsays si-race__bar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
						src: pipArt(said?.startsWith("Whoosh") ? "cheer" : "think"),
						className: "si-pip",
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "si-pip si-pip--drawn",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: pipLine }),
					race && !sailing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--primary si-race__go",
						"data-key": "enter",
						onClick: () => setSailing(true),
						children: point === 0 ? "Set sail!" : "Sail on!"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-course",
				style: {
					"--si-bg": bg.wide ? `url(${bg.wide})` : "none",
					"--si-bg-small": bg.small ? `url(${bg.small})` : "none"
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "si-lane",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "si-boat",
							style: { left: at(paths?.youPath) },
							"aria-label": "Your boat",
							role: "img",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
									src: boatArt("red"),
									fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "si-boat__drawn si-boat__drawn--red" })
								}),
								keeper && keeperArt(keeper, true) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									className: "si-boat__keeper",
									src: keeperArt(keeper, true),
									alt: ""
								}),
								gust && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "si-gust",
									"aria-hidden": "true",
									children: "whoosh!"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "si-lane",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "si-boat",
							style: { left: at(paths?.themPath) },
							"aria-label": them.boat,
							role: "img",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
								src: boatArt(rivalName.current ? "blue" : "gulls"),
								fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "si-boat__drawn si-boat__drawn--blue" })
							}), rival?.keeper && keeperArt(rival.keeper, true) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								className: "si-boat__keeper",
								src: keeperArt(rival.keeper, true),
								alt: ""
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "si-finish",
						"aria-hidden": "true"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sr-only",
				"aria-live": "polite",
				children: paths && sailing && point >= end ? whoLeads(paths, point, them.ahead) : ""
			}),
			over && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-panel si-raceresult",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "si-pipsays si-race__bar",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
								src: pipArt(result.won ? "cheer" : "wave"),
								className: "si-pip",
								fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "si-pip si-pip--drawn",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [result.won ? `You win ${plural(prize.coins, "coin")}${prize.crystals ? ` and ${plural(prize.crystals, "sky crystal")}` : ""}!` : `${them.faster} You still get ${plural(5, "coin")} for racing well.`, rivalName.current && ` ${rivalName.current}'s island gets ${plural(5, "coin")} for racing well too.`] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--primary si-race__go",
								"data-key": "enter",
								onClick: () => onDone(island),
								children: backLabel
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Working, {
						who: "Your boat",
						speed: result.you,
						boats: race?.you.boats ?? 0,
						home: false
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Working, {
						who: them.who,
						speed: result.them,
						boats: race?.them.boats ?? 0,
						home: true
					})
				]
			}),
			race && next && asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: {
					...next,
					id: race.id * 10 + next.slot
				},
				title: `Race question ${next.slot + 1} of ${race.questions.length}`,
				note: "A right answer is a gust of wind for your boat on the next stretch.",
				spot: "isles-race",
				onSubmit: async (value, ms) => {
					const r = await backend.send({
						action: "raceAnswer",
						race: race.id,
						slot: next.slot,
						value,
						ms
					});
					reply.current = r.race ?? null;
					return {
						correct: r.right === true,
						fact: next.spoken,
						boxBefore: 0,
						boxAfter: 0,
						answer: r.answer,
						reward: r.right ? "A gust for your boat!" : void 0
					};
				},
				onDone: (marked) => {
					const got = reply.current;
					reply.current = null;
					const last = next.slot === race.questions.length - 1;
					setSaid(marked.correct ? RACE_WORDS.gust(last) : RACE_WORDS.noGust(last));
					setRace((r) => got ?? (r && {
						...r,
						answered: {
							...r.answered,
							[String(next.slot)]: {
								value: 0,
								right: marked.correct
							}
						}
					}));
				}
			})
		]
	});
}
//#endregion
//#region src/games/isles/voice.ts
/**
* Bella reads Sky Isles' key lines aloud (James, 5 Nov 2026): Pip's lines, the question step's result, the tips and
* the Sky Race words. Only lines that never change are read, each from a recorded clip (public/voice/isles/<slug>.mp3,
* made with Kokoro by scripts/voice-clips.py, the same voice as Kiwi's Beanstalk). A line with numbers or names in it
* (a classmate's island, "you have 340 coins") stays quiet rather than switching to the browser's robot voice.
* The maths questions are not read: they come from the whole hub's question bank.
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/isles/";
/** Between turns a building step is for the next turn ("Next turn: build a Farm..."), as IslesPlay words it. */
var nextTurnLine = (say) => `Next turn: ${say[0].toLowerCase()}${say.slice(1)}`;
/** The cheer after the guided first turn, as one line. */
var cheerLine = (lines) => lines.join(" ");
function allVoiceLines() {
	const lines = /* @__PURE__ */ new Set([
		...Object.values(STEP_PIP),
		...Object.values(GUIDE),
		...Object.values(QUESTION_WORDS),
		...Object.values(TIPS)
	]);
	const kinds = Object.keys(KIND_NAME);
	for (const kind of [...kinds.filter((k) => k === "house" || k === "workshop"), null]) {
		if (kind) lines.add(chooseLine(kind));
		for (const one of [true, false]) {
			lines.add(buildLine(kind, one));
			lines.add(nextTurnLine(buildLine(kind, one)));
		}
	}
	for (const line of [
		RESTING_LINE,
		RACE_LINE,
		END_TURN_LINE,
		REST_NO_RACE,
		BUILD_ALL_DONE
	]) lines.add(line);
	for (let left = 0; left <= 6; left++) lines.add(cheerLine(celebration(left)));
	const { gust, noGust, ...fixed } = RACE_WORDS;
	for (const line of Object.values(fixed)) lines.add(line);
	for (const last of [false, true]) {
		lines.add(gust(last));
		lines.add(noGust(last));
	}
	lines.add(rivalWords(void 0).ready);
	return [...lines];
}
var recorded = null;
/** Is this one of the recorded lines? */
function isRecorded(text) {
	recorded ??= new Set(allVoiceLines());
	return recorded.has(text);
}
/** Sky Isles reads aloud unless it's turned off. Remembered on this device. */
var VOICE_KEY = "isles-voice";
function useIslesVoice() {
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
	const say = (0, import_react.useCallback)((text) => {
		if (on && text && isRecorded(text)) speak(text, VOICE_FOLDER);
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
//#region src/games/isles/Voyage.tsx
/**
* My islands (docs/plans/isles-expansions/PLAN.md, James 16 Dec 2026): every island the pupil has reached, to sail
* back to any time, and, once a landmark is finished, the new islands they can pick from (kids choose which comes
* next). Islands not found yet show misty. Sailing never uses a turn; each island keeps its own coins.
*/
function Voyage({ here, reached, picks, busy, onSail, onBack }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const say = picks > 0 ? `A new island has drifted into view! Pick ${picks === 1 ? "one island" : `${picks} islands`} to sail to. Your other islands stay just as they are.` : `You're on ${THEME[here].name}. Sail back to any of your islands any time: everything on them is kept.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "si-voyage",
		"aria-labelledby": "si-voyage-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "si-voyage-title",
				ref: heading,
				tabIndex: -1,
				children: "My islands"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-pipsays",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
					src: pipArt(picks > 0 ? "cheer" : "point"),
					className: "si-pip",
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "si-pip si-pip--drawn",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: say })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "si-voyage__grid",
				children: THEMES.map((t) => {
					const theme = THEME[t];
					const have = reached.includes(t);
					const canPick = !have && picks > 0;
					const look = themeLook(t);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `si-voyage__card${t === here ? " si-voyage__card--here" : ""}${!have && !canPick ? " si-voyage__card--misty" : ""}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "si-voyage__pic",
								style: { background: look.sky ?? THEME.sky.sky },
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "si-voyage__base",
									style: look.filter ? { filter: look.filter } : void 0,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
										src: baseArt(2, t),
										fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "si-isle__drawn" })
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: have || canPick ? theme.name : "???" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: have || canPick ? theme.line : `Finish a landmark to find this island.` }),
							have || canPick ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "si-voyage__landmark",
								children: ["Landmark: ", theme.landmark]
							}) : null,
							t === here ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "si-voyage__here",
								children: "You're here"
							}) : have || canPick ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: `button ${canPick ? "button--primary" : "button--light"}`,
								disabled: busy,
								onClick: () => onSail(t),
								children: canPick ? "Sail there (new!)" : "Sail there"
							}) : null
						]
					}, t);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light si-close",
				onClick: onBack,
				children: picks > 0 ? "Not yet, stay here" : "Back to my island"
			})
		]
	});
}
//#endregion
//#region src/games/isles/IslesPlay.tsx
/**
* Sky Isles (docs/ISLES-PLAN.md, made cosy by docs/ISLES-COSY-PLAN.md): keep a floating island in the class's sky. My
* island shows it with its buildings, decorations and islanders, what it has, today's turn pips, the road to Grand
* Isle and Pip's next step. A turn is the same 4 steps every time, one choice on each screen (TurnSteps.tsx), and all
* its choices are sent together with End turn. The server keeps the
* island and plays every turn (shared/isles/server.ts); these screens only show it and collect the choices.
*/
var HEADINGS = {
	loading: "Sky Isles",
	problem: "Sky Isles",
	home: "My island",
	turn: "Your turn",
	howto: "How to play"
};
function Resources({ island }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
		className: "si-res",
		"aria-label": "Your island now",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Coins" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n(island.coins) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sky crystals" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n(wholeCrystals(island)) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Islanders" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n(island.islanders) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("em", {
					className: "si-res__room",
					children: ["room for ", n(room(island))]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sky-boats" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n(boatsOf(island)) })] })
		]
	});
}
function TurnPips({ left, unlimited = false, double = false }) {
	const today = Math.min(left, 6);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "si-pips",
		role: "img",
		"aria-label": unlimited && left < 1 ? UNLIMITED_LABEL : `${plural(left, "turn")} left today`,
		children: [Array.from({ length: 6 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < today ? "si-pips__on" : "" }, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "si-pips__words",
			children: unlimited && left < 1 ? UNLIMITED_LABEL : left > 6 && !double ? `${left} turns (some saved)` : `${plural(left, "turn")} left today`
		})]
	});
}
/** The road to Grand Isle: spots from START up to GRAND_ISLE, then the Lighthouse's stages, and what to do next. */
function Road({ island }) {
	const spots = island.spots.length;
	const stops = Array.from({ length: 16 - START.spots.length + 1 }, (_, i) => START.spots.length + i);
	const { label, next } = goalWords(island);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "si-road",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "img",
			"aria-label": label,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "si-road__label",
				"aria-hidden": "true",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "si-road__track",
				"aria-hidden": "true",
				children: [stops.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `si-road__stop${s <= spots ? " si-road__stop--on" : ""}${BASES.includes(s) ? " si-road__stop--big" : ""}` }, s)), LIGHTHOUSE.map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `si-road__light${i < island.lighthouse ? " si-road__light--on" : ""}` }, `l${i}`))]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "si-road__next",
			children: next
		})]
	});
}
/** Sky Isles covers the whole window, over the hub's bar, like Star Trader (James, 18 Nov 2026; docs/FULL-WINDOW.md). */
function IslesPlay(props) {
	const root = (0, import_react.useRef)(null);
	useIslesKeys(root, true);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "si-window",
		ref: root,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IslesScreens, { ...props })
	});
}
function IslesScreens({ backend = liveIsles }) {
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	useOpenFromHub(screen.kind === "home", (what) => what === "race" && setScreen({
		kind: "race",
		open: null
	}));
	const [view, setView] = (0, import_react.useState)(null);
	const [report, setReport] = (0, import_react.useState)(void 0);
	/** Post opened on load, shown on My island until a turn starts (kept if a second load comes back without it). */
	const [post, setPost] = (0, import_react.useState)([]);
	const [windy, setWindy] = (0, import_react.useState)(false);
	const [picks, setPicks] = (0, import_react.useState)([]);
	/** What the Build step shows. */
	const [build, setBuild] = (0, import_react.useState)({ kind: "island" });
	/** A choice was just made on this step: ask "another?". */
	const [again, setAgain] = (0, import_react.useState)(false);
	/** The sky pilot's question is open (step 2). */
	const [asking, setAsking] = (0, import_react.useState)(false);
	/** The button "Show me" lit up (the guide lights its own). */
	const [picked, setLit] = (0, import_react.useState)(null);
	/** Pip's guided first go is running: for a new island (the server says), or replayed from How to play. */
	const [guiding, setGuiding] = (0, import_react.useState)(false);
	/** Pip's words once the guided turn is played (null: not showing). */
	const [cheer, setCheer] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(null);
	const [seen, setSeen] = (0, import_react.useState)(() => seenTips());
	/** Land anchored last turn (spot numbers from…to), sparkling on My island until the next turn starts. */
	const [grew, setGrew] = (0, import_react.useState)(null);
	/** The turn whose Last turn postcard was put away with OK (it comes back after the next turn). */
	const [reportShut, setReportShut] = (0, import_react.useState)(null);
	/** Coins from a quest's Game Coins pouch, opened as the island loaded. */
	const [pouch, setPouch] = (0, import_react.useState)(0);
	const [busy, setBusy] = (0, import_react.useState)(false);
	/** "Not yet" to a new island: the offer waits on the My islands button until Sky Isles is opened again. */
	const [notYet, setNotYet] = (0, import_react.useState)(false);
	const voice = useIslesVoice();
	const [problem, setProblem] = (0, import_react.useState)(null);
	const heading = (0, import_react.useRef)(null);
	const show = (0, import_react.useCallback)((v) => {
		setView(v);
		if (v.report) setReport(v.report);
		if (v.post?.length) setPost(v.post);
		if (v.pouch && v.pouch.amount > 0) setPouch(v.pouch.amount);
	}, []);
	const load = (0, import_react.useCallback)(async () => {
		setScreen({ kind: "loading" });
		try {
			const v = await backend.send({ action: "load" });
			show(v);
			setPicks([]);
			setGuiding(v.guide.show);
			setScreen(v.openRace ? {
				kind: "race",
				open: v.openRace
			} : v.keeper ? { kind: "home" } : {
				kind: "keeper",
				first: true
			});
		} catch (e) {
			setScreen({
				kind: "problem",
				message: e instanceof Error ? e.message : "Sky Isles could not be opened."
			});
		}
	}, [backend, show]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const focusKey = screen.kind === "turn" ? `turn-${screen.step}-${again}-${JSON.stringify(build)}-${picks.length}` : screen.kind;
	const askingNow = (0, import_react.useRef)(asking);
	askingNow.current = asking;
	(0, import_react.useEffect)(() => {
		if (askingNow.current) return;
		heading.current?.focus();
	}, [focusKey]);
	const island = view?.island ?? null;
	/** The island after collecting, then after each choice so far (each one checked as it was made). */
	const steps = (0, import_react.useMemo)(() => {
		if (!island) return [];
		const out = [beforeBuilding(island, windy).island];
		for (const a of picks) out.push(apply(out[out.length - 1], a));
		return out;
	}, [
		island,
		windy,
		picks
	]);
	const planned = steps[steps.length - 1] ?? island;
	const turnStep = screen.kind === "turn" ? screen.step : null;
	const shownIsland = turnStep !== null && turnStep >= Step.Collect ? planned : island;
	const lookout = useLookoutPlace();
	const guideNow = guiding && shownIsland && (screen.kind === "home" || screen.kind === "turn") ? guideLine({
		step: turnStep,
		island: shownIsland,
		build,
		again,
		picks: picks.length
	}) : null;
	const lit = guideNow ? guideNow.target ?? null : picked;
	const helpNow = help ?? helpFor(island);
	const goTo = (step) => {
		setAsking(step === Step.Question && !!view?.question && !view.question.answered);
		setAgain(false);
		setBuild({ kind: "island" });
		setScreen({
			kind: "turn",
			step
		});
	};
	/** A choice on the Build step: kept, then "another?". */
	const choose = (a) => {
		if (turnStep !== Step.Build || !planned || problemWith(planned, a)) return;
		setLit(null);
		setPicks((list) => [...list, a]);
		setBuild({ kind: "island" });
		setAgain(true);
	};
	/** Back one step. Back to the Collect step takes the building choices away, so they can be made again. */
	const stepBack = () => {
		if (turnStep === null || !canStop(turnStep)) return;
		const to = turnStep - 1;
		if (to < Step.Build) setPicks([]);
		goTo(to);
	};
	/** Back to My island without playing: the choices are dropped and the turn isn't used. */
	const leave = () => {
		setPicks([]);
		setAgain(false);
		setBuild({ kind: "island" });
		setScreen({ kind: "home" });
	};
	const fail = (e) => {
		if (e instanceof IslesError && e.code === "stale") return void load();
		setProblem(e instanceof Error ? e.message : "Something went wrong. Try again.");
	};
	const startTurn = () => {
		setPost([]);
		setGrew(null);
		if (!view || !island) return;
		setPicks([]);
		setProblem(null);
		setWindy(view.question?.answered?.right === true);
		goTo(Step.Question);
	};
	const endTurn = async () => {
		if (!island) return;
		setBusy(true);
		setProblem(null);
		try {
			const v = await backend.send({
				action: "turn",
				turn: island.turn,
				actions: picks
			});
			setGrew(v.island.spots.length > island.spots.length ? {
				from: island.spots.length,
				to: v.island.spots.length
			} : null);
			show(v);
			setLit(null);
			if (guiding) {
				setGuiding(false);
				setCheer(celebration(v.island.turnsLeft));
				finishGuide();
			}
			leave();
		} catch (e) {
			fail(e);
		} finally {
			setBusy(false);
		}
	};
	const saveKeeper = async (id) => {
		setBusy(true);
		try {
			await backend.send({
				action: "keeper",
				keeper: id
			});
			setView((v) => v ? {
				...v,
				keeper: id
			} : v);
			setScreen({ kind: "home" });
		} catch (e) {
			fail(e);
		} finally {
			setBusy(false);
		}
	};
	const saveName = async (name) => {
		setBusy(true);
		try {
			await backend.send({
				action: "name",
				name
			});
			setView((v) => v ? {
				...v,
				name
			} : v);
			setScreen({ kind: "home" });
		} catch (e) {
			fail(e);
		} finally {
			setBusy(false);
		}
	};
	/** Sails to another island (never uses a turn): the server sends the island the pupil is on now. */
	const sailTo = async (to) => {
		setBusy(true);
		try {
			const reply = await backend.send({
				action: "sail",
				to
			});
			setView((v) => v ? {
				...v,
				...reply,
				report: void 0,
				post: void 0,
				pouch: void 0
			} : v);
			setScreen({ kind: "home" });
		} catch (e) {
			fail(e);
		} finally {
			setBusy(false);
		}
	};
	/** The guide is finished or skipped: the server remembers, so it doesn't come back on another Chromebook. */
	const finishGuide = () => {
		backend.send({ action: "guideDone" }).catch(() => void 0);
	};
	const skipGuide = () => {
		setGuiding(false);
		finishGuide();
	};
	const showMe = (target) => {
		if (!target) return;
		setLit(target);
		const el = document.querySelector(`[data-pip="${screen.kind === "home" && stepOf(target) !== null && target !== "race" ? "play" : target}"]`);
		el?.scrollIntoView?.({
			block: "center",
			behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
		});
		el?.focus();
	};
	if (screen.kind === "loading" || screen.kind === "problem" || !view || !island || !shownIsland) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "si",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "si-top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				ref: heading,
				tabIndex: -1,
				children: "Sky Isles"
			})]
		}), screen.kind === "problem" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "si-panel",
			role: "alert",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: screen.message }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--primary",
				onClick: () => void load(),
				children: "Try again"
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "si-note",
			role: "status",
			children: "Flying to your island…"
		})]
	});
	if (screen.kind === "keeper") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "si",
		children: [
			screen.first && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "si-top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Keepers, {
				current: view.keeper,
				busy,
				onChoose: (id) => void saveKeeper(id),
				onBack: screen.first ? void 0 : () => setScreen({ kind: "home" })
			}),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "si-problem",
				role: "alert",
				children: problem
			})
		]
	});
	if (screen.kind === "sky") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "si",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassSky, {
			backend,
			today: view.day,
			onVisit: (who) => setScreen({
				kind: "visit",
				who
			}),
			onRace: (c) => setScreen({
				kind: "race",
				open: null,
				rival: {
					id: c.id,
					name: c.name,
					keeper: c.keeper
				},
				back: { kind: "sky" }
			}),
			onHall: () => setScreen({ kind: "hall" }),
			onBack: () => setScreen({ kind: "home" })
		})
	});
	if (screen.kind === "hall") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "si",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HallOfSkies, {
			backend,
			mine: {
				islandName: view.name,
				keeper: view.keeper,
				worth: islandWorth(island),
				lighthouse: island.lighthouse
			},
			onBack: () => setScreen({ kind: "sky" })
		})
	});
	if (screen.kind === "name") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "si",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NamePicker, {
			current: view.name,
			busy,
			onChoose: (name) => void saveName(name),
			onBack: () => setScreen({ kind: "home" })
		}), problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "si-problem",
			role: "alert",
			children: problem
		})]
	});
	if (screen.kind === "islands") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "si",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Voyage, {
			here: themeOf(view.island),
			reached: view.reached ?? ["sky"],
			picks: view.picks ?? 0,
			busy,
			onSail: (to) => void sailTo(to),
			onBack: () => {
				setNotYet(true);
				setScreen({ kind: "home" });
			}
		}), problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "si-problem",
			role: "alert",
			children: problem
		})]
	});
	if (screen.kind === "visit") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "si",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VisitIsland, {
			backend,
			who: screen.who,
			onRace: (c) => setScreen({
				kind: "race",
				open: null,
				rival: {
					id: c.id,
					name: c.name,
					keeper: c.keeper
				},
				back: { kind: "sky" }
			}),
			onBack: () => setScreen({ kind: "sky" })
		})
	});
	if (screen.kind === "race") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "si",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Race, {
			backend,
			open: screen.open,
			keeper: view.keeper,
			rival: screen.rival,
			say: voice.say,
			backLabel: screen.inTurn ? "Back to my turn" : screen.back ? "Back to the class sky" : void 0,
			onProblem: (message) => {
				setProblem(message);
				if (screen.inTurn) setScreen({
					kind: "turn",
					step: Step.Rest
				});
				else leave();
			},
			onDone: (after) => {
				if (after) setView((v) => v ? {
					...v,
					island: after,
					openRace: null
				} : v);
				setScreen(screen.inTurn ? {
					kind: "turn",
					step: Step.Rest
				} : screen.back ?? { kind: "home" });
			}
		})
	});
	const raceWhy = raceProblem(island, GULL_RIDERS, "me");
	const raceWords = !view.races ? "Sky Races are switched off for your class." : raceWhy ? PROBLEM_TEXT[raceWhy] : null;
	const canBuildThisTurn = steps[0] ? buildChoices(steps[0]).any : false;
	const buildNow = turnStep === Step.Build ? buildChoices(planned) : null;
	const afterCollect = screen.kind === "home" ? nextStep(beforeBuilding(island, false).island, view.races) : null;
	const step = afterCollect && stepOf(afterCollect.target) === Step.Build ? afterCollect : nextStep(shownIsland, view.races);
	const pipHere = turnStep === null || stepOf(step.target) === turnStep;
	const nextTurn = screen.kind === "home" && stepOf(step.target) === Step.Build;
	const unlimited = view.unlimited === true;
	const resting = island.turnsLeft < 1 && !unlimited && screen.kind === "home";
	const pipSays = guideNow ? guideNow.say : resting ? "Your island is resting. See you tomorrow!" : buildNow && !buildNow.any ? BUILD_ALL_DONE : !pipHere ? turnStep === Step.Rest && raceWords !== null ? REST_NO_RACE : STEP_PIP[turnStep] : nextTurn ? nextTurnLine(step.say) : step.say;
	const lastTurn = screen.kind === "home" && island.turn > 0 ? [...grew ? [`✨ Your island grew! ${plural(grew.to - grew.from, "new building spot")}: ${grew.to} spots now.`] : [], ...reportLines(report)] : [];
	const fresh = turnStep !== null && shownIsland.spots.length > island.spots.length ? Array.from({ length: shownIsland.spots.length - island.spots.length }, (_, i) => island.spots.length + i) : screen.kind === "home" && grew ? Array.from({ length: grew.to - grew.from }, (_, i) => grew.from + i) : [];
	const pipLine = helpNow === "off" && !guideNow && !resting ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `si-pipsays si-next${guideNow ? " si-guide" : ""}`,
		"aria-live": "polite",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
				src: pipArt("point"),
				className: "si-pip",
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "si-pip si-pip--drawn",
					"aria-hidden": "true"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: pipSays }),
			guideNow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light si-showme",
				onClick: skipGuide,
				children: "Skip the guide"
			}) : helpNow === "lots" && step.target && pipHere && !nextTurn && island.turnsLeft > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light si-showme",
				onClick: () => showMe(step.target),
				children: "Show me"
			})
		]
	});
	const tip = screen.kind === "home" && helpNow === "lots" && !guideNow && !cheer ? tipNow(island, report, post.length > 0, seen) : null;
	const answered = turnStep === Step.Question ? view.question?.answered : null;
	const voiceLine = screen.kind === "home" && cheer ? cheerLine(cheer) : tip ? TIPS[tip] : turnStep === Step.Question && !view.question ? QUESTION_WORDS.none : answered ? answered.right ? QUESTION_WORDS.right : QUESTION_WORDS.wrong : pipLine ? pipSays : null;
	const back = () => setScreen(screen.kind === "howto" ? screen.back : { kind: "home" });
	const pops = turnStep === Step.Collect ? Object.fromEntries(island.spots.flatMap((s, i) => s.kind === "empty" ? [] : [[i, COINS[s.kind] * s.level]])) : void 0;
	const placing = turnStep === Step.Build && (build.kind === "place" || build.kind === "move");
	const upgrading = turnStep === Step.Build && build.kind === "upgrade" && !again ? upgradeChoice(planned).spots : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `si${screen.kind === "howto" ? "" : " si--play"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Say, {
				text: voiceLine,
				say: voice.say
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
				games: ["isles"],
				watch: view?.island.turn,
				off: backend.trial
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
				games: ["isles"],
				watch: view?.island.turn,
				off: backend.trial
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: `si-top${turnStep !== null ? " si-top--turn" : ""}`,
				children: [
					turnStep === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {}),
					screen.kind === "turn" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Your turn" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						ref: heading,
						tabIndex: -1,
						children: screen.kind === "home" && view.name ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🏝️ "
						}), view.name] }) : HEADINGS[screen.kind]
					}),
					screen.kind === "home" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light si-isle-name__btn",
						onClick: () => setScreen({ kind: "name" }),
						children: view.name ? "Rename" : "Name your island"
					}),
					turnStep !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepStrip, { step: turnStep }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "si-top__right",
						children: [
							turnStep !== null && canStop(turnStep) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light si-stop",
								onClick: leave,
								children: "Stop, back to my island"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPips, {
								left: island.turnsLeft,
								unlimited,
								double: (island.bonusLeft ?? 0) > 0
							}),
							voice.available && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "button button--light si-voice",
								"aria-label": "Read aloud",
								"aria-pressed": voice.on,
								onClick: () => voice.setOn(!voice.on),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: voice.on ? "🔊" : "🔇"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "si-voice__words",
									"aria-hidden": "true",
									children: [" ", voice.on ? "Voice on" : "Voice off"]
								})]
							}),
							view.keeper && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "si-keeperbtn",
								onClick: () => setScreen({
									kind: "keeper",
									first: false
								}),
								"aria-label": "Change your Sky Keeper",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Art, {
									src: keeperArt(view.keeper, true),
									fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "si-keeper__drawn",
										children: "?"
									})
								})
							})
						]
					})
				]
			}),
			screen.kind === "howto" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "si-panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resources, { island: shownIsland }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "si-help",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: "How much should Pip help?" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "si-row",
								role: "radiogroup",
								"aria-label": "Pip's help",
								children: Object.keys(HELP_NAMES).map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									role: "radio",
									"aria-checked": helpNow === h,
									className: `button ${helpNow === h ? "button--primary" : "button--light"}`,
									onClick: () => {
										setHelp(h);
										saveHelp(h);
									},
									children: HELP_NAMES[h]
								}, h))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "si-note",
								children: "Lots: Pip's tip with Show me, and a tip the first time something new happens. Some: just Pip's tip. Off: Pip stays quiet."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light",
								onClick: () => {
									setGuiding(true);
									setCheer(null);
									setScreen({ kind: "home" });
								},
								children: "Replay the guide"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlayBody, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--primary",
						onClick: back,
						children: "Back"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "si-main",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "si-left",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(IslandPicture, {
						island: shownIsland,
						sky: skyTime(island.turnsLeft),
						keeper: null,
						lit,
						selected: turnStep === Step.Build && build.kind === "spot" ? build.spot : null,
						onSpot: buildNow && !again && !placing ? (i) => setBuild({
							kind: "spot",
							spot: i,
							upgrade: upgrading !== null
						}) : void 0,
						tappable: upgrading ?? buildNow?.spots,
						glow: upgrading ?? void 0,
						onDrift: buildNow?.anchor && !again && !placing ? () => choose({ kind: "anchor" }) : void 0,
						free: placing ? freePlaces(shownIsland) : void 0,
						onPlace: (place) => {
							if (build.kind === "place") choose({
								kind: "decorate",
								id: build.id,
								place
							});
							else if (build.kind === "move") choose({
								kind: "move",
								decoration: build.decoration,
								place
							});
						},
						pops,
						fresh,
						lookout,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "si-over si-over--top",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resources, { island: shownIsland })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "si-over si-over--right",
								children: [turnStep === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Road, { island: shownIsland }), lastTurn.length > 0 && reportShut !== island.turn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "si-panel si-report si-report--side",
									"aria-label": "Last turn",
									children: [
										report?.weather && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { art: weatherArt(report.weather) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Last turn" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "si-sums",
											children: lastTurn.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "button button--light si-close",
											onClick: () => setReportShut(island.turn),
											children: "OK"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "si-over si-over--dock si-dock",
								children: [
									!(turnStep === Step.Build && build.kind !== "island" && !again && !guideNow) && pipLine,
									screen.kind === "home" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										className: "si-panel si-home",
										children: [
											island.turnsLeft < 1 && !unlimited ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "si-resting",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { art: sceneArt("night") }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Your island is resting. See you tomorrow!" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "si-note",
													children: [
														"Tomorrow brings ",
														6,
														" new turns and more land on the wind."
													]
												})] })]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: `button button--play si-big${lit === "play" || stepOf(lit) !== null ? " si-lit" : ""}`,
												"data-pip": "play",
												"aria-keyshortcuts": "Enter",
												onClick: startTurn,
												children: "Play a turn"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "si-row si-home__more",
												children: [
													raceWords === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														className: `button button--primary${lit === "race" ? " si-lit" : ""}`,
														"data-pip": "race",
														onClick: () => setScreen({
															kind: "race",
															open: null
														}),
														children: "Sky Race"
													}),
													((view.reached?.length ?? 1) > 1 || (view.picks ?? 0) > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														className: "button button--light",
														onClick: () => setScreen({ kind: "islands" }),
														children: "My islands"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														className: "button button--light",
														"data-key": "sky",
														"aria-keyshortcuts": "C",
														onClick: () => setScreen({ kind: "sky" }),
														children: "Class sky"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														className: "button button--light",
														"data-key": "howto",
														"aria-keyshortcuts": "H",
														onClick: () => setScreen({
															kind: "howto",
															back: { kind: "home" }
														}),
														children: "How to play"
													})
												]
											}),
											problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "si-problem",
												role: "alert",
												children: problem
											})
										]
									}),
									screen.kind === "home" && !cheer && !notYet && (view.picks ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										className: "si-panel si-cheer si-newisle",
										"aria-label": "A new island",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "🌊 A new island has drifted into view!" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [THEME[themeOf(island)].done, " You can pick a new island to build next. This island stays just as it is, and you can sail back any time."] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "si-row",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "button button--primary",
													onClick: () => setScreen({ kind: "islands" }),
													children: "Choose an island"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "button button--light",
													onClick: () => setNotYet(true),
													children: "Not yet"
												})]
											})
										]
									}),
									screen.kind === "home" && cheer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										className: "si-panel si-cheer",
										"aria-label": "Pip says well done",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: cheer[0] }),
											cheer.slice(1).map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: line }, line)),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "button button--primary si-close",
												onClick: () => setCheer(null),
												children: "Thanks, Pip!"
											})
										]
									}),
									tip && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										className: "si-panel si-tip",
										"aria-label": "Pip's tip",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Pip's tip:" }),
											" ",
											TIPS[tip]
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "button button--light si-close",
											onClick: () => {
												markTipSeen(tip);
												setSeen((list) => [...list, tip]);
											},
											children: "Got it"
										})]
									}),
									screen.kind === "home" && pouch > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										className: "si-panel si-post",
										"aria-label": "Quest pouch",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
											"💰 Quest pouch: +",
											pouch,
											" coins!"
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "button button--light",
											onClick: () => setPouch(0),
											children: "OK"
										})]
									}),
									screen.kind === "home" && post.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										className: "si-panel si-post",
										"aria-label": "Sky post",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Sky post" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "si-sums",
											children: post.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: postLine(p) }, i))
										})]
									}),
									turnStep !== null && planned && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnStep, {
										step: turnStep,
										island: planned,
										lines: picks.map((a, i) => actionText(steps[i], a)),
										newLand: planned.spots.length - island.spots.length,
										again,
										build,
										lit,
										busy,
										problem,
										headingRef: heading,
										collectLines: collectLines(island, windy),
										countFor: pops ? Object.keys(pops).length * .55 + .6 : 0,
										windy,
										question: view.question ? { answered: view.question.answered ?? null } : null,
										raceWhy: raceWords,
										canBuild: canBuildThisTurn,
										onNext: () => goTo(turnStep === Step.Collect && !canBuildThisTurn ? Step.Rest : Math.min(turnStep + 1, Step.Rest)),
										onBack: stepBack,
										onChoose: choose,
										onBuild: (b) => {
											setAgain(false);
											setBuild(b);
										},
										onAnother: () => setAgain(false),
										onUndo: () => setPicks((list) => list.slice(0, -1)),
										onRace: () => setScreen({
											kind: "race",
											open: null,
											inTurn: true
										}),
										onEnd: () => void endTurn()
									})
								]
							})
						]
					})
				})
			}),
			turnStep === Step.Question && asking && view.question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: {
					...view.question,
					id: island.turn * 10 + view.question.slot
				},
				title: "The sky pilot's question",
				note: "Get it right for a fair wind: more coins this turn!",
				spot: "isles-turn",
				closeLabel: "Skip",
				onClose: () => goTo(Step.Collect),
				onSubmit: async (value, ms) => {
					const q = view.question;
					try {
						const r = await backend.send({
							action: "answer",
							set: q.set,
							slot: q.slot,
							value,
							ms
						});
						const right = r.right === true;
						setWindy(right);
						setView((v) => v && v.question ? {
							...v,
							question: {
								...v.question,
								answered: {
									value,
									right
								}
							}
						} : v);
						return {
							correct: right,
							fact: q.spoken,
							boxBefore: 0,
							boxAfter: 0,
							answer: r.answer,
							reward: right ? "A fair wind for this turn!" : void 0
						};
					} catch {
						return {
							correct: false,
							fact: q.spoken,
							boxBefore: 0,
							boxAfter: 0
						};
					}
				},
				onDone: () => goTo(Step.Collect)
			})
		]
	});
}
//#endregion
export { IslesPlay };
