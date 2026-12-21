import { N as UNLOCK_RUNS, a as TRAIL, d as levelById, g as trailPlace, i as SEASONAL_LEVELS, l as isSeasonal, n as LEVELS, r as LEVELS2, s as inSeason, t as BOSS_LEVELS } from "./levels--oYHrn-u.js";
//#region shared/toonflap/collection.ts
/**
* Flyers, trails and revive potions (docs/TOON-FLAP-PLAN.md, section 5a), and what a pupil has opened. Everything here is
* looks or a second chance, never speed: every flyer has the fantail's hit box and flies the same.
*
* The server works these out from saved runs (stage F.3, `my_toonflap()`); the preview's trial backend uses the same
* functions, so both agree.
*/
var FLYERS = [
	{
		id: "fantail",
		name: "Toon Fantail",
		look: "a cartoon pīwakawaka with a fanned tail",
		level: null
	},
	{
		id: "puppy-plane",
		name: "Puppy Plane",
		look: "a puppy on a paper plane",
		level: "garden"
	},
	{
		id: "rocket-carrot",
		name: "Rocket Carrot",
		look: "a flying carrot with a rabbit riding it",
		level: "mesa",
		pupils: true
	},
	{
		id: "bathtub-boat",
		name: "Bathtub Boat",
		look: "a bubbling bathtub with a fish in goggles",
		level: "reef"
	},
	{
		id: "mousetrap-glider",
		name: "Mouse Trap Glider",
		look: "a mouse riding a mousetrap",
		level: "kitchen",
		pupils: true
	},
	{
		id: "donut-cruiser",
		name: "Donut Cruiser",
		look: "a giant pink sprinkled donut with a man riding it",
		level: "donut",
		pupils: true
	},
	{
		id: "mini-van",
		name: "Mini Van",
		look: "a flying mini van with little wings",
		level: "manor",
		pupils: true
	},
	{
		id: "toilet-rocket",
		name: "Toilet Rocket",
		look: "a flying toilet with a little round boy on it",
		level: "peaks",
		pupils: true
	},
	{
		id: "lava-lizard",
		name: "Lava Rock Lizard",
		look: "a fire lizard on a glowing rock",
		level: "volcano"
	},
	{
		id: "jet-bot",
		name: "Jet Bot",
		look: "a small robot with a jet pack",
		level: "robot"
	},
	{
		id: "saucer-kid",
		name: "Saucer Kid",
		look: "an alien kid in a flying saucer",
		level: "cosmic"
	},
	{
		id: "rainbow",
		name: "Rainbow Toon",
		look: "a rainbow-feathered fantail",
		level: null
	},
	{
		id: "surf-sleigh",
		name: "Surf Sleigh",
		look: "a jolly Santa in board shorts on a flying surfboard sleigh",
		level: "xmas"
	},
	{
		id: "santa-fantail",
		name: "Santa Fantail",
		look: "a fantail in a Santa hat",
		level: null,
		allPresents: "xmas"
	},
	{
		id: "elf-globe",
		name: "Elf Snow Globe",
		look: "an elf on a Christmas tree inside a snow globe (a pupil's drawing)",
		level: null,
		pupils: true,
		drawnByPupils: true,
		window: {
			from: "11-26",
			to: "12-26"
		}
	},
	{
		id: "grumpy-santa",
		name: "Grumpy Santa",
		look: "a grumpy Santa (a pupil's drawing)",
		level: null,
		pupils: true,
		drawnByPupils: true,
		cleanOn: "xmas"
	},
	{
		id: "tin-copter",
		name: "Tin Can Copter",
		look: "a bendy tin can with a propeller and a cat waving from the top",
		level: "reel"
	},
	{
		id: "paper-kite",
		name: "Paper Kite",
		look: "a newspaper kite with a stripy-shirt kid holding on",
		level: "pages"
	},
	{
		id: "gummy-balloon",
		name: "Gummy Balloon",
		look: "a gummy-bear hot-air balloon",
		level: "candy"
	},
	{
		id: "lantern-owl",
		name: "Lantern Owl",
		look: "a round owl carrying a glowing lantern",
		level: "woods"
	},
	{
		id: "hero-pigeon",
		name: "Hero Pigeon",
		look: "a pigeon in a cape and mask",
		level: "popart"
	},
	{
		id: "unicycle-bird",
		name: "Unicycle Bird",
		look: "a long-legged bird on a stripy unicycle with a propeller hat",
		level: "rhyme"
	},
	{
		id: "leaf-glider",
		name: "Leaf Glider",
		look: "a fluffy round forest critter riding a big leaf",
		level: "meadow"
	},
	{
		id: "pixel-dragon",
		name: "Pixel Dragon",
		look: "a little 8-bit pixel dragon",
		level: "pixel"
	},
	{
		id: "brick-biplane",
		name: "Brick Biplane",
		look: "a toy-brick biplane with a little brick-figure pilot",
		level: "bricks"
	},
	{
		id: "super-toaster",
		name: "Super Toaster",
		look: "a flying toaster with a hero hamster in a cape",
		level: "showdown"
	},
	{
		id: "silver-screen",
		name: "Silver Screen Star",
		look: "a shining silver film-star fantail with a tiny clapperboard",
		level: null
	},
	{
		id: "night-ruru",
		name: "Night Ruru",
		look: "a sleepy round ruru (morepork owl) with a little star on its chest",
		level: "matariki"
	},
	{
		id: "star-kite",
		name: "Star Kite",
		look: "a bird-shaped kite glowing with starlight",
		level: null,
		allPresents: "matariki"
	},
	{
		id: "bunny-copter",
		name: "Bunny Copter",
		look: "a bunny spinning its long ears like a helicopter",
		level: "easter"
	},
	{
		id: "egg-pod",
		name: "Golden Egg Pod",
		look: "a shiny golden egg with a chick peeking out and little wings",
		level: null,
		allPresents: "easter"
	},
	{
		id: "little-grumble",
		name: "Little Grumble",
		look: "a small grumpy grey rain cloud with bushy eyebrows",
		level: null,
		bossWins: "boss-grumble"
	},
	{
		id: "robo-crow",
		name: "Robo Crow Jr",
		look: "a little clanky robot crow with a jet pack and one glowing eye",
		level: null,
		bossWins: "boss-crow"
	},
	{
		id: "inky",
		name: "Inky",
		look: "a small wobbly ink blob with googly eyes and a cheeky grin",
		level: null,
		bossWins: "boss-ink"
	},
	{
		id: "baron-balloon",
		name: "Baron Balloon",
		look: "a little patchwork hot-air balloon with a curly moustache",
		level: null,
		bossWins: "boss-baron"
	}
];
/** Is NZ day `today` (YYYY-MM-DD) inside a flyer's window? */
var inWindow = (f, today) => !!f.window && !!today && today.slice(5) >= f.window.from && today.slice(5) <= f.window.to;
var TRAILS = [
	{
		id: "flowers",
		name: "Sparkly flowers",
		rule: {
			kind: "levels",
			count: 8
		},
		how: "Finish 8 levels",
		pupils: true
	},
	{
		id: "cookies",
		name: "Cookies",
		rule: {
			kind: "checks",
			count: 50
		},
		how: "Get 50 checks right",
		pupils: true
	},
	{
		id: "donut-crumbs",
		name: "Donut crumbs",
		rule: {
			kind: "gold",
			level: "donut"
		},
		how: "Gold on Donut Town",
		pupils: true
	},
	{
		id: "pineapples",
		name: "Pineapples",
		rule: {
			kind: "gold",
			level: "reef"
		},
		how: "Gold on Bubble Reef",
		pupils: true
	},
	{
		id: "cheese",
		name: "Cheese",
		rule: {
			kind: "gold",
			level: "kitchen"
		},
		how: "Gold on Cheese Kitchen",
		pupils: true
	},
	{
		id: "mouse-tail",
		name: "Mouse tail",
		rule: {
			kind: "clean",
			count: 15
		},
		how: "15 clean flights (no bumps)",
		pupils: true
	},
	{
		id: "rainbow-stars",
		name: "Rainbow stars",
		rule: { kind: "all-gold" },
		how: "Gold on every level"
	},
	{
		id: "candy-canes",
		name: "Candy canes",
		rule: {
			kind: "gold",
			level: "xmas"
		},
		how: "Gold on Christmas Coast"
	},
	{
		id: "baubles",
		name: "Bauble lights",
		rule: {
			kind: "presents",
			count: 30
		},
		how: "Grab 30 presents",
		pupils: true
	},
	{
		id: "film-strip",
		name: "Film strip",
		rule: {
			kind: "levels2",
			count: 10
		},
		how: "Finish all 10 World 2 levels"
	},
	{
		id: "ink-splats",
		name: "Ink splats",
		rule: {
			kind: "checks2",
			count: 30
		},
		how: "Get 30 checks right in World 2"
	},
	{
		id: "pow-stars",
		name: "Comic POW stars",
		rule: {
			kind: "gold",
			level: "popart"
		},
		how: "Gold on Pop Art City"
	},
	{
		id: "pixel-blocks",
		name: "Pixel blocks",
		rule: {
			kind: "gold",
			level: "pixel"
		},
		how: "Gold on Pixel Peaks"
	},
	{
		id: "sprinkles",
		name: "Candy sprinkles",
		rule: {
			kind: "clean2",
			count: 15
		},
		how: "15 clean flights in World 2"
	},
	{
		id: "star-dust",
		name: "Star dust",
		rule: {
			kind: "gold",
			level: "matariki"
		},
		how: "Gold on Matariki Sky"
	},
	{
		id: "jelly-beans",
		name: "Jelly beans",
		rule: {
			kind: "gold",
			level: "easter"
		},
		how: "Gold on Easter Egg Sky"
	},
	{
		id: "thunder-bolts",
		name: "Thunder bolts",
		rule: {
			kind: "bosses",
			count: 4
		},
		how: "Beat all 4 bosses"
	}
];
var record = (p, id) => p.levels[id] ?? p.world2?.[id] ?? p.seasonal?.[id] ?? p.bosses?.[id] ?? {
	finishes: 0,
	best: null,
	bestPlain: null,
	medal: null
};
/** A level's record (the trail's or a seasonal one). */
var levelRecord = record;
var levelsFinished = (p) => LEVELS.filter((l) => record(p, l.id).finishes > 0).length;
var golds = (p) => LEVELS.filter((l) => record(p, l.id).medal === "gold").length;
/** World 2's own: levels finished and golds. */
var levelsFinished2 = (p) => LEVELS2.filter((l) => record(p, l.id).finishes > 0).length;
var golds2 = (p) => LEVELS2.filter((l) => record(p, l.id).medal === "gold").length;
/** Different bosses beaten, and beaten with no bumps. */
var bossesBeaten = (p) => BOSS_LEVELS.filter((l) => (record(p, l.id).wins ?? 0) > 0).length;
var bossesClean = (p) => BOSS_LEVELS.filter((l) => (record(p, l.id).cleanWins ?? 0) > 0).length;
/**
* How far along the trail is open: a place 1 to 20 (World 2's levels are places 11 to 20, their `n` is 12 to 21). Early
* saves had no `opened`: each finish opened the next.
*/
function openedLevel(p) {
	if (typeof p.opened === "number") return p.opened;
	let n = 1;
	while (n < LEVELS.length && record(p, LEVELS[n - 1].id).finishes > 0) n++;
	return n;
}
/**
* Level 1 is always open. Finishing the highest open level opens the next one, but only one new level a day: if one
* already opened today (NZ day `today`), the next waits until tomorrow.
*/
function levelOpen(p, n, today) {
	const seasonal = SEASONAL_LEVELS.find((l) => l.n === n);
	if (seasonal) return inSeason(seasonal, today) && record(p, LEVELS[0].id).finishes > 0;
	const boss = BOSS_LEVELS.find((l) => l.n === n);
	if (boss) return record(p, boss.boss.after).finishes > 0;
	const place = trailPlace(n);
	if (place === 0) return false;
	const opened = openedLevel(p);
	if (place <= opened) return true;
	return place === opened + 1 && record(p, TRAIL[opened - 1].id).finishes > 0 && p.openedDay !== today;
}
/** Is a finished level's next one waiting for tomorrow? */
var opensTomorrow = (p, today) => {
	const opened = openedLevel(p);
	return opened < TRAIL.length && record(p, TRAIL[opened - 1].id).finishes > 0 && !levelOpen(p, TRAIL[opened].n, today);
};
var skyDashOpen = (p) => record(p, LEVELS[4].id).finishes > 0;
/** Finishes of a level that unlock its flyer: 15 on the easy levels (1 to 5), 10 on the harder ones. */
var unlockRuns = (level) => {
	const def = levelById(level);
	if (def && isSeasonal(def)) return 5;
	return (def?.n ?? 1) <= 5 ? UNLOCK_RUNS.easy : UNLOCK_RUNS.hard;
};
/** Finishes still needed to unlock a level's flyer (0 = unlocked). */
var finishesToUnlock = (p, level) => Math.max(0, unlockRuns(level) - record(p, level).finishes);
/** Flyers a pupil can fly. `today` (NZ day) matters only for a flyer with a window (the Elf Snow Globe). */
function flyersUnlocked(p, today) {
	return FLYERS.filter((f) => {
		if (f.id === "fantail") return true;
		if (f.window) return inWindow(f, today);
		if (f.cleanOn) return (record(p, f.cleanOn).clean ?? 0) > 0;
		if (f.id === "rainbow") return golds(p) === LEVELS.length;
		if (f.id === "silver-screen") return golds2(p) === LEVELS2.length;
		if (f.allPresents) return (record(p, f.allPresents).allPresents ?? 0) > 0;
		if (f.bossWins) return (record(p, f.bossWins).wins ?? 0) >= 5;
		return f.level !== null && finishesToUnlock(p, f.level) === 0;
	}).map((f) => f.id);
}
/** A gold on a level makes its flyer shiny. */
var shiny = (p, flyer) => flyer.level !== null && record(p, flyer.level).medal === "gold";
function trailEarned(p, t) {
	const r = t.rule;
	if (r.kind === "levels") return levelsFinished(p) >= r.count;
	if (r.kind === "checks") return p.checksRight >= r.count;
	if (r.kind === "gold") return record(p, r.level).medal === "gold";
	if (r.kind === "clean") return p.cleanFlights >= r.count;
	if (r.kind === "presents") return (p.presents ?? 0) >= r.count;
	if (r.kind === "levels2") return levelsFinished2(p) >= r.count;
	if (r.kind === "checks2") return (p.checks2 ?? 0) >= r.count;
	if (r.kind === "clean2") return (p.clean2 ?? 0) >= r.count;
	if (r.kind === "bosses") return bossesBeaten(p) >= r.count;
	return golds(p) === LEVELS.length;
}
var trailsUnlocked = (p) => TRAILS.filter((t) => trailEarned(p, t)).map((t) => t.id);
/** The map's next-step line (plan section 7): what to do next, in a pupil's words. */
function nextStep(p, today) {
	if (opensTomorrow(p, today)) return "A new level opens tomorrow. Try for a better medal today!";
	const festive = SEASONAL_LEVELS.find((l) => levelOpen(p, l.n, today) && record(p, l.id).finishes === 0);
	if (festive) return seasonalLine(festive.name);
	const open = TRAIL.find((l) => record(p, l.id).finishes === 0);
	if (open) return open.n === 1 ? `Tap ${open.name} to start.` : `Fly ${open.name} next (level ${open.label ?? open.n}).`;
	const notGold = TRAIL.find((l) => record(p, l.id).medal !== "gold");
	if (notGold) return `Try for gold on ${notGold.name}.`;
	return "Every level done with gold! Try Sky Dash.";
}
/** The map's line when a seasonal level is waiting (said by Bella, so one per seasonal level). */
var seasonalLine = (name) => `${name} is here! A special level for a little while.`;
//#endregion
export { shiny as _, finishesToUnlock as a, unlockRuns as b, golds2 as c, levelsFinished as d, levelsFinished2 as f, seasonalLine as g, opensTomorrow as h, bossesClean as i, levelOpen as l, openedLevel as m, TRAILS as n, flyersUnlocked as o, nextStep as p, bossesBeaten as r, golds as s, FLYERS as t, levelRecord as u, skyDashOpen as v, trailsUnlocked as y };
