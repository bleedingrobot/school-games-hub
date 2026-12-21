import "./engine-L9p6a3vm.js";
import "./events-Cj9h1v1j.js";
//#region shared/lord/seasonRoad.ts
/**
* The Dragon Maths season road: four stops (Forest, Masters, Dragon week, New season) that show a pupil where the season is,
* what comes next and how long they have. Pure: built from the season clock and SEASON_DAYS, plus the hero's level for the
* pupil's own line. Shown in the game's village and in the "This season" strip on the home page.
*
* The stops are a pace guide (docs/LORD-PLAN.md, section 7: a steady player reaches the dragon in week 4 or 5). The dragon
* can be faced any day once a hero is ready; dragon week is the last chance before everyone starts again.
*/
/** The last week of the season. Masters take the two weeks before it. */
var DRAGON_WEEK_FROM = 29;
var MASTERS_FROM = DRAGON_WEEK_FROM - 14;
var plural = (n) => `${n} ${n === 1 ? "day" : "days"}`;
function lordSeasonRoad(clock, hero) {
	const d = Math.max(1, Math.min(35, clock.day));
	const defs = [
		{
			id: "forest",
			name: "Forest",
			from: 1,
			to: MASTERS_FROM - 1,
			when: `Days 1–${MASTERS_FROM - 1}`,
			say: "Fight monsters, find gold",
			note: "Use your forest fights every day you can. Buy a better sword and armour, and beat your first masters."
		},
		{
			id: "masters",
			name: "Masters",
			from: MASTERS_FROM,
			to: DRAGON_WEEK_FROM - 1,
			when: `Days ${MASTERS_FROM}–${DRAGON_WEEK_FROM - 1}`,
			say: "Beat your masters to level 12",
			note: `Each master you beat takes you up a level. Reach level 12 and the way to the Red Dragon opens. Ready sooner? Go sooner!`
		},
		{
			id: "dragon",
			name: "Dragon week",
			from: DRAGON_WEEK_FROM,
			to: 35,
			when: `Days ${DRAGON_WEEK_FROM}–35`,
			say: "Last chance to beat the Red Dragon",
			note: "The last week of the season. Face the Red Dragon once a day. Beat it to win a star and a place in the Hall of Heroes."
		},
		{
			id: "new",
			name: "New season",
			from: 36,
			to: 36,
			when: "Day 1 again",
			say: "Fresh start · stars stay",
			note: "Every hero starts again at level 1 and can pick a new class. Your stars, achievements and the Hall of Heroes stay forever."
		}
	];
	const nowIndex = d >= DRAGON_WEEK_FROM ? 2 : d >= MASTERS_FROM ? 1 : 0;
	const stages = defs.map((s, i) => ({
		...s,
		state: i < nowIndex ? "done" : i === nowIndex ? "now" : "next"
	}));
	const left = 35 - d + 1;
	const toDragonWeek = DRAGON_WEEK_FROM - d;
	let headline;
	if (d === 35) headline = {
		before: "",
		strong: "Last day of the season!",
		after: " Tomorrow every hero starts again. Your stars stay forever."
	};
	else if (d >= DRAGON_WEEK_FROM) headline = {
		before: "",
		strong: "Dragon week!",
		after: ` ${plural(left)} left to beat the Red Dragon this season.`
	};
	else headline = {
		before: "",
		strong: plural(toDragonWeek),
		after: ` until dragon week. ${plural(left)} left in this season.`
	};
	let mine = "";
	if (hero) {
		const masters = 12 - hero.level;
		if (hero.ready) mine = "You are ready: the Red Dragon is waiting. One try a day.";
		else if (masters <= 0) mine = `You are level 12! Win in the forest to get ready for the Red Dragon.`;
		else mine = `You are level ${hero.level}: ${masters === 1 ? "1 more master" : `${masters} more masters`} to the dragon.`;
	}
	const stageFrom = [
		1,
		MASTERS_FROM,
		DRAGON_WEEK_FROM,
		36
	];
	const span = stageFrom[nowIndex + 1] - stageFrom[nowIndex];
	const fill = Math.max(0, Math.min(nowIndex === 2 ? .97 : 1, (nowIndex + (d - stageFrom[nowIndex]) / span) / 3));
	const next = stages[nowIndex + 1];
	const label = `Season ${clock.number}, day ${d} of 35. Now: ${stages[nowIndex].name}. Next: ${next.name} in ${plural(next.from - d)}.`;
	return {
		stages,
		headline,
		mine,
		fill,
		label
	};
}
/** What a new season keeps and what starts again (newHero in engine.ts and the reset in server.ts). Shown before and after. */
var SEASON_KEEPS = [
	{
		emoji: "⭐",
		text: "Your dragon stars"
	},
	{
		emoji: "🏆",
		text: "Your achievements"
	},
	{
		emoji: "🗡️",
		text: "Your trophies: the Slayer’s Sword, Dragon Head and Crown"
	},
	{
		emoji: "👑",
		text: "Your titles"
	},
	{
		emoji: "🏛️",
		text: "The Hall of Heroes, for ever"
	},
	{
		emoji: "🎨",
		text: "Your hero’s look"
	}
];
var SEASON_RESETS = [
	{
		emoji: "1️⃣",
		text: "Your level and experience (back to level 1)"
	},
	{
		emoji: "🪙",
		text: "Your gold and the bank"
	},
	{
		emoji: "💎",
		text: "Your gems"
	},
	{
		emoji: "⚔️",
		text: "Your sword and armour"
	},
	{
		emoji: "🧙",
		text: "Your hero class: pick a new one if you like"
	}
];
/**
* A banner for the end and start of a season, or null on other days:
* - the last three days: "Season 1 ends in 3 days!", "… ends tomorrow night!", "Last day of Season 1!";
* - days 1 to 3 of season 2 and later: "Season 2 has begun!".
*/
function seasonBanner(clock) {
	if (clock.number <= 0 || clock.day <= 0) return null;
	const left = 35 - clock.day;
	if (left < 3) return {
		kind: "last",
		title: left === 0 ? `Last day of Season ${clock.number}! It ends tonight.` : left === 1 ? `Season ${clock.number} ends tomorrow night!` : `Season ${clock.number} ends in ${left + 1} days!`,
		text: "Last chance to slay the Red Dragon. Then every hero starts again at level 1, but your stars, trophies, achievements and the Hall of Heroes stay forever."
	};
	if (clock.number >= 2 && clock.day <= 3) return {
		kind: "new",
		title: `Season ${clock.number} has begun!`,
		text: `Every hero starts again at level 1. Five new Dragon Head places are waiting for the first five to slay the dragon in Season ${clock.number}.`
	};
	return null;
}
//#endregion
export { seasonBanner as i, SEASON_RESETS as n, lordSeasonRoad as r, SEASON_KEEPS as t };
