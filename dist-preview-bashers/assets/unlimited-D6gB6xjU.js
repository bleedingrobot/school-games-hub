//#region shared/unlimited.ts
/**
* Unlimited turns today (James, 4 Nov 2026; migration 20261105000200_unlimited_turns.sql): one class switch per game, on
* the teacher's Today page. For the rest of that New Zealand day, that game's daily turn limit is lifted.
*
* The same rule in every game: the normal turns are used first, as on any day. After that each extra turn gives
* everything in the game as usual, but no hub points (EXTRA_TURN_POINTS), so classes stay fair on points and levels.
*/
/** The games with a switch, and what it lifts (for the teacher's Today page). */
var UNLIMITED_GAMES = [
	{
		id: "dragon-maths",
		name: "Dragon Maths",
		lifts: "forest and arena fights"
	},
	{
		id: "clan-quest",
		name: "Clan Quest",
		lifts: "mine fights"
	},
	{
		id: "monsters",
		name: "Maths Monsters",
		lifts: "battles"
	},
	{
		id: "diamond",
		name: "Diamond Drop",
		lifts: "new levels"
	},
	{
		id: "trader",
		name: "Star Trader",
		lifts: "jumps"
	},
	{
		id: "isles",
		name: "Sky Isles",
		lifts: "turns"
	},
	{
		id: "goblinstorm",
		name: "Goblin Storm",
		lifts: "runs"
	},
	{
		id: "toonflap",
		name: "Toon Flap",
		lifts: "level wins and Sky Dashes"
	},
	{
		id: "marble",
		name: "Marble Rush",
		lifts: "runs"
	},
	{
		id: "circuit",
		name: "Circuit Racer",
		lifts: "finished roads"
	},
	{
		id: "bonkers",
		name: "Smash Quest",
		lifts: "adventures"
	},
	{
		id: "neonjump",
		name: "Neon Jump",
		lifts: "new levels"
	},
	{
		id: "iron",
		name: "Iron Thunder",
		lifts: "races"
	},
	{
		id: "falcon",
		name: "Falcon Flight",
		lifts: "new waves"
	},
	{
		id: "boostball",
		name: "Boost Ball",
		lifts: "matches"
	},
	{
		id: "brawl",
		name: "Bolt Brawlers",
		lifts: "new rivals"
	},
	{
		id: "deepglow",
		name: "Deepglow",
		lifts: "new floors"
	},
	{
		id: "tinytown",
		name: "Tiny Town",
		lifts: "brick carts"
	},
	{
		id: "cinderwatch",
		name: "Cinderwatch",
		lifts: "new lands"
	},
	{
		id: "snack",
		name: "Snack Hole",
		lifts: "rounds"
	},
	{
		id: "spout",
		name: "Spout Town",
		lifts: "rounds"
	},
	{
		id: "thrill",
		name: "Thrill Park",
		lifts: "park grants"
	},
	{
		id: "fruit",
		name: "Fruit Slice Party",
		lifts: "new levels"
	},
	{
		id: "match",
		name: "Musical Match Saga",
		lifts: "new levels"
	},
	{
		id: "doodle",
		name: "Doodle Drive",
		lifts: "new courses"
	},
	{
		id: "crayon",
		name: "Crayon Contraptions",
		lifts: "new levels"
	}
];
/** Today's date in New Zealand, 'YYYY-MM-DD'. */
var nzToday = (now = /* @__PURE__ */ new Date()) => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Pacific/Auckland",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(now);
/**
* Is this game's switch on today? `days` is the settings row's `unlimited_days` ({ game id: NZ date }). Anything that
* isn't today's date (missing, an old day, junk) is off.
*/
function isUnlimitedFor(days, game, now = /* @__PURE__ */ new Date()) {
	if (!days || typeof days !== "object") return false;
	return days[game] === nzToday(now);
}
/** The allowance to use today: twice `normal` on a Double Turns Day. */
var turnsToday = (normal, double) => double ? normal * 2 : normal;
/** What pupils see where the turns-left count would be. */
var UNLIMITED_LABEL = "Unlimited today";
//#endregion
export { turnsToday as a, nzToday as i, UNLIMITED_LABEL as n, isUnlimitedFor as r, UNLIMITED_GAMES as t };
