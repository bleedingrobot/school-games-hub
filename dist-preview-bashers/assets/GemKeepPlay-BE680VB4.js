import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Jo as REFUSALS, Ko as COLOUR_INFO, Yo as TEXT, qo as COLOUR_NAMES } from "./registry-CrLE76EO.js";
import { q as TimesTables } from "./ladder-DXE0-xb9.js";
import { t as NO_LADDER } from "./place-3nR5JgA_.js";
import { a as groupByPack, i as focusNote, l as makeFocusPack, n as currentFocus$1, o as hasFocus, r as focusKey, t as AUTO_FOCUS } from "./focus-BKraHPbi.js";
import { i as nzToday } from "./unlimited-D6gB6xjU.js";
import { C as worldOf, S as keyRightNeeded, _ as SPECIALS, a as combineProblem, b as STEP, d as CAVE, f as ENEMIES, g as MATHS, h as MANA, i as combineCost, l as shotStats, m as HEALTH_PER_WAVE, n as COLOURS, o as combined, p as GEM, r as bookKey, t as BASIC_COLOURS, u as BOSSES, v as SPEEDS, x as TOWER, y as STARS } from "./gems-DYn9c8Ny.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { a as useMusic, i as trackUrl } from "./music-FT9h0hzh.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { i as tryFetchMyFocus } from "./focus-DrfIQcIq.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { a as KeyBadge, i as useStoryOnce, n as StoryBook, o as useGameKeys, r as useStories, t as StoryShelf } from "./kit-Bej5Vtz7.js";
import { _ as needsWorld2, a as flushQueue, d as ENDLESS, f as ENDLESS_LEVEL, g as heroicLevel, h as bookGem, l as DEFAULT_SETTINGS, m as NO_EXTRAS, o as loadGemKeep, p as KEEP_LOOKS, s as saveCopy, t as enqueue, u as BOOK_KEYS } from "./gemKeep-BWkGF_kB.js";
import { t as CAMPAIGN } from "./levels-BH3VBaCF.js";
import { t as showingPack } from "./claim-Y0npbySI.js";
//#region shared/gem-keep/tale.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/** One a level, in campaign order. */
var TALE_GOALS = [
	{ kind: "noLeaks" },
	{
		kind: "noColour",
		colour: "red"
	},
	{
		kind: "maxTowers",
		n: 8
	},
	{
		kind: "noColour",
		colour: "blue"
	},
	{
		kind: "maxLeaks",
		n: 2
	},
	{
		kind: "keepAtLeast",
		n: 80
	},
	{
		kind: "noColour",
		colour: "green"
	},
	{
		kind: "maxTowers",
		n: 11
	},
	{
		kind: "noColour",
		colour: "yellow"
	},
	{
		kind: "keepAtLeast",
		n: 50
	},
	{
		kind: "maxLeaks",
		n: 3
	},
	{
		kind: "noColour",
		colour: "red"
	},
	{
		kind: "maxTowers",
		n: 10
	},
	{
		kind: "keepAtLeast",
		n: 70
	},
	{
		kind: "noColour",
		colour: "purple"
	},
	{
		kind: "maxTowers",
		n: 12
	},
	{
		kind: "noColour",
		colour: "green"
	},
	{
		kind: "maxLeaks",
		n: 3
	},
	{
		kind: "keepAtLeast",
		n: 60
	},
	{
		kind: "keepAtLeast",
		n: 50
	}
];
/** The goal in a few words, for the level's title bar and the map. */
function taleWords(goal) {
	switch (goal.kind) {
		case "noLeaks": return "Don't let a single enemy reach the Keep";
		case "maxLeaks": return `Let no more than ${goal.n} enemies reach the Keep`;
		case "maxTowers": return `Build no more than ${goal.n} towers`;
		case "noColour": return `Win with no ${goal.colour} gems in your towers`;
		case "keepAtLeast": return `Finish with the Keep at ${goal.n} or more`;
	}
}
/** Did this won level meet the goal? */
function taleMet(goal, state) {
	if (state.phase !== "won") return false;
	switch (goal.kind) {
		case "noLeaks": return state.stats.leaked === 0;
		case "maxLeaks": return state.stats.leaked <= goal.n;
		case "maxTowers": return state.towers.length <= goal.n;
		case "noColour": return !state.towers.some((t) => t.gem?.colours.includes(goal.colour));
		case "keepAtLeast": return state.keep >= goal.n;
	}
}
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-1-1-800.webp?url
var gemkeep_chapter_1_1_800_default = new URL("gemkeep-chapter-1-1-800-CF0OZQEL.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-1-1.webp?url
var gemkeep_chapter_1_1_default = new URL("gemkeep-chapter-1-1-tpZlI_WV.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-10-1-800.webp?url
var gemkeep_chapter_10_1_800_default = new URL("gemkeep-chapter-10-1-800-C1qnrgSo.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-10-1.webp?url
var gemkeep_chapter_10_1_default = new URL("gemkeep-chapter-10-1-DXeD2YC0.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-11-1-800.webp?url
var gemkeep_chapter_11_1_800_default = new URL("gemkeep-chapter-11-1-800-BwM5gDJx.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-11-1.webp?url
var gemkeep_chapter_11_1_default = new URL("gemkeep-chapter-11-1-D3QY_ReV.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-12-1-800.webp?url
var gemkeep_chapter_12_1_800_default = new URL("gemkeep-chapter-12-1-800-ywrxBuk-.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-12-1.webp?url
var gemkeep_chapter_12_1_default = new URL("gemkeep-chapter-12-1-B0P6vfVo.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-13-1-800.webp?url
var gemkeep_chapter_13_1_800_default = new URL("gemkeep-chapter-13-1-800-IUn6BKbh.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-13-1.webp?url
var gemkeep_chapter_13_1_default = new URL("gemkeep-chapter-13-1-CBKudWjP.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-14-1-800.webp?url
var gemkeep_chapter_14_1_800_default = new URL("gemkeep-chapter-14-1-800-DvqH55Ar.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-14-1.webp?url
var gemkeep_chapter_14_1_default = new URL("gemkeep-chapter-14-1-BtfHnbEY.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-15-1-800.webp?url
var gemkeep_chapter_15_1_800_default = new URL("gemkeep-chapter-15-1-800-Cp0d5y20.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-15-1.webp?url
var gemkeep_chapter_15_1_default = new URL("gemkeep-chapter-15-1-BZCt7ldf.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-16-1-800.webp?url
var gemkeep_chapter_16_1_800_default = new URL("gemkeep-chapter-16-1-800-D-QQbO8a.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-16-1.webp?url
var gemkeep_chapter_16_1_default = new URL("gemkeep-chapter-16-1-zW1THtvd.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-17-1-800.webp?url
var gemkeep_chapter_17_1_800_default = new URL("gemkeep-chapter-17-1-800-DwVjzpni.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-17-1.webp?url
var gemkeep_chapter_17_1_default = new URL("gemkeep-chapter-17-1-Bdg5NyKK.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-18-1-800.webp?url
var gemkeep_chapter_18_1_800_default = new URL("gemkeep-chapter-18-1-800-D9eGiY2l.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-18-1.webp?url
var gemkeep_chapter_18_1_default = new URL("gemkeep-chapter-18-1-CHYtL1l9.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-19-1-800.webp?url
var gemkeep_chapter_19_1_800_default = new URL("gemkeep-chapter-19-1-800-CmGmnGdY.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-19-1.webp?url
var gemkeep_chapter_19_1_default = new URL("gemkeep-chapter-19-1-D2g-uYRW.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-2-1-800.webp?url
var gemkeep_chapter_2_1_800_default = new URL("gemkeep-chapter-2-1-800-CSHE6Fqk.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-2-1.webp?url
var gemkeep_chapter_2_1_default = new URL("gemkeep-chapter-2-1-xUnrqUHV.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-20-1-800.webp?url
var gemkeep_chapter_20_1_800_default = new URL("gemkeep-chapter-20-1-800-CAOshGE3.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-20-1.webp?url
var gemkeep_chapter_20_1_default = new URL("gemkeep-chapter-20-1-BUi85CXt.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-3-1-800.webp?url
var gemkeep_chapter_3_1_800_default = new URL("gemkeep-chapter-3-1-800-CSxjHFmj.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-3-1.webp?url
var gemkeep_chapter_3_1_default = new URL("gemkeep-chapter-3-1-C0kNbn6U.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-4-1-800.webp?url
var gemkeep_chapter_4_1_800_default = new URL("gemkeep-chapter-4-1-800-BafTYsIa.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-4-1.webp?url
var gemkeep_chapter_4_1_default = new URL("gemkeep-chapter-4-1-CNmr5k4S.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-5-1-800.webp?url
var gemkeep_chapter_5_1_800_default = new URL("gemkeep-chapter-5-1-800-CCzOByYU.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-5-1.webp?url
var gemkeep_chapter_5_1_default = new URL("gemkeep-chapter-5-1-Da6_8hN8.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-6-1-800.webp?url
var gemkeep_chapter_6_1_800_default = new URL("gemkeep-chapter-6-1-800-CxHJkLbV.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-6-1.webp?url
var gemkeep_chapter_6_1_default = new URL("gemkeep-chapter-6-1-BfTtt3WN.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-7-1-800.webp?url
var gemkeep_chapter_7_1_800_default = new URL("gemkeep-chapter-7-1-800-BxxnixZY.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-7-1.webp?url
var gemkeep_chapter_7_1_default = new URL("gemkeep-chapter-7-1-bblJJTDV.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-8-1-800.webp?url
var gemkeep_chapter_8_1_800_default = new URL("gemkeep-chapter-8-1-800-Bk4ny6D-.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-8-1.webp?url
var gemkeep_chapter_8_1_default = new URL("gemkeep-chapter-8-1-CIk5z44G.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-9-1-800.webp?url
var gemkeep_chapter_9_1_800_default = new URL("gemkeep-chapter-9-1-800-C0yjdbJr.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-chapter-9-1.webp?url
var gemkeep_chapter_9_1_default = new URL("gemkeep-chapter-9-1-0-A6IiVG.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-1-800.webp?url
var gemkeep_ending_1_800_default = new URL("gemkeep-ending-1-800-CDM8OEn4.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-1.webp?url
var gemkeep_ending_1_default = new URL("gemkeep-ending-1-CAcM7ovu.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-2-1-800.webp?url
var gemkeep_ending_2_1_800_default = new URL("gemkeep-ending-2-1-800-BZAoDbYD.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-2-1.webp?url
var gemkeep_ending_2_1_default = new URL("gemkeep-ending-2-1--Tu2zh-g.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-2-2-800.webp?url
var gemkeep_ending_2_2_800_default = new URL("gemkeep-ending-2-2-800-DnWAV2Uw.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-2-2.webp?url
var gemkeep_ending_2_2_default = new URL("gemkeep-ending-2-2-C-w2Zwhp.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-2-3-800.webp?url
var gemkeep_ending_2_3_800_default = new URL("gemkeep-ending-2-3-800-8KPjgBdz.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-2-3.webp?url
var gemkeep_ending_2_3_default = new URL("gemkeep-ending-2-3-fWDeDEmI.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-2-800.webp?url
var gemkeep_ending_2_800_default = new URL("gemkeep-ending-2-800-BieuN1Qq.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-2.webp?url
var gemkeep_ending_2_default = new URL("gemkeep-ending-2-BB4-4czQ.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-3-800.webp?url
var gemkeep_ending_3_800_default = new URL("gemkeep-ending-3-800-CNIAZ6bT.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-ending-3.webp?url
var gemkeep_ending_3_default = new URL("gemkeep-ending-3-cOoaiAJ3.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-opening-1-800.webp?url
var gemkeep_opening_1_800_default = new URL("gemkeep-opening-1-800-BSWeKeBn.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-opening-1.webp?url
var gemkeep_opening_1_default = new URL("gemkeep-opening-1-6mgppRpG.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-opening-2-800.webp?url
var gemkeep_opening_2_800_default = new URL("gemkeep-opening-2-800-D45pI6Vm.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-opening-2.webp?url
var gemkeep_opening_2_default = new URL("gemkeep-opening-2-l3Kj_gYV.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-opening-3-800.webp?url
var gemkeep_opening_3_800_default = new URL("gemkeep-opening-3-800-wFiCUNYQ.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-opening-3.webp?url
var gemkeep_opening_3_default = new URL("gemkeep-opening-3-DPa2ubnX.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-1-1-800.webp?url
var gemkeep_tale_1_1_800_default = new URL("gemkeep-tale-1-1-800-Bl9FYk06.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-1-1.webp?url
var gemkeep_tale_1_1_default = new URL("gemkeep-tale-1-1-Co9cCOK2.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-10-1-800.webp?url
var gemkeep_tale_10_1_800_default = new URL("gemkeep-tale-10-1-800-CzdS_qBT.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-10-1.webp?url
var gemkeep_tale_10_1_default = new URL("gemkeep-tale-10-1-Df-BIehJ.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-11-1-800.webp?url
var gemkeep_tale_11_1_800_default = new URL("gemkeep-tale-11-1-800-DUK5PsB4.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-11-1.webp?url
var gemkeep_tale_11_1_default = new URL("gemkeep-tale-11-1-79MNHEgz.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-12-1-800.webp?url
var gemkeep_tale_12_1_800_default = new URL("gemkeep-tale-12-1-800-6Yidh86a.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-12-1.webp?url
var gemkeep_tale_12_1_default = new URL("gemkeep-tale-12-1-Cwgk97MQ.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-13-1-800.webp?url
var gemkeep_tale_13_1_800_default = new URL("gemkeep-tale-13-1-800-2a_BXWj1.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-13-1.webp?url
var gemkeep_tale_13_1_default = new URL("gemkeep-tale-13-1-BupJmiip.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-14-1-800.webp?url
var gemkeep_tale_14_1_800_default = new URL("gemkeep-tale-14-1-800-XHyGr_L6.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-14-1.webp?url
var gemkeep_tale_14_1_default = new URL("gemkeep-tale-14-1-Cc-u_mgS.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-15-1-800.webp?url
var gemkeep_tale_15_1_800_default = new URL("gemkeep-tale-15-1-800-BGwGm20n.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-15-1.webp?url
var gemkeep_tale_15_1_default = new URL("gemkeep-tale-15-1-C5DOi7Xr.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-16-1-800.webp?url
var gemkeep_tale_16_1_800_default = new URL("gemkeep-tale-16-1-800-DBmon-Fh.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-16-1.webp?url
var gemkeep_tale_16_1_default = new URL("gemkeep-tale-16-1-BdQ8S8yy.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-17-1-800.webp?url
var gemkeep_tale_17_1_800_default = new URL("gemkeep-tale-17-1-800-Bk1AHiOr.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-17-1.webp?url
var gemkeep_tale_17_1_default = new URL("gemkeep-tale-17-1-CKjNnKv4.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-18-1-800.webp?url
var gemkeep_tale_18_1_800_default = new URL("gemkeep-tale-18-1-800-sKpfsoxo.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-18-1.webp?url
var gemkeep_tale_18_1_default = new URL("gemkeep-tale-18-1-D_cEbnnm.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-19-1-800.webp?url
var gemkeep_tale_19_1_800_default = new URL("gemkeep-tale-19-1-800-5k7EyA9g.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-19-1.webp?url
var gemkeep_tale_19_1_default = new URL("gemkeep-tale-19-1-B4NwXNsV.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-2-1-800.webp?url
var gemkeep_tale_2_1_800_default = new URL("gemkeep-tale-2-1-800-CLwKTdNY.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-2-1.webp?url
var gemkeep_tale_2_1_default = new URL("gemkeep-tale-2-1-PX4wRJSP.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-20-1-800.webp?url
var gemkeep_tale_20_1_800_default = new URL("gemkeep-tale-20-1-800-BbNTxJKO.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-20-1.webp?url
var gemkeep_tale_20_1_default = new URL("gemkeep-tale-20-1-D_wuYi8H.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-3-1-800.webp?url
var gemkeep_tale_3_1_800_default = new URL("gemkeep-tale-3-1-800-CJA_jmIo.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-3-1.webp?url
var gemkeep_tale_3_1_default = new URL("gemkeep-tale-3-1-Cz4xNZCB.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-4-1-800.webp?url
var gemkeep_tale_4_1_800_default = new URL("gemkeep-tale-4-1-800-DQm8n4UW.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-4-1.webp?url
var gemkeep_tale_4_1_default = new URL("gemkeep-tale-4-1-D57yt9KB.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-5-1-800.webp?url
var gemkeep_tale_5_1_800_default = new URL("gemkeep-tale-5-1-800-BeYZG3Kk.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-5-1.webp?url
var gemkeep_tale_5_1_default = new URL("gemkeep-tale-5-1-BJ4ktOV7.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-6-1-800.webp?url
var gemkeep_tale_6_1_800_default = new URL("gemkeep-tale-6-1-800-CbQMHq8X.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-6-1.webp?url
var gemkeep_tale_6_1_default = new URL("gemkeep-tale-6-1-DmUv2CoW.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-7-1-800.webp?url
var gemkeep_tale_7_1_800_default = new URL("gemkeep-tale-7-1-800-CrD3jtrK.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-7-1.webp?url
var gemkeep_tale_7_1_default = new URL("gemkeep-tale-7-1-DC9BtjpJ.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-8-1-800.webp?url
var gemkeep_tale_8_1_800_default = new URL("gemkeep-tale-8-1-800-NT-NkxGv.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-8-1.webp?url
var gemkeep_tale_8_1_default = new URL("gemkeep-tale-8-1-C0m3xW5V.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-9-1-800.webp?url
var gemkeep_tale_9_1_800_default = new URL("gemkeep-tale-9-1-800-DMoWx3m8.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-tale-9-1.webp?url
var gemkeep_tale_9_1_default = new URL("gemkeep-tale-9-1-CJQKG5LC.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-thief-1-800.webp?url
var gemkeep_thief_1_800_default = new URL("gemkeep-thief-1-800-NJSDfgk9.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-thief-1.webp?url
var gemkeep_thief_1_default = new URL("gemkeep-thief-1-OnPMO7rI.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-thief-2-800.webp?url
var gemkeep_thief_2_800_default = new URL("gemkeep-thief-2-800-W9HnfM2N.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-thief-2.webp?url
var gemkeep_thief_2_default = new URL("gemkeep-thief-2-Di_TzvZa.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-thief-3-800.webp?url
var gemkeep_thief_3_800_default = new URL("gemkeep-thief-3-800-CB-Bnda6.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-thief-3.webp?url
var gemkeep_thief_3_default = new URL("gemkeep-thief-3-B-FoZBJv.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-thief-4-800.webp?url
var gemkeep_thief_4_800_default = new URL("gemkeep-thief-4-800-1Imzg6Wu.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/story/gemkeep-thief-4.webp?url
var gemkeep_thief_4_default = new URL("gemkeep-thief-4-ga_Z21RZ.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/stories.ts
var FILES$1 = /* #__PURE__ */ Object.assign({
	"./art/story/gemkeep-chapter-1-1-800.webp": gemkeep_chapter_1_1_800_default,
	"./art/story/gemkeep-chapter-1-1.webp": gemkeep_chapter_1_1_default,
	"./art/story/gemkeep-chapter-10-1-800.webp": gemkeep_chapter_10_1_800_default,
	"./art/story/gemkeep-chapter-10-1.webp": gemkeep_chapter_10_1_default,
	"./art/story/gemkeep-chapter-11-1-800.webp": gemkeep_chapter_11_1_800_default,
	"./art/story/gemkeep-chapter-11-1.webp": gemkeep_chapter_11_1_default,
	"./art/story/gemkeep-chapter-12-1-800.webp": gemkeep_chapter_12_1_800_default,
	"./art/story/gemkeep-chapter-12-1.webp": gemkeep_chapter_12_1_default,
	"./art/story/gemkeep-chapter-13-1-800.webp": gemkeep_chapter_13_1_800_default,
	"./art/story/gemkeep-chapter-13-1.webp": gemkeep_chapter_13_1_default,
	"./art/story/gemkeep-chapter-14-1-800.webp": gemkeep_chapter_14_1_800_default,
	"./art/story/gemkeep-chapter-14-1.webp": gemkeep_chapter_14_1_default,
	"./art/story/gemkeep-chapter-15-1-800.webp": gemkeep_chapter_15_1_800_default,
	"./art/story/gemkeep-chapter-15-1.webp": gemkeep_chapter_15_1_default,
	"./art/story/gemkeep-chapter-16-1-800.webp": gemkeep_chapter_16_1_800_default,
	"./art/story/gemkeep-chapter-16-1.webp": gemkeep_chapter_16_1_default,
	"./art/story/gemkeep-chapter-17-1-800.webp": gemkeep_chapter_17_1_800_default,
	"./art/story/gemkeep-chapter-17-1.webp": gemkeep_chapter_17_1_default,
	"./art/story/gemkeep-chapter-18-1-800.webp": gemkeep_chapter_18_1_800_default,
	"./art/story/gemkeep-chapter-18-1.webp": gemkeep_chapter_18_1_default,
	"./art/story/gemkeep-chapter-19-1-800.webp": gemkeep_chapter_19_1_800_default,
	"./art/story/gemkeep-chapter-19-1.webp": gemkeep_chapter_19_1_default,
	"./art/story/gemkeep-chapter-2-1-800.webp": gemkeep_chapter_2_1_800_default,
	"./art/story/gemkeep-chapter-2-1.webp": gemkeep_chapter_2_1_default,
	"./art/story/gemkeep-chapter-20-1-800.webp": gemkeep_chapter_20_1_800_default,
	"./art/story/gemkeep-chapter-20-1.webp": gemkeep_chapter_20_1_default,
	"./art/story/gemkeep-chapter-3-1-800.webp": gemkeep_chapter_3_1_800_default,
	"./art/story/gemkeep-chapter-3-1.webp": gemkeep_chapter_3_1_default,
	"./art/story/gemkeep-chapter-4-1-800.webp": gemkeep_chapter_4_1_800_default,
	"./art/story/gemkeep-chapter-4-1.webp": gemkeep_chapter_4_1_default,
	"./art/story/gemkeep-chapter-5-1-800.webp": gemkeep_chapter_5_1_800_default,
	"./art/story/gemkeep-chapter-5-1.webp": gemkeep_chapter_5_1_default,
	"./art/story/gemkeep-chapter-6-1-800.webp": gemkeep_chapter_6_1_800_default,
	"./art/story/gemkeep-chapter-6-1.webp": gemkeep_chapter_6_1_default,
	"./art/story/gemkeep-chapter-7-1-800.webp": gemkeep_chapter_7_1_800_default,
	"./art/story/gemkeep-chapter-7-1.webp": gemkeep_chapter_7_1_default,
	"./art/story/gemkeep-chapter-8-1-800.webp": gemkeep_chapter_8_1_800_default,
	"./art/story/gemkeep-chapter-8-1.webp": gemkeep_chapter_8_1_default,
	"./art/story/gemkeep-chapter-9-1-800.webp": gemkeep_chapter_9_1_800_default,
	"./art/story/gemkeep-chapter-9-1.webp": gemkeep_chapter_9_1_default,
	"./art/story/gemkeep-ending-1-800.webp": gemkeep_ending_1_800_default,
	"./art/story/gemkeep-ending-1.webp": gemkeep_ending_1_default,
	"./art/story/gemkeep-ending-2-1-800.webp": gemkeep_ending_2_1_800_default,
	"./art/story/gemkeep-ending-2-1.webp": gemkeep_ending_2_1_default,
	"./art/story/gemkeep-ending-2-2-800.webp": gemkeep_ending_2_2_800_default,
	"./art/story/gemkeep-ending-2-2.webp": gemkeep_ending_2_2_default,
	"./art/story/gemkeep-ending-2-3-800.webp": gemkeep_ending_2_3_800_default,
	"./art/story/gemkeep-ending-2-3.webp": gemkeep_ending_2_3_default,
	"./art/story/gemkeep-ending-2-800.webp": gemkeep_ending_2_800_default,
	"./art/story/gemkeep-ending-2.webp": gemkeep_ending_2_default,
	"./art/story/gemkeep-ending-3-800.webp": gemkeep_ending_3_800_default,
	"./art/story/gemkeep-ending-3.webp": gemkeep_ending_3_default,
	"./art/story/gemkeep-opening-1-800.webp": gemkeep_opening_1_800_default,
	"./art/story/gemkeep-opening-1.webp": gemkeep_opening_1_default,
	"./art/story/gemkeep-opening-2-800.webp": gemkeep_opening_2_800_default,
	"./art/story/gemkeep-opening-2.webp": gemkeep_opening_2_default,
	"./art/story/gemkeep-opening-3-800.webp": gemkeep_opening_3_800_default,
	"./art/story/gemkeep-opening-3.webp": gemkeep_opening_3_default,
	"./art/story/gemkeep-tale-1-1-800.webp": gemkeep_tale_1_1_800_default,
	"./art/story/gemkeep-tale-1-1.webp": gemkeep_tale_1_1_default,
	"./art/story/gemkeep-tale-10-1-800.webp": gemkeep_tale_10_1_800_default,
	"./art/story/gemkeep-tale-10-1.webp": gemkeep_tale_10_1_default,
	"./art/story/gemkeep-tale-11-1-800.webp": gemkeep_tale_11_1_800_default,
	"./art/story/gemkeep-tale-11-1.webp": gemkeep_tale_11_1_default,
	"./art/story/gemkeep-tale-12-1-800.webp": gemkeep_tale_12_1_800_default,
	"./art/story/gemkeep-tale-12-1.webp": gemkeep_tale_12_1_default,
	"./art/story/gemkeep-tale-13-1-800.webp": gemkeep_tale_13_1_800_default,
	"./art/story/gemkeep-tale-13-1.webp": gemkeep_tale_13_1_default,
	"./art/story/gemkeep-tale-14-1-800.webp": gemkeep_tale_14_1_800_default,
	"./art/story/gemkeep-tale-14-1.webp": gemkeep_tale_14_1_default,
	"./art/story/gemkeep-tale-15-1-800.webp": gemkeep_tale_15_1_800_default,
	"./art/story/gemkeep-tale-15-1.webp": gemkeep_tale_15_1_default,
	"./art/story/gemkeep-tale-16-1-800.webp": gemkeep_tale_16_1_800_default,
	"./art/story/gemkeep-tale-16-1.webp": gemkeep_tale_16_1_default,
	"./art/story/gemkeep-tale-17-1-800.webp": gemkeep_tale_17_1_800_default,
	"./art/story/gemkeep-tale-17-1.webp": gemkeep_tale_17_1_default,
	"./art/story/gemkeep-tale-18-1-800.webp": gemkeep_tale_18_1_800_default,
	"./art/story/gemkeep-tale-18-1.webp": gemkeep_tale_18_1_default,
	"./art/story/gemkeep-tale-19-1-800.webp": gemkeep_tale_19_1_800_default,
	"./art/story/gemkeep-tale-19-1.webp": gemkeep_tale_19_1_default,
	"./art/story/gemkeep-tale-2-1-800.webp": gemkeep_tale_2_1_800_default,
	"./art/story/gemkeep-tale-2-1.webp": gemkeep_tale_2_1_default,
	"./art/story/gemkeep-tale-20-1-800.webp": gemkeep_tale_20_1_800_default,
	"./art/story/gemkeep-tale-20-1.webp": gemkeep_tale_20_1_default,
	"./art/story/gemkeep-tale-3-1-800.webp": gemkeep_tale_3_1_800_default,
	"./art/story/gemkeep-tale-3-1.webp": gemkeep_tale_3_1_default,
	"./art/story/gemkeep-tale-4-1-800.webp": gemkeep_tale_4_1_800_default,
	"./art/story/gemkeep-tale-4-1.webp": gemkeep_tale_4_1_default,
	"./art/story/gemkeep-tale-5-1-800.webp": gemkeep_tale_5_1_800_default,
	"./art/story/gemkeep-tale-5-1.webp": gemkeep_tale_5_1_default,
	"./art/story/gemkeep-tale-6-1-800.webp": gemkeep_tale_6_1_800_default,
	"./art/story/gemkeep-tale-6-1.webp": gemkeep_tale_6_1_default,
	"./art/story/gemkeep-tale-7-1-800.webp": gemkeep_tale_7_1_800_default,
	"./art/story/gemkeep-tale-7-1.webp": gemkeep_tale_7_1_default,
	"./art/story/gemkeep-tale-8-1-800.webp": gemkeep_tale_8_1_800_default,
	"./art/story/gemkeep-tale-8-1.webp": gemkeep_tale_8_1_default,
	"./art/story/gemkeep-tale-9-1-800.webp": gemkeep_tale_9_1_800_default,
	"./art/story/gemkeep-tale-9-1.webp": gemkeep_tale_9_1_default,
	"./art/story/gemkeep-thief-1-800.webp": gemkeep_thief_1_800_default,
	"./art/story/gemkeep-thief-1.webp": gemkeep_thief_1_default,
	"./art/story/gemkeep-thief-2-800.webp": gemkeep_thief_2_800_default,
	"./art/story/gemkeep-thief-2.webp": gemkeep_thief_2_default,
	"./art/story/gemkeep-thief-3-800.webp": gemkeep_thief_3_800_default,
	"./art/story/gemkeep-thief-3.webp": gemkeep_thief_3_default,
	"./art/story/gemkeep-thief-4-800.webp": gemkeep_thief_4_800_default,
	"./art/story/gemkeep-thief-4.webp": gemkeep_thief_4_default
});
function art(id, n) {
	const wide = FILES$1[`./art/story/${id}-${n}.webp`];
	return wide ? {
		wide,
		small: FILES$1[`./art/story/${id}-${n}-800.webp`] ?? wide
	} : void 0;
}
function story(id, title, pages) {
	return {
		id,
		title,
		pages: pages.map((p, i) => ({
			title: p.title,
			text: p.text,
			art: art(id, i + 1),
			standIn: {
				emoji: p.emoji,
				sky: p.sky
			}
		}))
	};
}
var OPENING = story("gemkeep-opening", "The Keeper's Tale", [
	{
		title: "The last gems",
		emoji: "💎",
		sky: ["#0c1424", "#3a5a8a"],
		text: "At the top of Crystal Valley stands the Keep. Inside, the last magic gems glow, keeping the whole valley green and warm."
	},
	{
		title: "Warlord Mudtooth",
		emoji: "👹",
		sky: ["#1a1410", "#5a4a3a"],
		text: "Far over the hills, Warlord Mudtooth hears about the gems. He wants them all for his crown, so he calls his Grey Horde."
	},
	{
		title: "You are the Keeper",
		emoji: "🗝️",
		sky: ["#14100c", "#7a5a2a"],
		text: "The old Keeper is ready to rest, and hands you the big iron key. \"Build towers, set the gems, and keep the valley safe.\""
	}
]);
/** Before each level the first time: Mudtooth's next move, and the reason for its Tale challenge. Index = level. */
var CHAPTERS = [
	{
		title: "Scouts in the valley",
		emoji: "👀",
		sky: ["#0c1a10", "#3a6a3a"],
		text: "Mudtooth's scouts are creeping up the valley to count your towers. Don't let a single one reach the Keep and run home to tell."
	},
	{
		title: "Dry hay",
		emoji: "🌾",
		sky: ["#1a1808", "#8a7a2a"],
		text: "Every barn in the meadow is full of dry hay. One spark and it would all go up in flames. Keep the red fire gems out of your towers."
	},
	{
		title: "The wobbly bridge",
		emoji: "🌉",
		sky: ["#0c1820", "#3a6a7a"],
		text: "The only bridge over the river is old and wobbly. Too many towers and it will tip into the water. Build no more than 8."
	},
	{
		title: "The blocked cave",
		emoji: "🪨",
		sky: ["#14120e", "#5a5048"],
		text: "A rockfall has blocked the cave where the blue frost crystals grow. You will have to win this one without any blue gems."
	},
	{
		title: "Hiding in the woods",
		emoji: "🌳",
		sky: ["#0c140a", "#3a5a2a"],
		text: "Families from the villages are hiding in the woods beside the road. Let no more than 2 enemies past, so nobody finds them."
	},
	{
		title: "The drummers",
		emoji: "🥁",
		sky: ["#1a1010", "#6a3a2a"],
		text: "Mudtooth's drummers bang on the Keep's wall as they march past. Keep the wall strong: finish with the Keep at 80 or more."
	},
	{
		title: "Frozen mushrooms",
		emoji: "🍄",
		sky: ["#101a24", "#6a8aa4"],
		text: "Up on Frost Ridge, the poison mushrooms are frozen solid, so the green gems have no power. Win without any green gems."
	},
	{
		title: "Wood for the gates",
		emoji: "🚪",
		sky: ["#18120c", "#6a4a2a"],
		text: "The gate-keepers need wood to fix the Twin Gates. Build no more than 11 towers, so there is plenty left over."
	},
	{
		title: "Lightning",
		emoji: "⚡",
		sky: ["#10101a", "#4a4a7a"],
		text: "Lightning crackles over the peaks. Yellow gems would pull it down onto your own towers. Leave the yellow gems out."
	},
	{
		title: "Mudtooth himself",
		emoji: "🏰",
		sky: ["#140c0c", "#6a2a2a"],
		text: "Mudtooth himself has come, with every soldier he has left. The Keep's old wall is cracked. Finish with the Keep at 50 or more."
	},
	{
		title: "Bat messengers",
		emoji: "🦇",
		sky: ["#0e0a1c", "#4a3a7a"],
		text: "The Gem Thief's bats carry messages down to his hideout. Let no more than 3 get past, so he can't hear you coming."
	},
	{
		title: "Puffball spores",
		emoji: "🍄",
		sky: ["#120a18", "#6a3a6a"],
		text: "The giant puffballs are full of fizzy spores. One spark and they go BANG. Keep the red fire gems out of your towers."
	},
	{
		title: "The old bridge",
		emoji: "🌉",
		sky: ["#0c0c18", "#3a3a6a"],
		text: "Bat Bridge is made of old crumbly stone. Build no more than 10 towers or it might fall into the dark."
	},
	{
		title: "Echoes",
		emoji: "⛏️",
		sky: ["#120e0a", "#5a4a3a"],
		text: "Every bump in the mine echoes all the way to the Thief. Keep the Keep strong: finish at 70 or more."
	},
	{
		title: "The glow fish",
		emoji: "🐟",
		sky: ["#081420", "#2a6a8a"],
		text: "Tiny glow fish live in Crystal Lake. Lightning in the water would scare them. Win without purple gems."
	},
	{
		title: "Tangled roots",
		emoji: "🌳",
		sky: ["#0c1208", "#3a5a2a"],
		text: "The tree roots are holding up the cave roof. Build no more than 12 towers, so you don't cut too many."
	},
	{
		title: "Boiling bog",
		emoji: "🌋",
		sky: ["#1a0a06", "#8a3a1a"],
		text: "Near the lava, green poison bubbles boil over and make a terrible smell. Win without green gems."
	},
	{
		title: "The forge fires",
		emoji: "🔥",
		sky: ["#140806", "#6a2a14"],
		text: "The Thief's forge is dark and full of tricks. Let no more than 3 enemies reach the Keep."
	},
	{
		title: "Ice everywhere",
		emoji: "🧊",
		sky: ["#0a1420", "#4a7aa4"],
		text: "The Frozen Deep is slippery and cold. Keep the Keep warm and strong: finish at 60 or more."
	},
	{
		title: "The Heart Chamber",
		emoji: "❤️",
		sky: ["#1a0610", "#7a1a3a"],
		text: "The Heart Gem glows on a stone table, and the Gem Thief is waiting. Finish with the Keep at 50 or more to win it back."
	}
];
/** For winning each Tale challenge: the story's next beat. */
var TALES = [
	{
		title: "Nobody counted",
		emoji: "🤫",
		sky: ["#0c1a10", "#4a7a4a"],
		text: "Not one scout got home. Mudtooth stamps his foot. \"How many towers? Nobody knows how many towers!\""
	},
	{
		title: "Strawberries",
		emoji: "🍓",
		sky: ["#1a1808", "#9a8a3a"],
		text: "The hay is safe. The farmers bring you a basket of strawberries and promise to ring the bell if the Horde comes back."
	},
	{
		title: "The otters help",
		emoji: "🦦",
		sky: ["#0c1820", "#4a8a9a"],
		text: "The bridge still stands. The river otters patch it with sticks, and the Horde's rafts get stuck in the mud."
	},
	{
		title: "A secret note",
		emoji: "📜",
		sky: ["#14120e", "#7a6a58"],
		text: "The miners dig out the blue cave and find a note a soldier dropped. Mudtooth has a secret plan for the Two Rivers."
	},
	{
		title: "Safe and sound",
		emoji: "🏡",
		sky: ["#0c140a", "#4a7a3a"],
		text: "The families come out of the woods, safe and sound, cheering. Their grandad gives you a horn to call them if you ever need help."
	},
	{
		title: "Drums down",
		emoji: "🥁",
		sky: ["#1a1010", "#8a4a2a"],
		text: "The wall hardly has a scratch. The drummers look at each other, drop their drums, and walk home."
	},
	{
		title: "The mushrooms wake",
		emoji: "🤧",
		sky: ["#101a24", "#7a9a6a"],
		text: "Behind you the ice melts. The mushrooms wake up and sneeze green dust all over the Horde's backs. Achoo!"
	},
	{
		title: "One road left",
		emoji: "🛡️",
		sky: ["#18120c", "#8a6a3a"],
		text: "Spare wood mends both gates. Now only one road leads to the Keep, and Mudtooth is running out of soldiers."
	},
	{
		title: "Bonk! Bonk!",
		emoji: "🌩️",
		sky: ["#10101a", "#6a6aaa"],
		text: "The lightning finds the two bosses' tall metal helmets instead. Bonk! Bonk! They slide all the way down the mountain on their shields."
	},
	{
		title: "The wall holds",
		emoji: "🏰",
		sky: ["#140c0c", "#8a5a2a"],
		text: "The cracked old wall holds. Mudtooth stares up at the Keep, still standing, its gems still glowing. He has nothing left to send."
	},
	{
		title: "Not a squeak",
		emoji: "🤫",
		sky: ["#0e0a1c", "#5a4a9a"],
		text: "Only a few bats got through, and they forgot their messages. The Gem Thief still has no idea you are coming."
	},
	{
		title: "No bang",
		emoji: "🎈",
		sky: ["#120a18", "#8a5a8a"],
		text: "Not one puffball popped. The mushroom folk wave their caps and show you a secret path deeper down."
	},
	{
		title: "Still standing",
		emoji: "🪨",
		sky: ["#0c0c18", "#5a5a8a"],
		text: "The bridge creaks, but it holds. On the far side you find a dropped mitten with a gem stuck to it. The Thief was here!"
	},
	{
		title: "Quiet as a mouse",
		emoji: "🐭",
		sky: ["#120e0a", "#7a6a58"],
		text: "The old miners give you a lantern and a map. \"His hideout is past the lake,\" they whisper."
	},
	{
		title: "Rockjaw grumbles",
		emoji: "🦫",
		sky: ["#081420", "#4a8aaa"],
		text: "Rockjaw the Mole King dusts off his crown. \"Fine! The Thief promised me shiny gems, but he never paid me anyway.\""
	},
	{
		title: "The roots help",
		emoji: "🌱",
		sky: ["#0c1208", "#5a7a3a"],
		text: "The happy roots wriggle aside and open a tunnel straight down. You can feel warm air coming up from below."
	},
	{
		title: "Fresh air",
		emoji: "🌬️",
		sky: ["#1a0a06", "#aa5a2a"],
		text: "The bog stays calm. The lava snakes bow politely, and one of them points the way to the forge."
	},
	{
		title: "The forge goes cold",
		emoji: "🔨",
		sky: ["#140806", "#8a4a2a"],
		text: "You find the Thief's workshop full of stolen gems. You send them all home to their owners, one by one."
	},
	{
		title: "Warm and cosy",
		emoji: "☕",
		sky: ["#0a1420", "#6a9ac4"],
		text: "The ice melts a little. Behind it is a glowing red door, warm to touch. The Heart Chamber is just beyond."
	},
	{
		title: "The Heart Gem",
		emoji: "💖",
		sky: ["#1a0610", "#aa3a5a"],
		text: "The Gem Thief drops the Heart Gem. \"All right, all right, you win!\" It glows so brightly the whole cave lights up."
	}
];
/** World 2 opens: level 10's Level Key is passed, and the Gem Thief strikes. */
var THIEF = story("gemkeep-thief", "The Gem Thief", [
	{
		title: "A party at the Keep",
		emoji: "🎉",
		sky: ["#14100c", "#7a5a2a"],
		text: "The valley is safe and everyone is having a party. On top of the Keep, the Heart Gem glows brighter than ever."
	},
	{
		title: "A crack in the floor",
		emoji: "🕳️",
		sky: ["#0e0a1c", "#3a2a5a"],
		text: "Then the floor cracks open. Out pops someone in a black mask, holding a sack. \"Ooh, shiny!\" he giggles."
	},
	{
		title: "Gone!",
		emoji: "🦹",
		sky: ["#120614", "#5a1a3a"],
		text: "He grabs the Heart Gem and dives back down the hole. \"Catch me if you can!\" It is the Gem Thief!"
	},
	{
		title: "Into the Underdeep",
		emoji: "🔦",
		sky: ["#0a0a14", "#2a3a5a"],
		text: "Without the Heart Gem, the Keep will slowly go dark. Grab a lantern, Keeper. Into the caves below!"
	}
]);
/** All of World 2's Tale challenges won. */
var ENDING_2 = story("gemkeep-ending-2", "Home Again", [
	{
		title: "Back on top",
		emoji: "💎",
		sky: ["#14100c", "#9a7a2a"],
		text: "You carry the Heart Gem up out of the caves and set it back on top of the Keep. The whole valley glows again."
	},
	{
		title: "Sorry",
		emoji: "🦹",
		sky: ["#120614", "#7a3a5a"],
		text: "The Gem Thief says sorry and gives back everything he took. He even promises to only collect shiny pebbles from now on."
	},
	{
		title: "A new page",
		emoji: "📖",
		sky: ["#1a1408", "#9a7a2a"],
		text: "Your name gets a second page in the big book of Keepers: \"Keeper of the Underdeep.\""
	}
]);
var ENDING = story("gemkeep-ending", "The End of the Tale", [
	{
		title: "Mudtooth gives up",
		emoji: "🪨",
		sky: ["#14100c", "#5a4a3a"],
		text: "Mudtooth sits down on a rock. \"I'm tired,\" he says. \"My feet hurt. And I don't even like gems that much.\""
	},
	{
		title: "Going home",
		emoji: "🚶",
		sky: ["#1a140c", "#7a6a4a"],
		text: "The Grey Horde packs up and trudges home over the hills, grumbling. A few of them even wave goodbye."
	},
	{
		title: "The book of Keepers",
		emoji: "📖",
		sky: ["#1a1408", "#9a7a2a"],
		text: "The whole valley has a party. Your name goes into the big book of Keepers, and the gems glow brighter than ever."
	}
]);
var chapterId = (i) => `gemkeep-chapter-${i + 1}`;
var taleId = (i) => `gemkeep-tale-${i + 1}`;
var chapterStory = (i) => story(chapterId(i), CAMPAIGN[i]?.name ?? `Level ${i + 1}`, [CHAPTERS[i]]);
var taleStory = (i) => story(taleId(i), TALES[i].title, [TALES[i]]);
[...CHAPTERS.map((_, i) => chapterStory(i)), ...TALES.map((_, i) => taleStory(i))];
var WORLD = 10;
var worldWon = (won, world) => Array.from({ length: WORLD }, (_, k) => won(k + (world - 1) * WORLD)).every(Boolean);
/** The Tale shelf: chapters reached, Tales won, each world's ending once its ten are won; the Gem Thief once World 2 opens. */
function taleShelf(reached, won) {
	const out = [{
		story: OPENING,
		open: true
	}];
	CHAPTERS.forEach((_, i) => {
		if (i === WORLD) {
			out.push({
				story: ENDING,
				open: worldWon(won, 1),
				hint: "Win World 1's ten Tale challenges"
			});
			out.push({
				story: THIEF,
				open: reached(WORLD),
				hint: "Pass level 10's Level Key"
			});
		}
		out.push({
			story: chapterStory(i),
			open: reached(i),
			hint: `Reach level ${i + 1}`
		});
		out.push({
			story: taleStory(i),
			open: won(i),
			hint: `Win level ${i + 1}'s Tale challenge`
		});
	});
	out.push({
		story: ENDING_2,
		open: worldWon(won, 2),
		hint: "Win World 2's ten Tale challenges"
	});
	return out;
}
//#endregion
//#region src/games/gem-keep/art/boards/board-level-1-800.webp?url
var board_level_1_800_default = new URL("board-level-1-800-Dm4Ayep2.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-1.webp?url
var board_level_1_default = new URL("board-level-1-CK5kIE4t.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-10-800.webp?url
var board_level_10_800_default = new URL("board-level-10-800-5bWt3gec.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-10.webp?url
var board_level_10_default = new URL("board-level-10-4USSiWbk.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-11-800.webp?url
var board_level_11_800_default = new URL("board-level-11-800-7mjCy8S2.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-11.webp?url
var board_level_11_default = new URL("board-level-11-VBoQXlxV.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-12-800.webp?url
var board_level_12_800_default = new URL("board-level-12-800-D4jiMhjG.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-12.webp?url
var board_level_12_default = new URL("board-level-12-BURel40g.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-13-800.webp?url
var board_level_13_800_default = new URL("board-level-13-800-CY0TQF7O.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-13.webp?url
var board_level_13_default = new URL("board-level-13-Cvn7mv7y.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-14-800.webp?url
var board_level_14_800_default = new URL("board-level-14-800-DiK1Vn3x.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-14.webp?url
var board_level_14_default = new URL("board-level-14-Blm3JYeC.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-15-800.webp?url
var board_level_15_800_default = new URL("board-level-15-800-CsLv6Egr.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-15.webp?url
var board_level_15_default = new URL("board-level-15-BF00J_on.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-16-800.webp?url
var board_level_16_800_default = new URL("board-level-16-800-BwNxOtfF.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-16.webp?url
var board_level_16_default = new URL("board-level-16-CsNg2GxB.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-17-800.webp?url
var board_level_17_800_default = new URL("board-level-17-800-DrOLKJBU.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-17.webp?url
var board_level_17_default = new URL("board-level-17-uZKjVTQX.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-18-800.webp?url
var board_level_18_800_default = new URL("board-level-18-800-DbIWJeRF.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-18.webp?url
var board_level_18_default = new URL("board-level-18-C0KPPC8g.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-19-800.webp?url
var board_level_19_800_default = new URL("board-level-19-800-D3Kwu0SQ.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-19.webp?url
var board_level_19_default = new URL("board-level-19-B2g4xGLQ.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-2-800.webp?url
var board_level_2_800_default = new URL("board-level-2-800-DHa6h0ae.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-2.webp?url
var board_level_2_default = new URL("board-level-2-CyahWLNO.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-20-800.webp?url
var board_level_20_800_default = new URL("board-level-20-800-imdp3lBx.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-20.webp?url
var board_level_20_default = new URL("board-level-20-g8W2cUUl.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-3-800.webp?url
var board_level_3_800_default = new URL("board-level-3-800-CG8q1aBw.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-3.webp?url
var board_level_3_default = new URL("board-level-3-54e2H6kl.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-4-800.webp?url
var board_level_4_800_default = new URL("board-level-4-800-DpRcFJrF.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-4.webp?url
var board_level_4_default = new URL("board-level-4-DHbDUgZl.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-5-800.webp?url
var board_level_5_800_default = new URL("board-level-5-800-GaUhvNUq.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-5.webp?url
var board_level_5_default = new URL("board-level-5-3uaMQjUt.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-6-800.webp?url
var board_level_6_800_default = new URL("board-level-6-800-Cw9cdHj4.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-6.webp?url
var board_level_6_default = new URL("board-level-6-_ey2jE60.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-7-800.webp?url
var board_level_7_800_default = new URL("board-level-7-800-C1nE8fUq.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-7.webp?url
var board_level_7_default = new URL("board-level-7-fWFvln8q.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-8-800.webp?url
var board_level_8_800_default = new URL("board-level-8-800-C0LA_Km8.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-8.webp?url
var board_level_8_default = new URL("board-level-8-CHHuLZQX.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-9-800.webp?url
var board_level_9_800_default = new URL("board-level-9-800-Bput_yJS.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/boards/board-level-9.webp?url
var board_level_9_default = new URL("board-level-9-94P7xgAu.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/campaign/campaign-2-800.webp?url
var campaign_2_800_default = new URL("campaign-2-800-DgxMFIaA.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/campaign/campaign-2.webp?url
var campaign_2_default = new URL("campaign-2-DRQXoX7J.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/campaign/campaign-800.webp?url
var campaign_800_default = new URL("campaign-800-BX68a9m8.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/campaign/campaign.webp?url
var campaign_default = new URL("campaign-CMUJt0uY.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/amp.webp?url
var amp_default = new URL("amp-D9niiWua.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/bat.webp?url
var bat_default = new URL("bat-DN7GSp49.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/beetle.webp?url
var beetle_default = new URL("beetle-DW-vIiTJ.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/boss.webp?url
var boss_default = new URL("boss-BSV-Y4rr.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/brute.webp?url
var brute_default = new URL("brute-DDH0rcal.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/gem-blue.webp?url
var gem_blue_default = new URL("gem-blue-BxolgKLk.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/gem-green.webp?url
var gem_green_default = new URL("gem-green-DZJItqWv.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/gem-purple.webp?url
var gem_purple_default = "data:image/webp;base64,UklGRrAPAABXRUJQVlA4WAoAAAAQAAAATQAAfwAAQUxQSNkFAAAB8HZrt2nbtm0v6E0plcZh27Y5bdu2bdu2bdu2bduzuze3klJ6P1S0XHNuETEBqF0MuPhhz7jnMRBsgio480NrJP//aFhz0kEftURGBPlEWGMGnPsV0kky+v4yaEtimHr0Aj051PmTOZV2FLjwa6RztPNpsFakw9STl+nJMdNXLoK2YcBF3ySd4wd/OKPSgBhmnrJKT27U+TR09Rlw6fdI58bTVy+EViaG2aeu0JMlgz+YUalKgcu+QzoLO58Bq0g6TD99nZ4snb52KbQaBS79LhmcoPPHsyp1iGHqiav05ESdz4BVocBF3yKDE05fuxQ6OTFMPX6Jnpx48KdzKpNSwdlfJZ01Op8Fm5BBH7VAT1aZvnYpdCKKM79EOmsN/mRWZQKKW+9kn6zX+SxYOcWl63TWnL5+BVg5+SJ71u388ZxIIcW5fWRldN4KVsjwLDpr7/OVpUTmf8eozvn2UobrM1h9z2ejK/VO9qMyawleA1ZEcdgO5jiZVXh+vxMU7fBAOsesJXgHWBER+/54lQZ/OydSxOQKkaze+RAYyuAN9Ooy/32ASBHFoVuY1TmfBUPRDg+ks/bMnUeLFhGx7zXgfB0MRU2umMnaM9fOlUKKN7KvzvkxKIoKDtnCrC7ymrAyhvvTWbvzOyYoK/p9RnXB28PKKK6UwdojfzcnUsbwNvbVOR8OQ1HFkTuZtWX+/2CRMh0eSWftzufDUFRk+mcN5MIJomUM18xg7c63w1BW8V56bZl+cSnFcYvM2pxftqnOzFRVRGQcwxPorD36K2J8kxEis79l1Jbc9qA73+qG17zyJeecfMyh+++JMQ03ZrDZXF/ete1///r+g2WE4pP0Ftw9kmO+YZji9OXMFobmSO95hSGGZ9PZfp+PHhDZ8y+MTeFRA4ZbMbgJBq8woPgsfRNwfhgAFOesZ7aXseUYAWB4GXu2mWM57w4DBPv9i9me81MwAQx3Z7D5jJ0nQQGIfZPenvMRMAAml2dmc85vT5kM4I10tp6+cj4UgOKI7czmnE+DAYDhMXS2HvzZvMqAzP42o7UMvwoMQ2/EYOvOV8AwVD5Nby3yT/upDDt/ja2n88YwDH8YozXnu2EY+fhsLfJ/R4iOuia9MefdYBjdfZLrHhGZjTg/CcO4h36Zw8OHRmZNETtPhI4jsNu//eu//PuO4LjpUYvzITCMLQCg+x5zztVu89DnvuWT3/rt/9ZZb/CbpjIexFQw7vxBJ1x847t9jFFDxvL5UBQUUbVBxfCXsp9AjnI+BYbJioiaTf+SUS4zhzl/NqcyoUHFCUvMyaX3V4ShQsOtGCyeQ0k6XwpDHS9kP7ngH/ZVqULwDfqESHpeH4YaFYdsYZZjZpJ0vhWGKg1XY3CSSTLyX4eq1NHhcfSJDDrvAEOdio9NzvkJmNQh2OMvjMyJRGw/Hoo6FRcEc0LOB8JQaYf70JPMjeXy8uLKQPCrnUkthjeyZyY3vrzGXFwl01fOgaJa/RmDLJCLJH2B7PlMGGpVnLDEZMncTXJ1iT0/P2tSjeFmDGYW4NrCyvJC9vzGPhBU9Bw6mZkbY7+8Qud3DoCiXsGXy5F0/uRgGOoVHPgf5gCLOn9zFBQVK67IZHHn306CoeYOD6UXc/77bBiqNryHfangtktgqFow+ztGoeCuK6FD3YrTemaZ4PJ10KHyDneis2jm+k3QoXbDS9kXyexvgw4NfotRIpJ3QofqBYdsZxbI4D1gqN9wNWaBDN4LHZp4GJ0bzuD90KGN9xXI4ANh0oJg5teMjWTwwejQpOLUVW40nY+EoU3DrRgbSOejYdJIh+fRx8vgY9GhURF8bgMZfBQMzWDvfzLHyeAjYdKM4uIcK4MPRod2O9yPPUdn8oHo0LDizeNk5n1g0hL0p4wRkf2d0aFlxdG7mMOC/e3QoWnD5TkiuHozdGjtshHBheujQ+OCA7d4kOy54xro0Lzh6fS+D/7zcnRoX6R7E0l+6WR02CQvvO99rwAoWgUAVlA4ILAJAACQJQCdASpOAIAAPl0oj0UjoqEXm87YOAXEtgbacqqHHzM/G+apW38h+KOA6Nb3ETp/MF+0vrYeYDzb/Rt6B/9w6lT0APLl9jX+4/9H90vgF/ajqAOEl/qu2749/dEmanbf3mG8GdMNNT8m31z7BzH/hMooJLBm28cKr3/KL3k0JjHN8qICKVYhhIoWfsT+UKsY3esycJ6SlHkMNQkYhrvP90QBUIYK6wWsVyju8BWKucB6k4KIJEzT+GVmdXRCfVDgkHWiWKjuyU2ZnKUXEHUNMSbE8Wk+3if7oht3ZtIl6Wp+2xIVjQdHt8JrmytQnv7yGhLoe72Kyqxw31gVcwhIYM/JzLRlPiP7adyB2mEMQO+lCvJX5pKW+vEu9OOZhynL7JTyFtAIWi1rlsHsRfMg0X/HkkgA/v7QHETo5tyZJQo1aQkP9wf+Js0xcd6aQIxE+CCUUgmGvkL62PoqRS7G/tECSZzig76MMBo/SHz8NevnUYxcpPvr6tpTuJ7+xkp7OIPBDGebhO6nhP7J6udnbIJHCJurZWY3/BHwN8yhR8eNg7Lh81mwXkfGC1jQfAkY03ANPPqB3LhyTGFGC5fFUXWU5S0XFHeDhhJoRi1aLAt4PjQt4LaecyMTo4xskLHQwzKIbTDc+q30qOTbV2gvU8sXeBTNPJEL/8DT/1d/Zj//OanFmTKDq0YdBAtHKXgOKOchs7JeNhYNwXDMBXc414d4O8GD/o9Nse24UgVB3JaHYMUjeEsfFe4se+x3V/6mcvq3b9cpfd22jfjtlqrzZcrAwOQhVEWrJ9qhTE0T2C+bDPmzKpbCC8Aw1rmHGk2grm3JK/R8e4Hi84sgG/emSXRGXkK4pG/OWPAuqT78WX8o+zPYsd2Qiz2DlhJFyeXCJyUasiCZ7NI5lWByyIXZQ3pNFXuNkDr4DC8RAUBjlP5eIIVSeTtm8FSTfDbuOBK6Fk3jhVhS+76x5V1AyrLMaluXVibVIkZ7Ul+G+ehjqDB6JJAHP93pgCbn1CuP6I4utp4nvUv+7zBrg7EGVN13EszX8kyCkhZj1a3Cbrv2oe17HYbSZV/aElcIUOBspwz9XQzHG9Sf8YFxT/ARgJ7f+6uGHL7aOodc/FIcfz+hNWv7fkIPqHSUMsPaLvtAy7g4S7t0n/u7ProA7qfGFL63mDuZB/Jy1FfNz7lOPUs9kRG6BnZRPijw/OcQsASQFdl5TyMYMU5MIwfybhSpAS9VsBvcf3KZ1BUKzoWL2PGokHf847MJizOqSzt6dF8ePG6KOOfjiMM+p6aIsd3LVOm3TGZuMygUZVoQEl72wxmNuIayimtGBl8XTNRlTaueG1UqehdVovrLUlPX8E1FR+VjmKVXqgyhs+VavZoRdl+myP36neNi04gdoQSjtkX4nAstDTFoLhd8v9OqxHKKRL3PUuuCxtBk6KJw6hfzujRfPJSn2oeUAHAlWNT9Z/q4HPMQhTqpfDSdN0lXZ497RfEJ+n5oj4ULgh9LoI2Rx5iUENHCl7Kg8a2YOdUEHleT2pmTtnLqGnYcNvvI0NvlSuNV1sBEeBsv4lS/f+HLmbg2WpHRuj4fydpBQLOlZ9d/ir0eYBctSdItmysTCM9Xe/pnICWhn/RLe2Rg1JghSw64VisEuOw0v9Kl2w0fkC/dDTkxrP2sZJAPHG5b/Mf3TPIHM6uhbqY/IrFDohO1wBOf4KJBP8mvM4MujWX3zgwkD3cuBN/yISiV+1F2QjzCiA/Lhb0CsIPAgiJlkrl3nohV8/Z3rsvxmc9Es1WWAKJ8lkBEVUi0ZwxV4x5vEUmmdjKgPYR/AYqmLAbjLrbqOhse6rTocmua6Uvo9EaYKmBOd+tOheBAatP/tJ41TRlPc9dvmHCV9IMKvmmIWJ82sAFfTNQXbRfE8WCiTgUZ4HSxlctjHlhuIZ3wRYR5tULdv5ymCGKT/gxsaUxScXhV4gHrjh9sZZj+q+pB65liMmAUKSQNchcSwWnH38gKWfgw8UIa8SI33bRIw/cZ0UKaCnpkb8lFT8v1F1tiGj0mWW/jfBZ4ypYUi4HjgKCwl97UcOviGOAF2bHjwWVfaQYSZZHWdtWO+A3NVkxKiwIUINx/S4wyiSBVTCNDi6fiKSoMkIFtselfyn2HTIReJK7n6e9AZz7Z+/LnWgjqfUD4Vzkk37qweSqZgjRtLfJvSCzF3arxMrTwM/iq6Sr8e4r+H/JH1YvfGZQGQSOc7Ya10yxe+Yhwf2i3kDNkgLH2MDHtX9hdGu7coa1D4n+75x/oesFRcaYKm8s0AelU2VIQvTHrwcdgGNpL4g5RdMU1R3O00hPuJubE4vITl/U1mfEUsCeFUAt8wVIfK1CAR7yqdQ7ZaqmV9h1DAewCSetUw+tZ9B54b4tDjE/kA7GDG/5lhmEkGPN7iCfNBrs6+QIEKiTD5sPX+913IuFGN9/bN/GmMwIidbG5X7njyrvPlihpwWg1x3MmwtOsH8NyNVYUPNMJnxrU5jFCc//vvM9TsNLzKbhQQXqSAVWE6qS+YtSjOmfwKYeduXMw6GsUKLCGzvedSIso2HUHlJWvtO0KYS4S4dl3rNj4w4NRO+2EhoC2rj8+gjz1U7sP9tynLl+7t3ljrMBIPHJd3ZyakOuPeoOGnTFyEw4tltJ7oBWh2TN6OHS1bH57wQjPPQ7JD2n2sJiX/fMH39ou7F3Uh5d+JBPaeRyXzU0wqrwesqQ8lQimd0iEX8T261999LZBVqfTcvWypNKcdiGg2h7MlQgaAgckjWuTjHvKggTqL7jLU7ffww5P85V/GGE0MVvRqXL/kNlp31o8h3oSEtk+poZoJP9ed5d6V/IrxT4nayQENCZDnJsMYhACSQ0nJ+zB893m8is/xPyT7Ec0ID0HmoCG5fJ8ctlYNcwE8RxoCEUbK/YCzwa1TdtGK+uY/MBxgFiuPTBjnsB9vvuvbXpGeAbroJtNqrJKdEtQ+eSy+Vb5D5J6RD50nJSY2PyBLmlTLyjuu3Om1HiF9pk5VdIgMhPgYD3mdy/TOaZ7Ky194Fnlh0m+/ZvEZ3c81+p2muWyCUiEWvo/GGm+bMlovGmhHyYS3cMt5NdwghercjaAACruqwoi29lT0DdHe0nBCtLR6Dv8oMIlEBoGn+nCI9ncIhom//KhJtSCF4kzAzNdnc5sRabwk+EsiY0bJz9ouyJizF2btlIMuWlMY/r5uoxTuWHXi81gEOYyZSLy131ptNKGD8yzFH6i7hzOgb+8P/4F+8n//Iw04igPR82FHY8aRcPU0bEiRqZktFx5cOYBsbVqsgAAAAAAAA==";
//#endregion
//#region src/games/gem-keep/art/sprites/gem-red.webp?url
var gem_red_default = new URL("gem-red-D8TS4YtZ.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/gem-yellow.webp?url
var gem_yellow_default = new URL("gem-yellow-CbnDyiAT.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/keep-crystal.webp?url
var keep_crystal_default = new URL("keep-crystal-DRlolHJc.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/keep-lighthouse.webp?url
var keep_lighthouse_default = new URL("keep-lighthouse-CY7lKslV.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/keep-mushroom.webp?url
var keep_mushroom_default = new URL("keep-mushroom-DDFYjRaF.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/keep-treehouse.webp?url
var keep_treehouse_default = new URL("keep-treehouse-Bp5ZgtXe.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/keep.webp?url
var keep_default = new URL("keep-Ix7tL3Yy.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/lava.webp?url
var lava_default = new URL("lava-fG6RlKh7.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/mole.webp?url
var mole_default = new URL("mole-Dxn8I-de.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/rock.webp?url
var rock_default = new URL("rock-DWVETl-x.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/rubble.webp?url
var rubble_default = new URL("rubble-B_nrbLBB.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/runner.webp?url
var runner_default = new URL("runner-BsmkDB7d.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/slime.webp?url
var slime_default = new URL("slime-B5P2L8km.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/slimeling.webp?url
var slimeling_default = new URL("slimeling-fVR0Hyg6.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/swarm.webp?url
var swarm_default = new URL("swarm-DZR92_2v.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/thief.webp?url
var thief_default = new URL("thief-B7x1OX6I.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/tower-1.webp?url
var tower_1_default = new URL("tower-1-BhQ1quGi.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/tower-2.webp?url
var tower_2_default = new URL("tower-2-ClpBq33A.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/tower-3.webp?url
var tower_3_default = new URL("tower-3-D8ajqPW0.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art/sprites/walker.webp?url
var walker_default = new URL("walker-BoAtNGal.webp", import.meta.url).href;
//#endregion
//#region src/games/gem-keep/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/boards/board-level-1-800.webp": board_level_1_800_default,
	"./art/boards/board-level-1.webp": board_level_1_default,
	"./art/boards/board-level-10-800.webp": board_level_10_800_default,
	"./art/boards/board-level-10.webp": board_level_10_default,
	"./art/boards/board-level-11-800.webp": board_level_11_800_default,
	"./art/boards/board-level-11.webp": board_level_11_default,
	"./art/boards/board-level-12-800.webp": board_level_12_800_default,
	"./art/boards/board-level-12.webp": board_level_12_default,
	"./art/boards/board-level-13-800.webp": board_level_13_800_default,
	"./art/boards/board-level-13.webp": board_level_13_default,
	"./art/boards/board-level-14-800.webp": board_level_14_800_default,
	"./art/boards/board-level-14.webp": board_level_14_default,
	"./art/boards/board-level-15-800.webp": board_level_15_800_default,
	"./art/boards/board-level-15.webp": board_level_15_default,
	"./art/boards/board-level-16-800.webp": board_level_16_800_default,
	"./art/boards/board-level-16.webp": board_level_16_default,
	"./art/boards/board-level-17-800.webp": board_level_17_800_default,
	"./art/boards/board-level-17.webp": board_level_17_default,
	"./art/boards/board-level-18-800.webp": board_level_18_800_default,
	"./art/boards/board-level-18.webp": board_level_18_default,
	"./art/boards/board-level-19-800.webp": board_level_19_800_default,
	"./art/boards/board-level-19.webp": board_level_19_default,
	"./art/boards/board-level-2-800.webp": board_level_2_800_default,
	"./art/boards/board-level-2.webp": board_level_2_default,
	"./art/boards/board-level-20-800.webp": board_level_20_800_default,
	"./art/boards/board-level-20.webp": board_level_20_default,
	"./art/boards/board-level-3-800.webp": board_level_3_800_default,
	"./art/boards/board-level-3.webp": board_level_3_default,
	"./art/boards/board-level-4-800.webp": board_level_4_800_default,
	"./art/boards/board-level-4.webp": board_level_4_default,
	"./art/boards/board-level-5-800.webp": board_level_5_800_default,
	"./art/boards/board-level-5.webp": board_level_5_default,
	"./art/boards/board-level-6-800.webp": board_level_6_800_default,
	"./art/boards/board-level-6.webp": board_level_6_default,
	"./art/boards/board-level-7-800.webp": board_level_7_800_default,
	"./art/boards/board-level-7.webp": board_level_7_default,
	"./art/boards/board-level-8-800.webp": board_level_8_800_default,
	"./art/boards/board-level-8.webp": board_level_8_default,
	"./art/boards/board-level-9-800.webp": board_level_9_800_default,
	"./art/boards/board-level-9.webp": board_level_9_default,
	"./art/campaign/campaign-2-800.webp": campaign_2_800_default,
	"./art/campaign/campaign-2.webp": campaign_2_default,
	"./art/campaign/campaign-800.webp": campaign_800_default,
	"./art/campaign/campaign.webp": campaign_default,
	"./art/sprites/amp.webp": amp_default,
	"./art/sprites/bat.webp": bat_default,
	"./art/sprites/beetle.webp": beetle_default,
	"./art/sprites/boss.webp": boss_default,
	"./art/sprites/brute.webp": brute_default,
	"./art/sprites/gem-blue.webp": gem_blue_default,
	"./art/sprites/gem-green.webp": gem_green_default,
	"./art/sprites/gem-purple.webp": gem_purple_default,
	"./art/sprites/gem-red.webp": gem_red_default,
	"./art/sprites/gem-yellow.webp": gem_yellow_default,
	"./art/sprites/keep-crystal.webp": keep_crystal_default,
	"./art/sprites/keep-lighthouse.webp": keep_lighthouse_default,
	"./art/sprites/keep-mushroom.webp": keep_mushroom_default,
	"./art/sprites/keep-treehouse.webp": keep_treehouse_default,
	"./art/sprites/keep.webp": keep_default,
	"./art/sprites/lava.webp": lava_default,
	"./art/sprites/mole.webp": mole_default,
	"./art/sprites/rock.webp": rock_default,
	"./art/sprites/rubble.webp": rubble_default,
	"./art/sprites/runner.webp": runner_default,
	"./art/sprites/slime.webp": slime_default,
	"./art/sprites/slimeling.webp": slimeling_default,
	"./art/sprites/swarm.webp": swarm_default,
	"./art/sprites/thief.webp": thief_default,
	"./art/sprites/tower-1.webp": tower_1_default,
	"./art/sprites/tower-2.webp": tower_2_default,
	"./art/sprites/tower-3.webp": tower_3_default,
	"./art/sprites/walker.webp": walker_default,
	"./art/story/gemkeep-chapter-1-1-800.webp": gemkeep_chapter_1_1_800_default,
	"./art/story/gemkeep-chapter-1-1.webp": gemkeep_chapter_1_1_default,
	"./art/story/gemkeep-chapter-10-1-800.webp": gemkeep_chapter_10_1_800_default,
	"./art/story/gemkeep-chapter-10-1.webp": gemkeep_chapter_10_1_default,
	"./art/story/gemkeep-chapter-11-1-800.webp": gemkeep_chapter_11_1_800_default,
	"./art/story/gemkeep-chapter-11-1.webp": gemkeep_chapter_11_1_default,
	"./art/story/gemkeep-chapter-12-1-800.webp": gemkeep_chapter_12_1_800_default,
	"./art/story/gemkeep-chapter-12-1.webp": gemkeep_chapter_12_1_default,
	"./art/story/gemkeep-chapter-13-1-800.webp": gemkeep_chapter_13_1_800_default,
	"./art/story/gemkeep-chapter-13-1.webp": gemkeep_chapter_13_1_default,
	"./art/story/gemkeep-chapter-14-1-800.webp": gemkeep_chapter_14_1_800_default,
	"./art/story/gemkeep-chapter-14-1.webp": gemkeep_chapter_14_1_default,
	"./art/story/gemkeep-chapter-15-1-800.webp": gemkeep_chapter_15_1_800_default,
	"./art/story/gemkeep-chapter-15-1.webp": gemkeep_chapter_15_1_default,
	"./art/story/gemkeep-chapter-16-1-800.webp": gemkeep_chapter_16_1_800_default,
	"./art/story/gemkeep-chapter-16-1.webp": gemkeep_chapter_16_1_default,
	"./art/story/gemkeep-chapter-17-1-800.webp": gemkeep_chapter_17_1_800_default,
	"./art/story/gemkeep-chapter-17-1.webp": gemkeep_chapter_17_1_default,
	"./art/story/gemkeep-chapter-18-1-800.webp": gemkeep_chapter_18_1_800_default,
	"./art/story/gemkeep-chapter-18-1.webp": gemkeep_chapter_18_1_default,
	"./art/story/gemkeep-chapter-19-1-800.webp": gemkeep_chapter_19_1_800_default,
	"./art/story/gemkeep-chapter-19-1.webp": gemkeep_chapter_19_1_default,
	"./art/story/gemkeep-chapter-2-1-800.webp": gemkeep_chapter_2_1_800_default,
	"./art/story/gemkeep-chapter-2-1.webp": gemkeep_chapter_2_1_default,
	"./art/story/gemkeep-chapter-20-1-800.webp": gemkeep_chapter_20_1_800_default,
	"./art/story/gemkeep-chapter-20-1.webp": gemkeep_chapter_20_1_default,
	"./art/story/gemkeep-chapter-3-1-800.webp": gemkeep_chapter_3_1_800_default,
	"./art/story/gemkeep-chapter-3-1.webp": gemkeep_chapter_3_1_default,
	"./art/story/gemkeep-chapter-4-1-800.webp": gemkeep_chapter_4_1_800_default,
	"./art/story/gemkeep-chapter-4-1.webp": gemkeep_chapter_4_1_default,
	"./art/story/gemkeep-chapter-5-1-800.webp": gemkeep_chapter_5_1_800_default,
	"./art/story/gemkeep-chapter-5-1.webp": gemkeep_chapter_5_1_default,
	"./art/story/gemkeep-chapter-6-1-800.webp": gemkeep_chapter_6_1_800_default,
	"./art/story/gemkeep-chapter-6-1.webp": gemkeep_chapter_6_1_default,
	"./art/story/gemkeep-chapter-7-1-800.webp": gemkeep_chapter_7_1_800_default,
	"./art/story/gemkeep-chapter-7-1.webp": gemkeep_chapter_7_1_default,
	"./art/story/gemkeep-chapter-8-1-800.webp": gemkeep_chapter_8_1_800_default,
	"./art/story/gemkeep-chapter-8-1.webp": gemkeep_chapter_8_1_default,
	"./art/story/gemkeep-chapter-9-1-800.webp": gemkeep_chapter_9_1_800_default,
	"./art/story/gemkeep-chapter-9-1.webp": gemkeep_chapter_9_1_default,
	"./art/story/gemkeep-ending-1-800.webp": gemkeep_ending_1_800_default,
	"./art/story/gemkeep-ending-1.webp": gemkeep_ending_1_default,
	"./art/story/gemkeep-ending-2-1-800.webp": gemkeep_ending_2_1_800_default,
	"./art/story/gemkeep-ending-2-1.webp": gemkeep_ending_2_1_default,
	"./art/story/gemkeep-ending-2-2-800.webp": gemkeep_ending_2_2_800_default,
	"./art/story/gemkeep-ending-2-2.webp": gemkeep_ending_2_2_default,
	"./art/story/gemkeep-ending-2-3-800.webp": gemkeep_ending_2_3_800_default,
	"./art/story/gemkeep-ending-2-3.webp": gemkeep_ending_2_3_default,
	"./art/story/gemkeep-ending-2-800.webp": gemkeep_ending_2_800_default,
	"./art/story/gemkeep-ending-2.webp": gemkeep_ending_2_default,
	"./art/story/gemkeep-ending-3-800.webp": gemkeep_ending_3_800_default,
	"./art/story/gemkeep-ending-3.webp": gemkeep_ending_3_default,
	"./art/story/gemkeep-opening-1-800.webp": gemkeep_opening_1_800_default,
	"./art/story/gemkeep-opening-1.webp": gemkeep_opening_1_default,
	"./art/story/gemkeep-opening-2-800.webp": gemkeep_opening_2_800_default,
	"./art/story/gemkeep-opening-2.webp": gemkeep_opening_2_default,
	"./art/story/gemkeep-opening-3-800.webp": gemkeep_opening_3_800_default,
	"./art/story/gemkeep-opening-3.webp": gemkeep_opening_3_default,
	"./art/story/gemkeep-tale-1-1-800.webp": gemkeep_tale_1_1_800_default,
	"./art/story/gemkeep-tale-1-1.webp": gemkeep_tale_1_1_default,
	"./art/story/gemkeep-tale-10-1-800.webp": gemkeep_tale_10_1_800_default,
	"./art/story/gemkeep-tale-10-1.webp": gemkeep_tale_10_1_default,
	"./art/story/gemkeep-tale-11-1-800.webp": gemkeep_tale_11_1_800_default,
	"./art/story/gemkeep-tale-11-1.webp": gemkeep_tale_11_1_default,
	"./art/story/gemkeep-tale-12-1-800.webp": gemkeep_tale_12_1_800_default,
	"./art/story/gemkeep-tale-12-1.webp": gemkeep_tale_12_1_default,
	"./art/story/gemkeep-tale-13-1-800.webp": gemkeep_tale_13_1_800_default,
	"./art/story/gemkeep-tale-13-1.webp": gemkeep_tale_13_1_default,
	"./art/story/gemkeep-tale-14-1-800.webp": gemkeep_tale_14_1_800_default,
	"./art/story/gemkeep-tale-14-1.webp": gemkeep_tale_14_1_default,
	"./art/story/gemkeep-tale-15-1-800.webp": gemkeep_tale_15_1_800_default,
	"./art/story/gemkeep-tale-15-1.webp": gemkeep_tale_15_1_default,
	"./art/story/gemkeep-tale-16-1-800.webp": gemkeep_tale_16_1_800_default,
	"./art/story/gemkeep-tale-16-1.webp": gemkeep_tale_16_1_default,
	"./art/story/gemkeep-tale-17-1-800.webp": gemkeep_tale_17_1_800_default,
	"./art/story/gemkeep-tale-17-1.webp": gemkeep_tale_17_1_default,
	"./art/story/gemkeep-tale-18-1-800.webp": gemkeep_tale_18_1_800_default,
	"./art/story/gemkeep-tale-18-1.webp": gemkeep_tale_18_1_default,
	"./art/story/gemkeep-tale-19-1-800.webp": gemkeep_tale_19_1_800_default,
	"./art/story/gemkeep-tale-19-1.webp": gemkeep_tale_19_1_default,
	"./art/story/gemkeep-tale-2-1-800.webp": gemkeep_tale_2_1_800_default,
	"./art/story/gemkeep-tale-2-1.webp": gemkeep_tale_2_1_default,
	"./art/story/gemkeep-tale-20-1-800.webp": gemkeep_tale_20_1_800_default,
	"./art/story/gemkeep-tale-20-1.webp": gemkeep_tale_20_1_default,
	"./art/story/gemkeep-tale-3-1-800.webp": gemkeep_tale_3_1_800_default,
	"./art/story/gemkeep-tale-3-1.webp": gemkeep_tale_3_1_default,
	"./art/story/gemkeep-tale-4-1-800.webp": gemkeep_tale_4_1_800_default,
	"./art/story/gemkeep-tale-4-1.webp": gemkeep_tale_4_1_default,
	"./art/story/gemkeep-tale-5-1-800.webp": gemkeep_tale_5_1_800_default,
	"./art/story/gemkeep-tale-5-1.webp": gemkeep_tale_5_1_default,
	"./art/story/gemkeep-tale-6-1-800.webp": gemkeep_tale_6_1_800_default,
	"./art/story/gemkeep-tale-6-1.webp": gemkeep_tale_6_1_default,
	"./art/story/gemkeep-tale-7-1-800.webp": gemkeep_tale_7_1_800_default,
	"./art/story/gemkeep-tale-7-1.webp": gemkeep_tale_7_1_default,
	"./art/story/gemkeep-tale-8-1-800.webp": gemkeep_tale_8_1_800_default,
	"./art/story/gemkeep-tale-8-1.webp": gemkeep_tale_8_1_default,
	"./art/story/gemkeep-tale-9-1-800.webp": gemkeep_tale_9_1_800_default,
	"./art/story/gemkeep-tale-9-1.webp": gemkeep_tale_9_1_default,
	"./art/story/gemkeep-thief-1-800.webp": gemkeep_thief_1_800_default,
	"./art/story/gemkeep-thief-1.webp": gemkeep_thief_1_default,
	"./art/story/gemkeep-thief-2-800.webp": gemkeep_thief_2_800_default,
	"./art/story/gemkeep-thief-2.webp": gemkeep_thief_2_default,
	"./art/story/gemkeep-thief-3-800.webp": gemkeep_thief_3_800_default,
	"./art/story/gemkeep-thief-3.webp": gemkeep_thief_3_default,
	"./art/story/gemkeep-thief-4-800.webp": gemkeep_thief_4_800_default,
	"./art/story/gemkeep-thief-4.webp": gemkeep_thief_4_default
});
var file = (group, name) => FILES[`./art/${group}/${name}.webp`];
/** Levels with a painted board: "level-1" … "level-10". */
var BOARD_LEVELS = Array.from({ length: 20 }, (_, i) => i + 1);
var SPRITES = [
	"tower-1",
	"tower-2",
	"tower-3",
	"gem-red",
	"gem-blue",
	"gem-green",
	"gem-yellow",
	"walker",
	"runner",
	"brute",
	"swarm",
	"boss",
	"keep",
	"rock",
	"gem-purple",
	"bat",
	"slime",
	"slimeling",
	"beetle",
	"mole",
	"thief",
	"amp",
	"rubble",
	"lava"
];
BOARD_LEVELS.flatMap((n) => [`board-level-${n}`, `board-level-${n}-800`]), [...SPRITES];
/** A level's board, the big one or the copy for small screens (either may be missing). */
function boardUrl(id, small) {
	const levelId = id === "endless" ? "level-12" : id;
	const big = file("boards", `board-${levelId}`);
	return small ? file("boards", `board-${levelId}-800`) ?? big : big;
}
var hasBoard = (levelId) => !!boardUrl(levelId, false) || !!boardUrl(levelId, true);
var spriteUrl = (name) => file("sprites", name);
/** A gem colour's picture (purple has none yet: drawn in code until it's painted). */
var gemSpriteUrl = (colour) => file("sprites", `gem-${colour}`);
/** A Keep look's picture (W.9 paints them: "keep-treehouse" …); the castle is the 'keep' sprite. */
var keepLookUrl = (look) => look === "castle" ? spriteUrl("keep") : file("sprites", `keep-${look}`);
/** A world's map painting (World 2 is "campaign-2"). */
function campaignUrl(small, world = 1) {
	const name = world === 2 ? "campaign-2" : "campaign";
	return small ? file("campaign", `${name}-800`) ?? file("campaign", name) : file("campaign", name);
}
/** World 2's stops on its painting: round the left loop from the castle, then the right loop, ending at the Heart Chamber. */
var CAMPAIGN_MARKERS_2 = [
	[.46, .41],
	[.36, .36],
	[.21, .25],
	[.22, .47],
	[.38, .59],
	[.55, .59],
	[.62, .24],
	[.83, .25],
	[.85, .56],
	[.67, .8]
];
/**
* Where each level's marker sits on the campaign painting, as a share of its width and height (0–1).
* Levels 1–9 follow the painted trail from the top of the map down and along to the right; level 10 is at the
* crystal castle's gate.
*/
var CAMPAIGN_MARKERS = [
	[.369, .194],
	[.313, .322],
	[.35, .406],
	[.378, .522],
	[.438, .622],
	[.538, .656],
	[.631, .683],
	[.694, .767],
	[.741, .856],
	[.797, .467]
];
var images = /* @__PURE__ */ new Map();
var listeners = /* @__PURE__ */ new Set();
/** Calls back whenever a picture finishes loading (the canvas then redraws what uses it). */
function onPictureLoaded(listener) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}
/** The picture at this URL if it has loaded; starts loading it if not. */
function picture(url) {
	if (!url || typeof Image === "undefined") return null;
	let img = images.get(url);
	if (!img) {
		img = new Image();
		img.decoding = "async";
		img.onload = () => listeners.forEach((l) => l());
		img.src = url;
		images.set(url, img);
	}
	return img.complete && img.naturalWidth > 0 ? img : null;
}
var spritePicture = (name) => picture(spriteUrl(name));
/** Starts loading everything a level shows, so it's ready before the first wave. */
function preloadLevel(levelId, small) {
	picture(boardUrl(levelId, small));
	for (const name of SPRITES) picture(spriteUrl(name));
}
//#endregion
//#region src/games/gem-keep/progress.ts
/**
* The student's campaign progress: best stars per level, and which Level Keys are passed
* (a passed Level Key unlocks the next level). Phase 5 saves this to the database; until
* then it's kept in this browser only.
*/
var STORAGE_KEY = "sgh-gem-keep-progress";
function loadProgress() {
	try {
		const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
		return saved && typeof saved === "object" ? saved : {};
	} catch {
		return {};
	}
}
function saveProgress(progress) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
	} catch {}
}
/** Keeps the best stars for a level. */
function withWin(progress, id, stars) {
	const was = progress[id] ?? {
		stars: 0,
		keyPassed: false
	};
	return {
		...progress,
		[id]: {
			...was,
			stars: Math.max(was.stars, stars)
		}
	};
}
function withKey(progress, id, today = nzToday()) {
	const was = progress[id] ?? {
		stars: 0,
		keyPassed: false
	};
	return {
		...progress,
		[id]: {
			...was,
			keyPassed: true,
			keyPassedOn: today
		}
	};
}
/**
* One new level a day (James, 20 Nov 2026): once a Level Key is passed, no other Level Key can be passed until tomorrow
* (New Zealand time). The server checks this too.
*/
function keyPassedToday(progress, today = nzToday()) {
	return Object.values(progress).some((p) => p.keyPassed && p.keyPassedOn === today);
}
/** Level 1 is always open; every other level opens when the one before's Level Key is passed. */
function isUnlocked(progress, ids, index) {
	return index === 0 || !!progress[ids[index - 1]]?.keyPassed;
}
var totalStars = (progress) => Object.values(progress).reduce((n, p) => n + p.stars, 0);
//#endregion
//#region src/games/gem-keep/ui/HubButtons.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* Gem Keep fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
* the hub and the sound switch sit in the campaign map's top bar instead.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "gk-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "gk-glass",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "gk-glass" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "gk-glass",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sr-only",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "gk-glass" })
		]
	});
}
//#endregion
//#region src/games/gem-keep/ui/CampaignMap.tsx
/**
* The campaign map: ten levels a world along a trail (World 2, the Underdeep, once level 11 opens), with stars, and each one
* practises, and locks until the level before's Level Key is passed.
*
* With the painted night map (art.ts), wide screens get the painting with a small gem button for each
* level on its trail, joined by a glowing dotted route, and one card that tells about the level being
* pointed at, focused or picked. Narrow screens (and no painting) get the list of stops.
*/
var IDS = CAMPAIGN.map((l) => l.id);
/** Wide enough for the painting with stops on it (narrower screens get the list). */
var WIDE = "(min-width: 761px)";
function useWide() {
	return (0, import_react.useSyncExternalStore)((notify) => {
		const query = window.matchMedia?.(WIDE);
		query?.addEventListener("change", notify);
		return () => query?.removeEventListener("change", notify);
	}, () => window.matchMedia?.(WIDE).matches ?? false);
}
function CampaignMap({ progress, note = TEXT.savedHere, focusNote = null, onPlay, taleWon = [], taleWords, taleButton, heroic = [], onHeroic, endless, look = "castle", onLook }) {
	const open = CAMPAIGN.map((_, i) => isUnlocked(progress, IDS, i));
	const next = open.lastIndexOf(true);
	const world2Open = open[10] ?? false;
	const [world, setWorld] = (0, import_react.useState)(worldOf(Math.max(0, next)));
	const shownLevels = CAMPAIGN.map((_, i) => i).filter((i) => worldOf(i) === world);
	const painting = campaignUrl(false, world);
	const wide = useWide();
	const trailStyle = painting ? { "--gk-map-small": `url(${campaignUrl(true, world)})` } : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "gk-campaign",
		"data-night": painting ? true : void 0,
		"data-deep": world === 2 || void 0,
		"data-world": painting && wide || void 0,
		"aria-labelledby": "gk-map-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "gk-campaign__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						id: "gk-map-title",
						children: world === 2 ? TEXT.mapTitle2 : TEXT.mapTitle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: world === 2 ? TEXT.mapIntro2 : TEXT.mapIntro }),
					onLook && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "gk-looks",
						role: "group",
						"aria-label": TEXT.looksLabel,
						children: KEEP_LOOKS.map((l) => {
							const open = totalStars(progress) >= l.stars;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "button gk-looks__button",
								"aria-pressed": look === l.id,
								disabled: !open,
								title: open ? l.name : TEXT.lookLocked(l.stars),
								onClick: () => onLook(l.id),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: open ? l.emoji : "🔒"
									}),
									" ",
									l.name
								]
							}, l.id);
						})
					}),
					world2Open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "gk-worlds",
						role: "group",
						"aria-label": TEXT.worldsLabel,
						children: [1, 2].map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button gk-worlds__button",
							"aria-pressed": world === w,
							onClick: () => setWorld(w),
							children: TEXT.worldName(w)
						}, w))
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "gk-campaign__side",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "gk-campaign__total",
							children: ["★ ", TEXT.totalStars(totalStars(progress), CAMPAIGN.length * 3)]
						}),
						taleButton,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
					]
				})]
			}),
			focusNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "gk-campaign__focus",
				role: "status",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🎯"
					}),
					" ",
					focusNote,
					". ",
					TEXT.focusAllLevels
				]
			}),
			painting && wide ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaintedWorld, {
				first: world === 2 ? 10 : 0,
				markers: world === 2 ? CAMPAIGN_MARKERS_2 : CAMPAIGN_MARKERS,
				painting,
				progress,
				open,
				next,
				onPlay,
				taleWon,
				taleWords,
				heroic,
				onHeroic
			}, world) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "gk-trail",
				"data-painted": painting ? true : void 0,
				style: trailStyle,
				children: shownLevels.map((i) => {
					const level = CAMPAIGN[i];
					const k = i % 10;
					const stars = progress[level.id]?.stars ?? 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "gk-stop",
						"data-key": k < 9 ? String(k + 1) : void 0,
						disabled: !open[i],
						"data-next": i === next && !progress[level.id]?.keyPassed || void 0,
						"aria-label": `${TEXT.levelLabel(i + 1, level.name)}. ${TEXT.levelStars(stars)}.${open[i] ? "" : ` ${TEXT.locked(i)}.`}`,
						title: open[i] ? level.intro : TEXT.locked(i),
						onClick: () => onPlay(i),
						children: [
							k < 9 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(k + 1) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gk-stop__number",
								"aria-hidden": "true",
								children: i + 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gk-stop__name",
								children: level.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, {
								stars,
								className: "gk-stop__stars"
							}),
							taleWon[i] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gk-stop__tale",
								title: "Tale challenge won",
								children: "📜"
							}),
							heroic.includes(level.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gk-stop__heroic",
								title: TEXT.heroicWon,
								children: "★"
							}),
							!open[i] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "gk-stop__lock",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "🔒"
									}),
									" ",
									TEXT.locked(i)
								]
							})
						]
					}), onHeroic && stars === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "button gk-heroic",
						"data-won": heroic.includes(level.id) || void 0,
						title: TEXT.heroicAbout,
						onClick: () => onHeroic(i),
						children: ["⚔️ ", TEXT.heroic]
					})] }, level.id);
				})
			}),
			world === 2 && world2Open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gk-endless",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: ["🕳️ ", TEXT.endlessName] }), endless ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: TEXT.endlessAbout(endless.best) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play",
					onClick: endless.onPlay,
					children: TEXT.endlessName
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["🔒 ", TEXT.endlessLocked] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "gk-campaign__note",
				role: "status",
				children: note
			})
		]
	});
}
function Stars({ stars, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className,
		"aria-hidden": "true",
		children: [
			1,
			2,
			3
		].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"data-on": n <= stars || void 0,
			children: "★"
		}, n))
	});
}
/** The painting with a gem button per level on its trail, and one card about the level shown. */
function PaintedWorld({ first, markers, painting, progress, open, next, onPlay, taleWon, taleWords, heroic, onHeroic }) {
	const [picked, setPicked] = (0, import_react.useState)(Math.min(first + 10 - 1, Math.max(first, next)));
	const [hover, setHover] = (0, import_react.useState)(null);
	const shown = hover ?? picked;
	const level = CAMPAIGN[shown];
	const stars = progress[level.id]?.stars ?? 0;
	const route = markers.slice(0, 10).map(([x, y]) => `${(x * 100).toFixed(2)},${(y * 100).toFixed(2)}`).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gk-world",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gk-world__paper",
			style: { backgroundImage: `url(${painting})` },
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				className: "gk-world__route",
				viewBox: "0 0 100 100",
				preserveAspectRatio: "none",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
					className: "gk-world__route-glow",
					points: route
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
					className: "gk-world__route-dots",
					points: route
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "gk-world__stops",
				children: CAMPAIGN.slice(first, first + 10).map((l, k) => {
					const i = first + k;
					const [x, y] = markers[k] ?? [.5, .5];
					const s = progress[l.id]?.stars ?? 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						style: {
							left: `${x * 100}%`,
							top: `${y * 100}%`
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "gk-gemstop",
							"data-key": k < 9 ? String(k + 1) : void 0,
							"aria-label": TEXT.stopLabel(i + 1, l.name, s, !open[i]),
							"aria-describedby": "gk-world-card",
							"aria-pressed": i === picked,
							"data-locked": !open[i] || void 0,
							"data-next": i === next && !progress[l.id]?.keyPassed || void 0,
							onMouseEnter: () => setHover(i),
							onMouseLeave: () => setHover(null),
							onFocus: () => setPicked(i),
							onClick: () => i === picked && open[i] ? onPlay(i) : setPicked(i),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: open[i] ? i + 1 : "🔒"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "gk-gemstop__pips",
							"aria-hidden": "true",
							children: [
								[
									1,
									2,
									3
								].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { "data-on": n <= s || void 0 }, n)),
								taleWon[i] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
									className: "gk-gemstop__tale",
									children: "📜"
								}),
								heroic.includes(l.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
									className: "gk-gemstop__heroic",
									children: "★"
								})
							]
						})]
					}, l.id);
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gk-world__card",
			id: "gk-world-card",
			"aria-live": "polite",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "gk-world__level",
					children: ["Level ", shown + 1]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: level.name }),
				level.intro && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: level.intro }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "gk-world__meta",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, {
						stars,
						className: "gk-world__stars"
					})
				}),
				taleWords && open[shown] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "gk-world__tale",
					"data-won": taleWon[shown] || void 0,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "📜"
						}),
						" ",
						taleWords(shown),
						taleWon[shown] ? " ✓" : ""
					]
				}),
				open[shown] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play gk-world__play",
					"data-key": "enter",
					onClick: () => onPlay(shown),
					children: TEXT.playLevel(shown + 1)
				}) : null,
				open[shown] && onHeroic && stars === 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "button gk-heroic",
					"data-won": heroic.includes(level.id) || void 0,
					title: TEXT.heroicAbout,
					onClick: () => onHeroic(shown),
					children: [
						"⚔️ ",
						TEXT.heroic,
						heroic.includes(level.id) ? " ★" : ""
					]
				}) : null,
				open[shown] ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "gk-world__lock",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🔒"
						}),
						" ",
						TEXT.locked(shown)
					]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/gem-keep/render/shapes.ts
var GEM_COLOURS = {
	red: {
		fill: "#e5383b",
		light: "#ffb3b0",
		dark: "#8c1418"
	},
	blue: {
		fill: "#2f80ed",
		light: "#b5d4ff",
		dark: "#123f86"
	},
	green: {
		fill: "#22a86a",
		light: "#a8f0c8",
		dark: "#0d5a35"
	},
	yellow: {
		fill: "#f5b800",
		light: "#fff1a8",
		dark: "#8a5a00"
	},
	purple: {
		fill: "#9b4fd6",
		light: "#e2c4ff",
		dark: "#4b1a78"
	}
};
/** The shape's corners around (0, 0), fitting a circle of radius 1. Null means a circle. */
function shapePoints(colour) {
	switch (colour) {
		case "blue": return null;
		case "red": return [
			0,
			1,
			2
		].map((i) => polar(-Math.PI / 2 + i * 2 * Math.PI / 3, 1)).map(([x, y]) => [x, y + .15]);
		case "green": return [
			0,
			1,
			2,
			3,
			4,
			5
		].map((i) => polar(i * Math.PI / 3, .95));
		case "yellow": return Array.from({ length: 10 }, (_, i) => polar(-Math.PI / 2 + i * Math.PI / 5, i % 2 ? .45 : 1.05));
		case "purple": return [
			[0, -1.05],
			[.6, 0],
			[0, 1.05],
			[-.6, 0]
		];
	}
}
function polar(angle, r) {
	return [Math.cos(angle) * r, Math.sin(angle) * r];
}
/** An SVG path for the shape, centred on (cx, cy) with radius r. */
function svgPath(colour, cx, cy, r) {
	const points = shapePoints(colour);
	if (!points) return `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
	return points.map(([x, y], i) => `${i ? "L" : "M"}${(cx + x * r).toFixed(2)},${(cy + y * r).toFixed(2)}`).join(" ") + " Z";
}
/** Traces the shape on a canvas (call fill/stroke afterwards). */
function traceShape(ctx, colour, cx, cy, r) {
	ctx.beginPath();
	const points = shapePoints(colour);
	if (!points) {
		ctx.arc(cx, cy, r, 0, Math.PI * 2);
		return;
	}
	points.forEach(([x, y], i) => i ? ctx.lineTo(cx + x * r, cy + y * r) : ctx.moveTo(cx + x * r, cy + y * r));
	ctx.closePath();
}
//#endregion
//#region src/games/gem-keep/ui/GemIcon.tsx
/** A gem as a small picture: the painted gem when there is one, otherwise the same shapes and colours as on the map. */
function GemIcon({ colours, size = 32, grade }) {
	const [main, ...more] = colours;
	const c = GEM_COLOURS[main];
	const id = `gk-shine-${main}`;
	const painted = colours.every((colour) => gemSpriteUrl(colour));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 40 40",
		"aria-hidden": "true",
		className: "gk-gem-icon",
		children: [painted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
			href: gemSpriteUrl(main),
			x: "2",
			y: "1",
			width: "36",
			height: "36"
		}), more.map((colour, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
			href: gemSpriteUrl(colour),
			x: 24 - i * 22,
			y: "24",
			width: "15",
			height: "15"
		}, colour))] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
				id,
				cx: "35%",
				cy: "30%",
				r: "75%",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0",
						stopColor: c.light
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0.45",
						stopColor: c.fill
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "1",
						stopColor: c.dark
					})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: svgPath(main, 20, 19, 14),
				fill: `url(#${id})`,
				stroke: "#fff",
				strokeWidth: "2.5",
				strokeLinejoin: "round"
			}),
			more.map((colour, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: svgPath(colour, 31 - i * 22, 31, 6.5),
				fill: GEM_COLOURS[colour].fill,
				stroke: "#fff",
				strokeWidth: "1.5",
				strokeLinejoin: "round"
			}, colour))
		] }), grade !== void 0 && grade > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "20",
			y: "24",
			textAnchor: "middle",
			fontSize: "13",
			fontWeight: "900",
			fill: "#fff",
			stroke: "#1d1b3a",
			strokeWidth: "3",
			paintOrder: "stroke",
			children: grade
		})]
	});
}
//#endregion
//#region src/games/gem-keep/ui/GemBook.tsx
/**
* The Gem Book (docs/plans/gem-keep-world2/PLAN.md, W.6): every colour and colour mix at every grade, filled in as the pupil
* makes them. One row a gem kind, one box a grade; World 2's gems (purple, grades 6 and 7) show locked until it opens.
*/
/** The book's rows: each colour mix, with the grades it comes in. */
var ROWS = (() => {
	const rows = /* @__PURE__ */ new Map();
	for (const key of BOOK_KEYS) {
		const [mix] = key.split(":");
		rows.set(mix, [...rows.get(mix) ?? [], bookGem(key).grade]);
	}
	return [...rows.entries()];
})();
var GRADES = Array.from({ length: GEM.maxGradeExtras }, (_, i) => i + 1);
function GemBook({ book, world2, onClose }) {
	const have = new Set(book);
	(0, import_react.useEffect)(() => {
		const onKey = (e) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [onClose]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "gk-tale-shelf gk-book",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": TEXT.bookTitle,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gk-tale-shelf__box",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: ["📖 ", TEXT.bookTitle] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: TEXT.bookIntro(book.length, BOOK_KEYS.length) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "gk-book__table",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						scope: "col",
						children: TEXT.bookGem
					}), GRADES.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						scope: "col",
						children: g
					}, g))] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: ROWS.map(([mix, grades]) => {
						const colours = bookGem(`${mix}:1`).colours;
						const name = TEXT.gemName(1, colours).replace(/^Grade 1 /, "");
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "row",
							children: name
						}), GRADES.map((g) => {
							const key = `${mix}:${g}`;
							if (!grades.includes(g)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { className: "gk-book__none" }, g);
							const got = have.has(key);
							const locked = !world2 && needsWorld2(key);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								"data-got": got || void 0,
								title: got ? TEXT.gemName(g, colours) : locked ? TEXT.bookLocked : TEXT.bookMissing,
								children: [got ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemIcon, {
									colours,
									grade: g,
									size: 28
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: locked ? "🔒" : "?"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sr-only",
									children: got ? TEXT.gemName(g, colours) : TEXT.bookMissing
								})]
							}, g);
						})] }, mix);
					}) })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button",
					"data-key": "esc",
					onClick: onClose,
					children: "Close"
				})
			]
		})
	});
}
//#endregion
//#region shared/gem-keep/level.ts
/**
* A Gem Keep level: the map, the path(s) enemies walk, and the waves. Levels are plain data
* (JSON in Phase 4), checked by `checkLevel` before they're played.
*/
function pathShape(corners) {
	const points = corners.map(([c, r]) => ({
		x: c + .5,
		y: r + .5
	}));
	const at = [0];
	for (let i = 1; i < points.length; i++) at.push(at[i - 1] + Math.abs(points[i].x - points[i - 1].x) + Math.abs(points[i].y - points[i - 1].y));
	return {
		points,
		at,
		length: at[at.length - 1]
	};
}
/** Where on the map something is, this far along a path. Past the end means at the Keep. */
function pointAlong(path, distance) {
	const { points, at } = path;
	if (distance <= 0) return points[0];
	for (let i = 1; i < points.length; i++) if (distance <= at[i]) {
		const t = (distance - at[i - 1]) / (at[i] - at[i - 1] || 1);
		return {
			x: points[i - 1].x + (points[i].x - points[i - 1].x) * t,
			y: points[i - 1].y + (points[i].y - points[i - 1].y) * t
		};
	}
	return points[points.length - 1];
}
/** Every tile a path covers, in order, including its corners. */
function pathTiles(corners) {
	const tiles = [];
	for (let i = 1; i < corners.length; i++) {
		const [c0, r0] = corners[i - 1];
		const [c1, r1] = corners[i];
		const steps = Math.abs(c1 - c0) + Math.abs(r1 - r0);
		for (let s = i === 1 ? 0 : 1; s <= steps; s++) tiles.push([c0 + Math.sign(c1 - c0) * s, r0 + Math.sign(r1 - r0) * s]);
	}
	return tiles;
}
var onGrid = ([c, r]) => c >= 0 && c < 16 && r >= 0 && r < 10;
var GROUND_OF = {
	"^": "rock",
	"~": "water",
	"#": "rubble",
	"*": "lava"
};
function groundOf(level) {
	const ground = level.map.map((row) => [...row].map((ch) => GROUND_OF[ch] ?? "grass"));
	for (const corners of level.paths) {
		for (const tile of pathTiles(corners)) if (onGrid(tile)) ground[tile[1]][tile[0]] = "path";
		const [kc, kr] = corners[corners.length - 1];
		ground[kr][kc] = "keep";
	}
	return ground;
}
//#endregion
//#region shared/gem-keep/engine.ts
/**
* The Gem Keep simulation. Pure: no screen, no React, no clock. `act` makes one of the
* player's moves, `step` moves the world on by one sixtieth of a second. Randomness comes
* from a seeded generator kept in the state, so the same seed and the same moves on the same
* steps always give the same game (which lets the server replay a run later if it needs to).
*
* Both functions change the state they're given, for speed: a level is about 40,000 steps.
* What happened in a step (shots, hits, kills) is added to `state.events` for the screen to
* show; the screen empties it.
*/
function newGame(level, seed = 1, options = {}) {
	const extras = (level.world ?? 1) >= 2 || !!options.extras;
	return {
		level,
		extras,
		maxGrade: extras ? GEM.maxGradeExtras : GEM.maxGrade,
		ground: groundOf(level),
		paths: level.paths.map(pathShape),
		step: 0,
		time: 0,
		phase: "build",
		wave: 0,
		mana: level.startMana ?? MANA.start,
		keep: 100,
		towers: [],
		inventory: Array(GEM.inventorySlots).fill(null),
		enemies: [],
		projectiles: [],
		spawns: [],
		stars: 0,
		wellLeft: MATHS.well.questions,
		wellStreak: 0,
		wellRoundRight: 0,
		surge: 0,
		shield: "ready",
		nextId: 1,
		random: seed >>> 0,
		vents: ventsOf(level),
		events: [],
		stats: {
			kills: 0,
			leaked: 0,
			manaEarned: 0,
			manaSpent: 0,
			wellMana: 0,
			wellAsked: 0,
			wellRight: 0,
			made: []
		}
	};
}
function ventsOf(level) {
	const vents = [];
	level.map.forEach((row, y) => [...row].forEach((ch, x) => ch === "*" && vents.push({
		x,
		y,
		next: CAVE.lava.every
	})));
	return vents;
}
/** A number from 0 up to 1, from the state's own generator (mulberry32). */
function random(state) {
	state.random = state.random + 1831565813 >>> 0;
	let t = state.random;
	t = Math.imul(t ^ t >>> 15, t | 1);
	t ^= t + Math.imul(t ^ t >>> 7, t | 61);
	return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
var towerAt = (state, x, y) => state.towers.find((t) => t.x === x && t.y === y);
var canBuildOn = (state, [x, y]) => state.ground[y]?.[x] === "grass" && !towerAt(state, x, y);
var isBossWave = (level, wave) => level.waves[wave - 1]?.groups.some((g) => BOSSES.includes(g.kind)) ?? false;
function spend(state, cost) {
	if (state.mana < cost) return false;
	state.mana -= cost;
	state.stats.manaSpent += cost;
	return true;
}
function earn(state, mana) {
	state.mana = Math.min(MANA.max, state.mana + mana);
	state.stats.manaEarned += mana;
}
var freeSlot = (state) => state.inventory.indexOf(null);
function gemAt$1(state, place) {
	if ("slot" in place) return state.inventory[place.slot] ?? null;
	return towerAt(state, place.x, place.y)?.gem ?? null;
}
function putGem(state, place, gem) {
	if ("slot" in place) state.inventory[place.slot] = gem;
	else towerAt(state, place.x, place.y).gem = gem;
}
var refuse = (reason) => ({
	ok: false,
	reason
});
var OK = { ok: true };
/** Makes one of the player's moves, if it's allowed. Nothing changes when it's refused. */
function act(state, action) {
	if (state.phase === "won" || state.phase === "lost") return refuse("game-over");
	switch (action.type) {
		case "build": {
			const { x, y } = action;
			if (towerAt(state, x, y)) return refuse("tower-there");
			if (!canBuildOn(state, [x, y])) return refuse("not-buildable");
			if (action.amp && !state.extras) return refuse("locked");
			if (!spend(state, action.amp ? TOWER.ampCost : TOWER.buildCost)) return refuse("no-mana");
			state.towers.push({
				x,
				y,
				level: 1,
				gem: null,
				targeting: "first",
				cooldown: 0,
				...action.amp ? { amp: true } : {}
			});
			return OK;
		}
		case "upgrade": {
			const tower = towerAt(state, action.x, action.y);
			if (!tower) return refuse("no-tower");
			if (tower.amp) return refuse("amp-tower");
			if (tower.level >= TOWER.maxLevel) return refuse("max-level");
			if (!spend(state, TOWER.upgradeCost[tower.level - 1])) return refuse("no-mana");
			tower.level++;
			return OK;
		}
		case "targeting": {
			const tower = towerAt(state, action.x, action.y);
			if (!tower) return refuse("no-tower");
			tower.targeting = action.mode;
			return OK;
		}
		case "create": {
			if (!state.extras && !BASIC_COLOURS.includes(action.colour)) return refuse("locked");
			const slot = freeSlot(state);
			if (slot < 0) return refuse("inventory-full");
			if (!spend(state, GEM.createCost)) return refuse("no-mana");
			state.inventory[slot] = {
				id: state.nextId++,
				grade: 1,
				colours: [action.colour]
			};
			noteMade(state, state.inventory[slot]);
			return OK;
		}
		case "place": {
			const tower = towerAt(state, action.x, action.y);
			if (!tower) return refuse("no-tower");
			if (tower.amp) return refuse("amp-tower");
			const gem = state.inventory[action.slot];
			if (!gem) return refuse("no-gem");
			state.inventory[action.slot] = tower.gem;
			tower.gem = gem;
			tower.cooldown = Math.max(tower.cooldown, .3);
			return OK;
		}
		case "take-out": {
			const tower = towerAt(state, action.x, action.y);
			if (!tower) return refuse("no-tower");
			if (!tower.gem) return refuse("no-gem");
			const slot = freeSlot(state);
			if (slot < 0) return refuse("inventory-full");
			state.inventory[slot] = tower.gem;
			tower.gem = null;
			return OK;
		}
		case "combine": {
			const a = gemAt$1(state, action.from);
			const b = gemAt$1(state, action.onto);
			if (!a || !b) return refuse("no-gem");
			const problem = combineProblem(a, b, state.maxGrade);
			if (problem) return refuse(problem);
			if (!spend(state, combineCost(a.grade))) return refuse("no-mana");
			putGem(state, action.from, null);
			const made = combined(a, b, state.nextId++);
			putGem(state, action.onto, made);
			noteMade(state, made);
			return OK;
		}
		case "start-wave": {
			if (state.phase === "wave") return refuse("wave-running");
			if (state.wave >= state.level.waves.length) return refuse("no-more-waves");
			const right = Math.max(0, Math.min(MATHS.gate.questions, Math.floor(action.gateRight ?? 0)));
			startWave(state, isBossWave(state.level, state.wave + 1) ? MATHS.gate.surge[right] : 0);
			return OK;
		}
		case "well-answer": {
			if (state.wellLeft <= 0) return refuse("well-empty");
			state.wellLeft--;
			state.stats.wellAsked++;
			let mana = 0;
			if (action.correct) {
				state.wellStreak++;
				state.stats.wellRight++;
				mana = MATHS.well.mana + (state.wellStreak >= MATHS.well.streakFrom ? MATHS.well.streakBonus : 0);
				earn(state, mana);
				state.stats.wellMana += mana;
				state.wellRoundRight++;
			} else state.wellStreak = 0;
			state.events.push({
				type: "well",
				correct: action.correct,
				mana,
				streak: state.wellStreak
			});
			if (state.wellLeft === 0 && state.wellRoundRight === MATHS.well.questions) luckyChest(state);
			return OK;
		}
		case "clear":
			if (state.ground[action.y]?.[action.x] !== "rubble") return refuse("no-rubble");
			if (action.right) state.ground[action.y][action.x] = "grass";
			state.events.push({
				type: "cleared",
				x: action.x,
				y: action.y,
				right: action.right
			});
			return OK;
		case "shield": {
			if (state.shield !== "offered") return refuse("no-shield");
			const right = Math.max(0, Math.min(MATHS.shield.questions, Math.floor(action.right)));
			const healed = Math.min(100 - state.keep, Math.round(right * MATHS.shield.heal * 100));
			state.keep += healed;
			state.shield = "used";
			state.events.push({
				type: "shield",
				healed
			});
			return OK;
		}
	}
}
/** Writes a new gem into this level's Gem Book list. */
function noteMade(state, gem) {
	const key = bookKey(gem);
	if (!state.stats.made.includes(key)) state.stats.made.push(key);
}
/** Lucky chest: a free grade 1 or 2 gem of a random colour, if the bag has room. */
function luckyChest(state) {
	const slot = freeSlot(state);
	const grade = random(state) < MATHS.chest.grade2 ? 2 : 1;
	const colour = BASIC_COLOURS[Math.floor(random(state) * BASIC_COLOURS.length)];
	const gem = slot < 0 ? null : {
		id: state.nextId++,
		grade,
		colours: [colour]
	};
	if (gem) {
		state.inventory[slot] = gem;
		noteMade(state, gem);
	}
	state.events.push({
		type: "chest",
		gem
	});
}
/** Rockjaw digs and the Gem Thief throws smoke. */
function specialMoves(state, e) {
	if (e.kind === "mole") {
		const { digAt, digSeconds, digForward } = SPECIALS.mole;
		const length = trackLength(state, e);
		if (!e.dug && e.distance >= length * digAt) {
			e.dug = true;
			e.hiddenUntil = state.time + digSeconds;
			state.events.push({
				type: "dig",
				x: e.x,
				y: e.y,
				up: false
			});
			e.distance = Math.min(length - 1, e.distance + length * digForward);
		} else if (e.dug && e.hiddenUntil && e.hiddenUntil <= state.time) {
			e.hiddenUntil = void 0;
			state.events.push({
				type: "dig",
				x: e.x,
				y: e.y,
				up: true
			});
		}
	}
	if (e.kind === "thief" && e.nextSmoke !== void 0 && state.time >= e.nextSmoke) {
		const { smokeEvery, smokeRadius, stunSeconds } = SPECIALS.thief;
		e.nextSmoke = state.time + smokeEvery;
		for (const t of state.towers) if ((t.x + .5 - e.x) ** 2 + (t.y + .5 - e.y) ** 2 <= smokeRadius * smokeRadius) t.stunnedUntil = state.time + stunSeconds;
		state.events.push({
			type: "smoke",
			x: e.x,
			y: e.y,
			radius: smokeRadius
		});
	}
}
/** The Gem Thief got to the Keep: one gem from the bag is gone (the biggest). */
function stealGem(state) {
	let best = -1;
	state.inventory.forEach((g, i) => {
		if (g && (best < 0 || g.grade > state.inventory[best].grade)) best = i;
	});
	const gem = best >= 0 ? state.inventory[best] : null;
	if (best >= 0) state.inventory[best] = null;
	state.events.push({
		type: "stolen",
		gem
	});
}
function startWave(state, surge) {
	const wave = state.level.waves[state.wave];
	state.wave++;
	state.phase = "wave";
	state.surge = surge;
	const pathCount = state.paths.length;
	let turn = 0;
	for (const group of wave.groups) for (let i = 0; i < group.count; i++) state.spawns.push({
		at: state.time + (group.delay ?? 0) + i * group.gap,
		kind: group.kind,
		path: group.path ?? turn++ % pathCount
	});
	state.spawns.sort((a, b) => a.at - b.at);
	state.events.push({
		type: "wave-start",
		wave: state.wave,
		surge
	});
}
/** Health of this kind of enemy in this wave of a level this tough. */
var enemyHealth = (kind, wave, toughness = 1) => Math.round(ENEMIES[kind].health * (1 + HEALTH_PER_WAVE * (wave - 1)) * toughness);
/** Puts an enemy on the map (also used by tests and the stress test). */
function spawnEnemy(state, kind, path = 0, distance = 0) {
	const health = enemyHealth(kind, Math.max(1, state.wave), state.level.toughness);
	const enemy = {
		id: state.nextId++,
		kind,
		path,
		distance,
		x: 0,
		y: 0,
		health,
		maxHealth: health,
		slow: 0,
		slowUntil: 0,
		poisonPerSecond: 0,
		poisonUntil: 0,
		...kind === "beetle" ? { shell: true } : {},
		...kind === "thief" ? { nextSmoke: state.time + SPECIALS.thief.smokeEvery } : {}
	};
	Object.assign(enemy, whereIs(state, enemy));
	state.enemies.push(enemy);
	return enemy;
}
/** Bats fly a straight line from where their path starts to the Keep; everyone else walks the path. */
var flies = (kind) => kind === "bat";
function flightLine(path) {
	const a = path.points[0];
	const b = path.points[path.points.length - 1];
	return {
		a,
		b,
		length: Math.hypot(b.x - a.x, b.y - a.y)
	};
}
/** How long this enemy's way to the Keep is. */
function trackLength(state, e) {
	const path = state.paths[e.path];
	return flies(e.kind) ? flightLine(path).length : path.length;
}
/** Where an enemy is, from how far along its way it has come. */
function whereIs(state, e) {
	const path = state.paths[e.path];
	if (!flies(e.kind)) return pointAlong(path, e.distance);
	const { a, b, length } = flightLine(path);
	const t = length ? Math.max(0, Math.min(1, e.distance / length)) : 1;
	return {
		x: a.x + (b.x - a.x) * t,
		y: a.y + (b.y - a.y) * t
	};
}
/** Rockjaw underground, or anyone inside a tunnel: no tower can see them. */
var isHidden = (state, e) => (e.hiddenUntil ?? 0) > state.time || !flies(e.kind) && (state.level.tunnels ?? []).some((t) => t.path === e.path && e.distance >= t.from && e.distance <= t.to);
/** How far a tower's light reaches in a dark cave. */
function lightOf(tower) {
	if (tower.amp) return CAVE.light.amp;
	if (!tower.gem) return CAVE.light.base * .6;
	return CAVE.light.base + CAVE.light.perGrade * (tower.gem.grade - 1) + (tower.gem.colours.includes("yellow") ? CAVE.light.yellow : 0);
}
/** In a dark cave, an enemy can only be shot inside some tower's light. */
function isLit(state, e) {
	if (!state.level.dark) return true;
	return state.towers.some((t) => (t.x + .5 - e.x) ** 2 + (t.y + .5 - e.y) ** 2 <= lightOf(t) ** 2);
}
var remaining = (state, e) => trackLength(state, e) - e.distance;
/** The enemy a tower should shoot, or undefined if none is in range. */
function pickTarget(state, tower, range) {
	const cx = tower.x + .5;
	const cy = tower.y + .5;
	let best;
	for (const e of state.enemies) {
		if (e.health <= 0 || isHidden(state, e) || !isLit(state, e)) continue;
		const dx = e.x - cx;
		const dy = e.y - cy;
		if (dx * dx + dy * dy > range * range) continue;
		if (!best) best = e;
		else if (tower.targeting === "strongest") {
			if (e.health > best.health || e.health === best.health && remaining(state, e) < remaining(state, best)) best = e;
		} else if (remaining(state, e) < remaining(state, best)) best = e;
	}
	return best;
}
/** One shot landing on an enemy: damage, then each colour's effect. */
function hit(state, target, stats, colours) {
	let damage = stats.damage;
	const crit = stats.critChance > 0 && random(state) < stats.critChance;
	if (crit) damage *= stats.critMultiplier;
	if (target.shell && (crit || stats.poisonShare > 0)) {
		target.shell = false;
		state.events.push({
			type: "crack",
			x: target.x,
			y: target.y
		});
	}
	target.health -= target.shell ? damage * SPECIALS.beetle.shellShare : damage;
	let splash = 0;
	if (stats.splashRadius > 0) {
		const r2 = stats.splashRadius * stats.splashRadius;
		for (const e of state.enemies) {
			if (e === target || e.health <= 0 || isHidden(state, e)) continue;
			const dx = e.x - target.x;
			const dy = e.y - target.y;
			if (dx * dx + dy * dy <= r2) {
				e.health -= damage * stats.splashShare;
				splash++;
			}
		}
	}
	if (stats.slow > 0) {
		target.slow = Math.max(state.time < target.slowUntil ? target.slow : 0, stats.slow);
		target.slowUntil = state.time + stats.slowSeconds;
	}
	if (stats.poisonShare > 0) {
		const perSecond = damage * stats.poisonShare;
		if (state.time >= target.poisonUntil || perSecond >= target.poisonPerSecond) target.poisonPerSecond = perSecond;
		target.poisonUntil = state.time + stats.poisonSeconds;
	}
	state.events.push({
		type: "hit",
		x: target.x,
		y: target.y,
		colours,
		crit,
		splash,
		splashRadius: stats.splashRadius
	});
	if (stats.chainJumps > 0) {
		const zapped = /* @__PURE__ */ new Set([target.id]);
		let from = target;
		const reach = stats.chainRange * stats.chainRange;
		for (let j = 0; j < stats.chainJumps; j++) {
			let next;
			let best = reach;
			for (const e of state.enemies) {
				if (e.health <= 0 || zapped.has(e.id) || isHidden(state, e)) continue;
				const d = (e.x - from.x) ** 2 + (e.y - from.y) ** 2;
				if (d <= best) {
					best = d;
					next = e;
				}
			}
			if (!next) break;
			zapped.add(next.id);
			next.health -= damage * stats.chainShare;
			state.events.push({
				type: "zap",
				from: {
					x: from.x,
					y: from.y
				},
				to: {
					x: next.x,
					y: next.y
				}
			});
			from = next;
		}
	}
}
/** How much harder this tower hits from the Amplifiers next to it (sides and corners). */
function ampBoost(state, tower) {
	if (tower.amp) return 0;
	let n = 0;
	for (const t of state.towers) if (t.amp && Math.abs(t.x - tower.x) <= 1 && Math.abs(t.y - tower.y) <= 1) n++;
	return Math.min(n, TOWER.ampMost) * TOWER.ampBoost;
}
/** Moves the game on by one step (1/60 of a second). Does nothing between waves. */
function step(state) {
	if (state.phase !== "wave") return;
	state.step++;
	state.time = state.step * STEP;
	while (state.spawns.length && state.spawns[0].at <= state.time) {
		const s = state.spawns.shift();
		spawnEnemy(state, s.kind, s.path);
	}
	for (const e of state.enemies) {
		if (state.time < e.poisonUntil) e.health -= e.poisonPerSecond * STEP;
		if (e.health <= 0) continue;
		specialMoves(state, e);
		const slow = state.time < e.slowUntil ? e.slow : 0;
		e.distance += ENEMIES[e.kind].speed * (1 - slow) * STEP;
		if (e.distance >= trackLength(state, e)) {
			const damage = ENEMIES[e.kind].damage;
			state.keep = Math.max(0, state.keep - damage);
			state.stats.leaked++;
			state.events.push({
				type: "leak",
				kind: e.kind,
				damage
			});
			if (e.kind === "thief") stealGem(state);
			e.health = 0;
			e.distance = -1;
			continue;
		}
		Object.assign(e, whereIs(state, e));
	}
	for (const v of state.vents) {
		if (state.time < v.next) continue;
		const cooled = state.towers.some((t) => t.gem?.colours.includes("blue") && Math.abs(t.x - v.x) <= 1 && Math.abs(t.y - v.y) <= 1);
		v.next = state.time + (cooled ? CAVE.lava.everyCooled : CAVE.lava.every);
		const r2 = CAVE.lava.radius * CAVE.lava.radius;
		for (const e of state.enemies) if (e.health > 0 && !flies(e.kind) && !isHidden(state, e) && (e.x - v.x - .5) ** 2 + (e.y - v.y - .5) ** 2 <= r2) e.health -= CAVE.lava.damage * (state.level.toughness ?? 1);
		state.events.push({
			type: "lava",
			x: v.x + .5,
			y: v.y + .5,
			radius: CAVE.lava.radius
		});
	}
	for (const tower of state.towers) {
		tower.cooldown = Math.max(0, tower.cooldown - STEP);
		if (!tower.gem || tower.cooldown > 0 || (tower.stunnedUntil ?? 0) > state.time) continue;
		const base = shotStats(tower.gem, tower.level);
		const target = pickTarget(state, tower, base.range);
		if (!target) continue;
		const boost = state.surge + ampBoost(state, tower);
		const stats = boost ? {
			...base,
			damage: base.damage * (1 + boost)
		} : base;
		tower.cooldown = 1 / stats.rate;
		const x = tower.x + .5;
		const y = tower.y + .5;
		state.projectiles.push({
			x,
			y,
			target: target.id,
			stats,
			colours: tower.gem.colours
		});
		state.events.push({
			type: "shot",
			x,
			y,
			colours: tower.gem.colours
		});
	}
	const move = GEM.projectileSpeed * STEP;
	let kept = 0;
	for (const p of state.projectiles) {
		const target = state.enemies.find((e) => e.id === p.target && e.health > 0 && !isHidden(state, e));
		if (!target) continue;
		const dx = target.x - p.x;
		const dy = target.y - p.y;
		const gap = Math.hypot(dx, dy);
		if (gap <= move) {
			hit(state, target, p.stats, p.colours);
			continue;
		}
		p.x += dx / gap * move;
		p.y += dy / gap * move;
		state.projectiles[kept++] = p;
	}
	state.projectiles.length = kept;
	kept = 0;
	const born = [];
	for (const e of state.enemies) {
		if (e.health > 0) {
			state.enemies[kept++] = e;
			continue;
		}
		if (e.distance >= 0) {
			const mana = ENEMIES[e.kind].mana;
			earn(state, mana);
			state.stats.kills++;
			state.events.push({
				type: "kill",
				x: e.x,
				y: e.y,
				kind: e.kind,
				mana
			});
			if (e.kind === "slime") {
				for (let i = 0; i < SPECIALS.slime.splits; i++) born.push(e);
				state.events.push({
					type: "split",
					x: e.x,
					y: e.y
				});
			}
		}
	}
	state.enemies.length = kept;
	born.forEach((parent, i) => spawnEnemy(state, "slimeling", parent.path, Math.max(0, parent.distance - .25 * (i % 2))));
	if (state.keep <= 0) {
		state.phase = "lost";
		state.events.push({ type: "lost" });
		return;
	}
	if (state.shield === "ready" && state.keep < MATHS.shield.below * 100) {
		state.shield = "offered";
		state.events.push({ type: "keep-low" });
	}
	if (state.spawns.length === 0 && state.enemies.length === 0) {
		state.projectiles.length = 0;
		earn(state, MANA.waveClear);
		state.events.push({
			type: "wave-clear",
			wave: state.wave,
			mana: MANA.waveClear
		});
		state.surge = 0;
		state.wellLeft = MATHS.well.questions;
		state.wellRoundRight = 0;
		if (state.wave >= state.level.waves.length) {
			const left = state.keep / 100;
			state.stars = left >= STARS.three ? 3 : left >= STARS.two ? 2 : 1;
			state.phase = "won";
			state.events.push({
				type: "won",
				stars: state.stars
			});
		} else state.phase = "build";
	}
}
//#endregion
//#region src/games/gem-keep/render/draw.ts
/**
* Drawing Gem Keep on a canvas. Coordinates are logical pixels (TILE per tile); the engine scales the canvas.
*
* The painted Crystal Night pictures (../art.ts) are used when they're there: a board per level, and sprites
* for towers, gems, enemies, rocks and the Keep. Anything missing is drawn in code (shapes and gradients),
* as before. On a painted (night) board the gems also light the ground: soft pools of light drawn with
* 'lighter' blending from pre-drawn gradients (never shadowBlur, which is slow on Chromebooks).
*/
var keepLookPicture = (look) => {
	const url = keepLookUrl(look);
	return url ? picture(url) : null;
};
var WIDTH = 960;
var HEIGHT = 600;
/** Sizes for the painted sprites, in tiles. Tune here when pictures change. */
var ART = {
	/** Towers are this tall and wide, standing on the bottom of their tile. */
	tower: 1.25,
	/** Where the gem sits in a tower picture: share of the picture's height from its top. */
	towerGemAt: .3,
	/** A gem in a tower is this wide (grade 1); each grade adds a little. */
	gem: .46,
	keep: 1.45,
	rock: .9,
	/** Enemies are their size in config × this, across. */
	enemy: 2.6
};
/** Enemy pictures painted facing left (the rest face right). Flipped so every enemy faces where it walks. */
var ART_FACES_LEFT = /* @__PURE__ */ new Set(["runner", "boss"]);
/** An enemy's painting, if it has one yet (World 2's are drawn in code until they're painted). */
var enemyPicture = (kind) => SPRITES.includes(kind) ? spritePicture(kind) : null;
var newFx = () => ({
	now: 0,
	reducedMotion: false,
	night: false,
	flashes: /* @__PURE__ */ new Map(),
	facing: /* @__PURE__ */ new Map(),
	shakeUntil: 0
});
/** The Keep's tile: the end of the first path. */
var keepTile = (state) => state.level.paths[0][state.level.paths[0].length - 1];
/**
* The map, drawn once and kept: the level's painted board if it has loaded, otherwise grass, road and
* water in code. Rocks go on top either way (the painted rock where there is one). `brighter` lifts a
* dark board for projectors and bright rooms.
*/
function drawGround(ctx, state, small = false, brighter = false) {
	const board = picture(boardUrl(state.level.id, small));
	if (board) {
		ctx.drawImage(board, 0, 0, WIDTH, HEIGHT);
		if (brighter) {
			ctx.save();
			ctx.globalCompositeOperation = "screen";
			ctx.fillStyle = "rgba(150, 140, 205, 0.42)";
			ctx.fillRect(0, 0, WIDTH, HEIGHT);
			ctx.restore();
		}
	} else drawCodeGround(ctx, state);
	const rock = spritePicture("rock");
	for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) {
		if (state.ground[y][x] !== "rock") continue;
		if (rock) drawStanding(ctx, rock, (x + .5) * 60, (y + 1) * 60, ART.rock * 60, .4);
		else drawRock(ctx, x * 60, y * 60, x * 7 + y);
	}
	for (const corners of state.level.paths) {
		const [c0, r0] = corners[0];
		const [c1, r1] = corners[1];
		const ex = (Math.max(0, Math.min(15, c0)) + .5) * 60;
		const ey = (Math.max(0, Math.min(9, r0)) + .5) * 60;
		ctx.save();
		ctx.translate(ex, ey);
		ctx.rotate(Math.atan2(r1 - r0, c1 - c0));
		ctx.fillStyle = board ? "rgba(255, 120, 110, 0.7)" : "rgba(179, 38, 30, 0.55)";
		ctx.beginPath();
		ctx.moveTo(14, 0);
		ctx.lineTo(-8, -12);
		ctx.lineTo(-8, 12);
		ctx.closePath();
		ctx.fill();
		ctx.restore();
	}
}
/** Grass, water and the sandy road, drawn in code. */
function drawCodeGround(ctx, state) {
	for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) {
		const px = x * 60;
		const py = y * 60;
		ctx.fillStyle = (state.level.world ?? 1) >= 2 ? (x + y) % 2 ? "#4a3f5c" : "#544868" : (x + y) % 2 ? "#bfe3a5" : "#c9e9b1";
		ctx.fillRect(px, py, 60, 60);
		if (state.ground[y][x] === "water") {
			ctx.fillStyle = "#7cc4ef";
			ctx.fillRect(px, py, 60, 60);
			ctx.strokeStyle = "rgba(255,255,255,0.6)";
			ctx.lineWidth = 2;
			for (const dy of [18, 38]) {
				ctx.beginPath();
				ctx.moveTo(px + 10, py + dy);
				ctx.quadraticCurveTo(px + 20, py + dy - 6, px + 30, py + dy);
				ctx.quadraticCurveTo(px + 40, py + dy + 6, px + 50, py + dy);
				ctx.stroke();
			}
		}
	}
	for (const corners of state.level.paths) {
		ctx.lineCap = "round";
		ctx.lineJoin = "round";
		const trace = () => {
			ctx.beginPath();
			corners.forEach(([c, r], i) => {
				const x = (c + .5) * 60;
				const y = (r + .5) * 60;
				if (i) ctx.lineTo(x, y);
				else ctx.moveTo(x, y);
			});
		};
		trace();
		ctx.strokeStyle = "#c9a86a";
		ctx.lineWidth = 51.6;
		ctx.stroke();
		trace();
		ctx.strokeStyle = "#ecd9a6";
		ctx.lineWidth = 44.4;
		ctx.stroke();
		ctx.fillStyle = "rgba(160, 125, 70, 0.35)";
		pathTiles(corners).forEach(([c, r], i) => {
			ctx.beginPath();
			ctx.arc((c + .3 + i % 3 * .2) * 60, (r + .35 + i * 7 % 3 * .15) * 60, 3, 0, Math.PI * 2);
			ctx.fill();
		});
	}
}
/** A picture standing on the ground: `bottom` is where it touches, with a small dark shadow. */
function drawStanding(ctx, img, cx, bottom, size, shadow) {
	ctx.fillStyle = "rgba(5, 4, 20, 0.45)";
	ctx.beginPath();
	ctx.ellipse(cx, bottom - size * .08, size * shadow, size * .12, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.drawImage(img, cx - size / 2, bottom - size, size, size);
}
function drawRock(ctx, px, py, seed) {
	for (const [bx, by, br] of [
		[
			.38,
			.55,
			.26
		],
		[
			.64,
			.6,
			.2
		],
		[
			.5,
			.38,
			.18
		]
	]) {
		const r = br * 60 * (.9 + seed * 13 % 5 * .04);
		const g = ctx.createRadialGradient(px + bx * 60 - r / 3, py + by * 60 - r / 3, 2, px + bx * 60, py + by * 60, r);
		g.addColorStop(0, "#c9c6d6");
		g.addColorStop(1, "#7d7a92");
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.arc(px + bx * 60, py + by * 60, r, 0, Math.PI * 2);
		ctx.fill();
	}
}
/** The Keep, drawn every frame so it can shake when hit and glow while it's healthy. */
function drawKeep(ctx, state, fx) {
	const [c, r] = keepTile(state);
	const dx = fx.now < fx.shakeUntil && !fx.reducedMotion ? Math.sin(fx.now * 70) * 3 : 0;
	const cx = (c + .5) * 60 + dx;
	const look = fx.look && fx.look !== "castle" ? fx.look : null;
	const img = look ? keepLookPicture(look) : spritePicture("keep");
	if (fx.night) {
		const share = Math.max(0, state.keep) / 100;
		if (share > 0) drawGlow(ctx, "#ffb84d", cx, r * 60 + 21, 60 * (.7 + .5 * share), .25 + .45 * share);
	}
	if (img) drawSprite(ctx, `keep:${look ?? "art"}`, ART.keep * 60, cx, (r + 1) * 60 - ART.keep * 60 / 2, (k, mid) => {
		const s = ART.keep * 60;
		k.drawImage(img, mid - s / 2, mid - s / 2, s, s);
	});
	else if (look) drawLookKeep(ctx, look, cx, (r + .5) * 60);
	else drawCodeKeep(ctx, cx, (r + .5) * 60);
}
var LOOK_EMOJI = {
	treehouse: "🌳",
	lighthouse: "🗼",
	crystal: "💎",
	mushroom: "🍄"
};
/** A Keep look before its painting comes: its picture as a big emoji on a shadow. */
function drawLookKeep(ctx, look, cx, cy) {
	ctx.fillStyle = "rgba(29, 27, 58, 0.22)";
	ctx.beginPath();
	ctx.ellipse(cx, cy + 25.2, 33, 8, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.font = `${Math.round(63)}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText(LOOK_EMOJI[look] ?? "🏰", cx, cy);
}
function drawCodeKeep(ctx, cx, cy) {
	const w = 54;
	const h = 48;
	const left = cx - w / 2;
	const top = cy - h / 2 + 4;
	ctx.fillStyle = "rgba(29, 27, 58, 0.18)";
	ctx.beginPath();
	ctx.ellipse(cx, cy + h / 2, w * .6, 8, 0, 0, Math.PI * 2);
	ctx.fill();
	const g = ctx.createLinearGradient(left, top, left + w, top);
	g.addColorStop(0, "#7b5fe0");
	g.addColorStop(1, "#4529a3");
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.moveTo(left, top + h);
	ctx.lineTo(left, top);
	const merlon = w / 5;
	for (let i = 0; i < 5; i++) {
		const x = left + i * merlon;
		ctx.lineTo(x, i % 2 ? top + 8 : top);
		ctx.lineTo(x + merlon, i % 2 ? top + 8 : top);
	}
	ctx.lineTo(left + w, top + h);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#2a1866";
	ctx.beginPath();
	ctx.arc(cx, top + h - 12, 9, Math.PI, 0);
	ctx.rect(cx - 9, top + h - 12, 18, 12);
	ctx.fill();
	ctx.strokeStyle = "#2a1866";
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.moveTo(cx, top);
	ctx.lineTo(cx, top - 22);
	ctx.stroke();
	ctx.fillStyle = "#ffd23f";
	ctx.beginPath();
	ctx.moveTo(cx, top - 22);
	ctx.lineTo(cx + 16, top - 16);
	ctx.lineTo(cx, top - 10);
	ctx.closePath();
	ctx.fill();
}
/** A gem: its colour's shape with a shine. Mixed gems show every colour. */
function drawGem(ctx, gem, cx, cy, r) {
	const [main, ...more] = gem.colours;
	const c = GEM_COLOURS[main];
	traceShape(ctx, main, cx, cy, r);
	const g = ctx.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r * 1.1);
	g.addColorStop(0, c.light);
	g.addColorStop(.45, c.fill);
	g.addColorStop(1, c.dark);
	ctx.fillStyle = g;
	ctx.fill();
	ctx.lineWidth = Math.max(1.5, r * .14);
	ctx.strokeStyle = "#fff";
	ctx.stroke();
	more.forEach((colour, i) => {
		const angle = Math.PI * .25 + i * Math.PI * .5;
		traceShape(ctx, colour, cx + Math.cos(angle) * r * .9, cy + Math.sin(angle) * r * .9, r * .45);
		ctx.fillStyle = GEM_COLOURS[colour].fill;
		ctx.fill();
		ctx.lineWidth = 1.5;
		ctx.strokeStyle = "#fff";
		ctx.stroke();
	});
	drawPips(ctx, gem.grade, cx, cy + r + 7);
}
/** A gem from its painted pictures (main colour big, extra colours small on its edge), or null if any is missing. */
function gemPictures(gem) {
	const pics = gem.colours.map((c) => picture(gemSpriteUrl(c)));
	return pics.every(Boolean) ? pics : null;
}
function drawGemPicture(ctx, gem, pics, cx, cy, d) {
	const [main, ...more] = pics;
	ctx.drawImage(main, cx - d / 2, cy - d / 2, d, d);
	more.forEach((img, i) => {
		const angle = Math.PI * .25 + i * Math.PI * .5;
		const s = d * .5;
		ctx.drawImage(img, cx + Math.cos(angle) * d * .42 - s / 2, cy + Math.sin(angle) * d * .42 - s / 2, s, s);
	});
	drawPips(ctx, gem.grade, cx, cy + d * .5 + 6);
}
/** Grade: little pips under the gem. */
function drawPips(ctx, grade, cx, y) {
	if (grade <= 1) return;
	ctx.fillStyle = "#fff";
	ctx.strokeStyle = "#1d1b3a";
	ctx.lineWidth = 1.5;
	for (let i = 0; i < grade; i++) {
		ctx.beginPath();
		ctx.arc(cx + (i - (grade - 1) / 2) * 7, y, 2.6, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	}
}
/** A soft round light in one colour, drawn once and reused (cheap to copy, unlike shadowBlur). */
var glows = /* @__PURE__ */ new Map();
function glowSprite(colour) {
	let canvas = glows.get(colour);
	if (!canvas) {
		canvas = document.createElement("canvas");
		canvas.width = canvas.height = 128;
		const ctx = canvas.getContext("2d");
		const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
		g.addColorStop(0, colour);
		g.addColorStop(.35, withAlpha(colour, .45));
		g.addColorStop(1, withAlpha(colour, 0));
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, 128, 128);
		glows.set(colour, canvas);
	}
	return canvas;
}
function withAlpha(hex, alpha) {
	const n = parseInt(hex.slice(1), 16);
	return `rgba(${n >> 16}, ${n >> 8 & 255}, ${n & 255}, ${alpha})`;
}
function drawGlow(ctx, colour, cx, cy, radius, alpha) {
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
	ctx.drawImage(glowSprite(colour), cx - radius, cy - radius, radius * 2, radius * 2);
	ctx.restore();
}
/** A gently breathing brightness (steady when the device asks for less motion). */
var pulse = (fx, seed) => fx.reducedMotion ? 1 : 1 + Math.sin(fx.now * 2.2 + seed) * .12;
function towerTop(tower) {
	const s = ART.tower * 60;
	return {
		s,
		top: (tower.y + 1) * 60 - s + 60 * .06
	};
}
/** Where the gem sits in this tower (its centre). */
function gemSpot(tower) {
	const cx = (tower.x + .5) * 60;
	if (spritePicture(`tower-${tower.level}`)) {
		const { s, top } = towerTop(tower);
		return {
			x: cx,
			y: top + s * ART.towerGemAt,
			art: true
		};
	}
	return {
		x: cx,
		y: (tower.y + .5) * 60 - 2,
		art: false
	};
}
function drawTower(ctx, tower, glow, fx) {
	const cx = (tower.x + .5) * 60;
	const cy = (tower.y + .5) * 60;
	if (tower.amp) return drawAmp(ctx, tower, glow, fx);
	const img = spritePicture(`tower-${tower.level}`);
	if (img) {
		const { s, top } = towerTop(tower);
		ctx.fillStyle = "rgba(5, 4, 20, 0.45)";
		ctx.beginPath();
		ctx.ellipse(cx, (tower.y + 1) * 60 - 6, 25.2, 60 * .13, 0, 0, Math.PI * 2);
		ctx.fill();
		drawSprite(ctx, `tower:art:${tower.level}`, s, cx, top + s / 2, (k, mid) => k.drawImage(img, mid - s / 2, mid - s / 2, s, s));
	} else drawSprite(ctx, `tower:${tower.level}`, 60, cx, cy, (c, mid) => paintTowerBase(c, tower.level, mid, mid));
	if (tower.gem) {
		const gem = tower.gem;
		const spot = gemSpot(tower);
		const pics = spot.art ? gemPictures(gem) : null;
		if (pics) {
			const d = ART.gem * 60 * (1 + .07 * (gem.grade - 1));
			if (fx.night) drawGlow(ctx, GEM_COLOURS[gem.colours[0]].light, spot.x, spot.y, d * .95, .55 * pulse(fx, tower.x + tower.y));
			drawSprite(ctx, `gem:art:${gem.colours.join("+")}:${gem.grade}`, d * 1.8, spot.x, spot.y + d * .2, (k, mid) => drawGemPicture(k, gem, pics, mid, mid - d * .2, d));
		} else {
			const r = 10 + gem.grade * .8;
			if (fx.night) drawGlow(ctx, GEM_COLOURS[gem.colours[0]].light, spot.x, spot.y, r * 2, .5 * pulse(fx, tower.x + tower.y));
			drawSprite(ctx, `gem:${gem.colours.join("+")}:${gem.grade}`, 44, spot.x, spot.y, (c, mid) => drawGem(c, gem, mid, mid, r));
		}
	}
	if (glow) {
		ctx.strokeStyle = "#ffd23f";
		ctx.lineWidth = 4;
		roundRect(ctx, cx - 25, cy - 22, 50, 48, 12);
		ctx.stroke();
	}
}
/** The Amplifier (a stand-in until it's painted): a gold pylon with a pulsing ring that reaches the towers around it. */
function drawAmp(ctx, tower, glow, fx) {
	const cx = (tower.x + .5) * 60;
	const cy = (tower.y + .5) * 60;
	const p = pulse(fx, tower.x * 5 + tower.y);
	ctx.strokeStyle = `rgba(255, 210, 63, ${.25 + .25 * p})`;
	ctx.lineWidth = 3;
	ctx.setLineDash([6, 6]);
	roundRect(ctx, cx - 87, cy - 87, 174, 174, 16);
	ctx.stroke();
	ctx.setLineDash([]);
	const painted = spritePicture("amp");
	if (painted) {
		drawGlow(ctx, "#ffd23f", cx, cy, 48, .35 * p);
		drawStanding(ctx, painted, cx, (tower.y + 1) * 60, ART.tower * 60, .35);
	} else drawCodeAmp(ctx, cx, cy, p);
	if (glow) {
		ctx.strokeStyle = "#ffd23f";
		ctx.lineWidth = 4;
		roundRect(ctx, cx - 25, cy - 22, 50, 48, 12);
		ctx.stroke();
	}
}
function drawCodeAmp(ctx, cx, cy, p) {
	ctx.fillStyle = "rgba(29, 27, 58, 0.3)";
	ctx.beginPath();
	ctx.ellipse(cx, cy + 20, 20, 6, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#7a5a12";
	ctx.beginPath();
	ctx.moveTo(cx - 16, cy + 20);
	ctx.lineTo(cx + 16, cy + 20);
	ctx.lineTo(cx + 7, cy - 14);
	ctx.lineTo(cx - 7, cy - 14);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#ffd23f";
	ctx.beginPath();
	ctx.arc(cx, cy - 16, 8 + 2 * p, 0, Math.PI * 2);
	ctx.fill();
	drawGlow(ctx, "#ffd23f", cx, cy - 16, 22, .5 * p);
}
/** The pool of light a gem casts on the ground around its tower: bigger and brighter by grade. */
function drawTowerLight(ctx, tower, fx) {
	if (!tower.gem) return;
	const g = tower.gem.grade;
	const colour = GEM_COLOURS[tower.gem.colours[0]].fill;
	drawGlow(ctx, colour, (tower.x + .5) * 60, (tower.y + .75) * 60, 60 * (.85 + .15 * g), (.45 + .08 * g) * pulse(fx, tower.x * 3 + tower.y));
}
function paintTowerBase(ctx, level, cx, cy) {
	ctx.fillStyle = "rgba(29, 27, 58, 0.2)";
	ctx.beginPath();
	ctx.ellipse(cx, cy + 20, 22, 7, 0, 0, Math.PI * 2);
	ctx.fill();
	const g = ctx.createLinearGradient(cx - 22, 0, cx + 22, 0);
	g.addColorStop(0, "#a8a5bd");
	g.addColorStop(1, "#6e6a88");
	ctx.fillStyle = g;
	roundRect(ctx, cx - 21, cy - 18, 42, 40, 9);
	ctx.fill();
	ctx.fillStyle = "#4a4770";
	roundRect(ctx, cx - 15, cy - 12, 30, 26, 7);
	ctx.fill();
	for (let i = 0; i < level; i++) {
		ctx.fillStyle = "#ffd23f";
		ctx.beginPath();
		ctx.arc(cx - 10 + i * 10, cy + 18, 3, 0, Math.PI * 2);
		ctx.fill();
	}
}
function roundRect(ctx, x, y, w, h, r) {
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, r);
}
var ENEMY_LOOK = {
	walker: {
		body: "#9b5de5",
		dark: "#5a2a99"
	},
	runner: {
		body: "#ff8c42",
		dark: "#b34d00"
	},
	brute: {
		body: "#6d6875",
		dark: "#36323d"
	},
	swarm: {
		body: "#3d3a4b",
		dark: "#1d1b26"
	},
	boss: {
		body: "#d62839",
		dark: "#6e0d17"
	},
	bat: {
		body: "#5b4a7a",
		dark: "#241a36"
	},
	slime: {
		body: "#7ee06b",
		dark: "#2f8a3a"
	},
	slimeling: {
		body: "#a8f08f",
		dark: "#3f9a45"
	},
	beetle: {
		body: "#3a7d8c",
		dark: "#123a44"
	},
	mole: {
		body: "#8a6a4a",
		dark: "#3d2a18"
	},
	thief: {
		body: "#2d2a3e",
		dark: "#0d0b16"
	}
};
function paintEnemyBody(ctx, kind, cx, cy) {
	const r = ENEMIES[kind].size * 60;
	const look = ENEMY_LOOK[kind];
	const g = ctx.createRadialGradient(cx - r * .3, cy - r * .4, r * .1, cx, cy, r);
	g.addColorStop(0, look.body);
	g.addColorStop(1, look.dark);
	ctx.fillStyle = g;
	ctx.beginPath();
	if (kind === "brute") ctx.roundRect(cx - r, cy - r, r * 2, r * 2, r * .45);
	else if (kind === "runner") ctx.ellipse(cx, cy, r * 1.15, r * .85, 0, 0, Math.PI * 2);
	else if (kind === "slime" || kind === "slimeling") ctx.ellipse(cx, cy + r * .2, r * 1.1, r * .8, 0, 0, Math.PI * 2);
	else if (kind === "bat") {
		for (const side of [-1, 1]) {
			ctx.moveTo(cx, cy);
			ctx.lineTo(cx + side * r * 1.9, cy - r * .7);
			ctx.lineTo(cx + side * r * 1.4, cy + r * .1);
			ctx.lineTo(cx + side * r * 1.6, cy + r * .5);
			ctx.closePath();
		}
		ctx.moveTo(cx + r * .8, cy);
		ctx.arc(cx, cy, r * .8, 0, Math.PI * 2);
	} else ctx.arc(cx, cy, r, 0, Math.PI * 2);
	ctx.fill();
	if (kind === "beetle") {
		ctx.strokeStyle = "#0b2a31";
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(cx, cy - r);
		ctx.lineTo(cx, cy + r);
		ctx.stroke();
	}
	if (kind === "thief") {
		ctx.fillStyle = "#c0392b";
		ctx.fillRect(cx - r * .75, cy - r * .3, r * 1.5, r * .4);
	}
	if (kind === "boss" || kind === "mole") {
		ctx.fillStyle = "#ffd23f";
		ctx.beginPath();
		ctx.moveTo(cx - r * .6, cy - r * .7);
		ctx.lineTo(cx - r * .6, cy - r * 1.25);
		ctx.lineTo(cx - r * .3, cy - r * .95);
		ctx.lineTo(cx, cy - r * 1.35);
		ctx.lineTo(cx + r * .3, cy - r * .95);
		ctx.lineTo(cx + r * .6, cy - r * 1.25);
		ctx.lineTo(cx + r * .6, cy - r * .7);
		ctx.closePath();
		ctx.fill();
	}
	if (kind !== "swarm") {
		ctx.fillStyle = "#fff";
		for (const side of [-1, 1]) {
			ctx.beginPath();
			ctx.arc(cx + side * r * .35, cy - r * .1, r * .22, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.fillStyle = "#1d1b3a";
		for (const side of [-1, 1]) {
			ctx.beginPath();
			ctx.arc(cx + side * r * .35 + r * .06, cy - r * .08, r * .1, 0, Math.PI * 2);
			ctx.fill();
		}
	}
}
/** A picture's shape filled with one colour (for the pale rim and the white hit flash). */
function silhouette(source, w, h, colour) {
	const canvas = document.createElement("canvas");
	canvas.width = Math.ceil(w);
	canvas.height = Math.ceil(h);
	const ctx = canvas.getContext("2d");
	ctx.drawImage(source, 0, 0, w, h);
	ctx.globalCompositeOperation = "source-in";
	ctx.fillStyle = colour;
	ctx.fillRect(0, 0, w, h);
	return canvas;
}
/** A painted enemy, facing `face`, with a thin pale rim so it stands out on a dark board. */
function paintEnemyArt(ctx, img, kind, face, mid, d) {
	ctx.save();
	ctx.translate(mid, mid);
	if (face === (ART_FACES_LEFT.has(kind) ? 1 : -1)) ctx.scale(-1, 1);
	const rim = silhouette(img, d, d, "rgba(225, 232, 255, 0.85)");
	for (let a = 0; a < 8; a++) ctx.drawImage(rim, -d / 2 + Math.cos(a * Math.PI / 4) * 1.5, -d / 2 + Math.sin(a * Math.PI / 4) * 1.5, d, d);
	ctx.drawImage(img, -d / 2, -d / 2, d, d);
	ctx.restore();
}
function drawEnemy(ctx, e, state, fx) {
	const time = state.time;
	const r = ENEMIES[e.kind].size * 60;
	const cx = e.x * 60;
	const bob = e.kind === "swarm" || fx.reducedMotion ? 0 : Math.sin(time * 8 + e.id) * 1.5;
	const cy = e.y * 60 + bob;
	const path = state.paths[e.path];
	if (path) {
		const ahead = pointAlong(path, e.distance + .1);
		if (Math.abs(ahead.x - e.x) > .01) fx.facing.set(e.id, ahead.x < e.x ? -1 : 1);
	}
	const face = fx.facing.get(e.id) ?? 1;
	ctx.fillStyle = fx.night ? "rgba(5, 4, 20, 0.5)" : "rgba(29, 27, 58, 0.18)";
	ctx.beginPath();
	ctx.ellipse(cx, e.y * 60 + r * .85, r * .9, r * .3, 0, 0, Math.PI * 2);
	ctx.fill();
	const img = enemyPicture(e.kind);
	if ((e.hiddenUntil ?? 0) > time) {
		ctx.fillStyle = "#5a4128";
		ctx.beginPath();
		ctx.ellipse(cx, e.y * 60 + r * .4, r * .9, r * .45, 0, Math.PI, 0);
		ctx.fill();
		return;
	}
	const flashing = (fx.flashes.get(e.id) ?? 0) > fx.now;
	if (img) {
		const d = r * ART.enemy;
		const size = Math.ceil(d + 6);
		drawSprite(ctx, `enemy:art:${e.kind}:${face}`, size, cx, cy, (k, mid) => paintEnemyArt(k, img, e.kind, face, mid, d));
		if (flashing) drawFlash(ctx, `enemy:flash:${e.kind}:${face}`, `enemy:art:${e.kind}:${face}`, size, cx, cy);
	} else {
		const size = Math.ceil(r * 2.8);
		drawSprite(ctx, `enemy:${e.kind}`, size, cx, cy, (c, mid) => paintEnemyBody(c, e.kind, mid, mid));
		if (flashing) drawFlash(ctx, `enemy:flash:${e.kind}`, `enemy:${e.kind}`, size, cx, cy);
	}
	if (e.slowUntil > time) {
		const spin = fx.reducedMotion ? 0 : fx.now * 1.5;
		ctx.strokeStyle = "rgba(150, 225, 255, 0.9)";
		ctx.lineWidth = 2.5;
		ctx.setLineDash([5, 5]);
		ctx.lineDashOffset = -spin * 10;
		ctx.beginPath();
		ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
		ctx.stroke();
		ctx.setLineDash([]);
		ctx.fillStyle = "#e6f7ff";
		for (let i = 0; i < 3; i++) {
			const a = spin + i * Math.PI * 2 / 3;
			const gx = cx + Math.cos(a) * (r + 4);
			const gy = cy + Math.sin(a) * (r + 4);
			ctx.beginPath();
			ctx.moveTo(gx, gy - 3.5);
			ctx.lineTo(gx + 2, gy);
			ctx.lineTo(gx, gy + 3.5);
			ctx.lineTo(gx - 2, gy);
			ctx.closePath();
			ctx.fill();
		}
	}
	if (e.poisonUntil > time) {
		ctx.fillStyle = "rgba(110, 235, 140, 0.85)";
		for (let i = 0; i < 3; i++) {
			const t = fx.reducedMotion ? i / 3 : (fx.now * .9 + i / 3 + e.id * .17) % 1;
			ctx.globalAlpha = 1 - t;
			ctx.beginPath();
			ctx.arc(cx + (i - 1) * r * .55, cy - r * .4 - t * r * 1.2, 2 + i * .6, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.globalAlpha = 1;
	}
	if (e.health < e.maxHealth) {
		const w = Math.max(20, r * 2);
		const top = cy - r * (img ? ART.enemy / 2 : 1) - (e.kind === "boss" ? 14 : 8);
		ctx.fillStyle = "rgba(29, 27, 58, 0.8)";
		ctx.fillRect(cx - w / 2 - 1, top - 1, w + 2, 6);
		ctx.fillStyle = e.health / e.maxHealth > .35 ? "#2bd47d" : "#ff5a4e";
		ctx.fillRect(cx - w / 2, top, w * Math.max(0, e.health) / e.maxHealth, 4);
	}
}
/** The hit flash: a quick light tint added over the enemy's own shape (not a solid white blob). */
function drawFlash(ctx, key, bodyKey, size, x, y) {
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	ctx.globalAlpha = .4;
	drawSprite(ctx, key, size, x, y, (k, mid) => {
		const body = sprite(bodyKey, size, () => {});
		k.drawImage(silhouette(body, body.width, body.height, "#ffffff"), mid - size / 2, mid - size / 2, size, size);
	});
	ctx.restore();
}
/**
* Pictures that never change (an enemy's body, a tower, a gem) are drawn once onto a small
* canvas at the screen's real resolution and then copied each frame, which is much quicker
* than redrawing gradients 60 times a second.
*/
var sprites = /* @__PURE__ */ new Map();
var spriteScale = 1;
/** Forget every cached sprite (a painted picture arrived, so the code-drawn ones are out of date). */
function clearSprites() {
	sprites.clear();
}
function sprite(key, size, paint) {
	let canvas = sprites.get(key);
	if (!canvas) {
		canvas = document.createElement("canvas");
		canvas.width = canvas.height = Math.ceil(size * spriteScale);
		const ctx = canvas.getContext("2d");
		ctx.scale(spriteScale, spriteScale);
		paint(ctx, size / 2);
		sprites.set(key, canvas);
	}
	return canvas;
}
function drawSprite(ctx, key, size, x, y, paint) {
	ctx.drawImage(sprite(key, size, paint), x - size / 2, y - size / 2, size, size);
}
var sameTile = (a, x, y) => !!a && a[0] === x && a[1] === y;
function drawFrame(ctx, state, ground, view, particles, scale, fx = newFx()) {
	if (scale !== spriteScale) {
		sprites.clear();
		spriteScale = scale;
	}
	ctx.drawImage(ground, 0, 0, WIDTH, HEIGHT);
	const tileHighlight = (tile, colour, width) => {
		if (!tile) return;
		ctx.strokeStyle = colour;
		ctx.lineWidth = width;
		ctx.strokeRect(tile[0] * 60 + width / 2, tile[1] * 60 + width / 2, 60 - width, 60 - width);
	};
	if (view.hoverTile && !sameTile(view.selectedTile, ...view.hoverTile)) tileHighlight(view.hoverTile, "rgba(255,255,255,0.8)", 3);
	drawCavePieces(ctx, state, fx);
	if (fx.night) for (const tower of state.towers) drawTowerLight(ctx, tower, fx);
	const chosen = view.selectedTile && state.towers.find((t) => sameTile(view.selectedTile, t.x, t.y));
	if (chosen?.gem) {
		const range = shotStats(chosen.gem, chosen.level).range * 60;
		ctx.fillStyle = "rgba(255, 210, 63, 0.14)";
		ctx.strokeStyle = "rgba(255, 210, 63, 0.95)";
		ctx.lineWidth = 2;
		ctx.setLineDash([8, 6]);
		ctx.beginPath();
		ctx.arc((chosen.x + .5) * 60, (chosen.y + .5) * 60, range, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.setLineDash([]);
	}
	if (view.ghost && view.selectedTile) {
		ctx.globalAlpha = .45;
		drawTower(ctx, {
			x: view.selectedTile[0],
			y: view.selectedTile[1],
			level: 1,
			gem: null,
			targeting: "first",
			cooldown: 0
		}, false, fx);
		ctx.globalAlpha = 1;
	}
	const keepRow = keepTile(state)[1];
	let keepDrawn = false;
	const towers = [...state.towers].sort((a, b) => a.y - b.y);
	for (const tower of towers) {
		if (!keepDrawn && tower.y > keepRow) {
			drawKeep(ctx, state, fx);
			keepDrawn = true;
		}
		drawTower(ctx, tower, view.glowTowers.some(([x, y]) => x === tower.x && y === tower.y), fx);
	}
	if (!keepDrawn) drawKeep(ctx, state, fx);
	for (const e of state.enemies) drawEnemy(ctx, e, state, fx);
	if (fx.facing.size > state.enemies.length + 64) {
		const alive = new Set(state.enemies.map((e) => e.id));
		for (const id of fx.facing.keys()) if (!alive.has(id)) fx.facing.delete(id);
		for (const id of fx.flashes.keys()) if (!alive.has(id)) fx.flashes.delete(id);
	}
	for (const p of state.projectiles) {
		const colour = GEM_COLOURS[p.colours[0]];
		const px = p.x * 60;
		const py = p.y * 60;
		const target = state.enemies.find((e) => e.id === p.target);
		if (target) {
			const dx = target.x * 60 - px;
			const dy = target.y * 60 - py;
			const len = Math.hypot(dx, dy) || 1;
			const tx = px - dx / len * 18;
			const ty = py - dy / len * 18;
			const trail = ctx.createLinearGradient(px, py, tx, ty);
			trail.addColorStop(0, withAlpha(colour.light, .9));
			trail.addColorStop(1, withAlpha(colour.light, 0));
			ctx.strokeStyle = trail;
			ctx.lineWidth = 5;
			ctx.lineCap = "round";
			ctx.beginPath();
			ctx.moveTo(px, py);
			ctx.lineTo(tx, ty);
			ctx.stroke();
		}
		if (fx.night) drawGlow(ctx, colour.fill, px, py, 14, .8);
		ctx.fillStyle = colour.light;
		ctx.beginPath();
		ctx.arc(px, py, 6, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = colour.fill;
		ctx.beginPath();
		ctx.arc(px, py, 3.5, 0, Math.PI * 2);
		ctx.fill();
	}
	drawTunnelRoofs(ctx, state);
	if (state.level.dark) drawDarkness(ctx, state);
	for (const p of particles) {
		if (p.life <= 0) continue;
		ctx.globalAlpha = Math.min(1, p.life / p.max * 1.5);
		if (p.text) {
			ctx.fillStyle = p.colour;
			ctx.font = `800 ${p.size}px ui-rounded, 'Nunito', system-ui, sans-serif`;
			ctx.textAlign = "center";
			ctx.lineWidth = 3;
			ctx.strokeStyle = "rgba(29,27,58,0.8)";
			ctx.strokeText(p.text, p.x, p.y);
			ctx.fillText(p.text, p.x, p.y);
		} else if (p.ring) {
			ctx.strokeStyle = p.colour;
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.arc(p.x, p.y, p.size * (1.2 - p.life / p.max), 0, Math.PI * 2);
			ctx.stroke();
		} else {
			if (fx.night) ctx.globalCompositeOperation = "lighter";
			ctx.fillStyle = p.colour;
			ctx.beginPath();
			ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
			ctx.fill();
			ctx.globalCompositeOperation = "source-over";
		}
	}
	ctx.globalAlpha = 1;
	tileHighlight(view.selectedTile, "#ffd23f", 4);
	tileHighlight(view.cursor, "#ff6b00", 4);
}
/** Rubble and lava vents (stand-ins until the cave boards are painted). Drawn every frame: rubble can be cleared. */
function drawCavePieces(ctx, state, fx) {
	const rubble = spritePicture("rubble");
	const lava = spritePicture("lava");
	for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) {
		const g = state.ground[y][x];
		if (g === "rubble" && rubble) drawStanding(ctx, rubble, (x + .5) * 60, (y + 1) * 60, ART.rock * 60, .4);
		else if (g === "lava" && lava) {
			const vent = state.vents.find((v) => v.x === x && v.y === y);
			const soon = vent ? Math.max(0, 1 - (vent.next - state.time) / 4) : 0;
			drawGlow(ctx, "#ff6b1a", (x + .5) * 60, (y + .5) * 60, 60 * (.6 + .5 * soon), .5 + .4 * pulse(fx, x + y));
			drawStanding(ctx, lava, (x + .5) * 60, (y + 1) * 60, ART.rock * 60, .4);
		} else if (g === "rubble") {
			ctx.fillStyle = "#6b5e55";
			for (const [dx, dy, r] of [
				[
					.3,
					.6,
					.2
				],
				[
					.65,
					.55,
					.24
				],
				[
					.48,
					.32,
					.18
				]
			]) {
				ctx.beginPath();
				ctx.arc((x + dx) * 60, (y + dy) * 60, r * 60, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
			ctx.beginPath();
			ctx.arc((x + .45) * 60, (y + .28) * 60, 4.2, 0, Math.PI * 2);
			ctx.fill();
		} else if (g === "lava") {
			const vent = state.vents.find((v) => v.x === x && v.y === y);
			const soon = vent ? Math.max(0, 1 - (vent.next - state.time) / 4) : 0;
			drawGlow(ctx, "#ff6b1a", (x + .5) * 60, (y + .5) * 60, 60 * (.6 + .5 * soon), .5 + .4 * pulse(fx, x + y));
			ctx.fillStyle = "#3a1a10";
			ctx.beginPath();
			ctx.ellipse((x + .5) * 60, (y + .55) * 60, 60 * .36, 60 * .24, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#ff8a2b";
			ctx.beginPath();
			ctx.ellipse((x + .5) * 60, (y + .55) * 60, 13.2, 60 * .12, 0, 0, Math.PI * 2);
			ctx.fill();
		}
	}
}
/** Tunnel roofs over their stretch of path: enemies inside are hidden (and can't be shot). */
function drawTunnelRoofs(ctx, state) {
	for (const t of state.level.tunnels ?? []) {
		const shape = pathShape(state.level.paths[t.path]);
		ctx.lineCap = "round";
		ctx.lineJoin = "round";
		const trace = () => {
			ctx.beginPath();
			for (let d = t.from; d <= t.to + .001; d += .25) {
				const p = pointAlong(shape, Math.min(d, t.to));
				if (d === t.from) ctx.moveTo(p.x * 60, p.y * 60);
				else ctx.lineTo(p.x * 60, p.y * 60);
			}
		};
		trace();
		ctx.strokeStyle = "#2a2233";
		ctx.lineWidth = 58.8;
		ctx.stroke();
		trace();
		ctx.strokeStyle = "#3d3349";
		ctx.lineWidth = 42;
		ctx.stroke();
	}
}
/** A dark cave: black everywhere except the pools of light round each tower. */
var darkCanvas = null;
function drawDarkness(ctx, state) {
	if (typeof document === "undefined") return;
	darkCanvas ??= document.createElement("canvas");
	const c = darkCanvas;
	if (c.width !== WIDTH) {
		c.width = WIDTH;
		c.height = HEIGHT;
	}
	const k = c.getContext("2d");
	if (!k) return;
	k.globalCompositeOperation = "source-over";
	k.clearRect(0, 0, WIDTH, HEIGHT);
	k.fillStyle = "rgba(4, 2, 12, 0.78)";
	k.fillRect(0, 0, WIDTH, HEIGHT);
	k.globalCompositeOperation = "destination-out";
	const pools = [...state.towers.map((t) => ({
		x: (t.x + .5) * 60,
		y: (t.y + .5) * 60,
		r: lightOf(t) * 60
	})), ...state.vents.map((v) => ({
		x: (v.x + .5) * 60,
		y: (v.y + .5) * 60,
		r: 54
	}))];
	const keep = state.level.paths[0][state.level.paths[0].length - 1];
	pools.push({
		x: (keep[0] + .5) * 60,
		y: (keep[1] + .5) * 60,
		r: 78
	});
	for (const p of pools) {
		const g = k.createRadialGradient(p.x, p.y, p.r * .55, p.x, p.y, p.r);
		g.addColorStop(0, "rgba(0,0,0,1)");
		g.addColorStop(1, "rgba(0,0,0,0)");
		k.fillStyle = g;
		k.beginPath();
		k.arc(p.x, p.y, p.r, 0, Math.PI * 2);
		k.fill();
	}
	ctx.drawImage(c, 0, 0, WIDTH, HEIGHT);
}
//#endregion
//#region src/games/gem-keep/engine/GameEngine.ts
/**
* Runs a Gem Keep game on a canvas: the fixed-step loop, drawing, taps and keys, pausing
* and speed. It lives outside React. The page talks to it through a few methods and the
* events below, and reads `engine.state` whenever `version` changes.
*/
/** Most particles alive at once; the oldest are reused. */
var MAX_PARTICLES = 240;
/** Never run more than this many steps for one frame (a slow device catches up slowly, not freezes). */
var MAX_STEPS_PER_FRAME = 8;
var GameEngine = class {
	level;
	seed;
	options;
	state;
	/** Goes up whenever the page should re-read the state. */
	version = 0;
	speed = 1;
	paused = false;
	/** A maths question is on screen: Calm mode pauses, Challenge mode slows down. */
	question = null;
	/** What the map highlights (chosen tile, keyboard cursor and so on). */
	view = {
		selectedTile: null,
		hoverTile: null,
		cursor: null,
		glowTowers: [],
		ghost: false
	};
	/** Frames drawn in the last second, for the stress test. */
	fps = 0;
	/** Draw a painted night board lighter (projectors, bright rooms). */
	brighter = false;
	canvas = null;
	ctx = null;
	ground = null;
	scale = 1;
	frame = 0;
	last = 0;
	carry = 0;
	particles = [];
	nextParticle = 0;
	listeners = {
		change: /* @__PURE__ */ new Set(),
		game: /* @__PURE__ */ new Set(),
		tile: /* @__PURE__ */ new Set()
	};
	cleanups = [];
	framesThisSecond = 0;
	secondStarted = 0;
	lastChange = 0;
	reducedMotion = false;
	fx = newFx();
	constructor(level, seed = 1, options = {}) {
		this.level = level;
		this.seed = seed;
		this.options = options;
		this.state = newGame(level, seed, options);
	}
	on(event, listener) {
		this.listeners[event].add(listener);
		return () => this.listeners[event].delete(listener);
	}
	emit(event, value) {
		for (const listener of this.listeners[event]) listener(value);
	}
	changed() {
		this.version++;
		this.emit("change", void 0);
	}
	/** Makes a move for the student. */
	act(action) {
		const result = act(this.state, action);
		if (result.ok) this.drainEvents();
		this.changed();
		return result;
	}
	setSpeed(speed) {
		this.speed = speed;
		this.paused = false;
		this.changed();
	}
	setPaused(paused) {
		this.paused = paused;
		this.changed();
	}
	/** Starts the level again from the beginning. */
	restart() {
		this.state = newGame(this.level, ++this.seed, this.options);
		this.particles.length = 0;
		this.paused = false;
		this.renderGround();
		this.changed();
	}
	/** Lighter or normal painted board. */
	setBrighter(brighter) {
		this.brighter = brighter;
		this.renderGround();
		this.changed();
	}
	/** A question opened (in this mode) or closed (null). */
	setQuestion(mode) {
		this.question = mode;
	}
	setView(view) {
		this.view = {
			...this.view,
			...view
		};
	}
	/** Starts drawing on this canvas. Returns a function that stops it. */
	attach(canvas) {
		this.canvas = canvas;
		this.ctx = canvas.getContext("2d");
		this.reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
		this.fx.reducedMotion = this.reducedMotion;
		this.fx.night = hasBoard(this.level.id);
		this.fx.look = this.options.look;
		const resize = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const width = canvas.clientWidth || WIDTH;
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(width * HEIGHT * dpr / WIDTH);
			this.scale = canvas.width / WIDTH;
			this.renderGround();
		};
		resize();
		preloadLevel(this.level.id, this.smallBoard());
		const stopPictures = onPictureLoaded(() => {
			clearSprites();
			this.renderGround();
		});
		const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
		observer?.observe(canvas);
		const tileAt = (event) => {
			const rect = canvas.getBoundingClientRect();
			const x = Math.floor((event.clientX - rect.left) / rect.width * 16);
			const y = Math.floor((event.clientY - rect.top) / rect.height * 10);
			return x >= 0 && x < 16 && y >= 0 && y < 10 ? [x, y] : null;
		};
		const down = (event) => {
			const tile = tileAt(event);
			if (!tile) return;
			this.view.cursor = null;
			this.emit("tile", {
				x: tile[0],
				y: tile[1]
			});
		};
		const move = (event) => {
			this.view.hoverTile = event.pointerType === "mouse" ? tileAt(event) : null;
		};
		const leave = () => this.view.hoverTile = null;
		const key = (event) => {
			const moves = {
				ArrowLeft: [-1, 0],
				ArrowRight: [1, 0],
				ArrowUp: [0, -1],
				ArrowDown: [0, 1]
			};
			const cursor = this.view.cursor ?? this.view.selectedTile ?? [0, 0];
			if (moves[event.key]) {
				event.preventDefault();
				const [dx, dy] = moves[event.key];
				this.view.cursor = [Math.max(0, Math.min(15, cursor[0] + dx)), Math.max(0, Math.min(9, cursor[1] + dy))];
				this.changed();
			} else if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				this.view.cursor = cursor;
				this.emit("tile", {
					x: cursor[0],
					y: cursor[1]
				});
			}
		};
		const focus = () => {
			this.view.cursor ??= this.view.selectedTile ?? [0, 0];
			this.changed();
		};
		const blur = () => {
			this.view.cursor = null;
			this.changed();
		};
		const visibility = () => {
			if (document.hidden && this.state.phase === "wave") this.setPaused(true);
		};
		canvas.addEventListener("pointerdown", down);
		canvas.addEventListener("pointermove", move);
		canvas.addEventListener("pointerleave", leave);
		canvas.addEventListener("keydown", key);
		canvas.addEventListener("focus", focus);
		canvas.addEventListener("blur", blur);
		document.addEventListener("visibilitychange", visibility);
		this.last = performance.now();
		const loop = (now) => {
			this.tick(now);
			this.frame = requestAnimationFrame(loop);
		};
		this.frame = requestAnimationFrame(loop);
		this.cleanups = [
			stopPictures,
			() => cancelAnimationFrame(this.frame),
			() => observer?.disconnect(),
			() => canvas.removeEventListener("pointerdown", down),
			() => canvas.removeEventListener("pointermove", move),
			() => canvas.removeEventListener("pointerleave", leave),
			() => canvas.removeEventListener("keydown", key),
			() => canvas.removeEventListener("focus", focus),
			() => canvas.removeEventListener("blur", blur),
			() => document.removeEventListener("visibilitychange", visibility)
		];
		return () => this.detach();
	}
	detach() {
		for (const cleanup of this.cleanups) cleanup();
		this.cleanups = [];
		this.canvas = null;
		this.ctx = null;
	}
	renderGround() {
		if (!this.canvas) return;
		const ground = this.ground ?? document.createElement("canvas");
		ground.width = this.canvas.width;
		ground.height = this.canvas.height;
		const ctx = ground.getContext("2d");
		if (!ctx) return;
		ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
		drawGround(ctx, this.state, this.smallBoard(), this.brighter);
		this.ground = ground;
	}
	/** Small screens use the 800-wide board. */
	smallBoard() {
		return (this.canvas?.width ?? WIDTH * 2) <= 900;
	}
	/** One animation frame: run the steps that are due, then draw. */
	tick(now) {
		const elapsed = Math.min(now - this.last, 250) / 1e3;
		this.last = now;
		if (now - this.secondStarted >= 1e3) {
			this.fps = this.framesThisSecond;
			this.framesThisSecond = 0;
			this.secondStarted = now;
		}
		this.framesThisSecond++;
		if (!this.paused && this.question !== "calm" && this.state.phase === "wave") {
			const speed = this.question === "challenge" ? this.speed * MATHS.challengeSpeed : this.speed;
			this.carry += elapsed * speed;
			let steps = 0;
			const most = Math.ceil(MAX_STEPS_PER_FRAME * speed);
			while (this.carry >= .016666666666666666 && steps < most) {
				step(this.state);
				this.carry -= STEP;
				steps++;
			}
			if (steps === most) this.carry = 0;
			if (this.drainEvents() || now - this.lastChange > 200) {
				this.lastChange = now;
				this.changed();
			}
		} else this.carry = 0;
		if (!this.paused && this.question !== "calm") this.moveParticles(elapsed);
		this.draw();
	}
	/** Turns the game's events into particles, and passes them on. True if the page should update now. */
	drainEvents() {
		let important = false;
		for (const event of this.state.events) {
			switch (event.type) {
				case "hit": {
					const sparks = event.colours.map((c) => GEM_COLOURS[c].light);
					this.burst(event.x * 60, event.y * 60, sparks, event.crit ? 10 : 4, event.crit ? 3.5 : 2.5);
					const target = this.state.enemies.find((e) => e.x === event.x && e.y === event.y);
					if (target) this.fx.flashes.set(target.id, this.fx.now + .08);
					if (event.splashRadius > 0) this.ring(event.x * 60, event.y * 60, GEM_COLOURS.red.light, event.splashRadius * 60 / 1.2);
					if (event.crit) {
						this.ring(event.x * 60, event.y * 60, "#ffd23f", 26);
						this.floatText(event.x * 60, event.y * 60 - 14, "!", "#ffd23f", 22);
					}
					break;
				}
				case "kill":
					this.burst(event.x * 60, event.y * 60, "#ffffff", event.kind === "boss" || event.kind === "mole" || event.kind === "thief" ? 24 : 8, 3);
					this.floatText(event.x * 60, event.y * 60 - 10, `+${event.mana}`, "#c8b6ff", 16);
					important = true;
					break;
				case "shot": break;
				case "lava":
					this.burst(event.x * 60, event.y * 60, [
						"#ff6b1a",
						"#ffb347",
						"#ffd23f"
					], 14, 4);
					this.ring(event.x * 60, event.y * 60, "#ff8a2b", event.radius * 60);
					break;
				case "cleared":
					if (event.right) this.burst(event.x * 60 + 30, event.y * 60 + 30, ["#6b5e55", "#a89a8e"], 16, 4);
					break;
				case "smoke":
					this.burst(event.x * 60, event.y * 60, [
						"#5c5870",
						"#8e8aa3",
						"#2d2a3e"
					], 26, 6);
					this.ring(event.x * 60, event.y * 60, "#8e8aa3", event.radius * 60);
					break;
				case "dig":
					this.burst(event.x * 60, event.y * 60, ["#5a4128", "#8a6a4a"], 16, 4);
					break;
				case "split":
					this.burst(event.x * 60, event.y * 60, ["#7ee06b", "#a8f08f"], 10, 3);
					break;
				case "crack":
					this.ring(event.x * 60, event.y * 60, "#9fe3f0", 18);
					this.floatText(event.x * 60, event.y * 60 - 12, "Crack!", "#9fe3f0", 14);
					break;
				case "zap": {
					const { from, to } = event;
					for (let k = 0; k <= 4; k++) {
						const t = k / 4;
						this.burst((from.x + (to.x - from.x) * t) * 60, (from.y + (to.y - from.y) * t) * 60, GEM_COLOURS.purple.light, 2, 2);
					}
					this.ring(to.x * 60, to.y * 60, GEM_COLOURS.purple.light, 14);
					break;
				}
				case "leak":
					if (!this.reducedMotion) this.fx.shakeUntil = this.fx.now + .35;
					important = true;
					break;
				default: important = true;
			}
			this.emit("game", event);
		}
		this.state.events.length = 0;
		return important;
	}
	particle() {
		if (this.particles.length < MAX_PARTICLES) {
			const p = {
				x: 0,
				y: 0,
				vx: 0,
				vy: 0,
				life: 0,
				max: 1,
				colour: "",
				size: 1
			};
			this.particles.push(p);
			return p;
		}
		const p = this.particles[this.nextParticle];
		this.nextParticle = (this.nextParticle + 1) % MAX_PARTICLES;
		p.text = void 0;
		p.ring = void 0;
		return p;
	}
	burst(x, y, colour, count, size) {
		if (this.reducedMotion) count = Math.min(count, 2);
		const colours = typeof colour === "string" ? [colour] : colour;
		for (let i = 0; i < count; i++) {
			const p = this.particle();
			const angle = Math.random() * Math.PI * 2;
			const speed = 40 + Math.random() * 90;
			Object.assign(p, {
				x,
				y,
				vx: Math.cos(angle) * speed,
				vy: Math.sin(angle) * speed,
				life: .45,
				max: .45,
				colour: colours[i % colours.length],
				size
			});
		}
	}
	ring(x, y, colour, size) {
		const p = this.particle();
		Object.assign(p, {
			x,
			y,
			vx: 0,
			vy: 0,
			life: .35,
			max: .35,
			colour,
			size,
			ring: true
		});
	}
	floatText(x, y, text, colour, size) {
		const p = this.particle();
		Object.assign(p, {
			x,
			y,
			vx: 0,
			vy: this.reducedMotion ? 0 : -40,
			life: .9,
			max: .9,
			colour,
			size,
			text
		});
	}
	moveParticles(seconds) {
		for (const p of this.particles) {
			if (p.life <= 0) continue;
			p.life -= seconds;
			p.x += p.vx * seconds;
			p.y += p.vy * seconds;
			p.vx *= .9;
			if (!p.text) p.vy *= .9;
		}
	}
	draw() {
		const { ctx, ground } = this;
		if (!ctx || !ground) return;
		ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
		this.fx.now = performance.now() / 1e3;
		drawFrame(ctx, this.state, ground, this.view, this.particles, this.scale, this.fx);
	}
};
//#endregion
//#region src/games/gem-keep/ui/MathsRound.tsx
/**
* A round of maths questions in the game: three at the Wave Gate,
* five for the Keep Shield, five for the Level Key, up to three at the Mana Well. Asks them
* one after another and reports how many were right and which facts were missed.
*/
function MathsRound({ pack, ctx, count, title, note, onMarked, onFinish, onClose, closeLabel, timeScale }) {
	const [question, setQuestion] = (0, import_react.useState)(() => pack.nextQuestion(ctx));
	const [tally, setTally] = (0, import_react.useState)({
		asked: 0,
		right: 0,
		missed: []
	});
	(0, import_react.useEffect)(() => {
		if (!question) onFinish({
			asked: count,
			right: count,
			missed: []
		});
	}, [
		question,
		count,
		onFinish
	]);
	const done = (0, import_react.useCallback)((result) => {
		const next = {
			asked: tally.asked + 1,
			right: tally.right + (result.correct ? 1 : 0),
			missed: result.correct ? tally.missed : [...tally.missed, result.fact]
		};
		setTally(next);
		if (next.asked >= count) onFinish(next);
		else setQuestion(pack.nextQuestion(ctx));
	}, [
		tally,
		count,
		onFinish,
		pack,
		ctx
	]);
	if (!question) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
		question,
		title,
		note: note?.(tally.asked, tally.right),
		onSubmit: (answer, ms) => {
			const result = pack.recordAnswer(question, answer, ms);
			return {
				...result,
				reward: onMarked?.(result)
			};
		},
		onDone: done,
		onClose: onClose && (() => onClose(tally)),
		closeLabel,
		closeIsSkip: false,
		timeScale
	});
}
//#endregion
//#region src/games/gem-keep/ui/GemKeepGame.tsx
/**
* One level of Gem Keep: the map (a canvas run by GameEngine) and everything around it,
* as ordinary React: the Keep's health, mana, wave controls, the gem forge, the gem bag and
* the panel for the chosen tile, tower or gem.
*
* Everything works by tapping (no dragging), with a mouse, and with the keyboard: every
* control is a real button, and the map takes arrow keys and Enter.
*/
/** Remembers "Brighter map" on this device. */
var BRIGHTER_KEY = "gem-keep-brighter";
function gemAt(state, place) {
	if ("slot" in place) return state.inventory[place.slot];
	return towerAt(state, place.x, place.y)?.gem ?? null;
}
var gemCount = (state) => state.inventory.filter(Boolean).length;
function groundName(state, x, y) {
	const tower = towerAt(state, x, y);
	if (tower?.amp) return TEXT.amp;
	if (tower) return tower.gem ? `tower with a ${TEXT.gemName(tower.gem.grade, tower.gem.colours).toLowerCase()}` : "empty tower";
	return {
		grass: "grass",
		rock: "rocks",
		water: "water",
		path: "path",
		keep: "the Keep",
		rubble: "rubble (tap to clear it)",
		lava: "a lava vent"
	}[state.ground[y][x]];
}
function GemKeepGame({ level, levelNumber = 1, settings = DEFAULT_SETTINGS, pack: givenPack, onEngine, timeScale, keyDone = false, keyWaits = false, onWin, onEnd, tale, onKeyPassed, onKeyResult, onNext, onMap, extras = false, look }) {
	const [engine] = (0, import_react.useState)(() => new GameEngine(level, Math.floor(Math.random() * 1e9), {
		extras,
		look
	}));
	const [pack] = (0, import_react.useState)(() => givenPack ?? new TimesTables());
	const [quiz, setQuiz] = (0, import_react.useState)(null);
	const [quizNumber, setQuizNumber] = (0, import_react.useState)(0);
	const openQuiz = (0, import_react.useCallback)((next) => {
		setQuizNumber((n) => n + 1);
		setQuiz(next);
	}, []);
	const [keyResult, setKeyResult] = (0, import_react.useState)(null);
	const ctx = (0, import_react.useMemo)(() => ({
		level: levelNumber,
		enabledTables: settings.enabledTables,
		division: settings.division,
		missingFactor: settings.missingFactor,
		multipleChoice: settings.multipleChoice
	}), [levelNumber, settings]);
	const canvasRef = (0, import_react.useRef)(null);
	(0, import_react.useSyncExternalStore)((0, import_react.useCallback)((notify) => engine.on("change", notify), [engine]), () => engine.version);
	const state = engine.state;
	const [selection, setSelection] = (0, import_react.useState)(null);
	const [combining, setCombining] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)("");
	const messageTimer = (0, import_react.useRef)(void 0);
	(0, import_react.useEffect)(() => {
		onEngine?.(engine);
		return engine.attach(canvasRef.current);
	}, [engine, onEngine]);
	const night = hasBoard(level.id);
	(0, import_react.useEffect)(() => {
		if (!night) return;
		let saved = false;
		try {
			saved = localStorage.getItem(BRIGHTER_KEY) === "1";
		} catch {}
		if (saved) engine.setBrighter(true);
	}, [engine, night]);
	const toggleBrighter = () => {
		const next = !engine.brighter;
		engine.setBrighter(next);
		try {
			localStorage.setItem(BRIGHTER_KEY, next ? "1" : "0");
		} catch {}
	};
	const say = (0, import_react.useCallback)((text) => {
		setMessage(text);
		window.clearTimeout(messageTimer.current);
		messageTimer.current = window.setTimeout(() => setMessage(""), 3e3);
	}, []);
	const run = (0, import_react.useCallback)((action) => {
		const result = engine.act(action);
		if (!result.ok) say(REFUSALS[result.reason]);
		return result.ok;
	}, [engine, say]);
	const combineInto = (0, import_react.useCallback)((onto) => {
		if (!combining) return false;
		const a = gemAt(engine.state, combining);
		const b = gemAt(engine.state, onto);
		if (!a || !b) return false;
		const problem = combineProblem(a, b, engine.state.maxGrade);
		if (problem) say(REFUSALS[problem]);
		else if (engine.state.mana < combineCost(a.grade)) say(REFUSALS["no-mana"]);
		else if (run({
			type: "combine",
			from: combining,
			onto
		})) {
			setCombining(null);
			setSelection("slot" in onto ? {
				kind: "gem",
				slot: onto.slot
			} : {
				kind: "tower",
				x: onto.x,
				y: onto.y
			});
		}
		return true;
	}, [
		combining,
		engine,
		say,
		run
	]);
	(0, import_react.useEffect)(() => engine.setQuestion(quiz ? settings.mode : null), [
		engine,
		quiz,
		settings.mode
	]);
	const reported = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const over = state.phase === "won" || state.phase === "lost";
		if (over && !reported.current) {
			reported.current = true;
			const won = state.phase === "won";
			if (won) onWin?.(state.stars, state);
			onEnd?.({
				result: won ? "won" : "lost",
				stars: won ? state.stars : 0,
				waves: state.wave,
				gameSeconds: Math.round(state.time),
				made: [...state.stats.made]
			});
		}
		if (!over) reported.current = false;
	});
	(0, import_react.useEffect)(() => {
		if (!quiz && state.shield === "offered" && state.phase === "wave") openQuiz({ kind: "shield" });
	});
	(0, import_react.useEffect)(() => engine.on("game", (event) => {
		if (event.type === "stolen") say(event.gem ? TEXT.stolen(TEXT.gemName(event.gem.grade, event.gem.colours)) : TEXT.stolenNone);
		else if (event.type === "smoke") say(TEXT.smoke);
		else if (event.type === "dig" && !event.up) say(TEXT.dig);
	}), [engine, say]);
	(0, import_react.useEffect)(() => engine.on("tile", ({ x, y }) => {
		const s = engine.state;
		const tower = towerAt(s, x, y);
		if (combining && tower?.gem) {
			combineInto({
				x,
				y
			});
			return;
		}
		setCombining(null);
		if (selection?.kind === "gem" && tower) {
			if (run({
				type: "place",
				slot: selection.slot,
				x,
				y
			})) setSelection({
				kind: "tower",
				x,
				y
			});
			return;
		}
		if (selection && selection.kind !== "gem" && selection.x === x && selection.y === y) setSelection(null);
		else if (tower) setSelection({
			kind: "tower",
			x,
			y
		});
		else if (canBuildOn(s, [x, y])) setSelection({
			kind: "tile",
			x,
			y
		});
		else if (s.ground[y]?.[x] === "rubble" && s.phase !== "won" && s.phase !== "lost") {
			setSelection(null);
			openQuiz({
				kind: "rubble",
				x,
				y
			});
		} else {
			setSelection(null);
			say(TEXT.cantBuild);
		}
	}), [
		engine,
		selection,
		combining,
		combineInto,
		run,
		say,
		openQuiz
	]);
	(0, import_react.useEffect)(() => {
		const from = combining ? gemAt(state, combining) : null;
		const glowTowers = state.towers.filter((t) => from ? t.gem && t.gem.id !== from.id && t.gem.grade === from.grade : selection?.kind === "gem").map((t) => [t.x, t.y]);
		engine.setView({
			selectedTile: selection && selection.kind !== "gem" ? [selection.x, selection.y] : null,
			ghost: selection?.kind === "tile" && canBuildOn(state, [selection.x, selection.y]),
			glowTowers
		});
	});
	(0, import_react.useEffect)(() => {
		if (selection?.kind === "tile" && towerAt(state, selection.x, selection.y)) setSelection({
			kind: "tower",
			x: selection.x,
			y: selection.y
		});
	});
	function clickSlot(slot) {
		const gem = state.inventory[slot];
		if (combining) {
			if (gem) combineInto({ slot });
			else setCombining(null);
			return;
		}
		if (selection?.kind === "tower" && gem) {
			run({
				type: "place",
				slot,
				x: selection.x,
				y: selection.y
			});
			return;
		}
		if (!gem || selection?.kind === "gem" && selection.slot === slot) setSelection(null);
		else setSelection({
			kind: "gem",
			slot
		});
	}
	function forge(colour) {
		if (!state.inventory.includes(null)) return say(REFUSALS["inventory-full"]);
		if (state.mana < GEM.createCost) return say(REFUSALS["no-mana"]);
		forgeNow(colour, selection?.kind === "tower" && !towerAt(state, selection.x, selection.y)?.gem ? {
			x: selection.x,
			y: selection.y
		} : null);
	}
	function forgeNow(colour, into) {
		if (!run({
			type: "create",
			colour
		})) return;
		const newest = engine.state.inventory.reduce((best, g, i) => g && (best < 0 || g.id > engine.state.inventory[best].id) ? i : best, -1);
		if (into) run({
			type: "place",
			slot: newest,
			x: into.x,
			y: into.y
		});
	}
	function startWave() {
		if (isBossWave(level, state.wave + 1)) openQuiz({ kind: "gate" });
		else run({ type: "start-wave" });
	}
	function restart() {
		setSelection(null);
		setCombining(null);
		setQuiz(null);
		setKeyResult(null);
		engine.restart();
	}
	const closeQuiz = (0, import_react.useCallback)(() => setQuiz(null), []);
	function quizRound() {
		if (!quiz) return null;
		const common = {
			pack,
			timeScale
		};
		switch (quiz.kind) {
			case "well": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathsRound, {
				...common,
				ctx,
				count: quiz.count,
				title: TEXT.well,
				note: (_, right) => TEXT.wellNote(right),
				onMarked: (result) => {
					const before = engine.state.mana;
					const gemsBefore = gemCount(engine.state);
					run({
						type: "well-answer",
						correct: result.correct
					});
					if (!result.correct) return void 0;
					const reward = TEXT.wellReward(engine.state.mana - before, engine.state.wellStreak);
					return engine.state.wellLeft === 0 && engine.state.wellRoundRight === MATHS.well.questions ? `${reward} ${TEXT.chest(gemCount(engine.state) > gemsBefore)}` : reward;
				},
				onFinish: closeQuiz,
				onClose: closeQuiz,
				closeLabel: TEXT.wellDone
			}, quizNumber);
			case "rubble": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathsRound, {
				...common,
				ctx,
				count: 1,
				title: TEXT.rubbleTitle,
				note: TEXT.rubbleNote,
				onFinish: ({ right }) => {
					setQuiz(null);
					run({
						type: "clear",
						x: quiz.x,
						y: quiz.y,
						right: right > 0
					});
					say(right > 0 ? TEXT.rubbleCleared : TEXT.rubbleStays);
				}
			}, quizNumber);
			case "gate": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathsRound, {
				...common,
				ctx,
				count: MATHS.gate.questions,
				title: TEXT.gateTitle,
				note: TEXT.gateNote,
				onFinish: ({ right }) => {
					setQuiz(null);
					if (run({
						type: "start-wave",
						gateRight: right
					})) say(TEXT.surge(engine.state.surge));
				}
			}, quizNumber);
			case "shield": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathsRound, {
				...common,
				ctx,
				count: MATHS.shield.questions,
				title: TEXT.shieldTitle,
				note: TEXT.shieldNote,
				onFinish: ({ right }) => {
					setQuiz(null);
					const before = engine.state.keep;
					if (run({
						type: "shield",
						right
					})) say(TEXT.shielded(engine.state.keep - before));
				}
			}, quizNumber);
			case "key": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathsRound, {
				...common,
				ctx: {
					...ctx,
					onlyFocus: true
				},
				count: MATHS.key.questions,
				title: TEXT.keyTitle,
				note: TEXT.keyNote,
				onFinish: (result) => {
					setQuiz(null);
					setKeyResult(result);
					onKeyResult?.(result.right);
					if (result.right >= keyRightNeeded(settings.keyPassMark)) onKeyPassed?.();
				}
			}, quizNumber);
		}
	}
	const keys = (event) => {
		if (event.key === "Escape") {
			setCombining(null);
			setSelection(null);
		}
	};
	const waves = level.waves.length;
	const over = state.phase === "won" || state.phase === "lost";
	const nextWave = state.wave + 1;
	const keepShare = Math.round(state.keep / 100 * 100);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gk",
		"data-night": night || void 0,
		onKeyDown: keys,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gk-title",
				children: [
					onMap && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "gk-map-button",
						"aria-label": TEXT.backToMapLong,
						onClick: onMap,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "←"
							}),
							" ",
							TEXT.backToMap
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "gk-title__name",
						children: TEXT.levelHeading(levelNumber, level.name)
					}),
					tale && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "gk-title__tale",
						"data-won": tale.won || void 0,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "📜"
							}),
							" Tale challenge: ",
							tale.words,
							tale.won ? " ✓" : ""
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gk-hud",
				role: "group",
				"aria-label": "Game status",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "gk-stat gk-stat--keep",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gk-stat__label",
								children: TEXT.keep
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gk-bar",
								role: "meter",
								"aria-label": TEXT.keep,
								"aria-valuemin": 0,
								"aria-valuemax": 100,
								"aria-valuenow": state.keep,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "gk-bar__fill",
									style: { width: `${keepShare}%` },
									"data-low": keepShare < 25 || void 0
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gk-stat__value",
								children: state.keep
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "gk-stat",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gk-stat__label",
								children: TEXT.mana
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "gk-stat__value gk-mana",
								children: ["◆ ", state.mana]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "gk-well",
								disabled: over || state.wellLeft === 0,
								"aria-label": TEXT.wellLabel(state.wellLeft),
								onClick: () => openQuiz({
									kind: "well",
									count: state.wellLeft
								}),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "💧"
									}),
									" ",
									TEXT.well,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "gk-well__left",
										children: state.wellLeft ? state.wellLeft : TEXT.wellResting
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "gk-stat",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gk-stat__value",
							children: TEXT.wave(Math.max(1, state.wave), waves)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "gk-controls",
						children: [
							over ? null : state.phase === "wave" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gk-wave-running",
								children: TEXT.waveRunning
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--play gk-start",
								"data-key": "enter",
								onClick: startWave,
								children: isBossWave(level, nextWave) ? TEXT.bossWave(Math.min(nextWave, waves)) : TEXT.nextWave(Math.min(nextWave, waves))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "gk-speed",
								role: "group",
								"aria-label": "Speed",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "gk-speed__button",
									"aria-pressed": engine.paused,
									"aria-label": engine.paused ? TEXT.resume : TEXT.pause,
									onClick: () => engine.setPaused(!engine.paused),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
										width: "18",
										height: "18",
										viewBox: "0 0 18 18",
										"aria-hidden": "true",
										children: engine.paused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
											d: "M4 2 L16 9 L4 16 Z",
											fill: "currentColor"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
											d: "M3 2 h4 v14 h-4 Z M11 2 h4 v14 h-4 Z",
											fill: "currentColor"
										})
									})
								}), SPEEDS.map((speed) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "gk-speed__button",
									"aria-pressed": !engine.paused && engine.speed === speed,
									"aria-label": TEXT.speed(speed),
									onClick: () => engine.setSpeed(speed),
									children: [speed, "×"]
								}, speed))]
							}),
							night && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "gk-bright",
								"aria-pressed": engine.brighter,
								"aria-label": TEXT.brighter,
								title: TEXT.brighter,
								onClick: toggleBrighter,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "☀"
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gk-main",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gk-board",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
							ref: canvasRef,
							className: "gk-canvas",
							tabIndex: 0,
							"aria-label": TEXT.boardLabel
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sr-only",
							"aria-live": "polite",
							children: engine.view.cursor ? TEXT.tileLabel(engine.view.cursor[0], engine.view.cursor[1], groundName(state, ...engine.view.cursor)) : ""
						}),
						engine.paused && !over && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "gk-paused",
							role: "status",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: TEXT.paused }),
								" ",
								TEXT.pausedHint
							]
						}),
						over && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EndCard, {
							state,
							keyResult,
							keyDone,
							keyWaits,
							passMark: keyRightNeeded(settings.keyPassMark),
							onKey: () => openQuiz({ kind: "key" }),
							onAgain: restart,
							onNext,
							onMap
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "gk-rotate",
							"aria-hidden": "true",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gk-rotate__icon",
								children: "📱↻"
							}), TEXT.rotate]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "gk-panel",
					"aria-label": "Gems and towers",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "gk-message",
							"aria-live": "polite",
							children: message
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChosenPanel, {
							state,
							selection,
							combining,
							run,
							onCombine: (from) => setCombining(from),
							onCancel: () => {
								setCombining(null);
								setSelection(null);
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "gk-section",
							"aria-labelledby": "gk-bag-title",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "gk-bag-title",
								className: "gk-section__title",
								children: TEXT.bag
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "gk-bag",
								children: state.inventory.map((gem, slot) => {
									const chosen = selection?.kind === "gem" && selection.slot === slot;
									const from = combining ? gemAt(state, combining) : null;
									const match = !!(from && gem && gem.id !== from.id && gem.grade === from.grade);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "gk-slot",
										"data-chosen": chosen || void 0,
										"data-match": match || void 0,
										"aria-pressed": chosen,
										"aria-label": gem ? TEXT.gemName(gem.grade, gem.colours) : TEXT.emptySlot(slot + 1),
										onClick: () => clickSlot(slot),
										children: gem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemIcon, {
											colours: gem.colours,
											grade: gem.grade,
											size: 34
										})
									}, slot);
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "gk-section",
							"aria-labelledby": "gk-forge-title",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								id: "gk-forge-title",
								className: "gk-section__title",
								children: [
									TEXT.forge,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "gk-cost",
										children: TEXT.cost(GEM.createCost)
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "gk-forge",
								children: COLOURS.filter((c) => state.extras || BASIC_COLOURS.includes(c)).map((colour) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "gk-forge__button",
									disabled: over || state.mana < GEM.createCost,
									onClick: () => forge(colour),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemIcon, {
										colours: [colour],
										size: 36
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: COLOUR_NAMES[colour] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: COLOUR_INFO[colour].power })] })]
								}, colour))
							})]
						})
					]
				})]
			}),
			quizRound()
		]
	});
}
function ChosenPanel({ state, selection, combining, run, onCombine, onCancel }) {
	if (combining) {
		const gem = gemAt(state, combining);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "gk-chosen",
			"aria-label": "Combining",
			children: [
				gem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemLine, { gem }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: TEXT.combineHint }),
				gem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "gk-cost",
					children: TEXT.combineCost(combineCost(gem.grade))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button gk-small",
					onClick: onCancel,
					children: TEXT.cancel
				})
			]
		});
	}
	if (!selection) return null;
	if (selection.kind === "gem") {
		const gem = state.inventory[selection.slot];
		if (!gem) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "gk-chosen",
			"aria-label": "Chosen gem",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemLine, { gem }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: TEXT.placeHint }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gk-actions",
					children: [gem.grade < state.maxGrade && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button gk-small",
						onClick: () => onCombine({ slot: selection.slot }),
						children: TEXT.combine
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button gk-small",
						onClick: onCancel,
						children: TEXT.cancel
					})]
				})
			]
		});
	}
	const { x, y } = selection;
	const tower = towerAt(state, x, y);
	if (!tower) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "gk-chosen",
		"aria-label": "Chosen tile",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: TEXT.buildHint }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gk-actions",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--primary gk-small",
					disabled: state.mana < TOWER.buildCost,
					onClick: () => run({
						type: "build",
						x,
						y
					}),
					children: TEXT.build(TOWER.buildCost)
				}),
				state.extras && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button gk-small",
					disabled: state.mana < TOWER.ampCost,
					onClick: () => run({
						type: "build",
						x,
						y,
						amp: true
					}),
					children: TEXT.buildAmp(TOWER.ampCost)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button gk-small",
					onClick: onCancel,
					children: TEXT.cancel
				})
			]
		})]
	});
	if (tower.amp) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "gk-chosen",
		"aria-label": TEXT.amp,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "gk-section__title",
			children: TEXT.amp
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: TEXT.ampAbout(TOWER.ampBoost) })]
	});
	const stats = tower.gem ? shotStats(tower.gem, tower.level) : null;
	const upgradeCost = TOWER.upgradeCost[tower.level - 1];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "gk-chosen",
		"aria-label": TEXT.tower(tower.level),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "gk-section__title",
				children: TEXT.tower(tower.level)
			}),
			tower.gem ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemLine, { gem: tower.gem }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: TEXT.towerEmpty }),
			stats && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "gk-stats",
				children: TEXT.stats(stats.damage, stats.rate, stats.range)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gk-actions",
				children: [
					tower.level < TOWER.maxLevel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "button button--primary gk-small",
						disabled: state.mana < upgradeCost,
						"aria-label": TEXT.upgrade(upgradeCost),
						onClick: () => run({
							type: "upgrade",
							x,
							y
						}),
						children: [
							TEXT.upgradeShort,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "gk-price",
								children: ["◆", upgradeCost]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "gk-max",
						children: TEXT.maxLevel
					}),
					tower.gem && tower.gem.grade < state.maxGrade && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button gk-small",
						onClick: () => onCombine({
							x,
							y
						}),
						children: TEXT.combine
					}),
					tower.gem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button gk-small",
						"aria-label": TEXT.takeOut,
						onClick: () => run({
							type: "take-out",
							x,
							y
						}),
						children: TEXT.takeOutShort
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gk-targeting",
				role: "radiogroup",
				"aria-label": TEXT.targeting,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "gk-targeting__label",
					"aria-hidden": "true",
					children: TEXT.targeting
				}), ["first", "strongest"].map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "radio",
					"aria-checked": tower.targeting === mode,
					className: "gk-toggle",
					onClick: () => run({
						type: "targeting",
						x,
						y,
						mode
					}),
					children: TEXT.targetingNames[mode]
				}, mode))]
			})
		]
	});
}
function GemLine({ gem }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "gk-gem-line",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemIcon, {
			colours: gem.colours,
			grade: gem.grade,
			size: 40
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: TEXT.gemName(gem.grade, gem.colours) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: gem.colours.map((c) => COLOUR_INFO[c].power).join(" + ") })] })]
	});
}
function EndCard({ state, keyResult, keyDone, keyWaits, passMark, onKey, onAgain, onNext, onMap }) {
	const won = state.phase === "won";
	const passed = !!keyResult && keyResult.right >= passMark;
	const open = keyDone || passed;
	const first = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => first.current?.focus(), [keyResult]);
	const main = !won ? {
		label: TEXT.tryAgain,
		run: onAgain
	} : !open && !keyWaits ? {
		label: keyResult ? TEXT.keyAgain : TEXT.keyStart,
		run: onKey
	} : keyWaits && !open ? {
		label: TEXT.playAgain,
		run: onAgain
	} : onNext ? {
		label: TEXT.nextLevel,
		run: onNext
	} : {
		label: TEXT.playAgain,
		run: onAgain
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "gk-end",
		role: "dialog",
		"aria-modal": "false",
		"aria-labelledby": "gk-end-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gk-end__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "gk-end-title",
					children: won ? TEXT.wonTitle : TEXT.lostTitle
				}),
				won && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "gk-stars",
					"aria-label": TEXT.stars(state.stars),
					children: [
						1,
						2,
						3
					].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"data-on": n <= state.stars || void 0,
						"aria-hidden": "true",
						children: "★"
					}, n))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: won ? TEXT.wonBody(Math.round(state.keep / 100 * 100)) : TEXT.lostBody }),
				won && !open && keyWaits && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "gk-key",
					children: TEXT.keyTomorrow
				}),
				won && !open && !keyWaits && !keyResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "gk-key",
					children: TEXT.keyIntro(passMark)
				}),
				keyResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gk-key",
					role: "status",
					"data-passed": passed || void 0,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: passed ? TEXT.keyPassed(keyResult.right) : TEXT.keyFailed(keyResult.right, passMark) }), !passed && keyResult.missed.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "gk-key__label",
						children: TEXT.keyPractise
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "gk-key__missed",
						children: keyResult.missed.map((fact, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: fact }, i))
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gk-end__actions",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							ref: first,
							type: "button",
							className: "button button--play",
							"data-key": "enter",
							onClick: main.run,
							children: main.label
						}),
						main.run !== onAgain && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button gk-small",
							onClick: onAgain,
							children: won ? TEXT.playAgain : TEXT.tryAgain
						}),
						onMap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button gk-small",
							onClick: onMap,
							children: TEXT.backToMapLong
						})
					]
				})
			]
		})
	});
}
//#endregion
//#region src/games/gem-keep/ui/GemKeepCampaign.tsx
/**
* The whole of Gem Keep: the campaign map, and a level once one is picked.
*
* It doesn't save anything itself: it reports levels, Level Keys and maths records through
* the `on…` props (GemKeepPlay saves them to the student's account). Without those props
* (the stand-alone preview, tests), progress is kept in this browser as in the class trial.
*/
/**
* Gem Keep always asks from the maths ladder (James, 17 Dec 2026), whatever the class's auto switch says: a teacher's or the
* pupil's own focus still picks ladder skills, as in every game; with none, the pupil's place on the ladder.
*/
function currentFocus(focus) {
	const now = currentFocus$1(focus);
	const ladder = now.ladder ?? NO_LADDER;
	if (hasFocus(now) || ladder.on) return now;
	return {
		...currentFocus$1(focus),
		ladder: {
			...ladder,
			on: true
		}
	};
}
/** Answers and right answers in all the records so far. */
function totals(pack) {
	let asked = 0;
	let right = 0;
	for (const s of pack.stats()) {
		asked += s.attempts;
		right += s.correct;
	}
	return {
		asked,
		right
	};
}
function GemKeepCampaign({ settings = DEFAULT_SETTINGS, initialProgress, initialFacts = [], note = TEXT.savedHere, onProgress = saveProgress, onLevelEnd, onKey, onAnswers, onEngine, focus = AUTO_FOCUS, loadFocus, after, initialExtras = NO_EXTRAS, onExtra, onExtras }) {
	const [progress, setProgress] = (0, import_react.useState)(() => initialProgress ?? loadProgress());
	const [playing, setPlaying] = (0, import_react.useState)(null);
	const [mode, setMode] = (0, import_react.useState)(null);
	const [extras, setExtras] = (0, import_react.useState)(initialExtras);
	const [bookOpen, setBookOpen] = (0, import_react.useState)(false);
	function changeExtras(change, item) {
		setExtras((x) => {
			const next = change(x);
			onExtras?.(next);
			return next;
		});
		if (item) onExtra?.(item);
	}
	const packOptions = {
		enabledTables: settings.enabledTables,
		division: settings.division
	};
	const [packFocus, setPackFocus] = (0, import_react.useState)(() => currentFocus(focus));
	const [pack, setPack] = (0, import_react.useState)(() => showingPack(makeFocusPack(initialFacts, packFocus, packOptions)));
	const startTotals = (0, import_react.useRef)(totals(pack));
	const begin = (0, import_react.useCallback)((from = pack) => {
		startTotals.current = totals(from);
	}, [pack]);
	function update(change) {
		setProgress(change);
	}
	const shown = (0, import_react.useRef)(progress);
	(0, import_react.useEffect)(() => {
		if (shown.current === progress) return;
		shown.current = progress;
		onProgress(progress);
	}, [progress, onProgress]);
	const unreported = (0, import_react.useRef)([]);
	(0, import_react.useEffect)(() => pack.onAnswer((answer) => unreported.current.push(answer)), [pack]);
	const reportFacts = (0, import_react.useCallback)(() => {
		if (unreported.current.length === 0) return;
		const answers = unreported.current;
		unreported.current = [];
		onAnswers?.(answers, pack.stats());
	}, [onAnswers, pack]);
	(0, import_react.useEffect)(() => {
		const hidden = () => document.visibilityState === "hidden" && reportFacts();
		document.addEventListener("visibilitychange", hidden);
		return () => {
			document.removeEventListener("visibilitychange", hidden);
			reportFacts();
		};
	}, [reportFacts]);
	/** The focus for the level about to start. A slow or failed lookup never holds up a level: the last one is kept. */
	async function freshFocus() {
		if (!loadFocus) return currentFocus(focus);
		return currentFocus(await Promise.race([loadFocus().catch(() => null), new Promise((done) => window.setTimeout(() => done(null), 1500))]) ?? packFocus);
	}
	const stories = useStories();
	const taleWon = CAMPAIGN.map((_, i) => stories.hasSeen(taleId(i)));
	const opening = useStoryOnce(OPENING.id, playing === null);
	const won = (i) => !!taleWon[i];
	const ending = useStoryOnce(ENDING.id, playing === null && !opening.open && worldWon(won, 1));
	const world2 = isUnlocked(progress, CAMPAIGN.map((l) => l.id), 10);
	const thief = useStoryOnce(THIEF.id, playing === null && !opening.open && !ending.open && world2);
	const ending2 = useStoryOnce(ENDING_2.id, playing === null && !opening.open && !ending.open && !thief.open && worldWon(won, 2));
	const [book, setBook] = (0, import_react.useState)(null);
	const [shelf, setShelf] = (0, import_react.useState)(false);
	const storyOpen = opening.open || ending.open || thief.open || ending2.open || book !== null || shelf || bookOpen;
	(0, import_react.useEffect)(() => {
		if (!shelf || book) return;
		const onKey = (e) => {
			if (e.key === "Escape" && !document.querySelector(".kit-story")) setShelf(false);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [shelf, book]);
	/** Starts a level, after its chapter page the first time (Heroic and Endless go straight in). */
	function start(index, how = null) {
		setMode(how);
		if (how) {
			play(index);
			return;
		}
		const chapter = index === null ? null : chapterStory(index);
		if (chapter && stories.shouldShow(chapter.id)) setBook({
			story: chapter,
			then: () => void play(index)
		});
		else play(index);
	}
	async function play(index) {
		let next = pack;
		if (index !== null) {
			const latest = await freshFocus();
			if (focusKey(latest) !== focusKey(packFocus)) {
				reportFacts();
				const records = new Map(initialFacts.map((f) => [f.key, f]));
				for (const s of pack.stats()) records.set(s.key, s);
				next = showingPack(makeFocusPack([...records.values()], latest, packOptions));
				setPackFocus(latest);
				setPack(next);
			}
		}
		begin(next);
		if (playing !== null) reportFacts();
		setPlaying(index);
	}
	const level = playing === null ? null : mode === "endless" ? ENDLESS_LEVEL : mode === "heroic" ? heroicLevel(CAMPAIGN[playing]) : CAMPAIGN[playing];
	const campaignLevel = playing === null ? null : CAMPAIGN[playing];
	const deep = mode === "endless" || playing !== null && worldOf(playing) === 2;
	useMusic(deep && trackUrl("game-gem-keep-deep") ? "game-gem-keep-deep" : null, true);
	const root = (0, import_react.useRef)(null);
	useGameKeys(root, !storyOpen);
	const backdrop = campaignLevel ? boardUrl(mode === "endless" ? ENDLESS.opensAfter : campaignLevel.id, true) : campaignUrl(true);
	const windowStyle = backdrop ? { "--gk-backdrop": `url(${backdrop})` } : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: root,
		className: "gk-window",
		style: windowStyle,
		children: [
			playing === null || !level ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CampaignMap, {
				progress,
				note,
				focusNote: focusNote(packFocus),
				onPlay: start,
				taleWon,
				taleWords: (i) => taleWords(TALE_GOALS[i]),
				taleButton: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "button gk-tale-button",
					onClick: () => setShelf(true),
					children: [
						"📜 The Keeper's Tale ",
						taleWon.filter(Boolean).length,
						"/",
						CAMPAIGN.length
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "button gk-tale-button",
					onClick: () => setBookOpen(true),
					children: ["📖 ", TEXT.bookButton(extras.book.length, BOOK_KEYS.length)]
				})] }),
				heroic: extras.heroic,
				onHeroic: (i) => start(i, "heroic"),
				endless: progress[ENDLESS.opensAfter] && progress[ENDLESS.opensAfter].stars > 0 ? {
					best: extras.endlessBest,
					onPlay: () => start(CAMPAIGN.findIndex((l) => l.id === ENDLESS.opensAfter), "endless")
				} : void 0,
				look: extras.look,
				onLook: (look) => changeExtras((x) => ({
					...x,
					look
				}), {
					type: "look",
					look
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemKeepGame, {
				level,
				levelNumber: playing + 1,
				extras: world2,
				look: extras.look,
				settings,
				pack,
				onEngine,
				keyDone: mode !== null || !!progress[level.id]?.keyPassed,
				keyWaits: mode === null && !progress[level.id]?.keyPassed && keyPassedToday(progress),
				tale: mode ? void 0 : {
					words: taleWords(TALE_GOALS[playing]),
					won: taleWon[playing]
				},
				onWin: (stars, state) => {
					if (mode === "heroic") {
						const id = CAMPAIGN[playing].id;
						changeExtras((x) => ({
							...x,
							heroic: x.heroic.includes(id) ? x.heroic : [...x.heroic, id]
						}), {
							type: "heroic",
							levelId: id,
							gameSeconds: Math.round(state.time)
						});
						return;
					}
					if (mode) return;
					update((p) => withWin(p, level.id, stars));
					const tale = taleStory(playing);
					if (taleMet(TALE_GOALS[playing], state) && stories.shouldShow(tale.id)) setBook({ story: tale });
				},
				onEnd: ({ made = [], ...end }) => {
					const now = totals(pack);
					const fresh = made.filter((k) => !extras.book.includes(k));
					if (fresh.length) changeExtras((x) => ({
						...x,
						book: [...x.book, ...fresh.filter((k) => !x.book.includes(k))]
					}), {
						type: "book",
						keys: fresh
					});
					if (mode === "endless") {
						const wave = end.result === "won" ? ENDLESS_LEVEL.waves.length : Math.max(1, end.waves);
						changeExtras((x) => ({
							...x,
							endlessBest: Math.max(x.endlessBest, wave)
						}), {
							type: "endless",
							wave,
							gameSeconds: end.gameSeconds
						});
					}
					if (mode === null) onLevelEnd?.({
						...end,
						levelId: level.id,
						asked: now.asked - startTotals.current.asked,
						right: now.right - startTotals.current.right
					});
					begin();
					reportFacts();
				},
				onKeyResult: (right) => {
					onKey?.(level.id, right);
					begin();
					reportFacts();
				},
				onKeyPassed: () => update((p) => withKey(p, level.id)),
				onNext: mode === null && playing + 1 < CAMPAIGN.length ? () => start(playing + 1) : void 0,
				onMap: () => void play(null)
			}, `${level.id}:${mode ?? ""}`),
			opening.open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
				story: OPENING,
				onClose: opening.close,
				endLabel: "Let's go!",
				className: "gk-storybook"
			}),
			ending.open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
				story: ENDING,
				onClose: ending.close,
				className: "gk-storybook"
			}),
			thief.open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
				story: THIEF,
				onClose: thief.close,
				endLabel: "Down we go!",
				className: "gk-storybook"
			}),
			ending2.open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
				story: ENDING_2,
				onClose: ending2.close,
				className: "gk-storybook"
			}),
			book && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
				story: book.story,
				endLabel: book.then ? "Let's go!" : "The end",
				className: "gk-storybook",
				onClose: () => {
					const then = book.then;
					setBook(null);
					then?.();
				}
			}),
			bookOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemBook, {
				book: extras.book,
				world2,
				onClose: () => setBookOpen(false)
			}),
			shelf && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "gk-tale-shelf",
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "The Keeper's Tale",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gk-tale-shelf__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "📜 The Keeper's Tale" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Win a level's Tale challenge to read what happens next. Win all ten in a world to finish its story." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryShelf, {
							stories: taleShelf((i) => isUnlocked(progress, CAMPAIGN.map((l) => l.id), i), (i) => taleWon[i]),
							book: { className: "gk-storybook" }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button",
							"data-key": "esc",
							onClick: () => setShelf(false),
							children: "Close"
						})
					]
				})
			}),
			after
		]
	});
}
//#endregion
//#region src/games/gem-keep/GemKeepPlay.tsx
/**
* Gem Keep for the signed-in student: their saved progress, maths records and the teacher's
* settings are loaded first, and everything they do is queued and saved to their account.
*/
function GemKeepPlay() {
	const { profile } = useAuth();
	const player = profile?.id ?? "";
	const [data, setData] = (0, import_react.useState)(null);
	const [offline, setOffline] = (0, import_react.useState)(false);
	const [saves, setSaves] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		let current = true;
		loadGemKeep(player).then((loaded) => {
			if (!current) return;
			setData(loaded);
			setOffline(loaded.offline);
		});
		return () => {
			current = false;
		};
	}, [player]);
	const flush = (0, import_react.useCallback)((keepalive = false) => void flushQueue(player, keepalive).then((done) => {
		setOffline(!done);
		if (done) setSaves((n) => n + 1);
	}), [player]);
	const keepCopy = (0, import_react.useCallback)((change) => setData((d) => {
		if (!d) return d;
		const next = {
			...d,
			...change
		};
		saveCopy(player, next);
		return next;
	}), [player]);
	const onProgress = (0, import_react.useCallback)((progress) => keepCopy({ progress }), [keepCopy]);
	const onExtras = (0, import_react.useCallback)((extras) => keepCopy({ extras }), [keepCopy]);
	const onExtra = (0, import_react.useCallback)((item) => {
		enqueue(player, item);
		flush();
	}, [player, flush]);
	const onLevelEnd = (0, import_react.useCallback)((level) => {
		enqueue(player, {
			type: "run",
			runId: crypto.randomUUID(),
			...level
		});
		flush();
	}, [player, flush]);
	const onKey = (0, import_react.useCallback)((levelId, right) => {
		enqueue(player, {
			type: "key",
			levelId,
			right
		});
		flush();
	}, [player, flush]);
	const onAnswers = (0, import_react.useCallback)((answers, facts) => {
		keepCopy({ facts });
		for (const [pack, group] of groupByPack(answers)) enqueue(player, {
			type: "answers",
			pack,
			batchId: crypto.randomUUID(),
			answers: group
		});
		flush(document.visibilityState === "hidden");
	}, [
		player,
		flush,
		keepCopy
	]);
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		role: "status",
		children: TEXT.loading
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemKeepCampaign, {
		settings: data.settings,
		focus: data.focus,
		loadFocus: offline ? void 0 : tryFetchMyFocus,
		initialProgress: data.progress,
		initialFacts: data.facts,
		note: offline ? TEXT.savingLater : TEXT.savedAccount,
		onProgress,
		onLevelEnd,
		initialExtras: data.extras,
		onExtra,
		onExtras,
		onKey,
		onAnswers,
		onEngine: void 0,
		after: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
			games: ["gem-keep"],
			watch: saves || null
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
			games: ["gem-keep"],
			watch: saves || null
		})] })
	});
}
//#endregion
export { GemKeepPlay };
