import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region src/games/reel/teacherData.ts
/**
* Reel Bay's teacher settings, read and saved through the shared class-settings plumbing: the on/off switch, the maths
* switch and "gentle for all". The pupils' server is in ./backend.ts. `teacher_set_reel` (the migration) leaves out any argument
* given as null.
*/
async function fetchReelSettings(classId) {
	const row = await readSettings([
		"reel_enabled",
		"reel_maths",
		"reel_gentle"
	], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Reel Bay settings.");
	const maths = [
		"off",
		"choose",
		"on"
	].find((m) => m === row.reel_maths) ?? "on";
	return {
		enabled: row.reel_enabled === true,
		maths,
		gentle: row.reel_gentle === true
	};
}
var fetchReelEnabled = async (classId) => (await fetchReelSettings(classId)).enabled;
/** Saves one setting (teacher_set_reel leaves out the others). */
async function saveReelSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_reel", {
		enabled: change.enabled ?? null,
		maths: change.maths ?? null,
		gentle: change.gentle ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
//#endregion
export { fetchReelSettings as n, saveReelSetting as r, fetchReelEnabled as t };
