import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region src/games/falcon/teacherData.ts
/**
* Falcon Flight's teacher settings, read and saved through the shared class-settings plumbing: the on/off switch, the maths
* switch and "gentle for all". The pupils' server is in ./live.ts. `teacher_set_falcon` (the migration) leaves out any argument
* given as null.
*/
async function fetchFalconSettings(classId) {
	const row = await readSettings([
		"falcon_enabled",
		"falcon_maths",
		"falcon_gentle"
	], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Falcon Flight settings.");
	const maths = [
		"off",
		"choose",
		"on"
	].find((m) => m === row.falcon_maths) ?? "on";
	return {
		enabled: row.falcon_enabled === true,
		maths,
		gentle: row.falcon_gentle === true
	};
}
var fetchFalconEnabled = async (classId) => (await fetchFalconSettings(classId)).enabled;
/** Saves one setting (teacher_set_falcon leaves out the others). */
async function saveFalconSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_falcon", {
		enabled: change.enabled ?? null,
		maths: change.maths ?? null,
		gentle: change.gentle ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
//#endregion
export { fetchFalconSettings as n, saveFalconSetting as r, fetchFalconEnabled as t };
