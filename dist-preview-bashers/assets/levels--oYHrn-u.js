var DT = 1 / 60;
/** The bird's hit box: a square this big. Every flyer uses it, whatever its picture (plan section 5a). */
var BIRD_SIZE = .6;
var BIRD_HALF = BIRD_SIZE / 2;
/** How wide a wall is. */
var WALL_WIDTH = 1.3;
/** Distance from the start to the first wall, in seconds of flying. */
var LEAD_IN_SECONDS = 2.2;
/** After a bump the bird comes back this far in front of the wall it hit (a share of the gap to the wall before). */
var RESPAWN_BACK = .55;
/** …and this far below the middle of the opening, since the flap that sets off lifts it. */
var RESPAWN_LOW = .45;
/** After bumping an answer wall the bird comes back this far past the wall before, so it can reach every answer. */
var ANSWER_RESPAWN_ROOM = .5;
/** A run longer than this (flying steps) is stopped: nobody needs 5 minutes for one level. */
var MAX_RUN_STEPS = 18e3;
/** Gentle wings (per pupil, any level): slower, slightly bigger gaps. Finishing counts; gold needs normal wings. */
var GENTLE_SPEED = .8;
/** Flying feel at each speed. "Floaty" early: less gravity and a softer lift. */
var WINGS = {
	slow: {
		speed: 3,
		gravity: 15,
		lift: 5.4,
		maxFall: 7
	},
	medium: {
		speed: 3.5,
		gravity: 17,
		lift: 5.8,
		maxFall: 7.5
	},
	"medium-fast": {
		speed: 3.9,
		gravity: 18.5,
		lift: 6.1,
		maxFall: 8
	},
	fast: {
		speed: 4.3,
		gravity: 20,
		lift: 6.4,
		maxFall: 8.5
	}
};
/** Bubble Reef's underwater flaps: gentler gravity and fall. */
var UNDERWATER = {
	gravity: .7,
	lift: .8,
	maxFall: .7
};
/**
* World 2, Toon Studios (docs/plans/toonflap-expansions/PLAN.md). Springs bounce the bird up at this share of a flap's
* top speed; jelly walls shrink by up to BREATHE_AMP of their opening; windmill walls have two openings this share of a
* normal one, swinging up to SPIN_AMP units; updrafts push up this share of gravity; gate walls have a tiny gap (in bird
* heights) this far from the big one; a portal only goes where the next opening is at least this far up or down; Brick
* Town's smash walls give a bigger tailwind.
*/
var SPRING_BOUNCE = 1.5;
var BREATHE_AMP = .32;
var SPIN_GAP = .85;
var SPIN_AMP = 1.7;
var UPDRAFT_SHARE = .8;
var KEY_TINY_GAP = 2.2;
var KEY_TINY_AWAY = 2.2;
/** How close the bird's middle must come to a key's or portal's middle. */
var PICKUP_REACH = .6;
/** Answer walls: 2 or 3 gaps spread up the sky, each this tall at least. */
var ANSWER_GAP_MIN = {
	2: 2.6,
	3: 2.2
};
/**
* Flyers: finish a level this many times (any medal) to unlock its flyer. More on the easy levels, so flyers take a
* while (James, 11 Nov 2026: 15 on easy levels, 10 on harder ones).
*/
var UNLOCK_RUNS = {
	easy: 15,
	hard: 10
};
/** Points (plan section 5): only the first runs of a day earn points; a break is suggested after many runs. */
var POINTS = {
	finish: 2,
	firstFinish: 5,
	newGold: 3
};
/**
* The longest a dash can go, seconds of flying. It used to share the levels' 5-minute cap, so a pupil who never bumped
* was stopped dead at about wall 143 (James, 26 Nov 2026: "crashes at wall 143"). 20 minutes is about 600 walls.
*/
var DASH_MAX_SECONDS = 1200;
var DASH_START = {
	spacing: 2.4,
	gap: 4.6,
	wander: 1.6
};
var DASH_END = {
	spacing: 1.9,
	gap: 3.7,
	wander: 2.4
};
//#endregion
//#region shared/toonflap/medals.ts
var MEDALS = {
	garden: {
		gold: 28,
		silver: 40,
		goldPlain: 31,
		silverPlain: 40
	},
	mesa: {
		gold: 35,
		silver: 47,
		goldPlain: 41,
		silverPlain: 50
	},
	reef: {
		gold: 38,
		silver: 49,
		goldPlain: 46,
		silverPlain: 55
	},
	kitchen: {
		gold: 41,
		silver: 52,
		goldPlain: 51,
		silverPlain: 60
	},
	donut: {
		gold: 42,
		silver: 53,
		goldPlain: 55,
		silverPlain: 64
	},
	manor: {
		gold: 48,
		silver: 59,
		goldPlain: 61,
		silverPlain: 70
	},
	peaks: {
		gold: 45,
		silver: 56,
		goldPlain: 60,
		silverPlain: 69
	},
	volcano: {
		gold: 50,
		silver: 61,
		goldPlain: 65,
		silverPlain: 74
	},
	robot: {
		gold: 53,
		silver: 63,
		goldPlain: 71,
		silverPlain: 79
	},
	cosmic: {
		gold: 61,
		silver: 71,
		goldPlain: 81,
		silverPlain: 89
	},
	reel: {
		gold: 42,
		silver: 53,
		goldPlain: 55,
		silverPlain: 64
	},
	pages: {
		gold: 46,
		silver: 57,
		goldPlain: 59,
		silverPlain: 68
	},
	candy: {
		gold: 46,
		silver: 57,
		goldPlain: 59,
		silverPlain: 68
	},
	woods: {
		gold: 46,
		silver: 57,
		goldPlain: 61,
		silverPlain: 70
	},
	popart: {
		gold: 51,
		silver: 62,
		goldPlain: 66,
		silverPlain: 75
	},
	rhyme: {
		gold: 50,
		silver: 61,
		goldPlain: 65,
		silverPlain: 74
	},
	meadow: {
		gold: 53,
		silver: 64,
		goldPlain: 71,
		silverPlain: 80
	},
	pixel: {
		gold: 53,
		silver: 64,
		goldPlain: 71,
		silverPlain: 80
	},
	bricks: {
		gold: 51,
		silver: 62,
		goldPlain: 75,
		silverPlain: 83
	},
	showdown: {
		gold: 60,
		silver: 70,
		goldPlain: 80,
		silverPlain: 88
	},
	xmas: {
		gold: 38,
		silver: 49,
		goldPlain: 46,
		silverPlain: 55
	},
	matariki: {
		gold: 41,
		silver: 52,
		goldPlain: 51,
		silverPlain: 60
	},
	easter: {
		gold: 41,
		silver: 52,
		goldPlain: 51,
		silverPlain: 60
	},
	"boss-grumble": {
		gold: 42,
		silver: 53,
		goldPlain: 55,
		silverPlain: 64
	},
	"boss-crow": {
		gold: 48,
		silver: 59,
		goldPlain: 61,
		silverPlain: 70
	},
	"boss-ink": {
		gold: 48,
		silver: 59,
		goldPlain: 61,
		silverPlain: 70
	},
	"boss-baron": {
		gold: 52,
		silver: 63,
		goldPlain: 65,
		silverPlain: 74
	}
};
//#endregion
//#region shared/toonflap/levels.ts
/**
* The 10 Toon Flap levels as data (docs/TOON-FLAP-PLAN.md, section 2), and the builder that turns each into its course.
*
* Each level is the same course every time: the builder uses a fixed number stream per level (never Math.random), so
* practice pays off and best times are fair. Which gap of an answer wall is right comes from the run's seed instead
* (maths.ts). A new level is a new entry in LEVELS.
*/
var LEVELS = [
	{
		n: 1,
		id: "garden",
		name: "Toon Garden",
		world: "a sunny cartoon backyard with smiling flowers and a picket fence",
		seconds: 30,
		pace: "slow",
		gap: 5,
		spacing: 2.6,
		checks: 1,
		answerWalls: 0,
		answerGaps: 2,
		wander: 1.2,
		features: [],
		newThing: "Tap to flap. Each tap lifts you up."
	},
	{
		n: 2,
		id: "mesa",
		name: "Mesa Mayhem",
		world: "a zany desert canyon with cactus and tall red rock towers",
		seconds: 40,
		pace: "slow",
		gap: 4.6,
		spacing: 2.4,
		checks: 2,
		answerWalls: 0,
		answerGaps: 2,
		wander: 2,
		features: [],
		newThing: "The gaps go higher and lower."
	},
	{
		n: 3,
		id: "reef",
		name: "Bubble Reef",
		world: "a goofy undersea cartoon town with coral houses, jellyfish and bubbles",
		seconds: 45,
		pace: "slow",
		gap: 4.4,
		spacing: 2.3,
		checks: 2,
		answerWalls: 1,
		answerGaps: 2,
		wander: 2,
		features: ["answer-gaps", "underwater"],
		newThing: "Underwater flaps are floaty. Fly through the right answer for a tailwind."
	},
	{
		n: 4,
		id: "kitchen",
		name: "Cheese Kitchen",
		world: "a giant kitchen seen by a mouse: table legs, cheese and mouse holes",
		seconds: 50,
		pace: "medium",
		gap: 4.2,
		spacing: 2.2,
		checks: 2,
		answerWalls: 2,
		answerGaps: 2,
		wander: 2.2,
		features: ["answer-gaps", "slide"],
		newThing: "Some walls slide up and down. Watch them and time it."
	},
	{
		n: 5,
		id: "donut",
		name: "Donut Town",
		world: "a yellow-sky cartoon town with lamp posts and big chimneys",
		seconds: 55,
		pace: "medium",
		gap: 4,
		spacing: 2.1,
		checks: 3,
		answerWalls: 2,
		answerGaps: "mix",
		wander: 2.4,
		features: ["answer-gaps", "mixed-gaps"],
		newThing: "Some gaps are narrow and some are wide."
	},
	{
		n: 6,
		id: "manor",
		name: "Spooky Manor",
		world: "a silly-not-scary haunted house with wobbly ghosts",
		seconds: 60,
		pace: "medium",
		gap: 3.9,
		spacing: 2,
		checks: 3,
		answerWalls: 2,
		answerGaps: 3,
		wander: 2.4,
		features: ["answer-gaps", "ghosts"],
		newThing: "Ghosts push you. The arrows show which way."
	},
	{
		n: 7,
		id: "peaks",
		name: "Paper Peaks",
		world: "a snowy mountain town made of paper cut-outs",
		seconds: 60,
		pace: "medium-fast",
		gap: 3.8,
		spacing: 1.9,
		checks: 3,
		answerWalls: 3,
		answerGaps: 3,
		wander: 2.5,
		features: ["answer-gaps", "gusts"],
		newThing: "Snowy gusts come and go. Watch the snow blow."
	},
	{
		n: 8,
		id: "volcano",
		name: "Volcano Island",
		world: "a cartoon volcano island with glowing lava pools",
		seconds: 65,
		pace: "medium-fast",
		gap: 3.7,
		spacing: 1.9,
		checks: 3,
		answerWalls: 3,
		answerGaps: 3,
		wander: 2.5,
		features: ["answer-gaps", "steam"],
		newThing: "Steam puffs push you up. Wait for the puff to pass."
	},
	{
		n: 9,
		id: "robot",
		name: "Robot City",
		world: "a neon cartoon city at night",
		seconds: 70,
		pace: "fast",
		gap: 3.6,
		spacing: 1.8,
		checks: 4,
		answerWalls: 3,
		answerGaps: 3,
		wander: 2.6,
		features: [
			"answer-gaps",
			"slide",
			"ghosts",
			"dark"
		],
		newThing: "It is dark, but the gaps light up. Sliding walls and wind too."
	},
	{
		n: 10,
		id: "cosmic",
		name: "Cosmic Storm",
		world: "cartoon outer space with wobbly planets and comets",
		seconds: 80,
		pace: "fast",
		gap: 3.5,
		spacing: 1.7,
		checks: 4,
		answerWalls: 4,
		answerGaps: 3,
		wander: 2.6,
		features: [
			"answer-gaps",
			"slide",
			"mixed-gaps",
			"gusts",
			"low-gravity"
		],
		newThing: "Low gravity bubbles make you float. Everything else is here too!"
	}
];
/**
* World 2, Toon Studios (James, 17 Dec 2026; docs/plans/toonflap-expansions/PLAN.md): levels 11 to 20 after Cosmic Storm,
* each in a new cartoon style with one new flying thing. Saved under `world2` in a pupil's progress, so the first 10
* levels' measures (Storm Rider, All Gold, the Rainbow Toon) stay about the first 10. `n` 12 to 21 (11 is Christmas Coast).
*/
var LEVELS2 = [
	{
		n: 12,
		label: 11,
		id: "reel",
		name: "Old Reel",
		world: "a 1930s black-and-white cartoon town with film scratches and bendy rubber-hose shapes",
		seconds: 55,
		pace: "medium",
		gap: 4.3,
		spacing: 2.1,
		checks: 3,
		answerWalls: 2,
		answerGaps: 2,
		wander: 2.3,
		features: ["answer-gaps", "springs"],
		newThing: "Springs on the ground bounce you up high. Bump a spring, not the floor!"
	},
	{
		n: 13,
		label: 12,
		id: "pages",
		name: "Funny Pages",
		world: "a Sunday newspaper comic strip with halftone dots, panel borders and speech bubbles",
		seconds: 60,
		pace: "medium",
		gap: 4.2,
		spacing: 2.1,
		checks: 3,
		answerWalls: 2,
		answerGaps: 2,
		wander: 2.5,
		features: ["answer-gaps", "portals"],
		newThing: "Fly into a portal panel and pop out of another one, higher or lower."
	},
	{
		n: 14,
		label: 13,
		id: "candy",
		name: "Candy Kingdom",
		world: "a pastel candy land with gumdrop houses and bendy noodle shapes",
		seconds: 60,
		pace: "medium",
		gap: 4.8,
		spacing: 2.1,
		checks: 3,
		answerWalls: 2,
		answerGaps: 3,
		wander: 2.2,
		features: ["answer-gaps", "breathe"],
		newThing: "Jelly walls breathe: the gap gets bigger and smaller. Go when it is big!"
	},
	{
		n: 15,
		label: 14,
		id: "woods",
		name: "Mystery Woods",
		world: "a moody autumn pine forest at dusk with a wonky cabin and blinking eyes in the bushes",
		seconds: 60,
		pace: "medium-fast",
		gap: 4,
		spacing: 2,
		checks: 3,
		answerWalls: 3,
		answerGaps: 3,
		wander: 2.3,
		features: ["answer-gaps", "fog"],
		newThing: "Fog hides the walls until they are close. Follow the fireflies to the next gap."
	},
	{
		n: 16,
		label: 15,
		id: "popart",
		name: "Pop Art City",
		world: "a comic-book city of halftone dots, colour misprints and POW bursts",
		seconds: 65,
		pace: "medium-fast",
		gap: 4.3,
		spacing: 2.1,
		checks: 3,
		answerWalls: 3,
		answerGaps: 3,
		wander: 2,
		features: ["answer-gaps", "flip"],
		newThing: "Flip zones turn gravity upside down. In a flip zone each tap pushes you down!"
	},
	{
		n: 17,
		label: 16,
		id: "rhyme",
		name: "Rhyme Hills",
		world: "curly storybook hills with striped trees and tall wobbly towers",
		seconds: 65,
		pace: "medium-fast",
		gap: 4,
		spacing: 2,
		checks: 3,
		answerWalls: 3,
		answerGaps: 3,
		wander: 2,
		features: ["answer-gaps", "spin"],
		newThing: "Windmill walls spin. Their two gaps slide past each other. Pick one and go!"
	},
	{
		n: 18,
		label: 17,
		id: "meadow",
		name: "Cloud Meadow",
		world: "a soft watercolour countryside with huge summer clouds and floating grassy islands",
		seconds: 70,
		pace: "fast",
		gap: 3.9,
		spacing: 1.9,
		checks: 4,
		answerWalls: 3,
		answerGaps: 3,
		wander: 2.5,
		features: ["answer-gaps", "updraft"],
		newThing: "Warm air lifts you gently. Glide through without tapping!"
	},
	{
		n: 19,
		label: 18,
		id: "pixel",
		name: "Pixel Peaks",
		world: "an 8-bit retro video game world of chunky pixel mountains and blocky clouds",
		seconds: 70,
		pace: "fast",
		gap: 3.8,
		spacing: 1.9,
		checks: 4,
		answerWalls: 3,
		answerGaps: 3,
		wander: 2.4,
		features: ["answer-gaps", "keys"],
		newThing: "Grab a key to open the gate wall. Miss it and squeeze through the tiny gap."
	},
	{
		n: 20,
		label: 19,
		id: "bricks",
		name: "Brick Town",
		world: "a town built of shiny plastic toy bricks",
		seconds: 75,
		pace: "fast",
		gap: 3.7,
		spacing: 1.8,
		checks: 4,
		answerWalls: 4,
		answerGaps: 3,
		wander: 2.5,
		features: [
			"answer-gaps",
			"smash",
			"slide"
		],
		newThing: "Fly through the right answer and the whole wall bursts into bricks: a big tailwind!"
	},
	{
		n: 21,
		label: 20,
		id: "showdown",
		name: "Saturday Showdown",
		world: "a bold flat action-cartoon city with a sunset sky in bands",
		seconds: 80,
		pace: "fast",
		gap: 3.6,
		spacing: 1.8,
		checks: 4,
		answerWalls: 4,
		answerGaps: 3,
		wander: 2.5,
		features: [
			"answer-gaps",
			"chase",
			"springs",
			"portals",
			"flip",
			"mixed-gaps"
		],
		newThing: "A giant storm cloud chases you! Right answers blow it back. Everything from World 2 is here too."
	}
];
/** The whole trail, in order: World 1's 10, then World 2's 10. A level's place in it is what pupils call its number. */
var TRAIL = [...LEVELS, ...LEVELS2];
/** The number pupils see for a level (World 2: 11 to 20). */
var levelLabel = (def) => def.label ?? def.n;
/** A trail level's place, 1 to 20 (0 if it isn't on the trail). */
var trailPlace = (n) => TRAIL.findIndex((l) => l.n === n) + 1;
var isWorld2 = (def) => def.label !== void 0;
/**
* Seasonal levels (James, 25 Nov 2026): extra levels that open only at a time of year, outside the 10-level trail. They
* don't open the next level, don't count towards "every level" (golds, the rainbow flyer, achievements) and are saved
* under `seasonal` in a pupil's progress. Christmas Coast is a Kiwi summer Christmas, open in December and January.
*/
var SEASONAL_LEVELS = [
	{
		n: 11,
		id: "xmas",
		name: "Christmas Coast",
		world: "a sunny Kiwi summer Christmas beach with red-flowering trees, candy canes and presents",
		seconds: 45,
		pace: "slow",
		gap: 4.6,
		spacing: 2.4,
		checks: 2,
		answerWalls: 1,
		answerGaps: 2,
		wander: 1.8,
		features: [
			"answer-gaps",
			"presents",
			"ghosts"
		],
		newThing: "Grab the presents: 3 presents make a revive potion! Grumpy Santa pushes you like the Spooky Manor ghosts. The arrows show which way.",
		months: [12, 1],
		opensEarly: "2026-11-26"
	},
	{
		n: 22,
		id: "matariki",
		name: "Matariki Sky",
		world: "a clear winter night sky over the hills of Aotearoa, with the Matariki star cluster rising before dawn",
		seconds: 50,
		pace: "slow",
		gap: 4.5,
		spacing: 2.3,
		checks: 2,
		answerWalls: 2,
		answerGaps: 2,
		wander: 1.8,
		features: [
			"answer-gaps",
			"presents",
			"dark"
		],
		newThing: "Collect the glowing stars of Matariki: 3 stars make a revive potion! It is dark, but the gaps light up.",
		months: [6, 7],
		pickup: {
			one: "star",
			many: "stars",
			emoji: "⭐"
		}
	},
	{
		n: 23,
		id: "easter",
		name: "Easter Egg Sky",
		world: "a bright spring sky with chocolate egg towers, pastel bunting and bouncy flower meadows",
		seconds: 50,
		pace: "slow",
		gap: 4.5,
		spacing: 2.3,
		checks: 2,
		answerWalls: 2,
		answerGaps: 2,
		wander: 1.9,
		features: [
			"answer-gaps",
			"presents",
			"springs"
		],
		newThing: "Find the hidden eggs: 3 eggs make a revive potion! Springs bounce you up high.",
		months: [4],
		pickup: {
			one: "egg",
			many: "eggs",
			emoji: "🥚"
		}
	}
];
/** Boss flights (Expansion 2): 3 right answer gaps beat the boss. Off the trail: they never open the next level. */
var BOSS_LEVELS = [
	{
		n: 24,
		id: "boss-grumble",
		name: "Grumble Cloud",
		world: "a stormy cartoon sky over Donut Town",
		seconds: 55,
		pace: "medium",
		gap: 4.3,
		spacing: 2.2,
		checks: 1,
		answerWalls: 5,
		answerGaps: 2,
		wander: 2,
		features: [
			"answer-gaps",
			"ghosts",
			"boss"
		],
		newThing: "Grumble Cloud throws puffs that push you. Fly through 3 right answers to beat it!",
		boss: {
			after: "donut",
			name: "Grumble Cloud",
			look: "a big grumpy grey rain cloud with bushy eyebrows"
		}
	},
	{
		n: 25,
		id: "boss-crow",
		name: "Robo Crow",
		world: "a neon night sky high above Robot City",
		seconds: 60,
		pace: "medium-fast",
		gap: 4,
		spacing: 2,
		checks: 1,
		answerWalls: 5,
		answerGaps: 3,
		wander: 2.2,
		features: [
			"answer-gaps",
			"ghosts",
			"slide",
			"boss"
		],
		newThing: "Robo Crow throws bolts that push you, and its walls slide. 3 right answers beat it!",
		boss: {
			after: "cosmic",
			name: "Robo Crow",
			look: "a clanky robot crow with a jet pack and one big glowing eye"
		}
	},
	{
		n: 26,
		id: "boss-ink",
		name: "Ink Blob",
		world: "a comic-book sky dripping with ink over Pop Art City",
		seconds: 60,
		pace: "medium-fast",
		gap: 4.1,
		spacing: 2,
		checks: 1,
		answerWalls: 5,
		answerGaps: 3,
		wander: 2.2,
		features: [
			"answer-gaps",
			"ghosts",
			"fog",
			"boss"
		],
		newThing: "Ink Blob splats ink that pushes you, and hides walls in its fog. 3 right answers beat it!",
		boss: {
			after: "popart",
			name: "Ink Blob",
			look: "a wobbly black ink blob with big googly eyes and a cheeky grin"
		}
	},
	{
		n: 27,
		id: "boss-baron",
		name: "Big Balloon Baron",
		world: "a sunset sky full of hot-air balloons over Saturday Showdown city",
		seconds: 65,
		pace: "fast",
		gap: 3.9,
		spacing: 1.9,
		checks: 1,
		answerWalls: 5,
		answerGaps: 3,
		wander: 2.3,
		features: [
			"answer-gaps",
			"ghosts",
			"springs",
			"boss"
		],
		newThing: "The Baron drops balloons that push you. Bounce on springs and fly through 3 right answers to win!",
		boss: {
			after: "showdown",
			name: "Big Balloon Baron",
			look: "a round moustached baron in a giant patchwork hot-air balloon"
		}
	}
];
/** Every level: the trail's 20, then the seasonal ones, then the bosses. */
var ALL_LEVELS = [
	...LEVELS,
	...LEVELS2,
	...SEASONAL_LEVELS,
	...BOSS_LEVELS
];
var isBoss = (def) => !!def.boss;
/** What a level's pickups are called (presents unless it says). */
var pickupOf = (def) => def.pickup ?? {
	one: "present",
	many: "presents",
	emoji: "🎁"
};
/** The months a seasonal level is open, in words ("December and January"). */
var seasonWords = (def) => {
	const names = [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December"
	];
	const m = (def.months ?? []).map((x) => names[x - 1]);
	return m.length > 1 ? `${m.slice(0, -1).join(", ")} and ${m[m.length - 1]}` : m[0] ?? "";
};
var isSeasonal = (def) => !!def.months;
/** Is a level open at this time of year? `today` is the NZ day, YYYY-MM-DD. The trail's levels always are. */
var inSeason = (def, today) => !def.months || def.months.includes(Number(today.slice(5, 7))) || !!def.opensEarly && today >= def.opensEarly && today < `${def.opensEarly.slice(0, 4)}-12-01`;
/** A small number stream with whole-number steps, so each course is the same everywhere. */
function stream(seed) {
	let s = seed;
	return () => {
		s = s * 48271 % 2147483647;
		return s / 2147483647;
	};
}
/** Builds a level's course. `gentle` (Gentle wings) slows the world and widens the gaps a little. */
function buildCourse(def, gentle = false) {
	const wings = WINGS[def.pace];
	const speed = wings.speed * (gentle ? .8 : 1);
	const step = wings.speed * def.spacing;
	const gapH = def.gap * BIRD_SIZE * (gentle ? 1.15 : 1);
	const random = stream(1e3 + def.n * 7919);
	const firstX = 2 + wings.speed * LEAD_IN_SECONDS;
	const count = Math.max(4, Math.floor((def.seconds * wings.speed - (firstX - 2) - 4) / step) + 1);
	const checkAfter = [];
	for (let c = 0; c < def.checks; c++) checkAfter.push(Math.round((c + 1) * count / (def.checks + 1)) - 1);
	const answerAt = [];
	for (let a = 0; a < def.answerWalls; a++) {
		let w = Math.round((a + .65) * count / (def.answerWalls + .3));
		const clash = (k) => k < 2 || k >= count - 1 || checkAfter.some((c) => k - c >= 0 && k - c <= 2) || answerAt.some((o) => Math.abs(o - k) < 3);
		for (let tries = 0; clash(w) && tries < count; tries++) w = (w + 1) % count;
		if (!clash(w)) answerAt.push(w);
	}
	const mid = 5;
	const walls = [];
	let lastY = mid;
	let gates = 0;
	for (let i = 0; i < count; i++) {
		const x = firstX + i * step;
		const answer = answerAt.indexOf(i);
		if (answer >= 0) {
			const n = def.answerGaps === "mix" ? answer % 2 === 0 ? 2 : 3 : def.answerGaps;
			const h = Math.max(ANSWER_GAP_MIN[n], Math.min(gapH, n === 2 ? 3 : 2.4));
			const gaps = n === 2 ? [{
				y: 3.3,
				h
			}, {
				y: 6.7,
				h
			}] : [
				{
					y: 2.2,
					h
				},
				{
					y: 5,
					h
				},
				{
					y: 7.8,
					h
				}
			];
			walls.push({
				i,
				x,
				gaps,
				answer
			});
			lastY = mid;
			continue;
		}
		const hard = checkAfter.some((c) => i - c >= 1 && i - c <= 3);
		const reach = i === 0 ? .6 : def.wander * (hard ? 1 : .75);
		const maxJump = 2.2 + def.spacing * .6;
		let y = mid + (random() * 2 - 1) * reach;
		y = Math.max(lastY - maxJump, Math.min(lastY + maxJump, y));
		let h = gapH;
		if (def.features.includes("mixed-gaps")) h = gapH * (random() < .5 ? .92 : 1.15);
		const room = h / 2 + .8;
		y = Math.max(room, Math.min(10 - room, y));
		const wall = {
			i,
			x,
			gaps: [{
				y,
				h
			}]
		};
		if (def.features.includes("slide") && i > 1 && i % 3 === 1) {
			const amp = Math.min(1.1, 10 - room - y, y - room);
			if (amp > .3) wall.slide = {
				amp,
				period: Math.round((3 + random() * 1.5) * 60),
				offset: Math.floor(random() * 200)
			};
		}
		if (def.features.includes("breathe") && i > 0 && i % 2 === 1) wall.breathe = {
			amp: BREATHE_AMP,
			period: Math.round((2.4 + random()) * 60),
			offset: Math.floor(random() * 200)
		};
		if (def.features.includes("spin") && i > 1 && i % 3 === 2) {
			const sh = h * SPIN_GAP / 2;
			const amp = Math.min(SPIN_AMP, y - sh - .5, 10 - y - sh - .5);
			if (amp > .6) {
				wall.gaps = [{
					y,
					h: h * SPIN_GAP
				}];
				wall.spin = {
					amp,
					period: Math.round((3.2 + random()) * 60),
					offset: Math.floor(random() * 200)
				};
			}
		}
		if (def.features.includes("keys") && i > 1 && i % 4 === 2 && !checkAfter.includes(i - 1) && answerAt.indexOf(i - 1) < 0) {
			const tiny = BIRD_SIZE * KEY_TINY_GAP;
			const away = y > mid ? -KEY_TINY_AWAY : KEY_TINY_AWAY;
			wall.gaps = [{
				y: Math.max(tiny / 2 + .8, Math.min(10 - tiny / 2 - .8, y + away)),
				h: tiny
			}];
			wall.gate = {
				key: gates++,
				open: {
					y,
					h: h * 1.1
				}
			};
		}
		walls.push(wall);
		lastY = y;
	}
	const perches = checkAfter.map((after, i) => ({
		i,
		x: walls[after].x + WALL_WIDTH + (step - WALL_WIDTH) / 2,
		y: walls[after + 1].gaps[0].y - RESPAWN_LOW
	}));
	const signs = answerAt.map((w, i) => ({
		i,
		wall: w,
		x: walls[w].x - speed * 4
	})).sort((a, b) => a.i - b.i);
	const zones = [];
	const between = (i) => ({
		x0: walls[i].x + WALL_WIDTH + .3,
		x1: walls[i + 1].x - .3
	});
	const plainGaps = (i) => walls[i].answer === void 0 && walls[i + 1].answer === void 0 && !checkAfter.includes(i);
	for (let i = 1; i < count - 1; i++) {
		if (!plainGaps(i)) continue;
		const { x0, x1 } = between(i);
		if (def.features.includes("ghosts") && i % 3 === 0) zones.push({
			kind: "ghost",
			x0,
			x1,
			push: random() < .5 ? 5 : -5,
			gravity: 1
		});
		if (def.features.includes("gusts") && i % 4 === 2) zones.push({
			kind: "gust",
			x0,
			x1,
			push: random() < .5 ? 7 : -6,
			gravity: 1,
			timed: {
				period: 150,
				on: 70,
				offset: Math.floor(random() * 150)
			}
		});
		if (def.features.includes("steam") && i % 3 === 1) zones.push({
			kind: "steam",
			x0,
			x1: Math.min(x1, x0 + 2),
			push: 14,
			gravity: 1,
			timed: {
				period: 130,
				on: 40,
				offset: Math.floor(random() * 130)
			}
		});
		if (def.features.includes("low-gravity") && i % 4 === 0) zones.push({
			kind: "low-gravity",
			x0: x0 + .5,
			x1: x1 - 2,
			push: 0,
			gravity: .55
		});
	}
	const presents = [];
	if (def.features.includes("presents")) for (let i = 0; i < count - 1; i++) {
		if (!plainGaps(i)) continue;
		const { x0, x1 } = between(i);
		presents.push({
			i: presents.length,
			x: (x0 + x1) / 2,
			y: (walls[i].gaps[0].y + walls[i + 1].gaps[0].y) / 2
		});
	}
	const springs = [];
	const portals = [];
	const keys = [];
	const free = (i) => plainGaps(i) && !zones.some((z) => z.x1 > walls[i].x && z.x0 < walls[i + 1].x);
	for (let i = 0; i < count - 1; i++) {
		const { x0, x1 } = between(i);
		if (def.features.includes("springs") && i % 2 === 0 && plainGaps(i)) springs.push({
			x0: x0 - .3,
			x1: x1 + .3
		});
		const jump = walls[i + 1].gaps[0].y - walls[i].gaps[0].y;
		if (def.features.includes("portals") && i % 2 === 1 && plainGaps(i) && Math.abs(jump) >= 1.2 && !walls[i].gate && !walls[i + 1].gate) portals.push({
			i: portals.length,
			x: (x0 + x1) / 2,
			y: walls[i].gaps[0].y,
			toY: walls[i + 1].gaps[0].y
		});
		if (def.features.includes("updraft") && i % 3 === 0 && free(i)) zones.push({
			kind: "updraft",
			x0,
			x1,
			push: wings.gravity * UPDRAFT_SHARE,
			gravity: 1
		});
		if (def.features.includes("flip") && i % 5 === 2 && i + 2 < count - 1 && free(i) && free(i + 1) && plainGaps(i + 2)) zones.push({
			kind: "flip",
			x0,
			x1: between(i + 1).x1,
			gravity: -1,
			push: 0
		});
		const gate = walls[i + 1].gate;
		if (gate) keys.push({
			i: gate.key,
			x: (x0 + x1) / 2,
			y: (walls[i].gaps[0].y + gate.open.y) / 2,
			wall: i + 1
		});
	}
	return {
		def,
		speed,
		walls,
		perches,
		signs,
		zones,
		presents,
		...springs.length ? { springs } : {},
		...portals.length ? { portals } : {},
		...keys.length ? { keys } : {},
		...def.features.includes("smash") ? { tailwind: 180 } : {},
		nestX: walls[count - 1].x + WALL_WIDTH + 4,
		medals: MEDALS[def.id] ?? {
			gold: def.seconds,
			silver: def.seconds + 10,
			goldPlain: def.seconds,
			silverPlain: def.seconds + 10
		}
	};
}
var levelById = (id) => ALL_LEVELS.find((l) => l.id === id);
var levelByN = (n) => ALL_LEVELS.find((l) => l.n === n);
//#endregion
export { RESPAWN_LOW as A, DT as C, PICKUP_REACH as D, MAX_RUN_STEPS as E, WINGS as F, UNDERWATER as M, UNLOCK_RUNS as N, POINTS as O, WALL_WIDTH as P, DASH_START as S, LEAD_IN_SECONDS as T, ANSWER_RESPAWN_ROOM as _, TRAIL as a, DASH_END as b, isBoss as c, levelById as d, levelByN as f, trailPlace as g, seasonWords as h, SEASONAL_LEVELS as i, SPRING_BOUNCE as j, RESPAWN_BACK as k, isSeasonal as l, pickupOf as m, LEVELS as n, buildCourse as o, levelLabel as p, LEVELS2 as r, inSeason as s, BOSS_LEVELS as t, isWorld2 as u, BIRD_HALF as v, GENTLE_SPEED as w, DASH_MAX_SECONDS as x, BIRD_SIZE as y };
