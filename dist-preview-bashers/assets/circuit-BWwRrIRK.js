import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as parseMathsSwitch } from "./mathsSwitch-5gxr6yXn.js";
//#region src/data/circuit.ts
/** Circuit Racer's teacher switches (docs/CIRCUIT-PLAN.md): on/off and the maths, read through the class settings. */
async function fetchCircuitEnabled(classId) {
	const row = await readSettings(["circuit_enabled"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Circuit Racer setting.");
	return row.circuit_enabled === true;
}
async function saveCircuitEnabled(enabled, classId) {
	const { error } = await supabase.rpc("teacher_set_circuit", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The class's Circuit Racer maths ('off' | 'choose' | 'on'). A teacher reading a class is told when it fails. */
async function fetchCircuitMaths(classId) {
	const row = await readSettings(["circuit_maths"], classId);
	if (!row && classId) throw new FriendlyError("We couldn’t load this setting.");
	return parseMathsSwitch(row?.circuit_maths);
}
async function saveCircuitMaths(mode, classId) {
	const { error } = await supabase.rpc("teacher_set_circuit_maths", {
		mode,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** Starts a pupil's Circuit Racer again: roads, racer and Volt's tips (teacher_reset_circuit). Points and achievements stay. */
async function resetCircuitStudent(student) {
	const { error } = await supabase.rpc("teacher_reset_circuit", { student });
	if (error) throw new FriendlyError("We couldn’t start them again. Please try again.");
}
//#endregion
export { saveCircuitMaths as a, saveCircuitEnabled as i, fetchCircuitMaths as n, resetCircuitStudent as r, fetchCircuitEnabled as t };
