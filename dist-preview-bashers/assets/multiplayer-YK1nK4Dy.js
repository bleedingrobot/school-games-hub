import { t as supabase } from "./supabase-DvvZNEBB.js";
import "./classSettings-BdKcg3Cg.js";
import "./profile-Cd519782.js";
//#region src/data/multiplayer.ts
/** How far the server's clock is ahead of this device's, in milliseconds. */
async function fetchClockOffset() {
	const sent = Date.now();
	const { data, error } = await supabase.rpc("server_time");
	const received = Date.now();
	if (error || typeof data !== "string") return 0;
	return Date.parse(data) - (sent + received) / 2;
}
//#endregion
export { fetchClockOffset as t };
