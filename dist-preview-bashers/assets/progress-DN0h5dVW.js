import { t as supabase } from "./supabase-DvvZNEBB.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region src/data/progress.ts
/**
* Points, levels, badges, achievements and leaderboards.
*
* All of it is worked out in the database when games are saved. The page only reads it,
* through read-only database functions; nothing here can change a score.
*/
async function fetchMyProgress() {
	const { data, error } = await supabase.rpc("my_progress");
	if (error || !data) throw new FriendlyError("We couldn’t load your points.");
	return data;
}
//#endregion
export { fetchMyProgress as t };
