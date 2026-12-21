import { t as supabase } from "./supabase-DvvZNEBB.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import "./earnedPictures-C7kiZu_8.js";
//#region src/data/trophies.ts
/** My own trophy cabinet. */
async function fetchMyTrophies() {
	const { data, error } = await supabase.rpc("my_trophies");
	if (error || !data) throw new FriendlyError("We couldn't load your trophies. Please try again.");
	const mine = data;
	return {
		...mine,
		favourites: mine.favourites ?? []
	};
}
//#endregion
export { fetchMyTrophies as t };
