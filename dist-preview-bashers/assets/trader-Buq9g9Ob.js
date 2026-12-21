import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { n as callGameFunction } from "./gameFunction-CDIvCaCG.js";
//#region src/data/trader.ts
/**
* Star Trader's talking to the server (docs/TRADER-PLAN.md, section 10).
*
* The `trader` server function keeps each pupil's game and works out every move itself; the browser asks and shows what
* comes back. Every request carries the game version it was made from and a request id: one sent twice counts once (so a
* flaky connection can safely try again), and one made from an old version (another tab or device moved the game on) is
* refused with a hint to reload. The same requests work with the browser-only trial server for the preview.
*/
/** The real school server. */
var serverTransport = async (body, options) => {
	try {
		const reply = await callGameFunction("trader", body, { keepalive: options?.keepalive === true });
		return typeof reply === "string" ? null : reply;
	} catch {
		return null;
	}
};
var newRequestId = () => typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
function traderApi(send) {
	async function call(body, options) {
		const res = await send(body, options) ?? await send(body, options);
		if (!res) return {
			ok: false,
			kind: "offline",
			message: "We couldn't reach the school server. Check your Wi-Fi and try again."
		};
		const message = typeof res.body.error === "string" ? res.body.error : "Something went wrong. Please try again.";
		if (res.status === 200) return {
			ok: true,
			value: res.body
		};
		if (res.status === 401) return {
			ok: false,
			kind: "signin",
			message
		};
		if (res.status === 403) return {
			ok: false,
			kind: "off",
			message
		};
		if (res.status === 409) return {
			ok: false,
			kind: "stale",
			message
		};
		if (res.status === 400) return {
			ok: false,
			kind: "refused",
			message,
			game: res.body.game,
			version: res.body.version
		};
		return {
			ok: false,
			kind: "busy",
			message
		};
	}
	return {
		load: () => call({ action: "load" }),
		act: (version, actions, options) => call({
			action: "act",
			requestId: newRequestId(),
			version,
			actions
		}, options),
		fight: (version, move, ask, extra) => call({
			action: "fight",
			requestId: newRequestId(),
			version,
			move,
			...ask ? { ask } : {},
			...extra?.perfect ? { perfect: true } : {},
			...extra?.report ? { report: extra.report } : {}
		}),
		junk: (version, ask, run) => call({
			action: "junk",
			requestId: newRequestId(),
			version,
			...ask ? { ask } : {},
			...run ? run.kind === "gate" ? { run: "gate" } : {
				run: "finish",
				bumps: run.bumps,
				crates: run.crates
			} : {}
		}),
		deal: (version, take) => call({
			action: "deal",
			requestId: newRequestId(),
			version,
			take
		}),
		chooseSeason: (choice, picture) => call({
			action: "load",
			seasonChoice: choice,
			...picture ? { picture } : {}
		}),
		gallery: () => call({ action: "gallery" }),
		gifts: () => call({ action: "gifts" }),
		sticker: (owner, sticker) => call({
			action: "sticker",
			owner,
			sticker
		}),
		savePicture: (webp) => call({
			action: "picture",
			picture: webp
		})
	};
}
async function fetchTraderSettings(classId) {
	const row = await readSettings([
		"trader_enabled",
		"trader_jumps",
		"trader_loans",
		"trader_maths"
	], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Star Trader settings.");
	return {
		enabled: row.trader_enabled === true,
		jumps: typeof row.trader_jumps === "number" ? row.trader_jumps : 10,
		loans: row.trader_loans !== false,
		maths: row.trader_maths === "off" || row.trader_maths === "on" ? row.trader_maths : "choose"
	};
}
async function saveTraderSettings(s, classId) {
	const { error } = await supabase.rpc("teacher_set_trader", {
		enabled: s.enabled,
		jumps: s.jumps,
		loans: s.loans,
		maths: s.maths,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** Teacher: put one pupil's ship back at the start. */
async function resetTraderShip(student) {
	const { error } = await supabase.rpc("teacher_reset_trader", { student });
	if (error) throw new FriendlyError("We couldn’t reset that ship.");
}
/** Teacher: is the Star Forge open for this class? */
async function fetchTraderForge(classId) {
	const row = await readSettings(["trader_forge"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Star Forge setting.");
	return row.trader_forge === true;
}
/** Teacher: open or close the Star Forge for a class (or the whole school's default). */
async function saveTraderForge(enabled, classId) {
	const { error } = await supabase.rpc("teacher_set_trader_forge", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** Teacher: can pupils type their own names in the Star Forge? (On unless switched off.) */
async function fetchTraderForgeTyping(classId) {
	const row = await readSettings(["trader_forge_typing"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Forge names setting.");
	return row.trader_forge_typing !== false;
}
/** Teacher: let pupils type Forge names, or use only the word lists, for a class (or the whole school's default). */
async function saveTraderForgeTyping(enabled, classId) {
	const { error } = await supabase.rpc("teacher_set_trader_forge_typing", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** Teacher: take away every name one pupil typed in the Star Forge (the word-list names stay). */
async function clearTraderForgeNames(student) {
	const { error } = await supabase.rpc("teacher_clear_trader_names", { target: student });
	if (error) throw new FriendlyError("We couldn’t clear those names.");
}
/** Teacher: the built systems of one class's pupils, for the projector tour (system names only, never pupils'). */
async function fetchClassSystems(classId) {
	const { data, error } = await supabase.rpc("teacher_trader_class_systems", { target_class: classId });
	if (error) throw new FriendlyError("We couldn’t load the class’s systems.");
	return Array.isArray(data) ? data : [];
}
//#endregion
export { fetchTraderSettings as a, saveTraderForgeTyping as c, traderApi as d, fetchTraderForgeTyping as i, saveTraderSettings as l, fetchClassSystems as n, resetTraderShip as o, fetchTraderForge as r, saveTraderForge as s, clearTraderForgeNames as t, serverTransport as u };
