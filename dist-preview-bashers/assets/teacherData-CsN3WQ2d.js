import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region src/games/thrill/teacherData.ts
/**
* Thrill Park's teacher settings, read and saved through the shared class-settings plumbing: the on/off switch and the maths
* switch. `teacher_set_thrill` (the migration) leaves out any argument given as null.
*/
async function fetchThrillSettings(classId) {
	const row = await readSettings(["thrill_enabled", "thrill_maths"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Thrill Park settings.");
	const maths = [
		"off",
		"choose",
		"on"
	].find((m) => m === row.thrill_maths) ?? "on";
	return {
		enabled: row.thrill_enabled === true,
		maths
	};
}
var fetchThrillEnabled = async (classId) => (await fetchThrillSettings(classId)).enabled;
async function saveThrillSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_thrill", {
		enabled: change.enabled ?? null,
		maths: change.maths ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
//#endregion
export { fetchThrillSettings as n, saveThrillSetting as r, fetchThrillEnabled as t };
