import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region src/games/tinytown/teacherData.ts
/**
* Tiny Town's teacher settings, read and saved through the shared class-settings plumbing: the on/off switch and the maths
* switch. `teacher_set_tinytown` (the migration) leaves out any argument given as null.
*/
async function fetchTinyTownSettings(classId) {
	const row = await readSettings(["tinytown_enabled", "tinytown_maths"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Tiny Town settings.");
	const maths = [
		"off",
		"choose",
		"on"
	].find((m) => m === row.tinytown_maths) ?? "on";
	return {
		enabled: row.tinytown_enabled === true,
		maths
	};
}
var fetchTinyTownEnabled = async (classId) => (await fetchTinyTownSettings(classId)).enabled;
async function saveTinyTownSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_tinytown", {
		enabled: change.enabled ?? null,
		maths: change.maths ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
//#endregion
export { fetchTinyTownSettings as n, saveTinyTownSetting as r, fetchTinyTownEnabled as t };
