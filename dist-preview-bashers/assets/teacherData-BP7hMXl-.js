import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region src/games/deepglow/teacherData.ts
/**
* Deepglow's teacher settings, read and saved through the shared class-settings plumbing: the on/off switch, the maths
* switch and "gentle for all". The pupils' server is in ./backend.ts. `teacher_set_deepglow` (the migration) leaves out any argument
* given as null.
*/
async function fetchDeepglowSettings(classId) {
	const row = await readSettings([
		"deepglow_enabled",
		"deepglow_maths",
		"deepglow_gentle"
	], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Deepglow settings.");
	const maths = [
		"off",
		"choose",
		"on"
	].find((m) => m === row.deepglow_maths) ?? "on";
	return {
		enabled: row.deepglow_enabled === true,
		maths,
		gentle: row.deepglow_gentle === true
	};
}
var fetchDeepglowEnabled = async (classId) => (await fetchDeepglowSettings(classId)).enabled;
/** Saves one setting (teacher_set_deepglow leaves out the others). */
async function saveDeepglowSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_deepglow", {
		enabled: change.enabled ?? null,
		maths: change.maths ?? null,
		gentle: change.gentle ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
//#endregion
export { fetchDeepglowSettings as n, saveDeepglowSetting as r, fetchDeepglowEnabled as t };
