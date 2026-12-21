import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
//#region src/data/archerySwitch.ts
/** Archery Challenge's teacher switches, apart from the rest of src/data/archery.ts so the games list doesn't bring the archery
* rules onto the home page (dashboard plan D7). */
/** Is Archery Challenge switched on for this pupil's class (or, for a teacher, the class picked)? */
async function fetchArcheryEnabled(classId) {
	const row = await readSettings(["archery_enabled"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Archery Challenge setting.");
	return row.archery_enabled === true;
}
async function saveArcheryEnabled(enabled, classId) {
	const { error } = await supabase.rpc("teacher_set_archery", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** Are classmate fights switched on for this class (Stage 7)? On unless a teacher switched them off. */
async function fetchArcheryDuels(classId) {
	const row = await readSettings(["archery_duels"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Archery Challenge setting.");
	return row.archery_duels !== false;
}
async function saveArcheryDuels(enabled, classId) {
	const { error } = await supabase.rpc("teacher_set_archery_duels", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
//#endregion
//#region src/games/archery/teacher.ts
/**
* Archery Challenge on the teacher's Games table (docs/ARCHERY-PLAN.md, section 7, Stage 7), for the header's class: the on/off
* switch in the On column, and whether classmate fights are on as its one-line summary (docs/TEACHER-VIEW-PLAN.md, 4.5). Its
* maths is the speed rounds, which are always there, so it has no maths switch. The server checks both switches on every
* request.
*/
function useArcheryClassSwitch(classId) {
	return useSetting(() => fetchArcheryEnabled(classId), [classId]);
}
function useArcheryDuels(classId) {
	return useSetting(() => fetchArcheryDuels(classId), [classId]);
}
/** The Maths column: "Classmate fights on" or "off". Null while loading. */
function useArcherySummary(classId) {
	const duels = useArcheryDuels(classId);
	if (duels.failed) return "Couldn’t load";
	if (duels.value === null) return null;
	return `Classmate fights ${duels.value ? "on" : "off"}`;
}
/** Behind the switch's "?". The points are in its Settings, which load only when opened (they need the speed-round rules). */
var ARCHERY_ABOUT = "Two archers on hills take turns aiming (angle and power, with wind) and shooting over-the-top arrows. Coins come only from maths (a 3-question loot chest after every fight, quick restocks between rounds, and speed rounds), which follows each student’s maths focus, and buy arrows, shields and bows in the Armory. There’s no aiming help: students try and adjust. A New Season starts everyone again with 100 coins and no gear. Off hides it from students.";
//#endregion
export { saveArcheryDuels as a, useArcherySummary as i, useArcheryClassSwitch as n, saveArcheryEnabled as o, useArcheryDuels as r, ARCHERY_ABOUT as t };
