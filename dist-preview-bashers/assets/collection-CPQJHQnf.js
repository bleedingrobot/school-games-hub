import { a as turnsToday } from "./unlimited-D6gB6xjU.js";
import { f as MEDALS, s as LEVELS } from "./neonjump-B0r75DTd.js";
//#region shared/neonjump/collection.ts
/** The Workshop (plan section 3): 8 visors, 6 antennas, 6 trails, 4 shells, and the two earned bots. */
var LOOKS = [
	{
		id: "visor-cyan",
		slot: "visor",
		name: "Cyan visor",
		look: "the classic glowing cyan visor",
		bits: 0,
		gears: 0
	},
	{
		id: "visor-magenta",
		slot: "visor",
		name: "Magenta visor",
		look: "a hot pink glowing visor",
		bits: 150,
		gears: 0
	},
	{
		id: "visor-lime",
		slot: "visor",
		name: "Lime visor",
		look: "a bright lime green visor",
		bits: 200,
		gears: 0
	},
	{
		id: "visor-red",
		slot: "visor",
		name: "Red visor",
		look: "a red racing visor",
		bits: 250,
		gears: 0
	},
	{
		id: "visor-white",
		slot: "visor",
		name: "White visor",
		look: "a white starlight visor",
		bits: 300,
		gears: 0
	},
	{
		id: "visor-gold",
		slot: "visor",
		name: "Gold visor",
		look: "a shiny gold visor",
		bits: 350,
		gears: 0
	},
	{
		id: "visor-violet",
		slot: "visor",
		name: "Violet visor",
		look: "a deep violet visor",
		bits: 400,
		gears: 0
	},
	{
		id: "visor-rainbow",
		slot: "visor",
		name: "Rainbow visor",
		look: "a visor that cycles through rainbow colours",
		bits: 500,
		gears: 1
	},
	{
		id: "antenna-spark",
		slot: "antenna",
		name: "Spark antenna",
		look: "a thin antenna with a spark on top",
		bits: 250,
		gears: 0
	},
	{
		id: "antenna-dish",
		slot: "antenna",
		name: "Dish antenna",
		look: "a tiny satellite dish",
		bits: 300,
		gears: 0
	},
	{
		id: "antenna-heart",
		slot: "antenna",
		name: "Heart antenna",
		look: "an antenna with a glowing heart",
		bits: 350,
		gears: 0
	},
	{
		id: "antenna-bolt",
		slot: "antenna",
		name: "Bolt antenna",
		look: "a zig-zag lightning bolt",
		bits: 400,
		gears: 0
	},
	{
		id: "antenna-star",
		slot: "antenna",
		name: "Star antenna",
		look: "a spinning neon star",
		bits: 300,
		gears: 1
	},
	{
		id: "antenna-crown",
		slot: "antenna",
		name: "Crown",
		look: "a little glowing crown",
		bits: 500,
		gears: 2
	},
	{
		id: "trail-line",
		slot: "trail",
		name: "Light line",
		look: "a cyan light line behind Bit Bot",
		bits: 300,
		gears: 0
	},
	{
		id: "trail-pixels",
		slot: "trail",
		name: "Pixel trail",
		look: "square pixels that fade away",
		bits: 400,
		gears: 0
	},
	{
		id: "trail-sparks",
		slot: "trail",
		name: "Spark trail",
		look: "orange sparks",
		bits: 450,
		gears: 0
	},
	{
		id: "trail-rainbow",
		slot: "trail",
		name: "Rainbow trail",
		look: "a rainbow ribbon",
		bits: 600,
		gears: 0
	},
	{
		id: "trail-flames",
		slot: "trail",
		name: "Neon flames",
		look: "blue neon flames",
		bits: 500,
		gears: 1
	},
	{
		id: "trail-code",
		slot: "trail",
		name: "Code trail",
		look: "falling green code",
		bits: 600,
		gears: 2
	},
	{
		id: "shell-classic",
		slot: "shell",
		name: "Classic Bit Bot",
		look: "the classic dark shell with cyan edges",
		bits: 0,
		gears: 0
	},
	{
		id: "shell-chrome",
		slot: "shell",
		name: "Chrome shell",
		look: "a mirror-shiny chrome shell",
		bits: 500,
		gears: 0
	},
	{
		id: "shell-carbon",
		slot: "shell",
		name: "Carbon shell",
		look: "a black carbon shell with magenta edges",
		bits: 600,
		gears: 0
	},
	{
		id: "shell-neon",
		slot: "shell",
		name: "Neon shell",
		look: "a see-through shell full of neon light",
		bits: 800,
		gears: 3
	},
	{
		id: "shell-glitch",
		slot: "shell",
		name: "Glitch Bot",
		look: "a purple glitchy robot that flickers",
		bits: 0,
		gears: 0,
		rule: "all-chips"
	},
	{
		id: "shell-gold",
		slot: "shell",
		name: "Gold Bot",
		look: "a solid gold robot",
		bits: 0,
		gears: 0,
		rule: "all-golds"
	}
];
var DEFAULT_WEARING = {
	visor: "visor-cyan",
	antenna: null,
	trail: null,
	shell: "shell-classic"
};
LOOKS.filter((l) => l.bits === 0 && l.gears === 0 && !l.rule).map((l) => l.id);
var blank = () => ({
	finishes: 0,
	best: null,
	bestPlain: null,
	medal: null,
	chips: [
		false,
		false,
		false
	],
	gear: false,
	bestBits: 0
});
var levelRecord = (p, id) => ({
	...blank(),
	...p.levels[id]
});
var levelsFinished = (p) => LEVELS.filter((l) => levelRecord(p, l.id).finishes > 0).length;
var golds = (p) => LEVELS.filter((l) => levelRecord(p, l.id).medal === "gold").length;
var chipsFound = (p) => LEVELS.reduce((n, l) => n + levelRecord(p, l.id).chips.filter(Boolean).length, 0);
var gearsFound = (p) => LEVELS.filter((l) => levelRecord(p, l.id).gear).length;
/**
* Level 1 is always open. Level n opens on an NZ day after the day level n−1 was first finished, or straight away on the
* teacher's "Unlimited today". A level once finished stays open.
*/
/** New levels first finished on NZ day `today`. */
var newToday = (p) => (day) => Object.values(p.firstFinishDay).filter((d) => d === day).length;
/** A Century Chest Double Turns Day (`double`) lets two new levels open today instead of one. */
function levelOpen(p, n, today, unlimited = false, double = false) {
	const def = LEVELS.find((l) => l.n === n);
	if (!def) return false;
	if (n === 1 || levelRecord(p, def.id).finishes > 0) return true;
	const before = LEVELS.find((l) => l.n === n - 1);
	if (levelRecord(p, before.id).finishes === 0) return false;
	const day = p.firstFinishDay[before.id];
	return unlimited || !day || day < today || newToday(p)(today) < turnsToday(1, double);
}
/** Is the next level waiting for tomorrow (finished the one before it today)? */
function opensTomorrow(p, today, unlimited = false, double = false) {
	const next = LEVELS.find((l) => !levelOpen(p, l.n, today, unlimited, double));
	if (!next) return false;
	const before = LEVELS.find((l) => l.n === next.n - 1);
	return !!before && levelRecord(p, before.id).finishes > 0;
}
/** Earned looks a pupil has a right to. */
function earnedLooks(p) {
	return LOOKS.filter((l) => l.rule === "all-chips" && chipsFound(p) >= LEVELS.length * 3 || l.rule === "all-golds" && golds(p) === LEVELS.length).map((l) => l.id);
}
/** Can this look be bought or worn at all (an earned one only once earned)? */
var lookOpen = (p, id) => {
	const look = LOOKS.find((l) => l.id === id);
	return !!look && (!look.rule || earnedLooks(p).includes(id));
};
/** The map's next-step line: one action, in a pupil's words. */
function nextStep(p, today, unlimited = false, double = false) {
	const open = LEVELS.find((l) => levelOpen(p, l.n, today, unlimited, double) && levelRecord(p, l.id).finishes === 0);
	if (open) return open.n === 1 ? `Tap ${open.name} to start.` : `Play ${open.name} next (level ${open.n}).`;
	if (opensTomorrow(p, today, unlimited, double)) {
		const chipLevel = LEVELS.find((l) => levelRecord(p, l.id).finishes > 0 && levelRecord(p, l.id).chips.some((c) => !c));
		if (chipLevel) {
			const k = levelRecord(p, chipLevel.id).chips.filter(Boolean).length + 1;
			return `A new level opens tomorrow. Find the ${k === 1 ? "1st" : k === 2 ? "2nd" : "3rd"} chip in ${chipLevel.name}!`;
		}
		return "A new level opens tomorrow. Try for a better medal today!";
	}
	const notGold = LEVELS.find((l) => levelRecord(p, l.id).finishes > 0 && levelRecord(p, l.id).medal !== "gold");
	if (notGold) {
		const gold = MEDALS[notGold.id]?.gold;
		return gold ? `Gold on ${notGold.name} needs ${gold} s.` : `Try for gold on ${notGold.name}.`;
	}
	if (chipsFound(p) < LEVELS.length * 3) return "Find every data chip to build Glitch Bot.";
	return "Every level done with gold! You beat the Core.";
}
//#endregion
export { golds as a, levelsFinished as c, opensTomorrow as d, gearsFound as i, lookOpen as l, LOOKS as n, levelOpen as o, chipsFound as r, levelRecord as s, DEFAULT_WEARING as t, nextStep as u };
