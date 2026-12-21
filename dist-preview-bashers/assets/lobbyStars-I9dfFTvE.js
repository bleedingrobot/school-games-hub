import { t as supabase } from "./supabase-DvvZNEBB.js";
//#region src/data/lobbyStars.ts
/**
* Stars (docs/plans/play-anyone/PLAN.md, section F, stage 8): star or unstar a kid, or a clan from a clan list. Private and
* one-sided: the server keeps it for me only and tells nobody. Each gives null when it worked, or the words for why not.
*/
var TRY_AGAIN = "That didn’t work. Try again in a moment.";
async function ask(fn, args) {
	try {
		const { data, error } = await supabase.rpc(fn, args);
		if (error || !data || typeof data !== "object") return TRY_AGAIN;
		const r = data;
		return r.ok === true ? null : typeof r.message === "string" ? r.message : TRY_AGAIN;
	} catch {
		return TRY_AGAIN;
	}
}
/** Star a kid by their id (Lobby, Archery, Dragon Maths). */
var starPlayer = (p, on) => ask("lobby_star", {
	other: p.id,
	starred: on
});
/** Star a clan by its public id (Clan duels, Village Raids). */
var starClan = (p, on) => ask("lobby_star_clan", {
	clan: p.id,
	starred: on
});
//#endregion
export { starPlayer as n, starClan as t };
