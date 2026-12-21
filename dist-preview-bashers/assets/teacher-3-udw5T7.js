import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { a as fetchTraderSettings, c as saveTraderForgeTyping, i as fetchTraderForgeTyping, l as saveTraderSettings, r as fetchTraderForge, s as saveTraderForge } from "./trader-Buq9g9Ob.js";
//#region src/games/trader/teacher.ts
/**
* Star Trader on the teacher's Games table (docs/TEACHER-VIEW-PLAN.md, section 4.5), for the header's class: the on/off switch in
* the On column, the 3-way maths switch in the Maths column, and jumps a day and the bank in its Settings. All four are saved
* together by one call (`teacher_set_trader`), so each change reads the class's others first. The server checks every setting
* on every request.
*/
async function change(classId, patch) {
	const now = await fetchTraderSettings(classId);
	await saveTraderSettings({
		...now,
		...patch
	}, classId);
}
function useTraderClassSettings(classId) {
	return useSetting(() => fetchTraderSettings(classId), [classId]);
}
function useTraderClassSwitch(classId) {
	return useSetting(async () => (await fetchTraderSettings(classId)).enabled, [classId]);
}
function useTraderClassMaths(classId) {
	return useSetting(async () => (await fetchTraderSettings(classId)).maths, [classId]);
}
function useTraderForgeTyping(classId) {
	return useSetting(() => fetchTraderForgeTyping(classId), [classId]);
}
function useTraderForge(classId) {
	return useSetting(() => fetchTraderForge(classId), [classId]);
}
var saveForge = (on, classId) => saveTraderForge(on, classId);
var saveForgeTyping = (on, classId) => saveTraderForgeTyping(on, classId);
var FORGE_TYPING_ABOUT = "On: pupils can type their own names for their sun, planets and system (letters only, up to 14, rude words refused). Classmates can see them. Off: names come from word lists; names already typed are kept.";
var saveTraderEnabled = (enabled, classId) => change(classId, { enabled });
var saveTraderMaths = (maths, classId) => change(classId, { maths });
var saveTraderJumps = (jumps, classId) => change(classId, { jumps });
var saveTraderLoans = (loans, classId) => change(classId, { loans });
var TRADER_ABOUT = "A trading game: students fly a small ship between planets, buy cargo cheap and sell it dear, upgrade their ship, deal with pirates and save up to buy a moon. They type the coordinates of the planet they want to visit. Nobody is ranked. Off hides it from students.";
var TRADER_MATHS_ABOUT = "Maths checks on trades, laser charges before and during pirate fights, the answer gates in space junk runs and the chase boost, from each student’s maths focus. With maths off, lasers are always fully charged and junk runs have no answer gates. “Students choose” counts as on for now (students get their own switch in a later update).";
//#endregion
export { saveForgeTyping as a, saveTraderLoans as c, useTraderClassSettings as d, useTraderClassSwitch as f, saveForge as i, saveTraderMaths as l, useTraderForgeTyping as m, TRADER_ABOUT as n, saveTraderEnabled as o, useTraderForge as p, TRADER_MATHS_ABOUT as r, saveTraderJumps as s, FORGE_TYPING_ABOUT as t, useTraderClassMaths as u };
