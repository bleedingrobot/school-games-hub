//#region shared/botGame.ts
var BOT_LEVEL_IDS = [
	"very-easy",
	"easy",
	"medium"
];
/** No real game is anywhere near this long; it stops junk being sent to the server. */
var MAX_PLIES = 1e3;
//#endregion
export { MAX_PLIES as n, BOT_LEVEL_IDS as t };
