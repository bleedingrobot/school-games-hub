import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { i as SUPABASE_URL, r as SUPABASE_PUBLISHABLE_KEY, t as supabase } from "./supabase-DvvZNEBB.js";
import { t as fetchClockOffset } from "./multiplayer-YK1nK4Dy.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { n as useSearchParams, t as Link } from "./lib-BpAMa-ZI.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { i as useEdgeViewWith } from "./edgeLink-BhBrYNpP.js";
import { n as pollEvery } from "./calls-BxI4nq_C.js";
//#region src/games/showdown/art/paint/auction/coins.webp
var coins_default = new URL("coins-OrJQyi1y.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/auction/dragon.webp
var dragon_default = new URL("dragon-BVf1tNTJ.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/auction/egg.webp
var egg_default = new URL("egg-COGMW4Ms.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/auction/gavel.webp
var gavel_default = new URL("gavel-DxpGZI0C.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/auction/goblet.webp
var goblet_default = new URL("goblet-DEjuCja8.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/auction/lamp.webp
var lamp_default = new URL("lamp-CEO2Nuzy.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/auction/map.webp
var map_default = new URL("map-ClJF0y8b.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/auction/orb.webp
var orb_default = new URL("orb-Cd7IZBxK.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/auction-house-800.webp
var auction_house_800_default = new URL("auction-house-800-3aYF9CL2.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/auction-house.webp
var auction_house_default = new URL("auction-house-C9KHk6bR.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/clock-tower-800.webp
var clock_tower_800_default = new URL("clock-tower-800-fJyf82rr.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/clock-tower.webp
var clock_tower_default = new URL("clock-tower-XCrCRn57.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/gold-rush-800.webp
var gold_rush_800_default = new URL("gold-rush-800-CZ4bFvNj.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/gold-rush.webp
var gold_rush_default = new URL("gold-rush-DprQcEyN.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/king-hill-800.webp
var king_hill_800_default = new URL("king-hill-800-CBs-uGjC.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/king-hill.webp
var king_hill_default = new URL("king-hill-ibAtGSBa.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/lobby-800.webp
var lobby_800_default = new URL("lobby-800-D04YAPKu.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/lobby.webp
var lobby_default = new URL("lobby-CE7fD1Hg.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/night-sky-800.webp
var night_sky_800_default = new URL("night-sky-800-DT6F5rx8.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/night-sky.webp
var night_sky_default = new URL("night-sky-DuGbvID5.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/river-valley-800.webp
var river_valley_800_default = new URL("river-valley-800-BbxLt-5K.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/river-valley.webp
var river_valley_default = new URL("river-valley-D_95Tlxx.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/shrinking-island-800.webp
var shrinking_island_800_default = new URL("shrinking-island-800-6q_r2ntz.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/shrinking-island.webp
var shrinking_island_default = new URL("shrinking-island-CpzmbmrB.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/sky-climb-800.webp
var sky_climb_800_default = new URL("sky-climb-800-BNlZxMDz.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/sky-climb.webp
var sky_climb_default = new URL("sky-climb-MESuLgMl.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/so-close-800.webp
var so_close_800_default = new URL("so-close-800-BO3dcvPn.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/so-close.webp
var so_close_default = new URL("so-close-DOrHVXcu.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/stormy-sea-800.webp
var stormy_sea_800_default = new URL("stormy-sea-800-zYIydQbC.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/stormy-sea.webp
var stormy_sea_default = new URL("stormy-sea-DAkRdJZz.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/victory-800.webp
var victory_800_default = new URL("victory-800-Cb3rJeCb.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/back/victory.webp
var victory_default = new URL("victory-DhO2E6G0.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/badges/best-comeback.webp
var best_comeback_default = new URL("best-comeback-BJtzx0Xk.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/badges/best-healer.webp
var best_healer_default = new URL("best-healer-BkM1sXdN.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/badges/golden-moment.webp
var golden_moment_default = new URL("golden-moment-CK2OrWAt.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/badges/hard-worker.webp
var hard_worker_default = new URL("hard-worker-obfd4W0Z.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/badges/last-hit.webp
var last_hit_default = new URL("last-hit-DndiA0XF.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/badges/longest-streak.webp
var longest_streak_default = new URL("longest-streak-GnvPOQBL.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/badges/most-careful.webp
var most_careful_default = new URL("most-careful-BktAgtrW.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/badges/most-damage.webp
var most_damage_default = new URL("most-damage-BDVm1ZlS.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/badges/shield-wall.webp
var shield_wall_default = new URL("shield-wall-BKF1kjjn.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/badges/top-score.webp
var top_score_default = new URL("top-score-9Pjcv63A.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/banners/blue.webp
var blue_default = new URL("blue-DVrjucZe.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/banners/gold.webp
var gold_default = new URL("gold-DzuQEnnZ.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/banners/green.webp
var green_default = new URL("green-DubKdKZp.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/banners/red.webp
var red_default = new URL("red-B6noc-l5.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/clockwork-colossus-1.webp
var clockwork_colossus_1_default = new URL("clockwork-colossus-1-DIeUvIml.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/clockwork-colossus-2.webp
var clockwork_colossus_2_default = new URL("clockwork-colossus-2-DdzzbXla.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/clockwork-colossus-3.webp
var clockwork_colossus_3_default = new URL("clockwork-colossus-3-G6-BmtfN.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/comet-wyrm-1.webp
var comet_wyrm_1_default = new URL("comet-wyrm-1-B-zOkzPi.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/comet-wyrm-2.webp
var comet_wyrm_2_default = new URL("comet-wyrm-2-CYIBACyI.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/comet-wyrm-3.webp
var comet_wyrm_3_default = new URL("comet-wyrm-3-BWJj2b4e.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/river-titan-1.webp
var river_titan_1_default = new URL("river-titan-1-ex74DocA.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/river-titan-2.webp
var river_titan_2_default = new URL("river-titan-2-8XM1HFTi.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/river-titan-3.webp
var river_titan_3_default = new URL("river-titan-3-BCo8TyTX.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/storm-kraken-1.webp
var storm_kraken_1_default = new URL("storm-kraken-1-Ds_5hPuc.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/storm-kraken-2.webp
var storm_kraken_2_default = new URL("storm-kraken-2-mu-_J4fT.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/bosses/storm-kraken-3.webp
var storm_kraken_3_default = new URL("storm-kraken-3-CtsH5Q7H.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/fx/daze-stars.webp
var daze_stars_default = new URL("daze-stars-C92FNlqT.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/fx/golden-flash.webp
var golden_flash_default = new URL("golden-flash-CdwC-o6p.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/fx/heal-sparkles.webp
var heal_sparkles_default = new URL("heal-sparkles-Unt7LWwC.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/fx/hit-burst.webp
var hit_burst_default = new URL("hit-burst-CRGPdj15.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/fx/shield-crack.webp
var shield_crack_default = new URL("shield-crack-C_4TsCvE.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/fx/shield-dome.webp
var shield_dome_default = new URL("shield-dome-DSSBRuL6.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/fx/weak-spot.webp
var weak_spot_default = new URL("weak-spot-DOEVJq2P.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/goldrush/cave-in.webp
var cave_in_default = new URL("cave-in-DsaIaTgW.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/goldrush/seam-gem.webp
var seam_gem_default = new URL("seam-gem-bdnplRhO.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/goldrush/seam-gold.webp
var seam_gold_default = new URL("seam-gold-CHiuY10L.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/goldrush/seam-rich.webp
var seam_rich_default = new URL("seam-rich-B3tEi0p3.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/hill/crown.webp
var crown_default = new URL("crown-DE0frpoL.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/hill/throne.webp
var throne_default = new URL("throne-BGc8nfUR.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/island/palm.webp
var palm_default = new URL("palm-DeNqbqmT.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/island/rock.webp
var rock_default = new URL("rock-D9b4udOL.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/roles/guard.webp
var guard_default = new URL("guard-DVcbsYM5.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/roles/healer.webp
var healer_default = new URL("healer-cDRO2yTP.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/roles/striker.webp
var striker_default = new URL("striker-C1h_Eoj-.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/skyclimb/climber.webp
var climber_default = new URL("climber-CVffQF9S.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/skyclimb/cloud.webp
var cloud_default = new URL("cloud-BrgDE26J.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/skyclimb/summit-flag.webp
var summit_flag_default = new URL("summit-flag-C7tM_fwN.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/skyclimb/summit.webp
var summit_default = new URL("summit-CxN2liLT.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/ui/chest-open.webp
var chest_open_default = new URL("chest-open-BU-im9-l.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/ui/chest-shut.webp
var chest_shut_default = new URL("chest-shut-Bjp5_K8m.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/ui/controller-frame-800.webp
var controller_frame_800_default = new URL("controller-frame-800-DbGZ6fyl.webp", import.meta.url).href;
//#endregion
//#region src/games/showdown/art/paint/ui/controller-frame.webp
var controller_frame_default = new URL("controller-frame-CuvQUwoN.webp", import.meta.url).href;
//#endregion
//#region shared/showdown/bosses.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Class Showdown's boss roster (docs/SHOWDOWN-PLAN.md, Decisions "Boss roster"): four bosses, each with 3 painted phases
* (`src/games/showdown/art/paint/bosses/<id>-<phase>.webp`) and a backdrop (`back/<backdrop>.webp`). A class beats them
* in order: each boss beaten unlocks the next. After all four, the class picks any.
*/
var BOSSES = [
	{
		id: "river-titan",
		name: "River Titan",
		backdrop: "river-valley",
		roar: "The River Titan rises!"
	},
	{
		id: "storm-kraken",
		name: "Storm Kraken",
		backdrop: "stormy-sea",
		roar: "The Storm Kraken surfaces!"
	},
	{
		id: "clockwork-colossus",
		name: "Clockwork Colossus",
		backdrop: "clock-tower",
		roar: "The Clockwork Colossus winds up!"
	},
	{
		id: "comet-wyrm",
		name: "Comet Wyrm",
		backdrop: "night-sky",
		roar: "The Comet Wyrm streaks in!"
	}
];
BOSSES.map((b) => b.id);
var bossInfo = (id) => BOSSES.find((b) => b.id === id) ?? BOSSES[0];
/** Games a Showdown chest can pay into, with what it pays. */
var CHEST_GAMES = {
	archery: {
		name: "Archery Challenge",
		coin: "coins",
		base: 5,
		beaten: 3
	},
	goblinstorm: {
		name: "Goblin Storm",
		coin: "gold",
		base: 20,
		beaten: 10
	}
};
//#endregion
//#region shared/showdown/config.ts
var SHOWDOWN = {
	/** Round lengths the teacher can pick, in minutes (plan: 5, 10 or 15; default 10). */
	lengths: [
		5,
		10,
		15
	],
	defaultLength: 10,
	/** One marked answer every 4 seconds per pupil at most, and a 2-second wait after a wrong one. */
	paceMs: 4e3,
	wrongWaitMs: 2e3,
	/** Points for a correct answer: the same for every pupil and every role (no speed bonus). */
	pointsPerCorrect: 10,
	/** Streaks: 3 in a row = 1.5x, 5 in a row = 2x, capped there. A wrong answer only resets the streak. */
	streaks: [{
		from: 5,
		times: 2
	}, {
		from: 3,
		times: 1.5
	}],
	/** Damage to the boss for one correct answer, before streak and event multipliers. */
	damage: {
		striker: 1,
		guard: .5,
		healer: .5
	},
	/** Boss wind-up (shield check). */
	windUp: {
		/** How long pupils have to hold the shield. */
		ms: 15e3,
		/**
		* Enough = this many correct answers per pupil playing (per team in team modes) within the 15 seconds; a pupil can
		* count more than once. The plan said "60% of the pupils", but with 15 seconds nearly every class managed that, so
		* the simulator tuned it to answers instead: a typical class holds about 2 shields in 3 to 4 in 5 (bigger classes more).
		*/
		perPupil: 2,
		/** In solo, fewer than this share holding their own shield heals the boss. */
		soloHealShare: .6,
		/** A Guard's answer counts this many times. */
		guardCounts: 2,
		/** Outside a wind-up, each Guard answer banks this much towards the next one, up to `bankCap` of the target. */
		bankPerGuardAnswer: .25,
		bankCap: .1,
		/** A broken shield heals the boss by this share of its full health. */
		healShare: .1
	},
	/** Dazed: stars spin for at most 5 seconds; a Healer's correct answer wakes a classmate at once. */
	dazedMs: 5e3,
	/** Weak spot: hits count double for 10 seconds. */
	weakSpot: {
		ms: 1e4,
		times: 2,
		catchUpTimes: 2.5
	},
	/** Golden question: once a round, every pupil's next question is golden (their easiest skill), worth 3 hits. */
	golden: {
		ms: 2e4,
		times: 3,
		boxes: [3, 4]
	},
	/** The boss changes form at these shares of its health left. */
	phases: [.66, .33],
	/** After a phase change pupils may swap roles for this long. */
	roleSwapMs: 15e3,
	/** The last 30 seconds: drumroll, glowing bars, last-hit camera. */
	finalMs: 3e4,
	/** Teacher's enrage button: 20 seconds of angry boss, at most once a minute. */
	enrage: {
		ms: 2e4,
		cooldownMs: 6e4,
		times: 1.5,
		windUpMs: 1e4,
		weakSpotMs: 15e3
	},
	/** The big-event schedule: one about every 60 to 90 seconds, none in the last 40 seconds. */
	schedule: {
		firstMs: [4e4, 6e4],
		gapMs: [6e4, 9e4],
		quietEndMs: 4e4,
		goldenAt: [.4, .7]
	},
	/** Catch-up help (never shown as help): the bottom quarter in solo, or the trailing team, gets lucky chests. */
	catchUp: {
		bottomShare: .25,
		chestEvery: 6,
		chestPoints: 10
	},
	/** Pupils who haven't answered or joined in this long don't count towards the shield target. */
	idleMs: 6e4,
	/** 4 teams: the boss turns to a new leader only when it's this many points ahead, and at most this often. */
	chase: {
		margin: 20,
		minMs: 15e3
	},
	/** 2 teams: how far one answer's damage can move the boss on the bridge is smoothed by this many damage points. */
	tugSoftness: 20,
	/** A tug event for the projector each time the boss moves this far. */
	tugStep: .1,
	/** Ranks are snapshot this often for the "best comeback" award (after the first minute). */
	rankEveryMs: 3e4,
	/** Recap: 6 to 8 shout-outs to different pupils when possible. */
	awards: {
		min: 6,
		max: 8,
		carefulMinAnswers: 5,
		comebackMinPlaces: 3
	},
	teams: {
		2: ["red", "blue"],
		4: [
			"red",
			"blue",
			"gold",
			"green"
		]
	}
};
//#endregion
//#region src/games/showdown/voiceLines.ts
var ANNOUNCER = {
	joinNow: "Join now!",
	fight: "Three, two, one, fight!",
	windUp: "The boss is winding up! Shield up!",
	held: "Shield held!",
	broke: "The shield broke!",
	weakSpot: "Weak spot!",
	golden: "Golden question!",
	phase: "The boss is changing!",
	thirty: "Thirty seconds!",
	beaten: "The boss is beaten!",
	timeUp: "Time's up!",
	soClose: "So close!"
};
/** Gold Rush says these in place of the boss lines. */
var GOLD_RUSH_LINES = {
	joinNow: "Grab your pickaxe! Join now!",
	start: "Dig, dig, dig!",
	caveIn: "Cave-in! Prop up the roof!",
	held: "The roof holds!",
	broke: "Cave-in!",
	lode: "Mother lode! Double gold!",
	phase: "The mountain rumbles!",
	done: "You dug it all out!"
};
/** Sky Climb says these in place of the boss lines. */
var SKY_CLIMB_LINES = {
	joinNow: "Sky Climb! Join now, and get ready to climb!",
	start: "Climb to the summit! Three in a row is a jump!",
	storm: "A storm is coming! Keep answering to hold on!",
	held: "You held on! The storm has passed!",
	blown: "Whoosh! The wind blew some climbers back down!",
	updraft: "Updraft! Double height!",
	phase: "Above the clouds! Keep climbing!",
	done: "You reached the summit!"
};
/** Shrinking Island says these in place of the boss lines. */
var ISLAND_LINES = {
	joinNow: "Shrinking Island! Join now!",
	start: "Build the raft before the island sinks!",
	wave: "Big wave coming! Hold it back!",
	held: "We held back the wave!",
	broke: "Sploosh! The wave crashed over the beach!",
	crate: "A crate washed ashore! Double planks!",
	phase: "The tide is rising!",
	done: "The raft is ready! Sail away!"
};
/** King of the Hill says these in place of the boss lines, and who takes the crown. */
var HILL_LINES = {
	joinNow: "King of the Hill! Join now!",
	start: "Score fast to take the crown!",
	charge: "A challenger charges the hill!",
	held: "We held the hill!",
	broke: "Crash! The crown is up for grabs!",
	double: "Double crown!",
	phase: "The walls are rising!",
	done: "The castle is built!",
	newKing: "A new king of the hill!",
	red: "Red team takes the crown!",
	blue: "Blue team takes the crown!",
	gold: "Gold team takes the crown!",
	green: "Green team takes the crown!"
};
/** Auction House (auction.ts): the class fills the royal treasury and bids for treasures. */
var AUCTION_LINES = {
	joinNow: "The Auction House is open! Join now!",
	start: "Earn coins, then bid for treasure!",
	thieves: "Thieves! Guard the treasure!",
	held: "The thieves are caught!",
	broke: "Oh no! The thieves got away with it!",
	golden: "Golden hour! Double coins!",
	phase: "The treasury is filling up!",
	done: "The royal treasury is full!",
	lot: "A new treasure! Start your bids!",
	mystery: "A mystery box! What could be inside?",
	dragon: "The golden dragon! The last treasure of the day!",
	sold: "Going, going, gone! Sold!",
	unsold: "No bids! It goes back in the vault."
};
/**
* More narration (James, 24 Nov 2026: "more narration with Bella during the game, like more guards needed"). The big screen
* says these when the moment comes, never on top of another line (audio.ts spaces them).
*/
var NARRATION = {
	halfway: "Halfway there! Keep going!",
	nearly: "Nearly there! One last push!",
	oneMinute: "One minute left!",
	fiveRow: "Five in a row! On fire!",
	tenRow: "Ten in a row! Unstoppable!",
	luckyChest: "A lucky chest!",
	revive: "A Healer to the rescue!",
	paused: "Paused. Eyes on the teacher.",
	resumed: "And we're back! Go, go, go!",
	newLeader: "We have a new leader!",
	shieldClose: "Nearly there! Keep answering!",
	goldenEnd: "Golden question time is over!",
	redPush: "Red team is pushing!",
	bluePush: "Blue team is pushing!",
	turnRed: "The boss turns on Red team!",
	turnBlue: "The boss turns on Blue team!",
	turnGold: "The boss turns on Gold team!",
	turnGreen: "The boss turns on Green team!"
};
/** Per arena: the call for more Guards (in its own word for them), for a Healer, and the teacher's angry button. */
var ARENA_CALLS = {
	boss: {
		guards: "We need more Guards!",
		healer: "We need a Healer!",
		enrage: "The boss is enraged!"
	},
	goldrush: {
		guards: "We need more Prop-holders!",
		healer: "We need a Medic!",
		enrage: "The mountain roars!"
	},
	skyclimb: {
		guards: "We need more Anchors!",
		healer: "We need a Medic!",
		enrage: "The wind is howling!"
	},
	island: {
		guards: "We need more Wave-breakers!",
		healer: "We need a Medic!",
		enrage: "The sea is angry!"
	},
	hill: {
		guards: "We need more Defenders!",
		healer: "We need a Medic!",
		enrage: "Challengers storm the hill!"
	},
	auction: {
		guards: "We need more Watchmen!",
		healer: "We need a Medic!",
		enrage: "A gang of thieves!"
	}
};
ANNOUNCER.held, ANNOUNCER.broke, ANNOUNCER.windUp, ANNOUNCER.weakSpot, ANNOUNCER.golden, ANNOUNCER.beaten, GOLD_RUSH_LINES.held, SKY_CLIMB_LINES.held, ISLAND_LINES.held, HILL_LINES.held, AUCTION_LINES.held, AUCTION_LINES.sold, AUCTION_LINES.lot, HILL_LINES.newKing, NARRATION.fiveRow, NARRATION.luckyChest, NARRATION.revive, ARENA_CALLS.boss.guards, ARENA_CALLS.boss.healer;
//#endregion
//#region src/games/showdown/arenaWords.ts
var BOSS = {
	name: "Boss Bounty",
	goal: null,
	fills: false,
	roles: {
		striker: {
			name: "Striker",
			line: "Hit the boss",
			emoji: "⚔️"
		},
		guard: {
			name: "Guard",
			line: "Hold the shield",
			emoji: "🛡️"
		},
		healer: {
			name: "Healer",
			line: "Wake up dazed friends",
			emoji: "💖"
		}
	},
	titles: {
		striker: "Hit the boss!",
		guard: "Hold the shield!",
		healer: "Wake a friend!"
	},
	lobbyCry: "",
	lobbyHint: null,
	shieldUp: "SHIELD UP!",
	shieldTeam: "SHIELD",
	held: "CLANG!",
	broke: "CRACK!",
	needGuards: "Need more Guards!",
	windBanner: "BOSS IS WINDING UP!",
	heldBanner: (tm) => `${tm ? `${tm} shield` : "Shield"} held!`,
	brokeBanner: (tm) => tm ? `${tm} shield broke!` : "The shield broke!",
	weakBanner: "WEAK SPOT! Hit it now!",
	phaseBanner: (p) => p === 2 ? "THE BOSS IS CHANGING!" : "THE BOSS IS FURIOUS!",
	enrageBanner: "The boss is ENRAGED!",
	enrageButton: "Enrage",
	beatenBanner: "THE BOSS IS BEATEN!",
	notices: {
		wind: "🛡️ The boss is winding up! Shield up!",
		heldNote: "🛡️ Shield held!",
		enrage: "😡 The boss is enraged!",
		weak: "🎯 Weak spot! Double damage!",
		phase: (p) => p === 3 ? "🔥 Last phase! Finish it!" : "💢 The boss is getting angry!",
		calm: "⚔️ Keep hitting the boss!"
	},
	teamUnit: null,
	mostDamage: "Most damage",
	awards: {},
	recapTitle: (won) => won ? "VICTORY!" : "So close!",
	recapHead: (won, _pct, boss) => won ? `You beat the ${boss}!` : "So close! Next time!",
	overLine: null,
	lines: {
		joinNow: ANNOUNCER.joinNow,
		start: null,
		windUp: ANNOUNCER.windUp,
		held: ANNOUNCER.held,
		broke: ANNOUNCER.broke,
		weak: ANNOUNCER.weakSpot,
		phase: ANNOUNCER.phase,
		done: ANNOUNCER.beaten
	}
};
var WORDS = {
	boss: BOSS,
	goldrush: {
		...BOSS,
		name: "Gold Rush",
		goal: "Gold left in the mountain",
		roles: {
			striker: {
				name: "Digger",
				line: "Dig the gold",
				emoji: "⛏️"
			},
			guard: {
				name: "Prop-holder",
				line: "Hold up the roof",
				emoji: "🛡️"
			},
			healer: {
				name: "Medic",
				line: "Wake dazed friends",
				emoji: "💖"
			}
		},
		titles: {
			striker: "Dig for gold!",
			guard: "Prop up the roof!",
			healer: "Wake a friend!"
		},
		lobbyCry: "Dig, dig, dig!",
		lobbyHint: "Open Class Showdown on your iPad, then pick a seam to dig!",
		shieldUp: "PROP UP THE ROOF!",
		shieldTeam: "ROOF",
		held: "HOLDS!",
		broke: "CAVE-IN!",
		needGuards: "Need more roof-holders!",
		windBanner: "CAVE-IN! Prop up the roof!",
		heldBanner: (tm) => `${tm ? `${tm} roof` : "The roof"} holds!`,
		brokeBanner: (tm) => tm ? `${tm} cave-in!` : "The roof caved in!",
		weakBanner: "MOTHER LODE! Double gold!",
		phaseBanner: (p) => p === 2 ? "THE MOUNTAIN RUMBLES!" : "THE MOUNTAIN SHAKES!",
		enrageBanner: "The mountain ROARS!",
		enrageButton: "Rumble",
		beatenBanner: "YOU DUG IT ALL OUT!",
		notices: {
			wind: "⚠️ Cave-in! Prop up the roof!",
			heldNote: "🛡️ The roof holds!",
			enrage: "🌋 The mountain rumbles!",
			weak: "💰 Mother lode! Double gold!",
			phase: () => "⛏ Keep digging!",
			calm: "⛏ Keep digging!"
		},
		teamUnit: "gold dug",
		mostDamage: "Most gold",
		awards: {
			most_damage: "Biggest digger",
			last_hit: "Last dig",
			shield_wall: "Roof holder"
		},
		recapTitle: (won) => won ? "YOU DUG IT ALL!" : "So close!",
		recapHead: (won, pct) => won ? "You dug out the mountain!" : `So close! You dug out ${pct}% of it!`,
		overLine: (won) => won ? "⛏ The class dug out the whole mountain!" : "⛏ So close! Some gold is left.",
		lines: {
			joinNow: GOLD_RUSH_LINES.joinNow,
			start: GOLD_RUSH_LINES.start,
			windUp: GOLD_RUSH_LINES.caveIn,
			held: GOLD_RUSH_LINES.held,
			broke: GOLD_RUSH_LINES.broke,
			weak: GOLD_RUSH_LINES.lode,
			phase: GOLD_RUSH_LINES.phase,
			done: GOLD_RUSH_LINES.done
		}
	},
	skyclimb: {
		...BOSS,
		name: "Sky Climb",
		goal: "Climb to the summit",
		fills: true,
		roles: {
			striker: {
				name: "Climber",
				line: "Climb higher",
				emoji: "🧗"
			},
			guard: {
				name: "Anchor",
				line: "Hold the rope in a storm",
				emoji: "🪢"
			},
			healer: {
				name: "Medic",
				line: "Wake dazed friends",
				emoji: "💖"
			}
		},
		titles: {
			striker: "Climb!",
			guard: "Hold the rope!",
			healer: "Wake a friend!"
		},
		lobbyCry: "Climb to the summit!",
		lobbyHint: "Open Class Showdown on your iPad. Every right answer is a step up!",
		shieldUp: "HOLD ON TIGHT!",
		shieldTeam: "ROPE",
		held: "HELD ON!",
		broke: "WHOOSH!",
		needGuards: "Need more Anchors!",
		windBanner: "STORM! Keep answering to hold on!",
		heldBanner: (tm) => `${tm ? `${tm} held on` : "Everyone held on"}! The storm has passed!`,
		brokeBanner: (tm) => tm ? `The wind got ${tm}!` : "The wind blew us back!",
		weakBanner: "UPDRAFT! Double height!",
		phaseBanner: (p) => p === 2 ? "ABOVE THE CLOUDS!" : "THE SUMMIT IS CLOSE!",
		enrageBanner: "The wind is HOWLING!",
		enrageButton: "Gale",
		beatenBanner: "YOU REACHED THE SUMMIT!",
		notices: {
			wind: "⛈️ Storm! Answer to hold on!",
			heldNote: "🪢 You held on!",
			enrage: "🌪️ The wind is howling!",
			weak: "🌬️ Updraft! Double height!",
			phase: (p) => p === 3 ? "🏔️ The summit is close!" : "☁️ Above the clouds!",
			calm: "🧗 Keep climbing! 3 in a row is a jump!"
		},
		teamUnit: "metres",
		mostDamage: "Highest climber",
		awards: {
			most_damage: "Highest climber",
			last_hit: "First to the top",
			shield_wall: "Rock-solid anchor"
		},
		recapTitle: (won) => won ? "SUMMIT!" : "So close!",
		recapHead: (won, pct) => won ? "You reached the summit!" : `So close! You climbed ${pct}% of the way!`,
		overLine: (won) => won ? "🏔️ The class reached the summit!" : "🧗 So close! Nearly at the top.",
		lines: {
			joinNow: SKY_CLIMB_LINES.joinNow,
			start: SKY_CLIMB_LINES.start,
			windUp: SKY_CLIMB_LINES.storm,
			held: SKY_CLIMB_LINES.held,
			broke: SKY_CLIMB_LINES.blown,
			weak: SKY_CLIMB_LINES.updraft,
			phase: SKY_CLIMB_LINES.phase,
			done: SKY_CLIMB_LINES.done
		}
	},
	island: {
		...BOSS,
		name: "Shrinking Island",
		goal: "Build the rescue raft",
		fills: true,
		roles: {
			striker: {
				name: "Builder",
				line: "Build the raft",
				emoji: "🔨"
			},
			guard: {
				name: "Wave-breaker",
				line: "Hold back the big waves",
				emoji: "🌊"
			},
			healer: {
				name: "Medic",
				line: "Wake dazed friends",
				emoji: "💖"
			}
		},
		titles: {
			striker: "Build the raft!",
			guard: "Hold back the wave!",
			healer: "Wake a friend!"
		},
		lobbyCry: "Build the raft!",
		lobbyHint: "Open Class Showdown on your iPad. Right answers move you inland, away from the water!",
		shieldUp: "HOLD BACK THE WAVE!",
		shieldTeam: "SEA WALL",
		held: "HELD!",
		broke: "SPLOOSH!",
		needGuards: "Need more Wave-breakers!",
		windBanner: "BIG WAVE COMING! Answer to hold it back!",
		heldBanner: (tm) => `${tm ? `${tm} held` : "We held"} back the wave!`,
		brokeBanner: (tm) => tm ? `The wave hit ${tm}!` : "The wave crashed over the beach!",
		weakBanner: "A CRATE WASHED ASHORE! Double planks!",
		phaseBanner: (p) => p === 2 ? "THE TIDE IS RISING!" : "THE ISLAND IS SINKING!",
		enrageBanner: "The sea is ANGRY!",
		enrageButton: "Storm",
		beatenBanner: "THE RAFT IS READY! Sail away!",
		notices: {
			wind: "🌊 Big wave! Answer to hold it back!",
			heldNote: "🛡️ We held back the wave!",
			enrage: "🌪️ The sea is angry!",
			weak: "📦 Crate ashore! Double planks!",
			phase: (p) => p === 3 ? "🏝️ The island is sinking! Finish the raft!" : "🌊 The tide is rising!",
			calm: "🔨 Keep building! Right answers move you inland."
		},
		teamUnit: "planks",
		mostDamage: "Most planks",
		awards: {
			most_damage: "Master builder",
			last_hit: "Last plank",
			shield_wall: "Wave-breaker"
		},
		recapTitle: (won) => won ? "SAIL AWAY!" : "So close!",
		recapHead: (won, pct) => won ? "The raft is built! Everyone sails away!" : `So close! The raft is ${pct}% built!`,
		overLine: (won) => won ? "⛵ The class built the raft and sailed away!" : "🏝️ So close! The raft was nearly built.",
		lines: {
			joinNow: ISLAND_LINES.joinNow,
			start: ISLAND_LINES.start,
			windUp: ISLAND_LINES.wave,
			held: ISLAND_LINES.held,
			broke: ISLAND_LINES.broke,
			weak: ISLAND_LINES.crate,
			phase: ISLAND_LINES.phase,
			done: ISLAND_LINES.done
		}
	},
	hill: {
		...BOSS,
		name: "King of the Hill",
		goal: "Build the hilltop castle",
		fills: true,
		roles: {
			striker: {
				name: "Mason",
				line: "Build the castle",
				emoji: "🧱"
			},
			guard: {
				name: "Defender",
				line: "Hold off challengers",
				emoji: "🛡️"
			},
			healer: {
				name: "Medic",
				line: "Wake dazed friends",
				emoji: "💖"
			}
		},
		titles: {
			striker: "Build the castle!",
			guard: "Hold off the charge!",
			healer: "Wake a friend!"
		},
		lobbyCry: "Who will wear the crown?",
		lobbyHint: "Open Class Showdown on your iPad. Score fast to take the crown!",
		shieldUp: "HOLD OFF THE CHARGE!",
		shieldTeam: "WALL",
		held: "HELD!",
		broke: "CRASH!",
		needGuards: "Need more Defenders!",
		windBanner: "A CHALLENGER CHARGES THE HILL!",
		heldBanner: (tm) => `${tm ? `${tm} held` : "We held"} the hill!`,
		brokeBanner: (tm) => `The challenger broke through${tm ? ` ${tm}` : ""}! The crown is up for grabs!`,
		weakBanner: "DOUBLE CROWN! Double stones, double crown points!",
		phaseBanner: (p) => p === 2 ? "THE WALLS ARE RISING!" : "THE TOWERS GO UP!",
		enrageBanner: "Challengers STORM the hill!",
		enrageButton: "Charge",
		beatenBanner: "THE CASTLE IS BUILT!",
		notices: {
			wind: "⚔️ A challenger charges! Answer to hold the hill!",
			heldNote: "🛡️ We held the hill!",
			enrage: "🐎 Challengers storm the hill!",
			weak: "👑 Double crown! Double everything!",
			phase: (p) => p === 3 ? "🏰 The towers go up! Finish the castle!" : "🧱 The walls are rising!",
			calm: "👑 Score fast to take the crown!"
		},
		teamUnit: null,
		mostDamage: "Most stones",
		awards: {
			most_damage: "Master mason",
			last_hit: "Last stone",
			shield_wall: "Hill defender"
		},
		recapTitle: (won) => won ? "CASTLE BUILT!" : "So close!",
		recapHead: (won, pct) => won ? "The castle is built! Long live the king!" : `So close! The castle is ${pct}% built!`,
		overLine: (won) => won ? "🏰 The class built the castle on the hill!" : "🧱 So close! The castle was nearly built.",
		lines: {
			joinNow: HILL_LINES.joinNow,
			start: HILL_LINES.start,
			windUp: HILL_LINES.charge,
			held: HILL_LINES.held,
			broke: HILL_LINES.broke,
			weak: HILL_LINES.double,
			phase: HILL_LINES.phase,
			done: HILL_LINES.done
		}
	},
	auction: {
		...BOSS,
		name: "Auction House",
		goal: "Fill the royal treasury",
		fills: true,
		roles: {
			striker: {
				name: "Merchant",
				line: "Earn coins",
				emoji: "🪙"
			},
			guard: {
				name: "Watchman",
				line: "Catch the thieves",
				emoji: "🛡️"
			},
			healer: {
				name: "Medic",
				line: "Wake dazed friends",
				emoji: "💖"
			}
		},
		titles: {
			striker: "Earn coins!",
			guard: "Catch the thieves!",
			healer: "Wake a friend!"
		},
		lobbyCry: "Treasure for sale!",
		lobbyHint: "Open Class Showdown on your iPad. Earn coins, then bid for treasure!",
		shieldUp: "GUARD THE TREASURE!",
		shieldTeam: "GUARD",
		held: "CAUGHT!",
		broke: "STOLEN!",
		needGuards: "Need more Watchmen!",
		windBanner: "THIEVES IN THE AUCTION HOUSE!",
		heldBanner: (tm) => `${tm ? `${tm} caught` : "We caught"} the thieves!`,
		brokeBanner: (tm) => `The thieves got past${tm ? ` ${tm}` : ""}! The treasure is stolen!`,
		weakBanner: "GOLDEN HOUR! Double coins!",
		phaseBanner: (p) => p === 2 ? "THE TREASURY IS FILLING UP!" : "THE TREASURY IS NEARLY FULL!",
		enrageBanner: "A GANG of thieves!",
		enrageButton: "Thieves",
		beatenBanner: "THE TREASURY IS FULL!",
		notices: {
			wind: "🦹 Thieves! Answer to guard the treasure!",
			heldNote: "🛡️ We caught the thieves!",
			enrage: "🦹 A gang of thieves is sneaking in!",
			weak: "✨ Golden hour! Double coins!",
			phase: (p) => p === 3 ? "💰 The treasury is nearly full!" : "🪙 The treasury is filling up!",
			calm: "🪙 Earn coins, save up, bid for treasure!"
		},
		teamUnit: null,
		mostDamage: "Most coins earned",
		awards: {
			most_damage: "Top merchant",
			last_hit: "Last coin",
			shield_wall: "Thief catcher"
		},
		recapTitle: (won) => won ? "TREASURY FULL!" : "So close!",
		recapHead: (won, pct) => won ? "The royal treasury is full! Who has the biggest fortune?" : `So close! The treasury is ${pct}% full!`,
		overLine: (won) => won ? "💰 The class filled the royal treasury!" : "🪙 So close! The treasury was nearly full.",
		lines: {
			joinNow: AUCTION_LINES.joinNow,
			start: AUCTION_LINES.start,
			windUp: AUCTION_LINES.thieves,
			held: AUCTION_LINES.held,
			broke: AUCTION_LINES.broke,
			weak: AUCTION_LINES.golden,
			phase: AUCTION_LINES.phase,
			done: AUCTION_LINES.done
		}
	}
};
/** The roles a group (the class, or a team) is short of: Guards when fewer than 1 in 5 guard, a Healer when there's none. */
function rolesNeeded(counts) {
	if (!counts) return [];
	const size = counts.striker + counts.guard + counts.healer;
	const out = [];
	if (size >= 4 && counts.guard * 5 < size) out.push("guard");
	if (size >= 6 && counts.healer === 0) out.push("healer");
	return out;
}
var arenaWords = (arena) => WORDS[arena ?? "boss"] ?? BOSS;
Object.keys(WORDS).map((id) => ({
	id,
	name: WORDS[id].name
}));
//#endregion
//#region src/games/showdown/treasures.ts
var TREASURE = {
	goblet: {
		name: "Golden goblet",
		emoji: "🏆"
	},
	lamp: {
		name: "Magic lamp",
		emoji: "🪔"
	},
	map: {
		name: "Treasure map",
		emoji: "🗺️"
	},
	orb: {
		name: "Crystal orb",
		emoji: "🔮"
	},
	egg: {
		name: "Dragon egg",
		emoji: "🥚"
	},
	mystery: {
		name: "Mystery box",
		emoji: "🎁"
	},
	dragon: {
		name: "Golden dragon",
		emoji: "🐉"
	}
};
//#endregion
//#region src/games/showdown/ControllerStage.tsx
var import_jsx_runtime = require_jsx_runtime();
var paintings$2 = /* #__PURE__ */ Object.assign({
	"./art/paint/auction/coins.webp": coins_default,
	"./art/paint/auction/dragon.webp": dragon_default,
	"./art/paint/auction/egg.webp": egg_default,
	"./art/paint/auction/gavel.webp": gavel_default,
	"./art/paint/auction/goblet.webp": goblet_default,
	"./art/paint/auction/lamp.webp": lamp_default,
	"./art/paint/auction/map.webp": map_default,
	"./art/paint/auction/orb.webp": orb_default,
	"./art/paint/back/auction-house-800.webp": auction_house_800_default,
	"./art/paint/back/auction-house.webp": auction_house_default,
	"./art/paint/back/clock-tower-800.webp": clock_tower_800_default,
	"./art/paint/back/clock-tower.webp": clock_tower_default,
	"./art/paint/back/gold-rush-800.webp": gold_rush_800_default,
	"./art/paint/back/gold-rush.webp": gold_rush_default,
	"./art/paint/back/king-hill-800.webp": king_hill_800_default,
	"./art/paint/back/king-hill.webp": king_hill_default,
	"./art/paint/back/lobby-800.webp": lobby_800_default,
	"./art/paint/back/lobby.webp": lobby_default,
	"./art/paint/back/night-sky-800.webp": night_sky_800_default,
	"./art/paint/back/night-sky.webp": night_sky_default,
	"./art/paint/back/river-valley-800.webp": river_valley_800_default,
	"./art/paint/back/river-valley.webp": river_valley_default,
	"./art/paint/back/shrinking-island-800.webp": shrinking_island_800_default,
	"./art/paint/back/shrinking-island.webp": shrinking_island_default,
	"./art/paint/back/sky-climb-800.webp": sky_climb_800_default,
	"./art/paint/back/sky-climb.webp": sky_climb_default,
	"./art/paint/back/so-close-800.webp": so_close_800_default,
	"./art/paint/back/so-close.webp": so_close_default,
	"./art/paint/back/stormy-sea-800.webp": stormy_sea_800_default,
	"./art/paint/back/stormy-sea.webp": stormy_sea_default,
	"./art/paint/back/victory-800.webp": victory_800_default,
	"./art/paint/back/victory.webp": victory_default,
	"./art/paint/badges/best-comeback.webp": best_comeback_default,
	"./art/paint/badges/best-healer.webp": best_healer_default,
	"./art/paint/badges/golden-moment.webp": golden_moment_default,
	"./art/paint/badges/hard-worker.webp": hard_worker_default,
	"./art/paint/badges/last-hit.webp": last_hit_default,
	"./art/paint/badges/longest-streak.webp": longest_streak_default,
	"./art/paint/badges/most-careful.webp": most_careful_default,
	"./art/paint/badges/most-damage.webp": most_damage_default,
	"./art/paint/badges/shield-wall.webp": shield_wall_default,
	"./art/paint/badges/top-score.webp": top_score_default,
	"./art/paint/banners/blue.webp": blue_default,
	"./art/paint/banners/gold.webp": gold_default,
	"./art/paint/banners/green.webp": green_default,
	"./art/paint/banners/red.webp": red_default,
	"./art/paint/bosses/clockwork-colossus-1.webp": clockwork_colossus_1_default,
	"./art/paint/bosses/clockwork-colossus-2.webp": clockwork_colossus_2_default,
	"./art/paint/bosses/clockwork-colossus-3.webp": clockwork_colossus_3_default,
	"./art/paint/bosses/comet-wyrm-1.webp": comet_wyrm_1_default,
	"./art/paint/bosses/comet-wyrm-2.webp": comet_wyrm_2_default,
	"./art/paint/bosses/comet-wyrm-3.webp": comet_wyrm_3_default,
	"./art/paint/bosses/river-titan-1.webp": river_titan_1_default,
	"./art/paint/bosses/river-titan-2.webp": river_titan_2_default,
	"./art/paint/bosses/river-titan-3.webp": river_titan_3_default,
	"./art/paint/bosses/storm-kraken-1.webp": storm_kraken_1_default,
	"./art/paint/bosses/storm-kraken-2.webp": storm_kraken_2_default,
	"./art/paint/bosses/storm-kraken-3.webp": storm_kraken_3_default,
	"./art/paint/fx/daze-stars.webp": daze_stars_default,
	"./art/paint/fx/golden-flash.webp": golden_flash_default,
	"./art/paint/fx/heal-sparkles.webp": heal_sparkles_default,
	"./art/paint/fx/hit-burst.webp": hit_burst_default,
	"./art/paint/fx/shield-crack.webp": shield_crack_default,
	"./art/paint/fx/shield-dome.webp": shield_dome_default,
	"./art/paint/fx/weak-spot.webp": weak_spot_default,
	"./art/paint/goldrush/cave-in.webp": cave_in_default,
	"./art/paint/goldrush/seam-gem.webp": seam_gem_default,
	"./art/paint/goldrush/seam-gold.webp": seam_gold_default,
	"./art/paint/goldrush/seam-rich.webp": seam_rich_default,
	"./art/paint/hill/crown.webp": crown_default,
	"./art/paint/hill/throne.webp": throne_default,
	"./art/paint/island/palm.webp": palm_default,
	"./art/paint/island/rock.webp": rock_default,
	"./art/paint/roles/guard.webp": guard_default,
	"./art/paint/roles/healer.webp": healer_default,
	"./art/paint/roles/striker.webp": striker_default,
	"./art/paint/skyclimb/climber.webp": climber_default,
	"./art/paint/skyclimb/cloud.webp": cloud_default,
	"./art/paint/skyclimb/summit-flag.webp": summit_flag_default,
	"./art/paint/skyclimb/summit.webp": summit_default,
	"./art/paint/ui/chest-open.webp": chest_open_default,
	"./art/paint/ui/chest-shut.webp": chest_shut_default,
	"./art/paint/ui/controller-frame-800.webp": controller_frame_800_default,
	"./art/paint/ui/controller-frame.webp": controller_frame_default
});
var art = (folder, name) => paintings$2[`./art/paint/${folder}/${name}.webp`] ?? paintings$2[`./art/paint/${folder}/${name}-800.webp`];
var TEAM = {
	red: "Red",
	blue: "Blue",
	gold: "Gold",
	green: "Green"
};
function actFrom(prev, right, events, me, role) {
	const hit = events.find((e) => e.type === "hit" && e.pupil === me);
	return {
		seq: (prev?.seq ?? 0) + 1,
		right,
		role: hit?.role ?? role,
		damage: hit?.points ?? 0,
		times: hit?.times ?? 1,
		weak: !!hit?.weakSpot,
		golden: !!hit?.golden,
		streak: hit?.streak ?? 0,
		seam: hit?.seam,
		woke: events.some((e) => e.type === "revive" && e.pupil === me)
	};
}
/** What is happening right now, most urgent first, in the arena's own words. */
function noticesFor(view, t, team, me, myRole = null) {
	const W = arenaWords(view.arena);
	const N = W.notices;
	const out = [];
	if (view.pausedAt) out.push({
		key: "pause",
		text: "⏸ Paused. Look at the teacher.",
		tone: "info"
	});
	if (view.mode !== "solo" && view.state !== "over") {
		const canSwap = view.state === "lobby" || view.roleSwapUntil > t;
		const who = team && view.mode !== "class" ? `${TEAM[team]} needs` : "We need";
		for (const role of rolesNeeded(view.roles?.[team && view.mode !== "class" ? team : "all"])) {
			if (myRole === role) continue;
			const name = W.roles[role].name;
			out.push({
				key: `need-${role}`,
				text: `${W.roles[role].emoji} ${who} ${role === "guard" ? `more ${name}s` : `a ${name}`}!${canSwap ? ` Tap your role to be one.` : ""}`,
				tone: "alarm"
			});
		}
	}
	if (view.state === "lobby") {
		out.push({
			key: "lobby",
			text: view.arena === "goldrush" ? "⛏ Grab your pickaxe! Waiting for the teacher…" : view.arena === "skyclimb" ? "🧗 Rope on! Waiting for the teacher…" : view.arena === "island" ? "🏝️ Find a spot on the island! Waiting for the teacher…" : view.arena === "hill" ? "👑 Up the hill! Waiting for the teacher…" : view.arena === "auction" ? "🪙 The auction is about to open! Waiting for the teacher…" : `${bossInfo(view.bossId).roar} Waiting for the teacher…`,
			tone: "info"
		});
		return out;
	}
	const mySpot = view.island?.spots[me];
	if (view.state === "live" && mySpot && mySpot[2] > 0) out.push({
		key: "rock",
		text: `🪨 You're on a rock! Right answers swim you back (${mySpot[2] - 1}/2)`,
		tone: "alarm"
	});
	const c = view.crown;
	if (view.state === "live" && c) {
		if (c.holder !== null && (c.team ? c.holder === team : c.holder === me)) out.push({
			key: "crown",
			text: c.team ? `👑 ${TEAM[c.holder]} wears the crown! Keep answering to keep it` : "👑 You wear the crown! Keep answering to keep it",
			tone: "gold"
		});
		else if (c.holder === null && view.boss.hp < view.boss.max) out.push({
			key: "crown",
			text: "👑 The crown is up for grabs! Answer fast to take it",
			tone: "gold"
		});
	}
	const lot = view.state === "live" ? view.auction?.lot : null;
	if (lot && t < lot.endsAt) {
		const mine = lot.topBy === me;
		const ours = !mine && !!team && lot.topTeam === team;
		out.push({
			key: "lot",
			text: mine ? `🔨 You're the top bid! (${lot.top})` : ours ? `🔨 ${TEAM[team]} leads the bidding!` : `🔔 ${TREASURE[lot.kind].name} for sale! Bid below`,
			tone: mine || ours ? "good" : "gold"
		});
	}
	const w = view.windUp;
	if (w && t < w.endsAt) {
		const g = w.groups[team ?? ""] ?? w.groups.all ?? w.groups[me];
		const secs = Math.max(0, Math.ceil((w.endsAt - t) / 1e3));
		const held = g?.done === "held";
		out.push({
			key: "wind",
			text: held ? N.heldNote : `${N.wind} ${secs}s${g ? ` · ${Math.min(g.got, g.needed)}/${g.needed}` : ""}`,
			tone: held ? "good" : "alarm"
		});
	}
	if (view.enrageUntil > t) out.push({
		key: "enrage",
		text: N.enrage,
		tone: "alarm"
	});
	if (view.weakSpotUntil > t) out.push({
		key: "weak",
		text: N.weak,
		tone: "gold"
	});
	if (view.goldenFrom !== null && t >= view.goldenFrom && t < view.goldenUntil) out.push({
		key: "golden",
		text: "⭐ Golden question time!",
		tone: "gold"
	});
	if (view.finalStarted) out.push({
		key: "final",
		text: "⏱️ Final 30 seconds! Go go go!",
		tone: "alarm"
	});
	if (view.mode === "teams4" && team && view.facing === team && view.arena !== "skyclimb" && view.arena !== "hill" && view.arena !== "auction") out.push({
		key: "facing",
		text: `👀 The boss is facing ${TEAM[team]}!`,
		tone: "alarm"
	});
	if (view.mode === "teams2" && team && Math.abs(view.tug) > .1 && (view.arena ?? "boss") === "boss") {
		const winning = view.tug < 0 && team === "red" || view.tug > 0 && team === "blue";
		out.push({
			key: "tug",
			text: winning ? `💪 ${TEAM[team]} is pushing the boss back!` : "⚠️ The boss is coming your way! Push!",
			tone: winning ? "good" : "alarm"
		});
	}
	if (view.boss.phase > 1 && !out.length) out.push({
		key: "phase",
		text: N.phase(view.boss.phase === 3 ? 3 : 2),
		tone: "info"
	});
	if (!out.length) out.push({
		key: "calm",
		text: N.calm,
		tone: "info"
	});
	const wi = out.findIndex((n) => n.key === "wind");
	if (wi > 0) out.splice(view.pausedAt ? 1 : 0, 0, ...out.splice(wi, 1));
	return out;
}
function ControllerStage({ view, t, hit, act = null, team, me, role = null, streak = 0, coins = 0, vault = 0, onBid, bidSaid = null }) {
	const boss = bossInfo(view.bossId);
	const W = arenaWords(view.arena);
	const gr = view.arena === "goldrush";
	const sky = view.arena === "skyclimb";
	const isle = view.arena === "island";
	const hill = view.arena === "hill";
	const auc = view.arena === "auction";
	const back = gr ? art("back", "gold-rush") : sky ? art("back", "sky-climb") : isle ? art("back", "shrinking-island") : hill ? art("back", "king-hill") : auc ? art("back", "auction-house") : art("back", boss.backdrop);
	const bossImg = gr || sky || isle || hill || auc ? null : art("bosses", `${view.bossId}-${view.boss.phase}`);
	const left = Math.max(0, Math.min(100, view.boss.hp / Math.max(1, view.boss.max) * 100));
	const pct = W.fills ? 100 - left : left;
	const name = W.goal ?? boss.name;
	const notices = noticesFor(view, t, team, me, role);
	const weak = view.weakSpotUntil > t;
	const wind = !!view.windUp && t < view.windUp.endsAt;
	const jumped = sky && hit > 0 && streak > 0 && streak % 3 === 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: `sd-cs${gr ? " sd-cs--gr" : ""}${sky ? " sd-cs--sky" : ""}${isle ? " sd-cs--isle" : ""}${hill ? " sd-cs--hill" : ""}${auc ? " sd-cs--auc" : ""}${weak ? " sd-cs--weak" : ""}${wind ? " sd-cs--wind" : ""}`,
		"aria-label": gr ? "The mine" : sky ? "The climb" : isle ? "The island" : hill ? "The hill" : auc ? "The auction" : "The boss",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sd-cs__scene",
				children: [
					back && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "sd-cs__back",
						src: back,
						alt: "",
						"aria-hidden": "true"
					}),
					gr ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sd-cs__seams",
						"aria-hidden": "true",
						children: view.seams.map((s) => {
							const img = art("goldrush", `seam-${s.kind}`);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `sd-cs__seam sd-cs__seam--${s.kind}`,
								style: {
									left: `${s.x * 100}%`,
									top: `${s.y * 100}%`
								},
								children: [img && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: img,
									alt: ""
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { transform: `scaleX(${Math.max(0, s.left / Math.max(1, s.size))})` } })]
							}, s.id);
						})
					}) : sky ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyMini, {
						pct,
						hit,
						jumped,
						team,
						wind,
						weak
					}) : isle && view.island ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IsleMini, {
						island: view.island,
						me,
						hit,
						pct,
						wind,
						weak,
						team
					}) : hill && view.crown ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HillMini, {
						crown: view.crown,
						me,
						team,
						hit,
						pct,
						wind,
						weak
					}) : auc && view.auction ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuctionMini, {
						auction: view.auction,
						me,
						team,
						hit,
						t,
						wind,
						weak
					}) : bossImg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossMini, {
						img: bossImg,
						act,
						wind,
						weak,
						phase: view.boss.phase
					}) : null,
					gr && act && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DigFx, {
						act,
						seam: view.seams.find((s) => s.id === act.seam) ?? null
					}, `d${act.seq}`),
					act && !gr && !bossImg && act.right && act.damage > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `sd-cs__num sd-cs__num--soft${act.times > 1 ? " sd-cs__num--big" : ""}`,
						"aria-hidden": "true",
						children: ["+", act.damage]
					}, `n${act.seq}`)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sd-cs__bar",
				role: "progressbar",
				"aria-label": W.fills ? name : `${name} health`,
				"aria-valuemin": 0,
				"aria-valuemax": 100,
				"aria-valuenow": Math.round(pct),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sd-cs__name",
						children: name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sd-cs__track",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { transform: `scaleX(${pct / 100})` } })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "sd-cs__pct",
						children: [W.fills ? Math.floor(pct) : Math.ceil(pct), "%"]
					})
				]
			}),
			auc && view.state === "live" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BidPanel, {
				view,
				t,
				me,
				team,
				coins,
				vault,
				onBid,
				said: bidSaid
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "sd-cs__notices",
				"aria-live": "polite",
				children: notices.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: `sd-cs__notice sd-cs__notice--${n.tone}`,
					children: n.text
				}, n.key))
			})
		]
	});
}
/** Sky Climb on the iPad: the cliff, the summit flag, and the pupil's climber on the rope at the class's height. */
function SkyMini({ pct, hit, jumped, team, wind, weak }) {
	const climber = art("skyclimb", "climber");
	const flag = art("skyclimb", "summit-flag");
	const y = 88 - Math.sqrt(Math.max(0, pct) / 100) * 74;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sd-cs__sky${team ? ` sd-cs__sky--${team}` : ""}`,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sd-cs__rope" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__flag",
				children: flag ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: flag,
					alt: ""
				}) : "🚩"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `sd-cs__climber${hit ? " sd-cs__climber--step" : ""}${jumped ? " sd-cs__climber--jump" : ""}`,
				style: { top: `${y}%` },
				children: climber ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: climber,
					alt: ""
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🧗" })
			}, `c${hit}`),
			jumped && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__jump",
				style: { top: `${y}%` },
				children: "JUMP!"
			}, `j${hit}`),
			hit > 0 && !jumped && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__up",
				style: { top: `${y}%` },
				children: "⬆"
			}, `u${hit}`),
			weak && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "sd-cs__updraft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
				]
			}),
			wind && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "sd-cs__storm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
				]
			})
		]
	});
}
/** Shrinking Island on the iPad: the island (smaller as the round goes on), everyone as a dot, me as the big one, the raft. */
function IsleMini({ island, me, hit, pct, wind, weak, team }) {
	const mine = island.spots[me];
	const at = (s) => {
		const rad = s[0] * Math.PI / 180;
		const d = s[2] > 0 ? Math.max(s[1], island.shore + .12) : s[1];
		return {
			left: `${50 + Math.cos(rad) * d * 40}%`,
			top: `${50 + Math.sin(rad) * d * 34}%`
		};
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sd-cs__isle${team ? ` sd-cs__sky--${team}` : ""}`,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sd-cs__sea" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__land",
				style: {
					width: `${island.shore * 80}%`,
					height: `${island.shore * 68}%`
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { children: "🌴" })
			}),
			Object.entries(island.spots).filter(([id]) => id !== me).map(([id, s]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `sd-cs__dot${s[2] > 0 ? " sd-cs__dot--rock" : ""}`,
				style: at(s)
			}, id)),
			mine && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: `sd-cs__me${mine[2] > 0 ? " sd-cs__me--rock" : ""}${hit ? " sd-cs__me--step" : ""}`,
				style: at(mine),
				children: [mine[2] > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
					className: "sd-cs__rock",
					children: "🪨"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "⭐" })]
			}, `m${hit}`),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "sd-cs__raft",
				style: { "--built": pct / 100 },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "⛵" })]
			}),
			hit > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__plank",
				style: mine ? at(mine) : void 0,
				children: "🪵"
			}, `p${hit}`),
			weak && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__crate",
				children: "📦"
			}),
			wind && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sd-cs__wave" })
		]
	});
}
/** King of the Hill on the iPad: the castle going up on the hilltop, the throne, and the crown on whoever wears it. */
function HillMini({ crown, me, team, hit, pct, wind, weak }) {
	const mine = crown.holder !== null && (crown.team ? crown.holder === team : crown.holder === me);
	const crownImg = art("hill", "crown");
	const throne = art("hill", "throne");
	const myPts = crown.contenders.find(([who]) => who === (crown.team ? team : me))?.[1] ?? 0;
	const best = crown.contenders[0]?.[1] ?? 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sd-cs__hill${team ? ` sd-cs__sky--${team}` : ""}${mine ? " sd-cs__hill--king" : ""}`,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sd-cs__mound" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__castle",
				style: { "--built": pct / 100 },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__throne",
				children: throne ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: throne,
					alt: ""
				}) : "🪑"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `sd-cs__crown${crown.holder === null ? " sd-cs__crown--free" : ""}${mine ? " sd-cs__crown--mine" : ""}`,
				children: crownImg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: crownImg,
					alt: ""
				}) : "👑"
			}, `c${crown.since}`),
			!mine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__race",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { transform: `scaleX(${best ? Math.min(1, myPts / best) : 0})` } })
			}),
			hit > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__stone",
				children: "🧱"
			}, `s${hit}`),
			weak && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__double",
				children: "×2"
			}),
			wind && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__charger",
				children: "🏇"
			})
		]
	});
}
/** Auction House on the iPad: the treasure on sale under the spotlight, the leading bid, and the hammer's timer. */
function AuctionMini({ auction, me, team, hit, t, wind, weak }) {
	const lot = auction.lot;
	const img = lot && lot.kind !== "mystery" ? art("auction", lot.kind) : void 0;
	const mine = !!lot && lot.topBy === me;
	const left = lot ? Math.max(0, lot.endsAt - t) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sd-cs__auc${team ? ` sd-cs__sky--${team}` : ""}${mine ? " sd-cs__auc--mine" : ""}`,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sd-cs__aucspot" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sd-cs__aucplinth" }),
			lot ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `sd-cs__lot sd-cs__lot--${lot.kind}`,
				children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: img,
					alt: ""
				}) : lot.kind === "mystery" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "?" }) : TREASURE[lot.kind].emoji
			}, `l${lot.id}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__lotwait",
				children: auction.nextAt !== null ? `Next treasure in ${Math.max(0, Math.ceil((auction.nextAt - t) / 1e3))}s` : "Fill the treasury!"
			}),
			lot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__lottop",
				children: lot.top ? `${lot.top} 🪙` : `from ${lot.min} 🪙`
			}, `b${lot.top}`),
			lot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__lottime",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { transform: `scaleX(${left / 2e4})` } })
			}),
			hit > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__coin",
				children: "🪙"
			}, `c${hit}`),
			weak && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__double",
				children: "×2"
			}),
			wind && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__thief",
				children: "🦹"
			})
		]
	});
}
/** The bid buttons: raise the leading bid by 10, 25 or 50 coins (or open the bidding), with my coins and treasure. */
function BidPanel({ view, t, me, team, coins, vault, onBid, said }) {
	const a = view.auction;
	const lot = a?.lot && t < a.lot.endsAt ? a.lot : null;
	const mine = (a?.sold ?? []).filter((x) => x.by === me);
	const blocked = !lot ? "No treasure on sale right now" : lot.topBy === me ? "You're the top bid!" : team && lot.topTeam === team ? "Your team is winning this one" : null;
	const amounts = lot ? [...new Set((a?.steps ?? [
		10,
		25,
		50
	]).map((st) => lot.top ? lot.top + st : lot.min + st - 10))] : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sd-cs__bid",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sd-cs__purse",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["🪙 ", coins] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: mine.length ? `${mine.map((x) => TREASURE[x.kind].emoji).join("")} worth ${vault}` : "No treasure yet" })]
			}),
			lot && !blocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sd-cs__bidbtns",
				children: amounts.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "sd-cs__bidbtn",
					disabled: n > coins,
					onClick: () => onBid?.(n),
					children: ["Bid ", n]
				}, n))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sd-cs__bidwait",
				children: blocked
			}),
			said && lot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `sd-cs__bidsaid${said.good ? " sd-cs__bidsaid--good" : ""}`,
				children: said.text
			}, said.text)
		]
	});
}
var ROLE_WEAPON = {
	striker: "⚔️",
	guard: "🛡️",
	healer: "✨"
};
/**
* The boss on the iPad, alive: it breathes and sways, embers drift past, and each of the pupil's answers plays out on it.
* A Striker's blade flies in and lands with a flash, sparks and the damage; a Guard's shield rises and glows; a Healer's
* light rises in sparkles (and hearts when they woke someone). A miss whooshes past and the boss laughs. In a wind-up the
* boss rears up and glows red while sparks are pulled in; in a weak spot a target ring pulses on it.
*/
function BossMini({ img, act, wind, weak, phase }) {
	const a = act;
	const hitNow = !!a && a.right;
	const tone = a?.golden ? " sd-cs__fx--gold" : a?.weak ? " sd-cs__fx--crit" : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sd-cs__arena sd-cs__arena--p${phase}${wind ? " sd-cs__arena--wind" : ""}`,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__embers",
				children: Array.from({ length: 8 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: {
					"--x": `${8 + i * 12}%`,
					"--d": `${i * .73 % 4}s`,
					"--s": `${3.5 + i % 3}s`
				} }, i))
			}),
			wind && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__charge",
				children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: {
					"--a": `${i * 36}deg`,
					"--d": `${i % 5 * .12}s`
				} }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__bosswrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: `sd-cs__boss${hitNow ? a.times > 1 || a.weak ? " sd-cs__boss--bighit" : " sd-cs__boss--hit" : a && !a.right ? " sd-cs__boss--laugh" : ""}`,
					src: img,
					alt: ""
				}, a ? `b${a.seq}` : "b")
			}),
			weak && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-cs__target",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
			}),
			a && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `sd-cs__fx sd-cs__fx--${a.right ? a.role : "miss"}${tone}`,
				children: !a.right ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
					className: "sd-cs__shot sd-cs__shot--miss",
					children: ROLE_WEAPON[a.role]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
					className: "sd-cs__ha",
					children: "Ha!"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					a.role === "guard" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sd-cs__dome" }),
					a.role === "healer" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sd-cs__rise",
						children: Array.from({ length: 9 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
							style: {
								"--x": `${10 + i * 10}%`,
								"--d": `${i % 4 * .08}s`
							},
							children: a.woke && i % 3 === 0 ? "💚" : "✦"
						}, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: "sd-cs__shot",
						children: ROLE_WEAPON[a.role]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "sd-cs__impact",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}), Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("s", { style: {
							"--a": `${i * 36}deg`,
							"--r": `${48 + i % 3 * 18}px`
						} }, i))]
					}),
					a.damage > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `sd-cs__num${a.times > 1 ? " sd-cs__num--big" : ""}`,
						children: [a.damage, a.times > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["×", Math.round(a.times * 10) / 10] })]
					}),
					a.weak && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sd-cs__crit",
						children: "CRIT!"
					}),
					a.role === "guard" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sd-cs__tag",
						children: "Shield up!"
					}),
					a.role === "healer" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sd-cs__tag",
						children: a.woke ? "Woke a friend!" : "Healing light!"
					}),
					a.streak >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "sd-cs__combo",
						children: ["COMBO ×", a.streak]
					})
				] })
			}, `fx${a.seq}`)
		]
	});
}
/** Gold Rush on the iPad: the pickaxe swings at the seam the pupil dug, with gold chips flying and what it paid. */
function DigFx({ act, seam }) {
	const x = `${(seam?.x ?? .5) * 100}%`;
	const y = `${(seam?.y ?? .5) * 100}%`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `sd-cs__dig${act.right ? "" : " sd-cs__dig--miss"}`,
		style: {
			left: x,
			top: y
		},
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
				className: "sd-cs__pick",
				children: "⛏"
			}),
			act.right && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "sd-cs__impact",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}), Array.from({ length: 8 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("s", { style: {
					"--a": `${i * 45}deg`,
					"--r": `${36 + i % 3 * 14}px`
				} }, i))]
			}),
			act.right && act.damage > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: `sd-cs__num sd-cs__num--gold${act.times > 1 ? " sd-cs__num--big" : ""}`,
				children: ["+", act.damage]
			}),
			!act.right && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
				className: "sd-cs__ha",
				children: "Clunk!"
			})
		]
	});
}
//#endregion
//#region shared/showdown/goldrush.ts
var GOLDRUSH = {
	/** How much each kind pays per dig, and how many diggers it has room for (per 12 pupils playing). */
	kinds: {
		gold: {
			times: 1,
			room: 4,
			share: .45
		},
		gem: {
			times: 1.5,
			room: 3,
			share: .35
		},
		rich: {
			times: 2.5,
			room: 2,
			share: .2
		}
	},
	/** The mountain holds this much more gold than the boss has health (good seam picks pay more than 1x), tuned with the
	*  simulator to about the same 80% of rounds won as Boss Bounty. */
	mountain: {
		class: 1.2,
		teams2: 1.2,
		teams4: 1.17,
		solo: 1.23
	},
	/** Seams open at once. */
	open: 5,
	/** A seam holds this share of the mountain's gold (times its kind's share of seams), so seams run dry a few times a round. */
	seamShare: .12,
	/** A pupil who hasn't answered for this long isn't counted as digging. */
	activeMs: 15e3,
	/** A crowded seam never pays less than this. */
	minTimes: .4,
	/** Spots on the map seams can be (a seam never opens where another is). */
	spots: [
		[.14, .3],
		[.32, .22],
		[.52, .28],
		[.72, .2],
		[.88, .32],
		[.2, .55],
		[.4, .5],
		[.6, .56],
		[.8, .52],
		[.12, .78],
		[.3, .75],
		[.5, .8],
		[.7, .76],
		[.9, .8]
	]
};
//#endregion
//#region src/games/showdown/SeamPicker.tsx
var paintings$1 = /* #__PURE__ */ Object.assign({
	"./art/paint/auction/coins.webp": coins_default,
	"./art/paint/auction/dragon.webp": dragon_default,
	"./art/paint/auction/egg.webp": egg_default,
	"./art/paint/auction/gavel.webp": gavel_default,
	"./art/paint/auction/goblet.webp": goblet_default,
	"./art/paint/auction/lamp.webp": lamp_default,
	"./art/paint/auction/map.webp": map_default,
	"./art/paint/auction/orb.webp": orb_default,
	"./art/paint/back/auction-house-800.webp": auction_house_800_default,
	"./art/paint/back/auction-house.webp": auction_house_default,
	"./art/paint/back/clock-tower-800.webp": clock_tower_800_default,
	"./art/paint/back/clock-tower.webp": clock_tower_default,
	"./art/paint/back/gold-rush-800.webp": gold_rush_800_default,
	"./art/paint/back/gold-rush.webp": gold_rush_default,
	"./art/paint/back/king-hill-800.webp": king_hill_800_default,
	"./art/paint/back/king-hill.webp": king_hill_default,
	"./art/paint/back/lobby-800.webp": lobby_800_default,
	"./art/paint/back/lobby.webp": lobby_default,
	"./art/paint/back/night-sky-800.webp": night_sky_800_default,
	"./art/paint/back/night-sky.webp": night_sky_default,
	"./art/paint/back/river-valley-800.webp": river_valley_800_default,
	"./art/paint/back/river-valley.webp": river_valley_default,
	"./art/paint/back/shrinking-island-800.webp": shrinking_island_800_default,
	"./art/paint/back/shrinking-island.webp": shrinking_island_default,
	"./art/paint/back/sky-climb-800.webp": sky_climb_800_default,
	"./art/paint/back/sky-climb.webp": sky_climb_default,
	"./art/paint/back/so-close-800.webp": so_close_800_default,
	"./art/paint/back/so-close.webp": so_close_default,
	"./art/paint/back/stormy-sea-800.webp": stormy_sea_800_default,
	"./art/paint/back/stormy-sea.webp": stormy_sea_default,
	"./art/paint/back/victory-800.webp": victory_800_default,
	"./art/paint/back/victory.webp": victory_default,
	"./art/paint/badges/best-comeback.webp": best_comeback_default,
	"./art/paint/badges/best-healer.webp": best_healer_default,
	"./art/paint/badges/golden-moment.webp": golden_moment_default,
	"./art/paint/badges/hard-worker.webp": hard_worker_default,
	"./art/paint/badges/last-hit.webp": last_hit_default,
	"./art/paint/badges/longest-streak.webp": longest_streak_default,
	"./art/paint/badges/most-careful.webp": most_careful_default,
	"./art/paint/badges/most-damage.webp": most_damage_default,
	"./art/paint/badges/shield-wall.webp": shield_wall_default,
	"./art/paint/badges/top-score.webp": top_score_default,
	"./art/paint/banners/blue.webp": blue_default,
	"./art/paint/banners/gold.webp": gold_default,
	"./art/paint/banners/green.webp": green_default,
	"./art/paint/banners/red.webp": red_default,
	"./art/paint/bosses/clockwork-colossus-1.webp": clockwork_colossus_1_default,
	"./art/paint/bosses/clockwork-colossus-2.webp": clockwork_colossus_2_default,
	"./art/paint/bosses/clockwork-colossus-3.webp": clockwork_colossus_3_default,
	"./art/paint/bosses/comet-wyrm-1.webp": comet_wyrm_1_default,
	"./art/paint/bosses/comet-wyrm-2.webp": comet_wyrm_2_default,
	"./art/paint/bosses/comet-wyrm-3.webp": comet_wyrm_3_default,
	"./art/paint/bosses/river-titan-1.webp": river_titan_1_default,
	"./art/paint/bosses/river-titan-2.webp": river_titan_2_default,
	"./art/paint/bosses/river-titan-3.webp": river_titan_3_default,
	"./art/paint/bosses/storm-kraken-1.webp": storm_kraken_1_default,
	"./art/paint/bosses/storm-kraken-2.webp": storm_kraken_2_default,
	"./art/paint/bosses/storm-kraken-3.webp": storm_kraken_3_default,
	"./art/paint/fx/daze-stars.webp": daze_stars_default,
	"./art/paint/fx/golden-flash.webp": golden_flash_default,
	"./art/paint/fx/heal-sparkles.webp": heal_sparkles_default,
	"./art/paint/fx/hit-burst.webp": hit_burst_default,
	"./art/paint/fx/shield-crack.webp": shield_crack_default,
	"./art/paint/fx/shield-dome.webp": shield_dome_default,
	"./art/paint/fx/weak-spot.webp": weak_spot_default,
	"./art/paint/goldrush/cave-in.webp": cave_in_default,
	"./art/paint/goldrush/seam-gem.webp": seam_gem_default,
	"./art/paint/goldrush/seam-gold.webp": seam_gold_default,
	"./art/paint/goldrush/seam-rich.webp": seam_rich_default,
	"./art/paint/hill/crown.webp": crown_default,
	"./art/paint/hill/throne.webp": throne_default,
	"./art/paint/island/palm.webp": palm_default,
	"./art/paint/island/rock.webp": rock_default,
	"./art/paint/roles/guard.webp": guard_default,
	"./art/paint/roles/healer.webp": healer_default,
	"./art/paint/roles/striker.webp": striker_default,
	"./art/paint/skyclimb/climber.webp": climber_default,
	"./art/paint/skyclimb/cloud.webp": cloud_default,
	"./art/paint/skyclimb/summit-flag.webp": summit_flag_default,
	"./art/paint/skyclimb/summit.webp": summit_default,
	"./art/paint/ui/chest-open.webp": chest_open_default,
	"./art/paint/ui/chest-shut.webp": chest_shut_default,
	"./art/paint/ui/controller-frame-800.webp": controller_frame_800_default,
	"./art/paint/ui/controller-frame.webp": controller_frame_default
});
var paint = (folder, file) => paintings$1[`./art/paint/${folder}/${file}.webp`];
var SEAM_NAME = {
	gold: "Gold seam",
	gem: "Gem seam",
	rich: "Rich vein"
};
var MAX_TIMES = GOLDRUSH.kinds.rich.times;
/** Room for diggers at a seam (the server's rule: the kind's room for every 12 pupils playing). */
var seamRoom = (view, kind) => GOLDRUSH.kinds[kind].room * Math.max(1, Math.ceil(view.players / 12));
/** What a dig pays at this seam (times the usual gold), with `diggers` digging there. */
function seamPay(view, s, diggers) {
	const k = GOLDRUSH.kinds[s.kind];
	return Math.max(GOLDRUSH.minTimes, k.times * Math.min(1, seamRoom(view, s.kind) / Math.max(1, diggers)));
}
var fmt = (n) => `${Math.round(n * 10) / 10}`.replace(/\.0$/, "");
/** A little pay meter: how much of the best possible pay (a quiet rich vein) this seam gives you. */
function PayMeter({ pay, crowded }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `sd-c-pay${crowded ? " sd-c-pay--crowded" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sd-c-pay__bar",
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { transform: `scaleX(${Math.min(1, pay / MAX_TIMES)})` } })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [fmt(pay), "×"] })]
	});
}
function SeamPicker({ view, mySeam, onPick, onClose, said }) {
	const back = paint("back", "gold-rush-800") ?? paint("back", "gold-rush");
	const rows = view.seams.map((s) => {
		const mine = s.id === mySeam;
		const room = seamRoom(view, s.kind);
		return {
			s,
			mine,
			room,
			pay: seamPay(view, s, s.diggers + (mine ? 0 : 1)),
			crowded: s.diggers + (mine ? 0 : 1) > room
		};
	});
	const best = rows.reduce((b, r) => Math.max(b, r.pay), 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sd-c-seams",
		role: "dialog",
		"aria-label": "Pick a seam to dig",
		style: back ? { "--seam-back": `url(${back})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sd-c-seams__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Pick a seam to dig!" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "sd-c-seams__close",
					onClick: onClose,
					children: mySeam === null ? "Pick for me" : "Back to digging"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sd-c-seams__hint",
				children: "Rich seams pay more, but there is only room for a few diggers."
			}),
			said && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sd-c-say sd-c-seams__say",
				role: "alert",
				children: said
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "sd-c-seams__list",
				children: rows.map(({ s, mine, room, pay, crowded }) => {
					const img = paint("goldrush", `seam-${s.kind}`);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `sd-c-seam sd-c-seam--${s.kind}${mine ? " sd-c-seam--mine" : ""}${crowded ? " sd-c-seam--crowded" : ""}`,
						"aria-pressed": mine,
						onClick: () => onPick(s.id),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sd-c-seam__pic",
							"aria-hidden": "true",
							children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: img,
								alt: ""
							}) : "⛏"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "sd-c-seam__info",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
									SEAM_NAME[s.kind],
									mine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: " · you are here" }),
									!mine && pay === best && best > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
										className: "sd-c-seam__best",
										children: " ★ best pay"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayMeter, {
									pay,
									crowded
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "sd-c-seam__who",
									children: [
										"⛏ ",
										s.diggers,
										" digging · room for ",
										room
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sd-c-seam__left",
									"aria-label": "Gold left",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { transform: `scaleX(${Math.max(0, Math.min(1, s.left / Math.max(1, s.size)))})` } })
								})
							]
						})]
					}) }, s.id);
				})
			})
		]
	});
}
//#endregion
//#region src/games/showdown/Controller.tsx
/** How often a pupil's iPad asks for the room (ms), and when Cloudflare pushes the room view (C7) and the socket is open. */
var LOOK_MS = 2e3;
var PUSHED_LOOK_MS = 8e3;
var ROLE_ORDER = [
	"striker",
	"guard",
	"healer"
];
var TEAM_NAME = {
	red: "Red team",
	blue: "Blue team",
	gold: "Gold team",
	green: "Green team"
};
var paintings = /* #__PURE__ */ Object.assign({
	"./art/paint/auction/coins.webp": coins_default,
	"./art/paint/auction/dragon.webp": dragon_default,
	"./art/paint/auction/egg.webp": egg_default,
	"./art/paint/auction/gavel.webp": gavel_default,
	"./art/paint/auction/goblet.webp": goblet_default,
	"./art/paint/auction/lamp.webp": lamp_default,
	"./art/paint/auction/map.webp": map_default,
	"./art/paint/auction/orb.webp": orb_default,
	"./art/paint/back/auction-house-800.webp": auction_house_800_default,
	"./art/paint/back/auction-house.webp": auction_house_default,
	"./art/paint/back/clock-tower-800.webp": clock_tower_800_default,
	"./art/paint/back/clock-tower.webp": clock_tower_default,
	"./art/paint/back/gold-rush-800.webp": gold_rush_800_default,
	"./art/paint/back/gold-rush.webp": gold_rush_default,
	"./art/paint/back/king-hill-800.webp": king_hill_800_default,
	"./art/paint/back/king-hill.webp": king_hill_default,
	"./art/paint/back/lobby-800.webp": lobby_800_default,
	"./art/paint/back/lobby.webp": lobby_default,
	"./art/paint/back/night-sky-800.webp": night_sky_800_default,
	"./art/paint/back/night-sky.webp": night_sky_default,
	"./art/paint/back/river-valley-800.webp": river_valley_800_default,
	"./art/paint/back/river-valley.webp": river_valley_default,
	"./art/paint/back/shrinking-island-800.webp": shrinking_island_800_default,
	"./art/paint/back/shrinking-island.webp": shrinking_island_default,
	"./art/paint/back/sky-climb-800.webp": sky_climb_800_default,
	"./art/paint/back/sky-climb.webp": sky_climb_default,
	"./art/paint/back/so-close-800.webp": so_close_800_default,
	"./art/paint/back/so-close.webp": so_close_default,
	"./art/paint/back/stormy-sea-800.webp": stormy_sea_800_default,
	"./art/paint/back/stormy-sea.webp": stormy_sea_default,
	"./art/paint/back/victory-800.webp": victory_800_default,
	"./art/paint/back/victory.webp": victory_default,
	"./art/paint/badges/best-comeback.webp": best_comeback_default,
	"./art/paint/badges/best-healer.webp": best_healer_default,
	"./art/paint/badges/golden-moment.webp": golden_moment_default,
	"./art/paint/badges/hard-worker.webp": hard_worker_default,
	"./art/paint/badges/last-hit.webp": last_hit_default,
	"./art/paint/badges/longest-streak.webp": longest_streak_default,
	"./art/paint/badges/most-careful.webp": most_careful_default,
	"./art/paint/badges/most-damage.webp": most_damage_default,
	"./art/paint/badges/shield-wall.webp": shield_wall_default,
	"./art/paint/badges/top-score.webp": top_score_default,
	"./art/paint/banners/blue.webp": blue_default,
	"./art/paint/banners/gold.webp": gold_default,
	"./art/paint/banners/green.webp": green_default,
	"./art/paint/banners/red.webp": red_default,
	"./art/paint/bosses/clockwork-colossus-1.webp": clockwork_colossus_1_default,
	"./art/paint/bosses/clockwork-colossus-2.webp": clockwork_colossus_2_default,
	"./art/paint/bosses/clockwork-colossus-3.webp": clockwork_colossus_3_default,
	"./art/paint/bosses/comet-wyrm-1.webp": comet_wyrm_1_default,
	"./art/paint/bosses/comet-wyrm-2.webp": comet_wyrm_2_default,
	"./art/paint/bosses/comet-wyrm-3.webp": comet_wyrm_3_default,
	"./art/paint/bosses/river-titan-1.webp": river_titan_1_default,
	"./art/paint/bosses/river-titan-2.webp": river_titan_2_default,
	"./art/paint/bosses/river-titan-3.webp": river_titan_3_default,
	"./art/paint/bosses/storm-kraken-1.webp": storm_kraken_1_default,
	"./art/paint/bosses/storm-kraken-2.webp": storm_kraken_2_default,
	"./art/paint/bosses/storm-kraken-3.webp": storm_kraken_3_default,
	"./art/paint/fx/daze-stars.webp": daze_stars_default,
	"./art/paint/fx/golden-flash.webp": golden_flash_default,
	"./art/paint/fx/heal-sparkles.webp": heal_sparkles_default,
	"./art/paint/fx/hit-burst.webp": hit_burst_default,
	"./art/paint/fx/shield-crack.webp": shield_crack_default,
	"./art/paint/fx/shield-dome.webp": shield_dome_default,
	"./art/paint/fx/weak-spot.webp": weak_spot_default,
	"./art/paint/goldrush/cave-in.webp": cave_in_default,
	"./art/paint/goldrush/seam-gem.webp": seam_gem_default,
	"./art/paint/goldrush/seam-gold.webp": seam_gold_default,
	"./art/paint/goldrush/seam-rich.webp": seam_rich_default,
	"./art/paint/hill/crown.webp": crown_default,
	"./art/paint/hill/throne.webp": throne_default,
	"./art/paint/island/palm.webp": palm_default,
	"./art/paint/island/rock.webp": rock_default,
	"./art/paint/roles/guard.webp": guard_default,
	"./art/paint/roles/healer.webp": healer_default,
	"./art/paint/roles/striker.webp": striker_default,
	"./art/paint/skyclimb/climber.webp": climber_default,
	"./art/paint/skyclimb/cloud.webp": cloud_default,
	"./art/paint/skyclimb/summit-flag.webp": summit_flag_default,
	"./art/paint/skyclimb/summit.webp": summit_default,
	"./art/paint/ui/chest-open.webp": chest_open_default,
	"./art/paint/ui/chest-shut.webp": chest_shut_default,
	"./art/paint/ui/controller-frame-800.webp": controller_frame_800_default,
	"./art/paint/ui/controller-frame.webp": controller_frame_default
});
/** A role's portrait from the art, if it has been painted. */
var portrait = (role) => Object.entries(paintings).find(([path]) => path.toLowerCase().includes(role))?.[1];
/** The whole fact with its answer in place of the blank, for "7 × 8 = 56". */
function factOf(q, answer) {
	const text = String(answer);
	return q.parts.map((p) => p.replace(/\?/g, text)).join(" ");
}
/** The painted frame round the controller, if it has been painted. */
var frameArt = Object.entries(paintings).find(([path]) => /controller-frame/i.test(path))?.[1];
var mmss = (ms) => {
	const s = Math.max(0, Math.ceil(ms / 1e3));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
var RING = 2 * Math.PI * 28;
var chestShut = Object.entries(paintings).find(([path]) => path.includes("chest-shut"))?.[1];
var chestOpen = Object.entries(paintings).find(([path]) => path.includes("chest-open"))?.[1];
var dust = Object.entries(paintings).find(([path]) => path.includes("cave-in"))?.[1];
function Controller({ link, me, room: roomProp }) {
	const [room, setRoom] = (0, import_react.useState)(null);
	const [view, setView] = (0, import_react.useState)(null);
	const [mine, setMine] = (0, import_react.useState)(null);
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [said, setSaid] = (0, import_react.useState)(null);
	const [joinTries, setJoinTries] = (0, import_react.useState)(0);
	const [askTries, setAskTries] = (0, import_react.useState)(0);
	const [burst, setBurst] = (0, import_react.useState)(0);
	const [act, setAct] = (0, import_react.useState)(null);
	const [rolesOpen, setRolesOpen] = (0, import_react.useState)(true);
	const [seamsOpen, setSeamsOpen] = (0, import_react.useState)(false);
	const [seamSaid, setSeamSaid] = (0, import_react.useState)(null);
	const askedSeam = (0, import_react.useRef)(false);
	const state = view?.state;
	const [, tick] = (0, import_react.useState)(0);
	const offset = (0, import_react.useRef)(0);
	const pending = (0, import_react.useRef)(null);
	const joining = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		link.clockOffset().then((ms) => offset.current = ms).catch(() => void 0);
		const t = setInterval(() => tick((n) => n + 1), 200);
		return () => clearInterval(t);
	}, [link]);
	const pushAt = (0, import_react.useRef)(0);
	const getTicket = (0, import_react.useCallback)(() => link.send({
		action: "edge",
		room
	}), [link, room]);
	const lookMs = useEdgeViewWith(room === null ? null : `sd:${room}`, getTicket, !!view?.edge, (v) => {
		pushAt.current = Date.now();
		setView(v);
	}) ? PUSHED_LOOK_MS : LOOK_MS;
	(0, import_react.useEffect)(() => {
		if (room === null) return;
		const b = link.watchMe(room, me, setMine);
		let stop = false;
		const look = () => {
			const sentAt = Date.now();
			return link.send({
				action: "look",
				room
			}).then((out) => {
				if (out.status >= 500 || out.status === 429) return false;
				if (stop || out.status !== 200) return;
				if (out.body.view && pushAt.current <= sentAt) setView(out.body.view);
				if (out.body.me) setMine(out.body.me);
			});
		};
		const stopLooking = pollEvery(lookMs, look, { now: false });
		return () => {
			stop = true;
			stopLooking();
			b();
		};
	}, [
		link,
		room,
		me,
		lookMs
	]);
	const join = (0, import_react.useCallback)(async () => {
		if (joining.current) return;
		joining.current = true;
		try {
			const out = await link.send({
				action: "join",
				...roomProp ? { room: roomProp } : {}
			});
			if (out.status !== 200) {
				setSaid(String(out.body.error ?? "We couldn’t join just now."));
				if (out.status >= 500 || out.body.code === "none") window.setTimeout(() => setJoinTries((n) => n + 1), Math.min(8e3, 1e3 * 2 ** joinTries));
				return;
			}
			setSaid(null);
			setRoom(out.body.room);
			setView(out.body.view);
			setMine(out.body.me);
			if (out.body.question) setQuestion(out.body.question);
		} catch {
			setSaid("We lost the connection. Trying again…");
			window.setTimeout(() => setJoinTries((n) => n + 1), Math.min(8e3, 1e3 * 2 ** joinTries));
		} finally {
			joining.current = false;
		}
	}, [
		link,
		roomProp,
		joinTries
	]);
	const [wantsJoin, setWantsJoin] = (0, import_react.useState)(roomProp !== void 0);
	(0, import_react.useEffect)(() => {
		if (wantsJoin && room === null) join();
	}, [
		wantsJoin,
		room,
		joinTries
	]);
	(0, import_react.useEffect)(() => {
		if (state !== "lobby") return;
		pending.current = null;
		setQuestion(null);
		setAskTries(0);
		setRolesOpen(true);
		setSaid(null);
		setSeamsOpen(false);
		setSeamSaid(null);
		askedSeam.current = false;
	}, [state]);
	(0, import_react.useEffect)(() => {
		if (state === "live" && view?.arena === "goldrush" && !askedSeam.current) {
			askedSeam.current = true;
			setSeamsOpen(true);
		}
	}, [state, view?.arena]);
	(0, import_react.useEffect)(() => {
		if (room === null || state !== "live" || question) return;
		let stop = false;
		const wait = askTries === 0 ? 0 : Math.min(8e3, 500 * 2 ** askTries);
		const timer = window.setTimeout(() => {
			link.send({
				action: "ask",
				room
			}).then((out) => {
				if (stop) return;
				if (out.body.question) setQuestion(out.body.question);
				else {
					if (out.body.view) setView(out.body.view);
					if (out.body.me) setMine(out.body.me);
					setAskTries((n) => n + 1);
				}
			}, () => !stop && setAskTries((n) => n + 1));
		}, wait);
		return () => {
			stop = true;
			window.clearTimeout(timer);
		};
	}, [
		link,
		room,
		state,
		question,
		askTries
	]);
	const choose = async (role) => {
		const out = await link.send({
			action: "choose",
			room,
			role
		});
		if (out.body.me) setMine(out.body.me);
		setSaid(out.status === 200 ? null : String(out.body.error ?? "That didn’t work."));
		if (out.status === 200) setRolesOpen(false);
	};
	const pickSeam = async (seam) => {
		const out = await link.send({
			action: "choose",
			room,
			seam
		});
		if (out.body.me) setMine(out.body.me);
		if (out.body.view) setView(out.body.view);
		if (out.status === 200) {
			setSeamSaid(null);
			setSeamsOpen(false);
		} else setSeamSaid(out.body.code === "dry" ? "That seam just ran dry! Pick another." : String(out.body.error ?? "That didn’t work."));
	};
	const [bidSaid, setBidSaid] = (0, import_react.useState)(null);
	const placeBid = async (amount) => {
		const out = await link.send({
			action: "choose",
			room,
			bid: amount
		});
		if (out.body.me) setMine(out.body.me);
		if (out.body.view) setView(out.body.view);
		setBidSaid(out.status === 200 ? {
			text: `🔨 You bid ${amount}!`,
			good: true
		} : {
			text: String(out.body.error ?? "That bid didn’t work."),
			good: false
		});
	};
	const t = view?.startedAt ? (view.pausedAt ?? Date.now() + offset.current) - view.startedAt : 0;
	const dazed = !!mine && mine.dazedUntil > t;
	const team = mine?.team ?? null;
	const live = view?.state === "live";
	const gr = view?.arena === "goldrush";
	const W = arenaWords(view?.arena);
	const ROLES = ROLE_ORDER.map((role) => ({
		role,
		...W.roles[role]
	}));
	const onSubmit = async (value, ms) => {
		const q = question;
		let out;
		try {
			out = await link.send({
				action: "answer",
				room,
				slot: q.slot,
				answer: value,
				ms
			});
		} catch {
			throw new Error("We lost the connection. Try again.");
		}
		if (out.status !== 200) {
			if (out.body.me) setMine(out.body.me);
			if (out.body.view) setView(out.body.view);
			const code = out.body.code;
			if (code === "answered" || code === "not_live" || out.status === 404) {
				pending.current = { question: null };
				setQuestion(null);
			}
			throw new Error(code === "too_soon" ? "Wait for the ring to fill!" : code === "dazed" ? "You’re dazed! A Healer can wake you." : String(out.body.error ?? "Try again."));
		}
		const right = out.body.right === true;
		const answer = out.body.answer;
		pending.current = {
			question: out.body.question ?? null,
			me: out.body.me,
			view: out.body.view
		};
		if (right) setBurst((n) => n + 1);
		setAct((a) => actFrom(a, right, out.body.events ?? [], String(mine?.player ?? ""), mine?.role ?? "striker"));
		return {
			correct: right,
			fact: factOf(q, answer),
			boxBefore: 0,
			boxAfter: 0,
			answer
		};
	};
	const onDone = () => {
		const next = pending.current;
		pending.current = null;
		if (next?.me) setMine(next.me);
		if (next?.view) setView(next.view);
		setAskTries(0);
		setQuestion(next?.question ?? null);
	};
	const waitLeft = mine ? Math.max(0, mine.nextAt - t) : 0;
	const fill = live ? 1 - Math.min(1, waitLeft / SHOWDOWN.paceMs) : 1;
	const dazeLeft = mine ? Math.max(0, mine.dazedUntil - t) : 0;
	const windUp = !!view?.windUp && live;
	const golden = !!question?.golden;
	const streak = mine?.streak ?? 0;
	const myRole = ROLES.find((r) => r.role === mine?.role);
	const canSwap = !!view && !!mine && view.mode !== "solo" && view.state !== "over" && (view.state === "lobby" || view.roleSwapUntil > t);
	(0, import_react.useEffect)(() => {
		if (!canSwap) setRolesOpen(false);
	}, [canSwap]);
	const healthPct = view ? Math.max(0, Math.min(100, view.boss.hp / Math.max(1, view.boss.max) * 100)) : 100;
	const bossPct = W.fills ? 100 - healthPct : healthPct;
	const left = view ? Math.max(0, view.lengthMin * 6e4 - (live || view.state === "over" ? t : 0)) : 0;
	const questionTitle = golden ? "Golden question!" : W.titles[mine?.role ?? "striker"];
	const mySeamRow = gr && view ? view.seams.find((x) => x.id === mine?.seam) ?? null : null;
	let body;
	if (room === null || !view || !mine) body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sd-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "sd-c-title",
				children: "Class Showdown"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "sd-c-big",
				onClick: () => {
					setWantsJoin(true);
					join();
				},
				children: "Join the showdown!"
			}),
			said && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sd-c-say",
				role: "alert",
				children: said
			})
		]
	});
	else if (view.state === "over") body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sd-c-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "sd-c-title",
				children: [
					"Well played, ",
					mine.name,
					"!"
				]
			}),
			W.overLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sd-c-gold",
				children: W.overLine(view.result === "beaten")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "sd-c-results",
				"aria-label": "Your results",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Right answers" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.correct })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Best streak" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.bestStreak })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Your score" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.score })] })
				]
			}),
			view.mode === "solo" && mine.topTen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sd-c-topten",
				children: "🏆 You finished in the top 10!"
			}),
			mine.reward && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChestReveal, { reward: mine.reward }, `${mine.reward.chest.game}${mine.reward.chest.amount}${mine.reward.points}`),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sd-c-look",
				children: "Look at the big screen!"
			})
		]
	});
	else body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		view.state === "lobby" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "sd-c-title",
			children: "Get ready!"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "sd-c-roar",
			children: gr ? "Grab your pickaxe! Pick a seam when we start." : view.arena === "skyclimb" ? "Rope on! Every right answer is a step up." : view.arena === "island" ? "Right answers move you inland, away from the water!" : view.arena === "hill" ? "Score the most in 30 seconds to wear the crown!" : view.arena === "auction" ? "Earn coins, save up, and bid for treasure!" : bossInfo(view.bossId).roar
		})] }),
		view.mode === "solo" && view.state === "live" && mine.topTen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "sd-c-topten",
			role: "status",
			children: "🏆 You're in the top 10!"
		}),
		myRole && !(canSwap && rolesOpen) && (canSwap ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "sd-c-rolechip",
			onClick: () => setRolesOpen(true),
			children: [
				"Role: ",
				myRole.emoji,
				" ",
				myRole.name,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("u", { children: "(change)" })
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "sd-c-rolechip sd-c-rolechip--fixed",
			children: [
				"Role: ",
				myRole.emoji,
				" ",
				myRole.name
			]
		})),
		canSwap && rolesOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `sd-c-roles${live ? " sd-c-roles--compact" : ""}`,
			role: "group",
			"aria-label": live ? "Change your role now" : "Pick your role",
			children: ROLES.map((r) => {
				const img = portrait(r.role);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "sd-c-role",
					"aria-pressed": mine.role === r.role,
					onClick: () => void choose(r.role),
					children: [
						img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: img,
							alt: "",
							className: "sd-c-role__img"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sd-c-role__emoji",
							"aria-hidden": "true",
							children: r.emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: r.name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.line })
					]
				}, r.role);
			})
		}),
		live && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `sd-c-play${golden ? " sd-c-play--gold" : ""}`,
			children: [
				gr && view && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `sd-c-myseam${mySeamRow ? ` sd-c-myseam--${mySeamRow.kind}` : " sd-c-myseam--none"}`,
					onClick: () => {
						setSeamSaid(null);
						setSeamsOpen(true);
					},
					children: [mySeamRow ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "sd-c-myseam__what",
						children: ["⛏ ", SEAM_NAME[mySeamRow.kind]]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayMeter, {
						pay: seamPay(view, mySeamRow, mySeamRow.diggers),
						crowded: mySeamRow.diggers > seamRoom(view, mySeamRow.kind)
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sd-c-myseam__what",
						children: mine.seam === null ? "⛏ Pick a seam" : "⛏ Your seam ran dry!"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("u", { children: "Move seam" })]
				}),
				streak >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "sd-c-streak",
					children: [streak, " in a row!"]
				}),
				dazed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sd-c-dazed",
					role: "status",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sd-c-stars",
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⭐" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⭐" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⭐" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You’re dazed! A Healer can wake you" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "sd-c-small",
							children: [Math.ceil(Math.min(5e3, dazeLeft) / 1e3), "s"]
						})
					]
				}) : question ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sd-c-qrow",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						className: "sd-c-ring",
						viewBox: "0 0 64 64",
						role: "img",
						"aria-label": fill >= 1 ? "Ready" : "Getting ready",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "32",
								cy: "32",
								r: "28",
								className: "sd-c-ring__bg"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "32",
								cy: "32",
								r: "28",
								className: "sd-c-ring__fg",
								strokeDasharray: RING,
								strokeDashoffset: RING * (1 - fill),
								transform: "rotate(-90 32 32)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x: "32",
								y: "38",
								textAnchor: "middle",
								className: "sd-c-ring__txt",
								children: fill >= 1 ? "GO" : ""
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sd-c-q",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
							question: {
								id: question.slot,
								parts: question.parts,
								spoken: question.spoken,
								prompt: question.prompt,
								choices: question.choices,
								choiceLabels: question.choiceLabels,
								input: question.input,
								maxLength: question.maxLength
							},
							title: questionTitle,
							spot: "Class Showdown",
							inline: true,
							scribble: false,
							onSubmit,
							onDone
						}, question.slot)
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sd-c-say",
					role: "status",
					children: "Getting your question…"
				}),
				said && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sd-c-say",
					role: "alert",
					children: said
				})
			]
		}),
		burst > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `sd-c-flash${team ? ` sd-c-flash--${team}` : ""}${gr ? " sd-c-flash--gold" : ""}`,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-c-burst",
				children: gr ? "⛏" : view?.arena === "skyclimb" ? "🧗" : view?.arena === "island" ? "🔨" : view?.arena === "hill" ? "🧱" : view?.arena === "auction" ? "🪙" : "✨"
			}), gr && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-c-dig",
				children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
					style: {
						"--a": `${i / 10 * 360}deg`,
						"--r": `${70 + i % 3 * 34}px`,
						"--d": `${i % 4 * .04}s`
					},
					children: "🪙"
				}, i))
			})]
		}, burst),
		gr && windUp && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sd-c-cave",
			"aria-hidden": "true",
			children: [
				0,
				1,
				2
			].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				style: {
					left: `${i * 34 - 4}%`,
					"--i": i
				},
				children: dust ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: dust,
					alt: ""
				}) : null
			}, i))
		})
	] });
	const bossName = W.goal ?? bossInfo(view?.bossId).name;
	const split = room !== null && !!view && !!mine && view.state !== "over";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sd-c${split ? " sd-c--split" : ""}${gr ? " sd-c--gr" : ""}${windUp ? " sd-c--windup" : ""}${gr && windUp ? " sd-c--cavein" : ""}${golden && live && !dazed ? " sd-c--golden" : ""}${team ? ` sd-c--team-${team}` : ""}`,
		role: "region",
		"aria-label": "Class Showdown controller",
		children: [
			frameArt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "sd-c-frame",
				src: frameArt,
				alt: "",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sd-c-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					className: "sd-c-hub",
					href: "#/",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "⌂"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sd-c-hub__word",
						children: " Hub"
					})]
				}), view && view.state !== "over" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sd-c-boss",
						role: "progressbar",
						"aria-label": `${bossName} health`,
						"aria-valuemin": 0,
						"aria-valuemax": 100,
						"aria-valuenow": Math.round(bossPct),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sd-c-boss__name",
							children: bossName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sd-c-boss__bar",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { transform: `scaleX(${bossPct / 100})` } })
						})]
					}),
					team && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sd-c-teamtag",
						children: TEAM_NAME[team]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sd-c-clock",
						"aria-label": "Time left",
						children: mmss(left)
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sd-c-boss__name sd-c-top__title",
					children: "Class Showdown"
				})]
			}),
			split && view && mine ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sd-c-body sd-c-body--split",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sd-c-main",
					children: body
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ControllerStage, {
					view,
					t,
					hit: burst,
					act,
					team,
					me: mine.player,
					role: mine.role,
					streak: mine.streak,
					coins: mine.coins ?? 0,
					vault: mine.vault ?? 0,
					onBid: (n) => void placeBid(n),
					bidSaid
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sd-c-body",
				children: body
			}),
			gr && live && seamsOpen && view && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeamPicker, {
				view,
				mySeam: mine?.seam ?? null,
				onPick: (id) => void pickSeam(id),
				onClose: () => setSeamsOpen(false),
				said: seamSaid
			})
		]
	});
}
/** The end-of-round chest: it shakes, bursts open, coins fly out, then says what is in it. */
function ChestReveal({ reward }) {
	const calm = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	const [step, setStep] = (0, import_react.useState)(calm ? 2 : 0);
	(0, import_react.useEffect)(() => {
		if (calm) return;
		const a = setTimeout(() => setStep(1), 1500);
		const b = setTimeout(() => setStep(2), 2300);
		return () => [a, b].forEach(clearTimeout);
	}, [calm]);
	const game = CHEST_GAMES[reward.chest.game];
	const open = step >= 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sd-c-chest sd-c-chest--${step}`,
		"aria-label": "Your chest",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "sd-c-chest__box",
			onClick: () => setStep((n) => n === 0 ? 1 : n),
			"aria-label": open ? "Chest open" : "Open the chest",
			children: [chestShut && chestOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "sd-c-chest__art",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sd-c-chest__glow sd-c-chest__glow--art" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "sd-c-chest__shut",
						src: chestShut,
						alt: "",
						draggable: false
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "sd-c-chest__open",
						src: chestOpen,
						alt: "",
						draggable: false
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 120 100",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
						className: "sd-c-chest__glow",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "60",
							cy: "52",
							r: "46"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "12",
						y: "48",
						width: "96",
						height: "46",
						rx: "8",
						fill: "#9a5a1c",
						stroke: "#4a2808",
						strokeWidth: "4"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "12",
						y: "62",
						width: "96",
						height: "8",
						fill: "#ffc83d"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "sd-c-chest__lid",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M10 50 Q10 14 60 14 Q110 14 110 50 Z",
							fill: "#b8721f",
							stroke: "#4a2808",
							strokeWidth: "4"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "10",
							y: "40",
							width: "100",
							height: "10",
							fill: "#ffc83d"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "52",
						y: "52",
						width: "16",
						height: "20",
						rx: "4",
						fill: "#ffd95a",
						stroke: "#4a2808",
						strokeWidth: "3"
					})
				]
			}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sd-c-chest__coins",
				"aria-hidden": "true",
				children: Array.from({ length: 14 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
					style: {
						"--a": `${i / 14 * 360}deg`,
						"--r": `${90 + i % 4 * 26}px`,
						"--d": `${i % 5 * .05}s`
					},
					children: "🪙"
				}, i))
			})]
		}), step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sd-c-chest__prize",
			role: "status",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
				"+",
				reward.chest.amount,
				" ",
				game.coin,
				" for ",
				game.name
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				"+",
				reward.points,
				" hub ",
				reward.points === 1 ? "point" : "points"
			] })]
		})]
	});
}
//#endregion
//#region src/games/showdown/liveLink.ts
/** Each change arrives the moment it's saved (Realtime checks each table's rule, so only rows this person may read arrive). */
function listen(name, table, filter, pick, on) {
	const channel = supabase.channel(`${name}:${filter}:${Math.random().toString(36).slice(2, 8)}`).on("postgres_changes", {
		event: "*",
		schema: "public",
		table,
		filter
	}, (payload) => {
		const x = payload.new ? pick(payload.new) : null;
		if (x) on(x);
	}).subscribe();
	return () => void supabase.removeChannel(channel);
}
var liveShowdownLink = {
	async send(body) {
		const { data } = await supabase.auth.getSession();
		const token = data.session?.access_token;
		if (!token) return {
			status: 401,
			body: { error: "Please sign in again." }
		};
		let response;
		try {
			response = await fetch(`${SUPABASE_URL}/functions/v1/showdown`, {
				method: "POST",
				signal: AbortSignal.timeout(15e3),
				headers: {
					Authorization: `Bearer ${token}`,
					apikey: SUPABASE_PUBLISHABLE_KEY,
					"Content-Type": "application/json"
				},
				body: JSON.stringify(body)
			});
		} catch {
			return {
				status: 503,
				body: { error: "The showdown couldn’t be reached. Check the internet and try again." }
			};
		}
		let parsed = {};
		try {
			parsed = await response.json();
		} catch {}
		return {
			status: response.status,
			body: parsed
		};
	},
	watchRoom: (room, on) => listen("showdown-room", "showdown_rooms", `id=eq.${room}`, (row) => row.view ?? null, on),
	watchFeed: (room, on) => listen("showdown-feed", "showdown_feed", `room=eq.${room}`, (row) => row.event ?? null, on),
	watchMe: (room, me, on) => listen("showdown-me", "showdown_players", `player=eq.${me}`, (row) => Number(row.room) === room ? row.view : null, on),
	clockOffset: () => fetchClockOffset()
};
//#endregion
//#region src/games/showdown/ShowdownPage.tsx
/** `/#/showdown?room=5`: the pupil's controller. A teacher gets the way to the projector page instead. */
function ShowdownPage() {
	const { profile } = useAuth();
	const [params] = useSearchParams();
	if (!profile) return null;
	if (profile.role === "teacher") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "coming-soon",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Class Showdown" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "coming-soon__text",
				children: "You run this one from the projector page."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				className: "button button--primary",
				to: "/teacher/showdown",
				children: "Open the projector page"
			}) })
		]
	});
	const raw = Number(params.get("room"));
	const room = Number.isInteger(raw) && raw > 0 ? raw : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Controller, {
		link: liveShowdownLink,
		me: profile.id,
		room
	});
}
//#endregion
export { ShowdownPage };
