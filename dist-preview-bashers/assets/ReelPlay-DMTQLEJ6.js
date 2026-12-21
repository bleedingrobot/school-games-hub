import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { $t as FISH_IDS, Qt as FISH, an as ACTIVITY, cn as FIRST_TRIP, dn as SPOT_IDS, en as fishCoins, fn as TIMES, hn as timeIndex, in as sizeMedal, ln as GENTLE, mn as spotById, nn as isPoolCatch, on as DT, pn as isPoolSpot, rn as kindOf, sn as FIGHT, tn as fishLengthCm, un as SPOTS } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import "./ladder-DXE0-xb9.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import "./mathsQuestion-DdVGBEsE.js";
import "./serverQuestions-Cgvqi0_2.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, o as useReadAloud } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { a as useMusic, i as trackUrl } from "./music-FT9h0hzh.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { a as KeyBadge, l as useSeenKinds, o as useGameKeys, u as FirstTimeTip } from "./kit-Bej5Vtz7.js";
//#region shared/reel/rng.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Reel Bay's random numbers (docs/plans/reel/CONTRACT.md "Determinism"): the browser plays each fight and the server replays it,
* on Safari and in Deno, so the numbers must be the same everywhere. Integers only (`| 0`, `>>> 0`, Math.imul); no Math.random.
*
* Exports (keep stable): hashSeed(text) -> uint32 (FNV-1a), makeRng(seed) -> () => [0, 1) (xorshift32).
*/
function hashSeed(text) {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}
function makeRng(seed) {
	let x = seed >>> 0 || 2654435769;
	return () => {
		x ^= x << 13;
		x ^= x >>> 17;
		x ^= x << 5;
		x |= 0;
		return (x >>> 0) / 4294967296;
	};
}
//#endregion
//#region shared/reel/extras.ts
var WEATHERS = {
	sun: {
		name: "Sunny",
		what: "A calm, sunny day."
	},
	cloud: {
		name: "Cloudy",
		what: "Grey and still."
	},
	rain: {
		name: "Rainy",
		what: "Rain brings eels and river fish out."
	},
	wind: {
		name: "Windy",
		what: "The wind blows rubbish and junk into the bay."
	},
	fog: {
		name: "Foggy",
		what: "Spooky fog. Who knows what is out there?"
	}
};
/** The same weather for everyone on an NZ day; fog only in the morning or at night. */
function weatherFor(day, time) {
	const r = makeRng(hashSeed(`weather:${day}`))();
	const w = r < .35 ? "sun" : r < .6 ? "cloud" : r < .75 ? "rain" : r < .9 ? "wind" : "fog";
	return w === "fog" && (time === "day" || time === "evening") ? "cloud" : w;
}
/** How weather changes a catch's chance. */
function weatherLikes(weather, id) {
	const f = FISH[id];
	if (weather === "rain" && ((f.habitat.river ?? 0) > 0 || id === "conger" || id === "moray")) return 1.5;
	if (weather === "wind" && (kindOf(id) === "junk" || kindOf(id) === "trash")) return 1.6;
	if (weather === "fog" && id === "ghosteel") return 3;
	if (weather === "fog" && id === "mermaid") return 2;
	return 1;
}
/** December: Santa hats. Matariki (about 15 June to 20 July): glowing fish at night. Late October: the pumpkin crab. */
function seasonOn(day) {
	const m = Number(day.slice(5, 7));
	const d = Number(day.slice(8, 10));
	if (m === 12) return "christmas";
	if (m === 6 && d >= 15 || m === 7 && d <= 20) return "matariki";
	if (m === 10 && d >= 20) return "spooky";
	return null;
}
var VARIANTS = {
	shiny: {
		name: "Shiny",
		rare: true
	},
	albino: {
		name: "Albino",
		rare: true
	},
	blue: {
		name: "Blue",
		rare: true
	},
	black: {
		name: "Black",
		rare: true
	},
	golden: {
		name: "Golden",
		rare: true
	},
	monster: {
		name: "Monster",
		rare: true
	},
	santa: {
		name: "Santa hat",
		rare: false
	},
	glow: {
		name: "Glowing",
		rare: false
	},
	"shell-plain": {
		name: "in a plain shell",
		rare: false
	},
	"shell-spotty": {
		name: "in a spotty shell",
		rare: false
	},
	"shell-teacup": {
		name: "in a teacup",
		rare: false
	},
	"shell-golden": {
		name: "in a golden shell",
		rare: true
	}
};
Object.keys(VARIANTS);
var BAITS = {
	plain: {
		name: "Pipi bait",
		what: "Good for most fish.",
		likes: {}
	},
	squid: {
		name: "Squid strips",
		what: "Big fish love it: snapper, hāpuku, ling and eels.",
		likes: {
			snapper: 1.5,
			hapuku: 1.6,
			bluenose: 1.5,
			ling: 1.6,
			gemfish: 1.4,
			conger: 1.5,
			moray: 1.5,
			schoolshark: 1.4
		}
	},
	pilchard: {
		name: "Pilchards",
		what: "Sharks, kingfish and kahawai can smell them a long way off.",
		likes: {
			rig: 2,
			schoolshark: 2,
			mako: 2,
			elephantfish: 1.6,
			kingfish: 1.5,
			kahawai: 1.3
		}
	},
	spinner: {
		name: "Shiny spinner",
		what: "Fast fish chase it: kahawai, trevally, mackerel, kingfish and tuna.",
		likes: {
			kahawai: 2,
			trevally: 2,
			mackerel: 2,
			piper: 1.6,
			kingfish: 1.6,
			albacore: 1.6
		}
	},
	glow: {
		name: "Glow lure",
		what: "Shines in the dark for night fish and squid.",
		likes: {
			conger: 1.5,
			squid: 2,
			seaperch: 1.6,
			frostfish: 1.8,
			ribbonfish: 1.8,
			roughy: 1.6,
			longfin: 1.4
		}
	},
	bread: {
		name: "Bread",
		what: "Small fish love bread, and you snag less junk.",
		likes: {
			mullet: 2,
			parore: 2,
			piper: 2,
			sprat: 1.6,
			yellowbelly: 1.6,
			spotty: 1.4
		},
		kinds: {
			junk: .5,
			trash: .5
		}
	}
};
var BAIT_IDS = Object.keys(BAITS);
/** How a bait changes a catch's chance. A legend bites only on its own bait. */
function baitLikes(bait, id) {
	const legendBait = FISH[id].bait;
	if (legendBait) return bait === legendBait ? 1 : 0;
	const b = BAITS[bait];
	return (b.likes[id] ?? 1) * (b.kinds?.[kindOf(id)] ?? 1);
}
var LEGENDS = [
	"goldie",
	"ghosteel",
	"moonfish",
	"kingkahawai",
	"bertha"
];
/** The clue noticeboard on the wharf. */
var LEGEND_CLUES = {
	goldie: "Old Goldie swims in the Harbour at sunrise and sunset. She can smell pilchards from a mile away.",
	ghosteel: "The Ghost Eel comes up the River Mouth at night, and it follows a glow lure. Foggy nights are best.",
	moonfish: "The Moonfish rises in the Deep at night. They say it only takes squid strips.",
	kingkahawai: "King Kahawai chases shiny spinners at the River Mouth in the morning and evening.",
	bertha: "Big Bertha hides in the Shipwreck. Drop squid strips down to her any time, and hold on tight!"
};
var NOTES = [
	{
		id: "tidemap",
		kind: "tidemap",
		text: "A tide map! It shows secret rock pools round the point. The Rock Pools are open."
	},
	{
		id: "map1",
		kind: "map",
		text: "Map piece 1 of 4: a dotted line starts at the wharf."
	},
	{
		id: "map2",
		kind: "map",
		text: "Map piece 2 of 4: the line goes past the big rock shaped like a whale."
	},
	{
		id: "map3",
		kind: "map",
		text: "Map piece 3 of 4: \"Ten steps from the old pōhutukawa...\""
	},
	{
		id: "map4",
		kind: "map",
		text: "Map piece 4 of 4: X marks the spot! Go fishing to find the treasure."
	},
	{
		id: "j1",
		kind: "joke",
		text: "What do you call a fish with no eyes?",
		answer: "A fsh!"
	},
	{
		id: "j2",
		kind: "joke",
		text: "Why are fish so smart?",
		answer: "Because they live in schools."
	},
	{
		id: "j3",
		kind: "joke",
		text: "What did the sea say to the beach?",
		answer: "Nothing, it just waved."
	},
	{
		id: "j4",
		kind: "joke",
		text: "Why did the crab never share?",
		answer: "Because it was shellfish."
	},
	{
		id: "j5",
		kind: "joke",
		text: "What do sea monsters eat for lunch?",
		answer: "Fish and ships."
	},
	{
		id: "j6",
		kind: "joke",
		text: "Which fish only swims at night?",
		answer: "A starfish."
	},
	{
		id: "j7",
		kind: "joke",
		text: "How does an octopus go into battle?",
		answer: "Well armed."
	},
	{
		id: "r1",
		kind: "riddle",
		text: "I have 8 arms and 3 hearts. What am I?",
		answer: "An octopus."
	},
	{
		id: "r2",
		kind: "riddle",
		text: "I carry my house on my back, and I move when I grow. What am I?",
		answer: "A hermit crab."
	},
	{
		id: "r3",
		kind: "riddle",
		text: "I come in twice a day and go out twice a day. What am I?",
		answer: "The tide."
	},
	{
		id: "r4",
		kind: "riddle",
		text: "I have a mouth but never eat, a bed but never sleep. What am I?",
		answer: "A river."
	},
	{
		id: "r5",
		kind: "riddle",
		text: "If 6 crabs each have 10 legs, how many legs is that?",
		answer: "60 legs."
	},
	{
		id: "r6",
		kind: "riddle",
		text: "A starfish has 5 arms. How many arms do 7 starfish have?",
		answer: "35 arms."
	},
	{
		id: "f1",
		kind: "fact",
		text: "The ocean covers about 71 out of every 100 parts of the Earth."
	},
	{
		id: "f2",
		kind: "fact",
		text: "Aotearoa has over 15,000 km of coastline."
	},
	{
		id: "f3",
		kind: "fact",
		text: "Some fish make sounds: they grunt, click and croak."
	},
	{
		id: "f4",
		kind: "fact",
		text: "Most of the oxygen we breathe comes from tiny plants in the sea."
	},
	{
		id: "f5",
		kind: "fact",
		text: "The deepest part of the ocean is about 11 km down."
	},
	{
		id: "f6",
		kind: "fact",
		text: "Hector’s dolphins live only in Aotearoa, and they are one of the smallest dolphins."
	}
];
var SETS = [
	{
		id: "wharf",
		name: "Wharf set",
		ids: [
			"sprat",
			"spotty",
			"mullet",
			"parore",
			"mackerel",
			"piper",
			"squid",
			"kahawai"
		],
		coins: 100
	},
	{
		id: "reef",
		name: "Reef set",
		ids: [
			"moki",
			"wrasse",
			"butterfish",
			"bluecod",
			"maomao",
			"leatherjacket",
			"porae",
			"goatfish"
		],
		coins: 150
	},
	{
		id: "river",
		name: "River set",
		ids: [
			"yellowbelly",
			"longfin",
			"elephantfish",
			"stingray",
			"piper"
		],
		coins: 150
	},
	{
		id: "deep",
		name: "Deep sea set",
		ids: [
			"hapuku",
			"bluenose",
			"albacore",
			"ling",
			"gemfish",
			"ribbonfish",
			"sunfish",
			"frostfish",
			"roughy"
		],
		coins: 300
	},
	{
		id: "pool",
		name: "Rock pool set",
		ids: FISH_IDS.filter((id) => isPoolCatch(id) && !FISH[id].season),
		coins: 200
	},
	{
		id: "sharks",
		name: "Sharks and rays set",
		ids: [
			"rig",
			"schoolshark",
			"elephantfish",
			"stingray",
			"eagleray",
			"mako"
		],
		coins: 250
	},
	{
		id: "junk",
		name: "Junk set",
		ids: FISH_IDS.filter((id) => kindOf(id) === "junk"),
		coins: 100
	},
	{
		id: "shinies",
		name: "Shinies set",
		ids: [],
		shinies: 5,
		coins: 300
	}
];
function setDone(set, log, shinies) {
	if (set.shinies) return shinies >= set.shinies;
	return set.ids.every((id) => log[id] !== void 0);
}
var MOANA_REWARD = {
	coins: 50,
	pearls: 1
};
var MOANA_ASKS = [
	{
		id: "fish5",
		text: "Catch 5 fish for my fish and chips shop.",
		n: 5,
		kind: "fish"
	},
	{
		id: "snapper",
		text: "I need a snapper for my nephew’s birthday.",
		n: 1,
		fish: "snapper"
	},
	{
		id: "kahawai",
		text: "Bring me 2 kahawai for the smoker.",
		n: 2,
		fish: "kahawai"
	},
	{
		id: "trash2",
		text: "Help me clean the bay: pick up 2 bits of rubbish.",
		n: 2,
		kind: "trash"
	},
	{
		id: "rocks3",
		text: "Catch 3 things at the Rocks.",
		n: 3,
		spot: "rocks"
	},
	{
		id: "beach3",
		text: "Catch 3 things at the Beach.",
		n: 3,
		spot: "beach"
	},
	{
		id: "big",
		text: "Land a fish of 2 kg or more.",
		n: 1,
		kind: "fish",
		grams: 2e3
	},
	{
		id: "junk",
		text: "My grandson lost a toy. Fish up any bit of junk!",
		n: 1,
		kind: "junk"
	},
	{
		id: "crabs",
		text: "Find me 2 crabs in the Rock Pools.",
		n: 2,
		kind: "crab",
		needs: "pools"
	},
	{
		id: "critters",
		text: "Show me 3 rock pool critters.",
		n: 3,
		kind: "critter",
		needs: "pools"
	},
	{
		id: "river",
		text: "Catch 2 things at the River Mouth.",
		n: 2,
		spot: "river",
		needs: "river"
	},
	{
		id: "harbour",
		text: "Catch 3 fish in the Harbour.",
		n: 3,
		spot: "harbour",
		needs: "harbour"
	},
	{
		id: "deep",
		text: "Bring me a fish from the Deep.",
		n: 1,
		spot: "deep",
		needs: "deep"
	},
	{
		id: "night",
		text: "Catch 2 fish at night.",
		n: 2,
		kind: "fish",
		time: "night",
		needs: "night"
	}
];
/** How fast each crab runs (1 slow to 5 quick). */
var CRAB_SPEED = {
	hermit: 1,
	paddlecrab: 5,
	purplecrab: 4,
	hairycrab: 2,
	halfcrab: 3,
	spidercrab: 2,
	mudcrab: 3,
	redcrab: 4,
	pumpkincrab: 3
};
/** Coins for 1st to 4th; only the day's first RACES_A_DAY races pay. */
var RACE_COINS = [
	30,
	15,
	8,
	4
];
var RACE_RIVALS = [
	"Pinchy",
	"Sideways Sam",
	"Captain Claws"
];
var CHEST_REWARD = {
	coins: 250,
	pearls: 2
};
//#endregion
//#region shared/reel/bites.ts
/**
* What bites, how big, and the plan of a whole trip. Ported from Tidewater's Bites.js (MIT, see TIDEWATER-LICENSE.md): the same
* weighted pick (water match x rarity x time of day) and the same small-skewed weights, with plain numbers instead of its smooth
* curves and `Math.pow`, so the server and every browser plan the same trip from the trip's seed.
*
* Exports (keep stable): Bite, TripExtra, pickFish(spot, time, rng, extra?), rollGrams(id, rng), planTrip(seed, spot, time, casts,
* firstTrip, extra?), chances(spot, time, extra?).
*
* The extras (docs/plans/reel-expansion/PLAN.md): the bait (legends only bite on theirs), the day's weather, the season, the tide
* (high water: bigger fish at the Wharf and Beach), the class's Clean Bay boost (rare ones twice as likely) and a forced first
* catch (the tide map bottle, the treasure chest). Special looks come from a second generator, so the fish and sizes of a seed are
* the same as before the extras.
*/
/** How likely each kind of fish is to bite here and now (before they are added up to 1). */
function weights(spot, time, extra = {}) {
	const water = spotById(spot)?.habitat;
	const ti = timeIndex(time);
	const bait = extra.bait ?? "plain";
	const weather = extra.weather ?? (extra.day ? weatherFor(extra.day, time) : "sun");
	const season = extra.day ? seasonOn(extra.day) : null;
	return FISH_IDS.map((id) => {
		const f = FISH[id];
		if (f.forced) return 0;
		if (f.season && f.season !== season) return 0;
		let hw = 0;
		if (water) for (const k of Object.keys(f.habitat)) hw += (f.habitat[k] ?? 0) * water[k];
		if (hw <= 0) return 0;
		const rare = extra.boost && (f.rarity < .3 || kindOf(id) === "legend") ? 2 : 1;
		return hw * f.rarity * ACTIVITY[f.time][ti] * baitLikes(bait, id) * weatherLikes(weather, id) * rare;
	});
}
/** The fish finder's list: each kind of fish biting here and now with its share (adding up to 1), biggest first. */
function chances(spot, time, extra = {}) {
	const w = weights(spot, time, extra);
	let total = 0;
	for (const x of w) total += x;
	if (total <= 0) return [];
	return FISH_IDS.map((fish, i) => ({
		fish,
		share: w[i] / total
	})).filter((c) => c.share > 0).sort((a, b) => b.share - a.share);
}
//#endregion
//#region shared/reel/gear.ts
var GEAR = {
	line: {
		id: "line",
		name: "Fishing line",
		what: "Stronger line holds bigger fish.",
		levels: [
			{
				cost: 0,
				label: "5 kg line",
				lineKg: 5
			},
			{
				cost: 60,
				label: "10 kg line",
				lineKg: 10
			},
			{
				cost: 200,
				label: "20 kg line",
				lineKg: 20
			},
			{
				cost: 500,
				label: "40 kg line",
				lineKg: 40
			}
		]
	},
	reel: {
		id: "reel",
		name: "Reel",
		what: "A faster reel winds the fish in sooner.",
		levels: [
			{
				cost: 0,
				label: "Old reel",
				reelSpeed: 1.1
			},
			{
				cost: 90,
				label: "Smooth reel",
				reelSpeed: 1.6
			},
			{
				cost: 320,
				label: "Fast reel",
				reelSpeed: 2.2
			}
		]
	},
	rod: {
		id: "rod",
		name: "Rod",
		what: "A better rod makes the green band wider.",
		levels: [
			{
				cost: 0,
				label: "Hand-me-down rod",
				band: [.3, .85]
			},
			{
				cost: 80,
				label: "Fibreglass rod",
				band: [.25, .88]
			},
			{
				cost: 280,
				label: "Carbon rod",
				band: [.2, .92]
			}
		]
	},
	bait: {
		id: "bait",
		name: "Bait box",
		what: "A bigger bait box means more casts on each trip.",
		levels: [
			{
				cost: 0,
				label: "6 casts",
				casts: 6
			},
			{
				cost: 120,
				label: "8 casts",
				casts: 8
			},
			{
				cost: 400,
				label: "10 casts",
				casts: 10
			}
		]
	},
	boat: {
		id: "boat",
		name: "Boat",
		what: "The dinghy opens the Harbour. The launch opens the Deep.",
		levels: [
			{
				cost: 0,
				label: "No boat"
			},
			{
				cost: 250,
				label: "Dinghy"
			},
			{
				cost: 800,
				label: "Launch"
			}
		]
	},
	lantern: {
		id: "lantern",
		name: "Lantern",
		what: "Fish at night, when the conger eels come out.",
		levels: [{
			cost: 0,
			label: "No lantern"
		}, {
			cost: 150,
			label: "Lantern"
		}]
	},
	finder: {
		id: "finder",
		name: "Fish finder",
		what: "Shows which fish are biting right here.",
		levels: [{
			cost: 0,
			label: "No fish finder"
		}, {
			cost: 200,
			label: "Fish finder"
		}]
	},
	squid: {
		id: "squid",
		name: "Squid strips",
		shelf: "bait",
		what: "Big fish love it. Pick it before a trip.",
		levels: [{
			cost: 0,
			label: "No squid strips"
		}, {
			cost: 80,
			label: "Squid strips"
		}]
	},
	pilchard: {
		id: "pilchard",
		name: "Pilchards",
		shelf: "bait",
		what: "Sharks and kingfish smell them a long way off.",
		levels: [{
			cost: 0,
			label: "No pilchards"
		}, {
			cost: 120,
			label: "Pilchards"
		}]
	},
	spinner: {
		id: "spinner",
		name: "Shiny spinner",
		shelf: "bait",
		what: "Fast fish chase a spinning lure.",
		levels: [{
			cost: 0,
			label: "No spinner"
		}, {
			cost: 150,
			label: "Shiny spinner"
		}]
	},
	glow: {
		id: "glow",
		name: "Glow lure",
		shelf: "bait",
		what: "Glows in the dark for night fish and squid.",
		levels: [{
			cost: 0,
			label: "No glow lure"
		}, {
			cost: 200,
			label: "Glow lure"
		}]
	},
	bread: {
		id: "bread",
		name: "Bread",
		shelf: "bait",
		what: "Small fish love it, and you snag less junk.",
		levels: [{
			cost: 0,
			label: "No bread"
		}, {
			cost: 40,
			label: "Bread"
		}]
	},
	boots: {
		id: "boots",
		name: "Reef boots and net",
		shelf: "pools",
		what: "Walk out over the rocks at low tide: opens the Rock Pools.",
		levels: [{
			cost: 0,
			label: "No reef boots"
		}, {
			cost: 300,
			label: "Reef boots and net"
		}]
	},
	pot: {
		id: "pot",
		name: "Crab pot",
		shelf: "pools",
		what: "Drop it in on a Rock Pools trip and pull it up the next day full of crabs.",
		levels: [{
			cost: 0,
			label: "No crab pot"
		}, {
			cost: 250,
			label: "Crab pot"
		}]
	},
	decoWeed: {
		id: "decoWeed",
		name: "Kelp",
		shelf: "tank",
		what: "Waving kelp for your aquarium.",
		levels: [{
			cost: 0,
			label: "No kelp"
		}, {
			cost: 60,
			label: "Kelp"
		}]
	},
	decoShells: {
		id: "decoShells",
		name: "Shell pile",
		shelf: "tank",
		what: "Pretty shells for the aquarium floor.",
		levels: [{
			cost: 0,
			label: "No shells"
		}, {
			cost: 80,
			label: "Shell pile"
		}]
	},
	decoCastle: {
		id: "decoCastle",
		name: "Sand castle",
		shelf: "tank",
		what: "A castle for your fish to swim through.",
		levels: [{
			cost: 0,
			label: "No castle"
		}, {
			cost: 120,
			label: "Sand castle"
		}]
	},
	decoChest: {
		id: "decoChest",
		name: "Bubbling chest",
		shelf: "tank",
		what: "A little treasure chest that blows bubbles.",
		levels: [{
			cost: 0,
			label: "No chest"
		}, {
			cost: 150,
			label: "Bubbling chest"
		}]
	},
	decoDiver: {
		id: "decoDiver",
		name: "Diver",
		shelf: "tank",
		what: "A tiny diver in an old brass helmet.",
		levels: [{
			cost: 0,
			label: "No diver"
		}, {
			cost: 200,
			label: "Diver"
		}]
	},
	decoPearl: {
		id: "decoPearl",
		name: "Giant pearl shell",
		shelf: "tank",
		what: "A shining clam with a pearl inside.",
		levels: [{
			cost: 0,
			label: "No pearl shell"
		}, {
			cost: 0,
			pearls: 3,
			label: "Giant pearl shell"
		}]
	},
	lookRed: {
		id: "lookRed",
		name: "Red paint",
		shelf: "look",
		what: "Paint your boat bright red.",
		levels: [{
			cost: 0,
			label: "No red paint"
		}, {
			cost: 100,
			label: "Red paint"
		}]
	},
	lookStripes: {
		id: "lookStripes",
		name: "Racing stripes",
		shelf: "look",
		what: "Blue and white racing stripes.",
		levels: [{
			cost: 0,
			label: "No stripes"
		}, {
			cost: 150,
			label: "Racing stripes"
		}]
	},
	lookShark: {
		id: "lookShark",
		name: "Shark teeth",
		shelf: "look",
		what: "Scary shark teeth on the front.",
		levels: [{
			cost: 0,
			label: "No shark teeth"
		}, {
			cost: 0,
			pearls: 3,
			label: "Shark teeth"
		}]
	},
	lookRainbow: {
		id: "lookRainbow",
		name: "Rainbow paint",
		shelf: "look",
		what: "Every colour at once.",
		levels: [{
			cost: 0,
			label: "No rainbow paint"
		}, {
			cost: 0,
			pearls: 5,
			label: "Rainbow paint"
		}]
	},
	lookGold: {
		id: "lookGold",
		name: "Gold paint",
		shelf: "look",
		what: "Shining gold, fit for a legend.",
		levels: [{
			cost: 0,
			label: "No gold paint"
		}, {
			cost: 0,
			pearls: 8,
			label: "Gold paint"
		}]
	}
};
var GEAR_IDS = Object.keys(GEAR);
var gearById = (id) => typeof id === "string" && Object.prototype.hasOwnProperty.call(GEAR, id) ? GEAR[id] : void 0;
/** The next level of an item (its index, price and label), or null when you have the best. */
function nextLevel(g, item) {
	const levels = GEAR[item].levels;
	const i = (g[item] | 0) + 1;
	return i < levels.length ? {
		index: i,
		...levels[i]
	} : null;
}
/** The price of the next level, or null when you have the best. */
function priceOf(g, item) {
	return nextLevel(g, item)?.cost ?? null;
}
/** The pearls the next level also costs (0 when none). */
function pearlsOf(g, item) {
	return nextLevel(g, item)?.pearls ?? 0;
}
var shelfOf = (id) => GEAR[id].shelf ?? "tackle";
var LOOK_IDS = GEAR_IDS.filter((id) => shelfOf(id) === "look");
var DECO_IDS = GEAR_IDS.filter((id) => shelfOf(id) === "tank");
/** Kinds of fish in the fish log. */
var speciesCount = (p) => FISH_IDS.filter((id) => p.log[id] !== void 0).length;
function spotOpen(p, spot) {
	const s = spotById(spot);
	if (!s) return false;
	if (s.needs === null) return true;
	if (s.needs === "firstTrip") return p.trips >= 1;
	if (s.needs === "dinghy") return p.gear.boat >= 1;
	if (s.needs === "pools") return poolsKey(p) !== "";
	return p.gear.boat >= 2;
}
/** How the Rock Pools are open for this pupil ('' not yet): whichever came first. */
function poolsKey(p) {
	if (p.pools) return p.pools;
	if (p.notes.includes("tidemap")) return "bottle";
	if (p.gear.boots > 0) return "boots";
	if (speciesCount(p) >= 10) return "log";
	return "";
}
function timeOpen(p, time) {
	return TIMES.includes(time) && (time !== "night" || p.gear.lantern > 0);
}
//#endregion
//#region src/games/reel/art/paint/boat-lookGold.webp?url
var boat_lookGold_default = new URL("boat-lookGold-kTeekRHb.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/boat-lookRainbow.webp?url
var boat_lookRainbow_default = new URL("boat-lookRainbow-BhcBxlQB.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/boat-lookRed.webp?url
var boat_lookRed_default = new URL("boat-lookRed-D0LeGOIc.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/boat-lookShark.webp?url
var boat_lookShark_default = new URL("boat-lookShark-z76rKoDQ.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/boat-lookStripes.webp?url
var boat_lookStripes_default = new URL("boat-lookStripes-DAQ27MIs.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/boat.webp?url
var boat_default = new URL("boat-DlaMRPAs.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/crown.webp?url
var crown_default = new URL("crown-D82ZmX4O.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/decoCastle.webp?url
var decoCastle_default = new URL("decoCastle-sEAuHRBd.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/decoChest.webp?url
var decoChest_default = new URL("decoChest-mTiG5HwV.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/decoDiver.webp?url
var decoDiver_default = new URL("decoDiver-fkUbfNM7.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/decoPearl.webp?url
var decoPearl_default = new URL("decoPearl-IO2u9UWZ.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/decoShells.webp?url
var decoShells_default = new URL("decoShells-PDUZVST1.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/decoWeed.webp?url
var decoWeed_default = new URL("decoWeed-qzhGmfI3.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/dock-bay-800.webp?url
var dock_bay_800_default = new URL("dock-bay-800-e06sUPDW.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/dock-bay.webp?url
var dock_bay_default = new URL("dock-bay-V7XVAoRY.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-albacore.webp?url
var fish_albacore_default = new URL("fish-albacore-BAScQoBU.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-anemone.webp?url
var fish_anemone_default = new URL("fish-anemone-D0Ghx-BS.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-babyoctopus.webp?url
var fish_babyoctopus_default = new URL("fish-babyoctopus-BH_dQ0Kh.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-bertha.webp?url
var fish_bertha_default = new URL("fish-bertha-2p4V8A72.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-bluecod.webp?url
var fish_bluecod_default = new URL("fish-bluecod-DbXkpDgz.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-bluenose.webp?url
var fish_bluenose_default = new URL("fish-bluenose-p1KPJum-.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-bottle.webp?url
var fish_bottle_default = new URL("fish-bottle-fDNA51Hk.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-butterfish.webp?url
var fish_butterfish_default = new URL("fish-butterfish-DtkA_mjU.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-can.webp?url
var fish_can_default = new URL("fish-can-CvzTCalB.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-catseye.webp?url
var fish_catseye_default = new URL("fish-catseye-CMz7Hysw.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-chest.webp?url
var fish_chest_default = new URL("fish-chest-Br9zjGDZ.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-chippacket.webp?url
var fish_chippacket_default = new URL("fish-chippacket-C06gKm0E.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-conger.webp?url
var fish_conger_default = new URL("fish-conger-CzqJ3WcQ.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-cushionstar.webp?url
var fish_cushionstar_default = new URL("fish-cushionstar-DMh5xmq6.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-duck.webp?url
var fish_duck_default = new URL("fish-duck-CeHIuMqu.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-eagleray.webp?url
var fish_eagleray_default = new URL("fish-eagleray-BDQh87sl.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-elephantfish.webp?url
var fish_elephantfish_default = new URL("fish-elephantfish-rXkErfuw.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-flounder-golden.webp?url
var fish_flounder_golden_default = new URL("fish-flounder-golden-BLWIMahU.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-flounder.webp?url
var fish_flounder_default = new URL("fish-flounder-BqRk1o4z.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-frostfish.webp?url
var fish_frostfish_default = new URL("fish-frostfish-DWcKOlC5.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-gemfish.webp?url
var fish_gemfish_default = new URL("fish-gemfish-C9yihpmJ.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-ghosteel.webp?url
var fish_ghosteel_default = new URL("fish-ghosteel-DLGj1YOU.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-goatfish.webp?url
var fish_goatfish_default = new URL("fish-goatfish-JC_iTSEW.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-goldie.webp?url
var fish_goldie_default = new URL("fish-goldie-CIXdzGjT.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-gumboot.webp?url
var fish_gumboot_default = new URL("fish-gumboot-Cyee_wKG.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-gurnard.webp?url
var fish_gurnard_default = new URL("fish-gurnard-Bahyqk07.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-hairycrab.webp?url
var fish_hairycrab_default = new URL("fish-hairycrab-BznH_YB2.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-halfcrab.webp?url
var fish_halfcrab_default = new URL("fish-halfcrab-Oapr-gYx.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-hapuku.webp?url
var fish_hapuku_default = new URL("fish-hapuku-DJ2_RW2o.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-hermit-golden.webp?url
var fish_hermit_golden_default = new URL("fish-hermit-golden-CDILEBJ4.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-hermit-spotty.webp?url
var fish_hermit_spotty_default = new URL("fish-hermit-spotty-DptL2cpP.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-hermit-teacup.webp?url
var fish_hermit_teacup_default = new URL("fish-hermit-teacup-DejqaLb5.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-hermit.webp?url
var fish_hermit_default = new URL("fish-hermit-DibxINS9.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-jandal.webp?url
var fish_jandal_default = new URL("fish-jandal-CImrIwvT.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-johndory.webp?url
var fish_johndory_default = new URL("fish-johndory-CVnxfBBj.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-kahawai-black.webp?url
var fish_kahawai_black_default = new URL("fish-kahawai-black-VUQ5kTJK.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-kahawai.webp?url
var fish_kahawai_default = new URL("fish-kahawai-DrMnmg6M.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-kina.webp?url
var fish_kina_default = new URL("fish-kina-BQr-bTo7.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-kingfish.webp?url
var fish_kingfish_default = new URL("fish-kingfish-D6mA1gmM.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-kingkahawai.webp?url
var fish_kingkahawai_default = new URL("fish-kingkahawai-DCWxlIQ9.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-leatherjacket.webp?url
var fish_leatherjacket_default = new URL("fish-leatherjacket-CpjJ5M0H.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-ling.webp?url
var fish_ling_default = new URL("fish-ling-Cd8V6G0d.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-longfin.webp?url
var fish_longfin_default = new URL("fish-longfin-D1P4eshq.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-mackerel.webp?url
var fish_mackerel_default = new URL("fish-mackerel-0rmGwIAL.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-mako.webp?url
var fish_mako_default = new URL("fish-mako-Gif9bct6.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-maomao.webp?url
var fish_maomao_default = new URL("fish-maomao-CYDYVo6Q.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-mermaid.webp?url
var fish_mermaid_default = new URL("fish-mermaid-8fJ1qTP9.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-moki.webp?url
var fish_moki_default = new URL("fish-moki-BRhwoBHh.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-moonfish.webp?url
var fish_moonfish_default = new URL("fish-moonfish-Gcjh_M6i.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-moray.webp?url
var fish_moray_default = new URL("fish-moray-CU_rWL-w.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-mudcrab.webp?url
var fish_mudcrab_default = new URL("fish-mudcrab-955fHE4R.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-mullet.webp?url
var fish_mullet_default = new URL("fish-mullet-xS9d8JLE.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-octopus.webp?url
var fish_octopus_default = new URL("fish-octopus-TwE0YYDG.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-oldnet.webp?url
var fish_oldnet_default = new URL("fish-oldnet-Du4PK7WI.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-paddlecrab.webp?url
var fish_paddlecrab_default = new URL("fish-paddlecrab-BP-S54kZ.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-parore.webp?url
var fish_parore_default = new URL("fish-parore-mesU2tVg.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-paua.webp?url
var fish_paua_default = new URL("fish-paua-Cq8BaOsg.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-piper.webp?url
var fish_piper_default = new URL("fish-piper-Dd8ywTz4.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-piratehat.webp?url
var fish_piratehat_default = new URL("fish-piratehat-qD8qqGwO.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-plasticbottle.webp?url
var fish_plasticbottle_default = new URL("fish-plasticbottle-D4sm6qYf.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-porae.webp?url
var fish_porae_default = new URL("fish-porae-a7tykmcc.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-porcupine.webp?url
var fish_porcupine_default = new URL("fish-porcupine-B7luVPHo.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-pumpkincrab.webp?url
var fish_pumpkincrab_default = new URL("fish-pumpkincrab-B9sUDDA5.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-purplecrab.webp?url
var fish_purplecrab_default = new URL("fish-purplecrab-12ZXZCG8.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-redcrab.webp?url
var fish_redcrab_default = new URL("fish-redcrab-C-E8IFux.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-ribbonfish.webp?url
var fish_ribbonfish_default = new URL("fish-ribbonfish-DaJiBxMx.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-rig.webp?url
var fish_rig_default = new URL("fish-rig-FcBjl8m8.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-roughy.webp?url
var fish_roughy_default = new URL("fish-roughy-DxcLP_1j.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-schoolshark.webp?url
var fish_schoolshark_default = new URL("fish-schoolshark-CTYp_xb3.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-seahorse.webp?url
var fish_seahorse_default = new URL("fish-seahorse-BMWAts0J.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-seaperch.webp?url
var fish_seaperch_default = new URL("fish-seaperch-D0Dq_79Y.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-seaslug.webp?url
var fish_seaslug_default = new URL("fish-seaslug-CRb4Ny9H.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-snapper-blue.webp?url
var fish_snapper_blue_default = new URL("fish-snapper-blue-CkL1qmi1.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-snapper.webp?url
var fish_snapper_default = new URL("fish-snapper-C8keu8-N.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-spidercrab.webp?url
var fish_spidercrab_default = new URL("fish-spidercrab-DhdOXOep.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-spotty.webp?url
var fish_spotty_default = new URL("fish-spotty-BQZn1W05.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-sprat.webp?url
var fish_sprat_default = new URL("fish-sprat-CJjws2Ns.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-squid.webp?url
var fish_squid_default = new URL("fish-squid-Dw9VumUc.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-starfish.webp?url
var fish_starfish_default = new URL("fish-starfish-BVug941c.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-stingray.webp?url
var fish_stingray_default = new URL("fish-stingray-5tc-cvZc.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-sunfish.webp?url
var fish_sunfish_default = new URL("fish-sunfish-CiuKy5Nm.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-tarakihi.webp?url
var fish_tarakihi_default = new URL("fish-tarakihi-D09kHUxe.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-teapot.webp?url
var fish_teapot_default = new URL("fish-teapot-D0BWlvwQ.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-teddy.webp?url
var fish_teddy_default = new URL("fish-teddy-DJqYppMt.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-toyboat.webp?url
var fish_toyboat_default = new URL("fish-toyboat-DsTDql4a.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-trevally.webp?url
var fish_trevally_default = new URL("fish-trevally-B9b6bRNn.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-tyre.webp?url
var fish_tyre_default = new URL("fish-tyre-8EW_fGAq.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-undies.webp?url
var fish_undies_default = new URL("fish-undies-DZ-K1y3p.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-wrasse.webp?url
var fish_wrasse_default = new URL("fish-wrasse-CfGTZMxj.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/fish-yellowbelly.webp?url
var fish_yellowbelly_default = new URL("fish-yellowbelly-DiQePT_p.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/float.webp?url
var float_default = new URL("float-QyxTJbeb.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/gull-fly.webp?url
var gull_fly_default = new URL("gull-fly-9cOVsqlk.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/gus.webp?url
var gus_default = new URL("gus-CHvOPpWf.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/moana.webp?url
var moana_default = new URL("moana-Dd0kT617.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/net.webp?url
var net_default = new URL("net-BfhjXp6I.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/note.webp?url
var note_default = new URL("note-BPhyxIGT.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/noticeboard.webp?url
var noticeboard_default = new URL("noticeboard-_SDhP6-2.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/pot.webp?url
var pot_default = new URL("pot-BjNPHk0t.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/race-track-800.webp?url
var race_track_800_default = new URL("race-track-800-BQOjTDby.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/race-track.webp?url
var race_track_default = new URL("race-track-DY1haUE_.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/rock.webp?url
var rock_default = new URL("rock-CSitVEQa.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/rod.webp?url
var rod_default = new URL("rod-BBJfR6Nj.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/santa-hat.webp?url
var santa_hat_default = new URL("santa-hat-CRg0gxVi.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/serpent.webp?url
var serpent_default = new URL("serpent-Dpi1gAtQ.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/shed-800.webp?url
var shed_800_default = new URL("shed-800-T_vXISwa.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/shed.webp?url
var shed_default = new URL("shed-CMb7mVO0.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-beach-800.webp?url
var spot_beach_800_default = new URL("spot-beach-800-Cv9X2YUW.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-beach.webp?url
var spot_beach_default = new URL("spot-beach-DuhVdiua.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-deep-800.webp?url
var spot_deep_800_default = new URL("spot-deep-800-DMwRFJwh.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-deep.webp?url
var spot_deep_default = new URL("spot-deep-DuqgeB0s.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-harbour-800.webp?url
var spot_harbour_800_default = new URL("spot-harbour-800-DnR4BFW6.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-harbour.webp?url
var spot_harbour_default = new URL("spot-harbour-BOg-G7Bz.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-pools-800.webp?url
var spot_pools_800_default = new URL("spot-pools-800-ON0pefyU.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-pools.webp?url
var spot_pools_default = new URL("spot-pools-CPHrfUCA.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-river-800.webp?url
var spot_river_800_default = new URL("spot-river-800-DuoemzOx.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-river.webp?url
var spot_river_default = new URL("spot-river-C7OXvWYX.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-rocks-800.webp?url
var spot_rocks_800_default = new URL("spot-rocks-800-D9RheFKg.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-rocks.webp?url
var spot_rocks_default = new URL("spot-rocks-deMUGPax.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-wharf-800.webp?url
var spot_wharf_800_default = new URL("spot-wharf-800-DVzmekTz.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-wharf.webp?url
var spot_wharf_default = new URL("spot-wharf-B3mhUYTM.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-wreck-800.webp?url
var spot_wreck_800_default = new URL("spot-wreck-800-D8GZ5_Mn.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/spot-wreck.webp?url
var spot_wreck_default = new URL("spot-wreck-CSOZe_Bv.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/stand-800.webp?url
var stand_800_default = new URL("stand-800-wpYUqoHU.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/stand.webp?url
var stand_default = new URL("stand-9Yi3RagV.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/tama.webp?url
var tama_default = new URL("tama-k0Rr9mpa.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/tank-800.webp?url
var tank_800_default = new URL("tank-800-CaUOQ90f.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art/paint/tank.webp?url
var tank_default = new URL("tank-BdMWfJT4.webp", import.meta.url).href;
//#endregion
//#region src/games/reel/art.ts
var FILES$1 = /* #__PURE__ */ Object.assign({
	"./art/paint/boat-lookGold.webp": boat_lookGold_default,
	"./art/paint/boat-lookRainbow.webp": boat_lookRainbow_default,
	"./art/paint/boat-lookRed.webp": boat_lookRed_default,
	"./art/paint/boat-lookShark.webp": boat_lookShark_default,
	"./art/paint/boat-lookStripes.webp": boat_lookStripes_default,
	"./art/paint/boat.webp": boat_default,
	"./art/paint/crown.webp": crown_default,
	"./art/paint/decoCastle.webp": decoCastle_default,
	"./art/paint/decoChest.webp": decoChest_default,
	"./art/paint/decoDiver.webp": decoDiver_default,
	"./art/paint/decoPearl.webp": decoPearl_default,
	"./art/paint/decoShells.webp": decoShells_default,
	"./art/paint/decoWeed.webp": decoWeed_default,
	"./art/paint/dock-bay-800.webp": dock_bay_800_default,
	"./art/paint/dock-bay.webp": dock_bay_default,
	"./art/paint/fish-albacore.webp": fish_albacore_default,
	"./art/paint/fish-anemone.webp": fish_anemone_default,
	"./art/paint/fish-babyoctopus.webp": fish_babyoctopus_default,
	"./art/paint/fish-bertha.webp": fish_bertha_default,
	"./art/paint/fish-bluecod.webp": fish_bluecod_default,
	"./art/paint/fish-bluenose.webp": fish_bluenose_default,
	"./art/paint/fish-bottle.webp": fish_bottle_default,
	"./art/paint/fish-butterfish.webp": fish_butterfish_default,
	"./art/paint/fish-can.webp": fish_can_default,
	"./art/paint/fish-catseye.webp": fish_catseye_default,
	"./art/paint/fish-chest.webp": fish_chest_default,
	"./art/paint/fish-chippacket.webp": fish_chippacket_default,
	"./art/paint/fish-conger.webp": fish_conger_default,
	"./art/paint/fish-cushionstar.webp": fish_cushionstar_default,
	"./art/paint/fish-duck.webp": fish_duck_default,
	"./art/paint/fish-eagleray.webp": fish_eagleray_default,
	"./art/paint/fish-elephantfish.webp": fish_elephantfish_default,
	"./art/paint/fish-flounder-golden.webp": fish_flounder_golden_default,
	"./art/paint/fish-flounder.webp": fish_flounder_default,
	"./art/paint/fish-frostfish.webp": fish_frostfish_default,
	"./art/paint/fish-gemfish.webp": fish_gemfish_default,
	"./art/paint/fish-ghosteel.webp": fish_ghosteel_default,
	"./art/paint/fish-goatfish.webp": fish_goatfish_default,
	"./art/paint/fish-goldie.webp": fish_goldie_default,
	"./art/paint/fish-gumboot.webp": fish_gumboot_default,
	"./art/paint/fish-gurnard.webp": fish_gurnard_default,
	"./art/paint/fish-hairycrab.webp": fish_hairycrab_default,
	"./art/paint/fish-halfcrab.webp": fish_halfcrab_default,
	"./art/paint/fish-hapuku.webp": fish_hapuku_default,
	"./art/paint/fish-hermit-golden.webp": fish_hermit_golden_default,
	"./art/paint/fish-hermit-spotty.webp": fish_hermit_spotty_default,
	"./art/paint/fish-hermit-teacup.webp": fish_hermit_teacup_default,
	"./art/paint/fish-hermit.webp": fish_hermit_default,
	"./art/paint/fish-jandal.webp": fish_jandal_default,
	"./art/paint/fish-johndory.webp": fish_johndory_default,
	"./art/paint/fish-kahawai-black.webp": fish_kahawai_black_default,
	"./art/paint/fish-kahawai.webp": fish_kahawai_default,
	"./art/paint/fish-kina.webp": fish_kina_default,
	"./art/paint/fish-kingfish.webp": fish_kingfish_default,
	"./art/paint/fish-kingkahawai.webp": fish_kingkahawai_default,
	"./art/paint/fish-leatherjacket.webp": fish_leatherjacket_default,
	"./art/paint/fish-ling.webp": fish_ling_default,
	"./art/paint/fish-longfin.webp": fish_longfin_default,
	"./art/paint/fish-mackerel.webp": fish_mackerel_default,
	"./art/paint/fish-mako.webp": fish_mako_default,
	"./art/paint/fish-maomao.webp": fish_maomao_default,
	"./art/paint/fish-mermaid.webp": fish_mermaid_default,
	"./art/paint/fish-moki.webp": fish_moki_default,
	"./art/paint/fish-moonfish.webp": fish_moonfish_default,
	"./art/paint/fish-moray.webp": fish_moray_default,
	"./art/paint/fish-mudcrab.webp": fish_mudcrab_default,
	"./art/paint/fish-mullet.webp": fish_mullet_default,
	"./art/paint/fish-octopus.webp": fish_octopus_default,
	"./art/paint/fish-oldnet.webp": fish_oldnet_default,
	"./art/paint/fish-paddlecrab.webp": fish_paddlecrab_default,
	"./art/paint/fish-parore.webp": fish_parore_default,
	"./art/paint/fish-paua.webp": fish_paua_default,
	"./art/paint/fish-piper.webp": fish_piper_default,
	"./art/paint/fish-piratehat.webp": fish_piratehat_default,
	"./art/paint/fish-plasticbottle.webp": fish_plasticbottle_default,
	"./art/paint/fish-porae.webp": fish_porae_default,
	"./art/paint/fish-porcupine.webp": fish_porcupine_default,
	"./art/paint/fish-pumpkincrab.webp": fish_pumpkincrab_default,
	"./art/paint/fish-purplecrab.webp": fish_purplecrab_default,
	"./art/paint/fish-redcrab.webp": fish_redcrab_default,
	"./art/paint/fish-ribbonfish.webp": fish_ribbonfish_default,
	"./art/paint/fish-rig.webp": fish_rig_default,
	"./art/paint/fish-roughy.webp": fish_roughy_default,
	"./art/paint/fish-schoolshark.webp": fish_schoolshark_default,
	"./art/paint/fish-seahorse.webp": fish_seahorse_default,
	"./art/paint/fish-seaperch.webp": fish_seaperch_default,
	"./art/paint/fish-seaslug.webp": fish_seaslug_default,
	"./art/paint/fish-snapper-blue.webp": fish_snapper_blue_default,
	"./art/paint/fish-snapper.webp": fish_snapper_default,
	"./art/paint/fish-spidercrab.webp": fish_spidercrab_default,
	"./art/paint/fish-spotty.webp": fish_spotty_default,
	"./art/paint/fish-sprat.webp": fish_sprat_default,
	"./art/paint/fish-squid.webp": fish_squid_default,
	"./art/paint/fish-starfish.webp": fish_starfish_default,
	"./art/paint/fish-stingray.webp": fish_stingray_default,
	"./art/paint/fish-sunfish.webp": fish_sunfish_default,
	"./art/paint/fish-tarakihi.webp": fish_tarakihi_default,
	"./art/paint/fish-teapot.webp": fish_teapot_default,
	"./art/paint/fish-teddy.webp": fish_teddy_default,
	"./art/paint/fish-toyboat.webp": fish_toyboat_default,
	"./art/paint/fish-trevally.webp": fish_trevally_default,
	"./art/paint/fish-tyre.webp": fish_tyre_default,
	"./art/paint/fish-undies.webp": fish_undies_default,
	"./art/paint/fish-wrasse.webp": fish_wrasse_default,
	"./art/paint/fish-yellowbelly.webp": fish_yellowbelly_default,
	"./art/paint/float.webp": float_default,
	"./art/paint/gull-fly.webp": gull_fly_default,
	"./art/paint/gus.webp": gus_default,
	"./art/paint/moana.webp": moana_default,
	"./art/paint/net.webp": net_default,
	"./art/paint/note.webp": note_default,
	"./art/paint/noticeboard.webp": noticeboard_default,
	"./art/paint/pot.webp": pot_default,
	"./art/paint/race-track-800.webp": race_track_800_default,
	"./art/paint/race-track.webp": race_track_default,
	"./art/paint/rock.webp": rock_default,
	"./art/paint/rod.webp": rod_default,
	"./art/paint/santa-hat.webp": santa_hat_default,
	"./art/paint/serpent.webp": serpent_default,
	"./art/paint/shed-800.webp": shed_800_default,
	"./art/paint/shed.webp": shed_default,
	"./art/paint/spot-beach-800.webp": spot_beach_800_default,
	"./art/paint/spot-beach.webp": spot_beach_default,
	"./art/paint/spot-deep-800.webp": spot_deep_800_default,
	"./art/paint/spot-deep.webp": spot_deep_default,
	"./art/paint/spot-harbour-800.webp": spot_harbour_800_default,
	"./art/paint/spot-harbour.webp": spot_harbour_default,
	"./art/paint/spot-pools-800.webp": spot_pools_800_default,
	"./art/paint/spot-pools.webp": spot_pools_default,
	"./art/paint/spot-river-800.webp": spot_river_800_default,
	"./art/paint/spot-river.webp": spot_river_default,
	"./art/paint/spot-rocks-800.webp": spot_rocks_800_default,
	"./art/paint/spot-rocks.webp": spot_rocks_default,
	"./art/paint/spot-wharf-800.webp": spot_wharf_800_default,
	"./art/paint/spot-wharf.webp": spot_wharf_default,
	"./art/paint/spot-wreck-800.webp": spot_wreck_800_default,
	"./art/paint/spot-wreck.webp": spot_wreck_default,
	"./art/paint/stand-800.webp": stand_800_default,
	"./art/paint/stand.webp": stand_default,
	"./art/paint/tama.webp": tama_default,
	"./art/paint/tank-800.webp": tank_800_default,
	"./art/paint/tank.webp": tank_default
});
var artUrl = (name) => FILES$1[`./art/paint/${name}.webp`];
var cache = /* @__PURE__ */ new Map();
/** A loaded picture ready to draw on a canvas, or null (not loaded yet, missing, or no DOM). Starts the download the first time. */
function picture(name) {
	if (typeof Image === "undefined") return null;
	let img = cache.get(name);
	if (img === void 0) {
		const url = artUrl(name);
		if (!url) {
			cache.set(name, null);
			return null;
		}
		img = new Image();
		img.decoding = "async";
		img.src = url;
		cache.set(name, img);
	}
	return img && img.complete && img.naturalWidth > 0 ? img : null;
}
/** Starts downloading pictures so they are ready when drawn. */
function preload(names) {
	for (const n of names) picture(n);
}
/** The fishing backdrop for a spot, as a picture name. */
var spotArt = (spot) => `spot-${spot}`;
var fishArt = (id) => `fish-${id}`;
//#endregion
//#region src/games/reel/BaitPicker.tsx
/** Picks the bait for the next trip: Pipi bait plus any baits and lures owned. The last pick is remembered on this device. */
var import_jsx_runtime = require_jsx_runtime();
var KEY = "reel-bait";
var ownedBaits = (gear) => BAIT_IDS.filter((b) => b === "plain" || gear[b] > 0);
function savedBait(gear) {
	try {
		const v = localStorage.getItem(KEY);
		const found = ownedBaits(gear).find((b) => b === v);
		if (found) return found;
	} catch {}
	return "plain";
}
function rememberBait(b) {
	try {
		localStorage.setItem(KEY, b);
	} catch {}
}
function BaitPicker({ gear, value, onPick, disabled }) {
	const list = ownedBaits(gear);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rb-baits",
		role: "group",
		"aria-label": "Bait for this trip",
		children: list.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "rb-bait",
			"aria-pressed": value === b,
			disabled,
			onClick: () => onPick(b),
			title: BAITS[b].what,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: BAITS[b].name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: BAITS[b].what })]
		}, b))
	});
}
//#endregion
//#region src/games/reel/drawKit.ts
/**
* Reel Bay's drawn stand-in pictures (docs/REEL-PLAN.md section 6): every fish, the float and a few small things, drawn in
* code until James's paintings arrive (art.ts). Fish face right (nose at +x) and are drawn about `len` pixels long.
*/
var LOOKS$1 = {
	sprat: {
		back: "#4f7fa6",
		belly: "#e8f3fa",
		fin: "#9ec2da",
		h: .12
	},
	spotty: {
		back: "#7fa07a",
		belly: "#e6efd2",
		fin: "#8fb08a",
		h: .17,
		spots: "#2e4a3a"
	},
	mullet: {
		back: "#6f8a8f",
		belly: "#eef2ee",
		fin: "#9db3b6",
		h: .15,
		stripe: "#4d6468"
	},
	kahawai: {
		back: "#2f6b8a",
		belly: "#e9f2f4",
		fin: "#2a5870",
		h: .16,
		spots: "#173a4c",
		tail: "#2a5870"
	},
	snapper: {
		back: "#e0707a",
		belly: "#fbe0dc",
		fin: "#d9565f",
		h: .24,
		spots: "#4aa6d8"
	},
	gurnard: {
		back: "#d9533f",
		belly: "#f8d4c4",
		fin: "#d9533f",
		h: .17,
		wings: "#2fa5a0"
	},
	flounder: {
		back: "#b8a070",
		belly: "#efe3c4",
		fin: "#a08a5a",
		h: .34,
		kind: "flat",
		spots: "#6a5a3a"
	},
	trevally: {
		back: "#4c86a8",
		belly: "#f0f4f2",
		fin: "#e8c43a",
		h: .21,
		stripe: "#e8c43a",
		tail: "#e8c43a"
	},
	kingfish: {
		back: "#2f6890",
		belly: "#f2f5f2",
		fin: "#e6c53a",
		h: .17,
		stripe: "#e6c53a",
		tail: "#e6c53a"
	},
	bluecod: {
		back: "#5f86a6",
		belly: "#d5dfe2",
		fin: "#4d7494",
		h: .22,
		spots: "#2f4f6a"
	},
	parore: {
		back: "#4a4a3e",
		belly: "#8c8c78",
		fin: "#35352c",
		h: .3
	},
	moki: {
		back: "#d8745a",
		belly: "#f6dcc8",
		fin: "#c45a44",
		h: .22,
		bars: "#6a2a24"
	},
	wrasse: {
		back: "#e08a38",
		belly: "#f6dcae",
		fin: "#4aa0c8",
		h: .19,
		bars: "#7a4a1e"
	},
	butterfish: {
		back: "#4b5f3a",
		belly: "#9aaa6a",
		fin: "#3a4a2c",
		h: .13,
		spots: "#2a3a20"
	},
	johndory: {
		back: "#c4b24a",
		belly: "#f2e9a8",
		fin: "#9aa23a",
		h: .34,
		spots: "#2a2a22"
	},
	tarakihi: {
		back: "#9aaeb8",
		belly: "#f4f6f4",
		fin: "#e6b84a",
		h: .21,
		stripe: "#3a4a54"
	},
	hapuku: {
		back: "#7a7062",
		belly: "#c4baa8",
		fin: "#5f574c",
		h: .2
	},
	bluenose: {
		back: "#4f7a96",
		belly: "#c8d6dc",
		fin: "#3f6580",
		h: .21
	},
	conger: {
		back: "#54596a",
		belly: "#b5b8c2",
		fin: "#454a5a",
		h: .065,
		kind: "eel"
	},
	octopus: {
		back: "#c4524a",
		belly: "#e0867a",
		fin: "#c4524a",
		h: .3,
		kind: "octo",
		spots: "#f4c4b4"
	},
	albacore: {
		back: "#27508c",
		belly: "#e2ecf2",
		fin: "#e0c43a",
		h: .17,
		wings: "#3a6ab0",
		stripe: "#7ab0e0"
	},
	gumboot: {
		back: "#2f6a3a",
		belly: "#1d4326",
		fin: "#1d4326",
		h: .3,
		kind: "boot"
	}
};
var LOOK_DEFAULT = LOOKS$1.kahawai;
function bodyPath(ctx, len, h) {
	const L = len / 2;
	const H = h * len;
	ctx.beginPath();
	ctx.moveTo(L, 0);
	ctx.bezierCurveTo(L * .7, -H * 1.05, -L * .3, -H * 1.2, -L * .82, -H * .18);
	ctx.lineTo(-L * .82, H * .18);
	ctx.bezierCurveTo(-L * .3, H * 1.2, L * .7, H * 1.05, L, 0);
	ctx.closePath();
}
/** One fish, centred on (x, y), nose to the right. `wag` is the tail's swing (-1..1). */
function drawFish(ctx, id, x, y, len, o = {}) {
	const look = LOOKS$1[id] ?? LOOK_DEFAULT;
	const sil = o.silhouette;
	const col = (c) => sil ?? c;
	ctx.save();
	ctx.translate(x, y);
	if (o.rot) ctx.rotate(o.rot);
	if (o.flip) ctx.scale(-1, 1);
	ctx.globalAlpha = o.alpha ?? 1;
	ctx.lineJoin = "round";
	ctx.lineCap = "round";
	const wag = o.wag ?? 0;
	const L = len / 2;
	const H = look.h * len;
	const line = sil ? sil : "rgba(20,40,60,0.55)";
	const lw = Math.max(1, len / 60);
	if (look.kind === "boot") {
		const k = len / 100;
		ctx.fillStyle = col("#2f6a3a");
		ctx.strokeStyle = line;
		ctx.lineWidth = lw;
		ctx.beginPath();
		ctx.moveTo(-30 * k, -48 * k);
		ctx.lineTo(-4 * k, -48 * k);
		ctx.lineTo(-2 * k, -4 * k);
		ctx.bezierCurveTo(14 * k, -2 * k, 40 * k, -8 * k, 50 * k, 4 * k);
		ctx.bezierCurveTo(54 * k, 18 * k, 40 * k, 24 * k, 30 * k, 24 * k);
		ctx.lineTo(-30 * k, 24 * k);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		if (!sil) {
			ctx.fillStyle = "#1d4326";
			ctx.fillRect(-30 * k, 14 * k, 80 * k, 10 * k);
			ctx.fillStyle = "#9bd0a0";
			ctx.fillRect(-26 * k, -44 * k, 5 * k, 38 * k);
			ctx.fillStyle = "#6a8a40";
			ctx.beginPath();
			ctx.arc(-18 * k, 6 * k, 5 * k, 0, 6.3);
			ctx.arc(2 * k, -30 * k, 4 * k, 0, 6.3);
			ctx.fill();
		}
		ctx.restore();
		return;
	}
	if (look.kind === "octo") {
		const r = len * .3;
		ctx.fillStyle = col(look.back);
		ctx.strokeStyle = line;
		ctx.lineWidth = lw;
		for (let i = 0; i < 6; i++) {
			const a = -.6 + i * .34;
			const sw = Math.sin(wag * 2 + i) * len * .05;
			ctx.beginPath();
			ctx.moveTo(-r * .2, (i - 2.5) * r * .28);
			ctx.bezierCurveTo(-L * .6, (i - 2.5) * r * .5 + sw, -L * .8, (i - 2.5) * r * .9 - sw, -L * 1, (i - 2.5) * r * .8 + a * 8);
			ctx.lineWidth = len * .09;
			ctx.strokeStyle = col(look.back);
			ctx.stroke();
		}
		ctx.beginPath();
		ctx.ellipse(r * .25, 0, r * 1.05, r * .85, 0, 0, 6.3);
		ctx.fillStyle = col(look.back);
		ctx.fill();
		if (!sil) {
			ctx.fillStyle = look.spots ?? "#fff";
			for (const [dx, dy] of [
				[.1, -.35],
				[.5, -.1],
				[0, .2],
				[.55, .35]
			]) {
				ctx.beginPath();
				ctx.arc(r * dx + r * .2, r * dy, r * .09, 0, 6.3);
				ctx.fill();
			}
			eye(ctx, r * .7, -r * .15, len * .07);
		}
		ctx.restore();
		return;
	}
	const tailSw = wag * len * .06;
	ctx.fillStyle = col(look.tail ?? look.fin);
	ctx.strokeStyle = line;
	ctx.lineWidth = lw;
	if (look.kind === "eel") {
		ctx.beginPath();
		ctx.moveTo(-L * .8, -H * .8);
		ctx.quadraticCurveTo(-L * 1, tailSw, -L * .8, H * .8);
		ctx.fill();
	} else {
		ctx.beginPath();
		ctx.moveTo(-L * .74, 0);
		ctx.lineTo(-L * 1.06, -H * 1.05 + tailSw);
		ctx.quadraticCurveTo(-L * .9, tailSw * .5, -L * 1.06, H * 1.05 + tailSw);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
	}
	if (look.kind !== "eel") {
		ctx.fillStyle = col(look.fin);
		ctx.beginPath();
		ctx.moveTo(L * .3, -H * .95);
		ctx.quadraticCurveTo(-L * .05, -H * 1.9, -L * .5, -H * .8);
		ctx.closePath();
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(L * .05, H * .95);
		ctx.quadraticCurveTo(-L * .2, H * 1.7, -L * .45, H * .8);
		ctx.closePath();
		ctx.fill();
	}
	ctx.save();
	bodyPath(ctx, len, look.h);
	ctx.fillStyle = col(look.back);
	if (!sil) {
		const g = ctx.createLinearGradient(0, -H, 0, H);
		g.addColorStop(0, look.back);
		g.addColorStop(.55, look.back);
		g.addColorStop(.62, look.belly);
		g.addColorStop(1, look.belly);
		ctx.fillStyle = g;
	}
	ctx.fill();
	ctx.clip();
	if (!sil) {
		if (look.bars) {
			ctx.fillStyle = look.bars;
			ctx.globalAlpha = .55 * (o.alpha ?? 1);
			for (let i = 0; i < 3; i++) ctx.fillRect(-L * .45 + i * L * .4, -H * 1.3, len * .07, H * 2.6);
			ctx.globalAlpha = o.alpha ?? 1;
		}
		if (look.stripe) {
			ctx.fillStyle = look.stripe;
			ctx.globalAlpha = .85 * (o.alpha ?? 1);
			ctx.fillRect(-L * .8, -H * .12, L * 1.6, Math.max(2, H * .22));
			ctx.globalAlpha = o.alpha ?? 1;
		}
		if (look.spots) {
			ctx.fillStyle = look.spots;
			ctx.globalAlpha = .6 * (o.alpha ?? 1);
			for (let i = 0; i < 9; i++) {
				ctx.beginPath();
				ctx.arc(-L * .5 + i * 37 % 100 / 100 * L * 1.3, -H * .7 + i * 53 % 100 / 100 * H * .9, Math.max(1.2, len * .016 + i % 3 * .6), 0, 6.3);
				ctx.fill();
			}
			ctx.globalAlpha = o.alpha ?? 1;
		}
	}
	ctx.restore();
	bodyPath(ctx, len, look.h);
	ctx.stroke();
	if (!sil) {
		ctx.strokeStyle = "rgba(20,40,60,0.35)";
		ctx.beginPath();
		ctx.moveTo(L * .4, -H * .55);
		ctx.quadraticCurveTo(L * .3, 0, L * .4, H * .55);
		ctx.stroke();
		if (look.wings) {
			ctx.fillStyle = look.wings;
			ctx.beginPath();
			ctx.moveTo(L * .3, H * .1);
			ctx.quadraticCurveTo(-L * .1, H * 1.5, -L * .35, H * .9);
			ctx.quadraticCurveTo(-L * .1, H * .4, L * .3, H * .1);
			ctx.fill();
		}
		eye(ctx, L * .62, -H * .2, Math.max(2, len * .034));
	}
	ctx.restore();
}
function eye(ctx, x, y, r) {
	ctx.fillStyle = "#fff";
	ctx.beginPath();
	ctx.arc(x, y, r, 0, 6.3);
	ctx.fill();
	ctx.fillStyle = "#10202c";
	ctx.beginPath();
	ctx.arc(x + r * .2, y, r * .6, 0, 6.3);
	ctx.fill();
}
/** The red-and-white float, sitting on the water at (x, y) (its waterline), `s` pixels tall. */
function drawFloat(ctx, x, y, s, dip = 0) {
	const art = picture("float");
	if (art) {
		const fh = s * 1.15;
		const fw = fh * (art.naturalWidth / art.naturalHeight);
		ctx.drawImage(art, x - fw / 2, y + dip * s - s * 1.12, fw, fh);
		return;
	}
	ctx.save();
	ctx.translate(x, y + dip * s);
	const w = s * .34;
	ctx.fillStyle = "#ffffff";
	ctx.strokeStyle = "rgba(30,20,20,0.7)";
	ctx.lineWidth = Math.max(1, s * .05);
	ctx.beginPath();
	ctx.ellipse(0, -s * .2, w, s * .38, 0, 0, 6.3);
	ctx.fill();
	ctx.save();
	ctx.clip();
	ctx.fillStyle = "#ee2f2f";
	ctx.fillRect(-w, -s * .7, w * 2, s * .36);
	ctx.restore();
	ctx.beginPath();
	ctx.ellipse(0, -s * .2, w, s * .38, 0, 0, 6.3);
	ctx.stroke();
	ctx.fillStyle = "#ffd23a";
	ctx.fillRect(-s * .04, -s * .98, s * .08, s * .3);
	ctx.restore();
}
/** Draws a painted picture (if there is one) or the drawn fish into a small box; used by FishPic. */
function drawFishPicture(ctx, id, w, h, o = {}) {
	ctx.clearRect(0, 0, w, h);
	const img = o.silhouette ? null : picture(fishArt(id));
	if (img) {
		const k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
		ctx.drawImage(img, (w - img.naturalWidth * k) / 2, (h - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
		return;
	}
	const look = LOOKS$1[id] ?? LOOK_DEFAULT;
	const boxLen = look.kind === "boot" ? Math.min(w * .9, h * 1.6) : Math.min(w * .82, h * .8 / Math.max(.2, look.h * 2.3));
	drawFish(ctx, id, w / 2, h / 2, boxLen, o.silhouette ? { silhouette: "#12303f" } : {});
}
//#endregion
//#region src/games/reel/FishPic.tsx
/** A fish's picture in a box: the painting if James has painted it, otherwise the drawn stand-in (drawKit.ts). `dark`: a silhouette. */
function FishPic({ id, width = 160, height = 100, dark = false, label }) {
	const ref = (0, import_react.useRef)(null);
	const painted = !dark ? artUrl(fishArt(id)) : void 0;
	(0, import_react.useEffect)(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		canvas.width = width * dpr;
		canvas.height = height * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		drawFishPicture(ctx, id, width, height, { silhouette: dark });
	}, [
		id,
		width,
		height,
		dark
	]);
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "rb-fishpic",
		src: painted,
		width,
		height,
		alt: label ?? "",
		"aria-hidden": label ? void 0 : true,
		style: { objectFit: "contain" }
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "rb-fishpic",
		style: {
			width,
			height
		},
		role: label ? "img" : void 0,
		"aria-label": label,
		"aria-hidden": label ? void 0 : true
	});
}
//#endregion
//#region src/games/reel/ClueBoard.tsx
/** The noticeboard on the wharf: one clue card for each legend fish, ticked once you have caught it. */
function ClueBoard({ progress, onClose }) {
	const closeRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => closeRef.current?.focus(), []);
	const board = artUrl("noticeboard");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rb-pop",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "rb-clue-h",
		onKeyDown: (e) => {
			if (e.key === "Escape") onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rb-pop__card rb-clues",
			style: board ? { backgroundImage: `url(${board})` } : void 0,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "rb-clue-h",
					className: "rb-pop__h",
					children: "Clue board"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rb-dim rb-pop__sub",
					children: "Five legend fish live in the bay. Read the clues and go and find them."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "rb-cluelist",
					children: LEGENDS.map((id) => {
						const got = progress.log[id] !== void 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rb-clue",
							"data-got": got,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishPic, {
								id,
								width: 72,
								height: 46,
								dark: !got
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [got ? FISH[id].name : "A legend fish", got && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-label": " caught",
								children: " ✅"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: LEGEND_CLUES[id] })] })]
						}, id);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					ref: closeRef,
					type: "button",
					className: "rb-btn rb-btn--play",
					"data-key": "esc",
					onClick: onClose,
					children: "Close"
				})
			]
		})
	});
}
//#endregion
//#region shared/reel/fight.ts
/**
* The line-tension fight. Ported from Tidewater's CatchMinigame.js (MIT, see TIDEWATER-LICENSE.md): hold to reel, keep the
* tension in the green band so the fish tires, ease off when it surges. Changed so the browser and the server get the same fight
* (docs/plans/reel/CONTRACT.md "Determinism"): fixed 1/30 s steps, surges from a seeded generator, only + - * / and Math.sqrt
* (Tidewater's `1 - exp(-dt k)` smoothing is a number per step, `pow(x, 0.55)` is `sqrt(x)`, `pow(x, 0.35)` is `sqrt(sqrt(x))`).
*
* Exports (keep stable): FightStats, FightOpts, FightEvent, FightOutcome, FightState, newFight(bite, stats, opts),
* stepFight(state, reeling), encodeInputs(reels), decodeInputs(text), replayFight(bite, stats, opts, inputs), LEGEND_MOVES.
*/
/** What each legend's special move is called (the browser shows it; the fight is the same for all). */
var LEGEND_MOVES = {
	goldie: "Golden tail slap!",
	ghosteel: "Ghost twist!",
	moonfish: "Moon dive!",
	kingkahawai: "King leap!",
	bertha: "Wreck dash!"
};
function newFight(bite, stats, opts) {
	const f = FISH[bite.fish];
	const kg = bite.grams / 1e3;
	const rng = makeRng(bite.fightSeed);
	let power = Math.min(FIGHT.maxPower, (.25 + .75 * f.fight) * Math.sqrt(kg / Math.max(stats.lineKg * .5, .2)));
	if (opts.safe) power = Math.min(power, FIRST_TRIP.safePower);
	const staminaMax = f.stamina * Math.sqrt(Math.sqrt(Math.max(kg / f.kg[1], .15)));
	return {
		tension: .3,
		distance: FIGHT.startDistance,
		stamina: 1,
		surge: 0,
		band: opts.gentle ? [GENTLE.band[0], GENTLE.band[1]] : [stats.band[0], stats.band[1]],
		steps: 0,
		state: "fighting",
		events: [],
		power,
		staminaMax,
		reelSpeed: stats.reelSpeed,
		maxDistance: Math.max(FIGHT.startDistance + 45, 60),
		slack: 0,
		overload: 0,
		slackLimit: opts.gentle || opts.safe ? GENTLE.slackSeconds : FIGHT.slackSeconds,
		neverSnaps: opts.gentle || opts.safe,
		neverEscapes: opts.safe,
		neverSpools: opts.gentle || opts.safe,
		jumpy: f.fight >= .4,
		jumped: false,
		nextSurge: 1.2 + rng() * 2,
		surgeLeft: 0,
		legend: kindOf(bite.fish) === "legend",
		surges: 0,
		special: false,
		rng
	};
}
/** One 1/30 s step. */
function stepFight(s, reeling) {
	s.events = [];
	if (s.state !== "fighting") return s.state;
	s.steps++;
	const tired = 1 - s.stamina;
	s.nextSurge -= DT;
	if (s.nextSurge <= 0 && s.surgeLeft <= 0) {
		s.surgeLeft = .8 + s.rng() * 1.2 * (1 - tired * .6);
		s.nextSurge = (2 + s.rng() * 3) * (1 + tired);
		s.jumped = false;
		s.events.push("surge");
		if (s.legend && ++s.surges % 3 === 0) {
			s.special = true;
			s.surgeLeft = 1.8 + s.rng() * .6;
			s.events.push("special");
		}
	}
	s.surgeLeft -= DT;
	if (s.surgeLeft <= 0) s.special = false;
	const surgeTarget = s.surgeLeft > 0 ? s.special ? 1.35 : 1 : 0;
	s.surge += (surgeTarget - s.surge) * FIGHT.smoothSurge;
	if (s.jumpy && !s.jumped && s.surge > .8) {
		s.jumped = true;
		s.events.push("jump");
	}
	const pull = s.power * (.35 + .65 * s.surge) * (1 - .65 * tired);
	const target = reeling ? .25 + pull * .95 + .25 : pull * .72;
	s.tension += (target - s.tension) * (reeling ? FIGHT.smoothReel : FIGHT.smoothSlack);
	if (reeling) s.distance -= s.reelSpeed * DT * (1.15 - .6 * s.surge * (1 - tired));
	else s.distance += pull * 1.4 * DT;
	if (s.distance < 0) s.distance = 0;
	if (s.neverSpools && s.distance > s.maxDistance) s.distance = s.maxDistance;
	const inBand = s.tension >= s.band[0] && s.tension <= s.band[1];
	s.stamina = Math.max(0, s.stamina - DT / s.staminaMax * (inBand ? 1 : .3));
	s.overload = s.tension > 1 ? s.overload + DT : Math.max(0, s.overload - DT * 2);
	if (s.overload > FIGHT.snapSeconds && !s.neverSnaps) {
		s.state = "snapped";
		s.events.push("snap");
	} else {
		s.slack = s.tension < FIGHT.slackBelow ? s.slack + DT : Math.max(0, s.slack - DT * 2);
		if (!s.neverEscapes && (s.slack > s.slackLimit || s.distance > s.maxDistance)) {
			s.state = "escaped";
			s.events.push("escape");
		} else if (s.distance < FIGHT.catchDistance) {
			s.state = "caught";
			s.events.push("caught");
		}
	}
	return s.state;
}
/**
* The fight's inputs as text: the steps where reeling changes (start of "not reeling"), in base 36, comma separated. A fight that
* ends while reeling ends with a last change at its length. Steps of "not reeling" at the end are left off.
*/
function encodeInputs(reels) {
	const changes = [];
	let on = false;
	for (let i = 0; i < reels.length; i++) if (reels[i] !== on) {
		on = reels[i];
		changes.push(i.toString(36));
	}
	if (on) changes.push(reels.length.toString(36));
	return changes.join(",");
}
//#endregion
//#region shared/reel/bot.ts
function botReel(s) {
	if (s.surge > .4) return false;
	return s.tension < s.band[0] + (s.band[1] - s.band[0]) * .7;
}
//#endregion
//#region shared/reel/server.ts
/** Catches with no fight: scooped from a rock pool, or Marina (a right answer and she gives a pearl). */
var noFight = (id) => isPoolCatch(id) || id === "mermaid";
//#endregion
//#region src/games/reel/effects.ts
var Fx = class {
	reduced;
	drops = [];
	ripples = [];
	words = [];
	coins = [];
	constructor(reduced = false) {
		this.reduced = reduced;
	}
	/** A splash of water droplets thrown up from (x, y); `big` for a fish leaping or landing. */
	splash(x, y, size = 1, col = "#ffffff") {
		const n = this.reduced ? 4 : Math.round(10 + 14 * size);
		for (let i = 0; i < n; i++) {
			const a = -Math.PI / 2 + (Math.random() - .5) * 1.7;
			const v = (90 + Math.random() * 190) * (.6 + .5 * size);
			this.drops.push({
				x: x + (Math.random() - .5) * 10 * size,
				y,
				vx: Math.cos(a) * v,
				vy: Math.sin(a) * v,
				life: 0,
				max: .55 + Math.random() * .4,
				r: 1.6 + Math.random() * 2.4 * (.7 + size * .4),
				col
			});
		}
		this.ripple(x, y, 26 + 34 * size);
		if (size > .8) this.ripple(x, y, 44 + 50 * size, .12);
	}
	ripple(x, y, max = 30, delay = 0) {
		this.ripples.push({
			x,
			y,
			r: 2,
			max,
			life: -delay,
			w: 2
		});
	}
	word(x, y, text, col = "#ffffff", size = 22) {
		this.words.push({
			x,
			y,
			text,
			life: 0,
			col,
			size
		});
	}
	/** A coin that arcs from (x, y) toward (tx, ty) (the coin counter). */
	coin(x, y) {
		this.coins.push({
			x,
			y,
			vx: (Math.random() - .3) * 160,
			vy: -180 - Math.random() * 160,
			life: 0,
			spin: Math.random() * 6
		});
	}
	update(dt, target) {
		for (const d of this.drops) {
			d.life += dt;
			d.vy += 620 * dt;
			d.x += d.vx * dt;
			d.y += d.vy * dt;
		}
		this.drops = this.drops.filter((d) => d.life < d.max);
		for (const r of this.ripples) {
			r.life += dt;
			if (r.life > 0) r.r = 2 + (r.max - 2) * Math.min(1, r.life / .9);
		}
		this.ripples = this.ripples.filter((r) => r.life < .9);
		for (const w of this.words) {
			w.life += dt;
			w.y -= 34 * dt;
		}
		this.words = this.words.filter((w) => w.life < 1.4);
		for (const c of this.coins) {
			c.life += dt;
			c.vy += 520 * dt;
			c.x += c.vx * dt;
			c.y += c.vy * dt;
			c.spin += dt * 12;
			if (target && c.life > .55) {
				const k = Math.min(1, (c.life - .55) * 2.4);
				c.x += (target.x - c.x) * k * .2;
				c.y += (target.y - c.y) * k * .2;
				if (Math.abs(c.x - target.x) + Math.abs(c.y - target.y) < 18) c.life = 9;
			}
		}
		this.coins = this.coins.filter((c) => c.life < 2.2);
	}
	/** Draw order: ripples under the fish go first (`below`), droplets, words and coins last (`above`). */
	drawBelow(ctx) {
		ctx.save();
		for (const r of this.ripples) {
			if (r.life < 0) continue;
			const k = r.life / .9;
			ctx.strokeStyle = `rgba(255,255,255,${.7 * (1 - k)})`;
			ctx.lineWidth = r.w * (1 - k * .6);
			ctx.beginPath();
			ctx.ellipse(r.x, r.y, r.r, r.r * .32, 0, 0, 6.3);
			ctx.stroke();
		}
		ctx.restore();
	}
	drawAbove(ctx) {
		ctx.save();
		for (const d of this.drops) {
			ctx.globalAlpha = Math.max(0, 1 - d.life / d.max);
			ctx.fillStyle = d.col;
			ctx.beginPath();
			ctx.arc(d.x, d.y, d.r, 0, 6.3);
			ctx.fill();
		}
		ctx.globalAlpha = 1;
		for (const c of this.coins) {
			const w = Math.abs(Math.cos(c.spin)) * 9 + 2;
			ctx.fillStyle = "#ffd23a";
			ctx.strokeStyle = "#b8860b";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.ellipse(c.x, c.y, w, 9, 0, 0, 6.3);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#fff3a0";
			ctx.fillRect(c.x - 1, c.y - 4, 2, 8);
		}
		for (const w of this.words) {
			ctx.globalAlpha = Math.max(0, Math.min(1, (1.4 - w.life) * 1.6));
			ctx.font = `900 ${w.size}px system-ui, sans-serif`;
			ctx.textAlign = "center";
			ctx.lineWidth = 5;
			ctx.strokeStyle = "rgba(10,40,70,0.75)";
			ctx.strokeText(w.text, w.x, w.y);
			ctx.fillStyle = w.col;
			ctx.fillText(w.text, w.x, w.y);
		}
		ctx.restore();
	}
};
//#endregion
//#region src/games/reel/Gus.tsx
/**
* Gus, the cheerful seagull who guides a pupil's first trip (docs/REEL-PLAN.md section 4.7), drawn in code until his painting
* (art/paint/gus.webp) arrives. `GusSays` is his speech bubble; the kit's FirstTimeTip uses his face.
*/
function GusFace({ size = 56 }) {
	const painted = artUrl("gus");
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "rb-gus",
		src: painted,
		width: size,
		height: size,
		alt: "",
		"aria-hidden": "true"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "rb-gus",
		width: size,
		height: size,
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 44 C2 38 4 28 12 26 C12 34 16 40 22 44 Z",
				fill: "#8d9aa8",
				stroke: "#46525e",
				strokeWidth: "1.6",
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "32",
				cy: "42",
				rx: "22",
				ry: "17",
				fill: "#ffffff",
				stroke: "#46525e",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M14 40 C22 52 42 52 50 40",
				fill: "none",
				stroke: "#e5ecf2",
				strokeWidth: "3",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "34",
				cy: "22",
				r: "15",
				fill: "#ffffff",
				stroke: "#46525e",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M20 36 C24 30 36 30 46 36 C42 46 26 48 20 36 Z",
				fill: "#aeb9c6",
				stroke: "#46525e",
				strokeWidth: "1.6",
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M20 14 C22 5 46 5 48 14 Z",
				fill: "#2b5fa8",
				stroke: "#173d7a",
				strokeWidth: "1.6",
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "19",
				y: "13",
				width: "30",
				height: "4",
				rx: "2",
				fill: "#ffffff",
				stroke: "#173d7a",
				strokeWidth: "1.2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "36",
				cy: "22",
				r: "4.4",
				fill: "#fff",
				stroke: "#46525e",
				strokeWidth: "1.4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "37",
				cy: "22.4",
				r: "2.2",
				fill: "#10202c"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "37.8",
				cy: "21.6",
				r: "0.8",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "29",
				cy: "28",
				r: "2.6",
				fill: "#ffb4b0",
				opacity: "0.7"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M46 22 L62 25 L46 31 Z",
				fill: "#ffc83a",
				stroke: "#b8860b",
				strokeWidth: "1.5",
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "55",
				cy: "29",
				r: "1.6",
				fill: "#e5392f"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M24 58 l-4 4 M24 58 l1 5 M24 58 l4 3 M40 58 l-4 4 M40 58 l1 5 M40 58 l4 3",
				stroke: "#ff9a2e",
				strokeWidth: "2.4",
				strokeLinecap: "round",
				fill: "none"
			})
		]
	});
}
/** Gus with a speech bubble. */
function GusSays({ text, onSkip, skipLabel = "Skip guide" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-gussays",
		"data-rbui": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GusFace, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rb-bubble",
				role: "status",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Gus:" }),
					" ",
					text
				]
			}),
			onSkip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "rb-btn rb-btn--small rb-btn--ghost",
				onClick: onSkip,
				children: skipLabel
			})
		]
	});
}
//#endregion
//#region src/games/reel/renderer.ts
var TAU = Math.PI * 2;
var LOOKS = {
	morning: {
		skyTop: "#ffb48a",
		skyBottom: "#ffe7b8",
		seaTop: "#46c0cf",
		seaBottom: "#1d86b0",
		glint: "rgba(255,225,170,0.75)",
		hill: "#5aa07a",
		hill2: "#7cc096",
		light: .9,
		sun: {
			x: .2,
			y: .3,
			col: "#fff1a8"
		},
		stars: false
	},
	day: {
		skyTop: "#4fb8f0",
		skyBottom: "#c8f0ff",
		seaTop: "#26cbd0",
		seaBottom: "#0f86b8",
		glint: "rgba(255,255,255,0.7)",
		hill: "#4a9a5c",
		hill2: "#78c476",
		light: 1,
		sun: {
			x: .78,
			y: .14,
			col: "#fff7b0"
		},
		stars: false
	},
	evening: {
		skyTop: "#7a5cc4",
		skyBottom: "#ffb070",
		seaTop: "#4a86b8",
		seaBottom: "#2a4a8c",
		glint: "rgba(255,170,110,0.75)",
		hill: "#40706a",
		hill2: "#5a8a7a",
		light: .78,
		sun: {
			x: .74,
			y: .31,
			col: "#ffcf8a"
		},
		stars: false
	},
	night: {
		skyTop: "#0a1636",
		skyBottom: "#25497c",
		seaTop: "#12466c",
		seaBottom: "#06223f",
		glint: "rgba(200,220,255,0.5)",
		hill: "#16304a",
		hill2: "#1f4058",
		light: .5,
		sun: {
			x: .72,
			y: .16,
			col: "#f2f4ff"
		},
		stars: true
	}
};
var reduced$1 = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
function seeded(n) {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
}
function drawSky(ctx, w, hy, time, t) {
	const L = LOOKS[time];
	const g = ctx.createLinearGradient(0, 0, 0, hy);
	g.addColorStop(0, L.skyTop);
	g.addColorStop(1, L.skyBottom);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, w, hy + 2);
	if (L.stars) for (let i = 0; i < 70; i++) {
		ctx.fillStyle = `rgba(255,255,240,${.35 + .5 * (.5 + .5 * Math.sin(t * (.8 + seeded(i) * 1.6) + i))})`;
		ctx.beginPath();
		ctx.arc(seeded(i + 1) * w, seeded(i + 99) * hy * .85, .8 + seeded(i + 5) * 1.3, 0, TAU);
		ctx.fill();
	}
	if (L.sun) {
		const sx = L.sun.x * w;
		const sy = L.sun.y * hy;
		const rad = Math.min(w, hy * 2) * (time === "night" ? .045 : .06);
		const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad * 4);
		glow.addColorStop(0, time === "night" ? "rgba(220,230,255,0.45)" : "rgba(255,240,180,0.7)");
		glow.addColorStop(1, "rgba(255,240,180,0)");
		ctx.fillStyle = glow;
		ctx.fillRect(sx - rad * 4, sy - rad * 4, rad * 8, rad * 8);
		ctx.fillStyle = L.sun.col;
		ctx.beginPath();
		ctx.arc(sx, sy, rad, 0, TAU);
		ctx.fill();
		if (time === "night") {
			ctx.fillStyle = L.skyTop;
			ctx.beginPath();
			ctx.arc(sx + rad * .45, sy - rad * .2, rad * .9, 0, TAU);
			ctx.fill();
		}
	}
	ctx.fillStyle = time === "night" ? "rgba(140,160,210,0.28)" : time === "evening" ? "rgba(255,200,170,0.75)" : "rgba(255,255,255,0.85)";
	for (let i = 0; i < 4; i++) {
		const cx = (seeded(i + 40) * w * 1.4 + t * (5 + i * 2.5)) % (w * 1.4) - w * .2;
		const cy = hy * (.16 + seeded(i + 60) * .32);
		const s = Math.min(w, 900) * (.05 + seeded(i + 70) * .04);
		for (const [dx, dy, r] of [
			[
				0,
				0,
				1
			],
			[
				.9,
				.15,
				.8
			],
			[
				-.9,
				.2,
				.75
			],
			[
				.3,
				-.45,
				.8
			]
		]) {
			ctx.beginPath();
			ctx.arc(cx + dx * s, cy + dy * s, s * r * .7, 0, TAU);
			ctx.fill();
		}
	}
}
/** Gulls gliding across the sky (a flapping V). */
function drawGulls(ctx, w, hy, t, still) {
	ctx.save();
	ctx.strokeStyle = "#ffffff";
	ctx.lineWidth = Math.max(2, w * .004);
	ctx.lineCap = "round";
	ctx.globalAlpha = .9;
	const gull = picture("gull-fly");
	for (let i = 0; i < 3; i++) {
		const x = (seeded(i + 7) * w + t * (14 + i * 6)) % (w + 120) - 60;
		const y = hy * (.18 + .12 * i) + (still ? 0 : Math.sin(t * .7 + i) * 8);
		const s = Math.min(w, 800) * (.016 + i * .004);
		const flap = still ? .35 : Math.sin(t * (4 + i) + i * 2) * .55;
		if (gull) {
			const gw = s * 3.2;
			const gh = gw * (gull.naturalHeight / gull.naturalWidth);
			ctx.save();
			ctx.translate(x, y);
			ctx.scale(-1, .72 + .28 * Math.cos(flap * 2.6));
			ctx.drawImage(gull, -gw / 2, -gh / 2, gw, gh);
			ctx.restore();
			continue;
		}
		ctx.beginPath();
		ctx.moveTo(x - s, y - s * flap);
		ctx.quadraticCurveTo(x - s * .4, y - s * .5 - s * flap * .3, x, y);
		ctx.quadraticCurveTo(x + s * .4, y - s * .5 - s * flap * .3, x + s, y - s * flap);
		ctx.stroke();
	}
	ctx.restore();
}
/** A pōhutukawa: a gnarled trunk and a crown of green with red flowers. */
function drawPohutukawa(ctx, x, y, s, light = 1) {
	ctx.save();
	ctx.translate(x, y);
	ctx.strokeStyle = "#5a3d2a";
	ctx.lineWidth = s * .12;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(0, 0);
	ctx.quadraticCurveTo(-s * .15, -s * .35, s * .05, -s * .6);
	ctx.moveTo(-s * .05, -s * .3);
	ctx.quadraticCurveTo(s * .3, -s * .4, s * .45, -s * .55);
	ctx.stroke();
	for (const [bx, by, r] of [
		[
			0,
			-.8,
			.42
		],
		[
			-.35,
			-.65,
			.3
		],
		[
			.38,
			-.7,
			.34
		],
		[
			.55,
			-.55,
			.25
		],
		[
			-.15,
			-1,
			.28
		]
	]) {
		ctx.fillStyle = `rgba(${Math.round(40 * light)},${Math.round(110 * light)},${Math.round(60 * light)},1)`;
		ctx.beginPath();
		ctx.arc(bx * s, by * s, r * s, 0, TAU);
		ctx.fill();
	}
	ctx.fillStyle = `rgb(${Math.round(225 * light)},${Math.round(50 * light)},${Math.round(60 * light)})`;
	for (let i = 0; i < 16; i++) {
		const a = seeded(i + 3) * TAU;
		const rr = seeded(i + 11) * .45;
		ctx.beginPath();
		ctx.arc((Math.cos(a) * rr * .9 + .1) * s, (-.8 + Math.sin(a) * rr * .7) * s, s * .05, 0, TAU);
		ctx.fill();
	}
	ctx.restore();
}
/** Distant hills and a headland with trees, sitting on the horizon `hy`. */
function drawHeadland(ctx, w, hy, time, spot) {
	const L = LOOKS[time];
	ctx.fillStyle = L.hill2;
	ctx.beginPath();
	ctx.moveTo(0, hy);
	ctx.lineTo(0, hy - hy * .2);
	ctx.bezierCurveTo(w * .12, hy - hy * .3, w * .24, hy - hy * .12, w * .4, hy - hy * .03);
	ctx.lineTo(w * .42, hy);
	ctx.closePath();
	ctx.fill();
	if (spot !== "deep") {
		ctx.fillStyle = L.hill;
		ctx.beginPath();
		ctx.moveTo(w * .52, hy);
		ctx.bezierCurveTo(w * .66, hy - hy * .14, w * .84, hy - hy * .26, w, hy - hy * .12);
		ctx.lineTo(w, hy);
		ctx.closePath();
		ctx.fill();
		drawPohutukawa(ctx, w * .14, hy - hy * .14, Math.min(w, hy * 2) * .1, L.light);
		drawPohutukawa(ctx, w * .92, hy - hy * .1, Math.min(w, hy * 2) * .08, L.light);
	} else {
		ctx.fillStyle = L.hill;
		ctx.beginPath();
		ctx.ellipse(w * .8, hy, w * .14, hy * .08, 0, Math.PI, TAU);
		ctx.fill();
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.moveTo(w * .34, hy - hy * .01);
		ctx.lineTo(w * .34, hy - hy * .11);
		ctx.lineTo(w * .375, hy - hy * .01);
		ctx.fill();
	}
	ctx.fillStyle = "rgba(255,255,255,0.28)";
	ctx.fillRect(0, hy - 1.5, w, 3);
}
/** Moving water from `hy` to the bottom: rows of waves, glints and a soft shine. */
function drawWater(ctx, w, h, hy, time, t, still, soft = false) {
	const L = LOOKS[time];
	const g = ctx.createLinearGradient(0, hy, 0, h);
	g.addColorStop(0, L.seaTop);
	g.addColorStop(1, L.seaBottom);
	ctx.save();
	if (soft) ctx.globalAlpha = .82;
	ctx.fillStyle = g;
	ctx.fillRect(0, hy, w, h - hy);
	ctx.restore();
	const rows = 15;
	for (let i = 0; i < rows; i++) {
		const k = (i + 1) / rows;
		const y = hy + Math.pow(k, 1.7) * (h - hy);
		const amp = 1.5 + k * 7;
		const len = 40 + k * 120;
		const ph = still ? i : t * (.8 + k * .9) + i * 1.7;
		ctx.beginPath();
		for (let x = -10; x <= w + 10; x += 12) {
			const yy = y + Math.sin(x / len + ph) * amp + Math.sin(x / (len * .43) - ph * 1.3) * amp * .35;
			if (x === -10) ctx.moveTo(x, yy);
			else ctx.lineTo(x, yy);
		}
		ctx.strokeStyle = i % 3 === 0 ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.17)";
		ctx.lineWidth = 1 + k * 2.4;
		ctx.stroke();
	}
	if (!still) {
		const sx = (L.sun?.x ?? .5) * w;
		ctx.fillStyle = L.glint;
		for (let i = 0; i < 26; i++) {
			const k = seeded(i + 200);
			const y = hy + 4 + Math.pow(k, 1.6) * (h - hy) * .85;
			const x = sx + (seeded(i + 300) - .5) * w * .34 * (.3 + k) + Math.sin(t * 1.4 + i) * 6;
			if (Math.sin(t * 3 + i * 5) > .2) ctx.fillRect(x, y, 2 + k * 14, 1 + k * 2);
		}
	}
}
/** Where the sea meets the sky in each spot's painting, as a share of the painting's height (measured on the paintings). */
var PAINTED_HORIZON = {
	wharf: .45,
	beach: .32,
	rocks: .31,
	harbour: .43,
	deep: .4
};
/**
* Moving water over a painted backdrop: only faint waves and glints, between the painting's own horizon and the nearest the
* float comes, fading out toward the front, so the painted wharf, sand, rocks and boats stay dry and clear (James, 18 Dec 2026).
*/
function drawPaintedSea(ctx, w, top, bottom, time, t, still) {
	const L = LOOKS[time];
	const span = Math.max(20, bottom - top);
	ctx.save();
	for (let i = 0; i < 8; i++) {
		const k = (i + 1) / 9;
		const y = top + Math.pow(k, 1.5) * span;
		const amp = 1 + k * 4;
		const len = 50 + k * 110;
		const ph = still ? i : t * (.7 + k * .8) + i * 1.7;
		ctx.beginPath();
		for (let x = -10; x <= w + 10; x += 14) {
			const yy = y + Math.sin(x / len + ph) * amp + Math.sin(x / (len * .43) - ph * 1.3) * amp * .35;
			if (x === -10) ctx.moveTo(x, yy);
			else ctx.lineTo(x, yy);
		}
		ctx.globalAlpha = (i % 3 === 0 ? .22 : .12) * (1 - k * .6);
		ctx.strokeStyle = "#ffffff";
		ctx.lineWidth = 1 + k * 1.6;
		ctx.stroke();
	}
	ctx.globalAlpha = 1;
	if (!still) {
		const sx = (L.sun?.x ?? .5) * w;
		ctx.fillStyle = L.glint;
		for (let i = 0; i < 22; i++) {
			const k = seeded(i + 200);
			const y = top + 3 + Math.pow(k, 1.6) * span * .95;
			const x = sx + (seeded(i + 300) - .5) * w * .34 * (.3 + k) + Math.sin(t * 1.4 + i) * 6;
			if (Math.sin(t * 3 + i * 5) > .3) ctx.fillRect(x, y, 2 + k * 12, 1 + k * 1.6);
		}
	}
	ctx.restore();
}
var initialView = () => ({
	time: 0,
	phase: "ready",
	power: 0,
	cast: 0,
	dist: 15,
	tension: .2,
	surge: 0,
	stamina: 1,
	nibble: 0,
	fish: null,
	jump: 0,
	lift: 0,
	reeling: false,
	snapped: 0
});
/**
* Where the float ends up when the fish is reeled right in, as shares of the screen, per spot: still in the water in each
* painting, never up on the sand, the rocks, the wharf planks or the boat (James, 18 Dec 2026: fish were dragged over the sand).
*/
var NEAR_POINT = {
	wharf: {
		x: .56,
		y: .62
	},
	beach: {
		x: .4,
		y: .56
	},
	rocks: {
		x: .52,
		y: .64
	},
	harbour: {
		x: .6,
		y: .7
	},
	deep: {
		x: .45,
		y: .6
	},
	river: {
		x: .5,
		y: .66
	},
	wreck: {
		x: .5,
		y: .66
	},
	pools: {
		x: .5,
		y: .66
	}
};
/** A painting made for a special look (hermit crab shells, the colour morphs), if there is one. */
var variantArt = (id, v) => {
	if (!v) return fishArt(id);
	if (v.startsWith("shell-")) return v === "shell-plain" ? fishArt(id) : `${fishArt(id)}-${v.slice(6)}`;
	if (v === "blue" || v === "black" || v === "golden") return `${fishArt(id)}-${v}`;
	return fishArt(id);
};
/** Canvas filters for looks with no painting of their own. */
var lookFilter = (v) => v === "albino" ? "grayscale(1) brightness(1.45) sepia(0.15)" : v === "shiny" ? "saturate(1.6) hue-rotate(40deg) brightness(1.1)" : "none";
function drawSparkles(ctx, x, y, r, t) {
	ctx.save();
	ctx.fillStyle = "#fff6b0";
	for (let i = 0; i < 7; i++) {
		const a = i * .9 + t * .8;
		const d = r * (.4 + .6 * (i * 37 % 10) / 10);
		const s = 3 + 3 * Math.abs(Math.sin(t * 4 + i));
		const px = x + Math.cos(a) * d;
		const py = y + Math.sin(a) * d;
		ctx.beginPath();
		ctx.moveTo(px, py - s);
		ctx.lineTo(px + s * .3, py - s * .3);
		ctx.lineTo(px + s, py);
		ctx.lineTo(px + s * .3, py + s * .3);
		ctx.lineTo(px, py + s);
		ctx.lineTo(px - s * .3, py + s * .3);
		ctx.lineTo(px - s, py);
		ctx.lineTo(px - s * .3, py - s * .3);
		ctx.fill();
	}
	ctx.restore();
}
/** Rain streaks, blowing spray and fog over the scene (the day's weather from the server). */
function drawWeather(ctx, w, h, weather, t, still) {
	if (weather === "sun") return;
	ctx.save();
	if (weather === "cloud") {
		ctx.fillStyle = "rgba(120,130,145,0.16)";
		ctx.fillRect(0, 0, w, h);
	} else if (weather === "fog") {
		const g = ctx.createLinearGradient(0, h * .25, 0, h * .75);
		g.addColorStop(0, "rgba(225,232,238,0.62)");
		g.addColorStop(1, "rgba(225,232,238,0.18)");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, w, h);
	} else if (weather === "rain" || weather === "wind") {
		if (weather === "rain") {
			ctx.fillStyle = "rgba(70,85,105,0.2)";
			ctx.fillRect(0, 0, w, h);
		}
		ctx.strokeStyle = weather === "rain" ? "rgba(220,235,255,0.5)" : "rgba(255,255,255,0.35)";
		ctx.lineWidth = weather === "rain" ? 1.4 : 1.8;
		const n = weather === "rain" ? 90 : 18;
		const speed = still ? 0 : t;
		ctx.beginPath();
		for (let i = 0; i < n; i++) {
			const sx = (i * 97.3 + speed * (weather === "rain" ? 60 : 420)) % (w + 80) - 40;
			const sy = (i * 53.7 + speed * (weather === "rain" ? 700 : 30)) % (h + 40) - 20;
			if (weather === "rain") {
				ctx.moveTo(sx, sy);
				ctx.lineTo(sx - 4, sy + 14);
			} else {
				ctx.moveTo(sx, sy);
				ctx.lineTo(sx + 38, sy + 2);
			}
		}
		ctx.stroke();
	}
	ctx.restore();
}
var FishScene = class {
	spot;
	time;
	w = 390;
	h = 844;
	dpr = 1;
	hy = 338;
	fx = null;
	/** The friendly sea serpent swims past in the distance (once it is set, until the trip ends). */
	showSerpent = false;
	serpentAt = -1;
	weather = "sun";
	constructor(spot, time) {
		this.spot = spot;
		this.time = time;
	}
	resize(w, h, dpr) {
		this.w = w;
		this.h = h;
		this.dpr = dpr;
		this.hy = Math.round(h * .4);
	}
	/** Where the float sits on the water `d` metres out (15 far, 0 at the rod), and its size. */
	floatAt(d) {
		const k = 1 - Math.max(0, Math.min(15, d)) / 15;
		const e = Math.sqrt(k);
		const near = NEAR_POINT[this.spot];
		return {
			x: this.w * (.3 + (near.x - .3) * k),
			y: this.h * (.53 + (near.y - .53) * e),
			s: Math.min(this.w, this.h * 1.1) * (.07 + .07 * k)
		};
	}
	rodBase() {
		return {
			x: this.w * .93,
			y: this.h * 1.02
		};
	}
	/** The rod's tip, bending down and toward the fish with the tension. */
	rodTip(bend) {
		const b = this.rodBase();
		const len = Math.min(this.h * .62, this.w * .9);
		const ang = -2.05;
		return {
			x: b.x + Math.cos(ang) * len - bend * len * .16,
			y: b.y + Math.sin(ang) * len + bend * len * .18
		};
	}
	/** The point where the fish's splashes and ripples belong. */
	fishSpot(v) {
		const f = this.floatAt(v.dist);
		const wob = Math.sin(v.time * 2.3) * f.s * .8 * (.3 + v.surge) + Math.sin(v.time * .9) * f.s * .3;
		return {
			x: f.x + wob,
			y: f.y + f.s * .35 + v.surge * f.s * .2,
			s: f.s
		};
	}
	draw(ctx, v, fx) {
		const { w, h, hy } = this;
		const still = reduced$1();
		const t = v.time;
		ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
		ctx.clearRect(0, 0, w, h);
		const painted = picture(spotArt(this.spot));
		if (painted) {
			const k = Math.max(w / painted.naturalWidth, h / painted.naturalHeight);
			ctx.drawImage(painted, (w - painted.naturalWidth * k) / 2, (h - painted.naturalHeight * k) / 2, painted.naturalWidth * k, painted.naturalHeight * k);
			if (this.time !== "day") {
				ctx.fillStyle = this.time === "night" ? "rgba(6,16,50,0.55)" : this.time === "evening" ? "rgba(255,120,60,0.18)" : "rgba(255,190,140,0.14)";
				ctx.fillRect(0, 0, w, h);
			}
			drawPaintedSea(ctx, w, (h - painted.naturalHeight * k) / 2 + painted.naturalHeight * k * (PAINTED_HORIZON[this.spot] ?? .4), this.floatAt(0).y, this.time, t, still);
		} else {
			drawSky(ctx, w, hy, this.time, t);
			drawHeadland(ctx, w, hy, this.time, this.spot);
			drawWater(ctx, w, h, hy, this.time, t, still);
		}
		if (this.weather !== "rain" && this.weather !== "fog") drawGulls(ctx, w, painted ? h * .4 : hy, t, still);
		this.drawSerpent(ctx, t);
		this.drawSea(ctx, v, fx);
		if (!painted) this.drawShore(ctx);
		this.drawRodAndLine(ctx, v);
		fx.drawAbove(ctx);
		this.drawPower(ctx, v);
		if (this.time === "night") {
			ctx.fillStyle = "rgba(4,10,40,0.18)";
			ctx.fillRect(0, 0, w, h);
		}
		drawWeather(ctx, w, h, this.weather, t, still);
	}
	/** The sea serpent: three loops gliding across near the horizon for about 14 seconds. */
	drawSerpent(ctx, t) {
		if (!this.showSerpent) return;
		if (this.serpentAt < 0) this.serpentAt = t;
		const k = (t - this.serpentAt) / 14;
		if (k > 1) return;
		const art = picture("serpent");
		const sw = Math.min(this.w * .34, 360);
		const x = this.w * (1.1 - k * 1.4);
		const y = this.h * .47 + Math.sin(t * 1.4) * 4;
		const rise = Math.min(1, Math.min(k, 1 - k) * 8);
		ctx.save();
		ctx.globalAlpha = .9 * rise;
		if (art) {
			const sh = sw * (art.naturalHeight / art.naturalWidth);
			ctx.beginPath();
			ctx.rect(0, 0, this.w, y);
			ctx.clip();
			ctx.drawImage(art, x - sw / 2, y - sh * rise * .85, sw, sh);
		} else {
			ctx.strokeStyle = "#2f8f83";
			ctx.lineWidth = sw * .07;
			ctx.lineCap = "round";
			ctx.beginPath();
			for (let i = 0; i < 3; i++) ctx.arc(x - sw * .33 + i * sw * .33, y, sw * .13 * rise, Math.PI, TAU);
			ctx.stroke();
		}
		ctx.restore();
	}
	/** Things in the water: the fish's shadow, ripples, the float. */
	drawSea(ctx, v, fx) {
		fx.drawBelow(ctx);
		if (!(v.phase === "wait" || v.phase === "bite" || v.phase === "fight" || v.phase === "casting" && v.cast >= 1) || v.phase === "casting") return;
		const f = this.floatAt(v.dist);
		const fishLen = v.fish ? fishPixels(v.fish.grams, this.w, this.h) * (.6 + f.s / (Math.min(this.w, this.h * 1.1) * .14) * .6) : 0;
		if (v.phase === "fight" && v.fish) {
			const p = this.fishSpot(v);
			const dir = Math.sin(v.time * 1.15) > -.4 ? 1 : -1;
			const wag = Math.sin(v.time * (5 + 9 * v.surge)) * (.5 + v.surge * .8);
			if (v.jump > 0 && v.jump < 1) {
				const lift = Math.sin(v.jump * Math.PI) * this.h * .2;
				const art = picture(fishArt(v.fish.id));
				if (art) {
					const fw = fishLen * 1.15;
					const fh = fw * (art.naturalHeight / art.naturalWidth);
					ctx.save();
					ctx.translate(p.x, p.y - lift);
					ctx.rotate((v.jump - .5) * -1.6 * dir);
					if (dir < 0) ctx.scale(-1, 1);
					ctx.drawImage(art, -fw / 2, -fh / 2, fw, fh);
					ctx.restore();
				} else drawFish(ctx, v.fish.id, p.x, p.y - lift, fishLen * 1.05, {
					rot: (v.jump - .5) * -1.6 * dir,
					flip: dir < 0,
					wag
				});
			} else {
				ctx.save();
				ctx.globalAlpha = .5;
				drawFish(ctx, v.fish.id, p.x, p.y + fishLen * .12, fishLen, {
					silhouette: "#07283f",
					flip: dir < 0,
					wag,
					alpha: 1
				});
				ctx.restore();
			}
		}
		const bob = still() ? 0 : Math.sin(v.time * 2.1 + 1) * .05 + Math.sin(v.time * 5.3) * .015;
		const dip = v.phase === "bite" ? .75 : v.phase === "fight" ? .3 + v.tension * .2 : v.nibble * .45;
		ctx.save();
		ctx.beginPath();
		ctx.rect(f.x - f.s, f.y - f.s * 2, f.s * 2, f.s * 2);
		ctx.clip();
		drawFloat(ctx, f.x, f.y + f.s * .1, f.s, dip + bob);
		ctx.restore();
		ctx.strokeStyle = "rgba(255,255,255,0.45)";
		ctx.lineWidth = 1.5;
		const pulse = still() ? .5 : v.time * .6 % 1;
		ctx.beginPath();
		ctx.ellipse(f.x, f.y + f.s * .12, f.s * (.5 + pulse * .7), f.s * (.5 + pulse * .7) * .3, 0, 0, TAU);
		ctx.globalAlpha = 1 - pulse;
		ctx.stroke();
		ctx.globalAlpha = 1;
	}
	drawRodAndLine(ctx, v) {
		const base = this.rodBase();
		const bend = v.phase === "fight" ? Math.min(1.1, v.tension) : v.phase === "bite" ? .35 : v.phase === "charging" ? v.power * .6 : 0;
		const swing = v.phase === "casting" ? Math.sin(Math.min(1, v.cast * 3) * Math.PI) * .7 : 0;
		const tip = this.rodTip(bend - swing * 1.4);
		const mid = {
			x: (base.x + tip.x) / 2 + bend * this.w * .03,
			y: (base.y + tip.y) / 2 + bend * this.h * .05
		};
		const rod = picture("rod");
		if (rod) this.drawPaintedRod(ctx, rod, base, tip, v);
		else this.drawRod(ctx, base, mid, tip, v);
		this.drawLine(ctx, v, tip);
	}
	/** James's painted rod (upright in the painting, tip at the top), turned to run from the handle to the tip. */
	drawPaintedRod(ctx, rod, base, tip, v) {
		const dx = tip.x - base.x;
		const dy = tip.y - base.y;
		const len = Math.hypot(dx, dy) * 1.12;
		const rw = len * (rod.naturalWidth / rod.naturalHeight) * 1.3;
		ctx.save();
		ctx.translate(base.x, base.y);
		ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2 - Math.atan2(.25 * rw, len));
		ctx.drawImage(rod, -.15 * rw, -len + len * .11, rw, len);
		if (v.reeling) {
			const ry = -len * .13;
			const rx = .51 * rw;
			const a = v.time * 14;
			ctx.fillStyle = "#ff8a2a";
			ctx.beginPath();
			ctx.arc(rx + Math.cos(a) * rw * .14, ry + Math.sin(a) * rw * .14, Math.max(3, rw * .05), 0, TAU);
			ctx.fill();
		}
		ctx.restore();
	}
	drawRod(ctx, base, mid, tip, v) {
		ctx.save();
		ctx.lineCap = "round";
		for (const [lw, col] of [[this.w * .016 + 3, "#2d1b10"], [this.w * .011 + 2, "#7a4a28"]]) {
			ctx.strokeStyle = col;
			ctx.lineWidth = lw;
			ctx.beginPath();
			ctx.moveTo(base.x, base.y);
			ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
			ctx.stroke();
		}
		ctx.strokeStyle = "#d9a35a";
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.moveTo(base.x, base.y);
		ctx.quadraticCurveTo(base.x + (mid.x - base.x) * .4, base.y + (mid.y - base.y) * .4, base.x + (mid.x - base.x) * .8, base.y + (mid.y - base.y) * .8);
		ctx.stroke();
		const rx = base.x + (mid.x - base.x) * .2;
		const ry = base.y + (mid.y - base.y) * .2;
		const rr = Math.max(14, this.w * .028);
		ctx.fillStyle = "#c8ced6";
		ctx.strokeStyle = "#3c4654";
		ctx.lineWidth = 2.5;
		ctx.beginPath();
		ctx.arc(rx - rr * .8, ry, rr, 0, TAU);
		ctx.fill();
		ctx.stroke();
		const spin = v.reeling ? v.time * 14 : 0;
		ctx.strokeStyle = "#3c4654";
		ctx.beginPath();
		ctx.moveTo(rx - rr * .8, ry);
		ctx.lineTo(rx - rr * .8 + Math.cos(spin) * rr * .8, ry + Math.sin(spin) * rr * .8);
		ctx.stroke();
		ctx.fillStyle = "#ff8a2a";
		ctx.beginPath();
		ctx.arc(rx - rr * .8 + Math.cos(spin) * rr * .8, ry + Math.sin(spin) * rr * .8, rr * .22, 0, TAU);
		ctx.fill();
		ctx.restore();
	}
	drawLine(ctx, v, tip) {
		let end = null;
		let slack = .5;
		if (v.phase === "casting") {
			const far = this.floatAt(15);
			const k = Math.min(1, v.cast);
			const arc = Math.sin(k * Math.PI) * this.h * .28;
			end = {
				x: tip.x + (far.x - tip.x) * k,
				y: tip.y + (far.y - tip.y) * k - arc
			};
			if (k < 1) drawFloat(ctx, end.x, end.y, far.s * .9, 0);
			slack = .8;
		} else if (v.phase === "wait" || v.phase === "bite" || v.phase === "landed" || v.phase === "lost") {
			const f = this.floatAt(v.phase === "landed" ? .6 : v.dist);
			end = {
				x: f.x,
				y: f.y - f.s * .5
			};
			slack = v.phase === "bite" ? .35 : .55;
			if (v.phase === "landed") end = {
				x: tip.x - 6,
				y: tip.y + this.h * .12
			};
		} else if (v.phase === "fight") {
			const f = this.floatAt(v.dist);
			end = {
				x: f.x,
				y: f.y - f.s * .5
			};
			slack = Math.max(0, 1 - v.tension * 1.15);
		} else if (v.phase === "charging" || v.phase === "ready") {
			end = {
				x: tip.x - this.w * .03,
				y: tip.y + this.h * .2
			};
			slack = .8;
		}
		if (!end) return;
		const sag = slack * (this.h * .12 + Math.abs(end.x - tip.x) * .1);
		const jitter = v.phase === "fight" && v.tension > .85 ? Math.sin(v.time * 60) * 3 * (v.tension - .8) * 5 : 0;
		const cx = (tip.x + end.x) / 2;
		const cy = (tip.y + end.y) / 2 + sag + jitter;
		if (v.snapped > 0) {
			const k = Math.min(1, v.snapped);
			ctx.strokeStyle = "rgba(255,255,255,0.9)";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(tip.x, tip.y);
			ctx.quadraticCurveTo(tip.x - this.w * .05, tip.y + this.h * .12 * k, tip.x - this.w * .02 * k, tip.y + this.h * .3 * k);
			ctx.stroke();
			return;
		}
		const hot = v.phase === "fight" ? Math.max(0, Math.min(1, (v.tension - .7) / .3)) : 0;
		ctx.save();
		ctx.lineCap = "round";
		ctx.strokeStyle = `rgb(255,${Math.round(255 - 150 * hot)},${Math.round(255 - 170 * hot)})`;
		ctx.lineWidth = 1.6 + hot * 2.4 + (v.phase === "fight" ? v.tension * 1.2 : 0);
		ctx.shadowColor = hot > .4 ? "rgba(255,60,60,0.8)" : "rgba(0,30,60,0.35)";
		ctx.shadowBlur = hot > .4 ? 8 : 2;
		ctx.beginPath();
		ctx.moveTo(tip.x, tip.y);
		ctx.quadraticCurveTo(cx, cy, end.x, end.y);
		ctx.stroke();
		ctx.restore();
		if (v.phase === "landed" && v.fish) {
			const k = Math.min(1, v.lift);
			const len = fishPixels(v.fish.grams, this.w, this.h) * 1.4;
			const p = {
				x: end.x,
				y: end.y + len * .42
			};
			const rot = Math.PI / 2 - .3 + Math.sin(v.time * 9) * .12 * (1 - k * .3);
			const look = v.fish.v;
			const art = picture(variantArt(v.fish.id, look)) ?? picture(fishArt(v.fish.id));
			if (art) {
				const big = look === "monster" ? 1.35 : 1;
				const fh = len * big * (art.naturalHeight / art.naturalWidth);
				ctx.save();
				ctx.translate(p.x, p.y - Math.sin(k * 1.6) * 6);
				ctx.rotate(rot);
				ctx.filter = lookFilter(look);
				if (look === "glow") {
					ctx.shadowColor = "rgba(140,220,255,0.95)";
					ctx.shadowBlur = 24;
				}
				ctx.drawImage(art, -len * big / 2, -fh / 2, len * big, fh);
				ctx.filter = "none";
				ctx.shadowBlur = 0;
				const hat = look === "monster" ? picture("crown") : look === "santa" ? picture("santa-hat") : null;
				if (hat) {
					const hw = len * .32;
					ctx.drawImage(hat, len * big * .5 - hw * .9, -fh / 2 - hw * .4, hw, hw * (hat.naturalHeight / hat.naturalWidth));
				}
				ctx.restore();
				if (look === "shiny" && !still()) drawSparkles(ctx, p.x, p.y, len * .7, v.time);
			} else drawFish(ctx, v.fish.id, p.x, p.y - Math.sin(k * 1.6) * 6, len, {
				rot,
				wag: Math.sin(v.time * 14)
			});
		}
	}
	/** The cast's power arc by the rod. */
	drawPower(ctx, v) {
		if (v.phase !== "charging") return;
		const cx = this.w * (this.w < 600 ? .5 : .6);
		const cy = this.h * .62;
		const r = Math.min(this.w, this.h) * .11;
		ctx.save();
		ctx.lineCap = "round";
		ctx.lineWidth = r * .34;
		ctx.strokeStyle = "rgba(255,255,255,0.4)";
		ctx.beginPath();
		ctx.arc(cx, cy, r, Math.PI * .75, Math.PI * 2.25);
		ctx.stroke();
		const g = v.power;
		ctx.strokeStyle = g > .85 ? "#ffd23a" : g > .5 ? "#9be86a" : "#7be0ff";
		ctx.beginPath();
		ctx.arc(cx, cy, r, Math.PI * .75, Math.PI * (.75 + 1.5 * g));
		ctx.stroke();
		ctx.restore();
	}
	drawShore(ctx) {
		const { w, h } = this;
		const dark = LOOKS[this.time].light;
		const mul = (c) => `rgb(${Math.round(c[0] * dark)},${Math.round(c[1] * dark)},${Math.round(c[2] * dark)})`;
		const still = reduced$1();
		const t = performance.now() / 1e3;
		if (this.spot === "wharf" || this.spot === "harbour") {
			const top = h * .9;
			ctx.fillStyle = mul([
				150,
				100,
				60
			]);
			ctx.fillRect(0, top, w, h - top);
			ctx.fillStyle = mul([
				185,
				130,
				78
			]);
			ctx.fillRect(0, top, w, h * .022);
			ctx.strokeStyle = "rgba(60,30,10,0.45)";
			ctx.lineWidth = 2;
			for (let i = 0; i < 9; i++) {
				const x = i / 8 * w;
				ctx.beginPath();
				ctx.moveTo(x * .9 + w * .05, top + h * .022);
				ctx.lineTo(x * 1.4 - w * .2, h);
				ctx.stroke();
			}
			for (let i = 0; i < 4; i++) {
				const x = w * (.05 + i * .32);
				ctx.fillStyle = mul([
					110,
					72,
					42
				]);
				ctx.fillRect(x, top - h * .05, w * .03, h * .07);
				ctx.fillStyle = mul([
					140,
					96,
					56
				]);
				ctx.fillRect(x, top - h * .05, w * .012, h * .07);
			}
			if (this.spot === "harbour") {
				ctx.fillStyle = mul([
					240,
					240,
					235
				]);
				ctx.beginPath();
				ctx.moveTo(0, top - h * .06);
				ctx.quadraticCurveTo(w * .25, top - h * .1, w * .3, top - h * .02);
				ctx.lineTo(0, top);
				ctx.fill();
				ctx.fillStyle = mul([
					220,
					60,
					50
				]);
				ctx.fillRect(0, top - h * .06, w * .28, h * .012);
				ctx.fillStyle = mul([
					255,
					160,
					40
				]);
				ctx.beginPath();
				ctx.arc(w * .1, hyBuoy(this), 7, 0, TAU);
				ctx.fill();
			}
		} else if (this.spot === "beach") {
			const wash = still ? 0 : Math.sin(t * .8) * h * .012;
			const top = h * .88 + wash;
			ctx.fillStyle = mul([
				245,
				220,
				150
			]);
			ctx.beginPath();
			ctx.moveTo(0, h * .84);
			ctx.quadraticCurveTo(w * .5, top - h * .02, w, h * .86);
			ctx.lineTo(w, h);
			ctx.lineTo(0, h);
			ctx.fill();
			ctx.strokeStyle = "rgba(255,255,255,0.85)";
			ctx.lineWidth = 5;
			ctx.beginPath();
			ctx.moveTo(0, h * .84);
			ctx.quadraticCurveTo(w * .5, top - h * .02, w, h * .86);
			ctx.stroke();
			ctx.fillStyle = mul([
				225,
				195,
				120
			]);
			for (let i = 0; i < 18; i++) {
				ctx.beginPath();
				ctx.arc(seeded(i) * w, h * (.9 + seeded(i + 30) * .09), 2 + seeded(i + 9) * 3, 0, TAU);
				ctx.fill();
			}
			ctx.fillStyle = mul([
				250,
				150,
				150
			]);
			ctx.beginPath();
			ctx.arc(w * .2, h * .95, 9, Math.PI, TAU);
			ctx.fill();
		} else if (this.spot === "rocks") {
			const rock = (x, y, rw, rh, c) => {
				ctx.fillStyle = mul(c);
				ctx.beginPath();
				ctx.moveTo(x, y + rh);
				ctx.bezierCurveTo(x, y + rh * .2, x + rw * .25, y, x + rw * .55, y + rh * .05);
				ctx.bezierCurveTo(x + rw * .9, y + rh * .1, x + rw, y + rh * .6, x + rw, y + rh);
				ctx.fill();
				ctx.fillStyle = "rgba(255,255,255,0.12)";
				ctx.fillRect(x + rw * .2, y + rh * .12, rw * .3, rh * .1);
			};
			rock(-w * .05, h * .82, w * .5, h * .2, [
				110,
				100,
				92
			]);
			rock(w * .3, h * .9, w * .4, h * .12, [
				138,
				126,
				112
			]);
			rock(w * .62, h * .84, w * .45, h * .2, [
				96,
				88,
				82
			]);
			ctx.fillStyle = mul([
				60,
				120,
				70
			]);
			for (let i = 0; i < 12; i++) ctx.fillRect(w * (.08 + i * .08), h * .97, 3, -h * .03);
			ctx.fillStyle = "rgba(255,255,255,0.55)";
			for (let i = 0; i < 6; i++) {
				const fx = w * (.1 + i * .16) + (still ? 0 : Math.sin(t + i) * 8);
				ctx.beginPath();
				ctx.ellipse(fx, h * (.83 + i % 2 * .04), w * .05, h * .008, 0, 0, TAU);
				ctx.fill();
			}
		} else {
			const top = h * .9;
			ctx.fillStyle = mul([
				232,
				236,
				240
			]);
			ctx.fillRect(0, top, w, h - top);
			ctx.fillStyle = mul([
				40,
				90,
				160
			]);
			ctx.fillRect(0, top, w, h * .012);
			ctx.strokeStyle = mul([
				250,
				250,
				250
			]);
			ctx.lineWidth = 5;
			ctx.beginPath();
			ctx.moveTo(0, top - h * .06);
			ctx.lineTo(w, top - h * .06);
			ctx.stroke();
			ctx.lineWidth = 3;
			for (let i = 0; i < 8; i++) {
				ctx.beginPath();
				ctx.moveTo(w * (i / 7), top - h * .06);
				ctx.lineTo(w * (i / 7), top);
				ctx.stroke();
			}
		}
	}
};
var hyBuoy = (s) => s.h * .6;
var still = reduced$1;
/** How long a fish is drawn at full scale, from its weight. */
function fishPixels(grams, w, h) {
	const kg = Math.min(40, grams / 1e3);
	return (30 + 62 * Math.sqrt(kg / 40)) * (Math.min(w, h * 1.1) / 420);
}
/** Where each spot's sign sits on the Dock picture, as percentages of the window, for a wide window (`l`) and a tall one (`p`). */
var BAY_POS = {
	deep: {
		l: [50, 36],
		p: [50, 34]
	},
	harbour: {
		l: [17, 56],
		p: [26, 48]
	},
	wharf: {
		l: [82, 52],
		p: [74, 50]
	},
	beach: {
		l: [30, 74],
		p: [28, 66]
	},
	rocks: {
		l: [68, 74],
		p: [72, 66]
	},
	river: {
		l: [8, 72],
		p: [14, 74]
	},
	wreck: {
		l: [80, 34],
		p: [78, 30]
	},
	pools: {
		l: [90, 80],
		p: [86, 80]
	}
};
/** The whole bay on the Dock screen: sky, far island, the sea, and a little picture for each spot under its sign. */
function drawBay(ctx, w, h, dpr, time, t, selected) {
	const portrait = h > w * 1.05;
	const still = reduced$1();
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	ctx.clearRect(0, 0, w, h);
	const painted = picture("dock-bay");
	const hy = h * (portrait ? .26 : .27);
	if (painted) {
		const k = Math.max(w / painted.naturalWidth, h / painted.naturalHeight);
		ctx.drawImage(painted, (w - painted.naturalWidth * k) / 2, (h - painted.naturalHeight * k) / 2, painted.naturalWidth * k, painted.naturalHeight * k);
		if (time !== "day") {
			ctx.fillStyle = time === "night" ? "rgba(6,16,50,0.55)" : time === "evening" ? "rgba(255,120,60,0.18)" : "rgba(255,190,140,0.14)";
			ctx.fillRect(0, 0, w, h);
		}
		return;
	}
	const L = LOOKS[time];
	drawSky(ctx, w, hy, time, t);
	drawGulls(ctx, w, hy, t, still);
	ctx.fillStyle = L.hill2;
	ctx.beginPath();
	ctx.moveTo(0, hy);
	ctx.lineTo(0, hy - hy * .25);
	ctx.bezierCurveTo(w * .15, hy - hy * .4, w * .3, hy - hy * .1, w * .45, hy);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = L.hill;
	ctx.beginPath();
	ctx.moveTo(w * .55, hy);
	ctx.bezierCurveTo(w * .7, hy - hy * .3, w * .9, hy - hy * .4, w, hy - hy * .12);
	ctx.lineTo(w, hy);
	ctx.fill();
	drawPohutukawa(ctx, w * .1, hy - hy * .13, Math.min(w, h) * .13, L.light);
	drawPohutukawa(ctx, w * .9, hy - hy * .04, Math.min(w, h) * .1, L.light);
	drawWater(ctx, w, h, hy, time, t, still);
	const at = (id) => {
		const p = BAY_POS[id][portrait ? "p" : "l"];
		return {
			x: p[0] / 100 * w,
			y: p[1] / 100 * h
		};
	};
	const u = Math.min(w, h * 1.4) / 700;
	const bob = (i) => still ? 0 : Math.sin(t * 1.6 + i) * 3 * u;
	const glow = (id, p) => {
		if (selected !== id) return;
		const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 110 * u);
		g.addColorStop(0, "rgba(255,240,150,0.65)");
		g.addColorStop(1, "rgba(255,240,150,0)");
		ctx.fillStyle = g;
		ctx.fillRect(p.x - 120 * u, p.y - 120 * u, 240 * u, 240 * u);
	};
	{
		const p = at("deep");
		glow("deep", p);
		ctx.fillStyle = "rgba(8,60,110,0.35)";
		ctx.beginPath();
		ctx.ellipse(p.x, p.y + 30 * u, 150 * u, 28 * u, 0, 0, TAU);
		ctx.fill();
		const y = p.y + 24 * u + bob(1);
		ctx.fillStyle = "#ffffff";
		ctx.strokeStyle = "#46607a";
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(p.x - 70 * u, y - 12 * u);
		ctx.lineTo(p.x + 76 * u, y - 12 * u);
		ctx.lineTo(p.x + 54 * u, y + 14 * u);
		ctx.lineTo(p.x - 56 * u, y + 14 * u);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#e8f1fa";
		ctx.fillRect(p.x - 18 * u, y - 36 * u, 44 * u, 24 * u);
		ctx.fillStyle = "#7be0ff";
		ctx.fillRect(p.x - 12 * u, y - 30 * u, 32 * u, 10 * u);
		ctx.fillStyle = "#e5392f";
		ctx.fillRect(p.x - 70 * u, y - 4 * u, 124 * u, 5 * u);
	}
	{
		const p = at("harbour");
		glow("harbour", p);
		const y = p.y + 22 * u + bob(2);
		ctx.fillStyle = "#9a6a3c";
		ctx.fillRect(p.x - 120 * u, p.y + 4 * u, 130 * u, 9 * u);
		ctx.fillStyle = "#6a4424";
		for (let i = 0; i < 4; i++) ctx.fillRect(p.x - 112 * u + i * 36 * u, p.y + 13 * u, 6 * u, 24 * u);
		ctx.fillStyle = "#ffffff";
		ctx.strokeStyle = "#46607a";
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(p.x + 14 * u, y - 6 * u);
		ctx.lineTo(p.x + 98 * u, y - 6 * u);
		ctx.quadraticCurveTo(p.x + 84 * u, y + 16 * u, p.x + 52 * u, y + 16 * u);
		ctx.quadraticCurveTo(p.x + 24 * u, y + 14 * u, p.x + 14 * u, y - 6 * u);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#e5392f";
		ctx.fillRect(p.x + 16 * u, y - 6 * u, 82 * u, 5 * u);
		ctx.fillStyle = "#ff9a2e";
		ctx.beginPath();
		ctx.arc(p.x + 128 * u, y + 6 * u + bob(3), 8 * u, 0, TAU);
		ctx.fill();
	}
	{
		const p = at("wharf");
		glow("wharf", p);
		ctx.fillStyle = "#b9824a";
		ctx.beginPath();
		ctx.moveTo(p.x + 30 * u, p.y + 70 * u);
		ctx.lineTo(p.x - 70 * u, p.y - 18 * u);
		ctx.lineTo(p.x - 40 * u, p.y - 22 * u);
		ctx.lineTo(p.x + 90 * u, p.y + 62 * u);
		ctx.closePath();
		ctx.fill();
		ctx.strokeStyle = "#6a4424";
		ctx.lineWidth = 2;
		ctx.stroke();
		ctx.fillStyle = "#6a4424";
		for (let i = 0; i < 4; i++) ctx.fillRect(p.x - 60 * u + i * 38 * u, p.y - 10 * u + i * 22 * u, 7 * u, 36 * u);
	}
	{
		const p = at("beach");
		glow("beach", p);
		ctx.fillStyle = "#f5dc96";
		ctx.beginPath();
		ctx.ellipse(p.x, p.y + 26 * u, 150 * u, 52 * u, 0, 0, TAU);
		ctx.fill();
		ctx.strokeStyle = "rgba(255,255,255,0.85)";
		ctx.lineWidth = 5;
		ctx.beginPath();
		ctx.ellipse(p.x, p.y + 26 * u, 152 * u, 54 * u, 0, Math.PI * 1.05, Math.PI * 1.95);
		ctx.stroke();
		ctx.fillStyle = "#e5392f";
		ctx.beginPath();
		ctx.arc(p.x + 70 * u, p.y + 4 * u, 28 * u, Math.PI, TAU);
		ctx.fill();
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.arc(p.x + 70 * u, p.y + 4 * u, 28 * u, Math.PI * 1.34, Math.PI * 1.67);
		ctx.lineTo(p.x + 70 * u, p.y + 4 * u);
		ctx.fill();
		ctx.strokeStyle = "#6a4424";
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.moveTo(p.x + 70 * u, p.y + 4 * u);
		ctx.lineTo(p.x + 70 * u, p.y + 44 * u);
		ctx.stroke();
	}
	{
		const p = at("rocks");
		glow("rocks", p);
		for (const [dx, dy, s, c] of [
			[
				-60,
				30,
				54,
				"#7c726a"
			],
			[
				10,
				20,
				70,
				"#8e8478"
			],
			[
				70,
				34,
				48,
				"#6a625c"
			],
			[
				-14,
				40,
				40,
				"#9a9084"
			]
		]) {
			ctx.fillStyle = c;
			ctx.beginPath();
			ctx.ellipse(p.x + dx * u, p.y + dy * u, s * u, s * .55 * u, 0, Math.PI, TAU);
			ctx.fill();
			ctx.fillRect(p.x + dx * u - s * u, p.y + dy * u, s * 2 * u, 6 * u);
		}
		ctx.fillStyle = "rgba(255,255,255,0.7)";
		ctx.beginPath();
		ctx.ellipse(p.x, p.y + 44 * u + bob(5), 120 * u, 9 * u, 0, 0, TAU);
		ctx.fill();
	}
}
//#endregion
//#region src/games/reel/sounds/bail-click.mp3?url
var bail_click_default = new URL("bail-click-CsZpaFWU.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/big-splash.mp3?url
var big_splash_default = new URL("big-splash-BQevNan7.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/coins.mp3?url
var coins_default = new URL("coins-Dz6lsk46.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/fish-flop.mp3?url
var fish_flop_default = new URL("fish-flop-C4lXkKvh.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/fish-splash.mp3?url
var fish_splash_default = new URL("fish-splash-Cog-PXIh.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/gull.mp3?url
var gull_default = new URL("gull-CdoXN9qg.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/line-out.mp3?url
var line_out_default = new URL("line-out-245RonS6.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/line-snap.mp3?url
var line_snap_default = new URL("line-snap-QDS0YjDF.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/line-strain.mp3?url
var line_strain_default = new URL("line-strain-WZDf1TeV.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/pier-lap.mp3?url
var pier_lap_default = new URL("pier-lap-QKhQjydA.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/plop.mp3?url
var plop_default = new URL("plop-WloynuWw.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/reel-drag.mp3?url
var reel_drag_default = new URL("reel-drag-BbHbJC8q.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/reel-wind.mp3?url
var reel_wind_default = new URL("reel-wind-Cjz4JR8P.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/rod-swish.mp3?url
var rod_swish_default = new URL("rod-swish-D366E7TL.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds/splash.mp3?url
var splash_default = new URL("splash-CUevNmLG.mp3", import.meta.url).href;
//#endregion
//#region src/games/reel/sounds.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./sounds/bail-click.mp3": bail_click_default,
	"./sounds/big-splash.mp3": big_splash_default,
	"./sounds/coins.mp3": coins_default,
	"./sounds/fish-flop.mp3": fish_flop_default,
	"./sounds/fish-splash.mp3": fish_splash_default,
	"./sounds/gull.mp3": gull_default,
	"./sounds/line-out.mp3": line_out_default,
	"./sounds/line-snap.mp3": line_snap_default,
	"./sounds/line-strain.mp3": line_strain_default,
	"./sounds/pier-lap.mp3": pier_lap_default,
	"./sounds/plop.mp3": plop_default,
	"./sounds/reel-drag.mp3": reel_drag_default,
	"./sounds/reel-wind.mp3": reel_wind_default,
	"./sounds/rod-swish.mp3": rod_swish_default,
	"./sounds/splash.mp3": splash_default
});
var urlOf = (name) => FILES[`./sounds/${name}.mp3`];
/** [start, length] in seconds of each take inside its file. */
var SLICES = {
	splash: [
		[.08, 1.604],
		[1.764, 2.2067],
		[4.0507, 2.2133],
		[6.344, 1.906]
	],
	gull: [
		[.08, 1.001],
		[1.161, 1.404],
		[2.645, .904],
		[3.629, 1.114],
		[4.823, 1.044],
		[5.947, .5267]
	],
	"big-splash": [[.08, 2.1477], [2.3077, 1.7777]],
	"rod-swish": [
		[.08, .404],
		[.564, .4453],
		[1.0893, .604],
		[1.7733, .424],
		[2.2773, .604]
	],
	"bail-click": [
		[.08, .164],
		[.324, .174],
		[.578, .144],
		[.802, .184]
	],
	"line-out": [[.08, .644]],
	plop: [[.08, .624], [.784, .264]],
	"line-snap": [
		[.08, .554],
		[.714, .504],
		[1.298, .504],
		[1.882, .504]
	],
	"fish-splash": [
		[.08, .464],
		[.624, .324],
		[1.028, .504],
		[1.612, 1.204],
		[2.896, 1.304]
	],
	"fish-flop": [
		[.08, 1.354],
		[1.514, .304],
		[1.898, .304],
		[2.282, .324]
	],
	coins: [[.08, 1.604]]
};
var LOOPS = [
	"pier-lap",
	"reel-wind",
	"reel-drag",
	"line-strain"
];
var buffers = /* @__PURE__ */ new Map();
/** Starts fetching and decoding a file (once). */
function load(name) {
	const have = buffers.get(name);
	if (have && have !== "loading" && have !== "failed") return have;
	if (have) return null;
	const url = urlOf(name);
	const ctx = sharedAudio();
	if (!url || !ctx || typeof fetch !== "function") return null;
	buffers.set(name, "loading");
	fetch(url).then((r) => r.arrayBuffer()).then((data) => new Promise((ok, no) => ctx.decodeAudioData(data, ok, no))).then((b) => buffers.set(name, b), () => buffers.set(name, "failed"));
	return null;
}
/** Fetches every sound now (call when the fishing screen opens, so the first splash isn't late). */
function preloadSounds() {
	for (const n of Object.keys(SLICES)) load(n);
	for (const n of LOOPS) load(n);
}
var take = 0;
/** Plays one take of a sound. `which` picks the take (otherwise they go round in turn); `rate` shifts the pitch a little. */
function playSlice(name, opts = {}) {
	const ctx = sharedAudio();
	const buf = load(name);
	if (!ctx || !buf) return;
	const takes = SLICES[name];
	const [start, len] = takes[(opts.which ?? take++) % takes.length];
	const src = ctx.createBufferSource();
	src.buffer = buf;
	src.playbackRate.value = opts.rate ?? 1;
	const g = ctx.createGain();
	const now = ctx.currentTime;
	const vol = opts.vol ?? .8;
	const dur = len / (opts.rate ?? 1);
	g.gain.setValueAtTime(0, now);
	g.gain.linearRampToValueAtTime(vol, now + .01);
	g.gain.setValueAtTime(vol, now + Math.max(.02, dur - .05));
	g.gain.linearRampToValueAtTime(0, now + dur);
	src.connect(g).connect(ctx.destination);
	src.start(now, start, len);
}
var running = /* @__PURE__ */ new Map();
/**
* Sets a looping sound's level (0 stops it fading out). The whole file loops. `rate` follows e.g. the crank speed.
* Cheap to call every frame.
*/
function setLoop(name, level, rate = 1) {
	const ctx = sharedAudio();
	if (!ctx) return;
	let r = running.get(name);
	if (!r) {
		if (level <= .001) return;
		const buf = load(name);
		if (!buf) return;
		const src = ctx.createBufferSource();
		src.buffer = buf;
		src.loop = true;
		const gain = ctx.createGain();
		gain.gain.value = 0;
		src.connect(gain).connect(ctx.destination);
		src.start();
		r = {
			src,
			gain
		};
		running.set(name, r);
	}
	r.gain.gain.setTargetAtTime(Math.max(0, Math.min(1, level)), ctx.currentTime, .06);
	r.src.playbackRate.setTargetAtTime(rate, ctx.currentTime, .1);
}
/** Fades every loop out (the screen is closing, the tab is hidden, sound switched off). */
function stopLoops() {
	for (const n of LOOPS) setLoop(n, 0);
}
//#endregion
//#region src/games/reel/PoolTrip.tsx
/**
* The Rock Pools trip: no casting and no fight. One rock for each cast slot; lift a rock, peek at the dark shape under it, answer
* the question, and a right answer scoops the creature into the bucket (the mermaid too). A wrong answer and it scuttles away.
* The server marks every answer; the trip finishes with an empty fight text for every slot (shared/reel/server.ts noFight).
*/
/** The Rock Pools' own music (made on James's PC); until it exists the game's own track keeps playing. */
var POOL_TRACK = trackUrl("game-reel-pools") ? "game-reel-pools" : null;
var shownQ = (q) => ({
	id: q.slot,
	parts: q.parts,
	spoken: q.spoken,
	prompt: q.prompt,
	choices: q.choices,
	choiceLabels: q.choiceLabels,
	maxLength: q.maxLength,
	input: q.input,
	figure: q.figure
});
var factOf = (parts, answer) => {
	if (!Number.isFinite(answer)) return "";
	return parts.some((p) => p.includes("?")) ? parts.map((p) => p.replace("?", String(answer))).join(" ") : `${parts.join(" ")} = ${answer}`;
};
var reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** A creature's picture: the painting (a dark silhouette with a CSS filter) or the drawn stand-in. */
function Creature({ id, size, dark = false, label }) {
	const url = artUrl(fishArt(id));
	if (url) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `rp-creature${dark ? " rp-creature--dark" : ""}`,
		src: url,
		width: size,
		height: Math.round(size * .65),
		alt: label ?? "",
		"aria-hidden": label ? void 0 : true
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishPic, {
		id,
		width: size,
		height: Math.round(size * .65),
		dark,
		label
	});
}
function PoolTrip({ backend, start, talk, onFinished, onLeave }) {
	const { soundOn } = useSound();
	useMusic(POOL_TRACK, true);
	const count = start.bites.length;
	const [rocks, setRocks] = (0, import_react.useState)(() => Array.from({ length: count }, () => "idle"));
	const [active, setActive] = (0, import_react.useState)(null);
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(null);
	const timers = (0, import_react.useRef)([]);
	const finishing = (0, import_react.useRef)(false);
	const sendRef = (0, import_react.useRef)(() => void 0);
	const later = (fn, ms) => {
		timers.current.push(setTimeout(fn, ms));
	};
	(0, import_react.useEffect)(() => {
		talk?.("Lift a rock and see who is hiding.");
		const list = timers.current;
		return () => list.forEach(clearTimeout);
	}, []);
	const snd = (name) => {
		if (soundOn) playSlice(name, { vol: .6 });
	};
	const backdrop = artUrl("spot-pools");
	const rockPic = artUrl("rock");
	const low = start.tide.tide === "low";
	const caughtIds = (0, import_react.useMemo)(() => rocks.flatMap((s, i) => s === "caught" ? [start.bites[i].fish] : []), [rocks, start.bites]);
	const lifted = rocks.filter((s) => s !== "idle").length;
	const allDone = rocks.every((s) => s === "caught" || s === "gone");
	const finish = () => {
		if (finishing.current) return;
		finishing.current = true;
		setSaving("saving");
		const fights = start.bites.map(() => "");
		const send = () => backend.finish(start.seed, fights).then((r) => {
			setSaving(null);
			later(() => onFinished(r), reduced() ? 0 : 900);
		}, () => setSaving("failed"));
		sendRef.current = () => {
			setSaving("saving");
			send();
		};
		send();
	};
	(0, import_react.useEffect)(() => {
		if (allDone && !finishing.current) later(finish, reduced() ? 0 : 1300);
	}, [allDone]);
	const lift = (i) => {
		if (rocks[i] !== "idle" || active !== null || finishing.current) return;
		setActive(i);
		setMsg(null);
		setRocks((r) => r.map((s, k) => k === i ? "peek" : s));
		snd("plop");
		if (!start.maths || !start.questions[i]) {
			later(() => settle(i, true), reduced() ? 0 : 700);
			return;
		}
		later(() => setAsking(i), reduced() ? 0 : 750);
	};
	const settle = (i, right) => {
		const id = start.bites[i].fish;
		setAsking(null);
		setRocks((r) => r.map((s, k) => k === i ? right ? "caught" : "gone" : s));
		setMsg(right ? {
			text: "Scooped!",
			good: true
		} : {
			text: "It scuttled away!",
			good: false
		});
		snd(right ? "coins" : "fish-splash");
		talk?.(right ? `Scooped! ${FISH[id].name}.` : "It scuttled away!");
		later(() => {
			setActive(null);
			setMsg(null);
		}, right ? 1500 : 1100);
	};
	const q = asking !== null ? start.questions[asking] : void 0;
	const activeFish = active !== null ? start.bites[active].fish : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rp",
		"data-spot": "pools",
		style: backdrop ? { backgroundImage: `url(${backdrop})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "rp-top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "rp-title",
						children: "Rock Pools"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rp-tide",
						role: "status",
						children: low ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🌊"
						}), " Low tide: 2 extra rocks!"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "Tap a rock to lift it." })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rp-count",
						"aria-label": `${lifted} of ${count} rocks lifted`,
						children: [
							lifted,
							"/",
							count
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "rp-grid",
				"aria-label": "Rocks",
				children: rocks.map((s, i) => {
					const id = start.bites[i].fish;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rp-cell",
						style: {
							["--dx"]: `${i * 37 % 11 - 5}px`,
							["--dy"]: `${i * 53 % 13 - 6}px`
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `rp-rock rp-rock--${s}`,
							disabled: s !== "idle" || active !== null && active !== i || saving !== null,
							onClick: () => lift(i),
							"aria-label": s === "idle" ? `Lift rock ${i + 1}` : s === "caught" ? `Rock ${i + 1}: ${FISH[id].name}, scooped` : s === "gone" ? `Rock ${i + 1}: it scuttled away` : `Rock ${i + 1}: lifting`,
							children: [s !== "idle" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rp-under",
								children: s === "peek" || s === "gone" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Creature, {
									id,
									size: 84,
									dark: true
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Creature, {
									id,
									size: 84,
									label: FISH[id].name
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rp-lid",
								children: rockPic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: rockPic,
									alt: "",
									"aria-hidden": "true",
									draggable: false
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rp-lid__shape",
									"aria-hidden": "true"
								})
							})]
						}), s === "caught" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rp-name",
							children: FISH[id].name
						})]
					}, i);
				})
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rp-msg rp-msg--${msg.good ? "good" : "bad"}`,
				role: "status",
				children: [msg.text, msg.good && activeFish && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rp-msg__sub",
					children: FISH[activeFish].name
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "rp-foot",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rp-bucket",
					"aria-label": `Bucket: ${caughtIds.length} ${caughtIds.length === 1 ? "creature" : "creatures"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rp-bucket__ico",
							"aria-hidden": "true",
							children: "🪣"
						}),
						caughtIds.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rp-bucket__empty",
							children: "Your bucket is empty"
						}),
						caughtIds.map((id, k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Creature, {
							id,
							size: 44,
							label: FISH[id].name
						}, k))
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rp-actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rb-btn rb-btn--ghost rb-btn--small",
						onClick: onLeave,
						children: "Back to the dock"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rb-btn rb-btn--play",
						onClick: finish,
						disabled: active !== null || saving !== null,
						children: allDone ? "Done" : "Done fishing"
					})]
				})]
			}),
			saving === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-confirm",
				role: "alertdialog",
				"aria-label": "Couldn’t save",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Your trip couldn’t be saved." }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Check the internet, then try again." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rb-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--play",
								autoFocus: true,
								onClick: () => sendRef.current(),
								children: "Try again"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--ghost",
								onClick: onLeave,
								children: "Dock"
							})]
						})
					]
				})
			}),
			q && asking !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shownQ(q),
				title: "Who is under the rock?",
				note: "A right answer scoops it up. A wrong answer and it scuttles away. Nothing is lost.",
				spot: "reel",
				onSubmit: async (value, ms) => {
					let r;
					try {
						r = await backend.answer(start.seed, q.slot, value, ms);
					} catch {
						r = {
							correct: false,
							answer: NaN
						};
					}
					return {
						correct: r.correct,
						fact: factOf(q.parts, r.answer),
						boxBefore: 0,
						boxAfter: 0,
						answer: r.answer,
						...r.correct ? { reward: "Scooped!" } : {}
					};
				},
				onDone: (res) => settle(asking, res.correct)
			})
		]
	});
}
//#endregion
//#region src/games/reel/Folk.tsx
/** Aunty Moana (the fish stand) and Tama (the tackle shed), drawn in code until their paintings (art/paint/moana.webp, tama.webp) arrive. */
function MoanaFace({ size = 72 }) {
	const painted = artUrl("moana");
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "rb-folk",
		src: painted,
		width: size,
		height: size,
		alt: "",
		"aria-hidden": "true"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "rb-folk",
		width: size,
		height: size,
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 64 C8 46 18 42 32 42 C46 42 56 46 56 64 Z",
				fill: "#e8574a",
				stroke: "#8a2a22",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M24 44 L32 56 L40 44",
				fill: "#fff",
				stroke: "#8a2a22",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "27",
				r: "16",
				fill: "#c98a5a",
				stroke: "#6a4326",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M15 26 C14 8 50 8 49 26 C46 16 18 16 15 26 Z",
				fill: "#2a1a14",
				stroke: "#14090a",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "46",
				cy: "14",
				r: "5",
				fill: "#ff6a8a",
				stroke: "#a82a52",
				strokeWidth: "1.2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "46",
				cy: "14",
				r: "1.8",
				fill: "#ffd23a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "26",
				cy: "28",
				r: "2.2",
				fill: "#1a1010"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "38",
				cy: "28",
				r: "2.2",
				fill: "#1a1010"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M25 35 C29 40 35 40 39 35",
				fill: "none",
				stroke: "#7a2a2a",
				strokeWidth: "2.2",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "22",
				cy: "33",
				r: "2.6",
				fill: "#f09a80",
				opacity: "0.6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "42",
				cy: "33",
				r: "2.6",
				fill: "#f09a80",
				opacity: "0.6"
			})
		]
	});
}
function TamaFace({ size = 72 }) {
	const painted = artUrl("tama");
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "rb-folk",
		src: painted,
		width: size,
		height: size,
		alt: "",
		"aria-hidden": "true"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "rb-folk",
		width: size,
		height: size,
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 64 C8 46 18 42 32 42 C46 42 56 46 56 64 Z",
				fill: "#2f8f6a",
				stroke: "#175238",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "26",
				y: "46",
				width: "12",
				height: "9",
				rx: "2",
				fill: "#ffd23a",
				stroke: "#b8860b",
				strokeWidth: "1.2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "28",
				r: "16",
				fill: "#b9794a",
				stroke: "#5e3a1e",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M14 22 C14 12 22 8 32 8 C42 8 50 12 50 22 Z",
				fill: "#ff9a2e",
				stroke: "#a85a0a",
				strokeWidth: "1.8"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "10",
				y: "20",
				width: "44",
				height: "5",
				rx: "2.5",
				fill: "#ffb84a",
				stroke: "#a85a0a",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "26",
				cy: "30",
				r: "2.2",
				fill: "#1a1010"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "38",
				cy: "30",
				r: "2.2",
				fill: "#1a1010"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M20 36 C22 46 42 46 44 36 C40 40 24 40 20 36 Z",
				fill: "#2a1a14"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M26 38 C29 41 35 41 38 38",
				fill: "none",
				stroke: "#fff",
				strokeWidth: "1.8",
				strokeLinecap: "round"
			})
		]
	});
}
//#endregion
//#region src/games/reel/HubButtons.tsx
/**
* Reel Bay covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"), so the
* way back to the hub and the sound switch sit on the game's own screens.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "rb-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "rb-btn rb-btn--ghost rb-hubbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "rb-btn rb-btn--ghost rb-hubbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "rb-btn rb-btn--ghost rb-hubbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "rb-btn rb-btn--ghost rb-hubbtn" })
		]
	});
}
//#endregion
//#region src/games/reel/words.ts
/**
* Every fixed line Reel Bay shows and Bella can say (docs/REEL-PLAN.md section 4.7): Gus the gull's guide and tips, How to play
* (its numbers read from shared/reel config and gear), the trip's short lines and the fish stand's. The screens use these
* words, and voiceLines.ts builds the clip list from the same functions, so text and clips can't drift. Maths questions,
* fish names and changing numbers are never read aloud.
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/reel/";
var pct = (x) => `${Math.round(x * 100)} percent`;
/** Gus's lines in the guided first trip and the first-time tips. */
var GUS = {
	hello: "Hi, I’m Gus! Welcome to Reel Bay. Let’s catch your first fish together!",
	dock: "Tap Go fishing. The Wharf is all ready for you.",
	cast: "Hold anywhere on the screen, then let go to cast.",
	castKeys: "Hold the space bar, then let go to cast.",
	wait: "Now wait. Watch the float for a bite!",
	bite: "A bite! Answer the question to hook the fish.",
	fight: "Hold to reel it in. Keep the line in the green zone!",
	fightKeys: "Hold the space bar to reel it in. Keep the line in the green zone!",
	surge: "It’s pulling hard! Let go for a moment and ease off.",
	slack: "The line is going slack. Hold to reel!",
	snapped: "Oh no, the line snapped! Ease off sooner next time.",
	escaped: "It threw the hook! Keep the line tight next time.",
	missed: "The fish stole the bait. Look at the answer, then try the next cast.",
	caught: "You caught one! Into the chilly bin it goes.",
	stand: "Aunty Moana buys your fish. Let’s sell them!",
	shed: "Tama sells better tackle. Each buy has one quick question.",
	shedBuy: "Better line, a faster reel and a bigger bait box all help you catch more.",
	night: "It’s dark! Some fish only bite at night.",
	skipped: "Guide skipped. You can replay it from How to play."
};
/** Short lines said or shown on a trip. */
var SHORT = {
	bite: "Bite!",
	strike: "Strike!",
	fishOn: "Fish on!",
	stolen: "It stole the bait!",
	easeOff: "Ease off!",
	reel: "Reel!",
	caught: "Caught!",
	newFish: "New fish!",
	newRecord: "New record!",
	tripDone: "That’s your last cast. Off to the fish stand!",
	gumboot: "An old gumboot! Funny."
};
var STAND = {
	hello: "Welcome to my fish stand!",
	noFish: "No fish this time. Try again, you’ll get one!",
	notChecked: "We couldn’t check that trip, so it wasn’t saved. Please try again."
};
var TIME_NAME = {
	morning: "Morning",
	day: "Day",
	evening: "Evening",
	night: "Night"
};
var TIME_ICON = {
	morning: "🌅",
	day: "☀️",
	evening: "🌇",
	night: "🌙"
};
/** What opens each locked spot. */
var SPOT_LOCK = {
	wharf: "",
	beach: "",
	rocks: "Finish one trip to open",
	harbour: `Buy the ${GEAR.boat.levels[1].label} to open`,
	deep: `Buy the ${GEAR.boat.levels[2].label} to open`,
	river: `Buy the ${GEAR.boat.levels[1].label} to open`,
	wreck: `Buy the ${GEAR.boat.levels[2].label} to open`,
	pools: "Get 10 kinds in your catch book, find the tide map, or buy reef boots"
};
var SPOT_BLURB = {
	wharf: "Fish from the old wooden wharf.",
	beach: "Cast from the golden sand.",
	rocks: "Reef fish hide in the rocks.",
	harbour: "Row out into the harbour.",
	deep: "Deep water, giant fish.",
	river: "Where the river meets the sea: eels and flounder.",
	wreck: "An old shipwreck full of secrets.",
	pools: "Lift rocks and scoop up crabs and critters."
};
/** How to play, one block per heading. Every number comes from the game's settings. */
function howToPlay() {
	return [
		{
			id: "spots",
			title: "Pick a spot and a time",
			text: `Tap a sign on the bay, then pick Morning, Day, Evening or Night. Different fish live in different water and bite best at different times. Night needs the lantern.`
		},
		{
			id: "cast",
			title: "Cast",
			text: "Hold anywhere on the screen, or hold the space bar. A power ring fills up. Let go to cast the float out onto the water."
		},
		{
			id: "bite",
			title: "Wait for a bite",
			text: "Watch the float bob. When it dives, a fish has bitten! The game stops and asks one maths question. A right answer hooks the fish. A wrong answer means it steals the bait, and the right answer is shown."
		},
		{
			id: "fight",
			title: "Reel it in",
			text: `Hold anywhere, hold the space bar, or hold the big Reel button to wind the line in. Watch the tension bar and keep the line in the green zone. In the zone the fish gets tired fastest.`
		},
		{
			id: "tension",
			title: "Too tight, too slack",
			text: `If the line stays too tight for ${FIGHT.snapSeconds} seconds it snaps. If it stays too slack for ${FIGHT.slackSeconds} seconds the fish throws the hook. When the fish surges and pulls hard, let go for a moment to ease off.`
		},
		{
			id: "card",
			title: "Catch card and fish log",
			text: "Every fish you land shows its picture, name, length, weight and coins. A new kind goes in your fish log, and a heavier one is a new record. Bronze, silver and gold medals show how big it was."
		},
		{
			id: "stand",
			title: "Aunty Moana’s fish stand",
			text: "At the end of the trip, Aunty Moana buys everything in your chilly bin for coins. Bigger fish earn more."
		},
		{
			id: "shed",
			title: "Tama’s tackle shed",
			text: `Spend coins on stronger line, a faster reel, a better rod and a bigger bait box. Buy the dinghy, the launch, a lantern and a fish finder. Each buy asks one quick question.`
		},
		{
			id: "first",
			title: "Your first trip",
			text: `Your first trip is at the Wharf in the morning with ${FIRST_TRIP.casts} casts. Gus guides you, and the fish can’t snap the line.`
		},
		{
			id: "gentle",
			title: "Gentle mode",
			text: `When your teacher turns on gentle mode, the green zone is much wider (from ${pct(GENTLE.band[0])} to ${pct(GENTLE.band[1])}) and the line never snaps.`
		},
		{
			id: "points",
			title: "Points",
			text: `Each finished trip earns points for the hub, and so does each new kind of fish, for your first 8 trips each day.`
		}
	];
}
/** Every next-step line the dock can say (collection.ts nextStep), except ones with a changing coin count. */
function nextStepLines() {
	const boat = GEAR.boat.levels;
	const line = GEAR.line.levels;
	return [
		"Go fishing at the Wharf",
		...[1, 2].map((i) => `Buy the ${boat[i].label} for ${boat[i].cost} coins to fish the ${i === 1 ? "Harbour" : "Deep"}`),
		...[1, 2].map((i) => `Buy ${line[i].label.replace(/ line$/, "")} line for ${line[i].cost} coins so bigger fish can’t snap it`),
		"Try the Rocks: different fish live there",
		"Fish at night with the lantern to find the conger eel",
		"Your fish log is full! Go for gold size medals",
		"You have all 4 map pieces! Go fishing to find the treasure chest",
		"Your crab pot is in the water. Pull it up at the Rock Pools",
		"Keep fishing: something is floating in the bay…",
		"The Rock Pools are open! Go and scoop up a crab",
		"Read the clue board on the wharf and go after a legend",
		`Buy the lantern for ${GEAR.lantern.levels[1].cost} coins to fish at night`,
		...FISH_IDS.filter((id) => (FISH[id].kind ?? "fish") === "fish").map((id) => `Find the ${FISH[id].name.toLowerCase()} to fill your catch book`),
		"Fish the Deep for a giant hāpuku"
	];
}
/** Spot names for signs. */
var spotName = (id) => SPOTS.find((s) => s.id === id)?.name ?? id;
var TIDE_NAME = {
	low: "Low tide",
	rising: "The tide is rising",
	high: "High tide",
	falling: "The tide is going out"
};
var WEATHER_ICON = {
	sun: "☀️",
	cloud: "☁️",
	rain: "🌧️",
	wind: "💨",
	fog: "🌫️"
};
/** A time of day in New Zealand, like "3:05 pm". */
function nzClock(ms) {
	return new Intl.DateTimeFormat("en-NZ", {
		hour: "numeric",
		minute: "2-digit",
		hour12: true,
		timeZone: "Pacific/Auckland"
	}).format(new Date(ms)).replace(/\s?([ap])\.?m\.?/i, (_, x) => ` ${x.toLowerCase()}m`);
}
//#endregion
//#region src/games/reel/ResultsScreen.tsx
/**
* Aunty Moana's fish stand, at the end of a trip: each fish in the chilly bin slides onto the counter, coins fly to the purse and
* count up, new kinds and records are called out, and the points show. Everything here is the server's: it replayed the fights.
* A trip the server could not check says so kindly.
*/
var reducedMotion$1 = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The badge for a catch's special look: "✨ Shiny!", "Monster size!", or its name. */
var variantBadge = (v) => v === "shiny" ? "✨ Shiny!" : v === "monster" ? "Monster size!" : v === "golden" ? "🌟 Golden!" : VARIANTS[v].name;
/** The extras a trip found, as cheerful lines (notes are shown separately so a riddle's answer can be tapped). */
function FoundList({ reply }) {
	const f = reply.found;
	const [open, setOpen] = (0, import_react.useState)({});
	const lines = [];
	if (f.pools) lines.push("🌊 The Rock Pools are open! Find them on the dock.");
	if (f.chest) lines.push(`🧰 You found the treasure chest! +${CHEST_REWARD.coins} coins and +${CHEST_REWARD.pearls} ${CHEST_REWARD.pearls === 1 ? "pearl" : "pearls"}`);
	if (f.pearls > 0 && !f.chest) lines.push(`🦪 ${f.pearls} ${f.pearls === 1 ? "pearl" : "pearls"} gained`);
	else if (f.pearls > 0) lines.push(`🦪 ${f.pearls} ${f.pearls === 1 ? "pearl" : "pearls"} gained in all`);
	for (const s of f.sets) lines.push(`🏅 Set finished: ${s}`);
	if (f.moana) lines.push(`🐚 Aunty Moana’s request is done! +${MOANA_REWARD.coins} coins and +${MOANA_REWARD.pearls} pearl`);
	if (f.trash > 0) lines.push(`♻️ ${f.trash} bits of rubbish recycled, +${f.recycleCoins} coins. That helps the Clean Bay meter!`);
	if (f.serpent) lines.push("🐉 You saw the friendly sea serpent!");
	if (f.potSet) lines.push("🦀 Your crab pot is in the water. Check it another day!");
	if (f.notes.length === 0 && lines.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-extras",
		"aria-label": "Found on this trip",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "rb-extras__h",
			children: "Found on this trip"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "rb-extras__list",
			children: [lines.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: l }, l)), f.notes.map((id, i) => {
				const n = NOTES.find((x) => x.id === id);
				if (!n) return null;
				const map = n.kind === "map" || n.kind === "tidemap";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: map ? "🗺️" : "📜"
					}),
					" ",
					map ? "" : "A note in a bottle: ",
					n.text,
					n.answer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rb-btn rb-btn--small rb-btn--ghost",
						"aria-expanded": !!open[i],
						onClick: () => setOpen((o) => ({
							...o,
							[i]: !o[i]
						})),
						children: open[i] ? n.answer : "Tap for the answer"
					})] })
				] }, `${id}-${i}`);
			})]
		})]
	});
}
var WHY = {
	missed: "stole the bait",
	snapped: "snapped the line",
	escaped: "got away"
};
/** "2 got away, 1 stole the bait": each reason once, with how many (not the same words over and over). */
var whyLost = (outcomes) => {
	const n = /* @__PURE__ */ new Map();
	for (const o of outcomes) n.set(o, (n.get(o) ?? 0) + 1);
	return [...n].map(([o, k]) => n.size === 1 && k === outcomes.length ? WHY[o] : `${k} ${WHY[o]}`).join(", ");
};
function ResultsScreen({ reply, onAgain, onDock, onShed, talk }) {
	const { soundOn } = useSound();
	const heading = (0, import_react.useRef)(null);
	const caught = reply?.results.filter((r) => r.outcome === "caught") ?? [];
	const lost = reply?.results.filter((r) => r.outcome !== "caught") ?? [];
	const [count, setCount] = (0, import_react.useState)(() => reducedMotion$1() ? caught.length : 0);
	const [coins, setCoins] = (0, import_react.useState)(() => reducedMotion$1() ? reply?.coins ?? 0 : 0);
	const [flying, setFlying] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		talk?.(!reply ? STAND.notChecked : caught.length === 0 ? STAND.noFish : STAND.hello);
		if (!reply || reducedMotion$1()) return;
		let i = 0;
		const id = setInterval(() => {
			if (i >= caught.length) {
				clearInterval(id);
				return;
			}
			const r = caught[i++];
			setCount(i);
			setCoins((c) => c + r.coins);
			setFlying((n) => n + 1);
			if (soundOn) playSlice(r.coins > 0 ? "coins" : "fish-flop", { vol: .7 });
		}, 750);
		return () => clearInterval(id);
	}, []);
	if (!reply) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "rb-stand",
		"aria-labelledby": "rb-stand-h",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rb-stand__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "rb-stand-h",
					className: "rb-h",
					tabIndex: -1,
					ref: heading,
					children: "Aunty Moana’s fish stand"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: STAND.notChecked }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rb-btn rb-btn--play rb-btn--big",
						"data-key": "enter",
						onClick: onAgain,
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rb-btn rb-btn--ghost",
						"data-key": "esc",
						onClick: onDock,
						children: "Dock"
					})]
				})
			]
		})
	});
	const shown = caught.slice(0, count);
	const heaviest = (r) => caught.every((c) => c.fish !== r.fish || c.grams < r.grams || c.grams === r.grams && c.slot >= r.slot);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rb-stand",
		"aria-labelledby": "rb-stand-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-awning",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "rb-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-top__title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: "rb-stand-h",
						className: "rb-logo",
						tabIndex: -1,
						ref: heading,
						children: ["Aunty Moana’s ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "fish stand" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-next",
						role: "status",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoanaFace, { size: 38 }),
							" ",
							caught.length === 0 ? STAND.noFish : STAND.hello
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-top__buttons",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rb-wallet rb-wallet--big",
						"aria-label": `${coins} coins from this trip`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-ico rb-ico--coin",
								"aria-hidden": "true"
							}),
							"+",
							coins
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-stand__counter",
				children: [
					shown.length === 0 && caught.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rb-dim rb-stand__wait",
						children: "Aunty Moana is looking in your chilly bin…"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "rb-stand__list",
						"aria-label": "Fish sold",
						children: shown.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rb-sold",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishPic, {
									id: r.fish,
									width: 120,
									height: 72,
									label: FISH[r.fish].name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "rb-sold__name",
									children: FISH[r.fish].name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "rb-sold__line",
									children: r.fish === "gumboot" ? "Old boot!" : `${fishLengthCm(r.fish, r.grams)} cm · ${(r.grams / 1e3).toFixed(r.grams < 1e3 ? 2 : 1)} kg`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "rb-sold__coins",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rb-ico rb-ico--coin",
										"aria-hidden": "true"
									}), r.coins]
								}),
								r.v && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-pill rb-pill--new",
									children: variantBadge(r.v)
								}),
								heaviest(r) && reply.newSpecies.includes(r.fish) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-pill rb-pill--new",
									children: "New fish!"
								}),
								heaviest(r) && reply.records.includes(r.fish) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-pill rb-pill--record",
									children: "New record!"
								})
							]
						}, r.slot))
					}),
					Array.from({ length: flying }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rb-flycoins",
						"aria-hidden": "true",
						children: [
							0,
							1,
							2
						].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rb-flycoin",
							style: {
								["--d"]: `${k * 90}ms`,
								["--x"]: `${(k - 1) * 28}px`
							}
						}, k))
					}, i))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-stand__foot",
				children: [
					count >= caught.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FoundList, { reply }),
					lost.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-lost",
						children: [
							lost.length === 1 ? "1 cast" : `${lost.length} casts`,
							" didn’t make it into the bin: ",
							whyLost(lost.map((r) => r.outcome)),
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rb-found",
						children: count >= caught.length && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-ico rb-ico--coin",
								"aria-hidden": "true"
							}),
							" You have ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: reply.progress.coins }),
							" coins to spend",
							reply.points > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								" · ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["+", reply.points] }),
								" ",
								reply.points === 1 ? "point" : "points"
							] })
						] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-row rb-row--end",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--play rb-btn--big",
								"data-key": "enter",
								onClick: onAgain,
								children: "Fish again"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn",
								"data-key": "s",
								onClick: onShed,
								children: "Tackle shed"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--ghost",
								"data-key": "esc",
								onClick: onDock,
								children: "Dock"
							})
						]
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/reel/FishingScreen.tsx
/**
* A trip (docs/REEL-PLAN.md section 4): a full-window canvas of the spot, one cast after another. Each cast goes
* ready (hold anywhere or Space) → charging a power ring → casting (let go) → waiting (the float bobs) → a bite (the float dives and
* the game stops for one maths question in the shared pop-up) → the fight (hold to reel, keep the tension in the green band) → the catch card.
* After the last cast the trip goes to the server, which replays every fight.
*
* The fight steps 30 times a second whatever the screen does (real time is added up and spent in 1/30 s steps, shared/reel/fight.ts).
* Every step's "reeling" is recorded and each fight's list goes to the server as encodeInputs() on finish. Steps are skipped only
* while nothing can happen: before the first press of a fight, while paused and while a question is open; a skipped step is
* never recorded, so the replay sees exactly the steps played here.
*/
/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
function factText(parts, answer) {
	if (!Number.isFinite(answer)) return "";
	return parts.some((p) => p.includes("?")) ? parts.map((p) => p.replace("?", String(answer))).join(" ") : `${parts.join(" ")} = ${answer}`;
}
var shown = (q) => ({
	id: q.slot,
	parts: q.parts,
	spoken: q.spoken,
	prompt: q.prompt,
	choices: q.choices,
	choiceLabels: q.choiceLabels,
	maxLength: q.maxLength,
	input: q.input,
	figure: q.figure
});
var STEP_MS = 1e3 / 30;
var MAX_STEPS_A_FRAME = 6;
/** The cast's power ring fills and empties in this many seconds. */
var CHARGE_SECONDS = 1.3;
var CAST_SECONDS = .8;
/** The float's view of the width of the tension scale: 1 (snaps) sits at 87% of the bar. */
var TENSION_SCALE = 1.15;
var touchDevice = () => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
var reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
function LineTrip({ backend, start, log, guide = false, talk = () => void 0, onGuideDone, seen, markSeen, onFinished, onLeave, autopilot = false }) {
	const { soundOn } = useSound();
	const soundRef = (0, import_react.useRef)(soundOn);
	soundRef.current = soundOn;
	const stageRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const needleRef = (0, import_react.useRef)(null);
	const staminaRef = (0, import_react.useRef)(null);
	const lineRef = (0, import_react.useRef)(null);
	const metresRef = (0, import_react.useRef)(null);
	const warnRef = (0, import_react.useRef)(null);
	const meterRef = (0, import_react.useRef)(null);
	const casts = start.bites.length;
	const G = (0, import_react.useRef)(null);
	if (G.current === null) G.current = {
		slot: 0,
		phase: "ready",
		paused: null,
		view: initialView(),
		hold: false,
		btn: false,
		key: false,
		t: 0,
		phaseT: 0,
		waitFor: 3,
		nextNibble: 1,
		fight: null,
		reels: [],
		started: false,
		acc: 0,
		fights: Array.from({ length: casts }, () => ""),
		outcomes: Array.from({ length: casts }, () => void 0),
		bin: [],
		seen: new Set(Object.keys(log)),
		best: Object.fromEntries(Object.entries(log).map(([k, v]) => [k, v?.bestG ?? 0])),
		finishing: false,
		reply: void 0,
		replied: false,
		wasReeling: false,
		slackT: 0,
		guideStep: guide ? "hello" : "done",
		lastLoop: 0,
		surgeSaid: false,
		doneT: 0,
		castPower: 0
	};
	const touchy = (0, import_react.useMemo)(touchDevice, []);
	const [hud, setHud] = (0, import_react.useState)({
		phase: "ready",
		prompt: touchy ? "Hold anywhere, let go to cast" : "Hold the mouse or space bar, let go to cast",
		band: [.3, .85],
		casts: Array.from({ length: casts }, () => void 0),
		caught: 0,
		coins: 0
	});
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [card, setCard] = (0, import_react.useState)(null);
	const [menu, setMenu] = (0, import_react.useState)(false);
	const [bubble, setBubble] = (0, import_react.useState)(null);
	const [tip, setTip] = (0, import_react.useState)(null);
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(null);
	const [savingWhy, setSavingWhy] = (0, import_react.useState)("");
	const [announce, setAnnounce] = (0, import_react.useState)("");
	const [guiding, setGuiding] = (0, import_react.useState)(guide);
	const guidingRef = (0, import_react.useRef)(guide);
	const talkRef = (0, import_react.useRef)(talk);
	talkRef.current = talk;
	const onFinishedRef = (0, import_react.useRef)(onFinished);
	onFinishedRef.current = onFinished;
	const sendRef = (0, import_react.useRef)(null);
	const bubbleTimer = (0, import_react.useRef)(void 0);
	const tipTimer = (0, import_react.useRef)(void 0);
	const bannerTimer = (0, import_react.useRef)(void 0);
	const goRef = (0, import_react.useRef)({
		hook: () => void 0,
		stolen: () => void 0,
		next: () => void 0
	});
	const say = (text, ms = 5e3) => {
		talkRef.current(text);
		setBubble(text);
		setAnnounce(text);
		clearTimeout(bubbleTimer.current);
		if (ms) bubbleTimer.current = setTimeout(() => setBubble(null), ms);
	};
	const tipsShown = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const showTip = (kind, text) => {
		if (tipsShown.current.has(kind) || seen?.(kind)) return;
		tipsShown.current.add(kind);
		markSeen?.([kind]);
		talkRef.current(text);
		setTip(text);
		clearTimeout(tipTimer.current);
		tipTimer.current = setTimeout(() => setTip(null), 7e3);
	};
	const showBanner = (text, kind, sub, ms = 1500) => {
		setBanner({
			text,
			sub,
			kind,
			key: Date.now()
		});
		clearTimeout(bannerTimer.current);
		bannerTimer.current = setTimeout(() => setBanner(null), ms);
	};
	const skipGuide = () => {
		guidingRef.current = false;
		setGuiding(false);
		G.current.guideStep = "done";
		setBubble(null);
		say(GUS.skipped, 3500);
		onGuideDone?.(true);
	};
	(0, import_react.useEffect)(() => {
		const typing = (t) => t instanceof HTMLElement && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
		const down = (e) => {
			const g = G.current;
			if (typing(e.target) || g.paused === "question") return;
			const k = e.key.toLowerCase();
			if (k === "p" || k === "escape" && !g.paused) {
				e.preventDefault();
				if (g.paused === null && !g.finishing) {
					g.paused = "menu";
					g.hold = g.key = g.btn = false;
					setMenu(true);
				}
				return;
			}
			if (k === "escape" && g.paused === "menu") {
				e.preventDefault();
				g.paused = null;
				setMenu(false);
				return;
			}
			if (e.key === " " || e.code === "Space") {
				if (g.paused) return;
				e.preventDefault();
				e.target?.blur?.();
				g.key = true;
			}
		};
		const up = (e) => {
			if (e.key === " " || e.code === "Space") G.current.key = false;
		};
		const clear = () => {
			const g = G.current;
			g.hold = g.key = g.btn = false;
		};
		const hide = () => {
			const g = G.current;
			if (document.hidden) {
				clear();
				if (g.paused === null && !g.finishing) {
					g.paused = "menu";
					setMenu(true);
				}
			}
		};
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", clear);
		document.addEventListener("visibilitychange", hide);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", clear);
			document.removeEventListener("visibilitychange", hide);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const stage = stageRef.current;
		const c2d = canvas?.getContext("2d");
		if (!canvas || !stage || !c2d) return;
		const g = G.current;
		const reduced = reducedMotion();
		const scene = new FishScene(start.spot, start.time);
		scene.weather = start.weather ?? "sun";
		const fx = new Fx(reduced);
		preload([spotArt(start.spot), "gus"]);
		preloadSounds();
		const resize = () => {
			const r = stage.getBoundingClientRect();
			const dpr = Math.min(2, window.devicePixelRatio || 1);
			const w = Math.max(1, Math.round(r.width));
			const h = Math.max(1, Math.round(r.height));
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			scene.resize(w, h, dpr);
		};
		resize();
		const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
		ro?.observe(stage);
		const snd = (name, vol = .8, rate = 1) => {
			if (soundRef.current) playSlice(name, {
				vol,
				rate
			});
		};
		let serpentSeen = false;
		const bite = () => start.bites[g.slot];
		const setPhase = (p) => {
			g.phase = p;
			g.phaseT = 0;
			g.view.phase = p;
			setHud((h) => ({
				...h,
				phase: p
			}));
		};
		const prompt = (text) => setHud((h) => h.prompt === text ? h : {
			...h,
			prompt: text
		});
		const floatXY = () => scene.floatAt(g.view.dist);
		const onDown = (e) => {
			if (e.target?.closest("[data-rbui]") || g.paused) return;
			g.hold = true;
			e.preventDefault();
		};
		const onUp = () => {
			g.hold = false;
		};
		stage.addEventListener("pointerdown", onDown);
		window.addEventListener("pointerup", onUp);
		window.addEventListener("pointercancel", onUp);
		const startCast = () => {
			setPhase("charging");
			g.view.power = 0;
			snd("bail-click", .6);
			prompt("Let go to cast!");
			if (g.guideStep === "cast") say("Now let go!", 2500);
		};
		const release = () => {
			g.castPower = g.view.power;
			setPhase("casting");
			g.view.cast = 0;
			snd("rod-swish", .8, .9 + g.castPower * .3);
			setTimeout(() => snd("line-out", .5), 140);
			prompt("");
		};
		const landed = () => {
			const f = scene.floatAt(15);
			fx.splash(f.x, f.y, .7);
			snd("plop", .8);
			g.view.dist = 15;
			g.waitFor = Math.min(7, Math.max(1.8, bite().waitSteps * DT));
			g.nextNibble = .9 + Math.random() * .7;
			setPhase("wait");
			prompt("Watch the float…");
			if (guidingRef.current && g.guideStep !== "done") {
				g.guideStep = "wait";
				say(GUS.wait, 0);
			}
			if (start.time === "night") showTip("night", GUS.night);
			if (start.serpent && !serpentSeen && g.slot === Math.min(1, casts - 1)) {
				serpentSeen = true;
				scene.showSerpent = true;
				showBanner("Look! The friendly sea serpent!", "plain", void 0, 2800);
				setAnnounce("Look! The friendly sea serpent!");
			}
		};
		const bites = () => {
			const f = floatXY();
			fx.splash(f.x, f.y, 1);
			snd("splash", .9);
			g.view.nibble = 0;
			setPhase("bite");
			prompt("");
			showBanner(SHORT.bite, "good", void 0, 900);
			setAnnounce(SHORT.bite);
		};
		const askOrHook = () => {
			const q = start.maths ? start.questions[g.slot] : void 0;
			if (!q) {
				goRef.current.hook();
				return;
			}
			g.paused = "question";
			g.hold = g.key = g.btn = false;
			setQuestion({
				q,
				slot: g.slot
			});
			if (guidingRef.current && g.guideStep !== "done") say(GUS.bite, 0);
			else talkRef.current(GUS.bite);
		};
		const hook = () => {
			const b = bite();
			if (noFight(b.fish)) {
				g.fights[g.slot] = "";
				g.outcomes[g.slot] = "caught";
				g.bin.push({
					fish: b.fish,
					grams: b.grams
				});
				g.view.fish = {
					id: b.fish,
					grams: b.grams,
					v: b.v
				};
				const f = floatXY();
				fx.splash(f.x, f.y, 1.2);
				snd("big-splash", .7);
				g.view.dist = .6;
				g.view.lift = 0;
				setHud((h) => ({
					...h,
					casts: [...g.outcomes],
					caught: g.bin.length,
					coins: g.bin.reduce((n, x) => n + fishCoins(x.fish, x.grams), 0)
				}));
				setPhase("landed");
				prompt("");
				showBanner("Marina the mermaid swims up and gives you a pearl!", "good", void 0, 3200);
				setAnnounce("Marina the mermaid swims up and gives you a pearl!");
				return;
			}
			g.fight = newFight(b, start.stats, {
				gentle: start.gentle,
				safe: start.firstTrip
			});
			g.reels = [];
			g.started = false;
			g.acc = 0;
			g.slackT = 0;
			g.hold = g.key = g.btn = false;
			g.view.fish = {
				id: b.fish,
				grams: b.grams,
				v: b.v
			};
			g.view.dist = g.fight.distance;
			g.view.tension = g.fight.tension;
			g.view.stamina = 1;
			g.view.surge = 0;
			g.view.snapped = 0;
			g.view.jump = 0;
			setHud((h) => ({
				...h,
				band: g.fight?.band ?? h.band
			}));
			setPhase("fight");
			prompt(touchy ? "Hold to reel!" : "Hold the mouse or space bar to reel!");
			showBanner(SHORT.fishOn, "good", void 0, 1100);
			talkRef.current(SHORT.fishOn);
			if (guidingRef.current && g.guideStep !== "done") {
				g.guideStep = "fight";
				say(touchy ? GUS.fight : GUS.fightKeys, 0);
			}
		};
		const stolen = () => {
			g.outcomes[g.slot] = "missed";
			g.fights[g.slot] = "";
			const f = floatXY();
			fx.splash(f.x, f.y, .6);
			snd("fish-splash", .7);
			g.view.fish = null;
			setHud((h) => ({
				...h,
				casts: [...g.outcomes]
			}));
			setPhase("lost");
			showBanner(SHORT.stolen, "bad", void 0, 1500);
			if (guidingRef.current) say(GUS.missed, 4e3);
		};
		const next = () => {
			g.slot++;
			g.view.fish = null;
			g.view.snapped = 0;
			g.view.lift = 0;
			g.view.dist = 15;
			if (g.slot >= casts) {
				finish();
				return;
			}
			g.hold = g.key = g.btn = false;
			setPhase("ready");
			prompt(touchy ? "Hold anywhere, let go to cast" : "Hold the mouse or space bar, let go to cast");
			if (guidingRef.current && g.guideStep !== "done") {
				g.guideStep = "cast";
				say(touchy ? GUS.cast : GUS.castKeys, 0);
			}
		};
		goRef.current = {
			hook,
			stolen,
			next
		};
		const endFight = (state) => {
			const b = bite();
			g.fights[g.slot] = encodeInputs(g.reels);
			g.hold = g.key = g.btn = false;
			setLoop("reel-wind", 0);
			setLoop("reel-drag", 0);
			setLoop("line-strain", 0);
			if (state === "caught") {
				g.outcomes[g.slot] = "caught";
				g.bin.push({
					fish: b.fish,
					grams: b.grams
				});
				const f = floatXY();
				fx.splash(f.x, f.y, 1.2);
				snd("big-splash", .7);
				g.view.dist = .6;
				g.view.lift = 0;
				setHud((h) => ({
					...h,
					casts: [...g.outcomes],
					caught: g.bin.length,
					coins: g.bin.reduce((n, x) => n + fishCoins(x.fish, x.grams), 0)
				}));
				setPhase("landed");
				prompt("");
			} else {
				g.outcomes[g.slot] = state === "snapped" ? "snapped" : "escaped";
				const f = floatXY();
				if (state === "snapped") {
					g.view.snapped = .01;
					snd("line-snap", .9);
					showBanner("The line snapped!", "bad", "Ease off sooner next time", 1800);
					if (guidingRef.current) say(GUS.snapped, 4e3);
					else showTip("snap", GUS.snapped);
				} else {
					fx.splash(f.x, f.y, 1);
					snd("fish-splash", .9);
					showBanner("It got away!", "bad", "The line was too slack", 1800);
					if (guidingRef.current) say(GUS.escaped, 4e3);
					else showTip("escape", GUS.escaped);
				}
				setHud((h) => ({
					...h,
					casts: [...g.outcomes]
				}));
				setPhase("lost");
				prompt("");
			}
		};
		const showCard = () => {
			const b = bite();
			const isNew = !g.seen.has(b.fish);
			const isRecord = !isNew && b.grams > (g.best[b.fish] ?? 0);
			g.seen.add(b.fish);
			g.best[b.fish] = Math.max(g.best[b.fish] ?? 0, b.grams);
			g.paused = "card";
			setCard({
				fish: b.fish,
				grams: b.grams,
				coins: fishCoins(b.fish, b.grams),
				isNew,
				isRecord,
				medal: sizeMedal(b.fish, b.grams),
				v: b.v
			});
			talkRef.current(GUS.caught);
			if (guidingRef.current && g.guideStep !== "done") g.guideStep = casts > 1 ? "cast" : "done";
		};
		const finish = () => {
			if (g.finishing) return;
			g.finishing = true;
			g.paused = "end";
			g.hold = g.key = g.btn = false;
			setSaving("saving");
			showBanner(SHORT.tripDone, "plain", void 0, 1600);
			const send = () => backend.finish(start.seed, g.fights).then((r) => {
				g.reply = r;
				setSaving(null);
			}, (e) => {
				setSavingWhy(e?.code === "busy" ? "The server is busy. Try again in a moment." : "Check the internet, then try again.");
				setSaving("failed");
			});
			sendRef.current = send;
			send();
		};
		cardDone.current = () => {
			g.paused = null;
			setCard(null);
			setBubble(null);
			next();
		};
		let raf = 0;
		let last = performance.now();
		const frame = (now) => {
			const real = Math.min(.1, (now - last) / 1e3);
			last = now;
			const v = g.view;
			const paused = g.paused !== null;
			const press = g.hold || g.key;
			if (!paused) {
				g.t += real;
				g.phaseT += real;
				const auto = autopilot && g.guideStep === "done";
				switch (g.phase) {
					case "ready":
						if (press || auto && g.phaseT > .6) startCast();
						break;
					case "charging": {
						const p = g.phaseT / CHARGE_SECONDS % 2;
						v.power = p < 1 ? p : 2 - p;
						if (!press && !auto || auto && g.phaseT > .9) release();
						break;
					}
					case "casting":
						v.cast = g.phaseT / CAST_SECONDS;
						if (v.cast >= 1) {
							v.cast = 1;
							landed();
						}
						break;
					case "wait":
						v.nibble = Math.max(0, v.nibble - real * 2.5);
						if (g.phaseT >= g.nextNibble && g.phaseT < g.waitFor - .9) {
							v.nibble = 1;
							g.nextNibble = g.phaseT + .8 + Math.random() * 1.3;
							const f = floatXY();
							fx.ripple(f.x, f.y + f.s * .1, 22);
							snd("plop", .28, 1.3);
						}
						if (g.phaseT >= g.waitFor) bites();
						break;
					case "bite":
						if (g.phaseT > .85) askOrHook();
						break;
					case "fight":
						fightFrame(real, press, auto);
						break;
					case "landed":
						v.lift = Math.min(1, g.phaseT / 1.3);
						if (g.phaseT < real * 1.5) snd("fish-flop", .8);
						if (g.phaseT > 1.3 && g.paused === null) showCard();
						break;
					case "lost":
						if (v.snapped > 0) v.snapped = Math.min(1, v.snapped + real * 1.2);
						if (g.phaseT > 1.9) next();
				}
				if (!g.finishing && g.phase === "wait" && Math.random() < real * .05) snd("gull", .25);
			}
			v.time = g.t;
			v.reeling = g.phase === "fight" && g.started && (press || g.btn || autopilot && g.guideStep === "done");
			fx.update(real);
			scene.draw(c2d, v, fx);
			const f = g.fight;
			if (g.phase === "fight" && f) {
				if (needleRef.current) needleRef.current.style.left = `${Math.min(100, Math.max(0, f.tension) / TENSION_SCALE * 100)}%`;
				if (staminaRef.current) staminaRef.current.style.width = `${Math.round((1 - f.stamina) * 100)}%`;
				if (lineRef.current) lineRef.current.style.width = `${Math.round((1 - Math.min(1, f.distance / 15)) * 100)}%`;
				if (metresRef.current) metresRef.current.textContent = `${Math.max(0, Math.round(f.distance))} m to go`;
				warnRef.current?.classList.toggle("rb-warn--on", f.surge > .45 && g.started);
				meterRef.current?.classList.toggle("rb-meter--hot", f.tension > .85);
			}
			if (now - g.lastLoop > 90) {
				g.lastLoop = now;
				const on = soundRef.current && !g.paused;
				if (on && (g.phase === "wait" || g.phase === "ready" || g.phase === "charging" || g.phase === "casting" || g.phase === "bite")) setLoop("pier-lap", .22);
				else setLoop("pier-lap", on ? .1 : 0);
				if (g.phase === "fight" && f && on && g.started) {
					setLoop("reel-wind", v.reeling ? .4 : 0, .8 + (f.reelSpeed ?? 1) * .25);
					setLoop("reel-drag", !v.reeling && f.surge > .25 ? Math.min(.5, f.surge * .6) : 0);
					setLoop("line-strain", f.tension > .85 ? Math.min(.7, (f.tension - .8) * 3.5) : 0);
				} else {
					setLoop("reel-wind", 0);
					setLoop("reel-drag", 0);
					setLoop("line-strain", 0);
				}
			}
			if (g.finishing && g.reply !== void 0 && !g.replied) {
				g.doneT += real;
				if (g.doneT > 1.4) {
					g.replied = true;
					onFinishedRef.current(g.reply);
				}
			}
			raf = requestAnimationFrame(frame);
		};
		/** The fight's fixed steps for this frame. */
		const fightFrame = (real, press, auto) => {
			const f = g.fight;
			if (!f) return;
			const v = g.view;
			if (!g.started && (press || g.btn || auto)) {
				g.started = true;
				prompt(touchy ? "Hold to reel. Let go to ease off." : "Hold to reel. Let go to ease off.");
				if (g.guideStep === "fight") setBubble(null);
			}
			if (g.started) {
				g.acc += real * 1e3;
				let steps = 0;
				while (g.acc >= STEP_MS && steps < MAX_STEPS_A_FRAME && f.state === "fighting") {
					g.acc -= STEP_MS;
					steps++;
					const reeling = auto ? botReel(f) : g.hold || g.key || g.btn;
					g.reels.push(reeling);
					stepFight(f, reeling);
					for (const ev of f.events) {
						const p = scene.fishSpot(v);
						if (ev === "surge") {
							snd("fish-splash", .55, .9);
							fx.splash(p.x, p.y, .6);
							if (!g.surgeSaid) {
								g.surgeSaid = true;
								if (guidingRef.current) say(GUS.surge, 4500);
								else showTip("surge", GUS.surge);
							}
						} else if (ev === "special") {
							const move = LEGEND_MOVES[bite().fish];
							if (move) showBanner(move, "good", void 0, 1500);
						} else if (ev === "jump") {
							v.jump = .001;
							fx.splash(p.x, p.y, 1.1);
							snd("big-splash", .55, 1.1);
						}
					}
				}
				if (steps >= MAX_STEPS_A_FRAME) g.acc = 0;
				v.tension = f.tension;
				v.dist = f.distance;
				v.surge = f.surge;
				v.stamina = f.stamina;
				if (v.jump > 0) v.jump = v.jump + real * 1.6 >= 1 ? 0 : v.jump + real * 1.6;
				g.slackT = f.tension < .14 ? g.slackT + real : 0;
				if (g.slackT > 1.6) {
					g.slackT = -9;
					if (guidingRef.current) say(GUS.slack, 3500);
					else showTip("slack", GUS.slack);
				}
				if (f.state !== "fighting") endFight(f.state);
			}
		};
		if (guide) say(`${GUS.hello}`, 6e3);
		if (guide) setTimeout(() => {
			if (guidingRef.current && g.guideStep === "hello") {
				g.guideStep = "cast";
				say(touchy ? GUS.cast : GUS.castKeys, 0);
			}
		}, 4200);
		else if (start.time === "night") showTip("night", GUS.night);
		raf = requestAnimationFrame(frame);
		return () => {
			stopLoops();
			cancelAnimationFrame(raf);
			ro?.disconnect();
			stage.removeEventListener("pointerdown", onDown);
			window.removeEventListener("pointerup", onUp);
			window.removeEventListener("pointercancel", onUp);
			clearTimeout(bubbleTimer.current);
			clearTimeout(tipTimer.current);
			clearTimeout(bannerTimer.current);
		};
	}, []);
	const cardDone = (0, import_react.useRef)(() => void 0);
	const g = G.current;
	(0, import_react.useEffect)(() => {
		if (!soundOn) stopLoops();
	}, [soundOn]);
	const openMenu = () => {
		if (g.paused || g.finishing) return;
		g.paused = "menu";
		g.hold = g.key = g.btn = false;
		setMenu(true);
	};
	const resume = () => {
		g.paused = null;
		setMenu(false);
	};
	const q = question?.q;
	const fighting = hud.phase === "fight";
	const [lo, hi] = hud.band;
	const note = `${spotName(start.spot)}${start.firstTrip ? ` · ${FIRST_TRIP.casts} casts` : ""}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-play",
		"data-phase": hud.phase,
		"data-spot": start.spot,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-stage",
				ref: stageRef,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					className: "rb-canvas",
					role: "img",
					"aria-label": `${note}. Hold to cast and to reel.`
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-hud rb-hud--left",
				"data-rbui": true,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rb-chip rb-chip--casts",
						role: "img",
						"aria-label": `Cast ${Math.min(casts, g.slot + 1)} of ${casts}`,
						children: hud.casts.map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `rb-bait${o ? ` rb-bait--${o}` : ""}${i === g.slot && !o ? " rb-bait--now" : ""}`,
							"aria-hidden": "true",
							children: o === "caught" ? "🐟" : o === "snapped" ? "✂️" : o === "escaped" ? "💨" : o === "missed" ? "🪝" : "•"
						}, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rb-chip rb-chip--coins",
						"aria-label": `${hud.caught} fish in the chilly bin worth ${hud.coins} coins`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rb-ico rb-ico--coin",
							"aria-hidden": "true"
						}), hud.coins]
					}),
					start.gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rb-chip",
						title: "Gentle mode",
						"aria-label": "Gentle mode",
						children: "🪶"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-hud rb-hud--right",
				"data-rbui": true,
				children: [guiding && !bubble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rb-btn rb-btn--small rb-btn--ghost",
					onClick: skipGuide,
					children: "Skip guide"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rb-btn rb-btn--small",
					onClick: openMenu,
					"aria-label": "Pause",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "⏸"
					}), " Pause"]
				})]
			}),
			fighting && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-fighthud",
				"data-rbui": true,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-meter",
						ref: meterRef,
						role: "img",
						"aria-label": "Line tension: keep the needle in the green zone",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-meter__slack",
								children: "Slack"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-meter__snap",
								children: "Snap!"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-meter__band",
								style: {
									left: `${lo / 1.15 * 100}%`,
									width: `${(hi - lo) / 1.15 * 100}%`
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-meter__danger",
								style: { left: `${1 / 1.15 * 100}%` }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-meter__needle",
								ref: needleRef
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-gauges",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rb-gauge",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-gauge__label",
									children: "Line in"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-gauge__bar",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rb-gauge__fill rb-gauge__fill--line",
										ref: lineRef
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-gauge__n",
									ref: metresRef,
									children: "15 m to go"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rb-gauge",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-gauge__label",
								children: "Fish tired"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-gauge__bar",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-gauge__fill rb-gauge__fill--tired",
									ref: staminaRef
								})
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-warn",
						ref: warnRef,
						role: "status",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⚠️"
							}),
							" ",
							SHORT.easeOff
						]
					})
				]
			}),
			fighting && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "rb-reelbtn",
				"data-rbui": true,
				"aria-label": "Reel. Hold to wind the line in.",
				onPointerDown: (e) => {
					e.currentTarget.setPointerCapture?.(e.pointerId);
					g.btn = true;
					e.preventDefault();
				},
				onPointerUp: () => {
					g.btn = false;
				},
				onPointerCancel: () => {
					g.btn = false;
				},
				onLostPointerCapture: () => {
					g.btn = false;
				},
				onKeyDown: (e) => {
					if (e.key === "Enter") g.btn = true;
				},
				onKeyUp: (e) => {
					if (e.key === "Enter") g.btn = false;
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🎣"
				}), " REEL"]
			}),
			hud.prompt && !menu && !question && !card && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-prompt",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-prompt__sub",
					children: spotName(start.spot)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-prompt__text",
					children: hud.prompt
				})]
			}),
			banner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rb-banner rb-banner--${banner.kind}`,
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-banner__text",
					children: banner.text
				}), banner.sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-banner__sub",
					children: banner.sub
				})]
			}, banner.key),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-talk",
				"data-rbui": true,
				children: [bubble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GusSays, {
					text: bubble,
					onSkip: guiding ? skipGuide : void 0
				}), tip && !bubble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
					prefix: "rb",
					who: "Gus",
					face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GusFace, { size: 44 }),
					say: tip,
					n: 0,
					of: 1,
					nextLabel: "Next",
					lastLabel: "Got it",
					closeLabel: "Close the tip",
					onNext: () => setTip(null),
					onClose: () => setTip(null)
				})]
			}),
			card && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-cardwrap",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "rb-card-h",
				"data-rbui": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rb-card__tag",
							children: card.isNew ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-pill rb-pill--new",
								children: SHORT.newFish
							}) : card.isRecord ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-pill rb-pill--record",
								children: SHORT.newRecord
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-pill",
								children: SHORT.caught
							})
						}),
						card.v && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rb-card__tag",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-pill rb-pill--new",
								children: variantBadge(card.v)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishPic, {
							id: card.fish,
							width: 220,
							height: 130,
							label: FISH[card.fish].name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "rb-card-h",
							className: "rb-card__name",
							tabIndex: -1,
							children: FISH[card.fish].name
						}),
						FISH[card.fish].reo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rb-card__reo",
							children: FISH[card.fish].reo
						}),
						card.fish === "gumboot" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rb-card__reo",
							children: SHORT.gumboot
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rb-card__stats",
							children: [
								fishLengthCm(card.fish, card.grams),
								" cm · ",
								(card.grams / 1e3).toFixed(card.grams < 1e3 ? 2 : 1),
								" kg"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rb-card__coins",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-ico rb-ico--coin",
									"aria-hidden": "true"
								}),
								" ",
								card.coins === 0 ? "No coins for this one" : `${card.coins} ${card.coins === 1 ? "coin" : "coins"}`,
								card.fish !== "gumboot" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `rb-medal rb-medal--${card.medal}`,
									children: [card.medal, " size"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rb-btn rb-btn--play rb-btn--big",
							"data-key": "enter",
							autoFocus: true,
							onClick: () => cardDone.current(),
							children: g.slot + 1 >= casts ? "To the fish stand" : "Next cast"
						})
					]
				})
			}),
			menu && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-confirm",
				role: "dialog",
				"aria-label": "Paused",
				"data-rbui": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Paused" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Take a breath. The fish waits for you." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rb-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--play",
								onClick: resume,
								autoFocus: true,
								children: "Keep fishing"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--ghost",
								onClick: onLeave,
								children: "Leave (not saved)"
							})]
						})
					]
				})
			}),
			saving === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-confirm",
				role: "alertdialog",
				"aria-label": "Couldn’t save",
				"data-rbui": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Your trip couldn’t be saved." }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: savingWhy }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rb-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--play",
								autoFocus: true,
								onClick: () => {
									setSaving("saving");
									sendRef.current?.();
								},
								children: "Try again"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--ghost",
								onClick: onLeave,
								children: "Dock"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-sr",
				"aria-live": "polite",
				children: announce
			}),
			q && question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(q),
				title: "Strike!",
				note: "A fish has bitten! The game is paused. A right answer hooks the fish. A wrong answer and it steals the bait.",
				spot: "reel",
				onSubmit: async (value, ms) => {
					let r;
					try {
						r = await backend.answer(start.seed, q.slot, value, ms);
					} catch {
						r = {
							correct: false,
							answer: NaN
						};
					}
					return {
						correct: r.correct,
						fact: factText(q.parts, r.answer),
						boxBefore: 0,
						boxAfter: 0,
						answer: r.answer,
						...r.correct ? { reward: SHORT.fishOn } : {}
					};
				},
				onDone: (res) => {
					g.paused = null;
					setQuestion(null);
					setBubble(null);
					if (res.correct) goRef.current.hook();
					else goRef.current.stolen();
				}
			})
		]
	});
}
/** A trip: the Rock Pools are lifted rock by rock (PoolTrip.tsx); every other spot is the canvas and the fight. */
function FishingScreen(props) {
	if (isPoolSpot(props.start.spot)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PoolTrip, {
		backend: props.backend,
		start: props.start,
		talk: props.talk,
		onFinished: props.onFinished,
		onLeave: props.onLeave
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LineTrip, { ...props });
}
//#endregion
//#region src/games/reel/CrabRace.tsx
/**
* Crab races: pick a crab from your catch book and race it against three rivals. With maths on, one question comes first (the
* same pop-up as the tackle shed). The server picks the finishing order; the screen only shows it.
*/
var PLACE = [
	"1st",
	"2nd",
	"3rd",
	"4th"
];
function CrabRace({ progress, backend, today, onProgress, onClose }) {
	const crabs = Object.keys(CRAB_SPEED).filter((id) => progress.log[id] !== void 0);
	const [crab, setCrab] = (0, import_react.useState)(crabs[0] ?? null);
	const [asked, setAsked] = (0, import_react.useState)(null);
	const [race, setRace] = (0, import_react.useState)(null);
	const [running, setRunning] = (0, import_react.useState)(false);
	const [finished, setFinished] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const pending = (0, import_react.useRef)(null);
	const closeRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => closeRef.current?.focus(), []);
	const left = Math.max(0, 3 - (progress.races.day === today ? progress.races.n : 0));
	const reduce = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const show = (r) => {
		setRace(r);
		setFinished(false);
		setRunning(false);
		requestAnimationFrame(() => requestAnimationFrame(() => setRunning(true)));
	};
	const slowest = race ? Math.max(...race.times) : 0;
	const secs = (t) => reduce ? .01 : Math.max(2, t * .55);
	(0, import_react.useEffect)(() => {
		if (!race) return;
		const id = setTimeout(() => setFinished(true), reduce ? 50 : secs(slowest) * 1e3 + 400);
		return () => clearTimeout(id);
	}, [race]);
	const fail = (e) => setMsg(e instanceof Error && e.message ? e.message : "That didn’t work. Please try again.");
	const go = async () => {
		if (!crab) return;
		setBusy(true);
		setMsg(null);
		setRace(null);
		try {
			const r = await backend.raceAsk(crab);
			if (r.ask) setAsked({
				crab,
				q: r.ask
			});
			else if (r.race) {
				onProgress(r.progress);
				show(r.race);
			}
		} catch (e) {
			fail(e);
		}
		setBusy(false);
	};
	const track = artUrl("race-track");
	const names = (who) => who === "you" ? race ? FISH[race.crab].name : "You" : who;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-pop",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "rb-race-h",
		onKeyDown: (e) => {
			if (e.key === "Escape" && !asked) onClose();
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rb-pop__card rb-racecard",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "rb-race-h",
					className: "rb-pop__h",
					children: "Crab races"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rb-dim rb-pop__sub",
					children: [
						"Races left that pay today: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: left }),
						" of ",
						3,
						". Prizes: ",
						RACE_COINS.map((c, i) => `${PLACE[i]} ${c}`).join(", "),
						" coins."
					]
				}),
				crabs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You need a crab in your catch book first. Try the Rock Pools or the crab pot!" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rb-crabpick",
					role: "group",
					"aria-label": "Pick your crab",
					children: crabs.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "rb-crab",
						"aria-pressed": crab === id,
						disabled: busy || running && !finished,
						onClick: () => {
							setCrab(id);
							setRace(null);
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishPic, {
								id,
								width: 72,
								height: 46
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: FISH[id].name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
								"aria-label": `Speed ${CRAB_SPEED[id]} of 5`,
								children: "⚡".repeat(CRAB_SPEED[id] ?? 1)
							})
						]
					}, id))
				}),
				msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rb-shed__msg rb-shed__msg--bad",
					role: "status",
					children: msg
				}),
				race && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rb-track",
					style: track ? { backgroundImage: `url(${track})` } : void 0,
					"data-running": running,
					children: race.order.map((who, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-lane",
						"data-you": who === "you",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-lane__name",
								children: names(who)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-runner",
								style: {
									transitionDuration: `${secs(race.times[i])}s`,
									left: running ? "calc(100% - 44px)" : "0%"
								},
								"aria-hidden": "true",
								children: "🦀"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-flag",
								"aria-hidden": "true",
								children: "🏁"
							})
						]
					}, who))
				}),
				race && finished && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rb-raceresult",
					role: "status",
					children: [
						race.place === 0 ? "You won! " : `You came ${PLACE[race.place]}. `,
						race.coins > 0 ? `You won ${race.coins} coins.` : "No coins this time. Only the first races of the day pay.",
						race.boosted ? " Your crab had a boost." : ""
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rb-dim rb-pop__sub",
					children: [
						"Rivals today: ",
						RACE_RIVALS.join(", "),
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rb-btn rb-btn--play",
						"data-key": "enter",
						disabled: !crab || busy || running && !finished,
						onClick: () => void go(),
						children: busy ? "…" : race ? "Race again" : "Race!"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						ref: closeRef,
						type: "button",
						className: "rb-btn rb-btn--ghost",
						"data-key": "esc",
						onClick: onClose,
						children: "Back to the dock"
					})]
				})
			]
		}), asked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			question: {
				id: asked.q.slot,
				parts: asked.q.parts,
				spoken: asked.q.spoken,
				prompt: asked.q.prompt,
				choices: asked.q.choices,
				choiceLabels: asked.q.choiceLabels,
				maxLength: asked.q.maxLength,
				input: asked.q.input,
				figure: asked.q.figure
			},
			title: "Ready to race?",
			note: "Answer the question and your crab runs.",
			spot: "reel",
			closeLabel: "Not now",
			onClose: () => {
				setAsked(null);
				setMsg("No problem. Your crab can race later.");
			},
			onSubmit: async (value, ms) => {
				let r = null;
				try {
					r = await backend.shopAnswer(value, ms);
				} catch (e) {
					fail(e);
				}
				if (r?.progress) onProgress(r.progress);
				if (r?.race) pending.current = r.race;
				const answer = r?.answer ?? NaN;
				return {
					correct: r?.correct === true || !!r?.race,
					fact: factText(asked.q.parts, answer),
					boxBefore: 0,
					boxAfter: 0,
					answer,
					...r?.race ? { reward: "Go!" } : {}
				};
			},
			onDone: () => {
				setAsked(null);
				const r = pending.current;
				pending.current = null;
				if (r) show(r);
				else setMsg("Not quite. Try again and your crab can still race.");
			}
		})]
	});
}
//#endregion
//#region src/games/reel/Dock.tsx
/**
* The Dock, Reel Bay's home screen: the whole bay as one picture (drawn in code, or James's painting), the five spots as big
* wooden signs on it, a time picker, the coins and fish log, Tama's tackle shed, and Gus with the next-step line. Locked spots
* say what opens them. A sign picks the spot; "Go fishing" starts the trip.
*/
function Dock({ loaded, onGo, onShed, onLog, onHowTo, busy, error, voice, talk, guideLine, backend, onProgress }) {
	const p = loaded.progress;
	const first = p.trips === 0;
	const [spot, setSpot] = (0, import_react.useState)(() => spotOpen(p, p.lastSpot) ? p.lastSpot : "wharf");
	const [time, setTime] = (0, import_react.useState)(() => timeOpen(p, p.lastTime) ? p.lastTime : "morning");
	const [bait, setBait] = (0, import_react.useState)(() => savedBait(p.gear));
	const [panel, setPanel] = (0, import_react.useState)(false);
	const [overlay, setOverlay] = (0, import_react.useState)(null);
	const [potDone, setPotDone] = (0, import_react.useState)(null);
	const [potBusy, setPotBusy] = (0, import_react.useState)(false);
	const [panelMsg, setPanelMsg] = (0, import_react.useState)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const wrapRef = (0, import_react.useRef)(null);
	const timeRef = (0, import_react.useRef)(time);
	const spotRef = (0, import_react.useRef)(spot);
	timeRef.current = first ? "morning" : time;
	spotRef.current = first ? "wharf" : spot;
	const { soundOn } = useSound();
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	(0, import_react.useEffect)(() => talk?.(loaded.nextStep), [loaded.nextStep, talk]);
	(0, import_react.useEffect)(() => {
		if (guideLine) talk?.(guideLine);
	}, [guideLine, talk]);
	(0, import_react.useEffect)(() => {
		preload(["dock-bay", "gus"]);
		const canvas = canvasRef.current;
		const wrap = wrapRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !wrap || !ctx) return;
		let w = 1;
		let h = 1;
		let dpr = 1;
		const resize = () => {
			const r = wrap.getBoundingClientRect();
			dpr = Math.min(2, window.devicePixelRatio || 1);
			w = Math.max(1, Math.round(r.width));
			h = Math.max(1, Math.round(r.height));
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
		};
		resize();
		const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
		ro?.observe(wrap);
		let raf = 0;
		const t0 = performance.now();
		const frame = (now) => {
			drawBay(ctx, w, h, dpr, timeRef.current, (now - t0) / 1e3, spotRef.current);
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			ro?.disconnect();
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!soundOn) return;
		const id = setInterval(() => {
			if (Math.random() < .4 && !document.hidden) playSlice("gull", { vol: .25 });
		}, 14e3);
		return () => clearInterval(id);
	}, [soundOn]);
	const chosenSpot = first ? "wharf" : spot;
	const chosenTime = first ? "morning" : time;
	const logged = speciesCount(p);
	const pools = isPoolSpot(chosenSpot);
	const chosenBait = bait === "plain" || p.gear[bait] > 0 ? bait : "plain";
	const list = p.gear.finder > 0 ? chances(chosenSpot, chosenTime, {
		day: loaded.today,
		bait: chosenSpot === "pools" ? "plain" : chosenBait,
		boost: loaded.boost
	}).filter((c) => FISH[c.fish].kind !== "legend").slice(0, 6) : [];
	const weather = loaded.weather?.[chosenTime];
	const tide = loaded.tide;
	const moana = loaded.moana;
	const moanaN = p.moana && p.moana.day === loaded.today ? p.moana.n : 0;
	const moanaDone = !!p.moana && p.moana.day === loaded.today && p.moana.done;
	const hasCrab = Object.keys(CRAB_SPEED).some((id) => p.log[id] !== void 0);
	const ownedLooks = LOOK_IDS.filter((id) => p.gear[id] > 0);
	const potReady = loaded.potReady && !potDone;
	const todayHas = !first;
	const spotLabel = SPOTS.find((s) => s.id === chosenSpot)?.name ?? "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rb-dock",
		"aria-labelledby": "rb-dock-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-dock__scene",
				ref: wrapRef,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					className: "rb-dock__canvas",
					"aria-hidden": "true"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "rb-top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-top__title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "rb-dock-h",
							className: "rb-logo",
							tabIndex: -1,
							ref: heading,
							children: ["Reel ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bay" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rb-next",
							role: "status",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GusFace, { size: 30 }),
								" ",
								loaded.nextStep
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-top__buttons",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rb-wallet",
								"aria-label": `${p.coins} coins to spend${p.pearls > 0 ? `, ${p.pearls} pearls` : ""}, ${logged} of ${FISH_IDS.length} fish in your fish log`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-ico rb-ico--coin",
									"aria-hidden": "true"
								}), p.coins] }), p.pearls > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "🦪"
									}),
									" ",
									p.pearls
								] })]
							}),
							todayHas && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rb-btn",
								"data-key": "t",
								"aria-expanded": panel,
								"aria-controls": "rb-today",
								onClick: () => setPanel((v) => !v),
								children: ["Today in the bay", (potReady || !moanaDone && moana) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-dot",
									"aria-label": " (news)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn",
								"data-key": "s",
								onClick: onShed,
								children: "Tackle shed"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rb-btn",
								"data-key": "l",
								onClick: onLog,
								children: [
									"Catch book ",
									logged,
									"/",
									FISH_IDS.length
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rb-btn rb-btn--ghost",
								"data-key": "i",
								onClick: onHowTo,
								"aria-label": "How to play",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-hide-phone",
									children: "How to play"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-show-phone",
									"aria-hidden": "true",
									children: "?"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-top__hub",
						children: [voice?.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rb-btn rb-btn--ghost rb-hubbtn",
							"aria-pressed": voice.on,
							onClick: () => voice.setOn(!voice.on),
							"aria-label": "Read aloud",
							title: voice.on ? "Read aloud is on: click to turn off" : "Read aloud is off: click to turn on",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: voice.on ? "🗣️" : "🔈"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
					})
				]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-error",
				role: "alert",
				children: error
			}),
			todayHas && panel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				id: "rb-today",
				className: "rb-today",
				"aria-label": "Today in the bay",
				children: [
					weather && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-today__row",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: WEATHER_ICON[weather]
							}),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								TIME_NAME[chosenTime],
								": ",
								WEATHERS[weather].name,
								"."
							] }),
							" ",
							WEATHERS[weather].what
						]
					}),
					tide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-today__row",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🌊"
							}),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [TIDE_NAME[tide.tide], "."] }),
							" Next low tide at ",
							nzClock(tide.nextLow),
							"."
						]
					}),
					moana && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-today__card",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							className: "rb-today__face",
							src: artUrl("moana"),
							alt: "",
							"aria-hidden": "true",
							onError: (e) => {
								e.currentTarget.style.display = "none";
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Aunty Moana asks" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: moana.text }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "rb-today__sub",
								children: [
									moanaDone ? "✅ Done! Thank you." : `${Math.min(moanaN, moana.n)} of ${moana.n} so far.`,
									" Reward: ",
									MOANA_REWARD.coins,
									" coins and ",
									MOANA_REWARD.pearls,
									" pearl."
								]
							})
						] })]
					}),
					loaded.cleanBay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-today__row",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "♻️"
							}),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								"Clean Bay: ",
								Math.min(loaded.cleanBay.n, loaded.cleanBay.goal),
								" of ",
								loaded.cleanBay.goal,
								"."
							] }),
							" Recycle trash to fill the meter.",
							loaded.boost && " Rare fish bite more today!"
						]
					}),
					!loaded.cleanBay && loaded.boost && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-today__row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "♻️"
						}), " Rare fish bite more today!"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-today__btns",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--small",
								onClick: () => setOverlay("clues"),
								children: "Clue board"
							}),
							backend && hasCrab && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--small",
								onClick: () => setOverlay("race"),
								children: "Crab races"
							}),
							backend && potReady && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--small rb-btn--play",
								disabled: potBusy,
								onClick: async () => {
									setPotBusy(true);
									setPanelMsg(null);
									try {
										const r = await backend.pullPot();
										onProgress?.(r.progress);
										setPotDone(r.catches.length === 0 ? "The pot was empty. Try again next time!" : `You pulled up ${r.catches.map((c) => FISH[c.fish].name).join(", ")}.${r.coins > 0 ? ` That is ${r.coins} coins.` : ""}${r.newSpecies.length > 0 ? " New ones for your catch book!" : ""}`);
									} catch (e) {
										setPanelMsg(e instanceof Error && e.message ? e.message : "That didn’t work. Please try again.");
									}
									setPotBusy(false);
								},
								children: potBusy ? "…" : "Pull up the crab pot"
							})
						]
					}),
					potDone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-today__row",
						role: "status",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🦀"
							}),
							" ",
							potDone
						]
					}),
					panelMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rb-error",
						role: "alert",
						children: panelMsg
					}),
					backend && ownedLooks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-looks",
						role: "group",
						"aria-label": "Boat look",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Boat look" }), ["", ...ownedLooks].map((id) => {
							const pic = id ? artUrl(`boat-${id}`) : artUrl("boat");
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rb-look",
								"aria-pressed": p.look === id,
								onClick: () => {
									backend.setLook(id).then((np) => onProgress?.(np), (e) => setPanelMsg(e instanceof Error ? e.message : "That didn’t work."));
								},
								children: [pic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: pic,
									alt: "",
									width: 40,
									height: 28,
									"aria-hidden": "true"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "⛵"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: id ? GEAR[id].name : "Plain" })]
							}, id || "plain");
						})]
					})
				]
			}),
			overlay === "clues" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClueBoard, {
				progress: p,
				onClose: () => setOverlay(null)
			}),
			overlay === "race" && backend && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrabRace, {
				progress: p,
				backend,
				today: loaded.today,
				onProgress: (np) => onProgress?.(np),
				onClose: () => setOverlay(null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "rb-signs",
				"aria-label": "Fishing spots",
				children: SPOTS.map((s, i) => {
					const open = spotOpen(p, s.id);
					const chosen = chosenSpot === s.id;
					const pos = BAY_POS[s.id];
					const locked = !open;
					const later = !locked && first && s.id !== "wharf";
					const disabled = locked || later;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "rb-signwrap",
						style: {
							["--lx"]: `${pos.l[0]}%`,
							["--ly"]: `${pos.l[1]}%`,
							["--px"]: `${pos.p[0]}%`,
							["--py"]: `${pos.p[1]}%`
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "rb-sign",
							"data-state": locked ? "locked" : later ? "later" : chosen ? "chosen" : "open",
							"aria-pressed": chosen,
							disabled: disabled || busy,
							"data-key": String(i + 1),
							"aria-label": `${s.name}${locked ? `. Locked: ${SPOT_LOCK[s.id]}` : later ? ". Opens after your first trip" : chosen ? ", chosen" : ""}`,
							onClick: () => setSpot(s.id),
							children: [
								!disabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(i + 1) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "rb-sign__name",
									children: [locked ? "🔒 " : "", s.name]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-sign__line",
									children: locked ? SPOT_LOCK[s.id] : later ? "After your first trip" : chosen ? "Chosen!" : SPOT_BLURB[s.id]
								})
							]
						})
					}, s.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-dockbar",
				children: [
					first ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-dockbar__first",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GusFace, { size: 34 }), " Your first trip is at the Wharf in the morning. Tap Go fishing!"]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rb-times",
						role: "group",
						"aria-label": "Time of day",
						children: TIMES.map((t) => {
							const open = timeOpen(p, t);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rb-time",
								"aria-pressed": time === t,
								disabled: !open || busy,
								onClick: () => setTime(t),
								"aria-label": `${TIME_NAME[t]}${open ? "" : ". Locked: needs the lantern"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: open ? TIME_ICON[t] : "🔒"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: TIME_NAME[t] }),
									!open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Needs the lantern" })
								]
							}, t);
						})
					}),
					!first && !pools && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BaitPicker, {
						gear: p.gear,
						value: chosenBait,
						onPick: (b) => {
							setBait(b);
							rememberBait(b);
						},
						disabled: busy
					}),
					list.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-finder",
						"aria-label": `Fish finder at ${spotLabel}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "📡"
							}),
							" Biting now: ",
							list.map((c) => `${FISH[c.fish].name} ${Math.round(c.share * 100)}%`).join(" · ")
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rb-btn rb-btn--play rb-btn--big rb-go",
						"data-key": "enter",
						disabled: busy,
						onClick: () => onGo(chosenSpot, chosenTime, first || pools ? "plain" : chosenBait),
						children: busy ? "Getting the rod…" : `Go fishing: ${spotLabel}, ${TIME_NAME[chosenTime]}`
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/reel/CatchBook.tsx
/** The Catch Book tab: cards grouped into sections, each with "x of y". */
var SHARKS = [
	"rig",
	"schoolshark",
	"elephantfish",
	"stingray",
	"eagleray",
	"mako"
];
var DEEP = [
	"hapuku",
	"bluenose",
	"albacore",
	"ling",
	"gemfish",
	"ribbonfish",
	"sunfish",
	"frostfish",
	"roughy"
];
var SECTIONS = [
	{
		name: "Fish",
		ids: FISH_IDS.filter((id) => kindOf(id) === "fish" && !SHARKS.includes(id) && !DEEP.includes(id))
	},
	{
		name: "Sharks and rays",
		ids: SHARKS
	},
	{
		name: "Deep sea",
		ids: DEEP
	},
	{
		name: "Rock pools",
		ids: FISH_IDS.filter((id) => kindOf(id) === "crab" || kindOf(id) === "critter")
	},
	{
		name: "Junk and trash",
		ids: FISH_IDS.filter((id) => kindOf(id) === "junk" || kindOf(id) === "trash")
	},
	{
		name: "Specials",
		ids: FISH_IDS.filter((id) => kindOf(id) === "special")
	},
	{
		name: "Legends",
		ids: FISH_IDS.filter((id) => kindOf(id) === "legend")
	}
];
var kg = (g) => `${(g / 1e3).toFixed(g < 1e3 ? 2 : 1)} kg`;
function CatchBook({ progress }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rb-book",
		children: SECTIONS.filter((s) => s.ids.length > 0).map((s) => {
			const got = s.ids.filter((id) => progress.log[id]).length;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rb-booksec",
				"aria-label": s.name,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "rb-booksec__h",
					children: [
						s.name,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							got,
							" of ",
							s.ids.length
						] })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "rb-logcards rb-logcards--book",
					children: s.ids.map((id) => {
						const e = progress.log[id];
						const f = FISH[id];
						const k = kindOf(id);
						const showSize = k !== "junk" && k !== "trash" && k !== "special";
						const looks = [...new Set(e?.v ?? [])];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rb-logcard",
							"data-seen": e ? true : void 0,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishPic, {
									id,
									width: 120,
									height: 72,
									dark: !e,
									label: e ? f.name : void 0
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "rb-logcard__name",
									children: e ? f.name : "?"
								}),
								e && f.reo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "rb-logcard__reo",
									children: f.reo
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "rb-logcard__line",
									children: e ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										e.n,
										" caught",
										showSize && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											" · best ",
											kg(e.bestG),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `rb-medal rb-medal--${e.medal}`,
												children: e.medal
											})
										] })
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rb-dim",
										children: "Not caught yet"
									})
								}),
								looks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "rb-looks",
									children: looks.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rb-look",
										"data-rare": VARIANTS[v].rare || void 0,
										children: VARIANTS[v].name
									}, v))
								}),
								e && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "rb-logcard__fact",
									children: f.fact
								}),
								e && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "rb-btn rb-btn--ghost rb-btn--small rb-hear",
									onClick: () => speak(f.fact, "voice/reel/"),
									children: "Hear it"
								}),
								!e && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "rb-logcard__hint",
									children: whereToFish(id)
								})
							]
						}, id);
					})
				})]
			}, s.name);
		})
	});
}
//#endregion
//#region src/games/reel/SetsTab.tsx
/** The Sets tab: each collection set with a progress bar and its reward. */
function SetsTab({ progress }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "rb-sets",
		children: SETS.map((s) => {
			const have = s.shinies ? Math.min(progress.shinies, s.shinies) : s.ids.filter((id) => progress.log[id]).length;
			const need = s.shinies ?? s.ids.length;
			const done = progress.sets.includes(s.id);
			const ready = !done && setDone(s, progress.log, progress.shinies);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rb-set",
				"data-done": done || void 0,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "rb-set__name",
						children: [
							s.name,
							" ",
							done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-set__done",
								children: "Done"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-set__what",
						children: [
							s.shinies ? `Catch ${s.shinies} shiny fish.` : `Catch all ${need} kinds.`,
							" ",
							have,
							" of ",
							need,
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rb-bar",
						role: "progressbar",
						"aria-valuemin": 0,
						"aria-valuemax": need,
						"aria-valuenow": have,
						"aria-label": `${s.name}: ${have} of ${need}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.round(have / need * 100)}%` } })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-set__reward",
						children: [
							"Reward: ",
							s.coins,
							" coins and ",
							1,
							" pearl",
							""
						]
					}),
					ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rb-set__what",
						children: "Finished! Your reward comes on your next trip."
					})
				]
			}, s.id);
		})
	});
}
//#endregion
//#region src/games/reel/NotesBook.tsx
/** The Notes tab: notes found in bottles, map pieces and the tide map. */
function NotesBook({ progress }) {
	const [shown, setShown] = (0, import_react.useState)([]);
	const found = NOTES.filter((n) => progress.notes.includes(n.id));
	const paper = artUrl("note");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-notes",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rb-next",
				children: [
					found.length,
					" of ",
					NOTES.length,
					" notes found. Map pieces: ",
					progress.mapPieces,
					" of 4."
				]
			}),
			found.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-dim",
				children: "No notes yet. Messages in bottles turn up when you fish."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "rb-notelist",
				children: found.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rb-note",
					style: paper ? { backgroundImage: `url(${paper})` } : void 0,
					children: [
						n.kind === "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rb-note__tag",
							children: [
								"Map piece ",
								n.id.replace("map", ""),
								" of 4"
							]
						}),
						n.kind === "tidemap" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rb-note__tag",
							children: "Tide map"
						}),
						(n.kind === "joke" || n.kind === "riddle" || n.kind === "fact") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rb-note__tag",
							children: n.kind === "joke" ? "Joke" : n.kind === "riddle" ? "Riddle" : "Fun fact"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rb-note__text",
							children: n.text
						}),
						n.answer && (shown.includes(n.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rb-note__answer",
							children: n.answer
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rb-btn rb-btn--ghost rb-btn--small",
							onClick: () => setShown((s) => [...s, n.id]),
							children: "Show answer"
						}))
					]
				}, n.id))
			})
		]
	});
}
//#endregion
//#region src/games/reel/TrophyWall.tsx
/** The Trophy wall tab: a grid of plaques. */
function TrophyWall({ progress: p }) {
	const legendsCaught = LEGENDS.filter((id) => p.log[id]).length;
	const monsters = Object.values(p.log).filter((e) => e?.v?.includes("monster")).length;
	const plaques = [
		{
			label: "Gold medals",
			value: String(p.golds),
			icon: "🥇",
			on: p.golds > 0
		},
		{
			label: "Monster kinds",
			value: String(monsters),
			icon: "🦈",
			on: monsters > 0
		},
		{
			label: "Rare looks",
			value: String(p.rareLooks),
			icon: "🌈",
			on: p.rareLooks > 0
		},
		{
			label: "Legends caught",
			value: `${legendsCaught} of ${LEGENDS.length}`,
			icon: "👑",
			on: legendsCaught > 0
		},
		{
			label: "Shinies",
			value: String(p.shinies),
			icon: "✨",
			on: p.shinies > 0
		},
		{
			label: "Treasure chests",
			value: String(p.chests),
			icon: "🧰",
			on: p.chests > 0
		},
		{
			label: "Sea serpent sightings",
			value: String(p.serpent),
			icon: "🐍",
			on: p.serpent > 0
		},
		{
			label: "Giants",
			value: String(p.giant),
			icon: "🐟",
			on: p.giant > 0
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "rb-plaques",
		children: plaques.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "rb-plaque",
			"data-on": q.on || void 0,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-plaque__icon",
					"aria-hidden": "true",
					children: q.icon
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-plaque__value",
					children: q.value
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-plaque__label",
					children: q.label
				})
			]
		}, q.label))
	});
}
//#endregion
//#region src/games/reel/Aquarium.tsx
/** The Aquarium tab: pick caught kinds and owned decorations, then save. */
function Aquarium({ progress, backend, onProgress }) {
	const [fish, setFish] = (0, import_react.useState)(progress.tank?.fish ?? []);
	const [deco, setDeco] = (0, import_react.useState)(progress.tank?.deco ?? []);
	const [state, setState] = (0, import_react.useState)("idle");
	(0, import_react.useEffect)(() => {
		setFish(progress.tank?.fish ?? []);
		setDeco(progress.tank?.deco ?? []);
	}, [progress.tank]);
	const caught = FISH_IDS.filter((id) => progress.log[id]);
	const owned = DECO_IDS.filter((id) => (progress.gear[id] ?? 0) > 0);
	const toggle = (list, v, set, max = 99) => {
		setState("idle");
		set(list.includes(v) ? list.filter((x) => x !== v) : list.length < max ? [...list, v] : list);
	};
	const save = async () => {
		if (!backend) return;
		setState("saving");
		try {
			const p = await backend.setTank(fish, deco);
			onProgress?.(p);
			setState("saved");
		} catch {
			setState("error");
		}
	};
	const back = artUrl("tank");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-aqua",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-tank",
				style: back ? { backgroundImage: `url(${back})` } : void 0,
				role: "img",
				"aria-label": `Your aquarium with ${fish.length} fish`,
				children: [fish.map((id, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-swimmer",
					style: {
						top: `${8 + i % 3 * 24}%`,
						animationDuration: `${9 + i * 2}s`,
						animationDelay: `${-i * 3}s`
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishPic, {
						id,
						width: 72,
						height: 44
					})
				}, id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-decos",
					children: deco.map((id) => {
						const url = artUrl(id);
						return url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: url,
							alt: "",
							className: "rb-deco"
						}, id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rb-deco rb-deco--text",
							children: GEAR[id].name
						}, id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rb-next",
				children: [
					"Fish in the tank: ",
					fish.length,
					" of ",
					6,
					". Tap a catch to add it or take it out."
				]
			}),
			caught.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-dim",
				children: "Catch something first, then you can put it in your tank."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "rb-pick",
				children: caught.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rb-pickbtn",
					"aria-pressed": fish.includes(id),
					onClick: () => toggle(fish, id, setFish, 6),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishPic, {
						id,
						width: 56,
						height: 34
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: FISH[id].name })]
				}) }, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-next",
				children: "Decorations"
			}),
			owned.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-dim",
				children: "Buy decorations at the tackle shed to put them in your tank."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "rb-pick",
				children: owned.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rb-pickbtn",
					"aria-pressed": deco.includes(id),
					onClick: () => toggle(deco, id, setDeco),
					children: [artUrl(id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: artUrl(id),
						alt: "",
						width: 40,
						height: 40
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: GEAR[id].name })]
				}) }, id))
			}),
			backend && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "rb-btn rb-btn--play",
				disabled: state === "saving",
				onClick: save,
				children: state === "saving" ? "Saving..." : "Save my tank"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "rb-next",
				children: state === "saved" ? "Saved!" : state === "error" ? "Could not save. Try again." : ""
			})
		]
	});
}
//#endregion
//#region src/games/reel/FishLog.tsx
/** The Catch Book: tabs for the cards, sets, notes, trophy wall and aquarium. */
var WHEN = {
	morning: "in the morning",
	day: "during the day",
	evening: "in the evening",
	night: "at night"
};
/**
* Where and when a fish bites best, for the "?" cards (James, 18 Dec 2026): the spot and time with the biggest share of bites,
* plus a second time at that spot when it is nearly as good. Display only, from the same numbers the bites use.
*/
function whereToFish(id) {
	const kind = kindOf(id);
	if (id === "gumboot") return "Turns up anywhere now and then, more often at night";
	if (kind === "legend") return "Read the clue board on the wharf";
	if (id === "chest") return "Find all 4 map pieces";
	if (id === "mermaid") return "She appears in the Harbour, the Deep and at the Shipwreck";
	if (kind === "junk") return "Turns up now and then, anywhere you fish";
	if (kind === "trash") return "Turns up now and then, more often on windy days";
	if (kind === "crab" || kind === "critter") return FISH[id].season === "spooky" ? "Scoop it up in the Rock Pools, near Halloween" : "Scoop it up in the Rock Pools";
	if (id === "bottle") return "Floats in now and then, anywhere you fish";
	let best = null;
	for (const spot of SPOT_IDS) for (const time of TIMES) {
		const share = chances(spot, time).find((c) => c.fish === id)?.share ?? 0;
		if (!best || share > best.share) best = {
			spot,
			time,
			share
		};
	}
	if (!best || best.share <= 0) return "Keep fishing!";
	const b = best;
	const next = TIMES.filter((t) => t !== b.time).map((time) => ({
		time,
		share: chances(b.spot, time).find((c) => c.fish === id)?.share ?? 0
	})).sort((x, y) => y.share - x.share)[0];
	const name = (spotById(b.spot)?.name ?? "").replace(/^The /, "the ");
	const both = next && next.share >= b.share * .9 ? [b.time, next.time].sort((x, y) => TIMES.indexOf(x) - TIMES.indexOf(y)) : null;
	return `Try ${name} ${!both ? WHEN[b.time] : both[0] === "morning" && both[1] === "evening" ? "in the morning or evening" : `${WHEN[both[0]]} or ${WHEN[both[1]]}`}`;
}
var TABS = [
	{
		id: "book",
		label: "Catch Book"
	},
	{
		id: "sets",
		label: "Sets"
	},
	{
		id: "notes",
		label: "Notes"
	},
	{
		id: "trophies",
		label: "Trophy wall"
	},
	{
		id: "tank",
		label: "Aquarium"
	}
];
function FishLog({ progress, onBack, backend, onProgress }) {
	const heading = (0, import_react.useRef)(null);
	const [tab, setTab] = (0, import_react.useState)("book");
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const n = speciesCount(progress);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rb-log",
		"aria-labelledby": "rb-log-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "rb-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-top__title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: "rb-log-h",
						className: "rb-logo",
						tabIndex: -1,
						ref: heading,
						children: ["Catch ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "book" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-next",
						children: [
							n,
							" of ",
							FISH_IDS.length,
							" kinds. Bronze, silver and gold show how big your best one was."
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-top__buttons",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rb-btn rb-btn--play",
						"data-key": "enter esc",
						onClick: onBack,
						children: "Back to the dock"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-tabs",
				role: "tablist",
				"aria-label": "Catch book pages",
				children: TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					id: `rb-tab-${t.id}`,
					"aria-selected": tab === t.id,
					"aria-controls": "rb-tabpanel",
					className: "rb-tab",
					onClick: () => setTab(t.id),
					children: t.label
				}, t.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				id: "rb-tabpanel",
				role: "tabpanel",
				"aria-labelledby": `rb-tab-${tab}`,
				className: "rb-tabpanel",
				children: [
					tab === "book" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatchBook, { progress }),
					tab === "sets" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SetsTab, { progress }),
					tab === "notes" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotesBook, { progress }),
					tab === "trophies" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWall, { progress }),
					tab === "tank" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Aquarium, {
						progress,
						backend,
						onProgress
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/reel/HowToPlay.tsx
/** How to play, on its own page. Every number is read from the game's settings (shared/reel config and gear via words.ts). */
function HowToPlay({ onBack, onReplayGuide, busy = false, talk }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rb-howto",
		"aria-labelledby": "rb-how-h",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "rb-top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-top__title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "rb-how-h",
					className: "rb-logo",
					tabIndex: -1,
					ref: heading,
					children: "How to play"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-top__buttons",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rb-btn rb-btn--ghost",
					disabled: busy,
					onClick: onReplayGuide,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GusFace, { size: 28 }), " Replay the guide"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rb-btn",
					"data-key": "enter esc",
					onClick: onBack,
					children: "Back"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rb-howto__body",
			children: howToPlay().map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rb-howto__card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "rb-h3",
					children: [h.title, talk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rb-say",
						"aria-label": `Read “${h.title}” to me`,
						onClick: () => talk(h.text),
						children: "🔈"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: h.text })]
			}, h.id))
		})]
	});
}
//#endregion
//#region src/games/reel/backend.ts
/**
* What Reel Bay's screens ask of the server: the calls of the `reel` function, exactly as shared/reel/server.ts reads them
* (`body.type`). The real school server is `liveReel` below (the named functions at the foot use it); the preview's trial
* backend runs the very same rules in the browser and implements the same `ReelBackend`. Nothing that counts is decided here:
* the server marks every bite's answer and replays every fight's inputs.
*/
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var ReelError = class extends Error {
	code;
	constructor(message, code) {
		super(message);
		this.code = code;
	}
};
function fromServer(send) {
	async function ask(body) {
		const r = await send(body);
		if (r.status === 200) return r.body;
		throw new ReelError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	return {
		load: async () => await ask({ type: "load" }),
		start: async (spot, time, bait) => await ask({
			type: "start",
			spot,
			time,
			...bait && bait !== "plain" ? { bait } : {}
		}),
		answer: async (seed, slot, value, ms) => await ask({
			type: "answer",
			seed,
			slot,
			value,
			ms
		}),
		finish: async (seed, fights) => {
			try {
				return await ask({
					type: "finish",
					seed,
					fights
				});
			} catch (e) {
				if (e instanceof ReelError && (e.code === "not-done" || e.code === "too-fast")) return null;
				throw e;
			}
		},
		shopAsk: async (item) => await ask({
			type: "shop",
			ask: item
		}),
		shopAnswer: async (value, ms) => await ask({
			type: "shop",
			answer: value,
			ms
		}),
		guideDone: async () => (await ask({ type: "guide" })).progress,
		raceAsk: async (crab) => await ask({
			type: "shop",
			race: crab
		}),
		pullPot: async () => await ask({ type: "pot" }),
		setTank: async (fish, deco) => (await ask({
			type: "tank",
			fish,
			deco
		})).progress,
		setLook: async (look) => (await ask({
			type: "look",
			look
		})).progress
	};
}
/** The real school server. */
var liveReel = fromServer((body) => askGameFunction("reel", body, "Reel Bay couldn’t be reached. Check the internet and try again.", 2e4));
//#endregion
//#region src/games/reel/TackleShed.tsx
/**
* Tama's tackle shed (docs/REEL-PLAN.md section 2): spend coins on line, reel, rod, bait box, boat, lantern and fish finder. Each buy
* asks one quick question first (the shared question pop-up): right buys it, wrong shows the answer and offers a new try. The
* server checks every buy. With maths off a buy goes straight through.
*/
var SHELVES = [
	{
		id: "tackle",
		name: "Tackle"
	},
	{
		id: "bait",
		name: "Baits and lures"
	},
	{
		id: "pools",
		name: "Rock pools"
	},
	{
		id: "tank",
		name: "Aquarium"
	},
	{
		id: "look",
		name: "Boat looks"
	}
];
/** Things you own once: the card says "Owned" after. */
var ONCE = [
	"bait",
	"pools",
	"tank",
	"look"
];
var stepWord = (id, level) => GEAR[id].levels[level]?.label ?? `level ${level}`;
function TackleShed({ progress, backend, firstTime, onProgress, onBack, onGo, mathsOn, talk, tipSeen, markTip }) {
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [asked, setAsked] = (0, import_react.useState)(null);
	const [tip, setTip] = (0, import_react.useState)(null);
	const [shelf, setShelf] = (0, import_react.useState)("tackle");
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const gear = progress.gear;
	/** The level just bought (from the server's reply), so the message names the new step, not the next one. */
	const boughtLevel = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!tipSeen("shed")) {
			markTip(["shed"]);
			talk?.(firstTime ? GUS.shed : GUS.shedBuy);
			setTip(firstTime ? GUS.shed : GUS.shedBuy);
		}
	}, []);
	const fail = (e) => {
		const text = e instanceof ReelError && e.code === "pearls" ? "Not enough pearls yet. Marina, finished sets and Aunty Moana give pearls." : e instanceof Error && e.message ? e.message : "That didn’t work. Please try again.";
		setMessage({
			text,
			tone: "bad"
		});
	};
	const buy = async (id) => {
		if (!gearById(id)) return;
		setBusy(id);
		setMessage(null);
		try {
			const r = await backend.shopAsk(id);
			if (r.ask) setAsked({
				item: id,
				q: r.ask
			});
			else {
				onProgress(r.progress);
				setMessage({
					text: `You got the ${stepWord(id, r.progress.gear[id])}!`,
					tone: "good"
				});
			}
		} catch (e) {
			fail(e);
		}
		setBusy(null);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rb-shed",
		"aria-labelledby": "rb-shed-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "rb-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-top__title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: "rb-shed-h",
						className: "rb-logo",
						tabIndex: -1,
						ref: heading,
						children: ["Tackle ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "shed" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rb-next",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TamaFace, { size: 34 }), " Tama: Better tackle catches bigger fish. Each buy has one quick question."]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rb-top__buttons",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rb-wallet",
							"aria-label": `${progress.coins} coins and ${progress.pearls} pearls to spend`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-ico rb-ico--coin",
								"aria-hidden": "true"
							}), progress.coins] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rb-pearl",
								"aria-label": `${progress.pearls} pearls`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "🦪"
									}),
									" ",
									progress.pearls
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rb-btn rb-btn--play",
							"data-key": "enter",
							onClick: onGo,
							children: "Back to the bay"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rb-btn rb-btn--ghost",
							"data-key": "esc",
							onClick: onBack,
							children: "Dock"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
					]
				})]
			}),
			tip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
				prefix: "rb",
				who: "Gus",
				face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GusFace, { size: 44 }),
				say: tip,
				n: 0,
				of: 1,
				inline: true,
				nextLabel: "Next",
				lastLabel: "Got it",
				closeLabel: "Close the tip",
				onNext: () => setTip(null),
				onClose: () => setTip(null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-live": "polite",
				children: message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: `rb-shed__msg rb-shed__msg--${message.tone}`,
					role: "status",
					children: [message.text, message.retry && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rb-btn rb-btn--small",
						onClick: () => void buy(message.retry),
						children: "Try again"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-tabs",
				role: "tablist",
				"aria-label": "Shelves",
				children: SHELVES.map((sh) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					className: "rb-tab",
					"aria-selected": shelf === sh.id,
					onClick: () => setShelf(sh.id),
					children: sh.name
				}, sh.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "rb-gear",
				role: "tabpanel",
				"aria-label": SHELVES.find((x) => x.id === shelf)?.name,
				children: GEAR_IDS.filter((id) => shelfOf(id) === shelf).map((id) => {
					const item = GEAR[id];
					const level = gear[id] | 0;
					const top = item.levels.length - 1;
					const next = nextLevel(gear, id);
					const price = priceOf(gear, id);
					const pearls = pearlsOf(gear, id);
					const coinsOk = price !== null && progress.coins >= price;
					const pearlsOk = progress.pearls >= pearls;
					const afford = coinsOk && pearlsOk;
					const once = ONCE.includes(shelfOf(id));
					const costWords = [price ? `${price} coins` : "", pearls ? `${pearls} pearls` : ""].filter(Boolean).join(" and ");
					const needWords = [!coinsOk && price !== null ? `${price - progress.coins} more coins` : "", !pearlsOk ? `${pearls - progress.pearls} more pearls` : ""].filter(Boolean).join(" and ");
					const cost = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [price ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rb-ico rb-ico--coin",
						"aria-hidden": "true"
					}), price] }) : null, pearls > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🦪"
						}),
						pearls
					] })] });
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rb-gearcard",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rb-gearcard__head",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-gearcard__name",
									children: item.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-pips",
									role: "img",
									"aria-label": `Level ${level} of ${top}`,
									children: Array.from({ length: top }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < level ? "rb-pip rb-pip--on" : "rb-pip" }, i))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "rb-gearcard__have",
								children: ["You have: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: once ? level > 0 ? "Owned" : "Not yet" : item.levels[level].label })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rb-gearcard__what",
								children: item.what
							}),
							next !== null && price !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rb-btn rb-btn--buy",
								disabled: busy !== null || !afford,
								onClick: () => void buy(id),
								"aria-label": afford ? `Buy ${next.label} for ${costWords}` : `${next.label} costs ${costWords}: you need ${needWords}`,
								children: busy === id ? "…" : afford ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Buy ", next.label] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rb-buy__price",
									children: cost
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: next.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "rb-buy__price",
									children: [
										cost,
										" · need ",
										needWords
									]
								})] })
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rb-maxed",
								children: once ? "Owned" : "Best one!"
							})
						]
					}, id);
				})
			}),
			!mathsOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-dim",
				children: "Your teacher has maths off, so buying needs no question."
			}),
			asked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: {
					id: asked.q.slot,
					parts: asked.q.parts,
					spoken: asked.q.spoken,
					prompt: asked.q.prompt,
					choices: asked.q.choices,
					choiceLabels: asked.q.choiceLabels,
					maxLength: asked.q.maxLength,
					input: asked.q.input,
					figure: asked.q.figure
				},
				title: `Buy ${nextLevel(gear, asked.item)?.label ?? gearById(asked.item)?.name ?? "it"}?`,
				note: `A right answer buys it for ${[priceOf(gear, asked.item) ? `${priceOf(gear, asked.item)} coins` : "", pearlsOf(gear, asked.item) ? `${pearlsOf(gear, asked.item)} pearls` : ""].filter(Boolean).join(" and ")}.`,
				spot: "reel",
				onClose: () => {
					setAsked(null);
					setMessage({
						text: "No problem. Your coins are safe.",
						tone: "plain"
					});
				},
				closeLabel: "Not now",
				onSubmit: async (value, ms) => {
					let r = null;
					try {
						r = await backend.shopAnswer(value, ms);
					} catch (e) {
						fail(e);
					}
					if (r?.progress) {
						onProgress(r.progress);
						if (r.correct) boughtLevel.current = r.progress.gear[asked.item];
					}
					const answer = r?.answer ?? NaN;
					return {
						correct: r?.correct === true,
						fact: factText(asked.q.parts, answer),
						boxBefore: 0,
						boxAfter: 0,
						answer,
						...r?.correct ? { reward: "Bought!" } : {}
					};
				},
				onDone: (res) => {
					const item = asked.item;
					setAsked(null);
					if (res.correct) setMessage({
						text: `You got the ${stepWord(item, boughtLevel.current ?? gear[item] | 0)}!`,
						tone: "good"
					});
					else setMessage((m) => m ?? {
						text: `Not quite. ${res.fact ? `${res.fact}. ` : ""}Want to try again?`,
						tone: "bad",
						retry: item
					});
				}
			})
		]
	});
}
//#endregion
//#region src/games/reel/voiceLines.ts
/**
* Every line Bella says in Reel Bay (a clip each: public/voice/reel/<slug>.mp3, recorded by
* `python3 -I scripts/voice-clips.py reel` once the clips are made). Built from words.ts, the same words the screens show.
*/
function allVoiceLines() {
	const lines = [
		...Object.values(GUS),
		...Object.values(SHORT),
		...Object.values(STAND),
		...Object.values(SPOT_BLURB),
		...Object.values(SPOT_LOCK).filter(Boolean),
		...howToPlay().map((h) => h.text),
		...nextStepLines(),
		...FISH_IDS.map((id) => FISH[id].fact),
		...Object.values(LEGEND_CLUES),
		...NOTES.flatMap((n) => n.answer ? [n.text, n.answer] : [n.text]),
		...MOANA_ASKS.map((a) => a.text),
		...Object.values(WEATHERS).map((w) => w.what)
	];
	return [...new Set(lines)];
}
var said = null;
/** The line itself if Bella has a clip for it, otherwise null (so changing numbers, fish names and questions are never read). */
function voiceLine(text) {
	said ??= new Set(allVoiceLines());
	return said.has(text) ? text : null;
}
//#endregion
//#region src/games/reel/ReelGame.tsx
/**
* Reel Bay: the dock, the tackle shed, the fish log, How to play, a trip and the fish stand (docs/REEL-PLAN.md). Everything sits
* in one full-window layer (`.rb-window`) over the hub. The game only talks to the backend it is given: the school's server in
* the hub (./backend.ts), the trial one in the preview (./trial.ts).
*/
/** Which first-time tips a pupil has had, from what they have done (the server keeps no separate list for Reel Bay). */
var seenFrom = (p) => [
	...p.trips > 0 ? ["dock"] : [],
	...Object.values(p.gear).some((n) => n > 0) ? ["shed"] : [],
	...p.trips >= 2 ? [
		"surge",
		"slack",
		"snap",
		"escape"
	] : [],
	...p.night > 0 ? ["night"] : []
];
function ReelGame({ backend, extra, onServer = false, autopilot = false }) {
	const [screen, setScreen] = (0, import_react.useState)("dock");
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen !== "fish");
	const [loaded, setLoaded] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [run, setRun] = (0, import_react.useState)(null);
	const [guide, setGuide] = (0, import_react.useState)(false);
	const [reply, setReply] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const voice = useReadAloud({ defaultOn: true });
	const talk = (0, import_react.useCallback)((text) => {
		const line = voiceLine(text);
		if (voice.on && line) speak(line, VOICE_FOLDER);
	}, [voice.on]);
	(0, import_react.useEffect)(() => stopSpeaking, []);
	const reload = (0, import_react.useCallback)(() => {
		setFailed(false);
		backend.load().then(setLoaded, () => setFailed(true));
	}, [backend]);
	(0, import_react.useEffect)(reload, [reload]);
	const initialSeen = (0, import_react.useMemo)(() => loaded ? seenFrom(loaded.progress) : [], [loaded === null]);
	const tips = useSeenKinds(initialSeen, () => Promise.resolve());
	const setProgress = (progress) => setLoaded((l) => l ? {
		...l,
		progress
	} : l);
	const begin = async (spot, time, replayGuide = false, bait) => {
		setBusy(true);
		setError(null);
		try {
			const r = await backend.start(spot, time, bait);
			const p = loaded?.progress;
			setGuide(replayGuide || r.firstTrip && !!p && !p.guideDone);
			setRun(r);
			setReply(null);
			setScreen("fish");
		} catch (e) {
			setError(e instanceof Error && e.message ? e.message : "Couldn’t start that trip. Please try again.");
			setScreen("dock");
		}
		setBusy(false);
	};
	const guideDone = () => {
		backend.guideDone().then(setProgress, () => void 0);
	};
	const toDock = () => {
		setScreen("dock");
		reload();
	};
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rb-root rb-root--text",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-error",
				role: "alert",
				children: "Reel Bay couldn’t load."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rb-btn rb-btn--play",
					"data-key": "enter",
					onClick: reload,
					children: "Try again"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
			})]
		})
	});
	if (!loaded) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rb-root rb-root--text",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rb-loading",
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-loading__float",
					"aria-hidden": "true",
					children: "🎣"
				}), "Getting the rods ready…"]
			})
		})
	});
	if (!loaded.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rb-root rb-root--text",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-error",
				role: "status",
				children: "Reel Bay isn’t switched on for your class yet."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
		})
	});
	const progress = loaded.progress;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rb-root",
			"data-screen": screen,
			children: [
				screen === "dock" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dock, {
					loaded,
					onGo: (s, t, b) => void begin(s, t, false, b),
					backend,
					onProgress: setProgress,
					busy,
					error,
					voice,
					talk,
					onShed: () => setScreen("shed"),
					onLog: () => setScreen("log"),
					onHowTo: () => setScreen("howto"),
					guideLine: progress.trips === 0 && !tips.has("dock") ? GUS.dock : null
				}), extra?.({ reload })] }),
				screen === "shed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TackleShed, {
					progress,
					backend,
					firstTime: progress.trips === 0,
					onProgress: setProgress,
					onBack: toDock,
					onGo: toDock,
					mathsOn: loaded.maths,
					talk,
					tipSeen: tips.has,
					markTip: tips.mark
				}),
				screen === "log" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishLog, {
					progress,
					backend,
					onProgress: setProgress,
					onBack: () => setScreen("dock")
				}),
				screen === "howto" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, {
					onBack: () => setScreen("dock"),
					onReplayGuide: () => void begin("wharf", "morning", true),
					busy,
					talk
				}),
				screen === "fish" && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishingScreen, {
					backend,
					start: run,
					log: progress.log,
					guide,
					talk,
					seen: tips.has,
					markSeen: tips.mark,
					onGuideDone: guideDone,
					autopilot,
					onLeave: () => {
						setRun(null);
						toDock();
					},
					onFinished: (r) => {
						setReply({ reply: r });
						if (r) setLoaded((l) => l ? {
							...l,
							progress: r.progress
						} : l);
						setScreen("stand");
					}
				}, run.seed),
				screen === "stand" && reply && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultsScreen, {
					reply: reply.reply,
					talk,
					onAgain: () => void begin(run.spot, run.time, false, run.bait),
					onDock: toDock,
					onShed: () => setScreen("shed")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["reel"],
					watch: reply?.reply ?? null,
					off: !onServer
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["reel"],
					watch: reply?.reply ?? null,
					off: !onServer
				})
			]
		})
	});
}
/** Reel Bay covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children, rootRef }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rb-window",
		ref: rootRef,
		children
	});
}
//#endregion
//#region src/games/reel/ReelPlay.tsx
/**
* Reel Bay in the hub, on the school's `reel` server function (./backend.ts). The preview plays the same screens on the
* browser-only trial backend instead (./trial.ts).
*/
function ReelPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReelGame, {
		backend: liveReel,
		onServer: true
	});
}
//#endregion
export { ReelPlay };
