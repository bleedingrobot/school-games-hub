import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { n as callGameFunction } from "./gameFunction-CDIvCaCG.js";
//#region src/games/diamond/backend.ts
/** The game requests sent through `send`; the Hall is read separately. */
function fromServer(send, hall) {
	async function ask(body, pick) {
		try {
			const r = await send(body);
			if (r.status === 200) return {
				ok: true,
				value: pick(r.body)
			};
			return {
				ok: false,
				message: typeof r.body.error === "string" ? r.body.error : "Something went wrong. Try again in a moment.",
				...typeof r.body.code === "string" ? { code: r.body.code } : {}
			};
		} catch (e) {
			return {
				ok: false,
				message: e instanceof Error && e.message ? e.message : "The mine couldn’t be reached. Check the internet and try again."
			};
		}
	}
	return {
		load: () => ask({ action: "load" }, (b) => b),
		levelStart: (level, boosts) => ask({
			action: "levelStart",
			level,
			boosts
		}, (b) => b),
		answer: (seed, slot, value, ms) => ask({
			action: "answer",
			seed,
			slot,
			value,
			ms
		}, (b) => b),
		levelEnd: (seed, drops, finish) => ask({
			action: "levelEnd",
			seed,
			drops,
			finish
		}, (b) => b),
		buy: (id) => ask({
			action: "buy",
			id
		}, (b) => b.player),
		wear: (slot, id) => ask({
			action: "wear",
			slot,
			id
		}, (b) => b.player),
		fitQuestion: (bone) => ask({
			action: "fit",
			bone
		}, (b) => b.question),
		fitAnswer: (bone, value) => ask({
			action: "fit",
			bone,
			value
		}, (b) => b),
		swapBone: (bone) => ask({
			action: "swap",
			bone
		}, (b) => b),
		craft: (piece) => ask({
			action: "craft",
			piece
		}, (b) => b.player),
		polishStart: (piece) => ask({
			action: "polish",
			piece
		}, (b) => b),
		polishAnswer: (piece, slot, value, ms) => ask({
			action: "polish",
			piece,
			slot,
			value,
			ms
		}, (b) => b),
		wearJewel: (piece) => ask({
			action: "wearJewel",
			piece
		}, (b) => b.player),
		noteSeen: () => ask({ action: "noteSeen" }, (b) => b.player),
		hatch: (kind) => ask({
			action: "hatch",
			kind
		}, (b) => b.player),
		pickPet: (kind) => ask({
			action: "pickPet",
			kind
		}, (b) => b.player),
		treat: () => ask({ action: "treat" }, (b) => b),
		hall
	};
}
//#endregion
//#region src/data/diamond.ts
/**
* Diamond Drop's talking to the server (docs/DIAMOND-PLAN.md, section 5). The `diamond` server function keeps the
* pupil's progress and replays every level; the Hall and the teacher's lines are read straight from the database.
* The preview uses the browser-only trial instead (src/games/diamond/trialBackend.ts).
*/
/** The real school server. */
var liveDiamond = fromServer(async (body) => {
	const reply = await callGameFunction("diamond", body);
	if (reply === "signed-out") return {
		status: 401,
		body: { error: "Please sign in again." }
	};
	if (reply === "unreachable") throw new Error("The mine couldn’t be reached. Check the internet and try again.");
	return reply;
}, async () => {
	const { data, error } = await supabase.rpc("diamond_hall");
	if (error) return {
		ok: false,
		message: "The Hall couldn’t be loaded just now."
	};
	return {
		ok: true,
		value: data ?? []
	};
});
async function fetchDiamondEnabled(classId) {
	const row = await readSettings(["diamond_enabled"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Diamond Drop setting.");
	return row.diamond_enabled === true;
}
async function saveDiamondEnabled(enabled, classId) {
	const { error } = await supabase.rpc("teacher_set_diamond", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchDiamondClass(classId) {
	const { data, error } = await supabase.rpc("teacher_diamond_class", { target_class: classId });
	if (error || !data) throw new FriendlyError("We couldn’t load Diamond Drop for this class.");
	return data;
}
/** One student's line, or null if they haven't played. */
async function fetchDiamondStudent(student) {
	const { data, error } = await supabase.rpc("teacher_diamond_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Diamond Drop for this student.");
	return data ?? null;
}
/** Starts one student again from level 1 (their upgrades, achievements and the Hall stay). */
async function restartDiamondStudent(student) {
	const { error } = await supabase.rpc("teacher_diamond_restart", { student });
	if (error) throw new FriendlyError("We couldn’t start them again.");
}
//#endregion
export { restartDiamondStudent as a, liveDiamond as i, fetchDiamondEnabled as n, saveDiamondEnabled as o, fetchDiamondStudent as r, fetchDiamondClass as t };
