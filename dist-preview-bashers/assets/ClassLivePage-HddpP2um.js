import { r as __toESM, t as __commonJSMin } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_react_dom } from "./react-dom-C4ABt8b6.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { i as SUPABASE_URL, r as SUPABASE_PUBLISHABLE_KEY, t as supabase } from "./supabase-DvvZNEBB.js";
import "./ladder-DXE0-xb9.js";
import "./focus-BKraHPbi.js";
import "./mathsQuestion-DdVGBEsE.js";
import "./untimed-BSX7JrLb.js";
import "./serverQuestions-Cgvqi0_2.js";
import { d as showdownOn, r as ARM_NAMES, s as laggingArm } from "./stars-708Z1OY9.js";
import { A as RESPAWN_LOW, C as DT, F as WINGS, P as WALL_WIDTH, T as LEAD_IN_SECONDS, k as RESPAWN_BACK, v as BIRD_HALF, y as BIRD_SIZE } from "./levels--oYHrn-u.js";
import { a as useMusic, n as classLiveTrack } from "./music-FT9h0hzh.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { n as useSearchParams, t as Link } from "./lib-BpAMa-ZI.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { t as AvatarImage } from "./AvatarImage-CyRJFL-N.js";
import { a as BOONS, n as useEdgeLink, o as BOON_WORDS, r as useEdgeView, s as CREW_WORDS, t as useEdgeHearth } from "./edgeLink-BhBrYNpP.js";
import { a as makeView, p as encodeFlaps, r as drawScene, t as TOP_PAD } from "./renderer-CaHMK0c0.js";
import { a as ARM_COLOURS, c as useHeldLag, i as painted, n as PLAYER_COLOURS, o as ARM_HINTS, s as lagHint } from "./StarSky-BhxdJQOa.js";
import { n as pollEvery, t as gated } from "./calls-BxI4nq_C.js";
//#region shared/classlive/mural.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/** The pictures (painted later; drawn stand-ins until then), with the words a guess shows. */
var PICTURES = {
	whale: "A whale",
	volcano: "A volcano",
	castle: "A castle",
	rocket: "A rocket",
	kiwi: "A kiwi",
	dragon: "A dragon",
	lighthouse: "A lighthouse",
	octopus: "An octopus",
	treehouse: "A treehouse",
	pirate: "A pirate ship",
	elephant: "An elephant",
	penguin: "A penguin",
	giraffe: "A giraffe",
	lion: "A lion",
	panda: "A panda",
	dinosaur: "A dinosaur",
	unicorn: "A unicorn",
	robot: "A robot",
	balloon: "A hot air balloon",
	train: "A steam train",
	submarine: "A submarine",
	helicopter: "A helicopter",
	snowman: "A snowman",
	pyramid: "A pyramid",
	windmill: "A windmill",
	cupcake: "A cupcake",
	icecream: "An ice cream",
	pizza: "A pizza",
	sunflower: "A sunflower",
	cactus: "A cactus",
	butterfly: "A butterfly",
	beehive: "A beehive",
	turtle: "A sea turtle",
	shark: "A shark",
	owl: "An owl",
	frog: "A frog",
	tractor: "A tractor",
	fireengine: "A fire engine",
	guitar: "A guitar",
	pumpkin: "A pumpkin"
};
/**
* A riddle for each picture; six are shown at the end of the time (the right one and five others) instead of a list of the answers with
* thumbnails (James, 24 Nov 2026: the list made it too easy; a cryptic clue, not a description).
*/
var CLUES = {
	whale: "I'm bigger than any dinosaur, yet my dinner is smaller than your fingernail.",
	volcano: "I have a mouth but never eat. When I lose my temper, the whole island feels the heat.",
	castle: "I wear a crown of stone teeth, and water hugs my feet to keep strangers out.",
	rocket: "I count backwards before I leave, and I go out through the roof of the sky.",
	kiwi: "I share my name with a fruit and a whole nation, but I can never fly to visit either.",
	dragon: "My breath could light your birthday candles, but you'll only meet me in a story.",
	lighthouse: "I stand alone all night and wink at ships so they never bump the rocks.",
	octopus: "Three hearts, blue blood, and more arms than I could ever need for a hug.",
	treehouse: "A home with no ground floor, where the neighbours are birds and the walls grow leaves.",
	pirate: "I fly bones on my flag, and my crew says \"arr\" instead of hello.",
	elephant: "I never forget, I carry my own hose, and I wear my ears like giant fans.",
	penguin: "I wear a suit to every party, I can't fly, but I'm a champion at sliding on my tummy.",
	giraffe: "I can lick my own ears and I eat my lunch from the top of the tree. My scarf would need to be very long.",
	lion: "I'm the king, but my crown is made of hair, and my wife does most of the hunting.",
	panda: "I'm a bear in black and white, and I spend half my day chewing a very tough salad.",
	dinosaur: "My big teeth are scary but my tiny arms can't reach my nose. You'll only find my bones today.",
	unicorn: "I'm a horse with a party hat that never comes off, and nobody has ever taken my photo.",
	robot: "I never get tired and never eat lunch, but if you pull my plug, I'll take a very long nap.",
	balloon: "I go up when I get hot under my collar, and my passengers ride in a basket.",
	train: "I huff and I puff along my two long lines, and I always stop at the station to let people in.",
	submarine: "I'm a boat that likes to hide, and I peek above the waves with one long eye.",
	helicopter: "My hat spins so fast it lifts me up, and I can hover in one spot like a hummingbird.",
	snowman: "My nose is a vegetable, my buttons are coal, and the sun is my only enemy.",
	pyramid: "Four triangles stand guard over a king who's been asleep for thousands of years.",
	windmill: "I wave my four arms all day long, but I never say goodbye. The wind helps me make flour.",
	cupcake: "I wear a paper skirt and a fluffy hat, and on your birthday I might hold a candle.",
	icecream: "I'm sweet and cold and I cry when the sun looks at me, so eat me quickly from my crunchy cone.",
	pizza: "I'm round, but you cut me into triangles. I come from Italy wearing cheese.",
	sunflower: "My face follows the sun all day, and my seeds are a snack for birds and people.",
	cactus: "I never need a drink and I'm not a fan of hugs. I keep my water hidden in the desert.",
	butterfly: "I was a hungry caterpillar before I slept in a little bed of silk. Now I taste with my feet.",
	beehive: "A busy city with thousands of workers, one queen, and walls made of sweet golden hexagons.",
	turtle: "I carry my home everywhere I swim, and I come back to the same beach to lay my eggs.",
	shark: "I have rows and rows of teeth, I never stop swimming, and my fin says hello above the waves.",
	owl: "I can turn my head almost all the way round, and I'm wide awake while you're asleep. Who? Who?",
	frog: "I started life with a tail and no legs, and now I catch flies with my tongue on a lily pad.",
	tractor: "My back wheels are bigger than my front ones, and I'm the strongest worker on the farm.",
	fireengine: "I'm red, I'm loud, I carry a ladder and a hose, and I rush to put the hot stuff out.",
	guitar: "I have a neck but no head, six strings but no puppet, and I sing when you strum me.",
	pumpkin: "I'm a giant orange berry, and in a fairy tale I turned into a carriage."
};
Object.keys(PICTURES);
//#endregion
//#region shared/classlive/serpent.ts
/**
* Eight serpents in small steps (James, 24 Nov 2026: "more levels with more graduation"). Each step changes one thing:
* bigger numbers, bigger jumps, or one more kind of × and ÷. green, gold and fire are the three original levels, kept
* exactly as they were so saved rooms read the same.
*/
var SERPENT_LEVELS = [
	"sprout",
	"leaf",
	"green",
	"jade",
	"gold",
	"amber",
	"ruby",
	"fire"
];
var RULES = {
	sprout: {
		name: "Sprout serpent",
		about: "+ and − by up to 10, numbers to 50",
		max: 50,
		addSub: [1, 10],
		factors: [],
		start: [
			5,
			20,
			1
		],
		mul: 0
	},
	leaf: {
		name: "Leaf serpent",
		about: "+ and − by up to 20, numbers to 100",
		max: 100,
		addSub: [2, 20],
		factors: [],
		start: [
			10,
			40,
			1
		],
		mul: 0
	},
	green: {
		name: "Green serpent",
		about: "+ and − within 200",
		max: 200,
		addSub: [3, 49],
		factors: [],
		start: [
			10,
			40,
			1
		],
		mul: 0
	},
	jade: {
		name: "Jade serpent",
		about: "+ and −, plus × and ÷ by 2 and 10, numbers to 200",
		max: 200,
		addSub: [3, 49],
		factors: [2, 10],
		start: [
			10,
			40,
			2
		],
		mul: .3
	},
	gold: {
		name: "Gold serpent",
		about: "all four: × and ÷ by 2, 5 and 10, numbers to 500",
		max: 500,
		addSub: [5, 99],
		factors: [
			2,
			5,
			10
		],
		start: [
			10,
			60,
			10
		],
		mul: .4
	},
	amber: {
		name: "Amber serpent",
		about: "all four: × and ÷ by 2, 3, 4, 5 and 10, numbers to 500",
		max: 500,
		addSub: [5, 99],
		factors: [
			2,
			3,
			4,
			5,
			10
		],
		start: [
			12,
			48,
			1
		],
		mul: .4
	},
	ruby: {
		name: "Ruby serpent",
		about: "all four: × and ÷ up to 6 and by 10, numbers to 1000",
		max: 1e3,
		addSub: [7, 149],
		factors: [
			2,
			3,
			4,
			5,
			6,
			10
		],
		start: [
			12,
			48,
			1
		],
		mul: .4
	},
	fire: {
		name: "Fire serpent",
		about: "all four: × and ÷ up to 12, numbers to 1000",
		max: 1e3,
		addSub: [7, 199],
		factors: [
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
		],
		start: [
			12,
			48,
			1
		],
		mul: .4
	}
};
var SERPENT_LEVEL_NAMES = Object.fromEntries(SERPENT_LEVELS.map((l) => [l, RULES[l].name]));
Object.fromEntries(SERPENT_LEVELS.map((l) => [l, RULES[l].about]));
//#endregion
//#region shared/classlive/corners.ts
/**
* Four Corners (docs/CORNERS-PLAN.md): the rules, pure functions only. Pupils run their avatars about a unit square;
* a countdown, then a dice picks a corner and everyone in it (or in no corner) goes to jail. The server makes each
* round (hazards, items, the hidden roll) when the last one ends, and decides who is caught from the saved positions.
*
* Movement itself happens on each pupil's device (the joystick) with the same `stepMove` used here, so the device and
* the projector draw the same hazards; the database clamps every saved move to `maxSpeed` (classlive_move).
*/
var MAPS$1 = [
	"snow",
	"jungle",
	"castle",
	"space"
];
var CORNERS = [
	0,
	1,
	2,
	3
];
var POWERS$4 = [
	"shield",
	"speed",
	"key",
	"crystal",
	"jump",
	"double",
	"ghost"
];
/** The round each mechanic first appears (James: "unlocked bit by bit so it isn't chaos"). */
var UNLOCK$4 = {
	items: 2,
	storm: 3,
	teleport: 4,
	ice: 5,
	fog: 6,
	roller: 7,
	hole: 8,
	gate: 9,
	twist: 10
};
/** What each map calls things (power-ups keep their names everywhere). */
var MAP_WORDS$2 = {
	snow: {
		name: "Snowy Village",
		storm: "Blizzard",
		ice: "Ice patch",
		roller: "Giant snowball",
		hole: "Cracked ice",
		teleport: "Ice portal",
		fog: "Snow fog",
		gate: "Frozen gate",
		jail: "Igloo jail"
	},
	jungle: {
		name: "Jungle Temple",
		storm: "Sandstorm",
		ice: "Mud slide",
		roller: "Rolling boulder",
		hole: "Quicksand",
		teleport: "Vine swing",
		fog: "Jungle mist",
		gate: "Temple door",
		jail: "Vine cage"
	},
	castle: {
		name: "Haunted Castle",
		storm: "Ghost mist",
		ice: "Slippery moss",
		roller: "Rolling barrel",
		hole: "Collapsed floor",
		teleport: "Magic mirror",
		fog: "Spooky fog",
		gate: "Portcullis",
		jail: "Dungeon"
	},
	space: {
		name: "Space Station",
		storm: "Meteor storm",
		ice: "Zero-g zone",
		roller: "Rolling asteroid",
		hole: "Black hole",
		teleport: "Warp pad",
		fog: "Nebula cloud",
		gate: "Airlock",
		jail: "Space brig"
	}
};
var POWER_WORDS$4 = {
	shield: {
		name: "Shield",
		emoji: "🛡️",
		how: "You can't be caught this round."
	},
	speed: {
		name: "Speed boost",
		emoji: "⚡",
		how: "Run faster this round and the next two."
	},
	key: {
		name: "Jail key",
		emoji: "🔑",
		how: "Frees a friend from jail."
	},
	crystal: {
		name: "Crystal ball",
		emoji: "🔮",
		how: "Shows you one safe corner this round."
	},
	jump: {
		name: "Jump",
		emoji: "🪂",
		how: "Tap a corner to hop straight there."
	},
	double: {
		name: "Double star",
		emoji: "⭐",
		how: "Two points if you are safe this round."
	},
	ghost: {
		name: "Ghost",
		emoji: "👻",
		how: "Walk through hazards this round and the next."
	}
};
/** A corner zone's side (corners are squares in the board's corners). */
var ZONE = .26;
/** Board units a second. Crossing a side takes about 3 s. */
var SPEED$3 = .3;
var BOOST$1 = 1.6;
var STORM_SLOW = .45;
var AVATAR_R$4 = .035;
var GRAB_R$4 = .07;
var HOLE_R = .15;
var TELEPORT_R$1 = .045;
/** A game's (or round's) board width; 1 for square games. */
var widthOf$3 = (x) => x?.w ?? 1;
/** The middle of a board `w` wide. */
var centreOf = (w = 1) => ({
	x: w / 2,
	y: .5
});
function cornerOf(p, w = 1) {
	const left = p.x <= ZONE;
	const right = p.x >= w - ZONE;
	const top = p.y <= ZONE;
	const bottom = p.y >= .74;
	if (top && left) return 0;
	if (top && right) return 1;
	if (bottom && right) return 2;
	if (bottom && left) return 3;
	return null;
}
var dist$8 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var clamp01$2 = (v) => Math.min(.965, Math.max(AVATAR_R$4, v));
var clampW$3 = (v, w) => Math.min(w - AVATAR_R$4, Math.max(AVATAR_R$4, v));
/** A start spot in the middle (of a board `w` wide), spread by player number so avatars don't sit on top of each other. */
function startSpot(i, w = 1) {
	const a = i * 2.399963;
	const r = .03 + .11 * Math.sqrt((i % 40 + .5) / 40);
	return {
		x: w / 2 + Math.cos(a) * r,
		y: .5 + Math.sin(a) * r
	};
}
/** Where a roller is at time t (ms since the session started). */
function rollerAt(r, t) {
	const phase = t % r.periodMs / r.periodMs;
	const v = -.1 + (phase < .5 ? phase * 2 : 2 - phase * 2) * ((r.span ?? 1) + .2);
	return r.axis === "x" ? {
		x: v,
		y: r.at
	} : {
		x: r.at,
		y: v
	};
}
/** A round's rollers (one or two). */
var rollersOf = (round) => [round.roller, round.roller2].filter((x) => !!x);
/** A roller hit: you fly this fast (board widths a second) and can't steer for this long. */
var KNOCK_SPEED$2 = .9;
var gateShut = (round, t) => round.gate !== null && t >= round.runEnd - 3e3;
/**
* One step of movement (device and preview): `dir` is the joystick (length 0 to 1), dt in ms. Storms slow, ice keeps
* momentum, the hole and a shut gate are walls (unless a ghost), teleports warp to the other end, the roller bumps.
* The board is the round's `w` wide (or `opts.w` with no round; 1 when neither says).
*/
function stepMove$1(m, dir, dtMs, round, t, opts) {
	const dt = Math.min(100, Math.max(0, dtMs)) / 1e3;
	const w = round?.w ?? opts.w ?? 1;
	const mid = centreOf(w);
	const cx = (v) => clampW$3(v, w);
	if (m.stun !== void 0 && t < m.stun) {
		const k = Math.max(0, 1 - dt * 2.2);
		const v = {
			x: m.v.x * k,
			y: m.v.y * k
		};
		let p = {
			x: cx(m.p.x + v.x * dt),
			y: clamp01$2(m.p.y + v.y * dt)
		};
		if (round?.hole && !opts.ghost && dist$8(p, mid) < .185) {
			const a = Math.atan2(p.y - mid.y, p.x - mid.x);
			p = {
				x: mid.x + Math.cos(a) * .185,
				y: mid.y + Math.sin(a) * .185
			};
		}
		return {
			...m,
			p,
			v
		};
	}
	const len = Math.hypot(dir.x, dir.y);
	const d = len > 1 ? {
		x: dir.x / len,
		y: dir.y / len
	} : dir;
	let speed = SPEED$3 * (opts.boost ? BOOST$1 : 1);
	const onIce = !!round && !opts.ghost && round.ice.some((c) => dist$8(c, m.p) < c.r);
	if (round && !opts.ghost && round.storms.some((c) => dist$8(c, m.p) < c.r)) speed *= STORM_SLOW;
	let v;
	if (onIce) {
		const k = Math.min(1, dt * 1.5);
		v = {
			x: m.v.x + (d.x * speed - m.v.x) * k,
			y: m.v.y + (d.y * speed - m.v.y) * k
		};
	} else v = {
		x: d.x * speed,
		y: d.y * speed
	};
	let p = {
		x: cx(m.p.x + v.x * dt),
		y: clamp01$2(m.p.y + v.y * dt)
	};
	if (round && !opts.ghost) {
		if (round.hole && dist$8(p, mid) < .185) {
			const a = Math.atan2(p.y - mid.y, p.x - mid.x);
			p = {
				x: mid.x + Math.cos(a) * .185,
				y: mid.y + Math.sin(a) * .185
			};
		}
		if (gateShut(round, t) && round.gate !== null && cornerOf(p, w) === round.gate && cornerOf(m.p, w) !== round.gate) p = { ...m.p };
		for (const ro of rollersOf(round)) {
			const r = rollerAt(ro, t);
			if (dist$8(p, r) < ro.r + .035) {
				const s = ro.at < (ro.axis === "y" ? w / 2 : .5) ? 1 : -1;
				const fwd = t % ro.periodMs / ro.periodMs < .5 ? 1 : -1;
				const kx = ro.axis === "x" ? fwd * .45 : s;
				const ky = ro.axis === "x" ? s : fwd * .45;
				const kl = Math.hypot(kx, ky);
				const kv = {
					x: kx / kl * KNOCK_SPEED$2,
					y: ky / kl * KNOCK_SPEED$2
				};
				const push = ro.r + AVATAR_R$4 + .01;
				return {
					p: ro.axis === "x" ? {
						x: p.x,
						y: clamp01$2(r.y + s * push)
					} : {
						x: cx(r.x + s * push),
						y: p.y
					},
					v: kv,
					stun: t + 550,
					hitAt: t
				};
			}
		}
	}
	if (round) for (const tp of round.teleports) {
		if (dist$8(m.p, tp.a) >= .045 && dist$8(p, tp.a) < .045) return {
			p: {
				x: cx(tp.b.x + v.x * .25),
				y: clamp01$2(tp.b.y + v.y * .25)
			},
			v
		};
		if (dist$8(m.p, tp.b) >= .045 && dist$8(p, tp.b) < .045) return {
			p: {
				x: cx(tp.a.x + v.x * .25),
				y: clamp01$2(tp.a.y + v.y * .25)
			},
			v
		};
	}
	return {
		p,
		v: onIce ? v : {
			x: 0,
			y: 0
		},
		...m.hitAt !== void 0 ? { hitAt: m.hitAt } : {}
	};
}
//#endregion
//#region shared/classlive/headsup.ts
/** The hand-over after each number: "Pass to Leo" and a 10 second countdown. */
var SWAP_MS = 1e4;
//#endregion
//#region shared/classlive/hunt.ts
/** The map's grid (docs/HUNT-PLAN.md, the redrawn school map). Letter first, then number: "C4". */
var HUNT_COLS = "ABCDEFGHIJKLMNOPQRSTU";
var HUNT_POSTERS = [
	{
		n: 1,
		code: "BRXQ",
		place: "Hall door",
		square: "D11",
		x: .16,
		y: .6
	},
	{
		n: 2,
		code: "FMTW",
		place: "Library",
		square: "H7",
		x: .37,
		y: .41
	},
	{
		n: 3,
		code: "HKZD",
		place: "Office",
		square: "H12",
		x: .35,
		y: .66
	},
	{
		n: 4,
		code: "JPCV",
		place: "Playground",
		square: "J7",
		x: .46,
		y: .37
	},
	{
		n: 5,
		code: "NGWR",
		place: "Tūī room",
		square: "J13",
		x: .43,
		y: .74
	},
	{
		n: 6,
		code: "QDTB",
		place: "Room 7",
		square: "K9",
		x: .52,
		y: .51
	},
	{
		n: 7,
		code: "RVMH",
		place: "Field",
		square: "M6",
		x: .58,
		y: .31
	},
	{
		n: 8,
		code: "TXKF",
		place: "Room 13",
		square: "N10",
		x: .66,
		y: .56
	},
	{
		n: 9,
		code: "WCJN",
		place: "Netball Court",
		square: "O7",
		x: .7,
		y: .38
	},
	{
		n: 10,
		code: "ZHPG",
		place: "All Weather Turf",
		square: "R5",
		x: .82,
		y: .24
	}
];
/** Which poster a scan or a typed code is (index into HUNT_POSTERS), or -1. Takes "CODEHUNT:BRXQ", "brxq", " BRXQ ". */
function posterOfCode(raw) {
	if (typeof raw !== "string") return -1;
	const t = raw.toUpperCase().replace(/^\s*CODEHUNT\s*[:\-]?\s*/, "").replace(/[^A-Z]/g, "");
	return t.length === 4 ? HUNT_POSTERS.findIndex((p) => p.code === t) : -1;
}
var POINTS = {
	N: {
		reo: "Raki",
		en: "north",
		arrow: "⬆️"
	},
	S: {
		reo: "Tonga",
		en: "south",
		arrow: "⬇️"
	},
	E: {
		reo: "Rāwhiti",
		en: "east",
		arrow: "➡️"
	},
	W: {
		reo: "Uru",
		en: "west",
		arrow: "⬅️"
	},
	NE: {
		reo: "Raki-mā-Rāwhiti",
		en: "north-east",
		arrow: "↗️"
	},
	NW: {
		reo: "Raki-mā-Uru",
		en: "north-west",
		arrow: "↖️"
	},
	SE: {
		reo: "Tonga-mā-Rāwhiti",
		en: "south-east",
		arrow: "↘️"
	},
	SW: {
		reo: "Tonga-mā-Uru",
		en: "south-west",
		arrow: "↙️"
	}
};
/**
* Compass Points: from one square to another as compass moves on the map (north is straight up, so a smaller row
* number is north). `head` is the 8-point direction to set off in; `legs` are the squares to walk north/south, then
* east/west. Null when the squares are the same or can't be read.
*/
function compassWay(from, to) {
	const c0 = HUNT_COLS.indexOf(from[0]), c1 = HUNT_COLS.indexOf(to[0]);
	const r0 = Number(from.slice(1)), r1 = Number(to.slice(1));
	if (c0 < 0 || c1 < 0 || !r0 || !r1) return null;
	const east = c1 - c0, south = r1 - r0;
	if (!east && !south) return null;
	const ns = south < 0 ? "N" : south > 0 ? "S" : "";
	const ew = east > 0 ? "E" : east < 0 ? "W" : "";
	const big = Math.abs(south) > 2 * Math.abs(east) ? ns : Math.abs(east) > 2 * Math.abs(south) ? ew : ns + ew;
	const legs = [];
	if (ns) legs.push({
		point: POINTS[ns],
		squares: Math.abs(south)
	});
	if (ew) legs.push({
		point: POINTS[ew],
		squares: Math.abs(east)
	});
	return {
		head: POINTS[big || ns || ew],
		legs
	};
}
//#endregion
//#region shared/classlive/stand.ts
var SIGN_WORDS = {
	">": {
		words: "greater than",
		tip: "The open mouth eats the bigger number. Your answer must be bigger."
	},
	"<": {
		words: "less than",
		tip: "The open mouth faces your number. Your answer must be smaller."
	},
	"≥": {
		words: "greater than or equal to",
		tip: "Bigger, or exactly the same, both count."
	},
	"≤": {
		words: "less than or equal to",
		tip: "Smaller, or exactly the same, both count."
	}
};
var standPhase = (r, t) => t < r.standAt ? "think" : !r.revealed && t < r.revealAt ? "stand" : "reveal";
//#endregion
//#region shared/classlive/lava.ts
var LAVA_WORDS = {
	volcano: {
		name: "Volcano Island",
		bubbles: "Lava bubbles",
		crust: "Slippery ash",
		fireball: "Rolling lava ball",
		raft: "Lava raft",
		late: "Aftershock"
	},
	dragon: {
		name: "Dragon's Lair",
		bubbles: "Dragon smoke",
		crust: "Gold coins",
		fireball: "Dragon fireball",
		raft: "Bone raft",
		late: "Dragon roar"
	},
	forge: {
		name: "Lava Forge",
		bubbles: "Steam vents",
		crust: "Oily floor",
		fireball: "Runaway cart",
		raft: "Iron raft",
		late: "Hammer quake"
	},
	planet: {
		name: "Lava Planet",
		bubbles: "Hot geysers",
		crust: "Glassy rock",
		fireball: "Rolling meteor",
		raft: "Rescue pod",
		late: "Moonquake"
	}
};
var LAVA_POWER_WORDS = {
	boots: {
		name: "Fire boots",
		emoji: "🥾",
		how: "Lava can't hurt you this round."
	},
	freeze: {
		name: "Ice blast",
		emoji: "❄️",
		how: "Cools the glowing tiles around you so they stay up."
	},
	speed: {
		name: "Speed boost",
		emoji: "⚡",
		how: "Run faster this round and the next two."
	},
	double: {
		name: "Double star",
		emoji: "⭐",
		how: "Two points if you stay up this round."
	},
	rope: {
		name: "Rescue rope",
		emoji: "🪢",
		how: "Pulls a friend off the raft for free."
	}
};
var TILE = 1 / 8;
/** Columns of tiles for a board w wide (squares: GRID). */
var colsOf$1 = (w) => w ? Math.max(1, Math.round(w * 8)) : 8;
var SPEED$2 = .3;
var BOOST = 1.6;
var BUBBLE_SLOW = .45;
var AVATAR_R$3 = .03;
var GRAB_R$3 = .07;
var dist$7 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var clampTo = (v, max) => Math.min(max - AVATAR_R$3, Math.max(AVATAR_R$3, v));
var clampY = (v) => clampTo(v, 1);
/** The tile under p, on a board `cols` columns wide (GRID: the old square board). */
var tileAt = (p, cols = 8) => {
	const c = Math.min(cols - 1, Math.max(0, Math.floor(p.x * 8)));
	return Math.min(7, Math.max(0, Math.floor(p.y * 8))) * cols + c;
};
var tileCentre = (i, cols = 8) => ({
	x: (i % cols + .5) * TILE,
	y: (Math.floor(i / cols) + .5) * TILE
});
/** Is tile i lava during round n (sunk before, not cooled yet)? */
var isLava = (g, i, n) => g.sunk[i] >= n && g.sunk[i] > 0;
/** A start spot near the middle, spread so avatars don't sit on top of each other. */
function lavaStartSpot(i, w = 1) {
	const a = i * 2.399963;
	const r = .03 + .14 * Math.sqrt((i % 40 + .5) / 40);
	return {
		x: w / 2 + Math.cos(a) * r * w,
		y: .5 + Math.sin(a) * r
	};
}
function fireballAt(f, t) {
	const phase = t % f.periodMs / f.periodMs;
	const v = -.1 + (phase < .5 ? phase * 2 : 2 - phase * 2) * ((f.span ?? 1) + .2);
	return f.axis === "x" ? {
		x: v,
		y: f.at
	} : {
		x: f.at,
		y: v
	};
}
var KNOCK_SPEED$1 = .8;
/**
* One step of movement: `dir` is the joystick (length 0 to 1), dt in ms. Lava tiles are walls (you can't walk onto a sunk
* tile unless you have Fire boots), bubbles slow you, crust keeps you sliding, the fireball knocks you flying.
*/
function stepLava(m, dir, dtMs, w, t, opts) {
	const dt = Math.min(100, Math.max(0, dtMs)) / 1e3;
	const r = w.round;
	const n = r?.n ?? 0;
	const bw = w.w ?? 1;
	const cols = colsOf$1(w.w);
	const blocked = (p) => !opts.boots && n > 0 && isLava(w, tileAt(p, cols), n) && !isLava(w, tileAt(m.p, cols), n);
	if (m.stun !== void 0 && t < m.stun) {
		const k = Math.max(0, 1 - dt * 2.2);
		const v = {
			x: m.v.x * k,
			y: m.v.y * k
		};
		const p = {
			x: clampTo(m.p.x + v.x * dt, bw),
			y: clampY(m.p.y + v.y * dt)
		};
		return {
			...m,
			p,
			v
		};
	}
	const len = Math.hypot(dir.x, dir.y);
	const d = len > 1 ? {
		x: dir.x / len,
		y: dir.y / len
	} : dir;
	let speed = SPEED$2 * (opts.boost ? BOOST : 1);
	if (r && r.bubbles.some((c) => dist$7(c, m.p) < c.r)) speed *= BUBBLE_SLOW;
	const onCrust = !!r && r.crust.some((c) => dist$7(c, m.p) < c.r);
	let v;
	if (onCrust) {
		const k = Math.min(1, dt * 1.5);
		v = {
			x: m.v.x + (d.x * speed - m.v.x) * k,
			y: m.v.y + (d.y * speed - m.v.y) * k
		};
	} else v = {
		x: d.x * speed,
		y: d.y * speed
	};
	let p = {
		x: clampTo(m.p.x + v.x * dt, bw),
		y: clampY(m.p.y + v.y * dt)
	};
	if (blocked(p)) {
		const px = {
			x: p.x,
			y: m.p.y
		};
		const py = {
			x: m.p.x,
			y: p.y
		};
		if (!blocked(px)) p = px;
		else if (!blocked(py)) p = py;
		else p = { ...m.p };
		v = {
			x: 0,
			y: 0
		};
	}
	if (r?.fireball) {
		const f = r.fireball;
		const fp = fireballAt(f, t);
		if (dist$7(p, fp) < f.r + .03) {
			const s = f.at < (f.axis === "x" ? .5 : bw / 2) ? 1 : -1;
			const fwd = t % f.periodMs / f.periodMs < .5 ? 1 : -1;
			const kx = f.axis === "x" ? fwd * .45 : s;
			const ky = f.axis === "x" ? s : fwd * .45;
			const kl = Math.hypot(kx, ky);
			const push = f.r + AVATAR_R$3 + .01;
			return {
				p: f.axis === "x" ? {
					x: p.x,
					y: clampY(fp.y + s * push)
				} : {
					x: clampTo(fp.x + s * push, bw),
					y: p.y
				},
				v: {
					x: kx / kl * KNOCK_SPEED$1,
					y: ky / kl * KNOCK_SPEED$1
				},
				stun: t + 500,
				hitAt: t
			};
		}
	}
	return {
		p,
		v: onCrust ? v : {
			x: 0,
			y: 0
		},
		...m.hitAt !== void 0 ? { hitAt: m.hitAt } : {}
	};
}
/** In the power-up time before a run (questions only; the floor is quiet)? */
var asking$3 = (r, t) => !!r && r.askTo !== void 0 && t < r.askTo;
/** The tiles that sink this round (glowing, late, not frozen). */
var sinking = (r) => {
	const frozen = new Set(r.frozen);
	return [.../* @__PURE__ */ new Set([...r.glow, ...r.late])].filter((i) => !frozen.has(i));
};
/** The best build target for a pupil standing at p: the nearest lava tile within reach (lava now, or after this run), or null. */
function buildTarget(g, round, p) {
	if (!round) return null;
	const n = round.fell === null ? round.n : round.n + 1;
	let best = null;
	let bestD = Infinity;
	const cols = colsOf$1(g.w);
	for (let i = 0; i < g.sunk.length; i++) {
		if (!isLava(g, i, n)) continue;
		const d = dist$7(tileCentre(i, cols), p);
		if (d <= .22 && d < bestD) {
			best = i;
			bestD = d;
		}
	}
	return best;
}
//#endregion
//#region shared/classlive/thrones.ts
/**
* Musical Thrones (docs/THRONES-PLAN.md): the rules, pure functions only. Pupils roam a royal hall with a joystick while
* the music plays; when it stops (a hidden time the server picked), they race to sit on a throne. There are fewer
* thrones every round. Pupils left standing go to the courtyard: they sit out a round and answer 3 questions to come
* back (3 right in a row also earns a Crown thief scroll, to steal a throne). Crowns win: 1 a throne, 3 a golden one,
* +1 for being on a lit dance tile when the music stops.
*
* Movement is Four Corners' (`stepMove` in corners.ts) with this round's hazards, so the device, the preview and the
* projector agree; the database clamps saved moves to the activity's max speed (classlive_move).
*/
var POWERS$3 = [
	"steal",
	"shield",
	"speed",
	"ear",
	"double",
	"seat",
	"ghost"
];
/** The round each mechanic first appears (a few at a time, as Four Corners). */
var UNLOCK$3 = {
	items: 2,
	storm: 3,
	teleport: 4,
	ice: 5,
	roller: 6
};
var HALL_WORDS = {
	castle: {
		name: "Castle Hall",
		storm: "Sticky honey",
		ice: "Polished floor",
		roller: "Rolling barrel",
		teleport: "Magic mirror",
		court: "Dungeon"
	},
	ice: {
		name: "Ice Palace",
		storm: "Blizzard",
		ice: "Ice patch",
		roller: "Giant snowball",
		teleport: "Ice portal",
		court: "Snow pit"
	},
	jungle: {
		name: "Jungle Temple",
		storm: "Mud pool",
		ice: "Slippery leaves",
		roller: "Rolling boulder",
		teleport: "Vine swing",
		court: "Vine cage"
	},
	pirate: {
		name: "Pirate Ship",
		storm: "Sea spray",
		ice: "Wet deck",
		roller: "Rolling cannonball",
		teleport: "Hatch",
		court: "The brig"
	}
};
var POWER_WORDS$3 = {
	steal: {
		name: "Crown thief",
		emoji: "🗡️",
		how: "Sit on a taken throne to knock its king or queen off."
	},
	shield: {
		name: "Royal shield",
		emoji: "🛡️",
		how: "Nobody can steal your throne this round."
	},
	speed: {
		name: "Speed boots",
		emoji: "⚡",
		how: "Run faster this round and the next two."
	},
	ear: {
		name: "Golden ear",
		emoji: "👂",
		how: "Your iPad buzzes just before the music stops."
	},
	double: {
		name: "Double crown",
		emoji: "⭐",
		how: "Twice the crowns this round."
	},
	seat: {
		name: "Royal seat",
		emoji: "🪑",
		how: "When the music stops you land on the nearest free throne."
	},
	ghost: {
		name: "Ghost",
		emoji: "👻",
		how: "Walk through hazards this round and the next."
	}
};
var THRONE_R = .045;
/** A pupil's device sits them down within this of a throne's middle; the server allows a little more (saved spots lag). */
var SIT_R = .065;
/** Crowns: a throne, a golden throne, a lit dance tile when the music stops. */
var CROWNS = {
	throne: 1,
	golden: 3,
	dance: 1
};
var dist$6 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** A start spot in the middle of a hall w wide, spread by player number (corners' `startSpot`, moved to the middle). */
function hallStart(i, w = 1) {
	const p = startSpot(i);
	return {
		x: p.x - .5 + w / 2,
		y: p.y
	};
}
/** What movement needs of a round (Four Corners' `stepMove`): no hole, no gate. */
var moveRound = (r) => ({
	storms: r.storms,
	ice: r.ice,
	teleports: r.teleports,
	roller: r.roller,
	roller2: r.roller2,
	hole: false,
	gate: null,
	runEnd: r.musicEnd
});
var clampW$2 = (v, max) => Math.min(max - AVATAR_R$4, Math.max(AVATAR_R$4, v));
/**
* One step of movement in a hall w wide (corners' `stepMove` with the x edge at w; no hole, no gate), so the device, the
* preview and the projector agree. Storms slow, ice keeps momentum, teleports warp, a roller knocks you flying.
*/
function stepThrones(m, dir, dtMs, round, t, opts, w = 1) {
	const dt = Math.min(100, Math.max(0, dtMs)) / 1e3;
	const cl = (p) => ({
		x: clampW$2(p.x, w),
		y: clampW$2(p.y, 1)
	});
	if (m.stun !== void 0 && t < m.stun) {
		const k = Math.max(0, 1 - dt * 2.2);
		const v = {
			x: m.v.x * k,
			y: m.v.y * k
		};
		return {
			...m,
			p: cl({
				x: m.p.x + v.x * dt,
				y: m.p.y + v.y * dt
			}),
			v
		};
	}
	const len = Math.hypot(dir.x, dir.y);
	const d = len > 1 ? {
		x: dir.x / len,
		y: dir.y / len
	} : dir;
	let speed = SPEED$3 * (opts.boost ? BOOST$1 : 1);
	const onIce = !!round && !opts.ghost && round.ice.some((c) => dist$6(c, m.p) < c.r);
	if (round && !opts.ghost && round.storms.some((c) => dist$6(c, m.p) < c.r)) speed *= STORM_SLOW;
	let v;
	if (onIce) {
		const k = Math.min(1, dt * 1.5);
		v = {
			x: m.v.x + (d.x * speed - m.v.x) * k,
			y: m.v.y + (d.y * speed - m.v.y) * k
		};
	} else v = {
		x: d.x * speed,
		y: d.y * speed
	};
	const p = cl({
		x: m.p.x + v.x * dt,
		y: m.p.y + v.y * dt
	});
	if (round && !opts.ghost) for (const ro of rollersOf(round)) {
		const r = rollerAt(ro, t);
		if (dist$6(p, r) < ro.r + .035) {
			const s = ro.at < (ro.axis === "y" ? w : 1) / 2 ? 1 : -1;
			const fwd = t % ro.periodMs / ro.periodMs < .5 ? 1 : -1;
			const kx = ro.axis === "x" ? fwd * .45 : s;
			const ky = ro.axis === "x" ? s : fwd * .45;
			const kl = Math.hypot(kx, ky);
			const push = ro.r + AVATAR_R$4 + .01;
			return {
				p: ro.axis === "x" ? {
					x: p.x,
					y: clampW$2(r.y + s * push, 1)
				} : {
					x: clampW$2(r.x + s * push, w),
					y: p.y
				},
				v: {
					x: kx / kl * KNOCK_SPEED$2,
					y: ky / kl * KNOCK_SPEED$2
				},
				stun: t + 550,
				hitAt: t
			};
		}
	}
	if (round) for (const tp of round.teleports) {
		if (dist$6(m.p, tp.a) >= .045 && dist$6(p, tp.a) < .045) return {
			p: cl({
				x: tp.b.x + v.x * .25,
				y: tp.b.y + v.y * .25
			}),
			v
		};
		if (dist$6(m.p, tp.b) >= .045 && dist$6(p, tp.b) < .045) return {
			p: cl({
				x: tp.a.x + v.x * .25,
				y: tp.a.y + v.y * .25
			}),
			v
		};
	}
	return {
		p,
		v: onIce ? v : {
			x: 0,
			y: 0
		},
		...m.hitAt !== void 0 ? { hitAt: m.hitAt } : {}
	};
}
/** In the power-up time before the music (questions only)? */
var asking$2 = (r, t) => !!r && r.askTo !== void 0 && t >= (r.readyAt ?? 0) && t < r.askTo;
//#endregion
//#region shared/classlive/clash.ts
/**
* Colour Clash (docs/CLASH-PLAN.md): the rules, pure functions only. The class splits into 2 to 4 colour teams; pupils
* run their avatars about the board (a unit square cut into GRID × GRID tiles) and every tile they cross takes their
* team's colour. Paint bombs splat their colour round where they stand. Before each round there is a short power-up
* time: everyone answers their own questions and each right answer earns one paint bomb (at most MAX_BOMBS). During
* painting there are no questions: a tap uses a bomb, or switches on a held floor power-up. (James, 16 Dec 2026 NZ: there
* was no time to answer while the game moved.) Short rounds, the board wiped each time; the team with the most tiles
* wins the round, the most round wins wins the game.
*
* Painting is decided in the database: a pupil's device saves its spot through classlive_clash_paint() (which moves
* them with classlive_move and paints the tiles on the line from their last saved spot, as `lineTiles` here). Bombs are
* painted by the server function (`bombTiles`). Movement on the device reuses Four Corners' `stepMove`, so goo, slippy
* paint, teleports and rollers behave the same on both screens.
*/
var CLASH_MAPS = [
	"park",
	"rooftops",
	"beach",
	"space"
];
var TEAM_WORDS$1 = {
	1: {
		name: "Red",
		colour: "#ef4444",
		emoji: "🟥"
	},
	2: {
		name: "Blue",
		colour: "#3b82f6",
		emoji: "🟦"
	},
	3: {
		name: "Green",
		colour: "#22c55e",
		emoji: "🟩"
	},
	4: {
		name: "Yellow",
		colour: "#facc15",
		emoji: "🟨"
	}
};
var MAP_WORDS$1 = {
	park: {
		name: "Paint Park",
		goo: "Sticky mud",
		slip: "Wet paint",
		roller: "Paint roller",
		fountain: "Fountain",
		portal: "Slide tunnel"
	},
	rooftops: {
		name: "Graffiti Rooftops",
		goo: "Tar puddle",
		slip: "Oil slick",
		roller: "Rolling barrel",
		fountain: "Water tower",
		portal: "Zip line"
	},
	beach: {
		name: "Splash Beach",
		goo: "Soft sand",
		slip: "Wet rocks",
		roller: "Beach ball",
		fountain: "Rock pool",
		portal: "Water slide"
	},
	space: {
		name: "Space Paint Lab",
		goo: "Gloop",
		slip: "Zero-g",
		roller: "Rolling asteroid",
		fountain: "Reactor",
		portal: "Wormhole"
	}
};
var POWERS$2 = [
	"brush",
	"speed",
	"mega",
	"cross"
];
var POWER_WORDS$2 = {
	brush: {
		name: "Big Brush",
		emoji: "🖌️",
		how: "Your trail is 3 tiles wide for 10 seconds."
	},
	speed: {
		name: "Speed Shoes",
		emoji: "👟",
		how: "Run faster for 10 seconds."
	},
	mega: {
		name: "Mega Bomb",
		emoji: "💥",
		how: "A huge splat where you stand."
	},
	cross: {
		name: "Rainbow Cross",
		emoji: "✚",
		how: "Paints your whole row and column."
	}
};
/** The round each mechanic first appears (a few at a time, as Four Corners). */
var UNLOCK$2 = {
	items: 2,
	golden: 3,
	portal: 4,
	goo: 5,
	slip: 6,
	roller: 7,
	fountain: 8
};
/** A game's (or round's) board width. */
var widthOf$2 = (x) => x?.w ?? 1;
/** Tiles across a board of width w (the database does the same: round(24 * w)). */
var colsOf = (w = 1) => Math.round(24 * w);
var tileCount = (w = 1) => colsOf(w) * 24;
var GRAB_R$2 = .07;
var AVATAR_R$2 = .035;
var dist$5 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** One character a tile: '0' blank, '1' to '4' a team. */
var blankTiles = (w = 1) => "0".repeat(tileCount(w));
/**
* One step of movement (device and pretend pupils), as Four Corners' stepMove but on a board `w` wide (no gate): storms
* slow, ice keeps momentum, the fountain is a wall, teleports warp to the other end, rollers knock you flying.
*/
function stepMove(m, dir, dtMs, round, t, speed) {
	const w = widthOf$2(round);
	const mid = {
		x: w / 2,
		y: .5
	};
	const cx = (v) => Math.min(w - AVATAR_R$2, Math.max(AVATAR_R$2, v));
	const cy = (v) => Math.min(.965, Math.max(AVATAR_R$2, v));
	const dt = Math.min(100, Math.max(0, dtMs)) / 1e3;
	const rim = (p) => {
		if (!round?.hole || dist$5(p, mid) >= .185) return p;
		const a = Math.atan2(p.y - mid.y, p.x - mid.x);
		return {
			x: mid.x + Math.cos(a) * (HOLE_R + AVATAR_R$2),
			y: mid.y + Math.sin(a) * (HOLE_R + AVATAR_R$2)
		};
	};
	if (m.stun !== void 0 && t < m.stun) {
		const k = Math.max(0, 1 - dt * 2.2);
		const v = {
			x: m.v.x * k,
			y: m.v.y * k
		};
		return {
			...m,
			p: rim({
				x: cx(m.p.x + v.x * dt),
				y: cy(m.p.y + v.y * dt)
			}),
			v
		};
	}
	const len = Math.hypot(dir.x, dir.y);
	const d = len > 1 ? {
		x: dir.x / len,
		y: dir.y / len
	} : dir;
	let sp = SPEED$3 * (speed ? BOOST$1 : 1);
	const onIce = !!round && round.ice.some((c) => dist$5(c, m.p) < c.r);
	if (round && round.storms.some((c) => dist$5(c, m.p) < c.r)) sp *= STORM_SLOW;
	let v;
	if (onIce) {
		const k = Math.min(1, dt * 1.5);
		v = {
			x: m.v.x + (d.x * sp - m.v.x) * k,
			y: m.v.y + (d.y * sp - m.v.y) * k
		};
	} else v = {
		x: d.x * sp,
		y: d.y * sp
	};
	let p = {
		x: cx(m.p.x + v.x * dt),
		y: cy(m.p.y + v.y * dt)
	};
	if (round) {
		p = rim(p);
		for (const ro of rollersOf(round)) {
			const r = rollerAt(ro, t);
			if (dist$5(p, r) < ro.r + .035) {
				const s = ro.at < (ro.axis === "x" ? .5 : w / 2) ? 1 : -1;
				const fwd = t % ro.periodMs / ro.periodMs < .5 ? 1 : -1;
				const kx = ro.axis === "x" ? fwd * .45 : s;
				const ky = ro.axis === "x" ? s : fwd * .45;
				const kl = Math.hypot(kx, ky);
				const kv = {
					x: kx / kl * KNOCK_SPEED$2,
					y: ky / kl * KNOCK_SPEED$2
				};
				const push = ro.r + AVATAR_R$2 + .01;
				return {
					p: ro.axis === "x" ? {
						x: p.x,
						y: cy(r.y + s * push)
					} : {
						x: cx(r.x + s * push),
						y: p.y
					},
					v: kv,
					stun: t + 550,
					hitAt: t
				};
			}
		}
		for (const tp of round.teleports) {
			if (dist$5(m.p, tp.a) >= .045 && dist$5(p, tp.a) < .045) return {
				p: {
					x: cx(tp.b.x + v.x * .25),
					y: cy(tp.b.y + v.y * .25)
				},
				v
			};
			if (dist$5(m.p, tp.b) >= .045 && dist$5(p, tp.b) < .045) return {
				p: {
					x: cx(tp.a.x + v.x * .25),
					y: cy(tp.a.y + v.y * .25)
				},
				v
			};
		}
	}
	return {
		p,
		v: onIce ? v : {
			x: 0,
			y: 0
		},
		...m.hitAt !== void 0 ? { hitAt: m.hitAt } : {}
	};
}
var painting = (r, t) => !!r && r.result === null && t >= r.paintFrom && t < r.paintTo;
/** In the power-up time before painting (games made before 16 Dec 2026 have none: questions during painting). */
var asking$1 = (r, t) => !!r && r.result === null && r.askTo !== void 0 && t >= r.startAt && t < r.askTo;
//#endregion
//#region shared/classlive/ghost.ts
/**
* Ghost Tag (Class Live activity `ghost`, docs/GHOST-PLAN.md): every pupil runs their own avatar around a spooky map.
* A few start each round as ghosts; a ghost that touches a pupil turns them into a ghost too. Before each round there
* is a short power-up time: everyone answers their own questions and each right answer earns one power-up (at most
* MAX_CHARGES). During the chase there are no questions: a tap uses a power-up (pupils: vanish or frost bomb; ghosts:
* speed dash or lantern). James, 16 Dec 2026 NZ: there was no time to answer while being chased. The round ends with
* the last one standing (or the survivors when its time is up); then new ghosts are picked. Pure rules: the server (shared/classlive/server.ts) and the screens share them.
*
* Times are ms since the session started. Positions are board units (a unit square), as Four Corners.
*
* Tagging and lag: pupils' devices save their spot every 0.4 s (0.25 s with a ghost near) through the database, and
* the big screen asks the server to check for tags about twice a second. A tag counts when a ghost's saved spot and a
* pupil's saved spot are within TAG_R; TAG_R is a little bigger than two touching avatars, so a catch that looked
* right on the screen counts even with the spots a moment old.
*/
var MAPS = [
	"graveyard",
	"mansion",
	"pumpkin",
	"ship"
];
var POWERS$1 = [
	"shield",
	"boots",
	"freeze"
];
var MECHANICS = [
	"items",
	"teleport",
	"slow",
	"fog",
	"bats"
];
/** The round each mechanic first comes in (James, 25 Nov 2026 NZ: extras unlocked round by round). */
var UNLOCK$1 = {
	items: 2,
	teleport: 3,
	slow: 4,
	fog: 5,
	bats: 6
};
/** Each map's own words for the same things. */
var MAP_WORDS = {
	graveyard: {
		name: "Moonlit Graveyard",
		crypt: "the crypt",
		stone: "Tombstone",
		stones: "Tombstones",
		slow: "Cobwebs",
		teleport: "Open grave",
		bats: "Bat swarm",
		fog: "Graveyard fog"
	},
	mansion: {
		name: "Haunted Mansion",
		crypt: "the old fireplace",
		stone: "Armchair",
		stones: "Armchairs",
		slow: "Spilled potion",
		teleport: "Magic mirror",
		bats: "Flying books",
		fog: "Dust cloud"
	},
	pumpkin: {
		name: "Pumpkin Patch",
		crypt: "the scarecrow",
		stone: "Giant pumpkin",
		stones: "Giant pumpkins",
		slow: "Sticky mud",
		teleport: "Hollow log",
		bats: "Crow flock",
		fog: "Night mist"
	},
	ship: {
		name: "Ghost Ship",
		crypt: "the captain's wheel",
		stone: "Barrel",
		stones: "Barrels",
		slow: "Slimy seaweed",
		teleport: "Trapdoor",
		bats: "Ghost gulls",
		fog: "Sea fog"
	}
};
var POWER_WORDS$1 = {
	shield: {
		name: "Garlic shield",
		emoji: "🧄",
		how: "A ghost that touches you bounces off once."
	},
	boots: {
		name: "Speed boots",
		emoji: "👟",
		how: "You run faster for a few seconds."
	},
	freeze: {
		name: "Frost bomb",
		emoji: "❄️",
		how: "Ghosts near you freeze solid for a moment."
	}
};
var RUNNER_USES = ["vanish", "freeze"];
var GHOST_USES = ["dash", "lantern"];
var USE_WORDS = {
	vanish: {
		name: "Vanish",
		emoji: "✨",
		how: "Invisible for 5 seconds. Ghosts can’t catch you."
	},
	freeze: {
		name: "Frost bomb",
		emoji: "❄️",
		how: "Ghosts near you freeze for a moment."
	},
	dash: {
		name: "Ghost dash",
		emoji: "💨",
		how: "A burst of speed for 3 seconds."
	},
	lantern: {
		name: "Lantern",
		emoji: "🏮",
		how: "See and catch invisible players near you."
	}
};
var AVATAR_R$1 = .03;
/** Pupils' and ghosts' speeds, board widths a second. */
var SPEED$1 = .28;
var GHOST_SPEED = .265;
var DASH = 1.55;
var BOOTS$1 = 1.35;
var SLOW = .5;
var GRAB_R$1 = .06;
var TELEPORT_R = .04;
var CRYPT = {
	x: .5,
	y: .5,
	r: .09
};
/** The crypt, in the middle of a map `w` wide. */
var cryptOf = (w = 1) => ({
	...CRYPT,
	x: w / 2
});
var KNOCK_SPEED = .8;
/** Invisible after a right answer (James's pick on the card, 25 Nov 2026 NZ: 5 s recommended). */
var HIDE_MS = 5e3;
var dist$4 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var clamp01$1 = (v) => Math.min(.97, Math.max(AVATAR_R$1, v));
var clampW$1 = (v, w) => Math.min(w - AVATAR_R$1, Math.max(AVATAR_R$1, v));
/** A round's (or game's) map width. */
var widthOf$1 = (x) => x?.w ?? 1;
/** In the power-up time before the chase (games made before 16 Dec 2026 have none: questions during the chase). */
var asking = (r, t) => !!r && !r.done && r.askTo !== void 0 && t >= r.readyAt && t < r.askTo;
/** Current speed multiplier for a player. */
function speedOf$1(m, t) {
	if (m.ghost) return m.frozenTo > t ? 0 : GHOST_SPEED * (m.dashTo > t ? DASH : 1);
	return SPEED$1 * (m.bootsTo > t ? BOOTS$1 : 1);
}
/**
* One step of movement: `dir` is the joystick (length 0 to 1), dt in ms. Pupils bump into the stones and are slowed
* by the sticky patches; ghosts glide through both but stay in the crypt until the hunt starts. Bats knock pupils
* flying. Teleports warp anyone to the other end.
*/
function stepGhost(m, dir, dtMs, round, t, o) {
	const dt = Math.min(100, Math.max(0, dtMs)) / 1e3;
	const w = widthOf$1(round);
	const cx = (v) => clampW$1(v, w);
	const stones = (p) => {
		if (o.ghost || !round) return p;
		let q = p;
		for (const s of round.stones) {
			const d = dist$4(q, s);
			const min = s.r + AVATAR_R$1;
			if (d < min) {
				const ax = d < 1e-6 ? 1 : (q.x - s.x) / d;
				const ay = d < 1e-6 ? 0 : (q.y - s.y) / d;
				q = {
					x: cx(s.x + ax * min),
					y: clamp01$1(s.y + ay * min)
				};
			}
		}
		return q;
	};
	if (m.stun !== void 0 && t < m.stun) {
		const k = Math.max(0, 1 - dt * 2.4);
		const v = {
			x: m.v.x * k,
			y: m.v.y * k
		};
		return {
			...m,
			p: stones({
				x: cx(m.p.x + v.x * dt),
				y: clamp01$1(m.p.y + v.y * dt)
			}),
			v
		};
	}
	const len = Math.hypot(dir.x, dir.y);
	const d = len > 1 ? {
		x: dir.x / len,
		y: dir.y / len
	} : dir;
	let speed = o.speed;
	if (round && !o.ghost && round.slows.some((c) => dist$4(c, m.p) < c.r)) speed *= SLOW;
	const v = {
		x: d.x * speed,
		y: d.y * speed
	};
	let p = stones({
		x: cx(m.p.x + v.x * dt),
		y: clamp01$1(m.p.y + v.y * dt)
	});
	if (round && o.ghost && t < round.startAt) {
		const crypt = cryptOf(w);
		const c = dist$4(p, crypt);
		if (c > crypt.r - .015) {
			const k = (crypt.r - AVATAR_R$1 * .5) / c;
			p = {
				x: crypt.x + (p.x - crypt.x) * k,
				y: crypt.y + (p.y - crypt.y) * k
			};
		}
	}
	if (round && !o.ghost) for (const b of round.bats) {
		const at = rollerAt(b, t);
		if (dist$4(p, at) < b.r + .03) {
			const a = Math.atan2(p.y - at.y, p.x - at.x);
			const kv = {
				x: Math.cos(a) * KNOCK_SPEED,
				y: Math.sin(a) * KNOCK_SPEED
			};
			const push = b.r + AVATAR_R$1 + .01;
			return {
				p: stones({
					x: cx(at.x + Math.cos(a) * push),
					y: clamp01$1(at.y + Math.sin(a) * push)
				}),
				v: kv,
				stun: t + 500,
				hitAt: t,
				...m.warpTo !== void 0 ? { warpTo: m.warpTo } : {}
			};
		}
	}
	if (round && (m.warpTo === void 0 || t >= m.warpTo)) for (const tp of round.teleports) {
		if (dist$4(p, tp.a) < .04) return {
			p: {
				x: cx(tp.b.x + v.x * .2),
				y: clamp01$1(tp.b.y + v.y * .2)
			},
			v: {
				x: 0,
				y: 0
			},
			warpTo: t + 900,
			...m.hitAt !== void 0 ? { hitAt: m.hitAt } : {}
		};
		if (dist$4(p, tp.b) < .04) return {
			p: {
				x: cx(tp.a.x + v.x * .2),
				y: clamp01$1(tp.a.y + v.y * .2)
			},
			v: {
				x: 0,
				y: 0
			},
			warpTo: t + 900,
			...m.hitAt !== void 0 ? { hitAt: m.hitAt } : {}
		};
	}
	return {
		p,
		v: {
			x: 0,
			y: 0
		},
		...m.hitAt !== void 0 ? { hitAt: m.hitAt } : {},
		...m.warpTo !== void 0 ? { warpTo: m.warpTo } : {}
	};
}
var TIMED_OUT = "That question timed out. Ask again when you are ready.";
/** Whether an open question box should close now, and the line to say if so: null keeps it, '' closes it quietly. */
function closeQuestionNow(o) {
	if (!o.live) return "";
	if (o.marking) return null;
	if (o.openMs > 9e4) return TIMED_OUT;
	if (o.wanted) return null;
	return o.goneLine ?? "";
}
/** Whether a refused answer is worth sending again with the box left open (a busy server, or too soon). */
var answerAgainAfter = (status, reason) => status === 503 || reason === "too_soon";
//#endregion
//#region shared/classlive/crew.ts
/**
* Glitches (Class Live activity `crew`, docs/CREW-PLAN.md): a hidden-role game in a robot factory. Every pupil runs
* their own avatar about. Most are the Crew: they do jobs at the machines (a right answer fills the factory's power
* bar) and fix sparking machines (right answers fill the machine's fix bar). A few are secretly Glitches: they do no
* maths (James, 25 Nov 2026 NZ), they jam machines (the machine sparks 4 s later) and, from round 3, switch the lights
* off. The teacher calls a meeting; the class talks for 40 s and votes in secret on their devices. Whoever gets the
* most votes becomes a helper drone and the screen says kindly what they were. Crew win with a full power bar or every
* Glitch found; Glitches win with 4 machines sparking at once, the round's time running out, or as many Glitches as Crew.
*
* Pure rules: the server (shared/classlive/server.ts, crewServer.ts) and the screens share them. Times are ms since the
* session started; positions are board units (x 0 to w, y 0 to 1: the factory is CREW_W wide since 27 Nov 2026 NZ;
* older games without `w` are a unit square), as Four Corners.
*/
/** The robot factory's 8 machines round the Canteen (James's map pick, 25 Nov 2026 NZ). */
var MACHINES = [
	{
		id: 0,
		key: "assembly",
		name: "Robot Assembler",
		room: "Assembly",
		emoji: "🦾",
		big: true,
		x: .17,
		y: .18,
		r: .06
	},
	{
		id: 1,
		key: "paint",
		name: "Paint Sprayer",
		room: "Paint Shop",
		emoji: "🎨",
		big: false,
		x: .5,
		y: .12,
		r: .045
	},
	{
		id: 2,
		key: "boiler",
		name: "Steam Boiler",
		room: "Boiler Room",
		emoji: "♨️",
		big: true,
		x: .83,
		y: .18,
		r: .06
	},
	{
		id: 3,
		key: "sorter",
		name: "Bolt Sorter",
		room: "Sorting Belt",
		emoji: "🔩",
		big: false,
		x: .12,
		y: .5,
		r: .045
	},
	{
		id: 4,
		key: "battery",
		name: "Battery Charger",
		room: "Battery Bay",
		emoji: "🔋",
		big: false,
		x: .88,
		y: .5,
		r: .045
	},
	{
		id: 5,
		key: "control",
		name: "Light Switch Panel",
		room: "Control Room",
		emoji: "🎛️",
		big: false,
		x: .17,
		y: .83,
		r: .045
	},
	{
		id: 6,
		key: "packer",
		name: "Box Packer",
		room: "Packing Dock",
		emoji: "📦",
		big: true,
		x: .5,
		y: .88,
		r: .06
	},
	{
		id: 7,
		key: "recycler",
		name: "Recycler",
		room: "Recycling",
		emoji: "♻️",
		big: false,
		x: .83,
		y: .83,
		r: .045
	}
];
var CANTEEN = {
	x: .5,
	y: .5,
	r: .13
};
/** A round's (or game's) factory width. */
var widthOf = (x) => x?.w ?? 1;
/** Across a factory `w` wide: the same rooms, spread from the middle so the outer rooms keep their gap to the walls. */
var spreadX = (x, w = 1) => w === 1 ? x : w / 2 + (x - .5) * (w - .24) / .76;
var wideMachines = /* @__PURE__ */ new Map();
/** The 8 machines on a factory `w` wide (each room as it was, spread across the width; same ids, names and looks). */
function machinesOf(w = 1) {
	if (w === 1) return MACHINES;
	let out = wideMachines.get(w);
	if (!out) wideMachines.set(w, out = MACHINES.map((m) => ({
		...m,
		x: spreadX(m.x, w)
	})));
	return out;
}
/** The Canteen (the meeting table), in the middle of a factory `w` wide. */
var canteenOf = (w = 1) => ({
	...CANTEEN,
	x: w / 2
});
var fixNeed = (m) => m.big ? 3 : 2;
var POWERS = [
	"boots",
	"camera",
	"toolkit"
];
var POWER_WORDS = {
	boots: {
		name: "Rocket boots",
		emoji: "🚀",
		how: "Your next right answer makes you run faster for a few seconds."
	},
	camera: {
		name: "Camera",
		emoji: "📹",
		how: "Your next right answer lets you see the whole factory, even in the dark."
	},
	toolkit: {
		name: "Super toolkit",
		emoji: "🧰",
		how: "Your next right answer at a sparking machine mends it in one go."
	}
};
/** The round each extra first comes in (James, 25 Nov 2026 NZ: unlocked round by round; lights out from round 3). */
var UNLOCK = {
	items: 2,
	lights: 3,
	belts: 4
};
var AVATAR_R = .03;
/** Close enough to a machine to use it (centre to centre, beyond the machine's edge). */
var REACH = .07;
var GRAB_R = .05;
var SPEED = .27;
var BOOTS = 1.4;
var BELT_SPEED = .12;
/** A jam starts sparking this long after it is set (James: delayed jam). */
var JAM_DELAY = 4e3;
/** A Glitch's fake job: hold Work this long at the machine. */
var WORK_MS = 3e3;
var LIGHT_R = .2;
var dist$3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var clamp01 = (v) => Math.min(.97, Math.max(AVATAR_R, v));
var clampW = (v, w) => Math.min(w - AVATAR_R, Math.max(AVATAR_R, v));
function phaseOf(r, t) {
	if (!r) return "wait";
	if (r.done) return "done";
	if (r.meeting) return t < r.meeting.talkEnd ? "talk" : r.meeting.revealEnd === null ? "vote" : "reveal";
	return t < r.startAt ? "roles" : "work";
}
/**
* Whether a pupil's open question should close by itself, and the friendly line to say if so (null: keep it open).
* The question box used to vanish when the reason for it went away, leaving `question` set: no box, no buttons and a
* robot that couldn't move until a reload (2 Dec 2026). The rules every pad follows are in ./question.ts; this adds
* Glitches' own lines for what went.
*/
function dropQuestion(asked, now, o) {
	const goneLine = !o.gone ? "" : asked.kind === "fix" ? "🔧 Someone else fixed it!" : asked.kind === "lights" ? "💡 The lights are back on!" : asked.kind === "job" ? "That job is done. Find your next one!" : "";
	return closeQuestionNow({
		live: o.live,
		marking: o.marking,
		openMs: o.openMs,
		wanted: !!now,
		goneLine
	});
}
var speedOf = (m, t) => SPEED * (m.bootsTo > t ? BOOTS : 1);
var onBelt = (b, p) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
/**
* One step: `dir` is the joystick (length 0 to 1), dt in ms. Players bump into machines and the Canteen tables stay
* open; belts carry anyone but drones. Nobody moves during the role cards or a meeting.
*/
function stepCrew(m, dir, dtMs, round, t, o) {
	if (!round || round.done || round.meeting || t < round.startAt) return m;
	const dt = Math.min(100, Math.max(0, dtMs)) / 1e3;
	const w = widthOf(round);
	const len = Math.hypot(dir.x, dir.y);
	const d = len > 1 ? {
		x: dir.x / len,
		y: dir.y / len
	} : dir;
	let p = {
		x: m.p.x + d.x * o.speed * dt,
		y: m.p.y + d.y * o.speed * dt
	};
	if (!o.drone) {
		for (const b of round.belts) if (onBelt(b, m.p)) p = {
			x: p.x + b.dx * BELT_SPEED * dt,
			y: p.y + b.dy * BELT_SPEED * dt
		};
		for (const mc of machinesOf(w)) {
			const dd = dist$3(p, mc);
			const min = mc.r + AVATAR_R;
			if (dd < min) {
				const ax = dd < 1e-6 ? 1 : (p.x - mc.x) / dd;
				const ay = dd < 1e-6 ? 0 : (p.y - mc.y) / dd;
				p = {
					x: mc.x + ax * min,
					y: mc.y + ay * min
				};
			}
		}
	}
	return { p: {
		x: clampW(p.x, w),
		y: clamp01(p.y)
	} };
}
//#endregion
//#region shared/classlive/relay.ts
/**
* Toon Flap Relay (docs/RELAY-PLAN.md): the rules, pure functions only. The class is dealt into colour teams of 4 or 5;
* every team has one flyer up at a time, racing the same Toon Flap course in its own lane. A turn is 30 s of flying, then
* the next teammate carries on from where the bird got to. Teammates who aren't flying answer maths questions for
* sparks, and spend them on perks for their own flyer or troubles that land on a random other team. First team to the
* nest wins the race; the teacher picks 1, 3 or 5 races.
*
* The physics is Toon Flap's (shared/toonflap: same numbers, same fixed 1/60 s step), with the relay's effects added in
* `flyStep`. Every effect is laid down as a stretch of the course (x0 to x1), never a time, so the flyer's iPad and the
* server replay the same flaps to the same place. Effects always start a couple of walls ahead of where the server last
* saw the bird, so the flyer's iPad hears of them (in the reply to its next flap list) before it gets there.
*/
/** A turn: this many steps of flying (hovering doesn't count). */
var TURN_STEPS = 1800;
/** Narrow gaps never get smaller than Toon Flap level 10's (3.5 bird heights). */
var MIN_GAP = 3.5 * BIRD_SIZE;
/** Teams: up to six colours. */
var TEAM_WORDS = [
	{
		name: "Red",
		colour: "#ef4444",
		emoji: "🟥"
	},
	{
		name: "Blue",
		colour: "#3b82f6",
		emoji: "🟦"
	},
	{
		name: "Green",
		colour: "#22c55e",
		emoji: "🟩"
	},
	{
		name: "Yellow",
		colour: "#eab308",
		emoji: "🟨"
	},
	{
		name: "Purple",
		colour: "#a855f7",
		emoji: "🟪"
	},
	{
		name: "Orange",
		colour: "#f97316",
		emoji: "🟧"
	}
];
var TROUBLES = [
	"wind",
	"fog",
	"wall",
	"narrow"
];
var FX_WORDS = {
	shield: {
		name: "Shield",
		emoji: "🛡️",
		how: "Blocks the next bump."
	},
	wide: {
		name: "Wide gaps",
		emoji: "↕️",
		how: "The next 3 walls have bigger gaps."
	},
	slow: {
		name: "Slow-mo",
		emoji: "🐢",
		how: "Everything slows down for 5 seconds."
	},
	tailwind: {
		name: "Tailwind",
		emoji: "💨",
		how: "Zoom ahead past the next 3 walls."
	},
	magnet: {
		name: "Magnet",
		emoji: "🧲",
		how: "Pulls your bird to the middle of the next 2 gaps."
	},
	ghost: {
		name: "Ghost wings",
		emoji: "👻",
		how: "Fly right through the next wall."
	},
	mini: {
		name: "Mini bird",
		emoji: "🐣",
		how: "Your bird shrinks for 8 seconds."
	},
	clear: {
		name: "Clear sky",
		emoji: "🌈",
		how: "Blows away any trouble on your flyer."
	},
	wind: {
		name: "Wind gust",
		emoji: "🌬️",
		how: "Blows their bird up or down for 5 seconds."
	},
	fog: {
		name: "Fog",
		emoji: "🌫️",
		how: "They can only see close to their bird for 5 seconds."
	},
	wall: {
		name: "Extra wall",
		emoji: "🧱",
		how: "An extra wall pops up in front of them."
	},
	narrow: {
		name: "Narrow gaps",
		emoji: "🤏",
		how: "Their next 2 walls have smaller gaps."
	}
};
var isTrouble = (k) => TROUBLES.includes(k);
/** Each race a little tighter (race 1 is Toon Flap level 1), always slow wings so Years 1 to 8 can all fly it. */
var RACE_TUNE = [
	{
		gap: 5,
		spacing: 2.6,
		wander: 1.2
	},
	{
		gap: 4.8,
		spacing: 2.5,
		wander: 1.6
	},
	{
		gap: 4.6,
		spacing: 2.4,
		wander: 1.9
	},
	{
		gap: 4.4,
		spacing: 2.3,
		wander: 2.1
	},
	{
		gap: 4.2,
		spacing: 2.2,
		wander: 2.2
	}
];
function stream(seed) {
	let s = Math.abs(seed) % 2147483646 + 1;
	return () => {
		s = s * 48271 % 2147483647;
		return s / 2147483647;
	};
}
var RELAY_DEF = (n) => ({
	n: 1,
	id: `relay-${n}`,
	name: "Stadium Sky",
	world: "a sports-day stadium sky",
	seconds: 120,
	pace: "slow",
	gap: RACE_TUNE[Math.min(n, 5) - 1].gap,
	spacing: RACE_TUNE[Math.min(n, 5) - 1].spacing,
	checks: 0,
	answerWalls: 0,
	answerGaps: 2,
	wander: RACE_TUNE[Math.min(n, 5) - 1].wander,
	features: [],
	newThing: ""
});
var courseCache = /* @__PURE__ */ new Map();
/** Race `n`'s course from its seed: the same for every team (and on every device). */
function relayCourse(n, seed) {
	const key = `${n}:${seed}`;
	const hit = courseCache.get(key);
	if (hit) return hit;
	const def = RELAY_DEF(n);
	const speed = WINGS.slow.speed;
	const random = stream(seed * 7 + n);
	const mid = 5;
	const endX = 2 + speed * 120;
	const walls = [];
	let x = 2 + speed * LEAD_IN_SECONDS;
	let lastY = mid;
	for (let i = 0; x < endX; i++) {
		const h = def.gap * BIRD_SIZE;
		const reach = i === 0 ? .6 : def.wander;
		const maxJump = 2.2 + def.spacing * .6;
		let y = mid + (random() * 2 - 1) * reach;
		y = Math.max(lastY - maxJump, Math.min(lastY + maxJump, y));
		const room = h / 2 + .8;
		y = Math.max(room, Math.min(10 - room, y));
		walls.push({
			i,
			x,
			gaps: [{
				y,
				h
			}]
		});
		lastY = y;
		x += speed * def.spacing;
	}
	const big = 9999;
	const course = {
		def,
		speed,
		walls,
		perches: [],
		signs: [],
		zones: [],
		presents: [],
		nestX: walls[walls.length - 1].x + WALL_WIDTH + 4,
		medals: {
			gold: big,
			silver: big,
			goldPlain: big,
			silverPlain: big
		}
	};
	if (courseCache.size > 40) courseCache.clear();
	courseCache.set(key, course);
	return course;
}
/** Gap size change of each effect (multiplied together). */
var GAP_SCALE = {
	wide: 1.3,
	tailwind: 1.15,
	narrow: .8
};
/** A team's own course: the race's course with its extra walls in, its gaps resized and its wind as zones. */
function teamCourse(base, effects) {
	if (!effects.length) return base;
	const walls = base.walls.map((w) => ({
		...w,
		gaps: w.gaps.map((g) => ({ ...g }))
	}));
	for (const e of effects) if (e.kind === "wall" && e.gapY !== void 0 && e.gapH !== void 0) walls.push({
		i: -1,
		x: e.x0,
		gaps: [{
			y: e.gapY,
			h: e.gapH
		}]
	});
	walls.sort((a, b) => a.x - b.x);
	walls.forEach((w, i) => {
		w.i = i;
	});
	for (const w of walls) {
		let k = 1;
		for (const e of effects) {
			const s = GAP_SCALE[e.kind];
			if (s && w.x + 1.3 >= e.x0 && w.x <= e.x1) k *= s;
		}
		if (k !== 1) for (const g of w.gaps) {
			g.h = Math.max(MIN_GAP, Math.min(8.8, g.h * k));
			g.y = Math.max(g.h / 2 + .3, Math.min(10 - g.h / 2 - .3, g.y));
		}
	}
	const zones = effects.filter((e) => e.kind === "wind").map((e) => ({
		kind: "gust",
		x0: e.x0,
		x1: e.x1,
		push: e.push ?? 7,
		gravity: 1
	}));
	return {
		...base,
		walls,
		zones
	};
}
var on$1 = (e, x) => x >= e.x0 && x <= e.x1;
var has = (effects, kind, x) => effects.some((e) => e.kind === kind && on$1(e, x));
function inside(y, half, g) {
	return y - half >= g.y - g.h / 2 && y + half <= g.y + g.h / 2;
}
function newFly(turn) {
	return {
		t: 0,
		x: turn.x0,
		y: turn.y0,
		vy: 0,
		mode: "hover",
		hover: "start",
		bumps: 0,
		nextWall: turn.w0,
		perches: 0,
		picks: [],
		got: [],
		outcome: "running",
		used: [],
		phaseTo: -1
	};
}
function respawn(course, s) {
	const wall = course.walls[s.nextWall];
	if (wall) {
		const before = s.nextWall > 0 ? course.walls[s.nextWall - 1].x + WALL_WIDTH : 2;
		s.x = wall.x - (wall.x - before) * RESPAWN_BACK;
		s.y = wall.gaps[0].y - RESPAWN_LOW;
	} else s.y = 5;
	s.vy = 0;
	s.mode = "hover";
	s.hover = "bump";
}
/** One step (1/60 s). While hovering, a step without a flap does nothing. `course` is the team's course (teamCourse). */
function flyStep(course, effects, s, flap) {
	if (s.mode === "done") return null;
	if (s.mode === "hover") {
		if (!flap) return "wait";
		s.mode = "fly";
	}
	const wings = WINGS[course.def.pace];
	let gravity = wings.gravity;
	let push = 0;
	for (const z of course.zones) if (s.x >= z.x0 && s.x <= z.x1) {
		push += z.push;
		gravity *= z.gravity;
	}
	if (flap) s.vy = wings.lift;
	const wallNow = course.walls[s.nextWall];
	if (wallNow && has(effects, "magnet", s.x)) push += (wallNow.gaps[0].y - s.y) * 6 - s.vy * 1.5;
	s.vy += (push - gravity) * DT;
	if (s.vy < -wings.maxFall) s.vy = -wings.maxFall;
	if (s.vy > wings.lift * 1.5) s.vy = wings.lift * 1.5;
	s.y += s.vy * DT;
	const speedK = has(effects, "slow", s.x) ? .7 : has(effects, "tailwind", s.x) ? 1.5 : 1;
	s.x += course.speed * speedK * DT;
	s.t++;
	const half = has(effects, "mini", s.x) ? BIRD_HALF * .7 : BIRD_HALF;
	while (s.nextWall < course.walls.length && course.walls[s.nextWall].x + 1.3 < s.x - half) s.nextWall++;
	const edge = s.y - half < 0 || s.y + half > 10;
	let wallHit = false;
	const ghost = has(effects, "ghost", s.x) || s.x <= s.phaseTo;
	for (let w = s.nextWall; !ghost && !wallHit && w < course.walls.length; w++) {
		const wall = course.walls[w];
		if (wall.x > s.x + half) break;
		if (!wall.gaps.some((g) => inside(s.y, half, g))) wallHit = true;
	}
	if (edge || wallHit) {
		const shield = effects.find((e) => e.kind === "shield" && e.to >= 0 && s.x >= e.x0 && s.x <= e.x1 && !s.used.includes(e.id));
		if (shield) {
			s.used.push(shield.id);
			if (edge) {
				s.y = Math.max(half, Math.min(10 - half, s.y));
				s.vy = s.y < 5 ? wings.lift * .8 : -1;
			}
			if (wallHit) s.phaseTo = course.walls[s.nextWall].x + WALL_WIDTH + half;
			return "shield";
		}
		s.bumps++;
		respawn(course, s);
		return "bump";
	}
	if (s.x >= course.nestX) {
		s.mode = "done";
		s.outcome = "finished";
		return "nest";
	}
	return null;
}
//#endregion
//#region shared/classlive/shark.ts
/**
* Shark Bay (docs/SHARK-PLAN.md): the rules, pure functions only. A Four Corners variant (`CornersGame` with
* `variant: 'shark'`), so the room, positions, jail, questions, power-ups and rewards all run through Four Corners'
* code; only what differs lives here.
*
* The board is a round bay in the unit square (an oval bay on a wide board, `w` wide: see `bayCentre`, `inBay`,
* `quarterOf`). Rope lines split it into four coloured quarters that slowly spin round
* the bay (from round 2, faster each round). Pupils start on the jetty in the middle. When the run ends the shark strikes
* one quarter (two in a "two sharks" round, none when it is full): everyone in it is caught, and so is anyone still on
* the jetty, unless they are hiding under a boat. Boats drift round the bay; each has a few seats, and the pupils nearest
* its middle fit.
*/
var QUARTER_NAMES = [
	"Red",
	"Yellow",
	"Green",
	"Purple"
];
var QUARTER_COLOURS = [
	"#ef4444",
	"#facc15",
	"#22c55e",
	"#a855f7"
];
/** What each bay calls things. */
var BAY_WORDS = {
	lagoon: {
		name: "Sunny Lagoon",
		storm: "Seaweed",
		ice: "Fast current",
		roller: "Big wave",
		teleport: "Whirlpool",
		fog: "Murky water",
		jail: "Shark's Cave",
		boat: "Rowboat",
		dock: "Jetty"
	},
	reef: {
		name: "Coral Reef",
		storm: "Kelp forest",
		ice: "Rip current",
		roller: "Rolling wave",
		teleport: "Bubble tube",
		fog: "Sand cloud",
		jail: "Shark's Cave",
		boat: "Glass-bottom boat",
		dock: "Reef rock"
	},
	pirate: {
		name: "Pirate Cove",
		storm: "Tangled nets",
		ice: "Whirling tide",
		roller: "Rolling barrel",
		teleport: "Secret tunnel",
		fog: "Cannon smoke",
		jail: "Shark's Cave",
		boat: "Pirate dinghy",
		dock: "Pirate pier"
	},
	icy: {
		name: "Icy Bay",
		storm: "Slushy ice",
		ice: "Ice slide",
		roller: "Rolling iceberg",
		teleport: "Ice hole",
		fog: "Sea fog",
		jail: "Shark's Cave",
		boat: "Ice floe",
		dock: "Ice jetty"
	}
};
/** Power-ups keep Four Corners' powers, with sea names. */
var SHARK_POWER_WORDS = {
	shield: {
		name: "Shark cage",
		emoji: "🛡️",
		how: "Simon can't catch you this round."
	},
	speed: {
		name: "Dolphin dash",
		emoji: "🐬",
		how: "Swim faster this round and the next two."
	},
	key: {
		name: "Rescue ring",
		emoji: "🛟",
		how: "Pulls a friend out of the Shark's Cave."
	},
	crystal: {
		name: "Periscope",
		emoji: "🔭",
		how: "Shows you one safe colour this round."
	},
	jump: {
		name: "Jet ski",
		emoji: "🚤",
		how: "Tap a colour to zoom straight there."
	},
	double: {
		name: "Pearl",
		emoji: "🦪",
		how: "Two points if you are safe this round."
	},
	ghost: {
		name: "Ink cloud",
		emoji: "🦑",
		how: "Swim through hazards this round and the next."
	}
};
/** The middle of the bay on a board `w` wide. */
var bayCentre = (w = 1) => centreOf(w);
/** The bay's radius (the water inside the unit square; on a wide board, its half height). */
var POOL_R = .47;
/** The jetty in the middle: still on it when the shark strikes means caught. */
var DOCK_R = .15;
/** Hiding under a boat: this close to its middle. */
var BOAT_R = .075;
var dist$2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var TAU = Math.PI * 2;
/** The quarters' turn at session time t (they stop when the run ends). */
function spinAt(r, t) {
	const s = Math.max(0, Math.min(t, r.runEnd) - r.startAt) / 1e3;
	return r.spin0 + r.spinRate * s;
}
/** The angle of a spot round the bay's middle, in bay coordinates (x squashed by w), as the quarters are drawn. */
function bayAngle(p, w = 1) {
	return Math.atan2(p.y - .5, (p.x - w / 2) / w);
}
/** A spot at this angle and radius in bay coordinates (radius 1 is the round bay's edge on a square board). */
function bayPoint(a, radius, w = 1) {
	return {
		x: w / 2 + Math.cos(a) * radius * w,
		y: .5 + Math.sin(a) * radius
	};
}
/** Which quarter a spot is in at this turn, or null on the jetty. 0 starts top left, then clockwise. */
function quarterOf(p, spin, w = 1) {
	if (dist$2(p, bayCentre(w)) < .15) return null;
	const n = ((bayAngle(p, w) - spin + Math.PI) % TAU + TAU) % TAU;
	return Math.floor(n / (Math.PI / 2)) % 4;
}
/** The middle of a quarter (for a Jet ski, the shark's leap and labels), at this turn. */
function quarterMid(q, spin, radius = .3, w = 1) {
	return bayPoint(spin - Math.PI + (q + .5) * (Math.PI / 2), radius, w);
}
/** Where a boat is: it drifts round the bay's middle (an oval on a wide board, `r.w`). */
function boatAt(b, r, t) {
	const s = Math.max(0, Math.min(t, r.runEnd) - r.startAt) / 1e3;
	return bayPoint(b.a0 + b.w * s, b.orbit, widthOf$3(r));
}
/** The way a boat points at a spot on its oval (radians, screen angle), for drawing it. */
function boatHeading(b, p, w = 1) {
	const a = bayAngle(p, w);
	const turn = b.w > 0 ? 1 : -1;
	return Math.atan2(Math.cos(a) * turn, -Math.sin(a) * w * turn);
}
/** Keeps a spot in the water (inside the oval on a board `w` wide). */
function inBay(p, w = 1) {
	const c = bayCentre(w);
	const ax = POOL_R * w - AVATAR_R$4;
	const ay = POOL_R - AVATAR_R$4;
	const d = Math.hypot((p.x - c.x) / ax, (p.y - c.y) / ay);
	if (d <= 1) return p;
	return {
		x: c.x + (p.x - c.x) / d,
		y: c.y + (p.y - c.y) / d
	};
}
/** One step of swimming: Four Corners' movement (seaweed, currents, whirlpools, waves), kept inside the bay. */
function sharkMove(m, dir, dtMs, round, t, opts) {
	const w = round?.w ?? opts.w ?? 1;
	const next = stepMove$1(m, dir, dtMs, round ? {
		...round,
		hole: false,
		gate: null
	} : null, t, {
		...opts,
		w
	});
	return {
		...next,
		p: inBay(next.p, w)
	};
}
//#endregion
//#region shared/classlive/server.ts
var ACTIVITY_NAMES = {
	stars: "Star Web",
	serpent: "Serpent Chain",
	mural: "Mystery Mural",
	corners: "Four Corners",
	shark: "Shark Bay",
	ghost: "Ghost Tag",
	clash: "Colour Clash",
	thrones: "Musical Thrones",
	lava: "Floor is Lava",
	crew: "Glitches",
	relay: "Toon Flap Relay",
	jail: "Real-life Four Corners",
	mingle: "Maths Mingle",
	rocket: "Rocket Relay",
	stand: "Stand Up If",
	headsup: "Heads Up Numbers",
	hunt: "Code Hunt",
	hearth: "Hearthlight"
};
//#endregion
//#region src/games/classlive/muralPictures.tsx
var import_jsx_runtime = require_jsx_runtime();
var Sea = ({ y = 100, c = "#1b6fb5" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
	x: "0",
	y,
	width: "240",
	height: 160 - y,
	fill: c
});
var Wave = ({ x, y, c = "#ffffff" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
	d: `M${x} ${y} q6 -8 12 0 t12 0 t12 0`,
	fill: "none",
	stroke: c,
	strokeWidth: "3",
	strokeLinecap: "round",
	opacity: "0.8"
});
var Cloud = ({ x, y, s = 1 }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
	transform: `translate(${x} ${y}) scale(${s})`,
	fill: "#fff",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "0",
			cy: "0",
			rx: "22",
			ry: "10"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "-8",
			cy: "-8",
			r: "10"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "8",
			cy: "-10",
			r: "13"
		})
	]
});
var Star = ({ x, y, r = 2 }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
	cx: x,
	cy: y,
	r,
	fill: "#fff6b0"
});
var ART = {
	whale: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "160",
			fill: "#7fd6ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sea, {
			y: 78,
			c: "#1f86d1"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sea, {
			y: 118,
			c: "#14589c"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "205",
			cy: "26",
			r: "16",
			fill: "#ffe14d"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M118 78 q-6 -22 -16 -30 M118 78 q4 -24 14 -32 M118 78 v-26",
			stroke: "#d6f3ff",
			strokeWidth: "5",
			strokeLinecap: "round",
			fill: "none"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "102",
			cy: "46",
			r: "4",
			fill: "#d6f3ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "132",
			cy: "44",
			r: "4",
			fill: "#d6f3ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "118",
			cy: "48",
			r: "4",
			fill: "#d6f3ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M40 112 q10 -48 80 -40 q64 4 88 34 q-14 -4 -22 4 q10 10 28 8 q-8 22 -34 14 q-30 36 -84 28 q-52 -6 -56 -48z",
			fill: "#3b63d6"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M60 118 q60 24 130 -4 q-30 30 -70 30 q-44 0 -60 -26z",
			fill: "#cfe0ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M214 98 q18 -22 24 -34 q4 22 -6 42z M214 106 q22 8 24 26 q-20 -2 -30 -16z",
			fill: "#2c4cb3"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "68",
			cy: "100",
			r: "6",
			fill: "#fff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "70",
			cy: "101",
			r: "3",
			fill: "#10204a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M52 114 q12 8 26 6",
			stroke: "#10204a",
			strokeWidth: "3",
			fill: "none",
			strokeLinecap: "round"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, {
			x: 12,
			y: 92
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, {
			x: 170,
			y: 86
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, {
			x: 20,
			y: 140,
			c: "#7fd6ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, {
			x: 150,
			y: 142,
			c: "#7fd6ff"
		})
	] }),
	volcano: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "160",
			fill: "#ffb347"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "70",
			fill: "#ff7a59"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "40",
			cy: "40",
			r: "20",
			fill: "#ffe14d"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "124",
			cy: "44",
			r: "14",
			fill: "#6b4b5e"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "140",
			cy: "30",
			r: "12",
			fill: "#7d5b6e"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "158",
			cy: "20",
			r: "10",
			fill: "#8a6a7c"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "178",
			cy: "12",
			r: "8",
			fill: "#97788a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M30 150 L98 56 L142 56 L212 150z",
			fill: "#6b3b22"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M98 56 L142 56 L136 70 L120 62 L104 72z",
			fill: "#ff3d2e"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M106 66 q-6 30 -18 56 q12 4 20 -8z M128 68 q8 26 6 46 q14 -2 22 14 q-8 -34 -16 -52z",
			fill: "#ff7a1c"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M104 54 l-2 -14 l8 6 l4 -12 l6 12 l8 -8 l-2 16z",
			fill: "#ff5d1c"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			y: "132",
			width: "240",
			height: "28",
			fill: "#2e8b3a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "46",
			cy: "140",
			rx: "30",
			ry: "12",
			fill: "#3dae4b"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "200",
			cy: "142",
			rx: "34",
			ry: "12",
			fill: "#3dae4b"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "170",
			cy: "40",
			r: "5",
			fill: "#ff5d1c"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "76",
			cy: "24",
			r: "4",
			fill: "#ff5d1c"
		})
	] }),
	castle: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "160",
			fill: "#7fc8ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cloud, {
			x: 40,
			y: 30
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cloud, {
			x: 190,
			y: 44,
			s: .8
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			y: "128",
			width: "240",
			height: "32",
			fill: "#4fbf5a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "62",
			y: "70",
			width: "116",
			height: "62",
			fill: "#c7b8ee"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "62",
			y: "70",
			width: "116",
			height: "8",
			fill: "#a897d8"
		}),
		[
			66,
			84,
			102,
			120,
			138,
			156
		].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x,
			y: "62",
			width: "10",
			height: "10",
			fill: "#c7b8ee"
		}, x)),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "34",
			y: "52",
			width: "34",
			height: "80",
			fill: "#b3a2e4"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "172",
			y: "52",
			width: "34",
			height: "80",
			fill: "#b3a2e4"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M28 54 L51 18 L74 54z",
			fill: "#e8384f"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M166 54 L189 18 L212 54z",
			fill: "#e8384f"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "104",
			y: "40",
			width: "32",
			height: "40",
			fill: "#b3a2e4"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M98 42 L120 6 L142 42z",
			fill: "#2f7be8"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M120 6 v-10 l12 4 l-12 4",
			fill: "#ffd23f"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M104 132 v-28 a16 16 0 0 1 32 0 v28z",
			fill: "#3a2a66"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "46",
			y: "76",
			width: "8",
			height: "14",
			rx: "4",
			fill: "#3a2a66"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "186",
			y: "76",
			width: "8",
			height: "14",
			rx: "4",
			fill: "#3a2a66"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "116",
			y: "56",
			width: "8",
			height: "12",
			rx: "4",
			fill: "#3a2a66"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "76",
			y: "88",
			width: "10",
			height: "14",
			fill: "#ffd23f"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "154",
			y: "88",
			width: "10",
			height: "14",
			fill: "#ffd23f"
		})
	] }),
	rocket: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "160",
			fill: "#1c1458"
		}),
		[
			[20, 20],
			[60, 50],
			[200, 22],
			[170, 70],
			[30, 110],
			[220, 120],
			[90, 14],
			[150, 30],
			[14, 70]
		].map(([x, y]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
			x,
			y,
			r: 2.4
		}, `${x}${y}`)),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "196",
			cy: "116",
			r: "30",
			fill: "#ff7bd5"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "196",
			cy: "116",
			rx: "46",
			ry: "8",
			fill: "none",
			stroke: "#ffd23f",
			strokeWidth: "4"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "44",
			cy: "124",
			r: "14",
			fill: "#5fd4ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M96 150 q-18 -40 0 -92 q8 -22 24 -34 q16 12 24 34 q18 52 0 92z",
			fill: "#f4f7ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M120 24 q16 12 24 34 h-48 q8 -22 24 -34z",
			fill: "#ff3d5e"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "120",
			cy: "78",
			r: "15",
			fill: "#2f7be8"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "120",
			cy: "78",
			r: "9",
			fill: "#8ad7ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M96 118 l-24 28 l8 -42z M144 118 l24 28 l-8 -42z",
			fill: "#ff3d5e"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "104",
			y: "146",
			width: "32",
			height: "6",
			fill: "#8a96c8"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M106 152 q14 30 28 0 q-14 8 -28 0z",
			fill: "#ff9f1c"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M112 152 q8 18 16 0z",
			fill: "#ffe14d"
		})
	] }),
	kiwi: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "160",
			fill: "#a5e08a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M0 100 q40 -50 80 0 q20 -30 50 -6 q30 -40 60 4 q26 -20 50 0 v62 h-240z",
			fill: "#4fae52"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			y: "124",
			width: "240",
			height: "36",
			fill: "#7a5230"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M20 90 q-10 -40 10 -70 M26 94 q-4 -30 22 -50 M214 92 q12 -40 -8 -70 M208 96 q4 -30 -20 -50",
			stroke: "#2f8f43",
			strokeWidth: "8",
			strokeLinecap: "round",
			fill: "none"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "116",
			cy: "94",
			rx: "56",
			ry: "42",
			fill: "#8a5a2b"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M84 64 q10 -6 20 -4 M96 78 q14 -6 26 -4 M100 98 q16 -4 30 2 M126 66 q12 -4 22 2 M132 84 q12 -2 20 6",
			stroke: "#5e3a18",
			strokeWidth: "3.5",
			strokeLinecap: "round",
			fill: "none"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "68",
			cy: "66",
			r: "22",
			fill: "#9c6a35"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M52 70 L6 106 L12 110 L58 82z",
			fill: "#f2cf7a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "70",
			cy: "60",
			r: "6",
			fill: "#fff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "68",
			cy: "60",
			r: "3",
			fill: "#1b1b1b"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M100 132 v-8 M96 132 h14 M132 132 v-8 M128 132 h14",
			stroke: "#f0a84a",
			strokeWidth: "5",
			strokeLinecap: "round"
		})
	] }),
	dragon: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "160",
			fill: "#5b2fa8"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M0 160 L0 110 L30 80 L56 112 L84 70 L120 120 L156 66 L190 112 L214 84 L240 110 V160z",
			fill: "#3b1c78"
		}),
		[
			[30, 24],
			[200, 20],
			[170, 50],
			[70, 40]
		].map(([x, y]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
			x,
			y,
			r: 2.4
		}, `${x}${y}`)),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M96 84 L40 30 q-6 40 14 66z M142 84 L200 28 q8 42 -16 70z",
			fill: "#ff5d3a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M70 150 q-4 -50 36 -70 q30 -14 52 6 q18 20 12 64z",
			fill: "#3fbf55"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M88 146 q10 -34 44 -40 q-4 36 -8 40z",
			fill: "#ffe14d"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M170 150 q34 -4 54 -30 q-30 12 -52 -2z",
			fill: "#3fbf55"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "104",
			cy: "66",
			r: "30",
			fill: "#3fbf55"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M86 44 l-10 -22 l20 12z M122 40 l8 -24 l10 24z",
			fill: "#ffe14d"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "94",
			cy: "62",
			r: "8",
			fill: "#fff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "114",
			cy: "62",
			r: "8",
			fill: "#fff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "95",
			cy: "63",
			r: "4",
			fill: "#10201a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "115",
			cy: "63",
			r: "4",
			fill: "#10201a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "104",
			cy: "82",
			rx: "14",
			ry: "9",
			fill: "#2ea146"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "99",
			cy: "82",
			r: "2",
			fill: "#10201a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "109",
			cy: "82",
			r: "2",
			fill: "#10201a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M118 90 q30 4 50 -10 q-6 26 -26 30 q4 -10 -24 -20z",
			fill: "#ff9f1c"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M126 92 q22 2 34 -6 q-4 14 -18 18z",
			fill: "#ffe14d"
		})
	] }),
	lighthouse: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "160",
			fill: "#ff9e7a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "64",
			fill: "#ffd08a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "40",
			cy: "70",
			r: "24",
			fill: "#fff0a0"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sea, {
			y: 104,
			c: "#1d6fb8"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, {
			x: 10,
			y: 120
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, {
			x: 150,
			y: 126
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, {
			x: 80,
			y: 142,
			c: "#7fd6ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M150 160 q-6 -34 22 -48 q32 -4 52 18 l16 30z",
			fill: "#4a3a38"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M96 118 L108 36 H132 L144 118z",
			fill: "#f7f7f7"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M101 90 L103 70 H137 L139 90z M106 56 L108 36 H132 L134 56z",
			fill: "#e8384f"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "102",
			y: "26",
			width: "36",
			height: "12",
			fill: "#3a3a52"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "108",
			y: "10",
			width: "24",
			height: "16",
			fill: "#ffe14d"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M120 2 L132 10 H108z",
			fill: "#e8384f"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M132 18 L240 -4 V40z M108 18 L0 -4 V40z",
			fill: "#fff6b0",
			opacity: "0.55"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M112 118 v-14 a8 8 0 0 1 16 0 v14z",
			fill: "#3a2a66"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M80 160 q8 -30 36 -42 h8 q26 12 34 42z",
			fill: "#5a4a46"
		})
	] }),
	octopus: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "160",
			fill: "#14a3b8"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			y: "108",
			width: "240",
			height: "52",
			fill: "#e7c98a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "40",
			cy: "112",
			rx: "26",
			ry: "10",
			fill: "#d1ae6a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "206",
			cy: "116",
			rx: "30",
			ry: "10",
			fill: "#d1ae6a"
		}),
		[
			[
				30,
				30,
				7
			],
			[
				50,
				60,
				5
			],
			[
				200,
				40,
				8
			],
			[
				214,
				80,
				5
			],
			[
				180,
				20,
				4
			]
		].map(([x, y, r]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: x,
			cy: y,
			r,
			fill: "none",
			stroke: "#c7f3ff",
			strokeWidth: "2.5"
		}, `${x}${y}`)),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			fill: "none",
			stroke: "#e8387f",
			strokeWidth: "14",
			strokeLinecap: "round",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M84 96 q-30 20 -44 -2 q-8 -12 4 -20" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M96 104 q-26 34 -50 24" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M110 108 q-8 28 -26 34" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M126 108 q6 28 26 34" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M144 104 q26 34 50 24" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M156 96 q30 20 44 -2 q8 -12 -4 -20" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M100 100 q-14 22 -10 38" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M140 100 q14 22 10 38" })
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "120",
			cy: "64",
			rx: "48",
			ry: "46",
			fill: "#ff5c9d"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "94",
			cy: "44",
			r: "5",
			fill: "#ffb3d0"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "104",
			cy: "34",
			r: "3",
			fill: "#ffb3d0"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "146",
			cy: "38",
			r: "4",
			fill: "#ffb3d0"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "102",
			cy: "68",
			r: "12",
			fill: "#fff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "138",
			cy: "68",
			r: "12",
			fill: "#fff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "104",
			cy: "70",
			r: "6",
			fill: "#1d1d3a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "136",
			cy: "70",
			r: "6",
			fill: "#1d1d3a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M108 90 q12 10 24 0",
			stroke: "#7a1f48",
			strokeWidth: "4",
			fill: "none",
			strokeLinecap: "round"
		})
	] }),
	treehouse: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "160",
			fill: "#9fe0ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cloud, {
			x: 190,
			y: 26,
			s: .8
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cloud, {
			x: 34,
			y: 40,
			s: .7
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			y: "136",
			width: "240",
			height: "24",
			fill: "#4fbf5a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "120",
			cy: "52",
			r: "46",
			fill: "#2f9e44"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "68",
			cy: "66",
			r: "34",
			fill: "#3fb554"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "174",
			cy: "66",
			r: "34",
			fill: "#3fb554"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "120",
			cy: "30",
			r: "26",
			fill: "#52c768"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M104 160 q6 -60 -2 -100 h36 q-8 40 -2 100z",
			fill: "#7a4a24"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "74",
			y: "76",
			width: "92",
			height: "52",
			fill: "#d28a4a"
		}),
		[
			88,
			104,
			120,
			136,
			152
		].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: `M${x} 76 v52`,
			stroke: "#a8652d",
			strokeWidth: "2"
		}, x)),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M66 78 L120 42 L174 78z",
			fill: "#e8384f"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "92",
			y: "92",
			width: "22",
			height: "22",
			rx: "3",
			fill: "#8ad7ff",
			stroke: "#6b3a1a",
			strokeWidth: "4"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "128",
			y: "92",
			width: "22",
			height: "22",
			rx: "3",
			fill: "#ffe14d",
			stroke: "#6b3a1a",
			strokeWidth: "4"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "64",
			y: "126",
			width: "112",
			height: "8",
			fill: "#a8652d"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M180 134 L196 160 M196 134 L212 160 M184 142 h20 M190 152 h20",
			stroke: "#8a5628",
			strokeWidth: "4",
			fill: "none"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M128 42 v-18 l16 6 l-16 6",
			fill: "#ffd23f"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M128 42 v-22",
			stroke: "#6b3a1a",
			strokeWidth: "3"
		})
	] }),
	pirate: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "160",
			fill: "#8ad7ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "200",
			cy: "30",
			r: "18",
			fill: "#ffe14d"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cloud, {
			x: 46,
			y: 30
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sea, {
			y: 110,
			c: "#1f78c8"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sea, {
			y: 136,
			c: "#16569a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M52 108 H190 q-10 30 -34 38 H84 q-24 -10 -32 -38z",
			fill: "#7a4a24"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M52 108 H190 v8 H52z",
			fill: "#5e3718"
		}),
		[
			84,
			112,
			140,
			168
		].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: x,
			cy: "126",
			r: "5",
			fill: "#2a1c10"
		}, x)),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "116",
			y: "32",
			width: "6",
			height: "78",
			fill: "#5e3718"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M122 36 q40 16 40 48 q-24 -8 -40 0z",
			fill: "#fff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M116 40 q-36 14 -36 44 q20 -8 36 0z",
			fill: "#f2f2f2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "140",
			cy: "62",
			r: "7",
			fill: "#1d1d1d"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "136",
			y: "68",
			width: "8",
			height: "5",
			fill: "#1d1d1d"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "98",
			cy: "62",
			r: "6",
			fill: "#e8384f"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M122 32 h28 v12 h-28z",
			fill: "#1d1d1d"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "136",
			cy: "38",
			r: "3",
			fill: "#fff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M52 108 q-22 -2 -30 -18 q20 0 34 8z",
			fill: "#5e3718"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, {
			x: 14,
			y: 124
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, {
			x: 170,
			y: 132
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, {
			x: 60,
			y: 150,
			c: "#8ad7ff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wave, {
			x: 150,
			y: 152,
			c: "#8ad7ff"
		})
	] })
};
/** One picture (fills its box: give it a 3:2 box, or it is cropped to fit). Hidden from screen readers unless `label` is given. */
function MuralPicture({ id, label, className, small }) {
	const draw = ART[id];
	const src = painted("mural", id, small);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className,
		src,
		alt: label ?? "",
		"aria-hidden": label ? void 0 : true,
		draggable: false,
		style: {
			display: "block",
			width: "100%",
			height: "100%",
			objectFit: "cover"
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className,
		viewBox: "0 0 240 160",
		preserveAspectRatio: "xMidYMid slice",
		width: "100%",
		height: "100%",
		role: label ? "img" : void 0,
		"aria-label": label,
		"aria-hidden": label ? void 0 : true,
		style: { display: "block" },
		children: draw ? draw() : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "240",
			height: "160",
			fill: "#3b2f8f"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "120",
			y: "98",
			textAnchor: "middle",
			fontSize: "64",
			fill: "#ffe08a",
			children: "?"
		})] })
	});
}
//#endregion
//#region src/games/classlive/MuralPad.tsx
/**
* Mystery Mural, the pupil's screen (docs/CLASSLIVE-PLAN.md section 4): answer a maths question (the shared QuestionModal,
* marked on the server), wait for the ring to fill, and every right answer flips a tile at random; the pupil sees the tiles they
* flipped on their own little mural, and every tile the class has opened shows the picture too (theirs edged in gold).
* When the time is up, they get one guess, picking from six riddles. Never shows anyone else's names or scores.
*
* The server's `nextAt` is in session time (ms since the room started), so the wait is worked out from the `now` the
* server sent back and the room's `startedAt`.
*/
var LETTERS = "ABCDEF";
var factOf$13 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
/** The filling ring between answers. */
function WaitRing({ ms, onDone }) {
	const done = (0, import_react.useRef)(onDone);
	done.current = onDone;
	(0, import_react.useEffect)(() => {
		const id = window.setTimeout(() => done.current(), ms);
		return () => window.clearTimeout(id);
	}, [ms]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-m-wait",
		role: "status",
		"aria-label": "Getting your next question",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 64 64",
			className: "cl-m-ring",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "32",
				r: "28",
				className: "cl-m-ring__bg"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "32",
				r: "28",
				className: "cl-m-ring__fg",
				style: { animationDuration: `${ms}ms` },
				transform: "rotate(-90 32 32)"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			children: "Get ready…"
		})]
	});
}
/** The pupil's little mural: the picture shows through every tile the class opened; their own are edged in gold (newest glows). */
function MyMural({ picture, tiles, open, cols, rows }) {
	const total = cols * rows;
	const mine = new Set(tiles);
	const newest = tiles.length ? tiles[tiles.length - 1] : -1;
	const opened = Math.max(tiles.length, [...open].filter((c) => c === "1").length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-m-mine",
		"aria-label": `${opened} of ${total} tiles open, ${tiles.length} of them yours`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MuralPicture, {
			id: picture,
			small: true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cl-m-mine__grid",
			style: {
				gridTemplateColumns: `repeat(${cols}, 1fr)`,
				gridTemplateRows: `repeat(${rows}, 1fr)`
			},
			"aria-hidden": "true",
			children: Array.from({ length: total }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: mine.has(i) ? i === newest ? "is-mine is-new" : "is-mine" : open[i] === "1" ? "is-open" : "" }, i))
		})]
	});
}
function MuralPad({ link, room, view, me, setMe, setView }) {
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [wait, setWait] = (0, import_react.useState)(null);
	const [trouble, setTrouble] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [say, setSay] = (0, import_react.useState)(null);
	const pending = (0, import_react.useRef)(null);
	const queued = (0, import_react.useRef)(null);
	const offset = (0, import_react.useRef)(0);
	const meRef = (0, import_react.useRef)(me);
	meRef.current = me;
	const viewRef = (0, import_react.useRef)(view);
	viewRef.current = view;
	const sayN = (0, import_react.useRef)(0);
	const busyRef = (0, import_react.useRef)(false);
	const mg = me && me.game.kind === "mural" ? me.game : null;
	const pub = view.game.kind === "mural" ? view.game : null;
	const live = view.state === "live" && !!pub && !pub.revealed && pub.phase !== "guess";
	const toast = (0, import_react.useCallback)((text, good) => setSay({
		n: ++sayN.current,
		text,
		good
	}), []);
	/** ms until the pupil's next answer is allowed, from the server's clock. */
	const waitFrom = (0, import_react.useCallback)((nextAt, serverNow) => {
		if (typeof serverNow === "number") offset.current = serverNow - Date.now();
		const started = viewRef.current.startedAt;
		if (typeof nextAt !== "number" || started === null) return 0;
		return Math.max(0, Math.min(4500, nextAt - (Date.now() + offset.current - started)));
	}, []);
	(0, import_react.useEffect)(() => {
		if (!live || room === null || question || wait !== null || queued.current) return;
		let dead = false;
		let timer;
		const ask = async () => {
			let r;
			try {
				r = await link.send({
					action: "ask",
					room
				});
			} catch {
				if (!dead) {
					setTrouble("We lost the connection…");
					timer = setTimeout(ask, 3e3);
				}
				return;
			}
			if (dead) return;
			const b = r.body;
			if (r.status === 200 && b.question) {
				setTrouble("");
				const ms = waitFrom(meRef.current?.game.kind === "mural" ? meRef.current.game.nextAt : void 0, b.now);
				if (ms > 150) {
					queued.current = b.question;
					setWait(ms);
				} else setQuestion(b.question);
			} else if (r.status === 409 && (b.reason === "over" || b.reason === "lobby")) setView((v) => v ? {
				...v,
				state: b.reason === "over" ? "over" : "lobby"
			} : v);
			else {
				setTrouble(r.status === 503 ? "The class is busy…" : "Getting your question…");
				timer = setTimeout(ask, 3e3);
			}
		};
		ask();
		return () => {
			dead = true;
			if (timer) clearTimeout(timer);
		};
	}, [
		live,
		room,
		question,
		wait,
		link,
		setView,
		waitFrom
	]);
	const onSubmit = async (value, ms) => {
		const q = question;
		let out;
		try {
			out = await link.send({
				action: "answer",
				room,
				slot: q.slot,
				answer: value,
				ms
			});
		} catch {
			throw new Error("We lost the connection. Try again.");
		}
		const b = out.body;
		if (out.status !== 200) {
			if (b.reason === "answered") {
				setQuestion(null);
				queued.current = null;
				throw new Error("You already did that one. Here is the next!");
			}
			if (b.reason === "too_soon") {
				const left = waitFrom(b.nextAt, b.now);
				queued.current = q;
				setQuestion(null);
				setWait(Math.max(300, left));
			}
			if (b.reason === "over") setView((v) => v ? {
				...v,
				state: "over"
			} : v);
			throw new Error(b.reason === "too_soon" ? "Wait for the ring to fill!" : String(b.error ?? "Try again."));
		}
		const right = b.right === true;
		const answer = b.answer;
		const next = b.me?.game.kind === "mural" ? b.me.game.nextAt : void 0;
		pending.current = {
			question: b.question ?? null,
			me: b.me,
			view: b.view,
			wait: waitFrom(next, b.now)
		};
		return {
			correct: right,
			fact: factOf$13(q, answer),
			boxBefore: 0,
			boxAfter: 0,
			answer
		};
	};
	const onDone = () => {
		const next = pending.current;
		pending.current = null;
		if (next?.me) setMe(next.me);
		if (next?.view) setView(() => next.view);
		setTrouble("");
		setQuestion(null);
		queued.current = next?.question ?? null;
		if (next?.question) setWait(Math.max(300, next.wait));
		else setWait(null);
		if (next?.me?.game.kind === "mural" && next.me.game.tiles > (mg?.tiles ?? 0)) toast("You flipped a tile! ✨", true);
		else if (next?.me?.game.kind === "mural" && next.me.game.right > (mg?.right ?? 0)) toast("Right! Your tile flips soon ✨", true);
	};
	const waitDone = (0, import_react.useCallback)(() => {
		setWait(null);
		const q = queued.current;
		queued.current = null;
		if (q) setQuestion(q);
	}, []);
	const guess = async (pick) => {
		if (busyRef.current || room === null) return;
		busyRef.current = true;
		setBusy(true);
		try {
			const r = await link.send({
				action: "play",
				room,
				guess: pick
			});
			const b = r.body;
			if (b.me) setMe(b.me);
			if (b.view) setView(() => b.view);
			if (r.status === 200 && b.reply) toast("Locked in! Watch the big screen for the reveal.", true);
			else toast(String(b.error ?? "That didn't send. Try again!"));
		} catch {
			toast("That didn't send. Try again!");
		} finally {
			busyRef.current = false;
			setBusy(false);
		}
	};
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You're in! Look at the big screen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-m-cloth",
				"aria-hidden": "true",
				children: "🎨"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "Answer maths to flip tiles. A hidden picture is waiting!"
			})
		]
	});
	const myTiles = mg?.myTiles ?? [];
	const picture = mg?.picture ?? null;
	const mural = picture ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MyMural, {
		picture,
		tiles: myTiles,
		open: pub?.tiles ?? "",
		cols: pub?.cols ?? 18,
		rows: pub?.rows ?? 12
	}) : null;
	if (view.state === "over" || pub?.revealed) {
		const pic = pub?.picture ?? null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-c-center",
			children: [
				pic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cl-m-final",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MuralPicture, {
						id: pic,
						label: PICTURES[pic]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "cl-c-title",
					children: pic ? `It was ${PICTURES[pic].toLowerCase()}!` : "Finished!"
				}),
				mg && (mg.gotIt > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cl-m-got",
					children: ["🎉 You guessed it! #", mg.gotIt]
				}) : mg.picked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-c-say",
					children: "Not this time. Good try!"
				}) : null),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cl-c-say",
					children: [
						"You flipped ",
						mg?.tiles ?? 0,
						" ",
						(mg?.tiles ?? 0) === 1 ? "tile" : "tiles",
						" and got ",
						mg?.right ?? 0,
						" right."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-c-look",
					children: "Look at the big screen!"
				})
			]
		});
	}
	if (pub?.phase === "guess") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-m-guess",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: mg?.picked ? "Locked in!" : "Time to guess!"
			}),
			mural,
			mg?.picked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "Watch the big screen for the reveal."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "Which riddle fits the hidden picture? You get one pick."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-m-riddles",
				role: "group",
				"aria-label": "Pick a riddle",
				children: pub.choices.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "cl-m-riddle",
					disabled: busy || !mg?.canGuess,
					onClick: () => void guess(c),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						"aria-hidden": "true",
						children: LETTERS[i]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: CLUES[c] })]
				}, c))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-fb cl-m-fb",
				"aria-live": "polite",
				children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cl-s-card__text",
						children: say.text
					})
				}, say.n)
			})
		]
	});
	const flipsRow = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "cl-m-flips",
		"aria-label": `You flipped ${mg?.tiles ?? 0} tiles`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
			"✨ ",
			mg?.tiles ?? 0,
			" ",
			(mg?.tiles ?? 0) === 1 ? "tile" : "tiles",
			" flipped"
		] })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "cl-m-top",
			children: [flipsRow, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-m-prog",
				children: [
					pub?.flipped ?? 0,
					" / ",
					(pub?.cols ?? 18) * (pub?.rows ?? 12),
					" tiles"
				]
			})]
		}),
		mural,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-m-hint",
			children: "Keep answering! You all guess when the time is up."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cl-c-fb cl-m-fb",
			"aria-live": "polite",
			children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-s-card__text",
					children: say.text
				})
			}, say.n)
		}),
		question ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cl-m-q",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: {
					id: question.slot,
					parts: question.parts,
					spoken: question.spoken,
					prompt: question.prompt,
					choices: question.choices,
					choiceLabels: question.choiceLabels,
					input: question.input,
					maxLength: question.maxLength
				},
				title: "Mystery Mural",
				note: "Each right answer flips a tile",
				spot: "Class Live",
				inline: true,
				scribble: false,
				onSubmit,
				onDone
			}, question.slot)
		}) : wait !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WaitRing, {
			ms: wait,
			onDone: waitDone
		}, `${wait}-${mg?.answered ?? 0}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say cl-m-load",
			role: "status",
			children: trouble || "Getting your question…"
		})
	] });
}
//#endregion
//#region src/games/classlive/PadGuard.tsx
/**
* If a pupil's game pad breaks while it draws (two pupils saw the crash screen at the end of a Mystery Mural, 25 Nov
* 2026 NZ), this draws it again a moment later instead of the whole page's crash screen: the game lives on the server,
* so a fresh pad carries on where the pupil was. After three tries it lets the page's crash screen show the error.
*/
var TRIES = 3;
var PadGuard = class extends import_react.Component {
	state = {
		broken: false,
		tries: 0
	};
	timer;
	static getDerivedStateFromError() {
		return { broken: true };
	}
	componentDidCatch(error) {
		console.error("Class Live pad crashed:", error);
		if (this.state.tries >= TRIES) throw error;
		window.clearTimeout(this.timer);
		this.timer = window.setTimeout(() => this.setState((s) => ({
			broken: false,
			tries: s.tries + 1
		})), 800);
	}
	componentWillUnmount() {
		window.clearTimeout(this.timer);
	}
	render() {
		if (!this.state.broken) return this.props.children;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cl-c-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				role: "status",
				children: "One moment…"
			})
		});
	}
};
//#endregion
//#region src/games/classlive/SerpentPad.tsx
/**
* Serpent Chain, the pupil's screen (docs/CLASSLIVE-PLAN.md section 3): their own box as a big sum, a number pad (or the
* real keyboard), and a gentle reply after each answer. Works at their own pace; never shows anyone else's results.
*/
var MAX_LEN$1 = 4;
var opText = (op) => op === "-" ? "−" : op;
var opWords = (op) => op === "-" ? "minus" : op === "+" ? "plus" : op === "×" ? "times" : "divided by";
var PAD = [
	"7",
	"8",
	"9",
	"4",
	"5",
	"6",
	"1",
	"2",
	"3"
];
function Coil() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "cl-s-coil",
		viewBox: "0 0 120 120",
		role: "img",
		"aria-label": "A little coiled serpent",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M60 104 C20 104 14 76 44 72 C84 66 98 50 74 40 C52 32 34 44 46 58",
				fill: "none",
				stroke: "#6fdc7a",
				strokeWidth: "16",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M60 104 C20 104 14 76 44 72 C84 66 98 50 74 40 C52 32 34 44 46 58",
				fill: "none",
				stroke: "#2e9c4a",
				strokeWidth: "16",
				strokeLinecap: "round",
				strokeDasharray: "2 20"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "60",
				r: "12",
				fill: "#6fdc7a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "46",
				cy: "57",
				r: "2.6",
				fill: "#10301a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "55",
				cy: "57",
				r: "2.6",
				fill: "#10301a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M50 72 l0 8 m0 0 l-3 4 m3 -4 l3 4",
				stroke: "#ff6b7a",
				strokeWidth: "2",
				strokeLinecap: "round",
				fill: "none"
			})
		]
	});
}
function Scales({ at }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "cl-s-scales",
		"aria-label": `Progress: ${Math.min(at, 12)} of 12 scales`,
		children: Array.from({ length: 12 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: `cl-s-scale${i < at ? " is-on" : ""}${i === at - 1 && at <= 12 ? " is-new" : ""}${i === 11 ? " is-head" : ""}`,
			"aria-hidden": "true"
		}, i))
	});
}
function SerpentPad({ link, room, view, me, setMe, setView }) {
	const [text, setText] = (0, import_react.useState)("");
	const [say, setSay] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const textRef = (0, import_react.useRef)(text);
	textRef.current = text;
	const busyRef = (0, import_react.useRef)(false);
	const sayN = (0, import_react.useRef)(0);
	const meRef = (0, import_react.useRef)(me);
	meRef.current = me;
	const mg = me && me.game.kind === "serpent" ? me.game : null;
	const box = mg?.box ?? null;
	const boxRef = (0, import_react.useRef)(box);
	boxRef.current = box;
	const level = view.game.kind === "serpent" ? SERPENT_LEVEL_NAMES[view.game.level] : "";
	const add = (0, import_react.useCallback)((k) => setText((t) => t.length >= MAX_LEN$1 ? t : t === "0" ? k : t + k), []);
	const back = (0, import_react.useCallback)(() => setText((t) => t.slice(0, -1)), []);
	const clear = (0, import_react.useCallback)(() => setText(""), []);
	const withBox = (b) => {
		const cur = meRef.current;
		if (!cur || cur.game.kind !== "serpent") return;
		setMe({
			...cur,
			game: {
				...cur.game,
				box: b,
				at: b ? b.box : cur.game.at
			}
		});
	};
	const send = (0, import_react.useCallback)(async () => {
		const b = boxRef.current;
		const t = textRef.current;
		if (!t || !b || busyRef.current || room === null) return;
		busyRef.current = true;
		setBusy(true);
		const gentle = (text) => setSay({
			n: ++sayN.current,
			kind: "gentle",
			text
		});
		try {
			const r = await link.send({
				action: "play",
				room,
				box: b.box,
				value: Number(t)
			});
			const body = r.body;
			if (r.status === 200 && body.reply) {
				const reply = body.reply;
				if (body.me) setMe(body.me);
				if (reply.result === "again") setSay({
					n: ++sayN.current,
					kind: "again"
				});
				else {
					const head = !!reply.next && reply.next.box === 12;
					setSay(reply.result === "right" ? {
						n: ++sayN.current,
						kind: "right",
						value: reply.value,
						head
					} : {
						n: ++sayN.current,
						kind: "shown",
						value: reply.value,
						working: reply.working,
						head
					});
				}
				setText("");
			} else if (r.status === 409 && body.reason === "too_soon") gentle("One at a time!");
			else if (r.status === 409 && (body.reason === "stale" || body.reason === "done")) {
				withBox(body.box ?? null);
				setText("");
				gentle(body.box ? "Here is your next box." : "");
			} else if (r.status === 404 || r.status === 409 && body.reason === "over") setView((v) => v ? {
				...v,
				state: "over"
			} : v);
			else if (r.status === 409 && body.reason === "lobby") gentle("Wait for the start!");
			else if (r.status === 503) gentle("The class is busy. Try again!");
			else gentle("That didn't send. Try again!");
		} catch {
			gentle("That didn't send. Try again!");
		} finally {
			busyRef.current = false;
			setBusy(false);
		}
	}, [
		link,
		room,
		setMe,
		setView
	]);
	const live = view.state === "live" && !!box;
	(0, import_react.useEffect)(() => {
		if (!live) return;
		const onKey = (e) => {
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			const k = e.key;
			let handled = true;
			if (/^[0-9]$/.test(k)) add(k);
			else if (k === "Backspace") back();
			else if (k === "Escape") clear();
			else if (k === "Enter") send();
			else handled = false;
			if (handled) e.preventDefault();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		live,
		add,
		back,
		clear,
		send
	]);
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-bigstar",
				"aria-hidden": "true",
				children: "🐍"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "cl-c-title",
				children: [
					"Finished! You got ",
					mg?.right ?? 0,
					" right"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					"You worked through ",
					mg?.at ?? 0,
					" ",
					(mg?.at ?? 0) === 1 ? "box" : "boxes",
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-look",
				children: "Look at the big screen as the serpent wakes!"
			})
		]
	});
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You're in! Look at the big screen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coil, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "Work along the chain. Write each answer."
			}),
			level && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-s-level",
				children: level
			})
		]
	});
	if (!box) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		"aria-live": "polite",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-bigstar",
				"aria-hidden": "true",
				children: "🎉"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You've finished the whole serpent!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [mg?.right ?? 0, " right so far."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-look",
				children: "Look at the big screen."
			})
		]
	});
	const sum = `${box.from} ${opText(box.op)} ${box.by} = ?`;
	const at = mg?.at ?? box.box;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "cl-s-top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-s-box",
				children: box.tail ? "Bonus tail box" : `Box ${box.box + 1} of 12`
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scales, { at })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-s-sum",
			"aria-label": `${box.from} ${opWords(box.op)} ${box.by} equals what?`,
			children: sum
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-c-display",
			role: "status",
			"aria-label": "Your answer",
			children: [text ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: text }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cl-c-display__hint",
				children: "?"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
				className: "cl-c-caret",
				"aria-hidden": "true"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-c-fb cl-s-fb",
			"aria-live": "polite",
			children: [say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SayCard, {
				say,
				box
			}, say.n), !say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-s-hint",
				children: box.triesLeft < 2 ? "Have another go!" : "Write the answer, then check it."
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-c-keys cl-s-keys",
			role: "group",
			"aria-label": "Number pad",
			children: [
				PAD.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cl-c-key",
					"aria-label": k,
					onClick: () => add(k),
					children: k
				}, k)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cl-c-key cl-c-key--fn1",
					"aria-label": "Backspace",
					onClick: back,
					children: "⌫"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cl-c-key",
					"aria-label": "0",
					onClick: () => add("0"),
					children: "0"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cl-c-key cl-c-key--fn1 cl-c-key--clear",
					"aria-label": "Clear",
					onClick: clear,
					children: "Clear"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cl-c-send cl-s-send",
					disabled: busy || !text,
					onClick: () => void send(),
					children: "Check ✓"
				})
			]
		}),
		box.triesLeft < 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "cl-s-tries",
			"aria-label": `${box.triesLeft} ${box.triesLeft === 1 ? "try" : "tries"} left`,
			children: [
				box.triesLeft,
				" ",
				box.triesLeft === 1 ? "try" : "tries",
				" left"
			]
		})
	] });
}
function SayCard({ say, box }) {
	switch (say.kind) {
		case "right": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-s-card cl-s-card--right",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-s-card__head",
				children: [
					"✓ ",
					say.value,
					"!"
				]
			}), say.head && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-s-card__text",
				children: "🐍 You reached the head! Bonus tail unlocked."
			})]
		});
		case "shown": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-s-card cl-s-card--shown",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cl-s-card__text",
					children: [
						"The answer was ",
						say.value,
						": ",
						say.working.replace(/ - /, " − ")
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cl-s-card__head cl-s-card__head--small",
					children: ["Carry on from ", say.value]
				}),
				say.head && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-s-card__text",
					children: "🐍 You reached the head! Bonus tail unlocked."
				})
			]
		});
		case "again": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cl-s-card cl-s-card--again",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-s-card__text",
				children: ["Not quite, have another go!", box.triesLeft > 0 ? ` (${box.triesLeft} ${box.triesLeft === 1 ? "try" : "tries"} left)` : ""]
			})
		});
		case "gentle": return say.text ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cl-s-card",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-s-card__text",
				children: say.text
			})
		}) : null;
	}
}
//#endregion
//#region src/games/classlive/CornersBoard.tsx
/**
* Four Corners' board (docs/CORNERS-PLAN.md), drawn the same on the big screen and on each pupil's device: the map
* (painted, or a drawn stand-in for each map), the four coloured corners, the round's hazards, items and avatars.
* Positions are board units (x 0 to w, y 0 to 1); everything is placed in % of the board, which is w wide and 1 high
* (widescreen since 27 Nov 2026: the four corners in the wide board's corners, the middle stretched; square for older
* games). Shark Bay's board uses the same `BoardW` and `Token`.
*/
var CORNER_NAMES = [
	"Red",
	"Blue",
	"Green",
	"Yellow"
];
var CORNER_COLOURS = [
	"#ef4444",
	"#3b82f6",
	"#22c55e",
	"#facc15"
];
/** Each map's corner buildings (drawn stand-ins). */
var CORNER_ICONS = {
	snow: [
		"🛖",
		"🏔️",
		"🌲",
		"⛄"
	],
	jungle: [
		"🛕",
		"🌴",
		"🐍",
		"🗿"
	],
	castle: [
		"🏰",
		"🦇",
		"🕯️",
		"👻"
	],
	space: [
		"🛰️",
		"🪐",
		"🚀",
		"👽"
	]
};
var powerPic = (p) => painted("corners-fx", `power-${p}`);
var hazardPic$1 = (map, h) => painted("corners-fx", `${map}-${h}`);
var pct$7 = (v) => `${v * 100}%`;
/** The board's width (height 1), for the tokens and dots drawn on it (Four Corners' and Shark Bay's boards set it). */
var BoardW = (0, import_react.createContext)(1);
/** Where a spot goes on a board `w` wide, as CSS left/top. */
var at$5 = (x, y, w) => ({
	left: pct$7(x / w),
	top: pct$7(y)
});
/** The board's own style for a width: its shape, and `--bw` for CSS sizes in % of the width. */
var boardStyle = (w) => ({
	aspectRatio: `${w} / 1`,
	["--bw"]: String(w)
});
/** A circle on the board. */
function Disc$5({ x, y, r, className, pic, spin, children }) {
	const w = (0, import_react.useContext)(BoardW);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className,
		style: {
			left: pct$7((x - r) / w),
			top: pct$7(y - r),
			width: pct$7(r * 2 / w),
			height: pct$7(r * 2),
			...pic ? { backgroundImage: `url(${pic})` } : {},
			...spin !== void 0 ? { transform: `rotate(${spin}deg)` } : {}
		},
		children
	});
}
function CornersBoard({ map, w = 1, round, t, flash, crystal, banned, children, fogOn, onCorner, cornerLabel = true }) {
	const pic = (w > 1 ? painted("corners", `map-${map}-wide`) : null) ?? painted("corners", `map-${map}`);
	const words = MAP_WORDS$2[map];
	const shut = round ? gateShut(round, t) : false;
	const runShare = round ? (t - round.startAt) / Math.max(1, round.runEnd - round.startAt) : 0;
	const fogShows = !!round?.fog && (fogOn ?? true) && runShare >= 1 - .55 && t < round.runEnd + 300;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardW.Provider, {
		value: w,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `fc-board fc-board--${map} ${w > 1 ? "fc-board--wide" : ""} ${pic ? "fc-board--painted" : ""}`,
			style: {
				...boardStyle(w),
				...pic ? { backgroundImage: `url(${pic})` } : {}
			},
			children: [
				!pic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fc-board__ground",
					"aria-hidden": "true"
				}),
				CORNERS.map((c) => {
					const flashing = flash?.includes(c);
					const left = c === 0 || c === 3;
					const top = c < 2;
					const style = {
						left: left ? 0 : pct$7((w - ZONE) / w),
						top: top ? 0 : pct$7(1 - ZONE),
						width: pct$7(ZONE / w),
						height: pct$7(ZONE),
						["--cc"]: CORNER_COLOURS[c]
					};
					const cls = `fc-corner fc-corner--${c} ${flashing ? "fc-corner--hit" : ""} ${crystal === c ? "fc-corner--crystal" : ""} ${shut && round?.gate === c ? "fc-corner--shut" : ""} ${banned === c ? "fc-corner--banned" : ""}`;
					const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						!pic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fc-corner__icon",
							"aria-hidden": "true",
							children: CORNER_ICONS[map][c]
						}),
						cornerLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fc-corner__name",
							children: CORNER_NAMES[c]
						}),
						crystal === c && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fc-corner__badge",
							"aria-label": "Crystal ball: safe here",
							children: "🔮"
						}),
						banned === c && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fc-corner__ban",
							"aria-label": "You were here last round: change corners",
							children: "🔁"
						}),
						shut && round?.gate === c && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fc-corner__bars",
							"aria-label": `${words.gate} shut`
						})
					] });
					return onCorner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `${cls} fc-corner--btn`,
						style,
						onClick: () => onCorner(c),
						"aria-label": `Jump to the ${CORNER_NAMES[c]} corner`,
						children: inner
					}, c) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: cls,
						style,
						"aria-label": `${CORNER_NAMES[c]} corner`,
						children: inner
					}, c);
				}),
				round?.hole && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$5, {
					x: w / 2,
					y: .5,
					r: .15,
					className: "fc-hole",
					pic: hazardPic$1(map, "hole")
				}),
				round?.storms.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Disc$5, {
					...s,
					className: "fc-storm",
					pic: hazardPic$1(map, "storm"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
					]
				}, `s${i}`)),
				round?.ice.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$5, {
					...s,
					className: "fc-ice",
					pic: hazardPic$1(map, "ice")
				}, `i${i}`)),
				round?.teleports.map((tp, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$5, {
					x: tp.a.x,
					y: tp.a.y,
					r: TELEPORT_R$1 * 1.4,
					className: "fc-warp",
					pic: hazardPic$1(map, "teleport")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$5, {
					x: tp.b.x,
					y: tp.b.y,
					r: TELEPORT_R$1 * 1.4,
					className: "fc-warp fc-warp--b",
					pic: hazardPic$1(map, "teleport")
				})] }, `t${i}`)),
				round?.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$5, {
					x: it.x,
					y: it.y,
					r: GRAB_R$4 * .7,
					className: "fc-item",
					children: powerPic(it.power) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: powerPic(it.power),
						alt: ""
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: POWER_WORDS$4[it.power].emoji
					})
				}, `it${it.id}`)),
				round && rollersOf(round).map((ro, i) => {
					const p = rollerAt(ro, t);
					const spin = (ro.axis === "x" ? p.x : p.y) / (2 * Math.PI * ro.r) * 360 % 360;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$5, {
						x: p.x,
						y: p.y,
						r: ro.r,
						className: "fc-roller",
						pic: hazardPic$1(map, "roller"),
						spin
					}, `r${i}`);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fc-board__people",
					children
				}),
				fogShows && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fc-fog",
					"aria-label": words.fog
				})
			]
		})
	});
}
/** One avatar on the board (placed by the caller in board units). */
function Token$1({ x, y, size, children, className = "", label }) {
	const w = (0, import_react.useContext)(BoardW);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-token ${className}`,
		style: {
			...at$5(x, y, w),
			width: pct$7(size / w),
			height: pct$7(size)
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fc-token__body",
			children
		}), label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "fc-token__name",
			children: label
		})]
	});
}
//#endregion
//#region src/games/classlive/CornersGuide.tsx
/**
* Four Corners: the power-ups and hazards page (James, 25 Nov 2026 NZ: "a page that explains the hazards and power ups
* with pictures"). Opened from the big screen's lobby and from a pupil's lobby screen. Pictures are the painted ones
* (drawn emoji until a painting is there); hazards show the chosen map's names, with tabs for the other maps.
*/
var import_react_dom = require_react_dom();
var HAZARDS$2 = [
	{
		key: "storm",
		emoji: "🌨️",
		how: "Slows you right down while you are in it."
	},
	{
		key: "teleport",
		emoji: "🌀",
		how: "Comes in pairs: step in one and pop out of the other."
	},
	{
		key: "ice",
		emoji: "🧊",
		how: "Slippery! You slide and can’t stop quickly."
	},
	{
		key: "roller",
		emoji: "🪨",
		how: "Two roll through the corners, one across and one up and down. Get hit and you go flying! Jump back in quickly."
	},
	{
		key: "hole",
		emoji: "🕳️",
		how: "Opens in the middle: you can’t cross it, so go round."
	}
];
/** Drawn in code, no picture. */
var OTHERS = [{
	key: "fog",
	emoji: "🌫️",
	how: "The big screen can’t see anyone near the end of the run. Watch your own iPad!"
}, {
	key: "gate",
	emoji: "🚪",
	how: "One corner shuts 3 seconds before the end. Don’t leave it too late!"
}];
function Pic$4({ src, emoji }) {
	return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "fc-guide__pic",
		src,
		alt: ""
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "fc-guide__pic fc-guide__pic--emoji",
		"aria-hidden": "true",
		children: emoji
	});
}
function CornersGuide({ map, onClose }) {
	const [shown, setShown] = (0, import_react.useState)(map);
	const w = MAP_WORDS$2[shown];
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fc-guide",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Power-ups and hazards",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fc-guide__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "fc-guide__head",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Power-ups and hazards" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cl-btn cl-btn--small",
						onClick: onClose,
						children: "Close ✕"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "fc-guide__title",
					children: ["⚡ Power-ups ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["from round ", UNLOCK$4.items] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fc-guide__note",
					children: "Run over one to pick it up (you can carry one). Get to a corner and answer a question right to switch it on."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "fc-guide__grid",
					children: POWERS$4.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$4, {
							src: powerPic(p),
							emoji: POWER_WORDS$4[p].emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: POWER_WORDS$4[p].name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: POWER_WORDS$4[p].how })
					] }, p))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "fc-guide__title",
					children: "⚠️ Hazards"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cl-chips fc-guide__maps",
					role: "group",
					"aria-label": "Map",
					children: MAPS$1.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `cl-choice ${shown === m ? "cl-choice--on" : ""}`,
						"aria-pressed": shown === m,
						onClick: () => setShown(m),
						children: MAP_WORDS$2[m].name
					}, m))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fc-guide__note",
					children: "A new one joins in each round, so the game gets wilder as it goes."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "fc-guide__grid",
					children: [
						HAZARDS$2.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$4, {
								src: hazardPic$1(shown, h.key),
								emoji: h.emoji
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
								w[h.key],
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["round ", UNLOCK$4[h.key]] })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: h.how })
						] }, h.key)),
						OTHERS.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$4, {
								src: null,
								emoji: h.emoji
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
								w[h.key],
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["round ", UNLOCK$4[h.key]] })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: h.how })
						] }, h.key)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$4, {
								src: null,
								emoji: "🔁"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["Second half ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "halfway" })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Change corners every round: if you stay in the corner you were safe in last time, you’re caught." })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$4, {
								src: null,
								emoji: "🎲"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["Twist rolls ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["round ", UNLOCK$4.twist] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "The dice might pick two corners, or land on a lucky star so nobody is caught." })
						] })
					]
				})
			]
		})
	}), document.body);
}
//#endregion
//#region src/games/classlive/liveQuestion.ts
/**
* One way for every Class Live pad to hold its question box (shared code item 2, docs/plans/shared-code-dec/PLAN.md).
* The rules for when a box closes by itself are in shared/classlive/question.ts; this keeps the box's state and applies
* them, so no pad can leave a pupil stuck behind a question (as Glitches did before #1114).
*
*   const asked = useLiveQuestion<Purpose>({ toast, live, wanted: (p) => ..., goneLine: (p) => ... });
*   asked.start(question, purpose)          when the server hands a question out
*   asked.marking(true) / throw asked.refused(...)   around sending the answer
*   asked.close()                           in the box's onDone
*   <QuestionModal ... {...asked.walkAway} />  a Walk away button on the box
*/
function useLiveQuestion(o) {
	const [open, setOpen] = (0, import_react.useState)(null);
	const marking = (0, import_react.useRef)(false);
	const toast = (0, import_react.useRef)(o.toast);
	toast.current = o.toast;
	const onClosed = (0, import_react.useRef)(o.onClosed);
	onClosed.current = o.onClosed;
	const close = (line) => {
		marking.current = false;
		setOpen(null);
		onClosed.current?.();
		if (line) toast.current(line);
	};
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const wanted = o.wanted ? o.wanted(open.purpose) : true;
		const goneLine = o.goneLine?.(open.purpose);
		if (!wanted && o.goneNow !== false) return close(goneLine);
		const line = closeQuestionNow({
			live: o.live,
			marking: marking.current,
			openMs: Date.now() - open.at,
			wanted,
			goneLine
		});
		if (line !== null) close(line || void 0);
	});
	const [, setTick] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const id = window.setInterval(() => setTick((n) => n + 1), 5e3);
		return () => window.clearInterval(id);
	}, [open]);
	return {
		question: open?.question ?? null,
		purpose: open?.purpose ?? null,
		/** A question arrived from the server. */
		start: (question, purpose = null) => {
			marking.current = false;
			setOpen({
				question,
				purpose,
				at: Date.now()
			});
		},
		/** Closes the box (and says `line`, if given). */
		close,
		/** True while an answer is on its way or its right/wrong is showing: the box is then left for its own Done. */
		marking: (on) => {
			marking.current = on;
		},
		/**
		* The server refused the answer: closes the box (saying why) unless it was only busy or too soon, and returns the
		* error for the box to show. Use as `throw asked.refused(status, reason, error)`.
		*/
		refused: (status, reason, error) => {
			const said = error ?? "Try again.";
			if (answerAgainAfter(status, reason)) marking.current = false;
			else window.setTimeout(() => close(said), 0);
			return new Error(said);
		},
		/** Spread onto the QuestionModal: a Walk away button that closes the box without spending a skip. */
		walkAway: {
			onClose: () => close(),
			closeIsSkip: false,
			closeLabel: "Walk away"
		}
	};
}
//#endregion
//#region src/games/classlive/CornersPad.tsx
/**
* Four Corners, the pupil's device (docs/CORNERS-PLAN.md): a joystick (or arrow keys / WASD) moves their own avatar at
* once on the board; the spot is saved about every 0.4 s (`link.move`, a plain database call), and the other pupils
* come back as dots (no names). Running over a power-up grabs it; standing in a corner with one brings a question,
* and a right answer switches it on. In jail: three right answers to come back. Never shows anyone else's results.
*
* Times: the room's rounds are in session time (ms since the start); `clock()` is the server's time now.
*/
var SEND_MS$7 = 400;
var factOf$12 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
/** Arrow keys and WASD. */
function useKeys$2() {
	const keys = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	(0, import_react.useEffect)(() => {
		const down = (e) => {
			const k = e.key.toLowerCase();
			if ([
				"arrowup",
				"arrowdown",
				"arrowleft",
				"arrowright",
				"w",
				"a",
				"s",
				"d"
			].includes(k)) {
				const tag = e.target?.tagName;
				if (tag === "INPUT" || tag === "TEXTAREA") return;
				keys.current.add(k);
				e.preventDefault();
			}
		};
		const up = (e) => keys.current.delete(e.key.toLowerCase());
		const blur = () => keys.current.clear();
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", blur);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", blur);
		};
	}, []);
	return (0, import_react.useCallback)(() => {
		const k = keys.current;
		const x = (k.has("arrowright") || k.has("d") ? 1 : 0) - (k.has("arrowleft") || k.has("a") ? 1 : 0);
		const y = (k.has("arrowdown") || k.has("s") ? 1 : 0) - (k.has("arrowup") || k.has("w") ? 1 : 0);
		const len = Math.hypot(x, y);
		return len ? {
			x: x / len,
			y: y / len
		} : {
			x: 0,
			y: 0
		};
	}, []);
}
/** The on-screen joystick: drag the knob; its pull (0 to 1) is the direction. */
function Joystick$2({ onDir }) {
	const base = (0, import_react.useRef)(null);
	const [knob, setKnob] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const active = (0, import_react.useRef)(null);
	const move = (e) => {
		const el = base.current;
		if (!el || active.current !== e.pointerId) return;
		const b = el.getBoundingClientRect();
		const r = b.width / 2;
		let dx = (e.clientX - (b.left + r)) / r;
		let dy = (e.clientY - (b.top + r)) / r;
		const len = Math.hypot(dx, dy);
		if (len > 1) {
			dx /= len;
			dy /= len;
		}
		const dead = Math.hypot(dx, dy) < .15;
		setKnob({
			x: dx,
			y: dy
		});
		onDir(dead ? {
			x: 0,
			y: 0
		} : {
			x: dx,
			y: dy
		});
	};
	const end = () => {
		active.current = null;
		setKnob({
			x: 0,
			y: 0
		});
		onDir({
			x: 0,
			y: 0
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: base,
		className: "fc-stick",
		role: "application",
		"aria-label": "Joystick: drag to run. Arrow keys work too.",
		onPointerDown: (e) => {
			active.current = e.pointerId;
			e.target.setPointerCapture?.(e.pointerId);
			move(e);
		},
		onPointerMove: move,
		onPointerUp: end,
		onPointerCancel: end,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fc-stick__knob",
			style: { transform: `translate(${knob.x * 60}%, ${knob.y * 60}%)` }
		})
	});
}
function CornersPad({ link: baseLink, room, view, me, setMe, setView, clock, avatar }) {
	const link = useEdgeLink(baseLink, room, view.edge);
	const pub = view.game.kind === "corners" ? view.game : null;
	const mg = me && me.game.kind === "corners" ? me.game : null;
	const r = pub?.round ?? null;
	/** The board's width (height 1): wide since 27 Nov 2026. */
	const bw = r?.w ?? pub?.w ?? 1;
	const keysDir = useKeys$2();
	const stickDir = (0, import_react.useRef)({
		x: 0,
		y: 0
	});
	const pos = (0, import_react.useRef)({
		p: mg?.spot ?? startSpot(0, bw),
		v: {
			x: 0,
			y: 0
		}
	});
	const placed = (0, import_react.useRef)(-1);
	const others = (0, import_react.useRef)([]);
	const lastSent = (0, import_react.useRef)(0);
	const sentAt = (0, import_react.useRef)(null);
	const grabbing = (0, import_react.useRef)(null);
	const [, setFrame] = (0, import_react.useState)(0);
	const [say, setSay] = (0, import_react.useState)(null);
	const [guide, setGuide] = (0, import_react.useState)(false);
	const [shake, setShake] = (0, import_react.useState)(0);
	const sayN = (0, import_react.useRef)(0);
	const asking = (0, import_react.useRef)(false);
	const pendingMe = (0, import_react.useRef)(null);
	const toast = (0, import_react.useCallback)((text, good) => setSay({
		n: ++sayN.current,
		text,
		good
	}), []);
	const tNow = () => view.startedAt === null ? 0 : clock() - view.startedAt;
	if (mg && mg.placed !== placed.current) {
		placed.current = mg.placed;
		pos.current = {
			p: { ...mg.spot },
			v: {
				x: 0,
				y: 0
			}
		};
	}
	const jailed = !!mg?.jailed;
	const asked = useLiveQuestion({
		toast,
		live: view.state === "live",
		wanted: (p) => !(p === "power" && (!wantQuestion || jailed) || p === "jail" && !jailed)
	});
	const question = asked.question;
	const purpose = asked.purpose;
	const canRun = !!r && !jailed && view.state === "live" && !r.ended;
	(0, import_react.useEffect)(() => {
		if (room === null) return;
		let id = 0;
		let last = performance.now();
		const loop = (ts) => {
			const dt = ts - last;
			last = ts;
			const t = tNow();
			if (canRun && r && t >= r.startAt && t < r.runEnd) {
				const k = keysDir();
				const dir = k.x || k.y ? k : stickDir.current;
				const before = pos.current.p;
				const hitBefore = pos.current.hitAt;
				pos.current = stepMove$1(pos.current, dir, dt, r, t, {
					boost: !!mg?.boost,
					ghost: !!mg?.ghost,
					w: bw
				});
				if (pos.current.hitAt !== void 0 && pos.current.hitAt !== hitBefore && pub) {
					toast(`💥 The ${MAP_WORDS$2[pub.map].roller.toLowerCase()} knocked you flying!`);
					try {
						navigator.vibrate?.(200);
					} catch {}
					setShake(Date.now());
				}
				const warped = Math.hypot(pos.current.p.x - before.x, pos.current.p.y - before.y) > .2;
				const moved = !sentAt.current || Math.hypot(pos.current.p.x - sentAt.current.x, pos.current.p.y - sentAt.current.y) > .002;
				const now = Date.now();
				if (moved && now - lastSent.current >= (link.sendMs ?? SEND_MS$7) || warped || now - lastSent.current > 2e3) {
					lastSent.current = now;
					sentAt.current = { ...pos.current.p };
					const p = pos.current.p;
					link.move(room, p.x, p.y).then((all) => {
						if (all) others.current = all;
						if (warped) link.send({
							action: "play",
							room,
							warp: true
						}).catch(() => void 0);
					}, () => void 0);
				}
				if (!mg?.held && grabbing.current === null) {
					const it = r.items.find((x) => Math.hypot(x.x - pos.current.p.x, x.y - pos.current.p.y) < GRAB_R$4 + AVATAR_R$4);
					if (it) {
						grabbing.current = it.id;
						const p = pos.current.p;
						link.move(room, p.x, p.y).then(() => link.send({
							action: "play",
							room,
							grab: it.id
						})).then((out) => {
							const b = out.body;
							if (b.me) setMe(b.me);
							if (b.view) setView(() => b.view);
							if (out.status === 200 && b.me?.game.kind === "corners" && b.me.game.held) toast(`${POWER_WORDS$4[b.me.game.held].emoji} Got a ${POWER_WORDS$4[b.me.game.held].name}! Answer a question in a corner to switch it on.`, true);
						}, () => void 0).finally(() => {
							window.setTimeout(() => {
								grabbing.current = null;
							}, 600);
						});
					}
				}
			} else if (canRun && r && t >= r.runEnd && sentAt.current && Math.hypot(pos.current.p.x - sentAt.current.x, pos.current.p.y - sentAt.current.y) > .001 && Date.now() - lastSent.current > 120) {
				lastSent.current = Date.now();
				sentAt.current = { ...pos.current.p };
				link.move(room, pos.current.p.x, pos.current.p.y).then((all) => {
					if (all) others.current = all;
				}, () => void 0);
			}
			setFrame((f) => (f + 1) % 1e6);
			id = requestAnimationFrame(loop);
		};
		id = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(id);
	}, [
		room,
		canRun,
		r,
		mg?.boost,
		mg?.ghost,
		mg?.held,
		link,
		bw
	]);
	const t = tNow();
	const inCorner = cornerOf(pos.current.p, bw);
	const wantQuestion = view.state === "live" && !!r && (jailed ? (mg?.jailRight ?? 0) < 3 : !!mg?.held && inCorner !== null && t < r.runEnd - 600 && !r.ended);
	const [askAgain, setAskAgain] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!wantQuestion || question || asking.current || room === null) return;
		asking.current = true;
		const p = pos.current.p;
		let got = false;
		const go = async () => {
			if (!jailed) await link.move(room, p.x, p.y).catch(() => null);
			const out = await link.send({
				action: "ask",
				room
			});
			const b = out.body;
			if (out.status === 200 && b.question) {
				got = true;
				asked.start(b.question, b.purpose ?? null);
			}
		};
		go().catch(() => void 0).finally(() => {
			window.setTimeout(() => {
				asking.current = false;
				if (!got) setAskAgain((n) => n + 1);
			}, got ? 600 : 2e3);
		});
	}, [
		wantQuestion,
		question,
		room,
		link,
		jailed,
		askAgain
	]);
	const onSubmit = async (value, ms) => {
		const q = question;
		asked.marking(true);
		let out;
		try {
			out = await link.send({
				action: "answer",
				room,
				slot: q.slot,
				answer: value,
				ms
			});
		} catch {
			asked.marking(false);
			throw new Error("We lost the connection. Try again.");
		}
		const b = out.body;
		if (out.status !== 200) throw asked.refused(out.status, b.reason, b.error);
		pendingMe.current = {
			me: b.me,
			view: b.view
		};
		return {
			correct: b.right === true,
			fact: factOf$12(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const was = mg;
		const next = pendingMe.current;
		pendingMe.current = null;
		if (next?.me) setMe(next.me);
		if (next?.view) setView(() => next.view);
		asked.close();
		const now = next?.me?.game.kind === "corners" ? next.me.game : null;
		if (now && was?.held && !now.held) toast(`${POWER_WORDS$4[was.held].emoji} ${POWER_WORDS$4[was.held].name} is on! ${POWER_WORDS$4[was.held].how}`, true);
		else if (now && now.jailed && now.jailRight > (was?.jailRight ?? 0)) toast(now.jailRight >= 3 ? "🔓 Free! You come back next round." : `🔑 ${now.jailRight} of 3!`, true);
	};
	const roundN = r?.n ?? 0;
	const told = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		if (!r || !r.ended || r.rolled === null || !mg) return;
		const key = `${r.n}`;
		if (told.current === key) return;
		told.current = key;
		if (mg.caughtLast) toast(`🔒 Caught! Off to ${MAP_WORDS$2[pub?.map ?? "snow"].jail.toLowerCase()}. Answer 3 questions to come back.`);
		else if (mg.savedLast) toast("🛡️ Your shield saved you!", true);
		else if (!mg.jailed) toast("✅ Safe!", true);
	}, [
		r,
		mg,
		pub?.map,
		toast
	]);
	const jump = async (c) => {
		if (room === null) return;
		const b = (await link.send({
			action: "play",
			room,
			jump: c
		}).catch(() => null))?.body;
		if (b?.me) setMe(b.me);
		if (b?.view) setView(() => b.view);
	};
	if (!pub || !mg) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			children: "Getting ready…"
		})
	});
	const words = MAP_WORDS$2[pub.map];
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center fc-pad-lobby",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You're in! Look at the big screen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 120
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "Use the joystick (or the arrow keys) to run to a corner before the countdown ends. Don't get caught!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: ["Today's map: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: words.name })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cl-btn fc-guide-btn",
				onClick: () => setGuide(true),
				children: "⚡ Power-ups and hazards"
			}),
			guide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornersGuide, {
				map: pub.map,
				onClose: () => setGuide(false)
			})
		]
	});
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: mg.place === 1 ? "🏆 You won!" : mg.place ? `🥈 Podium place ${mg.place}!` : "Finished!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 110
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					"You were safe ",
					mg.safe,
					" ",
					mg.safe === 1 ? "round" : "rounds",
					mg.score > mg.safe ? ` and scored ${mg.score} with Double stars` : "",
					"."
				]
			}),
			mg.stats && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "fc-pad-stats",
				children: [
					[
						"🧮",
						mg.stats.right,
						"right answers"
					],
					[
						"🔥",
						mg.stats.bestStreak,
						"in a row, best"
					],
					[
						"🎁",
						mg.stats.grabs,
						"power-ups picked up"
					],
					[
						"⚡",
						mg.stats.powers,
						"switched on"
					],
					[
						"🌀",
						mg.stats.warps,
						"teleports"
					],
					[
						"🍀",
						mg.stats.lucky,
						"lucky escapes"
					],
					[
						"🔓",
						mg.stats.escapes,
						"jail escapes"
					]
				].filter(([, n]) => n > 0).map(([e, n, w]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: e
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: n }),
					" ",
					w
				] }, w))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-look",
				children: "Look at the big screen!"
			})
		]
	});
	const left = r && !r.ended ? Math.max(0, Math.ceil((r.runEnd - t) / 1e3)) : null;
	const fogged = !!r?.fog && r && (t - r.startAt) / Math.max(1, r.runEnd - r.startAt) > .45;
	const questionBox = question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `fc-q ${purpose === "jail" ? "fc-q--jail" : ""}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			question: {
				id: question.slot,
				parts: question.parts,
				spoken: question.spoken,
				prompt: question.prompt,
				choices: question.choices,
				choiceLabels: question.choiceLabels,
				input: question.input,
				maxLength: question.maxLength
			},
			title: purpose === "jail" ? `Get out of ${words.jail.toLowerCase()}` : `Switch on ${mg.held ? POWER_WORDS$4[mg.held].name : "your power-up"}`,
			note: purpose === "jail" ? `${mg.jailRight} of 3 right` : "Answer right to switch it on",
			spot: "Four Corners",
			inline: true,
			scribble: false,
			onSubmit,
			onDone
		}, question.slot)
	});
	const toastBox = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-fb fc-fb",
		"aria-live": "polite",
		children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-s-card__text",
				children: say.text
			})
		}, say.n)
	});
	if (jailed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fc-pad fc-pad--jail",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "fc-pad__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["🔒 ", words.jail] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", roundN] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fc-pad-me fc-pad-me--jail",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 96
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "fc-bars",
					"aria-hidden": "true"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-locks",
				"aria-label": `${mg.jailRight} of 3 right`,
				children: Array.from({ length: 3 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
					className: i < mg.jailRight ? "on" : "",
					children: i < mg.jailRight ? "🔓" : "🔒"
				}, i))
			}),
			mg.jailRight >= 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fc-free",
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
					className: "fc-free__word",
					children: "🔓 You're free!"
				}), mg.freeAt != null && mg.freeAt > t ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "fc-free__count",
					children: Math.ceil((mg.freeAt - t) / 1e3)
				}, Math.ceil((mg.freeAt - t) / 1e3)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "fc-free__say",
					children: "seconds until you're back in the game"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "fc-free__say",
					children: "Coming back now. Get ready to run!"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: `Answer ${3 - mg.jailRight} more right to come back.`
			}),
			toastBox,
			questionBox
		]
	});
	const here = pos.current.p;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-pad fc-pad--run ${bw > 1 ? "fc-pad--wide" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "fc-pad__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", roundN] }),
					left !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: `fc-pad__left ${left <= 3 ? "is-low" : ""}`,
						children: left
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🎲 Look at the big screen!" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r?.ended && r.rolled === null ? "🎲" : `✅ ${mg.safe}` })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fc-pad__powers",
				children: [
					mg.held && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard$2, {
						power: mg.held,
						state: "held",
						text: `In your pocket! Run to a corner and answer a question to switch it on. ${POWER_WORDS$4[mg.held].how}`
					}),
					mg.shield && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard$2, {
						power: "shield",
						state: "on",
						text: "You can't be caught this round, even if the dice picks your corner."
					}),
					mg.boost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard$2, {
						power: "speed",
						state: "on",
						text: `You run faster: ${(mg.speedLeft ?? 1) > 1 ? `this round and ${(mg.speedLeft ?? 1) - 1} more` : "last round of it"}.`
					}),
					mg.ghost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard$2, {
						power: "ghost",
						state: "on",
						text: `You walk straight through hazards${(mg.ghostLeft ?? 1) > 1 ? " this round and next" : " this round"}.`
					}),
					mg.double && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard$2, {
						power: "double",
						state: "on",
						text: "Be safe this round to score 2 points."
					}),
					mg.jump && canRun && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard$2, {
						power: "jump",
						state: "on",
						text: "Tap any corner on the board to jump straight there!"
					}),
					mg.crystal !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard$2, {
						power: "crystal",
						state: "on",
						text: `${CORNER_NAMES[mg.crystal]} is safe this round. Run there!`
					}),
					mg.stay != null && r && !r.ended && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "fc-chip fc-chip--swap",
						children: ["🔁 Change corners! Not ", CORNER_NAMES[mg.stay]]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `fc-pad__board ${Date.now() - shake < 500 ? "fc-pad__board--hit" : ""}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CornersBoard, {
					map: pub.map,
					w: bw,
					round: r,
					t,
					flash: r?.ended && r.rolled ? r.rolled : null,
					crystal: mg.crystal,
					banned: r && !r.ended ? mg.stay ?? null : null,
					fogOn: false,
					onCorner: mg.jump && canRun ? (c) => void jump(c) : void 0,
					children: [!fogged && others.current.map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-dot",
						style: at$5(o.x, o.y, bw)
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Token$1, {
						x: here.x,
						y: here.y,
						size: AVATAR_R$4 * 2.2,
						className: `fc-token--me ${mg.shield ? "fc-token--shield" : ""} ${mg.boost ? "fc-token--fast" : ""} ${mg.ghost ? "fc-token--ghost" : ""}`,
						label: "You",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: avatar ?? null,
							size: 64
						})
					})]
				}), mg.jump && canRun && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fc-pad__hint",
					children: "🪂 Tap a corner to jump there!"
				})]
			}),
			toastBox,
			questionBox,
			canRun && !question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Joystick$2, { onDir: (d) => {
				stickDir.current = d;
			} })
		]
	});
}
/** A power-up the pupil carries or has switched on, big and plain (James, 25 Nov 2026 NZ: make it really obvious). */
function PowerCard$2({ power, state, text }) {
	const pic = powerPic(power);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-power fc-power--${state}`,
		role: "status",
		children: [pic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "fc-power__pic",
			src: pic,
			alt: ""
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "fc-power__pic fc-power__pic--emoji",
			"aria-hidden": "true",
			children: POWER_WORDS$4[power].emoji
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "fc-power__words",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: state === "on" ? `${POWER_WORDS$4[power].name} ON` : POWER_WORDS$4[power].name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: text })]
		})]
	});
}
//#endregion
//#region src/games/classlive/LavaBoard.tsx
/**
* Floor is Lava's floor (docs/LAVA-PLAN.md), drawn the same on the big screen and on each pupil's device: a lake of
* lava (painted, or a drawn stand-in) under a grid of rock tiles. Tiles glow before they sink, shake and crack when the
* run ends, and leave lava behind for two rounds; frozen tiles shine blue. Positions are board units (x 0 to w, y 0 to 1),
* placed in % of the board, which is w wide and 1 high (widescreen since 27 Nov 2026; square for older games).
*/
var lavaPowerPic = (p) => painted("lava-fx", `power-${p}`);
var lavaFxPic = (map, h) => painted("lava-fx", `${map}-${h}`);
var pct$6 = (v) => `${v * 100}%`;
/** The board's width (height 1), for the tokens and dots drawn on it. */
var Wide$4 = (0, import_react.createContext)(1);
/** Where a spot goes on the board, as CSS left/top. */
var at$4 = (x, y, w) => ({
	left: pct$6(x / w),
	top: pct$6(y)
});
function Disc$4({ x, y, r, className, pic, children, spin }) {
	const w = (0, import_react.useContext)(Wide$4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className,
		style: {
			left: pct$6((x - r) / w),
			top: pct$6(y - r),
			width: pct$6(r * 2 / w),
			height: pct$6(r * 2),
			...pic ? { backgroundImage: `url(${pic})` } : {},
			...spin !== void 0 ? { transform: `rotate(${spin}deg)` } : {}
		},
		children
	});
}
/** Each tile's look right now. */
function tileLooks(sunk, r, t) {
	const n = r?.n ?? 0;
	const sinkingNow = new Set(r && r.ended ? sinking(r) : []);
	const quiet = !!r && r.askTo !== void 0 && t < r.askTo;
	const glowNow = new Set(r && !r.ended && !quiet ? [...r.glow, ...t >= r.runEnd - 3e3 ? r.late : []] : []);
	const frozen = new Set(r?.frozen ?? []);
	return Array.from({ length: sunk.length }, (_, i) => {
		if (r && r.ended && sinkingNow.has(i)) return t < r.crackEnd ? "is-cracking" : "is-lava";
		if (n > 0 && isLava({ sunk }, i, n)) return sunk[i] === n ? "is-lava is-cooling" : "is-lava";
		if (frozen.has(i)) return "is-frozen";
		if (glowNow.has(i)) return (r ? r.runEnd - t : 9999) < 2500 ? "is-glow is-glow--hot" : "is-glow";
		return "";
	});
}
function LavaBoard({ map, w = 1, sunk, round, t, children, onTile, target }) {
	const lake = (w > 1 ? painted("lava", `lake-${map}-wide`) : null) ?? painted("lava", `lake-${map}`);
	const cols = colsOf$1(w > 1 ? w : void 0);
	const rock = painted("lava", `tile-${map}`);
	const looks = tileLooks(sunk, round, t);
	const words = LAVA_WORDS[map];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wide$4.Provider, {
		value: w,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `lv-board lv-board--${map} ${w > 1 ? "lv-board--wide" : ""} ${lake ? "lv-board--painted" : ""}`,
			style: {
				aspectRatio: `${w} / 1`,
				...lake ? { backgroundImage: `url(${lake})` } : {}
			},
			children: [
				!lake && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lv-lake",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lv-grid",
					style: { gridTemplateColumns: `repeat(${cols}, 1fr)` },
					"aria-label": "The floor",
					children: looks.map((look, i) => {
						const cls = `lv-tile ${look} ${rock ? "lv-tile--painted" : ""} ${target === i ? "lv-tile--target" : ""}`;
						const style = rock ? {
							backgroundImage: `url(${rock})`,
							backgroundPosition: `${i % cols * 37 % 100}% ${Math.floor(i / cols) * 53 % 100}%`
						} : void 0;
						return onTile && target === i ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: cls,
							style,
							onClick: () => onTile(i),
							"aria-label": "Build a bridge here"
						}, i) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: cls,
							style
						}, i);
					})
				}),
				round?.bubbles.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Disc$4, {
					...b,
					className: "lv-bubbles",
					pic: lavaFxPic(map, "bubbles"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
					]
				}, `b${i}`)),
				round?.crust.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$4, {
					...c,
					className: "lv-crust",
					pic: lavaFxPic(map, "crust")
				}, `c${i}`)),
				round && !round.ended && !(round.askTo !== void 0 && t < round.askTo) && round.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$4, {
					x: it.x,
					y: it.y,
					r: .07 * .75,
					className: "lv-item",
					children: lavaPowerPic(it.power) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: lavaPowerPic(it.power),
						alt: ""
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: LAVA_POWER_WORDS[it.power].emoji
					})
				}, `it${it.id}`)),
				round?.fireball && t >= (round.askTo ?? 0) && t < round.runEnd + 200 && (() => {
					const p = fireballAt(round.fireball, t);
					const f = round.fireball;
					const spin = (f.axis === "x" ? p.x : p.y) / (2 * Math.PI * f.r) * 360 % 360;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$4, {
						x: p.x,
						y: p.y,
						r: f.r,
						className: "lv-fireball",
						pic: lavaFxPic(map, "fireball"),
						spin
					});
				})(),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lv-board__people",
					children
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "lv-sr",
					children: words.name
				})
			]
		})
	});
}
/** An avatar on the floor: Four Corners' token (and its layout classes in corners.css), placed on a board w wide. */
function LavaToken({ x, y, size, children, className = "", label }) {
	const w = (0, import_react.useContext)(Wide$4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-token ${className}`,
		style: {
			...at$4(x, y, w),
			width: pct$6(size / w),
			height: pct$6(size)
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fc-token__body",
			children
		}), label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "fc-token__name",
			children: label
		})]
	});
}
//#endregion
//#region src/games/classlive/LavaPad.tsx
/**
* Floor is Lava, the pupil's device (docs/LAVA-PLAN.md): a joystick (or arrow keys / WASD) moves their own avatar at
* once over the floor; the spot is saved about every 0.4 s (`link.move`), and the other pupils come back as dots (no
* names). Glowing tiles sink when the countdown ends. Before round 1 and every third round (16 Dec 2026) there is
* power-up time: the device shows only questions, the next one coming by itself, and each right answer earns a brick (up
* to 3). During runs there are no questions: a tap builds a bridge over lava beside you, or rescues a friend (2 bricks),
* and a big button switches on a power-up that was run over. Games made before asked during the run. On the raft: wait
* for a friend's rescue, or five right answers to climb back (questions there as before). Never shows anyone else's results.
*/
var SEND_MS$6 = 400;
var factOf$11 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
function LavaPad({ link: baseLink, room, view, me, setMe, setView, clock, avatar }) {
	const link = useEdgeLink(baseLink, room, view.edge);
	const pub = view.game.kind === "lava" ? view.game : null;
	const mg = me && me.game.kind === "lava" ? me.game : null;
	const r = pub?.round ?? null;
	/** The floor's width (height 1): wide since 27 Nov 2026. */
	const bw = r?.w ?? pub?.w ?? 1;
	const keysDir = useKeys$2();
	const stickDir = (0, import_react.useRef)({
		x: 0,
		y: 0
	});
	const pos = (0, import_react.useRef)({
		p: mg?.spot ?? lavaStartSpot(0, bw),
		v: {
			x: 0,
			y: 0
		}
	});
	const placed = (0, import_react.useRef)(-1);
	const others = (0, import_react.useRef)([]);
	const lastSent = (0, import_react.useRef)(0);
	const sentAt = (0, import_react.useRef)(null);
	const grabbing = (0, import_react.useRef)(null);
	const [, setFrame] = (0, import_react.useState)(0);
	const [say, setSay] = (0, import_react.useState)(null);
	const [shake, setShake] = (0, import_react.useState)(0);
	const [wantAsk, setWantAsk] = (0, import_react.useState)(0);
	const sayN = (0, import_react.useRef)(0);
	const asking = (0, import_react.useRef)(false);
	const pendingMe = (0, import_react.useRef)(null);
	const toast = (0, import_react.useCallback)((text, good) => setSay({
		n: ++sayN.current,
		text,
		good
	}), []);
	const tNow = () => view.startedAt === null ? 0 : clock() - view.startedAt;
	if (mg && mg.placed !== placed.current) {
		placed.current = mg.placed;
		pos.current = {
			p: { ...mg.spot },
			v: {
				x: 0,
				y: 0
			}
		};
	}
	const rafted = !!mg?.raft;
	/** Games made since 16 Dec 2026: bricks are earned in power-up time, a tap switches on power-ups. */
	const earnGame = pub?.askMs !== void 0;
	const askPhase = view.state === "live" && !!r && !r.ended && !rafted && asking$3(r, tNow());
	const asked = useLiveQuestion({
		toast,
		live: view.state === "live",
		wanted: (p) => earnGame ? p === "raft" ? rafted && (mg?.raftRight ?? 0) < 5 : !rafted && !!r && !r.ended && r.askTo !== void 0 && tNow() < r.startAt : !(p === "raft" && !rafted || rafted && (mg?.raftRight ?? 0) >= 5 || !rafted && running && wantAsk === 0)
	});
	const question = asked.question;
	const purpose = asked.purpose;
	const canRun = !!r && !rafted && view.state === "live" && !r.ended;
	const world = pub ? {
		sunk: pub.sunk,
		w: pub.w,
		round: r
	} : null;
	(0, import_react.useEffect)(() => {
		if (room === null || !world) return;
		let id = 0;
		let last = performance.now();
		const loop = (ts) => {
			const dt = ts - last;
			last = ts;
			const t = tNow();
			if (canRun && r && t >= r.startAt && t < r.runEnd) {
				const k = keysDir();
				const dir = question ? {
					x: 0,
					y: 0
				} : k.x || k.y ? k : stickDir.current;
				const hitBefore = pos.current.hitAt;
				pos.current = stepLava(pos.current, dir, dt, world, t, {
					boost: !!mg?.boost,
					boots: !!mg?.boots
				});
				if (pos.current.hitAt !== void 0 && pos.current.hitAt !== hitBefore && pub) {
					toast(`💥 The ${LAVA_WORDS[pub.map].fireball.toLowerCase()} knocked you flying!`);
					try {
						navigator.vibrate?.(200);
					} catch {}
					setShake(Date.now());
				}
				const moved = !sentAt.current || Math.hypot(pos.current.p.x - sentAt.current.x, pos.current.p.y - sentAt.current.y) > .002;
				const now = Date.now();
				if (moved && now - lastSent.current >= (link.sendMs ?? SEND_MS$6) || now - lastSent.current > 2e3) {
					lastSent.current = now;
					sentAt.current = { ...pos.current.p };
					const p = pos.current.p;
					link.move(room, p.x, p.y).then((all) => {
						if (all) others.current = all;
					}, () => void 0);
				}
				if (!mg?.held && grabbing.current === null) {
					const it = r.items.find((x) => Math.hypot(x.x - pos.current.p.x, x.y - pos.current.p.y) < GRAB_R$3 + AVATAR_R$3);
					if (it) {
						grabbing.current = it.id;
						const p = pos.current.p;
						link.move(room, p.x, p.y).then(() => link.send({
							action: "play",
							room,
							grab: it.id
						})).then((out) => {
							const b = out.body;
							if (b.me) setMe(b.me);
							if (b.view) setView(() => b.view);
							if (out.status === 200 && b.me?.game.kind === "lava" && b.me.game.held) toast(`${LAVA_POWER_WORDS[b.me.game.held].emoji} Got ${LAVA_POWER_WORDS[b.me.game.held].name}! ${earnGame ? "Tap the big button to switch it on." : "Tap “Switch it on” and answer a question."}`, true);
						}, () => void 0).finally(() => {
							window.setTimeout(() => {
								grabbing.current = null;
							}, 600);
						});
					}
				}
			} else if (canRun && r && t >= r.runEnd && sentAt.current && Math.hypot(pos.current.p.x - sentAt.current.x, pos.current.p.y - sentAt.current.y) > .001 && Date.now() - lastSent.current > 120) {
				lastSent.current = Date.now();
				sentAt.current = { ...pos.current.p };
				link.move(room, pos.current.p.x, pos.current.p.y).then((all) => {
					if (all) others.current = all;
				}, () => void 0);
			}
			setFrame((f) => (f + 1) % 1e6);
			id = requestAnimationFrame(loop);
		};
		id = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(id);
	}, [
		room,
		canRun,
		r,
		pub?.sunk,
		mg?.boost,
		mg?.boots,
		mg?.held,
		link,
		question
	]);
	const t = tNow();
	const between = !!r && (r.ended || t >= r.runEnd);
	const wantQuestion = view.state === "live" && !!r && !!mg && (rafted ? mg.raftRight < 5 : earnGame ? askPhase && mg.bricks < 3 : between && (!!mg.held || mg.bricks < 3) || wantAsk > 0);
	const [askAgain, setAskAgain] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!wantQuestion || question || asking.current || room === null) return;
		asking.current = true;
		let got = false;
		const go = async () => {
			if (!rafted) await link.move(room, pos.current.p.x, pos.current.p.y).catch(() => null);
			const out = await link.send({
				action: "ask",
				room
			});
			const b = out.body;
			if (out.status === 200 && b.question) {
				got = true;
				asked.start(b.question, b.purpose ?? null);
			} else if (wantAsk) setWantAsk(0);
		};
		go().catch(() => void 0).finally(() => {
			window.setTimeout(() => {
				asking.current = false;
				if (!got && (rafted || between || askPhase)) setAskAgain((n) => n + 1);
			}, got ? 600 : 2e3);
		});
	}, [
		wantQuestion,
		question,
		room,
		link,
		rafted,
		askAgain
	]);
	const running = !!r && !r.ended && t >= r.startAt && t < r.runEnd;
	const onSubmit = async (value, ms) => {
		const q = question;
		asked.marking(true);
		let out;
		try {
			out = await link.send({
				action: "answer",
				room,
				slot: q.slot,
				answer: value,
				ms
			});
		} catch {
			asked.marking(false);
			throw new Error("We lost the connection. Try again.");
		}
		const b = out.body;
		if (out.status !== 200) {
			if (!answerAgainAfter(out.status, b.reason)) setWantAsk(0);
			throw asked.refused(out.status, b.reason, b.error);
		}
		pendingMe.current = {
			me: b.me,
			view: b.view
		};
		return {
			correct: b.right === true,
			fact: factOf$11(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const was = mg;
		const nextMe = pendingMe.current;
		pendingMe.current = null;
		if (nextMe?.me) setMe(nextMe.me);
		if (nextMe?.view) setView(() => nextMe.view);
		asked.close();
		setWantAsk(0);
		const now = nextMe?.me?.game.kind === "lava" ? nextMe.me.game : null;
		if (!now) return;
		if (was?.held && !now.held) toast(`${LAVA_POWER_WORDS[was.held].emoji} ${LAVA_POWER_WORDS[was.held].name} is on! ${LAVA_POWER_WORDS[was.held].how}`, true);
		else if (now.raft && now.raftRight > (was?.raftRight ?? 0)) toast(now.raftRight >= 5 ? "🧗 You can climb back next round!" : `🪜 ${now.raftRight} of 5!`, true);
		else if (now.bricks > (was?.bricks ?? 0)) toast(`🧱 A brick! You have ${now.bricks}.`, true);
	};
	const told = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		if (!r || !r.ended || !mg) return;
		const key = `${r.n}`;
		if (told.current === key) return;
		told.current = key;
		if (mg.fellLast) {
			toast(`💦 Splash! You're on the ${LAVA_WORDS[pub?.map ?? "volcano"].raft.toLowerCase()}. Answer 5 questions to climb back.`);
			try {
				navigator.vibrate?.(300);
			} catch {}
			setShake(Date.now());
		} else if (mg.bootedLast) toast("🥾 Your Fire boots saved you!", true);
		else if (!mg.raft) toast("✅ Still standing!", true);
	}, [
		r,
		mg,
		pub?.map,
		toast
	]);
	const act = async (body, good) => {
		if (room === null) return;
		await link.move(room, pos.current.p.x, pos.current.p.y).catch(() => null);
		const out = await link.send({
			action: "play",
			room,
			...body
		}).catch(() => null);
		const b = out?.body;
		if (b?.me) setMe(b.me);
		if (b?.view) setView(() => b.view);
		if (out?.status === 200) toast(good, true);
		else if (b?.error) toast(b.error);
	};
	if (!pub || !mg) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			children: "Getting ready…"
		})
	});
	const words = LAVA_WORDS[pub.map];
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center fc-pad-lobby",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You're in! Look at the big screen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 120
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "The floor is lava! When tiles glow, run off them with the joystick (or the arrow keys) before the countdown ends."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: earnGame ? `Before some rounds, answer questions to earn bricks (up to 3). In the run, tap to build bridges!` : "Answer questions to earn bricks and build bridges."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: ["Today's map: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: words.name })]
			})
		]
	});
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: mg.place === 1 ? "🏆 You won!" : mg.place ? `🥈 Podium place ${mg.place}!` : "Finished!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 110
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					"You stayed up ",
					mg.up,
					" ",
					mg.up === 1 ? "round" : "rounds",
					mg.score > mg.up ? ` and scored ${mg.score} with Double stars` : "",
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "fc-pad-stats",
				children: [
					[
						"🧮",
						mg.stats.right,
						"right answers"
					],
					[
						"🔥",
						mg.stats.bestStreak,
						"in a row, best"
					],
					[
						"🧱",
						mg.stats.built,
						"bridges built"
					],
					[
						"🛟",
						mg.stats.rescues,
						"friends rescued"
					],
					[
						"🎁",
						mg.stats.grabs,
						"power-ups picked up"
					],
					[
						"🧗",
						mg.stats.climbs,
						"climbs back"
					]
				].filter(([, n]) => n > 0).map(([e, n, w]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: e
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: n }),
					" ",
					w
				] }, w))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-look",
				children: "Look at the big screen!"
			})
		]
	});
	const left = r && !r.ended ? Math.max(0, Math.ceil((r.runEnd - t) / 1e3)) : null;
	const titles = {
		raft: `Climb off the ${words.raft.toLowerCase()}`,
		power: `Switch on ${mg.held ? LAVA_POWER_WORDS[mg.held].name : "your power-up"}`,
		brick: "Earn a brick"
	};
	const notes = {
		raft: `${mg.raftRight} of 5 right`,
		power: "Answer right to switch it on",
		brick: `Bricks build bridges. You have ${mg.bricks}.`
	};
	const shownPurpose = rafted ? "raft" : mg.held ? "power" : "brick";
	const questionBox = question && purpose && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `fc-q ${shownPurpose === "raft" ? "fc-q--jail" : ""}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			question: {
				id: question.slot,
				parts: question.parts,
				spoken: question.spoken,
				prompt: question.prompt,
				choices: question.choices,
				choiceLabels: question.choiceLabels,
				input: question.input,
				maxLength: question.maxLength
			},
			title: titles[shownPurpose],
			note: notes[shownPurpose],
			spot: "Floor is Lava",
			inline: true,
			scribble: false,
			onSubmit,
			onDone
		}, question.slot)
	});
	const toastBox = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-fb fc-fb",
		"aria-live": "polite",
		children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-s-card__text",
				children: say.text
			})
		}, say.n)
	});
	if (rafted) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fc-pad fc-pad--jail lv-pad-raft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "fc-pad__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["🛶 ", words.raft] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", r?.n ?? 0] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me fc-pad-me--jail",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 96
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-locks",
				"aria-label": `${mg.raftRight} of 5 right`,
				children: Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
					className: i < mg.raftRight ? "on" : "",
					children: i < mg.raftRight ? "🪜" : "🔥"
				}, i))
			}),
			mg.raftRight >= 5 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fc-free",
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
					className: "fc-free__word",
					children: "🧗 Climbing back!"
				}), mg.climbAt != null && mg.climbAt > t ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "fc-free__count",
					children: Math.ceil((mg.climbAt - t) / 1e3)
				}, Math.ceil((mg.climbAt - t) / 1e3)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "fc-free__say",
					children: "seconds until you're back on the floor"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "fc-free__say",
					children: "Back on the floor now. Get ready to run!"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: `Answer ${5 - mg.raftRight} more right to climb back. A friend with bricks can rescue you too!`
			}),
			toastBox,
			questionBox
		]
	});
	const here = pos.current.p;
	const target = mg.bricks > 0 && r ? buildTarget({
		sunk: pub.sunk,
		w: pub.w
	}, {
		n: r.n,
		fell: r.ended ? [] : null
	}, here) : null;
	const canAnswer = !earnGame && !question && (!!mg.held || mg.bricks < 3);
	const readyLeft = r && !r.ended && t < r.startAt ? Math.max(1, Math.ceil((r.startAt - t) / 1e3)) : null;
	if (askPhase && r) {
		const askLeft = Math.max(0, Math.ceil((r.askTo - t) / 1e3));
		const full = mg.bricks >= 3;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-c-center lv-earn",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "lv-earn__top",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", r.n] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "⚡ Power-up time" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "lv-earn__time",
							"aria-label": `${askLeft} seconds left`,
							children: ["⏱️ ", askLeft]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lv-earn__role",
					children: "Answer questions to earn bricks for bridges and rescues!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lv-earn__slots",
					"aria-label": `${mg.bricks} of 3 bricks`,
					children: Array.from({ length: 3 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `lv-earn__slot ${i < mg.bricks ? "is-on" : ""}`,
						children: i < mg.bricks ? "🧱" : ""
					}, i))
				}),
				question ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fc-q lv-earn__q",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
						question: {
							id: question.slot,
							parts: question.parts,
							spoken: question.spoken,
							prompt: question.prompt,
							choices: question.choices,
							choiceLabels: question.choiceLabels,
							input: question.input,
							maxLength: question.maxLength
						},
						title: "Earn a brick",
						note: "Right answer: one brick",
						spot: "Floor is Lava",
						inline: true,
						scribble: false,
						onSubmit,
						onDone
					}, question.slot)
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-c-say",
					children: full ? `You have all 3 bricks! Get ready to run.` : "Next question coming…"
				}),
				toastBox
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-pad fc-pad--run lv-pad ${bw > 1 ? "lv-pad--wide" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "fc-pad__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", r?.n ?? 0] }),
					readyLeft !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["Get ready… ", readyLeft] }) : left !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: `fc-pad__left ${left <= 3 ? "is-low" : ""}`,
						children: left
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🌋 Look at the big screen!" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["✅ ", mg.up] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fc-pad__powers",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "lv-bricks",
						"aria-label": `${mg.bricks} bricks`,
						children: ["🧱 ", Array.from({ length: 3 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < mg.bricks ? "on" : "" }, i))]
					}),
					mg.held && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard$1, {
						power: mg.held,
						state: "held",
						text: `In your pocket! ${earnGame ? "Tap the big button to switch it on." : "Tap “Switch it on” and answer a question."} ${LAVA_POWER_WORDS[mg.held].how}`
					}),
					mg.boots && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard$1, {
						power: "boots",
						state: "on",
						text: "Walk on lava this round: you can't fall in."
					}),
					mg.boost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard$1, {
						power: "speed",
						state: "on",
						text: `You run faster: ${mg.speedLeft > 1 ? `this round and ${mg.speedLeft - 1} more` : "last round of it"}.`
					}),
					mg.double && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard$1, {
						power: "double",
						state: "on",
						text: "Stay up this round to score 2 points."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lv-pad__bar",
						children: [
							earnGame && mg.held && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "lv-btn lv-btn--big",
								disabled: readyLeft !== null,
								onClick: () => void act({ use: true }, `${LAVA_POWER_WORDS[mg.held].emoji} ${LAVA_POWER_WORDS[mg.held].name} is on! ${LAVA_POWER_WORDS[mg.held].how}`),
								children: [
									LAVA_POWER_WORDS[mg.held].emoji,
									" Switch on ",
									LAVA_POWER_WORDS[mg.held].name
								]
							}),
							canAnswer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "lv-btn",
								onClick: () => setWantAsk((n) => n + 1),
								children: mg.held ? "⚡ Switch it on" : "🧮 Earn a brick"
							}),
							target !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "lv-btn lv-btn--build",
								onClick: () => void act({ build: target }, "🧱 Bridge built!"),
								children: "🧱 Build a bridge"
							}),
							mg.bricks >= 2 && pub.rafted > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "lv-btn lv-btn--rescue",
								onClick: () => void act({ rescue: true }, "🛟 You rescued a friend!"),
								children: [
									"🛟 Rescue a friend (",
									2,
									" 🧱)"
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `fc-pad__board ${Date.now() - shake < 500 ? "fc-pad__board--hit" : ""}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LavaBoard, {
					map: pub.map,
					w: bw,
					sunk: pub.sunk,
					round: r,
					t,
					target,
					onTile: (i) => void act({ build: i }, "🧱 Bridge built!"),
					children: [others.current.map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-dot",
						style: at$4(o.x, o.y, bw)
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LavaToken, {
						x: here.x,
						y: here.y,
						size: AVATAR_R$3 * 2.4,
						className: `fc-token--me ${mg.boots ? "lv-token--boots" : ""} ${mg.boost ? "fc-token--fast" : ""}`,
						label: "You",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: avatar ?? null,
							size: 64
						})
					})]
				})
			}),
			toastBox,
			questionBox,
			canRun && !question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Joystick$2, { onDir: (d) => {
				stickDir.current = d;
			} })
		]
	});
}
function PowerCard$1({ power, state, text }) {
	const pic = lavaPowerPic(power);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-power fc-power--${state}`,
		role: "status",
		children: [pic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "fc-power__pic",
			src: pic,
			alt: ""
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "fc-power__pic fc-power__pic--emoji",
			"aria-hidden": "true",
			children: LAVA_POWER_WORDS[power].emoji
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "fc-power__words",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: state === "on" ? `${LAVA_POWER_WORDS[power].name} ON` : LAVA_POWER_WORDS[power].name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: text })]
		})]
	});
}
//#endregion
//#region src/games/classlive/relayDraw.ts
/**
* Toon Flap Relay's drawing (docs/RELAY-PLAN.md): one lane of the race, on the big screen (one per team) and full size on
* the flyer's iPad. Toon Flap's own renderer draws the sky, walls, wind and bird; this adds the relay's effects on top:
* a shield bubble, ghost wings, fog, speed lines, the team's colour and the icons of effects coming up.
*
* Until the Stadium Sky is painted (docs/RELAY-ART-PLAN.md) the lanes use Toon Flap's world 1 look with bunting on top.
*/
var imgs = /* @__PURE__ */ new Map();
function picture(src) {
	if (!src) return null;
	if (!imgs.has(src)) {
		const img = new Image();
		img.src = src;
		imgs.set(src, img);
	}
	const img = imgs.get(src);
	return img && img.complete && img.naturalWidth ? img : null;
}
var on = (e, x) => x >= e.x0 && x <= e.x1;
function drawLane(c, o) {
	const { course, state: s } = o;
	const effects = o.effects;
	const bunting = picture(painted("relay", "bunting"));
	drawScene(c, {
		course,
		state: s,
		w: o.w,
		h: o.h,
		time: o.time,
		reduced: o.reduced,
		shake: 0,
		flyer: "fantail",
		shiny: false,
		trail: null,
		particles: [],
		pose: o.pose,
		labels: null,
		ghostPath: false
	});
	const v = makeView(s, o.w, o.h);
	const px = (x) => (x - v.camX) * v.s;
	const py = (y) => v.offY + (10 + TOP_PAD - y) * v.s;
	const bx = px(s.x);
	const by = py(s.y);
	if (bunting) {
		const bw = bunting.naturalWidth / bunting.naturalHeight * o.h * .12;
		const off = v.camX * v.s * .5 % bw;
		for (let x = -off - bw; x < o.w; x += bw) c.drawImage(bunting, x, 0, bw, o.h * .12);
	} else {
		const flag = Math.max(10, o.h * .05);
		const off = v.camX * v.s * .5 % (flag * 2);
		const cols = [
			"#ef4444",
			"#3b82f6",
			"#22c55e",
			"#eab308",
			"#a855f7",
			"#f97316"
		];
		for (let x = -off - flag * 2, i = 0; x < o.w + flag; x += flag * 1.2, i++) {
			c.fillStyle = cols[(i % 6 + 6) % 6];
			c.beginPath();
			c.moveTo(x, 0);
			c.lineTo(x + flag, 0);
			c.lineTo(x + flag / 2, flag * 1.1);
			c.closePath();
			c.fill();
		}
	}
	const active = (k) => effects.some((e) => e.kind === k && on(e, s.x) && !(k === "shield" && s.used.includes(e.id)));
	if (active("tailwind") && !o.reduced) {
		c.strokeStyle = "rgba(255,255,255,0.8)";
		c.lineWidth = Math.max(2, v.s * .06);
		for (let i = 0; i < 6; i++) {
			const yy = by + (i - 2.5) * v.s * .35;
			const len = v.s * (1.2 + (o.time * 7 + i) % 1);
			c.beginPath();
			c.moveTo(bx - v.s * .6, yy);
			c.lineTo(bx - v.s * .6 - len, yy);
			c.stroke();
		}
	}
	if (active("slow")) {
		c.fillStyle = "rgba(80,140,255,0.16)";
		c.fillRect(0, 0, o.w, o.h);
	}
	if (active("shield")) {
		c.strokeStyle = "rgba(120,220,255,0.95)";
		c.fillStyle = "rgba(120,220,255,0.18)";
		c.lineWidth = Math.max(2, v.s * .08);
		c.beginPath();
		c.arc(bx, by, v.s * (.75 + Math.sin(o.time * 6) * .04), 0, Math.PI * 2);
		c.fill();
		c.stroke();
	}
	if (active("ghost")) {
		c.fillStyle = "rgba(255,255,255,0.35)";
		c.beginPath();
		c.arc(bx, by, v.s * .9, 0, Math.PI * 2);
		c.fill();
	}
	if (active("magnet")) {
		c.font = `${Math.round(v.s * .6)}px system-ui, sans-serif`;
		c.textAlign = "center";
		c.fillText("🧲", bx, by - v.s * .9);
	}
	if (active("mini")) {
		c.font = `${Math.round(v.s * .5)}px system-ui, sans-serif`;
		c.textAlign = "center";
		c.fillText("🐣", bx, by - v.s * .9);
	}
	if (active("fog")) {
		if (o.own) {
			const g = c.createRadialGradient(bx, by, v.s * 1.6, bx, by, v.s * 3.2);
			g.addColorStop(0, "rgba(225,230,240,0)");
			g.addColorStop(1, "rgba(225,230,240,0.97)");
			c.fillStyle = g;
			c.fillRect(0, 0, o.w, o.h);
		} else {
			c.fillStyle = "rgba(225,230,240,0.55)";
			c.fillRect(bx + v.s * 1.5, 0, o.w, o.h);
		}
	}
	if (!o.own) {
		const r = Math.max(10, v.s * .85);
		c.lineWidth = Math.max(2.5, r * .18);
		c.strokeStyle = "#fff";
		c.beginPath();
		c.arc(bx, by, r + c.lineWidth * .6, 0, Math.PI * 2);
		c.stroke();
		c.strokeStyle = o.colour;
		c.beginPath();
		c.arc(bx, by, r, 0, Math.PI * 2);
		c.stroke();
	}
	c.textAlign = "center";
	c.font = `${Math.round(Math.max(14, v.s * .7))}px system-ui, sans-serif`;
	for (const e of effects) {
		if (e.x0 <= s.x || e.kind === "clear") continue;
		const x = px(e.x0);
		if (x < 0 || x > o.w + 20) continue;
		c.fillStyle = isTrouble(e.kind) ? "rgba(220,38,38,0.85)" : "rgba(22,163,74,0.85)";
		c.beginPath();
		c.arc(x, py(9.4), v.s * .55, 0, Math.PI * 2);
		c.fill();
		c.fillStyle = "#fff";
		c.fillText(FX_WORDS[e.kind].emoji, x, py(9.4) + v.s * .24);
	}
	c.strokeStyle = o.colour;
	c.lineWidth = Math.max(4, o.h * .025);
	c.strokeRect(0, 0, o.w, o.h);
}
//#endregion
//#region src/games/classlive/relayLines.ts
/**
* Toon Flap Relay's Bella lines (docs/RELAY-PLAN.md): a sports commentator who only ever names team colours, never a
* pupil, and never calls out a bump. Spread into LINES and the clip list in voiceLines.ts. No numbers, so every line has
* a clip. A few takes each, said in turn.
*/
var COLOURS = [
	"Red",
	"Blue",
	"Green",
	"Yellow",
	"Purple",
	"Orange"
];
var perColour = (key, takes) => Object.fromEntries(COLOURS.map((c) => [`${key}${c}`, takes(c)]));
({
	...perColour("relayLead", (c) => [`${c} team takes the lead!`, `${c} is in front!`]),
	...perColour("relayWin", (c) => [`${c} team wins the race!`, `A win for ${c} team!`])
});
//#endregion
//#region src/games/classlive/EdgeChoice.tsx
/**
* The "Run it on" choice on a Class Live card (shared/classlive/edge.ts): only EDGE_TEACHERS see it, for a game that can
* run on Cloudflare, so James can play the same game on both and compare. Everyone else gets the default (Cloudflare
* once a game is live there, else the school server).
*/
//#endregion
//#region src/games/classlive/RelayCard.tsx
/**
* Toon Flap Relay's parts of the Class Live page (docs/RELAY-PLAN.md): the teacher's setup card (1, 3 or 5 races), the
* lobby's head, the How to play sheet and the "How it works" page (every perk and trouble).
*/
var relayPic = (file) => painted("relay", file, true);
function FxIcon({ kind, big }) {
	const src = relayPic(`fx-${kind}`);
	return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `tr-fx-icon ${big ? "tr-fx-icon--big" : ""}`,
		src,
		alt: ""
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `tr-fx-icon tr-fx-icon--emoji ${big ? "tr-fx-icon--big" : ""}`,
		"aria-hidden": "true",
		children: FX_WORDS[kind].emoji
	});
}
//#endregion
//#region src/games/classlive/RelayPad.tsx
/**
* Toon Flap Relay, the pupil's device (docs/RELAY-PLAN.md). Flying: the team's lane full size, tap (or Space) to flap,
* flown here at 60 steps a second; the flap list goes to the server every 0.8 s, which replays it (it never takes the
* iPad's word for where the bird is). New effects on the team's course: the same flaps are flown again on the new course,
* as the server does. Not flying: questions one after another (a right answer is a spark), and perks for your own flyer
* or trouble for another team. Never shows anyone else's results.
*/
var SEND_MS$5 = 800;
var STEP = 1e3 / 60;
var factOf$10 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
var fxKeyOf = (fx) => fx.map((e) => `${e.id}:${e.x1.toFixed(2)}`).join(",");
function RelayPad({ link, room, view, me, setMe, setView, clock }) {
	const pub = view.game.kind === "relay" ? view.game : null;
	const mg = me && me.game.kind === "relay" ? me.game : null;
	const r = pub?.race ?? null;
	const [, setFrame] = (0, import_react.useState)(0);
	const [say, setSay] = (0, import_react.useState)(null);
	const sayN = (0, import_react.useRef)(0);
	const toast = (0, import_react.useCallback)((text, good) => setSay({
		n: ++sayN.current,
		text,
		good
	}), []);
	const tNow = () => view.startedAt === null ? 0 : clock() - view.startedAt;
	const flying = view.state === "live" && r && r.endT === null ? mg?.flying ?? null : null;
	const flight = (0, import_react.useRef)(null);
	const tapQueued = (0, import_react.useRef)(false);
	const canvas = (0, import_react.useRef)(null);
	const meRef = (0, import_react.useRef)({
		setMe,
		setView
	});
	meRef.current = {
		setMe,
		setView
	};
	if (flying && (!flight.current || flight.current.n !== flying.turn.n)) flight.current = {
		n: flying.turn.n,
		s: newFly(flying.turn),
		flaps: [],
		fxKey: fxKeyOf(flying.effects),
		effects: flying.effects,
		sentAt: 0,
		sentT: -1,
		posting: false,
		over: false,
		bumpAt: 0,
		flapAt: 0
	};
	if (!flying && flight.current && !flight.current.over) flight.current.over = true;
	const post = (0, import_react.useCallback)(async (f) => {
		if (room === null || f.posting) return;
		f.posting = true;
		f.sentAt = Date.now();
		f.sentT = f.s.t;
		try {
			const out = await link.send({
				action: "play",
				room,
				fly: encodeFlaps(f.flaps),
				turn: f.n,
				at: f.s.t
			});
			const b = out.body;
			if (b.me) meRef.current.setMe(b.me);
			if (b.view) meRef.current.setView(() => b.view);
			if (out.status === 200 && b.done) f.over = true;
			if (out.status !== 200 && (b.reason === "old_turn" || b.reason === "not_flying" || b.reason === "not_now")) f.over = true;
		} catch {} finally {
			f.posting = false;
		}
	}, [link, room]);
	const flyingN = flying?.turn.n ?? null;
	(0, import_react.useEffect)(() => {
		if (flyingN === null || !r) return;
		let id = 0;
		let last = performance.now();
		let acc = 0;
		const base = relayCourse(r.n, r.seed);
		let course = teamCourse(base, flight.current?.effects ?? []);
		let courseKey = flight.current?.fxKey ?? "";
		const reduced = (() => {
			try {
				return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			} catch {
				return false;
			}
		})();
		const loop = (ts) => {
			const f = flight.current;
			acc = Math.min(acc + (ts - last), 250);
			last = ts;
			if (f && !f.over) {
				if (f.fxKey !== courseKey) {
					course = teamCourse(base, f.effects);
					courseKey = f.fxKey;
				}
				while (acc >= STEP) {
					acc -= STEP;
					if (f.s.mode === "done" || f.s.t >= TURN_STEPS) break;
					const flap = tapQueued.current;
					if (f.s.mode === "hover" && !flap) {
						acc = 0;
						break;
					}
					tapQueued.current = false;
					if (flap) {
						f.flaps.push(f.s.t);
						f.flapAt = ts;
					}
					if (flyStep(course, f.effects, f.s, flap) === "bump") {
						f.bumpAt = ts;
						try {
							navigator.vibrate?.(120);
						} catch {}
					}
				}
				const finished = f.s.mode === "done" || f.s.t >= TURN_STEPS;
				if (!f.posting && (Date.now() - f.sentAt >= SEND_MS$5 && (f.s.t !== f.sentT || Date.now() - f.sentAt > 2500) || finished && f.sentT !== f.s.t)) post(f);
				const cv = canvas.current;
				if (cv) {
					const w = cv.clientWidth, h = cv.clientHeight;
					const k = Math.min(2, window.devicePixelRatio || 1);
					if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) {
						cv.width = Math.round(w * k);
						cv.height = Math.round(h * k);
					}
					const c = cv.getContext("2d");
					if (c && w && h) {
						c.setTransform(k, 0, 0, k, 0, 0);
						const pose = ts - f.bumpAt < 700 ? "dizzy" : f.s.mode === "done" ? "cheer" : ts - f.flapAt < 220 ? "up" : "glide";
						drawLane(c, {
							course,
							effects: f.effects,
							state: f.s,
							w,
							h,
							time: ts / 1e3,
							colour: TEAM_WORDS[mg?.colour ?? 0].colour,
							reduced,
							own: true,
							pose
						});
					}
				}
			}
			setFrame((x) => (x + 1) % 1e6);
			id = requestAnimationFrame(loop);
		};
		id = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(id);
	}, [
		flyingN,
		r?.n,
		r?.seed,
		post
	]);
	const fxKey = flying ? fxKeyOf(flying.effects) : "";
	(0, import_react.useEffect)(() => {
		const f = flight.current;
		if (!flying || !f || f.fxKey === fxKey || !r) return;
		const effects = flying.effects;
		const course = teamCourse(relayCourse(r.n, r.seed), effects);
		const s = newFly(flying.turn);
		let k = 0;
		while (s.t < f.s.t && s.mode !== "done") {
			const flap = f.flaps[k] === s.t;
			if (s.mode === "hover" && !flap) break;
			if (flap) k++;
			flyStep(course, effects, s, flap);
		}
		f.flaps = f.flaps.slice(0, k);
		f.s = s;
		f.effects = effects;
		f.fxKey = fxKey;
		const fresh = effects.filter((e) => e.x0 > s.x && e.kind !== "clear");
		const newest = fresh[fresh.length - 1];
		if (newest) toast(`${FX_WORDS[newest.kind].emoji} ${FX_WORDS[newest.kind].name} ahead!`, !TROUBLES.includes(newest.kind));
	}, [fxKey]);
	const tap = (0, import_react.useCallback)(() => {
		tapQueued.current = true;
	}, []);
	(0, import_react.useEffect)(() => {
		if (flyingN === null) return;
		const down = (e) => {
			if (e.repeat) return;
			if (e.code === "Space" || e.code === "ArrowUp" || e.code === "Enter" || e.code === "KeyW") {
				e.preventDefault();
				tap();
			}
		};
		window.addEventListener("keydown", down);
		return () => window.removeEventListener("keydown", down);
	}, [flyingN, tap]);
	const asking = (0, import_react.useRef)(false);
	const pendingMe = (0, import_react.useRef)(null);
	const [askAgain, setAskAgain] = (0, import_react.useState)(0);
	const wantQuestion = view.state === "live" && !!r && r.endT === null && !!mg && !mg.flying;
	const asked = useLiveQuestion({
		toast,
		live: view.state === "live",
		wanted: () => wantQuestion
	});
	const question = asked.question;
	(0, import_react.useEffect)(() => {
		if (!wantQuestion || question || asking.current || room === null) return;
		asking.current = true;
		let got = false;
		const go = async () => {
			const out = await link.send({
				action: "ask",
				room
			});
			const b = out.body;
			if (out.status === 200 && b.question) {
				got = true;
				asked.start(b.question);
			}
		};
		go().catch(() => void 0).finally(() => {
			window.setTimeout(() => {
				asking.current = false;
				if (!got) setAskAgain((n) => n + 1);
			}, got ? 300 : 2e3);
		});
	}, [
		wantQuestion,
		question,
		room,
		link,
		askAgain
	]);
	const onSubmit = async (value, ms) => {
		const q = question;
		asked.marking(true);
		let out;
		try {
			out = await link.send({
				action: "answer",
				room,
				slot: q.slot,
				answer: value,
				ms
			});
		} catch {
			asked.marking(false);
			throw new Error("We lost the connection. Try again.");
		}
		const b = out.body;
		if (out.status !== 200) throw asked.refused(out.status, b.reason, b.error);
		pendingMe.current = {
			me: b.me,
			view: b.view
		};
		return {
			correct: b.right === true,
			fact: factOf$10(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const was = mg?.sparks ?? 0;
		const nextMe = pendingMe.current;
		pendingMe.current = null;
		if (nextMe?.me) setMe(nextMe.me);
		if (nextMe?.view) setView(() => nextMe.view);
		const now = nextMe?.me?.game.kind === "relay" ? nextMe.me.game : null;
		if (now && now.sparks > was) toast(`✨ A spark! You have ${now.sparks}.`, true);
		else if (now && now.sparks >= 6) toast("✨ Your sparks are full. Spend them!", true);
		asked.close();
	};
	const spend = async (kind) => {
		if (room === null || !pub) return;
		const out = await link.send({
			action: "play",
			room,
			spend: kind
		}).catch(() => null);
		const b = out?.body;
		if (b?.me) setMe(b.me);
		if (b?.view) setView(() => b.view);
		if (out?.status === 200 && typeof b?.to === "number") {
			const trouble = TROUBLES.includes(kind);
			const to = TEAM_WORDS[pub.teams[b.to]?.colour ?? 0].name;
			toast(trouble ? `${FX_WORDS[kind].emoji} ${FX_WORDS[kind].name} sent to ${to} team!` : `${FX_WORDS[kind].emoji} ${FX_WORDS[kind].name} for your flyer!`, true);
		} else if (b?.error) toast(b.error);
	};
	(0, import_react.useEffect)(() => {
		if (flyingN !== null) return;
		const id = window.setInterval(() => setFrame((x) => (x + 1) % 1e6), 250);
		return () => window.clearInterval(id);
	}, [flyingN]);
	const told = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		if (!r || !mg) return;
		const key = `${r.n}:${mg.colour}`;
		if (told.current === key) return;
		told.current = key;
		toast(`🎨 You're on ${TEAM_WORDS[mg.colour].name} team for race ${r.n}!`, true);
	}, [
		r,
		mg,
		toast
	]);
	if (!pub || !mg) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			children: "Getting ready…"
		})
	});
	const tw = TEAM_WORDS[mg.colour];
	const toastBox = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-fb fc-fb",
		"aria-live": "polite",
		children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-s-card__text",
				children: say.text
			})
		}, say.n)
	});
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center tr-pad-lobby",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You're in! Look at the big screen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "tr-pad-bird",
				"aria-hidden": "true",
				children: "🐦"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "You'll be put in a colour team. When it's your turn, tap the screen to flap. When it isn't, answer questions to earn sparks!"
			})
		]
	});
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: mg.wins > 0 ? `🏆 You won ${mg.wins} ${mg.wins === 1 ? "race" : "races"} with your team!` : "Finished!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "fc-pad-stats",
				children: [
					[
						"🐦",
						mg.flights,
						mg.flights === 1 ? "turn flying" : "turns flying"
					],
					[
						"🧮",
						mg.right,
						"right answers"
					],
					[
						"✨",
						mg.perks,
						"perks for your flyers"
					],
					[
						"🌪️",
						mg.troubles,
						"troubles sent"
					]
				].filter(([, n]) => n > 0).map(([e, n, w]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: e
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: n }),
					" ",
					w
				] }, w))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-look",
				children: "Look at the big screen!"
			})
		]
	});
	const t = tNow();
	const f = flight.current;
	if (flying && f && r) {
		const left = Math.max(0, Math.ceil((TURN_STEPS - f.s.t) / 60));
		const done = f.over || f.s.mode === "done" || f.s.t >= TURN_STEPS;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tr-fly",
			style: { ["--team"]: tw.colour },
			onPointerDown: (e) => {
				e.preventDefault();
				tap();
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvas,
					className: "tr-fly__canvas"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "tr-fly__top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
						tw.emoji,
						" ",
						tw.name,
						" team"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `tr-fly__left ${left <= 5 ? "is-low" : ""}`,
						role: "timer",
						children: [left, "s"]
					})]
				}),
				f.s.mode === "hover" && !done && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tr-fly__tap",
					children: ["👆 ", f.s.hover === "bump" ? "Tap to fly on!" : "It's your turn! Tap to fly!"]
				}),
				done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "tr-fly__tap tr-fly__tap--done",
					children: f.s.mode === "done" ? "🪺 You reached the nest!" : "🙌 Great flying! Your next teammate carries on."
				}),
				toastBox
			]
		});
	}
	const nestX = r ? relayCourse(r.n, r.seed).nestX : 1;
	const between = !!r && r.endT !== null;
	const going = !!r && r.endT === null && t >= r.goT;
	const cool = Math.max(0, Math.ceil((mg.coolUntil - t) / 1e3));
	const myTeam = pub.teams[mg.team];
	const teamDone = myTeam?.finishT !== null && myTeam?.finishT !== void 0;
	const canSpend = going && cool === 0 && !teamDone && !!myTeam?.flying;
	const status = !r ? "Get ready…" : between ? r.winner === mg.team ? "🏆 Your team won this race!" : "Race over! Look at the big screen." : t < r.goT ? `Race ${r.n} starts soon. Find your ${tw.name} team on the big screen!` : teamDone ? "🪺 Your team reached the nest!" : mg.upNext === 0 ? "🐦 You fly next! Get ready." : mg.upNext !== null ? `You fly after ${mg.upNext} more ${mg.upNext === 1 ? "turn" : "turns"}.` : "Help your flyer!";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fc-pad tr-pad",
		style: { ["--team"]: tw.colour },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "fc-pad__top tr-pad__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
					tw.emoji,
					" ",
					tw.name,
					" team"
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r ? `Race ${r.n} of ${pub.races}` : "" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tr-pad__status",
				role: "status",
				children: status
			}),
			r && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "tr-mini",
				"aria-label": "Race to the nest",
				children: pub.teams.map((tm, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `tr-mini__row ${i === mg.team ? "is-mine" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "tr-mini__fill",
						style: {
							width: `${Math.min(100, tm.x / nestX * 100)}%`,
							background: TEAM_WORDS[tm.colour].colour
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "tr-mini__nest",
						"aria-hidden": "true",
						children: "🪺"
					})]
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tr-sparks",
				"aria-label": `${mg.sparks} sparks`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "✨ Sparks" }), Array.from({ length: 6 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < mg.sparks ? "on" : "" }, i))]
			}),
			r && !between && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tr-spend",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tr-spend__row",
						role: "group",
						"aria-label": "Perks for your flyer",
						children: mg.perksOpen.map((p) => {
							const k = p;
							const off = !canSpend || mg.sparks < mg.perkCost;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "tr-spend__btn",
								disabled: off,
								onClick: () => void spend(k),
								title: FX_WORDS[k].how,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FxIcon, { kind: k }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: FX_WORDS[k].name }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [mg.perkCost, " ✨"] })
								]
							}, p);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tr-spend__row tr-spend__row--bad",
						role: "group",
						"aria-label": "Trouble for another team",
						children: TROUBLES.map((k) => {
							const off = !canSpend || mg.sparks < mg.troubleCost || !mg.canTrouble;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "tr-spend__btn tr-spend__btn--bad",
								disabled: off,
								onClick: () => void spend(k),
								title: FX_WORDS[k].how,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FxIcon, { kind: k }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: FX_WORDS[k].name }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [mg.troubleCost, " ✨"] })
								]
							}, k);
						})
					}),
					going && cool > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "tr-spend__note",
						children: [
							"You can send again in ",
							cool,
							"s."
						]
					}),
					going && cool === 0 && !mg.canTrouble && mg.sparks >= mg.troubleCost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "tr-spend__note",
						children: "Every other team is safe for now. Try trouble again soon!"
					})
				]
			}),
			question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-q tr-q",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
					question: {
						id: question.slot,
						parts: question.parts,
						spoken: question.spoken,
						prompt: question.prompt,
						choices: question.choices,
						choiceLabels: question.choiceLabels,
						input: question.input,
						maxLength: question.maxLength
					},
					title: "Earn a spark",
					note: "Each right answer is a spark.",
					spot: "Toon Flap Relay",
					inline: true,
					scribble: false,
					onSubmit,
					onDone
				}, question.slot)
			}),
			toastBox
		]
	});
}
//#endregion
//#region src/games/classlive/ThronesBoard.tsx
/**
* Musical Thrones' hall (docs/THRONES-PLAN.md), drawn the same on the big screen and on each pupil's device: the hall
* (painted, or a drawn stand-in for each hall), lit dance tiles, thrones (sheeted while the music plays, glowing when it
* stops), items, hazards and avatars. Positions are board units (x 0 to w, y 0 to 1), placed in % of the hall, which is
* w wide and 1 high (widescreen since 27 Nov 2026; square for older games). On the square hall the courtyard strip (when
* asked for) hangs below it, so avatars sent there sit at y > 1; on a wide hall the courtyard is a panel beside it
* (ThronesScene), so the board never draws one.
*/
/** The hall's painting: a wide one (hall-<hall>-wide) for a wide hall, else the square one (cropped to fit). */
var throneHall = (hall, w = 1) => (w > 1 ? painted("thrones", `hall-${hall}-wide`) : null) ?? painted("thrones", `hall-${hall}`);
var thronePowerPic = (p) => painted("thrones-fx", `power-${p}`);
var throneHazardPic = (hall, h) => painted("thrones-fx", `${hall}-${h}`);
var pct$5 = (v) => `${v * 100}%`;
/** The hall's width (height 1), for the tokens and dots drawn on it. */
var Wide$3 = (0, import_react.createContext)(1);
/** Where a spot goes on the hall, as CSS left/top. */
var at$3 = (x, y, w) => ({
	left: pct$5(x / w),
	top: pct$5(y)
});
/** One avatar on the hall (placed by the caller in board units). */
function Token({ x, y, size, children, className = "", label }) {
	const w = (0, import_react.useContext)(Wide$3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-token ${className}`,
		style: {
			...at$3(x, y, w),
			width: pct$5(size / w),
			height: pct$5(size)
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fc-token__body",
			children
		}), label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "fc-token__name",
			children: label
		})]
	});
}
/** Thrones are drawn this much bigger than the sitting circle, so they read from the back of the room. */
var THRONE_SCALE = 1.5;
function Disc$3({ x, y, r, className, pic, spin, children }) {
	const w = (0, import_react.useContext)(Wide$3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className,
		style: {
			left: pct$5((x - r) / w),
			top: pct$5(y - r),
			width: pct$5(r * 2 / w),
			height: pct$5(r * 2),
			...pic ? { backgroundImage: `url(${pic})` } : {},
			...spin !== void 0 ? { transform: `rotate(${spin}deg)` } : {}
		},
		children
	});
}
function ThronesBoard({ hall, w = 1, round, t, covered, crowned, chomping, mySeat, courtLabel, courtCount, children }) {
	const pic = throneHall(hall, w);
	const wide = w > 1;
	if (wide) courtLabel = null;
	const words = HALL_WORDS[hall];
	const size = THRONE_R * 2 * THRONE_SCALE;
	const courtPic = painted("thrones", `court-${hall}`);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wide$3.Provider, {
		value: w,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `mt-hall ${courtLabel ? "mt-hall--court" : ""} ${wide ? "mt-hall--wide" : ""}`,
			style: wide ? {
				aspectRatio: `${w} / 1`,
				["--mt-w"]: w
			} : void 0,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `mt-board mt-board--${hall}`,
					style: pic ? { backgroundImage: `url(${pic})` } : void 0,
					"aria-label": words.name,
					children: [
						!pic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-board__ground",
							"aria-hidden": "true"
						}),
						round?.tiles.map((tl, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$3, {
							...tl,
							className: "mt-tile",
							pic: painted("thrones-fx", "tile")
						}, `tl${i}`)),
						round?.storms.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Disc$3, {
							...s,
							className: "mt-storm",
							pic: throneHazardPic(hall, "storm"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
							]
						}, `s${i}`)),
						round?.ice.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$3, {
							...s,
							className: "mt-ice",
							pic: throneHazardPic(hall, "ice")
						}, `i${i}`)),
						round?.teleports.map((tp, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$3, {
							x: tp.a.x,
							y: tp.a.y,
							r: TELEPORT_R$1 * 1.4,
							className: "mt-warp",
							pic: throneHazardPic(hall, "teleport")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$3, {
							x: tp.b.x,
							y: tp.b.y,
							r: TELEPORT_R$1 * 1.4,
							className: "mt-warp mt-warp--b",
							pic: throneHazardPic(hall, "teleport")
						})] }, `t${i}`)),
						!covered && round?.thrones.map((th) => {
							const img = painted("thrones-fx", th.golden ? "throne-gold" : "throne");
							const mine = mySeat === th.id;
							const cls = `mt-throne ${th.golden ? "mt-throne--gold" : ""} ${covered ? "mt-throne--covered" : "mt-throne--lit"} ${th.taken ? "mt-throne--taken" : ""} ${mine ? "mt-throne--mine" : ""}`;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: cls,
								style: {
									left: pct$5((th.x - size / 2) / w),
									top: pct$5(th.y - size / 2),
									width: pct$5(size / w),
									height: pct$5(size)
								},
								"aria-label": th.golden ? "Golden throne" : "Throne",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-throne__seat",
										children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: img,
											alt: ""
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "mt-throne__emoji",
											"aria-hidden": "true",
											children: [th.golden && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
												className: "mt-throne__crown",
												children: "👑"
											}), "🪑"]
										})
									}),
									covered && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-throne__sheet",
										"aria-hidden": "true"
									}),
									th.taken && !covered && !mine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-throne__tag",
										children: "taken"
									}),
									crowned?.includes(th.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-throne__pop",
										"aria-hidden": "true",
										children: th.golden ? "👑👑👑" : "👑"
									})
								]
							}, `th${th.id}`);
						}),
						!covered && round?.mimics?.map((mm) => {
							const bit = mm.ate > 0 || !!chomping?.includes(mm.id);
							const img = painted("thrones-fx", bit ? "mimic-bite" : "mimic") ?? painted("thrones-fx", "throne");
							const own = !!painted("thrones-fx", "mimic");
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `mt-throne mt-throne--lit mt-mimic ${bit ? "mt-mimic--bite" : ""} ${chomping?.includes(mm.id) ? "mt-mimic--chomp" : ""}`,
								style: {
									left: pct$5((mm.x - size / 2) / w),
									top: pct$5(mm.y - size / 2),
									width: pct$5(size / w),
									height: pct$5(size)
								},
								"aria-label": "Throne",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-throne__seat",
										children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: img,
											alt: ""
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-throne__emoji",
											"aria-hidden": "true",
											children: "🪑"
										})
									}),
									!own && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "mt-mimic__eyes",
										"aria-hidden": "true",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})]
									}),
									!own && bit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-mimic__teeth",
										"aria-hidden": "true"
									})
								]
							}, `mm${mm.id}`);
						}),
						round?.items.map((it) => {
							const img = thronePowerPic(it.power);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$3, {
								x: it.x,
								y: it.y,
								r: GRAB_R$4 * .7,
								className: "mt-item",
								children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: img,
									alt: ""
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: POWER_WORDS$3[it.power].emoji
								})
							}, `it${it.id}`);
						}),
						round && rollersOf(round).map((ro, i) => {
							const p = rollerAt(ro, t);
							const spin = (ro.axis === "x" ? p.x : p.y) / (2 * Math.PI * ro.r) * 360 % 360;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$3, {
								x: p.x,
								y: p.y,
								r: ro.r,
								className: "mt-roller",
								pic: throneHazardPic(hall, "roller"),
								spin
							}, `r${i}`);
						})
					]
				}),
				courtLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `mt-court mt-court--${hall}`,
					style: courtPic ? { backgroundImage: `url(${courtPic})` } : void 0,
					"aria-label": courtLabel,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-court__label",
						children: [
							"🔒 ",
							courtLabel,
							courtCount !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: courtCount })
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-board__people",
					children
				})
			]
		})
	});
}
//#endregion
//#region src/games/classlive/ThronesGuide.tsx
/**
* Musical Thrones: the power-ups and hazards page, like Four Corners' guide. Opened from the big screen's lobby and from
* a pupil's lobby screen. Pictures are the painted ones (drawn emoji until a painting is there).
*/
var HAZARDS$1 = [
	{
		key: "storm",
		emoji: "🌪️",
		how: "Slows you right down while you are in it."
	},
	{
		key: "teleport",
		emoji: "🌀",
		how: "Comes in pairs: step in one and pop out of the other."
	},
	{
		key: "ice",
		emoji: "🧊",
		how: "Slippery! You slide and can’t stop quickly."
	},
	{
		key: "roller",
		emoji: "🪨",
		how: "Rolls across the hall. Get hit and you go flying!"
	}
];
function Pic$3({ src, emoji }) {
	return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "fc-guide__pic",
		src,
		alt: ""
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "fc-guide__pic fc-guide__pic--emoji",
		"aria-hidden": "true",
		children: emoji
	});
}
function ThronesGuide({ hall, onClose }) {
	const w = HALL_WORDS[hall];
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fc-guide mt-guide",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Power-ups and hazards",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fc-guide__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "fc-guide__head",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Power-ups and hazards" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cl-btn cl-btn--small",
						onClick: onClose,
						children: "Close ✕"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "fc-guide__title",
					children: "👑 Crowns"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-rules",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"🪑 A throne: ",
							CROWNS.throne,
							" crown"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"🌟 A golden throne: ",
							CROWNS.golden,
							" crowns"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"👀 A throne with little eyes is a mimic (from round 2): touch it and it grows teeth and eats you, off to the ",
							w.court.toLowerCase(),
							"!"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["💃 On a glowing dance tile when the music stops: +", CROWNS.dance] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "🗡️ Stealing a throne: take 1 crown" })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "fc-guide__note",
					children: [
						"Dance while the music plays. When it stops (nobody knows when!) the thrones pop up in new places, away from everyone: run and sit on one. There are fewer thrones every round, and anyone left standing goes to the ",
						w.court.toLowerCase(),
						" until they answer 3 questions right."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "fc-guide__title",
					children: ["⚡ Power-ups ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["from round ", UNLOCK$3.items] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fc-guide__note",
					children: "Earn them in power-up time before some rounds (every right answer puts one in your bag, up to 3), or run over one to pick it up. Tap it while the music plays to switch it on."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "fc-guide__grid",
					children: POWERS$3.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$3, {
							src: thronePowerPic(p),
							emoji: POWER_WORDS$3[p].emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: POWER_WORDS$3[p].name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: POWER_WORDS$3[p].how })
					] }, p))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "fc-guide__title",
					children: ["⚠️ Hazards in the ", w.name]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fc-guide__note",
					children: "A new one joins in each round, so the game gets wilder as it goes."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "fc-guide__grid",
					children: [
						HAZARDS$1.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$3, {
								src: throneHazardPic(hall, h.key),
								emoji: h.emoji
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
								w[h.key],
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["round ", UNLOCK$3[h.key]] })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: h.how })
						] }, h.key)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$3, {
								src: painted("thrones-fx", "tile"),
								emoji: "💃"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Dance tiles" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Be standing on a glowing tile when the music stops for a bonus crown." })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$3, {
								src: null,
								emoji: "🔒"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: w.court }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No throne? You sit out a round. Answer 3 right to come back; 3 right in a row wins a Crown thief scroll!" })
						] })
					]
				})
			]
		})
	}), document.body);
}
//#endregion
//#region src/games/classlive/ThronesPad.tsx
/**
* Musical Thrones, the pupil's device (docs/THRONES-PLAN.md): a joystick (or arrow keys / WASD) moves their own avatar
* at once; the spot is saved about every 0.4 s (`link.move`) and the other pupils come back as dots (no names). While the
* music plays they dance, grab power-ups and switch them on. Games since 16 Dec 2026: before rounds 1, 4, 7... there is
* power-up time (questions only; each right answer puts a power-up in their bag, up to 3), and during play a tap switches
* one on (no questions during play). Older games: answer a question to switch a held one on. When the music stops
* the pad flashes STOP and sits the pupil on a throne they run onto. Left standing: the courtyard, three right answers
* to come back. Never shows anyone else's results, and never the time the music stops.
*
* Times: the room's rounds are in session time (ms since the start); `clock()` is the server's time now.
*/
var SEND_MS$4 = 400;
var factOf$9 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
var dist$1 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var buzz = (pattern) => {
	try {
		navigator.vibrate?.(pattern);
	} catch {}
};
/** Arrow keys and WASD. */
function useKeys$1() {
	const keys = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	(0, import_react.useEffect)(() => {
		const down = (e) => {
			const k = e.key.toLowerCase();
			if ([
				"arrowup",
				"arrowdown",
				"arrowleft",
				"arrowright",
				"w",
				"a",
				"s",
				"d"
			].includes(k)) {
				const tag = e.target?.tagName;
				if (tag === "INPUT" || tag === "TEXTAREA") return;
				keys.current.add(k);
				e.preventDefault();
			}
		};
		const up = (e) => keys.current.delete(e.key.toLowerCase());
		const blur = () => keys.current.clear();
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", blur);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", blur);
		};
	}, []);
	return (0, import_react.useCallback)(() => {
		const k = keys.current;
		const x = (k.has("arrowright") || k.has("d") ? 1 : 0) - (k.has("arrowleft") || k.has("a") ? 1 : 0);
		const y = (k.has("arrowdown") || k.has("s") ? 1 : 0) - (k.has("arrowup") || k.has("w") ? 1 : 0);
		const len = Math.hypot(x, y);
		return len ? {
			x: x / len,
			y: y / len
		} : {
			x: 0,
			y: 0
		};
	}, []);
}
/** The on-screen joystick: drag the knob; its pull (0 to 1) is the direction. */
function Joystick$1({ onDir }) {
	const base = (0, import_react.useRef)(null);
	const [knob, setKnob] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const active = (0, import_react.useRef)(null);
	const move = (e) => {
		const el = base.current;
		if (!el || active.current !== e.pointerId) return;
		const b = el.getBoundingClientRect();
		const r = b.width / 2;
		let dx = (e.clientX - (b.left + r)) / r;
		let dy = (e.clientY - (b.top + r)) / r;
		const len = Math.hypot(dx, dy);
		if (len > 1) {
			dx /= len;
			dy /= len;
		}
		const dead = Math.hypot(dx, dy) < .15;
		setKnob({
			x: dx,
			y: dy
		});
		onDir(dead ? {
			x: 0,
			y: 0
		} : {
			x: dx,
			y: dy
		});
	};
	const end = () => {
		active.current = null;
		setKnob({
			x: 0,
			y: 0
		});
		onDir({
			x: 0,
			y: 0
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: base,
		className: "fc-stick",
		role: "application",
		"aria-label": "Joystick: drag to run. Arrow keys work too.",
		onPointerDown: (e) => {
			active.current = e.pointerId;
			e.target.setPointerCapture?.(e.pointerId);
			move(e);
		},
		onPointerMove: move,
		onPointerUp: end,
		onPointerCancel: end,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fc-stick__knob",
			style: { transform: `translate(${knob.x * 60}%, ${knob.y * 60}%)` }
		})
	});
}
function ThronesPad({ link: baseLink, room, view, me, setMe, setView, clock, avatar }) {
	const link = useEdgeLink(baseLink, room, view.edge);
	const pub = view.game.kind === "thrones" ? view.game : null;
	const mg = me && me.game.kind === "thrones" ? me.game : null;
	const r = pub?.round ?? null;
	/** The hall's width (height 1): wide since 27 Nov 2026. */
	const bw = r?.w ?? pub?.w ?? 1;
	const keysDir = useKeys$1();
	const stickDir = (0, import_react.useRef)({
		x: 0,
		y: 0
	});
	const pos = (0, import_react.useRef)({
		p: mg?.spot ?? hallStart(0, bw),
		v: {
			x: 0,
			y: 0
		}
	});
	const placed = (0, import_react.useRef)(-1);
	const others = (0, import_react.useRef)([]);
	const lastSent = (0, import_react.useRef)(0);
	const sentAt = (0, import_react.useRef)(null);
	const grabbing = (0, import_react.useRef)(null);
	const sitting = (0, import_react.useRef)(null);
	/** Thrones this pupil found taken (or gone) this round, so the pad stops running at them. */
	const refused = (0, import_react.useRef)({
		n: 0,
		ids: /* @__PURE__ */ new Set()
	});
	const flashed = (0, import_react.useRef)({
		stop: -1,
		ear: -1
	});
	const [, setFrame] = (0, import_react.useState)(0);
	const [wantPower, setWantPower] = (0, import_react.useState)(false);
	const [say, setSay] = (0, import_react.useState)(null);
	const [flash, setFlash] = (0, import_react.useState)(null);
	const [guide, setGuide] = (0, import_react.useState)(false);
	const [shake, setShake] = (0, import_react.useState)(0);
	const sayN = (0, import_react.useRef)(0);
	const flashN = (0, import_react.useRef)(0);
	const asking = (0, import_react.useRef)(false);
	const pendingMe = (0, import_react.useRef)(null);
	const toast = (0, import_react.useCallback)((text, good) => setSay({
		n: ++sayN.current,
		text,
		good
	}), []);
	const showFlash = (0, import_react.useCallback)((kind, text, ms) => {
		const key = ++flashN.current;
		setFlash({
			key,
			kind,
			text
		});
		window.setTimeout(() => setFlash((f) => f && f.key === key ? null : f), ms);
	}, []);
	const tNow = () => view.startedAt === null ? 0 : clock() - view.startedAt;
	const t = tNow();
	if (mg && mg.placed !== placed.current) {
		placed.current = mg.placed;
		pos.current = {
			p: { ...mg.spot },
			v: {
				x: 0,
				y: 0
			}
		};
	}
	if (r && refused.current.n !== r.n) refused.current = {
		n: r.n,
		ids: /* @__PURE__ */ new Set()
	};
	const phase = !r ? "ready" : asking$2(r, t) ? "earn" : t < r.startAt ? "ready" : t < r.musicEnd ? "music" : t < r.scrambleEnd ? "scramble" : "show";
	const earnRounds = !!r && r.askTo !== void 0;
	const bag = mg?.bag ?? [];
	const court = !!mg?.court;
	const asked = useLiveQuestion({
		toast,
		live: view.state === "live",
		wanted: (p) => !(p === "power" && (!music || !mg?.held || court) || p === "court" && !court || p === "earn" && (court || !r || t >= r.startAt)),
		onClosed: () => setWantPower(false)
	});
	const question = asked.question;
	const purpose = asked.purpose;
	const seated = mg?.seat != null;
	const canRun = !!r && !!mg && !court && !seated && view.state === "live" && (phase === "music" || phase === "scramble") && t >= r.startAt;
	const live = (0, import_react.useRef)({
		r,
		mg,
		pub,
		view,
		canRun,
		tNow
	});
	live.current = {
		r,
		mg,
		pub,
		view,
		canRun,
		tNow
	};
	const act = (0, import_react.useCallback)(async (body) => {
		const out = await link.send(body);
		const b = out.body;
		if (b.me) setMe(b.me);
		if (b.view) setView(() => b.view);
		return {
			status: out.status,
			error: b.error,
			reason: b.reason,
			me: b.me
		};
	}, [
		link,
		setMe,
		setView
	]);
	(0, import_react.useEffect)(() => {
		if (room === null) return;
		let id = 0;
		let last = performance.now();
		const loop = (ts) => {
			const dt = ts - last;
			last = ts;
			const { r: rd, mg: m, pub: pb, view: vw, canRun: run, tNow: now } = live.current;
			const tt = now();
			if (rd && m && pb && vw.state === "live") {
				if (!m.court && tt >= rd.musicEnd && tt < rd.musicEnd + 1500 && flashed.current.stop !== rd.n) {
					flashed.current.stop = rd.n;
					showFlash("stop", "STOP! SIT!", 1400);
					buzz([
						250,
						80,
						250
					]);
				}
				if (m.earAt !== null && !m.court && tt >= m.earAt && tt < rd.musicEnd && flashed.current.ear !== rd.n) {
					flashed.current.ear = rd.n;
					showFlash("ear", "👂 The music is about to stop!", 1800);
					buzz([
						100,
						60,
						100,
						60,
						100
					]);
				}
			}
			if (run && rd && m && pb) {
				const mr = moveRound(rd);
				const k = keysDir();
				const dir = k.x || k.y ? k : stickDir.current;
				const hitBefore = pos.current.hitAt;
				pos.current = stepThrones(pos.current, dir, dt, mr, tt, {
					boost: m.boost,
					ghost: m.ghost
				}, pb.w ?? rd.w ?? 1);
				if (pos.current.hitAt !== void 0 && pos.current.hitAt !== hitBefore) {
					toast(`💥 The ${HALL_WORDS[pb.hall].roller.toLowerCase()} knocked you flying!`);
					buzz(200);
					setShake(Date.now());
				}
				const here = pos.current.p;
				const moved = !sentAt.current || dist$1(here, sentAt.current) > .002;
				const warped = sentAt.current !== null && dist$1(here, sentAt.current) > .2;
				const nowMs = Date.now();
				if (moved && nowMs - lastSent.current >= (link.sendMs ?? SEND_MS$4) || warped || nowMs - lastSent.current > 2e3) {
					lastSent.current = nowMs;
					sentAt.current = { ...here };
					link.move(room, here.x, here.y).then((all) => {
						if (all) others.current = all;
					}, () => void 0);
				}
				if (tt < rd.musicEnd && !m.held && grabbing.current === null) {
					const it = rd.items.find((x) => dist$1(x, here) < GRAB_R$4 + AVATAR_R$4);
					if (it) {
						grabbing.current = it.id;
						link.move(room, here.x, here.y).then(() => act({
							action: "play",
							room,
							grab: it.id
						})).then((out) => {
							if (out.status === 200 && out.me?.game.kind === "thrones" && out.me.game.held) {
								const p = POWER_WORDS$3[out.me.game.held];
								toast(`${p.emoji} Got a ${p.name}! Press “Switch on” and answer a question while the music plays.`, true);
							} else if (out.status === 200 && out.me?.game.kind === "thrones" && out.me.game.bag.length) {
								const p = POWER_WORDS$3[out.me.game.bag[out.me.game.bag.length - 1]];
								toast(`${p.emoji} Got a ${p.name}! Tap it while the music plays to switch it on.`, true);
							}
						}, () => void 0).finally(() => {
							window.setTimeout(() => {
								grabbing.current = null;
							}, 600);
						});
					}
				}
				const mm = tt >= rd.musicEnd && rd.stopped && sitting.current === null ? (rd.mimics ?? []).find((x) => dist$1(x, here) < SIT_R) : void 0;
				if (mm) {
					sitting.current = -1 - mm.id;
					link.move(room, here.x, here.y).then(() => act({
						action: "play",
						room,
						bite: mm.id
					})).then((out) => {
						if (out.status === 200) {
							showFlash("stop", "🦷 CHOMP! That throne was a mimic!", 2200);
							buzz(300);
						}
					}, () => void 0).finally(() => {
						window.setTimeout(() => {
							sitting.current = null;
						}, 450);
					});
				}
				if (!mm && tt >= rd.musicEnd && rd.stopped && sitting.current === null) {
					const th = rd.thrones.find((x) => dist$1(x, here) < .065 && !refused.current.ids.has(x.id) && (!x.taken || m.steal));
					if (th) {
						sitting.current = th.id;
						link.move(room, here.x, here.y).then(() => act({
							action: "play",
							room,
							sit: th.id
						})).then((out) => {
							if (out.status !== 200) {
								if (out.reason === "taken" || out.reason === "gone") refused.current.ids.add(th.id);
								if (out.reason !== "seated" && out.reason !== "not_now") toast(out.error ?? "Someone got there first!");
							}
						}, () => void 0).finally(() => {
							window.setTimeout(() => {
								sitting.current = null;
							}, 450);
						});
					}
				}
			} else if (rd && m && !m.court && m.seat === null && sentAt.current && tt >= rd.musicEnd && dist$1(pos.current.p, sentAt.current) > .001 && Date.now() - lastSent.current > 120 && vw.state === "live") {
				lastSent.current = Date.now();
				sentAt.current = { ...pos.current.p };
				link.move(room, pos.current.p.x, pos.current.p.y).then((all) => {
					if (all) others.current = all;
				}, () => void 0);
			}
			setFrame((f) => (f + 1) % 1e6);
			id = requestAnimationFrame(loop);
		};
		id = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(id);
	}, [room, link]);
	const seatNow = mg?.seat ?? null;
	const seatWas = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (seatNow !== null && seatWas.current === null) {
			const golden = !!pub?.round?.thrones.find((x) => x.id === seatNow)?.golden;
			showFlash("got", golden ? "👑 You got the GOLDEN throne! 3 crowns!" : "👑 You got a throne!", 2200);
			buzz(120);
		}
		seatWas.current = seatNow;
	}, [
		seatNow,
		pub?.round?.thrones,
		showFlash
	]);
	const music = phase === "music";
	const earning = phase === "earn" && !court && bag.length < 3;
	const wantQuestion = view.state === "live" && !!r && (court ? (mg?.courtRight ?? 0) < 3 : earnRounds ? earning : wantPower && !!mg?.held && music && !seated);
	const [askAgain, setAskAgain] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!wantQuestion || question || asking.current || room === null) return;
		asking.current = true;
		let got = false;
		const go = async () => {
			const out = await link.send({
				action: "ask",
				room
			});
			const b = out.body;
			if (out.status === 200 && b.question) {
				got = true;
				asked.start(b.question, b.purpose ?? null);
			} else if (!court) setWantPower(false);
		};
		go().catch(() => void 0).finally(() => {
			window.setTimeout(() => {
				asking.current = false;
				if (!got && (court || earning)) setAskAgain((n) => n + 1);
			}, got ? 600 : 2e3);
		});
	}, [
		wantQuestion,
		question,
		room,
		link,
		court,
		askAgain
	]);
	const tapBusy = (0, import_react.useRef)(false);
	const tapPower = async (i) => {
		if (tapBusy.current || room === null) return;
		const power = bag[i];
		tapBusy.current = true;
		try {
			const out = await link.send({
				action: "play",
				room,
				use: i
			});
			const b = out.body;
			if (b.me) setMe(b.me);
			if (b.view) setView(() => b.view);
			if (out.status === 200 && power) {
				toast(`${POWER_WORDS$3[power].emoji} ${POWER_WORDS$3[power].name} is on! ${POWER_WORDS$3[power].how}`, true);
				buzz(60);
			} else toast(b.error ?? "Try again in a moment.");
		} catch {
			toast("We lost the connection. Try again.");
		} finally {
			window.setTimeout(() => {
				tapBusy.current = false;
			}, 300);
		}
	};
	const keyRef = (0, import_react.useRef)(() => void 0);
	keyRef.current = (k) => {
		const i = [
			"1",
			"2",
			"3"
		].indexOf(k);
		if (earnRounds && i >= 0 && i < bag.length && phase === "music" && !question) tapPower(i);
	};
	(0, import_react.useEffect)(() => {
		const down = (e) => {
			const tag = e.target?.tagName;
			if (![
				"1",
				"2",
				"3"
			].includes(e.key) || tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
			keyRef.current(e.key);
		};
		window.addEventListener("keydown", down);
		return () => window.removeEventListener("keydown", down);
	}, []);
	const onSubmit = async (value, ms) => {
		const q = question;
		asked.marking(true);
		let out;
		try {
			out = await link.send({
				action: "answer",
				room,
				slot: q.slot,
				answer: value,
				ms
			});
		} catch {
			asked.marking(false);
			throw new Error("We lost the connection. Try again.");
		}
		const b = out.body;
		if (out.status !== 200) throw asked.refused(out.status, b.reason, b.error);
		pendingMe.current = {
			me: b.me,
			view: b.view
		};
		return {
			correct: b.right === true,
			fact: factOf$9(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const was = mg;
		const next = pendingMe.current;
		pendingMe.current = null;
		if (next?.me) setMe(next.me);
		if (next?.view) setView(() => next.view);
		asked.close();
		const now = next?.me?.game.kind === "thrones" ? next.me.game : null;
		const gotNew = now && (now.bag?.length ?? 0) > (was?.bag?.length ?? 0) ? now.bag[now.bag.length - 1] : null;
		if (gotNew && !now?.court) {
			toast(`⚡ You earned a ${POWER_WORDS$3[gotNew].emoji} ${POWER_WORDS$3[gotNew].name}!${now && now.bag.length >= 3 ? ` Your bag is full. Get ready to dance!` : ""}`, true);
			buzz(40);
		} else if (now && was?.held && !now.held) toast(`${POWER_WORDS$3[was.held].emoji} ${POWER_WORDS$3[was.held].name} is on! ${POWER_WORDS$3[was.held].how}`, true);
		else if (now && now.court && now.courtRight > (was?.courtRight ?? 0)) toast(now.courtRight >= 3 ? "🔓 Free! You come back soon." : `🔑 ${now.courtRight} of 3!`, true);
	};
	const told = (0, import_react.useRef)("");
	const eatenSeen = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		if (!r || !mg || r.standing === null) return;
		const key = `${r.n}`;
		if (told.current === key) return;
		told.current = key;
		if ((mg.stats.eaten ?? 0) > eatenSeen.current) {
			eatenSeen.current = mg.stats.eaten;
			toast(`🦷 Eaten by a mimic! Answer 3 questions in the ${HALL_WORDS[pub?.hall ?? "castle"].court.toLowerCase()} to come back.`);
		} else if (mg.stoodLast) toast(`🔒 No throne! Off to the ${HALL_WORDS[pub?.hall ?? "castle"].court.toLowerCase()}. Answer 3 questions to come back.`);
		else if (mg.danced) toast("💃 Dance tile bonus! +1 crown", true);
	}, [
		r,
		mg,
		pub?.hall,
		toast
	]);
	if (!pub || !mg) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			children: "Getting ready…"
		})
	});
	const words = HALL_WORDS[pub.hall];
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center fc-pad-lobby",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You're in! Look at the big screen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 120
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "Dance round the hall while the music plays. When it stops, run and sit on a throne! There are fewer thrones every round."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "⚡ Before some rounds there is power-up time: answer questions to fill your bag with power-ups, then tap them while the music plays."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: ["Today's hall: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: words.name })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cl-btn fc-guide-btn",
				onClick: () => setGuide(true),
				children: "⚡ Power-ups and hazards"
			}),
			guide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThronesGuide, {
				hall: pub.hall,
				onClose: () => setGuide(false)
			})
		]
	});
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: mg.place === 1 ? "🏆 You won!" : mg.place ? `🥈 Podium place ${mg.place}!` : "Finished!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 110
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					"You finished with ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: mg.crowns }),
					" ",
					mg.crowns === 1 ? "crown" : "crowns",
					" and sat on a throne ",
					mg.sat,
					" ",
					mg.sat === 1 ? "time" : "times",
					"."
				]
			}),
			mg.stats && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "fc-pad-stats",
				children: [
					[
						"🧮",
						mg.stats.right,
						"right answers"
					],
					[
						"🔥",
						mg.stats.bestStreak,
						"in a row, best"
					],
					[
						"🌟",
						mg.stats.golden,
						"golden thrones"
					],
					[
						"🦷",
						mg.stats.eaten ?? 0,
						"eaten by mimics"
					],
					[
						"💃",
						mg.stats.dances,
						"dance tile bonuses"
					],
					[
						"🗡️",
						mg.stats.steals,
						"thrones stolen"
					],
					[
						"🎁",
						mg.stats.grabs,
						"power-ups picked up"
					],
					[
						"⚡",
						mg.stats.powers,
						"switched on"
					],
					[
						"🔓",
						mg.stats.escapes,
						`back from the ${words.court.toLowerCase()}`
					]
				].filter(([, n]) => n > 0).map(([e, n, w]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: e
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: n }),
					" ",
					w
				] }, w))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-look",
				children: "Look at the big screen!"
			})
		]
	});
	const questionBox = question && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-q ${purpose === "court" ? "fc-q--jail" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			question: {
				id: question.slot,
				parts: question.parts,
				spoken: question.spoken,
				prompt: question.prompt,
				choices: question.choices,
				choiceLabels: question.choiceLabels,
				input: question.input,
				maxLength: question.maxLength
			},
			title: purpose === "court" ? `Get out of the ${words.court.toLowerCase()}` : `Switch on ${mg.held ? POWER_WORDS$3[mg.held].name : "your power-up"}`,
			note: purpose === "court" ? `${mg.courtRight} of 3 right` : "Answer right to switch it on",
			spot: "Musical Thrones",
			inline: true,
			scribble: false,
			onSubmit,
			onDone
		}, question.slot), purpose === "power" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "cl-btn cl-btn--small mt-q-cancel",
			onClick: () => asked.close(),
			children: "Not now: back to dancing"
		})]
	});
	const toastBox = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-fb fc-fb",
		"aria-live": "polite",
		children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-s-card__text",
				children: say.text
			})
		}, say.n)
	});
	const flashBox = flash && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `mt-flash mt-flash--${flash.kind}`,
		role: "alert",
		children: flash.text
	}, flash.key);
	const roundN = r?.n ?? 0;
	if (court) {
		const done = mg.courtRight >= 3;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-pad",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "mt-pad__top",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["🔒 ", words.court] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-crowns",
							"aria-label": `${mg.crowns} crowns`,
							children: ["👑 ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: mg.crowns }, mg.crowns)]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", roundN] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "fc-pad-me fc-pad-me--jail",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
						avatar: avatar ?? null,
						size: 96
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-bars",
						"aria-hidden": "true"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-court-pad",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-locks",
							"aria-label": `${mg.courtRight} of 3 right`,
							children: Array.from({ length: 3 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
								className: i < mg.courtRight ? "on" : "",
								children: i < mg.courtRight ? "🔓" : "🔒"
							}, i))
						}),
						done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "fc-free",
							role: "status",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
								className: "fc-free__word",
								children: "🔓 You're free!"
							}), mg.freeAt != null && mg.freeAt > t ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "fc-free__count",
								children: Math.ceil((mg.freeAt - t) / 1e3)
							}, Math.ceil((mg.freeAt - t) / 1e3)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "fc-free__say",
								children: "seconds until you're back in the game"
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "fc-free__say",
								children: "Coming back now. Get ready to dance!"
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "cl-c-say",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
									mg.courtRight,
									" of ",
									3,
									" right."
								] }),
								" ",
								`Answer ${3 - mg.courtRight} more right to come back.`
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-scroll",
							children: [
								"📜 Get all ",
								3,
								" right in a row and you win a ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Crown thief" }),
								" scroll to steal a throne!"
							]
						})] }),
						mg.held && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-power mt-power--on",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-power__pic mt-power__pic--emoji",
								"aria-hidden": "true",
								children: POWER_WORDS$3[mg.held].emoji
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-power__words",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [POWER_WORDS$3[mg.held].name, " ready"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Keep it for the next round." })]
							})]
						}),
						bag.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "cl-c-say",
							children: ["🎒 In your bag for later: ", bag.map((p) => POWER_WORDS$3[p].emoji).join(" ")]
						})
					]
				}),
				toastBox,
				questionBox,
				flashBox
			]
		});
	}
	if (phase === "earn" && r) {
		const left = Math.max(0, Math.ceil((r.askTo - t) / 1e3));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-c-center mt-earn",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "mt-earn__top",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", roundN] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "⚡ Power-up time" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-earn__time",
							"aria-label": `${left} seconds left`,
							children: ["⏱️ ", left]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-earn__say",
					children: "Every right answer puts a power-up in your bag. Tap them while the music plays!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-earn__slots",
					"aria-label": `${bag.length} of 3 power-ups`,
					children: Array.from({ length: 3 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `mt-earn__slot ${i < bag.length ? "is-on" : ""}`,
						children: i < bag.length ? POWER_WORDS$3[bag[i]].emoji : ""
					}, i))
				}),
				question ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fc-q mt-earn__q",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
						question: {
							id: question.slot,
							parts: question.parts,
							spoken: question.spoken,
							prompt: question.prompt,
							choices: question.choices,
							choiceLabels: question.choiceLabels,
							input: question.input,
							maxLength: question.maxLength
						},
						title: "Earn a power-up",
						note: "Right answer: one power-up",
						spot: "Musical Thrones",
						inline: true,
						scribble: false,
						onSubmit,
						onDone
					}, question.slot)
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-c-say",
					children: bag.length >= 3 ? "Your bag is full! Get ready to dance." : "Next question coming…"
				}),
				toastBox
			]
		});
	}
	const here = pos.current.p;
	const thrones = (r?.thrones ?? []).map((x) => refused.current.ids.has(x.id) ? {
		...x,
		taken: true
	} : x);
	const onChips = [];
	if (mg.steal) onChips.push({
		key: "steal",
		text: "🗡️ Crown thief ready: run onto a taken throne",
		cls: "mt-chip--thief"
	});
	if (mg.shield) onChips.push({
		key: "shield",
		text: "🛡️ Royal shield: your throne is safe"
	});
	if (mg.boost) onChips.push({
		key: "speed",
		text: "⚡ Speed boots"
	});
	if (mg.ghost) onChips.push({
		key: "ghost",
		text: "👻 Ghost: walk through hazards"
	});
	if (mg.double) onChips.push({
		key: "double",
		text: "⭐ Double crowns this round"
	});
	if (mg.seatPower) onChips.push({
		key: "seat",
		text: "🪑 Royal seat: you will land on a free throne"
	});
	if (mg.earAt !== null) onChips.push({
		key: "ear",
		text: "👂 Golden ear: you will be warned",
		cls: "mt-chip--ear"
	});
	const goldenSeat = seated && !!r?.thrones.find((x) => x.id === mg.seat)?.golden;
	const heldPic = mg.held ? thronePowerPic(mg.held) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `mt-pad ${bw > 1 ? "mt-pad--wide" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mt-pad__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-crowns",
						"aria-label": `${mg.crowns} crowns`,
						children: ["👑 ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: mg.crowns }, mg.crowns)]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-pad__music",
						children: [
							music && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "🎵"
								}),
								" Dance! ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-eq",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
									]
								})
							] }),
							phase === "scramble" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🪑 SIT!" }),
							(phase === "show" || phase === "ready") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: r && r.askTo !== void 0 && t < r.startAt ? `Get ready… ${Math.max(1, Math.ceil((r.startAt - t) / 1e3))}` : "Look at the big screen!" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", roundN] })
				]
			}),
			mg.held && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-power",
				role: "status",
				children: [
					heldPic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "mt-power__pic",
						src: heldPic,
						alt: ""
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-power__pic mt-power__pic--emoji",
						"aria-hidden": "true",
						children: POWER_WORDS$3[mg.held].emoji
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-power__words",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: POWER_WORDS$3[mg.held].name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: POWER_WORDS$3[mg.held].how })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cl-btn cl-btn--go",
						disabled: !music || !!question || seated,
						onClick: () => setWantPower(true),
						children: music ? "Switch on" : "Wait…"
					})
				]
			}),
			earnRounds && bag.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-bag",
				role: "group",
				"aria-label": "Your power-ups",
				children: bag.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "mt-bag__btn",
					disabled: !music || seated || !!question,
					onClick: () => void tapPower(i),
					title: `${i + 1} works too`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: POWER_WORDS$3[p].emoji
						}),
						" ",
						POWER_WORDS$3[p].name
					]
				}, `${i}-${p}`))
			}),
			onChips.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-pad__chips",
				children: onChips.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `mt-chip ${c.cls ?? ""}`,
					children: c.text
				}, c.key))
			}),
			seated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-seated",
				role: "status",
				children: goldenSeat ? "👑👑👑 Golden throne! 3 crowns!" : "👑 You got a throne!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `mt-pad__board ${Date.now() - shake < 500 ? "mt-pad__board--hit" : ""}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ThronesBoard, {
					hall: pub.hall,
					w: bw,
					round: r ? {
						...r,
						thrones
					} : null,
					t,
					covered: music || !r?.stopped,
					mySeat: mg.seat,
					children: [others.current.filter((o) => o.y <= 1).map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-dot",
						style: at$3(o.x, o.y, bw)
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Token, {
						x: here.x,
						y: here.y,
						size: AVATAR_R$4 * 2.2,
						className: `mt-token--me ${music ? "mt-token--dance" : ""} ${seated ? "mt-token--sit" : ""} ${mg.shield ? "mt-token--shield" : ""} ${mg.boost ? "fc-token--fast" : ""} ${mg.ghost ? "mt-token--ghost" : ""}`,
						label: "You",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: avatar ?? null,
							size: 64
						})
					})]
				})
			}),
			toastBox,
			questionBox,
			canRun && !question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Joystick$1, { onDir: (d) => {
				stickDir.current = d;
			} }),
			flashBox
		]
	});
}
//#endregion
//#region src/games/classlive/JailPad.tsx
/**
* A jail station in Real-life Four Corners (docs/JAIL-PLAN.md): any iPad that joined the game. Every name in the class
* is on it; a pupil who is out taps their own name (no sign-in), says "yes, that's me", and answers questions until
* they have enough right. The big screen flashes their name and they run back into the game. "Not you?" takes the name
* back off the jail list.
*/
var factOf$8 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
/** Back to the names if nobody answers for this long (the pupil wandered off). */
var IDLE_MS = 9e4;
function JailPad({ link, room, view, setView }) {
	const g = view.game;
	const mingle = g.mode === "mingle";
	const [step, setStep] = (0, import_react.useState)({ at: "names" });
	const [problem, setProblem] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const pending = (0, import_react.useRef)(null);
	const lastTouch = (0, import_react.useRef)(Date.now());
	const live = view.state === "live";
	const send = (0, import_react.useCallback)(async (body) => {
		try {
			const out = await link.send({
				room,
				...body
			});
			const b = out.body;
			if (b.view) setView(b.view);
			return out;
		} catch {
			return {
				status: 0,
				body: { error: "We lost the connection. Try again." }
			};
		}
	}, [
		link,
		room,
		setView
	]);
	const asking = step.at === "asking" && !step.question ? step.kid.id : null;
	const [again, setAgain] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!asking || !live) return;
		let dead = false;
		send({
			action: "ask",
			as: asking
		}).then((out) => {
			if (dead) return;
			const b = out.body;
			if (out.status === 200 && b.kid && !b.kid.inJail) setStep({
				at: "back",
				name: b.kid.name
			});
			else if (out.status === 200 && b.question && b.kid) setStep({
				at: "asking",
				kid: b.kid,
				question: b.question
			});
			else window.setTimeout(() => {
				if (!dead) setAgain((n) => n + 1);
			}, 2e3);
		});
		return () => {
			dead = true;
		};
	}, [
		asking,
		live,
		send,
		again
	]);
	(0, import_react.useEffect)(() => {
		if (step.at === "names") return;
		lastTouch.current = Date.now();
		const id = window.setInterval(() => {
			if (Date.now() - lastTouch.current > IDLE_MS) setStep({ at: "names" });
		}, 5e3);
		return () => window.clearInterval(id);
	}, [step.at]);
	(0, import_react.useEffect)(() => {
		if (step.at !== "back") return;
		const id = window.setTimeout(() => setStep({ at: "names" }), 4e3);
		return () => window.clearTimeout(id);
	}, [step]);
	(0, import_react.useEffect)(() => {
		if (view.state === "over") setStep({ at: "names" });
	}, [view.state]);
	const goIn = async (id) => {
		setBusy(true);
		setProblem("");
		const out = await send({
			action: "play",
			do: "in",
			as: id
		});
		setBusy(false);
		const b = out.body;
		if (out.status !== 200 || !b.kid) {
			setProblem(String(b.error ?? "Try again."));
			setStep({ at: "names" });
			return;
		}
		setStep({
			at: "asking",
			kid: b.kid,
			question: b.question ?? null
		});
	};
	const notMe = async (id) => {
		setStep({ at: "names" });
		await send({
			action: "play",
			do: "undo",
			as: id
		});
	};
	const onSubmit = async (value, ms) => {
		if (step.at !== "asking" || !step.question) throw new Error("Try again.");
		lastTouch.current = Date.now();
		const q = step.question;
		const out = await send({
			action: "answer",
			as: step.kid.id,
			slot: q.slot,
			answer: value,
			ms
		});
		const b = out.body;
		if (out.status !== 200) {
			if (b.reason === "answered") {
				pending.current = null;
				setStep({
					at: "asking",
					kid: b.kid ?? step.kid,
					question: null
				});
			} else if (b.reason === "not_in") pending.current = { kid: b.kid };
			throw new Error(String(b.error ?? "Try again."));
		}
		pending.current = {
			kid: b.kid,
			question: b.question,
			back: b.back === true
		};
		return {
			correct: b.right === true,
			fact: factOf$8(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const p = pending.current;
		pending.current = null;
		if (step.at !== "asking") return;
		if (p?.back || p?.kid && !p.kid.inJail) {
			setStep({
				at: "back",
				name: p?.kid?.name ?? step.kid.name
			});
			return;
		}
		setStep({
			at: "asking",
			kid: p?.kid ?? step.kid,
			question: p?.question ?? null
		});
	};
	const top = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "jl-pad__top",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: mingle ? "📱 Mingle station" : "🔒 Jail station" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.inJail.length === 0 ? mingle ? "Nobody here" : "Nobody in jail" : `${g.inJail.length} ${mingle ? "here" : "in jail"}` })]
	});
	if (step.at === "back") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "jl-pad jl-pad--back",
		role: "status",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "jl-back",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "jl-back__burst",
					"aria-hidden": "true",
					children: "🎉"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", { children: [step.name, ", you're back in!"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Look at the big screen, then run back into the game! 🏃" })
			]
		})
	});
	if (step.at === "asking") {
		const { kid, question } = step;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "jl-pad jl-pad--asking",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "jl-pad__top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
						mingle ? "📱" : "🔒",
						" ",
						kid.name
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "jl-notme",
						onClick: () => void notMe(kid.id),
						children: "Not you?"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "jl-locks",
					"aria-label": `${kid.right} of ${kid.need} right`,
					children: Array.from({ length: kid.need }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
						className: i < kid.right ? "on" : "",
						children: i < kid.right ? "🔓" : "🔒"
					}, i))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "jl-q",
					children: question ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
						question: {
							id: question.slot,
							parts: question.parts,
							spoken: question.spoken,
							prompt: question.prompt,
							choices: question.choices,
							choiceLabels: question.choiceLabels,
							input: question.input,
							maxLength: question.maxLength
						},
						title: mingle ? "Answer your way back in" : "Answer your way out",
						note: `${kid.right} of ${kid.need} right`,
						spot: mingle ? "Maths Mingle" : "Real-life Four Corners",
						inline: true,
						scribble: false,
						onSubmit,
						onDone
					}, question.slot) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "jl-wait",
						children: "Getting your question…"
					})
				})
			]
		});
	}
	if (step.at === "sure") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "jl-pad jl-pad--sure",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "jl-sure",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", { children: [
				"Are you ",
				step.name,
				"?"
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "jl-sure__row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "jl-yes",
					disabled: busy,
					onClick: () => void goIn(step.id),
					children: busy ? "One moment…" : "Yes, that's me"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "jl-no",
					disabled: busy,
					onClick: () => setStep({ at: "names" }),
					children: "No"
				})]
			})]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "jl-pad",
		children: [
			top,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "jl-ask",
				children: live ? `${mingle ? "Left over" : "Out"}? Tap your name, then get ${g.need} right to get back in.` : view.state === "lobby" ? `Waiting for your teacher to start. This iPad is a ${mingle ? "station" : "jail station"}.` : "The game has finished. Well done!"
			}),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "jl-problem",
				role: "alert",
				children: problem
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "jl-names",
				children: g.roster.map((p) => {
					const inJail = g.inJail.includes(p.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `jl-name ${inJail ? "jl-name--in" : ""}`,
						disabled: !live,
						onClick: () => setStep({
							at: "sure",
							id: p.id,
							name: p.name
						}),
						children: [inJail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🔒 "
						}), p.name]
					}) }, p.id);
				})
			})
		]
	});
}
//#endregion
//#region src/games/classlive/RocketPad.tsx
/**
* A team's station in Rocket Relay (docs/ROCKET-PLAN.md): any iPad that joined the game, set to one team. It shows
* who is running next (the running order is on the big screen too); the runner arrives, taps "I'm here", answers their
* own question(s), then runs back to tag the next runner. Their maths and points are theirs.
*/
var factOf$7 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
var teamKey = (room) => `rocket-team-${room ?? 0}`;
function savedTeam(room) {
	try {
		const v = window.sessionStorage.getItem(teamKey(room));
		return v === null ? null : Number(v);
	} catch {
		return null;
	}
}
function RocketPad({ link, room, view, setView }) {
	const g = view.game;
	const [team, setTeamState] = (0, import_react.useState)(() => savedTeam(room));
	const [step, setStep] = (0, import_react.useState)({ at: "wait" });
	const [problem, setProblem] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [sureSkip, setSureSkip] = (0, import_react.useState)(false);
	const pending = (0, import_react.useRef)(null);
	const boosted = (0, import_react.useRef)(false);
	const live = view.state === "live";
	const t = team !== null ? g.teams[team] : void 0;
	const setTeam = (n) => {
		setTeamState(n);
		try {
			if (n === null) window.sessionStorage.removeItem(teamKey(room));
			else window.sessionStorage.setItem(teamKey(room), String(n));
		} catch {}
	};
	const send = (0, import_react.useCallback)(async (body) => {
		try {
			const out = await link.send({
				room,
				team,
				...body
			});
			const b = out.body;
			if (b.view) setView(b.view);
			return out;
		} catch {
			return {
				status: 0,
				body: { error: "We lost the connection. Try again." }
			};
		}
	}, [
		link,
		room,
		team,
		setView
	]);
	const asking = step.at === "asking" && !step.question ? step.kid.id : null;
	const [again, setAgain] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!asking || !live) return;
		let dead = false;
		send({
			action: "ask",
			as: asking
		}).then((out) => {
			if (dead) return;
			const b = out.body;
			if (out.status === 200 && b.kid && !b.kid.here) setStep({ at: "wait" });
			else if (out.status === 200 && b.question && b.kid) setStep({
				at: "asking",
				kid: b.kid,
				question: b.question
			});
			else window.setTimeout(() => {
				if (!dead) setAgain((n) => n + 1);
			}, 2e3);
		});
		return () => {
			dead = true;
		};
	}, [
		asking,
		live,
		send,
		again
	]);
	(0, import_react.useEffect)(() => {
		if (step.at !== "done") return;
		const id = window.setTimeout(() => setStep({ at: "wait" }), 3500);
		return () => window.clearTimeout(id);
	}, [step]);
	(0, import_react.useEffect)(() => {
		if (view.state !== "live") setStep({ at: "wait" });
	}, [view.state]);
	(0, import_react.useEffect)(() => {
		setSureSkip(false);
	}, [t?.runner?.id]);
	const here = async () => {
		if (!t?.runner) return;
		setBusy(true);
		setProblem("");
		boosted.current = false;
		const out = await send({
			action: "play",
			do: "here",
			as: t.runner.id
		});
		setBusy(false);
		const b = out.body;
		if (out.status !== 200 || !b.kid) {
			setProblem(String(b.error ?? "Try again."));
			return;
		}
		setStep({
			at: "asking",
			kid: b.kid,
			question: b.question ?? null
		});
	};
	const skip = async () => {
		if (!t?.runner) return;
		setSureSkip(false);
		const out = await send({
			action: "play",
			do: "skip",
			as: t.runner.id
		});
		if (out.status !== 200) setProblem(String(out.body.error ?? "Try again."));
	};
	const onSubmit = async (value, ms) => {
		if (step.at !== "asking" || !step.question) throw new Error("Try again.");
		const q = step.question;
		const out = await send({
			action: "answer",
			as: step.kid.id,
			slot: q.slot,
			answer: value,
			ms
		});
		const b = out.body;
		if (out.status !== 200) {
			if (b.reason === "answered" || b.reason === "not_here" || b.reason === "won") pending.current = {
				kid: b.kid,
				runOver: true
			};
			throw new Error(String(b.error ?? "Try again."));
		}
		if ((b.boost ?? 0) > 0) boosted.current = true;
		pending.current = {
			kid: b.kid,
			question: b.question,
			runOver: b.runOver === true,
			boost: b.boost
		};
		return {
			correct: b.right === true,
			fact: factOf$7(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const p = pending.current;
		pending.current = null;
		if (step.at !== "asking") return;
		if (p?.runOver || p?.kid && !p.kid.here) {
			setStep({
				at: "done",
				name: step.kid.name,
				boosted: boosted.current
			});
			return;
		}
		setStep({
			at: "asking",
			kid: p?.kid ?? step.kid,
			question: p?.question ?? null
		});
	};
	if (team === null || !t) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rk-pad",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "rk-pad__top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🚀 Rocket Relay station" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rk-ask",
				children: "Which team is this iPad for? Put it at the far end, opposite that team's line."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rk-teams",
				children: g.teams.map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rk-team",
					style: { background: x.colour },
					onClick: () => setTeam(i),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: x.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [x.size, " runners"] })]
				}, x.name))
			})
		]
	});
	const top = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "rk-pad__top",
		style: { background: t.colour },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
			"🚀 ",
			t.name,
			" team"
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "rk-change",
			onClick: () => setTeam(null),
			children: "Change team"
		})]
	});
	if (step.at === "done") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rk-pad rk-pad--done",
		role: "status",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rk-big",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rk-big__icon",
					"aria-hidden": "true",
					children: step.boosted ? "🚀" : "🏃"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: step.boosted ? `Boost! Run back, ${step.name}!` : `Run back, ${step.name}!` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t.runner ? `Tag ${t.runner.name}. They're next!` : "Tag the next runner!" })
			]
		})]
	});
	if (step.at === "asking") {
		const { kid, question } = step;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rk-pad rk-pad--asking",
			children: [
				top,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rk-dots",
					"aria-label": `${kid.runRight} of ${kid.perRun} right`,
					children: Array.from({ length: kid.perRun }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
						className: i < kid.runRight ? "on" : "",
						children: i < kid.runRight ? "🔥" : "○"
					}, i))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rk-q",
					children: question ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
						question: {
							id: question.slot,
							parts: question.parts,
							spoken: question.spoken,
							prompt: question.prompt,
							choices: question.choices,
							choiceLabels: question.choiceLabels,
							input: question.input,
							maxLength: question.maxLength
						},
						title: kid.secondTry ? `One more try, ${kid.name}!` : `${kid.name}, boost your rocket!`,
						note: kid.perRun > 1 ? `${kid.runRight} of ${kid.perRun} right` : void 0,
						spot: "Rocket Relay",
						inline: true,
						scribble: false,
						onSubmit,
						onDone
					}, question.slot) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rk-wait",
						children: "Getting your question…"
					})
				})
			]
		});
	}
	const won = g.winner !== null ? g.teams[g.winner] : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rk-pad",
		children: [top, !live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rk-ask",
			children: view.state === "lobby" ? "Waiting for your teacher to start the race." : "The race has finished. Well done!"
		}) : won ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rk-big",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rk-big__icon",
				"aria-hidden": "true",
				children: "🌕"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", { children: [won.name, " team reached the Moon!"] })]
		}) : t.runner ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rk-big",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rk-up",
					children: "You're up!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "rk-runner",
					children: t.runner.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rk-here",
					disabled: busy,
					onClick: () => void here(),
					children: busy ? "One moment…" : "🏁 I'm here!"
				}),
				problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rk-problem",
					role: "alert",
					children: problem
				}),
				sureSkip ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rk-skip",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Skip ",
							t.runner.name,
							"?"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void skip(),
							children: "Yes, skip"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSureSkip(false),
							children: "No"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rk-skip-btn",
					onClick: () => setSureSkip(true),
					children: "Not here today?"
				}),
				t.next && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rk-next",
					children: ["Next: ", t.next.name]
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rk-ask",
			children: "Nobody on this team."
		})]
	});
}
//#endregion
//#region src/games/classlive/HearthPad.tsx
/**
* Hearthlight, the pupil's iPad (docs/HEARTH-PLAN.md). The pupil is in a crew of 3 or 4 that shares one hero on the
* big screen. Steering (the Cloudflare room says whose turn it is, shared/classlive/hearthRelay.ts): Hearthlight's own
* phone controller (public/hearthlight/pad.html) fills the screen. Not steering: maths questions one after another
* (a right answer is a spark) and boons for the crew's hero. Never shows anyone else's results.
*/
var factOf$6 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
/** Hearthlight's own page, with the room's address and this iPad's id in the hash (public/hearthlight/config.js). */
function hearthPage(page, relay, id = "") {
	const json = JSON.stringify({
		relay,
		id
	});
	return `./hearthlight/${page}#${btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}
var clockText = (ms) => {
	const s = Math.max(0, Math.ceil(ms / 1e3));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
function HearthPad({ link, room, view, me, setMe, setView, clock }) {
	const mg = me && me.game.kind === "hearth" ? me.game : null;
	const live = view.state === "live";
	const { hl, url } = useEdgeHearth(link, room, live);
	const steering = live && !!hl?.you;
	const [, setFrame] = (0, import_react.useState)(0);
	const [say, setSay] = (0, import_react.useState)(null);
	const sayN = (0, import_react.useRef)(0);
	const toast = (0, import_react.useCallback)((text, good) => setSay({
		n: ++sayN.current,
		text,
		good
	}), []);
	const tNow = () => view.startedAt === null ? 0 : clock() - view.startedAt;
	const asking = (0, import_react.useRef)(false);
	const pendingMe = (0, import_react.useRef)(null);
	const [askAgain, setAskAgain] = (0, import_react.useState)(0);
	const wantQuestion = live && !!mg && !steering;
	const asked = useLiveQuestion({
		toast,
		live,
		wanted: () => wantQuestion,
		goneLine: () => steering ? "🎮 Your turn to steer!" : void 0
	});
	const question = asked.question;
	(0, import_react.useEffect)(() => {
		if (!wantQuestion || question || asking.current || room === null) return;
		asking.current = true;
		let got = false;
		const go = async () => {
			const out = await link.send({
				action: "ask",
				room
			});
			const b = out.body;
			if (out.status === 200 && b.question) {
				got = true;
				asked.start(b.question);
			}
		};
		go().catch(() => void 0).finally(() => {
			window.setTimeout(() => {
				asking.current = false;
				if (!got) setAskAgain((n) => n + 1);
			}, got ? 300 : 2e3);
		});
	}, [
		wantQuestion,
		question,
		room,
		link,
		askAgain,
		asked
	]);
	const onSubmit = async (value, ms) => {
		const q = question;
		asked.marking(true);
		let out;
		try {
			out = await link.send({
				action: "answer",
				room,
				slot: q.slot,
				answer: value,
				ms
			});
		} catch {
			asked.marking(false);
			throw new Error("We lost the connection. Try again.");
		}
		const b = out.body;
		if (out.status !== 200) throw asked.refused(out.status, b.reason, b.error);
		pendingMe.current = {
			me: b.me,
			view: b.view
		};
		return {
			correct: b.right === true,
			fact: factOf$6(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const was = mg?.sparks ?? 0;
		const next = pendingMe.current;
		pendingMe.current = null;
		if (next?.me) setMe(next.me);
		if (next?.view) setView(() => next.view);
		const now = next?.me?.game.kind === "hearth" ? next.me.game : null;
		if (now && now.sparks > was) toast(`✨ A spark! You have ${now.sparks}.`, true);
		else if (now && now.sparks >= 6) toast("✨ Your sparks are full. Send your hero a boon!", true);
		asked.close();
	};
	const send = async (kind) => {
		if (room === null) return;
		const out = await link.send({
			action: "play",
			room,
			boon: kind
		}).catch(() => null);
		const b = out?.body;
		if (b?.me) setMe(b.me);
		if (b?.view) setView(() => b.view);
		if (out?.status === 200) toast(`${BOON_WORDS[kind].emoji} ${BOON_WORDS[kind].name} sent to your hero!`, true);
		else if (b?.error) toast(b.error);
	};
	(0, import_react.useEffect)(() => {
		if (!live) return;
		const id = window.setInterval(() => setFrame((x) => (x + 1) % 1e6), 500);
		return () => window.clearInterval(id);
	}, [live]);
	const told = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		if (!live || !mg) return;
		const key = `crew:${mg.crew}`;
		if (told.current === key) return;
		told.current = key;
		const w = CREW_WORDS[mg.crew];
		if (w) toast(`${w.emoji} You're in ${w.name}!`, true);
	}, [
		live,
		mg,
		toast
	]);
	const toastBox = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-fb fc-fb",
		"aria-live": "polite",
		children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-s-card__text",
				children: say.text
			})
		}, say.n)
	});
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center hl-pad-lobby",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You're in! Look at the big screen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hl-pad-lamp",
				"aria-hidden": "true",
				children: "🏮"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "You'll be in a crew that shares one hero. Take turns to steer. When you're not steering, answer questions for sparks and send your hero help!"
			})
		]
	});
	if (!mg) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			children: "Getting ready…"
		})
	});
	const crew = CREW_WORDS[mg.crew] ?? {
		name: `Crew ${mg.crew + 1}`,
		emoji: "🏮"
	};
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "cl-c-title",
				children: [
					"Well played, ",
					crew.name,
					"!"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "fc-pad-stats",
				children: [
					[
						"🧮",
						mg.right,
						"right answers"
					],
					[
						"✨",
						mg.boons,
						mg.boons === 1 ? "boon for your hero" : "boons for your hero"
					],
					[
						"🔥",
						mg.bestStreak,
						"in a row, your best"
					]
				].filter(([, n]) => n > 0).map(([e, n, w]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: e
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: n }),
					" ",
					w
				] }, w))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-look",
				children: "Look at the big screen!"
			})
		]
	});
	const left = hl && hl.until ? hl.until - Date.now() : 0;
	if (steering && url) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hl-steer",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "hl-steer__top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
				crew.emoji,
				" ",
				crew.name,
				": you're steering!"
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: left < 2e4 ? "is-low" : "",
				role: "timer",
				children: clockText(left)
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
			className: "hl-steer__pad",
			title: "Hearthlight controller",
			src: hearthPage("pad.html", `${url}&role=pad`, me?.player ?? ""),
			allow: "autoplay; fullscreen"
		}, `${room}:steer`)]
	});
	const t = tNow();
	const cool = Math.max(0, Math.ceil((mg.coolUntil - t) / 1e3));
	const status = !hl ? "Finding your crew…" : !hl.driver ? "Your hero is waiting for someone to steer." : `A crewmate is steering. Swap in ${clockText(left)}.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fc-pad hl-pad",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "fc-pad__top hl-pad__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
					crew.emoji,
					" ",
					crew.name
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [mg.crewmates.length, " in your crew"] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "hl-pad__status",
				role: "status",
				children: status
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hl-sparks",
				"aria-label": `${mg.sparks} sparks`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "✨ Sparks" }), Array.from({ length: 6 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < mg.sparks ? "on" : "" }, i))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hl-boons",
				role: "group",
				"aria-label": "Boons for your hero",
				children: BOONS.map((k) => {
					const w = BOON_WORDS[k];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "hl-boon",
						disabled: cool > 0 || mg.sparks < w.cost,
						onClick: () => void send(k),
						title: w.how,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hl-boon__emoji",
								"aria-hidden": "true",
								children: w.emoji
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: w.name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [w.cost, " ✨"] })
						]
					}, k);
				})
			}),
			cool > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "hl-pad__note",
				children: [
					"You can send again in ",
					cool,
					"s."
				]
			}),
			question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-q hl-q",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
					question: {
						id: question.slot,
						parts: question.parts,
						spoken: question.spoken,
						prompt: question.prompt,
						choices: question.choices,
						choiceLabels: question.choiceLabels,
						input: question.input,
						maxLength: question.maxLength
					},
					title: "Earn a spark",
					note: "Each right answer is a spark for your hero.",
					spot: "Hearthlight",
					inline: true,
					scribble: false,
					onSubmit,
					onDone
				}, question.slot)
			}),
			toastBox
		]
	});
}
//#endregion
//#region src/games/classlive/HeadsUpPad.tsx
/**
* A pupil's device in Heads Up Numbers (docs/HEADSUP-PLAN.md). Everyone joins on their own device. Once the teacher has
* made the teams, each team's first holder keeps theirs: it is the team's device, the only one with numbers on it.
* Everyone else's says "Put your device down" and whose turn it is in their team.
*
* On the team's device: the holder's number, huge, and the clues to say (it faces the team: the holder has it on their
* forehead or chest). A teammate taps Got it or Pass, and that's the turn: "Time to swap! Pass to Leo" with a 10 second
* countdown, then Leo's name and number come up by themselves.
*/
function TeamList$1({ t, me }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "hu-pad-team",
		"aria-label": `${t.name} team`,
		children: t.order.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: `${p.id === t.holder?.id ? "hu-pad-team--on" : ""} ${p.id === me ? "hu-pad-team--me" : ""}`,
			children: [
				p.id === t.device?.id ? "📱 " : "",
				p.name,
				p.id === me ? " (you)" : ""
			]
		}, p.id))
	});
}
function Scores({ g, mine }) {
	const top = Math.max(0, ...g.teams.map((x) => x.score));
	const ties = g.teams.filter((x) => x.score === top).length;
	const order = g.teams.map((_, i) => i).sort((a, b) => g.teams[b].score - g.teams[a].score);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-big hu-scores",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "hu-scores__head",
			children: top > 0 && ties === 1 ? `🏆 ${g.teams[order[0]].name} team wins!` : "🤔 What a game!"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: order.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			style: { borderColor: g.teams[i].colour },
			className: i === mine ? "hu-scores--me" : "",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [g.teams[i].name, i === mine ? " (your team)" : ""] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				g.teams[i].score,
				" ",
				g.teams[i].score === 1 ? "number" : "numbers"
			] })]
		}, i)) })]
	});
}
function HeadsUpPad({ link, room, view, setView, clock, me }) {
	const g = view.game;
	const team = g.teams.findIndex((x) => x.order.some((p) => p.id === me));
	const t = team >= 0 ? g.teams[team] : void 0;
	const isDevice = !!t && !!me && t.device?.id === me;
	const [kid, setKid] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [sureSkip, setSureSkip] = (0, import_react.useState)(false);
	const [flash, setFlash] = (0, import_react.useState)(null);
	const [now, setNow] = (0, import_react.useState)(() => clock());
	const live = view.state === "live";
	(0, import_react.useEffect)(() => {
		const id = window.setInterval(() => setNow(clock()), 200);
		return () => window.clearInterval(id);
	}, [clock]);
	const st = view.startedAt === null ? 0 : Math.max(0, now - view.startedAt);
	const send = (0, import_react.useCallback)(async (body) => {
		try {
			const out = await link.send({
				room,
				team,
				...body
			});
			const b = out.body;
			if (b.view) setView(b.view);
			if (out.status === 200 && b.kid) setKid(b.kid);
			return out;
		} catch {
			return {
				status: 0,
				body: { error: "We lost the connection. Try again." }
			};
		}
	}, [
		link,
		room,
		team,
		setView
	]);
	const holder = t?.holder ?? null;
	const holding = !!t?.holding;
	const swapping = !!t && !t.holding && t.swapEnd !== null;
	const swapDone = swapping && st >= t.swapEnd;
	const card = holding && kid?.holding && kid.id === holder?.id && kid.card?.n === t?.cards ? kid.card : null;
	const want = isDevice && live && holder && (holding && !card || swapDone) ? holder.id : null;
	const [again, setAgain] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!want || busy) return;
		let dead = false;
		const id = window.setTimeout(() => {
			send({
				action: "ask",
				as: want
			}).then(() => {
				if (!dead) setAgain((n) => n + 1);
			});
		}, again === 0 ? 150 : 2e3);
		return () => {
			dead = true;
			window.clearTimeout(id);
		};
	}, [
		want,
		busy,
		send,
		again
	]);
	const [hello, setHello] = (0, import_react.useState)(null);
	const lastHolder = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const id = holding ? holder?.id ?? null : null;
		if (id && id !== lastHolder.current && holder) {
			setHello(holder.name);
			const tm = window.setTimeout(() => setHello(null), 1600);
			lastHolder.current = id;
			return () => window.clearTimeout(tm);
		}
		if (!holding) lastHolder.current = null;
	}, [holding, holder]);
	(0, import_react.useEffect)(() => {
		setSureSkip(false);
		setProblem("");
	}, [holder?.id]);
	(0, import_react.useEffect)(() => {
		if (!flash) return;
		const id = window.setTimeout(() => setFlash(null), 900);
		return () => window.clearTimeout(id);
	}, [flash]);
	const skip = async (id) => {
		setSureSkip(false);
		const out = await send({
			action: "play",
			do: "skip",
			as: id
		});
		if (out.status !== 200) setProblem(String(out.body.error ?? "Try again."));
	};
	const tap = async (got) => {
		if (!card || !holder || busy) return;
		setBusy(true);
		setFlash({
			got,
			at: Date.now()
		});
		setKid((k) => k ? {
			...k,
			card: null
		} : k);
		const out = await send({
			action: "play",
			do: got ? "got" : "pass",
			as: holder.id,
			card: card.n
		});
		setBusy(false);
		if (out.status !== 200 && out.status !== 409) setProblem(String(out.body.error ?? "Try again."));
	};
	if (!t) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-pad",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "hu-pad__top",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🤔 Heads Up Numbers" })
		}), view.state === "over" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scores, {
			g,
			mine: -1
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hu-big",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hu-up",
					children: "You're in!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "hu-name hu-name--mid",
					children: "Waiting for the teams…"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hu-tip",
					children: "Your teacher will make the teams. Keep your device for now."
				})
			]
		})]
	});
	const top = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "hu-pad__top",
		style: { background: t.colour },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
			"🤔 ",
			t.name,
			" team · ",
			t.score,
			" ",
			t.score === 1 ? "number" : "numbers"
		] })
	});
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-pad",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scores, {
			g,
			mine: team
		})]
	});
	if (!isDevice) {
		const nextUp = swapping ? holder : t.passTo;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hu-pad",
			children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hu-big hu-down",
				style: { ["--c"]: t.colour },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hu-down__icon",
						"aria-hidden": "true",
						children: "📵"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "hu-name hu-name--mid",
						children: "Put your device down"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "hu-up",
						children: [
							"You're in ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
								style: { color: t.colour },
								children: ["Team ", t.name]
							}),
							", waiting for your turn."
						]
					}),
					t.device && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "hu-tip",
						children: [
							"📱 Your team plays on ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: t.device.name }),
							"'s device."
						]
					}),
					live && nextUp?.id === me && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hu-you-next",
						children: "⭐ You're next! Get ready to hold it."
					}),
					live && holding && holder?.id === me && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hu-you-next",
						children: "🤳 It's your turn! Hold your team's device up."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamList$1, {
						t,
						me
					})
				]
			})]
		});
	}
	if (!live) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-pad",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hu-big",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "hu-up",
					children: [
						"You go first in Team ",
						t.name,
						"!"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "hu-name hu-name--mid",
					children: "📱 Keep this device"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hu-tip",
					children: "It's your team's only device. Everyone else in your team puts theirs away."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamList$1, {
					t,
					me
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hu-wait",
					children: "Waiting for your teacher to press Start…"
				})
			]
		})]
	});
	if (swapping && holder) {
		const left = Math.min(SWAP_MS / 1e3, Math.max(0, Math.ceil((t.swapEnd - st) / 1e3)));
		const k = Math.max(0, Math.min(1, (t.swapEnd - st) / SWAP_MS));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hu-pad hu-pad--swap",
			children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hu-big hu-swap",
				children: [
					t.last && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hu-last",
						children: t.last.got ? `✅ ${t.last.name} got it!` : `⏭ ${t.last.name} passed.`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hu-swap__word",
						children: "Time to swap!"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hu-up",
						children: "Pass to"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "hu-name hu-swap__name",
						children: holder.name
					}, holder.id),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hu-ring",
						style: { ["--k"]: k },
						"aria-label": `${left} seconds to pass it over`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: swapDone ? "…" : left }, left)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hu-tip",
						children: "Hold it on your forehead or chest, screen facing your team. No peeking!"
					}),
					problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hu-problem",
						role: "alert",
						children: problem
					}),
					t.order.length > 2 && (sureSkip ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hu-skip",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Skip ",
								holder.name,
								"?"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void skip(holder.id),
								children: "Yes, skip"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSureSkip(false),
								children: "No"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "hu-skip-btn",
						onClick: () => setSureSkip(true),
						children: [holder.name, " not here?"]
					}))
				]
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-pad hu-pad--card",
		children: [
			top,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `hu-card ${card && (card.ladder || card.clues.length > 0) ? "" : "hu-card--solo"}`,
				"aria-live": "polite",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hu-card__main",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "hu-holder",
							children: [
								"🤳 ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: holder?.name ?? "Holder" }),
								" is guessing"
							]
						}),
						card ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "hu-number",
							children: card.number
						}, card.n) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "hu-number hu-number--wait",
							children: "…"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hu-taps",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "hu-pass",
								disabled: !card || busy,
								onClick: () => void tap(false),
								children: "⏭ Pass"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "hu-got",
								disabled: !card || busy,
								onClick: () => void tap(true),
								children: "✅ Got it!"
							})]
						}),
						problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "hu-problem",
							role: "alert",
							children: problem
						})
					]
				}), card && (card.ladder || card.clues.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
					className: "hu-clues",
					"aria-label": "Clues to say",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "hu-clues__head",
							children: "Clues to say"
						}),
						card.ladder && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "hu-clue hu-clue--own",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⭐"
							}), card.ladder]
						}),
						card.clues.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "hu-clue",
							children: c
						}, c))
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hu-see",
					children: "Clues are on the big screen."
				}))]
			}),
			hello && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hu-hello",
				style: { ["--c"]: t.colour },
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Your turn" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: hello })]
			}),
			flash && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `hu-flash ${flash.got ? "hu-flash--got" : ""}`,
				"aria-hidden": "true",
				children: flash.got ? "✅ Got it!" : "⏭ Pass"
			}, flash.at)
		]
	});
}
//#endregion
//#region src/games/classlive/art/hunt-map.svg
var import_jsQR = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module, this$1) => {
	(function webpackUniversalModuleDefinition(root, factory) {
		if (typeof exports === "object" && typeof module === "object") module.exports = factory();
		else if (typeof define === "function" && define.amd) define([], factory);
		else if (typeof exports === "object") exports["jsQR"] = factory();
		else root["jsQR"] = factory();
	})(typeof self !== "undefined" ? self : this$1, function() {
		return (function(modules) {
			var installedModules = {};
			function __webpack_require__(moduleId) {
				if (installedModules[moduleId]) return installedModules[moduleId].exports;
				var module = installedModules[moduleId] = {
					i: moduleId,
					l: false,
					exports: {}
				};
				modules[moduleId].call(module.exports, module, module.exports, __webpack_require__);
				module.l = true;
				return module.exports;
			}
			__webpack_require__.m = modules;
			__webpack_require__.c = installedModules;
			__webpack_require__.d = function(exports, name, getter) {
				if (!__webpack_require__.o(exports, name)) Object.defineProperty(exports, name, {
					configurable: false,
					enumerable: true,
					get: getter
				});
			};
			__webpack_require__.n = function(module) {
				var getter = module && module.__esModule ? function getDefault() {
					return module["default"];
				} : function getModuleExports() {
					return module;
				};
				__webpack_require__.d(getter, "a", getter);
				return getter;
			};
			__webpack_require__.o = function(object, property) {
				return Object.prototype.hasOwnProperty.call(object, property);
			};
			__webpack_require__.p = "";
			return __webpack_require__(__webpack_require__.s = 3);
		})([
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				exports.BitMatrix = function() {
					function BitMatrix(data, width) {
						this.width = width;
						this.height = data.length / width;
						this.data = data;
					}
					BitMatrix.createEmpty = function(width, height) {
						return new BitMatrix(new Uint8ClampedArray(width * height), width);
					};
					BitMatrix.prototype.get = function(x, y) {
						if (x < 0 || x >= this.width || y < 0 || y >= this.height) return false;
						return !!this.data[y * this.width + x];
					};
					BitMatrix.prototype.set = function(x, y, v) {
						this.data[y * this.width + x] = v ? 1 : 0;
					};
					BitMatrix.prototype.setRegion = function(left, top, width, height, v) {
						for (var y = top; y < top + height; y++) for (var x = left; x < left + width; x++) this.set(x, y, !!v);
					};
					return BitMatrix;
				}();
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				var GenericGFPoly_1 = __webpack_require__(2);
				function addOrSubtractGF(a, b) {
					return a ^ b;
				}
				exports.addOrSubtractGF = addOrSubtractGF;
				exports.default = function() {
					function GenericGF(primitive, size, genBase) {
						this.primitive = primitive;
						this.size = size;
						this.generatorBase = genBase;
						this.expTable = new Array(this.size);
						this.logTable = new Array(this.size);
						var x = 1;
						for (var i = 0; i < this.size; i++) {
							this.expTable[i] = x;
							x = x * 2;
							if (x >= this.size) x = (x ^ this.primitive) & this.size - 1;
						}
						for (var i = 0; i < this.size - 1; i++) this.logTable[this.expTable[i]] = i;
						this.zero = new GenericGFPoly_1.default(this, Uint8ClampedArray.from([0]));
						this.one = new GenericGFPoly_1.default(this, Uint8ClampedArray.from([1]));
					}
					GenericGF.prototype.multiply = function(a, b) {
						if (a === 0 || b === 0) return 0;
						return this.expTable[(this.logTable[a] + this.logTable[b]) % (this.size - 1)];
					};
					GenericGF.prototype.inverse = function(a) {
						if (a === 0) throw new Error("Can't invert 0");
						return this.expTable[this.size - this.logTable[a] - 1];
					};
					GenericGF.prototype.buildMonomial = function(degree, coefficient) {
						if (degree < 0) throw new Error("Invalid monomial degree less than 0");
						if (coefficient === 0) return this.zero;
						var coefficients = new Uint8ClampedArray(degree + 1);
						coefficients[0] = coefficient;
						return new GenericGFPoly_1.default(this, coefficients);
					};
					GenericGF.prototype.log = function(a) {
						if (a === 0) throw new Error("Can't take log(0)");
						return this.logTable[a];
					};
					GenericGF.prototype.exp = function(a) {
						return this.expTable[a];
					};
					return GenericGF;
				}();
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				var GenericGF_1 = __webpack_require__(1);
				exports.default = function() {
					function GenericGFPoly(field, coefficients) {
						if (coefficients.length === 0) throw new Error("No coefficients.");
						this.field = field;
						var coefficientsLength = coefficients.length;
						if (coefficientsLength > 1 && coefficients[0] === 0) {
							var firstNonZero = 1;
							while (firstNonZero < coefficientsLength && coefficients[firstNonZero] === 0) firstNonZero++;
							if (firstNonZero === coefficientsLength) this.coefficients = field.zero.coefficients;
							else {
								this.coefficients = new Uint8ClampedArray(coefficientsLength - firstNonZero);
								for (var i = 0; i < this.coefficients.length; i++) this.coefficients[i] = coefficients[firstNonZero + i];
							}
						} else this.coefficients = coefficients;
					}
					GenericGFPoly.prototype.degree = function() {
						return this.coefficients.length - 1;
					};
					GenericGFPoly.prototype.isZero = function() {
						return this.coefficients[0] === 0;
					};
					GenericGFPoly.prototype.getCoefficient = function(degree) {
						return this.coefficients[this.coefficients.length - 1 - degree];
					};
					GenericGFPoly.prototype.addOrSubtract = function(other) {
						var _a;
						if (this.isZero()) return other;
						if (other.isZero()) return this;
						var smallerCoefficients = this.coefficients;
						var largerCoefficients = other.coefficients;
						if (smallerCoefficients.length > largerCoefficients.length) _a = [largerCoefficients, smallerCoefficients], smallerCoefficients = _a[0], largerCoefficients = _a[1];
						var sumDiff = new Uint8ClampedArray(largerCoefficients.length);
						var lengthDiff = largerCoefficients.length - smallerCoefficients.length;
						for (var i = 0; i < lengthDiff; i++) sumDiff[i] = largerCoefficients[i];
						for (var i = lengthDiff; i < largerCoefficients.length; i++) sumDiff[i] = GenericGF_1.addOrSubtractGF(smallerCoefficients[i - lengthDiff], largerCoefficients[i]);
						return new GenericGFPoly(this.field, sumDiff);
					};
					GenericGFPoly.prototype.multiply = function(scalar) {
						if (scalar === 0) return this.field.zero;
						if (scalar === 1) return this;
						var size = this.coefficients.length;
						var product = new Uint8ClampedArray(size);
						for (var i = 0; i < size; i++) product[i] = this.field.multiply(this.coefficients[i], scalar);
						return new GenericGFPoly(this.field, product);
					};
					GenericGFPoly.prototype.multiplyPoly = function(other) {
						if (this.isZero() || other.isZero()) return this.field.zero;
						var aCoefficients = this.coefficients;
						var aLength = aCoefficients.length;
						var bCoefficients = other.coefficients;
						var bLength = bCoefficients.length;
						var product = new Uint8ClampedArray(aLength + bLength - 1);
						for (var i = 0; i < aLength; i++) {
							var aCoeff = aCoefficients[i];
							for (var j = 0; j < bLength; j++) product[i + j] = GenericGF_1.addOrSubtractGF(product[i + j], this.field.multiply(aCoeff, bCoefficients[j]));
						}
						return new GenericGFPoly(this.field, product);
					};
					GenericGFPoly.prototype.multiplyByMonomial = function(degree, coefficient) {
						if (degree < 0) throw new Error("Invalid degree less than 0");
						if (coefficient === 0) return this.field.zero;
						var size = this.coefficients.length;
						var product = new Uint8ClampedArray(size + degree);
						for (var i = 0; i < size; i++) product[i] = this.field.multiply(this.coefficients[i], coefficient);
						return new GenericGFPoly(this.field, product);
					};
					GenericGFPoly.prototype.evaluateAt = function(a) {
						var result = 0;
						if (a === 0) return this.getCoefficient(0);
						var size = this.coefficients.length;
						if (a === 1) {
							this.coefficients.forEach(function(coefficient) {
								result = GenericGF_1.addOrSubtractGF(result, coefficient);
							});
							return result;
						}
						result = this.coefficients[0];
						for (var i = 1; i < size; i++) result = GenericGF_1.addOrSubtractGF(this.field.multiply(a, result), this.coefficients[i]);
						return result;
					};
					return GenericGFPoly;
				}();
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				var binarizer_1 = __webpack_require__(4);
				var decoder_1 = __webpack_require__(5);
				var extractor_1 = __webpack_require__(11);
				var locator_1 = __webpack_require__(12);
				function scan(matrix) {
					var locations = locator_1.locate(matrix);
					if (!locations) return null;
					for (var _i = 0, locations_1 = locations; _i < locations_1.length; _i++) {
						var location_1 = locations_1[_i];
						var extracted = extractor_1.extract(matrix, location_1);
						var decoded = decoder_1.decode(extracted.matrix);
						if (decoded) return {
							binaryData: decoded.bytes,
							data: decoded.text,
							chunks: decoded.chunks,
							version: decoded.version,
							location: {
								topRightCorner: extracted.mappingFunction(location_1.dimension, 0),
								topLeftCorner: extracted.mappingFunction(0, 0),
								bottomRightCorner: extracted.mappingFunction(location_1.dimension, location_1.dimension),
								bottomLeftCorner: extracted.mappingFunction(0, location_1.dimension),
								topRightFinderPattern: location_1.topRight,
								topLeftFinderPattern: location_1.topLeft,
								bottomLeftFinderPattern: location_1.bottomLeft,
								bottomRightAlignmentPattern: location_1.alignmentPattern
							}
						};
					}
					return null;
				}
				var defaultOptions = { inversionAttempts: "attemptBoth" };
				function jsQR(data, width, height, providedOptions) {
					if (providedOptions === void 0) providedOptions = {};
					var options = defaultOptions;
					Object.keys(options || {}).forEach(function(opt) {
						options[opt] = providedOptions[opt] || options[opt];
					});
					var shouldInvert = options.inversionAttempts === "attemptBoth" || options.inversionAttempts === "invertFirst";
					var tryInvertedFirst = options.inversionAttempts === "onlyInvert" || options.inversionAttempts === "invertFirst";
					var _a = binarizer_1.binarize(data, width, height, shouldInvert), binarized = _a.binarized, inverted = _a.inverted;
					var result = scan(tryInvertedFirst ? inverted : binarized);
					if (!result && (options.inversionAttempts === "attemptBoth" || options.inversionAttempts === "invertFirst")) result = scan(tryInvertedFirst ? binarized : inverted);
					return result;
				}
				jsQR.default = jsQR;
				exports.default = jsQR;
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				var BitMatrix_1 = __webpack_require__(0);
				var REGION_SIZE = 8;
				var MIN_DYNAMIC_RANGE = 24;
				function numBetween(value, min, max) {
					return value < min ? min : value > max ? max : value;
				}
				var Matrix = function() {
					function Matrix(width, height) {
						this.width = width;
						this.data = new Uint8ClampedArray(width * height);
					}
					Matrix.prototype.get = function(x, y) {
						return this.data[y * this.width + x];
					};
					Matrix.prototype.set = function(x, y, value) {
						this.data[y * this.width + x] = value;
					};
					return Matrix;
				}();
				function binarize(data, width, height, returnInverted) {
					if (data.length !== width * height * 4) throw new Error("Malformed data passed to binarizer.");
					var greyscalePixels = new Matrix(width, height);
					for (var x = 0; x < width; x++) for (var y = 0; y < height; y++) {
						var r = data[(y * width + x) * 4 + 0];
						var g = data[(y * width + x) * 4 + 1];
						var b = data[(y * width + x) * 4 + 2];
						greyscalePixels.set(x, y, .2126 * r + .7152 * g + .0722 * b);
					}
					var horizontalRegionCount = Math.ceil(width / REGION_SIZE);
					var verticalRegionCount = Math.ceil(height / REGION_SIZE);
					var blackPoints = new Matrix(horizontalRegionCount, verticalRegionCount);
					for (var verticalRegion = 0; verticalRegion < verticalRegionCount; verticalRegion++) for (var hortizontalRegion = 0; hortizontalRegion < horizontalRegionCount; hortizontalRegion++) {
						var sum = 0;
						var min = Infinity;
						var max = 0;
						for (var y = 0; y < REGION_SIZE; y++) for (var x = 0; x < REGION_SIZE; x++) {
							var pixelLumosity = greyscalePixels.get(hortizontalRegion * REGION_SIZE + x, verticalRegion * REGION_SIZE + y);
							sum += pixelLumosity;
							min = Math.min(min, pixelLumosity);
							max = Math.max(max, pixelLumosity);
						}
						var average = sum / Math.pow(REGION_SIZE, 2);
						if (max - min <= MIN_DYNAMIC_RANGE) {
							average = min / 2;
							if (verticalRegion > 0 && hortizontalRegion > 0) {
								var averageNeighborBlackPoint = (blackPoints.get(hortizontalRegion, verticalRegion - 1) + 2 * blackPoints.get(hortizontalRegion - 1, verticalRegion) + blackPoints.get(hortizontalRegion - 1, verticalRegion - 1)) / 4;
								if (min < averageNeighborBlackPoint) average = averageNeighborBlackPoint;
							}
						}
						blackPoints.set(hortizontalRegion, verticalRegion, average);
					}
					var binarized = BitMatrix_1.BitMatrix.createEmpty(width, height);
					var inverted = null;
					if (returnInverted) inverted = BitMatrix_1.BitMatrix.createEmpty(width, height);
					for (var verticalRegion = 0; verticalRegion < verticalRegionCount; verticalRegion++) for (var hortizontalRegion = 0; hortizontalRegion < horizontalRegionCount; hortizontalRegion++) {
						var left = numBetween(hortizontalRegion, 2, horizontalRegionCount - 3);
						var top_1 = numBetween(verticalRegion, 2, verticalRegionCount - 3);
						var sum = 0;
						for (var xRegion = -2; xRegion <= 2; xRegion++) for (var yRegion = -2; yRegion <= 2; yRegion++) sum += blackPoints.get(left + xRegion, top_1 + yRegion);
						var threshold = sum / 25;
						for (var xRegion = 0; xRegion < REGION_SIZE; xRegion++) for (var yRegion = 0; yRegion < REGION_SIZE; yRegion++) {
							var x = hortizontalRegion * REGION_SIZE + xRegion;
							var y = verticalRegion * REGION_SIZE + yRegion;
							var lum = greyscalePixels.get(x, y);
							binarized.set(x, y, lum <= threshold);
							if (returnInverted) inverted.set(x, y, !(lum <= threshold));
						}
					}
					if (returnInverted) return {
						binarized,
						inverted
					};
					return { binarized };
				}
				exports.binarize = binarize;
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				var BitMatrix_1 = __webpack_require__(0);
				var decodeData_1 = __webpack_require__(6);
				var reedsolomon_1 = __webpack_require__(9);
				var version_1 = __webpack_require__(10);
				function numBitsDiffering(x, y) {
					var z = x ^ y;
					var bitCount = 0;
					while (z) {
						bitCount++;
						z &= z - 1;
					}
					return bitCount;
				}
				function pushBit(bit, byte) {
					return byte << 1 | bit;
				}
				var FORMAT_INFO_TABLE = [
					{
						bits: 21522,
						formatInfo: {
							errorCorrectionLevel: 1,
							dataMask: 0
						}
					},
					{
						bits: 20773,
						formatInfo: {
							errorCorrectionLevel: 1,
							dataMask: 1
						}
					},
					{
						bits: 24188,
						formatInfo: {
							errorCorrectionLevel: 1,
							dataMask: 2
						}
					},
					{
						bits: 23371,
						formatInfo: {
							errorCorrectionLevel: 1,
							dataMask: 3
						}
					},
					{
						bits: 17913,
						formatInfo: {
							errorCorrectionLevel: 1,
							dataMask: 4
						}
					},
					{
						bits: 16590,
						formatInfo: {
							errorCorrectionLevel: 1,
							dataMask: 5
						}
					},
					{
						bits: 20375,
						formatInfo: {
							errorCorrectionLevel: 1,
							dataMask: 6
						}
					},
					{
						bits: 19104,
						formatInfo: {
							errorCorrectionLevel: 1,
							dataMask: 7
						}
					},
					{
						bits: 30660,
						formatInfo: {
							errorCorrectionLevel: 0,
							dataMask: 0
						}
					},
					{
						bits: 29427,
						formatInfo: {
							errorCorrectionLevel: 0,
							dataMask: 1
						}
					},
					{
						bits: 32170,
						formatInfo: {
							errorCorrectionLevel: 0,
							dataMask: 2
						}
					},
					{
						bits: 30877,
						formatInfo: {
							errorCorrectionLevel: 0,
							dataMask: 3
						}
					},
					{
						bits: 26159,
						formatInfo: {
							errorCorrectionLevel: 0,
							dataMask: 4
						}
					},
					{
						bits: 25368,
						formatInfo: {
							errorCorrectionLevel: 0,
							dataMask: 5
						}
					},
					{
						bits: 27713,
						formatInfo: {
							errorCorrectionLevel: 0,
							dataMask: 6
						}
					},
					{
						bits: 26998,
						formatInfo: {
							errorCorrectionLevel: 0,
							dataMask: 7
						}
					},
					{
						bits: 5769,
						formatInfo: {
							errorCorrectionLevel: 3,
							dataMask: 0
						}
					},
					{
						bits: 5054,
						formatInfo: {
							errorCorrectionLevel: 3,
							dataMask: 1
						}
					},
					{
						bits: 7399,
						formatInfo: {
							errorCorrectionLevel: 3,
							dataMask: 2
						}
					},
					{
						bits: 6608,
						formatInfo: {
							errorCorrectionLevel: 3,
							dataMask: 3
						}
					},
					{
						bits: 1890,
						formatInfo: {
							errorCorrectionLevel: 3,
							dataMask: 4
						}
					},
					{
						bits: 597,
						formatInfo: {
							errorCorrectionLevel: 3,
							dataMask: 5
						}
					},
					{
						bits: 3340,
						formatInfo: {
							errorCorrectionLevel: 3,
							dataMask: 6
						}
					},
					{
						bits: 2107,
						formatInfo: {
							errorCorrectionLevel: 3,
							dataMask: 7
						}
					},
					{
						bits: 13663,
						formatInfo: {
							errorCorrectionLevel: 2,
							dataMask: 0
						}
					},
					{
						bits: 12392,
						formatInfo: {
							errorCorrectionLevel: 2,
							dataMask: 1
						}
					},
					{
						bits: 16177,
						formatInfo: {
							errorCorrectionLevel: 2,
							dataMask: 2
						}
					},
					{
						bits: 14854,
						formatInfo: {
							errorCorrectionLevel: 2,
							dataMask: 3
						}
					},
					{
						bits: 9396,
						formatInfo: {
							errorCorrectionLevel: 2,
							dataMask: 4
						}
					},
					{
						bits: 8579,
						formatInfo: {
							errorCorrectionLevel: 2,
							dataMask: 5
						}
					},
					{
						bits: 11994,
						formatInfo: {
							errorCorrectionLevel: 2,
							dataMask: 6
						}
					},
					{
						bits: 11245,
						formatInfo: {
							errorCorrectionLevel: 2,
							dataMask: 7
						}
					}
				];
				var DATA_MASKS = [
					function(p) {
						return (p.y + p.x) % 2 === 0;
					},
					function(p) {
						return p.y % 2 === 0;
					},
					function(p) {
						return p.x % 3 === 0;
					},
					function(p) {
						return (p.y + p.x) % 3 === 0;
					},
					function(p) {
						return (Math.floor(p.y / 2) + Math.floor(p.x / 3)) % 2 === 0;
					},
					function(p) {
						return p.x * p.y % 2 + p.x * p.y % 3 === 0;
					},
					function(p) {
						return (p.y * p.x % 2 + p.y * p.x % 3) % 2 === 0;
					},
					function(p) {
						return ((p.y + p.x) % 2 + p.y * p.x % 3) % 2 === 0;
					}
				];
				function buildFunctionPatternMask(version) {
					var dimension = 17 + 4 * version.versionNumber;
					var matrix = BitMatrix_1.BitMatrix.createEmpty(dimension, dimension);
					matrix.setRegion(0, 0, 9, 9, true);
					matrix.setRegion(dimension - 8, 0, 8, 9, true);
					matrix.setRegion(0, dimension - 8, 9, 8, true);
					for (var _i = 0, _a = version.alignmentPatternCenters; _i < _a.length; _i++) {
						var x = _a[_i];
						for (var _b = 0, _c = version.alignmentPatternCenters; _b < _c.length; _b++) {
							var y = _c[_b];
							if (!(x === 6 && y === 6 || x === 6 && y === dimension - 7 || x === dimension - 7 && y === 6)) matrix.setRegion(x - 2, y - 2, 5, 5, true);
						}
					}
					matrix.setRegion(6, 9, 1, dimension - 17, true);
					matrix.setRegion(9, 6, dimension - 17, 1, true);
					if (version.versionNumber > 6) {
						matrix.setRegion(dimension - 11, 0, 3, 6, true);
						matrix.setRegion(0, dimension - 11, 6, 3, true);
					}
					return matrix;
				}
				function readCodewords(matrix, version, formatInfo) {
					var dataMask = DATA_MASKS[formatInfo.dataMask];
					var dimension = matrix.height;
					var functionPatternMask = buildFunctionPatternMask(version);
					var codewords = [];
					var currentByte = 0;
					var bitsRead = 0;
					var readingUp = true;
					for (var columnIndex = dimension - 1; columnIndex > 0; columnIndex -= 2) {
						if (columnIndex === 6) columnIndex--;
						for (var i = 0; i < dimension; i++) {
							var y = readingUp ? dimension - 1 - i : i;
							for (var columnOffset = 0; columnOffset < 2; columnOffset++) {
								var x = columnIndex - columnOffset;
								if (!functionPatternMask.get(x, y)) {
									bitsRead++;
									var bit = matrix.get(x, y);
									if (dataMask({
										y,
										x
									})) bit = !bit;
									currentByte = pushBit(bit, currentByte);
									if (bitsRead === 8) {
										codewords.push(currentByte);
										bitsRead = 0;
										currentByte = 0;
									}
								}
							}
						}
						readingUp = !readingUp;
					}
					return codewords;
				}
				function readVersion(matrix) {
					var dimension = matrix.height;
					var provisionalVersion = Math.floor((dimension - 17) / 4);
					if (provisionalVersion <= 6) return version_1.VERSIONS[provisionalVersion - 1];
					var topRightVersionBits = 0;
					for (var y = 5; y >= 0; y--) for (var x = dimension - 9; x >= dimension - 11; x--) topRightVersionBits = pushBit(matrix.get(x, y), topRightVersionBits);
					var bottomLeftVersionBits = 0;
					for (var x = 5; x >= 0; x--) for (var y = dimension - 9; y >= dimension - 11; y--) bottomLeftVersionBits = pushBit(matrix.get(x, y), bottomLeftVersionBits);
					var bestDifference = Infinity;
					var bestVersion;
					for (var _i = 0, VERSIONS_1 = version_1.VERSIONS; _i < VERSIONS_1.length; _i++) {
						var version = VERSIONS_1[_i];
						if (version.infoBits === topRightVersionBits || version.infoBits === bottomLeftVersionBits) return version;
						var difference = numBitsDiffering(topRightVersionBits, version.infoBits);
						if (difference < bestDifference) {
							bestVersion = version;
							bestDifference = difference;
						}
						difference = numBitsDiffering(bottomLeftVersionBits, version.infoBits);
						if (difference < bestDifference) {
							bestVersion = version;
							bestDifference = difference;
						}
					}
					if (bestDifference <= 3) return bestVersion;
				}
				function readFormatInformation(matrix) {
					var topLeftFormatInfoBits = 0;
					for (var x = 0; x <= 8; x++) if (x !== 6) topLeftFormatInfoBits = pushBit(matrix.get(x, 8), topLeftFormatInfoBits);
					for (var y = 7; y >= 0; y--) if (y !== 6) topLeftFormatInfoBits = pushBit(matrix.get(8, y), topLeftFormatInfoBits);
					var dimension = matrix.height;
					var topRightBottomRightFormatInfoBits = 0;
					for (var y = dimension - 1; y >= dimension - 7; y--) topRightBottomRightFormatInfoBits = pushBit(matrix.get(8, y), topRightBottomRightFormatInfoBits);
					for (var x = dimension - 8; x < dimension; x++) topRightBottomRightFormatInfoBits = pushBit(matrix.get(x, 8), topRightBottomRightFormatInfoBits);
					var bestDifference = Infinity;
					var bestFormatInfo = null;
					for (var _i = 0, FORMAT_INFO_TABLE_1 = FORMAT_INFO_TABLE; _i < FORMAT_INFO_TABLE_1.length; _i++) {
						var _a = FORMAT_INFO_TABLE_1[_i], bits = _a.bits, formatInfo = _a.formatInfo;
						if (bits === topLeftFormatInfoBits || bits === topRightBottomRightFormatInfoBits) return formatInfo;
						var difference = numBitsDiffering(topLeftFormatInfoBits, bits);
						if (difference < bestDifference) {
							bestFormatInfo = formatInfo;
							bestDifference = difference;
						}
						if (topLeftFormatInfoBits !== topRightBottomRightFormatInfoBits) {
							difference = numBitsDiffering(topRightBottomRightFormatInfoBits, bits);
							if (difference < bestDifference) {
								bestFormatInfo = formatInfo;
								bestDifference = difference;
							}
						}
					}
					if (bestDifference <= 3) return bestFormatInfo;
					return null;
				}
				function getDataBlocks(codewords, version, ecLevel) {
					var ecInfo = version.errorCorrectionLevels[ecLevel];
					var dataBlocks = [];
					var totalCodewords = 0;
					ecInfo.ecBlocks.forEach(function(block) {
						for (var i = 0; i < block.numBlocks; i++) {
							dataBlocks.push({
								numDataCodewords: block.dataCodewordsPerBlock,
								codewords: []
							});
							totalCodewords += block.dataCodewordsPerBlock + ecInfo.ecCodewordsPerBlock;
						}
					});
					if (codewords.length < totalCodewords) return null;
					codewords = codewords.slice(0, totalCodewords);
					var shortBlockSize = ecInfo.ecBlocks[0].dataCodewordsPerBlock;
					for (var i = 0; i < shortBlockSize; i++) for (var _i = 0, dataBlocks_1 = dataBlocks; _i < dataBlocks_1.length; _i++) {
						var dataBlock = dataBlocks_1[_i];
						dataBlock.codewords.push(codewords.shift());
					}
					if (ecInfo.ecBlocks.length > 1) {
						var smallBlockCount = ecInfo.ecBlocks[0].numBlocks;
						var largeBlockCount = ecInfo.ecBlocks[1].numBlocks;
						for (var i = 0; i < largeBlockCount; i++) dataBlocks[smallBlockCount + i].codewords.push(codewords.shift());
					}
					while (codewords.length > 0) for (var _a = 0, dataBlocks_2 = dataBlocks; _a < dataBlocks_2.length; _a++) {
						var dataBlock = dataBlocks_2[_a];
						dataBlock.codewords.push(codewords.shift());
					}
					return dataBlocks;
				}
				function decodeMatrix(matrix) {
					var version = readVersion(matrix);
					if (!version) return null;
					var formatInfo = readFormatInformation(matrix);
					if (!formatInfo) return null;
					var dataBlocks = getDataBlocks(readCodewords(matrix, version, formatInfo), version, formatInfo.errorCorrectionLevel);
					if (!dataBlocks) return null;
					var totalBytes = dataBlocks.reduce(function(a, b) {
						return a + b.numDataCodewords;
					}, 0);
					var resultBytes = new Uint8ClampedArray(totalBytes);
					var resultIndex = 0;
					for (var _i = 0, dataBlocks_3 = dataBlocks; _i < dataBlocks_3.length; _i++) {
						var dataBlock = dataBlocks_3[_i];
						var correctedBytes = reedsolomon_1.decode(dataBlock.codewords, dataBlock.codewords.length - dataBlock.numDataCodewords);
						if (!correctedBytes) return null;
						for (var i = 0; i < dataBlock.numDataCodewords; i++) resultBytes[resultIndex++] = correctedBytes[i];
					}
					try {
						return decodeData_1.decode(resultBytes, version.versionNumber);
					} catch (_a) {
						return null;
					}
				}
				function decode(matrix) {
					if (matrix == null) return null;
					var result = decodeMatrix(matrix);
					if (result) return result;
					for (var x = 0; x < matrix.width; x++) for (var y = x + 1; y < matrix.height; y++) if (matrix.get(x, y) !== matrix.get(y, x)) {
						matrix.set(x, y, !matrix.get(x, y));
						matrix.set(y, x, !matrix.get(y, x));
					}
					return decodeMatrix(matrix);
				}
				exports.decode = decode;
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				var BitStream_1 = __webpack_require__(7);
				var shiftJISTable_1 = __webpack_require__(8);
				var Mode;
				(function(Mode) {
					Mode["Numeric"] = "numeric";
					Mode["Alphanumeric"] = "alphanumeric";
					Mode["Byte"] = "byte";
					Mode["Kanji"] = "kanji";
					Mode["ECI"] = "eci";
				})(Mode = exports.Mode || (exports.Mode = {}));
				var ModeByte;
				(function(ModeByte) {
					ModeByte[ModeByte["Terminator"] = 0] = "Terminator";
					ModeByte[ModeByte["Numeric"] = 1] = "Numeric";
					ModeByte[ModeByte["Alphanumeric"] = 2] = "Alphanumeric";
					ModeByte[ModeByte["Byte"] = 4] = "Byte";
					ModeByte[ModeByte["Kanji"] = 8] = "Kanji";
					ModeByte[ModeByte["ECI"] = 7] = "ECI";
				})(ModeByte || (ModeByte = {}));
				function decodeNumeric(stream, size) {
					var bytes = [];
					var text = "";
					var characterCountSize = [
						10,
						12,
						14
					][size];
					var length = stream.readBits(characterCountSize);
					while (length >= 3) {
						var num = stream.readBits(10);
						if (num >= 1e3) throw new Error("Invalid numeric value above 999");
						var a = Math.floor(num / 100);
						var b = Math.floor(num / 10) % 10;
						var c = num % 10;
						bytes.push(48 + a, 48 + b, 48 + c);
						text += a.toString() + b.toString() + c.toString();
						length -= 3;
					}
					if (length === 2) {
						var num = stream.readBits(7);
						if (num >= 100) throw new Error("Invalid numeric value above 99");
						var a = Math.floor(num / 10);
						var b = num % 10;
						bytes.push(48 + a, 48 + b);
						text += a.toString() + b.toString();
					} else if (length === 1) {
						var num = stream.readBits(4);
						if (num >= 10) throw new Error("Invalid numeric value above 9");
						bytes.push(48 + num);
						text += num.toString();
					}
					return {
						bytes,
						text
					};
				}
				var AlphanumericCharacterCodes = [
					"0",
					"1",
					"2",
					"3",
					"4",
					"5",
					"6",
					"7",
					"8",
					"9",
					"A",
					"B",
					"C",
					"D",
					"E",
					"F",
					"G",
					"H",
					"I",
					"J",
					"K",
					"L",
					"M",
					"N",
					"O",
					"P",
					"Q",
					"R",
					"S",
					"T",
					"U",
					"V",
					"W",
					"X",
					"Y",
					"Z",
					" ",
					"$",
					"%",
					"*",
					"+",
					"-",
					".",
					"/",
					":"
				];
				function decodeAlphanumeric(stream, size) {
					var bytes = [];
					var text = "";
					var characterCountSize = [
						9,
						11,
						13
					][size];
					var length = stream.readBits(characterCountSize);
					while (length >= 2) {
						var v = stream.readBits(11);
						var a = Math.floor(v / 45);
						var b = v % 45;
						bytes.push(AlphanumericCharacterCodes[a].charCodeAt(0), AlphanumericCharacterCodes[b].charCodeAt(0));
						text += AlphanumericCharacterCodes[a] + AlphanumericCharacterCodes[b];
						length -= 2;
					}
					if (length === 1) {
						var a = stream.readBits(6);
						bytes.push(AlphanumericCharacterCodes[a].charCodeAt(0));
						text += AlphanumericCharacterCodes[a];
					}
					return {
						bytes,
						text
					};
				}
				function decodeByte(stream, size) {
					var bytes = [];
					var text = "";
					var characterCountSize = [
						8,
						16,
						16
					][size];
					var length = stream.readBits(characterCountSize);
					for (var i = 0; i < length; i++) {
						var b = stream.readBits(8);
						bytes.push(b);
					}
					try {
						text += decodeURIComponent(bytes.map(function(b) {
							return "%" + ("0" + b.toString(16)).substr(-2);
						}).join(""));
					} catch (_a) {}
					return {
						bytes,
						text
					};
				}
				function decodeKanji(stream, size) {
					var bytes = [];
					var text = "";
					var characterCountSize = [
						8,
						10,
						12
					][size];
					var length = stream.readBits(characterCountSize);
					for (var i = 0; i < length; i++) {
						var k = stream.readBits(13);
						var c = Math.floor(k / 192) << 8 | k % 192;
						if (c < 7936) c += 33088;
						else c += 49472;
						bytes.push(c >> 8, c & 255);
						text += String.fromCharCode(shiftJISTable_1.shiftJISTable[c]);
					}
					return {
						bytes,
						text
					};
				}
				function decode(data, version) {
					var _a, _b, _c, _d;
					var stream = new BitStream_1.BitStream(data);
					var size = version <= 9 ? 0 : version <= 26 ? 1 : 2;
					var result = {
						text: "",
						bytes: [],
						chunks: [],
						version
					};
					while (stream.available() >= 4) {
						var mode = stream.readBits(4);
						if (mode === ModeByte.Terminator) return result;
						else if (mode === ModeByte.ECI) {
							if (stream.readBits(1) === 0) result.chunks.push({
								type: Mode.ECI,
								assignmentNumber: stream.readBits(7)
							});
							else if (stream.readBits(1) === 0) result.chunks.push({
								type: Mode.ECI,
								assignmentNumber: stream.readBits(14)
							});
							else if (stream.readBits(1) === 0) result.chunks.push({
								type: Mode.ECI,
								assignmentNumber: stream.readBits(21)
							});
							else result.chunks.push({
								type: Mode.ECI,
								assignmentNumber: -1
							});
						} else if (mode === ModeByte.Numeric) {
							var numericResult = decodeNumeric(stream, size);
							result.text += numericResult.text;
							(_a = result.bytes).push.apply(_a, numericResult.bytes);
							result.chunks.push({
								type: Mode.Numeric,
								text: numericResult.text
							});
						} else if (mode === ModeByte.Alphanumeric) {
							var alphanumericResult = decodeAlphanumeric(stream, size);
							result.text += alphanumericResult.text;
							(_b = result.bytes).push.apply(_b, alphanumericResult.bytes);
							result.chunks.push({
								type: Mode.Alphanumeric,
								text: alphanumericResult.text
							});
						} else if (mode === ModeByte.Byte) {
							var byteResult = decodeByte(stream, size);
							result.text += byteResult.text;
							(_c = result.bytes).push.apply(_c, byteResult.bytes);
							result.chunks.push({
								type: Mode.Byte,
								bytes: byteResult.bytes,
								text: byteResult.text
							});
						} else if (mode === ModeByte.Kanji) {
							var kanjiResult = decodeKanji(stream, size);
							result.text += kanjiResult.text;
							(_d = result.bytes).push.apply(_d, kanjiResult.bytes);
							result.chunks.push({
								type: Mode.Kanji,
								bytes: kanjiResult.bytes,
								text: kanjiResult.text
							});
						}
					}
					if (stream.available() === 0 || stream.readBits(stream.available()) === 0) return result;
				}
				exports.decode = decode;
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				exports.BitStream = function() {
					function BitStream(bytes) {
						this.byteOffset = 0;
						this.bitOffset = 0;
						this.bytes = bytes;
					}
					BitStream.prototype.readBits = function(numBits) {
						if (numBits < 1 || numBits > 32 || numBits > this.available()) throw new Error("Cannot read " + numBits.toString() + " bits");
						var result = 0;
						if (this.bitOffset > 0) {
							var bitsLeft = 8 - this.bitOffset;
							var toRead = numBits < bitsLeft ? numBits : bitsLeft;
							var bitsToNotRead = bitsLeft - toRead;
							var mask = 255 >> 8 - toRead << bitsToNotRead;
							result = (this.bytes[this.byteOffset] & mask) >> bitsToNotRead;
							numBits -= toRead;
							this.bitOffset += toRead;
							if (this.bitOffset === 8) {
								this.bitOffset = 0;
								this.byteOffset++;
							}
						}
						if (numBits > 0) {
							while (numBits >= 8) {
								result = result << 8 | this.bytes[this.byteOffset] & 255;
								this.byteOffset++;
								numBits -= 8;
							}
							if (numBits > 0) {
								var bitsToNotRead = 8 - numBits;
								var mask = 255 >> bitsToNotRead << bitsToNotRead;
								result = result << numBits | (this.bytes[this.byteOffset] & mask) >> bitsToNotRead;
								this.bitOffset += numBits;
							}
						}
						return result;
					};
					BitStream.prototype.available = function() {
						return 8 * (this.bytes.length - this.byteOffset) - this.bitOffset;
					};
					return BitStream;
				}();
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				exports.shiftJISTable = {
					32: 32,
					33: 33,
					34: 34,
					35: 35,
					36: 36,
					37: 37,
					38: 38,
					39: 39,
					40: 40,
					41: 41,
					42: 42,
					43: 43,
					44: 44,
					45: 45,
					46: 46,
					47: 47,
					48: 48,
					49: 49,
					50: 50,
					51: 51,
					52: 52,
					53: 53,
					54: 54,
					55: 55,
					56: 56,
					57: 57,
					58: 58,
					59: 59,
					60: 60,
					61: 61,
					62: 62,
					63: 63,
					64: 64,
					65: 65,
					66: 66,
					67: 67,
					68: 68,
					69: 69,
					70: 70,
					71: 71,
					72: 72,
					73: 73,
					74: 74,
					75: 75,
					76: 76,
					77: 77,
					78: 78,
					79: 79,
					80: 80,
					81: 81,
					82: 82,
					83: 83,
					84: 84,
					85: 85,
					86: 86,
					87: 87,
					88: 88,
					89: 89,
					90: 90,
					91: 91,
					92: 165,
					93: 93,
					94: 94,
					95: 95,
					96: 96,
					97: 97,
					98: 98,
					99: 99,
					100: 100,
					101: 101,
					102: 102,
					103: 103,
					104: 104,
					105: 105,
					106: 106,
					107: 107,
					108: 108,
					109: 109,
					110: 110,
					111: 111,
					112: 112,
					113: 113,
					114: 114,
					115: 115,
					116: 116,
					117: 117,
					118: 118,
					119: 119,
					120: 120,
					121: 121,
					122: 122,
					123: 123,
					124: 124,
					125: 125,
					126: 8254,
					33088: 12288,
					33089: 12289,
					33090: 12290,
					33091: 65292,
					33092: 65294,
					33093: 12539,
					33094: 65306,
					33095: 65307,
					33096: 65311,
					33097: 65281,
					33098: 12443,
					33099: 12444,
					33100: 180,
					33101: 65344,
					33102: 168,
					33103: 65342,
					33104: 65507,
					33105: 65343,
					33106: 12541,
					33107: 12542,
					33108: 12445,
					33109: 12446,
					33110: 12291,
					33111: 20189,
					33112: 12293,
					33113: 12294,
					33114: 12295,
					33115: 12540,
					33116: 8213,
					33117: 8208,
					33118: 65295,
					33119: 92,
					33120: 12316,
					33121: 8214,
					33122: 65372,
					33123: 8230,
					33124: 8229,
					33125: 8216,
					33126: 8217,
					33127: 8220,
					33128: 8221,
					33129: 65288,
					33130: 65289,
					33131: 12308,
					33132: 12309,
					33133: 65339,
					33134: 65341,
					33135: 65371,
					33136: 65373,
					33137: 12296,
					33138: 12297,
					33139: 12298,
					33140: 12299,
					33141: 12300,
					33142: 12301,
					33143: 12302,
					33144: 12303,
					33145: 12304,
					33146: 12305,
					33147: 65291,
					33148: 8722,
					33149: 177,
					33150: 215,
					33152: 247,
					33153: 65309,
					33154: 8800,
					33155: 65308,
					33156: 65310,
					33157: 8806,
					33158: 8807,
					33159: 8734,
					33160: 8756,
					33161: 9794,
					33162: 9792,
					33163: 176,
					33164: 8242,
					33165: 8243,
					33166: 8451,
					33167: 65509,
					33168: 65284,
					33169: 162,
					33170: 163,
					33171: 65285,
					33172: 65283,
					33173: 65286,
					33174: 65290,
					33175: 65312,
					33176: 167,
					33177: 9734,
					33178: 9733,
					33179: 9675,
					33180: 9679,
					33181: 9678,
					33182: 9671,
					33183: 9670,
					33184: 9633,
					33185: 9632,
					33186: 9651,
					33187: 9650,
					33188: 9661,
					33189: 9660,
					33190: 8251,
					33191: 12306,
					33192: 8594,
					33193: 8592,
					33194: 8593,
					33195: 8595,
					33196: 12307,
					33208: 8712,
					33209: 8715,
					33210: 8838,
					33211: 8839,
					33212: 8834,
					33213: 8835,
					33214: 8746,
					33215: 8745,
					33224: 8743,
					33225: 8744,
					33226: 172,
					33227: 8658,
					33228: 8660,
					33229: 8704,
					33230: 8707,
					33242: 8736,
					33243: 8869,
					33244: 8978,
					33245: 8706,
					33246: 8711,
					33247: 8801,
					33248: 8786,
					33249: 8810,
					33250: 8811,
					33251: 8730,
					33252: 8765,
					33253: 8733,
					33254: 8757,
					33255: 8747,
					33256: 8748,
					33264: 8491,
					33265: 8240,
					33266: 9839,
					33267: 9837,
					33268: 9834,
					33269: 8224,
					33270: 8225,
					33271: 182,
					33276: 9711,
					33359: 65296,
					33360: 65297,
					33361: 65298,
					33362: 65299,
					33363: 65300,
					33364: 65301,
					33365: 65302,
					33366: 65303,
					33367: 65304,
					33368: 65305,
					33376: 65313,
					33377: 65314,
					33378: 65315,
					33379: 65316,
					33380: 65317,
					33381: 65318,
					33382: 65319,
					33383: 65320,
					33384: 65321,
					33385: 65322,
					33386: 65323,
					33387: 65324,
					33388: 65325,
					33389: 65326,
					33390: 65327,
					33391: 65328,
					33392: 65329,
					33393: 65330,
					33394: 65331,
					33395: 65332,
					33396: 65333,
					33397: 65334,
					33398: 65335,
					33399: 65336,
					33400: 65337,
					33401: 65338,
					33409: 65345,
					33410: 65346,
					33411: 65347,
					33412: 65348,
					33413: 65349,
					33414: 65350,
					33415: 65351,
					33416: 65352,
					33417: 65353,
					33418: 65354,
					33419: 65355,
					33420: 65356,
					33421: 65357,
					33422: 65358,
					33423: 65359,
					33424: 65360,
					33425: 65361,
					33426: 65362,
					33427: 65363,
					33428: 65364,
					33429: 65365,
					33430: 65366,
					33431: 65367,
					33432: 65368,
					33433: 65369,
					33434: 65370,
					33439: 12353,
					33440: 12354,
					33441: 12355,
					33442: 12356,
					33443: 12357,
					33444: 12358,
					33445: 12359,
					33446: 12360,
					33447: 12361,
					33448: 12362,
					33449: 12363,
					33450: 12364,
					33451: 12365,
					33452: 12366,
					33453: 12367,
					33454: 12368,
					33455: 12369,
					33456: 12370,
					33457: 12371,
					33458: 12372,
					33459: 12373,
					33460: 12374,
					33461: 12375,
					33462: 12376,
					33463: 12377,
					33464: 12378,
					33465: 12379,
					33466: 12380,
					33467: 12381,
					33468: 12382,
					33469: 12383,
					33470: 12384,
					33471: 12385,
					33472: 12386,
					33473: 12387,
					33474: 12388,
					33475: 12389,
					33476: 12390,
					33477: 12391,
					33478: 12392,
					33479: 12393,
					33480: 12394,
					33481: 12395,
					33482: 12396,
					33483: 12397,
					33484: 12398,
					33485: 12399,
					33486: 12400,
					33487: 12401,
					33488: 12402,
					33489: 12403,
					33490: 12404,
					33491: 12405,
					33492: 12406,
					33493: 12407,
					33494: 12408,
					33495: 12409,
					33496: 12410,
					33497: 12411,
					33498: 12412,
					33499: 12413,
					33500: 12414,
					33501: 12415,
					33502: 12416,
					33503: 12417,
					33504: 12418,
					33505: 12419,
					33506: 12420,
					33507: 12421,
					33508: 12422,
					33509: 12423,
					33510: 12424,
					33511: 12425,
					33512: 12426,
					33513: 12427,
					33514: 12428,
					33515: 12429,
					33516: 12430,
					33517: 12431,
					33518: 12432,
					33519: 12433,
					33520: 12434,
					33521: 12435,
					33600: 12449,
					33601: 12450,
					33602: 12451,
					33603: 12452,
					33604: 12453,
					33605: 12454,
					33606: 12455,
					33607: 12456,
					33608: 12457,
					33609: 12458,
					33610: 12459,
					33611: 12460,
					33612: 12461,
					33613: 12462,
					33614: 12463,
					33615: 12464,
					33616: 12465,
					33617: 12466,
					33618: 12467,
					33619: 12468,
					33620: 12469,
					33621: 12470,
					33622: 12471,
					33623: 12472,
					33624: 12473,
					33625: 12474,
					33626: 12475,
					33627: 12476,
					33628: 12477,
					33629: 12478,
					33630: 12479,
					33631: 12480,
					33632: 12481,
					33633: 12482,
					33634: 12483,
					33635: 12484,
					33636: 12485,
					33637: 12486,
					33638: 12487,
					33639: 12488,
					33640: 12489,
					33641: 12490,
					33642: 12491,
					33643: 12492,
					33644: 12493,
					33645: 12494,
					33646: 12495,
					33647: 12496,
					33648: 12497,
					33649: 12498,
					33650: 12499,
					33651: 12500,
					33652: 12501,
					33653: 12502,
					33654: 12503,
					33655: 12504,
					33656: 12505,
					33657: 12506,
					33658: 12507,
					33659: 12508,
					33660: 12509,
					33661: 12510,
					33662: 12511,
					33664: 12512,
					33665: 12513,
					33666: 12514,
					33667: 12515,
					33668: 12516,
					33669: 12517,
					33670: 12518,
					33671: 12519,
					33672: 12520,
					33673: 12521,
					33674: 12522,
					33675: 12523,
					33676: 12524,
					33677: 12525,
					33678: 12526,
					33679: 12527,
					33680: 12528,
					33681: 12529,
					33682: 12530,
					33683: 12531,
					33684: 12532,
					33685: 12533,
					33686: 12534,
					33695: 913,
					33696: 914,
					33697: 915,
					33698: 916,
					33699: 917,
					33700: 918,
					33701: 919,
					33702: 920,
					33703: 921,
					33704: 922,
					33705: 923,
					33706: 924,
					33707: 925,
					33708: 926,
					33709: 927,
					33710: 928,
					33711: 929,
					33712: 931,
					33713: 932,
					33714: 933,
					33715: 934,
					33716: 935,
					33717: 936,
					33718: 937,
					33727: 945,
					33728: 946,
					33729: 947,
					33730: 948,
					33731: 949,
					33732: 950,
					33733: 951,
					33734: 952,
					33735: 953,
					33736: 954,
					33737: 955,
					33738: 956,
					33739: 957,
					33740: 958,
					33741: 959,
					33742: 960,
					33743: 961,
					33744: 963,
					33745: 964,
					33746: 965,
					33747: 966,
					33748: 967,
					33749: 968,
					33750: 969,
					33856: 1040,
					33857: 1041,
					33858: 1042,
					33859: 1043,
					33860: 1044,
					33861: 1045,
					33862: 1025,
					33863: 1046,
					33864: 1047,
					33865: 1048,
					33866: 1049,
					33867: 1050,
					33868: 1051,
					33869: 1052,
					33870: 1053,
					33871: 1054,
					33872: 1055,
					33873: 1056,
					33874: 1057,
					33875: 1058,
					33876: 1059,
					33877: 1060,
					33878: 1061,
					33879: 1062,
					33880: 1063,
					33881: 1064,
					33882: 1065,
					33883: 1066,
					33884: 1067,
					33885: 1068,
					33886: 1069,
					33887: 1070,
					33888: 1071,
					33904: 1072,
					33905: 1073,
					33906: 1074,
					33907: 1075,
					33908: 1076,
					33909: 1077,
					33910: 1105,
					33911: 1078,
					33912: 1079,
					33913: 1080,
					33914: 1081,
					33915: 1082,
					33916: 1083,
					33917: 1084,
					33918: 1085,
					33920: 1086,
					33921: 1087,
					33922: 1088,
					33923: 1089,
					33924: 1090,
					33925: 1091,
					33926: 1092,
					33927: 1093,
					33928: 1094,
					33929: 1095,
					33930: 1096,
					33931: 1097,
					33932: 1098,
					33933: 1099,
					33934: 1100,
					33935: 1101,
					33936: 1102,
					33937: 1103,
					33951: 9472,
					33952: 9474,
					33953: 9484,
					33954: 9488,
					33955: 9496,
					33956: 9492,
					33957: 9500,
					33958: 9516,
					33959: 9508,
					33960: 9524,
					33961: 9532,
					33962: 9473,
					33963: 9475,
					33964: 9487,
					33965: 9491,
					33966: 9499,
					33967: 9495,
					33968: 9507,
					33969: 9523,
					33970: 9515,
					33971: 9531,
					33972: 9547,
					33973: 9504,
					33974: 9519,
					33975: 9512,
					33976: 9527,
					33977: 9535,
					33978: 9501,
					33979: 9520,
					33980: 9509,
					33981: 9528,
					33982: 9538,
					34975: 20124,
					34976: 21782,
					34977: 23043,
					34978: 38463,
					34979: 21696,
					34980: 24859,
					34981: 25384,
					34982: 23030,
					34983: 36898,
					34984: 33909,
					34985: 33564,
					34986: 31312,
					34987: 24746,
					34988: 25569,
					34989: 28197,
					34990: 26093,
					34991: 33894,
					34992: 33446,
					34993: 39925,
					34994: 26771,
					34995: 22311,
					34996: 26017,
					34997: 25201,
					34998: 23451,
					34999: 22992,
					35e3: 34427,
					35001: 39156,
					35002: 32098,
					35003: 32190,
					35004: 39822,
					35005: 25110,
					35006: 31903,
					35007: 34999,
					35008: 23433,
					35009: 24245,
					35010: 25353,
					35011: 26263,
					35012: 26696,
					35013: 38343,
					35014: 38797,
					35015: 26447,
					35016: 20197,
					35017: 20234,
					35018: 20301,
					35019: 20381,
					35020: 20553,
					35021: 22258,
					35022: 22839,
					35023: 22996,
					35024: 23041,
					35025: 23561,
					35026: 24799,
					35027: 24847,
					35028: 24944,
					35029: 26131,
					35030: 26885,
					35031: 28858,
					35032: 30031,
					35033: 30064,
					35034: 31227,
					35035: 32173,
					35036: 32239,
					35037: 32963,
					35038: 33806,
					35039: 34915,
					35040: 35586,
					35041: 36949,
					35042: 36986,
					35043: 21307,
					35044: 20117,
					35045: 20133,
					35046: 22495,
					35047: 32946,
					35048: 37057,
					35049: 30959,
					35050: 19968,
					35051: 22769,
					35052: 28322,
					35053: 36920,
					35054: 31282,
					35055: 33576,
					35056: 33419,
					35057: 39983,
					35058: 20801,
					35059: 21360,
					35060: 21693,
					35061: 21729,
					35062: 22240,
					35063: 23035,
					35064: 24341,
					35065: 39154,
					35066: 28139,
					35067: 32996,
					35068: 34093,
					35136: 38498,
					35137: 38512,
					35138: 38560,
					35139: 38907,
					35140: 21515,
					35141: 21491,
					35142: 23431,
					35143: 28879,
					35144: 32701,
					35145: 36802,
					35146: 38632,
					35147: 21359,
					35148: 40284,
					35149: 31418,
					35150: 19985,
					35151: 30867,
					35152: 33276,
					35153: 28198,
					35154: 22040,
					35155: 21764,
					35156: 27421,
					35157: 34074,
					35158: 39995,
					35159: 23013,
					35160: 21417,
					35161: 28006,
					35162: 29916,
					35163: 38287,
					35164: 22082,
					35165: 20113,
					35166: 36939,
					35167: 38642,
					35168: 33615,
					35169: 39180,
					35170: 21473,
					35171: 21942,
					35172: 23344,
					35173: 24433,
					35174: 26144,
					35175: 26355,
					35176: 26628,
					35177: 27704,
					35178: 27891,
					35179: 27945,
					35180: 29787,
					35181: 30408,
					35182: 31310,
					35183: 38964,
					35184: 33521,
					35185: 34907,
					35186: 35424,
					35187: 37613,
					35188: 28082,
					35189: 30123,
					35190: 30410,
					35191: 39365,
					35192: 24742,
					35193: 35585,
					35194: 36234,
					35195: 38322,
					35196: 27022,
					35197: 21421,
					35198: 20870,
					35200: 22290,
					35201: 22576,
					35202: 22852,
					35203: 23476,
					35204: 24310,
					35205: 24616,
					35206: 25513,
					35207: 25588,
					35208: 27839,
					35209: 28436,
					35210: 28814,
					35211: 28948,
					35212: 29017,
					35213: 29141,
					35214: 29503,
					35215: 32257,
					35216: 33398,
					35217: 33489,
					35218: 34199,
					35219: 36960,
					35220: 37467,
					35221: 40219,
					35222: 22633,
					35223: 26044,
					35224: 27738,
					35225: 29989,
					35226: 20985,
					35227: 22830,
					35228: 22885,
					35229: 24448,
					35230: 24540,
					35231: 25276,
					35232: 26106,
					35233: 27178,
					35234: 27431,
					35235: 27572,
					35236: 29579,
					35237: 32705,
					35238: 35158,
					35239: 40236,
					35240: 40206,
					35241: 40644,
					35242: 23713,
					35243: 27798,
					35244: 33659,
					35245: 20740,
					35246: 23627,
					35247: 25014,
					35248: 33222,
					35249: 26742,
					35250: 29281,
					35251: 20057,
					35252: 20474,
					35253: 21368,
					35254: 24681,
					35255: 28201,
					35256: 31311,
					35257: 38899,
					35258: 19979,
					35259: 21270,
					35260: 20206,
					35261: 20309,
					35262: 20285,
					35263: 20385,
					35264: 20339,
					35265: 21152,
					35266: 21487,
					35267: 22025,
					35268: 22799,
					35269: 23233,
					35270: 23478,
					35271: 23521,
					35272: 31185,
					35273: 26247,
					35274: 26524,
					35275: 26550,
					35276: 27468,
					35277: 27827,
					35278: 28779,
					35279: 29634,
					35280: 31117,
					35281: 31166,
					35282: 31292,
					35283: 31623,
					35284: 33457,
					35285: 33499,
					35286: 33540,
					35287: 33655,
					35288: 33775,
					35289: 33747,
					35290: 34662,
					35291: 35506,
					35292: 22057,
					35293: 36008,
					35294: 36838,
					35295: 36942,
					35296: 38686,
					35297: 34442,
					35298: 20420,
					35299: 23784,
					35300: 25105,
					35301: 29273,
					35302: 30011,
					35303: 33253,
					35304: 33469,
					35305: 34558,
					35306: 36032,
					35307: 38597,
					35308: 39187,
					35309: 39381,
					35310: 20171,
					35311: 20250,
					35312: 35299,
					35313: 22238,
					35314: 22602,
					35315: 22730,
					35316: 24315,
					35317: 24555,
					35318: 24618,
					35319: 24724,
					35320: 24674,
					35321: 25040,
					35322: 25106,
					35323: 25296,
					35324: 25913,
					35392: 39745,
					35393: 26214,
					35394: 26800,
					35395: 28023,
					35396: 28784,
					35397: 30028,
					35398: 30342,
					35399: 32117,
					35400: 33445,
					35401: 34809,
					35402: 38283,
					35403: 38542,
					35404: 35997,
					35405: 20977,
					35406: 21182,
					35407: 22806,
					35408: 21683,
					35409: 23475,
					35410: 23830,
					35411: 24936,
					35412: 27010,
					35413: 28079,
					35414: 30861,
					35415: 33995,
					35416: 34903,
					35417: 35442,
					35418: 37799,
					35419: 39608,
					35420: 28012,
					35421: 39336,
					35422: 34521,
					35423: 22435,
					35424: 26623,
					35425: 34510,
					35426: 37390,
					35427: 21123,
					35428: 22151,
					35429: 21508,
					35430: 24275,
					35431: 25313,
					35432: 25785,
					35433: 26684,
					35434: 26680,
					35435: 27579,
					35436: 29554,
					35437: 30906,
					35438: 31339,
					35439: 35226,
					35440: 35282,
					35441: 36203,
					35442: 36611,
					35443: 37101,
					35444: 38307,
					35445: 38548,
					35446: 38761,
					35447: 23398,
					35448: 23731,
					35449: 27005,
					35450: 38989,
					35451: 38990,
					35452: 25499,
					35453: 31520,
					35454: 27179,
					35456: 27263,
					35457: 26806,
					35458: 39949,
					35459: 28511,
					35460: 21106,
					35461: 21917,
					35462: 24688,
					35463: 25324,
					35464: 27963,
					35465: 28167,
					35466: 28369,
					35467: 33883,
					35468: 35088,
					35469: 36676,
					35470: 19988,
					35471: 39993,
					35472: 21494,
					35473: 26907,
					35474: 27194,
					35475: 38788,
					35476: 26666,
					35477: 20828,
					35478: 31427,
					35479: 33970,
					35480: 37340,
					35481: 37772,
					35482: 22107,
					35483: 40232,
					35484: 26658,
					35485: 33541,
					35486: 33841,
					35487: 31909,
					35488: 21e3,
					35489: 33477,
					35490: 29926,
					35491: 20094,
					35492: 20355,
					35493: 20896,
					35494: 23506,
					35495: 21002,
					35496: 21208,
					35497: 21223,
					35498: 24059,
					35499: 21914,
					35500: 22570,
					35501: 23014,
					35502: 23436,
					35503: 23448,
					35504: 23515,
					35505: 24178,
					35506: 24185,
					35507: 24739,
					35508: 24863,
					35509: 24931,
					35510: 25022,
					35511: 25563,
					35512: 25954,
					35513: 26577,
					35514: 26707,
					35515: 26874,
					35516: 27454,
					35517: 27475,
					35518: 27735,
					35519: 28450,
					35520: 28567,
					35521: 28485,
					35522: 29872,
					35523: 29976,
					35524: 30435,
					35525: 30475,
					35526: 31487,
					35527: 31649,
					35528: 31777,
					35529: 32233,
					35530: 32566,
					35531: 32752,
					35532: 32925,
					35533: 33382,
					35534: 33694,
					35535: 35251,
					35536: 35532,
					35537: 36011,
					35538: 36996,
					35539: 37969,
					35540: 38291,
					35541: 38289,
					35542: 38306,
					35543: 38501,
					35544: 38867,
					35545: 39208,
					35546: 33304,
					35547: 20024,
					35548: 21547,
					35549: 23736,
					35550: 24012,
					35551: 29609,
					35552: 30284,
					35553: 30524,
					35554: 23721,
					35555: 32747,
					35556: 36107,
					35557: 38593,
					35558: 38929,
					35559: 38996,
					35560: 39e3,
					35561: 20225,
					35562: 20238,
					35563: 21361,
					35564: 21916,
					35565: 22120,
					35566: 22522,
					35567: 22855,
					35568: 23305,
					35569: 23492,
					35570: 23696,
					35571: 24076,
					35572: 24190,
					35573: 24524,
					35574: 25582,
					35575: 26426,
					35576: 26071,
					35577: 26082,
					35578: 26399,
					35579: 26827,
					35580: 26820,
					35648: 27231,
					35649: 24112,
					35650: 27589,
					35651: 27671,
					35652: 27773,
					35653: 30079,
					35654: 31048,
					35655: 23395,
					35656: 31232,
					35657: 32e3,
					35658: 24509,
					35659: 35215,
					35660: 35352,
					35661: 36020,
					35662: 36215,
					35663: 36556,
					35664: 36637,
					35665: 39138,
					35666: 39438,
					35667: 39740,
					35668: 20096,
					35669: 20605,
					35670: 20736,
					35671: 22931,
					35672: 23452,
					35673: 25135,
					35674: 25216,
					35675: 25836,
					35676: 27450,
					35677: 29344,
					35678: 30097,
					35679: 31047,
					35680: 32681,
					35681: 34811,
					35682: 35516,
					35683: 35696,
					35684: 25516,
					35685: 33738,
					35686: 38816,
					35687: 21513,
					35688: 21507,
					35689: 21931,
					35690: 26708,
					35691: 27224,
					35692: 35440,
					35693: 30759,
					35694: 26485,
					35695: 40653,
					35696: 21364,
					35697: 23458,
					35698: 33050,
					35699: 34384,
					35700: 36870,
					35701: 19992,
					35702: 20037,
					35703: 20167,
					35704: 20241,
					35705: 21450,
					35706: 21560,
					35707: 23470,
					35708: 24339,
					35709: 24613,
					35710: 25937,
					35712: 26429,
					35713: 27714,
					35714: 27762,
					35715: 27875,
					35716: 28792,
					35717: 29699,
					35718: 31350,
					35719: 31406,
					35720: 31496,
					35721: 32026,
					35722: 31998,
					35723: 32102,
					35724: 26087,
					35725: 29275,
					35726: 21435,
					35727: 23621,
					35728: 24040,
					35729: 25298,
					35730: 25312,
					35731: 25369,
					35732: 28192,
					35733: 34394,
					35734: 35377,
					35735: 36317,
					35736: 37624,
					35737: 28417,
					35738: 31142,
					35739: 39770,
					35740: 20136,
					35741: 20139,
					35742: 20140,
					35743: 20379,
					35744: 20384,
					35745: 20689,
					35746: 20807,
					35747: 31478,
					35748: 20849,
					35749: 20982,
					35750: 21332,
					35751: 21281,
					35752: 21375,
					35753: 21483,
					35754: 21932,
					35755: 22659,
					35756: 23777,
					35757: 24375,
					35758: 24394,
					35759: 24623,
					35760: 24656,
					35761: 24685,
					35762: 25375,
					35763: 25945,
					35764: 27211,
					35765: 27841,
					35766: 29378,
					35767: 29421,
					35768: 30703,
					35769: 33016,
					35770: 33029,
					35771: 33288,
					35772: 34126,
					35773: 37111,
					35774: 37857,
					35775: 38911,
					35776: 39255,
					35777: 39514,
					35778: 20208,
					35779: 20957,
					35780: 23597,
					35781: 26241,
					35782: 26989,
					35783: 23616,
					35784: 26354,
					35785: 26997,
					35786: 29577,
					35787: 26704,
					35788: 31873,
					35789: 20677,
					35790: 21220,
					35791: 22343,
					35792: 24062,
					35793: 37670,
					35794: 26020,
					35795: 27427,
					35796: 27453,
					35797: 29748,
					35798: 31105,
					35799: 31165,
					35800: 31563,
					35801: 32202,
					35802: 33465,
					35803: 33740,
					35804: 34943,
					35805: 35167,
					35806: 35641,
					35807: 36817,
					35808: 37329,
					35809: 21535,
					35810: 37504,
					35811: 20061,
					35812: 20534,
					35813: 21477,
					35814: 21306,
					35815: 29399,
					35816: 29590,
					35817: 30697,
					35818: 33510,
					35819: 36527,
					35820: 39366,
					35821: 39368,
					35822: 39378,
					35823: 20855,
					35824: 24858,
					35825: 34398,
					35826: 21936,
					35827: 31354,
					35828: 20598,
					35829: 23507,
					35830: 36935,
					35831: 38533,
					35832: 20018,
					35833: 27355,
					35834: 37351,
					35835: 23633,
					35836: 23624,
					35904: 25496,
					35905: 31391,
					35906: 27795,
					35907: 38772,
					35908: 36705,
					35909: 31402,
					35910: 29066,
					35911: 38536,
					35912: 31874,
					35913: 26647,
					35914: 32368,
					35915: 26705,
					35916: 37740,
					35917: 21234,
					35918: 21531,
					35919: 34219,
					35920: 35347,
					35921: 32676,
					35922: 36557,
					35923: 37089,
					35924: 21350,
					35925: 34952,
					35926: 31041,
					35927: 20418,
					35928: 20670,
					35929: 21009,
					35930: 20804,
					35931: 21843,
					35932: 22317,
					35933: 29674,
					35934: 22411,
					35935: 22865,
					35936: 24418,
					35937: 24452,
					35938: 24693,
					35939: 24950,
					35940: 24935,
					35941: 25001,
					35942: 25522,
					35943: 25658,
					35944: 25964,
					35945: 26223,
					35946: 26690,
					35947: 28179,
					35948: 30054,
					35949: 31293,
					35950: 31995,
					35951: 32076,
					35952: 32153,
					35953: 32331,
					35954: 32619,
					35955: 33550,
					35956: 33610,
					35957: 34509,
					35958: 35336,
					35959: 35427,
					35960: 35686,
					35961: 36605,
					35962: 38938,
					35963: 40335,
					35964: 33464,
					35965: 36814,
					35966: 39912,
					35968: 21127,
					35969: 25119,
					35970: 25731,
					35971: 28608,
					35972: 38553,
					35973: 26689,
					35974: 20625,
					35975: 27424,
					35976: 27770,
					35977: 28500,
					35978: 31348,
					35979: 32080,
					35980: 34880,
					35981: 35363,
					35982: 26376,
					35983: 20214,
					35984: 20537,
					35985: 20518,
					35986: 20581,
					35987: 20860,
					35988: 21048,
					35989: 21091,
					35990: 21927,
					35991: 22287,
					35992: 22533,
					35993: 23244,
					35994: 24314,
					35995: 25010,
					35996: 25080,
					35997: 25331,
					35998: 25458,
					35999: 26908,
					36e3: 27177,
					36001: 29309,
					36002: 29356,
					36003: 29486,
					36004: 30740,
					36005: 30831,
					36006: 32121,
					36007: 30476,
					36008: 32937,
					36009: 35211,
					36010: 35609,
					36011: 36066,
					36012: 36562,
					36013: 36963,
					36014: 37749,
					36015: 38522,
					36016: 38997,
					36017: 39443,
					36018: 40568,
					36019: 20803,
					36020: 21407,
					36021: 21427,
					36022: 24187,
					36023: 24358,
					36024: 28187,
					36025: 28304,
					36026: 29572,
					36027: 29694,
					36028: 32067,
					36029: 33335,
					36030: 35328,
					36031: 35578,
					36032: 38480,
					36033: 20046,
					36034: 20491,
					36035: 21476,
					36036: 21628,
					36037: 22266,
					36038: 22993,
					36039: 23396,
					36040: 24049,
					36041: 24235,
					36042: 24359,
					36043: 25144,
					36044: 25925,
					36045: 26543,
					36046: 28246,
					36047: 29392,
					36048: 31946,
					36049: 34996,
					36050: 32929,
					36051: 32993,
					36052: 33776,
					36053: 34382,
					36054: 35463,
					36055: 36328,
					36056: 37431,
					36057: 38599,
					36058: 39015,
					36059: 40723,
					36060: 20116,
					36061: 20114,
					36062: 20237,
					36063: 21320,
					36064: 21577,
					36065: 21566,
					36066: 23087,
					36067: 24460,
					36068: 24481,
					36069: 24735,
					36070: 26791,
					36071: 27278,
					36072: 29786,
					36073: 30849,
					36074: 35486,
					36075: 35492,
					36076: 35703,
					36077: 37264,
					36078: 20062,
					36079: 39881,
					36080: 20132,
					36081: 20348,
					36082: 20399,
					36083: 20505,
					36084: 20502,
					36085: 20809,
					36086: 20844,
					36087: 21151,
					36088: 21177,
					36089: 21246,
					36090: 21402,
					36091: 21475,
					36092: 21521,
					36160: 21518,
					36161: 21897,
					36162: 22353,
					36163: 22434,
					36164: 22909,
					36165: 23380,
					36166: 23389,
					36167: 23439,
					36168: 24037,
					36169: 24039,
					36170: 24055,
					36171: 24184,
					36172: 24195,
					36173: 24218,
					36174: 24247,
					36175: 24344,
					36176: 24658,
					36177: 24908,
					36178: 25239,
					36179: 25304,
					36180: 25511,
					36181: 25915,
					36182: 26114,
					36183: 26179,
					36184: 26356,
					36185: 26477,
					36186: 26657,
					36187: 26775,
					36188: 27083,
					36189: 27743,
					36190: 27946,
					36191: 28009,
					36192: 28207,
					36193: 28317,
					36194: 30002,
					36195: 30343,
					36196: 30828,
					36197: 31295,
					36198: 31968,
					36199: 32005,
					36200: 32024,
					36201: 32094,
					36202: 32177,
					36203: 32789,
					36204: 32771,
					36205: 32943,
					36206: 32945,
					36207: 33108,
					36208: 33167,
					36209: 33322,
					36210: 33618,
					36211: 34892,
					36212: 34913,
					36213: 35611,
					36214: 36002,
					36215: 36092,
					36216: 37066,
					36217: 37237,
					36218: 37489,
					36219: 30783,
					36220: 37628,
					36221: 38308,
					36222: 38477,
					36224: 38917,
					36225: 39321,
					36226: 39640,
					36227: 40251,
					36228: 21083,
					36229: 21163,
					36230: 21495,
					36231: 21512,
					36232: 22741,
					36233: 25335,
					36234: 28640,
					36235: 35946,
					36236: 36703,
					36237: 40633,
					36238: 20811,
					36239: 21051,
					36240: 21578,
					36241: 22269,
					36242: 31296,
					36243: 37239,
					36244: 40288,
					36245: 40658,
					36246: 29508,
					36247: 28425,
					36248: 33136,
					36249: 29969,
					36250: 24573,
					36251: 24794,
					36252: 39592,
					36253: 29403,
					36254: 36796,
					36255: 27492,
					36256: 38915,
					36257: 20170,
					36258: 22256,
					36259: 22372,
					36260: 22718,
					36261: 23130,
					36262: 24680,
					36263: 25031,
					36264: 26127,
					36265: 26118,
					36266: 26681,
					36267: 26801,
					36268: 28151,
					36269: 30165,
					36270: 32058,
					36271: 33390,
					36272: 39746,
					36273: 20123,
					36274: 20304,
					36275: 21449,
					36276: 21766,
					36277: 23919,
					36278: 24038,
					36279: 24046,
					36280: 26619,
					36281: 27801,
					36282: 29811,
					36283: 30722,
					36284: 35408,
					36285: 37782,
					36286: 35039,
					36287: 22352,
					36288: 24231,
					36289: 25387,
					36290: 20661,
					36291: 20652,
					36292: 20877,
					36293: 26368,
					36294: 21705,
					36295: 22622,
					36296: 22971,
					36297: 23472,
					36298: 24425,
					36299: 25165,
					36300: 25505,
					36301: 26685,
					36302: 27507,
					36303: 28168,
					36304: 28797,
					36305: 37319,
					36306: 29312,
					36307: 30741,
					36308: 30758,
					36309: 31085,
					36310: 25998,
					36311: 32048,
					36312: 33756,
					36313: 35009,
					36314: 36617,
					36315: 38555,
					36316: 21092,
					36317: 22312,
					36318: 26448,
					36319: 32618,
					36320: 36001,
					36321: 20916,
					36322: 22338,
					36323: 38442,
					36324: 22586,
					36325: 27018,
					36326: 32948,
					36327: 21682,
					36328: 23822,
					36329: 22524,
					36330: 30869,
					36331: 40442,
					36332: 20316,
					36333: 21066,
					36334: 21643,
					36335: 25662,
					36336: 26152,
					36337: 26388,
					36338: 26613,
					36339: 31364,
					36340: 31574,
					36341: 32034,
					36342: 37679,
					36343: 26716,
					36344: 39853,
					36345: 31545,
					36346: 21273,
					36347: 20874,
					36348: 21047,
					36416: 23519,
					36417: 25334,
					36418: 25774,
					36419: 25830,
					36420: 26413,
					36421: 27578,
					36422: 34217,
					36423: 38609,
					36424: 30352,
					36425: 39894,
					36426: 25420,
					36427: 37638,
					36428: 39851,
					36429: 30399,
					36430: 26194,
					36431: 19977,
					36432: 20632,
					36433: 21442,
					36434: 23665,
					36435: 24808,
					36436: 25746,
					36437: 25955,
					36438: 26719,
					36439: 29158,
					36440: 29642,
					36441: 29987,
					36442: 31639,
					36443: 32386,
					36444: 34453,
					36445: 35715,
					36446: 36059,
					36447: 37240,
					36448: 39184,
					36449: 26028,
					36450: 26283,
					36451: 27531,
					36452: 20181,
					36453: 20180,
					36454: 20282,
					36455: 20351,
					36456: 21050,
					36457: 21496,
					36458: 21490,
					36459: 21987,
					36460: 22235,
					36461: 22763,
					36462: 22987,
					36463: 22985,
					36464: 23039,
					36465: 23376,
					36466: 23629,
					36467: 24066,
					36468: 24107,
					36469: 24535,
					36470: 24605,
					36471: 25351,
					36472: 25903,
					36473: 23388,
					36474: 26031,
					36475: 26045,
					36476: 26088,
					36477: 26525,
					36478: 27490,
					36480: 27515,
					36481: 27663,
					36482: 29509,
					36483: 31049,
					36484: 31169,
					36485: 31992,
					36486: 32025,
					36487: 32043,
					36488: 32930,
					36489: 33026,
					36490: 33267,
					36491: 35222,
					36492: 35422,
					36493: 35433,
					36494: 35430,
					36495: 35468,
					36496: 35566,
					36497: 36039,
					36498: 36060,
					36499: 38604,
					36500: 39164,
					36501: 27503,
					36502: 20107,
					36503: 20284,
					36504: 20365,
					36505: 20816,
					36506: 23383,
					36507: 23546,
					36508: 24904,
					36509: 25345,
					36510: 26178,
					36511: 27425,
					36512: 28363,
					36513: 27835,
					36514: 29246,
					36515: 29885,
					36516: 30164,
					36517: 30913,
					36518: 31034,
					36519: 32780,
					36520: 32819,
					36521: 33258,
					36522: 33940,
					36523: 36766,
					36524: 27728,
					36525: 40575,
					36526: 24335,
					36527: 35672,
					36528: 40235,
					36529: 31482,
					36530: 36600,
					36531: 23437,
					36532: 38635,
					36533: 19971,
					36534: 21489,
					36535: 22519,
					36536: 22833,
					36537: 23241,
					36538: 23460,
					36539: 24713,
					36540: 28287,
					36541: 28422,
					36542: 30142,
					36543: 36074,
					36544: 23455,
					36545: 34048,
					36546: 31712,
					36547: 20594,
					36548: 26612,
					36549: 33437,
					36550: 23649,
					36551: 34122,
					36552: 32286,
					36553: 33294,
					36554: 20889,
					36555: 23556,
					36556: 25448,
					36557: 36198,
					36558: 26012,
					36559: 29038,
					36560: 31038,
					36561: 32023,
					36562: 32773,
					36563: 35613,
					36564: 36554,
					36565: 36974,
					36566: 34503,
					36567: 37034,
					36568: 20511,
					36569: 21242,
					36570: 23610,
					36571: 26451,
					36572: 28796,
					36573: 29237,
					36574: 37196,
					36575: 37320,
					36576: 37675,
					36577: 33509,
					36578: 23490,
					36579: 24369,
					36580: 24825,
					36581: 20027,
					36582: 21462,
					36583: 23432,
					36584: 25163,
					36585: 26417,
					36586: 27530,
					36587: 29417,
					36588: 29664,
					36589: 31278,
					36590: 33131,
					36591: 36259,
					36592: 37202,
					36593: 39318,
					36594: 20754,
					36595: 21463,
					36596: 21610,
					36597: 23551,
					36598: 25480,
					36599: 27193,
					36600: 32172,
					36601: 38656,
					36602: 22234,
					36603: 21454,
					36604: 21608,
					36672: 23447,
					36673: 23601,
					36674: 24030,
					36675: 20462,
					36676: 24833,
					36677: 25342,
					36678: 27954,
					36679: 31168,
					36680: 31179,
					36681: 32066,
					36682: 32333,
					36683: 32722,
					36684: 33261,
					36685: 33311,
					36686: 33936,
					36687: 34886,
					36688: 35186,
					36689: 35728,
					36690: 36468,
					36691: 36655,
					36692: 36913,
					36693: 37195,
					36694: 37228,
					36695: 38598,
					36696: 37276,
					36697: 20160,
					36698: 20303,
					36699: 20805,
					36700: 21313,
					36701: 24467,
					36702: 25102,
					36703: 26580,
					36704: 27713,
					36705: 28171,
					36706: 29539,
					36707: 32294,
					36708: 37325,
					36709: 37507,
					36710: 21460,
					36711: 22809,
					36712: 23487,
					36713: 28113,
					36714: 31069,
					36715: 32302,
					36716: 31899,
					36717: 22654,
					36718: 29087,
					36719: 20986,
					36720: 34899,
					36721: 36848,
					36722: 20426,
					36723: 23803,
					36724: 26149,
					36725: 30636,
					36726: 31459,
					36727: 33308,
					36728: 39423,
					36729: 20934,
					36730: 24490,
					36731: 26092,
					36732: 26991,
					36733: 27529,
					36734: 28147,
					36736: 28310,
					36737: 28516,
					36738: 30462,
					36739: 32020,
					36740: 24033,
					36741: 36981,
					36742: 37255,
					36743: 38918,
					36744: 20966,
					36745: 21021,
					36746: 25152,
					36747: 26257,
					36748: 26329,
					36749: 28186,
					36750: 24246,
					36751: 32210,
					36752: 32626,
					36753: 26360,
					36754: 34223,
					36755: 34295,
					36756: 35576,
					36757: 21161,
					36758: 21465,
					36759: 22899,
					36760: 24207,
					36761: 24464,
					36762: 24661,
					36763: 37604,
					36764: 38500,
					36765: 20663,
					36766: 20767,
					36767: 21213,
					36768: 21280,
					36769: 21319,
					36770: 21484,
					36771: 21736,
					36772: 21830,
					36773: 21809,
					36774: 22039,
					36775: 22888,
					36776: 22974,
					36777: 23100,
					36778: 23477,
					36779: 23558,
					36780: 23567,
					36781: 23569,
					36782: 23578,
					36783: 24196,
					36784: 24202,
					36785: 24288,
					36786: 24432,
					36787: 25215,
					36788: 25220,
					36789: 25307,
					36790: 25484,
					36791: 25463,
					36792: 26119,
					36793: 26124,
					36794: 26157,
					36795: 26230,
					36796: 26494,
					36797: 26786,
					36798: 27167,
					36799: 27189,
					36800: 27836,
					36801: 28040,
					36802: 28169,
					36803: 28248,
					36804: 28988,
					36805: 28966,
					36806: 29031,
					36807: 30151,
					36808: 30465,
					36809: 30813,
					36810: 30977,
					36811: 31077,
					36812: 31216,
					36813: 31456,
					36814: 31505,
					36815: 31911,
					36816: 32057,
					36817: 32918,
					36818: 33750,
					36819: 33931,
					36820: 34121,
					36821: 34909,
					36822: 35059,
					36823: 35359,
					36824: 35388,
					36825: 35412,
					36826: 35443,
					36827: 35937,
					36828: 36062,
					36829: 37284,
					36830: 37478,
					36831: 37758,
					36832: 37912,
					36833: 38556,
					36834: 38808,
					36835: 19978,
					36836: 19976,
					36837: 19998,
					36838: 20055,
					36839: 20887,
					36840: 21104,
					36841: 22478,
					36842: 22580,
					36843: 22732,
					36844: 23330,
					36845: 24120,
					36846: 24773,
					36847: 25854,
					36848: 26465,
					36849: 26454,
					36850: 27972,
					36851: 29366,
					36852: 30067,
					36853: 31331,
					36854: 33976,
					36855: 35698,
					36856: 37304,
					36857: 37664,
					36858: 22065,
					36859: 22516,
					36860: 39166,
					36928: 25325,
					36929: 26893,
					36930: 27542,
					36931: 29165,
					36932: 32340,
					36933: 32887,
					36934: 33394,
					36935: 35302,
					36936: 39135,
					36937: 34645,
					36938: 36785,
					36939: 23611,
					36940: 20280,
					36941: 20449,
					36942: 20405,
					36943: 21767,
					36944: 23072,
					36945: 23517,
					36946: 23529,
					36947: 24515,
					36948: 24910,
					36949: 25391,
					36950: 26032,
					36951: 26187,
					36952: 26862,
					36953: 27035,
					36954: 28024,
					36955: 28145,
					36956: 30003,
					36957: 30137,
					36958: 30495,
					36959: 31070,
					36960: 31206,
					36961: 32051,
					36962: 33251,
					36963: 33455,
					36964: 34218,
					36965: 35242,
					36966: 35386,
					36967: 36523,
					36968: 36763,
					36969: 36914,
					36970: 37341,
					36971: 38663,
					36972: 20154,
					36973: 20161,
					36974: 20995,
					36975: 22645,
					36976: 22764,
					36977: 23563,
					36978: 29978,
					36979: 23613,
					36980: 33102,
					36981: 35338,
					36982: 36805,
					36983: 38499,
					36984: 38765,
					36985: 31525,
					36986: 35535,
					36987: 38920,
					36988: 37218,
					36989: 22259,
					36990: 21416,
					36992: 36887,
					36993: 21561,
					36994: 22402,
					36995: 24101,
					36996: 25512,
					36997: 27700,
					36998: 28810,
					36999: 30561,
					37e3: 31883,
					37001: 32736,
					37002: 34928,
					37003: 36930,
					37004: 37204,
					37005: 37648,
					37006: 37656,
					37007: 38543,
					37008: 29790,
					37009: 39620,
					37010: 23815,
					37011: 23913,
					37012: 25968,
					37013: 26530,
					37014: 36264,
					37015: 38619,
					37016: 25454,
					37017: 26441,
					37018: 26905,
					37019: 33733,
					37020: 38935,
					37021: 38592,
					37022: 35070,
					37023: 28548,
					37024: 25722,
					37025: 23544,
					37026: 19990,
					37027: 28716,
					37028: 30045,
					37029: 26159,
					37030: 20932,
					37031: 21046,
					37032: 21218,
					37033: 22995,
					37034: 24449,
					37035: 24615,
					37036: 25104,
					37037: 25919,
					37038: 25972,
					37039: 26143,
					37040: 26228,
					37041: 26866,
					37042: 26646,
					37043: 27491,
					37044: 28165,
					37045: 29298,
					37046: 29983,
					37047: 30427,
					37048: 31934,
					37049: 32854,
					37050: 22768,
					37051: 35069,
					37052: 35199,
					37053: 35488,
					37054: 35475,
					37055: 35531,
					37056: 36893,
					37057: 37266,
					37058: 38738,
					37059: 38745,
					37060: 25993,
					37061: 31246,
					37062: 33030,
					37063: 38587,
					37064: 24109,
					37065: 24796,
					37066: 25114,
					37067: 26021,
					37068: 26132,
					37069: 26512,
					37070: 30707,
					37071: 31309,
					37072: 31821,
					37073: 32318,
					37074: 33034,
					37075: 36012,
					37076: 36196,
					37077: 36321,
					37078: 36447,
					37079: 30889,
					37080: 20999,
					37081: 25305,
					37082: 25509,
					37083: 25666,
					37084: 25240,
					37085: 35373,
					37086: 31363,
					37087: 31680,
					37088: 35500,
					37089: 38634,
					37090: 32118,
					37091: 33292,
					37092: 34633,
					37093: 20185,
					37094: 20808,
					37095: 21315,
					37096: 21344,
					37097: 23459,
					37098: 23554,
					37099: 23574,
					37100: 24029,
					37101: 25126,
					37102: 25159,
					37103: 25776,
					37104: 26643,
					37105: 26676,
					37106: 27849,
					37107: 27973,
					37108: 27927,
					37109: 26579,
					37110: 28508,
					37111: 29006,
					37112: 29053,
					37113: 26059,
					37114: 31359,
					37115: 31661,
					37116: 32218,
					37184: 32330,
					37185: 32680,
					37186: 33146,
					37187: 33307,
					37188: 33337,
					37189: 34214,
					37190: 35438,
					37191: 36046,
					37192: 36341,
					37193: 36984,
					37194: 36983,
					37195: 37549,
					37196: 37521,
					37197: 38275,
					37198: 39854,
					37199: 21069,
					37200: 21892,
					37201: 28472,
					37202: 28982,
					37203: 20840,
					37204: 31109,
					37205: 32341,
					37206: 33203,
					37207: 31950,
					37208: 22092,
					37209: 22609,
					37210: 23720,
					37211: 25514,
					37212: 26366,
					37213: 26365,
					37214: 26970,
					37215: 29401,
					37216: 30095,
					37217: 30094,
					37218: 30990,
					37219: 31062,
					37220: 31199,
					37221: 31895,
					37222: 32032,
					37223: 32068,
					37224: 34311,
					37225: 35380,
					37226: 38459,
					37227: 36961,
					37228: 40736,
					37229: 20711,
					37230: 21109,
					37231: 21452,
					37232: 21474,
					37233: 20489,
					37234: 21930,
					37235: 22766,
					37236: 22863,
					37237: 29245,
					37238: 23435,
					37239: 23652,
					37240: 21277,
					37241: 24803,
					37242: 24819,
					37243: 25436,
					37244: 25475,
					37245: 25407,
					37246: 25531,
					37248: 25805,
					37249: 26089,
					37250: 26361,
					37251: 24035,
					37252: 27085,
					37253: 27133,
					37254: 28437,
					37255: 29157,
					37256: 20105,
					37257: 30185,
					37258: 30456,
					37259: 31379,
					37260: 31967,
					37261: 32207,
					37262: 32156,
					37263: 32865,
					37264: 33609,
					37265: 33624,
					37266: 33900,
					37267: 33980,
					37268: 34299,
					37269: 35013,
					37270: 36208,
					37271: 36865,
					37272: 36973,
					37273: 37783,
					37274: 38684,
					37275: 39442,
					37276: 20687,
					37277: 22679,
					37278: 24974,
					37279: 33235,
					37280: 34101,
					37281: 36104,
					37282: 36896,
					37283: 20419,
					37284: 20596,
					37285: 21063,
					37286: 21363,
					37287: 24687,
					37288: 25417,
					37289: 26463,
					37290: 28204,
					37291: 36275,
					37292: 36895,
					37293: 20439,
					37294: 23646,
					37295: 36042,
					37296: 26063,
					37297: 32154,
					37298: 21330,
					37299: 34966,
					37300: 20854,
					37301: 25539,
					37302: 23384,
					37303: 23403,
					37304: 23562,
					37305: 25613,
					37306: 26449,
					37307: 36956,
					37308: 20182,
					37309: 22810,
					37310: 22826,
					37311: 27760,
					37312: 35409,
					37313: 21822,
					37314: 22549,
					37315: 22949,
					37316: 24816,
					37317: 25171,
					37318: 26561,
					37319: 33333,
					37320: 26965,
					37321: 38464,
					37322: 39364,
					37323: 39464,
					37324: 20307,
					37325: 22534,
					37326: 23550,
					37327: 32784,
					37328: 23729,
					37329: 24111,
					37330: 24453,
					37331: 24608,
					37332: 24907,
					37333: 25140,
					37334: 26367,
					37335: 27888,
					37336: 28382,
					37337: 32974,
					37338: 33151,
					37339: 33492,
					37340: 34955,
					37341: 36024,
					37342: 36864,
					37343: 36910,
					37344: 38538,
					37345: 40667,
					37346: 39899,
					37347: 20195,
					37348: 21488,
					37349: 22823,
					37350: 31532,
					37351: 37261,
					37352: 38988,
					37353: 40441,
					37354: 28381,
					37355: 28711,
					37356: 21331,
					37357: 21828,
					37358: 23429,
					37359: 25176,
					37360: 25246,
					37361: 25299,
					37362: 27810,
					37363: 28655,
					37364: 29730,
					37365: 35351,
					37366: 37944,
					37367: 28609,
					37368: 35582,
					37369: 33592,
					37370: 20967,
					37371: 34552,
					37372: 21482,
					37440: 21481,
					37441: 20294,
					37442: 36948,
					37443: 36784,
					37444: 22890,
					37445: 33073,
					37446: 24061,
					37447: 31466,
					37448: 36799,
					37449: 26842,
					37450: 35895,
					37451: 29432,
					37452: 40008,
					37453: 27197,
					37454: 35504,
					37455: 20025,
					37456: 21336,
					37457: 22022,
					37458: 22374,
					37459: 25285,
					37460: 25506,
					37461: 26086,
					37462: 27470,
					37463: 28129,
					37464: 28251,
					37465: 28845,
					37466: 30701,
					37467: 31471,
					37468: 31658,
					37469: 32187,
					37470: 32829,
					37471: 32966,
					37472: 34507,
					37473: 35477,
					37474: 37723,
					37475: 22243,
					37476: 22727,
					37477: 24382,
					37478: 26029,
					37479: 26262,
					37480: 27264,
					37481: 27573,
					37482: 30007,
					37483: 35527,
					37484: 20516,
					37485: 30693,
					37486: 22320,
					37487: 24347,
					37488: 24677,
					37489: 26234,
					37490: 27744,
					37491: 30196,
					37492: 31258,
					37493: 32622,
					37494: 33268,
					37495: 34584,
					37496: 36933,
					37497: 39347,
					37498: 31689,
					37499: 30044,
					37500: 31481,
					37501: 31569,
					37502: 33988,
					37504: 36880,
					37505: 31209,
					37506: 31378,
					37507: 33590,
					37508: 23265,
					37509: 30528,
					37510: 20013,
					37511: 20210,
					37512: 23449,
					37513: 24544,
					37514: 25277,
					37515: 26172,
					37516: 26609,
					37517: 27880,
					37518: 34411,
					37519: 34935,
					37520: 35387,
					37521: 37198,
					37522: 37619,
					37523: 39376,
					37524: 27159,
					37525: 28710,
					37526: 29482,
					37527: 33511,
					37528: 33879,
					37529: 36015,
					37530: 19969,
					37531: 20806,
					37532: 20939,
					37533: 21899,
					37534: 23541,
					37535: 24086,
					37536: 24115,
					37537: 24193,
					37538: 24340,
					37539: 24373,
					37540: 24427,
					37541: 24500,
					37542: 25074,
					37543: 25361,
					37544: 26274,
					37545: 26397,
					37546: 28526,
					37547: 29266,
					37548: 30010,
					37549: 30522,
					37550: 32884,
					37551: 33081,
					37552: 33144,
					37553: 34678,
					37554: 35519,
					37555: 35548,
					37556: 36229,
					37557: 36339,
					37558: 37530,
					37559: 38263,
					37560: 38914,
					37561: 40165,
					37562: 21189,
					37563: 25431,
					37564: 30452,
					37565: 26389,
					37566: 27784,
					37567: 29645,
					37568: 36035,
					37569: 37806,
					37570: 38515,
					37571: 27941,
					37572: 22684,
					37573: 26894,
					37574: 27084,
					37575: 36861,
					37576: 37786,
					37577: 30171,
					37578: 36890,
					37579: 22618,
					37580: 26626,
					37581: 25524,
					37582: 27131,
					37583: 20291,
					37584: 28460,
					37585: 26584,
					37586: 36795,
					37587: 34086,
					37588: 32180,
					37589: 37716,
					37590: 26943,
					37591: 28528,
					37592: 22378,
					37593: 22775,
					37594: 23340,
					37595: 32044,
					37596: 29226,
					37597: 21514,
					37598: 37347,
					37599: 40372,
					37600: 20141,
					37601: 20302,
					37602: 20572,
					37603: 20597,
					37604: 21059,
					37605: 35998,
					37606: 21576,
					37607: 22564,
					37608: 23450,
					37609: 24093,
					37610: 24213,
					37611: 24237,
					37612: 24311,
					37613: 24351,
					37614: 24716,
					37615: 25269,
					37616: 25402,
					37617: 25552,
					37618: 26799,
					37619: 27712,
					37620: 30855,
					37621: 31118,
					37622: 31243,
					37623: 32224,
					37624: 33351,
					37625: 35330,
					37626: 35558,
					37627: 36420,
					37628: 36883,
					37696: 37048,
					37697: 37165,
					37698: 37336,
					37699: 40718,
					37700: 27877,
					37701: 25688,
					37702: 25826,
					37703: 25973,
					37704: 28404,
					37705: 30340,
					37706: 31515,
					37707: 36969,
					37708: 37841,
					37709: 28346,
					37710: 21746,
					37711: 24505,
					37712: 25764,
					37713: 36685,
					37714: 36845,
					37715: 37444,
					37716: 20856,
					37717: 22635,
					37718: 22825,
					37719: 23637,
					37720: 24215,
					37721: 28155,
					37722: 32399,
					37723: 29980,
					37724: 36028,
					37725: 36578,
					37726: 39003,
					37727: 28857,
					37728: 20253,
					37729: 27583,
					37730: 28593,
					37731: 3e4,
					37732: 38651,
					37733: 20814,
					37734: 21520,
					37735: 22581,
					37736: 22615,
					37737: 22956,
					37738: 23648,
					37739: 24466,
					37740: 26007,
					37741: 26460,
					37742: 28193,
					37743: 30331,
					37744: 33759,
					37745: 36077,
					37746: 36884,
					37747: 37117,
					37748: 37709,
					37749: 30757,
					37750: 30778,
					37751: 21162,
					37752: 24230,
					37753: 22303,
					37754: 22900,
					37755: 24594,
					37756: 20498,
					37757: 20826,
					37758: 20908,
					37760: 20941,
					37761: 20992,
					37762: 21776,
					37763: 22612,
					37764: 22616,
					37765: 22871,
					37766: 23445,
					37767: 23798,
					37768: 23947,
					37769: 24764,
					37770: 25237,
					37771: 25645,
					37772: 26481,
					37773: 26691,
					37774: 26812,
					37775: 26847,
					37776: 30423,
					37777: 28120,
					37778: 28271,
					37779: 28059,
					37780: 28783,
					37781: 29128,
					37782: 24403,
					37783: 30168,
					37784: 31095,
					37785: 31561,
					37786: 31572,
					37787: 31570,
					37788: 31958,
					37789: 32113,
					37790: 21040,
					37791: 33891,
					37792: 34153,
					37793: 34276,
					37794: 35342,
					37795: 35588,
					37796: 35910,
					37797: 36367,
					37798: 36867,
					37799: 36879,
					37800: 37913,
					37801: 38518,
					37802: 38957,
					37803: 39472,
					37804: 38360,
					37805: 20685,
					37806: 21205,
					37807: 21516,
					37808: 22530,
					37809: 23566,
					37810: 24999,
					37811: 25758,
					37812: 27934,
					37813: 30643,
					37814: 31461,
					37815: 33012,
					37816: 33796,
					37817: 36947,
					37818: 37509,
					37819: 23776,
					37820: 40199,
					37821: 21311,
					37822: 24471,
					37823: 24499,
					37824: 28060,
					37825: 29305,
					37826: 30563,
					37827: 31167,
					37828: 31716,
					37829: 27602,
					37830: 29420,
					37831: 35501,
					37832: 26627,
					37833: 27233,
					37834: 20984,
					37835: 31361,
					37836: 26932,
					37837: 23626,
					37838: 40182,
					37839: 33515,
					37840: 23493,
					37841: 37193,
					37842: 28702,
					37843: 22136,
					37844: 23663,
					37845: 24775,
					37846: 25958,
					37847: 27788,
					37848: 35930,
					37849: 36929,
					37850: 38931,
					37851: 21585,
					37852: 26311,
					37853: 37389,
					37854: 22856,
					37855: 37027,
					37856: 20869,
					37857: 20045,
					37858: 20970,
					37859: 34201,
					37860: 35598,
					37861: 28760,
					37862: 25466,
					37863: 37707,
					37864: 26978,
					37865: 39348,
					37866: 32260,
					37867: 30071,
					37868: 21335,
					37869: 26976,
					37870: 36575,
					37871: 38627,
					37872: 27741,
					37873: 20108,
					37874: 23612,
					37875: 24336,
					37876: 36841,
					37877: 21250,
					37878: 36049,
					37879: 32905,
					37880: 34425,
					37881: 24319,
					37882: 26085,
					37883: 20083,
					37884: 20837,
					37952: 22914,
					37953: 23615,
					37954: 38894,
					37955: 20219,
					37956: 22922,
					37957: 24525,
					37958: 35469,
					37959: 28641,
					37960: 31152,
					37961: 31074,
					37962: 23527,
					37963: 33905,
					37964: 29483,
					37965: 29105,
					37966: 24180,
					37967: 24565,
					37968: 25467,
					37969: 25754,
					37970: 29123,
					37971: 31896,
					37972: 20035,
					37973: 24316,
					37974: 20043,
					37975: 22492,
					37976: 22178,
					37977: 24745,
					37978: 28611,
					37979: 32013,
					37980: 33021,
					37981: 33075,
					37982: 33215,
					37983: 36786,
					37984: 35223,
					37985: 34468,
					37986: 24052,
					37987: 25226,
					37988: 25773,
					37989: 35207,
					37990: 26487,
					37991: 27874,
					37992: 27966,
					37993: 29750,
					37994: 30772,
					37995: 23110,
					37996: 32629,
					37997: 33453,
					37998: 39340,
					37999: 20467,
					38e3: 24259,
					38001: 25309,
					38002: 25490,
					38003: 25943,
					38004: 26479,
					38005: 30403,
					38006: 29260,
					38007: 32972,
					38008: 32954,
					38009: 36649,
					38010: 37197,
					38011: 20493,
					38012: 22521,
					38013: 23186,
					38014: 26757,
					38016: 26995,
					38017: 29028,
					38018: 29437,
					38019: 36023,
					38020: 22770,
					38021: 36064,
					38022: 38506,
					38023: 36889,
					38024: 34687,
					38025: 31204,
					38026: 30695,
					38027: 33833,
					38028: 20271,
					38029: 21093,
					38030: 21338,
					38031: 25293,
					38032: 26575,
					38033: 27850,
					38034: 30333,
					38035: 31636,
					38036: 31893,
					38037: 33334,
					38038: 34180,
					38039: 36843,
					38040: 26333,
					38041: 28448,
					38042: 29190,
					38043: 32283,
					38044: 33707,
					38045: 39361,
					38046: 40614,
					38047: 20989,
					38048: 31665,
					38049: 30834,
					38050: 31672,
					38051: 32903,
					38052: 31560,
					38053: 27368,
					38054: 24161,
					38055: 32908,
					38056: 30033,
					38057: 30048,
					38058: 20843,
					38059: 37474,
					38060: 28300,
					38061: 30330,
					38062: 37271,
					38063: 39658,
					38064: 20240,
					38065: 32624,
					38066: 25244,
					38067: 31567,
					38068: 38309,
					38069: 40169,
					38070: 22138,
					38071: 22617,
					38072: 34532,
					38073: 38588,
					38074: 20276,
					38075: 21028,
					38076: 21322,
					38077: 21453,
					38078: 21467,
					38079: 24070,
					38080: 25644,
					38081: 26001,
					38082: 26495,
					38083: 27710,
					38084: 27726,
					38085: 29256,
					38086: 29359,
					38087: 29677,
					38088: 30036,
					38089: 32321,
					38090: 33324,
					38091: 34281,
					38092: 36009,
					38093: 31684,
					38094: 37318,
					38095: 29033,
					38096: 38930,
					38097: 39151,
					38098: 25405,
					38099: 26217,
					38100: 30058,
					38101: 30436,
					38102: 30928,
					38103: 34115,
					38104: 34542,
					38105: 21290,
					38106: 21329,
					38107: 21542,
					38108: 22915,
					38109: 24199,
					38110: 24444,
					38111: 24754,
					38112: 25161,
					38113: 25209,
					38114: 25259,
					38115: 26e3,
					38116: 27604,
					38117: 27852,
					38118: 30130,
					38119: 30382,
					38120: 30865,
					38121: 31192,
					38122: 32203,
					38123: 32631,
					38124: 32933,
					38125: 34987,
					38126: 35513,
					38127: 36027,
					38128: 36991,
					38129: 38750,
					38130: 39131,
					38131: 27147,
					38132: 31800,
					38133: 20633,
					38134: 23614,
					38135: 24494,
					38136: 26503,
					38137: 27608,
					38138: 29749,
					38139: 30473,
					38140: 32654,
					38208: 40763,
					38209: 26570,
					38210: 31255,
					38211: 21305,
					38212: 30091,
					38213: 39661,
					38214: 24422,
					38215: 33181,
					38216: 33777,
					38217: 32920,
					38218: 24380,
					38219: 24517,
					38220: 30050,
					38221: 31558,
					38222: 36924,
					38223: 26727,
					38224: 23019,
					38225: 23195,
					38226: 32016,
					38227: 30334,
					38228: 35628,
					38229: 20469,
					38230: 24426,
					38231: 27161,
					38232: 27703,
					38233: 28418,
					38234: 29922,
					38235: 31080,
					38236: 34920,
					38237: 35413,
					38238: 35961,
					38239: 24287,
					38240: 25551,
					38241: 30149,
					38242: 31186,
					38243: 33495,
					38244: 37672,
					38245: 37618,
					38246: 33948,
					38247: 34541,
					38248: 39981,
					38249: 21697,
					38250: 24428,
					38251: 25996,
					38252: 27996,
					38253: 28693,
					38254: 36007,
					38255: 36051,
					38256: 38971,
					38257: 25935,
					38258: 29942,
					38259: 19981,
					38260: 20184,
					38261: 22496,
					38262: 22827,
					38263: 23142,
					38264: 23500,
					38265: 20904,
					38266: 24067,
					38267: 24220,
					38268: 24598,
					38269: 25206,
					38270: 25975,
					38272: 26023,
					38273: 26222,
					38274: 28014,
					38275: 29238,
					38276: 31526,
					38277: 33104,
					38278: 33178,
					38279: 33433,
					38280: 35676,
					38281: 36e3,
					38282: 36070,
					38283: 36212,
					38284: 38428,
					38285: 38468,
					38286: 20398,
					38287: 25771,
					38288: 27494,
					38289: 33310,
					38290: 33889,
					38291: 34154,
					38292: 37096,
					38293: 23553,
					38294: 26963,
					38295: 39080,
					38296: 33914,
					38297: 34135,
					38298: 20239,
					38299: 21103,
					38300: 24489,
					38301: 24133,
					38302: 26381,
					38303: 31119,
					38304: 33145,
					38305: 35079,
					38306: 35206,
					38307: 28149,
					38308: 24343,
					38309: 25173,
					38310: 27832,
					38311: 20175,
					38312: 29289,
					38313: 39826,
					38314: 20998,
					38315: 21563,
					38316: 22132,
					38317: 22707,
					38318: 24996,
					38319: 25198,
					38320: 28954,
					38321: 22894,
					38322: 31881,
					38323: 31966,
					38324: 32027,
					38325: 38640,
					38326: 25991,
					38327: 32862,
					38328: 19993,
					38329: 20341,
					38330: 20853,
					38331: 22592,
					38332: 24163,
					38333: 24179,
					38334: 24330,
					38335: 26564,
					38336: 20006,
					38337: 34109,
					38338: 38281,
					38339: 38491,
					38340: 31859,
					38341: 38913,
					38342: 20731,
					38343: 22721,
					38344: 30294,
					38345: 30887,
					38346: 21029,
					38347: 30629,
					38348: 34065,
					38349: 31622,
					38350: 20559,
					38351: 22793,
					38352: 29255,
					38353: 31687,
					38354: 32232,
					38355: 36794,
					38356: 36820,
					38357: 36941,
					38358: 20415,
					38359: 21193,
					38360: 23081,
					38361: 24321,
					38362: 38829,
					38363: 20445,
					38364: 33303,
					38365: 37610,
					38366: 22275,
					38367: 25429,
					38368: 27497,
					38369: 29995,
					38370: 35036,
					38371: 36628,
					38372: 31298,
					38373: 21215,
					38374: 22675,
					38375: 24917,
					38376: 25098,
					38377: 26286,
					38378: 27597,
					38379: 31807,
					38380: 33769,
					38381: 20515,
					38382: 20472,
					38383: 21253,
					38384: 21574,
					38385: 22577,
					38386: 22857,
					38387: 23453,
					38388: 23792,
					38389: 23791,
					38390: 23849,
					38391: 24214,
					38392: 25265,
					38393: 25447,
					38394: 25918,
					38395: 26041,
					38396: 26379,
					38464: 27861,
					38465: 27873,
					38466: 28921,
					38467: 30770,
					38468: 32299,
					38469: 32990,
					38470: 33459,
					38471: 33804,
					38472: 34028,
					38473: 34562,
					38474: 35090,
					38475: 35370,
					38476: 35914,
					38477: 37030,
					38478: 37586,
					38479: 39165,
					38480: 40179,
					38481: 40300,
					38482: 20047,
					38483: 20129,
					38484: 20621,
					38485: 21078,
					38486: 22346,
					38487: 22952,
					38488: 24125,
					38489: 24536,
					38490: 24537,
					38491: 25151,
					38492: 26292,
					38493: 26395,
					38494: 26576,
					38495: 26834,
					38496: 20882,
					38497: 32033,
					38498: 32938,
					38499: 33192,
					38500: 35584,
					38501: 35980,
					38502: 36031,
					38503: 37502,
					38504: 38450,
					38505: 21536,
					38506: 38956,
					38507: 21271,
					38508: 20693,
					38509: 21340,
					38510: 22696,
					38511: 25778,
					38512: 26420,
					38513: 29287,
					38514: 30566,
					38515: 31302,
					38516: 37350,
					38517: 21187,
					38518: 27809,
					38519: 27526,
					38520: 22528,
					38521: 24140,
					38522: 22868,
					38523: 26412,
					38524: 32763,
					38525: 20961,
					38526: 30406,
					38528: 25705,
					38529: 30952,
					38530: 39764,
					38531: 40635,
					38532: 22475,
					38533: 22969,
					38534: 26151,
					38535: 26522,
					38536: 27598,
					38537: 21737,
					38538: 27097,
					38539: 24149,
					38540: 33180,
					38541: 26517,
					38542: 39850,
					38543: 26622,
					38544: 40018,
					38545: 26717,
					38546: 20134,
					38547: 20451,
					38548: 21448,
					38549: 25273,
					38550: 26411,
					38551: 27819,
					38552: 36804,
					38553: 20397,
					38554: 32365,
					38555: 40639,
					38556: 19975,
					38557: 24930,
					38558: 28288,
					38559: 28459,
					38560: 34067,
					38561: 21619,
					38562: 26410,
					38563: 39749,
					38564: 24051,
					38565: 31637,
					38566: 23724,
					38567: 23494,
					38568: 34588,
					38569: 28234,
					38570: 34001,
					38571: 31252,
					38572: 33032,
					38573: 22937,
					38574: 31885,
					38575: 27665,
					38576: 30496,
					38577: 21209,
					38578: 22818,
					38579: 28961,
					38580: 29279,
					38581: 30683,
					38582: 38695,
					38583: 40289,
					38584: 26891,
					38585: 23167,
					38586: 23064,
					38587: 20901,
					38588: 21517,
					38589: 21629,
					38590: 26126,
					38591: 30431,
					38592: 36855,
					38593: 37528,
					38594: 40180,
					38595: 23018,
					38596: 29277,
					38597: 28357,
					38598: 20813,
					38599: 26825,
					38600: 32191,
					38601: 32236,
					38602: 38754,
					38603: 40634,
					38604: 25720,
					38605: 27169,
					38606: 33538,
					38607: 22916,
					38608: 23391,
					38609: 27611,
					38610: 29467,
					38611: 30450,
					38612: 32178,
					38613: 32791,
					38614: 33945,
					38615: 20786,
					38616: 26408,
					38617: 40665,
					38618: 30446,
					38619: 26466,
					38620: 21247,
					38621: 39173,
					38622: 23588,
					38623: 25147,
					38624: 31870,
					38625: 36016,
					38626: 21839,
					38627: 24758,
					38628: 32011,
					38629: 38272,
					38630: 21249,
					38631: 20063,
					38632: 20918,
					38633: 22812,
					38634: 29242,
					38635: 32822,
					38636: 37326,
					38637: 24357,
					38638: 30690,
					38639: 21380,
					38640: 24441,
					38641: 32004,
					38642: 34220,
					38643: 35379,
					38644: 36493,
					38645: 38742,
					38646: 26611,
					38647: 34222,
					38648: 37971,
					38649: 24841,
					38650: 24840,
					38651: 27833,
					38652: 30290,
					38720: 35565,
					38721: 36664,
					38722: 21807,
					38723: 20305,
					38724: 20778,
					38725: 21191,
					38726: 21451,
					38727: 23461,
					38728: 24189,
					38729: 24736,
					38730: 24962,
					38731: 25558,
					38732: 26377,
					38733: 26586,
					38734: 28263,
					38735: 28044,
					38736: 29494,
					38737: 29495,
					38738: 30001,
					38739: 31056,
					38740: 35029,
					38741: 35480,
					38742: 36938,
					38743: 37009,
					38744: 37109,
					38745: 38596,
					38746: 34701,
					38747: 22805,
					38748: 20104,
					38749: 20313,
					38750: 19982,
					38751: 35465,
					38752: 36671,
					38753: 38928,
					38754: 20653,
					38755: 24188,
					38756: 22934,
					38757: 23481,
					38758: 24248,
					38759: 25562,
					38760: 25594,
					38761: 25793,
					38762: 26332,
					38763: 26954,
					38764: 27096,
					38765: 27915,
					38766: 28342,
					38767: 29076,
					38768: 29992,
					38769: 31407,
					38770: 32650,
					38771: 32768,
					38772: 33865,
					38773: 33993,
					38774: 35201,
					38775: 35617,
					38776: 36362,
					38777: 36965,
					38778: 38525,
					38779: 39178,
					38780: 24958,
					38781: 25233,
					38782: 27442,
					38784: 27779,
					38785: 28020,
					38786: 32716,
					38787: 32764,
					38788: 28096,
					38789: 32645,
					38790: 34746,
					38791: 35064,
					38792: 26469,
					38793: 33713,
					38794: 38972,
					38795: 38647,
					38796: 27931,
					38797: 32097,
					38798: 33853,
					38799: 37226,
					38800: 20081,
					38801: 21365,
					38802: 23888,
					38803: 27396,
					38804: 28651,
					38805: 34253,
					38806: 34349,
					38807: 35239,
					38808: 21033,
					38809: 21519,
					38810: 23653,
					38811: 26446,
					38812: 26792,
					38813: 29702,
					38814: 29827,
					38815: 30178,
					38816: 35023,
					38817: 35041,
					38818: 37324,
					38819: 38626,
					38820: 38520,
					38821: 24459,
					38822: 29575,
					38823: 31435,
					38824: 33870,
					38825: 25504,
					38826: 30053,
					38827: 21129,
					38828: 27969,
					38829: 28316,
					38830: 29705,
					38831: 30041,
					38832: 30827,
					38833: 31890,
					38834: 38534,
					38835: 31452,
					38836: 40845,
					38837: 20406,
					38838: 24942,
					38839: 26053,
					38840: 34396,
					38841: 20102,
					38842: 20142,
					38843: 20698,
					38844: 20001,
					38845: 20940,
					38846: 23534,
					38847: 26009,
					38848: 26753,
					38849: 28092,
					38850: 29471,
					38851: 30274,
					38852: 30637,
					38853: 31260,
					38854: 31975,
					38855: 33391,
					38856: 35538,
					38857: 36988,
					38858: 37327,
					38859: 38517,
					38860: 38936,
					38861: 21147,
					38862: 32209,
					38863: 20523,
					38864: 21400,
					38865: 26519,
					38866: 28107,
					38867: 29136,
					38868: 29747,
					38869: 33256,
					38870: 36650,
					38871: 38563,
					38872: 40023,
					38873: 40607,
					38874: 29792,
					38875: 22593,
					38876: 28057,
					38877: 32047,
					38878: 39006,
					38879: 20196,
					38880: 20278,
					38881: 20363,
					38882: 20919,
					38883: 21169,
					38884: 23994,
					38885: 24604,
					38886: 29618,
					38887: 31036,
					38888: 33491,
					38889: 37428,
					38890: 38583,
					38891: 38646,
					38892: 38666,
					38893: 40599,
					38894: 40802,
					38895: 26278,
					38896: 27508,
					38897: 21015,
					38898: 21155,
					38899: 28872,
					38900: 35010,
					38901: 24265,
					38902: 24651,
					38903: 24976,
					38904: 28451,
					38905: 29001,
					38906: 31806,
					38907: 32244,
					38908: 32879,
					38976: 34030,
					38977: 36899,
					38978: 37676,
					38979: 21570,
					38980: 39791,
					38981: 27347,
					38982: 28809,
					38983: 36034,
					38984: 36335,
					38985: 38706,
					38986: 21172,
					38987: 23105,
					38988: 24266,
					38989: 24324,
					38990: 26391,
					38991: 27004,
					38992: 27028,
					38993: 28010,
					38994: 28431,
					38995: 29282,
					38996: 29436,
					38997: 31725,
					38998: 32769,
					38999: 32894,
					39e3: 34635,
					39001: 37070,
					39002: 20845,
					39003: 40595,
					39004: 31108,
					39005: 32907,
					39006: 37682,
					39007: 35542,
					39008: 20525,
					39009: 21644,
					39010: 35441,
					39011: 27498,
					39012: 36036,
					39013: 33031,
					39014: 24785,
					39015: 26528,
					39016: 40434,
					39017: 20121,
					39018: 20120,
					39019: 39952,
					39020: 35435,
					39021: 34241,
					39022: 34152,
					39023: 26880,
					39024: 28286,
					39025: 30871,
					39026: 33109,
					39071: 24332,
					39072: 19984,
					39073: 19989,
					39074: 20010,
					39075: 20017,
					39076: 20022,
					39077: 20028,
					39078: 20031,
					39079: 20034,
					39080: 20054,
					39081: 20056,
					39082: 20098,
					39083: 20101,
					39084: 35947,
					39085: 20106,
					39086: 33298,
					39087: 24333,
					39088: 20110,
					39089: 20126,
					39090: 20127,
					39091: 20128,
					39092: 20130,
					39093: 20144,
					39094: 20147,
					39095: 20150,
					39096: 20174,
					39097: 20173,
					39098: 20164,
					39099: 20166,
					39100: 20162,
					39101: 20183,
					39102: 20190,
					39103: 20205,
					39104: 20191,
					39105: 20215,
					39106: 20233,
					39107: 20314,
					39108: 20272,
					39109: 20315,
					39110: 20317,
					39111: 20311,
					39112: 20295,
					39113: 20342,
					39114: 20360,
					39115: 20367,
					39116: 20376,
					39117: 20347,
					39118: 20329,
					39119: 20336,
					39120: 20369,
					39121: 20335,
					39122: 20358,
					39123: 20374,
					39124: 20760,
					39125: 20436,
					39126: 20447,
					39127: 20430,
					39128: 20440,
					39129: 20443,
					39130: 20433,
					39131: 20442,
					39132: 20432,
					39133: 20452,
					39134: 20453,
					39135: 20506,
					39136: 20520,
					39137: 20500,
					39138: 20522,
					39139: 20517,
					39140: 20485,
					39141: 20252,
					39142: 20470,
					39143: 20513,
					39144: 20521,
					39145: 20524,
					39146: 20478,
					39147: 20463,
					39148: 20497,
					39149: 20486,
					39150: 20547,
					39151: 20551,
					39152: 26371,
					39153: 20565,
					39154: 20560,
					39155: 20552,
					39156: 20570,
					39157: 20566,
					39158: 20588,
					39159: 20600,
					39160: 20608,
					39161: 20634,
					39162: 20613,
					39163: 20660,
					39164: 20658,
					39232: 20681,
					39233: 20682,
					39234: 20659,
					39235: 20674,
					39236: 20694,
					39237: 20702,
					39238: 20709,
					39239: 20717,
					39240: 20707,
					39241: 20718,
					39242: 20729,
					39243: 20725,
					39244: 20745,
					39245: 20737,
					39246: 20738,
					39247: 20758,
					39248: 20757,
					39249: 20756,
					39250: 20762,
					39251: 20769,
					39252: 20794,
					39253: 20791,
					39254: 20796,
					39255: 20795,
					39256: 20799,
					39257: 20800,
					39258: 20818,
					39259: 20812,
					39260: 20820,
					39261: 20834,
					39262: 31480,
					39263: 20841,
					39264: 20842,
					39265: 20846,
					39266: 20864,
					39267: 20866,
					39268: 22232,
					39269: 20876,
					39270: 20873,
					39271: 20879,
					39272: 20881,
					39273: 20883,
					39274: 20885,
					39275: 20886,
					39276: 20900,
					39277: 20902,
					39278: 20898,
					39279: 20905,
					39280: 20906,
					39281: 20907,
					39282: 20915,
					39283: 20913,
					39284: 20914,
					39285: 20912,
					39286: 20917,
					39287: 20925,
					39288: 20933,
					39289: 20937,
					39290: 20955,
					39291: 20960,
					39292: 34389,
					39293: 20969,
					39294: 20973,
					39296: 20976,
					39297: 20981,
					39298: 20990,
					39299: 20996,
					39300: 21003,
					39301: 21012,
					39302: 21006,
					39303: 21031,
					39304: 21034,
					39305: 21038,
					39306: 21043,
					39307: 21049,
					39308: 21071,
					39309: 21060,
					39310: 21067,
					39311: 21068,
					39312: 21086,
					39313: 21076,
					39314: 21098,
					39315: 21108,
					39316: 21097,
					39317: 21107,
					39318: 21119,
					39319: 21117,
					39320: 21133,
					39321: 21140,
					39322: 21138,
					39323: 21105,
					39324: 21128,
					39325: 21137,
					39326: 36776,
					39327: 36775,
					39328: 21164,
					39329: 21165,
					39330: 21180,
					39331: 21173,
					39332: 21185,
					39333: 21197,
					39334: 21207,
					39335: 21214,
					39336: 21219,
					39337: 21222,
					39338: 39149,
					39339: 21216,
					39340: 21235,
					39341: 21237,
					39342: 21240,
					39343: 21241,
					39344: 21254,
					39345: 21256,
					39346: 30008,
					39347: 21261,
					39348: 21264,
					39349: 21263,
					39350: 21269,
					39351: 21274,
					39352: 21283,
					39353: 21295,
					39354: 21297,
					39355: 21299,
					39356: 21304,
					39357: 21312,
					39358: 21318,
					39359: 21317,
					39360: 19991,
					39361: 21321,
					39362: 21325,
					39363: 20950,
					39364: 21342,
					39365: 21353,
					39366: 21358,
					39367: 22808,
					39368: 21371,
					39369: 21367,
					39370: 21378,
					39371: 21398,
					39372: 21408,
					39373: 21414,
					39374: 21413,
					39375: 21422,
					39376: 21424,
					39377: 21430,
					39378: 21443,
					39379: 31762,
					39380: 38617,
					39381: 21471,
					39382: 26364,
					39383: 29166,
					39384: 21486,
					39385: 21480,
					39386: 21485,
					39387: 21498,
					39388: 21505,
					39389: 21565,
					39390: 21568,
					39391: 21548,
					39392: 21549,
					39393: 21564,
					39394: 21550,
					39395: 21558,
					39396: 21545,
					39397: 21533,
					39398: 21582,
					39399: 21647,
					39400: 21621,
					39401: 21646,
					39402: 21599,
					39403: 21617,
					39404: 21623,
					39405: 21616,
					39406: 21650,
					39407: 21627,
					39408: 21632,
					39409: 21622,
					39410: 21636,
					39411: 21648,
					39412: 21638,
					39413: 21703,
					39414: 21666,
					39415: 21688,
					39416: 21669,
					39417: 21676,
					39418: 21700,
					39419: 21704,
					39420: 21672,
					39488: 21675,
					39489: 21698,
					39490: 21668,
					39491: 21694,
					39492: 21692,
					39493: 21720,
					39494: 21733,
					39495: 21734,
					39496: 21775,
					39497: 21780,
					39498: 21757,
					39499: 21742,
					39500: 21741,
					39501: 21754,
					39502: 21730,
					39503: 21817,
					39504: 21824,
					39505: 21859,
					39506: 21836,
					39507: 21806,
					39508: 21852,
					39509: 21829,
					39510: 21846,
					39511: 21847,
					39512: 21816,
					39513: 21811,
					39514: 21853,
					39515: 21913,
					39516: 21888,
					39517: 21679,
					39518: 21898,
					39519: 21919,
					39520: 21883,
					39521: 21886,
					39522: 21912,
					39523: 21918,
					39524: 21934,
					39525: 21884,
					39526: 21891,
					39527: 21929,
					39528: 21895,
					39529: 21928,
					39530: 21978,
					39531: 21957,
					39532: 21983,
					39533: 21956,
					39534: 21980,
					39535: 21988,
					39536: 21972,
					39537: 22036,
					39538: 22007,
					39539: 22038,
					39540: 22014,
					39541: 22013,
					39542: 22043,
					39543: 22009,
					39544: 22094,
					39545: 22096,
					39546: 29151,
					39547: 22068,
					39548: 22070,
					39549: 22066,
					39550: 22072,
					39552: 22123,
					39553: 22116,
					39554: 22063,
					39555: 22124,
					39556: 22122,
					39557: 22150,
					39558: 22144,
					39559: 22154,
					39560: 22176,
					39561: 22164,
					39562: 22159,
					39563: 22181,
					39564: 22190,
					39565: 22198,
					39566: 22196,
					39567: 22210,
					39568: 22204,
					39569: 22209,
					39570: 22211,
					39571: 22208,
					39572: 22216,
					39573: 22222,
					39574: 22225,
					39575: 22227,
					39576: 22231,
					39577: 22254,
					39578: 22265,
					39579: 22272,
					39580: 22271,
					39581: 22276,
					39582: 22281,
					39583: 22280,
					39584: 22283,
					39585: 22285,
					39586: 22291,
					39587: 22296,
					39588: 22294,
					39589: 21959,
					39590: 22300,
					39591: 22310,
					39592: 22327,
					39593: 22328,
					39594: 22350,
					39595: 22331,
					39596: 22336,
					39597: 22351,
					39598: 22377,
					39599: 22464,
					39600: 22408,
					39601: 22369,
					39602: 22399,
					39603: 22409,
					39604: 22419,
					39605: 22432,
					39606: 22451,
					39607: 22436,
					39608: 22442,
					39609: 22448,
					39610: 22467,
					39611: 22470,
					39612: 22484,
					39613: 22482,
					39614: 22483,
					39615: 22538,
					39616: 22486,
					39617: 22499,
					39618: 22539,
					39619: 22553,
					39620: 22557,
					39621: 22642,
					39622: 22561,
					39623: 22626,
					39624: 22603,
					39625: 22640,
					39626: 27584,
					39627: 22610,
					39628: 22589,
					39629: 22649,
					39630: 22661,
					39631: 22713,
					39632: 22687,
					39633: 22699,
					39634: 22714,
					39635: 22750,
					39636: 22715,
					39637: 22712,
					39638: 22702,
					39639: 22725,
					39640: 22739,
					39641: 22737,
					39642: 22743,
					39643: 22745,
					39644: 22744,
					39645: 22757,
					39646: 22748,
					39647: 22756,
					39648: 22751,
					39649: 22767,
					39650: 22778,
					39651: 22777,
					39652: 22779,
					39653: 22780,
					39654: 22781,
					39655: 22786,
					39656: 22794,
					39657: 22800,
					39658: 22811,
					39659: 26790,
					39660: 22821,
					39661: 22828,
					39662: 22829,
					39663: 22834,
					39664: 22840,
					39665: 22846,
					39666: 31442,
					39667: 22869,
					39668: 22864,
					39669: 22862,
					39670: 22874,
					39671: 22872,
					39672: 22882,
					39673: 22880,
					39674: 22887,
					39675: 22892,
					39676: 22889,
					39744: 22904,
					39745: 22913,
					39746: 22941,
					39747: 20318,
					39748: 20395,
					39749: 22947,
					39750: 22962,
					39751: 22982,
					39752: 23016,
					39753: 23004,
					39754: 22925,
					39755: 23001,
					39756: 23002,
					39757: 23077,
					39758: 23071,
					39759: 23057,
					39760: 23068,
					39761: 23049,
					39762: 23066,
					39763: 23104,
					39764: 23148,
					39765: 23113,
					39766: 23093,
					39767: 23094,
					39768: 23138,
					39769: 23146,
					39770: 23194,
					39771: 23228,
					39772: 23230,
					39773: 23243,
					39774: 23234,
					39775: 23229,
					39776: 23267,
					39777: 23255,
					39778: 23270,
					39779: 23273,
					39780: 23254,
					39781: 23290,
					39782: 23291,
					39783: 23308,
					39784: 23307,
					39785: 23318,
					39786: 23346,
					39787: 23248,
					39788: 23338,
					39789: 23350,
					39790: 23358,
					39791: 23363,
					39792: 23365,
					39793: 23360,
					39794: 23377,
					39795: 23381,
					39796: 23386,
					39797: 23387,
					39798: 23397,
					39799: 23401,
					39800: 23408,
					39801: 23411,
					39802: 23413,
					39803: 23416,
					39804: 25992,
					39805: 23418,
					39806: 23424,
					39808: 23427,
					39809: 23462,
					39810: 23480,
					39811: 23491,
					39812: 23495,
					39813: 23497,
					39814: 23508,
					39815: 23504,
					39816: 23524,
					39817: 23526,
					39818: 23522,
					39819: 23518,
					39820: 23525,
					39821: 23531,
					39822: 23536,
					39823: 23542,
					39824: 23539,
					39825: 23557,
					39826: 23559,
					39827: 23560,
					39828: 23565,
					39829: 23571,
					39830: 23584,
					39831: 23586,
					39832: 23592,
					39833: 23608,
					39834: 23609,
					39835: 23617,
					39836: 23622,
					39837: 23630,
					39838: 23635,
					39839: 23632,
					39840: 23631,
					39841: 23409,
					39842: 23660,
					39843: 23662,
					39844: 20066,
					39845: 23670,
					39846: 23673,
					39847: 23692,
					39848: 23697,
					39849: 23700,
					39850: 22939,
					39851: 23723,
					39852: 23739,
					39853: 23734,
					39854: 23740,
					39855: 23735,
					39856: 23749,
					39857: 23742,
					39858: 23751,
					39859: 23769,
					39860: 23785,
					39861: 23805,
					39862: 23802,
					39863: 23789,
					39864: 23948,
					39865: 23786,
					39866: 23819,
					39867: 23829,
					39868: 23831,
					39869: 23900,
					39870: 23839,
					39871: 23835,
					39872: 23825,
					39873: 23828,
					39874: 23842,
					39875: 23834,
					39876: 23833,
					39877: 23832,
					39878: 23884,
					39879: 23890,
					39880: 23886,
					39881: 23883,
					39882: 23916,
					39883: 23923,
					39884: 23926,
					39885: 23943,
					39886: 23940,
					39887: 23938,
					39888: 23970,
					39889: 23965,
					39890: 23980,
					39891: 23982,
					39892: 23997,
					39893: 23952,
					39894: 23991,
					39895: 23996,
					39896: 24009,
					39897: 24013,
					39898: 24019,
					39899: 24018,
					39900: 24022,
					39901: 24027,
					39902: 24043,
					39903: 24050,
					39904: 24053,
					39905: 24075,
					39906: 24090,
					39907: 24089,
					39908: 24081,
					39909: 24091,
					39910: 24118,
					39911: 24119,
					39912: 24132,
					39913: 24131,
					39914: 24128,
					39915: 24142,
					39916: 24151,
					39917: 24148,
					39918: 24159,
					39919: 24162,
					39920: 24164,
					39921: 24135,
					39922: 24181,
					39923: 24182,
					39924: 24186,
					39925: 40636,
					39926: 24191,
					39927: 24224,
					39928: 24257,
					39929: 24258,
					39930: 24264,
					39931: 24272,
					39932: 24271,
					4e4: 24278,
					40001: 24291,
					40002: 24285,
					40003: 24282,
					40004: 24283,
					40005: 24290,
					40006: 24289,
					40007: 24296,
					40008: 24297,
					40009: 24300,
					40010: 24305,
					40011: 24307,
					40012: 24304,
					40013: 24308,
					40014: 24312,
					40015: 24318,
					40016: 24323,
					40017: 24329,
					40018: 24413,
					40019: 24412,
					40020: 24331,
					40021: 24337,
					40022: 24342,
					40023: 24361,
					40024: 24365,
					40025: 24376,
					40026: 24385,
					40027: 24392,
					40028: 24396,
					40029: 24398,
					40030: 24367,
					40031: 24401,
					40032: 24406,
					40033: 24407,
					40034: 24409,
					40035: 24417,
					40036: 24429,
					40037: 24435,
					40038: 24439,
					40039: 24451,
					40040: 24450,
					40041: 24447,
					40042: 24458,
					40043: 24456,
					40044: 24465,
					40045: 24455,
					40046: 24478,
					40047: 24473,
					40048: 24472,
					40049: 24480,
					40050: 24488,
					40051: 24493,
					40052: 24508,
					40053: 24534,
					40054: 24571,
					40055: 24548,
					40056: 24568,
					40057: 24561,
					40058: 24541,
					40059: 24755,
					40060: 24575,
					40061: 24609,
					40062: 24672,
					40064: 24601,
					40065: 24592,
					40066: 24617,
					40067: 24590,
					40068: 24625,
					40069: 24603,
					40070: 24597,
					40071: 24619,
					40072: 24614,
					40073: 24591,
					40074: 24634,
					40075: 24666,
					40076: 24641,
					40077: 24682,
					40078: 24695,
					40079: 24671,
					40080: 24650,
					40081: 24646,
					40082: 24653,
					40083: 24675,
					40084: 24643,
					40085: 24676,
					40086: 24642,
					40087: 24684,
					40088: 24683,
					40089: 24665,
					40090: 24705,
					40091: 24717,
					40092: 24807,
					40093: 24707,
					40094: 24730,
					40095: 24708,
					40096: 24731,
					40097: 24726,
					40098: 24727,
					40099: 24722,
					40100: 24743,
					40101: 24715,
					40102: 24801,
					40103: 24760,
					40104: 24800,
					40105: 24787,
					40106: 24756,
					40107: 24560,
					40108: 24765,
					40109: 24774,
					40110: 24757,
					40111: 24792,
					40112: 24909,
					40113: 24853,
					40114: 24838,
					40115: 24822,
					40116: 24823,
					40117: 24832,
					40118: 24820,
					40119: 24826,
					40120: 24835,
					40121: 24865,
					40122: 24827,
					40123: 24817,
					40124: 24845,
					40125: 24846,
					40126: 24903,
					40127: 24894,
					40128: 24872,
					40129: 24871,
					40130: 24906,
					40131: 24895,
					40132: 24892,
					40133: 24876,
					40134: 24884,
					40135: 24893,
					40136: 24898,
					40137: 24900,
					40138: 24947,
					40139: 24951,
					40140: 24920,
					40141: 24921,
					40142: 24922,
					40143: 24939,
					40144: 24948,
					40145: 24943,
					40146: 24933,
					40147: 24945,
					40148: 24927,
					40149: 24925,
					40150: 24915,
					40151: 24949,
					40152: 24985,
					40153: 24982,
					40154: 24967,
					40155: 25004,
					40156: 24980,
					40157: 24986,
					40158: 24970,
					40159: 24977,
					40160: 25003,
					40161: 25006,
					40162: 25036,
					40163: 25034,
					40164: 25033,
					40165: 25079,
					40166: 25032,
					40167: 25027,
					40168: 25030,
					40169: 25018,
					40170: 25035,
					40171: 32633,
					40172: 25037,
					40173: 25062,
					40174: 25059,
					40175: 25078,
					40176: 25082,
					40177: 25076,
					40178: 25087,
					40179: 25085,
					40180: 25084,
					40181: 25086,
					40182: 25088,
					40183: 25096,
					40184: 25097,
					40185: 25101,
					40186: 25100,
					40187: 25108,
					40188: 25115,
					40256: 25118,
					40257: 25121,
					40258: 25130,
					40259: 25134,
					40260: 25136,
					40261: 25138,
					40262: 25139,
					40263: 25153,
					40264: 25166,
					40265: 25182,
					40266: 25187,
					40267: 25179,
					40268: 25184,
					40269: 25192,
					40270: 25212,
					40271: 25218,
					40272: 25225,
					40273: 25214,
					40274: 25234,
					40275: 25235,
					40276: 25238,
					40277: 25300,
					40278: 25219,
					40279: 25236,
					40280: 25303,
					40281: 25297,
					40282: 25275,
					40283: 25295,
					40284: 25343,
					40285: 25286,
					40286: 25812,
					40287: 25288,
					40288: 25308,
					40289: 25292,
					40290: 25290,
					40291: 25282,
					40292: 25287,
					40293: 25243,
					40294: 25289,
					40295: 25356,
					40296: 25326,
					40297: 25329,
					40298: 25383,
					40299: 25346,
					40300: 25352,
					40301: 25327,
					40302: 25333,
					40303: 25424,
					40304: 25406,
					40305: 25421,
					40306: 25628,
					40307: 25423,
					40308: 25494,
					40309: 25486,
					40310: 25472,
					40311: 25515,
					40312: 25462,
					40313: 25507,
					40314: 25487,
					40315: 25481,
					40316: 25503,
					40317: 25525,
					40318: 25451,
					40320: 25449,
					40321: 25534,
					40322: 25577,
					40323: 25536,
					40324: 25542,
					40325: 25571,
					40326: 25545,
					40327: 25554,
					40328: 25590,
					40329: 25540,
					40330: 25622,
					40331: 25652,
					40332: 25606,
					40333: 25619,
					40334: 25638,
					40335: 25654,
					40336: 25885,
					40337: 25623,
					40338: 25640,
					40339: 25615,
					40340: 25703,
					40341: 25711,
					40342: 25718,
					40343: 25678,
					40344: 25898,
					40345: 25749,
					40346: 25747,
					40347: 25765,
					40348: 25769,
					40349: 25736,
					40350: 25788,
					40351: 25818,
					40352: 25810,
					40353: 25797,
					40354: 25799,
					40355: 25787,
					40356: 25816,
					40357: 25794,
					40358: 25841,
					40359: 25831,
					40360: 33289,
					40361: 25824,
					40362: 25825,
					40363: 25260,
					40364: 25827,
					40365: 25839,
					40366: 25900,
					40367: 25846,
					40368: 25844,
					40369: 25842,
					40370: 25850,
					40371: 25856,
					40372: 25853,
					40373: 25880,
					40374: 25884,
					40375: 25861,
					40376: 25892,
					40377: 25891,
					40378: 25899,
					40379: 25908,
					40380: 25909,
					40381: 25911,
					40382: 25910,
					40383: 25912,
					40384: 30027,
					40385: 25928,
					40386: 25942,
					40387: 25941,
					40388: 25933,
					40389: 25944,
					40390: 25950,
					40391: 25949,
					40392: 25970,
					40393: 25976,
					40394: 25986,
					40395: 25987,
					40396: 35722,
					40397: 26011,
					40398: 26015,
					40399: 26027,
					40400: 26039,
					40401: 26051,
					40402: 26054,
					40403: 26049,
					40404: 26052,
					40405: 26060,
					40406: 26066,
					40407: 26075,
					40408: 26073,
					40409: 26080,
					40410: 26081,
					40411: 26097,
					40412: 26482,
					40413: 26122,
					40414: 26115,
					40415: 26107,
					40416: 26483,
					40417: 26165,
					40418: 26166,
					40419: 26164,
					40420: 26140,
					40421: 26191,
					40422: 26180,
					40423: 26185,
					40424: 26177,
					40425: 26206,
					40426: 26205,
					40427: 26212,
					40428: 26215,
					40429: 26216,
					40430: 26207,
					40431: 26210,
					40432: 26224,
					40433: 26243,
					40434: 26248,
					40435: 26254,
					40436: 26249,
					40437: 26244,
					40438: 26264,
					40439: 26269,
					40440: 26305,
					40441: 26297,
					40442: 26313,
					40443: 26302,
					40444: 26300,
					40512: 26308,
					40513: 26296,
					40514: 26326,
					40515: 26330,
					40516: 26336,
					40517: 26175,
					40518: 26342,
					40519: 26345,
					40520: 26352,
					40521: 26357,
					40522: 26359,
					40523: 26383,
					40524: 26390,
					40525: 26398,
					40526: 26406,
					40527: 26407,
					40528: 38712,
					40529: 26414,
					40530: 26431,
					40531: 26422,
					40532: 26433,
					40533: 26424,
					40534: 26423,
					40535: 26438,
					40536: 26462,
					40537: 26464,
					40538: 26457,
					40539: 26467,
					40540: 26468,
					40541: 26505,
					40542: 26480,
					40543: 26537,
					40544: 26492,
					40545: 26474,
					40546: 26508,
					40547: 26507,
					40548: 26534,
					40549: 26529,
					40550: 26501,
					40551: 26551,
					40552: 26607,
					40553: 26548,
					40554: 26604,
					40555: 26547,
					40556: 26601,
					40557: 26552,
					40558: 26596,
					40559: 26590,
					40560: 26589,
					40561: 26594,
					40562: 26606,
					40563: 26553,
					40564: 26574,
					40565: 26566,
					40566: 26599,
					40567: 27292,
					40568: 26654,
					40569: 26694,
					40570: 26665,
					40571: 26688,
					40572: 26701,
					40573: 26674,
					40574: 26702,
					40576: 26803,
					40577: 26667,
					40578: 26713,
					40579: 26723,
					40580: 26743,
					40581: 26751,
					40582: 26783,
					40583: 26767,
					40584: 26797,
					40585: 26772,
					40586: 26781,
					40587: 26779,
					40588: 26755,
					40589: 27310,
					40590: 26809,
					40591: 26740,
					40592: 26805,
					40593: 26784,
					40594: 26810,
					40595: 26895,
					40596: 26765,
					40597: 26750,
					40598: 26881,
					40599: 26826,
					40600: 26888,
					40601: 26840,
					40602: 26914,
					40603: 26918,
					40604: 26849,
					40605: 26892,
					40606: 26829,
					40607: 26836,
					40608: 26855,
					40609: 26837,
					40610: 26934,
					40611: 26898,
					40612: 26884,
					40613: 26839,
					40614: 26851,
					40615: 26917,
					40616: 26873,
					40617: 26848,
					40618: 26863,
					40619: 26920,
					40620: 26922,
					40621: 26906,
					40622: 26915,
					40623: 26913,
					40624: 26822,
					40625: 27001,
					40626: 26999,
					40627: 26972,
					40628: 27e3,
					40629: 26987,
					40630: 26964,
					40631: 27006,
					40632: 26990,
					40633: 26937,
					40634: 26996,
					40635: 26941,
					40636: 26969,
					40637: 26928,
					40638: 26977,
					40639: 26974,
					40640: 26973,
					40641: 27009,
					40642: 26986,
					40643: 27058,
					40644: 27054,
					40645: 27088,
					40646: 27071,
					40647: 27073,
					40648: 27091,
					40649: 27070,
					40650: 27086,
					40651: 23528,
					40652: 27082,
					40653: 27101,
					40654: 27067,
					40655: 27075,
					40656: 27047,
					40657: 27182,
					40658: 27025,
					40659: 27040,
					40660: 27036,
					40661: 27029,
					40662: 27060,
					40663: 27102,
					40664: 27112,
					40665: 27138,
					40666: 27163,
					40667: 27135,
					40668: 27402,
					40669: 27129,
					40670: 27122,
					40671: 27111,
					40672: 27141,
					40673: 27057,
					40674: 27166,
					40675: 27117,
					40676: 27156,
					40677: 27115,
					40678: 27146,
					40679: 27154,
					40680: 27329,
					40681: 27171,
					40682: 27155,
					40683: 27204,
					40684: 27148,
					40685: 27250,
					40686: 27190,
					40687: 27256,
					40688: 27207,
					40689: 27234,
					40690: 27225,
					40691: 27238,
					40692: 27208,
					40693: 27192,
					40694: 27170,
					40695: 27280,
					40696: 27277,
					40697: 27296,
					40698: 27268,
					40699: 27298,
					40700: 27299,
					40768: 27287,
					40769: 34327,
					40770: 27323,
					40771: 27331,
					40772: 27330,
					40773: 27320,
					40774: 27315,
					40775: 27308,
					40776: 27358,
					40777: 27345,
					40778: 27359,
					40779: 27306,
					40780: 27354,
					40781: 27370,
					40782: 27387,
					40783: 27397,
					40784: 34326,
					40785: 27386,
					40786: 27410,
					40787: 27414,
					40788: 39729,
					40789: 27423,
					40790: 27448,
					40791: 27447,
					40792: 30428,
					40793: 27449,
					40794: 39150,
					40795: 27463,
					40796: 27459,
					40797: 27465,
					40798: 27472,
					40799: 27481,
					40800: 27476,
					40801: 27483,
					40802: 27487,
					40803: 27489,
					40804: 27512,
					40805: 27513,
					40806: 27519,
					40807: 27520,
					40808: 27524,
					40809: 27523,
					40810: 27533,
					40811: 27544,
					40812: 27541,
					40813: 27550,
					40814: 27556,
					40815: 27562,
					40816: 27563,
					40817: 27567,
					40818: 27570,
					40819: 27569,
					40820: 27571,
					40821: 27575,
					40822: 27580,
					40823: 27590,
					40824: 27595,
					40825: 27603,
					40826: 27615,
					40827: 27628,
					40828: 27627,
					40829: 27635,
					40830: 27631,
					40832: 40638,
					40833: 27656,
					40834: 27667,
					40835: 27668,
					40836: 27675,
					40837: 27684,
					40838: 27683,
					40839: 27742,
					40840: 27733,
					40841: 27746,
					40842: 27754,
					40843: 27778,
					40844: 27789,
					40845: 27802,
					40846: 27777,
					40847: 27803,
					40848: 27774,
					40849: 27752,
					40850: 27763,
					40851: 27794,
					40852: 27792,
					40853: 27844,
					40854: 27889,
					40855: 27859,
					40856: 27837,
					40857: 27863,
					40858: 27845,
					40859: 27869,
					40860: 27822,
					40861: 27825,
					40862: 27838,
					40863: 27834,
					40864: 27867,
					40865: 27887,
					40866: 27865,
					40867: 27882,
					40868: 27935,
					40869: 34893,
					40870: 27958,
					40871: 27947,
					40872: 27965,
					40873: 27960,
					40874: 27929,
					40875: 27957,
					40876: 27955,
					40877: 27922,
					40878: 27916,
					40879: 28003,
					40880: 28051,
					40881: 28004,
					40882: 27994,
					40883: 28025,
					40884: 27993,
					40885: 28046,
					40886: 28053,
					40887: 28644,
					40888: 28037,
					40889: 28153,
					40890: 28181,
					40891: 28170,
					40892: 28085,
					40893: 28103,
					40894: 28134,
					40895: 28088,
					40896: 28102,
					40897: 28140,
					40898: 28126,
					40899: 28108,
					40900: 28136,
					40901: 28114,
					40902: 28101,
					40903: 28154,
					40904: 28121,
					40905: 28132,
					40906: 28117,
					40907: 28138,
					40908: 28142,
					40909: 28205,
					40910: 28270,
					40911: 28206,
					40912: 28185,
					40913: 28274,
					40914: 28255,
					40915: 28222,
					40916: 28195,
					40917: 28267,
					40918: 28203,
					40919: 28278,
					40920: 28237,
					40921: 28191,
					40922: 28227,
					40923: 28218,
					40924: 28238,
					40925: 28196,
					40926: 28415,
					40927: 28189,
					40928: 28216,
					40929: 28290,
					40930: 28330,
					40931: 28312,
					40932: 28361,
					40933: 28343,
					40934: 28371,
					40935: 28349,
					40936: 28335,
					40937: 28356,
					40938: 28338,
					40939: 28372,
					40940: 28373,
					40941: 28303,
					40942: 28325,
					40943: 28354,
					40944: 28319,
					40945: 28481,
					40946: 28433,
					40947: 28748,
					40948: 28396,
					40949: 28408,
					40950: 28414,
					40951: 28479,
					40952: 28402,
					40953: 28465,
					40954: 28399,
					40955: 28466,
					40956: 28364,
					161: 65377,
					162: 65378,
					163: 65379,
					164: 65380,
					165: 65381,
					166: 65382,
					167: 65383,
					168: 65384,
					169: 65385,
					170: 65386,
					171: 65387,
					172: 65388,
					173: 65389,
					174: 65390,
					175: 65391,
					176: 65392,
					177: 65393,
					178: 65394,
					179: 65395,
					180: 65396,
					181: 65397,
					182: 65398,
					183: 65399,
					184: 65400,
					185: 65401,
					186: 65402,
					187: 65403,
					188: 65404,
					189: 65405,
					190: 65406,
					191: 65407,
					192: 65408,
					193: 65409,
					194: 65410,
					195: 65411,
					196: 65412,
					197: 65413,
					198: 65414,
					199: 65415,
					200: 65416,
					201: 65417,
					202: 65418,
					203: 65419,
					204: 65420,
					205: 65421,
					206: 65422,
					207: 65423,
					208: 65424,
					209: 65425,
					210: 65426,
					211: 65427,
					212: 65428,
					213: 65429,
					214: 65430,
					215: 65431,
					216: 65432,
					217: 65433,
					218: 65434,
					219: 65435,
					220: 65436,
					221: 65437,
					222: 65438,
					223: 65439,
					57408: 28478,
					57409: 28435,
					57410: 28407,
					57411: 28550,
					57412: 28538,
					57413: 28536,
					57414: 28545,
					57415: 28544,
					57416: 28527,
					57417: 28507,
					57418: 28659,
					57419: 28525,
					57420: 28546,
					57421: 28540,
					57422: 28504,
					57423: 28558,
					57424: 28561,
					57425: 28610,
					57426: 28518,
					57427: 28595,
					57428: 28579,
					57429: 28577,
					57430: 28580,
					57431: 28601,
					57432: 28614,
					57433: 28586,
					57434: 28639,
					57435: 28629,
					57436: 28652,
					57437: 28628,
					57438: 28632,
					57439: 28657,
					57440: 28654,
					57441: 28635,
					57442: 28681,
					57443: 28683,
					57444: 28666,
					57445: 28689,
					57446: 28673,
					57447: 28687,
					57448: 28670,
					57449: 28699,
					57450: 28698,
					57451: 28532,
					57452: 28701,
					57453: 28696,
					57454: 28703,
					57455: 28720,
					57456: 28734,
					57457: 28722,
					57458: 28753,
					57459: 28771,
					57460: 28825,
					57461: 28818,
					57462: 28847,
					57463: 28913,
					57464: 28844,
					57465: 28856,
					57466: 28851,
					57467: 28846,
					57468: 28895,
					57469: 28875,
					57470: 28893,
					57472: 28889,
					57473: 28937,
					57474: 28925,
					57475: 28956,
					57476: 28953,
					57477: 29029,
					57478: 29013,
					57479: 29064,
					57480: 29030,
					57481: 29026,
					57482: 29004,
					57483: 29014,
					57484: 29036,
					57485: 29071,
					57486: 29179,
					57487: 29060,
					57488: 29077,
					57489: 29096,
					57490: 29100,
					57491: 29143,
					57492: 29113,
					57493: 29118,
					57494: 29138,
					57495: 29129,
					57496: 29140,
					57497: 29134,
					57498: 29152,
					57499: 29164,
					57500: 29159,
					57501: 29173,
					57502: 29180,
					57503: 29177,
					57504: 29183,
					57505: 29197,
					57506: 29200,
					57507: 29211,
					57508: 29224,
					57509: 29229,
					57510: 29228,
					57511: 29232,
					57512: 29234,
					57513: 29243,
					57514: 29244,
					57515: 29247,
					57516: 29248,
					57517: 29254,
					57518: 29259,
					57519: 29272,
					57520: 29300,
					57521: 29310,
					57522: 29314,
					57523: 29313,
					57524: 29319,
					57525: 29330,
					57526: 29334,
					57527: 29346,
					57528: 29351,
					57529: 29369,
					57530: 29362,
					57531: 29379,
					57532: 29382,
					57533: 29380,
					57534: 29390,
					57535: 29394,
					57536: 29410,
					57537: 29408,
					57538: 29409,
					57539: 29433,
					57540: 29431,
					57541: 20495,
					57542: 29463,
					57543: 29450,
					57544: 29468,
					57545: 29462,
					57546: 29469,
					57547: 29492,
					57548: 29487,
					57549: 29481,
					57550: 29477,
					57551: 29502,
					57552: 29518,
					57553: 29519,
					57554: 40664,
					57555: 29527,
					57556: 29546,
					57557: 29544,
					57558: 29552,
					57559: 29560,
					57560: 29557,
					57561: 29563,
					57562: 29562,
					57563: 29640,
					57564: 29619,
					57565: 29646,
					57566: 29627,
					57567: 29632,
					57568: 29669,
					57569: 29678,
					57570: 29662,
					57571: 29858,
					57572: 29701,
					57573: 29807,
					57574: 29733,
					57575: 29688,
					57576: 29746,
					57577: 29754,
					57578: 29781,
					57579: 29759,
					57580: 29791,
					57581: 29785,
					57582: 29761,
					57583: 29788,
					57584: 29801,
					57585: 29808,
					57586: 29795,
					57587: 29802,
					57588: 29814,
					57589: 29822,
					57590: 29835,
					57591: 29854,
					57592: 29863,
					57593: 29898,
					57594: 29903,
					57595: 29908,
					57596: 29681,
					57664: 29920,
					57665: 29923,
					57666: 29927,
					57667: 29929,
					57668: 29934,
					57669: 29938,
					57670: 29936,
					57671: 29937,
					57672: 29944,
					57673: 29943,
					57674: 29956,
					57675: 29955,
					57676: 29957,
					57677: 29964,
					57678: 29966,
					57679: 29965,
					57680: 29973,
					57681: 29971,
					57682: 29982,
					57683: 29990,
					57684: 29996,
					57685: 30012,
					57686: 30020,
					57687: 30029,
					57688: 30026,
					57689: 30025,
					57690: 30043,
					57691: 30022,
					57692: 30042,
					57693: 30057,
					57694: 30052,
					57695: 30055,
					57696: 30059,
					57697: 30061,
					57698: 30072,
					57699: 30070,
					57700: 30086,
					57701: 30087,
					57702: 30068,
					57703: 30090,
					57704: 30089,
					57705: 30082,
					57706: 30100,
					57707: 30106,
					57708: 30109,
					57709: 30117,
					57710: 30115,
					57711: 30146,
					57712: 30131,
					57713: 30147,
					57714: 30133,
					57715: 30141,
					57716: 30136,
					57717: 30140,
					57718: 30129,
					57719: 30157,
					57720: 30154,
					57721: 30162,
					57722: 30169,
					57723: 30179,
					57724: 30174,
					57725: 30206,
					57726: 30207,
					57728: 30204,
					57729: 30209,
					57730: 30192,
					57731: 30202,
					57732: 30194,
					57733: 30195,
					57734: 30219,
					57735: 30221,
					57736: 30217,
					57737: 30239,
					57738: 30247,
					57739: 30240,
					57740: 30241,
					57741: 30242,
					57742: 30244,
					57743: 30260,
					57744: 30256,
					57745: 30267,
					57746: 30279,
					57747: 30280,
					57748: 30278,
					57749: 30300,
					57750: 30296,
					57751: 30305,
					57752: 30306,
					57753: 30312,
					57754: 30313,
					57755: 30314,
					57756: 30311,
					57757: 30316,
					57758: 30320,
					57759: 30322,
					57760: 30326,
					57761: 30328,
					57762: 30332,
					57763: 30336,
					57764: 30339,
					57765: 30344,
					57766: 30347,
					57767: 30350,
					57768: 30358,
					57769: 30355,
					57770: 30361,
					57771: 30362,
					57772: 30384,
					57773: 30388,
					57774: 30392,
					57775: 30393,
					57776: 30394,
					57777: 30402,
					57778: 30413,
					57779: 30422,
					57780: 30418,
					57781: 30430,
					57782: 30433,
					57783: 30437,
					57784: 30439,
					57785: 30442,
					57786: 34351,
					57787: 30459,
					57788: 30472,
					57789: 30471,
					57790: 30468,
					57791: 30505,
					57792: 30500,
					57793: 30494,
					57794: 30501,
					57795: 30502,
					57796: 30491,
					57797: 30519,
					57798: 30520,
					57799: 30535,
					57800: 30554,
					57801: 30568,
					57802: 30571,
					57803: 30555,
					57804: 30565,
					57805: 30591,
					57806: 30590,
					57807: 30585,
					57808: 30606,
					57809: 30603,
					57810: 30609,
					57811: 30624,
					57812: 30622,
					57813: 30640,
					57814: 30646,
					57815: 30649,
					57816: 30655,
					57817: 30652,
					57818: 30653,
					57819: 30651,
					57820: 30663,
					57821: 30669,
					57822: 30679,
					57823: 30682,
					57824: 30684,
					57825: 30691,
					57826: 30702,
					57827: 30716,
					57828: 30732,
					57829: 30738,
					57830: 31014,
					57831: 30752,
					57832: 31018,
					57833: 30789,
					57834: 30862,
					57835: 30836,
					57836: 30854,
					57837: 30844,
					57838: 30874,
					57839: 30860,
					57840: 30883,
					57841: 30901,
					57842: 30890,
					57843: 30895,
					57844: 30929,
					57845: 30918,
					57846: 30923,
					57847: 30932,
					57848: 30910,
					57849: 30908,
					57850: 30917,
					57851: 30922,
					57852: 30956,
					57920: 30951,
					57921: 30938,
					57922: 30973,
					57923: 30964,
					57924: 30983,
					57925: 30994,
					57926: 30993,
					57927: 31001,
					57928: 31020,
					57929: 31019,
					57930: 31040,
					57931: 31072,
					57932: 31063,
					57933: 31071,
					57934: 31066,
					57935: 31061,
					57936: 31059,
					57937: 31098,
					57938: 31103,
					57939: 31114,
					57940: 31133,
					57941: 31143,
					57942: 40779,
					57943: 31146,
					57944: 31150,
					57945: 31155,
					57946: 31161,
					57947: 31162,
					57948: 31177,
					57949: 31189,
					57950: 31207,
					57951: 31212,
					57952: 31201,
					57953: 31203,
					57954: 31240,
					57955: 31245,
					57956: 31256,
					57957: 31257,
					57958: 31264,
					57959: 31263,
					57960: 31104,
					57961: 31281,
					57962: 31291,
					57963: 31294,
					57964: 31287,
					57965: 31299,
					57966: 31319,
					57967: 31305,
					57968: 31329,
					57969: 31330,
					57970: 31337,
					57971: 40861,
					57972: 31344,
					57973: 31353,
					57974: 31357,
					57975: 31368,
					57976: 31383,
					57977: 31381,
					57978: 31384,
					57979: 31382,
					57980: 31401,
					57981: 31432,
					57982: 31408,
					57984: 31414,
					57985: 31429,
					57986: 31428,
					57987: 31423,
					57988: 36995,
					57989: 31431,
					57990: 31434,
					57991: 31437,
					57992: 31439,
					57993: 31445,
					57994: 31443,
					57995: 31449,
					57996: 31450,
					57997: 31453,
					57998: 31457,
					57999: 31458,
					58e3: 31462,
					58001: 31469,
					58002: 31472,
					58003: 31490,
					58004: 31503,
					58005: 31498,
					58006: 31494,
					58007: 31539,
					58008: 31512,
					58009: 31513,
					58010: 31518,
					58011: 31541,
					58012: 31528,
					58013: 31542,
					58014: 31568,
					58015: 31610,
					58016: 31492,
					58017: 31565,
					58018: 31499,
					58019: 31564,
					58020: 31557,
					58021: 31605,
					58022: 31589,
					58023: 31604,
					58024: 31591,
					58025: 31600,
					58026: 31601,
					58027: 31596,
					58028: 31598,
					58029: 31645,
					58030: 31640,
					58031: 31647,
					58032: 31629,
					58033: 31644,
					58034: 31642,
					58035: 31627,
					58036: 31634,
					58037: 31631,
					58038: 31581,
					58039: 31641,
					58040: 31691,
					58041: 31681,
					58042: 31692,
					58043: 31695,
					58044: 31668,
					58045: 31686,
					58046: 31709,
					58047: 31721,
					58048: 31761,
					58049: 31764,
					58050: 31718,
					58051: 31717,
					58052: 31840,
					58053: 31744,
					58054: 31751,
					58055: 31763,
					58056: 31731,
					58057: 31735,
					58058: 31767,
					58059: 31757,
					58060: 31734,
					58061: 31779,
					58062: 31783,
					58063: 31786,
					58064: 31775,
					58065: 31799,
					58066: 31787,
					58067: 31805,
					58068: 31820,
					58069: 31811,
					58070: 31828,
					58071: 31823,
					58072: 31808,
					58073: 31824,
					58074: 31832,
					58075: 31839,
					58076: 31844,
					58077: 31830,
					58078: 31845,
					58079: 31852,
					58080: 31861,
					58081: 31875,
					58082: 31888,
					58083: 31908,
					58084: 31917,
					58085: 31906,
					58086: 31915,
					58087: 31905,
					58088: 31912,
					58089: 31923,
					58090: 31922,
					58091: 31921,
					58092: 31918,
					58093: 31929,
					58094: 31933,
					58095: 31936,
					58096: 31941,
					58097: 31938,
					58098: 31960,
					58099: 31954,
					58100: 31964,
					58101: 31970,
					58102: 39739,
					58103: 31983,
					58104: 31986,
					58105: 31988,
					58106: 31990,
					58107: 31994,
					58108: 32006,
					58176: 32002,
					58177: 32028,
					58178: 32021,
					58179: 32010,
					58180: 32069,
					58181: 32075,
					58182: 32046,
					58183: 32050,
					58184: 32063,
					58185: 32053,
					58186: 32070,
					58187: 32115,
					58188: 32086,
					58189: 32078,
					58190: 32114,
					58191: 32104,
					58192: 32110,
					58193: 32079,
					58194: 32099,
					58195: 32147,
					58196: 32137,
					58197: 32091,
					58198: 32143,
					58199: 32125,
					58200: 32155,
					58201: 32186,
					58202: 32174,
					58203: 32163,
					58204: 32181,
					58205: 32199,
					58206: 32189,
					58207: 32171,
					58208: 32317,
					58209: 32162,
					58210: 32175,
					58211: 32220,
					58212: 32184,
					58213: 32159,
					58214: 32176,
					58215: 32216,
					58216: 32221,
					58217: 32228,
					58218: 32222,
					58219: 32251,
					58220: 32242,
					58221: 32225,
					58222: 32261,
					58223: 32266,
					58224: 32291,
					58225: 32289,
					58226: 32274,
					58227: 32305,
					58228: 32287,
					58229: 32265,
					58230: 32267,
					58231: 32290,
					58232: 32326,
					58233: 32358,
					58234: 32315,
					58235: 32309,
					58236: 32313,
					58237: 32323,
					58238: 32311,
					58240: 32306,
					58241: 32314,
					58242: 32359,
					58243: 32349,
					58244: 32342,
					58245: 32350,
					58246: 32345,
					58247: 32346,
					58248: 32377,
					58249: 32362,
					58250: 32361,
					58251: 32380,
					58252: 32379,
					58253: 32387,
					58254: 32213,
					58255: 32381,
					58256: 36782,
					58257: 32383,
					58258: 32392,
					58259: 32393,
					58260: 32396,
					58261: 32402,
					58262: 32400,
					58263: 32403,
					58264: 32404,
					58265: 32406,
					58266: 32398,
					58267: 32411,
					58268: 32412,
					58269: 32568,
					58270: 32570,
					58271: 32581,
					58272: 32588,
					58273: 32589,
					58274: 32590,
					58275: 32592,
					58276: 32593,
					58277: 32597,
					58278: 32596,
					58279: 32600,
					58280: 32607,
					58281: 32608,
					58282: 32616,
					58283: 32617,
					58284: 32615,
					58285: 32632,
					58286: 32642,
					58287: 32646,
					58288: 32643,
					58289: 32648,
					58290: 32647,
					58291: 32652,
					58292: 32660,
					58293: 32670,
					58294: 32669,
					58295: 32666,
					58296: 32675,
					58297: 32687,
					58298: 32690,
					58299: 32697,
					58300: 32686,
					58301: 32694,
					58302: 32696,
					58303: 35697,
					58304: 32709,
					58305: 32710,
					58306: 32714,
					58307: 32725,
					58308: 32724,
					58309: 32737,
					58310: 32742,
					58311: 32745,
					58312: 32755,
					58313: 32761,
					58314: 39132,
					58315: 32774,
					58316: 32772,
					58317: 32779,
					58318: 32786,
					58319: 32792,
					58320: 32793,
					58321: 32796,
					58322: 32801,
					58323: 32808,
					58324: 32831,
					58325: 32827,
					58326: 32842,
					58327: 32838,
					58328: 32850,
					58329: 32856,
					58330: 32858,
					58331: 32863,
					58332: 32866,
					58333: 32872,
					58334: 32883,
					58335: 32882,
					58336: 32880,
					58337: 32886,
					58338: 32889,
					58339: 32893,
					58340: 32895,
					58341: 32900,
					58342: 32902,
					58343: 32901,
					58344: 32923,
					58345: 32915,
					58346: 32922,
					58347: 32941,
					58348: 20880,
					58349: 32940,
					58350: 32987,
					58351: 32997,
					58352: 32985,
					58353: 32989,
					58354: 32964,
					58355: 32986,
					58356: 32982,
					58357: 33033,
					58358: 33007,
					58359: 33009,
					58360: 33051,
					58361: 33065,
					58362: 33059,
					58363: 33071,
					58364: 33099,
					58432: 38539,
					58433: 33094,
					58434: 33086,
					58435: 33107,
					58436: 33105,
					58437: 33020,
					58438: 33137,
					58439: 33134,
					58440: 33125,
					58441: 33126,
					58442: 33140,
					58443: 33155,
					58444: 33160,
					58445: 33162,
					58446: 33152,
					58447: 33154,
					58448: 33184,
					58449: 33173,
					58450: 33188,
					58451: 33187,
					58452: 33119,
					58453: 33171,
					58454: 33193,
					58455: 33200,
					58456: 33205,
					58457: 33214,
					58458: 33208,
					58459: 33213,
					58460: 33216,
					58461: 33218,
					58462: 33210,
					58463: 33225,
					58464: 33229,
					58465: 33233,
					58466: 33241,
					58467: 33240,
					58468: 33224,
					58469: 33242,
					58470: 33247,
					58471: 33248,
					58472: 33255,
					58473: 33274,
					58474: 33275,
					58475: 33278,
					58476: 33281,
					58477: 33282,
					58478: 33285,
					58479: 33287,
					58480: 33290,
					58481: 33293,
					58482: 33296,
					58483: 33302,
					58484: 33321,
					58485: 33323,
					58486: 33336,
					58487: 33331,
					58488: 33344,
					58489: 33369,
					58490: 33368,
					58491: 33373,
					58492: 33370,
					58493: 33375,
					58494: 33380,
					58496: 33378,
					58497: 33384,
					58498: 33386,
					58499: 33387,
					58500: 33326,
					58501: 33393,
					58502: 33399,
					58503: 33400,
					58504: 33406,
					58505: 33421,
					58506: 33426,
					58507: 33451,
					58508: 33439,
					58509: 33467,
					58510: 33452,
					58511: 33505,
					58512: 33507,
					58513: 33503,
					58514: 33490,
					58515: 33524,
					58516: 33523,
					58517: 33530,
					58518: 33683,
					58519: 33539,
					58520: 33531,
					58521: 33529,
					58522: 33502,
					58523: 33542,
					58524: 33500,
					58525: 33545,
					58526: 33497,
					58527: 33589,
					58528: 33588,
					58529: 33558,
					58530: 33586,
					58531: 33585,
					58532: 33600,
					58533: 33593,
					58534: 33616,
					58535: 33605,
					58536: 33583,
					58537: 33579,
					58538: 33559,
					58539: 33560,
					58540: 33669,
					58541: 33690,
					58542: 33706,
					58543: 33695,
					58544: 33698,
					58545: 33686,
					58546: 33571,
					58547: 33678,
					58548: 33671,
					58549: 33674,
					58550: 33660,
					58551: 33717,
					58552: 33651,
					58553: 33653,
					58554: 33696,
					58555: 33673,
					58556: 33704,
					58557: 33780,
					58558: 33811,
					58559: 33771,
					58560: 33742,
					58561: 33789,
					58562: 33795,
					58563: 33752,
					58564: 33803,
					58565: 33729,
					58566: 33783,
					58567: 33799,
					58568: 33760,
					58569: 33778,
					58570: 33805,
					58571: 33826,
					58572: 33824,
					58573: 33725,
					58574: 33848,
					58575: 34054,
					58576: 33787,
					58577: 33901,
					58578: 33834,
					58579: 33852,
					58580: 34138,
					58581: 33924,
					58582: 33911,
					58583: 33899,
					58584: 33965,
					58585: 33902,
					58586: 33922,
					58587: 33897,
					58588: 33862,
					58589: 33836,
					58590: 33903,
					58591: 33913,
					58592: 33845,
					58593: 33994,
					58594: 33890,
					58595: 33977,
					58596: 33983,
					58597: 33951,
					58598: 34009,
					58599: 33997,
					58600: 33979,
					58601: 34010,
					58602: 34e3,
					58603: 33985,
					58604: 33990,
					58605: 34006,
					58606: 33953,
					58607: 34081,
					58608: 34047,
					58609: 34036,
					58610: 34071,
					58611: 34072,
					58612: 34092,
					58613: 34079,
					58614: 34069,
					58615: 34068,
					58616: 34044,
					58617: 34112,
					58618: 34147,
					58619: 34136,
					58620: 34120,
					58688: 34113,
					58689: 34306,
					58690: 34123,
					58691: 34133,
					58692: 34176,
					58693: 34212,
					58694: 34184,
					58695: 34193,
					58696: 34186,
					58697: 34216,
					58698: 34157,
					58699: 34196,
					58700: 34203,
					58701: 34282,
					58702: 34183,
					58703: 34204,
					58704: 34167,
					58705: 34174,
					58706: 34192,
					58707: 34249,
					58708: 34234,
					58709: 34255,
					58710: 34233,
					58711: 34256,
					58712: 34261,
					58713: 34269,
					58714: 34277,
					58715: 34268,
					58716: 34297,
					58717: 34314,
					58718: 34323,
					58719: 34315,
					58720: 34302,
					58721: 34298,
					58722: 34310,
					58723: 34338,
					58724: 34330,
					58725: 34352,
					58726: 34367,
					58727: 34381,
					58728: 20053,
					58729: 34388,
					58730: 34399,
					58731: 34407,
					58732: 34417,
					58733: 34451,
					58734: 34467,
					58735: 34473,
					58736: 34474,
					58737: 34443,
					58738: 34444,
					58739: 34486,
					58740: 34479,
					58741: 34500,
					58742: 34502,
					58743: 34480,
					58744: 34505,
					58745: 34851,
					58746: 34475,
					58747: 34516,
					58748: 34526,
					58749: 34537,
					58750: 34540,
					58752: 34527,
					58753: 34523,
					58754: 34543,
					58755: 34578,
					58756: 34566,
					58757: 34568,
					58758: 34560,
					58759: 34563,
					58760: 34555,
					58761: 34577,
					58762: 34569,
					58763: 34573,
					58764: 34553,
					58765: 34570,
					58766: 34612,
					58767: 34623,
					58768: 34615,
					58769: 34619,
					58770: 34597,
					58771: 34601,
					58772: 34586,
					58773: 34656,
					58774: 34655,
					58775: 34680,
					58776: 34636,
					58777: 34638,
					58778: 34676,
					58779: 34647,
					58780: 34664,
					58781: 34670,
					58782: 34649,
					58783: 34643,
					58784: 34659,
					58785: 34666,
					58786: 34821,
					58787: 34722,
					58788: 34719,
					58789: 34690,
					58790: 34735,
					58791: 34763,
					58792: 34749,
					58793: 34752,
					58794: 34768,
					58795: 38614,
					58796: 34731,
					58797: 34756,
					58798: 34739,
					58799: 34759,
					58800: 34758,
					58801: 34747,
					58802: 34799,
					58803: 34802,
					58804: 34784,
					58805: 34831,
					58806: 34829,
					58807: 34814,
					58808: 34806,
					58809: 34807,
					58810: 34830,
					58811: 34770,
					58812: 34833,
					58813: 34838,
					58814: 34837,
					58815: 34850,
					58816: 34849,
					58817: 34865,
					58818: 34870,
					58819: 34873,
					58820: 34855,
					58821: 34875,
					58822: 34884,
					58823: 34882,
					58824: 34898,
					58825: 34905,
					58826: 34910,
					58827: 34914,
					58828: 34923,
					58829: 34945,
					58830: 34942,
					58831: 34974,
					58832: 34933,
					58833: 34941,
					58834: 34997,
					58835: 34930,
					58836: 34946,
					58837: 34967,
					58838: 34962,
					58839: 34990,
					58840: 34969,
					58841: 34978,
					58842: 34957,
					58843: 34980,
					58844: 34992,
					58845: 35007,
					58846: 34993,
					58847: 35011,
					58848: 35012,
					58849: 35028,
					58850: 35032,
					58851: 35033,
					58852: 35037,
					58853: 35065,
					58854: 35074,
					58855: 35068,
					58856: 35060,
					58857: 35048,
					58858: 35058,
					58859: 35076,
					58860: 35084,
					58861: 35082,
					58862: 35091,
					58863: 35139,
					58864: 35102,
					58865: 35109,
					58866: 35114,
					58867: 35115,
					58868: 35137,
					58869: 35140,
					58870: 35131,
					58871: 35126,
					58872: 35128,
					58873: 35148,
					58874: 35101,
					58875: 35168,
					58876: 35166,
					58944: 35174,
					58945: 35172,
					58946: 35181,
					58947: 35178,
					58948: 35183,
					58949: 35188,
					58950: 35191,
					58951: 35198,
					58952: 35203,
					58953: 35208,
					58954: 35210,
					58955: 35219,
					58956: 35224,
					58957: 35233,
					58958: 35241,
					58959: 35238,
					58960: 35244,
					58961: 35247,
					58962: 35250,
					58963: 35258,
					58964: 35261,
					58965: 35263,
					58966: 35264,
					58967: 35290,
					58968: 35292,
					58969: 35293,
					58970: 35303,
					58971: 35316,
					58972: 35320,
					58973: 35331,
					58974: 35350,
					58975: 35344,
					58976: 35340,
					58977: 35355,
					58978: 35357,
					58979: 35365,
					58980: 35382,
					58981: 35393,
					58982: 35419,
					58983: 35410,
					58984: 35398,
					58985: 35400,
					58986: 35452,
					58987: 35437,
					58988: 35436,
					58989: 35426,
					58990: 35461,
					58991: 35458,
					58992: 35460,
					58993: 35496,
					58994: 35489,
					58995: 35473,
					58996: 35493,
					58997: 35494,
					58998: 35482,
					58999: 35491,
					59e3: 35524,
					59001: 35533,
					59002: 35522,
					59003: 35546,
					59004: 35563,
					59005: 35571,
					59006: 35559,
					59008: 35556,
					59009: 35569,
					59010: 35604,
					59011: 35552,
					59012: 35554,
					59013: 35575,
					59014: 35550,
					59015: 35547,
					59016: 35596,
					59017: 35591,
					59018: 35610,
					59019: 35553,
					59020: 35606,
					59021: 35600,
					59022: 35607,
					59023: 35616,
					59024: 35635,
					59025: 38827,
					59026: 35622,
					59027: 35627,
					59028: 35646,
					59029: 35624,
					59030: 35649,
					59031: 35660,
					59032: 35663,
					59033: 35662,
					59034: 35657,
					59035: 35670,
					59036: 35675,
					59037: 35674,
					59038: 35691,
					59039: 35679,
					59040: 35692,
					59041: 35695,
					59042: 35700,
					59043: 35709,
					59044: 35712,
					59045: 35724,
					59046: 35726,
					59047: 35730,
					59048: 35731,
					59049: 35734,
					59050: 35737,
					59051: 35738,
					59052: 35898,
					59053: 35905,
					59054: 35903,
					59055: 35912,
					59056: 35916,
					59057: 35918,
					59058: 35920,
					59059: 35925,
					59060: 35938,
					59061: 35948,
					59062: 35960,
					59063: 35962,
					59064: 35970,
					59065: 35977,
					59066: 35973,
					59067: 35978,
					59068: 35981,
					59069: 35982,
					59070: 35988,
					59071: 35964,
					59072: 35992,
					59073: 25117,
					59074: 36013,
					59075: 36010,
					59076: 36029,
					59077: 36018,
					59078: 36019,
					59079: 36014,
					59080: 36022,
					59081: 36040,
					59082: 36033,
					59083: 36068,
					59084: 36067,
					59085: 36058,
					59086: 36093,
					59087: 36090,
					59088: 36091,
					59089: 36100,
					59090: 36101,
					59091: 36106,
					59092: 36103,
					59093: 36111,
					59094: 36109,
					59095: 36112,
					59096: 40782,
					59097: 36115,
					59098: 36045,
					59099: 36116,
					59100: 36118,
					59101: 36199,
					59102: 36205,
					59103: 36209,
					59104: 36211,
					59105: 36225,
					59106: 36249,
					59107: 36290,
					59108: 36286,
					59109: 36282,
					59110: 36303,
					59111: 36314,
					59112: 36310,
					59113: 36300,
					59114: 36315,
					59115: 36299,
					59116: 36330,
					59117: 36331,
					59118: 36319,
					59119: 36323,
					59120: 36348,
					59121: 36360,
					59122: 36361,
					59123: 36351,
					59124: 36381,
					59125: 36382,
					59126: 36368,
					59127: 36383,
					59128: 36418,
					59129: 36405,
					59130: 36400,
					59131: 36404,
					59132: 36426,
					59200: 36423,
					59201: 36425,
					59202: 36428,
					59203: 36432,
					59204: 36424,
					59205: 36441,
					59206: 36452,
					59207: 36448,
					59208: 36394,
					59209: 36451,
					59210: 36437,
					59211: 36470,
					59212: 36466,
					59213: 36476,
					59214: 36481,
					59215: 36487,
					59216: 36485,
					59217: 36484,
					59218: 36491,
					59219: 36490,
					59220: 36499,
					59221: 36497,
					59222: 36500,
					59223: 36505,
					59224: 36522,
					59225: 36513,
					59226: 36524,
					59227: 36528,
					59228: 36550,
					59229: 36529,
					59230: 36542,
					59231: 36549,
					59232: 36552,
					59233: 36555,
					59234: 36571,
					59235: 36579,
					59236: 36604,
					59237: 36603,
					59238: 36587,
					59239: 36606,
					59240: 36618,
					59241: 36613,
					59242: 36629,
					59243: 36626,
					59244: 36633,
					59245: 36627,
					59246: 36636,
					59247: 36639,
					59248: 36635,
					59249: 36620,
					59250: 36646,
					59251: 36659,
					59252: 36667,
					59253: 36665,
					59254: 36677,
					59255: 36674,
					59256: 36670,
					59257: 36684,
					59258: 36681,
					59259: 36678,
					59260: 36686,
					59261: 36695,
					59262: 36700,
					59264: 36706,
					59265: 36707,
					59266: 36708,
					59267: 36764,
					59268: 36767,
					59269: 36771,
					59270: 36781,
					59271: 36783,
					59272: 36791,
					59273: 36826,
					59274: 36837,
					59275: 36834,
					59276: 36842,
					59277: 36847,
					59278: 36999,
					59279: 36852,
					59280: 36869,
					59281: 36857,
					59282: 36858,
					59283: 36881,
					59284: 36885,
					59285: 36897,
					59286: 36877,
					59287: 36894,
					59288: 36886,
					59289: 36875,
					59290: 36903,
					59291: 36918,
					59292: 36917,
					59293: 36921,
					59294: 36856,
					59295: 36943,
					59296: 36944,
					59297: 36945,
					59298: 36946,
					59299: 36878,
					59300: 36937,
					59301: 36926,
					59302: 36950,
					59303: 36952,
					59304: 36958,
					59305: 36968,
					59306: 36975,
					59307: 36982,
					59308: 38568,
					59309: 36978,
					59310: 36994,
					59311: 36989,
					59312: 36993,
					59313: 36992,
					59314: 37002,
					59315: 37001,
					59316: 37007,
					59317: 37032,
					59318: 37039,
					59319: 37041,
					59320: 37045,
					59321: 37090,
					59322: 37092,
					59323: 25160,
					59324: 37083,
					59325: 37122,
					59326: 37138,
					59327: 37145,
					59328: 37170,
					59329: 37168,
					59330: 37194,
					59331: 37206,
					59332: 37208,
					59333: 37219,
					59334: 37221,
					59335: 37225,
					59336: 37235,
					59337: 37234,
					59338: 37259,
					59339: 37257,
					59340: 37250,
					59341: 37282,
					59342: 37291,
					59343: 37295,
					59344: 37290,
					59345: 37301,
					59346: 37300,
					59347: 37306,
					59348: 37312,
					59349: 37313,
					59350: 37321,
					59351: 37323,
					59352: 37328,
					59353: 37334,
					59354: 37343,
					59355: 37345,
					59356: 37339,
					59357: 37372,
					59358: 37365,
					59359: 37366,
					59360: 37406,
					59361: 37375,
					59362: 37396,
					59363: 37420,
					59364: 37397,
					59365: 37393,
					59366: 37470,
					59367: 37463,
					59368: 37445,
					59369: 37449,
					59370: 37476,
					59371: 37448,
					59372: 37525,
					59373: 37439,
					59374: 37451,
					59375: 37456,
					59376: 37532,
					59377: 37526,
					59378: 37523,
					59379: 37531,
					59380: 37466,
					59381: 37583,
					59382: 37561,
					59383: 37559,
					59384: 37609,
					59385: 37647,
					59386: 37626,
					59387: 37700,
					59388: 37678,
					59456: 37657,
					59457: 37666,
					59458: 37658,
					59459: 37667,
					59460: 37690,
					59461: 37685,
					59462: 37691,
					59463: 37724,
					59464: 37728,
					59465: 37756,
					59466: 37742,
					59467: 37718,
					59468: 37808,
					59469: 37804,
					59470: 37805,
					59471: 37780,
					59472: 37817,
					59473: 37846,
					59474: 37847,
					59475: 37864,
					59476: 37861,
					59477: 37848,
					59478: 37827,
					59479: 37853,
					59480: 37840,
					59481: 37832,
					59482: 37860,
					59483: 37914,
					59484: 37908,
					59485: 37907,
					59486: 37891,
					59487: 37895,
					59488: 37904,
					59489: 37942,
					59490: 37931,
					59491: 37941,
					59492: 37921,
					59493: 37946,
					59494: 37953,
					59495: 37970,
					59496: 37956,
					59497: 37979,
					59498: 37984,
					59499: 37986,
					59500: 37982,
					59501: 37994,
					59502: 37417,
					59503: 38e3,
					59504: 38005,
					59505: 38007,
					59506: 38013,
					59507: 37978,
					59508: 38012,
					59509: 38014,
					59510: 38017,
					59511: 38015,
					59512: 38274,
					59513: 38279,
					59514: 38282,
					59515: 38292,
					59516: 38294,
					59517: 38296,
					59518: 38297,
					59520: 38304,
					59521: 38312,
					59522: 38311,
					59523: 38317,
					59524: 38332,
					59525: 38331,
					59526: 38329,
					59527: 38334,
					59528: 38346,
					59529: 28662,
					59530: 38339,
					59531: 38349,
					59532: 38348,
					59533: 38357,
					59534: 38356,
					59535: 38358,
					59536: 38364,
					59537: 38369,
					59538: 38373,
					59539: 38370,
					59540: 38433,
					59541: 38440,
					59542: 38446,
					59543: 38447,
					59544: 38466,
					59545: 38476,
					59546: 38479,
					59547: 38475,
					59548: 38519,
					59549: 38492,
					59550: 38494,
					59551: 38493,
					59552: 38495,
					59553: 38502,
					59554: 38514,
					59555: 38508,
					59556: 38541,
					59557: 38552,
					59558: 38549,
					59559: 38551,
					59560: 38570,
					59561: 38567,
					59562: 38577,
					59563: 38578,
					59564: 38576,
					59565: 38580,
					59566: 38582,
					59567: 38584,
					59568: 38585,
					59569: 38606,
					59570: 38603,
					59571: 38601,
					59572: 38605,
					59573: 35149,
					59574: 38620,
					59575: 38669,
					59576: 38613,
					59577: 38649,
					59578: 38660,
					59579: 38662,
					59580: 38664,
					59581: 38675,
					59582: 38670,
					59583: 38673,
					59584: 38671,
					59585: 38678,
					59586: 38681,
					59587: 38692,
					59588: 38698,
					59589: 38704,
					59590: 38713,
					59591: 38717,
					59592: 38718,
					59593: 38724,
					59594: 38726,
					59595: 38728,
					59596: 38722,
					59597: 38729,
					59598: 38748,
					59599: 38752,
					59600: 38756,
					59601: 38758,
					59602: 38760,
					59603: 21202,
					59604: 38763,
					59605: 38769,
					59606: 38777,
					59607: 38789,
					59608: 38780,
					59609: 38785,
					59610: 38778,
					59611: 38790,
					59612: 38795,
					59613: 38799,
					59614: 38800,
					59615: 38812,
					59616: 38824,
					59617: 38822,
					59618: 38819,
					59619: 38835,
					59620: 38836,
					59621: 38851,
					59622: 38854,
					59623: 38856,
					59624: 38859,
					59625: 38876,
					59626: 38893,
					59627: 40783,
					59628: 38898,
					59629: 31455,
					59630: 38902,
					59631: 38901,
					59632: 38927,
					59633: 38924,
					59634: 38968,
					59635: 38948,
					59636: 38945,
					59637: 38967,
					59638: 38973,
					59639: 38982,
					59640: 38991,
					59641: 38987,
					59642: 39019,
					59643: 39023,
					59644: 39024,
					59712: 39025,
					59713: 39028,
					59714: 39027,
					59715: 39082,
					59716: 39087,
					59717: 39089,
					59718: 39094,
					59719: 39108,
					59720: 39107,
					59721: 39110,
					59722: 39145,
					59723: 39147,
					59724: 39171,
					59725: 39177,
					59726: 39186,
					59727: 39188,
					59728: 39192,
					59729: 39201,
					59730: 39197,
					59731: 39198,
					59732: 39204,
					59733: 39200,
					59734: 39212,
					59735: 39214,
					59736: 39229,
					59737: 39230,
					59738: 39234,
					59739: 39241,
					59740: 39237,
					59741: 39248,
					59742: 39243,
					59743: 39249,
					59744: 39250,
					59745: 39244,
					59746: 39253,
					59747: 39319,
					59748: 39320,
					59749: 39333,
					59750: 39341,
					59751: 39342,
					59752: 39356,
					59753: 39391,
					59754: 39387,
					59755: 39389,
					59756: 39384,
					59757: 39377,
					59758: 39405,
					59759: 39406,
					59760: 39409,
					59761: 39410,
					59762: 39419,
					59763: 39416,
					59764: 39425,
					59765: 39439,
					59766: 39429,
					59767: 39394,
					59768: 39449,
					59769: 39467,
					59770: 39479,
					59771: 39493,
					59772: 39490,
					59773: 39488,
					59774: 39491,
					59776: 39486,
					59777: 39509,
					59778: 39501,
					59779: 39515,
					59780: 39511,
					59781: 39519,
					59782: 39522,
					59783: 39525,
					59784: 39524,
					59785: 39529,
					59786: 39531,
					59787: 39530,
					59788: 39597,
					59789: 39600,
					59790: 39612,
					59791: 39616,
					59792: 39631,
					59793: 39633,
					59794: 39635,
					59795: 39636,
					59796: 39646,
					59797: 39647,
					59798: 39650,
					59799: 39651,
					59800: 39654,
					59801: 39663,
					59802: 39659,
					59803: 39662,
					59804: 39668,
					59805: 39665,
					59806: 39671,
					59807: 39675,
					59808: 39686,
					59809: 39704,
					59810: 39706,
					59811: 39711,
					59812: 39714,
					59813: 39715,
					59814: 39717,
					59815: 39719,
					59816: 39720,
					59817: 39721,
					59818: 39722,
					59819: 39726,
					59820: 39727,
					59821: 39730,
					59822: 39748,
					59823: 39747,
					59824: 39759,
					59825: 39757,
					59826: 39758,
					59827: 39761,
					59828: 39768,
					59829: 39796,
					59830: 39827,
					59831: 39811,
					59832: 39825,
					59833: 39830,
					59834: 39831,
					59835: 39839,
					59836: 39840,
					59837: 39848,
					59838: 39860,
					59839: 39872,
					59840: 39882,
					59841: 39865,
					59842: 39878,
					59843: 39887,
					59844: 39889,
					59845: 39890,
					59846: 39907,
					59847: 39906,
					59848: 39908,
					59849: 39892,
					59850: 39905,
					59851: 39994,
					59852: 39922,
					59853: 39921,
					59854: 39920,
					59855: 39957,
					59856: 39956,
					59857: 39945,
					59858: 39955,
					59859: 39948,
					59860: 39942,
					59861: 39944,
					59862: 39954,
					59863: 39946,
					59864: 39940,
					59865: 39982,
					59866: 39963,
					59867: 39973,
					59868: 39972,
					59869: 39969,
					59870: 39984,
					59871: 40007,
					59872: 39986,
					59873: 40006,
					59874: 39998,
					59875: 40026,
					59876: 40032,
					59877: 40039,
					59878: 40054,
					59879: 40056,
					59880: 40167,
					59881: 40172,
					59882: 40176,
					59883: 40201,
					59884: 40200,
					59885: 40171,
					59886: 40195,
					59887: 40198,
					59888: 40234,
					59889: 40230,
					59890: 40367,
					59891: 40227,
					59892: 40223,
					59893: 40260,
					59894: 40213,
					59895: 40210,
					59896: 40257,
					59897: 40255,
					59898: 40254,
					59899: 40262,
					59900: 40264,
					59968: 40285,
					59969: 40286,
					59970: 40292,
					59971: 40273,
					59972: 40272,
					59973: 40281,
					59974: 40306,
					59975: 40329,
					59976: 40327,
					59977: 40363,
					59978: 40303,
					59979: 40314,
					59980: 40346,
					59981: 40356,
					59982: 40361,
					59983: 40370,
					59984: 40388,
					59985: 40385,
					59986: 40379,
					59987: 40376,
					59988: 40378,
					59989: 40390,
					59990: 40399,
					59991: 40386,
					59992: 40409,
					59993: 40403,
					59994: 40440,
					59995: 40422,
					59996: 40429,
					59997: 40431,
					59998: 40445,
					59999: 40474,
					6e4: 40475,
					60001: 40478,
					60002: 40565,
					60003: 40569,
					60004: 40573,
					60005: 40577,
					60006: 40584,
					60007: 40587,
					60008: 40588,
					60009: 40594,
					60010: 40597,
					60011: 40593,
					60012: 40605,
					60013: 40613,
					60014: 40617,
					60015: 40632,
					60016: 40618,
					60017: 40621,
					60018: 38753,
					60019: 40652,
					60020: 40654,
					60021: 40655,
					60022: 40656,
					60023: 40660,
					60024: 40668,
					60025: 40670,
					60026: 40669,
					60027: 40672,
					60028: 40677,
					60029: 40680,
					60030: 40687,
					60032: 40692,
					60033: 40694,
					60034: 40695,
					60035: 40697,
					60036: 40699,
					60037: 40700,
					60038: 40701,
					60039: 40711,
					60040: 40712,
					60041: 30391,
					60042: 40725,
					60043: 40737,
					60044: 40748,
					60045: 40766,
					60046: 40778,
					60047: 40786,
					60048: 40788,
					60049: 40803,
					60050: 40799,
					60051: 40800,
					60052: 40801,
					60053: 40806,
					60054: 40807,
					60055: 40812,
					60056: 40810,
					60057: 40823,
					60058: 40818,
					60059: 40822,
					60060: 40853,
					60061: 40860,
					60062: 40864,
					60063: 22575,
					60064: 27079,
					60065: 36953,
					60066: 29796,
					60067: 20956,
					60068: 29081
				};
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				var GenericGF_1 = __webpack_require__(1);
				var GenericGFPoly_1 = __webpack_require__(2);
				function runEuclideanAlgorithm(field, a, b, R) {
					var _a;
					if (a.degree() < b.degree()) _a = [b, a], a = _a[0], b = _a[1];
					var rLast = a;
					var r = b;
					var tLast = field.zero;
					var t = field.one;
					while (r.degree() >= R / 2) {
						var rLastLast = rLast;
						var tLastLast = tLast;
						rLast = r;
						tLast = t;
						if (rLast.isZero()) return null;
						r = rLastLast;
						var q = field.zero;
						var denominatorLeadingTerm = rLast.getCoefficient(rLast.degree());
						var dltInverse = field.inverse(denominatorLeadingTerm);
						while (r.degree() >= rLast.degree() && !r.isZero()) {
							var degreeDiff = r.degree() - rLast.degree();
							var scale = field.multiply(r.getCoefficient(r.degree()), dltInverse);
							q = q.addOrSubtract(field.buildMonomial(degreeDiff, scale));
							r = r.addOrSubtract(rLast.multiplyByMonomial(degreeDiff, scale));
						}
						t = q.multiplyPoly(tLast).addOrSubtract(tLastLast);
						if (r.degree() >= rLast.degree()) return null;
					}
					var sigmaTildeAtZero = t.getCoefficient(0);
					if (sigmaTildeAtZero === 0) return null;
					var inverse = field.inverse(sigmaTildeAtZero);
					return [t.multiply(inverse), r.multiply(inverse)];
				}
				function findErrorLocations(field, errorLocator) {
					var numErrors = errorLocator.degree();
					if (numErrors === 1) return [errorLocator.getCoefficient(1)];
					var result = new Array(numErrors);
					var errorCount = 0;
					for (var i = 1; i < field.size && errorCount < numErrors; i++) if (errorLocator.evaluateAt(i) === 0) {
						result[errorCount] = field.inverse(i);
						errorCount++;
					}
					if (errorCount !== numErrors) return null;
					return result;
				}
				function findErrorMagnitudes(field, errorEvaluator, errorLocations) {
					var s = errorLocations.length;
					var result = new Array(s);
					for (var i = 0; i < s; i++) {
						var xiInverse = field.inverse(errorLocations[i]);
						var denominator = 1;
						for (var j = 0; j < s; j++) if (i !== j) denominator = field.multiply(denominator, GenericGF_1.addOrSubtractGF(1, field.multiply(errorLocations[j], xiInverse)));
						result[i] = field.multiply(errorEvaluator.evaluateAt(xiInverse), field.inverse(denominator));
						if (field.generatorBase !== 0) result[i] = field.multiply(result[i], xiInverse);
					}
					return result;
				}
				function decode(bytes, twoS) {
					var outputBytes = new Uint8ClampedArray(bytes.length);
					outputBytes.set(bytes);
					var field = new GenericGF_1.default(285, 256, 0);
					var poly = new GenericGFPoly_1.default(field, outputBytes);
					var syndromeCoefficients = new Uint8ClampedArray(twoS);
					var error = false;
					for (var s = 0; s < twoS; s++) {
						var evaluation = poly.evaluateAt(field.exp(s + field.generatorBase));
						syndromeCoefficients[syndromeCoefficients.length - 1 - s] = evaluation;
						if (evaluation !== 0) error = true;
					}
					if (!error) return outputBytes;
					var syndrome = new GenericGFPoly_1.default(field, syndromeCoefficients);
					var sigmaOmega = runEuclideanAlgorithm(field, field.buildMonomial(twoS, 1), syndrome, twoS);
					if (sigmaOmega === null) return null;
					var errorLocations = findErrorLocations(field, sigmaOmega[0]);
					if (errorLocations == null) return null;
					var errorMagnitudes = findErrorMagnitudes(field, sigmaOmega[1], errorLocations);
					for (var i = 0; i < errorLocations.length; i++) {
						var position = outputBytes.length - 1 - field.log(errorLocations[i]);
						if (position < 0) return null;
						outputBytes[position] = GenericGF_1.addOrSubtractGF(outputBytes[position], errorMagnitudes[i]);
					}
					return outputBytes;
				}
				exports.decode = decode;
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				exports.VERSIONS = [
					{
						infoBits: null,
						versionNumber: 1,
						alignmentPatternCenters: [],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 7,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 19
								}]
							},
							{
								ecCodewordsPerBlock: 10,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 16
								}]
							},
							{
								ecCodewordsPerBlock: 13,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 13
								}]
							},
							{
								ecCodewordsPerBlock: 17,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 9
								}]
							}
						]
					},
					{
						infoBits: null,
						versionNumber: 2,
						alignmentPatternCenters: [6, 18],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 10,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 34
								}]
							},
							{
								ecCodewordsPerBlock: 16,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 28
								}]
							},
							{
								ecCodewordsPerBlock: 22,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 22
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: null,
						versionNumber: 3,
						alignmentPatternCenters: [6, 22],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 15,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 55
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 44
								}]
							},
							{
								ecCodewordsPerBlock: 18,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 17
								}]
							},
							{
								ecCodewordsPerBlock: 22,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 13
								}]
							}
						]
					},
					{
						infoBits: null,
						versionNumber: 4,
						alignmentPatternCenters: [6, 26],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 20,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 80
								}]
							},
							{
								ecCodewordsPerBlock: 18,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 32
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 24
								}]
							},
							{
								ecCodewordsPerBlock: 16,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 9
								}]
							}
						]
					},
					{
						infoBits: null,
						versionNumber: 5,
						alignmentPatternCenters: [6, 30],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 108
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 43
								}]
							},
							{
								ecCodewordsPerBlock: 18,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 16
								}]
							},
							{
								ecCodewordsPerBlock: 22,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 11
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 12
								}]
							}
						]
					},
					{
						infoBits: null,
						versionNumber: 6,
						alignmentPatternCenters: [6, 34],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 18,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 68
								}]
							},
							{
								ecCodewordsPerBlock: 16,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 27
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 19
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 15
								}]
							}
						]
					},
					{
						infoBits: 31892,
						versionNumber: 7,
						alignmentPatternCenters: [
							6,
							22,
							38
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 20,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 78
								}]
							},
							{
								ecCodewordsPerBlock: 18,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 31
								}]
							},
							{
								ecCodewordsPerBlock: 18,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 14
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 15
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 13
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 14
								}]
							}
						]
					},
					{
						infoBits: 34236,
						versionNumber: 8,
						alignmentPatternCenters: [
							6,
							24,
							42
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 97
								}]
							},
							{
								ecCodewordsPerBlock: 22,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 38
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 39
								}]
							},
							{
								ecCodewordsPerBlock: 22,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 18
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 19
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 14
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 15
								}]
							}
						]
					},
					{
						infoBits: 39577,
						versionNumber: 9,
						alignmentPatternCenters: [
							6,
							26,
							46
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 116
								}]
							},
							{
								ecCodewordsPerBlock: 22,
								ecBlocks: [{
									numBlocks: 3,
									dataCodewordsPerBlock: 36
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 37
								}]
							},
							{
								ecCodewordsPerBlock: 20,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 16
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 17
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 12
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 13
								}]
							}
						]
					},
					{
						infoBits: 42195,
						versionNumber: 10,
						alignmentPatternCenters: [
							6,
							28,
							50
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 18,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 68
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 69
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 43
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 44
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 6,
									dataCodewordsPerBlock: 19
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 20
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 6,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 48118,
						versionNumber: 11,
						alignmentPatternCenters: [
							6,
							30,
							54
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 20,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 81
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 50
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 51
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 22
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 23
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 3,
									dataCodewordsPerBlock: 12
								}, {
									numBlocks: 8,
									dataCodewordsPerBlock: 13
								}]
							}
						]
					},
					{
						infoBits: 51042,
						versionNumber: 12,
						alignmentPatternCenters: [
							6,
							32,
							58
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 92
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 93
								}]
							},
							{
								ecCodewordsPerBlock: 22,
								ecBlocks: [{
									numBlocks: 6,
									dataCodewordsPerBlock: 36
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 37
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 20
								}, {
									numBlocks: 6,
									dataCodewordsPerBlock: 21
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 7,
									dataCodewordsPerBlock: 14
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 15
								}]
							}
						]
					},
					{
						infoBits: 55367,
						versionNumber: 13,
						alignmentPatternCenters: [
							6,
							34,
							62
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 107
								}]
							},
							{
								ecCodewordsPerBlock: 22,
								ecBlocks: [{
									numBlocks: 8,
									dataCodewordsPerBlock: 37
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 38
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 8,
									dataCodewordsPerBlock: 20
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 21
								}]
							},
							{
								ecCodewordsPerBlock: 22,
								ecBlocks: [{
									numBlocks: 12,
									dataCodewordsPerBlock: 11
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 12
								}]
							}
						]
					},
					{
						infoBits: 58893,
						versionNumber: 14,
						alignmentPatternCenters: [
							6,
							26,
							46,
							66
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 3,
									dataCodewordsPerBlock: 115
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 116
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 40
								}, {
									numBlocks: 5,
									dataCodewordsPerBlock: 41
								}]
							},
							{
								ecCodewordsPerBlock: 20,
								ecBlocks: [{
									numBlocks: 11,
									dataCodewordsPerBlock: 16
								}, {
									numBlocks: 5,
									dataCodewordsPerBlock: 17
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 11,
									dataCodewordsPerBlock: 12
								}, {
									numBlocks: 5,
									dataCodewordsPerBlock: 13
								}]
							}
						]
					},
					{
						infoBits: 63784,
						versionNumber: 15,
						alignmentPatternCenters: [
							6,
							26,
							48,
							70
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 22,
								ecBlocks: [{
									numBlocks: 5,
									dataCodewordsPerBlock: 87
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 88
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 5,
									dataCodewordsPerBlock: 41
								}, {
									numBlocks: 5,
									dataCodewordsPerBlock: 42
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 5,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 7,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 11,
									dataCodewordsPerBlock: 12
								}, {
									numBlocks: 7,
									dataCodewordsPerBlock: 13
								}]
							}
						]
					},
					{
						infoBits: 68472,
						versionNumber: 16,
						alignmentPatternCenters: [
							6,
							26,
							50,
							74
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 5,
									dataCodewordsPerBlock: 98
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 99
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 7,
									dataCodewordsPerBlock: 45
								}, {
									numBlocks: 3,
									dataCodewordsPerBlock: 46
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 15,
									dataCodewordsPerBlock: 19
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 20
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 3,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 13,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 70749,
						versionNumber: 17,
						alignmentPatternCenters: [
							6,
							30,
							54,
							78
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 107
								}, {
									numBlocks: 5,
									dataCodewordsPerBlock: 108
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 10,
									dataCodewordsPerBlock: 46
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 47
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 22
								}, {
									numBlocks: 15,
									dataCodewordsPerBlock: 23
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 14
								}, {
									numBlocks: 17,
									dataCodewordsPerBlock: 15
								}]
							}
						]
					},
					{
						infoBits: 76311,
						versionNumber: 18,
						alignmentPatternCenters: [
							6,
							30,
							56,
							82
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 5,
									dataCodewordsPerBlock: 120
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 121
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 9,
									dataCodewordsPerBlock: 43
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 44
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 17,
									dataCodewordsPerBlock: 22
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 23
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 14
								}, {
									numBlocks: 19,
									dataCodewordsPerBlock: 15
								}]
							}
						]
					},
					{
						infoBits: 79154,
						versionNumber: 19,
						alignmentPatternCenters: [
							6,
							30,
							58,
							86
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 3,
									dataCodewordsPerBlock: 113
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 114
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 3,
									dataCodewordsPerBlock: 44
								}, {
									numBlocks: 11,
									dataCodewordsPerBlock: 45
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 17,
									dataCodewordsPerBlock: 21
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 22
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 9,
									dataCodewordsPerBlock: 13
								}, {
									numBlocks: 16,
									dataCodewordsPerBlock: 14
								}]
							}
						]
					},
					{
						infoBits: 84390,
						versionNumber: 20,
						alignmentPatternCenters: [
							6,
							34,
							62,
							90
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 3,
									dataCodewordsPerBlock: 107
								}, {
									numBlocks: 5,
									dataCodewordsPerBlock: 108
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 3,
									dataCodewordsPerBlock: 41
								}, {
									numBlocks: 13,
									dataCodewordsPerBlock: 42
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 15,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 5,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 15,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 10,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 87683,
						versionNumber: 21,
						alignmentPatternCenters: [
							6,
							28,
							50,
							72,
							94
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 116
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 117
								}]
							},
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 17,
									dataCodewordsPerBlock: 42
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 17,
									dataCodewordsPerBlock: 22
								}, {
									numBlocks: 6,
									dataCodewordsPerBlock: 23
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 19,
									dataCodewordsPerBlock: 16
								}, {
									numBlocks: 6,
									dataCodewordsPerBlock: 17
								}]
							}
						]
					},
					{
						infoBits: 92361,
						versionNumber: 22,
						alignmentPatternCenters: [
							6,
							26,
							50,
							74,
							98
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 111
								}, {
									numBlocks: 7,
									dataCodewordsPerBlock: 112
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 17,
									dataCodewordsPerBlock: 46
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 7,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 16,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 24,
								ecBlocks: [{
									numBlocks: 34,
									dataCodewordsPerBlock: 13
								}]
							}
						]
					},
					{
						infoBits: 96236,
						versionNumber: 23,
						alignmentPatternCenters: [
							6,
							30,
							54,
							74,
							102
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 121
								}, {
									numBlocks: 5,
									dataCodewordsPerBlock: 122
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 47
								}, {
									numBlocks: 14,
									dataCodewordsPerBlock: 48
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 11,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 14,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 16,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 14,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 102084,
						versionNumber: 24,
						alignmentPatternCenters: [
							6,
							28,
							54,
							80,
							106
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 6,
									dataCodewordsPerBlock: 117
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 118
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 6,
									dataCodewordsPerBlock: 45
								}, {
									numBlocks: 14,
									dataCodewordsPerBlock: 46
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 11,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 16,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 30,
									dataCodewordsPerBlock: 16
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 17
								}]
							}
						]
					},
					{
						infoBits: 102881,
						versionNumber: 25,
						alignmentPatternCenters: [
							6,
							32,
							58,
							84,
							110
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 26,
								ecBlocks: [{
									numBlocks: 8,
									dataCodewordsPerBlock: 106
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 107
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 8,
									dataCodewordsPerBlock: 47
								}, {
									numBlocks: 13,
									dataCodewordsPerBlock: 48
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 7,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 22,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 22,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 13,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 110507,
						versionNumber: 26,
						alignmentPatternCenters: [
							6,
							30,
							58,
							86,
							114
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 10,
									dataCodewordsPerBlock: 114
								}, {
									numBlocks: 2,
									dataCodewordsPerBlock: 115
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 19,
									dataCodewordsPerBlock: 46
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 47
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 28,
									dataCodewordsPerBlock: 22
								}, {
									numBlocks: 6,
									dataCodewordsPerBlock: 23
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 33,
									dataCodewordsPerBlock: 16
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 17
								}]
							}
						]
					},
					{
						infoBits: 110734,
						versionNumber: 27,
						alignmentPatternCenters: [
							6,
							34,
							62,
							90,
							118
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 8,
									dataCodewordsPerBlock: 122
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 123
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 22,
									dataCodewordsPerBlock: 45
								}, {
									numBlocks: 3,
									dataCodewordsPerBlock: 46
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 8,
									dataCodewordsPerBlock: 23
								}, {
									numBlocks: 26,
									dataCodewordsPerBlock: 24
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 12,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 28,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 117786,
						versionNumber: 28,
						alignmentPatternCenters: [
							6,
							26,
							50,
							74,
							98,
							122
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 3,
									dataCodewordsPerBlock: 117
								}, {
									numBlocks: 10,
									dataCodewordsPerBlock: 118
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 3,
									dataCodewordsPerBlock: 45
								}, {
									numBlocks: 23,
									dataCodewordsPerBlock: 46
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 31,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 11,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 31,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 119615,
						versionNumber: 29,
						alignmentPatternCenters: [
							6,
							30,
							54,
							78,
							102,
							126
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 7,
									dataCodewordsPerBlock: 116
								}, {
									numBlocks: 7,
									dataCodewordsPerBlock: 117
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 21,
									dataCodewordsPerBlock: 45
								}, {
									numBlocks: 7,
									dataCodewordsPerBlock: 46
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 1,
									dataCodewordsPerBlock: 23
								}, {
									numBlocks: 37,
									dataCodewordsPerBlock: 24
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 19,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 26,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 126325,
						versionNumber: 30,
						alignmentPatternCenters: [
							6,
							26,
							52,
							78,
							104,
							130
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 5,
									dataCodewordsPerBlock: 115
								}, {
									numBlocks: 10,
									dataCodewordsPerBlock: 116
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 19,
									dataCodewordsPerBlock: 47
								}, {
									numBlocks: 10,
									dataCodewordsPerBlock: 48
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 15,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 25,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 23,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 25,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 127568,
						versionNumber: 31,
						alignmentPatternCenters: [
							6,
							30,
							56,
							82,
							108,
							134
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 13,
									dataCodewordsPerBlock: 115
								}, {
									numBlocks: 3,
									dataCodewordsPerBlock: 116
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 46
								}, {
									numBlocks: 29,
									dataCodewordsPerBlock: 47
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 42,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 23,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 28,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 133589,
						versionNumber: 32,
						alignmentPatternCenters: [
							6,
							34,
							60,
							86,
							112,
							138
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 17,
									dataCodewordsPerBlock: 115
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 10,
									dataCodewordsPerBlock: 46
								}, {
									numBlocks: 23,
									dataCodewordsPerBlock: 47
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 10,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 35,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 19,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 35,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 136944,
						versionNumber: 33,
						alignmentPatternCenters: [
							6,
							30,
							58,
							86,
							114,
							142
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 17,
									dataCodewordsPerBlock: 115
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 116
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 14,
									dataCodewordsPerBlock: 46
								}, {
									numBlocks: 21,
									dataCodewordsPerBlock: 47
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 29,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 19,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 11,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 46,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 141498,
						versionNumber: 34,
						alignmentPatternCenters: [
							6,
							34,
							62,
							90,
							118,
							146
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 13,
									dataCodewordsPerBlock: 115
								}, {
									numBlocks: 6,
									dataCodewordsPerBlock: 116
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 14,
									dataCodewordsPerBlock: 46
								}, {
									numBlocks: 23,
									dataCodewordsPerBlock: 47
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 44,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 7,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 59,
									dataCodewordsPerBlock: 16
								}, {
									numBlocks: 1,
									dataCodewordsPerBlock: 17
								}]
							}
						]
					},
					{
						infoBits: 145311,
						versionNumber: 35,
						alignmentPatternCenters: [
							6,
							30,
							54,
							78,
							102,
							126,
							150
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 12,
									dataCodewordsPerBlock: 121
								}, {
									numBlocks: 7,
									dataCodewordsPerBlock: 122
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 12,
									dataCodewordsPerBlock: 47
								}, {
									numBlocks: 26,
									dataCodewordsPerBlock: 48
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 39,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 14,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 22,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 41,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 150283,
						versionNumber: 36,
						alignmentPatternCenters: [
							6,
							24,
							50,
							76,
							102,
							128,
							154
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 6,
									dataCodewordsPerBlock: 121
								}, {
									numBlocks: 14,
									dataCodewordsPerBlock: 122
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 6,
									dataCodewordsPerBlock: 47
								}, {
									numBlocks: 34,
									dataCodewordsPerBlock: 48
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 46,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 10,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 2,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 64,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 152622,
						versionNumber: 37,
						alignmentPatternCenters: [
							6,
							28,
							54,
							80,
							106,
							132,
							158
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 17,
									dataCodewordsPerBlock: 122
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 123
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 29,
									dataCodewordsPerBlock: 46
								}, {
									numBlocks: 14,
									dataCodewordsPerBlock: 47
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 49,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 10,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 24,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 46,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 158308,
						versionNumber: 38,
						alignmentPatternCenters: [
							6,
							32,
							58,
							84,
							110,
							136,
							162
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 4,
									dataCodewordsPerBlock: 122
								}, {
									numBlocks: 18,
									dataCodewordsPerBlock: 123
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 13,
									dataCodewordsPerBlock: 46
								}, {
									numBlocks: 32,
									dataCodewordsPerBlock: 47
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 48,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 14,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 42,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 32,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 161089,
						versionNumber: 39,
						alignmentPatternCenters: [
							6,
							26,
							54,
							82,
							110,
							138,
							166
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 20,
									dataCodewordsPerBlock: 117
								}, {
									numBlocks: 4,
									dataCodewordsPerBlock: 118
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 40,
									dataCodewordsPerBlock: 47
								}, {
									numBlocks: 7,
									dataCodewordsPerBlock: 48
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 43,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 22,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 10,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 67,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					},
					{
						infoBits: 167017,
						versionNumber: 40,
						alignmentPatternCenters: [
							6,
							30,
							58,
							86,
							114,
							142,
							170
						],
						errorCorrectionLevels: [
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 19,
									dataCodewordsPerBlock: 118
								}, {
									numBlocks: 6,
									dataCodewordsPerBlock: 119
								}]
							},
							{
								ecCodewordsPerBlock: 28,
								ecBlocks: [{
									numBlocks: 18,
									dataCodewordsPerBlock: 47
								}, {
									numBlocks: 31,
									dataCodewordsPerBlock: 48
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 34,
									dataCodewordsPerBlock: 24
								}, {
									numBlocks: 34,
									dataCodewordsPerBlock: 25
								}]
							},
							{
								ecCodewordsPerBlock: 30,
								ecBlocks: [{
									numBlocks: 20,
									dataCodewordsPerBlock: 15
								}, {
									numBlocks: 61,
									dataCodewordsPerBlock: 16
								}]
							}
						]
					}
				];
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				var BitMatrix_1 = __webpack_require__(0);
				function squareToQuadrilateral(p1, p2, p3, p4) {
					var dx3 = p1.x - p2.x + p3.x - p4.x;
					var dy3 = p1.y - p2.y + p3.y - p4.y;
					if (dx3 === 0 && dy3 === 0) return {
						a11: p2.x - p1.x,
						a12: p2.y - p1.y,
						a13: 0,
						a21: p3.x - p2.x,
						a22: p3.y - p2.y,
						a23: 0,
						a31: p1.x,
						a32: p1.y,
						a33: 1
					};
					else {
						var dx1 = p2.x - p3.x;
						var dx2 = p4.x - p3.x;
						var dy1 = p2.y - p3.y;
						var dy2 = p4.y - p3.y;
						var denominator = dx1 * dy2 - dx2 * dy1;
						var a13 = (dx3 * dy2 - dx2 * dy3) / denominator;
						var a23 = (dx1 * dy3 - dx3 * dy1) / denominator;
						return {
							a11: p2.x - p1.x + a13 * p2.x,
							a12: p2.y - p1.y + a13 * p2.y,
							a13,
							a21: p4.x - p1.x + a23 * p4.x,
							a22: p4.y - p1.y + a23 * p4.y,
							a23,
							a31: p1.x,
							a32: p1.y,
							a33: 1
						};
					}
				}
				function quadrilateralToSquare(p1, p2, p3, p4) {
					var sToQ = squareToQuadrilateral(p1, p2, p3, p4);
					return {
						a11: sToQ.a22 * sToQ.a33 - sToQ.a23 * sToQ.a32,
						a12: sToQ.a13 * sToQ.a32 - sToQ.a12 * sToQ.a33,
						a13: sToQ.a12 * sToQ.a23 - sToQ.a13 * sToQ.a22,
						a21: sToQ.a23 * sToQ.a31 - sToQ.a21 * sToQ.a33,
						a22: sToQ.a11 * sToQ.a33 - sToQ.a13 * sToQ.a31,
						a23: sToQ.a13 * sToQ.a21 - sToQ.a11 * sToQ.a23,
						a31: sToQ.a21 * sToQ.a32 - sToQ.a22 * sToQ.a31,
						a32: sToQ.a12 * sToQ.a31 - sToQ.a11 * sToQ.a32,
						a33: sToQ.a11 * sToQ.a22 - sToQ.a12 * sToQ.a21
					};
				}
				function times(a, b) {
					return {
						a11: a.a11 * b.a11 + a.a21 * b.a12 + a.a31 * b.a13,
						a12: a.a12 * b.a11 + a.a22 * b.a12 + a.a32 * b.a13,
						a13: a.a13 * b.a11 + a.a23 * b.a12 + a.a33 * b.a13,
						a21: a.a11 * b.a21 + a.a21 * b.a22 + a.a31 * b.a23,
						a22: a.a12 * b.a21 + a.a22 * b.a22 + a.a32 * b.a23,
						a23: a.a13 * b.a21 + a.a23 * b.a22 + a.a33 * b.a23,
						a31: a.a11 * b.a31 + a.a21 * b.a32 + a.a31 * b.a33,
						a32: a.a12 * b.a31 + a.a22 * b.a32 + a.a32 * b.a33,
						a33: a.a13 * b.a31 + a.a23 * b.a32 + a.a33 * b.a33
					};
				}
				function extract(image, location) {
					var qToS = quadrilateralToSquare({
						x: 3.5,
						y: 3.5
					}, {
						x: location.dimension - 3.5,
						y: 3.5
					}, {
						x: location.dimension - 6.5,
						y: location.dimension - 6.5
					}, {
						x: 3.5,
						y: location.dimension - 3.5
					});
					var transform = times(squareToQuadrilateral(location.topLeft, location.topRight, location.alignmentPattern, location.bottomLeft), qToS);
					var matrix = BitMatrix_1.BitMatrix.createEmpty(location.dimension, location.dimension);
					var mappingFunction = function(x, y) {
						var denominator = transform.a13 * x + transform.a23 * y + transform.a33;
						return {
							x: (transform.a11 * x + transform.a21 * y + transform.a31) / denominator,
							y: (transform.a12 * x + transform.a22 * y + transform.a32) / denominator
						};
					};
					for (var y = 0; y < location.dimension; y++) for (var x = 0; x < location.dimension; x++) {
						var sourcePixel = mappingFunction(x + .5, y + .5);
						matrix.set(x, y, image.get(Math.floor(sourcePixel.x), Math.floor(sourcePixel.y)));
					}
					return {
						matrix,
						mappingFunction
					};
				}
				exports.extract = extract;
			}),
			(function(module, exports, __webpack_require__) {
				"use strict";
				Object.defineProperty(exports, "__esModule", { value: true });
				var MAX_FINDERPATTERNS_TO_SEARCH = 4;
				var MIN_QUAD_RATIO = .5;
				var MAX_QUAD_RATIO = 1.5;
				var distance = function(a, b) {
					return Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
				};
				function sum(values) {
					return values.reduce(function(a, b) {
						return a + b;
					});
				}
				function reorderFinderPatterns(pattern1, pattern2, pattern3) {
					var _a, _b, _c, _d;
					var oneTwoDistance = distance(pattern1, pattern2);
					var twoThreeDistance = distance(pattern2, pattern3);
					var oneThreeDistance = distance(pattern1, pattern3);
					var bottomLeft;
					var topLeft;
					var topRight;
					if (twoThreeDistance >= oneTwoDistance && twoThreeDistance >= oneThreeDistance) _a = [
						pattern2,
						pattern1,
						pattern3
					], bottomLeft = _a[0], topLeft = _a[1], topRight = _a[2];
					else if (oneThreeDistance >= twoThreeDistance && oneThreeDistance >= oneTwoDistance) _b = [
						pattern1,
						pattern2,
						pattern3
					], bottomLeft = _b[0], topLeft = _b[1], topRight = _b[2];
					else _c = [
						pattern1,
						pattern3,
						pattern2
					], bottomLeft = _c[0], topLeft = _c[1], topRight = _c[2];
					if ((topRight.x - topLeft.x) * (bottomLeft.y - topLeft.y) - (topRight.y - topLeft.y) * (bottomLeft.x - topLeft.x) < 0) _d = [topRight, bottomLeft], bottomLeft = _d[0], topRight = _d[1];
					return {
						bottomLeft,
						topLeft,
						topRight
					};
				}
				function computeDimension(topLeft, topRight, bottomLeft, matrix) {
					var moduleSize = (sum(countBlackWhiteRun(topLeft, bottomLeft, matrix, 5)) / 7 + sum(countBlackWhiteRun(topLeft, topRight, matrix, 5)) / 7 + sum(countBlackWhiteRun(bottomLeft, topLeft, matrix, 5)) / 7 + sum(countBlackWhiteRun(topRight, topLeft, matrix, 5)) / 7) / 4;
					if (moduleSize < 1) throw new Error("Invalid module size");
					var topDimension = Math.round(distance(topLeft, topRight) / moduleSize);
					var sideDimension = Math.round(distance(topLeft, bottomLeft) / moduleSize);
					var dimension = Math.floor((topDimension + sideDimension) / 2) + 7;
					switch (dimension % 4) {
						case 0:
							dimension++;
							break;
						case 2: dimension--;
					}
					return {
						dimension,
						moduleSize
					};
				}
				function countBlackWhiteRunTowardsPoint(origin, end, matrix, length) {
					var switchPoints = [{
						x: Math.floor(origin.x),
						y: Math.floor(origin.y)
					}];
					var steep = Math.abs(end.y - origin.y) > Math.abs(end.x - origin.x);
					var fromX;
					var fromY;
					var toX;
					var toY;
					if (steep) {
						fromX = Math.floor(origin.y);
						fromY = Math.floor(origin.x);
						toX = Math.floor(end.y);
						toY = Math.floor(end.x);
					} else {
						fromX = Math.floor(origin.x);
						fromY = Math.floor(origin.y);
						toX = Math.floor(end.x);
						toY = Math.floor(end.y);
					}
					var dx = Math.abs(toX - fromX);
					var dy = Math.abs(toY - fromY);
					var error = Math.floor(-dx / 2);
					var xStep = fromX < toX ? 1 : -1;
					var yStep = fromY < toY ? 1 : -1;
					var currentPixel = true;
					for (var x = fromX, y = fromY; x !== toX + xStep; x += xStep) {
						var realX = steep ? y : x;
						var realY = steep ? x : y;
						if (matrix.get(realX, realY) !== currentPixel) {
							currentPixel = !currentPixel;
							switchPoints.push({
								x: realX,
								y: realY
							});
							if (switchPoints.length === length + 1) break;
						}
						error += dy;
						if (error > 0) {
							if (y === toY) break;
							y += yStep;
							error -= dx;
						}
					}
					var distances = [];
					for (var i = 0; i < length; i++) if (switchPoints[i] && switchPoints[i + 1]) distances.push(distance(switchPoints[i], switchPoints[i + 1]));
					else distances.push(0);
					return distances;
				}
				function countBlackWhiteRun(origin, end, matrix, length) {
					var _a;
					var rise = end.y - origin.y;
					var run = end.x - origin.x;
					var towardsEnd = countBlackWhiteRunTowardsPoint(origin, end, matrix, Math.ceil(length / 2));
					var awayFromEnd = countBlackWhiteRunTowardsPoint(origin, {
						x: origin.x - run,
						y: origin.y - rise
					}, matrix, Math.ceil(length / 2));
					var middleValue = towardsEnd.shift() + awayFromEnd.shift() - 1;
					return (_a = awayFromEnd.concat(middleValue)).concat.apply(_a, towardsEnd);
				}
				function scoreBlackWhiteRun(sequence, ratios) {
					var averageSize = sum(sequence) / sum(ratios);
					var error = 0;
					ratios.forEach(function(ratio, i) {
						error += Math.pow(sequence[i] - ratio * averageSize, 2);
					});
					return {
						averageSize,
						error
					};
				}
				function scorePattern(point, ratios, matrix) {
					try {
						var horizontalRun = countBlackWhiteRun(point, {
							x: -1,
							y: point.y
						}, matrix, ratios.length);
						var verticalRun = countBlackWhiteRun(point, {
							x: point.x,
							y: -1
						}, matrix, ratios.length);
						var topLeftBottomRightRun = countBlackWhiteRun(point, {
							x: Math.max(0, point.x - point.y) - 1,
							y: Math.max(0, point.y - point.x) - 1
						}, matrix, ratios.length);
						var bottomLeftTopRightRun = countBlackWhiteRun(point, {
							x: Math.min(matrix.width, point.x + point.y) + 1,
							y: Math.min(matrix.height, point.y + point.x) + 1
						}, matrix, ratios.length);
						var horzError = scoreBlackWhiteRun(horizontalRun, ratios);
						var vertError = scoreBlackWhiteRun(verticalRun, ratios);
						var diagDownError = scoreBlackWhiteRun(topLeftBottomRightRun, ratios);
						var diagUpError = scoreBlackWhiteRun(bottomLeftTopRightRun, ratios);
						var ratioError = Math.sqrt(horzError.error * horzError.error + vertError.error * vertError.error + diagDownError.error * diagDownError.error + diagUpError.error * diagUpError.error);
						var avgSize = (horzError.averageSize + vertError.averageSize + diagDownError.averageSize + diagUpError.averageSize) / 4;
						return ratioError + (Math.pow(horzError.averageSize - avgSize, 2) + Math.pow(vertError.averageSize - avgSize, 2) + Math.pow(diagDownError.averageSize - avgSize, 2) + Math.pow(diagUpError.averageSize - avgSize, 2)) / avgSize;
					} catch (_a) {
						return Infinity;
					}
				}
				function recenterLocation(matrix, p) {
					var leftX = Math.round(p.x);
					while (matrix.get(leftX, Math.round(p.y))) leftX--;
					var rightX = Math.round(p.x);
					while (matrix.get(rightX, Math.round(p.y))) rightX++;
					var x = (leftX + rightX) / 2;
					var topY = Math.round(p.y);
					while (matrix.get(Math.round(x), topY)) topY--;
					var bottomY = Math.round(p.y);
					while (matrix.get(Math.round(x), bottomY)) bottomY++;
					return {
						x,
						y: (topY + bottomY) / 2
					};
				}
				function locate(matrix) {
					var finderPatternQuads = [];
					var activeFinderPatternQuads = [];
					var alignmentPatternQuads = [];
					var activeAlignmentPatternQuads = [];
					var _loop_1 = function(y) {
						var length_1 = 0;
						var lastBit = false;
						var scans = [
							0,
							0,
							0,
							0,
							0
						];
						var _loop_2 = function(x) {
							var v = matrix.get(x, y);
							if (v === lastBit) length_1++;
							else {
								scans = [
									scans[1],
									scans[2],
									scans[3],
									scans[4],
									length_1
								];
								length_1 = 1;
								lastBit = v;
								var averageFinderPatternBlocksize = sum(scans) / 7;
								var validFinderPattern = Math.abs(scans[0] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && Math.abs(scans[1] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && Math.abs(scans[2] - 3 * averageFinderPatternBlocksize) < 3 * averageFinderPatternBlocksize && Math.abs(scans[3] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && Math.abs(scans[4] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && !v;
								var averageAlignmentPatternBlocksize = sum(scans.slice(-3)) / 3;
								var validAlignmentPattern = Math.abs(scans[2] - averageAlignmentPatternBlocksize) < averageAlignmentPatternBlocksize && Math.abs(scans[3] - averageAlignmentPatternBlocksize) < averageAlignmentPatternBlocksize && Math.abs(scans[4] - averageAlignmentPatternBlocksize) < averageAlignmentPatternBlocksize && v;
								if (validFinderPattern) {
									var endX_1 = x - scans[3] - scans[4];
									var startX_1 = endX_1 - scans[2];
									var line = {
										startX: startX_1,
										endX: endX_1,
										y
									};
									var matchingQuads = activeFinderPatternQuads.filter(function(q) {
										return startX_1 >= q.bottom.startX && startX_1 <= q.bottom.endX || endX_1 >= q.bottom.startX && startX_1 <= q.bottom.endX || startX_1 <= q.bottom.startX && endX_1 >= q.bottom.endX && scans[2] / (q.bottom.endX - q.bottom.startX) < MAX_QUAD_RATIO && scans[2] / (q.bottom.endX - q.bottom.startX) > MIN_QUAD_RATIO;
									});
									if (matchingQuads.length > 0) matchingQuads[0].bottom = line;
									else activeFinderPatternQuads.push({
										top: line,
										bottom: line
									});
								}
								if (validAlignmentPattern) {
									var endX_2 = x - scans[4];
									var startX_2 = endX_2 - scans[3];
									var line = {
										startX: startX_2,
										y,
										endX: endX_2
									};
									var matchingQuads = activeAlignmentPatternQuads.filter(function(q) {
										return startX_2 >= q.bottom.startX && startX_2 <= q.bottom.endX || endX_2 >= q.bottom.startX && startX_2 <= q.bottom.endX || startX_2 <= q.bottom.startX && endX_2 >= q.bottom.endX && scans[2] / (q.bottom.endX - q.bottom.startX) < MAX_QUAD_RATIO && scans[2] / (q.bottom.endX - q.bottom.startX) > MIN_QUAD_RATIO;
									});
									if (matchingQuads.length > 0) matchingQuads[0].bottom = line;
									else activeAlignmentPatternQuads.push({
										top: line,
										bottom: line
									});
								}
							}
						};
						for (var x = -1; x <= matrix.width; x++) _loop_2(x);
						finderPatternQuads.push.apply(finderPatternQuads, activeFinderPatternQuads.filter(function(q) {
							return q.bottom.y !== y && q.bottom.y - q.top.y >= 2;
						}));
						activeFinderPatternQuads = activeFinderPatternQuads.filter(function(q) {
							return q.bottom.y === y;
						});
						alignmentPatternQuads.push.apply(alignmentPatternQuads, activeAlignmentPatternQuads.filter(function(q) {
							return q.bottom.y !== y;
						}));
						activeAlignmentPatternQuads = activeAlignmentPatternQuads.filter(function(q) {
							return q.bottom.y === y;
						});
					};
					for (var y = 0; y <= matrix.height; y++) _loop_1(y);
					finderPatternQuads.push.apply(finderPatternQuads, activeFinderPatternQuads.filter(function(q) {
						return q.bottom.y - q.top.y >= 2;
					}));
					alignmentPatternQuads.push.apply(alignmentPatternQuads, activeAlignmentPatternQuads);
					var finderPatternGroups = finderPatternQuads.filter(function(q) {
						return q.bottom.y - q.top.y >= 2;
					}).map(function(q) {
						var x = (q.top.startX + q.top.endX + q.bottom.startX + q.bottom.endX) / 4;
						var y = (q.top.y + q.bottom.y + 1) / 2;
						if (!matrix.get(Math.round(x), Math.round(y))) return;
						var lengths = [
							q.top.endX - q.top.startX,
							q.bottom.endX - q.bottom.startX,
							q.bottom.y - q.top.y + 1
						];
						var size = sum(lengths) / lengths.length;
						return {
							score: scorePattern({
								x: Math.round(x),
								y: Math.round(y)
							}, [
								1,
								1,
								3,
								1,
								1
							], matrix),
							x,
							y,
							size
						};
					}).filter(function(q) {
						return !!q;
					}).sort(function(a, b) {
						return a.score - b.score;
					}).map(function(point, i, finderPatterns) {
						if (i > MAX_FINDERPATTERNS_TO_SEARCH) return null;
						var otherPoints = finderPatterns.filter(function(p, ii) {
							return i !== ii;
						}).map(function(p) {
							return {
								x: p.x,
								y: p.y,
								score: p.score + Math.pow(p.size - point.size, 2) / point.size,
								size: p.size
							};
						}).sort(function(a, b) {
							return a.score - b.score;
						});
						if (otherPoints.length < 2) return null;
						var score = point.score + otherPoints[0].score + otherPoints[1].score;
						return {
							points: [point].concat(otherPoints.slice(0, 2)),
							score
						};
					}).filter(function(q) {
						return !!q;
					}).sort(function(a, b) {
						return a.score - b.score;
					});
					if (finderPatternGroups.length === 0) return null;
					var _a = reorderFinderPatterns(finderPatternGroups[0].points[0], finderPatternGroups[0].points[1], finderPatternGroups[0].points[2]), topRight = _a.topRight, topLeft = _a.topLeft, bottomLeft = _a.bottomLeft;
					var alignment = findAlignmentPattern(matrix, alignmentPatternQuads, topRight, topLeft, bottomLeft);
					var result = [];
					if (alignment) result.push({
						alignmentPattern: {
							x: alignment.alignmentPattern.x,
							y: alignment.alignmentPattern.y
						},
						bottomLeft: {
							x: bottomLeft.x,
							y: bottomLeft.y
						},
						dimension: alignment.dimension,
						topLeft: {
							x: topLeft.x,
							y: topLeft.y
						},
						topRight: {
							x: topRight.x,
							y: topRight.y
						}
					});
					var midTopRight = recenterLocation(matrix, topRight);
					var midTopLeft = recenterLocation(matrix, topLeft);
					var midBottomLeft = recenterLocation(matrix, bottomLeft);
					var centeredAlignment = findAlignmentPattern(matrix, alignmentPatternQuads, midTopRight, midTopLeft, midBottomLeft);
					if (centeredAlignment) result.push({
						alignmentPattern: {
							x: centeredAlignment.alignmentPattern.x,
							y: centeredAlignment.alignmentPattern.y
						},
						bottomLeft: {
							x: midBottomLeft.x,
							y: midBottomLeft.y
						},
						topLeft: {
							x: midTopLeft.x,
							y: midTopLeft.y
						},
						topRight: {
							x: midTopRight.x,
							y: midTopRight.y
						},
						dimension: centeredAlignment.dimension
					});
					if (result.length === 0) return null;
					return result;
				}
				exports.locate = locate;
				function findAlignmentPattern(matrix, alignmentPatternQuads, topRight, topLeft, bottomLeft) {
					var _a;
					var dimension;
					var moduleSize;
					try {
						_a = computeDimension(topLeft, topRight, bottomLeft, matrix), dimension = _a.dimension, moduleSize = _a.moduleSize;
					} catch (e) {
						return null;
					}
					var bottomRightFinderPattern = {
						x: topRight.x - topLeft.x + bottomLeft.x,
						y: topRight.y - topLeft.y + bottomLeft.y
					};
					var modulesBetweenFinderPatterns = (distance(topLeft, bottomLeft) + distance(topLeft, topRight)) / 2 / moduleSize;
					var correctionToTopLeft = 1 - 3 / modulesBetweenFinderPatterns;
					var expectedAlignmentPattern = {
						x: topLeft.x + correctionToTopLeft * (bottomRightFinderPattern.x - topLeft.x),
						y: topLeft.y + correctionToTopLeft * (bottomRightFinderPattern.y - topLeft.y)
					};
					var alignmentPatterns = alignmentPatternQuads.map(function(q) {
						var x = (q.top.startX + q.top.endX + q.bottom.startX + q.bottom.endX) / 4;
						var y = (q.top.y + q.bottom.y + 1) / 2;
						if (!matrix.get(Math.floor(x), Math.floor(y))) return;
						var lengths = [
							q.top.endX - q.top.startX,
							q.bottom.endX - q.bottom.startX,
							q.bottom.y - q.top.y + 1
						];
						sum(lengths) / lengths.length;
						return {
							x,
							y,
							score: scorePattern({
								x: Math.floor(x),
								y: Math.floor(y)
							}, [
								1,
								1,
								1
							], matrix) + distance({
								x,
								y
							}, expectedAlignmentPattern)
						};
					}).filter(function(v) {
						return !!v;
					}).sort(function(a, b) {
						return a.score - b.score;
					});
					return {
						alignmentPattern: modulesBetweenFinderPatterns >= 15 && alignmentPatterns.length ? alignmentPatterns[0] : expectedAlignmentPattern,
						dimension
					};
				}
			})
		])["default"];
	});
})))(), 1);
var hunt_map_default = new URL("hunt-map-CM6QxYPv.svg", import.meta.url).href;
//#endregion
//#region src/games/classlive/HuntPad.tsx
/**
* A pupil's device in Code Hunt (docs/HUNT-PLAN.md). Everyone joins on their own device. Once the teacher has made the
* teams, each team's first pupil keeps theirs: it is the team's device. Everyone else's says "Put your device down".
*
* On the team's device, round and round until every poster is found:
*   1. Solve: the solver (turns go round the team) answers their own ladder question.
*   2. Find: the device shows only the coordinates ("F8") and the plain map (James, 16 Dec 2026: never the square). Help lights the column, then the row.
*   3. Scan: the camera reads the poster's QR code (or type the 4 letters). The wrong poster says where it is.
*/
/** Where the grid sits in the map picture (hunt-map.svg: 1880 x 1580, the grid 1740 x 1275 from 70, 235). */
var MAP_BOX = {
	left: 70 / 1880,
	top: 235 / 1580,
	width: 1740 / 1880,
	height: 1275 / 1580
};
var factOf$5 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
/** The middle of a square, as fractions of the map (for a pin). */
var squareMiddle = (sq) => ({
	x: (HUNT_COLS.indexOf(sq[0]) + .5) / HUNT_COLS.length,
	y: (Number(sq.slice(1)) - .5) / 17
});
/** Where the poster in a square is (each poster has its own square), else the square's middle. */
var posterAt = (sq) => {
	const p = HUNT_POSTERS.find((x) => x.square === sq);
	return p ? {
		x: p.x,
		y: p.y
	} : squareMiddle(sq);
};
/** The school map with the grid, and (for Help) the column, then the row lit up; never the square itself. */
function HuntMap({ square, help, pins = [], dots = false }) {
	const col = square ? HUNT_COLS.indexOf(square[0]) : -1;
	const row = square ? Number(square.slice(1)) - 1 : -1;
	const pc = (v) => `${v * 100}%`;
	const cw = MAP_BOX.width / HUNT_COLS.length;
	const rh = MAP_BOX.height / 17;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ch-map",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: hunt_map_default,
				alt: "The school map, with columns A to U along the top and rows 1 to 17 down the side"
			}),
			col >= 0 && help >= 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
				className: "ch-map__col",
				style: {
					left: pc(MAP_BOX.left + col * cw),
					top: pc(MAP_BOX.top),
					width: pc(cw),
					height: pc(MAP_BOX.height)
				}
			}),
			row >= 0 && help >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
				className: "ch-map__row",
				style: {
					left: pc(MAP_BOX.left),
					top: pc(MAP_BOX.top + row * rh),
					width: pc(MAP_BOX.width),
					height: pc(rh)
				}
			}),
			dots && HUNT_POSTERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
				className: "ch-map__dot",
				style: {
					left: pc(MAP_BOX.left + p.x * MAP_BOX.width),
					top: pc(MAP_BOX.top + p.y * MAP_BOX.height)
				}
			}, p.code)),
			pins.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
				className: "ch-map__pin",
				style: {
					left: pc(MAP_BOX.left + p.x * MAP_BOX.width),
					top: pc(MAP_BOX.top + p.y * MAP_BOX.height),
					["--c"]: p.colour
				},
				children: p.label
			}, p.label))
		]
	});
}
/** The camera, reading QR codes until it finds a Code Hunt poster. */
function Scanner({ onCode, onClose }) {
	const video = (0, import_react.useRef)(null);
	const [problem, setProblem] = (0, import_react.useState)(null);
	const [notPoster, setNotPoster] = (0, import_react.useState)(false);
	const got = (0, import_react.useRef)(onCode);
	got.current = onCode;
	(0, import_react.useEffect)(() => {
		let stream = null;
		let frame = 0;
		let stopped = false;
		const canvas = document.createElement("canvas");
		const ctx = canvas.getContext("2d", { willReadFrequently: true });
		const look = () => {
			if (stopped) return;
			const v = video.current;
			if (v && ctx && v.readyState >= 2 && v.videoWidth) {
				const scale = Math.min(1, 640 / v.videoWidth);
				canvas.width = Math.round(v.videoWidth * scale);
				canvas.height = Math.round(v.videoHeight * scale);
				ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
				const found = (0, import_jsQR.default)(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: "dontInvert" });
				if (found) {
					if (posterOfCode(found.data) >= 0) {
						stopped = true;
						got.current(found.data);
						return;
					}
					setNotPoster(true);
				}
			}
			frame = requestAnimationFrame(look);
		};
		if (!navigator.mediaDevices?.getUserMedia) {
			setProblem("This device can't use its camera here. Type the 4 letters instead.");
			return;
		}
		navigator.mediaDevices.getUserMedia({
			video: { facingMode: "environment" },
			audio: false
		}).then((s) => {
			if (stopped) {
				s.getTracks().forEach((t) => t.stop());
				return;
			}
			stream = s;
			if (video.current) {
				video.current.srcObject = s;
				video.current.play().catch(() => {});
			}
			frame = requestAnimationFrame(look);
		}).catch(() => setProblem("The camera is off. Type the 4 letters under the QR code instead."));
		return () => {
			stopped = true;
			cancelAnimationFrame(frame);
			stream?.getTracks().forEach((t) => t.stop());
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ch-scan",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Scan the poster",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ch-scan__title",
				children: "Point the camera at the poster's QR code"
			}),
			problem ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ch-problem",
				role: "alert",
				children: problem
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
				ref: video,
				className: "ch-scan__video",
				muted: true,
				playsInline: true,
				"aria-label": "Camera"
			}),
			notPoster && !problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ch-scan__note",
				children: "That QR code isn't a Code Hunt poster."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "ch-btn",
				onClick: onClose,
				children: "Close the camera"
			})
		]
	});
}
function TeamList({ t, me }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "hu-pad-team",
		"aria-label": `${t.name} team`,
		children: t.order.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: `${p.id === t.solver?.id ? "hu-pad-team--on" : ""} ${p.id === me ? "hu-pad-team--me" : ""}`,
			children: [
				p.id === t.device?.id ? "📱 " : "",
				p.name,
				p.id === me ? " (you)" : ""
			]
		}, p.id))
	});
}
function Places({ g, mine }) {
	const order = g.teams.map((_, i) => i).sort((a, b) => (g.teams[a].place ?? 99) - (g.teams[b].place ?? 99) || g.teams[b].stop - g.teams[a].stop);
	const first = g.teams.findIndex((t) => t.place === 1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-big hu-scores",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "hu-scores__head",
			children: first >= 0 ? `🏆 ${g.teams[first].name} team wins!` : "🗺️ What a hunt!"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: order.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			style: { borderColor: g.teams[i].colour },
			className: i === mine ? "hu-scores--me" : "",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [g.teams[i].name, i === mine ? " (your team)" : ""] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				g.teams[i].stop,
				" of ",
				g.teams[i].of,
				" posters"
			] })]
		}, i)) })]
	});
}
function HuntPad({ link, room, view, setView, me, station }) {
	const g = view.game;
	const team = g.teams.findIndex((x) => x.order.some((p) => p.id === me));
	const t = team >= 0 ? g.teams[team] : void 0;
	const isDevice = !!t && !!me && t.device?.id === me;
	const live = view.state === "live";
	const [kid, setKid] = (0, import_react.useState)(null);
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(0);
	const [scanning, setScanning] = (0, import_react.useState)(false);
	const [typed, setTyped] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const pending = (0, import_react.useRef)(null);
	const send = (0, import_react.useCallback)(async (body) => {
		try {
			const out = await link.send({
				room,
				team,
				...body
			});
			const b = out.body;
			if (b.view) setView(b.view);
			return out;
		} catch {
			return {
				status: 0,
				body: { error: "We lost the connection. Try again." }
			};
		}
	}, [
		link,
		room,
		team,
		setView
	]);
	const take = (0, import_react.useCallback)((b) => {
		if (b.kid) setKid(b.kid);
		setQuestion(b.question ?? null);
	}, []);
	const want = isDevice && live && (!kid || kid.phase === "solve" && !question);
	const [again, setAgain] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!want || busy) return;
		let dead = false;
		const id = window.setTimeout(() => {
			send({ action: "ask" }).then((out) => {
				if (dead) return;
				if (out.status === 200) take(out.body);
				setAgain((n) => n + 1);
			});
		}, again === 0 ? 150 : 2e3);
		return () => {
			dead = true;
			window.clearTimeout(id);
		};
	}, [
		want,
		busy,
		send,
		again,
		take
	]);
	(0, import_react.useEffect)(() => {
		setHelp(0);
	}, [kid?.square, kid?.stop]);
	(0, import_react.useEffect)(() => {
		if (!note) return;
		const id = window.setTimeout(() => setNote(null), 4e3);
		return () => window.clearTimeout(id);
	}, [note]);
	const onSubmit = async (value, ms) => {
		const q = question;
		if (!q) throw new Error("Try again.");
		const out = await send({
			action: "answer",
			slot: q.slot,
			answer: value,
			ms
		});
		const b = out.body;
		if (out.status !== 200) throw new Error(String(b.error ?? "Try again."));
		if (b.reason === "answered") {
			take(b);
			throw new Error("That one was already answered. Here is the next.");
		}
		pending.current = {
			kid: b.kid,
			question: b.question
		};
		if (b.free) setNote({
			text: "Here are your coordinates anyway. Keep going!",
			good: true
		});
		return {
			correct: b.right === true,
			fact: factOf$5(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const p = pending.current;
		pending.current = null;
		if (p) take(p);
	};
	const scan = async (code) => {
		setScanning(false);
		if (busy) return;
		setBusy(true);
		setProblem("");
		const out = await send({
			action: "play",
			do: "scan",
			code
		});
		setBusy(false);
		const b = out.body;
		if (out.status !== 200) {
			setProblem(String(b.error ?? "Try again."));
			return;
		}
		take(b);
		setTyped("");
		if (b.scan?.found) setNote({
			text: b.kid?.chest ? "🎉 Found it! Write down your chest digit." : "🎉 Found it! Pass the device to the next solver.",
			good: true
		});
		else if (b.scan && kid?.mode === "compass") setNote({
			text: "Not this one! Go back and check your compass directions.",
			good: false
		});
		else if (b.scan) setNote({
			text: `Not this one! This poster is at ${b.scan.square}. Yours is at ${kid?.square ?? "other coordinates"}.`,
			good: false
		});
	};
	const [code, setCode] = (0, import_react.useState)("");
	const openChest = async () => {
		if (busy) return;
		setBusy(true);
		setProblem("");
		const out = await send({
			action: "play",
			do: "chest",
			code
		});
		setBusy(false);
		const b = out.body;
		if (out.status !== 200) {
			setProblem(String(b.error ?? "Try again."));
			return;
		}
		take(b);
		if (!b.chest?.right) {
			setNote({
				text: "🔒 Still locked! Check your digits and their order.",
				good: false
			});
			setCode("");
		}
	};
	const skip = async () => {
		const out = await send({
			action: "play",
			do: "skip"
		});
		if (out.status === 200) take(out.body);
		else setProblem(String(out.body.error ?? "Try again."));
	};
	if (!t) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-pad ch-pad",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "hu-pad__top",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🗺️ Code Hunt" })
		}), view.state === "over" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Places, {
			g,
			mine: -1
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hu-big",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hu-up",
					children: "You're in!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "hu-name hu-name--mid",
					children: "Waiting for the teams…"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hu-tip",
					children: "Your teacher will make the teams. Keep your device for now."
				})
			]
		})]
	});
	const top = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "hu-pad__top",
		style: { background: t.colour },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
			"🗺️ ",
			t.name,
			" team · ",
			t.stop,
			" of ",
			t.of,
			" posters"
		] })
	});
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-pad ch-pad",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Places, {
			g,
			mine: team
		})]
	});
	if (!isDevice) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-pad ch-pad",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hu-big hu-down",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hu-down__icon",
					"aria-hidden": "true",
					children: "📵"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "hu-name hu-name--mid",
					children: "Put your device down"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "hu-up",
					children: [
						"You're in ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
							style: { color: t.colour },
							children: ["Team ", t.name]
						}),
						"."
					]
				}),
				t.device && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "hu-tip",
					children: [
						"📱 Your team plays on ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: t.device.name }),
						"'s device."
					]
				}),
				live && t.solver?.id === me && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hu-you-next",
					children: "⭐ You're the solver now! Go to your team's device."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamList, {
					t,
					me
				})
			]
		})]
	});
	if (!live) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-pad ch-pad",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hu-big",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "hu-up",
					children: ["Team ", t.name]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "hu-name hu-name--mid",
					children: station ? "✅ Ready!" : "📱 Keep this device"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hu-tip",
					children: station ? `This is Team ${t.name}'s iPad. Go and sit with your team.` : "It's your team's only device. Everyone else in your team puts theirs away."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamList, {
					t,
					me
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hu-wait",
					children: "Waiting for your teacher to press Start…"
				})
			]
		})]
	});
	if (kid?.phase === "done" || t.place !== null) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-pad ch-pad",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hu-big",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hu-down__icon",
					"aria-hidden": "true",
					children: "🏆"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "hu-name hu-name--mid",
					children: kid?.chest || g.chest ? "You opened the chest!" : "You found every poster!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "hu-up",
					children: [t.place === 1 ? "First team home! Amazing!" : `Finished in place ${t.place ?? ""}.`, " Go back to your teacher."]
				})
			]
		})]
	});
	if (kid?.phase === "chest" && kid.chest) {
		const c = kid.chest;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hu-pad ch-pad",
			children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ch-chest",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "ch-chest__icon",
						"aria-hidden": "true",
						children: "🧰"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "hu-name hu-name--mid",
						children: "Open the chest!"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "hu-up",
						children: [
							"Type the ",
							c.need,
							" digits from your posters, in the order you found them."
						]
					}),
					note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `ch-note ${note.good ? "ch-note--good" : ""}`,
						role: "status",
						children: note.text
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "ch-type ch-type--chest",
						onSubmit: (e) => {
							e.preventDefault();
							if (code.length === c.need) openChest();
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "ch-chest",
								children: "Chest code"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "ch-chest",
								value: code,
								maxLength: c.need,
								inputMode: "numeric",
								autoComplete: "off",
								onChange: (e) => setCode(e.target.value.replace(/\D/g, ""))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "ch-btn ch-btn--go",
								disabled: busy || code.length !== c.need,
								children: "🔓 Open"
							})
						]
					}),
					c.help ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "ch-chest__help",
						children: ["💡 Your digits were: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: c.help.join(" ") })]
					}) : c.tries > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "hu-tip",
						children: [
							c.triesBeforeHelp - c.tries,
							" more ",
							c.triesBeforeHelp - c.tries === 1 ? "try" : "tries",
							", then the digits show again."
						]
					}),
					problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ch-problem",
						role: "alert",
						children: problem
					})
				]
			})]
		});
	}
	const solverName = kid?.solver?.name ?? t.solver?.name ?? "Solver";
	if (!kid || kid.phase === "solve") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-pad ch-pad",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ch-solve",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "ch-solver",
					children: [
						"⭐ ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: solverName }),
						", it's your turn to solve!"
					]
				}),
				note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: `ch-note ${note.good ? "ch-note--good" : ""}`,
					role: "status",
					children: note.text
				}),
				kid?.chest && kid.chest.digit !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "ch-digit",
					children: [
						"🔐 Poster ",
						kid.chest.got,
						"'s chest digit: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: kid.chest.digit }),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Write it down!" })
					]
				}),
				question ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
					question: {
						id: question.slot,
						parts: question.parts,
						spoken: question.spoken,
						prompt: question.prompt,
						choices: question.choices,
						choiceLabels: question.choiceLabels,
						input: question.input,
						maxLength: question.maxLength
					},
					title: kid?.mode === "compass" && kid.from ? "Solve it to get your compass directions" : "Solve it to get your coordinates",
					note: kid && kid.wrong > 0 ? `${kid.freeAfter - kid.wrong} more try, then you get the clue anyway` : `Poster ${t.stop + 1} of ${t.of}`,
					spot: "Code Hunt",
					inline: true,
					scribble: false,
					onSubmit,
					onDone
				}, question.slot) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "hu-wait",
					children: [
						"Getting ",
						solverName,
						"'s question…"
					]
				}),
				problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "ch-problem",
					role: "alert",
					children: problem
				}),
				t.order.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "ch-link",
					onClick: () => void skip(),
					children: [solverName, " not here? Skip to the next person"]
				})
			]
		})]
	});
	const way = kid.mode === "compass" && kid.from && kid.square ? compassWay(kid.from, kid.square) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hu-pad ch-pad",
		children: [
			top,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ch-find",
				children: [
					way && kid.from ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ch-find__ask",
							children: "From the 📍 poster you're at, head"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ch-compass",
							"aria-label": kid.reo ? `Head ${way.head.reo}, ${way.head.en}` : `Head ${way.head.en}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: way.head.arrow
								}),
								" ",
								kid.reo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									way.head.reo,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
										"(",
										way.head.en,
										")"
									] })
								] }) : way.head.en[0].toUpperCase() + way.head.en.slice(1)
							]
						}),
						help >= 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "ch-legs",
							children: way.legs.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								l.point.arrow,
								" ",
								l.squares,
								" ",
								l.squares === 1 ? "square" : "squares",
								" ",
								kid.reo ? `${l.point.reo} (${l.point.en})` : l.point.en
							] }, l.point.en))
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ch-find__ask",
						children: "Find the poster at these coordinates"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ch-square",
						"aria-label": `Coordinates ${kid.square ?? ""}`,
						children: kid.square
					})] }),
					note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `ch-note ${note.good ? "ch-note--good" : ""}`,
						role: "status",
						children: note.text
					}),
					way && kid.from ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HuntMap, {
						square: null,
						help: 0,
						dots: true,
						pins: [{
							...posterAt(kid.from),
							colour: t.colour,
							label: "📍 You are here"
						}]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HuntMap, {
						square: kid.square,
						help
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ch-row",
						children: [way ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ch-btn ch-btn--help",
							onClick: () => setHelp(1),
							disabled: help >= 1,
							children: help === 0 ? "💡 Help me: how many squares?" : "💡 Walk these squares on the map"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ch-btn ch-btn--help",
							onClick: () => setHelp((h) => Math.min(2, h + 1)),
							disabled: help >= 2,
							children: help === 0 ? "💡 Help me" : help === 1 ? `💡 Column ${kid.square?.[0]} is lit. Now the row?` : `💡 Row ${kid.square?.slice(1)} is lit. Where do they cross?`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ch-btn ch-btn--go",
							disabled: busy,
							onClick: () => setScanning(true),
							children: "📷 Scan the poster"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "ch-type",
						onSubmit: (e) => {
							e.preventDefault();
							if (typed.trim().length === 4) scan(typed);
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "ch-code",
								children: "Or type the 4 letters:"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "ch-code",
								value: typed,
								maxLength: 4,
								autoCapitalize: "characters",
								autoComplete: "off",
								spellCheck: false,
								onChange: (e) => setTyped(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "ch-btn",
								disabled: busy || typed.length !== 4,
								children: "Check"
							})
						]
					}),
					problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ch-problem",
						role: "alert",
						children: problem
					})
				]
			}),
			scanning && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scanner, {
				onCode: (c) => void scan(c),
				onClose: () => setScanning(false)
			})
		]
	});
}
//#endregion
//#region src/games/classlive/StandPad.tsx
/**
* A pupil's own iPad in Stand Up If (docs/STAND-PLAN.md): the round's sign with their own number ("Stand up if your
* answer > 40"), their own ladder question, then Stand or Sit (James, 28 Nov 2026: kids press a button for standing or
* sitting). During the countdown it says what they chose, so they show it for real; then whether they were right and
* their streak of right in a row. Never shows anyone else's results.
*/
var factOf$4 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
var num = (x) => String(Math.round(x * 1e3) / 1e3);
function Streak({ me }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "su-streak",
		"aria-label": `${me.streak} right in a row. Best ${me.best}.`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "su-streak__now",
			children: [
				"🔥 ",
				me.streak,
				" in a row"
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "su-streak__best",
			children: ["Best ", me.best]
		})]
	});
}
function StandPad({ link, room, view, me: meView, setMe, setView, clock }) {
	const g = view.game;
	const me = meView?.game.kind === "stand" ? meView.game : {
		kind: "stand",
		streak: 0,
		best: 0,
		spots: 0,
		go: null,
		last: null
	};
	const [now, setNow] = (0, import_react.useState)(() => clock());
	const [asked, setAsked] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)("");
	const [again, setAgain] = (0, import_react.useState)(0);
	const [choosing, setChoosing] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const id = window.setInterval(() => setNow(clock()), 250);
		return () => window.clearInterval(id);
	}, [clock]);
	const t = view.startedAt === null ? 0 : Math.max(0, now - view.startedAt);
	const r = g.round;
	const phase = r && view.state === "live" ? standPhase(r, t) : null;
	const send = (0, import_react.useCallback)(async (body) => {
		try {
			const out = await link.send({
				room,
				...body
			});
			const b = out.body;
			if (b.view) setView(b.view);
			if (b.me) setMe(b.me);
			return out;
		} catch {
			return {
				status: 0,
				body: { error: "We lost the connection. Try again." }
			};
		}
	}, [
		link,
		room,
		setView,
		setMe
	]);
	const need = phase === "think" && r && !me.go && asked?.n !== r.n ? r.n : null;
	(0, import_react.useEffect)(() => {
		if (need === null) return;
		let dead = false;
		send({ action: "ask" }).then((out) => {
			if (dead) return;
			const b = out.body;
			if (out.status === 200 && b.question && b.n === need && b.sign && typeof b.target === "number") setAsked({
				n: b.n,
				question: b.question,
				sign: b.sign,
				target: b.target
			});
			else if (out.status !== 200 || !b.question) window.setTimeout(() => {
				if (!dead) setAgain((n) => n + 1);
			}, 2e3);
		});
		return () => {
			dead = true;
		};
	}, [
		need,
		send,
		again
	]);
	const onSubmit = async (value, ms) => {
		if (!asked) throw new Error("Try again.");
		const q = asked.question;
		const out = await send({
			action: "answer",
			n: asked.n,
			slot: q.slot,
			answer: value,
			ms
		});
		const b = out.body;
		if (out.status !== 200) {
			if (b.reason === "old_round") setAsked(null);
			throw new Error(String(b.error ?? "Try again."));
		}
		return {
			correct: b.right === true,
			fact: factOf$4(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const choose = async (stand) => {
		if (!me.go) return;
		setChoosing(true);
		setProblem("");
		const out = await send({
			action: "play",
			n: me.go.n,
			stand
		});
		setChoosing(false);
		if (out.status !== 200) setProblem(String(out.body.error ?? "Try again."));
	};
	const top = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "su-pad__top",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🧍 Stand Up If" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Streak, { me })]
	});
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "su-pad",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "su-pad__big",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "su-pad__icon",
					"aria-hidden": "true",
					children: "🐊"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Well done!" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"You got ",
					me.spots,
					" ",
					me.spots === 1 ? "round" : "rounds",
					" right. Your best streak: ",
					me.best,
					" in a row."
				] })
			]
		})]
	});
	if (!r || !phase) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "su-pad",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "su-pad__big",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "su-pad__icon",
				"aria-hidden": "true",
				children: "🐊"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: view.state === "lobby" ? "Waiting for your teacher to start." : "Get ready!" })]
		})]
	});
	const go = me.go && me.go.n === r.n ? me.go : null;
	if (phase === "think") {
		if (!go) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "su-pad su-pad--asking",
			children: [top, asked && asked.n === r.n ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "su-mine",
				"aria-label": `Stand up if your answer is ${SIGN_WORDS[asked.sign].words} ${num(asked.target)}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stand up if your answer" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: "su-mine__sign",
						children: asked.sign
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: "su-mine__num",
						children: num(asked.target)
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "su-q",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
					question: {
						id: asked.question.slot,
						parts: asked.question.parts,
						spoken: asked.question.spoken,
						prompt: asked.question.prompt,
						choices: asked.question.choices,
						choiceLabels: asked.question.choiceLabels,
						input: asked.question.input,
						maxLength: asked.question.maxLength
					},
					title: "Work out your answer",
					note: `Then check: is it ${SIGN_WORDS[asked.sign].words} ${num(asked.target)}?`,
					spot: "Stand Up If",
					inline: true,
					scribble: false,
					onSubmit,
					onDone: () => void 0
				}, `${r.n}:${asked.question.slot}`)
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "su-wait",
				children: "Getting your question…"
			})]
		});
		const sentence = `${num(go.answer)} ${go.sign} ${num(go.target)}`;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "su-pad",
			children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "su-pad__big",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "su-answer",
						children: [
							go.right ? "✅ " : "",
							"The answer is ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: num(go.answer) }),
							go.right ? "" : " (not quite this time)"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "su-ask",
						children: [
							"Is ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "su-ask__sum",
								children: sentence
							}),
							" ?"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "su-ask__words",
						children: [
							"Is ",
							num(go.answer),
							" ",
							SIGN_WORDS[go.sign].words,
							" ",
							num(go.target),
							"?"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "su-choose",
						role: "group",
						"aria-label": "Stand or sit",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `su-pick su-pick--stand ${go.stand === true ? "su-pick--on" : ""}`,
							"aria-pressed": go.stand === true,
							disabled: choosing,
							onClick: () => void choose(true),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🧍"
							}), "Yes: Stand"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `su-pick su-pick--sit ${go.stand === false ? "su-pick--on" : ""}`,
							"aria-pressed": go.stand === false,
							disabled: choosing,
							onClick: () => void choose(false),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🪑"
							}), "No: Sit"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "su-locked",
						role: "status",
						children: go.stand === null ? "Tap one." : "Locked in! You can change it until the countdown."
					}),
					problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "su-problem",
						role: "alert",
						children: problem
					})
				]
			})]
		});
	}
	if (phase === "stand") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `su-pad su-pad--show ${go?.stand === true ? "su-pad--stand" : go?.stand === false ? "su-pad--sit" : ""}`,
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "su-pad__big",
			children: go?.stand === true ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "su-pad__icon",
				"aria-hidden": "true",
				children: "🧍"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Stand up!" })] }) : go?.stand === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "su-pad__icon",
				"aria-hidden": "true",
				children: "🪑"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Stay sitting!" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "su-pad__icon",
				"aria-hidden": "true",
				children: "⏰"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Too late this round. Stay sitting!" })] })
		})]
	});
	const last = me.last && me.last.n === r.n ? me.last : null;
	if (!last) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "su-pad",
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "su-pad__big",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Checking…" })
		})]
	});
	const sum = `${num(last.answer)} ${last.sign} ${num(last.target)}`;
	const why = last.truth ? `${sum} is true, so stand.` : `${sum} is not true, so sit.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `su-pad ${last.spot ? "su-pad--right" : "su-pad--wrong"}`,
		children: [top, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "su-pad__big",
			role: "status",
			children: !last.took ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "su-pad__icon",
					"aria-hidden": "true",
					children: "⏰"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "You missed this round." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Answer and tap Stand or Sit before the countdown." })
			] }) : last.spot ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "su-pad__icon",
					"aria-hidden": "true",
					children: "🎉"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Right!" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "su-why",
					children: why
				}),
				me.streak >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "su-hot",
					children: [
						"🔥 ",
						me.streak,
						" in a row!"
					]
				})
			] }) : last.right ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "su-pad__icon",
					"aria-hidden": "true",
					children: "💪"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Your answer was right! ✅" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "su-why",
					children: last.stand === null ? `${num(last.answer)} was right, but you didn't tap Stand or Sit in time.` : `${num(last.answer)} was right, but ${why}`
				}),
				last.stand !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"You chose ",
					last.stand ? "Stand" : "Sit",
					". Check the sign next time!"
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "New streak next round!" })
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "su-pad__icon",
					"aria-hidden": "true",
					children: "💪"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Not this time." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Your answer wasn't right: it was ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: num(last.answer) }),
					"."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "su-why",
					children: why
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "New streak next round!" })
			] })
		})]
	});
}
//#endregion
//#region src/games/classlive/thronesMusic.ts
/**
* Musical Thrones: is the music on right now? True from a round's start until its (secret) stop time, false from then
* until the next round starts. Re-renders exactly at those moments, so the track cuts out when the music stops.
*/
function useMusicOn(round, startedAt, clock) {
	const [, setTick] = (0, import_react.useState)(0);
	const t = startedAt === null ? 0 : clock() - startedAt;
	const on = !!round && t >= round.startAt && t < round.musicEnd;
	const startAt = round?.startAt;
	const musicEnd = round?.musicEnd;
	(0, import_react.useEffect)(() => {
		if (startAt === void 0 || musicEnd === void 0 || startedAt === null) return;
		const now = clock() - startedAt;
		const nextAt = now < startAt ? startAt : now < musicEnd ? musicEnd : null;
		if (nextAt === null) return;
		const id = window.setTimeout(() => setTick((x) => x + 1), Math.max(0, nextAt - now) + 5);
		return () => window.clearTimeout(id);
	}, [
		startAt,
		musicEnd,
		startedAt,
		clock,
		on
	]);
	return on;
}
//#endregion
//#region src/games/classlive/ClashBoard.tsx
/**
* Colour Clash's board (docs/CLASH-PLAN.md), the same on the big screen and each pupil's device: the map floor (painted,
* or a drawn stand-in), the tiles in team colours (a canvas, drawn as blobs of wet paint), golden tiles, the round's
* hazards, power-ups, splats and avatars. Positions are board units (x 0 to w, y 0 to 1), placed in % of the board, which
* is w wide and 1 high (widescreen since 27 Nov 2026; square for older games).
*/
var teamColour = (t) => TEAM_WORDS$1[Math.min(4, Math.max(1, t))].colour;
var clashPowerPic = (p) => painted("clash-fx", `power-${p}`);
var hazardPic = (map, h) => painted("clash-fx", `${h}-${map}`);
var pct$4 = (v) => `${v * 100}%`;
/** The board's width (height 1), for the tokens and dots drawn on it. */
var Wide$2 = (0, import_react.createContext)(1);
/** Where a spot goes on the board, as CSS left/top. */
var at$2 = (x, y, w) => ({
	left: pct$4(x / w),
	top: pct$4(y)
});
var ICONS = {
	park: "🌳",
	rooftops: "🏙️",
	beach: "🏖️",
	space: "🪐"
};
function Disc$2({ x, y, r, className, pic, spin, children }) {
	const w = (0, import_react.useContext)(Wide$2);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className,
		style: {
			left: pct$4((x - r) / w),
			top: pct$4(y - r),
			width: pct$4(r * 2 / w),
			height: pct$4(r * 2),
			...pic ? { backgroundImage: `url(${pic})` } : {},
			...spin !== void 0 ? { transform: `rotate(${spin}deg)` } : {}
		},
		children
	});
}
/** The paint, as blobs (each tile a rounded square plus a soft circle, so neighbours run together). */
function Paint({ tiles, w }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const c = ref.current;
		const ctx = c?.getContext("2d");
		if (!c || !ctx) return;
		const cell = 20;
		const cols = colsOf(w);
		c.width = cols * cell;
		c.height = 480;
		ctx.clearRect(0, 0, c.width, c.height);
		for (let i = 0; i < cols * 24; i++) {
			const team = Number(tiles[i] ?? "0");
			if (!team) continue;
			const x = i % cols * cell;
			const y = Math.floor(i / cols) * cell;
			ctx.fillStyle = teamColour(team);
			ctx.beginPath();
			ctx.roundRect(x - 1, y - 1, 22, 22, 5);
			ctx.fill();
			ctx.beginPath();
			ctx.arc(x + cell / 2, y + cell / 2, cell * .78, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.globalCompositeOperation = "source-atop";
		const g = ctx.createLinearGradient(0, 0, c.width, c.height);
		g.addColorStop(0, "rgba(255,255,255,0.18)");
		g.addColorStop(.5, "rgba(255,255,255,0)");
		g.addColorStop(1, "rgba(0,0,0,0.12)");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, c.width, c.height);
		ctx.globalCompositeOperation = "source-over";
	}, [tiles, w]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "cc-paint",
		"aria-hidden": "true"
	});
}
function ClashBoard({ map, w = 1, round, t, tiles, splats, children, dim }) {
	const pic = (w > 1 ? painted("clash", `map-${map}-wide`) : null) ?? painted("clash", `map-${map}`);
	const cols = colsOf(w);
	const gold = painted("clash-fx", "golden");
	const portal = painted("clash-fx", "portal");
	const rollers = round ? [round.roller, round.roller2].filter(Boolean) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wide$2.Provider, {
		value: w,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `cc-board cc-board--${map} ${w > 1 ? "cc-board--wide" : ""} ${pic ? "cc-board--painted" : ""} ${dim ? "cc-board--dim" : ""}`,
			style: {
				aspectRatio: `${w} / 1`,
				["--cc-cols"]: cols,
				...pic ? { backgroundImage: `url(${pic})` } : {}
			},
			"aria-label": MAP_WORDS$1[map].name,
			children: [
				!pic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cc-board__ground",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ICONS[map] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paint, {
					tiles,
					w
				}),
				round?.golden.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `cc-gold ${gold ? "cc-gold--painted" : ""}`,
					style: {
						left: pct$4(i % cols / cols),
						top: pct$4(Math.floor(i / cols) / 24),
						width: pct$4(1 / cols),
						height: pct$4(1 / 24),
						...gold ? { backgroundImage: `url(${gold})` } : {}
					}
				}, `g${i}`)),
				round?.hole && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$2, {
					x: w / 2,
					y: .5,
					r: .15,
					className: "cc-fountain",
					pic: hazardPic(map, "fountain")
				}),
				round?.storms.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$2, {
					...s,
					className: "cc-goo",
					pic: hazardPic(map, "goo")
				}, `s${i}`)),
				round?.ice.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$2, {
					...s,
					className: "cc-slip",
					pic: hazardPic(map, "slip")
				}, `i${i}`)),
				round?.teleports.map((tp, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$2, {
					x: tp.a.x,
					y: tp.a.y,
					r: TELEPORT_R$1 * 1.4,
					className: "cc-portal",
					pic: portal
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$2, {
					x: tp.b.x,
					y: tp.b.y,
					r: TELEPORT_R$1 * 1.4,
					className: "cc-portal cc-portal--b",
					pic: portal
				})] }, `t${i}`)),
				round?.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$2, {
					x: it.x,
					y: it.y,
					r: GRAB_R$2 * .7,
					className: "cc-item",
					children: clashPowerPic(it.power) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: clashPowerPic(it.power),
						alt: ""
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: POWER_WORDS$2[it.power].emoji
					})
				}, `it${it.id}`)),
				rollers.map((ro, i) => {
					const p = rollerAt(ro, t);
					const spin = (ro.axis === "x" ? p.x : p.y) / (2 * Math.PI * ro.r) * 360 % 360;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$2, {
						x: p.x,
						y: p.y,
						r: ro.r,
						className: "cc-roller",
						pic: hazardPic(map, "roller"),
						spin
					}, `r${i}`);
				}),
				splats?.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "cc-splat",
					style: {
						...at$2(s.x, s.y, w),
						width: pct$4(s.r * 2.4 / cols),
						height: pct$4(s.r * 2.4 / 24),
						["--tc"]: teamColour(s.team)
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
					]
				}, s.key)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cc-board__people",
					children
				})
			]
		})
	});
}
/** One avatar on the board, ringed in its team's colour. */
function ClashToken({ x, y, size, team, children, className = "", label }) {
	const w = (0, import_react.useContext)(Wide$2);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cc-token ${className}`,
		style: {
			...at$2(x, y, w),
			width: pct$4(size / w),
			height: pct$4(size),
			["--tc"]: teamColour(team)
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cc-token__body",
			children
		}), label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cc-token__name",
			children: label
		})]
	});
}
/** Applies changed tiles to a tiles string. */
function withTiles(tiles, changes) {
	if (!changes.length) return tiles;
	const a = tiles.split("");
	for (const [i, team] of changes) if (i >= 0 && i < a.length) a[i] = String(team);
	return a.join("");
}
//#endregion
//#region src/games/classlive/ClashGuide.tsx
/**
* Colour Clash: the power-ups and hazards page (as Four Corners' CornersGuide, whose fc-guide look it reuses). Opened from
* the big screen's lobby, the teacher's card and a pupil's lobby screen.
*/
var HAZARDS = [
	{
		key: "portal",
		emoji: "🌀",
		how: "Comes in pairs: step in one and pop out of the other."
	},
	{
		key: "goo",
		emoji: "🟤",
		how: "Slows you right down while you are in it."
	},
	{
		key: "slip",
		emoji: "🧊",
		how: "Slippery! You slide and can’t stop quickly."
	},
	{
		key: "roller",
		emoji: "🛞",
		how: "Two roll across the board. Get hit and you go flying!"
	},
	{
		key: "fountain",
		emoji: "⛲",
		how: "Sits in the middle: you can’t cross it or paint it, so go round."
	}
];
function Pic$2({ src, emoji }) {
	return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "fc-guide__pic",
		src,
		alt: ""
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "fc-guide__pic fc-guide__pic--emoji",
		"aria-hidden": "true",
		children: emoji
	});
}
var hazardSrc = (map, h) => h === "portal" ? painted("clash-fx", "portal") : painted("clash-fx", `${h}-${map}`);
function ClashGuide({ map, onClose }) {
	const [shown, setShown] = (0, import_react.useState)(map);
	const w = MAP_WORDS$1[shown];
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fc-guide",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Power-ups and hazards",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fc-guide__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "fc-guide__head",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Power-ups and hazards" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cl-btn cl-btn--small",
						onClick: onClose,
						children: "Close ✕"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "fc-guide__title",
					children: ["💣 Paint bombs ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "earned before each round" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "fc-guide__note",
					children: [
						"Before each round there is power-up time. Answer questions on your device: every right answer earns one paint bomb, up to ",
						3,
						". While painting there are no questions. Tap 💣 to splat your colour round where you stand."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "fc-guide__title",
					children: ["⚡ Power-ups ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["from round ", UNLOCK$2.items] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fc-guide__note",
					children: "Run over one to pick it up (you can carry one). Tap it to switch it on. It doesn’t use a bomb."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "fc-guide__grid",
					children: POWERS$2.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$2, {
							src: clashPowerPic(p),
							emoji: POWER_WORDS$2[p].emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: POWER_WORDS$2[p].name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: POWER_WORDS$2[p].how })
					] }, p))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "fc-guide__title",
					children: "⚠️ On the map"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cl-chips fc-guide__maps",
					role: "group",
					"aria-label": "Map",
					children: CLASH_MAPS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `cl-choice ${shown === m ? "cl-choice--on" : ""}`,
						"aria-pressed": shown === m,
						onClick: () => setShown(m),
						children: MAP_WORDS$1[m].name
					}, m))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fc-guide__note",
					children: "A new one joins in each round, so the game gets wilder as it goes."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "fc-guide__grid",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$2, {
							src: painted("clash-fx", "golden"),
							emoji: "✨"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["Golden tiles ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["round ", UNLOCK$2.golden] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Each one counts ",
							3,
							" tiles for the team that paints it last."
						] })
					] }), HAZARDS.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$2, {
							src: hazardSrc(shown, h.key),
							emoji: h.emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
							w[h.key],
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["round ", UNLOCK$2[h.key]] })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: h.how })
					] }, h.key))]
				})
			]
		})
	}), document.body);
}
//#endregion
//#region src/games/classlive/ClashPad.tsx
/**
* Colour Clash, the pupil's device (docs/CLASH-PLAN.md): a joystick (or arrow keys / WASD) runs their avatar over the
* board and the database paints the tiles they cross in their team's colour (`link.clashPaint`, about every 0.4 s;
* painting is decided there, not here). Before each round (16 Dec 2026) there is power-up time: the device asks
* question after question (no board, no joystick) and each right answer earns a paint bomb, up to 3. While painting
* there are no questions: the big Bomb button splats a bomb where they stand, and a held power-up switches on with a
* tap (Space or 1, and 2 on laptops). Games made before have one Bomb button that brings a question: a right answer
* splats their colour round where they stand. Never shows anyone else's results; the board shows the other pupils as dots.
*/
var SEND_MS$3 = 400;
var factOf$3 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
function ClashPad({ link: baseLink, room, view, me, setMe, setView, clock, avatar }) {
	const link = useEdgeLink(baseLink, room, view.edge);
	const pub = view.game.kind === "clash" ? view.game : null;
	const mg = me && me.game.kind === "clash" ? me.game : null;
	const r = pub?.round ?? null;
	/** The board's width (height 1): wide since 27 Nov 2026. */
	const bw = r?.w ?? pub?.w ?? 1;
	const keysDir = useKeys$2();
	const stickDir = (0, import_react.useRef)({
		x: 0,
		y: 0
	});
	const pos = (0, import_react.useRef)({
		p: mg?.spot ?? {
			x: bw / 2,
			y: .5
		},
		v: {
			x: 0,
			y: 0
		}
	});
	const placed = (0, import_react.useRef)(-1);
	const others = (0, import_react.useRef)([]);
	const lastSent = (0, import_react.useRef)(0);
	const since = (0, import_react.useRef)(null);
	const tilesRound = (0, import_react.useRef)(0);
	const [tiles, setTiles] = (0, import_react.useState)(blankTiles(bw));
	const grabbing = (0, import_react.useRef)(null);
	const [, setFrame] = (0, import_react.useState)(0);
	const [asking, setAsking] = (0, import_react.useState)(false);
	const [splats, setSplats] = (0, import_react.useState)([]);
	const [say, setSay] = (0, import_react.useState)(null);
	const [guide, setGuide] = (0, import_react.useState)(false);
	const [shake, setShake] = (0, import_react.useState)(0);
	const sayN = (0, import_react.useRef)(0);
	const pendingMe = (0, import_react.useRef)(null);
	const toast = (0, import_react.useCallback)((text, good) => setSay({
		n: ++sayN.current,
		text,
		good
	}), []);
	const tNow = () => view.startedAt === null ? 0 : clock() - view.startedAt;
	if (mg && mg.placed !== placed.current) {
		placed.current = mg.placed;
		pos.current = {
			p: { ...mg.spot },
			v: {
				x: 0,
				y: 0
			}
		};
	}
	/** Save the spot (painting on the way) and take the tiles that changed. */
	const send = (0, import_react.useCallback)((p) => {
		if (room === null) return;
		link.clashPaint(room, p.x, p.y, since.current).then((out) => {
			if (!out) return;
			others.current = out.spots;
			if (out.round !== tilesRound.current) {
				tilesRound.current = out.round;
				setTiles(withTiles(blankTiles(bw), out.tiles));
			} else if (out.tiles.length) setTiles((old) => withTiles(old, out.tiles));
			since.current = out.round !== tilesRound.current ? null : out.now - 50;
		}, () => void 0);
	}, [
		link,
		room,
		bw
	]);
	const live = view.state === "live" && !!r;
	/** Power-up time before painting (rounds made since 16 Dec 2026 have `askTo`). */
	const earnRounds = r?.askTo !== void 0;
	const askPhase = view.state === "live" && asking$1(r, tNow());
	const asked = useLiveQuestion({
		toast,
		live: view.state === "live",
		wanted: () => earnRounds ? !!r && tNow() < r.paintFrom : paintingNow
	});
	const question = asked.question;
	const frozen = !!question || asking;
	(0, import_react.useEffect)(() => {
		if (room === null || !live) return;
		let id = 0;
		let last = performance.now();
		const loop = (ts) => {
			const dt = ts - last;
			last = ts;
			const t = tNow();
			const now = Date.now();
			if (r && painting(r, t) && !frozen) {
				const k = keysDir();
				const dir = k.x || k.y ? k : stickDir.current;
				const before = pos.current.p;
				const hitBefore = pos.current.hitAt;
				pos.current = stepMove(pos.current, dir, dt, r, t, !!mg && mg.speedTo !== null && t < mg.speedTo);
				if (pos.current.hitAt !== void 0 && pos.current.hitAt !== hitBefore && pub) {
					toast(`💥 The ${MAP_WORDS$1[pub.map].roller.toLowerCase()} knocked you flying!`);
					try {
						navigator.vibrate?.(200);
					} catch {}
					setShake(Date.now());
				}
				const warped = Math.hypot(pos.current.p.x - before.x, pos.current.p.y - before.y) > .2;
				if (now - lastSent.current >= (link.sendMs ?? SEND_MS$3) || warped) {
					lastSent.current = now;
					send(pos.current.p);
				}
				if (!mg?.held && grabbing.current === null) {
					const it = r.items.find((x) => Math.hypot(x.x - pos.current.p.x, x.y - pos.current.p.y) < GRAB_R$2 + AVATAR_R$2);
					if (it) {
						grabbing.current = it.id;
						const p = pos.current.p;
						link.clashPaint(room, p.x, p.y, since.current).then(() => link.send({
							action: "play",
							room,
							grab: it.id
						})).then((out) => {
							const b = out.body;
							if (b.me) setMe(b.me);
							if (b.view) setView(() => b.view);
							if (out.status === 200 && b.me?.game.kind === "clash" && b.me.game.held) toast(`${POWER_WORDS$2[b.me.game.held].emoji} Got ${POWER_WORDS$2[b.me.game.held].name}! Drop a bomb to switch it on.`, true);
						}, () => void 0).finally(() => {
							window.setTimeout(() => {
								grabbing.current = null;
							}, 600);
						});
					}
				}
			} else if (now - lastSent.current > 1e3) {
				lastSent.current = now;
				send(pos.current.p);
			}
			setFrame((f) => (f + 1) % 1e6);
			id = requestAnimationFrame(loop);
		};
		id = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(id);
	}, [
		room,
		live,
		r,
		frozen,
		mg?.held,
		mg?.speedTo,
		send,
		link
	]);
	const t = tNow();
	const canAskNow = askPhase && !!mg && t >= mg.nextAt && mg.earned < 3;
	const askBusy = (0, import_react.useRef)(false);
	const askAfter = (0, import_react.useRef)(0);
	const askNext = async () => {
		if (!canAskNow || question || askBusy.current || room === null || Date.now() < askAfter.current) return;
		askBusy.current = true;
		askAfter.current = Date.now() + 800;
		try {
			const out = await link.send({
				action: "ask",
				room
			});
			const b = out.body;
			if (out.status === 200 && b.question) asked.start(b.question);
			else if (b.error && out.status !== 409) toast(b.error);
		} catch {
			toast("We lost the connection. Try again.");
		} finally {
			askBusy.current = false;
		}
	};
	(0, import_react.useEffect)(() => {
		if (askPhase && canAskNow && !question && !askBusy.current) askNext();
	});
	const tapBusy = (0, import_react.useRef)(false);
	const tapUse = async (what) => {
		if (tapBusy.current || room === null || !mg || !paintingNow) return;
		tapBusy.current = true;
		const held = mg.held;
		try {
			const p = pos.current.p;
			await link.clashPaint(room, p.x, p.y, since.current).catch(() => null);
			const out = await link.send({
				action: "play",
				room,
				use: what
			});
			const b = out.body;
			if (b.me) setMe(b.me);
			if (b.view) setView(() => b.view);
			if (out.status === 200) {
				const r2 = what === "power" && held === "mega" ? 5.5 : what === "power" && (held === "brush" || held === "speed") ? 0 : 2.2;
				if (r2 > 0) {
					setSplats((x) => [...x, {
						key: Date.now(),
						x: p.x,
						y: p.y,
						r: r2,
						team: mg.team
					}].slice(-4));
					window.setTimeout(() => setSplats((x) => x.slice(1)), 1e3);
				}
				try {
					navigator.vibrate?.(80);
				} catch {}
				toast(what === "power" && held ? `${POWER_WORDS$2[held].emoji} ${POWER_WORDS$2[held].name}! ${POWER_WORDS$2[held].how}` : "💣 Splat!", true);
				lastSent.current = 0;
			} else toast(b.error ?? "Try again in a moment.");
		} catch {
			toast("We lost the connection. Try again.");
		} finally {
			window.setTimeout(() => {
				tapBusy.current = false;
			}, 300);
		}
	};
	const keyRef = (0, import_react.useRef)(() => void 0);
	keyRef.current = (k) => {
		if (!earnRounds || question) return;
		if (k === " " || k === "1") tapUse("bomb");
		else if (k === "2") tapUse("power");
	};
	(0, import_react.useEffect)(() => {
		const down = (e) => {
			const tag = e.target?.tagName;
			if (![
				" ",
				"1",
				"2"
			].includes(e.key) || tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
			e.preventDefault();
			keyRef.current(e.key);
		};
		window.addEventListener("keydown", down);
		return () => window.removeEventListener("keydown", down);
	}, []);
	const canBomb = live && !!r && painting(r, t) && !frozen && (mg ? clock() - (view.startedAt ?? 0) >= mg.nextAt : false);
	const bomb = async () => {
		if (earnRounds) {
			tapUse("bomb");
			return;
		}
		if (room === null || asking || question) return;
		setAsking(true);
		await link.clashPaint(room, pos.current.p.x, pos.current.p.y, since.current).catch(() => null);
		const out = await link.send({
			action: "ask",
			room
		}).catch(() => null);
		const b = out?.body;
		if (out?.status === 200 && b?.question) asked.start(b.question);
		else if (b?.error) toast(String(b.error));
		setAsking(false);
	};
	const paintingNow = !!r && painting(r, t);
	const canTap = earnRounds && paintingNow && !!mg && mg.charges > 0;
	const onSubmit = async (value, ms) => {
		const q = question;
		asked.marking(true);
		let out;
		try {
			out = await link.send({
				action: "answer",
				room,
				slot: q.slot,
				answer: value,
				ms
			});
		} catch {
			asked.marking(false);
			throw new Error("We lost the connection. Try again.");
		}
		const b = out.body;
		if (out.status !== 200) throw asked.refused(out.status, b.reason, b.error);
		pendingMe.current = {
			me: b.me,
			view: b.view
		};
		if (b.right && earnRounds) try {
			navigator.vibrate?.(40);
		} catch {}
		return {
			correct: b.right === true,
			fact: factOf$3(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const was = mg;
		const next = pendingMe.current;
		pendingMe.current = null;
		if (next?.me) setMe(next.me);
		if (next?.view) setView(() => next.view);
		asked.close();
		const now = next?.me?.game.kind === "clash" ? next.me.game : null;
		if (earnRounds) {
			if (now && now.earned >= 3) toast(`💣 You have all 3 bombs! Get ready to paint.`, true);
			return;
		}
		if (now && was && now.bombs > was.bombs) {
			setSplats((s) => [...s, {
				key: Date.now(),
				x: pos.current.p.x,
				y: pos.current.p.y,
				r: now.streak >= 5 ? 3.6 : now.streak >= 3 ? 2.9 : 2.2,
				team: now.team
			}].slice(-4));
			window.setTimeout(() => setSplats((s) => s.slice(1)), 1e3);
			try {
				navigator.vibrate?.(80);
			} catch {}
			if (was.held) toast(`${POWER_WORDS$2[was.held].emoji} ${POWER_WORDS$2[was.held].name}! ${POWER_WORDS$2[was.held].how}`, true);
			else toast(now.streak >= 3 ? `💥 ${now.streak} in a row: a bigger splat!` : "💣 Splat!", true);
			lastSent.current = 0;
		}
	};
	if (!pub || !mg) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			children: "Getting ready…"
		})
	});
	const team = TEAM_WORDS$1[mg.team];
	const tc = { ["--tc"]: teamColour(mg.team) };
	const words = MAP_WORDS$1[pub.map];
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		style: tc,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "cl-c-title",
				children: [
					"You're on the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cc-pad__team",
						children: team.name
					}),
					" team!"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 120
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					"Answer questions before each round to earn paint bombs. Then run over the floor to paint it ",
					team.name.toLowerCase(),
					", and tap 💣 to splat a big patch!"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: ["Today's map: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: words.name })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cl-btn fc-guide-btn",
				onClick: () => setGuide(true),
				children: "⚡ Power-ups and hazards"
			}),
			guide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClashGuide, {
				map: pub.map,
				onClose: () => setGuide(false)
			})
		]
	});
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		style: tc,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: mg.place === 1 ? `🏆 ${team.name} wins!` : mg.place ? `${team.name} came ${[
					"",
					"1st",
					"2nd",
					"3rd",
					"4th"
				][mg.place]}` : "Finished!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 110
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "cc-pad-stats",
				children: [
					[
						"🎨",
						mg.painted,
						"tiles painted"
					],
					[
						"💣",
						mg.bombs,
						"paint bombs"
					],
					[
						"🔥",
						mg.bestStreak,
						"right in a row, best"
					],
					[
						"🎁",
						mg.grabs,
						"power-ups picked up"
					]
				].filter(([, n]) => n > 0).map(([e, n, w]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: e
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: n }),
					" ",
					w
				] }, w))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-look",
				children: "Look at the big screen!"
			})
		]
	});
	const ready = !!r && t < r.paintFrom && !askPhase;
	const counting = !!r && t >= r.paintTo;
	const left = r && paintingNow ? Math.max(0, Math.ceil((r.paintTo - t) / 1e3)) : null;
	const here = pos.current.p;
	const speedOn = mg.speedTo !== null && t < mg.speedTo;
	const brushOn = mg.brushTo !== null && t < mg.brushTo;
	if (askPhase && r) {
		const askLeft = Math.max(0, Math.ceil((r.askTo - t) / 1e3));
		const full = mg.earned >= 3;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-c-center cc-earn",
			style: tc,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "cc-earn__top",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "cc-pad__team",
							children: [
								team.emoji,
								" ",
								team.name
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "⚡ Power-up time" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "cc-earn__time",
							"aria-label": `${askLeft} seconds left`,
							children: ["⏱️ ", askLeft]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cc-earn__role",
					children: [
						"Round ",
						r.n,
						". Every right answer earns a paint bomb!"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cc-earn__slots",
					"aria-label": `${mg.earned} of 3 bombs`,
					children: Array.from({ length: 3 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `cc-earn__slot ${i < mg.earned ? "is-on" : ""}`,
						children: i < mg.earned ? "💣" : ""
					}, i))
				}),
				question ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fc-q cc-earn__q",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
						question: {
							id: question.slot,
							parts: question.parts,
							spoken: question.spoken,
							prompt: question.prompt,
							choices: question.choices,
							choiceLabels: question.choiceLabels,
							input: question.input,
							maxLength: question.maxLength
						},
						title: "💣 Earn a paint bomb",
						note: "Right answer: one bomb",
						spot: "Colour Clash",
						inline: true,
						scribble: false,
						onSubmit,
						onDone,
						...asked.walkAway
					}, question.slot)
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-c-say",
					children: full ? `You have all 3 bombs! Get ready to paint.` : "Next question coming…"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cl-c-fb cc-earn__fb",
					"aria-live": "polite",
					children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "cl-s-card__text",
							children: say.text
						})
					}, say.n)
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cc-pad cc-pad--run ${bw > 1 ? "cc-pad--wide" : ""}`,
		style: tc,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "cc-pad__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cc-pad__team",
						children: [
							team.emoji,
							" ",
							team.name
						]
					}),
					left !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: `cc-pad__left ${left <= 5 ? "is-low" : ""}`,
						children: left
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: ready ? "Get ready…" : counting ? "👀 Look at the big screen!" : "" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", r?.n ?? 0] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `cc-pad__board ${Date.now() - shake < 500 ? "cc-pad__hit" : ""}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ClashBoard, {
					map: pub.map,
					w: bw,
					round: r,
					t,
					tiles,
					splats,
					dim: !paintingNow,
					children: [others.current.map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cc-dot",
						style: at$2(o.x, o.y, bw)
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClashToken, {
						x: here.x,
						y: here.y,
						size: AVATAR_R$2 * 2.3,
						team: mg.team,
						className: `cc-token--me ${frozen ? "cc-token--frozen" : ""} ${speedOn ? "cc-token--fast" : ""} ${brushOn ? "cc-token--brush" : ""}`,
						label: "You",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: avatar ?? null,
							size: 64
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cc-pad__controls",
				children: [
					mg.held && (earnRounds ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "cc-held cc-held--tap",
						disabled: !paintingNow,
						onClick: () => void tapUse("power"),
						title: "2 works too",
						children: [clashPowerPic(mg.held) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: clashPowerPic(mg.held),
							alt: ""
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cc-held__emoji",
							"aria-hidden": "true",
							children: POWER_WORDS$2[mg.held].emoji
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: POWER_WORDS$2[mg.held].name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Tap to switch it on."
						] })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cc-held",
						role: "status",
						children: [clashPowerPic(mg.held) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: clashPowerPic(mg.held),
							alt: ""
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cc-held__emoji",
							"aria-hidden": "true",
							children: POWER_WORDS$2[mg.held].emoji
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: POWER_WORDS$2[mg.held].name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Your next bomb switches it on."
						] })]
					})),
					(speedOn || brushOn) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cc-held",
						role: "status",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cc-held__emoji",
							children: brushOn ? "🖌️" : "👟"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: brushOn ? "Big Brush ON" : "Speed Shoes ON" })]
					}),
					paintingNow && !question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Joystick$2, { onDir: (d) => {
						stickDir.current = d;
					} }),
					earnRounds ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "cc-bomb",
						disabled: !canTap,
						onClick: () => void tapUse("bomb"),
						"aria-label": `Paint bomb: splat your colour here. ${mg.charges} left`,
						title: "Space or 1 works too",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "💣"
							}),
							"Bomb ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
								className: "cc-bomb__left",
								children: ["×", mg.charges]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "cc-bomb",
						disabled: !canBomb,
						onClick: () => void bomb(),
						"aria-label": "Paint bomb: answer a question to splat your colour",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "💣"
						}), asking ? "…" : "Bomb"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-fb cc-fb",
				"aria-live": "polite",
				children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cl-s-card__text",
						children: say.text
					})
				}, say.n)
			}),
			question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cc-q",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
					question: {
						id: question.slot,
						parts: question.parts,
						spoken: question.spoken,
						prompt: question.prompt,
						choices: question.choices,
						choiceLabels: question.choiceLabels,
						input: question.input,
						maxLength: question.maxLength
					},
					title: mg.held ? `💣 Bomb + ${POWER_WORDS$2[mg.held].name}` : "💣 Paint bomb",
					note: mg.streak >= 2 ? `${mg.streak} in a row: keep going for a bigger splat!` : "Answer right to splat your colour",
					spot: "Colour Clash",
					inline: true,
					scribble: false,
					onSubmit,
					onDone,
					...asked.walkAway
				}, question.slot)
			})
		]
	});
}
//#endregion
//#region src/games/classlive/GhostBoard.tsx
/**
* Ghost Tag's map (docs/GHOST-PLAN.md), drawn the same on the big screen and on each pupil's device: the painted map
* (or a drawn stand-in), the crypt the ghosts start in, the stones pupils bump into, sticky patches, teleports, the
* swooping bats and the power-ups. Positions are board units (x 0 to w, y 0 to 1), placed in % of the board, which is
* w wide and 1 high (widescreen since 26 Nov 2026; square for older games).
*/
/** Each map's stand-ins for its stones and teleports. */
var STAND_IN = {
	graveyard: {
		stone: "🪦",
		teleport: "🕳️",
		bats: "🦇",
		crypt: "⚰️"
	},
	mansion: {
		stone: "🪑",
		teleport: "🪞",
		bats: "📚",
		crypt: "🔥"
	},
	pumpkin: {
		stone: "🎃",
		teleport: "🪵",
		bats: "🐦‍⬛",
		crypt: "🧑‍🌾"
	},
	ship: {
		stone: "🛢️",
		teleport: "🚪",
		bats: "🕊️",
		crypt: "☸️"
	}
};
var ghostPic = (name) => painted("ghost-fx", name);
var powerPicG = (p) => painted("ghost-fx", `power-${p}`);
var pct$3 = (v) => `${v * 100}%`;
/** The board's width (height 1), for the tokens and dots drawn on it. */
var Wide$1 = (0, import_react.createContext)(1);
/** Where a spot goes on the board, as CSS left/top. */
var at$1 = (x, y, w) => ({
	left: pct$3(x / w),
	top: pct$3(y)
});
function Disc$1({ x, y, r, className, pic, children }) {
	const w = (0, import_react.useContext)(Wide$1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className,
		style: {
			left: pct$3((x - r) / w),
			top: pct$3(y - r),
			width: pct$3(r * 2 / w),
			height: pct$3(r * 2),
			...pic ? { backgroundImage: `url(${pic})` } : {}
		},
		children
	});
}
function GhostBoard({ map, w = 1, round, t, children, dark }) {
	const pic = (w > 1 ? painted("ghost", `map-${map}-wide`) : null) ?? painted("ghost", `map-${map}`);
	const crypt = cryptOf(w);
	const s = STAND_IN[map];
	const open = !round || t >= round.startAt;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wide$1.Provider, {
		value: w,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `fc-board gt-board gt-board--${map} ${w > 1 ? "gt-board--wide" : ""} ${pic ? "fc-board--painted" : ""}`,
			style: {
				aspectRatio: `${w} / 1`,
				...pic ? { backgroundImage: `url(${pic})` } : {}
			},
			children: [
				!pic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "gt-board__ground",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$1, {
					x: crypt.x,
					y: crypt.y,
					r: crypt.r,
					className: `gt-crypt ${open ? "gt-crypt--open" : ""}`,
					pic: ghostPic(`${map}-crypt`),
					children: !ghostPic(`${map}-crypt`) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: s.crypt
					})
				}),
				round?.slows.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$1, {
					...c,
					className: "gt-slow",
					pic: ghostPic(`${map}-slow`)
				}, `s${i}`)),
				round?.teleports.map((tp, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$1, {
					x: tp.a.x,
					y: tp.a.y,
					r: TELEPORT_R * 1.5,
					className: "gt-warp",
					pic: ghostPic(`${map}-teleport`),
					children: !ghostPic(`${map}-teleport`) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: s.teleport
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$1, {
					x: tp.b.x,
					y: tp.b.y,
					r: TELEPORT_R * 1.5,
					className: "gt-warp gt-warp--b",
					pic: ghostPic(`${map}-teleport`),
					children: !ghostPic(`${map}-teleport`) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: s.teleport
					})
				})] }, `t${i}`)),
				round?.stones.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$1, {
					...c,
					className: "gt-stone",
					pic: ghostPic(`${map}-stone`),
					children: !ghostPic(`${map}-stone`) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: s.stone
					})
				}, `st${i}`)),
				round?.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$1, {
					x: it.x,
					y: it.y,
					r: GRAB_R$1 * .75,
					className: "fc-item gt-item",
					children: powerPicG(it.power) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: powerPicG(it.power),
						alt: ""
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: POWER_WORDS$1[it.power].emoji
					})
				}, `it${it.id}`)),
				round?.bats.map((b, i) => {
					const p = rollerAt(b, t);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc$1, {
						x: p.x,
						y: p.y,
						r: b.r,
						className: "gt-bats",
						pic: ghostPic(`${map}-bats`),
						children: !ghostPic(`${map}-bats`) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							"aria-hidden": "true",
							children: [s.bats, s.bats]
						})
					}, `b${i}`);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fc-board__people",
					children
				}),
				dark && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "gt-fog",
					"aria-label": MAP_WORDS[map].fog
				})
			]
		})
	});
}
/** A player on the board: their avatar, dressed as a ghost when they are one. */
function GhostToken({ x, y, size, ghost, children, className = "", label }) {
	const w = (0, import_react.useContext)(Wide$1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-token gt-token ${ghost ? "gt-token--ghost" : ""} ${className}`,
		style: {
			...at$1(x, y, w),
			width: pct$3(size / w),
			height: pct$3(size)
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-token__body",
				children
			}),
			ghost && (ghostPic("sheet") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "gt-token__sheet",
				src: ghostPic("sheet"),
				alt: ""
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "gt-token__sheet gt-token__sheet--emoji",
				"aria-hidden": "true",
				children: "👻"
			})),
			label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "fc-token__name",
				children: label
			})
		]
	});
}
//#endregion
//#region src/games/classlive/clashVoice.ts
/**
* Colour Clash's Bella lines (docs/CLASH-PLAN.md), spread into LINES and HOWTO in voiceLines.ts (kept here so the Class
* Live games built side by side don't edit the same lines). No numbers in lines with clips except spelled-out ones.
*/
var CLASH_LINES = {
	clashStart: [
		"Colour Clash is on! Run over the floor to paint it your colour!",
		"Get ready to paint! Cover the floor in your team colour!",
		"Here we go! Paint everything you can!"
	],
	clashReady: [
		"Fresh floor! Get ready to paint!",
		"New round! Find an empty patch and paint it!",
		"Get ready, painters!"
	],
	clashEarnFirst: ["Power-up time! Answer questions on your device. Every right answer earns a paint bomb.", "First, paint bombs! Answer on your device to earn up to three."],
	clashEarn: [
		"Power-up time! Answer to earn paint bombs.",
		"Earn your paint bombs before the painting starts!",
		"Quick, answer to earn paint bombs!"
	],
	clashEarnHurry: ["Ten seconds to earn paint bombs!", "Nearly time to paint! Finish your question."],
	clashTen: [
		"Ten seconds left! Splat, splat, splat!",
		"Ten seconds! Keep painting!",
		"Nearly time! Ten seconds to go!"
	],
	clashCount: [
		"Time's up! Let's count the paint!",
		"Brushes down! Who painted the most?",
		"Stop! Let us see who covered the most floor!"
	],
	clashTie: [
		"It's a tie! What a battle!",
		"Too close to call. It is a tie!",
		"Exactly the same! A tie!"
	],
	clashWinRed: [
		"Red wins the round!",
		"The red team takes it!",
		"Red! Red painted the most!"
	],
	clashWinBlue: [
		"Blue wins the round!",
		"The blue team takes it!",
		"Blue! Blue painted the most!"
	],
	clashWinGreen: [
		"Green wins the round!",
		"The green team takes it!",
		"Green! Green painted the most!"
	],
	clashWinYellow: [
		"Yellow wins the round!",
		"The yellow team takes it!",
		"Yellow! Yellow painted the most!"
	],
	clash_items: ["Power-ups have appeared! Run over one, then tap it to switch it on."],
	clash_golden: ["Golden tiles! Each golden tile counts three. Paint them last!"],
	clash_portal: ["Portals! Step into one and pop out of the other."],
	clash_goo: ["Watch out for the sticky patches. They slow you down!"],
	clash_slip: ["Slippery paint! You will slide and you cannot stop fast."],
	clash_roller: ["Rollers are coming! Get hit and you go flying!"],
	clash_fountain: ["A fountain in the middle! Go round it. Nobody can paint it."]
};
//#endregion
//#region src/games/classlive/ghostLines.ts
/**
* Ghost Tag's Bella lines (docs/GHOST-PLAN.md), spread into LINES and the clip list in voiceLines.ts. No names, no
* numbers, so every line has a clip. A few takes each, said in turn.
*/
var GHOST_LINES = {
	ghostStart: [
		"Ghost Tag is on! Run from the ghosts!",
		"Here we go! Do not let the ghosts catch you!",
		"The ghosts are waking up. Run!"
	],
	ghostRound: [
		"New round! New ghosts!",
		"Everyone back! The ghosts are in the crypt.",
		"Get ready for the next round!"
	],
	ghostEarnFirst: ["Power-up time! Answer questions on your device. Every right answer earns a power-up.", "First, power-ups! Answer on your device to earn up to three."],
	ghostEarn: [
		"Power-up time! Answer on your device.",
		"Earn your power-ups before the ghosts wake up!",
		"Quick, answer to earn power-ups!"
	],
	ghostEarnHurry: ["Ten seconds to earn power-ups!", "Nearly time to run! Finish your question."],
	ghostHunt: [
		"Ghosts, go and get them!",
		"The ghosts are out! Run!",
		"Here they come! Run, run, run!"
	],
	ghostTag: [
		"Caught! Another ghost!",
		"Boo! Got one!",
		"Oh no, you are a ghost now!",
		"Another one joins the ghosts!"
	],
	ghostVanish: [
		"Poof! Invisible!",
		"Now you see them, now you do not!",
		"Vanished!"
	],
	ghostLantern: [
		"A ghost lit its lantern!",
		"The lantern can see invisible players!",
		"Lantern on!"
	],
	ghostDash: [
		"Ghost dash!",
		"Whoosh! A ghost is speeding!",
		"Watch out, a speedy ghost!"
	],
	ghostBounce: [
		"Garlic! The ghost bounced off!",
		"Ha! The garlic shield worked!",
		"Bounced! Garlic saves the day!"
	],
	ghostFreeze: [
		"Frost bomb! The ghosts are frozen!",
		"Brrr! Frozen ghosts!",
		"Freeze! The ghosts cannot move!"
	],
	ghostTwoLeft: [
		"Only two left!",
		"Just two players left!",
		"Two left! Who will win?"
	],
	ghostLast: [
		"The last one standing wins the round!",
		"We have a winner! The last one standing!",
		"Last one standing! Amazing!"
	],
	ghostTime: [
		"Time is up! Everyone still running wins the round!",
		"That is the round! The survivors win!",
		"Round over! Well done, survivors!"
	],
	ghostAll: [
		"The ghosts caught everyone!",
		"Everyone is a ghost! Spooky!",
		"The ghosts win this round!"
	],
	ghostHurry: [
		"Ten seconds left in this round!",
		"Hang on, nearly there!",
		"Ten more seconds!"
	],
	mech_ghost_items: ["Power-ups! Run over one to grab it."],
	mech_ghost_teleport: ["Teleports! Step in one to pop out of the other."],
	mech_ghost_slow: ["Sticky patches! They slow you down, but not the ghosts."],
	mech_ghost_fog: ["Fog! The big screen cannot see far. Use your device!"],
	mech_ghost_bats: ["Watch out! Something swoops across the map and knocks you flying."]
};
//#endregion
//#region src/games/classlive/crewLines.ts
/**
* Glitches' Bella lines (docs/CREW-PLAN.md): Bella is the factory computer. Spread into LINES and the clip list in
* voiceLines.ts. No names and no numbers, so every line has a clip; Bella never says who voted for whom, and the
* reveal is only "That was a Glitch" or "That was Crew" (names stay on the screen). A few takes each, said in turn.
*/
var CREW_LINES = {
	crewStart: [
		"Beep boop! Welcome to the robot factory. Check your role!",
		"Factory computer online. Look at your device to see your role!",
		"Good morning, crew! Some of you are secretly Glitches. Shh!"
	],
	crewRound: [
		"New shift! New roles! Check your device.",
		"Everyone back to the canteen. New roles are ready!",
		"Next shift starting. Who are the Glitches this time?"
	],
	crewWork: [
		"Shift started! Do your jobs and keep the factory running!",
		"Machines on! Get to work, crew!",
		"Off you go! Fill up the power bar!"
	],
	crewSpark: [
		"Beep! A machine is sparking!",
		"Warning! Machine down!",
		"Uh oh, sparks! Fix that machine!",
		"Alert! Something has been jammed!"
	],
	crewMend: [
		"Machine fixed! Great work!",
		"Mended! Back to full power!",
		"Sparks gone. Nice fixing!"
	],
	crewDark: [
		"Lights out! Somebody flicked the switch!",
		"Power cut! It is dark in here!",
		"Who turned off the lights?"
	],
	crewLight: [
		"Lights back on! Thank you!",
		"The control room fixed the lights!",
		"Bright again!"
	],
	crewThree: [
		"Three machines are sparking! Time for a meeting?",
		"Danger! Three machines are down!",
		"The factory is in trouble! Three machines are sparking!"
	],
	crewMeeting: [
		"Emergency meeting in the canteen!",
		"Alarm! Everyone to the canteen!",
		"Stop work! Meeting time!"
	],
	crewTalk: [
		"Talk it over. Who was near the sparking machines?",
		"Share what you saw. Be kind, and use your clues!",
		"Time to talk. Who is the Glitch?"
	],
	crewVote: [
		"Vote now on your device. It is a secret!",
		"Voting time! Pick someone, or skip.",
		"Cast your secret vote!"
	],
	crewGlitch: [
		"That was a Glitch! Well spotted!",
		"Glitch found! Beep boop, drone mode on!",
		"Yes! That was a Glitch!"
	],
	crewCrew: [
		"Oh no, that was Crew! Drone mode on.",
		"That was not a Glitch. That was Crew!",
		"Whoops! That was a crew member."
	],
	crewNobody: [
		"Nobody was sent off. Back to work!",
		"No one was picked. Keep your eyes open!",
		"A tie! Nobody leaves. Back to work!"
	],
	crewWinPower: [
		"Full power! The crew win the round!",
		"The factory is powered up! Crew win!",
		"Power bar full! Brilliant work, crew!"
	],
	crewWinFound: [
		"Every Glitch was found! The crew win!",
		"All the Glitches are drones now. Crew win!",
		"Great detective work! The crew win!"
	],
	crewWinJammed: [
		"Four machines jammed! The Glitches win the round!",
		"The factory has stopped! Glitches win!",
		"Too many sparks! The Glitches win!"
	],
	crewWinTime: [
		"Shift over, and the power bar is not full. The Glitches win!",
		"Time is up! The Glitches win this round!",
		"The clock ran out. Glitches win!"
	],
	crewWinMany: [
		"The Glitches have taken over the factory! Glitches win!",
		"There are as many Glitches as crew. Glitches win!",
		"The Glitches win this round!"
	],
	crewHurry: [
		"Thirty seconds left in this shift!",
		"Hurry, the shift is nearly over!",
		"Quick! Fill that power bar!"
	],
	mech_crew_items: ["Power-ups in the factory! Grab one, then answer a question to switch it on."],
	mech_crew_lights: ["New trick! The Glitches can turn off the lights. Fix them in the control room."],
	mech_crew_belts: ["Conveyor belts! They carry you along. Watch your step!"]
};
({
	...GHOST_LINES,
	...CREW_LINES
}), { ...CLASH_LINES };
//#endregion
//#region src/games/classlive/CornersScene.tsx
/**
* Four Corners on the big screen (docs/CORNERS-PLAN.md): the board with everyone's avatar gliding between saved spots
* (read every 0.3 s), the countdown, the big tumbling dice, the jail, the safe-rounds board and the podium. Rounds run
* on the server's clock: this asks the server (`onTick`) just after each deadline so it moves on.
*/
//#endregion
//#region src/games/classlive/netStats.ts
/**
* Connection numbers for the Cloudflare pilot's before-and-after (docs/plans/classlive-edge/PLAN.md): the same numbers
* on the school server and on Cloudflare. Each Ghost Tag pad and big screen counts its spot calls (how long each took,
* how many came back empty or failed) and how often fresh spots arrived, then sends one summary when the game ends
* (`action: 'stats'`, kept in classlive_netstats). No answers, scores or names.
*/
var pct$2 = (xs, p) => {
	if (!xs.length) return null;
	const s = [...xs].sort((a, b) => a - b);
	return Math.round(s[Math.min(s.length - 1, Math.floor(p * s.length))]);
};
var NetStats = class {
	start = Date.now();
	rtts = [];
	gaps = [];
	calls = 0;
	empty = 0;
	fresh = 0;
	lastFresh = 0;
	/** Big screen: pupil dots that moved between reads. */
	moved = 0;
	/** One spot call: how long it took, and whether fresh spots came back (`seen` changed). */
	call(ms, got, isNew, moved = 0) {
		this.calls++;
		if (this.rtts.length < 5e3) this.rtts.push(ms);
		if (!got) this.empty++;
		if (got && isNew) this.freshNow(moved);
	}
	freshNow(moved) {
		const now = Date.now();
		if (this.lastFresh && this.gaps.length < 5e3) this.gaps.push(now - this.lastFresh);
		this.lastFresh = now;
		this.fresh++;
		this.moved += moved;
	}
	summary() {
		const s = Math.max(1, (Date.now() - this.start) / 1e3);
		return {
			seconds: Math.round(s),
			calls: this.calls,
			empty: this.empty,
			fresh: this.fresh,
			rttP50: pct$2(this.rtts, .5),
			rttP95: pct$2(this.rtts, .95),
			gapP50: pct$2(this.gaps, .5),
			gapP95: pct$2(this.gaps, .95),
			freshPerS: Math.round(this.fresh / s * 10) / 10,
			movedPerS: Math.round(this.moved / s * 10) / 10
		};
	}
	get worth() {
		return this.calls >= 20;
	}
};
/** Counts while the game is live and sends the summary once, when it's over (or the screen closes). */
function useNetStats(link, room, part, live, over, edge) {
	const stats = (0, import_react.useRef)(null);
	const sent = (0, import_react.useRef)(false);
	if (live && !stats.current) stats.current = new NetStats();
	const send = (0, import_react.useRef)(() => {});
	send.current = () => {
		const s = stats.current;
		if (sent.current || !s?.worth || room === null) return;
		sent.current = true;
		link.send({
			action: "stats",
			room,
			part,
			version: edge ? "edge" : "db",
			stats: s.summary()
		}).catch(() => void 0);
	};
	(0, import_react.useEffect)(() => {
		if (over) send.current();
	}, [over]);
	(0, import_react.useEffect)(() => () => send.current(), []);
	return stats;
}
//#endregion
//#region src/games/classlive/GhostScene.tsx
/**
* Ghost Tag on the big screen (docs/GHOST-PLAN.md): the map with everyone's avatar gliding between saved spots (read
* every 0.3 s), ghosts in white sheets, invisible pupils hidden, the round's countdown, catches with a pop and a sound,
* the last one standing, and the podium. The server decides every catch: this asks it (`onTick`) twice a second while
* a hunt is on, and just after each deadline otherwise.
*/
var MECH_ABOUT = {
	items: () => "Power-ups! Run over one to grab it: garlic shield, speed boots or a frost bomb.",
	teleport: (w) => `${w.teleport}s! Step in one to pop out of the other.`,
	slow: (w) => `${w.slow}! They slow you down, but ghosts float over them.`,
	fog: (w) => `${w.fog}! The big screen can't see you after a while. Use your device!`,
	bats: (w) => `${w.bats}! It swoops across the map and knocks you flying.`
};
//#endregion
//#region src/games/classlive/GhostCard.tsx
/**
* Ghost Tag's parts of the Class Live page (docs/GHOST-PLAN.md): the teacher's setup card, the lobby's head, the
* How to play sheet and the "How it works" page (power-ups and map tricks, pictures once painted).
*/
var MECH_EMOJI = {
	items: "🎁",
	teleport: "🕳️",
	slow: "🕸️",
	fog: "🌫️",
	bats: "🦇"
};
function Pic$1({ src, emoji }) {
	return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "fc-guide__pic",
		src,
		alt: ""
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "fc-guide__pic fc-guide__pic--emoji",
		"aria-hidden": "true",
		children: emoji
	});
}
/** Power-ups and map tricks, with the chosen map's names (tabs for the others). */
function GhostHelp({ map, onClose }) {
	const [shown, setShown] = (0, import_react.useState)(map);
	const w = MAP_WORDS[shown];
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fc-guide",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "How Ghost Tag works",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fc-guide__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "fc-guide__head",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "How Ghost Tag works" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cl-btn cl-btn--small",
						onClick: onClose,
						children: "Close ✕"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "fc-guide__grid",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$1, {
							src: ghostPic("sheet"),
							emoji: "👻"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Ghosts" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Touch a player to make them a ghost too. Ghosts float through ",
							w.stones.toLowerCase(),
							"."
						] })
					] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "fc-guide__title",
					children: ["⚡ Earn power-ups ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "before each round" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "fc-guide__note",
					children: [
						"Before each chase there is power-up time. Answer questions on your device: every right answer earns one power-up, up to ",
						3,
						". In the chase there are no questions, just tap a button to use one."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "fc-guide__grid",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$1, {
								src: ghostPic("vanish"),
								emoji: "✨"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: USE_WORDS.vanish.name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: USE_WORDS.vanish.how })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$1, {
								src: powerPicG("freeze"),
								emoji: "❄️"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: USE_WORDS.freeze.name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: USE_WORDS.freeze.how })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$1, {
								src: ghostPic("dash"),
								emoji: "💨"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
								USE_WORDS.dash.name,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "ghosts" })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: USE_WORDS.dash.how })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$1, {
								src: ghostPic("lantern"),
								emoji: "🏮"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
								USE_WORDS.lantern.name,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "ghosts" })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: USE_WORDS.lantern.how })
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "fc-guide__title",
					children: ["🎁 Power-ups on the map ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["from round ", UNLOCK$1.items] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fc-guide__note",
					children: "Run over one to use it straight away. Only players who aren’t ghosts can pick them up."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "fc-guide__grid",
					children: POWERS$1.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$1, {
							src: powerPicG(p),
							emoji: POWER_WORDS$1[p].emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: POWER_WORDS$1[p].name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: POWER_WORDS$1[p].how })
					] }, p))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "fc-guide__title",
					children: "⚠️ Map tricks"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cl-chips fc-guide__maps",
					role: "group",
					"aria-label": "Map",
					children: MAPS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `cl-choice ${shown === m ? "cl-choice--on" : ""}`,
						"aria-pressed": shown === m,
						onClick: () => setShown(m),
						children: MAP_WORDS[m].name
					}, m))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fc-guide__note",
					children: "A new one joins in each round, so the game gets wilder as it goes."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "fc-guide__grid",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$1, {
							src: ghostPic(`${shown}-stone`),
							emoji: "🪦"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: w.stones }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Players bump into them. Ghosts float straight through!" })
					] }), MECHANICS.filter((m) => m !== "items").map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic$1, {
							src: m === "fog" ? null : ghostPic(`${shown}-${m === "slow" ? "slow" : m === "teleport" ? "teleport" : "bats"}`),
							emoji: MECH_EMOJI[m]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
							m === "slow" ? w.slow : m === "teleport" ? `${w.teleport}s` : m === "bats" ? w.bats : w.fog,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["round ", UNLOCK$1[m]] })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: MECH_ABOUT[m](w) })
					] }, m))]
				})
			]
		})
	}), document.body);
}
//#endregion
//#region src/games/classlive/GhostPad.tsx
/**
* Ghost Tag, the pupil's device (docs/GHOST-PLAN.md): a joystick (or arrow keys / WASD) moves their own avatar at once;
* the spot is saved every 0.4 s (0.3 s with someone near; one call at a time, see liveLink `gated`) through `link.ghostMove`, which brings back every other
* spot with who is a ghost (no names). Before each round (16 Dec 2026) there is power-up time: the device asks question
* after question and each right answer earns one power-up (up to 3). During the chase there are no questions: big
* buttons use them (pupils: vanish, frost bomb; ghosts: speed dash, lantern), Space and 1/2 on laptops. Games made
* before have one button that asks a question. Running over a power-up on the map grabs it. Never shows anyone's results.
*/
var SEND_MS$2 = 400;
var SEND_NEAR_MS = 300;
var factOf$2 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
function GhostPad({ link: baseLink, room, view, me, setMe, setView, clock, avatar }) {
	const link = useEdgeLink(baseLink, room, view.edge);
	const pub = view.game.kind === "ghost" ? view.game : null;
	const mg = me && me.game.kind === "ghost" ? me.game : null;
	const r = pub?.round ?? null;
	/** The map's width (height 1): wide since 26 Nov 2026. */
	const bw = r?.w ?? pub?.w ?? 1;
	const keysDir = useKeys$2();
	const stickDir = (0, import_react.useRef)({
		x: 0,
		y: 0
	});
	const pos = (0, import_react.useRef)({
		p: mg?.spot ?? {
			x: bw / 2,
			y: .8
		},
		v: {
			x: 0,
			y: 0
		}
	});
	const placed = (0, import_react.useRef)(-1);
	const seen = (0, import_react.useRef)(null);
	const lastSent = (0, import_react.useRef)(0);
	const grabbing = (0, import_react.useRef)(null);
	const [, setFrame] = (0, import_react.useState)(0);
	const [say, setSay] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(false);
	const [flash, setFlash] = (0, import_react.useState)(null);
	const sayN = (0, import_react.useRef)(0);
	const askBusy = (0, import_react.useRef)(false);
	const pendingMe = (0, import_react.useRef)(null);
	const toast = (0, import_react.useCallback)((text, good) => setSay({
		n: ++sayN.current,
		text,
		good
	}), []);
	const tNow = () => view.startedAt === null ? 0 : clock() - view.startedAt;
	if (mg && mg.placed !== placed.current) {
		placed.current = mg.placed;
		pos.current = {
			p: { ...mg.spot },
			v: {
				x: 0,
				y: 0
			}
		};
	}
	const seenRound = (0, import_react.useRef)(-1);
	const ghost = !!mg?.ghost || !!seen.current?.me.ghost && !!r && !r.done && seenRound.current === r.n && tNow() >= r.startAt;
	const live = view.state === "live" && !!r && !r.done;
	/** Power-up time before the chase (rounds made since 16 Dec 2026 have `askTo`). */
	const earnRounds = r?.askTo !== void 0;
	const askPhase = live && asking(r, tNow());
	const asked = useLiveQuestion({
		toast,
		live: live && !(earnRounds && !!r && tNow() >= r.startAt)
	});
	const question = asked.question;
	const netStats = useNetStats(baseLink, room, "pad", view.state === "live", view.state === "over", !!view.edge);
	(0, import_react.useEffect)(() => {
		if (room === null) return;
		let id = 0;
		let last = performance.now();
		const loop = (ts) => {
			const dt = ts - last;
			last = ts;
			const t = tNow();
			if (live && r && mg && t >= (r.askTo ?? r.readyAt)) {
				const k = keysDir();
				const dir = k.x || k.y ? k : stickDir.current;
				const hitBefore = pos.current.hitAt;
				pos.current = stepGhost(pos.current, dir, dt, r, t, {
					ghost,
					speed: speedOf$1({
						...mg,
						ghost
					}, t)
				});
				if (pos.current.hitAt !== void 0 && pos.current.hitAt !== hitBefore && pub) {
					toast(`💥 The ${MAP_WORDS[pub.map].bats.toLowerCase()} knocked you flying!`);
					try {
						navigator.vibrate?.(200);
					} catch {}
				}
				const p = pos.current.p;
				const near = (seen.current?.spots ?? []).some(([x, y, kind]) => (ghost ? kind === 0 || kind === 3 : kind === 1) && Math.hypot(x - p.x, y - p.y) < .25);
				const now = Date.now();
				if (now - lastSent.current >= (link.sendMs ?? (near ? SEND_NEAR_MS : SEND_MS$2))) {
					lastSent.current = now;
					const send = link.ghostMove ?? (async () => null);
					const n = r.n;
					const t0 = performance.now();
					send(room, p.x, p.y).then((got) => {
						netStats.current?.call(performance.now() - t0, !!got, !!got && got !== seen.current);
						if (got) {
							seen.current = got;
							seenRound.current = n;
						}
					}, () => {
						netStats.current?.call(performance.now() - t0, false, false);
					});
				}
				if (!ghost && grabbing.current === null) {
					const it = r.items.find((x) => Math.hypot(x.x - p.x, x.y - p.y) < GRAB_R$1 + AVATAR_R$1);
					if (it) {
						grabbing.current = it.id;
						link.move(room, p.x, p.y).then(() => link.send({
							action: "play",
							room,
							grab: it.id
						})).then((out) => {
							const b = out.body;
							if (b.me) setMe(b.me);
							if (b.view) setView(() => b.view);
							if (out.status === 200) toast(`${POWER_WORDS$1[it.power].emoji} ${POWER_WORDS$1[it.power].name}! ${POWER_WORDS$1[it.power].how}`, true);
						}, () => void 0).finally(() => {
							window.setTimeout(() => {
								grabbing.current = null;
							}, 600);
						});
					}
				}
			}
			setFrame((f) => (f + 1) % 1e6);
			id = requestAnimationFrame(loop);
		};
		id = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(id);
	}, [
		room,
		live,
		r,
		mg,
		ghost,
		link
	]);
	const wasGhost = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (wasGhost.current === false && ghost && live) {
			setFlash({
				n: Date.now(),
				kind: "caught"
			});
			try {
				navigator.vibrate?.([
					120,
					60,
					200
				]);
			} catch {}
			asked.close();
		}
		wasGhost.current = ghost;
	}, [ghost, live]);
	const roundN = r?.n ?? 0;
	(0, import_react.useEffect)(() => {
		seen.current = null;
	}, [roundN]);
	const huntTold = (0, import_react.useRef)(-1);
	const huntNow = !!r && !r.done && r.askTo !== void 0 && tNow() >= r.startAt;
	(0, import_react.useEffect)(() => {
		if (!huntNow || !r || !mg || huntTold.current === r.n) return;
		huntTold.current = r.n;
		toast(mg.charges > 0 ? `⚡ Go! Tap a power-up when you need it. You have ${mg.charges}.` : "🏃 Go! No power-ups this round. Just run!", mg.charges > 0);
	}, [
		huntNow,
		r,
		mg,
		toast
	]);
	const told = (0, import_react.useRef)(-1);
	(0, import_react.useEffect)(() => {
		if (!r?.done || !mg || told.current === r.n) return;
		told.current = r.n;
		if (mg.last === "last") {
			toast("🏆 You are the last one standing! You win the round!", true);
			setFlash({
				n: Date.now(),
				kind: "win"
			});
		} else if (mg.last === "survived") toast("👑 You survived the round!", true);
		else if (mg.last === "caught") toast("👻 Caught this round. Next round, run!");
		else if (mg.last === "ghost") toast("👻 Round over. You were a ghost this time.");
	}, [
		r,
		mg,
		toast
	]);
	const t = tNow();
	const hiddenLeft = mg && !ghost && mg.hideTo > t ? Math.ceil((mg.hideTo - t) / 1e3) : 0;
	const frozen = !!mg && ghost && mg.frozenTo > t;
	const canAskNow = earnRounds ? askPhase && !!mg && t >= mg.nextAt && mg.earned < 3 : live && !!mg && !!r && t >= r.readyAt && t >= mg.nextAt && hiddenLeft === 0 && !frozen;
	const ask = async () => {
		if (!canAskNow || question || askBusy.current || room === null) return;
		askBusy.current = true;
		try {
			const out = await link.send({
				action: "ask",
				room
			});
			const b = out.body;
			if (out.status === 200 && b.question) asked.start(b.question);
			else toast(b.error ?? "Try again in a moment.");
		} catch {
			toast("We lost the connection. Try again.");
		} finally {
			askBusy.current = false;
		}
	};
	(0, import_react.useEffect)(() => {
		if (askPhase && canAskNow && !question && !askBusy.current) ask();
	});
	const tapBusy = (0, import_react.useRef)(false);
	const tapPower = async (power) => {
		if (tapBusy.current || room === null || !mg) return;
		tapBusy.current = true;
		try {
			if (power === "freeze") {
				const p = pos.current.p;
				await link.move(room, p.x, p.y);
			}
			const out = await link.send({
				action: "play",
				room,
				use: power
			});
			const b = out.body;
			if (b.me) setMe(b.me);
			if (b.view) setView(() => b.view);
			if (out.status === 200) {
				if (power === "vanish") setFlash({
					n: Date.now(),
					kind: "hide"
				});
				toast(`${USE_WORDS[power].emoji} ${USE_WORDS[power].name}! ${USE_WORDS[power].how}`, true);
				try {
					navigator.vibrate?.(60);
				} catch {}
			} else toast(b.error ?? "Try again in a moment.");
		} catch {
			toast("We lost the connection. Try again.");
		} finally {
			window.setTimeout(() => {
				tapBusy.current = false;
			}, 300);
		}
	};
	const keyRef = (0, import_react.useRef)(() => void 0);
	keyRef.current = (k) => {
		if (!earnRounds) {
			if (k === " ") ask();
			return;
		}
		const uses = ghost ? GHOST_USES : RUNNER_USES;
		const i = k === " " || k === "1" ? 0 : k === "2" ? 1 : -1;
		if (i >= 0 && !question && !askPhase) tapPower(uses[i]);
	};
	(0, import_react.useEffect)(() => {
		const down = (e) => {
			const tag = e.target?.tagName;
			if (![
				" ",
				"1",
				"2"
			].includes(e.key) || tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
			e.preventDefault();
			keyRef.current(e.key);
		};
		window.addEventListener("keydown", down);
		return () => window.removeEventListener("keydown", down);
	}, []);
	const onSubmit = async (value, ms) => {
		const q = question;
		asked.marking(true);
		let out;
		try {
			out = await link.send({
				action: "answer",
				room,
				slot: q.slot,
				answer: value,
				ms
			});
		} catch {
			asked.marking(false);
			throw new Error("We lost the connection. Try again.");
		}
		const b = out.body;
		if (out.status !== 200) throw asked.refused(out.status, b.reason, b.error);
		pendingMe.current = {
			me: b.me,
			view: b.view
		};
		if (b.right && b.gave === "hide") setFlash({
			n: Date.now(),
			kind: "hide"
		});
		if (b.right && b.gave === "charge") try {
			navigator.vibrate?.(40);
		} catch {}
		return {
			correct: b.right === true,
			fact: factOf$2(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const next = pendingMe.current;
		pendingMe.current = null;
		if (next?.me) setMe(next.me);
		if (next?.view) setView(() => next.view);
		asked.close();
		const now = next?.me?.game.kind === "ghost" ? next.me.game : null;
		const tt = tNow();
		if (earnRounds) {
			if (now && now.earned >= 3) toast(`⚡ You have all 3 power-ups! Get ready to run.`, true);
			return;
		}
		if (now && !now.ghost && now.hideTo > tt) toast(`✨ Invisible for ${Math.round(HIDE_MS / 1e3)} seconds! Ghosts can't catch you.`, true);
		else if (now && now.ghost && now.dashTo > tt) toast("💨 Ghost dash! Zoom after them!", true);
		else if (now && now.ghost && now.lanternTo > tt) toast("🏮 Lantern lit! You can see invisible players near you.", true);
	};
	if (!pub || !mg) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			children: "Getting ready…"
		})
	});
	const words = MAP_WORDS[pub.map];
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center fc-pad-lobby",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You're in! Look at the big screen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 120
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "Before each round, answer questions to earn power-ups. Then run from the ghosts with the joystick (or the arrow keys) and tap a power-up when you need it!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: ["Tonight's map: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: words.name })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cl-btn fc-guide-btn",
				onClick: () => setHelp(true),
				children: "👻 How it works"
			}),
			help && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GhostHelp, {
				map: pub.map,
				onClose: () => setHelp(false)
			})
		]
	});
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: mg.place === 1 ? "🏆 You won!" : mg.place ? `🥈 Podium place ${mg.place}!` : "Finished!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 110
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "fc-pad-stats",
				children: [
					[
						"👑",
						mg.crowns,
						"rounds won"
					],
					[
						"👻",
						mg.tags,
						"caught as a ghost"
					],
					[
						"✨",
						mg.stats.vanishes,
						"times invisible"
					],
					[
						"🧮",
						mg.stats.right,
						"right answers"
					],
					[
						"🔥",
						mg.stats.bestStreak,
						"in a row, best"
					],
					[
						"🎁",
						mg.stats.grabs,
						"power-ups"
					],
					[
						"🏃",
						mg.stats.aliveS,
						"seconds not caught"
					]
				].filter(([, n]) => n > 0).map(([e, n, w]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: e
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: n }),
					" ",
					w
				] }, w))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-look",
				children: "Look at the big screen!"
			})
		]
	});
	const ready = !!r && t < r.startAt && !r.done && !askPhase;
	const secLeft = r && !r.done && !ready ? Math.max(0, Math.ceil((r.endAt - t) / 1e3)) : null;
	const here = pos.current.p;
	const status = !r ? "Waiting for the round…" : r.done ? "Round over! Look at the big screen." : ready ? ghost ? `👻 You're a ghost! Wait in ${words.crypt}…` : `🏃 Run! Ghosts come out in ${Math.ceil((r.startAt - t) / 1e3)}…` : ghost ? frozen ? "❄️ Frozen!" : "👻 Catch the others!" : hiddenLeft ? `✨ Invisible: ${hiddenLeft}` : "🏃 Run from the ghosts!";
	const uses = ghost ? GHOST_USES : RUNNER_USES;
	const huntOn = live && !!r && t >= r.startAt;
	const onNow = (u) => u === "vanish" ? hiddenLeft > 0 : u === "dash" ? mg.dashTo > t : u === "lantern" ? mg.lanternTo > t : false;
	const btnText = ghost ? frozen ? "❄️ Frozen" : "⚡ Ghost power" : hiddenLeft ? `✨ ${hiddenLeft}` : "✨ Vanish";
	if (askPhase && r) {
		const askLeft = Math.max(0, Math.ceil((r.askTo - t) / 1e3));
		const full = mg.earned >= 3;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `cl-c-center gt-earn ${ghost ? "gt-pad--ghost" : ""}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "gt-earn__top",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", roundN] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "⚡ Power-up time" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "gt-earn__time",
							"aria-label": `${askLeft} seconds left`,
							children: ["⏱️ ", askLeft]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "gt-earn__role",
					children: ghost ? `👻 You start as a ghost this round. Earn ${GHOST_USES.map((u) => USE_WORDS[u].name.toLowerCase()).join(" and ")} power-ups!` : "🏃 You are a runner this round. Earn power-ups to help you hide!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "gt-earn__slots",
					"aria-label": `${mg.earned} of 3 power-ups`,
					children: Array.from({ length: 3 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `gt-earn__slot ${i < mg.earned ? "is-on" : ""}`,
						children: i < mg.earned ? "⚡" : ""
					}, i))
				}),
				question ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fc-q gt-earn__q",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
						question: {
							id: question.slot,
							parts: question.parts,
							spoken: question.spoken,
							prompt: question.prompt,
							choices: question.choices,
							choiceLabels: question.choiceLabels,
							input: question.input,
							maxLength: question.maxLength
						},
						title: "Earn a power-up",
						note: "Right answer: one power-up",
						spot: "Ghost Tag",
						inline: true,
						scribble: false,
						onSubmit,
						onDone,
						...asked.walkAway
					}, question.slot)
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-c-say",
					children: full ? `You have all 3 power-ups! Get ready to run.` : "Next question coming…"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cl-c-fb fc-fb",
					"aria-live": "polite",
					children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "cl-s-card__text",
							children: say.text
						})
					}, say.n)
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-pad fc-pad--run gt-pad ${bw > 1 ? "gt-pad--wide" : ""} ${ghost ? "gt-pad--ghost" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "fc-pad__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", roundN] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: `gt-pad__status ${hiddenLeft ? "is-hidden" : ""}`,
						children: status
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						secLeft !== null ? `⏱️ ${secLeft}` : "",
						" 👤 ",
						pub.humans
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fc-pad__powers",
				children: [
					mg.shield && !ghost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-chip",
						children: "🧄 Garlic shield: one ghost bounces off"
					}),
					mg.bootsTo > t && !ghost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-chip",
						children: "👟 Speed boots"
					}),
					ghost && mg.dashTo > t && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-chip",
						children: "💨 Ghost dash"
					}),
					ghost && mg.lanternTo > t && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-chip",
						children: "🏮 Lantern lit"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad__board",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GhostBoard, {
					map: pub.map,
					w: bw,
					round: r,
					t,
					children: [(seen.current?.spots ?? []).map(([x, y, kind], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `fc-dot gt-dot gt-dot--${kind}`,
						style: at$1(x, y, bw),
						children: kind === 1 || kind === 2 ? "👻" : ""
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GhostToken, {
						x: here.x,
						y: here.y,
						size: AVATAR_R$1 * 2.4,
						ghost,
						className: `fc-token--me ${hiddenLeft ? "gt-token--hidden" : ""} ${frozen ? "gt-token--frozen" : ""} ${mg.shield && !ghost ? "fc-token--shield" : ""}`,
						label: "You",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: avatar ?? null,
							size: 64
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-fb fc-fb",
				"aria-live": "polite",
				children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cl-s-card__text",
						children: say.text
					})
				}, say.n)
			}),
			flash && Date.now() - flash.n < 1600 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `gt-flash gt-flash--${flash.kind}`,
				"aria-hidden": "true",
				children: flash.kind === "caught" ? "👻 BOO! You're a ghost!" : flash.kind === "hide" ? "✨ Poof!" : "🏆"
			}, flash.n),
			question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-q",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
					question: {
						id: question.slot,
						parts: question.parts,
						spoken: question.spoken,
						prompt: question.prompt,
						choices: question.choices,
						choiceLabels: question.choiceLabels,
						input: question.input,
						maxLength: question.maxLength
					},
					title: ghost ? "Ghost power" : "Turn invisible",
					note: ghost ? "Right: a speed dash or a lantern" : `Right: invisible for ${Math.round(5)} seconds`,
					spot: "Ghost Tag",
					inline: true,
					scribble: false,
					onSubmit,
					onDone,
					...asked.walkAway
				}, question.slot)
			}),
			live && !question && earnRounds && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gt-controls",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gt-uses",
					children: [uses.map((u, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `gt-power gt-use ${ghost ? "gt-power--ghost" : ""}`,
						disabled: !huntOn || mg.charges < 1 || onNow(u) || frozen,
						onClick: () => void tapPower(u),
						title: i === 0 ? "Space or 1 works too" : "2 works too",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: USE_WORDS[u].emoji
							}),
							" ",
							USE_WORDS[u].name
						]
					}, u)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "gt-uses__left",
						"aria-label": `${mg.charges} power-ups left`,
						children: ["⚡ ", mg.charges]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Joystick$2, { onDir: (d) => {
					stickDir.current = d;
				} })]
			}),
			live && !question && !earnRounds && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gt-controls",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `gt-power ${ghost ? "gt-power--ghost" : ""}`,
					disabled: !canAskNow,
					onClick: () => void ask(),
					title: "Space works too",
					children: btnText
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Joystick$2, { onDir: (d) => {
					stickDir.current = d;
				} })]
			})
		]
	});
}
//#endregion
//#region src/games/classlive/CrewBoard.tsx
/**
* Glitches' factory floor (docs/CREW-PLAN.md), drawn the same on the big screen and on each pupil's device: the
* painted map (or a drawn stand-in), the Canteen in the middle, the 8 machines (sparking ones flash, with a fix bar),
* conveyor belts, power-up crates and, in the dark, a torch circle. Positions are board units (x 0 to w, y 0 to 1), in %
* of the board, which is w wide and 1 high (widescreen since 27 Nov 2026 NZ; square for older games).
*/
var crewPic = (name) => painted("crew-fx", name);
var pct$1 = (v) => `${v * 100}%`;
/** The board's width (height 1), for the tokens and dots drawn on it. */
var Wide = (0, import_react.createContext)(1);
/** Where a spot goes on a board `w` wide, as CSS left/top. */
var at = (x, y, w) => ({
	left: pct$1(x / w),
	top: pct$1(y)
});
/** A circle's box on a board `w` wide. */
var box = (x, y, r, w) => ({
	left: pct$1((x - r) / w),
	top: pct$1(y - r),
	width: pct$1(r * 2 / w),
	height: pct$1(r * 2)
});
function CrewBoard({ w = 1, round, children, highlight = [], dark = null, meeting = false }) {
	const pic = (w > 1 ? painted("crew", "map-factory-wide") : null) ?? painted("crew", "map-factory");
	const canteen = canteenOf(w);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wide.Provider, {
		value: w,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `fc-board sc-board ${w > 1 ? "sc-board--wide" : ""} ${pic ? "fc-board--painted" : ""} ${meeting ? "sc-board--meeting" : ""}`,
			style: {
				aspectRatio: `${w} / 1`,
				...pic ? { backgroundImage: `url(${pic})` } : {}
			},
			children: [
				!pic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sc-board__ground",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sc-canteen",
					style: box(canteen.x, canteen.y, canteen.r, w),
					children: [crewPic("canteen") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: crewPic("canteen"),
						alt: ""
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🍽️"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Canteen" })]
				}),
				round?.belts.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `sc-belt ${b.dx < 0 ? "sc-belt--left" : ""}`,
					style: {
						left: pct$1(b.x / w),
						top: pct$1(b.y),
						width: pct$1(b.w / w),
						height: pct$1(b.h)
					},
					"aria-label": "Conveyor belt"
				}, `b${i}`)),
				machinesOf(w).map((mc) => {
					const st = round?.machines[mc.id];
					const sparked = !!st?.sparked;
					const own = crewPic(`machine-${mc.key}${sparked ? "-broken" : ""}`) ?? crewPic(`machine-${mc.key}`);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `sc-machine ${mc.big ? "sc-machine--big" : ""} ${sparked ? "sc-machine--sparked" : ""} ${highlight.includes(mc.id) ? "sc-machine--job" : ""}`,
						style: box(mc.x, mc.y, mc.r, w),
						children: [
							own ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: own,
								alt: ""
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sc-machine__emoji",
								"aria-hidden": "true",
								children: mc.emoji
							}),
							sparked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sc-machine__sparks",
								"aria-hidden": "true",
								children: "⚡"
							}),
							sparked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sc-machine__fix",
								"aria-label": `Fixing: ${st?.fix ?? 0} of ${fixNeed(mc)}`,
								children: Array.from({ length: fixNeed(mc) }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < (st?.fix ?? 0) ? "on" : "" }, i))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
								className: "sc-machine__name",
								children: [mc.id === 5 ? "💡 " : "", mc.room]
							})
						]
					}, mc.id);
				}),
				round?.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fc-item sc-item",
					style: box(it.x, it.y, GRAB_R * .8, w),
					children: crewPic(`power-${it.power}`) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: crewPic(`power-${it.power}`),
						alt: ""
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						"aria-hidden": "true",
						children: ["📦", POWER_WORDS[it.power].emoji]
					})
				}, `it${it.id}`)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fc-board__people",
					children
				}),
				dark === "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sc-dark sc-dark--all",
					"aria-label": "Lights out"
				}),
				dark && dark !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sc-dark",
					"aria-label": "Lights out",
					style: { background: w > 1 ? `radial-gradient(${pct$1(dark.r / w)} ${pct$1(dark.r)} at ${pct$1(dark.x / w)} ${pct$1(dark.y)}, transparent 100%, rgba(2, 6, 23, 0.94) 120%)` : `radial-gradient(circle at ${pct$1(dark.x)} ${pct$1(dark.y)}, transparent ${dark.r * 100}%, rgba(2, 6, 23, 0.94) ${dark.r * 100 + 4}%)` }
				})
			]
		})
	});
}
/** A player on the board: their avatar in a hard hat, or as a little hover drone once voted off. */
function CrewToken({ x, y, size, drone, children, className = "", label }) {
	const w = (0, import_react.useContext)(Wide);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-token sc-token ${drone ? "sc-token--drone" : ""} ${className}`,
		style: {
			...at(x, y, w),
			width: pct$1(size / w),
			height: pct$1(size)
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-token__body",
				children
			}),
			drone && (crewPic("drone") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "sc-token__drone",
				src: crewPic("drone"),
				alt: ""
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sc-token__drone sc-token__drone--emoji",
				"aria-hidden": "true",
				children: "🛸"
			})),
			label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "fc-token__name",
				children: label
			})
		]
	});
}
//#endregion
//#region src/games/classlive/CrewCard.tsx
/**
* Glitches' parts of the Class Live page (docs/CREW-PLAN.md): the teacher's setup card, the lobby's head, the
* How to play sheet and the "How it works" page (roles, machines, meetings, power-ups and tricks).
*/
function Pic({ src, emoji }) {
	return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "fc-guide__pic",
		src,
		alt: ""
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "fc-guide__pic fc-guide__pic--emoji",
		"aria-hidden": "true",
		children: emoji
	});
}
function CrewHelp({ onClose }) {
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fc-guide",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "How Glitches works",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fc-guide__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "fc-guide__head",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "How Glitches works" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cl-btn cl-btn--small",
						onClick: onClose,
						children: "Close ✕"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "fc-guide__grid",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
								src: crewPic("role-crew"),
								emoji: "🔧"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Crew" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Walk to your jobs (they glow) and answer a question: each right answer fills the power bar. Fill it to win!" })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
								src: crewPic("role-glitch"),
								emoji: "⚡"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Glitches" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Secret! Stand by a machine and tap Jam: it starts sparking ",
								JAM_DELAY / 1e3,
								" seconds later. Pretend to do jobs so nobody guesses."
							] })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
								src: crewPic("sparks"),
								emoji: "💥"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Sparking machines" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"They drain the power bar. Answer questions beside one to fix it. ",
								4,
								" sparking at once and the Glitches win!"
							] })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
								src: crewPic("meeting"),
								emoji: "🚨"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Meetings" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "The teacher calls them. Talk it over for 40 seconds, then vote in secret. Most votes becomes a helper drone." })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
								src: crewPic("drone"),
								emoji: "🛸"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Helper drones" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sent off? You float about and keep helping your side. Find every Glitch and the Crew win!" })
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "fc-guide__title",
					children: "🏭 The machines"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "fc-guide__grid",
					children: MACHINES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
							src: crewPic(`machine-${m.key}`),
							emoji: m.emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: m.name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							m.room,
							": ",
							fixNeed(m),
							" right answers to fix."
						] })
					] }, m.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "fc-guide__title",
					children: ["🎁 Power-ups ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["from shift ", UNLOCK.items] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fc-guide__note",
					children: "Crew walk over a crate to pick it up; the next right answer switches it on."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "fc-guide__grid",
					children: POWERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
							src: crewPic(`power-${p}`),
							emoji: POWER_WORDS[p].emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: POWER_WORDS[p].name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: POWER_WORDS[p].how })
					] }, p))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "fc-guide__title",
					children: "⚠️ Tricks"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "fc-guide__grid",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
							src: crewPic("dark"),
							emoji: "🌑"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["Lights out ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["shift ", UNLOCK.lights] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "A Glitch can turn the lights off once a shift. Two right answers at the Control Room switch them back on." })
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
							src: crewPic("belt"),
							emoji: "➡️"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["Conveyor belts ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["shift ", UNLOCK.belts] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "They carry you along. Drones float over them." })
					] })]
				})
			]
		})
	}), document.body);
}
//#endregion
//#region src/games/classlive/CrewPad.tsx
/**
* Glitches, the pupil's device (docs/CREW-PLAN.md): a joystick (or arrow keys / WASD) moves their own avatar; the
* spot is saved every 0.4 s through `link.crewMove`, which brings back every other spot (first names and colours, no ids; drones marked; fellow
* Glitches marked only for a Glitch; in the dark only those close by). Crew see their jobs and get a question at a job,
* a sparking machine or the light switch. Glitches get pretend jobs (hold Work) and a Jam button, no maths (James).
* In a meeting the device is the secret ballot. A Glitch's and a Crew member's screens look alike from across the room.
*/
var SEND_MS$1 = 400;
var factOf$1 = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
/** Close enough to machine `id` on a factory `w` wide. */
var near = (id, p, w = 1) => {
	const mc = machinesOf(w)[id];
	return Math.hypot(mc.x - p.x, mc.y - p.y) <= mc.r + REACH;
};
/** What a right answer here would do, worked out on the device from what it knows (the server checks again). */
function localPurpose(r, mg, p, t) {
	if (mg.glitch) return mg.drone ? { kind: "drone" } : null;
	const w = r.w ?? 1;
	if (r.lightsTo > t && near(5, p, w)) return { kind: "lights" };
	const fix = MACHINES.find((mc) => r.machines[mc.id].sparked && near(mc.id, p, w));
	if (fix) return {
		kind: "fix",
		machine: fix.id
	};
	const job = MACHINES.find((mc) => mg.jobs.includes(mc.id) && !r.machines[mc.id].sparked && near(mc.id, p, w));
	return job ? {
		kind: "job",
		machine: job.id
	} : null;
}
function CrewPad({ link: baseLink, room, view, me, setMe, setView, clock, avatar }) {
	const link = useEdgeLink(baseLink, room, view.edge);
	const pub = view.game.kind === "crew" ? view.game : null;
	const mg = me && me.game.kind === "crew" ? me.game : null;
	const r = pub?.round ?? null;
	/** The factory's width (height 1): wide since 27 Nov 2026 NZ. */
	const bw = r?.w ?? pub?.w ?? 1;
	const keysDir = useKeys$2();
	const stickDir = (0, import_react.useRef)({
		x: 0,
		y: 0
	});
	const pos = (0, import_react.useRef)({ p: mg?.spot ?? {
		x: bw / 2,
		y: .5
	} });
	const placed = (0, import_react.useRef)(-1);
	const seen = (0, import_react.useRef)(null);
	const lastSent = (0, import_react.useRef)(0);
	const grabbing = (0, import_react.useRef)(null);
	const [, setFrame] = (0, import_react.useState)(0);
	const [question, setQuestion] = (0, import_react.useState)(null);
	/** What the open question was asked for, kept so the box stays put if that changes on the floor (dropQuestion). */
	const [aim, setAim] = (0, import_react.useState)(null);
	const askedAt = (0, import_react.useRef)(0);
	/** The open question's answer is being marked or shown: leave it to the box's own Done. */
	const marking = (0, import_react.useRef)(false);
	const [say, setSay] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(false);
	const [peek, setPeek] = (0, import_react.useState)(false);
	const [working, setWorking] = (0, import_react.useState)(null);
	const sayN = (0, import_react.useRef)(0);
	const asking = (0, import_react.useRef)(false);
	const pendingMe = (0, import_react.useRef)(null);
	const toast = (0, import_react.useCallback)((text, good) => setSay({
		n: ++sayN.current,
		text,
		good
	}), []);
	const tNow = () => view.startedAt === null ? 0 : clock() - view.startedAt;
	const apply = (out) => {
		const b = out.body;
		if (b.me) setMe(b.me);
		if (b.view) setView(() => b.view);
		return b;
	};
	if (mg && mg.placed !== placed.current) {
		placed.current = mg.placed;
		pos.current = { p: { ...mg.spot } };
	}
	const t0 = tNow();
	const phase = phaseOf(r, t0);
	const working0 = phase === "work";
	const live = view.state === "live" && working0;
	(0, import_react.useEffect)(() => {
		if (room === null) return;
		let id = 0;
		let last = performance.now();
		const loop = (ts) => {
			const dt = ts - last;
			last = ts;
			const t = tNow();
			if (live && r && mg) {
				const k = keysDir();
				const dir = k.x || k.y ? k : stickDir.current;
				pos.current = stepCrew(pos.current, question ? {
					x: 0,
					y: 0
				} : dir, dt, {
					belts: r.belts,
					startAt: r.startAt,
					meeting: r.meeting,
					done: r.done,
					w: r.w
				}, t, {
					drone: mg.drone,
					speed: speedOf(mg, t)
				});
				const p = pos.current.p;
				const now = Date.now();
				if (now - lastSent.current >= (link.sendMs ?? SEND_MS$1)) {
					lastSent.current = now;
					(link.crewMove ?? (async () => null))(room, p.x, p.y).then((got) => {
						if (got) seen.current = got;
					}, () => void 0);
				}
				if (!mg.glitch && !mg.held && !mg.toolkit && grabbing.current === null) {
					const it = r.items.find((x) => Math.hypot(x.x - p.x, x.y - p.y) < GRAB_R + AVATAR_R);
					if (it) {
						grabbing.current = it.id;
						link.move(room, p.x, p.y).then(() => link.send({
							action: "play",
							room,
							grab: it.id
						})).then((out) => {
							apply(out);
							if (out.status === 200) toast(`${POWER_WORDS[it.power].emoji} ${POWER_WORDS[it.power].name}! ${POWER_WORDS[it.power].how}`, true);
						}, () => void 0).finally(() => {
							window.setTimeout(() => {
								grabbing.current = null;
							}, 600);
						});
					}
				}
			}
			setFrame((f) => (f + 1) % 1e6);
			id = requestAnimationFrame(loop);
		};
		id = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(id);
	}, [
		room,
		live,
		r,
		mg,
		link,
		question
	]);
	(0, import_react.useEffect)(() => {
		if (!working || room === null) return;
		const id = window.setTimeout(() => {
			setWorking(null);
			if (!near(working.machine, pos.current.p, bw)) {
				toast("You walked away. Try again!");
				return;
			}
			link.move(room, pos.current.p.x, pos.current.p.y).then(() => link.send({
				action: "play",
				room,
				work: working.machine
			})).then((out) => {
				const b = apply(out);
				toast(out.status === 200 ? "✅ Job done!" : b.error ?? "Try again.", out.status === 200);
			}, () => void 0);
		}, WORK_MS);
		return () => window.clearTimeout(id);
	}, [
		working,
		room,
		link
	]);
	const roundN = r?.n ?? 0;
	(0, import_react.useEffect)(() => {
		seen.current = null;
		setPeek(false);
		setWorking(null);
		setQuestion(null);
	}, [roundN]);
	const meetingAt = r?.meeting?.at ?? null;
	(0, import_react.useEffect)(() => {
		if (meetingAt === null) return;
		setQuestion(null);
		setWorking(null);
		try {
			navigator.vibrate?.([
				200,
				80,
				200
			]);
		} catch {}
	}, [meetingAt]);
	const told = (0, import_react.useRef)(-1);
	(0, import_react.useEffect)(() => {
		if (!r?.done || !mg || told.current === r.n) return;
		told.current = r.n;
		toast(mg.last === "won" ? "🏆 Your side won the shift!" : "Your side lost this shift. Next one!", mg.last === "won");
	}, [
		r,
		mg,
		toast
	]);
	const t = t0;
	const here = pos.current.p;
	const purpose = live && r && mg ? localPurpose(r, mg, here, t) : null;
	const canAskNow = !!purpose && !!mg && t >= mg.nextAt && !question;
	const jamMachine = live && r && mg && mg.glitch && !mg.drone ? MACHINES.find((mc) => !r.machines[mc.id].sparked && near(mc.id, here, bw)) : void 0;
	const jamLeft = mg ? Math.max(0, Math.ceil((mg.jamTo - t) / 1e3)) : 0;
	const fakeJob = live && mg?.glitch && !mg.drone ? mg.jobs.find((id) => near(id, here, bw)) : void 0;
	const ask = async () => {
		if (!canAskNow || asking.current || room === null) return;
		asking.current = true;
		try {
			await link.move(room, here.x, here.y);
			const out = await link.send({
				action: "ask",
				room
			});
			const b = out.body;
			if (out.status === 200 && b.question && purpose) {
				askedAt.current = Date.now();
				marking.current = false;
				setAim(purpose);
				setQuestion(b.question);
			} else toast(b.error ?? "Try again in a moment.");
		} catch {
			toast("We lost the connection. Try again.");
		} finally {
			asking.current = false;
		}
	};
	const askRef = (0, import_react.useRef)(ask);
	askRef.current = ask;
	(0, import_react.useEffect)(() => {
		const down = (e) => {
			const tag = e.target?.tagName;
			if (e.key !== " " || tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
			e.preventDefault();
			askRef.current();
		};
		window.addEventListener("keydown", down);
		return () => window.removeEventListener("keydown", down);
	}, []);
	const doJam = async () => {
		if (!jamMachine || room === null) return;
		await link.move(room, here.x, here.y);
		const out = await link.send({
			action: "play",
			room,
			jam: jamMachine.id
		});
		const b = apply(out);
		toast(out.status === 200 ? `🤫 Jammed! The ${jamMachine.name} will spark in a few seconds. Walk away!` : b.error ?? "Try again.", out.status === 200);
	};
	const doLights = async () => {
		if (room === null) return;
		const out = await link.send({
			action: "play",
			room,
			lights: true
		});
		const b = apply(out);
		toast(out.status === 200 ? "🌑 Lights out! The Crew can only see close by." : b.error ?? "Not now.", out.status === 200);
	};
	const vote = async (pick) => {
		if (room === null) return;
		const out = await link.send({
			action: "play",
			room,
			vote: pick
		});
		const b = apply(out);
		if (out.status !== 200) toast(b.error ?? "Try again.");
	};
	const closeQuestion = (line) => {
		marking.current = false;
		setQuestion(null);
		setAim(null);
		if (line) toast(line);
	};
	const gone = !!aim && !!r && !!mg && (aim.kind === "fix" ? !r.machines[aim.machine].sparked : aim.kind === "job" ? !mg.jobs.includes(aim.machine) : aim.kind === "lights" ? r.lightsTo <= t : !mg.drone);
	const dropLine = question && aim ? dropQuestion(aim, purpose, {
		live: !!live,
		marking: marking.current,
		openMs: Date.now() - askedAt.current,
		gone
	}) : null;
	(0, import_react.useEffect)(() => {
		if (dropLine !== null) closeQuestion(dropLine || void 0);
	}, [dropLine]);
	const onSubmit = async (value, ms) => {
		const q = question;
		marking.current = true;
		let out;
		try {
			await link.move(room, pos.current.p.x, pos.current.p.y);
			out = await link.send({
				action: "answer",
				room,
				slot: q.slot,
				answer: value,
				ms
			});
		} catch {
			marking.current = false;
			throw new Error("We lost the connection. Try again.");
		}
		const b = out.body;
		if (out.status !== 200) {
			if (out.status !== 503 && b.reason !== "too_soon") {
				window.setTimeout(() => closeQuestion(String(b.error ?? "Try again.")), 0);
				if (b.view) setView(() => b.view);
				if (b.me) setMe(b.me);
			} else marking.current = false;
			throw new Error(String(b.error ?? "Try again."));
		}
		pendingMe.current = {
			me: b.me,
			view: b.view
		};
		const said = {
			job: "✅ Job done! Power up!",
			fix: "🔧 Nearly fixed! One more…",
			mended: "🔧✨ Machine mended!",
			lights: "💡 One more right answer for the lights!",
			lights_on: "💡 Lights back on!",
			drone: "🛸 Beep! The Glitches can jam sooner."
		};
		if (b.right && b.gave && said[b.gave]) window.setTimeout(() => toast(said[b.gave], true), 50);
		return {
			correct: b.right === true,
			fact: factOf$1(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const next = pendingMe.current;
		pendingMe.current = null;
		if (next?.me) setMe(next.me);
		if (next?.view) setView(() => next.view);
		closeQuestion();
	};
	if (!pub || !mg) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			children: "Getting ready…"
		})
	});
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center fc-pad-lobby",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You're in! Look at the big screen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 120
				})
			}),
			me?.name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sc-nick",
				children: ["Your factory name: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: me.name })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "Most of you are Crew, keeping the robot factory running with maths. A few are secret Glitches…"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cl-btn fc-guide-btn",
				onClick: () => setHelp(true),
				children: "🤖 How it works"
			}),
			help && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrewHelp, { onClose: () => setHelp(false) })
		]
	});
	if (view.state === "over") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: mg.place === 1 ? "🏆 You won!" : mg.place ? `🥈 Podium place ${mg.place}!` : "Finished!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 110
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "fc-pad-stats",
				children: [
					[
						"🏆",
						mg.wins,
						"shifts won"
					],
					[
						"📋",
						mg.stats.jobs,
						"jobs done"
					],
					[
						"🔧",
						mg.stats.mends,
						"machines mended"
					],
					[
						"🔍",
						mg.stats.detects,
						"Glitches found"
					],
					[
						"⚡",
						mg.stats.jams,
						"machines jammed"
					],
					[
						"🧮",
						mg.stats.right,
						"right answers"
					],
					[
						"🔥",
						mg.stats.bestStreak,
						"in a row, best"
					]
				].filter(([, n]) => n > 0).map(([e, n, w]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: e
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: n }),
					" ",
					w
				] }, w))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-look",
				children: "Look at the big screen!"
			})
		]
	});
	const role = mg.glitch ? mg.drone ? "🛸⚡ Glitch drone" : "⚡ Glitch" : mg.drone ? "🛸 Crew drone" : "🔧 Crew";
	if (r && (phase === "roles" || peek)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cl-c-center sc-rolecard ${mg.glitch ? "sc-rolecard--glitch" : "sc-rolecard--crew"}`,
		onClick: () => setPeek(false),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "🤫 Keep it secret!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: mg.glitch ? "You're a Glitch!" : "You're Crew!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 120
				})
			}),
			me?.name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sc-nick",
				children: ["You are ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: me.name })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: mg.glitch ? "Sneak up to machines and jam them. Pretend to do your jobs so nobody guesses!" : "Do your jobs, fix sparking machines, and work out who the Glitches are."
			}),
			mg.glitch && mg.mates.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					"Your fellow ",
					mg.mates.length === 1 ? "Glitch" : "Glitches",
					": ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: mg.mates.join(", ") })
				]
			}),
			peek && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cl-btn",
				onClick: () => setPeek(false),
				children: "Hide"
			})
		]
	});
	const mt = r?.meeting ?? null;
	if (r && mt && (phase === "talk" || phase === "vote" || phase === "reveal")) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center sc-ballot",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "🚨 Meeting!"
			}),
			phase === "talk" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					"Talk it over out loud. Voting opens in ",
					Math.max(0, Math.ceil((mt.talkEnd - t) / 1e3)),
					" s."
				]
			}),
			phase === "vote" && (mg.drone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "🛸 Drones don't vote. Watch the big screen!"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					mg.myVote ? "Voted! You can change it until the time is up." : "Who do you think is a Glitch? Your vote is secret.",
					" (",
					Math.max(0, Math.ceil((mt.voteEnd - t) / 1e3)),
					" s)"
				]
			})),
			phase === "reveal" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-title sc-ballot__reveal",
				children: mt.out ? `${mg.outName ?? "They"} ${mt.glitch ? "was a Glitch!" : "was Crew."}` : "Nobody was sent off."
			}),
			phase !== "reveal" && mg.ballot && !mg.drone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sc-ballot__list",
				role: "group",
				"aria-label": "Vote",
				children: [mg.ballot.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: phase !== "vote",
					className: `sc-ballot__pick sc-colour--${b.colour} ${mg.myVote === b.id ? "is-on" : ""}`,
					"aria-pressed": mg.myVote === b.id,
					onClick: () => void vote(b.id),
					children: b.name
				}, b.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: phase !== "vote",
					className: `sc-ballot__pick sc-ballot__skip ${mg.myVote === "skip" ? "is-on" : ""}`,
					"aria-pressed": mg.myVote === "skip",
					onClick: () => void vote("skip"),
					children: "Skip"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-fb fc-fb",
				"aria-live": "polite",
				children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cl-s-card__text",
						children: say.text
					})
				}, say.n)
			})
		]
	});
	const dark = !!r && r.lightsTo > t && !mg.glitch && !mg.drone && mg.cameraTo <= t;
	const secLeft = r && !r.done ? Math.max(0, Math.ceil((r.endAt - t) / 1e3)) : null;
	const status = !r ? "Waiting for the shift…" : r.done ? r.done.winner === "crew" ? "Crew win the shift! 🔧" : "Glitches win the shift! ⚡" : dark ? "🌑 Lights out!" : mg.drone ? "🛸 Drone: keep helping!" : `📋 ${mg.jobs.length} jobs left`;
	const btnText = !purpose ? "🔧 Go to a machine" : purpose.kind === "fix" ? "🔧 Fix it" : purpose.kind === "job" ? "📋 Do the job" : purpose.kind === "lights" ? "💡 Lights on" : "🛸 Help";
	const workPct = working ? Math.min(100, (Date.now() - working.from) / WORK_MS * 100) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-pad fc-pad--run sc-pad ${bw > 1 ? "sc-pad--wide" : ""} ${mg.drone ? "sc-pad--drone" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "fc-pad__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Shift ", roundN] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: "gt-pad__status",
						children: status
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: secLeft !== null ? `⏱️ ${Math.floor(secLeft / 60)}:${String(secLeft % 60).padStart(2, "0")}` : "" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fc-pad__powers",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "fc-chip sc-peek",
						onClick: () => setPeek(true),
						children: "🤫 My role"
					}),
					me?.name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "fc-chip sc-nick-chip",
						children: ["🤖 ", me.name]
					}),
					mg.drone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-chip",
						children: role
					}),
					mg.held && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "fc-chip fc-chip--held",
						children: [
							POWER_WORDS[mg.held].emoji,
							" ",
							POWER_WORDS[mg.held].name,
							": answer to switch it on"
						]
					}),
					mg.toolkit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-chip",
						children: "🧰 Super toolkit ready"
					}),
					mg.bootsTo > t && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-chip",
						children: "🚀 Rocket boots"
					}),
					mg.cameraTo > t && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-chip",
						children: "📹 Camera on"
					}),
					r && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "fc-chip",
						children: [
							"⚡ ",
							Math.floor(r.power),
							"%"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad__board",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CrewBoard, {
					w: bw,
					round: r,
					highlight: mg.jobs,
					dark: dark ? {
						x: here.x,
						y: here.y,
						r: LIGHT_R
					} : null,
					children: [(seen.current?.spots ?? []).map(([x, y, kind, name, colour], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `fc-dot sc-dot sc-dot--${kind}`,
						style: {
							...at(x, y, bw),
							...kind === 0 ? { background: PLAYER_COLOURS[(colour ?? 0) % 12] } : {}
						},
						children: [kind === 1 ? "🛸" : "", name && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
							className: "sc-dot__name",
							children: name
						})]
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrewToken, {
						x: here.x,
						y: here.y,
						size: AVATAR_R * 2.4,
						drone: mg.drone,
						className: "fc-token--me",
						label: me?.name ? `You: ${me.name}` : "You",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: avatar ?? null,
							size: 64
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-fb fc-fb",
				"aria-live": "polite",
				children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cl-s-card__text",
						children: say.text
					})
				}, say.n)
			}),
			question && aim && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-q",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
					question: {
						id: question.slot,
						parts: question.parts,
						spoken: question.spoken,
						prompt: question.prompt,
						choices: question.choices,
						choiceLabels: question.choiceLabels,
						input: question.input,
						maxLength: question.maxLength
					},
					title: aim.kind === "fix" ? `Fix the ${MACHINES[aim.machine].name}` : aim.kind === "job" ? `Job: ${MACHINES[aim.machine].name}` : aim.kind === "lights" ? "Light switch" : "Drone help",
					note: aim.kind === "job" ? "Right: power for the factory" : aim.kind === "fix" ? "Right: fills the fix bar" : void 0,
					spot: "Glitches",
					inline: true,
					scribble: false,
					onSubmit,
					onDone,
					onClose: () => closeQuestion(),
					closeIsSkip: false,
					closeLabel: "Walk away"
				}, question.slot)
			}),
			live && !question && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gt-controls sc-controls",
				children: [mg.glitch && !mg.drone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sc-buttons",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "gt-power sc-act",
							disabled: fakeJob === void 0 || !!working,
							onClick: () => fakeJob !== void 0 && setWorking({
								machine: fakeJob,
								from: Date.now()
							}),
							children: working ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sc-work",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { width: `${workPct}%` } }), "Working…"]
							}) : "📋 Do the job"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "gt-power sc-act sc-act--jam",
							disabled: !jamMachine || jamLeft > 0,
							onClick: () => void doJam(),
							children: jamLeft > 0 ? `⚡ ${jamLeft}` : "⚡ Jam"
						}),
						mg.canLights && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "gt-power sc-act sc-act--dark",
							onClick: () => void doLights(),
							children: "🌑 Lights out"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "gt-power sc-act",
					disabled: !canAskNow,
					onClick: () => void ask(),
					title: "Space works too",
					children: btnText
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Joystick$2, { onDir: (d) => {
					stickDir.current = d;
				} })]
			})
		]
	});
}
//#endregion
//#region src/games/classlive/SharkBoard.tsx
/**
* Shark Bay's board (docs/SHARK-PLAN.md), drawn the same on the big screen and on each pupil's device: a round bay in
* a square (sand round the edge), four coloured quarters that spin (rope lines between them), the jetty in the middle,
* drifting boats, the round's hazards, items and avatars. Board units x 0 to w, y 0 to 1, placed in % of the board
* (w wide and 1 high: widescreen since 27 Nov 2026, the bay an oval; square for older games). The quarters are drawn on a
* square turned by the spin and then stretched w wide, the same squash `quarterOf` undoes (shared/classlive/shark.ts).
*/
var sharkPowerPic = (p) => painted("shark-fx", `power-${p}`) ?? painted("corners-fx", `power-${p}`);
var sharkHazardPic = (map, h) => painted("shark-fx", h === "fin" || h === "shark" ? h : `${map}-${h}`);
var pct = (v) => `${v * 100}%`;
function Disc({ x, y, r, className, pic, turn, children }) {
	const w = (0, import_react.useContext)(BoardW);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className,
		style: {
			left: pct((x - r) / w),
			top: pct(y - r),
			width: pct(r * 2 / w),
			height: pct(r * 2),
			...pic ? { backgroundImage: `url(${pic})` } : {},
			...turn !== void 0 ? { transform: `rotate(${turn}deg)` } : {}
		},
		children
	});
}
function SharkBoard({ map, w = 1, round, t, flash, periscope, children, fogOn, onQuarter, labels = true, seatsLeft }) {
	const pic = (w > 1 ? painted("shark", `map-${map}-wide`) : null) ?? painted("shark", `map-${map}`);
	const words = BAY_WORDS[map];
	const spin = round ? spinAt(round, t) : 0;
	const deg = spin * 180 / Math.PI;
	const runShare = round ? (t - round.startAt) / Math.max(1, round.runEnd - round.startAt) : 0;
	const fogShows = !!round?.fog && (fogOn ?? true) && runShare >= 1 - .55 && t < round.runEnd + 300;
	const quarters = [
		0,
		1,
		2,
		3
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardW.Provider, {
		value: w,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `sb-board sb-board--${map} ${w > 1 ? "sb-board--wide" : ""} ${pic ? "sb-board--painted" : ""}`,
			style: {
				...boardStyle(w),
				...pic ? { backgroundImage: `url(${pic})` } : {}
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sb-water",
					style: {
						left: pct(.5 - POOL_R),
						top: pct(.5 - POOL_R),
						width: pct(POOL_R * 2),
						height: pct(POOL_R * 2)
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sb-quarters",
						style: {
							left: pct(.5 - .5 / w),
							width: pct(1 / w),
							transform: `${w !== 1 ? `scaleX(${w}) ` : ""}rotate(${deg}deg)`,
							["--q0"]: QUARTER_COLOURS[0],
							["--q1"]: QUARTER_COLOURS[1],
							["--q2"]: QUARTER_COLOURS[2],
							["--q3"]: QUARTER_COLOURS[3]
						},
						children: [
							quarters.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: `sb-q sb-q--${q} ${flash?.includes(q) ? "sb-q--hit" : ""} ${periscope === q ? "sb-q--safe" : ""}` }, q)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sb-rope sb-rope--a" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sb-rope sb-rope--b" })
						]
					})
				}),
				labels && quarters.map((q) => {
					const m = quarterMid(q, spin, .36, w);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(onQuarter ? "button" : "div", {
						...onQuarter ? {
							type: "button",
							onClick: () => onQuarter(q),
							"aria-label": `Zoom to ${QUARTER_NAMES[q]}`
						} : { "aria-label": `${QUARTER_NAMES[q]} quarter` },
						className: `sb-label ${onQuarter ? "sb-label--btn" : ""} ${flash?.includes(q) ? "sb-label--hit" : ""}`,
						style: {
							...at$5(m.x, m.y, w),
							["--qc"]: QUARTER_COLOURS[q]
						},
						children: [QUARTER_NAMES[q], periscope === q ? " 🔭" : ""]
					}, `l${q}`);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc, {
					x: w / 2,
					y: .5,
					r: DOCK_R,
					className: "sb-dock",
					pic: sharkHazardPic(map, "dock"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sb-dock__name",
						children: words.dock
					})
				}),
				round?.storms.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc, {
					...s,
					className: "sb-storm",
					pic: sharkHazardPic(map, "storm")
				}, `s${i}`)),
				round?.ice.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc, {
					...s,
					className: "sb-current",
					pic: sharkHazardPic(map, "ice"),
					turn: t / 20 % 360
				}, `i${i}`)),
				round?.teleports.map((tp, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc, {
					x: tp.a.x,
					y: tp.a.y,
					r: TELEPORT_R$1 * 1.4,
					className: "sb-whirl",
					pic: sharkHazardPic(map, "teleport"),
					turn: t / 6 % 360
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc, {
					x: tp.b.x,
					y: tp.b.y,
					r: TELEPORT_R$1 * 1.4,
					className: "sb-whirl sb-whirl--b",
					pic: sharkHazardPic(map, "teleport"),
					turn: -t / 6 % 360
				})] }, `t${i}`)),
				round?.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc, {
					x: it.x,
					y: it.y,
					r: GRAB_R$4 * .7,
					className: "sb-item",
					children: sharkPowerPic(it.power) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: sharkPowerPic(it.power),
						alt: ""
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: SHARK_POWER_WORDS[it.power].emoji
					})
				}, `it${it.id}`)),
				round && rollersOf(round).map((ro, i) => {
					const p = rollerAt(ro, t);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc, {
						x: p.x,
						y: p.y,
						r: ro.r,
						className: "sb-wave",
						pic: sharkHazardPic(map, "roller")
					}, `r${i}`);
				}),
				round?.boats.map((b) => {
					const p = boatAt(b, round, t);
					const left = seatsLeft?.[b.id];
					const a = boatHeading(b, p, w);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc, {
						x: p.x,
						y: p.y,
						r: BOAT_R * 1.25,
						className: "sb-boat",
						pic: sharkHazardPic(map, "boat"),
						turn: a * 180 / Math.PI,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "sb-boat__seats",
							style: { transform: `rotate(${-a * 180 / Math.PI}deg)` },
							children: [left !== void 0 ? `${Math.max(0, left)}` : b.seats, " 🪑"]
						})
					}, `b${b.id}`);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sb-board__people",
					children
				}),
				fogShows && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sb-fog",
					"aria-label": words.fog
				})
			]
		})
	});
}
//#endregion
//#region src/games/classlive/SharkPad.tsx
/**
* Shark Bay, the pupil's device (docs/SHARK-PLAN.md): Four Corners' pad on the round bay. A joystick (or arrow keys / WASD)
* swims their own avatar at once (`sharkMove`: it stays in the water); the spot is saved about every 0.4 s (`link.move`),
* and the other pupils come back as dots. Swimming over a power-up grabs it; holding one, a question in the water (off
* the jetty) switches it on. In the Shark's Cave: three right answers to come back. The status line says which colour
* you're in, warns about the jetty and counts boat seats. Never shows anyone else's results.
*/
var SEND_MS = 400;
/** Seats are counted a little wider than BOAT_R, as the server does (BOAT_R + AVATAR_R * 0.5). */
var SEAT_R = BOAT_R + .0175;
var dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var factOf = (q, answer) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(" ");
/** Arrow keys and WASD. */
function useKeys() {
	const keys = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	(0, import_react.useEffect)(() => {
		const down = (e) => {
			const k = e.key.toLowerCase();
			if ([
				"arrowup",
				"arrowdown",
				"arrowleft",
				"arrowright",
				"w",
				"a",
				"s",
				"d"
			].includes(k)) {
				const tag = e.target?.tagName;
				if (tag === "INPUT" || tag === "TEXTAREA") return;
				keys.current.add(k);
				e.preventDefault();
			}
		};
		const up = (e) => keys.current.delete(e.key.toLowerCase());
		const blur = () => keys.current.clear();
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", blur);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", blur);
		};
	}, []);
	return (0, import_react.useCallback)(() => {
		const k = keys.current;
		const x = (k.has("arrowright") || k.has("d") ? 1 : 0) - (k.has("arrowleft") || k.has("a") ? 1 : 0);
		const y = (k.has("arrowdown") || k.has("s") ? 1 : 0) - (k.has("arrowup") || k.has("w") ? 1 : 0);
		const len = Math.hypot(x, y);
		return len ? {
			x: x / len,
			y: y / len
		} : {
			x: 0,
			y: 0
		};
	}, []);
}
/** The on-screen joystick: drag the knob; its pull (0 to 1) is the direction. */
function Joystick({ onDir }) {
	const base = (0, import_react.useRef)(null);
	const [knob, setKnob] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const active = (0, import_react.useRef)(null);
	const move = (e) => {
		const el = base.current;
		if (!el || active.current !== e.pointerId) return;
		const b = el.getBoundingClientRect();
		const r = b.width / 2;
		let dx = (e.clientX - (b.left + r)) / r;
		let dy = (e.clientY - (b.top + r)) / r;
		const len = Math.hypot(dx, dy);
		if (len > 1) {
			dx /= len;
			dy /= len;
		}
		const dead = Math.hypot(dx, dy) < .15;
		setKnob({
			x: dx,
			y: dy
		});
		onDir(dead ? {
			x: 0,
			y: 0
		} : {
			x: dx,
			y: dy
		});
	};
	const end = () => {
		active.current = null;
		setKnob({
			x: 0,
			y: 0
		});
		onDir({
			x: 0,
			y: 0
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: base,
		className: "fc-stick",
		role: "application",
		"aria-label": "Joystick: drag to run. Arrow keys work too.",
		onPointerDown: (e) => {
			active.current = e.pointerId;
			e.target.setPointerCapture?.(e.pointerId);
			move(e);
		},
		onPointerMove: move,
		onPointerUp: end,
		onPointerCancel: end,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fc-stick__knob",
			style: { transform: `translate(${knob.x * 60}%, ${knob.y * 60}%)` }
		})
	});
}
function SharkPad({ link: baseLink, room, view, me, setMe, setView, clock, avatar }) {
	const link = useEdgeLink(baseLink, room, view.edge);
	const pub = view.game.kind === "corners" ? view.game : null;
	const mg = me && me.game.kind === "corners" ? me.game : null;
	const r = pub?.round ?? null;
	const br = r;
	/** The board's width (height 1): wide since 27 Nov 2026, the bay an oval. */
	const bw = r?.w ?? pub?.w ?? 1;
	const keysDir = useKeys();
	const stickDir = (0, import_react.useRef)({
		x: 0,
		y: 0
	});
	const pos = (0, import_react.useRef)({
		p: mg?.spot ?? startSpot(0, bw),
		v: {
			x: 0,
			y: 0
		}
	});
	const placed = (0, import_react.useRef)(-1);
	const others = (0, import_react.useRef)([]);
	const lastSent = (0, import_react.useRef)(0);
	const sentAt = (0, import_react.useRef)(null);
	const grabbing = (0, import_react.useRef)(null);
	const [, setFrame] = (0, import_react.useState)(0);
	const [say, setSay] = (0, import_react.useState)(null);
	const [shake, setShake] = (0, import_react.useState)(0);
	const sayN = (0, import_react.useRef)(0);
	const asking = (0, import_react.useRef)(false);
	const pendingMe = (0, import_react.useRef)(null);
	const toast = (0, import_react.useCallback)((text, good) => setSay({
		n: ++sayN.current,
		text,
		good
	}), []);
	const bay = pub?.bay ?? "lagoon";
	const tNow = () => view.startedAt === null ? 0 : clock() - view.startedAt;
	if (mg && mg.placed !== placed.current) {
		placed.current = mg.placed;
		pos.current = {
			p: { ...mg.spot },
			v: {
				x: 0,
				y: 0
			}
		};
	}
	const jailed = !!mg?.jailed;
	const asked = useLiveQuestion({
		toast,
		live: view.state === "live",
		wanted: (p) => !(p === "power" && (!wantQuestion || jailed) || p === "jail" && !jailed)
	});
	const question = asked.question;
	const purpose = asked.purpose;
	const canRun = !!r && !jailed && view.state === "live" && !r.ended;
	(0, import_react.useEffect)(() => {
		if (room === null) return;
		let id = 0;
		let last = performance.now();
		const loop = (ts) => {
			const dt = ts - last;
			last = ts;
			const t = tNow();
			if (canRun && r && t >= r.startAt && t < r.runEnd) {
				const k = keysDir();
				const dir = k.x || k.y ? k : stickDir.current;
				const before = pos.current.p;
				const hitBefore = pos.current.hitAt;
				pos.current = sharkMove(pos.current, dir, dt, r, t, {
					boost: !!mg?.boost,
					ghost: !!mg?.ghost,
					w: bw
				});
				if (pos.current.hitAt !== void 0 && pos.current.hitAt !== hitBefore) {
					toast(`💥 The ${BAY_WORDS[bay].roller.toLowerCase()} knocked you flying!`);
					try {
						navigator.vibrate?.(200);
					} catch {}
					setShake(Date.now());
				}
				const warped = Math.hypot(pos.current.p.x - before.x, pos.current.p.y - before.y) > .2;
				const moved = !sentAt.current || Math.hypot(pos.current.p.x - sentAt.current.x, pos.current.p.y - sentAt.current.y) > .002;
				const now = Date.now();
				if (moved && now - lastSent.current >= (link.sendMs ?? SEND_MS) || warped || now - lastSent.current > 2e3) {
					lastSent.current = now;
					sentAt.current = { ...pos.current.p };
					const p = pos.current.p;
					link.move(room, p.x, p.y).then((all) => {
						if (all) others.current = all;
						if (warped) link.send({
							action: "play",
							room,
							warp: true
						}).catch(() => void 0);
					}, () => void 0);
				}
				if (!mg?.held && grabbing.current === null) {
					const it = r.items.find((x) => Math.hypot(x.x - pos.current.p.x, x.y - pos.current.p.y) < GRAB_R$4 + AVATAR_R$4);
					if (it) {
						grabbing.current = it.id;
						const p = pos.current.p;
						link.move(room, p.x, p.y).then(() => link.send({
							action: "play",
							room,
							grab: it.id
						})).then((out) => {
							const b = out.body;
							if (b.me) setMe(b.me);
							if (b.view) setView(() => b.view);
							if (out.status === 200 && b.me?.game.kind === "corners" && b.me.game.held) {
								const w = SHARK_POWER_WORDS[b.me.game.held];
								toast(`${w.emoji} Got a ${w.name}! Answer a question in the water to switch it on.`, true);
							}
						}, () => void 0).finally(() => {
							window.setTimeout(() => {
								grabbing.current = null;
							}, 600);
						});
					}
				}
			} else if (canRun && r && t >= r.runEnd && sentAt.current && Math.hypot(pos.current.p.x - sentAt.current.x, pos.current.p.y - sentAt.current.y) > .001 && Date.now() - lastSent.current > 120) {
				lastSent.current = Date.now();
				sentAt.current = { ...pos.current.p };
				link.move(room, pos.current.p.x, pos.current.p.y).then((all) => {
					if (all) others.current = all;
				}, () => void 0);
			}
			setFrame((f) => (f + 1) % 1e6);
			id = requestAnimationFrame(loop);
		};
		id = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(id);
	}, [
		room,
		canRun,
		r,
		mg?.boost,
		mg?.ghost,
		mg?.held,
		link,
		bw
	]);
	const t = tNow();
	const offJetty = dist(pos.current.p, bayCentre(bw)) >= DOCK_R;
	const wantQuestion = view.state === "live" && !!r && (jailed ? (mg?.jailRight ?? 0) < 3 : !!mg?.held && offJetty && t < r.runEnd - 600 && !r.ended);
	const [askAgain, setAskAgain] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!wantQuestion || question || asking.current || room === null) return;
		asking.current = true;
		const p = pos.current.p;
		let got = false;
		const go = async () => {
			if (!jailed) await link.move(room, p.x, p.y).catch(() => null);
			const out = await link.send({
				action: "ask",
				room
			});
			const b = out.body;
			if (out.status === 200 && b.question) {
				got = true;
				asked.start(b.question, b.purpose ?? null);
			}
		};
		go().catch(() => void 0).finally(() => {
			window.setTimeout(() => {
				asking.current = false;
				if (!got) setAskAgain((n) => n + 1);
			}, got ? 600 : 2e3);
		});
	}, [
		wantQuestion,
		question,
		room,
		link,
		jailed,
		askAgain
	]);
	const onSubmit = async (value, ms) => {
		const q = question;
		asked.marking(true);
		let out;
		try {
			out = await link.send({
				action: "answer",
				room,
				slot: q.slot,
				answer: value,
				ms
			});
		} catch {
			asked.marking(false);
			throw new Error("We lost the connection. Try again.");
		}
		const b = out.body;
		if (out.status !== 200) throw asked.refused(out.status, b.reason, b.error);
		pendingMe.current = {
			me: b.me,
			view: b.view
		};
		return {
			correct: b.right === true,
			fact: factOf(q, b.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: b.answer
		};
	};
	const onDone = () => {
		const was = mg;
		const next = pendingMe.current;
		pendingMe.current = null;
		if (next?.me) setMe(next.me);
		if (next?.view) setView(() => next.view);
		asked.close();
		const now = next?.me?.game.kind === "corners" ? next.me.game : null;
		if (now && was?.held && !now.held) toast(`${SHARK_POWER_WORDS[was.held].emoji} ${SHARK_POWER_WORDS[was.held].name} is on! ${SHARK_POWER_WORDS[was.held].how}`, true);
		else if (now && now.jailed && now.jailRight > (was?.jailRight ?? 0)) toast(now.jailRight >= 3 ? "🔓 Free! You come back next round." : `🔑 ${now.jailRight} of 3!`, true);
	};
	const roundN = r?.n ?? 0;
	const told = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		if (!r || !r.ended || r.rolled === null || !mg) return;
		const key = `${r.n}`;
		if (told.current === key) return;
		told.current = key;
		const n = br?.caught ?? r.caught;
		const count = n > 0 ? ` ${n} ${n === 1 ? "swimmer was" : "swimmers were"} caught.` : " Nobody was caught!";
		if (mg.caughtLast) toast(`🦈 Caught by Simon! Off to the ${BAY_WORDS[bay].jail}. Answer 3 questions to come back.${count}`);
		else if (mg.savedLast) toast(`🛡️ Your Shark cage saved you!${count}`, true);
		else if (!mg.jailed) {
			const p = pos.current.p;
			const inBoat = !!br && br.boats.some((b) => dist(p, boatAt(b, br, br.runEnd)) < SEAT_R);
			const q = br ? quarterOf(p, spinAt(br, br.runEnd), bw) : null;
			const exposed = q === null || r.rolled.includes(q);
			toast(inBoat && exposed ? `⛵ The ${BAY_WORDS[bay].boat.toLowerCase()} saved you!${count}` : `✅ Safe!${count}`, true);
		}
	}, [
		r,
		br,
		mg,
		bay,
		toast,
		bw
	]);
	const jump = async (c) => {
		if (room === null) return;
		const b = (await link.send({
			action: "play",
			room,
			jump: c
		}).catch(() => null))?.body;
		if (b?.me) setMe(b.me);
		if (b?.view) setView(() => b.view);
	};
	if (!pub || !mg) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			children: "Getting ready…"
		})
	});
	const words = BAY_WORDS[bay];
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center fc-pad-lobby",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You're in! Look at the big screen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-pad-me",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 120
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					"Use the joystick (or the arrow keys) to swim off the ",
					words.dock.toLowerCase(),
					" and into a colour before the countdown ends. Don't get caught by Simon!"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: ["Today's bay: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: words.name })]
			})
		]
	});
	if (view.state === "over") {
		const boats = mg.stats?.boats ?? 0;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-c-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "cl-c-title",
					children: mg.place === 1 ? "🏆 You won!" : mg.place ? `🥈 Podium place ${mg.place}!` : "Finished!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fc-pad-me",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
						avatar: avatar ?? null,
						size: 110
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cl-c-say",
					children: [
						"You were safe ",
						mg.safe,
						" ",
						mg.safe === 1 ? "round" : "rounds",
						mg.score > mg.safe ? ` and scored ${mg.score} with Pearls` : "",
						"."
					]
				}),
				mg.stats && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "fc-pad-stats",
					children: [
						[
							"🧮",
							mg.stats.right,
							"right answers"
						],
						[
							"🔥",
							mg.stats.bestStreak,
							"in a row, best"
						],
						[
							"🎁",
							mg.stats.grabs,
							"power-ups picked up"
						],
						[
							"⚡",
							mg.stats.powers,
							"switched on"
						],
						[
							"🌀",
							mg.stats.warps,
							`${words.teleport.toLowerCase()} rides`
						],
						[
							"⛵",
							boats,
							"saved by a boat"
						],
						[
							"🍀",
							mg.stats.lucky,
							"lucky escapes"
						],
						[
							"🔓",
							mg.stats.escapes,
							"cave escapes"
						]
					].filter(([, n]) => n > 0).map(([e, n, w]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: e
						}),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: n }),
						" ",
						w
					] }, w))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-c-look",
					children: "Look at the big screen!"
				})
			]
		});
	}
	const left = r && !r.ended ? Math.max(0, Math.ceil((r.runEnd - t) / 1e3)) : null;
	const fogged = !!r?.fog && r && (t - r.startAt) / Math.max(1, r.runEnd - r.startAt) > .45;
	const questionBox = question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `fc-q ${purpose === "jail" ? "fc-q--jail" : ""}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			question: {
				id: question.slot,
				parts: question.parts,
				spoken: question.spoken,
				prompt: question.prompt,
				choices: question.choices,
				choiceLabels: question.choiceLabels,
				input: question.input,
				maxLength: question.maxLength
			},
			title: purpose === "jail" ? `Get out of the ${words.jail}` : `Switch on ${mg.held ? SHARK_POWER_WORDS[mg.held].name : "your power-up"}`,
			note: purpose === "jail" ? `${mg.jailRight} of 3 right` : "Answer right to switch it on",
			spot: "Shark Bay",
			inline: true,
			scribble: false,
			onSubmit,
			onDone
		}, question.slot)
	});
	const toastBox = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-fb fc-fb",
		"aria-live": "polite",
		children: say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `cl-s-card${say.good ? " cl-s-card--right" : ""}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-s-card__text",
				children: say.text
			})
		}, say.n)
	});
	if (jailed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fc-pad fc-pad--jail",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "fc-pad__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["🔒 ", words.jail] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", roundN] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fc-pad-me fc-pad-me--jail",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					avatar: avatar ?? null,
					size: 96
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "fc-bars",
					"aria-hidden": "true"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fc-locks",
				"aria-label": `${mg.jailRight} of 3 right`,
				children: Array.from({ length: 3 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
					className: i < mg.jailRight ? "on" : "",
					children: i < mg.jailRight ? "🔓" : "🔒"
				}, i))
			}),
			mg.jailRight >= 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fc-free",
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
					className: "fc-free__word",
					children: "🔓 You're free!"
				}), mg.freeAt != null && mg.freeAt > t ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "fc-free__count",
					children: Math.ceil((mg.freeAt - t) / 1e3)
				}, Math.ceil((mg.freeAt - t) / 1e3)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "fc-free__say",
					children: "seconds until you're back in the water"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "fc-free__say",
					children: "Coming back now. Get ready to swim!"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: `Answer ${3 - mg.jailRight} more right to come back.`
			}),
			toastBox,
			questionBox
		]
	});
	const here = pos.current.p;
	const running = !!br && !br.ended && t >= br.startAt && t < br.runEnd;
	const seatsLeft = {};
	let under = null;
	if (br) for (const b of br.boats) {
		const at = boatAt(b, br, Math.min(t, br.runEnd));
		const near = others.current.filter((o) => dist(o, at) < SEAT_R);
		seatsLeft[b.id] = Math.max(0, b.seats - near.length);
		const d = dist(here, at);
		if (d < .075 && (!under || d < dist(here, boatAt(br.boats.find((x) => x.id === under?.boat) ?? b, br, Math.min(t, br.runEnd))))) under = {
			boat: b.id,
			free: b.seats - near.filter((o) => dist(o, at) < d).length
		};
	}
	const quarter = br && !br.ended ? quarterOf(here, spinAt(br, Math.min(t, br.runEnd)), bw) : null;
	let status = null;
	if (running && br) {
		if (left !== null && left <= 3 && quarter === null) status = {
			text: `On the ${words.dock.toLowerCase()}! Swim off!`,
			tone: "warn"
		};
		else if (under) status = under.free > 0 ? {
			text: `Under the boat! ${under.free} ${under.free === 1 ? "seat" : "seats"}`,
			tone: "good"
		} : {
			text: "Under the boat, but it is full! Swim closer to the middle",
			tone: "warn"
		};
		else if (quarter === null) status = {
			text: `You're on the ${words.dock.toLowerCase()}. Swim into a colour!`,
			tone: "info"
		};
		else status = {
			text: `You're in ${QUARTER_NAMES[quarter]}`,
			tone: "info"
		};
	} else if (br && !br.ended && t < br.startAt) status = {
		text: "Get ready to swim!",
		tone: "info"
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-pad fc-pad--run ${bw > 1 ? "fc-pad--wide sb-pad--wide" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "fc-pad__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Round ", roundN] }),
					left !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: `fc-pad__left ${left <= 3 ? "is-low" : ""}`,
						children: left
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🦈 Look at the big screen!" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r?.ended && r.rolled === null ? "🦈" : `✅ ${mg.safe}` })
				]
			}),
			status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `sb-pad__status sb-pad__status--${status.tone}`,
				role: "status",
				style: quarter !== null && status.tone === "info" ? { ["--qc"]: QUARTER_COLOURS[quarter] } : void 0,
				children: status.text
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fc-pad__powers",
				children: [
					mg.held && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard, {
						power: mg.held,
						state: "held",
						text: `In your pocket! Swim off the ${words.dock.toLowerCase()} and answer a question to switch it on. ${SHARK_POWER_WORDS[mg.held].how}`
					}),
					mg.shield && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard, {
						power: "shield",
						state: "on",
						text: "Simon can't catch you this round."
					}),
					mg.boost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard, {
						power: "speed",
						state: "on",
						text: `You swim faster: ${(mg.speedLeft ?? 1) > 1 ? `this round and ${(mg.speedLeft ?? 1) - 1} more` : "last round of it"}.`
					}),
					mg.ghost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard, {
						power: "ghost",
						state: "on",
						text: `You swim straight through hazards${(mg.ghostLeft ?? 1) > 1 ? " this round and next" : " this round"}.`
					}),
					mg.double && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard, {
						power: "double",
						state: "on",
						text: "Be safe this round to score 2 points."
					}),
					mg.jump && canRun && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard, {
						power: "jump",
						state: "on",
						text: "Tap a colour name on the board to zoom straight there!"
					}),
					mg.crystal !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PowerCard, {
						power: "crystal",
						state: "on",
						text: `${QUARTER_NAMES[mg.crystal]} is safe this round. Swim there!`
					}),
					mg.stay != null && r && !r.ended && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "fc-chip fc-chip--swap",
						children: ["🔁 Change colour! Not ", QUARTER_NAMES[mg.stay]]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `fc-pad__board ${Date.now() - shake < 500 ? "fc-pad__board--hit" : ""}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SharkBoard, {
					map: bay,
					w: bw,
					round: br,
					t,
					flash: r?.ended && r.rolled ? r.rolled : null,
					periscope: mg.crystal,
					fogOn: false,
					seatsLeft,
					onQuarter: mg.jump && canRun ? (c) => void jump(c) : void 0,
					children: [!fogged && others.current.map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "fc-dot",
						style: at$5(o.x, o.y, bw)
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Token$1, {
						x: here.x,
						y: here.y,
						size: AVATAR_R$4 * 2.2,
						className: `fc-token--me ${mg.shield ? "fc-token--shield" : ""} ${mg.boost ? "fc-token--fast" : ""} ${mg.ghost ? "fc-token--ghost" : ""}`,
						label: "You",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: avatar ?? null,
							size: 64
						})
					})]
				}), mg.jump && canRun && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fc-pad__hint",
					children: "🚤 Tap a colour to zoom there!"
				})]
			}),
			toastBox,
			questionBox,
			canRun && !question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Joystick, { onDir: (d) => {
				stickDir.current = d;
			} })
		]
	});
}
/** A power-up the pupil carries or has switched on, big and plain. */
function PowerCard({ power, state, text }) {
	const pic = sharkPowerPic(power);
	const w = SHARK_POWER_WORDS[power];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `fc-power fc-power--${state}`,
		role: "status",
		children: [pic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "fc-power__pic",
			src: pic,
			alt: ""
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "fc-power__pic fc-power__pic--emoji",
			"aria-hidden": "true",
			children: w.emoji
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "fc-power__words",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: state === "on" ? `${w.name} ON` : w.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: text })]
		})]
	});
}
//#endregion
//#region src/games/classlive/Controller.tsx
/**
* Star Web, the pupil's screen (docs/CLASSLIVE-PLAN.md section 2): the known fact, a keypad (or the real keyboard) to
* build a fact, a feedback card after each send, and the pupil's own stars. Never shows anyone else's results.
*/
var MAX_LEN = 30;
/** How often a device asks for the room (ms). */
var LOOK_MS = 2e3;
/** A Cloudflare room pushes the room view (C4, docs/plans/cloudflare-move/PLAN.md): a look this often is only a safety net. */
var PUSHED_LOOK_MS = 8e3;
var KEYS = [
	{
		k: "7",
		label: "7",
		aria: "7"
	},
	{
		k: "8",
		label: "8",
		aria: "8"
	},
	{
		k: "9",
		label: "9",
		aria: "9"
	},
	{
		k: "÷",
		label: "÷",
		aria: "divided by",
		cls: "op"
	},
	{
		k: "4",
		label: "4",
		aria: "4"
	},
	{
		k: "5",
		label: "5",
		aria: "5"
	},
	{
		k: "6",
		label: "6",
		aria: "6"
	},
	{
		k: "×",
		label: "×",
		aria: "times",
		cls: "op"
	},
	{
		k: "1",
		label: "1",
		aria: "1"
	},
	{
		k: "2",
		label: "2",
		aria: "2"
	},
	{
		k: "3",
		label: "3",
		aria: "3"
	},
	{
		k: "−",
		label: "−",
		aria: "minus",
		cls: "op"
	},
	{
		k: "0",
		label: "0",
		aria: "0"
	},
	{
		k: ".",
		label: ".",
		aria: "point"
	},
	{
		k: "=",
		label: "=",
		aria: "equals",
		cls: "op"
	},
	{
		k: "+",
		label: "+",
		aria: "plus",
		cls: "op"
	}
];
function Dots({ x, y, small }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `cl-c-dots${small ? " cl-c-dots--small" : ""}`,
		style: { gridTemplateColumns: `repeat(${y}, 1fr)` },
		role: "img",
		"aria-label": `${x} rows of ${y} dots`,
		children: Array.from({ length: x * y }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}, i))
	});
}
var sym = (s) => s.replace(/\s+/g, "");
function Sky({ children, tint, back }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cl-c${tint ? ` cl-c--${tint}` : ""}`,
		children: [
			back && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-back",
				style: { backgroundImage: `url(${back})` },
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-twinkle",
				"aria-hidden": "true",
				children: Array.from({ length: 14 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: {
					left: `${(i * 37 + 11) % 100}%`,
					top: `${(i * 53 + 7) % 100}%`,
					animationDelay: `${i % 5 * .7}s`
				} }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "cl-c-hub",
				href: "#/",
				"aria-label": "Back to the hub",
				children: "⌂ Hub"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-body",
				children
			})
		]
	});
}
function Mine({ me }) {
	if (!me || me.game.kind !== "stars") return null;
	const { found, glows, mine } = me.game;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cl-c-mine",
		"aria-label": "My stars",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "cl-c-mine__count",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["⭐ ", found] }),
				" new ",
				found === 1 ? "star" : "stars",
				glows > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					" · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["✨ ", glows] }),
					" ",
					glows === 1 ? "glow" : "glows"
				] })
			]
		}), mine.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "cl-c-mine__list",
			children: mine.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: f }, `${f}-${i}`))
		})]
	});
}
function Controller({ link, me, room: roomProp, code: codeProp, lookElsewhere, avatar }) {
	const [phase, setPhase] = (0, import_react.useState)("joining");
	const [error, setError] = (0, import_react.useState)("");
	const [room, setRoom] = (0, import_react.useState)(roomProp ?? null);
	const [view, setView] = (0, import_react.useState)(null);
	const [mine, setMine] = (0, import_react.useState)(null);
	const [attempt, setAttempt] = (0, import_react.useState)(0);
	const [code, setCode] = (0, import_react.useState)(codeProp ?? null);
	const [typed, setTyped] = (0, import_react.useState)("");
	const [codeProblem, setCodeProblem] = (0, import_react.useState)("");
	/** A real-life game open in the lobby turned this pupil away: it takes the code. */
	const [needCode, setNeedCode] = (0, import_react.useState)(false);
	/** The server's clock minus this device's (from every reply's `now`). */
	const offset = (0, import_react.useRef)(0);
	const clock = (0, import_react.useCallback)(() => Date.now() + offset.current, []);
	(0, import_react.useEffect)(() => {
		let dead = false;
		let timer;
		const go = async () => {
			let r;
			try {
				r = await link.send({
					action: "join",
					...code ? { code } : roomProp ? { room: roomProp } : {}
				});
			} catch {
				if (!dead) timer = setTimeout(go, 3e3);
				return;
			}
			if (dead) return;
			const b = r.body;
			if (typeof b.now === "number") offset.current = b.now - Date.now();
			if (r.status === 200 && b.view && b.me && typeof b.room === "number") {
				setRoom(b.room);
				setView(b.view);
				setMine(b.me);
				setPhase("playing");
			} else if (r.status === 404 && b.reason === "bad-code") {
				setCodeProblem(b.error ?? "That code didn't work.");
				setCode(null);
				setPhase("none");
			} else if (r.status === 403 && b.reason === "code") {
				setNeedCode(true);
				setPhase("none");
			} else if (r.status === 404 && b.reason === "none") {
				setPhase("none");
				timer = setTimeout(go, 5e3);
			} else if (r.status === 409 && b.reason === "over") {
				setPhase("none");
				timer = setTimeout(go, 5e3);
			} else if (r.status === 503) timer = setTimeout(go, 3e3);
			else {
				setError(b.error ?? "Something went wrong.");
				setPhase("error");
			}
		};
		setPhase((p) => p === "error" ? "joining" : p);
		go();
		return () => {
			dead = true;
			if (timer) clearTimeout(timer);
		};
	}, [
		link,
		roomProp,
		attempt,
		code
	]);
	const over = view?.state === "over";
	const pushAt = (0, import_react.useRef)(0);
	const pushed = useEdgeView(link, room, phase === "playing" && !!view?.edge, (v) => {
		pushAt.current = Date.now();
		setView(v);
	});
	const lookMs = over ? 6e3 : pushed && !view?.auto ? PUSHED_LOOK_MS : LOOK_MS;
	(0, import_react.useEffect)(() => {
		if (phase !== "playing" || room === null) return;
		const b = link.watchMe(room, me, setMine);
		let stop = false;
		const look = () => {
			const sentAt = Date.now();
			return link.send({
				action: "look",
				room
			}).then((out) => {
				if (out.status >= 500 || out.status === 429) return false;
				if (stop || out.status !== 200) return;
				if (typeof out.body.now === "number") offset.current = out.body.now - Date.now();
				if (out.body.view && pushAt.current <= sentAt) setView(out.body.view);
				if (out.body.me) setMine(out.body.me);
			});
		};
		const stopLooking = pollEvery(lookMs, look, { now: false });
		return () => {
			stop = true;
			stopLooking();
			b();
		};
	}, [
		link,
		me,
		room,
		phase,
		lookMs
	]);
	const vg = view?.game;
	const vr = vg?.kind === "corners" ? vg.round : null;
	const revealAt = pushed && vr && vr.ended && vr.rolled === null && view?.startedAt != null ? view.startedAt + vr.rollEnd : null;
	(0, import_react.useEffect)(() => {
		if (revealAt === null || room === null) return;
		let stop = false;
		const timer = window.setTimeout(() => {
			const sentAt = Date.now();
			link.send({
				action: "look",
				room
			}).then((out) => {
				if (stop || out.status !== 200) return;
				if (out.body.view && pushAt.current <= sentAt) setView(out.body.view);
				if (out.body.me) setMine(out.body.me);
			}).catch(() => void 0);
		}, Math.max(0, revealAt - clock()) + 200 + Math.random() * 1e3);
		return () => {
			stop = true;
			window.clearTimeout(timer);
		};
	}, [
		revealAt,
		room,
		link,
		clock
	]);
	(0, import_react.useEffect)(() => {
		if (phase !== "none" || !lookElsewhere) return;
		return pollEvery(5e3, lookElsewhere);
	}, [phase, lookElsewhere]);
	const muralGame = view?.game.kind === "mural" ? view.game : null;
	const padThrones = view?.game.kind === "thrones" ? view.game : null;
	const padThronesMusic = useMusicOn(padThrones?.round, view?.startedAt ?? null, clock);
	useMusic(phase === "playing" && view?.padMusic && !(view.game.kind === "hearth" && view.state === "live") && !(padThrones && view.state === "live" && !padThronesMusic) ? classLiveTrack(view.state, view.game.kind, {
		guessing: muralGame?.phase === "guess",
		hot: view.game.kind === "serpent" ? view.game.awake : view.game.kind === "stars" ? view.game.creature && !view.game.supernova : false,
		map: view.game.kind === "clash" || view.game.kind === "jail" ? view.game.map : view.game.kind === "thrones" ? view.game.hall : view.game.kind === "ghost" ? view.game.map : view.game.kind === "corners" ? view.game.variant === "shark" ? view.game.bay : view.game.map : view.game.kind === "lava" ? view.game.map : void 0,
		shark: view.game.kind === "corners" && view.game.variant === "shark"
	}) : null, true);
	if (phase === "joining") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cl-c-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			children: "Joining…"
		})
	}) });
	if (phase === "none") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-bigstar",
				"aria-hidden": "true",
				children: "🌙"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: needCode ? "This game needs a code." : "Nothing is on in your class right now."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: needCode ? "Type the code on the big screen." : "Your teacher will start it."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "cl-c-code",
				onSubmit: (e) => {
					e.preventDefault();
					if (/^\d{4}$/.test(typed)) {
						setCodeProblem("");
						setPhase("joining");
						setCode(typed);
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "cl-code",
						children: "Got a code from the big screen?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cl-c-code__row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "cl-code",
							className: "cl-c-code__input",
							inputMode: "numeric",
							autoComplete: "off",
							maxLength: 4,
							placeholder: "1234",
							value: typed,
							onChange: (e) => setTyped(e.target.value.replace(/\D/g, "").slice(0, 4))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "cl-c-send",
							disabled: !/^\d{4}$/.test(typed),
							children: "Join"
						})]
					}),
					codeProblem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cl-c-code__problem",
						role: "alert",
						children: codeProblem
					})
				]
			})
		]
	}) });
	if (phase === "error" || !view) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-say",
			role: "alert",
			children: error
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "cl-c-send",
			onClick: () => setAttempt((a) => a + 1),
			children: "Try again"
		})]
	}) });
	if (view.auto && (view.state === "lobby" || view.auto.calledOff)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: view.game.kind === "serpent" || view.game.kind === "mural" || view.game.kind === "corners" ? view.game.kind : void 0,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoWait, {
			view,
			clock,
			link,
			room,
			setView
		})
	});
	if (view.game.kind === "serpent") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "serpent",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SerpentPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView
		})
	});
	if (view.game.kind === "stand") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("stand", "back"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StandPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView,
			clock
		}) })
	});
	if (view.game.kind === "headsup") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("headsup", "back") ?? painted("stand", "back"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadsUpPad, {
			link,
			room,
			view,
			setView,
			clock,
			me: mine?.player ?? me
		}) })
	});
	if (view.game.kind === "hunt") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("hunt", "back") ?? painted("stand", "back"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HuntPad, {
			link,
			room,
			view,
			setView,
			me: mine?.player ?? me
		}) })
	});
	if (view.game.kind === "rocket") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("relay", "back") ?? painted("back", "star-sky"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RocketPad, {
			link,
			room,
			view,
			setView
		}) })
	});
	if (view.game.kind === "jail") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: view.game.mode === "mingle" ? painted("thrones", "back-castle") : painted("jail", `station-${view.game.map}`) ?? painted("corners", `jail-${view.game.map}`) ?? painted("corners", `back-${view.game.map}`),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JailPad, {
			link,
			room,
			view,
			setView
		}) })
	});
	if (view.game.kind === "thrones") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "thrones",
		back: painted("thrones", `back-${view.game.hall}`),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThronesPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView,
			clock,
			avatar
		}) })
	});
	if (view.game.kind === "clash") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("clash", `back-${view.game.map}`),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClashPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView,
			clock,
			avatar
		}) })
	});
	if (view.game.kind === "crew") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("crew", "back-factory"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrewPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView,
			clock,
			avatar
		}) })
	});
	if (view.game.kind === "ghost") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("ghost", `back-${view.game.map}`),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GhostPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView,
			clock,
			avatar
		}) })
	});
	if (view.game.kind === "corners" && view.game.variant === "shark") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("shark", `back-${view.game.bay}`) ?? painted("corners", "back-snow"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SharkPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView,
			clock,
			avatar
		}) })
	});
	if (view.game.kind === "corners") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("corners", `back-${view.game.map}`),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornersPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView,
			clock,
			avatar
		}) })
	});
	if (view.game.kind === "lava") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("lava", `back-${view.game.map}`),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LavaPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView,
			clock,
			avatar
		}) })
	});
	if (view.game.kind === "hearth") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("hearth", "back"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HearthPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView,
			clock
		}) })
	});
	if (view.game.kind === "relay") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "corners",
		back: painted("relay", "back"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RelayPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView,
			clock,
			avatar
		}) })
	});
	if (view.game.kind === "mural") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, {
		tint: "mural",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PadGuard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MuralPad, {
			link,
			room,
			view,
			me: mine,
			setMe: setMine,
			setView
		}) })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarsPlay, {
		link,
		room,
		view,
		mine,
		setMine,
		setView
	});
}
function StarsPlay({ link, room, view, mine, setMine, setView }) {
	const [text, setText] = (0, import_react.useState)("");
	const [fb, setFb] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const textRef = (0, import_react.useRef)(text);
	textRef.current = text;
	const busyRef = (0, import_react.useRef)(false);
	const fbN = (0, import_react.useRef)(0);
	const roomRef = (0, import_react.useRef)(null);
	roomRef.current = room;
	const add = (0, import_react.useCallback)((k) => setText((t) => t.length >= MAX_LEN ? t : t + k), []);
	const back = (0, import_react.useCallback)(() => setText((t) => t.slice(0, -1)), []);
	const clear = (0, import_react.useCallback)(() => setText(""), []);
	const send = (0, import_react.useCallback)(async () => {
		const t = sym(textRef.current);
		const r0 = roomRef.current;
		if (!t || busyRef.current || r0 === null) return;
		busyRef.current = true;
		setBusy(true);
		try {
			const r = await link.send({
				action: "play",
				room: r0,
				fact: t
			});
			const b = r.body;
			if (r.status === 200 && b.reply) {
				const reply = b.reply;
				if (b.me) setMine(b.me);
				if (b.view) setView(b.view);
				setFb({
					n: ++fbN.current,
					reply
				});
				if (reply.result === "new" || reply.result === "again") setText("");
			} else if (r.status === 404 || r.status === 409 && b.reason === "over") setView((v) => v ? {
				...v,
				state: "over"
			} : v);
			else if (r.status === 409 && b.reason === "too_soon") setFb({
				n: ++fbN.current,
				gentle: "One at a time!"
			});
			else if (r.status === 409 && b.reason === "lobby") setFb({
				n: ++fbN.current,
				gentle: "Wait for the start!"
			});
			else if (r.status === 503) setFb({
				n: ++fbN.current,
				gentle: "The class is busy. Try again!"
			});
			else setFb({
				n: ++fbN.current,
				gentle: "That didn't send. Try again!"
			});
		} catch {
			setFb({
				n: ++fbN.current,
				gentle: "That didn't send. Try again!"
			});
		} finally {
			busyRef.current = false;
			setBusy(false);
		}
	}, [link]);
	const live = view.state === "live";
	(0, import_react.useEffect)(() => {
		if (!live) return;
		const onKey = (e) => {
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			const k = e.key;
			let handled = true;
			if (/^[0-9.+=×÷−]$/.test(k)) add(k);
			else if (k === "-") add("−");
			else if (k === "*" || k === "x" || k === "X") add("×");
			else if (k === "/") add("÷");
			else if (k === "Backspace") back();
			else if (k === "Escape") clear();
			else if (k === "Enter") send();
			else handled = false;
			if (handled) e.preventDefault();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		live,
		add,
		back,
		clear,
		send
	]);
	const anchor = view.game.anchor;
	const known = `${anchor.x} × ${anchor.y} = ${anchor.p}`;
	const lag = useHeldLag(view.state === "live" ? laggingArm(view.game.arms, view.game.total) : null);
	if (view.state === "over") {
		const mg = mine?.game.kind === "stars" ? mine.game : null;
		const found = mg?.found ?? 0;
		const glows = mg?.glows ?? 0;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-c-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cl-c-bigstar",
					"aria-hidden": "true",
					children: "🌟"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "cl-c-title",
					children: [
						"Finished! You found ",
						found,
						" new ",
						found === 1 ? "star" : "stars"
					]
				}),
				glows > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cl-c-say",
					children: [
						"and made ",
						glows,
						" ",
						glows === 1 ? "star" : "stars",
						" glow brighter ✨"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mine, { me: mine }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-c-look",
					children: "Look at the big screen!"
				})
			]
		}) });
	}
	if (view.state === "lobby") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sky, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "You're in! Look at the big screen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-known",
				"aria-label": `${anchor.x} times ${anchor.y} equals ${anchor.p}`,
				children: known
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dots, {
				x: anchor.x,
				y: anchor.y
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-say",
				children: "Get ready to find facts we can work out from it."
			})
		]
	}) });
	const reply = fb && "reply" in fb ? fb.reply : null;
	const nudge = reply?.nudge ?? null;
	const col = reply && (reply.result === "new" || reply.result === "again") ? ARM_COLOURS[reply.star.arm] : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sky, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "cl-c-top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cl-c-top__fact",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-c-known cl-c-known--small",
					"aria-label": `We know ${anchor.x} times ${anchor.y} equals ${anchor.p}`,
					children: known
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cl-c-q",
					children: "What else do we know?"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dots, {
				x: anchor.x,
				y: anchor.y,
				small: true
			})]
		}),
		lag && lag !== nudge && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "cl-c-lag",
			style: { "--arm": ARM_COLOURS[lag] },
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
					"💡 ",
					ARM_NAMES[lag],
					" needs help."
				] }),
				" ",
				lagHint(lag, anchor)
			]
		}, lag),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-c-display",
			role: "status",
			"aria-label": "Your fact",
			children: [text ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: text }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cl-c-display__hint",
				children: "12 × 7 = 84"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
				className: "cl-c-caret",
				"aria-hidden": "true"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cl-c-fb",
			"aria-live": "polite",
			children: fb && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `cl-c-card${reply?.result === "new" ? " cl-c-card--new" : ""}`,
				style: col ? { "--arm": col } : void 0,
				children: [
					"gentle" in fb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cl-c-card__text",
						children: fb.gentle
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeedbackBody, {
						reply: fb.reply,
						anchor
					}),
					nudge && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cl-c-nudge",
						children: [
							"Nobody has lit ",
							ARM_NAMES[nudge],
							" yet. ",
							ARM_HINTS[nudge]
						]
					}),
					reply?.result === "new" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cl-c-burst",
						"aria-hidden": "true",
						children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { "--a": `${i * 36}deg` } }, i))
					})
				]
			}, fb.n)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cl-c-keys",
			role: "group",
			"aria-label": "Keypad",
			children: [
				KEYS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `cl-c-key${k.cls ? ` cl-c-key--${k.cls}` : ""}`,
					"aria-label": k.aria,
					onClick: () => add(k.k),
					children: k.label
				}, k.k)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cl-c-key cl-c-key--fn",
					"aria-label": "Backspace",
					onClick: back,
					children: "⌫"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cl-c-key cl-c-key--fn cl-c-key--clear",
					"aria-label": "Clear",
					onClick: clear,
					children: "Clear"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cl-c-send",
					disabled: busy || !text,
					onClick: () => void send(),
					children: "Send ⭐"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mine, { me: mine })
	] });
}
function FeedbackBody({ reply, anchor }) {
	switch (reply.result) {
		case "new": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-card__head",
				style: { color: ARM_COLOURS[reply.star.arm] },
				children: "⭐ New star!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-card__arm",
				style: { color: ARM_COLOURS[reply.star.arm] },
				children: ARM_NAMES[reply.star.arm]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-card__text",
				children: reply.star.how
			})
		] });
		case "again": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-card__text",
			children: "Someone found that one too — it shines brighter! Can you find a new one?"
		});
		case "same": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-card__text",
			children: "That's the fact we already know! Find a new one."
		});
		case "unlinked": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "cl-c-card__text",
			children: [
				"True! But how does it link to ",
				anchor.x,
				" × ",
				anchor.y,
				"?"
			]
		});
		case "wrong": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-card__text",
			children: "Not quite. Check it again."
		});
		case "unreadable": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-card__text",
			children: "Write it like 12 × 7 = 84."
		});
		case "full": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cl-c-card__text",
			children: "The sky is full! Look at the big screen."
		});
	}
}
/** Waiting for a set-time game to start, or told it was called off (James, 25 Nov 2026 NZ). */
function AutoWait({ view, clock, link, room, setView }) {
	const [, tick] = (0, import_react.useState)(0);
	const [mine, setMine] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const id = window.setInterval(() => tick((n) => n + 1), 500);
		return () => window.clearInterval(id);
	}, []);
	const auto = view.auto;
	const vote = auto.vote;
	const name = vote && !vote.winner ? "Class Live" : ACTIVITY_NAMES[view.activity];
	if (auto.calledOff) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-c-bigstar",
				"aria-hidden": "true",
				children: "🌙"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "cl-c-title",
				children: "Not enough players joined this time."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					name,
					" needed ",
					auto.min,
					" players. Look out for the next one!"
				]
			})
		]
	});
	const left = Math.max(0, Math.ceil((auto.startsAt - clock()) / 1e3));
	const need = Math.max(0, auto.min - view.players);
	const clockText = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "cl-c-title",
				children: [
					"You're in ",
					name,
					"!"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cl-c-known",
				"aria-label": `Starts in ${clockText}`,
				children: left > 0 ? clockText : "Starting…"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					view.players,
					" ",
					view.players === 1 ? "player" : "players",
					" so far.",
					" ",
					need > 0 ? `It needs ${need} more to start.` : "That’s enough to start!"
				]
			}),
			vote && !vote.winner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cl-c-vote",
				role: "group",
				"aria-label": "Vote for the game",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cl-c-say",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Vote for the game!" }), " The most votes wins."]
				}), vote.choices.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `cl-c-send cl-c-vote__pick${mine === c ? " cl-c-vote__pick--mine" : ""}`,
					"aria-pressed": mine === c,
					disabled: !link || room == null || left === 0,
					onClick: () => {
						if (!link || room == null) return;
						setMine(c);
						link.send({
							action: "vote",
							room,
							pick: c
						}).then((out) => {
							if (out.status === 200 && out.body.view) setView?.(out.body.view);
						}, () => void 0);
					},
					children: [
						mine === c ? "✓ " : "",
						ACTIVITY_NAMES[c],
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cl-c-vote__n",
							children: vote.counts[i]
						})
					]
				}, c))]
			}),
			view.lobby && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cl-c-say",
				children: [
					"Friends can join from their home page, or with the code ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: view.lobby.code }),
					"."
				]
			})
		]
	});
}
//#endregion
//#region src/games/classlive/liveLink.ts
/** Each change arrives the moment it's saved (Realtime checks each table's rule, so only rows this person may read arrive). */
function listen(name, table, filter, pick, on) {
	const channel = supabase.channel(`${name}:${filter}:${Math.random().toString(36).slice(2, 8)}`).on("postgres_changes", {
		event: "*",
		schema: "public",
		table,
		filter
	}, (payload) => {
		const x = payload.new ? pick(payload.new) : null;
		if (x) on(x);
	}).subscribe();
	return () => void supabase.removeChannel(channel);
}
var liveClassLiveLink = {
	async send(body) {
		const { data } = await supabase.auth.getSession();
		const token = data.session?.access_token;
		if (!token) return {
			status: 401,
			body: { error: "Please sign in again." }
		};
		let response;
		try {
			response = await fetch(`${SUPABASE_URL}/functions/v1/classlive`, {
				method: "POST",
				signal: AbortSignal.timeout(15e3),
				headers: {
					Authorization: `Bearer ${token}`,
					apikey: SUPABASE_PUBLISHABLE_KEY,
					"Content-Type": "application/json"
				},
				body: JSON.stringify(body)
			});
		} catch {
			return {
				status: 503,
				body: { error: "Class Live couldn’t be reached. Check the internet and try again." }
			};
		}
		let parsed = {};
		try {
			parsed = await response.json();
		} catch {}
		return {
			status: response.status,
			body: parsed
		};
	},
	watchScreen: (room, on) => listen("classlive-screen", "classlive_screens", `room=eq.${room}`, (row) => row.screen ?? null, on),
	watchRoom: (room, on) => listen("classlive-room", "classlive_rooms", `id=eq.${room}`, (row) => row.view ?? null, on),
	move(room, x, y) {
		return gated("move", async () => {
			const { data, error } = await supabase.rpc("classlive_move", {
				target: room,
				x,
				y
			});
			if (error || !Array.isArray(data)) return null;
			return data.flatMap((p) => Array.isArray(p) && p.length === 2 ? [{
				x: Number(p[0]),
				y: Number(p[1])
			}] : []);
		});
	},
	ghostMove(room, x, y) {
		return gated("ghostMove", async () => {
			const { data, error } = await supabase.rpc("classlive_ghost_move", {
				target: room,
				x,
				y
			});
			if (error || !data || typeof data !== "object" || !Array.isArray(data.spots)) return null;
			const d = data;
			const spots = d.spots.flatMap((p) => Array.isArray(p) && p.length === 3 ? [[
				Number(p[0]),
				Number(p[1]),
				Number(p[2])
			]] : []);
			return {
				me: { ghost: d.me?.ghost === true },
				spots
			};
		});
	},
	crewMove(room, x, y) {
		return gated("crewMove", async () => {
			const { data, error } = await supabase.rpc("classlive_crew_move", {
				target: room,
				x,
				y
			});
			if (error || !data || typeof data !== "object" || !Array.isArray(data.spots)) return null;
			const d = data;
			const spots = d.spots.flatMap((p) => Array.isArray(p) && p.length >= 3 ? [[
				Number(p[0]),
				Number(p[1]),
				Number(p[2]),
				typeof p[3] === "string" ? p[3].slice(0, 24) : "",
				Number(p[4]) || 0
			]] : []);
			return {
				me: {
					glitch: d.me?.glitch === true,
					drone: d.me?.drone === true
				},
				spots
			};
		});
	},
	positions(room) {
		return gated("positions", async () => {
			const { data, error } = await supabase.rpc("classlive_positions", { target: room });
			if (error || !data || typeof data !== "object") return null;
			const out = {};
			for (const [id, p] of Object.entries(data)) out[id] = {
				x: Number(p.x),
				y: Number(p.y)
			};
			return out;
		});
	},
	async avatars(room) {
		const { data, error } = await supabase.rpc("classlive_avatars", { target: room });
		return error || !data || typeof data !== "object" ? null : data;
	},
	clashPaint(room, x, y, since) {
		return gated("clashPaint", async () => {
			const { data, error } = await supabase.rpc("classlive_clash_paint", {
				target: room,
				x,
				y,
				since
			});
			if (error || !data || typeof data !== "object") return null;
			const d = data;
			return {
				spots: spotsOf(d.spots),
				round: Number(d.round) || 0,
				now: Number(d.now) || 0,
				tiles: tilesOf(d.tiles)
			};
		});
	},
	clashBoard(room, since) {
		return gated("clashBoard", async () => {
			const { data, error } = await supabase.rpc("classlive_clash_board", {
				target: room,
				since
			});
			if (error || !data || typeof data !== "object") return null;
			const d = data;
			return {
				round: Number(d.round) || 0,
				now: Number(d.now) || 0,
				tiles: tilesOf(d.tiles)
			};
		});
	},
	watchMe: (room, me, on) => listen("classlive-me", "classlive_players", `player=eq.${me}`, (row) => Number(row.room) === room ? row.view : null, on)
};
var spotsOf = (v) => (Array.isArray(v) ? v : []).flatMap((p) => Array.isArray(p) && p.length === 2 ? [{
	x: Number(p[0]),
	y: Number(p[1])
}] : []);
var tilesOf = (v) => (Array.isArray(v) ? v : []).flatMap((p) => Array.isArray(p) && p.length === 2 && Number.isInteger(p[0]) && Number.isInteger(p[1]) ? [[p[0], p[1]]] : []);
//#endregion
//#region src/games/classlive/ClassLivePage.tsx
/** `/#/classlive?room=5`: the pupil's controller. A teacher gets the way to the big screen page instead. */
function ClassLivePage() {
	const { profile } = useAuth();
	const [params] = useSearchParams();
	const navigate = useNavigate();
	const lookElsewhere = (0, import_react.useCallback)(async () => {
		const { data, error } = await supabase.rpc("showdown_here");
		const room = Array.isArray(data) ? Number(data[0]?.room) : NaN;
		if (Number.isSafeInteger(room) && room > 0) navigate(`/showdown?room=${room}`);
		return !error;
	}, [navigate]);
	if (!profile) return null;
	if (profile.role === "teacher") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "coming-soon",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Class Live" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "coming-soon__text",
				children: "You run this one from the big screen page."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				className: "button button--primary",
				to: "/teacher/classlive",
				children: "Open the big screen"
			}) })
		]
	});
	const raw = Number(params.get("room"));
	const room = Number.isInteger(raw) && raw > 0 ? raw : void 0;
	const typed = params.get("code");
	const code = typed && /^\d{4}$/.test(typed) ? typed : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Controller, {
		link: liveClassLiveLink,
		me: profile.id,
		room,
		code,
		avatar: profile.avatar,
		lookElsewhere: showdownOn() && !room ? lookElsewhere : void 0
	});
}
//#endregion
export { ClassLivePage };
