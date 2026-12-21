import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { n as ARM_GOAL, r as ARM_NAMES, t as ARMS } from "./stars-708Z1OY9.js";
//#region src/games/classlive/arms.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var ARM_COLOURS = {
	turn: "#7dd3fc",
	divide: "#c4b5fd",
	double: "#fcd34d",
	halve: "#f9a8d4",
	tens: "#86efac",
	near: "#fdba74",
	wild: "#e2e8f0"
};
/** A nudge for the pupil when nobody has found this kind yet. */
var ARM_HINTS = {
	turn: "Try turning the fact around.",
	divide: "Try a division fact that undoes it.",
	double: "Try doubling one of the numbers.",
	halve: "Try halving one of the numbers.",
	tens: "Try making one number ten times bigger (or smaller).",
	near: "Try one more group, or one less.",
	wild: "Find a new way to make the answer."
};
/**
* How to find facts for an arm that is lagging behind, using the known fact's own numbers. It shows the way, never a
* finished fact or its answer.
*/
function lagHint(arm, { x, y, p }) {
	switch (arm) {
		case "turn": return `Swap the two numbers round. Does the answer change?`;
		case "divide": return `Division undoes times. Start from ${p} and share it into ${x} or ${y} equal groups.`;
		case "double": return `Double one number and the answer doubles too. Try doubling the ${x} or the ${y}.`;
		case "halve": return `Halve one number and the answer halves too.${x % 2 && y % 2 ? " Half of an odd number ends in .5, and that is fine!" : ` Which of ${x} or ${y} splits in half?`}`;
		case "tens": return `Make ${x} or ${y} ten times bigger (or smaller). What happens to ${p}?`;
		case "near": return `${x} × ${y} is ${x} groups of ${y}. One more group adds ${y}; one less group takes ${y} away.`;
		case "wild": return `Can you make ${p} another way, with + or −, or with different numbers?`;
	}
}
/** Wait this long (ms) with the same arm lagging before its hint shows, so a hint never flickers in and out. */
var LAG_SHOW_MS = 12e3;
/** The lagging arm once it has lagged for LAG_SHOW_MS (the big screen and the pupils' screens both use it). */
function useHeldLag(arm) {
	const [shown, setShown] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (arm === null) {
			setShown(null);
			return;
		}
		if (shown === arm) return;
		const id = window.setTimeout(() => setShown(arm), LAG_SHOW_MS);
		return () => window.clearTimeout(id);
	}, [arm, shown]);
	return shown !== null && shown === arm ? shown : null;
}
//#endregion
//#region src/games/classlive/art/paint/back/gallery-800.webp
var gallery_800_default = new URL("gallery-800-BNI4VYHR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/back/gallery.webp
var gallery_default = new URL("gallery-CfZFF7JQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/back/jungle-awake-800.webp
var jungle_awake_800_default = new URL("jungle-awake-800-C04PyBER.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/back/jungle-awake.webp
var jungle_awake_default = new URL("jungle-awake-D53NlBJ5.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/back/jungle-temple-800.webp
var jungle_temple_800_default = new URL("jungle-temple-800-DQSUMRcP.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/back/jungle-temple.webp
var jungle_temple_default = new URL("jungle-temple-DSRaMcAW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/back/star-sky-800.webp
var star_sky_800_default = new URL("star-sky-800-CB9wF7bv.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/back/star-sky.webp
var star_sky_default = new URL("star-sky-DaksGt9y.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/back-beach-800.webp
var back_beach_800_default = new URL("back-beach-800-DIYD7bLz.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/back-beach.webp
var back_beach_default = new URL("back-beach-ncfJe0Tx.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/back-park-800.webp
var back_park_800_default = new URL("back-park-800-Bb_TYv2H.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/back-park.webp
var back_park_default = new URL("back-park-DscRR12Q.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/back-rooftops-800.webp
var back_rooftops_800_default = new URL("back-rooftops-800-DMJXquUz.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/back-rooftops.webp
var back_rooftops_default = new URL("back-rooftops-BBzPQAE4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/back-space-800.webp
var back_space_800_default$1 = new URL("back-space-800-Bm6MMo05.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/back-space.webp
var back_space_default$1 = new URL("back-space-DuD1nWrs.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-beach-800.webp
var map_beach_800_default = new URL("map-beach-800-D7uuY66i.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-beach-wide-800.webp
var map_beach_wide_800_default = new URL("map-beach-wide-800-k-dM4WoP.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-beach-wide.webp
var map_beach_wide_default = new URL("map-beach-wide-CoZmL_Pk.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-beach.webp
var map_beach_default = new URL("map-beach-DHAqapxR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-park-800.webp
var map_park_800_default = new URL("map-park-800-B2uQSom7.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-park-wide-800.webp
var map_park_wide_800_default = new URL("map-park-wide-800-B1lXM8i5.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-park-wide.webp
var map_park_wide_default = new URL("map-park-wide-Box6738x.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-park.webp
var map_park_default = new URL("map-park-Byon6F6w.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-rooftops-800.webp
var map_rooftops_800_default = new URL("map-rooftops-800-CMOssfbn.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-rooftops-wide-800.webp
var map_rooftops_wide_800_default = new URL("map-rooftops-wide-800-Dykty3p6.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-rooftops-wide.webp
var map_rooftops_wide_default = new URL("map-rooftops-wide-TkbD1OO-.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-rooftops.webp
var map_rooftops_default = new URL("map-rooftops-DSezVD8Y.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-space-800.webp
var map_space_800_default$1 = "data:image/webp;base64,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";
//#endregion
//#region src/games/classlive/art/paint/clash/map-space-wide-800.webp
var map_space_wide_800_default$1 = "data:image/webp;base64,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";
//#endregion
//#region src/games/classlive/art/paint/clash/map-space-wide.webp
var map_space_wide_default$1 = new URL("map-space-wide-BYgmJ8NO.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/map-space.webp
var map_space_default$1 = new URL("map-space-DFxeHjX0.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/win-800.webp
var win_800_default = new URL("win-800-CyNO5MiY.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash/win.webp
var win_default = new URL("win-BbxaKU9i.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/fountain-beach.webp
var fountain_beach_default = new URL("fountain-beach-D64Af_HU.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/fountain-park.webp
var fountain_park_default = new URL("fountain-park-BY7QqkPi.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/fountain-rooftops.webp
var fountain_rooftops_default = new URL("fountain-rooftops-DBjZPaJc.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/fountain-space.webp
var fountain_space_default = new URL("fountain-space-CzQPdPS9.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/golden.webp
var golden_default = new URL("golden-fBoAzMTk.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/goo-beach.webp
var goo_beach_default = new URL("goo-beach-DMUXjgkP.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/goo-park.webp
var goo_park_default = new URL("goo-park-RSLfFxya.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/goo-rooftops.webp
var goo_rooftops_default = new URL("goo-rooftops-B41vdfLG.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/goo-space.webp
var goo_space_default = new URL("goo-space-DaRJWQP5.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/portal.webp
var portal_default = new URL("portal-Dx7VXyfn.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/power-brush.webp
var power_brush_default = new URL("power-brush-HhOSh0Ge.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/power-cross.webp
var power_cross_default = new URL("power-cross-e4EHHcxG.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/power-mega.webp
var power_mega_default = new URL("power-mega-Dg-CYNuB.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/power-speed.webp
var power_speed_default$4 = new URL("power-speed-z5GM9ly0.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/roller-beach.webp
var roller_beach_default = new URL("roller-beach-2uzSvX3o.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/roller-park.webp
var roller_park_default = new URL("roller-park-C4Mhw7C_.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/roller-rooftops.webp
var roller_rooftops_default = new URL("roller-rooftops-c2fOIh6I.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/roller-space.webp
var roller_space_default = new URL("roller-space-FR7rFpTW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/slip-beach.webp
var slip_beach_default = new URL("slip-beach-xR_RLkeM.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/slip-park.webp
var slip_park_default = new URL("slip-park-CNqyvHmy.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/slip-rooftops.webp
var slip_rooftops_default = new URL("slip-rooftops-CXwcmsBO.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/slip-space.webp
var slip_space_default = new URL("slip-space-DxAJSrZ2.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/team-blue.webp
var team_blue_default = new URL("team-blue-4CRJiDF_.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/team-green.webp
var team_green_default = new URL("team-green-CnkAShrs.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/team-red.webp
var team_red_default = new URL("team-red-y5HW-BHy.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/clash-fx/team-yellow.webp
var team_yellow_default = new URL("team-yellow-DxcQzEP4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/back-castle-800.webp
var back_castle_800_default$1 = new URL("back-castle-800-DMD93lhu.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/back-castle.webp
var back_castle_default$1 = new URL("back-castle-D_WqPAhn.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/back-jungle-800.webp
var back_jungle_800_default$1 = new URL("back-jungle-800-CsnXPk4j.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/back-jungle.webp
var back_jungle_default$1 = new URL("back-jungle-DND8UJ6D.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/back-snow-800.webp
var back_snow_800_default = new URL("back-snow-800-M4_6FRlK.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/back-snow.webp
var back_snow_default = new URL("back-snow-JKEqF9ro.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/back-space-800.webp
var back_space_800_default = new URL("back-space-800-BIjWT5-G.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/back-space.webp
var back_space_default = new URL("back-space-CgqIVBuV.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/jail-castle-800.webp
var jail_castle_800_default = new URL("jail-castle-800-BJUt6rpB.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/jail-castle.webp
var jail_castle_default = new URL("jail-castle-jgD4tghC.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/jail-jungle-800.webp
var jail_jungle_800_default = new URL("jail-jungle-800-gX5N5HXm.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/jail-jungle.webp
var jail_jungle_default = new URL("jail-jungle-B8Q85qP3.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/jail-snow-800.webp
var jail_snow_800_default = new URL("jail-snow-800-CEEEHID6.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/jail-snow.webp
var jail_snow_default = new URL("jail-snow-RwRxI8Ut.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/jail-space-800.webp
var jail_space_800_default = new URL("jail-space-800-BlxJgjRR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/jail-space.webp
var jail_space_default = new URL("jail-space-DQ0VPyV_.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-castle-800.webp
var map_castle_800_default = new URL("map-castle-800-Cirnh8zC.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-castle-wide-800.webp
var map_castle_wide_800_default = new URL("map-castle-wide-800-Cyl2yMS_.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-castle-wide.webp
var map_castle_wide_default = new URL("map-castle-wide-CtzHOmVY.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-castle.webp
var map_castle_default = new URL("map-castle-Cy9vMWg3.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-jungle-800.webp
var map_jungle_800_default = new URL("map-jungle-800-C9W5dtUR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-jungle-wide-800.webp
var map_jungle_wide_800_default = new URL("map-jungle-wide-800-BVyo1O5U.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-jungle-wide.webp
var map_jungle_wide_default = new URL("map-jungle-wide-D79VCosm.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-jungle.webp
var map_jungle_default = new URL("map-jungle-D4VgXORk.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-snow-800.webp
var map_snow_800_default = new URL("map-snow-800-BgqvW1cj.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-snow-wide-800.webp
var map_snow_wide_800_default = new URL("map-snow-wide-800-8E7dExT4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-snow-wide.webp
var map_snow_wide_default = new URL("map-snow-wide-CvqLGnPI.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-snow.webp
var map_snow_default = new URL("map-snow-KP2oyJFf.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-space-800.webp
var map_space_800_default = new URL("map-space-800-B5dv1HMP.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-space-wide-800.webp
var map_space_wide_800_default = new URL("map-space-wide-800-B1ez4_l-.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-space-wide.webp
var map_space_wide_default = new URL("map-space-wide-Dty2HiGv.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners/map-space.webp
var map_space_default = new URL("map-space-BudMcRy8.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/castle-hole.webp
var castle_hole_default = new URL("castle-hole-DzRlrcn8.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/castle-ice.webp
var castle_ice_default$1 = new URL("castle-ice-8s3dPFEI.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/castle-roller.webp
var castle_roller_default$1 = new URL("castle-roller-DL4aHc41.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/castle-storm.webp
var castle_storm_default$1 = new URL("castle-storm-znEqv5PF.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/castle-teleport.webp
var castle_teleport_default$1 = new URL("castle-teleport-CqTGzJ13.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/dice-blue.webp
var dice_blue_default = new URL("dice-blue-BcGf0Eor.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/dice-green.webp
var dice_green_default = new URL("dice-green-Bycj0_ki.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/dice-red.webp
var dice_red_default = new URL("dice-red-CAzUyAbs.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/dice-star.webp
var dice_star_default = new URL("dice-star-CedopVHu.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/dice-yellow.webp
var dice_yellow_default = new URL("dice-yellow-DW1J_P23.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/jungle-hole.webp
var jungle_hole_default = new URL("jungle-hole-D1UgwWbF.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/jungle-ice.webp
var jungle_ice_default$1 = new URL("jungle-ice-B8dPu-Op.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/jungle-roller.webp
var jungle_roller_default$1 = new URL("jungle-roller-DwnfaaID.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/jungle-storm.webp
var jungle_storm_default$1 = new URL("jungle-storm-Dn3bXvz1.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/jungle-teleport.webp
var jungle_teleport_default$1 = new URL("jungle-teleport-CjwvrDs8.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/power-crystal.webp
var power_crystal_default$1 = new URL("power-crystal-YKnBsI_C.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/power-double.webp
var power_double_default$3 = new URL("power-double-_utDNuqy.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/power-ghost.webp
var power_ghost_default$2 = new URL("power-ghost-Ck8qqYpw.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/power-jump.webp
var power_jump_default$1 = new URL("power-jump-DhuYOCzq.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/power-key.webp
var power_key_default$1 = new URL("power-key-Bf9iTKD_.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/power-shield.webp
var power_shield_default$3 = new URL("power-shield-CH2Q19qd.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/power-speed.webp
var power_speed_default$3 = new URL("power-speed-BddNp9se.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/snow-hole.webp
var snow_hole_default = new URL("snow-hole-BWwojZVx.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/snow-ice.webp
var snow_ice_default = new URL("snow-ice-BkgWLVcr.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/snow-roller.webp
var snow_roller_default = new URL("snow-roller-D1clj9hM.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/snow-storm.webp
var snow_storm_default = new URL("snow-storm-DYLUUds7.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/snow-teleport.webp
var snow_teleport_default = new URL("snow-teleport-CkPrAN6D.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/space-hole.webp
var space_hole_default = new URL("space-hole-BFHNJaJ4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/space-ice.webp
var space_ice_default = new URL("space-ice-DsxfVoJ1.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/space-roller.webp
var space_roller_default = new URL("space-roller-D6-5ZcaL.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/space-storm.webp
var space_storm_default = new URL("space-storm-Bu2Dq0kn.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/corners-fx/space-teleport.webp
var space_teleport_default = new URL("space-teleport-GY0yIFoh.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew/back-factory-800.webp
var back_factory_800_default = new URL("back-factory-800-C0Lw-D5H.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew/back-factory.webp
var back_factory_default = new URL("back-factory-Dfg56XOR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew/map-factory-800.webp
var map_factory_800_default = new URL("map-factory-800-32E6hce5.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew/map-factory-wide-800.webp
var map_factory_wide_800_default = new URL("map-factory-wide-800-DRHLqAI1.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew/map-factory-wide.webp
var map_factory_wide_default = new URL("map-factory-wide-DB6VusMx.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew/map-factory.webp
var map_factory_default = new URL("map-factory-COs3iQPl.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/belt.webp
var belt_default = new URL("belt-D0Czt5qW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/canteen.webp
var canteen_default = new URL("canteen-BJ2pTsBf.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/dark.webp
var dark_default = new URL("dark-BY3fwbzM.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/drone.webp
var drone_default = new URL("drone-BLIUPTm-.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-assembly-broken.webp
var machine_assembly_broken_default = new URL("machine-assembly-broken-BgpnGQBN.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-assembly.webp
var machine_assembly_default = new URL("machine-assembly-BbIBKqLv.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-battery-broken.webp
var machine_battery_broken_default = new URL("machine-battery-broken-BoDDMCtw.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-battery.webp
var machine_battery_default = new URL("machine-battery-DpNeNRfb.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-boiler-broken.webp
var machine_boiler_broken_default = new URL("machine-boiler-broken-CVKzu7kp.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-boiler.webp
var machine_boiler_default = new URL("machine-boiler-Bk5-A1gd.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-control-broken.webp
var machine_control_broken_default = new URL("machine-control-broken-_oXDUdBw.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-control.webp
var machine_control_default = new URL("machine-control-Dj_263qw.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-packer-broken.webp
var machine_packer_broken_default = new URL("machine-packer-broken-DxRMZzPI.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-packer.webp
var machine_packer_default = new URL("machine-packer-Ds09jv6b.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-paint-broken.webp
var machine_paint_broken_default = new URL("machine-paint-broken-Dqbul6Rz.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-paint.webp
var machine_paint_default = new URL("machine-paint-B61xL-r9.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-recycler-broken.webp
var machine_recycler_broken_default = new URL("machine-recycler-broken-ByxbdiSb.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-recycler.webp
var machine_recycler_default = new URL("machine-recycler-69Uy-df1.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-sorter-broken.webp
var machine_sorter_broken_default = new URL("machine-sorter-broken-DVRmf-dz.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/machine-sorter.webp
var machine_sorter_default = new URL("machine-sorter-D1fwGGrH.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/meeting.webp
var meeting_default = new URL("meeting-V_wgbgcs.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/power-boots.webp
var power_boots_default$2 = new URL("power-boots-DlZhJw8F.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/power-camera.webp
var power_camera_default = new URL("power-camera-C_xfvWRd.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/power-toolkit.webp
var power_toolkit_default = new URL("power-toolkit-mN1cHxo3.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/role-crew.webp
var role_crew_default = new URL("role-crew-DP54ZKIh.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/role-glitch.webp
var role_glitch_default = new URL("role-glitch-CZkX67v1.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/crew-fx/sparks.webp
var sparks_default = new URL("sparks-CIt-tWrC.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/back-graveyard-800.webp
var back_graveyard_800_default = new URL("back-graveyard-800-D85YTUeK.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/back-graveyard.webp
var back_graveyard_default = new URL("back-graveyard-CMN6FSNa.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/back-mansion-800.webp
var back_mansion_800_default = new URL("back-mansion-800-CWUO2ozu.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/back-mansion.webp
var back_mansion_default = new URL("back-mansion-DyoEOPoU.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/back-pumpkin-800.webp
var back_pumpkin_800_default = new URL("back-pumpkin-800-CiIBZSEz.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/back-pumpkin.webp
var back_pumpkin_default = new URL("back-pumpkin-BZc8XPft.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/back-ship-800.webp
var back_ship_800_default = new URL("back-ship-800-BVvyO1qa.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/back-ship.webp
var back_ship_default = new URL("back-ship-BJGLsG6N.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-graveyard-800.webp
var map_graveyard_800_default = new URL("map-graveyard-800-CRfHDG9Q.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-graveyard-wide-800.webp
var map_graveyard_wide_800_default = new URL("map-graveyard-wide-800-aFYLlLf9.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-graveyard-wide.webp
var map_graveyard_wide_default = new URL("map-graveyard-wide-28PwdJH8.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-graveyard.webp
var map_graveyard_default = new URL("map-graveyard-DwrII1-7.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-mansion-800.webp
var map_mansion_800_default = new URL("map-mansion-800-tBNdjo4F.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-mansion-wide-800.webp
var map_mansion_wide_800_default = new URL("map-mansion-wide-800-Xh5Qx7_f.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-mansion-wide.webp
var map_mansion_wide_default = new URL("map-mansion-wide-IMCql7i4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-mansion.webp
var map_mansion_default = new URL("map-mansion-BN-3GIEo.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-pumpkin-800.webp
var map_pumpkin_800_default = new URL("map-pumpkin-800-e1JoVbVt.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-pumpkin-wide-800.webp
var map_pumpkin_wide_800_default = new URL("map-pumpkin-wide-800-Hkeahtr8.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-pumpkin-wide.webp
var map_pumpkin_wide_default = new URL("map-pumpkin-wide-DDgZHros.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-pumpkin.webp
var map_pumpkin_default = new URL("map-pumpkin-Cxd-g1X2.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-ship-800.webp
var map_ship_800_default = new URL("map-ship-800-95kn_jdR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-ship-wide-800.webp
var map_ship_wide_800_default = new URL("map-ship-wide-800-DQvQORMv.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-ship-wide.webp
var map_ship_wide_default = new URL("map-ship-wide-BaxH2ZZC.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost/map-ship.webp
var map_ship_default = new URL("map-ship-D5ScHnPy.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/dash.webp
var dash_default = new URL("dash-C2biBPjC.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/graveyard-bats.webp
var graveyard_bats_default = new URL("graveyard-bats-BFJuchWN.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/graveyard-crypt.webp
var graveyard_crypt_default = new URL("graveyard-crypt-DJbM2RTX.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/graveyard-slow.webp
var graveyard_slow_default = new URL("graveyard-slow-ZNZtHyRL.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/graveyard-stone.webp
var graveyard_stone_default = new URL("graveyard-stone-deGb73EO.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/graveyard-teleport.webp
var graveyard_teleport_default = new URL("graveyard-teleport-KnXL8i4g.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/lantern.webp
var lantern_default = new URL("lantern-DNSLoheq.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/mansion-bats.webp
var mansion_bats_default = new URL("mansion-bats-BIx2g0V2.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/mansion-crypt.webp
var mansion_crypt_default = new URL("mansion-crypt-2FvhZZZb.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/mansion-slow.webp
var mansion_slow_default = new URL("mansion-slow-BTOG6Rr9.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/mansion-stone.webp
var mansion_stone_default = new URL("mansion-stone-8IbrNbV6.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/mansion-teleport.webp
var mansion_teleport_default = new URL("mansion-teleport-BQpn1sNj.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/power-boots.webp
var power_boots_default$1 = new URL("power-boots-LSvLqDHS.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/power-freeze.webp
var power_freeze_default$1 = new URL("power-freeze-FoImN1rl.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/power-shield.webp
var power_shield_default$2 = new URL("power-shield-BUs2inUW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/pumpkin-bats.webp
var pumpkin_bats_default = new URL("pumpkin-bats-N3BzaRMI.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/pumpkin-crypt.webp
var pumpkin_crypt_default = new URL("pumpkin-crypt-Cj-aSRR-.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/pumpkin-slow.webp
var pumpkin_slow_default = new URL("pumpkin-slow-pXnx4Jao.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/pumpkin-stone.webp
var pumpkin_stone_default = new URL("pumpkin-stone-BkaV64EH.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/pumpkin-teleport.webp
var pumpkin_teleport_default = new URL("pumpkin-teleport-BAm3ODyS.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/sheet.webp
var sheet_default = new URL("sheet-CcAwRwMv.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/ship-bats.webp
var ship_bats_default = new URL("ship-bats-Bs3WlLpp.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/ship-crypt.webp
var ship_crypt_default = new URL("ship-crypt-ImlDWC1y.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/ship-slow.webp
var ship_slow_default = new URL("ship-slow-Dx0QGDGC.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/ship-stone.webp
var ship_stone_default = new URL("ship-stone-0AIssjjR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/ship-teleport.webp
var ship_teleport_default = new URL("ship-teleport-CYRUMcAJ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/ghost-fx/vanish.webp
var vanish_default = new URL("vanish-CJMnB964.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/headsup/back-800.webp
var back_800_default$3 = new URL("back-800-BcCv5zNi.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/headsup/back.webp
var back_default$3 = new URL("back-B817aDAS.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/hearth/back-800.webp
var back_800_default$2 = new URL("back-800-B6sqDl7M.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/hearth/back.webp
var back_default$2 = new URL("back-Br32tcjn.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/jail/station-castle-800.webp
var station_castle_800_default = new URL("station-castle-800-CdbopEhP.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/jail/station-castle.webp
var station_castle_default = new URL("station-castle-DVOrL3bp.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/jail/station-jungle-800.webp
var station_jungle_800_default = new URL("station-jungle-800-BL-0RKXs.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/jail/station-jungle.webp
var station_jungle_default = new URL("station-jungle-CViIzo73.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/jail/station-snow-800.webp
var station_snow_800_default = new URL("station-snow-800-B47Kkt8H.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/jail/station-snow.webp
var station_snow_default = new URL("station-snow-TBHTFwvJ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/jail/station-space-800.webp
var station_space_800_default = new URL("station-space-800-DfELD9EX.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/jail/station-space.webp
var station_space_default = new URL("station-space-BGX6YLmu.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/back-dragon-800.webp
var back_dragon_800_default = new URL("back-dragon-800-CxtAgqKY.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/back-dragon.webp
var back_dragon_default = new URL("back-dragon-DLfmbzvH.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/back-forge-800.webp
var back_forge_800_default = new URL("back-forge-800-BFhWCN8l.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/back-forge.webp
var back_forge_default = new URL("back-forge-DQM3jc6P.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/back-planet-800.webp
var back_planet_800_default = new URL("back-planet-800-BCAPtvnx.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/back-planet.webp
var back_planet_default = new URL("back-planet-hNl2JBm0.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/back-volcano-800.webp
var back_volcano_800_default = new URL("back-volcano-800-bYJcRXUC.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/back-volcano.webp
var back_volcano_default = new URL("back-volcano-DSrS0qNY.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-dragon-800.webp
var lake_dragon_800_default = new URL("lake-dragon-800-BxHe8M6H.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-dragon-wide-800.webp
var lake_dragon_wide_800_default = new URL("lake-dragon-wide-800-BOdzNwTL.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-dragon-wide.webp
var lake_dragon_wide_default = new URL("lake-dragon-wide-Cn-245dr.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-dragon.webp
var lake_dragon_default = new URL("lake-dragon-J9Zuz3zz.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-forge-800.webp
var lake_forge_800_default = new URL("lake-forge-800-BNqZSGwD.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-forge-wide-800.webp
var lake_forge_wide_800_default = new URL("lake-forge-wide-800-BQaBsPFC.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-forge-wide.webp
var lake_forge_wide_default = new URL("lake-forge-wide-DP6V07TF.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-forge.webp
var lake_forge_default = new URL("lake-forge-CqBEe1zR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-planet-800.webp
var lake_planet_800_default = new URL("lake-planet-800-DNKLM9_S.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-planet-wide-800.webp
var lake_planet_wide_800_default = new URL("lake-planet-wide-800-B-rVnksb.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-planet-wide.webp
var lake_planet_wide_default = new URL("lake-planet-wide-BW8i9VgY.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-planet.webp
var lake_planet_default = new URL("lake-planet-B6E8JyXm.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-volcano-800.webp
var lake_volcano_800_default = new URL("lake-volcano-800-DcYa9Wwi.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-volcano-wide-800.webp
var lake_volcano_wide_800_default = new URL("lake-volcano-wide-800-CCng-Eu3.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-volcano-wide.webp
var lake_volcano_wide_default = new URL("lake-volcano-wide-CGwTHK2H.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/lake-volcano.webp
var lake_volcano_default = new URL("lake-volcano-C1hV95Ze.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/raft-dragon.webp
var raft_dragon_default = new URL("raft-dragon-CHf3hFj-.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/raft-forge.webp
var raft_forge_default = new URL("raft-forge-Bze9BNSK.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/raft-planet.webp
var raft_planet_default = new URL("raft-planet-hwW1WmWv.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/raft-volcano.webp
var raft_volcano_default = new URL("raft-volcano-BpgJ2O5g.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/tile-dragon-800.webp
var tile_dragon_800_default = new URL("tile-dragon-800-B-UOWIMJ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/tile-dragon.webp
var tile_dragon_default = new URL("tile-dragon-D7bylSyG.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/tile-forge-800.webp
var tile_forge_800_default = new URL("tile-forge-800-CxNmNUwq.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/tile-forge.webp
var tile_forge_default = new URL("tile-forge-CpUl3a24.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/tile-planet-800.webp
var tile_planet_800_default = new URL("tile-planet-800-bdgpDxzn.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/tile-planet.webp
var tile_planet_default = new URL("tile-planet-JBrA05u7.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/tile-volcano-800.webp
var tile_volcano_800_default = new URL("tile-volcano-800-ChzuBlXt.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava/tile-volcano.webp
var tile_volcano_default = new URL("tile-volcano-C6jA3xGz.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/dragon-bubbles.webp
var dragon_bubbles_default = new URL("dragon-bubbles-kYnzgpdT.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/dragon-crust.webp
var dragon_crust_default = new URL("dragon-crust-4holq2Bb.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/dragon-fireball.webp
var dragon_fireball_default = new URL("dragon-fireball-Dyp1MmLe.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/forge-bubbles.webp
var forge_bubbles_default = new URL("forge-bubbles-DIt4hgd_.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/forge-crust.webp
var forge_crust_default = new URL("forge-crust-CFZGU2JY.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/forge-fireball.webp
var forge_fireball_default = new URL("forge-fireball-CrIDzOvM.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/planet-bubbles.webp
var planet_bubbles_default = new URL("planet-bubbles-D80O8STn.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/planet-crust.webp
var planet_crust_default = new URL("planet-crust-5M9A_h0F.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/planet-fireball.webp
var planet_fireball_default = new URL("planet-fireball-BSBBZCrQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/power-boots.webp
var power_boots_default = new URL("power-boots-DBIkcxCn.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/power-double.webp
var power_double_default$2 = new URL("power-double-BvZvbqJM.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/power-freeze.webp
var power_freeze_default = new URL("power-freeze-BL6wo_Iu.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/power-rope.webp
var power_rope_default = new URL("power-rope-B7Dh2emQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/power-speed.webp
var power_speed_default$2 = new URL("power-speed-B308GLRL.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/volcano-bubbles.webp
var volcano_bubbles_default = new URL("volcano-bubbles-rHqK21-W.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/volcano-crust.webp
var volcano_crust_default = new URL("volcano-crust-uqQDaA-_.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/lava-fx/volcano-fireball.webp
var volcano_fireball_default = new URL("volcano-fireball-BY3zp6jb.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/balloon-800.webp
var balloon_800_default = new URL("balloon-800-CrZP3ALy.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/balloon.webp
var balloon_default = new URL("balloon-DYFUUWiS.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/beehive-800.webp
var beehive_800_default = new URL("beehive-800-Cr4EmWtS.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/beehive.webp
var beehive_default = new URL("beehive-DP64nERS.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/butterfly-800.webp
var butterfly_800_default = new URL("butterfly-800-CASFv3bj.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/butterfly.webp
var butterfly_default = new URL("butterfly-3s66Z17w.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/cactus-800.webp
var cactus_800_default = new URL("cactus-800-Rr_Ve0fQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/cactus.webp
var cactus_default = new URL("cactus-0oVATB7S.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/castle-800.webp
var castle_800_default = new URL("castle-800-BXDKSw3P.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/castle.webp
var castle_default = new URL("castle-CQ5wsGL4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/cupcake-800.webp
var cupcake_800_default = new URL("cupcake-800-DLUZPTWn.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/cupcake.webp
var cupcake_default = new URL("cupcake-B5x7Vjlf.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/dinosaur-800.webp
var dinosaur_800_default = new URL("dinosaur-800-WDmH61pi.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/dinosaur.webp
var dinosaur_default = new URL("dinosaur-DE_vl9Ju.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/dragon-800.webp
var dragon_800_default = new URL("dragon-800-CRyaQzO7.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/dragon.webp
var dragon_default = new URL("dragon-BzMjIH5N.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/elephant-800.webp
var elephant_800_default = new URL("elephant-800-04It37h_.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/elephant.webp
var elephant_default = new URL("elephant-nAk1uILv.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/fireengine-800.webp
var fireengine_800_default = new URL("fireengine-800-BNgZmBHW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/fireengine.webp
var fireengine_default = new URL("fireengine-Bjug8Fm4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/frog-800.webp
var frog_800_default = new URL("frog-800-DjSdgNvE.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/frog.webp
var frog_default = new URL("frog-BAcadjAQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/giraffe-800.webp
var giraffe_800_default = new URL("giraffe-800-BW-pa3hQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/giraffe.webp
var giraffe_default = new URL("giraffe-Xw7nLSvE.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/guitar-800.webp
var guitar_800_default = new URL("guitar-800-DbUz7B2J.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/guitar.webp
var guitar_default = new URL("guitar-6sEyxjT-.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/helicopter-800.webp
var helicopter_800_default = new URL("helicopter-800-CE7FnqnN.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/helicopter.webp
var helicopter_default = new URL("helicopter-Cj72ggCB.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/icecream-800.webp
var icecream_800_default = new URL("icecream-800-BgQNFQmB.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/icecream.webp
var icecream_default = new URL("icecream-439Bk4M_.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/kiwi-800.webp
var kiwi_800_default = new URL("kiwi-800-C92Mob5L.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/kiwi.webp
var kiwi_default = new URL("kiwi-LFfn8kHQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/lighthouse-800.webp
var lighthouse_800_default = new URL("lighthouse-800-DZvP6s0l.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/lighthouse.webp
var lighthouse_default = new URL("lighthouse-D1OeKbBo.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/lion-800.webp
var lion_800_default = new URL("lion-800-BirQ0OGp.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/lion.webp
var lion_default = new URL("lion-BqQi19En.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/octopus-800.webp
var octopus_800_default = new URL("octopus-800-i1rA_CW6.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/octopus.webp
var octopus_default = new URL("octopus-DuSwYh1U.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/owl-800.webp
var owl_800_default = new URL("owl-800-B153hCS9.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/owl.webp
var owl_default = new URL("owl-d6jcQgWN.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/panda-800.webp
var panda_800_default = new URL("panda-800-BmQbKuJw.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/panda.webp
var panda_default = new URL("panda-BziKDTdA.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/penguin-800.webp
var penguin_800_default = new URL("penguin-800-iwyLksvw.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/penguin.webp
var penguin_default = new URL("penguin-BI2JqRNH.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/pirate-800.webp
var pirate_800_default = new URL("pirate-800-DgzopSa5.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/pirate.webp
var pirate_default = new URL("pirate-BCu1GAqy.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/pizza-800.webp
var pizza_800_default = new URL("pizza-800-c-XlBwwQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/pizza.webp
var pizza_default = new URL("pizza-DYaQsMFW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/pumpkin-800.webp
var pumpkin_800_default = new URL("pumpkin-800-m0q83Y3j.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/pumpkin.webp
var pumpkin_default = new URL("pumpkin-86j73Ugq.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/pyramid-800.webp
var pyramid_800_default = new URL("pyramid-800-UK-7Jnuo.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/pyramid.webp
var pyramid_default = new URL("pyramid-C403dZwQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/robot-800.webp
var robot_800_default = new URL("robot-800-Cgb0csb-.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/robot.webp
var robot_default = new URL("robot-Brxa-Myn.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/rocket-800.webp
var rocket_800_default$1 = new URL("rocket-800-WH0H-NSe.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/rocket.webp
var rocket_default$1 = new URL("rocket-DB7KQS6i.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/shark-800.webp
var shark_800_default$1 = new URL("shark-800-dTqREI6n.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/shark.webp
var shark_default$2 = new URL("shark-Br_MQqeU.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/snowman-800.webp
var snowman_800_default = new URL("snowman-800-Bx45uMuN.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/snowman.webp
var snowman_default = new URL("snowman-C6txV1ho.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/submarine-800.webp
var submarine_800_default = new URL("submarine-800-DfsSomtD.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/submarine.webp
var submarine_default = new URL("submarine-DFnJCAYu.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/sunflower-800.webp
var sunflower_800_default = new URL("sunflower-800-FXGHUI2r.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/sunflower.webp
var sunflower_default = new URL("sunflower-D6F3Ei6i.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/tractor-800.webp
var tractor_800_default = new URL("tractor-800-CrtGWuYN.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/tractor.webp
var tractor_default = new URL("tractor-xACHCkJM.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/train-800.webp
var train_800_default = new URL("train-800-9oas4nhr.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/train.webp
var train_default = new URL("train-DB_IeUih.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/treehouse-800.webp
var treehouse_800_default = new URL("treehouse-800-Baxif-hs.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/treehouse.webp
var treehouse_default = new URL("treehouse-D-xTuz7D.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/turtle-800.webp
var turtle_800_default = new URL("turtle-800-Qr9dMb-1.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/turtle.webp
var turtle_default = new URL("turtle-DDpl-5Bp.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/unicorn-800.webp
var unicorn_800_default = new URL("unicorn-800-Dyo2xhDN.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/unicorn.webp
var unicorn_default = new URL("unicorn-DtQbzwAq.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/volcano-800.webp
var volcano_800_default = new URL("volcano-800-Bolm3c6q.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/volcano.webp
var volcano_default = new URL("volcano-DqPeu3AA.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/whale-800.webp
var whale_800_default = new URL("whale-800-H9ZyG0m_.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/whale.webp
var whale_default = new URL("whale-C2u26d7x.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/windmill-800.webp
var windmill_800_default = new URL("windmill-800-DCQR331z.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/mural/windmill.webp
var windmill_default = new URL("windmill-BUHEkuHm.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/clash-800.webp
var clash_800_default = new URL("clash-800-Cwfjj2rA.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/clash.webp
var clash_default = new URL("clash-hThXhL19.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/corners-800.webp
var corners_800_default = new URL("corners-800-DsEpUGdV.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/corners.webp
var corners_default = new URL("corners-B7aTne1k.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/crew-800.webp
var crew_800_default = new URL("crew-800-C5BX5MXP.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/crew.webp
var crew_default = new URL("crew-C_67kWaI.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/ghost-800.webp
var ghost_800_default = new URL("ghost-800-CGTBNHH2.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/ghost.webp
var ghost_default = new URL("ghost-dDjYGAgw.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/hall-800.webp
var hall_800_default = new URL("hall-800-D_BcZyIC.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/hall.webp
var hall_default = new URL("hall-6tix6I8J.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/headsup-800.webp
var headsup_800_default = new URL("headsup-800-CxO-dp1c.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/headsup.webp
var headsup_default = new URL("headsup-A3vd5nhr.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/hearth-800.webp
var hearth_800_default = new URL("hearth-800-fg3MHZcf.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/hearth.webp
var hearth_default = new URL("hearth-DDw9emIR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/hunt-800.webp
var hunt_800_default = new URL("hunt-800-DQw703mF.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/hunt.webp
var hunt_default = new URL("hunt-D6c3MYUf.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/jail-800.webp
var jail_800_default = new URL("jail-800-C1JRSehO.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/jail.webp
var jail_default = new URL("jail-OV6o1RCF.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/lava-800.webp
var lava_800_default = new URL("lava-800-DPfM3KRU.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/lava.webp
var lava_default = new URL("lava-CtkyHgCU.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/mingle-800.webp
var mingle_800_default = new URL("mingle-800-DCw1XsFF.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/mingle.webp
var mingle_default = new URL("mingle-CHc-7vur.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/mural-800.webp
var mural_800_default = new URL("mural-800-B3sDd6PR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/mural.webp
var mural_default = new URL("mural-DPHHF01M.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/relay-800.webp
var relay_800_default = new URL("relay-800-33XOEyQW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/relay.webp
var relay_default = new URL("relay-CwDewcAo.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/rocket-800.webp
var rocket_800_default = new URL("rocket-800-BuegKIlx.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/rocket.webp
var rocket_default = new URL("rocket-COuw-qNt.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/serpent-800.webp
var serpent_800_default = new URL("serpent-800-jiizB9IL.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/serpent.webp
var serpent_default = new URL("serpent-C0BFpSAF.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/shark-800.webp
var shark_800_default = new URL("shark-800-RNPuh3xq.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/shark.webp
var shark_default$1 = new URL("shark-B1IQyLPE.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/stand-800.webp
var stand_800_default = new URL("stand-800-IMiMBQ0B.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/stand.webp
var stand_default = new URL("stand-DOGaNwMt.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/stars-800.webp
var stars_800_default = new URL("stars-800-B7OZ7KaT.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/stars.webp
var stars_default = new URL("stars-CS511EEl.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/thrones-800.webp
var thrones_800_default = new URL("thrones-800-D6Qiz24y.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/pick/thrones.webp
var thrones_default = new URL("thrones-CT5JUkq9.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/back-800.webp
var back_800_default$1 = new URL("back-800-CTAnqh3U.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/back.webp
var back_default$1 = new URL("back-CF5r83z7.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/bird-blue.webp
var bird_blue_default = new URL("bird-blue-Y-NNmGTP.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/bird-green.webp
var bird_green_default = new URL("bird-green-BSZdYCD4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/bird-orange.webp
var bird_orange_default = new URL("bird-orange-B8wWXRnl.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/bird-purple.webp
var bird_purple_default = new URL("bird-purple-CAnghXOD.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/bird-red.webp
var bird_red_default = new URL("bird-red-BDZ5XOuX.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/bird-yellow.webp
var bird_yellow_default = new URL("bird-yellow-dx9mKCui.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/bird.webp
var bird_default = new URL("bird-DuEAA_kQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/bunting.webp
var bunting_default = new URL("bunting-Cfz3Co9B.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/cloud.webp
var cloud_default = new URL("cloud-B15b8etV.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-clear.webp
var fx_clear_default = new URL("fx-clear-CJ-lsdxi.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-fog.webp
var fx_fog_default = new URL("fx-fog-6YNuNlXN.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-ghost.webp
var fx_ghost_default = new URL("fx-ghost-CmwoEKXv.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-magnet.webp
var fx_magnet_default = new URL("fx-magnet-BhaNag-j.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-mini.webp
var fx_mini_default = new URL("fx-mini-DoS93gyO.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-narrow.webp
var fx_narrow_default = new URL("fx-narrow-CNNp3Qif.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-shield.webp
var fx_shield_default = new URL("fx-shield-Cx6d4tkU.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-slow.webp
var fx_slow_default = new URL("fx-slow-DmEaF1CP.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-tailwind.webp
var fx_tailwind_default = new URL("fx-tailwind-Boka7pPj.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-wall.webp
var fx_wall_default = new URL("fx-wall-MzoGTLcA.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-wide.webp
var fx_wide_default = new URL("fx-wide-BfqdjEZR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/fx-wind.webp
var fx_wind_default = new URL("fx-wind-CAXFjdfO.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/nest.webp
var nest_default = new URL("nest-CO3_JDZg.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/race-wide-800.webp
var race_wide_800_default = new URL("race-wide-800-C5Nj40cZ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/relay/race-wide.webp
var race_wide_default = new URL("race-wide-Dpn8zaq9.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/serpent/burst.webp
var burst_default = new URL("burst-BC6Xq6nq.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/serpent/coil.webp
var coil_default = new URL("coil-D9Os-SYL.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/serpent/head-asleep.webp
var head_asleep_default = new URL("head-asleep-DsEZm7Wd.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/serpent/head-awake.webp
var head_awake_default = new URL("head-awake-Bjx4ji3o.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/serpent/plate.webp
var plate_default = new URL("plate-CPdQwZn-.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/serpent/skin.webp
var skin_default = new URL("skin-DYPnHueB.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/serpent/tablet.webp
var tablet_default = new URL("tablet-SfpySpWo.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/serpent/tail.webp
var tail_default = new URL("tail-F4cqh_Zy.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/back-icy-800.webp
var back_icy_800_default = new URL("back-icy-800-BDXyyzXW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/back-icy.webp
var back_icy_default = new URL("back-icy-CNjKET01.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/back-lagoon-800.webp
var back_lagoon_800_default = new URL("back-lagoon-800-B6lOlb5r.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/back-lagoon.webp
var back_lagoon_default = new URL("back-lagoon-CTt0_heA.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/back-pirate-800.webp
var back_pirate_800_default$1 = new URL("back-pirate-800-_pw4FGsg.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/back-pirate.webp
var back_pirate_default$1 = new URL("back-pirate-gFtEK3F5.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/back-reef-800.webp
var back_reef_800_default = new URL("back-reef-800-BsT-FYAF.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/back-reef.webp
var back_reef_default = new URL("back-reef-DVj5fETB.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/cave-icy-800.webp
var cave_icy_800_default = new URL("cave-icy-800-Cr3FLnjj.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/cave-icy.webp
var cave_icy_default = new URL("cave-icy-Gi1lUfS1.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/cave-lagoon-800.webp
var cave_lagoon_800_default = new URL("cave-lagoon-800-BQM8MRMq.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/cave-lagoon.webp
var cave_lagoon_default = new URL("cave-lagoon-C33pkTQw.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/cave-pirate-800.webp
var cave_pirate_800_default = new URL("cave-pirate-800-BaQJuS6H.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/cave-pirate.webp
var cave_pirate_default = new URL("cave-pirate-CJ9Aontr.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/cave-reef-800.webp
var cave_reef_800_default = new URL("cave-reef-800-D224l6-l.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/cave-reef.webp
var cave_reef_default = new URL("cave-reef-CAsKxoXd.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-icy-800.webp
var map_icy_800_default = new URL("map-icy-800-CZdUgsPI.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-icy-wide-800.webp
var map_icy_wide_800_default = new URL("map-icy-wide-800-efhF45SM.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-icy-wide.webp
var map_icy_wide_default = new URL("map-icy-wide-CX5teAH1.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-icy.webp
var map_icy_default = new URL("map-icy-CPabjpVX.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-lagoon-800.webp
var map_lagoon_800_default = new URL("map-lagoon-800-DyaEY2Mf.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-lagoon-wide-800.webp
var map_lagoon_wide_800_default = new URL("map-lagoon-wide-800-CmnZZhVm.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-lagoon-wide.webp
var map_lagoon_wide_default = new URL("map-lagoon-wide-BY2Ryyr4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-lagoon.webp
var map_lagoon_default = new URL("map-lagoon-DkbNiVQ0.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-pirate-800.webp
var map_pirate_800_default = new URL("map-pirate-800-CZlfjTdW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-pirate-wide-800.webp
var map_pirate_wide_800_default = new URL("map-pirate-wide-800-FYWcGZJ0.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-pirate-wide.webp
var map_pirate_wide_default = new URL("map-pirate-wide-BmgKOgOU.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-pirate.webp
var map_pirate_default = new URL("map-pirate-BZ-F1CTw.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-reef-800.webp
var map_reef_800_default = new URL("map-reef-800-C-hVq1ZG.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-reef-wide-800.webp
var map_reef_wide_800_default = new URL("map-reef-wide-800-CWrWfnJx.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-reef-wide.webp
var map_reef_wide_default = new URL("map-reef-wide-DtkbvcKh.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark/map-reef.webp
var map_reef_default = new URL("map-reef-DK2v9MhL.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/fin.webp
var fin_default = new URL("fin-DeJX87OK.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/icy-boat.webp
var icy_boat_default = new URL("icy-boat-B7ePNMkM.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/icy-dock.webp
var icy_dock_default = new URL("icy-dock-BQLoBZpl.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/icy-ice.webp
var icy_ice_default = new URL("icy-ice-Cog2XfXc.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/icy-roller.webp
var icy_roller_default = new URL("icy-roller-CqVSlhK6.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/icy-storm.webp
var icy_storm_default = new URL("icy-storm-CXfJejwD.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/icy-teleport.webp
var icy_teleport_default = new URL("icy-teleport-DxHMkZls.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/lagoon-boat.webp
var lagoon_boat_default = new URL("lagoon-boat-DBYMvM8l.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/lagoon-dock.webp
var lagoon_dock_default = new URL("lagoon-dock-Dc5bSPrW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/lagoon-ice.webp
var lagoon_ice_default = new URL("lagoon-ice-M_0r3tDp.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/lagoon-roller.webp
var lagoon_roller_default = new URL("lagoon-roller-cVQuXyqQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/lagoon-storm.webp
var lagoon_storm_default = new URL("lagoon-storm-CY2MLEVL.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/lagoon-teleport.webp
var lagoon_teleport_default = new URL("lagoon-teleport-AWKvw76a.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/pirate-boat.webp
var pirate_boat_default = new URL("pirate-boat-D8qUV9CR.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/pirate-dock.webp
var pirate_dock_default = new URL("pirate-dock-B8fu1-fs.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/pirate-ice.webp
var pirate_ice_default$1 = new URL("pirate-ice-BWfcqvHG.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/pirate-roller.webp
var pirate_roller_default$1 = new URL("pirate-roller-Bb8ysejJ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/pirate-storm.webp
var pirate_storm_default$1 = new URL("pirate-storm-9nncwos-.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/pirate-teleport.webp
var pirate_teleport_default$1 = new URL("pirate-teleport-Dmp011xX.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/power-crystal.webp
var power_crystal_default = new URL("power-crystal-7eueWwfS.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/power-double.webp
var power_double_default$1 = new URL("power-double-BgEGmLnB.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/power-ghost.webp
var power_ghost_default$1 = new URL("power-ghost-BvJWSIS1.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/power-jump.webp
var power_jump_default = new URL("power-jump-2oLF5mQh.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/power-key.webp
var power_key_default = new URL("power-key-DMfpry3e.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/power-shield.webp
var power_shield_default$1 = new URL("power-shield-CbLKbb-D.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/power-speed.webp
var power_speed_default$1 = new URL("power-speed-Cd_RH3pK.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/reef-boat.webp
var reef_boat_default = new URL("reef-boat-DJg7DffJ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/reef-dock.webp
var reef_dock_default = new URL("reef-dock-BccS_hwc.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/reef-ice.webp
var reef_ice_default = new URL("reef-ice-1CHHQ6yP.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/reef-roller.webp
var reef_roller_default = new URL("reef-roller-ButU-gBr.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/reef-storm.webp
var reef_storm_default = new URL("reef-storm-CV812O8T.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/reef-teleport.webp
var reef_teleport_default = new URL("reef-teleport-CME0rjbS.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/shark-fx/shark.webp
var shark_default = new URL("shark-B4Rv5V6o.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/stand/back-800.webp
var back_800_default = new URL("back-800-DlMMScA9.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/stand/back.webp
var back_default = new URL("back-BdYx7qig.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/back-castle-800.webp
var back_castle_800_default = new URL("back-castle-800-BXvIgyNW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/back-castle.webp
var back_castle_default = new URL("back-castle-BtjdzxMv.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/back-ice-800.webp
var back_ice_800_default = new URL("back-ice-800-CLi9k7xH.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/back-ice.webp
var back_ice_default = new URL("back-ice-xQ2ewj_S.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/back-jungle-800.webp
var back_jungle_800_default = new URL("back-jungle-800-7ExTPDt7.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/back-jungle.webp
var back_jungle_default = new URL("back-jungle-dXrpqgCQ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/back-pirate-800.webp
var back_pirate_800_default = new URL("back-pirate-800-DdsPjEV_.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/back-pirate.webp
var back_pirate_default = new URL("back-pirate-nySkbIsH.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/court-castle-800.webp
var court_castle_800_default = new URL("court-castle-800-BIuThcrd.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/court-castle.webp
var court_castle_default = new URL("court-castle-n2tPmvyh.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/court-ice-800.webp
var court_ice_800_default = new URL("court-ice-800-UE1gEcw5.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/court-ice.webp
var court_ice_default = new URL("court-ice-Cxl3tcaq.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/court-jungle-800.webp
var court_jungle_800_default = new URL("court-jungle-800-szjU3QbW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/court-jungle.webp
var court_jungle_default = new URL("court-jungle-DXtJYpiX.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/court-pirate-800.webp
var court_pirate_800_default = new URL("court-pirate-800-oLwCxuWx.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/court-pirate.webp
var court_pirate_default = new URL("court-pirate-n-SolApG.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-castle-800.webp
var hall_castle_800_default = new URL("hall-castle-800-D_3mohX1.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-castle-wide-800.webp
var hall_castle_wide_800_default = new URL("hall-castle-wide-800-B4s1onsC.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-castle-wide.webp
var hall_castle_wide_default = new URL("hall-castle-wide-CWFBiI63.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-castle.webp
var hall_castle_default = new URL("hall-castle-Caz4mH1E.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-ice-800.webp
var hall_ice_800_default = new URL("hall-ice-800-Dtj2s4cm.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-ice-wide-800.webp
var hall_ice_wide_800_default = new URL("hall-ice-wide-800-DOym8wc5.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-ice-wide.webp
var hall_ice_wide_default = new URL("hall-ice-wide-CjacSzOp.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-ice.webp
var hall_ice_default = new URL("hall-ice-CWZ62wNZ.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-jungle-800.webp
var hall_jungle_800_default = new URL("hall-jungle-800-BL3xgTBK.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-jungle-wide-800.webp
var hall_jungle_wide_800_default = new URL("hall-jungle-wide-800-BklZ1DeD.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-jungle-wide.webp
var hall_jungle_wide_default = new URL("hall-jungle-wide-DrA7KYNH.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-jungle.webp
var hall_jungle_default = new URL("hall-jungle-BLQx3cyA.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-pirate-800.webp
var hall_pirate_800_default = new URL("hall-pirate-800-ChT2xjit.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-pirate-wide-800.webp
var hall_pirate_wide_800_default = new URL("hall-pirate-wide-800-Bfhw1gwg.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-pirate-wide.webp
var hall_pirate_wide_default = new URL("hall-pirate-wide-CjqwkEnb.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones/hall-pirate.webp
var hall_pirate_default = new URL("hall-pirate-DpUyw-Me.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/castle-ice.webp
var castle_ice_default = new URL("castle-ice-BwrLI4mN.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/castle-roller.webp
var castle_roller_default = new URL("castle-roller-DtGQopj4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/castle-storm.webp
var castle_storm_default = new URL("castle-storm-H8-Iqjf4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/castle-teleport.webp
var castle_teleport_default = new URL("castle-teleport-CFHGCaHX.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/ice-ice.webp
var ice_ice_default = new URL("ice-ice-Bkpy7YBX.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/ice-roller.webp
var ice_roller_default = new URL("ice-roller-BvfUnfgh.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/ice-storm.webp
var ice_storm_default = new URL("ice-storm-D95o_1A-.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/ice-teleport.webp
var ice_teleport_default = new URL("ice-teleport-CV5RUVAX.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/jungle-ice.webp
var jungle_ice_default = new URL("jungle-ice-BOHXG040.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/jungle-roller.webp
var jungle_roller_default = new URL("jungle-roller-DIrGXUr3.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/jungle-storm.webp
var jungle_storm_default = new URL("jungle-storm-v1EIGtYy.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/jungle-teleport.webp
var jungle_teleport_default = new URL("jungle-teleport-Bo4y5g63.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/mimic-bite.webp
var mimic_bite_default = new URL("mimic-bite-B7NF28SW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/mimic.webp
var mimic_default = new URL("mimic-UeqAhUE4.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/pirate-ice.webp
var pirate_ice_default = new URL("pirate-ice-BQzzR8Iz.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/pirate-roller.webp
var pirate_roller_default = new URL("pirate-roller-2rdx5IjU.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/pirate-storm.webp
var pirate_storm_default = new URL("pirate-storm-CiRbwxj7.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/pirate-teleport.webp
var pirate_teleport_default = new URL("pirate-teleport-O9mRHpGF.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/power-double.webp
var power_double_default = new URL("power-double-pI3Jv4pS.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/power-ear.webp
var power_ear_default = new URL("power-ear-fhOPcClo.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/power-ghost.webp
var power_ghost_default = new URL("power-ghost-B0HUB98r.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/power-seat.webp
var power_seat_default = new URL("power-seat-b_Q3kHPl.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/power-shield.webp
var power_shield_default = new URL("power-shield-pyuoHGpU.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/power-speed.webp
var power_speed_default = new URL("power-speed-o8J833yW.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/power-steal.webp
var power_steal_default = new URL("power-steal-DqZeNcDB.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/throne-gold.webp
var throne_gold_default = new URL("throne-gold-DlzJMB-r.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/throne.webp
var throne_default = new URL("throne-Cr15IkYK.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/art/paint/thrones-fx/tile.webp
var tile_default = new URL("tile-9w3_Xtk3.webp", import.meta.url).href;
//#endregion
//#region src/games/classlive/paintedArt.ts
var ART = /* #__PURE__ */ Object.assign({
	"./art/paint/back/gallery-800.webp": gallery_800_default,
	"./art/paint/back/gallery.webp": gallery_default,
	"./art/paint/back/jungle-awake-800.webp": jungle_awake_800_default,
	"./art/paint/back/jungle-awake.webp": jungle_awake_default,
	"./art/paint/back/jungle-temple-800.webp": jungle_temple_800_default,
	"./art/paint/back/jungle-temple.webp": jungle_temple_default,
	"./art/paint/back/star-sky-800.webp": star_sky_800_default,
	"./art/paint/back/star-sky.webp": star_sky_default,
	"./art/paint/clash/back-beach-800.webp": back_beach_800_default,
	"./art/paint/clash/back-beach.webp": back_beach_default,
	"./art/paint/clash/back-park-800.webp": back_park_800_default,
	"./art/paint/clash/back-park.webp": back_park_default,
	"./art/paint/clash/back-rooftops-800.webp": back_rooftops_800_default,
	"./art/paint/clash/back-rooftops.webp": back_rooftops_default,
	"./art/paint/clash/back-space-800.webp": back_space_800_default$1,
	"./art/paint/clash/back-space.webp": back_space_default$1,
	"./art/paint/clash/map-beach-800.webp": map_beach_800_default,
	"./art/paint/clash/map-beach-wide-800.webp": map_beach_wide_800_default,
	"./art/paint/clash/map-beach-wide.webp": map_beach_wide_default,
	"./art/paint/clash/map-beach.webp": map_beach_default,
	"./art/paint/clash/map-park-800.webp": map_park_800_default,
	"./art/paint/clash/map-park-wide-800.webp": map_park_wide_800_default,
	"./art/paint/clash/map-park-wide.webp": map_park_wide_default,
	"./art/paint/clash/map-park.webp": map_park_default,
	"./art/paint/clash/map-rooftops-800.webp": map_rooftops_800_default,
	"./art/paint/clash/map-rooftops-wide-800.webp": map_rooftops_wide_800_default,
	"./art/paint/clash/map-rooftops-wide.webp": map_rooftops_wide_default,
	"./art/paint/clash/map-rooftops.webp": map_rooftops_default,
	"./art/paint/clash/map-space-800.webp": map_space_800_default$1,
	"./art/paint/clash/map-space-wide-800.webp": map_space_wide_800_default$1,
	"./art/paint/clash/map-space-wide.webp": map_space_wide_default$1,
	"./art/paint/clash/map-space.webp": map_space_default$1,
	"./art/paint/clash/win-800.webp": win_800_default,
	"./art/paint/clash/win.webp": win_default,
	"./art/paint/clash-fx/fountain-beach.webp": fountain_beach_default,
	"./art/paint/clash-fx/fountain-park.webp": fountain_park_default,
	"./art/paint/clash-fx/fountain-rooftops.webp": fountain_rooftops_default,
	"./art/paint/clash-fx/fountain-space.webp": fountain_space_default,
	"./art/paint/clash-fx/golden.webp": golden_default,
	"./art/paint/clash-fx/goo-beach.webp": goo_beach_default,
	"./art/paint/clash-fx/goo-park.webp": goo_park_default,
	"./art/paint/clash-fx/goo-rooftops.webp": goo_rooftops_default,
	"./art/paint/clash-fx/goo-space.webp": goo_space_default,
	"./art/paint/clash-fx/portal.webp": portal_default,
	"./art/paint/clash-fx/power-brush.webp": power_brush_default,
	"./art/paint/clash-fx/power-cross.webp": power_cross_default,
	"./art/paint/clash-fx/power-mega.webp": power_mega_default,
	"./art/paint/clash-fx/power-speed.webp": power_speed_default$4,
	"./art/paint/clash-fx/roller-beach.webp": roller_beach_default,
	"./art/paint/clash-fx/roller-park.webp": roller_park_default,
	"./art/paint/clash-fx/roller-rooftops.webp": roller_rooftops_default,
	"./art/paint/clash-fx/roller-space.webp": roller_space_default,
	"./art/paint/clash-fx/slip-beach.webp": slip_beach_default,
	"./art/paint/clash-fx/slip-park.webp": slip_park_default,
	"./art/paint/clash-fx/slip-rooftops.webp": slip_rooftops_default,
	"./art/paint/clash-fx/slip-space.webp": slip_space_default,
	"./art/paint/clash-fx/team-blue.webp": team_blue_default,
	"./art/paint/clash-fx/team-green.webp": team_green_default,
	"./art/paint/clash-fx/team-red.webp": team_red_default,
	"./art/paint/clash-fx/team-yellow.webp": team_yellow_default,
	"./art/paint/corners/back-castle-800.webp": back_castle_800_default$1,
	"./art/paint/corners/back-castle.webp": back_castle_default$1,
	"./art/paint/corners/back-jungle-800.webp": back_jungle_800_default$1,
	"./art/paint/corners/back-jungle.webp": back_jungle_default$1,
	"./art/paint/corners/back-snow-800.webp": back_snow_800_default,
	"./art/paint/corners/back-snow.webp": back_snow_default,
	"./art/paint/corners/back-space-800.webp": back_space_800_default,
	"./art/paint/corners/back-space.webp": back_space_default,
	"./art/paint/corners/jail-castle-800.webp": jail_castle_800_default,
	"./art/paint/corners/jail-castle.webp": jail_castle_default,
	"./art/paint/corners/jail-jungle-800.webp": jail_jungle_800_default,
	"./art/paint/corners/jail-jungle.webp": jail_jungle_default,
	"./art/paint/corners/jail-snow-800.webp": jail_snow_800_default,
	"./art/paint/corners/jail-snow.webp": jail_snow_default,
	"./art/paint/corners/jail-space-800.webp": jail_space_800_default,
	"./art/paint/corners/jail-space.webp": jail_space_default,
	"./art/paint/corners/map-castle-800.webp": map_castle_800_default,
	"./art/paint/corners/map-castle-wide-800.webp": map_castle_wide_800_default,
	"./art/paint/corners/map-castle-wide.webp": map_castle_wide_default,
	"./art/paint/corners/map-castle.webp": map_castle_default,
	"./art/paint/corners/map-jungle-800.webp": map_jungle_800_default,
	"./art/paint/corners/map-jungle-wide-800.webp": map_jungle_wide_800_default,
	"./art/paint/corners/map-jungle-wide.webp": map_jungle_wide_default,
	"./art/paint/corners/map-jungle.webp": map_jungle_default,
	"./art/paint/corners/map-snow-800.webp": map_snow_800_default,
	"./art/paint/corners/map-snow-wide-800.webp": map_snow_wide_800_default,
	"./art/paint/corners/map-snow-wide.webp": map_snow_wide_default,
	"./art/paint/corners/map-snow.webp": map_snow_default,
	"./art/paint/corners/map-space-800.webp": map_space_800_default,
	"./art/paint/corners/map-space-wide-800.webp": map_space_wide_800_default,
	"./art/paint/corners/map-space-wide.webp": map_space_wide_default,
	"./art/paint/corners/map-space.webp": map_space_default,
	"./art/paint/corners-fx/castle-hole.webp": castle_hole_default,
	"./art/paint/corners-fx/castle-ice.webp": castle_ice_default$1,
	"./art/paint/corners-fx/castle-roller.webp": castle_roller_default$1,
	"./art/paint/corners-fx/castle-storm.webp": castle_storm_default$1,
	"./art/paint/corners-fx/castle-teleport.webp": castle_teleport_default$1,
	"./art/paint/corners-fx/dice-blue.webp": dice_blue_default,
	"./art/paint/corners-fx/dice-green.webp": dice_green_default,
	"./art/paint/corners-fx/dice-red.webp": dice_red_default,
	"./art/paint/corners-fx/dice-star.webp": dice_star_default,
	"./art/paint/corners-fx/dice-yellow.webp": dice_yellow_default,
	"./art/paint/corners-fx/jungle-hole.webp": jungle_hole_default,
	"./art/paint/corners-fx/jungle-ice.webp": jungle_ice_default$1,
	"./art/paint/corners-fx/jungle-roller.webp": jungle_roller_default$1,
	"./art/paint/corners-fx/jungle-storm.webp": jungle_storm_default$1,
	"./art/paint/corners-fx/jungle-teleport.webp": jungle_teleport_default$1,
	"./art/paint/corners-fx/power-crystal.webp": power_crystal_default$1,
	"./art/paint/corners-fx/power-double.webp": power_double_default$3,
	"./art/paint/corners-fx/power-ghost.webp": power_ghost_default$2,
	"./art/paint/corners-fx/power-jump.webp": power_jump_default$1,
	"./art/paint/corners-fx/power-key.webp": power_key_default$1,
	"./art/paint/corners-fx/power-shield.webp": power_shield_default$3,
	"./art/paint/corners-fx/power-speed.webp": power_speed_default$3,
	"./art/paint/corners-fx/snow-hole.webp": snow_hole_default,
	"./art/paint/corners-fx/snow-ice.webp": snow_ice_default,
	"./art/paint/corners-fx/snow-roller.webp": snow_roller_default,
	"./art/paint/corners-fx/snow-storm.webp": snow_storm_default,
	"./art/paint/corners-fx/snow-teleport.webp": snow_teleport_default,
	"./art/paint/corners-fx/space-hole.webp": space_hole_default,
	"./art/paint/corners-fx/space-ice.webp": space_ice_default,
	"./art/paint/corners-fx/space-roller.webp": space_roller_default,
	"./art/paint/corners-fx/space-storm.webp": space_storm_default,
	"./art/paint/corners-fx/space-teleport.webp": space_teleport_default,
	"./art/paint/crew/back-factory-800.webp": back_factory_800_default,
	"./art/paint/crew/back-factory.webp": back_factory_default,
	"./art/paint/crew/map-factory-800.webp": map_factory_800_default,
	"./art/paint/crew/map-factory-wide-800.webp": map_factory_wide_800_default,
	"./art/paint/crew/map-factory-wide.webp": map_factory_wide_default,
	"./art/paint/crew/map-factory.webp": map_factory_default,
	"./art/paint/crew-fx/belt.webp": belt_default,
	"./art/paint/crew-fx/canteen.webp": canteen_default,
	"./art/paint/crew-fx/dark.webp": dark_default,
	"./art/paint/crew-fx/drone.webp": drone_default,
	"./art/paint/crew-fx/machine-assembly-broken.webp": machine_assembly_broken_default,
	"./art/paint/crew-fx/machine-assembly.webp": machine_assembly_default,
	"./art/paint/crew-fx/machine-battery-broken.webp": machine_battery_broken_default,
	"./art/paint/crew-fx/machine-battery.webp": machine_battery_default,
	"./art/paint/crew-fx/machine-boiler-broken.webp": machine_boiler_broken_default,
	"./art/paint/crew-fx/machine-boiler.webp": machine_boiler_default,
	"./art/paint/crew-fx/machine-control-broken.webp": machine_control_broken_default,
	"./art/paint/crew-fx/machine-control.webp": machine_control_default,
	"./art/paint/crew-fx/machine-packer-broken.webp": machine_packer_broken_default,
	"./art/paint/crew-fx/machine-packer.webp": machine_packer_default,
	"./art/paint/crew-fx/machine-paint-broken.webp": machine_paint_broken_default,
	"./art/paint/crew-fx/machine-paint.webp": machine_paint_default,
	"./art/paint/crew-fx/machine-recycler-broken.webp": machine_recycler_broken_default,
	"./art/paint/crew-fx/machine-recycler.webp": machine_recycler_default,
	"./art/paint/crew-fx/machine-sorter-broken.webp": machine_sorter_broken_default,
	"./art/paint/crew-fx/machine-sorter.webp": machine_sorter_default,
	"./art/paint/crew-fx/meeting.webp": meeting_default,
	"./art/paint/crew-fx/power-boots.webp": power_boots_default$2,
	"./art/paint/crew-fx/power-camera.webp": power_camera_default,
	"./art/paint/crew-fx/power-toolkit.webp": power_toolkit_default,
	"./art/paint/crew-fx/role-crew.webp": role_crew_default,
	"./art/paint/crew-fx/role-glitch.webp": role_glitch_default,
	"./art/paint/crew-fx/sparks.webp": sparks_default,
	"./art/paint/ghost/back-graveyard-800.webp": back_graveyard_800_default,
	"./art/paint/ghost/back-graveyard.webp": back_graveyard_default,
	"./art/paint/ghost/back-mansion-800.webp": back_mansion_800_default,
	"./art/paint/ghost/back-mansion.webp": back_mansion_default,
	"./art/paint/ghost/back-pumpkin-800.webp": back_pumpkin_800_default,
	"./art/paint/ghost/back-pumpkin.webp": back_pumpkin_default,
	"./art/paint/ghost/back-ship-800.webp": back_ship_800_default,
	"./art/paint/ghost/back-ship.webp": back_ship_default,
	"./art/paint/ghost/map-graveyard-800.webp": map_graveyard_800_default,
	"./art/paint/ghost/map-graveyard-wide-800.webp": map_graveyard_wide_800_default,
	"./art/paint/ghost/map-graveyard-wide.webp": map_graveyard_wide_default,
	"./art/paint/ghost/map-graveyard.webp": map_graveyard_default,
	"./art/paint/ghost/map-mansion-800.webp": map_mansion_800_default,
	"./art/paint/ghost/map-mansion-wide-800.webp": map_mansion_wide_800_default,
	"./art/paint/ghost/map-mansion-wide.webp": map_mansion_wide_default,
	"./art/paint/ghost/map-mansion.webp": map_mansion_default,
	"./art/paint/ghost/map-pumpkin-800.webp": map_pumpkin_800_default,
	"./art/paint/ghost/map-pumpkin-wide-800.webp": map_pumpkin_wide_800_default,
	"./art/paint/ghost/map-pumpkin-wide.webp": map_pumpkin_wide_default,
	"./art/paint/ghost/map-pumpkin.webp": map_pumpkin_default,
	"./art/paint/ghost/map-ship-800.webp": map_ship_800_default,
	"./art/paint/ghost/map-ship-wide-800.webp": map_ship_wide_800_default,
	"./art/paint/ghost/map-ship-wide.webp": map_ship_wide_default,
	"./art/paint/ghost/map-ship.webp": map_ship_default,
	"./art/paint/ghost-fx/dash.webp": dash_default,
	"./art/paint/ghost-fx/graveyard-bats.webp": graveyard_bats_default,
	"./art/paint/ghost-fx/graveyard-crypt.webp": graveyard_crypt_default,
	"./art/paint/ghost-fx/graveyard-slow.webp": graveyard_slow_default,
	"./art/paint/ghost-fx/graveyard-stone.webp": graveyard_stone_default,
	"./art/paint/ghost-fx/graveyard-teleport.webp": graveyard_teleport_default,
	"./art/paint/ghost-fx/lantern.webp": lantern_default,
	"./art/paint/ghost-fx/mansion-bats.webp": mansion_bats_default,
	"./art/paint/ghost-fx/mansion-crypt.webp": mansion_crypt_default,
	"./art/paint/ghost-fx/mansion-slow.webp": mansion_slow_default,
	"./art/paint/ghost-fx/mansion-stone.webp": mansion_stone_default,
	"./art/paint/ghost-fx/mansion-teleport.webp": mansion_teleport_default,
	"./art/paint/ghost-fx/power-boots.webp": power_boots_default$1,
	"./art/paint/ghost-fx/power-freeze.webp": power_freeze_default$1,
	"./art/paint/ghost-fx/power-shield.webp": power_shield_default$2,
	"./art/paint/ghost-fx/pumpkin-bats.webp": pumpkin_bats_default,
	"./art/paint/ghost-fx/pumpkin-crypt.webp": pumpkin_crypt_default,
	"./art/paint/ghost-fx/pumpkin-slow.webp": pumpkin_slow_default,
	"./art/paint/ghost-fx/pumpkin-stone.webp": pumpkin_stone_default,
	"./art/paint/ghost-fx/pumpkin-teleport.webp": pumpkin_teleport_default,
	"./art/paint/ghost-fx/sheet.webp": sheet_default,
	"./art/paint/ghost-fx/ship-bats.webp": ship_bats_default,
	"./art/paint/ghost-fx/ship-crypt.webp": ship_crypt_default,
	"./art/paint/ghost-fx/ship-slow.webp": ship_slow_default,
	"./art/paint/ghost-fx/ship-stone.webp": ship_stone_default,
	"./art/paint/ghost-fx/ship-teleport.webp": ship_teleport_default,
	"./art/paint/ghost-fx/vanish.webp": vanish_default,
	"./art/paint/headsup/back-800.webp": back_800_default$3,
	"./art/paint/headsup/back.webp": back_default$3,
	"./art/paint/hearth/back-800.webp": back_800_default$2,
	"./art/paint/hearth/back.webp": back_default$2,
	"./art/paint/jail/station-castle-800.webp": station_castle_800_default,
	"./art/paint/jail/station-castle.webp": station_castle_default,
	"./art/paint/jail/station-jungle-800.webp": station_jungle_800_default,
	"./art/paint/jail/station-jungle.webp": station_jungle_default,
	"./art/paint/jail/station-snow-800.webp": station_snow_800_default,
	"./art/paint/jail/station-snow.webp": station_snow_default,
	"./art/paint/jail/station-space-800.webp": station_space_800_default,
	"./art/paint/jail/station-space.webp": station_space_default,
	"./art/paint/lava/back-dragon-800.webp": back_dragon_800_default,
	"./art/paint/lava/back-dragon.webp": back_dragon_default,
	"./art/paint/lava/back-forge-800.webp": back_forge_800_default,
	"./art/paint/lava/back-forge.webp": back_forge_default,
	"./art/paint/lava/back-planet-800.webp": back_planet_800_default,
	"./art/paint/lava/back-planet.webp": back_planet_default,
	"./art/paint/lava/back-volcano-800.webp": back_volcano_800_default,
	"./art/paint/lava/back-volcano.webp": back_volcano_default,
	"./art/paint/lava/lake-dragon-800.webp": lake_dragon_800_default,
	"./art/paint/lava/lake-dragon-wide-800.webp": lake_dragon_wide_800_default,
	"./art/paint/lava/lake-dragon-wide.webp": lake_dragon_wide_default,
	"./art/paint/lava/lake-dragon.webp": lake_dragon_default,
	"./art/paint/lava/lake-forge-800.webp": lake_forge_800_default,
	"./art/paint/lava/lake-forge-wide-800.webp": lake_forge_wide_800_default,
	"./art/paint/lava/lake-forge-wide.webp": lake_forge_wide_default,
	"./art/paint/lava/lake-forge.webp": lake_forge_default,
	"./art/paint/lava/lake-planet-800.webp": lake_planet_800_default,
	"./art/paint/lava/lake-planet-wide-800.webp": lake_planet_wide_800_default,
	"./art/paint/lava/lake-planet-wide.webp": lake_planet_wide_default,
	"./art/paint/lava/lake-planet.webp": lake_planet_default,
	"./art/paint/lava/lake-volcano-800.webp": lake_volcano_800_default,
	"./art/paint/lava/lake-volcano-wide-800.webp": lake_volcano_wide_800_default,
	"./art/paint/lava/lake-volcano-wide.webp": lake_volcano_wide_default,
	"./art/paint/lava/lake-volcano.webp": lake_volcano_default,
	"./art/paint/lava/raft-dragon.webp": raft_dragon_default,
	"./art/paint/lava/raft-forge.webp": raft_forge_default,
	"./art/paint/lava/raft-planet.webp": raft_planet_default,
	"./art/paint/lava/raft-volcano.webp": raft_volcano_default,
	"./art/paint/lava/tile-dragon-800.webp": tile_dragon_800_default,
	"./art/paint/lava/tile-dragon.webp": tile_dragon_default,
	"./art/paint/lava/tile-forge-800.webp": tile_forge_800_default,
	"./art/paint/lava/tile-forge.webp": tile_forge_default,
	"./art/paint/lava/tile-planet-800.webp": tile_planet_800_default,
	"./art/paint/lava/tile-planet.webp": tile_planet_default,
	"./art/paint/lava/tile-volcano-800.webp": tile_volcano_800_default,
	"./art/paint/lava/tile-volcano.webp": tile_volcano_default,
	"./art/paint/lava-fx/dragon-bubbles.webp": dragon_bubbles_default,
	"./art/paint/lava-fx/dragon-crust.webp": dragon_crust_default,
	"./art/paint/lava-fx/dragon-fireball.webp": dragon_fireball_default,
	"./art/paint/lava-fx/forge-bubbles.webp": forge_bubbles_default,
	"./art/paint/lava-fx/forge-crust.webp": forge_crust_default,
	"./art/paint/lava-fx/forge-fireball.webp": forge_fireball_default,
	"./art/paint/lava-fx/planet-bubbles.webp": planet_bubbles_default,
	"./art/paint/lava-fx/planet-crust.webp": planet_crust_default,
	"./art/paint/lava-fx/planet-fireball.webp": planet_fireball_default,
	"./art/paint/lava-fx/power-boots.webp": power_boots_default,
	"./art/paint/lava-fx/power-double.webp": power_double_default$2,
	"./art/paint/lava-fx/power-freeze.webp": power_freeze_default,
	"./art/paint/lava-fx/power-rope.webp": power_rope_default,
	"./art/paint/lava-fx/power-speed.webp": power_speed_default$2,
	"./art/paint/lava-fx/volcano-bubbles.webp": volcano_bubbles_default,
	"./art/paint/lava-fx/volcano-crust.webp": volcano_crust_default,
	"./art/paint/lava-fx/volcano-fireball.webp": volcano_fireball_default,
	"./art/paint/mural/balloon-800.webp": balloon_800_default,
	"./art/paint/mural/balloon.webp": balloon_default,
	"./art/paint/mural/beehive-800.webp": beehive_800_default,
	"./art/paint/mural/beehive.webp": beehive_default,
	"./art/paint/mural/butterfly-800.webp": butterfly_800_default,
	"./art/paint/mural/butterfly.webp": butterfly_default,
	"./art/paint/mural/cactus-800.webp": cactus_800_default,
	"./art/paint/mural/cactus.webp": cactus_default,
	"./art/paint/mural/castle-800.webp": castle_800_default,
	"./art/paint/mural/castle.webp": castle_default,
	"./art/paint/mural/cupcake-800.webp": cupcake_800_default,
	"./art/paint/mural/cupcake.webp": cupcake_default,
	"./art/paint/mural/dinosaur-800.webp": dinosaur_800_default,
	"./art/paint/mural/dinosaur.webp": dinosaur_default,
	"./art/paint/mural/dragon-800.webp": dragon_800_default,
	"./art/paint/mural/dragon.webp": dragon_default,
	"./art/paint/mural/elephant-800.webp": elephant_800_default,
	"./art/paint/mural/elephant.webp": elephant_default,
	"./art/paint/mural/fireengine-800.webp": fireengine_800_default,
	"./art/paint/mural/fireengine.webp": fireengine_default,
	"./art/paint/mural/frog-800.webp": frog_800_default,
	"./art/paint/mural/frog.webp": frog_default,
	"./art/paint/mural/giraffe-800.webp": giraffe_800_default,
	"./art/paint/mural/giraffe.webp": giraffe_default,
	"./art/paint/mural/guitar-800.webp": guitar_800_default,
	"./art/paint/mural/guitar.webp": guitar_default,
	"./art/paint/mural/helicopter-800.webp": helicopter_800_default,
	"./art/paint/mural/helicopter.webp": helicopter_default,
	"./art/paint/mural/icecream-800.webp": icecream_800_default,
	"./art/paint/mural/icecream.webp": icecream_default,
	"./art/paint/mural/kiwi-800.webp": kiwi_800_default,
	"./art/paint/mural/kiwi.webp": kiwi_default,
	"./art/paint/mural/lighthouse-800.webp": lighthouse_800_default,
	"./art/paint/mural/lighthouse.webp": lighthouse_default,
	"./art/paint/mural/lion-800.webp": lion_800_default,
	"./art/paint/mural/lion.webp": lion_default,
	"./art/paint/mural/octopus-800.webp": octopus_800_default,
	"./art/paint/mural/octopus.webp": octopus_default,
	"./art/paint/mural/owl-800.webp": owl_800_default,
	"./art/paint/mural/owl.webp": owl_default,
	"./art/paint/mural/panda-800.webp": panda_800_default,
	"./art/paint/mural/panda.webp": panda_default,
	"./art/paint/mural/penguin-800.webp": penguin_800_default,
	"./art/paint/mural/penguin.webp": penguin_default,
	"./art/paint/mural/pirate-800.webp": pirate_800_default,
	"./art/paint/mural/pirate.webp": pirate_default,
	"./art/paint/mural/pizza-800.webp": pizza_800_default,
	"./art/paint/mural/pizza.webp": pizza_default,
	"./art/paint/mural/pumpkin-800.webp": pumpkin_800_default,
	"./art/paint/mural/pumpkin.webp": pumpkin_default,
	"./art/paint/mural/pyramid-800.webp": pyramid_800_default,
	"./art/paint/mural/pyramid.webp": pyramid_default,
	"./art/paint/mural/robot-800.webp": robot_800_default,
	"./art/paint/mural/robot.webp": robot_default,
	"./art/paint/mural/rocket-800.webp": rocket_800_default$1,
	"./art/paint/mural/rocket.webp": rocket_default$1,
	"./art/paint/mural/shark-800.webp": shark_800_default$1,
	"./art/paint/mural/shark.webp": shark_default$2,
	"./art/paint/mural/snowman-800.webp": snowman_800_default,
	"./art/paint/mural/snowman.webp": snowman_default,
	"./art/paint/mural/submarine-800.webp": submarine_800_default,
	"./art/paint/mural/submarine.webp": submarine_default,
	"./art/paint/mural/sunflower-800.webp": sunflower_800_default,
	"./art/paint/mural/sunflower.webp": sunflower_default,
	"./art/paint/mural/tractor-800.webp": tractor_800_default,
	"./art/paint/mural/tractor.webp": tractor_default,
	"./art/paint/mural/train-800.webp": train_800_default,
	"./art/paint/mural/train.webp": train_default,
	"./art/paint/mural/treehouse-800.webp": treehouse_800_default,
	"./art/paint/mural/treehouse.webp": treehouse_default,
	"./art/paint/mural/turtle-800.webp": turtle_800_default,
	"./art/paint/mural/turtle.webp": turtle_default,
	"./art/paint/mural/unicorn-800.webp": unicorn_800_default,
	"./art/paint/mural/unicorn.webp": unicorn_default,
	"./art/paint/mural/volcano-800.webp": volcano_800_default,
	"./art/paint/mural/volcano.webp": volcano_default,
	"./art/paint/mural/whale-800.webp": whale_800_default,
	"./art/paint/mural/whale.webp": whale_default,
	"./art/paint/mural/windmill-800.webp": windmill_800_default,
	"./art/paint/mural/windmill.webp": windmill_default,
	"./art/paint/pick/clash-800.webp": clash_800_default,
	"./art/paint/pick/clash.webp": clash_default,
	"./art/paint/pick/corners-800.webp": corners_800_default,
	"./art/paint/pick/corners.webp": corners_default,
	"./art/paint/pick/crew-800.webp": crew_800_default,
	"./art/paint/pick/crew.webp": crew_default,
	"./art/paint/pick/ghost-800.webp": ghost_800_default,
	"./art/paint/pick/ghost.webp": ghost_default,
	"./art/paint/pick/hall-800.webp": hall_800_default,
	"./art/paint/pick/hall.webp": hall_default,
	"./art/paint/pick/headsup-800.webp": headsup_800_default,
	"./art/paint/pick/headsup.webp": headsup_default,
	"./art/paint/pick/hearth-800.webp": hearth_800_default,
	"./art/paint/pick/hearth.webp": hearth_default,
	"./art/paint/pick/hunt-800.webp": hunt_800_default,
	"./art/paint/pick/hunt.webp": hunt_default,
	"./art/paint/pick/jail-800.webp": jail_800_default,
	"./art/paint/pick/jail.webp": jail_default,
	"./art/paint/pick/lava-800.webp": lava_800_default,
	"./art/paint/pick/lava.webp": lava_default,
	"./art/paint/pick/mingle-800.webp": mingle_800_default,
	"./art/paint/pick/mingle.webp": mingle_default,
	"./art/paint/pick/mural-800.webp": mural_800_default,
	"./art/paint/pick/mural.webp": mural_default,
	"./art/paint/pick/relay-800.webp": relay_800_default,
	"./art/paint/pick/relay.webp": relay_default,
	"./art/paint/pick/rocket-800.webp": rocket_800_default,
	"./art/paint/pick/rocket.webp": rocket_default,
	"./art/paint/pick/serpent-800.webp": serpent_800_default,
	"./art/paint/pick/serpent.webp": serpent_default,
	"./art/paint/pick/shark-800.webp": shark_800_default,
	"./art/paint/pick/shark.webp": shark_default$1,
	"./art/paint/pick/stand-800.webp": stand_800_default,
	"./art/paint/pick/stand.webp": stand_default,
	"./art/paint/pick/stars-800.webp": stars_800_default,
	"./art/paint/pick/stars.webp": stars_default,
	"./art/paint/pick/thrones-800.webp": thrones_800_default,
	"./art/paint/pick/thrones.webp": thrones_default,
	"./art/paint/relay/back-800.webp": back_800_default$1,
	"./art/paint/relay/back.webp": back_default$1,
	"./art/paint/relay/bird-blue.webp": bird_blue_default,
	"./art/paint/relay/bird-green.webp": bird_green_default,
	"./art/paint/relay/bird-orange.webp": bird_orange_default,
	"./art/paint/relay/bird-purple.webp": bird_purple_default,
	"./art/paint/relay/bird-red.webp": bird_red_default,
	"./art/paint/relay/bird-yellow.webp": bird_yellow_default,
	"./art/paint/relay/bird.webp": bird_default,
	"./art/paint/relay/bunting.webp": bunting_default,
	"./art/paint/relay/cloud.webp": cloud_default,
	"./art/paint/relay/fx-clear.webp": fx_clear_default,
	"./art/paint/relay/fx-fog.webp": fx_fog_default,
	"./art/paint/relay/fx-ghost.webp": fx_ghost_default,
	"./art/paint/relay/fx-magnet.webp": fx_magnet_default,
	"./art/paint/relay/fx-mini.webp": fx_mini_default,
	"./art/paint/relay/fx-narrow.webp": fx_narrow_default,
	"./art/paint/relay/fx-shield.webp": fx_shield_default,
	"./art/paint/relay/fx-slow.webp": fx_slow_default,
	"./art/paint/relay/fx-tailwind.webp": fx_tailwind_default,
	"./art/paint/relay/fx-wall.webp": fx_wall_default,
	"./art/paint/relay/fx-wide.webp": fx_wide_default,
	"./art/paint/relay/fx-wind.webp": fx_wind_default,
	"./art/paint/relay/nest.webp": nest_default,
	"./art/paint/relay/race-wide-800.webp": race_wide_800_default,
	"./art/paint/relay/race-wide.webp": race_wide_default,
	"./art/paint/serpent/burst.webp": burst_default,
	"./art/paint/serpent/coil.webp": coil_default,
	"./art/paint/serpent/head-asleep.webp": head_asleep_default,
	"./art/paint/serpent/head-awake.webp": head_awake_default,
	"./art/paint/serpent/plate.webp": plate_default,
	"./art/paint/serpent/skin.webp": skin_default,
	"./art/paint/serpent/tablet.webp": tablet_default,
	"./art/paint/serpent/tail.webp": tail_default,
	"./art/paint/shark/back-icy-800.webp": back_icy_800_default,
	"./art/paint/shark/back-icy.webp": back_icy_default,
	"./art/paint/shark/back-lagoon-800.webp": back_lagoon_800_default,
	"./art/paint/shark/back-lagoon.webp": back_lagoon_default,
	"./art/paint/shark/back-pirate-800.webp": back_pirate_800_default$1,
	"./art/paint/shark/back-pirate.webp": back_pirate_default$1,
	"./art/paint/shark/back-reef-800.webp": back_reef_800_default,
	"./art/paint/shark/back-reef.webp": back_reef_default,
	"./art/paint/shark/cave-icy-800.webp": cave_icy_800_default,
	"./art/paint/shark/cave-icy.webp": cave_icy_default,
	"./art/paint/shark/cave-lagoon-800.webp": cave_lagoon_800_default,
	"./art/paint/shark/cave-lagoon.webp": cave_lagoon_default,
	"./art/paint/shark/cave-pirate-800.webp": cave_pirate_800_default,
	"./art/paint/shark/cave-pirate.webp": cave_pirate_default,
	"./art/paint/shark/cave-reef-800.webp": cave_reef_800_default,
	"./art/paint/shark/cave-reef.webp": cave_reef_default,
	"./art/paint/shark/map-icy-800.webp": map_icy_800_default,
	"./art/paint/shark/map-icy-wide-800.webp": map_icy_wide_800_default,
	"./art/paint/shark/map-icy-wide.webp": map_icy_wide_default,
	"./art/paint/shark/map-icy.webp": map_icy_default,
	"./art/paint/shark/map-lagoon-800.webp": map_lagoon_800_default,
	"./art/paint/shark/map-lagoon-wide-800.webp": map_lagoon_wide_800_default,
	"./art/paint/shark/map-lagoon-wide.webp": map_lagoon_wide_default,
	"./art/paint/shark/map-lagoon.webp": map_lagoon_default,
	"./art/paint/shark/map-pirate-800.webp": map_pirate_800_default,
	"./art/paint/shark/map-pirate-wide-800.webp": map_pirate_wide_800_default,
	"./art/paint/shark/map-pirate-wide.webp": map_pirate_wide_default,
	"./art/paint/shark/map-pirate.webp": map_pirate_default,
	"./art/paint/shark/map-reef-800.webp": map_reef_800_default,
	"./art/paint/shark/map-reef-wide-800.webp": map_reef_wide_800_default,
	"./art/paint/shark/map-reef-wide.webp": map_reef_wide_default,
	"./art/paint/shark/map-reef.webp": map_reef_default,
	"./art/paint/shark-fx/fin.webp": fin_default,
	"./art/paint/shark-fx/icy-boat.webp": icy_boat_default,
	"./art/paint/shark-fx/icy-dock.webp": icy_dock_default,
	"./art/paint/shark-fx/icy-ice.webp": icy_ice_default,
	"./art/paint/shark-fx/icy-roller.webp": icy_roller_default,
	"./art/paint/shark-fx/icy-storm.webp": icy_storm_default,
	"./art/paint/shark-fx/icy-teleport.webp": icy_teleport_default,
	"./art/paint/shark-fx/lagoon-boat.webp": lagoon_boat_default,
	"./art/paint/shark-fx/lagoon-dock.webp": lagoon_dock_default,
	"./art/paint/shark-fx/lagoon-ice.webp": lagoon_ice_default,
	"./art/paint/shark-fx/lagoon-roller.webp": lagoon_roller_default,
	"./art/paint/shark-fx/lagoon-storm.webp": lagoon_storm_default,
	"./art/paint/shark-fx/lagoon-teleport.webp": lagoon_teleport_default,
	"./art/paint/shark-fx/pirate-boat.webp": pirate_boat_default,
	"./art/paint/shark-fx/pirate-dock.webp": pirate_dock_default,
	"./art/paint/shark-fx/pirate-ice.webp": pirate_ice_default$1,
	"./art/paint/shark-fx/pirate-roller.webp": pirate_roller_default$1,
	"./art/paint/shark-fx/pirate-storm.webp": pirate_storm_default$1,
	"./art/paint/shark-fx/pirate-teleport.webp": pirate_teleport_default$1,
	"./art/paint/shark-fx/power-crystal.webp": power_crystal_default,
	"./art/paint/shark-fx/power-double.webp": power_double_default$1,
	"./art/paint/shark-fx/power-ghost.webp": power_ghost_default$1,
	"./art/paint/shark-fx/power-jump.webp": power_jump_default,
	"./art/paint/shark-fx/power-key.webp": power_key_default,
	"./art/paint/shark-fx/power-shield.webp": power_shield_default$1,
	"./art/paint/shark-fx/power-speed.webp": power_speed_default$1,
	"./art/paint/shark-fx/reef-boat.webp": reef_boat_default,
	"./art/paint/shark-fx/reef-dock.webp": reef_dock_default,
	"./art/paint/shark-fx/reef-ice.webp": reef_ice_default,
	"./art/paint/shark-fx/reef-roller.webp": reef_roller_default,
	"./art/paint/shark-fx/reef-storm.webp": reef_storm_default,
	"./art/paint/shark-fx/reef-teleport.webp": reef_teleport_default,
	"./art/paint/shark-fx/shark.webp": shark_default,
	"./art/paint/stand/back-800.webp": back_800_default,
	"./art/paint/stand/back.webp": back_default,
	"./art/paint/thrones/back-castle-800.webp": back_castle_800_default,
	"./art/paint/thrones/back-castle.webp": back_castle_default,
	"./art/paint/thrones/back-ice-800.webp": back_ice_800_default,
	"./art/paint/thrones/back-ice.webp": back_ice_default,
	"./art/paint/thrones/back-jungle-800.webp": back_jungle_800_default,
	"./art/paint/thrones/back-jungle.webp": back_jungle_default,
	"./art/paint/thrones/back-pirate-800.webp": back_pirate_800_default,
	"./art/paint/thrones/back-pirate.webp": back_pirate_default,
	"./art/paint/thrones/court-castle-800.webp": court_castle_800_default,
	"./art/paint/thrones/court-castle.webp": court_castle_default,
	"./art/paint/thrones/court-ice-800.webp": court_ice_800_default,
	"./art/paint/thrones/court-ice.webp": court_ice_default,
	"./art/paint/thrones/court-jungle-800.webp": court_jungle_800_default,
	"./art/paint/thrones/court-jungle.webp": court_jungle_default,
	"./art/paint/thrones/court-pirate-800.webp": court_pirate_800_default,
	"./art/paint/thrones/court-pirate.webp": court_pirate_default,
	"./art/paint/thrones/hall-castle-800.webp": hall_castle_800_default,
	"./art/paint/thrones/hall-castle-wide-800.webp": hall_castle_wide_800_default,
	"./art/paint/thrones/hall-castle-wide.webp": hall_castle_wide_default,
	"./art/paint/thrones/hall-castle.webp": hall_castle_default,
	"./art/paint/thrones/hall-ice-800.webp": hall_ice_800_default,
	"./art/paint/thrones/hall-ice-wide-800.webp": hall_ice_wide_800_default,
	"./art/paint/thrones/hall-ice-wide.webp": hall_ice_wide_default,
	"./art/paint/thrones/hall-ice.webp": hall_ice_default,
	"./art/paint/thrones/hall-jungle-800.webp": hall_jungle_800_default,
	"./art/paint/thrones/hall-jungle-wide-800.webp": hall_jungle_wide_800_default,
	"./art/paint/thrones/hall-jungle-wide.webp": hall_jungle_wide_default,
	"./art/paint/thrones/hall-jungle.webp": hall_jungle_default,
	"./art/paint/thrones/hall-pirate-800.webp": hall_pirate_800_default,
	"./art/paint/thrones/hall-pirate-wide-800.webp": hall_pirate_wide_800_default,
	"./art/paint/thrones/hall-pirate-wide.webp": hall_pirate_wide_default,
	"./art/paint/thrones/hall-pirate.webp": hall_pirate_default,
	"./art/paint/thrones-fx/castle-ice.webp": castle_ice_default,
	"./art/paint/thrones-fx/castle-roller.webp": castle_roller_default,
	"./art/paint/thrones-fx/castle-storm.webp": castle_storm_default,
	"./art/paint/thrones-fx/castle-teleport.webp": castle_teleport_default,
	"./art/paint/thrones-fx/ice-ice.webp": ice_ice_default,
	"./art/paint/thrones-fx/ice-roller.webp": ice_roller_default,
	"./art/paint/thrones-fx/ice-storm.webp": ice_storm_default,
	"./art/paint/thrones-fx/ice-teleport.webp": ice_teleport_default,
	"./art/paint/thrones-fx/jungle-ice.webp": jungle_ice_default,
	"./art/paint/thrones-fx/jungle-roller.webp": jungle_roller_default,
	"./art/paint/thrones-fx/jungle-storm.webp": jungle_storm_default,
	"./art/paint/thrones-fx/jungle-teleport.webp": jungle_teleport_default,
	"./art/paint/thrones-fx/mimic-bite.webp": mimic_bite_default,
	"./art/paint/thrones-fx/mimic.webp": mimic_default,
	"./art/paint/thrones-fx/pirate-ice.webp": pirate_ice_default,
	"./art/paint/thrones-fx/pirate-roller.webp": pirate_roller_default,
	"./art/paint/thrones-fx/pirate-storm.webp": pirate_storm_default,
	"./art/paint/thrones-fx/pirate-teleport.webp": pirate_teleport_default,
	"./art/paint/thrones-fx/power-double.webp": power_double_default,
	"./art/paint/thrones-fx/power-ear.webp": power_ear_default,
	"./art/paint/thrones-fx/power-ghost.webp": power_ghost_default,
	"./art/paint/thrones-fx/power-seat.webp": power_seat_default,
	"./art/paint/thrones-fx/power-shield.webp": power_shield_default,
	"./art/paint/thrones-fx/power-speed.webp": power_speed_default,
	"./art/paint/thrones-fx/power-steal.webp": power_steal_default,
	"./art/paint/thrones-fx/throne-gold.webp": throne_gold_default,
	"./art/paint/thrones-fx/throne.webp": throne_default,
	"./art/paint/thrones-fx/tile.webp": tile_default
});
/** `painted('mural', 'whale')` or `painted('back', 'star-sky', true)` (the 800 px copy). */
function painted(folder, file, small = false) {
	return ART[`./art/paint/${folder}/${file}${small ? "-800" : ""}.webp`] ?? ART[`./art/paint/${folder}/${file}.webp`] ?? null;
}
//#endregion
//#region src/games/classlive/StarSky.tsx
/**
* Star Web's night sky (docs/CLASSLIVE-PLAN.md section 2): the anchor fact glowing in the middle, seven arms of stars,
* constellation lines for lit arms, a line-art sky creature and the supernova. It only draws what the screen says
* (no wrong answers exist in the screen data). Moving parts are CSS transform/opacity animations (projector.css).
*/
var import_jsx_runtime = require_jsx_runtime();
/** A pupil token colour (0 to 11). */
var PLAYER_COLOURS = Array.from({ length: 12 }, (_, i) => `hsl(${(i * 30 + 200) % 360} 85% 68%)`);
var rnd = (n) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
var FIELD = [
	0,
	1,
	2
].map((layer) => Array.from({ length: 34 - layer * 8 }, (_, i) => ({
	x: rnd(i * 3 + layer * 101) * 100,
	y: rnd(i * 7 + layer * 53 + 1) * 100,
	s: 1 + layer * .9 + rnd(i + layer) * 1.2,
	d: rnd(i * 11 + layer) * 6,
	t: 2.5 + rnd(i * 5 + layer * 9) * 4
})));
var NightBackdrop = (0, import_react.memo)(function NightBackdrop() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-back",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "cl-back__glow" }),
			FIELD.map((dots, layer) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `cl-field cl-field--${layer}`,
				children: dots.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
					className: "cl-dot",
					style: {
						left: `${d.x}%`,
						top: `${d.y}%`,
						width: d.s,
						height: d.s,
						animationDelay: `${d.d}s`,
						animationDuration: `${d.t}s`
					}
				}, i))
			}, layer)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { className: "cl-shoot cl-shoot--a" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { className: "cl-shoot cl-shoot--b" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { className: "cl-shoot cl-shoot--c" })
		]
	});
});
function Whale() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className: "cl-whale__svg",
		viewBox: "0 0 420 220",
		fill: "none",
		stroke: "#9be7ff",
		strokeWidth: "3",
		strokeLinecap: "round",
		strokeLinejoin: "round",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			className: "cl-whale__lines",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M22 118 C50 50 170 28 266 66 C310 84 336 104 372 86 L398 52 M372 86 L402 124 C360 140 322 136 292 124 C196 188 66 180 22 118 Z" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M120 150 C150 190 190 200 214 176 C190 176 150 166 120 150 Z" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M70 126 C130 150 210 150 282 124",
					opacity: "0.55"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M150 62 C150 40 170 28 160 8 M150 62 C140 38 124 30 130 10",
					opacity: "0.7"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "82",
					cy: "104",
					r: "5",
					fill: "#9be7ff"
				}),
				[
					[50, 120],
					[110, 62],
					[200, 38],
					[266, 66],
					[292, 124],
					[372, 86],
					[214, 176],
					[120, 150],
					[398, 52],
					[402, 124]
				].map(([x, y], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: x,
					cy: y,
					r: "4.5",
					fill: "#fff",
					stroke: "none"
				}, i))
			]
		})
	});
}
var clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
var TOP = 60;
var BOTTOM = 64;
function shapeOf(w, h, stars) {
	const small = Math.min(w, h);
	const labelFs = clamp(small * .03, 12, 24);
	const cx = w / 2;
	const cy = TOP + (h - TOP - BOTTOM) / 2;
	const sideRoom = clamp(w * .07, 24, 110);
	const rx = Math.max(60, w / 2 - sideRoom - 10);
	const ry = Math.max(60, (h - TOP - BOTTOM) / 2 - labelFs - 14);
	const density = clamp(1.15 - Math.max(1, ...ARMS.map((a) => stars.filter((s) => s.arm === a).length)) / 45, .55, 1);
	const base = clamp(small * .0105, 5, 11) * density;
	const textFs = clamp(small * .02, 9, 15) * density;
	const arms = ARMS.map((arm, i) => {
		const angle = -Math.PI / 2 + i * 2 * Math.PI / ARMS.length;
		const spots = stars.filter((s) => s.arm === arm).sort((a, b) => a.id - b.id).map((star, k) => {
			const f = .44 + .5 * (1 - Math.exp(-k / 2.6));
			const pat = [
				0,
				.55,
				-.55,
				1,
				-1
			][k % 5];
			const jit = (star.id * 37 % 11 - 5) / 5;
			const delta = pat * (.05 + .2 * f) + jit * .02;
			const a = angle + delta;
			const ff = f + jit * .012;
			return {
				star,
				x: cx + Math.cos(a) * rx * ff,
				y: cy + Math.sin(a) * ry * ff,
				r: base * (1 + .12 * Math.min(star.glow, 6))
			};
		});
		const lx = cx + Math.cos(angle) * rx * 1.02;
		const ly = cy + Math.sin(angle) * ry * 1.02;
		const half = labelFs * 4.2;
		return {
			arm,
			angle,
			tip: {
				x: cx + Math.cos(angle) * rx * .97,
				y: cy + Math.sin(angle) * ry * .97
			},
			label: {
				x: clamp(lx, half + 4, w - half - 4),
				y: ly + (Math.sin(angle) < -.3 ? -8 : Math.sin(angle) > .3 ? labelFs + 6 : labelFs / 3)
			},
			spots,
			lit: spots.length >= ARM_GOAL[arm]
		};
	});
	return {
		w,
		h,
		cx,
		cy,
		anchorR: clamp(small * .04, 14, 40),
		fs: clamp(Math.min(w * .06, h * .05), 17, 46),
		textFs,
		showText: w >= 560,
		labelFs,
		arms
	};
}
/** Where a new star flies in from: an edge of the screen, chosen from its number. */
function startOf(id, spot, w, h) {
	const edge = id % 4;
	const along = rnd(id + 3);
	const x = edge === 1 ? w + 40 : edge === 3 ? -40 : .1 * w + along * .8 * w;
	const y = edge === 0 ? -40 : edge === 2 ? h + 40 : .1 * h + along * .8 * h;
	return {
		dx: Math.round(x - spot.x),
		dy: Math.round(y - spot.y)
	};
}
function useSize() {
	const ref = (0, import_react.useRef)(null);
	const [size, setSize] = (0, import_react.useState)({
		w: 0,
		h: 0
	});
	(0, import_react.useLayoutEffect)(() => {
		const el = ref.current;
		if (!el) return;
		const read = () => setSize({
			w: el.clientWidth,
			h: el.clientHeight
		});
		read();
		const ro = new ResizeObserver(read);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	return [ref, size];
}
function StarSky({ game, fresh, arriving, pulsing, drawing, swim, over, nova, onPick }) {
	const [ref, { w, h }] = useSize();
	const shape = (0, import_react.useMemo)(() => w && h ? shapeOf(w, h, game.stars) : null, [
		w,
		h,
		game.stars
	]);
	const spot = game.spotlight;
	const spotSpot = shape && spot !== null ? shape.arms.flatMap((a) => a.spots).find((s) => s.star.id === spot) : void 0;
	const { x, y, p } = game.anchor;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cl-sky",
		ref,
		children: [
			(swim || over && game.creature) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `cl-whale ${swim ? "cl-whale--swim" : "cl-whale--still"}`,
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cl-whale__bob",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Whale, {})
				})
			}),
			shape && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				className: "cl-sky__svg",
				width: w,
				height: h,
				viewBox: `0 0 ${w} ${h}`,
				role: "img",
				"aria-label": `Star Web sky: ${game.stars.length} stars around ${x} times ${y} equals ${p}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [ARMS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
						id: `cl-g-${a}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "0%",
								stopColor: ARM_COLOURS[a],
								stopOpacity: "0.95"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "35%",
								stopColor: ARM_COLOURS[a],
								stopOpacity: "0.35"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "100%",
								stopColor: ARM_COLOURS[a],
								stopOpacity: "0"
							})
						]
					}, a)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
						id: "cl-g-anchor",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "0%",
								stopColor: "#fff7d1",
								stopOpacity: "1"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "25%",
								stopColor: "#ffd54a",
								stopOpacity: "0.7"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "60%",
								stopColor: "#ff9f43",
								stopOpacity: "0.22"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "100%",
								stopColor: "#ff9f43",
								stopOpacity: "0"
							})
						]
					})] }),
					shape.arms.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						className: "cl-spoke",
						x1: shape.cx,
						y1: shape.cy,
						x2: a.tip.x,
						y2: a.tip.y,
						stroke: ARM_COLOURS[a.arm]
					}, `s-${a.arm}`)),
					shape.arms.map((a) => a.lit && a.spots.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
						className: `cl-line ${drawing.has(a.arm) ? "cl-line--draw" : ""}`,
						pathLength: 1,
						points: [`${shape.cx},${shape.cy}`, ...a.spots.map((s) => `${s.x},${s.y}`)].join(" "),
						stroke: ARM_COLOURS[a.arm]
					}, `l-${a.arm}`) : null),
					spotSpot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						className: "cl-beam",
						x1: shape.cx,
						y1: shape.cy,
						x2: spotSpot.x,
						y2: spotSpot.y,
						pathLength: 1
					}, `sp-${spot}`),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "cl-anchor",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: shape.cx,
								cy: shape.cy,
								r: shape.anchorR * 4.2,
								fill: "url(#cl-g-anchor)",
								className: "cl-anchor__halo"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								className: "cl-anchor__spark",
								d: sparkle(shape.cx, shape.cy, shape.anchorR * 1.7, shape.anchorR * .22),
								fill: "#fff7d1"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: shape.cx,
								cy: shape.cy,
								r: shape.anchorR * .62,
								fill: "#fffbe6"
							})
						]
					}),
					nova > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { children: [
						0,
						1,
						2
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						className: "cl-ring",
						cx: shape.cx,
						cy: shape.cy,
						r: Math.min(w, h) * .3,
						style: { animationDelay: `${i * .35}s` }
					}, i)) }, nova),
					shape.arms.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
						className: `cl-armlabel ${a.lit ? "cl-armlabel--lit" : ""} ${drawing.has(a.arm) ? "cl-armlabel--pop" : ""}`,
						x: a.label.x,
						y: a.label.y,
						textAnchor: "middle",
						fontSize: shape.labelFs,
						fill: ARM_COLOURS[a.arm],
						children: [ARM_NAMES[a.arm], /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tspan", {
							className: "cl-armlabel__n",
							dx: shape.labelFs * .4,
							children: `${a.spots.length} / ${ARM_GOAL[a.arm]}`
						})]
					}, `t-${a.arm}`)),
					shape.arms.flatMap((a) => a.spots.map((s) => {
						const arriv = arriving.has(s.star.id);
						const { dx, dy } = arriv ? startOf(s.star.id, s, w, h) : {
							dx: 0,
							dy: 0
						};
						const left = s.x < shape.cx;
						const trail = Math.min(1, 240 / (Math.hypot(dx, dy) || 1));
						const rr = spot === s.star.id ? s.r * 1.8 : s.r;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
							transform: `translate(${s.x} ${s.y})`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								className: `cl-star ${arriv ? "cl-star--arrive" : ""} ${pulsing.has(s.star.id) ? "cl-star--pulse" : ""}`,
								style: {
									["--dx"]: `${dx}px`,
									["--dy"]: `${dy}px`
								},
								onClick: onPick ? () => onPick(s.star.id) : void 0,
								role: onPick ? "button" : void 0,
								"aria-label": onPick ? `Show ${s.star.text}` : void 0,
								children: [
									arriv && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										className: "cl-trail",
										x1: 0,
										y1: 0,
										x2: dx * trail,
										y2: dy * trail,
										stroke: ARM_COLOURS[a.arm]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										r: Math.max(rr * 6, 18),
										fill: "transparent"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
										className: "cl-star__twinkle",
										style: { animationDelay: `${s.star.id % 9 * .4}s` },
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
												r: rr * (3.6 + Math.min(s.star.glow, 6) * .25),
												fill: `url(#cl-g-${a.arm})`
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												d: sparkle(0, 0, rr * 2.1, rr * .28),
												fill: "#fff"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
												r: rr * .75,
												fill: "#fff"
											})
										]
									}),
									shape.showText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										className: "cl-star__text",
										x: left ? -rr - 5 : rr + 5,
										y: shape.textFs * .35,
										textAnchor: left ? "end" : "start",
										fontSize: shape.textFs,
										fill: ARM_COLOURS[a.arm],
										children: s.star.text
									}),
									fresh[s.star.id] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										className: "cl-star__who",
										x: 0,
										y: rr * 2.4 + shape.textFs * 1.1,
										textAnchor: "middle",
										fontSize: shape.textFs * 1.35,
										children: fresh[s.star.id]
									})
								]
							})
						}, s.star.id);
					})),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						className: "cl-anchor__text",
						x: shape.cx,
						y: shape.cy + shape.anchorR * 1.5 + shape.fs * .9,
						textAnchor: "middle",
						fontSize: shape.fs,
						children: `${x} × ${y} = ${p}`
					})
				]
			}),
			nova > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cl-flash",
				"aria-hidden": "true"
			}, `f${nova}`)
		]
	});
}
/** A four-point sparkle path centred on (x, y): long points `r`, waist `n`. */
function sparkle(x, y, r, n) {
	return `M${x} ${y - r} L${x + n} ${y - n} L${x + r} ${y} L${x + n} ${y + n} L${x} ${y + r} L${x - n} ${y + n} L${x - r} ${y} L${x - n} ${y - n} Z`;
}
//#endregion
export { ARM_COLOURS as a, useHeldLag as c, painted as i, PLAYER_COLOURS as n, ARM_HINTS as o, StarSky as r, lagHint as s, NightBackdrop as t };
