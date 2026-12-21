//#region shared/kit/dayArc.ts
/**
* Game kit: the day arc of a junior game (docs/plans/GAME-KIT-PLAN.md). A row of items (stones, pads, flowers): one changes
* on each NZ day a child finishes the challenge, bronze for the first time along the row, then silver, then gold, then a
* golden reward and a new friend. Days are counted, not dates, so a missed day loses nothing. The calendar is for rewards
* and looks only, never for how much help a child gets (LEARNING-DESIGN rule 5).
*
* Games wrap these in their own words (`streamAfter`, `lastStoneDay`) and pass the row's length, what an item is before it
* has changed, and the friends.
*/
var DAY_METALS = [
	"bronze",
	"silver",
	"gold"
];
/** Finished days to a golden reward: once along the row for each metal. */
var daysPerReward = (items) => items * DAY_METALS.length;
/** NZ calendar day ('2026-11-04') of a moment, by the server clock. The same as Lord's `nzDate`. */
var nzDate = (now) => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Pacific/Auckland",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(now);
var wholeCount = (n) => {
	if (!Number.isInteger(n) || n < 0) throw new RangeError(`Bad day count ${n}`);
	return n;
};
/** Everything about the arc, from the count of finished days alone. */
function arcAfter(daysDone, shape) {
	const perReward = daysPerReward(shape.items);
	const rewards = Math.floor(wholeCount(daysDone) / perReward);
	const day = daysDone % perReward;
	const round = Math.floor(day / shape.items);
	const metals = [shape.base, ...DAY_METALS];
	return {
		rewards,
		friend: shape.friends[rewards % shape.friends.length],
		day,
		row: Array.from({ length: shape.items }, (_, i) => metals[round + (i < day % shape.items ? 1 : 0)]),
		today: DAY_METALS[round]
	};
}
//#endregion
export { daysPerReward as n, nzDate as r, arcAfter as t };
