import { i as SUPABASE_URL, r as SUPABASE_PUBLISHABLE_KEY, t as supabase } from "./supabase-DvvZNEBB.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region src/data/botGames.ts
/** The sign-in token, kept handy so a game can still be saved while the page is closing. */
var latestToken = null;
async function refreshSaveToken() {
	const { data } = await supabase.auth.getSession();
	latestToken = data.session?.access_token ?? null;
}
function send(report, token, keepalive) {
	return fetch(`${SUPABASE_URL}/functions/v1/save-bot-game`, {
		method: "POST",
		keepalive,
		headers: {
			Authorization: `Bearer ${token}`,
			apikey: SUPABASE_PUBLISHABLE_KEY,
			"Content-Type": "application/json"
		},
		body: JSON.stringify(report)
	});
}
/** How long to wait before trying a save again after the network or the server hiccups. */
var RETRY_AFTER_MS = 1e3;
/**
* Sends a finished game to the server, which checks it and saves it. After a Wi-Fi blip or
* a server hiccup it tries once more. That's safe: the server spots a game it has already
* saved and doesn't save or score it twice.
*/
async function saveBotGame(report) {
	await saveReport(report);
}
/** Saves a finished Wormholes & Black Holes game. Says whether it earned points. */
async function saveSpaceGame(report) {
	return await saveReport(report);
}
/** Saves a finished 101 game. Says whether it earned points. */
async function save101Game(report) {
	return await saveReport(report);
}
/** Saves a finished Power Clash match. Says whether it earned points. */
async function savePowerClashGame(report) {
	return await saveReport(report);
}
async function saveReport(report) {
	await refreshSaveToken();
	const token = latestToken;
	if (!token) throw new FriendlyError("Please sign in again to save your games.");
	const attempt = () => send(report, token, false).catch(() => "offline");
	let response = await attempt();
	if (response === "offline" || response.status >= 502) {
		await new Promise((resolve) => setTimeout(resolve, RETRY_AFTER_MS));
		response = await attempt();
	}
	if (response === "offline") throw new FriendlyError("We couldn't reach the server to save this game.");
	const body = await response.json().catch(() => null);
	if (response.ok) return body ?? {};
	throw new FriendlyError(body?.error ?? "We couldn't save this game.");
}
/** Records a game the student walked away from. Works even while the page is closing. */
function saveAbandonedGame(report) {
	if (!latestToken) return;
	send(report, latestToken, true).catch(() => {});
}
/** How long to wait for a seed before playing a practice game instead. */
var SEED_WAIT_MS = 5e3;
/**
* Asks the server for a stamped seed for a Wormholes & Black Holes or 101 game. Null if it
* can't be had (no Wi-Fi, signed out, server trouble): the game is then a practice game.
*/
async function fetchSeed(game, maths = false) {
	try {
		await refreshSaveToken();
		const token = latestToken;
		if (!token) return null;
		const timeout = new Promise((resolve) => setTimeout(() => resolve(null), SEED_WAIT_MS));
		const response = await Promise.race([send({
			game,
			start: true,
			...maths ? { maths: true } : {}
		}, token, false), timeout]);
		if (!response?.ok) return null;
		const body = await response.json();
		return typeof body.seed === "string" && typeof body.stamp === "string" ? {
			seed: body.seed,
			stamp: body.stamp
		} : null;
	} catch {
		return null;
	}
}
/** `maths`: the game will have Mission Control maths, which the server refuses while the teacher has it off. */
var fetchSpaceSeed = (maths = false) => fetchSeed("space", maths);
var fetch101Seed = () => fetchSeed("101");
var fetchPowerClashSeed = () => fetchSeed("power-clash");
//#endregion
export { save101Game as a, savePowerClashGame as c, refreshSaveToken as i, saveSpaceGame as l, fetchPowerClashSeed as n, saveAbandonedGame as o, fetchSpaceSeed as r, saveBotGame as s, fetch101Seed as t };
