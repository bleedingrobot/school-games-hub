import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, r as pretendNew, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { i as liveDiamond } from "./diamond-BVVZYsyF.js";
import { $ as bossSpec, A as MONSTER_CUP_STEPS, B as REPLAY_COIN_SHARE, C as LAST_BED, D as LEVELS, E as LAST_LEVEL, G as SLOTS, H as SACK, I as RARE_TIER_NAME, J as STARTER, K as SPACE_TIERS, L as RARITY_PRICE, M as PIVOT, N as POINTS, O as LOW_GRAVITY, P as RARE_GEMS, Q as boostsFor, R as REACH_SLOPE, S as LAST_ASTEROID, U as SACK_BOOST_IDS, V as ROCKS, W as SLIP_AT, X as STRONG_WINCH, Y as STAR_CHART_CUP_STEPS, Z as WEEK_ZERO, _ as FIRST_BED, a as BOSSES, at as isCavern, b as GEMS, c as CAVERNS, d as DIAMOND_SLIPS, et as chanceWords, f as DIG_TIERS, g as FIRST_ASTEROID, h as FIELD_W, i as BOOSTS, it as isBoss, k as LUCKY_CHARM, lt as questionCap, m as FIELD_VALUE_MARGIN, n as ASTEROIDS, nt as isAsteroid, o as BOSS_CUP_STEPS, ot as isRare, p as FALL_DISTANCE, q as SPECIAL_SHARE, r as BEDS, rt as isBed, st as levelSpec, t as ACHIEVEMENTS, tt as gemOf, u as CRAB_SPEED, ut as rareOf, v as FIRST_CAVERN, w as LAST_CAVERN, y as FOSSIL_TIERS, z as REEL_SPEED } from "./config-Bqt0HubR.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { $ as FIND_AS_FOSSIL, $t as STAR_HEART_DEEP, A as activePet, At as SHINY_CHANCE, B as xpToNext, Bt as rollMonster, C as spotAt, Ct as parseBone, D as PET_LEVEL_XP, Dt as waitingBones, E as PETS, Et as swapChoices, F as petOf, Ft as bookShinies, G as needsHave, Gt as PULL, H as canCraft, Ht as HEART_RING, I as petPowers, It as digTierOf, J as pouchRares, Jt as SPACE_FINDS, K as polishCost, Kt as SHOOTING_STAR, L as petsOf, Lt as goalMet$1, M as eggsWaiting, Mt as TIER_RULES, N as petLevel, Nt as ULTRA_WRIGGLES, O as POWER_LINES, Ot as DIG_MONSTERS, P as petMood, Pt as bookKinds, Q as BONE_COUNT, Qt as STAR_HEART, R as sniffTargets, Rt as goalWords, S as patrolDir, St as museumSkeletons, T as MAX_PET_LEVEL, Tt as rollFossil, U as jewelKinds, Ut as KNOCK, V as PIECES, Vt as tierOf, W as jewelPerk, Wt as ORBIT, Xt as SPACE_MIN_Y, Y as ALL_BONES, Yt as SPACE_IDS, Z as AMMONITE_CHANCE, Zt as SPACE_RULES, _ as bossesBeaten, _t as fossilRule, a as bossOpen, an as spaceGoalMet, at as MEGALODON_DEEP, b as nextAnchor, bt as isFind, c as cavernsOpen, cn as spaceOf, ct as bedGoalMet, d as levelsOpen, dn as SIN, dt as canSwap, en as STAR_HEART_WOBBLES, et as FIND_IDS, f as newAchievements, ft as chanceWords$1, g as bossLevel, gt as fittedOf, h as anchorAt, ht as findOf, i as boostPrice, in as showerNow, it as MEGALODON_CRACKS, j as eggsEarned, k as TREAT_XP, kt as DIG_PAGES, l as digOpen, ln as spaceRule, lt as bedGoalWords, m as ANCHORS, mt as findKinds, n as asteroidsOpen, nn as moveAt, nt as FOSSIL_MIN_Y, o as bossesOpen, on as spaceGoalWords, ot as RARE_FINDS, p as nzDate, pt as expectedFinds, q as pouchCount, qt as SHOOTING_STAR_CHANCE, r as bedsOpen, rn as rollSpace, s as canStart, sn as spaceName, st as SKELETONS, t as asteroidOpen, tn as chartKinds, tt as FIND_TIER_NAMES, u as fossilOpen, un as COS, ut as boneId, v as fightCoins, vt as fractionWords, w as GO_XP, wt as rareFindFor, x as patrolAt, xt as museumBones, y as kickAt, yt as goesFrom, z as treatOpen, zt as monsterCoins } from "./progress-CYFQp6w2.js";
import { o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { E as hasUnlock, T as centuryUnlock, b as century_ladder_rope_default, n as useCenturyDays, t as CenturyLock, x as century_party_hat_default } from "./unlocks-BMuyowh_.js";
import { c as monsterPic } from "./painted-BjiT2Fay.js";
//#region shared/diamond/workshopItems.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var WORKSHOP_ITEMS = [
	{
		id: "golden-claw",
		name: "Golden Claw",
		slot: "head",
		rarity: "epic"
	},
	{
		id: "dino-jaw",
		name: "Dino Jaw",
		slot: "head",
		rarity: "cool"
	},
	{
		id: "robot-hand",
		name: "Robot Hand",
		slot: "head",
		rarity: "cool"
	},
	{
		id: "crab-pincer",
		name: "Crab Pincer",
		slot: "head",
		rarity: "common"
	},
	{
		id: "octopus-arm",
		name: "Octopus Arm",
		slot: "head",
		rarity: "common"
	},
	{
		id: "giant-magnet",
		name: "Giant Magnet",
		slot: "head",
		rarity: "cool"
	},
	{
		id: "rubber-chicken",
		name: "Rubber Chicken",
		slot: "head",
		rarity: "common"
	},
	{
		id: "giant-fork",
		name: "Giant Fork",
		slot: "head",
		rarity: "common"
	},
	{
		id: "dragon-talon",
		name: "Dragon Talon",
		slot: "head",
		rarity: "legendary"
	},
	{
		id: "ice-crystal-claw",
		name: "Ice Crystal Claw",
		slot: "head",
		rarity: "epic"
	},
	{
		id: "grabby-glove",
		name: "Grabby Glove",
		slot: "head",
		rarity: "cool"
	},
	{
		id: "diamond-claw",
		name: "Diamond Claw",
		slot: "head",
		rarity: "legendary",
		earnedBy: "diamond_found"
	},
	{
		id: "fractopus-claw",
		name: "Fractopus Claw",
		slot: "head",
		rarity: "epic",
		earnedBy: "diamond_monster_kinds",
		needs: 10
	},
	{
		id: "raptor-claw",
		name: "Raptor Claw",
		slot: "head",
		rarity: "epic",
		earnedBy: "diamond_fossil_skeletons",
		needs: 3
	},
	{
		id: "rocket-claw",
		name: "Rocket Claw",
		slot: "head",
		rarity: "epic",
		earnedBy: "diamond_space_kinds",
		needs: 4
	},
	{
		id: "mole-paw",
		name: "Mole Paw",
		slot: "head",
		rarity: "epic",
		earnedBy: "diamond_boss_mole",
		needs: 1
	},
	{
		id: "worm-hook",
		name: "Worm Hook",
		slot: "head",
		rarity: "epic",
		earnedBy: "diamond_boss_worm",
		needs: 1
	},
	{
		id: "bone-talon",
		name: "Bonejaw Talon",
		slot: "head",
		rarity: "epic",
		earnedBy: "diamond_boss_dragon",
		needs: 1
	},
	{
		id: "meteor-grabber",
		name: "Meteor Grabber",
		slot: "head",
		rarity: "legendary",
		earnedBy: "diamond_boss_king",
		needs: 1
	},
	{
		id: "rainbow-rope",
		name: "Rainbow Rope",
		slot: "rope",
		rarity: "epic"
	},
	{
		id: "jungle-vine",
		name: "Jungle Vine",
		slot: "rope",
		rarity: "cool"
	},
	{
		id: "laser-beam",
		name: "Laser Beam",
		slot: "rope",
		rarity: "legendary"
	},
	{
		id: "sausage-chain",
		name: "Sausage Chain",
		slot: "rope",
		rarity: "common"
	},
	{
		id: "spaghetti",
		name: "Spaghetti",
		slot: "rope",
		rarity: "common"
	},
	{
		id: "candy-cane",
		name: "Candy Cane",
		slot: "rope",
		rarity: "common"
	},
	{
		id: "bike-chain",
		name: "Bike Chain",
		slot: "rope",
		rarity: "cool"
	},
	{
		id: "star-rope",
		name: "Star Rope",
		slot: "rope",
		rarity: "legendary",
		earnedBy: "diamond_stars"
	},
	{
		id: "squaremander-tail",
		name: "Squaremander Tail",
		slot: "rope",
		rarity: "epic",
		earnedBy: "diamond_monster_kinds",
		needs: 30
	},
	{
		id: "vertebra-rope",
		name: "Vertebra Rope",
		slot: "rope",
		rarity: "epic",
		earnedBy: "diamond_fossil_skeletons",
		needs: 6
	},
	{
		id: "laser-rope",
		name: "Laser Rope",
		slot: "rope",
		rarity: "epic",
		earnedBy: "diamond_space_kinds",
		needs: 8
	},
	{
		id: "sparkles",
		name: "Sparkles",
		slot: "trail",
		rarity: "epic"
	},
	{
		id: "bubbles",
		name: "Bubbles",
		slot: "trail",
		rarity: "common"
	},
	{
		id: "flames",
		name: "Flames",
		slot: "trail",
		rarity: "cool"
	},
	{
		id: "confetti",
		name: "Confetti",
		slot: "trail",
		rarity: "cool"
	},
	{
		id: "music-notes",
		name: "Music Notes",
		slot: "trail",
		rarity: "common"
	},
	{
		id: "infinity-sparks",
		name: "Infinity Sparks",
		slot: "trail",
		rarity: "legendary",
		earnedBy: "diamond_monster_kinds",
		needs: 50
	},
	{
		id: "amber-trail",
		name: "Amber Trail",
		slot: "trail",
		rarity: "legendary",
		earnedBy: "diamond_fossil_skeletons",
		needs: 9
	},
	{
		id: "comet-trail",
		name: "Comet Trail",
		slot: "trail",
		rarity: "legendary",
		earnedBy: "diamond_space_kinds",
		needs: 12
	},
	{
		id: "fireworks",
		name: "Fireworks",
		slot: "catch",
		rarity: "epic"
	},
	{
		id: "disco-ball",
		name: "Disco Ball",
		slot: "catch",
		rarity: "epic"
	},
	{
		id: "gem-rain",
		name: "Gem Rain",
		slot: "catch",
		rarity: "epic"
	},
	{
		id: "trumpet-fanfare",
		name: "Trumpet Fanfare",
		slot: "catch",
		rarity: "common"
	},
	{
		id: "happy-dance",
		name: "Nugget's Happy Dance",
		slot: "catch",
		rarity: "common"
	},
	{
		id: "gem-rain-deluxe",
		name: "Gem Rain Deluxe",
		slot: "catch",
		rarity: "epic",
		earnedBy: "diamond_kinds"
	},
	{
		id: "steam-engine",
		name: "Steam Engine",
		slot: "winch",
		rarity: "cool"
	},
	{
		id: "rocket-winch",
		name: "Rocket Winch",
		slot: "winch",
		rarity: "legendary"
	},
	{
		id: "giant-snail",
		name: "Giant Snail",
		slot: "winch",
		rarity: "common"
	},
	{
		id: "pirate-ship-wheel",
		name: "Pirate Ship Wheel",
		slot: "winch",
		rarity: "cool"
	},
	{
		id: "hamster-wheel",
		name: "Hamster Wheel",
		slot: "winch",
		rarity: "common"
	},
	{
		id: "pirate-hat",
		name: "Pirate Hat",
		slot: "hat",
		rarity: "cool"
	},
	{
		id: "crown",
		name: "Crown",
		slot: "hat",
		rarity: "epic"
	},
	{
		id: "wizard-hat",
		name: "Wizard Hat",
		slot: "hat",
		rarity: "cool"
	},
	{
		id: "chefs-hat",
		name: "Chef's Hat",
		slot: "hat",
		rarity: "common"
	},
	{
		id: "astronaut-helmet",
		name: "Astronaut Helmet",
		slot: "hat",
		rarity: "legendary"
	},
	{
		id: "top-hat",
		name: "Top Hat",
		slot: "hat",
		rarity: "cool"
	},
	{
		id: "miner-lamp",
		name: "Miner Lamp",
		slot: "hat",
		rarity: "cool",
		earnedBy: "diamond_grips"
	}
];
//#endregion
//#region shared/diamond/workshop.ts
/**
* The Claw Workshop's rules (docs/DIAMOND-PLAN.md, section 3.5): buying, wearing one upgrade per slot, and the special
* of the week. Upgrades are looks only, so nothing here is part of a level's replay.
*/
var itemOf = (id) => WORKSHOP_ITEMS.find((it) => it.id === id);
/** Upgrades that can be bought (not the earned ones). */
var BUYABLE = WORKSHOP_ITEMS.filter((it) => !it.earnedBy);
var dayNumber = (date) => {
	const [y, m, d] = date.split("-").map(Number);
	return Date.UTC(y, m - 1, d) / 864e5;
};
/** The week number of a New Zealand date: weeks start on Monday and count from WEEK_ZERO. */
var weekNumber = (date) => Math.floor((dayNumber(date) - dayNumber(WEEK_ZERO)) / 7);
/** This week's special, chosen from the week number so the server and every browser agree. Never the same two weeks running. */
function weeklySpecial(week) {
	const n = BUYABLE.length;
	let stride = 17;
	while (gcd(stride, n) !== 1) stride++;
	return BUYABLE[(week * stride % n + n) % n];
}
function gcd(a, b) {
	return b === 0 ? a : gcd(b, a % b);
}
/** What an upgrade costs this week (the special is cheaper, rounded to 5). */
function priceOf(item, week) {
	const full = RARITY_PRICE[item.rarity];
	return weeklySpecial(week).id === item.id ? Math.round(full * SPECIAL_SHARE / 5) * 5 : full;
}
/** Can this pupil buy this upgrade now? */
function canBuy(p, id, now) {
	const item = itemOf(id);
	if (!item) return {
		ok: false,
		reason: "unknown"
	};
	if (item.earnedBy) return {
		ok: false,
		reason: "earned"
	};
	if (p.owned.includes(id)) return {
		ok: false,
		reason: "owned"
	};
	const price = priceOf(item, weekNumber(nzDate(now)));
	if (p.coins < price) return {
		ok: false,
		reason: "coins",
		price
	};
	return {
		ok: true,
		price
	};
}
//#endregion
//#region shared/diamond/nextStep.ts
/**
* The next-step line (docs/DIAMOND-PLAN.md, section 8): one short sentence with real names and numbers, and the button
* it means, worked out fresh from the pupil's progress. Words a 9-year-old reads easily. Never about the maths itself.
*/
function passLine(level) {
	const spec = levelSpec(level);
	return level === LAST_LEVEL ? `Level ${level}: catch the Heart Diamond in ${spec.seconds} seconds` : `Pass level ${level}: bank ${spec.target} gem coins in ${spec.seconds} seconds`;
}
/** The first gem kind on a passed level that isn't in the Gem Book yet, and the level it's new on. */
function missingGem(p) {
	for (let i = 0; i < Math.min(p.deepest, GEMS.length); i++) if (!p.gemBook[GEMS[i].id]) return {
		name: GEMS[i].name,
		level: i + 1
	};
	return null;
}
function nextStep(p, now, unlimited = false, double = false) {
	const open = levelsOpen(p, now, unlimited, double);
	if (open.next !== null && open.nextOpen) {
		if (open.next === 1 && p.lifetime.plays === 0) return {
			text: `Press Play to start! ${passLine(1)}.`,
			button: "play",
			level: 1
		};
		return {
			text: `${passLine(open.next)}.`,
			button: "play",
			level: open.next
		};
	}
	const first = open.next !== null ? `Level ${open.next} opens tomorrow. ` : "";
	const caves = cavernsOpen(p, now, unlimited, double);
	if (caves.next !== null && caves.nextOpen) {
		const spec = levelSpec(caves.next);
		return {
			text: `${caves.next === LAST_LEVEL + 1 ? "The Monster Dig is open! " : ""}Cavern ${caves.next - LAST_LEVEL}, ${spec.place}: ${goalWords(spec.cavern.goal).toLowerCase()} in ${spec.seconds} seconds.`,
			button: "play",
			level: caves.next
		};
	}
	const beds = bedsOpen(p, now, unlimited, double);
	if (beds.next !== null && beds.nextOpen) {
		const spec = levelSpec(beds.next);
		return {
			text: `${beds.next === FIRST_BED ? "The Fossil Dig is open! " : ""}Bed ${beds.next - FIRST_BED + 1}, ${spec.place}: ${bedGoalWords(spec.bed.goal).toLowerCase()} in ${spec.seconds} seconds.`,
			button: "play",
			level: beds.next
		};
	}
	const rocks = asteroidsOpen(p, now, unlimited, double);
	if (rocks.next !== null && rocks.nextOpen) {
		const spec = levelSpec(rocks.next);
		return {
			text: `${rocks.next === FIRST_ASTEROID ? "The Asteroid Mine is open! Low gravity: things reel up faster, but watch out, they move! " : ""}Asteroid ${rocks.next - FIRST_ASTEROID + 1}, ${spec.place}: ${spaceGoalWords(spec.asteroid.goal).toLowerCase()} in ${spec.seconds} seconds.`,
			button: "play",
			level: rocks.next
		};
	}
	const waking = bossesOpen(p).find((id) => !p.lifetime.bosses?.[id]?.wins);
	if (waking) {
		const b = bossSpec(waking);
		const where = b.after >= FIRST_ASTEROID ? "Asteroid Mine" : b.after >= FIRST_BED ? "Fossil Dig" : b.after > LAST_LEVEL ? "Monster Dig" : "Levels";
		return {
			text: `${first}${b.name} is awake at the bottom of the ${where}! Hit a glowing weak spot ${b.health} times to win the Boss Chest.`,
			button: "play",
			level: bossLevel(waking)
		};
	}
	if (eggsWaiting(p) > 0) return {
		text: `${first}A Pet Egg is waiting for you! Open Pet to hatch it.`,
		button: "pet"
	};
	const pet = activePet(p);
	if (pet && treatOpen(p, nzDate(now))) return {
		text: `${first}Treat Time! Feed your ${petOf(pet.kind).name} 5 treats to help it grow.`,
		button: "pet"
	};
	const bones = waitingBones(p.lifetime.fossils ?? {}).length;
	if (bones > 0) return {
		text: `You have ${bones} ${bones === 1 ? "bone" : "bones"} to fit in the Fossil Museum.`,
		button: "museum"
	};
	if (caves.replays.length && open.next === null) {
		const kinds = bookKinds(p.lifetime.monsters ?? {});
		if (kinds < DIG_PAGES) {
			const deepest = caves.replays[caves.replays.length - 1];
			return {
				text: `${caves.next !== null ? `Cavern ${caves.next - LAST_LEVEL} opens tomorrow. ` : ""}Your Monster Book has ${kinds} of ${DIG_PAGES}. Replay cavern ${deepest - LAST_LEVEL} to hunt for more!`,
				button: "replay",
				level: deepest
			};
		}
	}
	const gap = missingGem(p);
	if (gap) return {
		text: `${first}Replay level ${gap.level} to find the ${gap.name} you're missing.`,
		button: "replay",
		level: gap.level
	};
	const week = weekNumber(nzDate(now));
	const special = weeklySpecial(week);
	if (!p.owned.includes(special.id) && p.coins >= priceOf(special, week)) return {
		text: `You have ${p.coins} coins, and ${special.name} is on special this week!`,
		button: "workshop"
	};
	const cheapest = BUYABLE.filter((it) => !p.owned.includes(it.id)).sort((a, b) => priceOf(a, week) - priceOf(b, week))[0];
	if (cheapest && p.coins >= priceOf(cheapest, week)) return {
		text: `You have ${p.coins} coins: enough for ${cheapest.name} in the Shop.`,
		button: "workshop"
	};
	const starless = p.stars.findIndex((s, i) => i < p.deepest && s < 3);
	if (starless >= 0) {
		const has = p.stars[starless];
		const tip = has < 2 ? "pass it with 15 seconds to spare" : "catch every kind of gem and pass with 15 seconds to spare";
		return {
			text: `${first}Replay level ${starless + 1} for star ${has + 1}: ${tip}.`,
			button: "replay",
			level: starless + 1
		};
	}
	if (cheapest) return {
		text: `${first}Replay a level for coins: you need ${priceOf(cheapest, week) - p.coins} more for ${cheapest.name}.`,
		button: "replay",
		level: p.deepest
	};
	return {
		text: `${first}You have every upgrade! Replay any level to dig for more gems.`,
		button: "replay",
		level: p.deepest
	};
}
//#endregion
//#region src/games/diamond/levelNames.ts
/** What a level is called on screen: "Level 3", "Cavern 4" (levels 11 to 20), "Bed 5" (21 to 30), "Asteroid 2" (31 to 40), or a boss's name (fights 101 to 104). */
var levelName = (n) => isBoss(n) ? levelSpec(n).boss.name : isAsteroid(n) ? `Asteroid ${n - LAST_BED}` : isBed(n) ? `Bed ${n - LAST_CAVERN}` : isCavern(n) ? `Cavern ${n - LAST_LEVEL}` : `Level ${n}`;
/** The number shown on a level's stone: its own count within its dig. */
var levelNumber = (n) => isAsteroid(n) ? n - LAST_BED : isBed(n) ? n - LAST_CAVERN : isCavern(n) ? n - LAST_LEVEL : n;
/** What the Play button says: "Play level 3", or "Fight Grumble!" for a boss. */
var playWords = (n) => isBoss(n) ? `Fight ${levelName(n)}!` : `Play ${levelName(n).toLowerCase()}`;
//#endregion
//#region src/games/diamond/art/paint/book/amethyst.webp?url
var amethyst_default$1 = new URL("amethyst-qLwYKiKc.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/dragonEye.webp?url
var dragonEye_default$1 = new URL("dragonEye-C3xMxxbn.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/emerald.webp?url
var emerald_default$1 = new URL("emerald-B7qdf3gA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/fireOpal.webp?url
var fireOpal_default$1 = new URL("fireOpal-BUspZjgF.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/frostCrystal.webp?url
var frostCrystal_default$1 = new URL("frostCrystal-CnjFnBtO.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/galaxyGem.webp?url
var galaxyGem_default$1 = new URL("galaxyGem-BWBV6QuJ.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/heartDiamond.webp?url
var heartDiamond_default$1 = new URL("heartDiamond-DgyzE1ya.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/jade.webp?url
var jade_default$1 = new URL("jade-C970xzgt.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/moonstone.webp?url
var moonstone_default$1 = new URL("moonstone-BtG2Vv2p.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/phoenixGem.webp?url
var phoenixGem_default$1 = new URL("phoenixGem-Ctppmyr0.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/quartz.webp?url
var quartz_default$1 = new URL("quartz-DTrLOiZF.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/rainbowOpal.webp?url
var rainbowOpal_default$1 = new URL("rainbowOpal-CBQR8qlA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/ruby.webp?url
var ruby_default$1 = new URL("ruby-CtnPlWkg.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/sapphire.webp?url
var sapphire_default$1 = new URL("sapphire-C5QJC7Bg.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/starSapphire.webp?url
var starSapphire_default$1 = new URL("starSapphire-BTXgSSIu.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/sunstone.webp?url
var sunstone_default$1 = new URL("sunstone-CnRRmUvM.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/book/topaz.webp?url
var topaz_default$1 = new URL("topaz-DgjpVAse.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/boosts/extraTime.webp?url
var extraTime_default = new URL("extraTime-BBJXhN5P.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/boosts/luckyCharm.webp?url
var luckyCharm_default = new URL("luckyCharm-uuMO5dXB.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/boosts/rockBlaster.webp?url
var rockBlaster_default = new URL("rockBlaster-BOvV0wl1.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/boosts/strongWinch.webp?url
var strongWinch_default = new URL("strongWinch-CbpLaJNt.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/bosses/bonejaw-dizzy.webp?url
var bonejaw_dizzy_default = new URL("bonejaw-dizzy-Cq0YghhA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/bosses/bonejaw.webp?url
var bonejaw_default = new URL("bonejaw-7Nas4McV.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/bosses/grumble-dizzy.webp?url
var grumble_dizzy_default = new URL("grumble-dizzy-Bb_kXASo.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/bosses/grumble.webp?url
var grumble_default = new URL("grumble-JRzPR7MB.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/bosses/hall-800.webp?url
var hall_800_default = new URL("hall-800-C3RcN4kA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/bosses/hall.webp?url
var hall_default = new URL("hall-B7JhFtcL.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/bosses/moleKing-dizzy.webp?url
var moleKing_dizzy_default = new URL("moleKing-dizzy-CLA1hSNH.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/bosses/moleKing.webp?url
var moleKing_default = new URL("moleKing-5OAsdiUc.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/bosses/weak-spot.webp?url
var weak_spot_default = new URL("weak-spot-zo7eKTWT.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/bosses/wriggla-dizzy.webp?url
var wriggla_dizzy_default = new URL("wriggla-dizzy-C_nt4s5h.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/bosses/wriggla.webp?url
var wriggla_default = new URL("wriggla-CngV4rSU.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/field/claw.webp?url
var claw_default = new URL("claw-g9Es7-dE.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/field/crab.webp?url
var crab_default = new URL("crab-Cy03IVEL.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/field/rock-big.webp?url
var rock_big_default = new URL("rock-big-r4Sd4IVh.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/field/rock-medium.webp?url
var rock_medium_default = new URL("rock-medium-CVVvFzQE.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/field/rock-small.webp?url
var rock_small_default = new URL("rock-small-Bg1dtB1F.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/field/sack.webp?url
var sack_default = new URL("sack-BAfXm1Jt.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/field/stall.webp?url
var stall_default = new URL("stall-DavztYuR.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/field/winch.webp?url
var winch_default = new URL("winch-O7OEug3p.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/amberMosquito.webp?url
var amberMosquito_default = new URL("amberMosquito-ldDzlHJY.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/ammonite.webp?url
var ammonite_default = new URL("ammonite-Dq1_AuUy.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/bone.webp?url
var bone_default = new URL("bone-YY_DIyZ4.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/brachiosaurus.webp?url
var brachiosaurus_default = new URL("brachiosaurus-CUCeepwO.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/crystalFern.webp?url
var crystalFern_default = new URL("crystalFern-BkCDsz4s.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/footprint.webp?url
var footprint_default = new URL("footprint-DLKoqQJf.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/haast.webp?url
var haast_default = new URL("haast-kFmc_VNN.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/kumimanu.webp?url
var kumimanu_default = new URL("kumimanu-CQVJy6WW.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/lilyWhite.webp?url
var lilyWhite_default = new URL("lilyWhite-BWwv64z-.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/mammoth.webp?url
var mammoth_default = new URL("mammoth-7gY8Vm-l.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/megalodon.webp?url
var megalodon_default = new URL("megalodon-Bten9rpG.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/moa.webp?url
var moa_default = new URL("moa-D7q_uWo1.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/moaEgg.webp?url
var moaEgg_default = new URL("moaEgg-OlehBHR0.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/mosasaur.webp?url
var mosasaur_default = new URL("mosasaur--yJdt1ED.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/plesiosaur.webp?url
var plesiosaur_default = new URL("plesiosaur-6DDNpQ1A.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/pteroSkull.webp?url
var pteroSkull_default = new URL("pteroSkull-BUX4MZId.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/raptorClaw.webp?url
var raptorClaw_default = new URL("raptorClaw-BatKtyvi.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/sabretooth.webp?url
var sabretooth_default = new URL("sabretooth-P0jXtymP.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/stegosaurus.webp?url
var stegosaurus_default = new URL("stegosaurus-xhIGVLlF.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/tooth.webp?url
var tooth_default = new URL("tooth-WFU0NOGo.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/trex.webp?url
var trex_default = new URL("trex-DlYXiFdf.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/triceratops.webp?url
var triceratops_default = new URL("triceratops-CLooHrEn.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/fossils/trilobite.webp?url
var trilobite_default = new URL("trilobite-DnT0T-_l.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/amethyst.webp?url
var amethyst_default = new URL("amethyst-BCWm77sL.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/dragonEye.webp?url
var dragonEye_default = new URL("dragonEye-bpSiDVMS.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/emerald.webp?url
var emerald_default = new URL("emerald-DH66-qRS.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/fireOpal.webp?url
var fireOpal_default = new URL("fireOpal-DCFn11mC.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/frostCrystal.webp?url
var frostCrystal_default = new URL("frostCrystal-fAlvYfyr.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/galaxyGem.webp?url
var galaxyGem_default = new URL("galaxyGem-BMnCw9oG.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/heartDiamond.webp?url
var heartDiamond_default = new URL("heartDiamond-DnEwsAAt.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/jade.webp?url
var jade_default = new URL("jade-BStFH04e.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/moonstone.webp?url
var moonstone_default = new URL("moonstone-CPaNNVGM.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/phoenixGem.webp?url
var phoenixGem_default = new URL("phoenixGem-C4r526lA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/quartz.webp?url
var quartz_default = new URL("quartz-BLGer2WL.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/rainbowOpal.webp?url
var rainbowOpal_default = new URL("rainbowOpal-vOSC3Lgx.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/ruby.webp?url
var ruby_default = new URL("ruby-BLb6bn1b.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/sapphire.webp?url
var sapphire_default = new URL("sapphire-BNM8MNV5.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/starSapphire.webp?url
var starSapphire_default = new URL("starSapphire-C02jfa-c.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/sunstone.webp?url
var sunstone_default = new URL("sunstone-CGwnxONf.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/gems/topaz.webp?url
var topaz_default = new URL("topaz-DWA5I7Gd.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/hats/astronaut-helmet.webp?url
var astronaut_helmet_default = new URL("astronaut-helmet-CV0OdOUu.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/hats/chefs-hat.webp?url
var chefs_hat_default = new URL("chefs-hat-D7u0P_y_.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/hats/crown.webp?url
var crown_default = new URL("crown-DVS00F6s.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/hats/miner-lamp.webp?url
var miner_lamp_default = new URL("miner-lamp-BjYgAlk4.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/hats/pirate-hat.webp?url
var pirate_hat_default = new URL("pirate-hat-BPekph2b.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/hats/top-hat.webp?url
var top_hat_default = new URL("top-hat-Chjkg0NY.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/hats/wizard-hat.webp?url
var wizard_hat_default = new URL("wizard-hat-D2lDba2k.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/bone-talon.webp?url
var bone_talon_default = new URL("bone-talon-BQF-AAxW.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/crab-pincer.webp?url
var crab_pincer_default = new URL("crab-pincer-C5H7RBuW.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/diamond-claw.webp?url
var diamond_claw_default = new URL("diamond-claw-COWHZeHd.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/dino-jaw.webp?url
var dino_jaw_default = new URL("dino-jaw-loIAtiLs.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/dragon-talon.webp?url
var dragon_talon_default = new URL("dragon-talon-BKTq6acz.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/fractopus-claw.webp?url
var fractopus_claw_default = new URL("fractopus-claw-CZEwMfD6.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/giant-fork.webp?url
var giant_fork_default = new URL("giant-fork-BQbUFrBI.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/giant-magnet.webp?url
var giant_magnet_default = new URL("giant-magnet-CftmvVcH.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/golden-claw.webp?url
var golden_claw_default = new URL("golden-claw-j11Smyzc.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/grabby-glove.webp?url
var grabby_glove_default = new URL("grabby-glove-B1BKZUr7.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/ice-crystal-claw.webp?url
var ice_crystal_claw_default = new URL("ice-crystal-claw-DSdSli_5.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/meteor-grabber.webp?url
var meteor_grabber_default = new URL("meteor-grabber-BMOZ-gNE.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/mole-paw.webp?url
var mole_paw_default = new URL("mole-paw-Biz7DFJc.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/octopus-arm.webp?url
var octopus_arm_default = new URL("octopus-arm-F7Qq6eb8.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/robot-hand.webp?url
var robot_hand_default = new URL("robot-hand-cnlUCUuL.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/rocket-claw.webp?url
var rocket_claw_default = new URL("rocket-claw-DukJHxO9.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/rubber-chicken.webp?url
var rubber_chicken_default = new URL("rubber-chicken-DvFbH0Ti.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/heads/worm-hook.webp?url
var worm_hook_default = new URL("worm-hook-28Wi8MxJ.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/bubbles.webp?url
var bubbles_default = new URL("bubbles-4-LpCiaC.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/comet-trail.webp?url
var comet_trail_default = new URL("comet-trail-DnlXNox0.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/confetti.webp?url
var confetti_default = new URL("confetti-DzckeWAh.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/disco-ball.webp?url
var disco_ball_default = new URL("disco-ball-B-bPc-56.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/fireworks.webp?url
var fireworks_default = new URL("fireworks-g8QK9TLA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/flames.webp?url
var flames_default = new URL("flames-Cp50aNI7.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/gem-rain-deluxe.webp?url
var gem_rain_deluxe_default = new URL("gem-rain-deluxe-TKnL5tlI.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/gem-rain.webp?url
var gem_rain_default = new URL("gem-rain-DRH837pI.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/happy-dance.webp?url
var happy_dance_default = new URL("happy-dance-BeYkztLi.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/infinity-sparks.webp?url
var infinity_sparks_default = new URL("infinity-sparks-CSHUcAPh.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/music-notes.webp?url
var music_notes_default = new URL("music-notes-2p3qRNVm.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/sparkles.webp?url
var sparkles_default = new URL("sparkles-CySJRhXy.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/icons/trumpet-fanfare.webp?url
var trumpet_fanfare_default = new URL("trumpet-fanfare-BP8kczmQ.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/amber-fossil-locket.webp?url
var amber_fossil_locket_default = new URL("amber-fossil-locket-BWS-E_m0.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/amethyst-earrings.webp?url
var amethyst_earrings_default = new URL("amethyst-earrings-BiG_afWW.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/bench-800.webp?url
var bench_800_default = new URL("bench-800-C8zCqRc-.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/bench.webp?url
var bench_default = new URL("bench-BjMLnUuq.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/case-800.webp?url
var case_800_default = new URL("case-800-OkhZkend.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/case.webp?url
var case_default = new URL("case-CZXZrqC-.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/emerald-pendant.webp?url
var emerald_pendant_default = new URL("emerald-pendant-BgeYL5zQ.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/fire-opal-hairpin.webp?url
var fire_opal_hairpin_default = new URL("fire-opal-hairpin-kUlA4_9g.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/heart-diamond-crown.webp?url
var heart_diamond_crown_default = new URL("heart-diamond-crown-CjT30qTZ.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/jade-bangle.webp?url
var jade_bangle_default = new URL("jade-bangle-3JVfgBX4.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/meteorite-cufflinks.webp?url
var meteorite_cufflinks_default = new URL("meteorite-cufflinks-80Pn8PAn.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/monster-charm.webp?url
var monster_charm_default = new URL("monster-charm-CAV09DGp.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/pounamu-toki.webp?url
var pounamu_toki_default = new URL("pounamu-toki-HMEugzv2.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/quartz-ring.webp?url
var quartz_ring_default = new URL("quartz-ring-D9hYeGfG.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/rainbow-necklace.webp?url
var rainbow_necklace_default = new URL("rainbow-necklace-B9FYHq69.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/rare-gem-tiara.webp?url
var rare_gem_tiara_default = new URL("rare-gem-tiara-BSlNYJn9.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/ruby-ring.webp?url
var ruby_ring_default = new URL("ruby-ring-DXZTXOy1.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/sapphire-bracelet.webp?url
var sapphire_bracelet_default = new URL("sapphire-bracelet-uEmZVME6.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/star-sapphire-medal.webp?url
var star_sapphire_medal_default = new URL("star-sapphire-medal-Dms5k8Ww.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/jewels/topaz-brooch.webp?url
var topaz_brooch_default = new URL("topaz-brooch-xBoY1GvB.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/1-800.webp?url
var _1_800_default = new URL("1-800-BVB51Eol.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/1.webp?url
var _1_default = new URL("1-CG9Vb897.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/10-800.webp?url
var _10_800_default = new URL("10-800-DrVJDxUB.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/10.webp?url
var _10_default = new URL("10-DVDGGEo1.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/101-800.webp?url
var _101_800_default = new URL("101-800-C6fOROSy.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/101.webp?url
var _101_default = new URL("101-BNDEDctA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/102-800.webp?url
var _102_800_default = new URL("102-800-OOA4RIAL.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/102.webp?url
var _102_default = new URL("102-W1KnbFUm.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/103-800.webp?url
var _103_800_default = new URL("103-800-DFz11KCt.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/103.webp?url
var _103_default = new URL("103-BBin32QJ.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/104-800.webp?url
var _104_800_default = new URL("104-800-CUzazEui.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/104.webp?url
var _104_default = new URL("104-DwNGDDv3.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/11-800.webp?url
var _11_800_default = new URL("11-800-BeTWzxQO.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/11.webp?url
var _11_default = new URL("11-D02qgsKn.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/12-800.webp?url
var _12_800_default = new URL("12-800-DtjiVZqb.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/12.webp?url
var _12_default = new URL("12-mhMoL94v.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/13-800.webp?url
var _13_800_default = new URL("13-800-BOUUF3nD.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/13.webp?url
var _13_default = new URL("13-ESkGCtG4.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/14-800.webp?url
var _14_800_default = new URL("14-800-lZ1I15y5.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/14.webp?url
var _14_default = new URL("14-CcUWwuOl.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/15-800.webp?url
var _15_800_default = new URL("15-800-CHprjoaE.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/15.webp?url
var _15_default = new URL("15-BP23rDIb.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/16-800.webp?url
var _16_800_default = new URL("16-800-fzHbTXAc.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/16.webp?url
var _16_default = new URL("16-CtYY6IIe.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/17-800.webp?url
var _17_800_default = new URL("17-800-C-i-cFSP.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/17.webp?url
var _17_default = new URL("17-Cf-BBeLY.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/18-800.webp?url
var _18_800_default = new URL("18-800-Dh2T1EFi.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/18.webp?url
var _18_default = new URL("18-D4giSMRA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/19-800.webp?url
var _19_800_default = new URL("19-800-DtcEi1XI.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/19.webp?url
var _19_default = new URL("19-YAZGrSmQ.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/2-800.webp?url
var _2_800_default = new URL("2-800-z-39osBo.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/2.webp?url
var _2_default = new URL("2-kTTA3F37.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/20-800.webp?url
var _20_800_default = new URL("20-800-BTQGowVP.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/20.webp?url
var _20_default = new URL("20-sPosjRrv.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/21-800.webp?url
var _21_800_default = new URL("21-800-DxrSR5Hr.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/21.webp?url
var _21_default = new URL("21-CsmbPjYx.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/22-800.webp?url
var _22_800_default = new URL("22-800-BUHh72dk.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/22.webp?url
var _22_default = new URL("22-qQ80PG4p.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/23-800.webp?url
var _23_800_default = new URL("23-800-CApUUGkb.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/23.webp?url
var _23_default = new URL("23-CH8ZHDe8.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/24-800.webp?url
var _24_800_default = new URL("24-800-BWcmDlQA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/24.webp?url
var _24_default = new URL("24-C0q0lndq.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/25-800.webp?url
var _25_800_default = new URL("25-800-B-bH8ykB.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/25.webp?url
var _25_default = new URL("25-BgSjkkAP.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/26-800.webp?url
var _26_800_default = new URL("26-800-0gbY6cg3.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/26.webp?url
var _26_default = new URL("26-C-ZfxRTA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/27-800.webp?url
var _27_800_default = new URL("27-800-LW0NwEuG.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/27.webp?url
var _27_default = new URL("27-7yKoUwxz.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/28-800.webp?url
var _28_800_default = new URL("28-800-qp83LO-t.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/28.webp?url
var _28_default = new URL("28-CyV2-uOo.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/29-800.webp?url
var _29_800_default = new URL("29-800-Brgkd-H6.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/29.webp?url
var _29_default = new URL("29-DrdmipR5.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/3-800.webp?url
var _3_800_default = new URL("3-800-BSNU_cd6.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/3.webp?url
var _3_default = new URL("3-CF3VZmRn.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/30-800.webp?url
var _30_800_default = new URL("30-800-CxcdFtaU.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/30.webp?url
var _30_default = new URL("30-cbxxUqzx.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/31-800.webp?url
var _31_800_default = new URL("31-800-C6TjurXB.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/31.webp?url
var _31_default = new URL("31-DriKH_sO.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/32-800.webp?url
var _32_800_default = new URL("32-800-Wj87goJX.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/32.webp?url
var _32_default = new URL("32-BSOFxivQ.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/33-800.webp?url
var _33_800_default = new URL("33-800-BIU2N6wm.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/33.webp?url
var _33_default = new URL("33-CvPRCA_4.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/34-800.webp?url
var _34_800_default = new URL("34-800-BhP5H61C.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/34.webp?url
var _34_default = new URL("34-D-rYo2SV.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/35-800.webp?url
var _35_800_default = new URL("35-800-5SncD4_4.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/35.webp?url
var _35_default = new URL("35-BXLaVhJ0.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/36-800.webp?url
var _36_800_default = new URL("36-800-93Fof3vA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/36.webp?url
var _36_default = new URL("36-Bkm5B8KF.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/37-800.webp?url
var _37_800_default = new URL("37-800-DrJv57_A.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/37.webp?url
var _37_default = new URL("37-Cnys8XbL.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/38-800.webp?url
var _38_800_default = new URL("38-800-JSwc_Ae2.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/38.webp?url
var _38_default = new URL("38-CDlpxN1p.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/39-800.webp?url
var _39_800_default = new URL("39-800-e5tqEi3o.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/39.webp?url
var _39_default = new URL("39-LptYfel-.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/4-800.webp?url
var _4_800_default = new URL("4-800-Dsfh8eiz.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/4.webp?url
var _4_default = new URL("4-DRe3mXmC.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/40-800.webp?url
var _40_800_default = new URL("40-800-QAk92eAl.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/40.webp?url
var _40_default = new URL("40-sSZWZlRX.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/5-800.webp?url
var _5_800_default = new URL("5-800-CC5hjjPU.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/5.webp?url
var _5_default = new URL("5-K1tCR-XL.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/6-800.webp?url
var _6_800_default = new URL("6-800-8TCVklmZ.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/6.webp?url
var _6_default = new URL("6-U8bm-2uD.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/7-800.webp?url
var _7_800_default = new URL("7-800-xAbgXkQB.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/7.webp?url
var _7_default = new URL("7-By-W8tCa.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/8-800.webp?url
var _8_800_default = new URL("8-800-BNiS-tlW.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/8.webp?url
var _8_default = new URL("8-CgW4Qnr3.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/9-800.webp?url
var _9_800_default = new URL("9-800-Q7oqFWgQ.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/levels/9.webp?url
var _9_default = new URL("9-D8d56bbt.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/monsters/cover.webp?url
var cover_default$1 = new URL("cover-86YkJTl3.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/monsters/gate.webp?url
var gate_default = new URL("gate-KfRJOd3e.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/nugget/cheer.webp?url
var cheer_default = new URL("cheer-DXC7ezXu.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/nugget/oops.webp?url
var oops_default = new URL("oops-DRVFP6NS.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/nugget/point.webp?url
var point_default = new URL("point-DUY8JODn.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/nugget/wave.webp?url
var wave_default = new URL("wave-Z6m8UySQ.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/egg.webp?url
var egg_default = new URL("egg-Cmq92dm3.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/kiwi-baby.webp?url
var kiwi_baby_default = new URL("kiwi-baby-BK3QUNNl.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/kiwi-golden.webp?url
var kiwi_golden_default = new URL("kiwi-golden-GhCMGuch.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/kiwi-grown.webp?url
var kiwi_grown_default = new URL("kiwi-grown-CJpDH_Hr.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/nest-800.webp?url
var nest_800_default = new URL("nest-800-DFWNTrRV.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/nest.webp?url
var nest_default = new URL("nest-BdkNyTbb.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/penguin-baby.webp?url
var penguin_baby_default = new URL("penguin-baby-B7DgqpyO.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/penguin-golden.webp?url
var penguin_golden_default = new URL("penguin-golden-CHzkhBaL.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/penguin-grown.webp?url
var penguin_grown_default = new URL("penguin-grown-Bkdz4u2q.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/tuatara-baby.webp?url
var tuatara_baby_default = new URL("tuatara-baby-DVLI0ALN.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/tuatara-golden.webp?url
var tuatara_golden_default = new URL("tuatara-golden-CdEpjd2f.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/tuatara-grown.webp?url
var tuatara_grown_default = new URL("tuatara-grown-Cs5ThvyS.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/weta-baby.webp?url
var weta_baby_default = new URL("weta-baby-hPx3UEVL.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/weta-golden.webp?url
var weta_golden_default = new URL("weta-golden-DIh_Sh9K.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/pets/weta-grown.webp?url
var weta_grown_default = new URL("weta-grown-Mifou6wr.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/rare/cover.webp?url
var cover_default = new URL("cover-Cy0LXVXC.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/rare/vault-800.webp?url
var vault_800_default = new URL("vault-800-CGcPxDN5.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/rare/vault.webp?url
var vault_default = new URL("vault-CcoCM0hA.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/ropes/bike-chain.webp?url
var bike_chain_default = "data:image/webp;base64,UklGRoIOAABXRUJQVlA4WAoAAAAQAAAACwAA/wAAQUxQSG0HAAAJ8L9t2yFJ2raPaTuOMxKFnppp2xrbtm3btm3btueyehl7use22kZVFzIizv2HiCsiJiDJrz65VSbrGDvbFFsF0NSLdMC+7bMVwRJL/tI2a6C7Zb6n9l1//qgHpyLn2LaVFk+c0zRI5gxbtbklH3xQYpCz9ueJIUr7f7LIZWW/6/U8UvT4zfo7zAsCZF0dk+t9ZJR//nIiSrtn2UlfdSKIfDUrzHq6E8C4PcochLwxBejKKWbClLRgQFIjb92hKoCKoY16dxhYbmux/LGf95aB2J8hU90FOEPt1ylrqYfiYpt79PI0CcS0OHA9sjcWIGP95jX/TH+a3juaa/ym43rlYw8yh6hNF/WnSqklf+2qq4wlUy+izNP/JLc8nEmQ2/+mYN9nRvEBQ9UEIPCzoH0pIBSBpJVizIC8USbEwtkS4IZZo8UKRW1V/2R+hkKbZace9PGKtWCRdTTq5k/Xf+rJTMbp9S27V508+SQ3j+N3HtDVNPE6OUhrNfrGgb3NAKv8vREkAOObH26xzAB59xvhwkfmESHy2q8WJ7UDGHeCJSkgT39E6qY0bQAeSxCGuSKQNcC9xxLAHYttw+Z+thRySNe8kj8WNUyt/azlaasMXn45xXCK9hg/VbcsjDgHjV7+l1E9Zy5vZrF5q/rYtoGDZCCNeJWIDMDmTPokRAMITMkO/l0AOV9MSb67djECuC3FOzMA12cQG90IWbYEkaeUCsOT/wf0lKQNsKQVB3JhaiSN+YLESYddUv92VjQ1jbLkqVValh8UlLOHdthkate5f0iBgwauNr33V+usHt1i/52X7de8+p4KII3+sBrrNaP0P3+EnKLbJ+3HtXsh2h+vJf+9aAkCccFCfNFihIKmmGIjUsxyQU9e1gOozB1IvMQCRr2lxKuAuQpkYN3N5oAFpI3T+V/NM5lbft5J7X1W7k3uW2v0pT8PeO5Fj84prbskg/54arNoHsft2C+r1K/rhyFtuLCejBgvB6zvPzJT1Sj+9sOdHim6/h3OeS0IyO3V9yx7udMExs1gPSkgT78F1SsUswiI0koNaKQlEtCrWoLAsgQDFDEt8bxdpmRZsv7Hx58nZ8gT44n1NGHLCmJP7bntp+Hxr5Fz4uCtewZ39FkxmsW23S3p3bK9OUhrvheSJFCavfKnR0rt9/ZjuxAgX/xc8t9bcwS53fcrPnOhCYXGA0ZUBLDORYKeCgZEAXKKwYGKSqwQHAFJAp4EHEgbEJtaOmZ0QVMvsk3P+256Mxaro1n2ibahvTqaJE5i1+GNtkmzwdl+/PgYdNiamMX69p2GxQhIQ18zw51i48O/eKRo9rkd/2NaiD7nzTD70UVEEDfMlc1bAig0XjDUaFDs7BQ0Ykm9CciTEgmjUiuJOVjVJSAkoCyxAFSaULJL7ZO/d1sM/ckv233uGtvWiGzDuud2L//s2xadA2o7k3TZenLX2M3aslDfv5dBZI2pdfdIaZ+Xul1eonm/Xmai6PZBuP6ZXEBur71r9tp8i2C6IkcCkHd9D1DFAKsUAsUQgDQrkQCjNI9gTc0YUK1iqjU1ugQ46bAT58xYmFpMhlvyzJA4MqsSOVx7bDSv93lfSoE9x6y4YMi0TXaSWWzeqrU1GbpVdJCW/7oaq1Wn6C/+FiKl9n3HEUsQIF/6v+TNF72Q2+O/4HNAKHTdYsSqDLCueYKKKHXAXCXFbkrTDMhzK9QqQMgREBLwPJgDlQoWQ/h9Riaqy5Bue8J3+SAs9xVY9pF0ZHI3BkdywODKnAuWR842a0zoapl18pZuloctrZavu150gCGvupADqOPfHya5AZj9kB30q0cg+qz/VH55wgrShfPkAQOFpX8xYkJpXhGkqEAGdCsISKpAQmmlBkSV5BmgtKS0JzEDPCA2SqcuACV1yy/c7evW3lgMm2ncRTPXbLyWYVzaZ496U/tzIwyPg7cZrbZ037EO0pozLfYZKANsxN8xyQA07dO7XQbgNslPf70hQW4fv+bppE4D0OUNrLkOKHR8AGqmNI1Aj0o8AKmVIMCqJSrUshiBGMHa5QFopKAx9tXkHmhrITv/4Ld7rVaxvHknJl6ycOPuj1xwbNi73rr0gQGRoLXXG6Paov3HY0Rbfz42Zg05oGH/MlkwAFvwxqSQU/Ts3xzxY4hAbv+cEqY/32UCz68Ci0sMZPlsUGilGA2o11WSAR5KQgL05FYwB4glSRVIYhTQ6AZLE3fKNdy+/TVCpUZ29AGTm4eb5WEHhlz/x6rtn5rgoOSg5ar5m4MjQWttNDS2pvsPNSPaWlO9vlxfGUDvd1VBRnHeB//z3ACcDzl2ahCQ25TJ4c8XUhNYvCiT1XsAeeNLTFmktAqI0qwHqDSVeAC60zIHc2IhqYKWNLsBUai6fvv3CwSVxPKrNv66V28st+210Zkz1pv/lsk4Z5kdfMTCJ0ZEXEO2HCRvumqkGVGrzrLYVJcBVns2c8kA49cvb/JogDx/J1w4KUQg8uKPFj/sdoHrloh5OyBTB1Leg4C0E0gSisoxFDAgz4FqjWJIAABWUDgg7gYAABAeAJ0BKgwAAAE+XSaPRSOiIRj6rtg4BcSxgF8BaFg/1C+zgfbcPch70BvN1m+bqvv3hT4AvU2YDjPtF+l37DhB94WoF6q33/MPCD+1d9NqBd3/NG8XDwYfr3959gD+cf1H/nf3r8jvkV/3vK/9Nf+L/M/AJ/KP6j/zv7t2oPRr/TAI4Zj7pt0vD/pfmUugFto101A/XVBIYuS+UnOeFYoCo6Ym4xFU+IQ7YuKe40aQL7OwGl6qzMmPoGwJ3Wg68NwvMdSB4uHGtXDV12vTbmy4r/u078S3rn4cXyI/DYJBQp5hAlup4mmpOfqSmi/xd0IPNFIvPgRsAAD+54Xxdd1WEvWYj9FH2RQEHDL/DRGLJqSIrUzeaPFJ68+rgr6zajcYDlM5ZGCuq06AT28HPsjjmKdAskN4rsKCxdbgxNz4eGB71jxrAg9/cT/3t3tXxY9DhcIwcrO4GP82GAQIyOMY7PjV9+FpJRxzRojsqEQkjkvtP+zofxTwTH1roUNMMkxycRVsF3j8m/TkFK0NiFpJA+er9yIS1QBmq5RvkjPf303P2EFe1QqDspK21mbRsfSJ3Il2IULphOSJYxrn7t6jRHHNCAJDX9EzhH3yQCFjFMbDirft9/gP0qIxMNUI/+CNaiNfPoOdxsafjqTjcEok7iRvPtrDCKG89oTGPD5sT8Sf9ucvwhnV+5zG0T5EwZ1AheCPb50h8P8JmkB/Zf2iYxnFUHFoVDmysA5JATM7Jep0AYXiKGJHTxEE08tPL8b900ejRDsjFn9gdfmNxTnI0Un9/DOgCKqrUvMsQqBKe+U0mdUat8hoBMZ+WRPM3FoC9nLtLodmeIpe6zaUaasFiSWLoJ75ydf23MB9IqI30SHcDYAevJcAXDj/AgwIiw//D840wwHR2dYRysbiz8iI0mtn8Bj0spG8GDLktfzl0fgzdRHGl1F7OYUTU108sX3+v4w/BZWrVSy7CsZaBLDGEOJFmVkRgPBUDsqncRfmuRsbEkTkRqu/pppmQOnOi/VAL1vnbXvXEe8qmjhZt4iNmxeDheUqUlnzvsfW61Vkq1i31GYMvXGjEvJnT5qjJeWiL8hgcCsP5aaY1f3afOGKYFO0H2f10JsUIxA3SKBSLUOSbOIISHP8OSoq5lPYpG4zYf6kyH9NhYt/iehJfq1d7FyBDkah/0bRQHMzR47OccYMMRpBflyQBULunC1F32oXpW3OXG5NE88f3iYB8FY4rONAk1lkrQ3vtWYWSdcc/F3RtqFhlY0evJ6D2OYTMaizk9vgna+ineQf6am/McM+fBGYt+z0NSRJ83I3pfoqOiA7xGWsog3j1Q5kp5fLsfm4U9wBteWXZ4vl2NvEDLnu6uMqHUXmydW7mKN/E583JSVugsgLif3nwrPGVhBCKAMH0tGmNeP9xD0Lffu+oRsNhkGUKCNSzOQ1tFosFYUkPbAbf/5NHSpnEt2bL2XgtuiC5GzVjHhKkeNiw4iDDocl3BefMgKffj6/PypNE+WvudwTuImAjeu/Gh8If0LN9Hh9rZwj8PEJEfh5UDJE7DnG0dEnhycuJXnX/EMSzV9F8mZm8MQDKrm38nlVc0ZZAGS1TGMx5DhK6Id3FinfnGk8AbNYojqWmNb9zgU86ZhbNEvj9LTdnXQz/6c/wAAyMUSvZZOOM7LL8P2UvMtcXpFle8sGxYJwX0ju0HrCcwP/1bcwni86bWLPlwbHYfboy728Z1J5uJR3c3ck/HUEKVP1/S76VozXned/395gj/XBn0LbsF1d1mk2H+ULD+TUrmH3CzUQhY/fbNDjZOpq23XHsqgmi9ojKctzP4yLcc3VcAXV62UdTuA0gl2XXSWWp/f1HpeaR3M/CPaiLfAeHnd97ebgaOl05xOFFvu35A8tnmBXIqUlQmT1Sg9S9L1Iqg1YwqX21PAJR1tbLDijPzGmIhPLxQXUCROG8IPnm2O2duna0/cHErR/MzwcwbHCBTgZNvT+Z5nLV0F23YW5aJQn8lZvlmcBE2pbfP/gsM/xir+88+bX75xn6CawuUbsjywM9n4DCS5Zkscfc/jM7KXRGP+eq50QSNtmdxYKfX84y8Esw7m8ZfdMPYWebzxsA20tUzOeqaz9S9akOjIpCvX/CUyFitUAH29Opcy2wq+AZ1rqIGFNt/Z5FkrSWV0z/sunIrApIokwPsqhyRLTk59stOQ4tmOIy/sTR8BU2HOQxZ60+D0fIQmVD9elvJLt3JPQ/ZVF98cjju7GYknM8jtbvwmgWWZ4Ekm1KSdoa0nTCV/gliiplVPqeT53hC6y9kUbA/6ExXfdbnhdrYJZOj36gWDTNp6Y9o3FORIasAEUSVDfNIUG3gV/Kh4AAAA=";
//#endregion
//#region src/games/diamond/art/paint/ropes/candy-cane.webp?url
var candy_cane_default = new URL("candy-cane-Bz3PVMde.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/ropes/jungle-vine.webp?url
var jungle_vine_default = new URL("jungle-vine-DmfTtgXa.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/ropes/laser-rope.webp?url
var laser_rope_default = new URL("laser-rope-CwptRLyu.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/ropes/rainbow-rope.webp?url
var rainbow_rope_default = new URL("rainbow-rope-DjdWqZKH.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/ropes/sausage-chain.webp?url
var sausage_chain_default = new URL("sausage-chain-SuM3PNrh.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/ropes/spaghetti.webp?url
var spaghetti_default = new URL("spaghetti-to2sQrIm.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/ropes/squaremander-tail.webp?url
var squaremander_tail_default = new URL("squaremander-tail-DOIF_EpW.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/ropes/star-rope.webp?url
var star_rope_default = "data:image/webp;base64,UklGRtoKAABXRUJQVlA4WAoAAAAQAAAABQAA/wAAQUxQSPIEAAABoHBb2zE339P1PM/7Tm3btm3bVljbtm3bbdB0ENW2m1E8+aZ22EnmvVfXM19EGEjbxkG77ReBPUSuCoikN8GjUP/3WYDB8aBsgVY70j8tKpJjmuZaDEyhxEedfS3u7z9nj/rspicK1hIlV1UD3Lf9agMJj2pXmxWRQuTdLo7oMbCdUjPaY4nL2KP9gE2pf+wjxmRq9FqH9US/K2Gj675fs3aLvv98Onc1afSxJE5p9KcS09P940NZ7U96sFwFHa/K5mDCfhNcVd7fBgfePFGz9936IyNp5mQichTCeaLU6vw63T/pxwomBgAcUXqhcm4xKNkY3l8FlAKxCYsGnkzJIhpZ85Wb3gDn6EfmRL4o+XLl8hxRBoBzi5GrQlj0ig548xCo2MaRem7cJiJKa8bOavQuGyIp9o0/a+MMRA4OsxGcCZtB6FRhDgEA86vG1aZcSdVo4YhUoiiBQ6RlteIh7usT26KAM1i2aTcqOsZjjIqOIyoUALcmDW252eEiGlPzvUYvgDOUTGP5rpTwZg0ZzKEAZ2aj0CmKxShU4F0k0HjIx1/GmcuJKLkxDmqUmJ/dpJe3vFkn5yXoON6ZuODCYuCqqpj1MpOoJ8WLeR3+4/67ah5pmj03zmmU2ZSH0421g1H+R4DMxKpXdJzbZP6weNC+fV+z8tb4NKI5LV4RvQT20l8ayA9kGLq3ZIgNkZlY9EInhNkg+3ofCpRo8PHjvuHHSCPqndugURQQRt+SfdiCPwHFispVAFxYgrmqKNbTckuWa0qOfkt+pzvnLSKNLMVxQCNnCX6LnpzpzeolXfHYUoiicmENUXQC5ksyE3vMsCZro/8SLapr0ei17CuT+vCj6TcHNmOwGmUmVpPQcZgjmaIqZoNH/m9LFBhyOFXLmD+NNC0mD/YTUTMeQM/3D2elHCEe2whTdGAJJigMMSYonMd7pBprBCo1+vDtmN8uclNWL3FOo9cMBvr205cP+2QoUJAjygQwEW1kquDWqx5dBAAFKiY5V/aTtNQ3301NLt9Ev9MmsZVpV0uUYIi9+m/58lKYymEJFTqF2T2yTXrbtd66ZxlEM0aluLUXwFFy0yB+Wrvv1QrZnSGyEXOYomMsJhKCM7tHzhaZsBJjbllze1ImkW+DaE3+gQvkolH8qMvUoh6D3WMz8mrkqqXp+yvSNOF1vwYbXriIJnklu7Un0pSoJw+gJxNaIv8nj16iw2Uvn8IghJJkYgJ4ewOi5/JvKa+mTSeixFLYRvSlAo/UrEH+ov6/VD2MIoTCeJzskVkiZCPWMEAp6vhvcZ/TGVlEXnI/ZuA6Jbu9+Ib0oJoVPRth3G7gKue2II8eQ4CC1RzO0W0Oym2PznfRTQ+BK5Sa5ce8vt+pUYXBegeASIrkKtjHUEkbL90LfLbP67k/OYtoUINX7n93JP9PKk3ga1LCGtaSP0E62gxcJ7jF9H/HIlUTHSt675eb6ZfvmkeDRvqd4sem/oooUZrBFiGXZtPLpf3v+sKBvDU+fTngEyCT6Vn+rpveyt5T3NPYUpe+ckkgUS8dY0xc5cxqlLS2K4DIH2sb2eZ4WibRwMo3PRzPU7prNFvjul6pPPDRID/VB0krnB6OiQagQucfH48OPUtuymyZO1KjKIZb9P2LD/P+eSV3AQabCQwiwcBURbEbmAJE68F7zvnz49n0PaTRr+pWUDggwgUAAPAZAJ0BKgYAAAE+XSSORSOiIRn7Nqg4BcS2AE6ZQjtH2D7W/cEpr9N1hEiP37dm9QHLaeof+i/5n1Hfrr+2nvh+gDeCP636gH67elh+5Hwh/4n/r/tv7Wl3efh5EE5f4nx/otcjR7yfiw5hn9p/53p459/pH2A/5d/U/+twDX7aGlcDqpURrFDWr5xy5PV3yVdpga885UvBMaFFO3R8XpeNFnr5aJ4PQnUiriOHkNchH9zdIoDeeK/rctNSlBgPK/QaotAY6+/G/Tgwi7E826fE+XxaNO/TgAD+/EHETh18ufbxpBdEBDPDE6/nTa+5WFfiJhSZXmDaAd2k8//+bcroEZaUuQg/xjCvGCY3IIEGtn1xDa4Mh6wm+gGRxFKUbzP6uej5UpOkYt0MZkpirhlv14IaC7PoWf4Dh9A3QWIpjoz7P6nvBBZnQKxUSse8PaTfKSXJ8aVUloSmYJtbcZHwQSGL7or4uryZhT5TUxG4+5zsPN4yJFfvsnAOzT8Sjn075PEAu8fqoCj/BYi7Hh6RFMkP2XDrvbZJmsQRG9qAoIaH1dvjMGkoJK6wxnv0EcsAGqm7J7/Guzg1Jvh0bhmF+ZvgqOFI1POmBMvwJICA77Gk35ZrhXKAgOgLWwzS5yHBNEYgtCDX730GrOmGd8LcLjjQZLcLY1ROEZ7fnL5go1E2cq/unKyNLKI0W/eJiVNnnlrQvbe38nDHwPg8KcURRMJ/3S52JNduRK3/Tf446XrDBPB9IFQZrJjhrRekSX4mlrhn/3xEXL9er5u82/skt83tfkI1vHPRm7d0s0pnSNGOth8sgTdOMtlKl2Nm9pbWXb5zo7OKmW+7pgrlrx9b3SPETmfUTraklL9RKyr0iD4W4WcWpOIRg8+cR0UUCOrVeITb75mT/cgTC+hvjhA/QR8SQYfmBjf/kJH9CP7STOCfl8oU10ojTLe0vzVu5LsN7CqWpxiJ9JRfrRxMAP0z/LirWqeKx/m2VW6bJ8jObXYepGfzGThQakHRW+qOzRj54bdisdSkS7sSgZ4xaKDNMrX0lz88aW1Dozk1+77h6eV/2+4XKnu7zRNcy4tSnk8OVUNQN+6Fw1kbnWadVyMbTJaLW+zEwKYoDHxT2YFoGwZfoaQ+aivmgWuohdRbhqz6gEkRdF6D2z/qF/LfTqBrUZuwg2k8c1fbwJeakM3hw66bR+8oS5ezKBtqYeWEUWg/7mkABl6tZ+IqTpUT5o4dfnNYijb40a9LASX03Vuf2sg/bbSH3atFqiSFr0hCvcHZ4v+H2e54s8tL/R56NB3a/KxHLJjnQMjdG0W4NvxhEFdM1iDBenCeEeTjIoWQdLA03HqMkcmmhi70yWo7A77eDW7YzKCRUsZ2s91UOGNXjr84bxj+h6fV8hTYglzSnebJqhkJ1kwoOEd23e0WauAP3qnyBRQsymoY6zOxMXzylQdZunyCl1cBWif2W0O0NSTKnfRt/sEaH8j5SWbyyjI0OA1vOY8+ooPO8rkGP++Yj4J0v/xcHqOGssVdo6bkpa8khg/Y3vQPpZW5sXTmj9nXBpDVmPoK1kPwI4LZ+ghuFdkfYpJ8xfByNoppkoPUd+F61KOJCNshT25OyMbrqpX9k/dJ5xhcXXcXpZlj1fiHzFqoYNXI7Wv5w/E5C+fmCES+tESmn5Dq+4Fo13PqijaXZPZ/q6NnQb3kP8X8fIuelYZ8q4vwlW1L2Y9CQ0ndBwHwOTg5Mn+ovnT00v9GStH6XODcDNDh+0/mF39CQUvRb9/FxehtKrkrY//cYRnpARDrYkgBsSko4wm6pBwf8w8I1ThCvGbeBPYq5xJj1HbLnpePOr/7h3agLAJa7AwcBFUeISXqaerhXhWeinJrTfEbS5wJWfE9v+EG0LdBDof+a80eWby/CD9xhqrLHan/dEuh1lrfNYEjUqRVivNl7TJaJ58flvHwZW52/w3V16KAAAA=";
//#endregion
//#region src/games/diamond/art/paint/space/blackHolePearl.webp?url
var blackHolePearl_default = new URL("blackHolePearl-BDMJp15O.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/cometIce.webp?url
var cometIce_default = new URL("cometIce-khv1_qiX.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/ironMeteorite.webp?url
var ironMeteorite_default = new URL("ironMeteorite-BVBfVPx0.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/marsRock.webp?url
var marsRock_default = new URL("marsRock-CL7NAj96.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/moonGlass.webp?url
var moonGlass_default = new URL("moonGlass-BTMVzYEY.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/nebulaOpal.webp?url
var nebulaOpal_default = new URL("nebulaOpal-Ds_VTZKp.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/pallasite.webp?url
var pallasite_default = new URL("pallasite-BZPdlqND.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/ringShard.webp?url
var ringShard_default = new URL("ringShard-CCRyj7Sz.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/shootingStar.webp?url
var shootingStar_default = new URL("shootingStar-smhnqLAk.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/spaceCrystal.webp?url
var spaceCrystal_default = new URL("spaceCrystal-BOVYClzw.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/starHeart.webp?url
var starHeart_default = new URL("starHeart-DjRFNnMl.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/stardust.webp?url
var stardust_default = new URL("stardust-BujOSwH0.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/space/sunFragment.webp?url
var sunFragment_default = new URL("sunFragment-Ba9SvZFK.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/winches/giant-snail.webp?url
var giant_snail_default = new URL("giant-snail-DW0cAJ6x.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/winches/hamster-wheel.webp?url
var hamster_wheel_default = new URL("hamster-wheel-C6EMW3xF.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/winches/pirate-ship-wheel.webp?url
var pirate_ship_wheel_default = new URL("pirate-ship-wheel-CU_Ikm9K.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/winches/rocket-winch.webp?url
var rocket_winch_default = new URL("rocket-winch-CT-H7omV.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/winches/steam-engine.webp?url
var steam_engine_default = new URL("steam-engine-BwNU58NR.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./paint/book/amethyst.webp": amethyst_default$1,
	"./paint/book/dragonEye.webp": dragonEye_default$1,
	"./paint/book/emerald.webp": emerald_default$1,
	"./paint/book/fireOpal.webp": fireOpal_default$1,
	"./paint/book/frostCrystal.webp": frostCrystal_default$1,
	"./paint/book/galaxyGem.webp": galaxyGem_default$1,
	"./paint/book/heartDiamond.webp": heartDiamond_default$1,
	"./paint/book/jade.webp": jade_default$1,
	"./paint/book/moonstone.webp": moonstone_default$1,
	"./paint/book/phoenixGem.webp": phoenixGem_default$1,
	"./paint/book/quartz.webp": quartz_default$1,
	"./paint/book/rainbowOpal.webp": rainbowOpal_default$1,
	"./paint/book/ruby.webp": ruby_default$1,
	"./paint/book/sapphire.webp": sapphire_default$1,
	"./paint/book/starSapphire.webp": starSapphire_default$1,
	"./paint/book/sunstone.webp": sunstone_default$1,
	"./paint/book/topaz.webp": topaz_default$1,
	"./paint/boosts/extraTime.webp": extraTime_default,
	"./paint/boosts/luckyCharm.webp": luckyCharm_default,
	"./paint/boosts/rockBlaster.webp": rockBlaster_default,
	"./paint/boosts/strongWinch.webp": strongWinch_default,
	"./paint/bosses/bonejaw-dizzy.webp": bonejaw_dizzy_default,
	"./paint/bosses/bonejaw.webp": bonejaw_default,
	"./paint/bosses/grumble-dizzy.webp": grumble_dizzy_default,
	"./paint/bosses/grumble.webp": grumble_default,
	"./paint/bosses/hall-800.webp": hall_800_default,
	"./paint/bosses/hall.webp": hall_default,
	"./paint/bosses/moleKing-dizzy.webp": moleKing_dizzy_default,
	"./paint/bosses/moleKing.webp": moleKing_default,
	"./paint/bosses/weak-spot.webp": weak_spot_default,
	"./paint/bosses/wriggla-dizzy.webp": wriggla_dizzy_default,
	"./paint/bosses/wriggla.webp": wriggla_default,
	"./paint/field/claw.webp": claw_default,
	"./paint/field/crab.webp": crab_default,
	"./paint/field/rock-big.webp": rock_big_default,
	"./paint/field/rock-medium.webp": rock_medium_default,
	"./paint/field/rock-small.webp": rock_small_default,
	"./paint/field/sack.webp": sack_default,
	"./paint/field/stall.webp": stall_default,
	"./paint/field/winch.webp": winch_default,
	"./paint/fossils/amberMosquito.webp": amberMosquito_default,
	"./paint/fossils/ammonite.webp": ammonite_default,
	"./paint/fossils/bone.webp": bone_default,
	"./paint/fossils/brachiosaurus.webp": brachiosaurus_default,
	"./paint/fossils/crystalFern.webp": crystalFern_default,
	"./paint/fossils/footprint.webp": footprint_default,
	"./paint/fossils/haast.webp": haast_default,
	"./paint/fossils/kumimanu.webp": kumimanu_default,
	"./paint/fossils/lilyWhite.webp": lilyWhite_default,
	"./paint/fossils/mammoth.webp": mammoth_default,
	"./paint/fossils/megalodon.webp": megalodon_default,
	"./paint/fossils/moa.webp": moa_default,
	"./paint/fossils/moaEgg.webp": moaEgg_default,
	"./paint/fossils/mosasaur.webp": mosasaur_default,
	"./paint/fossils/plesiosaur.webp": plesiosaur_default,
	"./paint/fossils/pteroSkull.webp": pteroSkull_default,
	"./paint/fossils/raptorClaw.webp": raptorClaw_default,
	"./paint/fossils/sabretooth.webp": sabretooth_default,
	"./paint/fossils/stegosaurus.webp": stegosaurus_default,
	"./paint/fossils/tooth.webp": tooth_default,
	"./paint/fossils/trex.webp": trex_default,
	"./paint/fossils/triceratops.webp": triceratops_default,
	"./paint/fossils/trilobite.webp": trilobite_default,
	"./paint/gems/amethyst.webp": amethyst_default,
	"./paint/gems/dragonEye.webp": dragonEye_default,
	"./paint/gems/emerald.webp": emerald_default,
	"./paint/gems/fireOpal.webp": fireOpal_default,
	"./paint/gems/frostCrystal.webp": frostCrystal_default,
	"./paint/gems/galaxyGem.webp": galaxyGem_default,
	"./paint/gems/heartDiamond.webp": heartDiamond_default,
	"./paint/gems/jade.webp": jade_default,
	"./paint/gems/moonstone.webp": moonstone_default,
	"./paint/gems/phoenixGem.webp": phoenixGem_default,
	"./paint/gems/quartz.webp": quartz_default,
	"./paint/gems/rainbowOpal.webp": rainbowOpal_default,
	"./paint/gems/ruby.webp": ruby_default,
	"./paint/gems/sapphire.webp": sapphire_default,
	"./paint/gems/starSapphire.webp": starSapphire_default,
	"./paint/gems/sunstone.webp": sunstone_default,
	"./paint/gems/topaz.webp": topaz_default,
	"./paint/hats/astronaut-helmet.webp": astronaut_helmet_default,
	"./paint/hats/century-party-hat.webp": century_party_hat_default,
	"./paint/hats/chefs-hat.webp": chefs_hat_default,
	"./paint/hats/crown.webp": crown_default,
	"./paint/hats/miner-lamp.webp": miner_lamp_default,
	"./paint/hats/pirate-hat.webp": pirate_hat_default,
	"./paint/hats/top-hat.webp": top_hat_default,
	"./paint/hats/wizard-hat.webp": wizard_hat_default,
	"./paint/heads/bone-talon.webp": bone_talon_default,
	"./paint/heads/crab-pincer.webp": crab_pincer_default,
	"./paint/heads/diamond-claw.webp": diamond_claw_default,
	"./paint/heads/dino-jaw.webp": dino_jaw_default,
	"./paint/heads/dragon-talon.webp": dragon_talon_default,
	"./paint/heads/fractopus-claw.webp": fractopus_claw_default,
	"./paint/heads/giant-fork.webp": giant_fork_default,
	"./paint/heads/giant-magnet.webp": giant_magnet_default,
	"./paint/heads/golden-claw.webp": golden_claw_default,
	"./paint/heads/grabby-glove.webp": grabby_glove_default,
	"./paint/heads/ice-crystal-claw.webp": ice_crystal_claw_default,
	"./paint/heads/meteor-grabber.webp": meteor_grabber_default,
	"./paint/heads/mole-paw.webp": mole_paw_default,
	"./paint/heads/octopus-arm.webp": octopus_arm_default,
	"./paint/heads/robot-hand.webp": robot_hand_default,
	"./paint/heads/rocket-claw.webp": rocket_claw_default,
	"./paint/heads/rubber-chicken.webp": rubber_chicken_default,
	"./paint/heads/worm-hook.webp": worm_hook_default,
	"./paint/icons/bubbles.webp": bubbles_default,
	"./paint/icons/comet-trail.webp": comet_trail_default,
	"./paint/icons/confetti.webp": confetti_default,
	"./paint/icons/disco-ball.webp": disco_ball_default,
	"./paint/icons/fireworks.webp": fireworks_default,
	"./paint/icons/flames.webp": flames_default,
	"./paint/icons/gem-rain-deluxe.webp": gem_rain_deluxe_default,
	"./paint/icons/gem-rain.webp": gem_rain_default,
	"./paint/icons/happy-dance.webp": happy_dance_default,
	"./paint/icons/infinity-sparks.webp": infinity_sparks_default,
	"./paint/icons/music-notes.webp": music_notes_default,
	"./paint/icons/sparkles.webp": sparkles_default,
	"./paint/icons/trumpet-fanfare.webp": trumpet_fanfare_default,
	"./paint/jewels/amber-fossil-locket.webp": amber_fossil_locket_default,
	"./paint/jewels/amethyst-earrings.webp": amethyst_earrings_default,
	"./paint/jewels/bench-800.webp": bench_800_default,
	"./paint/jewels/bench.webp": bench_default,
	"./paint/jewels/case-800.webp": case_800_default,
	"./paint/jewels/case.webp": case_default,
	"./paint/jewels/emerald-pendant.webp": emerald_pendant_default,
	"./paint/jewels/fire-opal-hairpin.webp": fire_opal_hairpin_default,
	"./paint/jewels/heart-diamond-crown.webp": heart_diamond_crown_default,
	"./paint/jewels/jade-bangle.webp": jade_bangle_default,
	"./paint/jewels/meteorite-cufflinks.webp": meteorite_cufflinks_default,
	"./paint/jewels/monster-charm.webp": monster_charm_default,
	"./paint/jewels/pounamu-toki.webp": pounamu_toki_default,
	"./paint/jewels/quartz-ring.webp": quartz_ring_default,
	"./paint/jewels/rainbow-necklace.webp": rainbow_necklace_default,
	"./paint/jewels/rare-gem-tiara.webp": rare_gem_tiara_default,
	"./paint/jewels/ruby-ring.webp": ruby_ring_default,
	"./paint/jewels/sapphire-bracelet.webp": sapphire_bracelet_default,
	"./paint/jewels/star-sapphire-medal.webp": star_sapphire_medal_default,
	"./paint/jewels/topaz-brooch.webp": topaz_brooch_default,
	"./paint/levels/1-800.webp": _1_800_default,
	"./paint/levels/1.webp": _1_default,
	"./paint/levels/10-800.webp": _10_800_default,
	"./paint/levels/10.webp": _10_default,
	"./paint/levels/101-800.webp": _101_800_default,
	"./paint/levels/101.webp": _101_default,
	"./paint/levels/102-800.webp": _102_800_default,
	"./paint/levels/102.webp": _102_default,
	"./paint/levels/103-800.webp": _103_800_default,
	"./paint/levels/103.webp": _103_default,
	"./paint/levels/104-800.webp": _104_800_default,
	"./paint/levels/104.webp": _104_default,
	"./paint/levels/11-800.webp": _11_800_default,
	"./paint/levels/11.webp": _11_default,
	"./paint/levels/12-800.webp": _12_800_default,
	"./paint/levels/12.webp": _12_default,
	"./paint/levels/13-800.webp": _13_800_default,
	"./paint/levels/13.webp": _13_default,
	"./paint/levels/14-800.webp": _14_800_default,
	"./paint/levels/14.webp": _14_default,
	"./paint/levels/15-800.webp": _15_800_default,
	"./paint/levels/15.webp": _15_default,
	"./paint/levels/16-800.webp": _16_800_default,
	"./paint/levels/16.webp": _16_default,
	"./paint/levels/17-800.webp": _17_800_default,
	"./paint/levels/17.webp": _17_default,
	"./paint/levels/18-800.webp": _18_800_default,
	"./paint/levels/18.webp": _18_default,
	"./paint/levels/19-800.webp": _19_800_default,
	"./paint/levels/19.webp": _19_default,
	"./paint/levels/2-800.webp": _2_800_default,
	"./paint/levels/2.webp": _2_default,
	"./paint/levels/20-800.webp": _20_800_default,
	"./paint/levels/20.webp": _20_default,
	"./paint/levels/21-800.webp": _21_800_default,
	"./paint/levels/21.webp": _21_default,
	"./paint/levels/22-800.webp": _22_800_default,
	"./paint/levels/22.webp": _22_default,
	"./paint/levels/23-800.webp": _23_800_default,
	"./paint/levels/23.webp": _23_default,
	"./paint/levels/24-800.webp": _24_800_default,
	"./paint/levels/24.webp": _24_default,
	"./paint/levels/25-800.webp": _25_800_default,
	"./paint/levels/25.webp": _25_default,
	"./paint/levels/26-800.webp": _26_800_default,
	"./paint/levels/26.webp": _26_default,
	"./paint/levels/27-800.webp": _27_800_default,
	"./paint/levels/27.webp": _27_default,
	"./paint/levels/28-800.webp": _28_800_default,
	"./paint/levels/28.webp": _28_default,
	"./paint/levels/29-800.webp": _29_800_default,
	"./paint/levels/29.webp": _29_default,
	"./paint/levels/3-800.webp": _3_800_default,
	"./paint/levels/3.webp": _3_default,
	"./paint/levels/30-800.webp": _30_800_default,
	"./paint/levels/30.webp": _30_default,
	"./paint/levels/31-800.webp": _31_800_default,
	"./paint/levels/31.webp": _31_default,
	"./paint/levels/32-800.webp": _32_800_default,
	"./paint/levels/32.webp": _32_default,
	"./paint/levels/33-800.webp": _33_800_default,
	"./paint/levels/33.webp": _33_default,
	"./paint/levels/34-800.webp": _34_800_default,
	"./paint/levels/34.webp": _34_default,
	"./paint/levels/35-800.webp": _35_800_default,
	"./paint/levels/35.webp": _35_default,
	"./paint/levels/36-800.webp": _36_800_default,
	"./paint/levels/36.webp": _36_default,
	"./paint/levels/37-800.webp": _37_800_default,
	"./paint/levels/37.webp": _37_default,
	"./paint/levels/38-800.webp": _38_800_default,
	"./paint/levels/38.webp": _38_default,
	"./paint/levels/39-800.webp": _39_800_default,
	"./paint/levels/39.webp": _39_default,
	"./paint/levels/4-800.webp": _4_800_default,
	"./paint/levels/4.webp": _4_default,
	"./paint/levels/40-800.webp": _40_800_default,
	"./paint/levels/40.webp": _40_default,
	"./paint/levels/5-800.webp": _5_800_default,
	"./paint/levels/5.webp": _5_default,
	"./paint/levels/6-800.webp": _6_800_default,
	"./paint/levels/6.webp": _6_default,
	"./paint/levels/7-800.webp": _7_800_default,
	"./paint/levels/7.webp": _7_default,
	"./paint/levels/8-800.webp": _8_800_default,
	"./paint/levels/8.webp": _8_default,
	"./paint/levels/9-800.webp": _9_800_default,
	"./paint/levels/9.webp": _9_default,
	"./paint/monsters/cover.webp": cover_default$1,
	"./paint/monsters/gate.webp": gate_default,
	"./paint/nugget/cheer.webp": cheer_default,
	"./paint/nugget/oops.webp": oops_default,
	"./paint/nugget/point.webp": point_default,
	"./paint/nugget/wave.webp": wave_default,
	"./paint/pets/egg.webp": egg_default,
	"./paint/pets/kiwi-baby.webp": kiwi_baby_default,
	"./paint/pets/kiwi-golden.webp": kiwi_golden_default,
	"./paint/pets/kiwi-grown.webp": kiwi_grown_default,
	"./paint/pets/nest-800.webp": nest_800_default,
	"./paint/pets/nest.webp": nest_default,
	"./paint/pets/penguin-baby.webp": penguin_baby_default,
	"./paint/pets/penguin-golden.webp": penguin_golden_default,
	"./paint/pets/penguin-grown.webp": penguin_grown_default,
	"./paint/pets/tuatara-baby.webp": tuatara_baby_default,
	"./paint/pets/tuatara-golden.webp": tuatara_golden_default,
	"./paint/pets/tuatara-grown.webp": tuatara_grown_default,
	"./paint/pets/weta-baby.webp": weta_baby_default,
	"./paint/pets/weta-golden.webp": weta_golden_default,
	"./paint/pets/weta-grown.webp": weta_grown_default,
	"./paint/rare/cover.webp": cover_default,
	"./paint/rare/vault-800.webp": vault_800_default,
	"./paint/rare/vault.webp": vault_default,
	"./paint/ropes/bike-chain.webp": bike_chain_default,
	"./paint/ropes/candy-cane.webp": candy_cane_default,
	"./paint/ropes/century-ladder-rope.webp": century_ladder_rope_default,
	"./paint/ropes/jungle-vine.webp": jungle_vine_default,
	"./paint/ropes/laser-rope.webp": laser_rope_default,
	"./paint/ropes/rainbow-rope.webp": rainbow_rope_default,
	"./paint/ropes/sausage-chain.webp": sausage_chain_default,
	"./paint/ropes/spaghetti.webp": spaghetti_default,
	"./paint/ropes/squaremander-tail.webp": squaremander_tail_default,
	"./paint/ropes/star-rope.webp": star_rope_default,
	"./paint/space/blackHolePearl.webp": blackHolePearl_default,
	"./paint/space/cometIce.webp": cometIce_default,
	"./paint/space/ironMeteorite.webp": ironMeteorite_default,
	"./paint/space/marsRock.webp": marsRock_default,
	"./paint/space/moonGlass.webp": moonGlass_default,
	"./paint/space/nebulaOpal.webp": nebulaOpal_default,
	"./paint/space/pallasite.webp": pallasite_default,
	"./paint/space/ringShard.webp": ringShard_default,
	"./paint/space/shootingStar.webp": shootingStar_default,
	"./paint/space/spaceCrystal.webp": spaceCrystal_default,
	"./paint/space/starHeart.webp": starHeart_default,
	"./paint/space/stardust.webp": stardust_default,
	"./paint/space/sunFragment.webp": sunFragment_default,
	"./paint/winches/giant-snail.webp": giant_snail_default,
	"./paint/winches/hamster-wheel.webp": hamster_wheel_default,
	"./paint/winches/pirate-ship-wheel.webp": pirate_ship_wheel_default,
	"./paint/winches/rocket-winch.webp": rocket_winch_default,
	"./paint/winches/steam-engine.webp": steam_engine_default
});
/** The URL of a painting, or undefined when there isn't one. */
var paintFile = (folder, name) => FILES[`./paint/${folder}/${name}.webp`];
var images$1 = /* @__PURE__ */ new Map();
var listeners = /* @__PURE__ */ new Set();
/** A painting ready to draw, or undefined (starting the download) so the caller draws the old way this time. */
function paintNow(folder, name) {
	const url = name ? paintFile(folder, name) : void 0;
	if (!url || typeof Image === "undefined") return void 0;
	let img = images$1.get(url);
	if (!img) {
		img = new Image();
		img.decoding = "async";
		img.onload = () => listeners.forEach((f) => f());
		img.src = url;
		images$1.set(url, img);
	}
	return img.complete && img.naturalWidth > 0 ? img : void 0;
}
/** Calls `f` each time a painting finishes downloading, so still pictures can draw again. Gives the way to stop. */
function onPainting(f) {
	listeners.add(f);
	return () => listeners.delete(f);
}
/**
* Draws a cut-out painting centred on (x, y), fitted inside a `w` × `h` box and keeping its shape. Gives false (drawing
* nothing) when the painting isn't ready.
*/
function drawPainting(ctx, img, x, y, w, h = w) {
	if (!img) return false;
	const k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
	const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
	ctx.drawImage(img, x - dw / 2, y - dh / 2, dw, dh);
	return true;
}
//#endregion
//#region src/games/diamond/art/boss.ts
/** Each boss's stand-in colours (shapes differ too: a mole, a worm, a bone dragon, a crowned mole). */
var LOOK$2 = {
	grumble: {
		body: "#7a5230",
		edge: "#3b2412",
		belly: "#c49a6c",
		eye: "#111",
		glow: "#ffd36b"
	},
	wriggla: {
		body: "#b0517f",
		edge: "#5b1838",
		belly: "#f2a6c8",
		eye: "#111",
		glow: "#ff8fd0"
	},
	bonejaw: {
		body: "#e8e0c8",
		edge: "#6b5d3d",
		belly: "#c9bb94",
		eye: "#ff5a2a",
		glow: "#ffb347"
	},
	moleKing: {
		body: "#3e3a55",
		edge: "#16142a",
		belly: "#7d76a8",
		eye: "#ffe14d",
		glow: "#ff8a3d"
	}
};
var circle$1 = (c, x, y, r) => {
	c.beginPath();
	c.arc(x, y, r, 0, Math.PI * 2);
};
/** A boss at (x, y), body size r, facing `dir`. Dizzy: eyes spin and stars go round its head (it has been beaten). */
function drawBoss(c, id, x, y, r, time, still, dir = 1, dizzy = false, hurt = 0) {
	const t = still ? 0 : time;
	const img = paintNow("bosses", dizzy ? `${id}-dizzy` : id) ?? paintNow("bosses", id);
	c.save();
	c.fillStyle = "rgba(30,18,8,0.55)";
	c.beginPath();
	c.ellipse(x, y + r * .85, r * 1.5, r * .35, 0, 0, Math.PI * 2);
	c.fill();
	const bob = still ? 0 : Math.sin(t * 3) * 3;
	if (hurt > 0 && !still) {
		c.shadowColor = "rgba(255,60,60,0.9)";
		c.shadowBlur = 30 * hurt;
	}
	if (img) {
		const size = r * 2.6;
		c.translate(x, y + bob);
		if (dir < 0) c.scale(-1, 1);
		c.drawImage(img, -size / 2, -size / 2, size, size);
		c.restore();
		if (dizzy) drawDizzy(c, x, y - r * 1.05 + bob, r, t);
		return;
	}
	const L = LOOK$2[id];
	c.translate(x, y + bob);
	if (dir < 0) c.scale(-1, 1);
	c.lineWidth = 4;
	c.strokeStyle = L.edge;
	c.fillStyle = L.body;
	if (id === "wriggla") {
		for (let i = 4; i >= 1; i--) {
			const sx = -r * .9 + i * r * .18, sy = r * .3 - i * .02 * r + Math.sin(t * 4 + i) * 3;
			c.fillStyle = i % 2 ? L.body : L.belly;
			circle$1(c, sx - r * .5, sy, r * .42);
			c.fill();
			c.stroke();
		}
		c.fillStyle = L.body;
		circle$1(c, 0, 0, r * .85);
		c.fill();
		c.stroke();
		c.fillStyle = "#ffd54a";
		c.beginPath();
		c.moveTo(-r * .4, -r * .7);
		c.lineTo(-r * .3, -r * 1.05);
		c.lineTo(-r * .1, -r * .8);
		c.lineTo(0, -r * 1.1);
		c.lineTo(r * .1, -r * .8);
		c.lineTo(r * .3, -r * 1.05);
		c.lineTo(r * .4, -r * .7);
		c.closePath();
		c.fill();
		c.stroke();
	} else if (id === "bonejaw") {
		c.beginPath();
		c.ellipse(0, 0, r, r * .75, 0, 0, Math.PI * 2);
		c.fill();
		c.stroke();
		c.beginPath();
		c.moveTo(r * .5, r * .1);
		c.lineTo(r * 1.25, r * .25);
		c.lineTo(r * 1.2, r * .55);
		c.lineTo(r * .4, r * .55);
		c.closePath();
		c.fill();
		c.stroke();
		c.fillStyle = "#fff";
		for (let i = 0; i < 4; i++) {
			c.beginPath();
			c.moveTo(r * (.5 + i * .18), r * .25);
			c.lineTo(r * (.58 + i * .18), r * .42);
			c.lineTo(r * (.66 + i * .18), r * .25);
			c.fill();
		}
		c.fillStyle = L.body;
		for (const s of [-1, 1]) {
			c.beginPath();
			c.moveTo(-r * .2 + s * r * .25, -r * .6);
			c.lineTo(-r * .5 + s * r * .3, -r * 1.25);
			c.lineTo(s * r * .15, -r * .65);
			c.closePath();
			c.fill();
			c.stroke();
		}
		c.fillStyle = L.edge;
		for (let i = -1; i <= 1; i++) {
			c.beginPath();
			c.moveTo(-r * .7, i * r * .2);
			c.lineTo(-r * .25, i * r * .18);
			c.lineWidth = 3;
			c.stroke();
		}
	} else {
		c.beginPath();
		c.ellipse(0, 0, r, r * .88, 0, 0, Math.PI * 2);
		c.fill();
		c.stroke();
		c.fillStyle = L.belly;
		c.beginPath();
		c.ellipse(r * .1, r * .25, r * .6, r * .5, 0, 0, Math.PI * 2);
		c.fill();
		c.fillStyle = "#f39ab2";
		c.strokeStyle = "#a03a5a";
		c.lineWidth = 3;
		circle$1(c, r * .85, r * .02, r * .2);
		c.fill();
		c.stroke();
		c.fillStyle = "#f2c9a0";
		c.strokeStyle = L.edge;
		for (const s of [-1, 1]) {
			c.beginPath();
			c.ellipse(r * .35 + s * r * .45, r * .72, r * .32, r * .2, s * .3, 0, Math.PI * 2);
			c.fill();
			c.stroke();
		}
		if (id === "moleKing") {
			c.fillStyle = "#ff8a3d";
			c.strokeStyle = "#7a2e00";
			for (let i = -1; i <= 1; i++) {
				circle$1(c, i * r * .3, -r * .95 - (i === 0 ? r * .15 : 0), r * .17);
				c.fill();
				c.stroke();
			}
			c.fillStyle = "#ffd54a";
			c.fillRect(-r * .5, -r * .92, r, r * .18);
		}
	}
	c.fillStyle = L.eye;
	c.strokeStyle = L.eye;
	c.lineWidth = 2.5;
	const ex = id === "bonejaw" ? r * .15 : r * .38, ey = id === "wriggla" ? -r * .15 : -r * .3;
	for (const s of id === "bonejaw" ? [0] : [-1, 1]) {
		const cx = ex + s * r * .2;
		if (dizzy) {
			c.beginPath();
			for (let k = 0; k < 14; k++) {
				const a = k * .9 + t * 6, rr = k / 14 * r * .14;
				c.lineTo(cx + Math.cos(a) * rr, ey + Math.sin(a) * rr);
			}
			c.stroke();
		} else {
			circle$1(c, cx, ey, r * .08);
			c.fill();
		}
	}
	c.restore();
	if (dizzy) drawDizzy(c, x, y - r * 1.05 + bob, r, t);
}
/** Little stars going round a dizzy boss's head. */
function drawDizzy(c, x, y, r, t) {
	c.save();
	c.fillStyle = "#ffe14d";
	for (let i = 0; i < 4; i++) {
		const a = t * 3 + i * Math.PI / 2;
		const sx = x + Math.cos(a) * r * .7, sy = y + Math.sin(a) * r * .18;
		c.beginPath();
		for (let k = 0; k < 10; k++) {
			const rr = k % 2 ? 3 : 7, aa = k * Math.PI / 5;
			c.lineTo(sx + Math.cos(aa) * rr, sy + Math.sin(aa) * rr);
		}
		c.closePath();
		c.fill();
	}
	c.restore();
}
/** A weak spot: a glowing, pulsing target. Drawn as big as the claw can touch it from, so what you see is what counts. */
function drawWeakSpot(c, id, x, y, reach, time, still) {
	const pulse = still ? 1 : .85 + .15 * Math.sin((still ? 0 : time) * 6);
	const glow = LOOK$2[id].glow;
	c.save();
	const img = paintNow("bosses", "weak-spot");
	if (img) {
		const size = reach * 2.4 * pulse;
		c.drawImage(img, x - size / 2, y - size / 2, size, size);
	} else {
		const g = c.createRadialGradient(x, y, 0, x, y, reach * 1.4 * pulse);
		g.addColorStop(0, "#ffffff");
		g.addColorStop(.35, glow);
		g.addColorStop(1, "rgba(255,255,255,0)");
		c.fillStyle = g;
		circle$1(c, x, y, reach * 1.4 * pulse);
		c.fill();
	}
	c.strokeStyle = "#fff";
	c.lineWidth = 2.5;
	circle$1(c, x, y, reach * .8);
	c.stroke();
	c.beginPath();
	c.moveTo(x - reach * .5, y);
	c.lineTo(x + reach * .5, y);
	c.moveTo(x, y - reach * .5);
	c.lineTo(x, y + reach * .5);
	c.stroke();
	c.restore();
}
/** A lair stone's face (and the Boss Hall's pictures): the boss's head in a 100-unit box. Grey and asleep while locked. */
function drawBossFace(c, id, time, locked = false, still = false) {
	c.save();
	if (locked) c.globalAlpha = .45;
	drawBoss(c, id, 50, 58, 30, time, still || locked, 1);
	c.restore();
}
//#endregion
//#region src/games/diamond/Sprite.tsx
/**
* A small canvas picture drawn by one of the art functions (a gem, an upgrade, Nugget). `draw` gets a context already
* scaled so the box is `box` units square, whatever size it shows at. `animate` redraws every frame (try-on claws).
*/
var import_jsx_runtime = require_jsx_runtime();
function Sprite({ draw, size, box = 100, label, animate = false, className }) {
	const ref = (0, import_react.useRef)(null);
	const drawRef = (0, import_react.useRef)(draw);
	const startRef = (0, import_react.useRef)(0);
	drawRef.current = draw;
	(0, import_react.useEffect)(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext?.("2d");
		if (!canvas || !ctx) return;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		canvas.width = Math.round(size * dpr);
		canvas.height = Math.round(size * dpr);
		let frame = 0;
		if (!startRef.current) startRef.current = performance.now();
		const start = startRef.current;
		const paint = () => {
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			ctx.scale(size * dpr / box, size * dpr / box);
			drawRef.current(ctx, (performance.now() - start) / 1e3);
			if (animate) frame = requestAnimationFrame(paint);
		};
		paint();
		const stop = animate ? void 0 : onPainting(paint);
		return () => {
			cancelAnimationFrame(frame);
			stop?.();
		};
	}, [
		size,
		box,
		animate,
		draw
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className,
		style: {
			width: size,
			height: size
		},
		...label ? {
			role: "img",
			"aria-label": label
		} : { "aria-hidden": true }
	});
}
//#endregion
//#region src/games/diamond/BossHall.tsx
/**
* The Boss Hall (docs/DIAMOND-BOSS-PLAN.md): the four Burrow Bosses, beaten or not, kept for good (`lifetime.bosses`).
* Each card shows the boss, where its lair is, how many times it has been beaten and the fastest win, whether today's
* Boss Chest is still there, and the claw look its first win gives. An open boss can be fought from here.
*/
function BossHall({ player, now, still, onFight, onBack }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const hall = player.lifetime.bosses ?? {};
	const beaten = bossesBeaten(hall);
	const today = nzDate(now);
	const cup = BOSS_CUP_STEPS.filter((n) => beaten >= n).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-page dd-boss-hall-page",
		"aria-labelledby": "dd-bosses-title",
		style: paintFile("bosses", "hall") ? { background: `linear-gradient(rgba(10,5,3,0.55), rgba(10,5,3,0.75)), url(${paintFile("bosses", "hall")}) center / cover` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-page__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light-outline dd-btn",
						"data-key": "enter esc",
						onClick: onBack,
						children: "Back to the map"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "dd-bosses-title",
						ref: heading,
						tabIndex: -1,
						className: "dd-title",
						children: "Boss Hall"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "dd-chip",
						children: [
							beaten,
							" of ",
							BOSSES.length,
							" beaten"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-small",
				children: [
					"Each boss pays its ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Boss Chest" }),
					" for your first win each day. Rematches any time, for fun and a faster time.",
					" ",
					"Boss Trophy: ",
					cup === 0 ? `beat ${BOSS_CUP_STEPS[0]} boss for bronze` : cup === 1 ? `bronze! Beat ${BOSS_CUP_STEPS[1]} for silver` : cup === 2 ? `silver! Beat all ${BOSS_CUP_STEPS[2]} for gold` : "gold!"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "dd-boss-hall",
				children: BOSSES.map((spec, i) => {
					const b = spec.boss;
					const open = bossOpen(player, b.id);
					const rec = hall[b.id];
					const wins = rec?.wins ?? 0;
					const claw = WORKSHOP_ITEMS.find((it) => it.id === b.claw);
					const chestToday = open && rec?.last !== today;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `dd-boss-card${open ? "" : " is-locked"}${wins ? " is-beaten" : ""}`,
						style: { ["--i"]: i },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
							size: 110,
							animate: open && !still,
							label: open ? b.name : "A sleeping boss",
							draw: (c, t) => drawBossFace(c, b.id, t, !open, still)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "dd-boss-card__body",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "dd-h3",
									children: open || wins ? b.name : "???"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "dd-small",
									children: open ? `${b.what[0].toUpperCase()}${b.what.slice(1)} · ${spec.place}` : `Sleeping below ${levelName(b.after).toLowerCase()}. Pass it to wake the boss.`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									b.health,
									" hits to win · Boss Chest ",
									b.chest,
									" coins"
								] }),
								wins > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									"Beaten ×",
									wins,
									" · fastest ",
									rec?.best ?? "?",
									" seconds",
									rec?.best !== void 0 && rec.best <= spec.seconds - 30 ? " ⚡ Speed Strike!" : ""
								] }) : open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Not beaten yet." }) : null,
								open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "dd-small",
									children: chestToday ? "🎁 Today’s Boss Chest is waiting." : "✅ Today’s Boss Chest is opened. Come back tomorrow!"
								}),
								claw && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "dd-small",
									children: [
										"First win: the ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: claw.name }),
										" claw look",
										player.owned.includes(claw.id) ? " (yours!)" : "",
										"."
									]
								}),
								open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--play dd-btn dd-btn--small",
									onClick: () => onFight(spec.level),
									children: wins ? "Rematch" : "Fight!"
								})
							]
						})]
					}, b.id);
				})
			})
		]
	});
}
//#endregion
//#region src/games/diamond/art/space.ts
/**
* Asteroid Mine pictures (docs/DIAMOND-ASTEROID-PLAN.md): stand-ins drawn with code until James's paintings arrive
* (docs/diamond-asteroid-art/), as the fossils had before theirs: each space find, the Shooting Star, the Star Heart, the
* black hole on Black Hole Edge and the meteor shower's streaks, plus the look of each asteroid (it borrows a level
* painting under a dark space wash until it has its own). Only looks live here: nothing in this file is read by the rules.
*/
/** Until an asteroid has its own painting, it borrows a level's look under a dark wash of space colour. */
var ASTEROID_BORROW = [
	10,
	3,
	8,
	9,
	5,
	6,
	4,
	10,
	9,
	10
];
var ASTEROID_TINT = [
	"rgba(12,14,48,0.55)",
	"rgba(60,60,80,0.5)",
	"rgba(20,50,90,0.5)",
	"rgba(110,30,20,0.45)",
	"rgba(40,20,90,0.45)",
	"rgba(60,50,30,0.5)",
	"rgba(90,20,110,0.45)",
	"rgba(5,0,20,0.62)",
	"rgba(140,60,0,0.4)",
	"rgba(30,10,70,0.5)"
];
var asteroidBorrow = (level) => paintFile("levels", String(level)) ? level : ASTEROID_BORROW[level - FIRST_ASTEROID];
var asteroidTint = (level) => paintFile("levels", String(level)) ? null : ASTEROID_TINT[level - FIRST_ASTEROID];
/** The colour of a tier's glow and card edge. Super rare (the Star Heart) is gold. */
var SPACE_TIER_COLOUR = {
	common: "#cbd5e1",
	uncommon: "#6fd36a",
	rare: "#4fb3ff",
	super: "#ffd54a"
};
/** Each find's stand-in: its shape and colours (shapes differ as well as colours, for colour-blind pupils). */
var LOOK$1 = {
	ironMeteorite: {
		shape: "lump",
		fill: "#6b7280",
		edge: "#1f2937",
		spot: "#d1d5db"
	},
	moonGlass: {
		shape: "round",
		fill: "#a7f3d0",
		edge: "#047857",
		spot: "#ffffff"
	},
	stardust: {
		shape: "lump",
		fill: "#f0abfc",
		edge: "#86198f",
		spot: "#fff7ff"
	},
	cometIce: {
		shape: "shard",
		fill: "#bae6fd",
		edge: "#0369a1",
		spot: "#ffffff"
	},
	marsRock: {
		shape: "lump",
		fill: "#dc2626",
		edge: "#7f1d1d",
		spot: "#fca5a5"
	},
	pallasite: {
		shape: "round",
		fill: "#d4a017",
		edge: "#713f12",
		spot: "#4ade80"
	},
	ringShard: {
		shape: "shard",
		fill: "#fde68a",
		edge: "#92400e",
		spot: "#fffbeb"
	},
	spaceCrystal: {
		shape: "crystal",
		fill: "#67e8f9",
		edge: "#155e75",
		spot: "#ecfeff"
	},
	nebulaOpal: {
		shape: "round",
		fill: "#c084fc",
		edge: "#581c87",
		spot: "#f9a8d4"
	},
	blackHolePearl: {
		shape: "round",
		fill: "#111827",
		edge: "#a855f7",
		spot: "#c4b5fd"
	},
	sunFragment: {
		shape: "crystal",
		fill: "#fb923c",
		edge: "#9a3412",
		spot: "#fef08a"
	},
	starHeart: {
		shape: "star",
		fill: "#fde047",
		edge: "#a16207",
		spot: "#ffffff"
	},
	[SHOOTING_STAR]: {
		shape: "star",
		fill: "#fef9c3",
		edge: "#ca8a04",
		spot: "#ffffff"
	}
};
function shape(c, kind, r) {
	c.beginPath();
	if (kind === "round") c.arc(0, 0, r * .85, 0, Math.PI * 2);
	else if (kind === "crystal") {
		for (let i = 0; i < 6; i++) {
			const a = i * Math.PI / 3;
			c.lineTo(Math.cos(a) * r * .6, Math.sin(a) * r * .95);
		}
		c.closePath();
	} else if (kind === "shard") {
		c.moveTo(-r * .9, r * .3);
		c.lineTo(-r * .2, -r * .85);
		c.lineTo(r * .9, -r * .2);
		c.lineTo(r * .3, r * .8);
		c.closePath();
	} else if (kind === "star") {
		for (let i = 0; i < 10; i++) {
			const a = -Math.PI / 2 + i * Math.PI / 5;
			const rr = i % 2 ? r * .45 : r;
			c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
		}
		c.closePath();
	} else {
		[
			.95,
			.8,
			1,
			.85,
			.92,
			.78,
			.97,
			.86
		].forEach((b, i) => {
			const a = i * Math.PI / 4;
			c.lineTo(Math.cos(a) * r * b, Math.sin(a) * r * b * .85);
		});
		c.closePath();
	}
}
/**
* A space find (or the Shooting Star, or the Star Heart): James's painting when it has arrived, else the stand-in, with a
* glow in its tier's colour. `shadow` draws a dark outline only (a Star Chart page not found yet).
*/
function drawSpaceFind(c, id, tier, x, y, r, time, still, shadow = false) {
	const look = LOOK$1[id] ?? LOOK$1.ironMeteorite;
	const heart = id === STAR_HEART;
	const shooting = id === SHOOTING_STAR;
	c.save();
	if (!shadow) {
		const colour = shooting ? "#fff3a0" : SPACE_TIER_COLOUR[tier];
		const pulse = still ? .5 : .4 + .15 * Math.sin(time * 3 + x);
		const g = c.createRadialGradient(x, y, r * .3, x, y, r * (heart ? 2.4 : 1.8));
		g.addColorStop(0, colour);
		g.addColorStop(1, "rgba(255,255,255,0)");
		c.globalAlpha = heart ? Math.min(1, pulse + .3) : tier === "common" ? pulse * .6 : pulse;
		c.fillStyle = g;
		c.beginPath();
		c.arc(x, y, r * (heart ? 2.4 : 1.8), 0, Math.PI * 2);
		c.fill();
		c.globalAlpha = 1;
		if (shooting && !still) {
			const tail = c.createLinearGradient(x, y, x - r * 3, y - r * 1.4);
			tail.addColorStop(0, "rgba(255,245,180,0.9)");
			tail.addColorStop(1, "rgba(255,245,180,0)");
			c.strokeStyle = tail;
			c.lineWidth = r * .6;
			c.lineCap = "round";
			c.beginPath();
			c.moveTo(x, y);
			c.lineTo(x - r * 3, y - r * 1.4);
			c.stroke();
		}
	}
	const painted = paintNow("space", id);
	if (painted) {
		if (shadow) c.filter = "brightness(0)";
		drawPainting(c, painted, x, y, r * 2.4);
		c.filter = "none";
	} else {
		c.translate(x, y);
		if (!still && (heart || shooting)) c.rotate(Math.sin(time * 2) * .12);
		c.lineJoin = "round";
		c.lineWidth = Math.max(1.5, r * .1);
		c.fillStyle = shadow ? "#000" : look.fill;
		c.strokeStyle = shadow ? "#000" : look.edge;
		shape(c, look.shape, r);
		c.fill();
		c.stroke();
		if (!shadow && look.spot) {
			c.fillStyle = look.spot;
			c.globalAlpha = .8;
			if (id === "pallasite") for (const [px, py] of [
				[-.3, -.2],
				[.25, .1],
				[-.05, .35],
				[.3, -.35]
			]) {
				c.beginPath();
				c.arc(px * r, py * r, r * .14, 0, Math.PI * 2);
				c.fill();
			}
			else if (id === "blackHolePearl") {
				c.strokeStyle = look.spot;
				c.lineWidth = r * .12;
				c.beginPath();
				c.ellipse(0, 0, r * 1.1, r * .3, -.3, 0, Math.PI * 2);
				c.stroke();
			} else if (id === "ringShard") {
				c.strokeStyle = "#b45309";
				c.lineWidth = r * .08;
				for (const k of [
					-.3,
					0,
					.3
				]) {
					c.beginPath();
					c.moveTo(-r * .6, k * r + r * .2);
					c.lineTo(r * .6, k * r - r * .2);
					c.stroke();
				}
			} else {
				c.beginPath();
				c.ellipse(-r * .25, -r * .25, r * .28, r * .16, -.6, 0, Math.PI * 2);
				c.fill();
			}
			c.globalAlpha = 1;
		}
	}
	c.restore();
}
/** The small label over a buried find when the Star Scanner is on, e.g. "Moon glass". */
function drawSpaceLabel(c, id, x, y, r) {
	const text = spaceName(id);
	c.save();
	c.font = "bold 15px system-ui, sans-serif";
	c.textAlign = "center";
	c.textBaseline = "middle";
	const w = c.measureText(text).width + 12;
	const ly = y - r - 14;
	c.fillStyle = "rgba(8,12,40,0.8)";
	c.beginPath();
	c.roundRect?.(x - w / 2, ly - 10, w, 20, 6);
	if (!c.roundRect) c.rect(x - w / 2, ly - 10, w, 20);
	c.fill();
	c.fillStyle = "#e0f2fe";
	c.fillText(text, x, ly + 1);
	c.restore();
}
/** Black Hole Edge: a dark swirl in the middle that finds slide towards. Drawn under everything. */
function drawBlackHole(c, time, still) {
	const { x, y } = PULL;
	c.save();
	const g = c.createRadialGradient(x, y, 6, x, y, 90);
	g.addColorStop(0, "#000");
	g.addColorStop(.35, "rgba(20,0,40,0.95)");
	g.addColorStop(.7, "rgba(140,60,255,0.35)");
	g.addColorStop(1, "rgba(140,60,255,0)");
	c.fillStyle = g;
	c.beginPath();
	c.arc(x, y, 90, 0, Math.PI * 2);
	c.fill();
	c.strokeStyle = "rgba(200,160,255,0.55)";
	c.lineWidth = 2;
	const spin = still ? 0 : time * .8;
	for (let i = 0; i < 4; i++) {
		c.beginPath();
		for (let a = 0; a < Math.PI * 1.4; a += .1) {
			const rr = 30 + a * 22;
			const px = x + Math.cos(a + spin + i * Math.PI / 2) * rr, py = y + Math.sin(a + spin + i * Math.PI / 2) * rr * .55;
			if (a === 0) c.moveTo(px, py);
			else c.lineTo(px, py);
		}
		c.stroke();
	}
	c.restore();
}
/** A meteor shower sweeping through: bright streaks falling across the field. `k` runs 0 to 1 over the shower. */
function drawShower(c, k, still, w, h) {
	c.save();
	const n = still ? 6 : 14;
	for (let i = 0; i < n; i++) {
		const lane = (i * .137 + .05) % 1;
		const p = still ? .5 : (k * 1.6 + i * .09) % 1.2;
		const x = lane * w * 1.2 - w * .1 + p * 260;
		const y = -40 + p * (h + 80);
		const tail = c.createLinearGradient(x, y, x - 70, y - 120);
		tail.addColorStop(0, "rgba(255,240,200,0.95)");
		tail.addColorStop(1, "rgba(255,120,40,0)");
		c.strokeStyle = tail;
		c.lineWidth = 5;
		c.lineCap = "round";
		c.beginPath();
		c.moveTo(x, y);
		c.lineTo(x - 70, y - 120);
		c.stroke();
		c.fillStyle = "#fff7d6";
		c.beginPath();
		c.arc(x, y, 4.5, 0, Math.PI * 2);
		c.fill();
	}
	c.restore();
}
/** The Asteroid Mine's sign on the map: a little meteorite. */
var drawAsteroidSign = (c, size) => drawSpaceFind(c, "ironMeteorite", "common", 50, 50, size, 0, true);
//#endregion
//#region src/games/diamond/art/fossils.ts
/**
* Fossil Dig pictures (docs/DIAMOND-FOSSILS-PLAN.md): stand-ins drawn with code until James's paintings arrive (a bone,
* a bigger Megalodon bone and a Golden Ammonite in the ground), plus the look of each bed (the beds borrow a level
* painting with a sandy wash, as the caverns do). Only looks live here: nothing in this file is read by the rules.
*/
/** Until a bed has its own painting, it borrows the look of a level above it (and a sandy colour wash of its own). */
var BED_BORROW = [
	2,
	3,
	7,
	1,
	6,
	6,
	5,
	2,
	9,
	10
];
var BED_TINT = [
	"rgba(120,150,70,0.22)",
	"rgba(170,200,230,0.2)",
	"rgba(30,20,15,0.3)",
	"rgba(230,160,40,0.26)",
	"rgba(60,140,170,0.22)",
	"rgba(180,215,240,0.22)",
	"rgba(215,190,120,0.26)",
	"rgba(210,130,70,0.24)",
	"rgba(150,130,120,0.28)",
	"rgba(250,235,200,0.2)"
];
/** The borrowed level for a bed with no painting yet. */
var bedBorrow = (level) => paintFile("levels", String(level)) ? level : BED_BORROW[level - FIRST_BED];
/** The colour wash over a bed that has no painting of its own. */
var bedTint = (level) => paintFile("levels", String(level)) ? null : BED_TINT[level - FIRST_BED];
/** The ring round a bone: rarer ones glow (uncommon green, rare blue, super purple). */
var FOSSIL_HALO = {
	common: null,
	uncommon: "#6fd36a",
	rare: "#4fb3ff",
	super: "#c07bff"
};
/** The colour of a tier's card edge and label on the pages. */
var FOSSIL_TIER_COLOUR = {
	common: "#d8d2c4",
	uncommon: "#6fd36a",
	rare: "#4fb3ff",
	super: "#c07bff"
};
/** Skeleton pieces lie at a steady slant picked from the bone's name, so the same bone always looks the same. */
function slant(bone) {
	let h = 5;
	for (const ch of bone) h = (h * 31 + ch.charCodeAt(0)) % 997;
	return (h % 9 - 4) * .16;
}
/** A bone: a shaft with two knobbly ends, lying along its length. `r` is about half its length. */
function drawBoneShape(c, x, y, r, angle, fill = "#f3e6c4", line = "#4a3a22") {
	c.save();
	c.translate(x, y);
	c.rotate(angle);
	c.lineJoin = "round";
	c.lineWidth = Math.max(1.5, r * .1);
	c.strokeStyle = line;
	c.fillStyle = fill;
	const half = r * 1.05, shaft = r * .2, knob = r * .3;
	c.beginPath();
	c.rect(-half, -shaft, half * 2, shaft * 2);
	c.fill();
	c.stroke();
	for (const end of [-1, 1]) for (const side of [-1, 1]) {
		c.beginPath();
		c.arc(end * half, side * knob * .7, knob, 0, Math.PI * 2);
		c.fill();
		c.stroke();
	}
	c.fillStyle = fill;
	c.fillRect(-half * .92, -shaft + c.lineWidth * .5, half * 1.84, shaft * 2 - c.lineWidth);
	c.fillStyle = "rgba(255,255,255,0.45)";
	c.fillRect(-half * .7, -shaft * .6, half * 1.4, shaft * .5);
	c.restore();
}
/** A golden spiral shell. */
function drawAmmoniteShape(c, x, y, r, time, still) {
	c.save();
	c.translate(x, y);
	const glow = c.createRadialGradient(0, 0, r * .3, 0, 0, r * 1.7);
	glow.addColorStop(0, `rgba(255,215,90,${still ? .5 : .35 + .2 * Math.sin(time * 3)})`);
	glow.addColorStop(1, "rgba(255,215,90,0)");
	c.fillStyle = glow;
	c.beginPath();
	c.arc(0, 0, r * 1.7, 0, Math.PI * 2);
	c.fill();
	c.fillStyle = "#f5c242";
	c.strokeStyle = "#7a4a05";
	c.lineWidth = Math.max(1.5, r * .09);
	c.beginPath();
	c.arc(0, 0, r, 0, Math.PI * 2);
	c.fill();
	c.stroke();
	c.strokeStyle = "#a8690a";
	c.lineWidth = Math.max(1.5, r * .12);
	c.beginPath();
	for (let a = 0; a <= Math.PI * 5; a += .2) {
		const rr = r * (.12 + a / (Math.PI * 5) * .82);
		const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
		if (a === 0) c.moveTo(px, py);
		else c.lineTo(px, py);
	}
	c.stroke();
	c.strokeStyle = "rgba(255,245,200,0.8)";
	c.lineWidth = Math.max(1, r * .05);
	for (let i = 0; i < 12; i++) {
		const a = i * Math.PI / 6;
		c.beginPath();
		c.moveTo(Math.cos(a) * r * .55, Math.sin(a) * r * .55);
		c.lineTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95);
		c.stroke();
	}
	c.restore();
}
/** The colour of a Rare Bone Book find's tier (legendary is a soft white). */
var FIND_TIER_COLOUR = {
	uncommon: "#6fd36a",
	rare: "#4fb3ff",
	epic: "#c07bff",
	legendary: "#fffbe8"
};
/**
* A rare find: James's painting when it has arrived, else a stand-in (a drawn stone with a tier-coloured glow). Uncommon is green,
* rare blue, epic purple and legendary a soft pulsing white. Every so often a glint sweeps across it (a still one just has a small star).
*/
function drawFind(c, id, x, y, r, time, still, shadow = false) {
	const f = findOf(id);
	if (!f) return;
	const colour = FIND_TIER_COLOUR[f.tier];
	c.save();
	if (!shadow) {
		const pulse = f.tier === "legendary" ? still ? .7 : .5 + .25 * Math.sin(time * 2.2) : still ? .5 : .4 + .12 * Math.sin(time * 3);
		const glow = c.createRadialGradient(x, y, r * .4, x, y, r * 1.9);
		glow.addColorStop(0, colour);
		glow.addColorStop(1, "rgba(255,255,255,0)");
		c.globalAlpha = pulse;
		c.fillStyle = glow;
		c.beginPath();
		c.arc(x, y, r * 1.9, 0, Math.PI * 2);
		c.fill();
		c.globalAlpha = 1;
	}
	const painted = paintNow("fossils", id);
	if (painted) {
		if (shadow) c.filter = "brightness(0)";
		drawPainting(c, painted, x, y, r * 2.4);
		c.filter = "none";
	} else {
		c.translate(x, y);
		c.lineWidth = Math.max(1.5, r * .1);
		c.strokeStyle = shadow ? "#000" : "#4a3a22";
		c.fillStyle = shadow ? "#000" : f.tier === "legendary" ? "#fffdf2" : "#e8dcc0";
		c.beginPath();
		c.ellipse(0, 0, r * .95, r * .75, -.3, 0, Math.PI * 2);
		c.fill();
		c.stroke();
		if (!shadow) {
			c.fillStyle = colour;
			c.globalAlpha = .5;
			c.beginPath();
			c.ellipse(-r * .15, -r * .1, r * .45, r * .3, -.3, 0, Math.PI * 2);
			c.fill();
			c.globalAlpha = 1;
		}
		c.translate(-x, -y);
	}
	if (!shadow) {
		const phase = still ? .5 : time % 3.2 / .7;
		if (phase < 1) {
			const k = Math.sin(phase * Math.PI);
			const gx = x + r * .45, gy = y - r * .4, g = r * .55 * k;
			c.fillStyle = "#fff";
			c.globalAlpha = .95;
			c.beginPath();
			c.moveTo(gx, gy - g);
			c.lineTo(gx + g * .18, gy - g * .18);
			c.lineTo(gx + g, gy);
			c.lineTo(gx + g * .18, gy + g * .18);
			c.lineTo(gx, gy + g);
			c.lineTo(gx - g * .18, gy + g * .18);
			c.lineTo(gx - g, gy);
			c.lineTo(gx - g * .18, gy - g * .18);
			c.closePath();
			c.fill();
		}
	}
	c.restore();
}
/**
* A fossil in the ground: a bone (a bigger, darker one with a glow for the deep Megalodon bone) or the Golden Ammonite,
* with a faint halo for the rarer tiers.
*/
function drawFossil(c, f, x, y, r, time, still) {
	if (f.find || isFind(f.bone)) {
		drawFind(c, f.bone, x, y, r, time, still);
		return;
	}
	if (f.bone === "ammonite") {
		if (!drawPainting(c, paintNow("fossils", "ammonite"), x, y, r * 2.3)) drawAmmoniteShape(c, x, y, r, time, still);
		return;
	}
	const halo = FOSSIL_HALO[f.tier];
	if (halo || f.deep) {
		const colour = f.deep ? "#c07bff" : halo;
		c.save();
		c.globalAlpha = f.deep ? still ? .8 : .55 + .25 * Math.sin(time * 3) : .38;
		c.strokeStyle = colour;
		c.fillStyle = colour;
		c.lineWidth = f.deep ? 5 : 3;
		c.beginPath();
		c.arc(x, y, r * (f.deep ? 1.5 : 1.2), 0, Math.PI * 2);
		if (f.deep) {
			c.globalAlpha *= .35;
			c.fill();
			c.globalAlpha /= .35;
		}
		c.stroke();
		c.restore();
	}
	const painted = paintNow("fossils", f.deep ? "tooth" : "bone");
	if (painted) {
		c.save();
		c.translate(x, y);
		if (!f.deep) c.rotate(slant(f.bone));
		drawPainting(c, painted, 0, 0, r * 2.4);
		c.restore();
	} else if (f.deep) drawBoneShape(c, x, y, r * 1.05, slant(f.bone), "#cdbb94", "#2c2012");
	else drawBoneShape(c, x, y, r, slant(f.bone));
}
/** The small label over a buried fossil when the Dig Map shows whose bone it is, e.g. "T. rex 1/8". */
function drawFossilLabel(c, bone, x, y, r) {
	const p = parseBone(bone);
	const text = isFind(bone) ? findOf(bone).name : bone === "ammonite" ? "Golden Ammonite" : p ? `${p.skeleton.name} 1/${p.skeleton.bones}` : "";
	if (!text) return;
	c.save();
	c.font = "bold 15px system-ui, sans-serif";
	c.textAlign = "center";
	c.textBaseline = "middle";
	const w = c.measureText(text).width + 12;
	const ly = y - r - 14;
	c.fillStyle = "rgba(30,20,10,0.78)";
	c.beginPath();
	c.roundRect?.(x - w / 2, ly - 10, w, 20, 6);
	if (!c.roundRect) c.rect(x - w / 2, ly - 10, w, 20);
	c.fill();
	c.fillStyle = "#fff7dd";
	c.fillText(text, x, ly + 1);
	c.restore();
}
/** What a pupil reads for a fossil: "T. rex bone" or "Golden Ammonite". */
function fossilName(bone) {
	if (bone === "ammonite") return "Golden Ammonite";
	if (isFind(bone)) return findOf(bone).name;
	const p = parseBone(bone);
	return p ? `${p.skeleton.name} bone` : "fossil";
}
//#endregion
//#region src/games/diamond/art/monsters.ts
/**
* Monster Dig pictures (docs/DIAMOND-MONSTERS-PLAN.md): the Maths Monsters paintings, reused as they are (read only:
* nothing here changes that game), drawn into the claw field, plus the look of each cavern until James paints its own.
*/
var images = /* @__PURE__ */ new Map();
/** A monster's painting, ready to draw, or undefined (starting the download) so a stand-in draws this time. */
function monsterNow(species, shiny, small = true) {
	const url = monsterPic(species, shiny, small) ?? monsterPic(species, false, small);
	if (!url || typeof Image === "undefined") return void 0;
	let img = images.get(url);
	if (!img) {
		img = new Image();
		img.decoding = "async";
		img.src = url;
		images.set(url, img);
	}
	return img.complete && img.naturalWidth > 0 ? img : void 0;
}
/** The picture's URL, for <img> on the pages (the plain one if a shiny hasn't been painted). */
var monsterUrl = (species, shiny = false, small = true) => monsterPic(species, shiny, small) ?? monsterPic(species, false, small);
/** A monster's name from the Maths Monsters book. */
var monsterName = (species) => DIG_MONSTERS.find((s) => s.id === species)?.name ?? "Monster";
/** The colour of each tier's ring and label. */
var TIER_COLOUR = {
	common: "#d8d2c4",
	uncommon: "#6fd36a",
	rare: "#4fb3ff",
	giant: "#c07bff",
	ultra: "#ffcf3a"
};
/**
* A monster in the rock. `out` is false while one of the rarest is burrowed away: then only a mound and two eyes show.
* Walking ones bob and face the way they're going; a shiny one glitters.
*/
function drawMonster(c, m, x, y, r, time, still, dir = 1, out = true) {
	c.save();
	if (!out) {
		c.fillStyle = "rgba(60,40,25,0.85)";
		c.beginPath();
		c.ellipse(x, y + r * .5, r * .9, r * .35, 0, 0, Math.PI * 2);
		c.fill();
		c.fillStyle = "#fff";
		for (const s of [-1, 1]) {
			c.beginPath();
			c.arc(x + s * r * .25, y + r * .3, r * .12, 0, Math.PI * 2);
			c.fill();
		}
		c.restore();
		return;
	}
	const bob = still ? 0 : Math.sin(time * 5 + x) * 2;
	const ring = TIER_COLOUR[m.tier];
	c.globalAlpha = m.tier === "common" ? .35 : .7;
	c.strokeStyle = ring;
	c.lineWidth = m.tier === "ultra" || m.tier === "giant" ? 4 : 3;
	c.beginPath();
	c.arc(x, y + bob, r * 1.05, 0, Math.PI * 2);
	c.stroke();
	c.globalAlpha = 1;
	const img = monsterNow(m.species, m.shiny);
	const size = r * 2.3;
	if (img) {
		c.translate(x, y + bob);
		if (dir < 0) c.scale(-1, 1);
		c.drawImage(img, -size / 2, -size / 2, size, size);
	} else {
		c.fillStyle = ring;
		c.beginPath();
		c.arc(x, y + bob, r * .85, 0, Math.PI * 2);
		c.fill();
		c.fillStyle = "#222";
		for (const s of [-1, 1]) {
			c.beginPath();
			c.arc(x + s * r * .3, y + bob - r * .15, r * .12, 0, Math.PI * 2);
			c.fill();
		}
	}
	c.restore();
	if (m.shiny) {
		c.save();
		c.fillStyle = "#fff6b0";
		for (let i = 0; i < 4; i++) {
			const a = (still ? i : time * 2 + i) * 1.57;
			c.globalAlpha = still ? .9 : .5 + .5 * Math.abs(Math.sin(time * 3 + i));
			c.beginPath();
			c.arc(x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1, 2.6, 0, Math.PI * 2);
			c.fill();
		}
		c.restore();
	}
}
/** Until a cavern has its own painting, it borrows the look of a level above it (and a colour wash of its own). */
var BORROW = [
	4,
	6,
	9,
	5,
	4,
	7,
	5,
	10,
	10,
	10
];
var CAVE_TINT = [
	"rgba(60,160,70,0.22)",
	"rgba(40,120,200,0.22)",
	"rgba(230,90,30,0.2)",
	"rgba(170,220,255,0.22)",
	"rgba(250,220,60,0.18)",
	"rgba(130,110,90,0.22)",
	"rgba(150,80,200,0.18)",
	"rgba(120,60,200,0.24)",
	"rgba(20,20,80,0.3)",
	"rgba(255,190,40,0.18)"
];
/** The level whose look a level is drawn with: its own, or the borrowed one for a cavern with no painting yet. */
function artLevel(level) {
	if (isBoss(level)) return paintFile("levels", String(level)) ? level : artLevel(levelSpec(level).boss.after);
	if (level < FIRST_CAVERN) return level;
	if (level >= FIRST_ASTEROID) return asteroidBorrow(level);
	if (level >= FIRST_BED) return bedBorrow(level);
	return paintFile("levels", String(level)) ? level : BORROW[level - FIRST_CAVERN];
}
/** A colour wash over a cavern or bed that has no painting of its own (none for levels 1 to 10). */
var caveTint = (level) => isBoss(level) ? paintFile("levels", String(level)) ? null : "rgba(70,10,0,0.35)" : level >= FIRST_ASTEROID ? asteroidTint(level) : level >= FIRST_BED ? bedTint(level) : level >= FIRST_CAVERN && !paintFile("levels", String(level)) ? CAVE_TINT[level - FIRST_CAVERN] : null;
//#endregion
//#region src/games/diamond/art/draw.ts
/**
* Diamond Drop's drawn (code) art: every picture in the game, drawn on a canvas. It is the whole look until James's
* paintings arrive (docs/DIAMOND-ART-PLAN.md), and the fallback for good after. Everything is drawn in field units
* (shared/diamond/config.ts: 1000 × 700, y down) or in a small local box; the caller scales the canvas.
*
* Each function draws James's painting instead when it has downloaded (art/paint.ts); the code drawing below it is the
* fallback, and still draws everything that moves (the rope line, trails, effects, sparkles).
*
* Only looks live here. Nothing in this file is read by the rules, so a picture can never change a level.
* Gems differ by shape as well as colour, so colour-blind pupils can tell them apart.
*/
/** Small seeded numbers for decoration only (never the rules' random). */
function decoRandom(seed) {
	let s = seed >>> 0 || 1;
	return () => {
		s ^= s << 13;
		s >>>= 0;
		s ^= s >>> 17;
		s ^= s << 5;
		s >>>= 0;
		return s / 4294967296;
	};
}
function poly(ctx, pts) {
	ctx.beginPath();
	pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
	ctx.closePath();
}
function circle(ctx, x, y, r) {
	ctx.beginPath();
	ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
}
function star$1(ctx, x, y, r, points = 5, inner = .45, turn = -Math.PI / 2) {
	const pts = [];
	for (let i = 0; i < points * 2; i++) {
		const a = turn + i * Math.PI / points;
		const rr = i % 2 ? r * inner : r;
		pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
	}
	poly(ctx, pts);
}
function heart(ctx, x, y, r) {
	ctx.beginPath();
	ctx.moveTo(x, y + r);
	ctx.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .8, y - r * 1.25, x, y - r * .45);
	ctx.bezierCurveTo(x + r * .8, y - r * 1.25, x + r * 1.6, y - r * .1, x, y + r);
	ctx.closePath();
}
var GEM_LOOK = {
	quartz: {
		fill: "#e9f3ff",
		dark: "#5c7699",
		light: "#ffffff",
		shape: "a tall six-sided crystal"
	},
	jade: {
		fill: "#86dcb0",
		dark: "#2a6e4c",
		light: "#d6fbe6",
		shape: "a smooth round pebble"
	},
	amethyst: {
		fill: "#a35be6",
		dark: "#4d1c80",
		light: "#e2c6ff",
		shape: "three pointed crystals"
	},
	topaz: {
		fill: "#ffb22e",
		dark: "#8f4d00",
		light: "#ffe6a6",
		shape: "a teardrop"
	},
	emerald: {
		fill: "#14a85e",
		dark: "#064a28",
		light: "#7ff0b3",
		shape: "a rectangle with cut corners"
	},
	sapphire: {
		fill: "#3473ff",
		dark: "#122d78",
		light: "#a9c4ff",
		shape: "a round sparkling cut"
	},
	ruby: {
		fill: "#e3263d",
		dark: "#6e0b18",
		light: "#ff9aa6",
		shape: "a triangle"
	},
	fireOpal: {
		fill: "#ff6b2c",
		dark: "#7d2300",
		light: "#ffd27a",
		shape: "an oval with flame flecks"
	},
	starSapphire: {
		fill: "#2a3fa8",
		dark: "#0b1440",
		light: "#ffffff",
		shape: "a dome with a six-pointed star"
	},
	heartDiamond: {
		fill: "#ffeef6",
		dark: "#b4417a",
		light: "#ffffff",
		shape: "a big sparkling heart"
	},
	moonstone: {
		fill: "#dfe9ff",
		dark: "#5a6aa6",
		light: "#ffffff",
		shape: "a glowing crescent moon"
	},
	sunstone: {
		fill: "#ffc93c",
		dark: "#a0520a",
		light: "#fff4b8",
		shape: "a sun with pointed rays"
	},
	frostCrystal: {
		fill: "#bff3ff",
		dark: "#2f7fa8",
		light: "#ffffff",
		shape: "a six-armed snowflake"
	},
	rainbowOpal: {
		fill: "#f2e9ff",
		dark: "#6d4fa3",
		light: "#ffffff",
		shape: "an oval full of rainbow colours"
	},
	dragonEye: {
		fill: "#3fd16b",
		dark: "#0e4a22",
		light: "#e8ff7a",
		shape: "an eye with a slit"
	},
	galaxyGem: {
		fill: "#3b1c8f",
		dark: "#120633",
		light: "#c9b6ff",
		shape: "a round ball full of stars"
	},
	phoenixGem: {
		fill: "#ff4f8b",
		dark: "#7a0f3a",
		light: "#ffe9a8",
		shape: "a crystal rose"
	}
};
/** The glow colours of each rare tier: [main, bright]. */
var TIER_GLOW = {
	uncommon: ["#7dd3fc", "#e0f7ff"],
	rare: ["#c084fc", "#f3e8ff"],
	epic: ["#f472b6", "#ffe4f1"],
	legendary: ["#fbbf24", "#fff7d1"]
};
/**
* One gem, centred on (x, y), about r across from the middle. `shadow` draws it as a dark unknown shape (the Gem Book's
* pages for gems not found yet); `halo` adds a soft light behind it so dark gems show on dark rock.
*/
function drawGem(ctx, gem, x, y, r, opts = {}) {
	const book = opts.book && !opts.shadow ? paintNow("book", gem) : void 0;
	if (book) {
		drawPainting(ctx, book, x, y, r * 2.6);
		return;
	}
	const painted = opts.shadow ? void 0 : paintNow("gems", gem);
	const look = GEM_LOOK[gem];
	const fill = opts.shadow ? "#2b2b3a" : look.fill;
	const dark = opts.shadow ? "#11111a" : look.dark;
	const light = opts.shadow ? "#3a3a4c" : look.light;
	ctx.save();
	if (opts.halo && !opts.shadow) {
		const g = ctx.createRadialGradient(x, y, r * .3, x, y, r * 1.7);
		g.addColorStop(0, "rgba(255,255,255,0.45)");
		g.addColorStop(1, "rgba(255,255,255,0)");
		ctx.fillStyle = g;
		circle(ctx, x, y, r * 1.7);
		ctx.fill();
	}
	if (painted) {
		ctx.shadowColor = "rgba(30,15,0,0.7)";
		ctx.shadowBlur = r * .4;
		drawPainting(ctx, painted, x, y, r * 2.4);
		ctx.shadowBlur = 0;
		sparkleOn(ctx, x, y, r, opts.sparkle);
		ctx.restore();
		return;
	}
	ctx.lineJoin = "round";
	ctx.lineWidth = Math.max(1.5, r * .12);
	ctx.strokeStyle = dark;
	ctx.fillStyle = fill;
	const facet = (pts, colour) => {
		poly(ctx, pts);
		ctx.fillStyle = colour;
		ctx.fill();
	};
	switch (gem) {
		case "quartz": {
			const w = r * .62;
			poly(ctx, [
				[x, y - r],
				[x + w, y - r * .55],
				[x + w, y + r * .6],
				[x, y + r],
				[x - w, y + r * .6],
				[x - w, y - r * .55]
			]);
			ctx.fill();
			ctx.stroke();
			facet([
				[x, y - r],
				[x + w, y - r * .55],
				[x, y - r * .1],
				[x - w, y - r * .55]
			], light);
			ctx.beginPath();
			ctx.moveTo(x, y - r * .1);
			ctx.lineTo(x, y + r);
			ctx.stroke();
			break;
		}
		case "jade":
			ctx.beginPath();
			ctx.ellipse(x, y, r, r * .78, -.25, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = light;
			ctx.globalAlpha *= .8;
			ctx.beginPath();
			ctx.ellipse(x - r * .3, y - r * .28, r * .35, r * .18, -.5, 0, Math.PI * 2);
			ctx.fill();
			break;
		case "amethyst": {
			const spike = (cx, h, w) => {
				poly(ctx, [
					[cx - w, y + r * .85],
					[cx - w, y + r * .85 - h * .6],
					[cx, y + r * .85 - h],
					[cx + w, y + r * .85 - h * .6],
					[cx + w, y + r * .85]
				]);
				ctx.fillStyle = fill;
				ctx.fill();
				ctx.stroke();
				facet([
					[cx, y + r * .85 - h],
					[cx + w, y + r * .85 - h * .6],
					[cx, y + r * .85 - h * .45]
				], light);
			};
			spike(x - r * .5, r * 1.2, r * .3);
			spike(x + r * .5, r * 1.3, r * .3);
			spike(x, r * 1.8, r * .38);
			break;
		}
		case "topaz":
			ctx.beginPath();
			ctx.moveTo(x, y - r);
			ctx.bezierCurveTo(x + r * .35, y - r * .5, x + r * .85, y, x + r * .8, y + r * .35);
			ctx.arc(x, y + r * .3, r * .8, .06, Math.PI - .06);
			ctx.bezierCurveTo(x - r * .85, y, x - r * .35, y - r * .5, x, y - r);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			facet([
				[x, y - r * .75],
				[x + r * .35, y + r * .2],
				[x, y + r * .75],
				[x - r * .35, y + r * .2]
			], light);
			break;
		case "emerald": {
			const w = r * .95, h = r * .7, c = r * .3;
			poly(ctx, [
				[x - w + c, y - h],
				[x + w - c, y - h],
				[x + w, y - h + c],
				[x + w, y + h - c],
				[x + w - c, y + h],
				[x - w + c, y + h],
				[x - w, y + h - c],
				[x - w, y - h + c]
			]);
			ctx.fill();
			ctx.stroke();
			ctx.strokeStyle = light;
			ctx.lineWidth = Math.max(1, r * .08);
			ctx.strokeRect(x - w * .55, y - h * .45, w * 1.1, h * .9);
			break;
		}
		case "sapphire": {
			circle(ctx, x, y, r * .95);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = light;
			const pts = [];
			for (let i = 0; i < 8; i++) {
				const a = i * Math.PI / 4;
				pts.push([x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5]);
			}
			poly(ctx, pts);
			ctx.globalAlpha *= .75;
			ctx.fill();
			ctx.globalAlpha /= .75;
			ctx.strokeStyle = dark;
			ctx.lineWidth = Math.max(1, r * .06);
			for (let i = 0; i < 8; i++) {
				const a = i * Math.PI / 4;
				ctx.beginPath();
				ctx.moveTo(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5);
				ctx.lineTo(x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .95);
				ctx.stroke();
			}
			break;
		}
		case "ruby":
			poly(ctx, [
				[x, y + r],
				[x - r * .98, y - r * .62],
				[x + r * .98, y - r * .62]
			]);
			ctx.fill();
			ctx.stroke();
			facet([
				[x, y - r * .62],
				[x - r * .45, y - r * .62],
				[x, y + r * .25],
				[x + r * .45, y - r * .62]
			], light);
			break;
		case "fireOpal": {
			ctx.beginPath();
			ctx.ellipse(x, y, r * .75, r, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			const flecks = [
				[
					-.3,
					-.4,
					"#ffe14d"
				],
				[
					.25,
					-.1,
					"#ff3d7f"
				],
				[
					-.15,
					.35,
					"#ffe14d"
				],
				[
					.3,
					.45,
					"#7ef0ff"
				],
				[
					0,
					-.7,
					"#ff3d7f"
				]
			];
			if (!opts.shadow) for (const [fx, fy, c] of flecks) {
				ctx.fillStyle = c;
				star$1(ctx, x + fx * r, y + fy * r, r * .18, 4, .4);
				ctx.fill();
			}
			break;
		}
		case "starSapphire":
			ctx.beginPath();
			ctx.arc(x, y + r * .25, r, Math.PI, 0);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = light;
			star$1(ctx, x, y - r * .15, r * .55, 6, .22);
			ctx.fill();
			break;
		case "heartDiamond": {
			heart(ctx, x, y + r * .05, r);
			const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
			g.addColorStop(0, opts.shadow ? "#33334a" : "#ffffff");
			g.addColorStop(.5, fill);
			g.addColorStop(1, opts.shadow ? "#1a1a26" : "#ffb3d4");
			ctx.fillStyle = g;
			ctx.fill();
			ctx.lineWidth = Math.max(2, r * .1);
			ctx.stroke();
			ctx.strokeStyle = opts.shadow ? "#2a2a3a" : "#e98cb6";
			ctx.lineWidth = Math.max(1, r * .05);
			ctx.beginPath();
			ctx.moveTo(x - r * .7, y - r * .35);
			ctx.lineTo(x, y + r * .9);
			ctx.lineTo(x + r * .7, y - r * .35);
			ctx.moveTo(x, y - r * .4);
			ctx.lineTo(x, y + r * .9);
			ctx.stroke();
			break;
		}
		case "moonstone": {
			ctx.beginPath();
			ctx.arc(x, y, r * .95, .55, Math.PI * 2 - .55);
			ctx.arc(x + r * .45, y, r * .7, Math.PI * 2 - 1.05, 1.05, true);
			ctx.closePath();
			const g = ctx.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r);
			g.addColorStop(0, light);
			g.addColorStop(1, fill);
			ctx.fillStyle = g;
			ctx.fill();
			ctx.stroke();
			if (!opts.shadow) {
				ctx.fillStyle = "rgba(147,197,253,0.6)";
				circle(ctx, x - r * .5, y + r * .15, r * .14);
				ctx.fill();
				circle(ctx, x - r * .25, y - r * .5, r * .09);
				ctx.fill();
			}
			break;
		}
		case "sunstone":
			star$1(ctx, x, y, r, 12, .72, 0);
			ctx.fill();
			ctx.stroke();
			circle(ctx, x, y, r * .55);
			ctx.fillStyle = opts.shadow ? fill : "#ff9f1c";
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = light;
			circle(ctx, x - r * .15, y - r * .15, r * .2);
			ctx.fill();
			break;
		case "frostCrystal":
			ctx.lineCap = "round";
			for (let i = 0; i < 6; i++) {
				const a = i * Math.PI / 3 - Math.PI / 2, cx = Math.cos(a), cy = Math.sin(a);
				ctx.lineWidth = Math.max(2, r * .22);
				ctx.strokeStyle = dark;
				ctx.beginPath();
				ctx.moveTo(x, y);
				ctx.lineTo(x + cx * r, y + cy * r);
				ctx.stroke();
				ctx.lineWidth = Math.max(1.2, r * .12);
				ctx.strokeStyle = fill;
				ctx.beginPath();
				ctx.moveTo(x, y);
				ctx.lineTo(x + cx * r * .95, y + cy * r * .95);
				ctx.stroke();
				for (const k of [.45, .7]) {
					const bx = x + cx * r * k, by = y + cy * r * k;
					for (const t of [-.8, .8]) {
						ctx.beginPath();
						ctx.moveTo(bx, by);
						ctx.lineTo(bx + Math.cos(a + t) * r * .28, by + Math.sin(a + t) * r * .28);
						ctx.stroke();
					}
				}
			}
			ctx.fillStyle = light;
			star$1(ctx, x, y, r * .3, 6, .5);
			ctx.fill();
			break;
		case "rainbowOpal":
			ctx.beginPath();
			ctx.ellipse(x, y, r * .95, r * .72, 0, 0, Math.PI * 2);
			if (opts.shadow) ctx.fill();
			else {
				const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
				[
					"#ff6b9a",
					"#ffd166",
					"#7ef29a",
					"#6bc8ff",
					"#b388ff"
				].forEach((c, i) => g.addColorStop(i / 4, c));
				ctx.fillStyle = g;
				ctx.fill();
			}
			ctx.stroke();
			ctx.fillStyle = "rgba(255,255,255,0.55)";
			ctx.beginPath();
			ctx.ellipse(x - r * .3, y - r * .3, r * .4, r * .16, -.4, 0, Math.PI * 2);
			ctx.fill();
			break;
		case "dragonEye":
			ctx.beginPath();
			ctx.moveTo(x - r, y);
			ctx.quadraticCurveTo(x, y - r * 1.15, x + r, y);
			ctx.quadraticCurveTo(x, y + r * 1.15, x - r, y);
			ctx.closePath();
			if (!opts.shadow) {
				const g = ctx.createRadialGradient(x, y, r * .1, x, y, r);
				g.addColorStop(0, light);
				g.addColorStop(.55, fill);
				g.addColorStop(1, dark);
				ctx.fillStyle = g;
			}
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = opts.shadow ? light : "#0b1a0f";
			ctx.beginPath();
			ctx.ellipse(x, y, r * .13, r * .48, 0, 0, Math.PI * 2);
			ctx.fill();
			break;
		case "galaxyGem":
			circle(ctx, x, y, r * .95);
			if (!opts.shadow) {
				const g = ctx.createRadialGradient(x - r * .2, y - r * .2, r * .05, x, y, r);
				g.addColorStop(0, "#f0abfc");
				g.addColorStop(.4, "#6d28d9");
				g.addColorStop(1, "#0f0630");
				ctx.fillStyle = g;
			}
			ctx.fill();
			ctx.stroke();
			if (!opts.shadow) {
				const rnd = decoRandom(77);
				ctx.fillStyle = "#ffffff";
				for (let i = 0; i < 12; i++) {
					const a = rnd() * Math.PI * 2, d = rnd() * r * .8;
					star$1(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.05 + rnd() * .08), 4, .35);
					ctx.fill();
				}
			}
			break;
		case "phoenixGem":
			ctx.strokeStyle = opts.shadow ? fill : "#d9a520";
			ctx.lineWidth = Math.max(1.5, r * .1);
			ctx.beginPath();
			ctx.moveTo(x, y + r * .4);
			ctx.lineTo(x, y + r * 1.05);
			ctx.stroke();
			for (const side of [-1, 1]) {
				ctx.beginPath();
				ctx.ellipse(x + side * r * .32, y + r * .78, r * .3, r * .13, side * -.5, 0, Math.PI * 2);
				ctx.fillStyle = opts.shadow ? fill : "#2fbf6a";
				ctx.fill();
			}
			ctx.strokeStyle = dark;
			ctx.lineWidth = Math.max(1, r * .06);
			for (const [ring, size, petals, turn] of [[
				.55,
				.42,
				6,
				0
			], [
				.32,
				.34,
				5,
				.6
			]]) for (let i = 0; i < petals; i++) {
				const a = i / petals * Math.PI * 2 + turn;
				const px = x + Math.cos(a) * r * ring, py = y - r * .05 + Math.sin(a) * r * ring * .85;
				ctx.beginPath();
				ctx.ellipse(px, py, r * size, r * size * .8, a, 0, Math.PI * 2);
				if (!opts.shadow) {
					const g = ctx.createRadialGradient(x, y, r * .1, px, py, r * size);
					g.addColorStop(0, fill);
					g.addColorStop(.7, "#d81b60");
					g.addColorStop(1, "#ffd36b");
					ctx.fillStyle = g;
				} else ctx.fillStyle = fill;
				ctx.fill();
				ctx.stroke();
			}
			ctx.beginPath();
			ctx.arc(x, y - r * .05, r * .24, 0, Math.PI * 2);
			ctx.fillStyle = opts.shadow ? fill : "#ff9ec4";
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = light;
			ctx.beginPath();
			ctx.ellipse(x - r * .07, y - r * .12, r * .08, r * .12, -.4, 0, Math.PI * 2);
			ctx.fill();
	}
	if (!opts.shadow) sparkleOn(ctx, x, y, r, opts.sparkle);
	ctx.restore();
}
function sparkleOn(ctx, x, y, r, sparkle) {
	if (!sparkle) return;
	ctx.fillStyle = "#ffffff";
	ctx.globalAlpha = Math.max(0, Math.min(1, sparkle));
	star$1(ctx, x + r * .55, y - r * .6, r * .32, 4, .25);
	ctx.fill();
	ctx.globalAlpha = 1;
}
/**
* The light around a rare gem, drawn under it every frame so it can't be missed: a tier-coloured glow that breathes,
* turning light rays, and sparkles that circle it. `still` (reduced motion) keeps just a steady glow.
*/
function drawRareAura(ctx, gem, x, y, r, time, still = false) {
	const tier = rareOf(gem).tier;
	const [main, bright] = TIER_GLOW[tier];
	const big = tier === "legendary" ? 1.4 : tier === "epic" ? 1.2 : 1;
	const pulse = still ? 1 : 1 + Math.sin(time * 3) * .12;
	ctx.save();
	const rays = tier === "legendary" ? 12 : 8;
	const reach = r * 3.4 * big * pulse;
	ctx.globalCompositeOperation = "lighter";
	ctx.globalAlpha = .35;
	for (let i = 0; i < rays; i++) {
		const a = i / rays * Math.PI * 2 + (still ? 0 : time * .6);
		const w = .11;
		const g = ctx.createRadialGradient(x, y, r * .4, x, y, reach);
		g.addColorStop(0, bright);
		g.addColorStop(1, "rgba(255,255,255,0)");
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.moveTo(x, y);
		ctx.arc(x, y, reach, a - w, a + w);
		ctx.closePath();
		ctx.fill();
	}
	ctx.globalAlpha = .9;
	const glow = ctx.createRadialGradient(x, y, r * .2, x, y, r * 2.2 * big * pulse);
	glow.addColorStop(0, bright);
	glow.addColorStop(.35, main);
	glow.addColorStop(1, "rgba(0,0,0,0)");
	ctx.fillStyle = glow;
	circle(ctx, x, y, r * 2.2 * big * pulse);
	ctx.fill();
	if (!still) {
		const k = time * .7 % 1;
		ctx.globalAlpha = (1 - k) * .7;
		ctx.strokeStyle = bright;
		ctx.lineWidth = 2.5;
		circle(ctx, x, y, r * (1.2 + k * 2.2 * big));
		ctx.stroke();
	}
	ctx.globalCompositeOperation = "source-over";
	const n = tier === "legendary" ? 7 : tier === "epic" ? 5 : 4;
	for (let i = 0; i < n; i++) {
		const a = i / n * Math.PI * 2 + (still ? .4 : time * 1.4);
		const d = r * (1.55 + .2 * Math.sin(time * 2 + i));
		const tw = still ? .9 : .5 + .5 * Math.sin(time * 6 + i * 1.7);
		ctx.globalAlpha = .4 + tw * .6;
		ctx.fillStyle = i % 2 ? "#ffffff" : bright;
		star$1(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * .8, r * (.16 + tw * .14), 4, .25, still ? 0 : time);
		ctx.fill();
	}
	ctx.restore();
}
/** A big gleam across a rare gem now and then, drawn on top of it. */
function drawRareGleam(ctx, x, y, r, time) {
	const k = time * .45 % 1;
	if (k > .3) return;
	const t = k / .3;
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	ctx.globalAlpha = Math.sin(t * Math.PI);
	ctx.fillStyle = "#ffffff";
	star$1(ctx, x + r * .45, y - r * .5, r * (.5 + t * .6), 4, .12, t * 1.5);
	ctx.fill();
	ctx.restore();
}
function drawRock(ctx, x, y, r, seed) {
	if (drawPainting(ctx, paintNow("field", r >= 36 ? "rock-big" : seed % 2 ? "rock-medium" : "rock-small"), x, y, r * 2.3)) return;
	const rnd = decoRandom(seed * 7919 + 13);
	const pts = [];
	const n = 9;
	for (let i = 0; i < n; i++) {
		const a = i / n * Math.PI * 2;
		const rr = r * (.82 + rnd() * .22);
		pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * .86]);
	}
	ctx.save();
	poly(ctx, pts);
	const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
	g.addColorStop(0, "#a7a39c");
	g.addColorStop(1, "#5d5953");
	ctx.fillStyle = g;
	ctx.fill();
	ctx.lineWidth = Math.max(2, r * .08);
	ctx.strokeStyle = "#34312d";
	ctx.lineJoin = "round";
	ctx.stroke();
	ctx.strokeStyle = "rgba(40,36,32,0.55)";
	ctx.lineWidth = Math.max(1, r * .05);
	ctx.beginPath();
	ctx.moveTo(x - r * .3, y - r * .2);
	ctx.lineTo(x + r * .05, y + r * .1);
	ctx.lineTo(x + r * .35, y + r * .05);
	ctx.stroke();
	ctx.fillStyle = "rgba(255,255,255,0.25)";
	ctx.beginPath();
	ctx.ellipse(x - r * .35, y - r * .4, r * .25, r * .12, -.4, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}
function drawSack(ctx, x, y, r) {
	if (drawPainting(ctx, paintNow("field", "sack"), x, y - r * .1, r * 2.4)) return;
	ctx.save();
	ctx.lineJoin = "round";
	ctx.beginPath();
	ctx.moveTo(x - r * .35, y - r * .6);
	ctx.bezierCurveTo(x - r * 1.1, y - r * .2, x - r * 1, y + r * .95, x, y + r * .95);
	ctx.bezierCurveTo(x + r * 1, y + r * .95, x + r * 1.1, y - r * .2, x + r * .35, y - r * .6);
	ctx.closePath();
	ctx.fillStyle = "#c4904f";
	ctx.fill();
	ctx.lineWidth = Math.max(2, r * .1);
	ctx.strokeStyle = "#5c3a14";
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(x - r * .35, y - r * .6);
	ctx.lineTo(x - r * .5, y - r);
	ctx.lineTo(x + r * .5, y - r);
	ctx.lineTo(x + r * .35, y - r * .6);
	ctx.closePath();
	ctx.fillStyle = "#b07a3c";
	ctx.fill();
	ctx.stroke();
	ctx.strokeStyle = "#e8c53a";
	ctx.lineWidth = Math.max(2, r * .12);
	ctx.beginPath();
	ctx.moveTo(x - r * .42, y - r * .62);
	ctx.lineTo(x + r * .42, y - r * .62);
	ctx.stroke();
	ctx.fillStyle = "#5c3a14";
	ctx.font = `bold ${Math.round(r * .95)}px system-ui, sans-serif`;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText("?", x, y + r * .25);
	ctx.restore();
}
/** A cave crab, facing `dir` (1 right, −1 left). Its legs scuttle unless `still`. It carries its gem on its back. */
function drawCrab(ctx, x, y, r, time, still, gem, dir = 1) {
	const painted = paintNow("field", "crab");
	if (painted) {
		ctx.save();
		ctx.translate(x, y - (still ? 0 : Math.abs(Math.sin(time * 18)) * r * .08));
		ctx.scale(dir, 1);
		drawPainting(ctx, painted, 0, -r * .1, r * 2.7);
		ctx.restore();
		if (gem) drawGem(ctx, gem, x, y - r * .55, r * .55, { halo: false });
		return;
	}
	ctx.save();
	ctx.translate(x, y);
	ctx.scale(dir, 1);
	const step = still ? 0 : Math.sin(time * 18) * .35;
	ctx.strokeStyle = "#7a1f0c";
	ctx.lineWidth = Math.max(2, r * .12);
	ctx.lineCap = "round";
	for (let i = 0; i < 3; i++) {
		const s = (i % 2 ? step : -step) * r;
		for (const side of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(side * r * .5, r * .1 + i * r * .15);
			ctx.lineTo(side * r * 1.05 + s, r * .55 + i * r * .12);
			ctx.stroke();
		}
	}
	ctx.fillStyle = "#e9542c";
	ctx.strokeStyle = "#7a1f0c";
	ctx.beginPath();
	ctx.ellipse(0, 0, r * .95, r * .6, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	for (const side of [-1, 1]) {
		ctx.beginPath();
		ctx.moveTo(side * r * .6, -r * .3);
		ctx.lineTo(side * r * 1.05, -r * .75);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(side * r * 1.15, -r * .85, r * .28, side > 0 ? -2.2 : -.9, side > 0 ? 1.6 : 4.2);
		ctx.fillStyle = "#e9542c";
		ctx.fill();
		ctx.stroke();
	}
	ctx.fillStyle = "#ffffff";
	for (const ex of [.25, .55]) {
		ctx.beginPath();
		ctx.moveTo(ex * r, -r * .45);
		ctx.lineTo(ex * r, -r * .8);
		ctx.stroke();
		circle(ctx, ex * r, -r * .85, r * .14);
		ctx.fill();
		ctx.stroke();
	}
	ctx.restore();
	if (gem) drawGem(ctx, gem, x, y - r * .55, r * .55, { halo: false });
}
var LOOKS = [
	{
		sky: ["#7cc8f5", "#c9ecff"],
		bands: [
			"#8b5a2b",
			"#7d4f25",
			"#6e4420",
			"#61391b"
		],
		surface: "#4cae4f"
	},
	{
		sky: ["#f6b26b", "#ffe3b3"],
		bands: [
			"#c8703f",
			"#b86236",
			"#a6552e",
			"#934827"
		],
		surface: "#7fa64a"
	},
	{
		sky: ["#9fd3f0", "#e2f4ff"],
		bands: [
			"#8d8473",
			"#7f7665",
			"#706857",
			"#625a4b"
		],
		surface: "#6ea35a"
	},
	{
		sky: null,
		bands: [
			"#2a3350",
			"#232b45",
			"#1d243b",
			"#181e32"
		],
		surface: "#3a4462"
	},
	{
		sky: null,
		bands: [
			"#3b2b57",
			"#33254c",
			"#2b1f41",
			"#241a37"
		],
		surface: "#4d3a6e"
	},
	{
		sky: null,
		bands: [
			"#1f3b55",
			"#1b344c",
			"#172d42",
			"#132638"
		],
		surface: "#2e5272"
	},
	{
		sky: null,
		bands: [
			"#8a7a63",
			"#7c6d57",
			"#6e604c",
			"#605341"
		],
		surface: "#9c8b70"
	},
	{
		sky: null,
		bands: [
			"#5c3a33",
			"#52332d",
			"#472c27",
			"#3d2521"
		],
		surface: "#6e4a40"
	},
	{
		sky: null,
		bands: [
			"#3b1a16",
			"#331512",
			"#2b110f",
			"#230d0b"
		],
		surface: "#4d241e"
	},
	{
		sky: null,
		bands: [
			"#2a1a45",
			"#24163d",
			"#1e1234",
			"#180f2b"
		],
		surface: "#3a2760"
	}
];
/**
* For the levels whose sky reaches below the game's ground: how far down the painting its grass line is, and where its
* ground ends (level 3's drawing stops above the bottom of the paper).
*/
var SURFACE = {
	1: {
		line: .34,
		bottom: 1
	},
	2: {
		line: .36,
		bottom: 1
	},
	3: {
		line: .44,
		bottom: .95
	}
};
/**
* The level's still background (sky or cave roof, the layers of earth, and the decorations that stay put). Gives true
* when it drew the painting, false for the drawn fallback (so the caller can draw again once the painting arrives).
*/
function drawBackground(ctx, cavernOrLevel, big = ctx.canvas.width > 1e3) {
	const drawn = drawBackgroundOf(ctx, artLevel(cavernOrLevel), big);
	const tint = caveTint(cavernOrLevel);
	if (tint) {
		ctx.save();
		ctx.fillStyle = tint;
		ctx.fillRect(-FIELD_W, 0, 3 * FIELD_W, 700);
		ctx.restore();
	}
	return drawn;
}
/**
* Where, side to side in field units, the level's background is drawn: a painting is wider than the field, so it
* carries on past both sides (the full-screen play view shows that, then mirrors it). The drawn fallback is the field.
*/
function backgroundSpan(cavernOrLevel, big) {
	const level = artLevel(cavernOrLevel);
	const painted = paintNow("levels", big ? String(level) : `${level}-800`);
	if (!painted) return {
		x: 0,
		w: FIELD_W
	};
	const k = Math.max(FIELD_W / painted.naturalWidth, 700 / painted.naturalHeight);
	const w = painted.naturalWidth * k;
	return {
		x: (FIELD_W - w) / 2,
		w
	};
}
/**
* The play view's whole-screen background (James, 3 Dec 2026: "graphics full screen"). `ctx` is set to field units,
* and `view` is the part of the window it shows, which reaches past the field on every side. The level's background is
* drawn once at `scale` (pixels per field unit), then carried on past its edges by mirroring it, so the picture runs
* on without a seam: whole copies side to side, the earth below the ground downwards and the sky (or cave roof)
* upwards. Only the field itself holds anything to catch. Gives true when it drew the painting (see drawBackground).
*/
function drawWideBackground(ctx, cavernOrLevel, big, scale, view) {
	const span = backgroundSpan(cavernOrLevel, big);
	const tile = document.createElement("canvas");
	tile.width = Math.max(1, Math.ceil(span.w * scale));
	tile.height = Math.max(1, Math.ceil(700 * scale));
	const t = tile.getContext("2d");
	if (!t) return false;
	t.scale(tile.width / span.w, tile.height / 700);
	t.translate(-span.x, 0);
	const painted = drawBackground(t, cavernOrLevel, big);
	const H = 700, G = 130, tw = span.w, py = tile.height / H;
	const pieces = [];
	for (let m = 0, y = H; y < view.y1; m++, y += 570) pieces.push([
		G,
		570,
		y,
		m % 2 === 0
	]);
	for (let m = 0, y = 0; y > view.y0; m++, y -= G) pieces.push([
		0,
		G,
		y - G,
		m % 2 === 0
	]);
	pieces.push([
		0,
		H,
		0,
		false
	]);
	const first = Math.floor((view.x0 - span.x) / tw), last = Math.floor((view.x1 - span.x) / tw);
	const columns = [];
	for (let i = first; i <= last; i++) if (i !== 0) columns.push(i);
	columns.push(0);
	for (const i of columns) {
		const x = span.x + i * tw, flipX = i % 2 !== 0;
		for (const [sy, sh, dy, flipY] of pieces) {
			ctx.save();
			ctx.translate(x + (flipX ? tw : 0), dy + (flipY ? sh : 0));
			ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
			ctx.drawImage(tile, 0, sy * py, tile.width, sh * py, -.5, -.5, tw + 1, sh + 1);
			ctx.restore();
		}
	}
	if (view.y1 > H) {
		const deep = ctx.createLinearGradient(0, H, 0, 960);
		deep.addColorStop(0, "rgba(20, 13, 8, 0)");
		deep.addColorStop(1, "rgba(20, 13, 8, 0.92)");
		ctx.fillStyle = deep;
		ctx.fillRect(view.x0, H, view.x1 - view.x0, view.y1 - H);
	}
	return painted;
}
function drawBackgroundOf(ctx, level, big) {
	const painted = paintNow("levels", big ? String(level) : `${level}-800`);
	if (painted) {
		const iw = painted.naturalWidth, ih = painted.naturalHeight;
		const k = Math.max(FIELD_W / iw, 700 / ih);
		const w = iw * k, x = (FIELD_W - w) / 2;
		const surface = SURFACE[level];
		if (surface) {
			const { line, bottom } = surface;
			ctx.drawImage(painted, 0, 0, iw, ih * line, x, 0, w, 130);
			ctx.drawImage(painted, 0, ih * line, iw, ih * (bottom - line), x, 130, w, 570);
		} else {
			const h = ih * k;
			ctx.drawImage(painted, x, (700 - h) / 2, w, h);
		}
		return true;
	}
	const look = LOOKS[Math.min(Math.max(level, 1), LOOKS.length) - 1];
	const rnd = decoRandom(level * 104729);
	const W = FIELD_W, H = 700;
	ctx.save();
	if (look.sky) {
		const g = ctx.createLinearGradient(0, 0, 0, 130);
		g.addColorStop(0, look.sky[0]);
		g.addColorStop(1, look.sky[1]);
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, W, 130);
		ctx.fillStyle = "rgba(255,255,255,0.8)";
		for (let i = 0; i < 4; i++) {
			const cx = 80 + i * 260 + rnd() * 60, cy = 30 + rnd() * 30;
			for (let j = 0; j < 3; j++) {
				circle(ctx, cx + j * 22, cy + (j === 1 ? -8 : 0), 16 + (j === 1 ? 6 : 0));
				ctx.fill();
			}
		}
		ctx.fillStyle = level === 2 ? "#d99a55" : "#8cc77a";
		ctx.beginPath();
		ctx.moveTo(0, 100);
		for (let x = 0; x <= W; x += 50) ctx.lineTo(x, 92 - Math.sin(x / 140 + level) * 14);
		ctx.lineTo(W, 130);
		ctx.lineTo(0, 130);
		ctx.fill();
	} else {
		ctx.fillStyle = shade(look.bands[0], -.35);
		ctx.fillRect(0, 0, W, 130);
		ctx.fillStyle = shade(look.bands[0], -.15);
		ctx.beginPath();
		ctx.moveTo(0, 0);
		for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 22 + rnd() * 26 + (x % 120 === 0 ? 20 : 0));
		ctx.lineTo(W, 0);
		ctx.fill();
	}
	const top = 124;
	const bandH = 576 / look.bands.length;
	look.bands.forEach((c, i) => {
		ctx.fillStyle = c;
		ctx.beginPath();
		const y0 = top + i * bandH;
		ctx.moveTo(0, y0 + (i ? Math.sin(i) * 8 : 0));
		for (let x = 0; x <= W; x += 25) ctx.lineTo(x, y0 + (i ? Math.sin(x / 90 + i * 2) * 9 : 0));
		ctx.lineTo(W, H);
		ctx.lineTo(0, H);
		ctx.closePath();
		ctx.fill();
	});
	ctx.fillStyle = look.surface;
	ctx.beginPath();
	ctx.moveTo(0, top);
	for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 120 + Math.sin(x / 33) * 3);
	ctx.lineTo(W, 138);
	ctx.lineTo(0, 138);
	ctx.fill();
	if (look.sky) {
		ctx.strokeStyle = shade(look.surface, .25);
		ctx.lineWidth = 2;
		for (let x = 6; x < W; x += 14) {
			ctx.beginPath();
			ctx.moveTo(x, 126);
			ctx.lineTo(x - 3 + rnd() * 6, 116 - rnd() * 6);
			ctx.stroke();
		}
	} else {
		ctx.fillStyle = "#7a5530";
		ctx.fillRect(PIVOT.x - 120, 114, 240, 14);
		ctx.strokeStyle = "#4a3018";
		ctx.lineWidth = 2;
		for (let x = PIVOT.x - 120; x <= PIVOT.x + 120; x += 30) {
			ctx.beginPath();
			ctx.moveTo(x, 114);
			ctx.lineTo(x, 128);
			ctx.stroke();
		}
	}
	decorate(ctx, level, rnd);
	ctx.restore();
	return false;
}
/** Each place's own still details, kept faint in the middle so gems read clearly on top. */
function decorate(ctx, level, rnd) {
	const W = FIELD_W, H = 700, top = 140;
	const anyX = () => rnd() * W;
	const anyY = () => top + rnd() * 560;
	ctx.save();
	switch (level) {
		case 1:
			ctx.strokeStyle = "rgba(60,35,15,0.55)";
			ctx.lineWidth = 3;
			ctx.lineCap = "round";
			for (let i = 0; i < 14; i++) {
				let x = anyX(), y = top;
				ctx.beginPath();
				ctx.moveTo(x, y);
				for (let j = 0; j < 4; j++) {
					x += -20 + rnd() * 40;
					y += 14 + rnd() * 18;
					ctx.lineTo(x, y);
				}
				ctx.stroke();
			}
			ctx.strokeStyle = "#e48ea0";
			ctx.lineWidth = 5;
			for (let i = 0; i < 4; i++) {
				const x = anyX(), y = anyY();
				ctx.beginPath();
				ctx.moveTo(x, y);
				ctx.quadraticCurveTo(x + 10, y - 8, x + 20, y);
				ctx.quadraticCurveTo(x + 30, y + 8, x + 40, y);
				ctx.stroke();
			}
			pebbles(ctx, rnd, 40, ["rgba(160,120,80,0.6)", "rgba(90,60,30,0.6)"], 3, 8);
			break;
		case 2:
			ctx.strokeStyle = "rgba(255,220,190,0.18)";
			ctx.lineWidth = 3;
			for (let i = 0; i < 10; i++) {
				const y = anyY();
				ctx.beginPath();
				ctx.moveTo(0, y);
				ctx.bezierCurveTo(W / 3, y - 12, 2 * W / 3, y + 12, W, y);
				ctx.stroke();
			}
			ctx.fillStyle = "rgba(240,200,150,0.35)";
			for (let i = 0; i < 8; i++) {
				const x = anyX(), y = anyY();
				ctx.beginPath();
				ctx.ellipse(x, y, 14, 6, rnd() * 3, 0, Math.PI * 2);
				ctx.fill();
			}
			break;
		case 3:
			pebbles(ctx, rnd, 160, [
				"rgba(200,195,180,0.55)",
				"rgba(120,115,105,0.6)",
				"rgba(165,150,120,0.55)"
			], 3, 9);
			ctx.strokeStyle = "rgba(140,190,220,0.25)";
			ctx.lineWidth = 16;
			ctx.beginPath();
			ctx.moveTo(0, 520);
			ctx.bezierCurveTo(300, 470, 650, 600, W, 540);
			ctx.stroke();
			break;
		case 4:
			ctx.strokeStyle = "rgba(160,255,230,0.25)";
			ctx.lineWidth = 1;
			for (let i = 0; i < 40; i++) {
				const x = anyX();
				ctx.beginPath();
				ctx.moveTo(x, 20);
				ctx.lineTo(x, 50 + rnd() * 60);
				ctx.stroke();
			}
			break;
		case 5:
			for (let i = 0; i < 14; i++) crystalCluster(ctx, i % 2 ? W - rnd() * 140 : rnd() * 140, anyY(), 14 + rnd() * 22, rnd, [
				"#c48bff",
				"#ff9ad5",
				"#8fd8ff"
			][i % 3]);
			break;
		case 6:
			ctx.fillStyle = "rgba(60,150,210,0.45)";
			ctx.beginPath();
			ctx.moveTo(0, 640);
			ctx.quadraticCurveTo(160, 620, 280, H);
			ctx.lineTo(0, H);
			ctx.fill();
			ctx.beginPath();
			ctx.moveTo(W, 630);
			ctx.quadraticCurveTo(W - 180, 610, W - 300, H);
			ctx.lineTo(W, H);
			ctx.fill();
			ctx.fillStyle = "rgba(180,220,255,0.15)";
			for (let i = 0; i < 18; i++) {
				const x = anyX();
				ctx.fillRect(x, top + rnd() * 80, 3, 30 + rnd() * 50);
			}
			break;
		case 7:
			ctx.strokeStyle = "rgba(235,222,190,0.55)";
			ctx.lineWidth = 3;
			for (let i = 0; i < 7; i++) {
				const x = anyX(), y = anyY();
				ctx.beginPath();
				for (let a = 0; a < Math.PI * 6; a += .2) {
					const rr = 2 + a * 2.6;
					ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
				}
				ctx.stroke();
			}
			for (let i = 0; i < 6; i++) {
				const x = anyX(), y = anyY(), a = rnd() * 3;
				ctx.save();
				ctx.translate(x, y);
				ctx.rotate(a);
				ctx.fillStyle = "rgba(235,222,190,0.5)";
				ctx.fillRect(-22, -3, 44, 6);
				for (const e of [-22, 22]) {
					circle(ctx, e, -4, 5);
					ctx.fill();
					circle(ctx, e, 4, 5);
					ctx.fill();
				}
				ctx.restore();
			}
			break;
		case 8:
			for (let i = 0; i < 5; i++) {
				const x = anyX(), y = 260 + rnd() * 420;
				const g = ctx.createRadialGradient(x, y, 4, x, y, 60);
				g.addColorStop(0, "rgba(255,170,80,0.45)");
				g.addColorStop(1, "rgba(255,170,80,0)");
				ctx.fillStyle = g;
				circle(ctx, x, y, 60);
				ctx.fill();
			}
			break;
		case 9:
			ctx.strokeStyle = "rgba(255,100,40,0.55)";
			ctx.lineWidth = 3;
			ctx.lineCap = "round";
			for (let i = 0; i < 12; i++) {
				let x = anyX(), y = anyY();
				ctx.beginPath();
				ctx.moveTo(x, y);
				for (let j = 0; j < 5; j++) {
					x += -30 + rnd() * 60;
					y += -10 + rnd() * 30;
					ctx.lineTo(x, y);
				}
				ctx.stroke();
			}
			{
				const g = ctx.createLinearGradient(0, 610, 0, H);
				g.addColorStop(0, "rgba(255,80,20,0)");
				g.addColorStop(1, "rgba(255,80,20,0.6)");
				ctx.fillStyle = g;
				ctx.fillRect(0, 610, W, 90);
			}
			break;
		case 10: {
			const g = ctx.createRadialGradient(PIVOT.x, H, 20, PIVOT.x, H, 420);
			g.addColorStop(0, "rgba(255,200,230,0.55)");
			g.addColorStop(1, "rgba(255,200,230,0)");
			ctx.fillStyle = g;
			ctx.fillRect(0, top, W, 560);
			for (let i = 0; i < 18; i++) crystalCluster(ctx, i % 2 ? W - rnd() * 160 : rnd() * 160, anyY(), 12 + rnd() * 20, rnd, [
				"#ffd1e8",
				"#d6c6ff",
				"#ffffff"
			][i % 3]);
			break;
		}
	}
	ctx.restore();
}
function pebbles(ctx, rnd, n, colours, min, max) {
	for (let i = 0; i < n; i++) {
		ctx.fillStyle = colours[i % colours.length];
		ctx.beginPath();
		ctx.ellipse(rnd() * FIELD_W, 144 + rnd() * 556, min + rnd() * (max - min), min + rnd() * (max - min) * .7, rnd() * 3, 0, Math.PI * 2);
		ctx.fill();
	}
}
function crystalCluster(ctx, x, y, size, rnd, colour) {
	ctx.save();
	ctx.globalAlpha = .55;
	for (let i = 0; i < 3; i++) {
		const a = -.6 + i * .6 + (rnd() - .5) * .3;
		const h = size * (1 + rnd() * .8);
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(a);
		poly(ctx, [
			[-size * .25, 0],
			[-size * .25, -h * .75],
			[0, -h],
			[size * .25, -h * .75],
			[size * .25, 0]
		]);
		ctx.fillStyle = colour;
		ctx.fill();
		ctx.strokeStyle = "rgba(255,255,255,0.6)";
		ctx.lineWidth = 1.5;
		ctx.stroke();
		ctx.restore();
	}
	ctx.restore();
}
/** The moving bits of a place (glow-worms twinkling, steam, bubbles, magma pulsing). With less motion: drawn still. */
function drawAmbient(ctx, cavernOrLevel, time, still) {
	const level = artLevel(cavernOrLevel);
	const t = still ? 0 : time;
	const rnd = decoRandom(level * 31337);
	ctx.save();
	if (cavernOrLevel > 30) {
		const sky = decoRandom(cavernOrLevel * 7919);
		ctx.fillStyle = "#ffffff";
		for (let i = 0; i < 46; i++) {
			const x = sky() * FIELD_W, y = sky() * 700, ph = sky() * 6, size = .8 + sky() * 2;
			ctx.globalAlpha = still ? .6 : .3 + .6 * Math.abs(Math.sin(t * 1.1 + ph));
			if (i % 9 === 0) {
				star$1(ctx, x, y, size * 2.4, 4, .3);
				ctx.fill();
			} else {
				circle(ctx, x, y, size);
				ctx.fill();
			}
		}
	} else if (level === 4) for (let i = 0; i < 70; i++) {
		const x = rnd() * FIELD_W, y = 50 + rnd() * 70, ph = rnd() * 6;
		ctx.globalAlpha = still ? .8 : .45 + .55 * Math.abs(Math.sin(t * 1.3 + ph));
		ctx.fillStyle = "#9dffe6";
		circle(ctx, x, y + 6, 2.4);
		ctx.fill();
	}
	else if (level === 6) {
		ctx.strokeStyle = "rgba(200,235,255,0.5)";
		ctx.lineWidth = 2;
		for (let i = 0; i < 6; i++) {
			const x = (i < 3 ? 40 + i * 60 : FIELD_W - 60 - (i - 3) * 70) + Math.sin(t + i) * 6;
			ctx.beginPath();
			ctx.moveTo(x - 14, 670 + i * 3);
			ctx.quadraticCurveTo(x, 664 + i * 3, x + 14, 670 + i * 3);
			ctx.stroke();
		}
	} else if (level === 8) {
		ctx.fillStyle = "rgba(255,255,255,0.22)";
		for (let i = 0; i < 16; i++) {
			const x = rnd() * FIELD_W, speed = 12 + rnd() * 18;
			const y = 700 - (rnd() * 400 + t * speed) % 570;
			circle(ctx, x + Math.sin(t + i) * 5, y, 5 + rnd() * 6);
			ctx.fill();
		}
	} else if (level === 9) {
		ctx.globalAlpha = still ? .3 : .2 + .15 * Math.sin(t * 2);
		ctx.fillStyle = "#ff5a1f";
		ctx.fillRect(0, 676, FIELD_W, 24);
	} else if (level === 10) {
		ctx.globalAlpha = still ? .6 : .35 + .3 * Math.abs(Math.sin(t));
		ctx.fillStyle = "#ffffff";
		for (let i = 0; i < 24; i++) {
			star$1(ctx, rnd() * FIELD_W, 170 + rnd() * 520, 3 + rnd() * 3, 4, .3);
			ctx.fill();
		}
	}
	ctx.restore();
}
function shade(hex, amount) {
	const n = parseInt(hex.slice(1), 16);
	const f = (c) => Math.max(0, Math.min(255, Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount)));
	return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
}
/** The winch at the top, centred on the rope's start (x, y). `turn` spins the drum while reeling. */
function drawWinch(ctx, x, y, id, turn, time, still) {
	if (drawPainting(ctx, id ? paintNow("winches", id) : paintNow("field", "winch"), x, y - 8, 96, 64)) return;
	ctx.save();
	ctx.translate(x, y);
	ctx.lineJoin = "round";
	ctx.lineCap = "round";
	const legs = () => {
		ctx.strokeStyle = "#4a3018";
		ctx.lineWidth = 7;
		ctx.beginPath();
		ctx.moveTo(-34, 6);
		ctx.lineTo(-48, 130 - y - 8);
		ctx.moveTo(34, 6);
		ctx.lineTo(48, 130 - y - 8);
		ctx.stroke();
	};
	switch (id) {
		case "steam-engine":
			legs();
			ctx.fillStyle = "#3d6b4f";
			ctx.strokeStyle = "#1b2f22";
			ctx.lineWidth = 3;
			ctx.fillRect(-40, -22, 80, 30);
			ctx.strokeRect(-40, -22, 80, 30);
			ctx.fillStyle = "#222";
			ctx.fillRect(18, -46, 12, 26);
			ctx.fillStyle = "rgba(240,240,240,0.7)";
			for (let i = 0; i < 3; i++) {
				const p = still ? .3 * i : (time * .8 + i / 3) % 1;
				circle(ctx, 24 + p * 14, -50 - p * 30, 5 + p * 7);
				ctx.fill();
			}
			drum(ctx, -8, -6, 14, turn, "#c9a227");
			break;
		case "rocket-winch": {
			legs();
			ctx.fillStyle = "#e5e7eb";
			ctx.strokeStyle = "#374151";
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.moveTo(-36, 0);
			ctx.lineTo(24, -14);
			ctx.lineTo(40, 0);
			ctx.lineTo(24, 14);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#ef4444";
			poly(ctx, [
				[-36, 0],
				[-30, -16],
				[-20, -4]
			]);
			ctx.fill();
			poly(ctx, [
				[-36, 0],
				[-30, 16],
				[-20, 4]
			]);
			ctx.fill();
			ctx.fillStyle = "#60a5fa";
			circle(ctx, 12, 0, 5);
			ctx.fill();
			const f = still ? 1 : .8 + Math.sin(time * 30) * .2;
			ctx.fillStyle = "#fbbf24";
			poly(ctx, [
				[-36, -6],
				[-36 - 20 * f, 0],
				[-36, 6]
			]);
			ctx.fill();
			break;
		}
		case "giant-snail":
			ctx.fillStyle = "#a3d977";
			ctx.strokeStyle = "#3f6b1f";
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.ellipse(0, 18, 50, 12, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(40, 12);
			ctx.lineTo(54, -14);
			ctx.moveTo(44, 12);
			ctx.lineTo(62, -10);
			ctx.stroke();
			ctx.fillStyle = "#222";
			circle(ctx, 54, -14, 3);
			ctx.fill();
			circle(ctx, 62, -10, 3);
			ctx.fill();
			ctx.save();
			ctx.rotate(turn);
			ctx.fillStyle = "#d98c3f";
			ctx.strokeStyle = "#7a4314";
			circle(ctx, 0, 0, 24);
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			for (let a = 0; a < Math.PI * 5; a += .2) {
				const rr = a * 1.5;
				ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
			}
			ctx.stroke();
			ctx.restore();
			break;
		case "pirate-ship-wheel":
			legs();
			ctx.save();
			ctx.rotate(turn);
			ctx.strokeStyle = "#7a4a1e";
			ctx.lineWidth = 6;
			circle(ctx, 0, 0, 22);
			ctx.stroke();
			for (let i = 0; i < 8; i++) {
				const a = i * Math.PI / 4;
				ctx.beginPath();
				ctx.moveTo(0, 0);
				ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
				ctx.stroke();
				ctx.fillStyle = "#a8692e";
				circle(ctx, Math.cos(a) * 36, Math.sin(a) * 36, 5);
				ctx.fill();
			}
			ctx.fillStyle = "#c9a227";
			circle(ctx, 0, 0, 7);
			ctx.fill();
			ctx.restore();
			break;
		case "hamster-wheel": {
			legs();
			ctx.save();
			ctx.rotate(turn);
			ctx.strokeStyle = "#94a3b8";
			ctx.lineWidth = 4;
			circle(ctx, 0, 0, 32);
			ctx.stroke();
			ctx.lineWidth = 2;
			for (let i = 0; i < 12; i++) {
				const a = i * Math.PI / 6;
				ctx.beginPath();
				ctx.moveTo(0, 0);
				ctx.lineTo(Math.cos(a) * 32, Math.sin(a) * 32);
				ctx.stroke();
			}
			ctx.restore();
			const hop = still ? 0 : Math.abs(Math.sin(time * 12)) * 3;
			ctx.fillStyle = "#e8b27a";
			ctx.strokeStyle = "#8a5a2a";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.ellipse(0, 18 - hop, 13, 9, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#222";
			circle(ctx, 8, 15 - hop, 2);
			ctx.fill();
			break;
		}
		default:
			legs();
			ctx.fillStyle = "#8b5a2b";
			ctx.strokeStyle = "#4a3018";
			ctx.lineWidth = 3;
			ctx.fillRect(-42, -8, 84, 10);
			ctx.strokeRect(-42, -8, 84, 10);
			drum(ctx, 0, -16, 16, turn, "#9ca3af");
			ctx.strokeStyle = "#374151";
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.moveTo(20, -16);
			ctx.lineTo(20 + Math.cos(turn) * 14, -16 + Math.sin(turn) * 14);
			ctx.stroke();
	}
	ctx.restore();
}
function drum(ctx, x, y, r, turn, colour) {
	ctx.save();
	ctx.translate(x, y);
	ctx.fillStyle = colour;
	ctx.strokeStyle = "#1f2937";
	ctx.lineWidth = 3;
	circle(ctx, 0, 0, r);
	ctx.fill();
	ctx.stroke();
	ctx.rotate(turn);
	ctx.lineWidth = 2;
	for (let i = 0; i < 4; i++) {
		ctx.rotate(Math.PI / 2);
		ctx.beginPath();
		ctx.moveTo(0, 0);
		ctx.lineTo(r * .8, 0);
		ctx.stroke();
	}
	ctx.restore();
}
/** The rope (or chain, vine, laser …) from (x1, y1) to (x2, y2). */
function drawRope(ctx, x1, y1, x2, y2, id, time, still) {
	const dx = x2 - x1, dy = y2 - y1;
	const len = Math.hypot(dx, dy) || 1;
	const tile = paintNow("ropes", id);
	if (tile) {
		const w = 9;
		const step = Math.max(24, Math.min(70, w * tile.naturalHeight / tile.naturalWidth));
		ctx.save();
		ctx.translate(x1, y1);
		ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
		for (let s = 0; s < len; s += step) {
			const part = Math.min(1, (len - s) / step);
			ctx.drawImage(tile, 0, 0, tile.naturalWidth, tile.naturalHeight * part, -9 / 2, s, w, step * part);
		}
		ctx.restore();
		return;
	}
	const ux = dx / len, uy = dy / len;
	const px = -uy, py = ux;
	ctx.save();
	ctx.lineCap = "round";
	const line = (w, c) => {
		ctx.strokeStyle = c;
		ctx.lineWidth = w;
		ctx.beginPath();
		ctx.moveTo(x1, y1);
		ctx.lineTo(x2, y2);
		ctx.stroke();
	};
	const along = (gap, fn) => {
		let i = 0;
		for (let d = gap / 2; d < len; d += gap) fn(x1 + ux * d, y1 + uy * d, i++);
	};
	switch (id) {
		case "rainbow-rope": {
			const colours = [
				"#ef4444",
				"#f97316",
				"#eab308",
				"#22c55e",
				"#3b82f6",
				"#8b5cf6"
			];
			ctx.lineWidth = 6;
			let i = 0;
			for (let d = 0; d < len; d += 12, i++) {
				ctx.strokeStyle = colours[i % 6];
				ctx.beginPath();
				ctx.moveTo(x1 + ux * d, y1 + uy * d);
				ctx.lineTo(x1 + ux * Math.min(len, d + 12), y1 + uy * Math.min(len, d + 12));
				ctx.stroke();
			}
			break;
		}
		case "jungle-vine":
			line(5, "#3f7d2a");
			along(26, (x, y, i) => {
				const s = i % 2 ? 1 : -1;
				ctx.fillStyle = "#5fb83e";
				ctx.beginPath();
				ctx.ellipse(x + px * 8 * s, y + py * 8 * s, 8, 4, Math.atan2(py, px), 0, Math.PI * 2);
				ctx.fill();
			});
			break;
		case "laser-beam":
			line(12 * (still ? 1 : .8 + .2 * Math.sin(time * 20)), "rgba(255,40,80,0.3)");
			line(5, "#ff2d55");
			line(2, "#ffe4ea");
			break;
		case "sausage-chain":
			along(18, (x, y) => {
				ctx.fillStyle = "#b5523b";
				ctx.strokeStyle = "#6b2a1c";
				ctx.lineWidth = 1.5;
				ctx.beginPath();
				ctx.ellipse(x, y, 8.5, 4.5, Math.atan2(uy, ux), 0, Math.PI * 2);
				ctx.fill();
				ctx.stroke();
			});
			break;
		case "spaghetti":
			ctx.strokeStyle = "#f2d16b";
			ctx.lineWidth = 3.5;
			for (const off of [-2, 2]) {
				ctx.beginPath();
				for (let d = 0; d <= len; d += 4) {
					const w = Math.sin(d / 9 + off) * 3.5;
					ctx.lineTo(x1 + ux * d + px * (w + off), y1 + uy * d + py * (w + off));
				}
				ctx.stroke();
			}
			break;
		case "candy-cane":
			line(7, "#ffffff");
			ctx.strokeStyle = "#e11d48";
			ctx.lineWidth = 7;
			for (let d = 0; d < len; d += 16) {
				ctx.beginPath();
				ctx.moveTo(x1 + ux * d, y1 + uy * d);
				ctx.lineTo(x1 + ux * Math.min(len, d + 7), y1 + uy * Math.min(len, d + 7));
				ctx.stroke();
			}
			break;
		case "bike-chain":
			along(10, (x, y, i) => {
				ctx.strokeStyle = i % 2 ? "#374151" : "#6b7280";
				ctx.lineWidth = 2.5;
				ctx.beginPath();
				ctx.ellipse(x, y, 6, 3.5, Math.atan2(uy, ux), 0, Math.PI * 2);
				ctx.stroke();
			});
			break;
		case "squaremander-tail":
			line(6, "#f97316");
			along(26, (x, y, i) => {
				ctx.fillStyle = i % 2 ? "#fde047" : "#fb923c";
				ctx.beginPath();
				ctx.moveTo(x, y - 7);
				ctx.quadraticCurveTo(x + 5, y, x, y + 3);
				ctx.quadraticCurveTo(x - 5, y, x, y - 7);
				ctx.fill();
			});
			break;
		case "vertebra-rope":
			line(3, "#8a7650");
			along(13, (x, y) => {
				ctx.fillStyle = "#f3e6c4";
				ctx.strokeStyle = "#4a3a22";
				ctx.lineWidth = 1.4;
				ctx.beginPath();
				ctx.ellipse(x, y, 5.5, 4, Math.atan2(py, px), 0, Math.PI * 2);
				ctx.fill();
				ctx.stroke();
				ctx.beginPath();
				ctx.moveTo(x - px * 4, y - py * 4);
				ctx.lineTo(x - px * 8, y - py * 8);
				ctx.stroke();
			});
			break;
		case "laser-rope":
			line(10 * (still ? 1 : .8 + .2 * Math.sin(time * 14)), "rgba(60,255,200,0.28)");
			line(4, "#34f5c5");
			line(1.6, "#e0fffa");
			along(34, (x, y, i) => {
				ctx.fillStyle = "#a5f3fc";
				circle(ctx, x + ux * ((time * 60 + i * 7) % 34), y + uy * ((time * 60 + i * 7) % 34), 2.6);
				ctx.fill();
			});
			break;
		case "star-rope":
			line(4, "#facc15");
			along(30, (x, y) => {
				ctx.fillStyle = "#fff7c2";
				star$1(ctx, x, y, 7, 5, .45);
				ctx.fill();
			});
			break;
		case "century-ladder-rope":
			ctx.lineCap = "butt";
			for (const o of [-3.5, 3.5]) {
				ctx.strokeStyle = "#b45309";
				ctx.lineWidth = 3;
				ctx.beginPath();
				ctx.moveTo(x1 + px * o, y1 + py * o);
				ctx.lineTo(x2 + px * o, y2 + py * o);
				ctx.stroke();
			}
			ctx.strokeStyle = "#fcd34d";
			ctx.lineWidth = 1.4;
			for (const o of [-3.5, 3.5]) {
				ctx.beginPath();
				ctx.moveTo(x1 + px * o, y1 + py * o);
				ctx.lineTo(x2 + px * o, y2 + py * o);
				ctx.stroke();
			}
			ctx.strokeStyle = "#facc15";
			ctx.lineWidth = 2.4;
			along(11, (x, y) => {
				ctx.beginPath();
				ctx.moveTo(x - px * 3.5, y - py * 3.5);
				ctx.lineTo(x + px * 3.5, y + py * 3.5);
				ctx.stroke();
			});
			break;
		default:
			line(4, "#7a5a35");
			ctx.strokeStyle = "#4a3420";
			ctx.lineWidth = 1.5;
			along(9, (x, y) => {
				ctx.beginPath();
				ctx.moveTo(x - px * 2 - ux * 2, y - py * 2 - uy * 2);
				ctx.lineTo(x + px * 2 + ux * 2, y + py * 2 + uy * 2);
				ctx.stroke();
			});
	}
	ctx.restore();
}
/**
* The claw head at (x, y), pointing along `angle` (radians; 0 is straight down, positive swings to the right, as in
* the rules). `closed` when it holds something. `size` is about its length in field units.
*/
function drawClaw(ctx, x, y, angle, closed, id, size = 30, time = 0) {
	const painted = id ? paintNow("heads", id) : paintNow("field", "claw");
	if (painted) {
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(-angle);
		ctx.scale(closed ? .62 : 1, closed ? .96 : 1);
		drawPainting(ctx, painted, 0, size * .55, size * 1.2, size * 1.15);
		ctx.restore();
		return;
	}
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(-angle);
	ctx.scale(size / 30, size / 30);
	ctx.lineJoin = "round";
	ctx.lineCap = "round";
	const spread = closed ? .12 : .55;
	const prongs = (colour, dark, tip) => {
		ctx.fillStyle = dark;
		circle(ctx, 0, 2, 7);
		ctx.fill();
		for (const side of [-1, 1]) {
			ctx.save();
			ctx.rotate(side * spread);
			ctx.strokeStyle = dark;
			ctx.lineWidth = 7;
			ctx.beginPath();
			ctx.moveTo(0, 4);
			ctx.lineTo(side * 8, 18);
			ctx.lineTo(side * 2, 30);
			ctx.stroke();
			ctx.strokeStyle = colour;
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.moveTo(0, 4);
			ctx.lineTo(side * 8, 18);
			ctx.lineTo(side * 2, 30);
			ctx.stroke();
			if (tip) {
				ctx.fillStyle = tip;
				circle(ctx, side * 2, 30, 3);
				ctx.fill();
			}
			ctx.restore();
		}
		ctx.fillStyle = colour;
		ctx.strokeStyle = dark;
		ctx.lineWidth = 2.5;
		circle(ctx, 0, 3, 6);
		ctx.fill();
		ctx.stroke();
	};
	switch (id) {
		case "golden-claw":
			prongs("#facc15", "#854d0e", "#fff7c2");
			break;
		case "mole-paw":
			prongs("#c79a6a", "#4a2e14", "#f3d2b0");
			ctx.fillStyle = "#f39ab2";
			circle(ctx, 0, 3, 3);
			ctx.fill();
			break;
		case "worm-hook":
			ctx.strokeStyle = "#5b1838";
			ctx.lineWidth = 8;
			ctx.beginPath();
			ctx.moveTo(0, 2);
			ctx.lineTo(0, 20);
			ctx.arc(-7, 20, 7, 0, closed ? Math.PI * .6 : Math.PI);
			ctx.stroke();
			ctx.strokeStyle = "#f2a6c8";
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.moveTo(0, 2);
			ctx.lineTo(0, 20);
			ctx.arc(-7, 20, 7, 0, closed ? Math.PI * .6 : Math.PI);
			ctx.stroke();
			ctx.fillStyle = "#ffd54a";
			circle(ctx, 0, 2, 5);
			ctx.fill();
			break;
		case "bone-talon":
			prongs("#f1ead2", "#6b5d3d", "#ff7a3d");
			break;
		case "meteor-grabber":
			prongs("#7d76a8", "#16142a", "#ff8a3d");
			ctx.fillStyle = Math.sin(time * 8) > 0 ? "#ff8a3d" : "#ffd54a";
			circle(ctx, 0, 3, 4);
			ctx.fill();
			break;
		case "fractopus-claw":
			prongs("#c084fc", "#581c87", "#f0abfc");
			break;
		case "raptor-claw":
			ctx.fillStyle = "#6b4f2a";
			circle(ctx, 0, 2, 7);
			ctx.fill();
			for (const side of [
				-1,
				0,
				1
			]) {
				ctx.save();
				ctx.rotate(side * (closed ? .1 : .5));
				ctx.fillStyle = "#f3e6c4";
				ctx.strokeStyle = "#4a3a22";
				ctx.lineWidth = 2;
				ctx.lineJoin = "round";
				ctx.beginPath();
				ctx.moveTo(-4, 4);
				ctx.quadraticCurveTo(-5, 22, 6, 34);
				ctx.quadraticCurveTo(4, 20, 4, 4);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
				ctx.restore();
			}
			ctx.fillStyle = "#8a6a3a";
			ctx.strokeStyle = "#4a3a22";
			circle(ctx, 0, 3, 5);
			ctx.fill();
			ctx.stroke();
			break;
		case "rocket-claw":
			for (const side of [
				-1,
				0,
				1
			]) {
				ctx.save();
				ctx.rotate(side * (closed ? .12 : .45));
				ctx.fillStyle = side === 0 ? "#ef4444" : "#cbd5e1";
				ctx.strokeStyle = "#334155";
				ctx.lineWidth = 2;
				ctx.lineJoin = "round";
				ctx.beginPath();
				ctx.moveTo(-4, 6);
				ctx.lineTo(-6, 26);
				ctx.lineTo(0, 34);
				ctx.lineTo(6, 26);
				ctx.lineTo(4, 6);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
				ctx.restore();
			}
			ctx.fillStyle = "#e2e8f0";
			ctx.strokeStyle = "#334155";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.ellipse(0, 2, 7, 10, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#38bdf8";
			circle(ctx, 0, 1, 3);
			ctx.fill();
			ctx.fillStyle = Math.sin(time * 30) > 0 ? "#fb923c" : "#fde047";
			ctx.beginPath();
			ctx.moveTo(-4, -8);
			ctx.lineTo(0, -16 - Math.abs(Math.sin(time * 25)) * 4);
			ctx.lineTo(4, -8);
			ctx.closePath();
			ctx.fill();
			break;
		case "diamond-claw":
			prongs("#e0f2fe", "#0e7490", "#ffffff");
			drawGem(ctx, "heartDiamond", 0, 4, 6);
			break;
		case "ice-crystal-claw":
			for (const side of [
				-1,
				0,
				1
			]) {
				ctx.save();
				ctx.rotate(side * (closed ? .1 : .45));
				poly(ctx, [
					[-4, 2],
					[4, 2],
					[2, 30],
					[0, 34],
					[-2, 30]
				]);
				ctx.fillStyle = "rgba(186,230,253,0.9)";
				ctx.fill();
				ctx.strokeStyle = "#0369a1";
				ctx.lineWidth = 2;
				ctx.stroke();
				ctx.restore();
			}
			break;
		case "dragon-talon":
			for (const side of [
				-1,
				0,
				1
			]) {
				ctx.save();
				ctx.rotate(side * (closed ? .12 : .5));
				ctx.fillStyle = "#7f1d1d";
				ctx.strokeStyle = "#2b0a0a";
				ctx.lineWidth = 2;
				poly(ctx, [
					[-5, 0],
					[5, 0],
					[4, 18],
					[-4, 18]
				]);
				ctx.fill();
				ctx.stroke();
				ctx.fillStyle = "#111";
				ctx.beginPath();
				ctx.moveTo(-4, 18);
				ctx.quadraticCurveTo(8, 26, side >= 0 ? -2 : 2, 34);
				ctx.quadraticCurveTo(2, 26, 4, 18);
				ctx.closePath();
				ctx.fill();
				ctx.restore();
			}
			ctx.fillStyle = "#b91c1c";
			circle(ctx, 0, 0, 7);
			ctx.fill();
			break;
		case "dino-jaw": {
			const open = closed ? .05 : .45;
			for (const side of [-1, 1]) {
				ctx.save();
				ctx.rotate(side * open);
				ctx.fillStyle = "#4ade80";
				ctx.strokeStyle = "#14532d";
				ctx.lineWidth = 2.5;
				ctx.beginPath();
				ctx.moveTo(0, 0);
				ctx.quadraticCurveTo(side * 16, 10, side * 4, 32);
				ctx.lineTo(0, 30);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
				ctx.fillStyle = "#ffffff";
				for (let i = 0; i < 4; i++) {
					const ty = 8 + i * 6;
					poly(ctx, [
						[side * 1, ty],
						[side * 1, ty + 4],
						[-side * 3, ty + 2]
					]);
					ctx.fill();
				}
				ctx.restore();
			}
			ctx.fillStyle = "#111";
			circle(ctx, 5, 4, 2);
			ctx.fill();
			break;
		}
		case "robot-hand":
			ctx.fillStyle = "#9ca3af";
			ctx.strokeStyle = "#1f2937";
			ctx.lineWidth = 2.5;
			ctx.fillRect(-9, -2, 18, 14);
			ctx.strokeRect(-9, -2, 18, 14);
			ctx.fillStyle = "#38bdf8";
			circle(ctx, 0, 5, 3);
			ctx.fill();
			for (const side of [-1, 1]) {
				ctx.save();
				ctx.translate(side * 6, 12);
				ctx.rotate(side * (closed ? -.05 : .35));
				ctx.fillStyle = "#cbd5e1";
				ctx.fillRect(-3, 0, 6, 10);
				ctx.strokeRect(-3, 0, 6, 10);
				ctx.translate(0, 10);
				ctx.rotate(-side * (closed ? .6 : .2));
				ctx.fillRect(-3, 0, 6, 9);
				ctx.strokeRect(-3, 0, 6, 9);
				ctx.restore();
			}
			break;
		case "crab-pincer":
			for (const side of [-1, 1]) {
				ctx.save();
				ctx.rotate(side * (closed ? .05 : .4));
				ctx.fillStyle = "#f97316";
				ctx.strokeStyle = "#7c2d12";
				ctx.lineWidth = 2.5;
				ctx.beginPath();
				ctx.moveTo(0, 2);
				ctx.bezierCurveTo(side * 18, 8, side * 14, 28, side * 1, 32);
				ctx.quadraticCurveTo(side * 6, 18, 0, 10);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
				ctx.restore();
			}
			break;
		case "octopus-arm": {
			ctx.strokeStyle = "#a855f7";
			ctx.lineWidth = 8;
			const curl = closed ? 1.4 : .6;
			ctx.beginPath();
			ctx.moveTo(0, 0);
			for (let i = 1; i <= 12; i++) {
				const t = i / 12;
				ctx.lineTo(Math.sin(t * curl * 3 + (closed ? 0 : Math.sin(time * 3) * .2)) * 10 * t, t * 30);
			}
			ctx.stroke();
			ctx.fillStyle = "#f5d0fe";
			for (let i = 2; i <= 11; i += 3) {
				const t = i / 12;
				circle(ctx, Math.sin(t * curl * 3) * 10 * t + 3, t * 30, 2);
				ctx.fill();
			}
			break;
		}
		case "giant-magnet": {
			ctx.strokeStyle = "#dc2626";
			ctx.lineWidth = 9;
			const w = closed ? 8 : 11;
			ctx.beginPath();
			ctx.moveTo(-w, 26);
			ctx.lineTo(-w, 12);
			ctx.arc(0, 12, w, Math.PI, 0);
			ctx.lineTo(w, 26);
			ctx.stroke();
			ctx.strokeStyle = "#e5e7eb";
			ctx.beginPath();
			ctx.moveTo(-w, 26);
			ctx.lineTo(-w, 32);
			ctx.moveTo(w, 26);
			ctx.lineTo(w, 32);
			ctx.stroke();
			if (closed) {
				ctx.strokeStyle = "rgba(250,204,21,0.8)";
				ctx.lineWidth = 1.5;
				for (const s of [-1, 1]) {
					ctx.beginPath();
					ctx.arc(s * 16, 30, 4, 0, Math.PI * 2);
					ctx.stroke();
				}
			}
			break;
		}
		case "rubber-chicken": {
			ctx.fillStyle = "#fde047";
			ctx.strokeStyle = "#a16207";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.ellipse(0, 18, 8, 13, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			circle(ctx, 0, 4, 6);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#ef4444";
			poly(ctx, [
				[-3, -2],
				[0, -6],
				[3, -2]
			]);
			ctx.fill();
			ctx.fillStyle = "#f97316";
			poly(ctx, [
				[5, 4],
				[11, 6],
				[5, 7]
			]);
			ctx.fill();
			ctx.fillStyle = "#111";
			circle(ctx, 2, 3, 1.3);
			ctx.fill();
			ctx.strokeStyle = "#f97316";
			ctx.lineWidth = 2;
			const k = closed ? 2 : 6;
			ctx.beginPath();
			ctx.moveTo(-3, 30);
			ctx.lineTo(-k, 36);
			ctx.moveTo(3, 30);
			ctx.lineTo(k, 36);
			ctx.stroke();
			break;
		}
		case "giant-fork": {
			ctx.strokeStyle = "#d1d5db";
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.moveTo(0, -2);
			ctx.lineTo(0, 12);
			ctx.stroke();
			const w = closed ? 6 : 10;
			ctx.beginPath();
			ctx.moveTo(-w, 12);
			ctx.lineTo(w, 12);
			ctx.stroke();
			for (let i = 0; i < 4; i++) {
				const tx = -w + i * 2 * w / 3;
				ctx.beginPath();
				ctx.moveTo(tx, 12);
				ctx.lineTo(tx, 32);
				ctx.stroke();
			}
			ctx.strokeStyle = "#6b7280";
			ctx.lineWidth = 1;
			ctx.beginPath();
			ctx.moveTo(-w, 13);
			ctx.lineTo(w, 13);
			ctx.stroke();
			break;
		}
		case "grabby-glove":
			ctx.fillStyle = "#ffffff";
			ctx.strokeStyle = "#1f2937";
			ctx.lineWidth = 2.5;
			ctx.fillRect(-7, -2, 14, 6);
			ctx.strokeRect(-7, -2, 14, 6);
			if (closed) {
				circle(ctx, 0, 16, 11);
				ctx.fill();
				ctx.stroke();
			} else {
				ctx.beginPath();
				ctx.ellipse(0, 14, 10, 11, 0, 0, Math.PI * 2);
				ctx.fill();
				ctx.stroke();
				for (let i = -1; i <= 2; i++) {
					ctx.beginPath();
					ctx.ellipse(i * 5 - 2, 28, 2.6, 6, 0, 0, Math.PI * 2);
					ctx.fill();
					ctx.stroke();
				}
			}
			break;
		default: prongs("#cbd5e1", "#334155");
	}
	ctx.restore();
}
/** Nugget the kiwi, standing on (x, y), `size` tall, in their hat (the yellow hard hat unless the pupil chose one). */
function drawNugget(ctx, x, y, size, hat, pose = "stand", time = 0, still = false, facing = 1) {
	const s = size / 60;
	const bob = still ? 0 : pose === "cheer" ? Math.abs(Math.sin(time * 10)) * 6 : Math.sin(time * 2) * .8;
	const painted = hat ? paintNow("hats", hat) : paintNow("nugget", pose === "stand" ? "wave" : pose);
	if (painted) {
		ctx.save();
		ctx.translate(x, y - bob * s);
		ctx.scale(facing, 1);
		drawPainting(ctx, painted, 0, -size * .62, size * 1.3, size * 1.25);
		ctx.restore();
		return;
	}
	ctx.save();
	ctx.translate(x, y - bob * s);
	ctx.scale(s * facing, s);
	ctx.lineJoin = "round";
	ctx.lineCap = "round";
	ctx.strokeStyle = "#c2763b";
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.moveTo(-6, -10);
	ctx.lineTo(-8, 0);
	ctx.lineTo(-13, 0);
	ctx.moveTo(6, -10);
	ctx.lineTo(5, 0);
	ctx.lineTo(10, 0);
	ctx.stroke();
	ctx.fillStyle = "#8a5a34";
	ctx.strokeStyle = "#4b2e17";
	ctx.lineWidth = 2.5;
	ctx.beginPath();
	ctx.ellipse(0, -24, 20, 16, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	ctx.strokeStyle = "rgba(75,46,23,0.5)";
	ctx.lineWidth = 1.2;
	for (let i = 0; i < 6; i++) {
		ctx.beginPath();
		ctx.moveTo(-14 + i * 5, -30);
		ctx.lineTo(-16 + i * 5, -20);
		ctx.stroke();
	}
	ctx.fillStyle = "#8a5a34";
	ctx.strokeStyle = "#4b2e17";
	ctx.lineWidth = 2.5;
	circle(ctx, 14, -40, 10);
	ctx.fill();
	ctx.stroke();
	ctx.strokeStyle = "#e8c27a";
	ctx.lineWidth = 3.5;
	ctx.beginPath();
	ctx.moveTo(22, -38);
	ctx.quadraticCurveTo(34, pose === "oops" ? -30 : -34, 42, pose === "oops" ? -24 : -30);
	ctx.stroke();
	ctx.fillStyle = "#111";
	circle(ctx, 17, -42, 2);
	ctx.fill();
	ctx.fillStyle = "#fff";
	circle(ctx, 17.6, -42.6, .7);
	ctx.fill();
	const wing = pose === "wave" ? still ? -1.2 : -1.2 + Math.sin(time * 8) * .5 : pose === "point" ? -.4 : pose === "cheer" ? -1.8 : pose === "oops" ? .9 : .3;
	ctx.save();
	ctx.translate(-2, -28);
	ctx.rotate(wing);
	ctx.fillStyle = "#6e4526";
	ctx.beginPath();
	ctx.ellipse(10, 0, 10, 4, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
	drawHat(ctx, 14, -48, hat, time, still);
	ctx.restore();
}
/** A hat sitting on a head whose top is at (x, y), in Nugget's own units. */
function drawHat(ctx, x, y, id, time = 0, still = false) {
	ctx.save();
	ctx.translate(x, y);
	ctx.lineJoin = "round";
	ctx.strokeStyle = "#1f2937";
	ctx.lineWidth = 2;
	switch (id) {
		case "pirate-hat":
			ctx.fillStyle = "#111827";
			ctx.beginPath();
			ctx.moveTo(-16, 2);
			ctx.quadraticCurveTo(0, -24, 16, 2);
			ctx.quadraticCurveTo(0, -4, -16, 2);
			ctx.fill();
			ctx.fillStyle = "#fff";
			circle(ctx, 0, -7, 3);
			ctx.fill();
			break;
		case "crown":
			ctx.fillStyle = "#facc15";
			ctx.strokeStyle = "#854d0e";
			poly(ctx, [
				[-11, 2],
				[-11, -10],
				[-6, -4],
				[0, -14],
				[6, -4],
				[11, -10],
				[11, 2]
			]);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#e11d48";
			circle(ctx, 0, -3, 2.4);
			ctx.fill();
			break;
		case "wizard-hat":
			ctx.fillStyle = "#4338ca";
			poly(ctx, [
				[-13, 2],
				[13, 2],
				[3, -30]
			]);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#fde047";
			star$1(ctx, 0, -10, 4, 5);
			ctx.fill();
			star$1(ctx, 5, -18, 2.4, 5);
			ctx.fill();
			break;
		case "century-party-hat":
			ctx.fillStyle = "#f59e0b";
			ctx.strokeStyle = "#92400e";
			poly(ctx, [
				[-11, 2],
				[11, 2],
				[2, -28]
			]);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#fef3c7";
			ctx.font = "bold 8px sans-serif";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText("100", 1, -7);
			ctx.fillStyle = "#f472b6";
			circle(ctx, 2, -29, 3.2);
			ctx.fill();
			ctx.stroke();
			break;
		case "chefs-hat":
			ctx.fillStyle = "#ffffff";
			ctx.fillRect(-9, -8, 18, 9);
			ctx.strokeRect(-9, -8, 18, 9);
			circle(ctx, -6, -13, 7);
			ctx.fill();
			ctx.stroke();
			circle(ctx, 6, -13, 7);
			ctx.fill();
			ctx.stroke();
			circle(ctx, 0, -18, 8);
			ctx.fill();
			ctx.stroke();
			break;
		case "astronaut-helmet":
			ctx.fillStyle = "rgba(219,234,254,0.55)";
			ctx.strokeStyle = "#e5e7eb";
			ctx.lineWidth = 3;
			circle(ctx, 0, 8, 17);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "rgba(255,255,255,0.7)";
			ctx.beginPath();
			ctx.ellipse(-6, 0, 4, 7, .4, 0, Math.PI * 2);
			ctx.fill();
			break;
		case "top-hat":
			ctx.fillStyle = "#111827";
			ctx.fillRect(-14, -1, 28, 4);
			ctx.fillRect(-9, -20, 18, 20);
			ctx.fillStyle = "#dc2626";
			ctx.fillRect(-9, -6, 18, 4);
			break;
		case "miner-lamp":
			hardHat(ctx);
			ctx.fillStyle = "#fef08a";
			circle(ctx, 9, -6, 3.5);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = still ? "rgba(254,240,138,0.35)" : `rgba(254,240,138,${.25 + .1 * Math.sin(time * 4)})`;
			poly(ctx, [
				[11, -8],
				[36, -16],
				[36, 4],
				[11, -4]
			]);
			ctx.fill();
			break;
		default: hardHat(ctx);
	}
	ctx.restore();
}
function hardHat(ctx) {
	ctx.fillStyle = "#facc15";
	ctx.strokeStyle = "#854d0e";
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.arc(0, 0, 11, Math.PI, 0);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	ctx.fillRect(-15, -1, 30, 3.5);
	ctx.strokeRect(-15, -1, 30, 3.5);
	ctx.beginPath();
	ctx.moveTo(0, -11);
	ctx.lineTo(0, -1);
	ctx.stroke();
}
/** A little colour for each trail and catch effect, for the still glow and the Workshop's icons. */
var EFFECT_COLOUR = {
	sparkles: "#fde047",
	"century-ladder-trail": "#facc15",
	bubbles: "#7dd3fc",
	flames: "#fb923c",
	confetti: "#f472b6",
	"music-notes": "#c4b5fd",
	fireworks: "#f87171",
	"disco-ball": "#e5e7eb",
	"gem-rain": "#34d399",
	"trumpet-fanfare": "#fbbf24",
	"happy-dance": "#fda4af",
	"gem-rain-deluxe": "#a78bfa",
	"amber-trail": "#f59e0b",
	"comet-trail": "#7dd3fc"
};
/**
* The trail behind the claw. `points` are where its tip was (newest last). With less motion it is one small still glow
* at the tip instead.
*/
function drawTrail(ctx, points, id, time, still) {
	if (!id || points.length === 0) return;
	const colour = EFFECT_COLOUR[id] ?? "#ffffff";
	ctx.save();
	if (still) {
		const [x, y] = points[points.length - 1];
		const g = ctx.createRadialGradient(x, y, 2, x, y, 22);
		g.addColorStop(0, colour);
		g.addColorStop(1, "rgba(0,0,0,0)");
		ctx.globalAlpha = .55;
		ctx.fillStyle = g;
		circle(ctx, x, y, 22);
		ctx.fill();
		ctx.restore();
		return;
	}
	const n = points.length;
	points.forEach(([x, y], i) => {
		if (i % 2) return;
		const age = 1 - i / n;
		ctx.globalAlpha = Math.max(0, 1 - age);
		const wob = Math.sin(time * 9 + i) * 4;
		switch (id) {
			case "amber-trail": {
				const a = 1 - age * .5;
				const g = ctx.createRadialGradient(x + wob * .4, y, 0, x + wob * .4, y, 12 * a);
				g.addColorStop(0, "#fff3c4");
				g.addColorStop(.5, "rgba(251,191,36,0.85)");
				g.addColorStop(1, "rgba(217,119,6,0)");
				ctx.fillStyle = g;
				circle(ctx, x + wob * .4, y, 12 * a);
				ctx.fill();
				break;
			}
			case "comet-trail": {
				const a = 1 - age;
				const g = ctx.createRadialGradient(x, y, 0, x, y, 14 * a + 2);
				g.addColorStop(0, "#ffffff");
				g.addColorStop(.4, "rgba(125,211,252,0.85)");
				g.addColorStop(1, "rgba(59,130,246,0)");
				ctx.fillStyle = g;
				circle(ctx, x, y, 14 * a + 2);
				ctx.fill();
				if (i % 6 === 0) {
					ctx.fillStyle = "#fff";
					star$1(ctx, x + wob, y + wob * .5, 3 * a + 1, 4, .3, time * 3 + i);
					ctx.fill();
				}
				break;
			}
			case "infinity-sparks":
				ctx.fillStyle = i % 2 ? "#fb923c" : "#38bdf8";
				star$1(ctx, x + wob * Math.sin(time * 4 + i), y, 6 * (1 - age * .6), 4, .3, time * 3 + i);
				ctx.fill();
				break;
			case "century-ladder-trail":
				ctx.fillStyle = i % 4 ? "#facc15" : "#fff7c2";
				star$1(ctx, x + wob * .6, y, 6 * (1 - age * .6), 5, .4, time * 2 + i);
				ctx.fill();
				break;
			case "sparkles":
				ctx.fillStyle = i % 4 ? "#fde047" : "#ffffff";
				star$1(ctx, x + wob, y, 6 * (1 - age * .6), 4, .3, time * 3 + i);
				ctx.fill();
				break;
			case "bubbles":
				ctx.strokeStyle = "#bae6fd";
				ctx.lineWidth = 1.8;
				circle(ctx, x + wob, y - age * 20, 3 + age * 6);
				ctx.stroke();
				break;
			case "flames":
				ctx.fillStyle = age < .4 ? "#fde047" : "#fb923c";
				circle(ctx, x + wob * .5, y - age * 10, 7 * (1 - age));
				ctx.fill();
				break;
			case "confetti":
				ctx.fillStyle = [
					"#f472b6",
					"#60a5fa",
					"#facc15",
					"#4ade80"
				][i % 4];
				ctx.save();
				ctx.translate(x + wob, y + age * 14);
				ctx.rotate(time * 6 + i);
				ctx.fillRect(-3, -2, 6, 4);
				ctx.restore();
				break;
			case "music-notes": if (i % 6 === 0) musicNote(ctx, x + wob * 2, y - age * 16, 7, "#c4b5fd");
		}
	});
	ctx.restore();
}
function musicNote(ctx, x, y, s, colour) {
	ctx.fillStyle = colour;
	ctx.strokeStyle = colour;
	ctx.lineWidth = s * .25;
	ctx.beginPath();
	ctx.ellipse(x, y, s * .55, s * .4, -.4, 0, Math.PI * 2);
	ctx.fill();
	ctx.beginPath();
	ctx.moveTo(x + s * .5, y);
	ctx.lineTo(x + s * .5, y - s * 1.6);
	ctx.lineTo(x + s * 1.1, y - s * 1.2);
	ctx.stroke();
}
/** Catch effects: little bursts at the winch when a gem comes up. Kept by the play screen and drawn every frame. */
var Effects = class {
	parts = [];
	/** Effects drawn as one shape for a while (disco ball, trumpet, the still glow), with when they end. */
	shows = [];
	/** A gem came up at (x, y) with this catch effect worn (none: a small sparkle). */
	spawn(id, x, y, now, still, gem) {
		if (still) {
			this.shows.push({
				kind: "glow",
				x,
				y,
				start: now,
				until: now + .7
			});
			return;
		}
		const rnd = decoRandom(Math.floor(now * 1e3));
		const burst = (n, speed, colours, kind = "dot", life = .9) => {
			for (let i = 0; i < n; i++) {
				const a = rnd() * Math.PI * 2, v = speed * (.4 + rnd() * .6);
				this.parts.push({
					x,
					y,
					vx: Math.cos(a) * v,
					vy: Math.sin(a) * v - speed * .3,
					life,
					max: life,
					colour: colours[i % colours.length],
					kind,
					gem,
					spin: rnd() * 6
				});
			}
		};
		const rain = (n, big) => {
			const kinds = [
				"quartz",
				"jade",
				"amethyst",
				"topaz",
				"emerald",
				"sapphire",
				"ruby",
				"fireOpal"
			];
			for (let i = 0; i < n; i++) this.parts.push({
				x: 60 + rnd() * (FIELD_W - 120),
				y: -20 - rnd() * 120,
				vx: 0,
				vy: 160 + rnd() * 120,
				life: 2.2,
				max: 2.2,
				colour: "#fff",
				kind: "gem",
				gem: kinds[i % kinds.length],
				spin: big ? 14 : 9
			});
		};
		switch (id) {
			case "fireworks":
				burst(36, 260, [
					"#f87171",
					"#fde047",
					"#60a5fa",
					"#4ade80",
					"#f472b6"
				], "dot", 1.1);
				break;
			case "disco-ball":
				this.shows.push({
					kind: "disco",
					x,
					y: y - 60,
					start: now,
					until: now + 1.6
				});
				break;
			case "gem-rain":
				rain(14, false);
				break;
			case "gem-rain-deluxe":
				rain(26, true);
				burst(20, 180, ["#ffffff", "#c4b5fd"], "star");
				break;
			case "trumpet-fanfare":
				this.shows.push({
					kind: "trumpet",
					x: x + 60,
					y: y - 10,
					start: now,
					until: now + 1.4
				});
				burst(6, 90, ["#fbbf24"], "note", 1.3);
				break;
			case "happy-dance":
				this.shows.push({
					kind: "dance",
					x,
					y,
					start: now,
					until: now + 1.5
				});
				burst(8, 110, ["#fb7185", "#fda4af"], "dot", 1.2);
				break;
			default: burst(12, 140, ["#fde047", "#ffffff"], "star", .7);
		}
	}
	/** A rare gem came up: a much bigger show on top of the worn catch effect. */
	rare(gem, x, y, now, still) {
		const [main, bright] = TIER_GLOW[rareOf(gem).tier];
		const legendary = rareOf(gem).tier === "legendary";
		this.shows.push({
			kind: "rare-ring",
			x,
			y,
			start: now,
			until: now + (still ? 1.2 : 1.6),
			gem
		});
		if (still) return;
		const rnd = decoRandom(Math.floor(now * 977));
		const n = legendary ? 70 : 44;
		for (let i = 0; i < n; i++) {
			const a = rnd() * Math.PI * 2, v = 120 + rnd() * (legendary ? 360 : 260);
			this.parts.push({
				x,
				y,
				vx: Math.cos(a) * v,
				vy: Math.sin(a) * v - 120,
				life: 1.6,
				max: 1.6,
				colour: [
					main,
					bright,
					"#ffffff"
				][i % 3],
				kind: i % 2 ? "star" : "dot",
				spin: rnd() * 6
			});
		}
		for (let i = 0; i < (legendary ? 18 : 10); i++) this.parts.push({
			x: 60 + rnd() * (FIELD_W - 120),
			y: -20 - rnd() * 160,
			vx: 0,
			vy: 150 + rnd() * 120,
			life: 2.6,
			max: 2.6,
			colour: "#fff",
			kind: "gem",
			gem,
			spin: 10 + rnd() * 5
		});
	}
	/** Is Nugget's happy dance on now? */
	dancing(now) {
		return this.shows.some((s) => s.kind === "dance" && now < s.until);
	}
	draw(ctx, dt, now) {
		this.parts = this.parts.filter((p) => (p.life -= dt) > 0);
		this.shows = this.shows.filter((s) => now < s.until);
		ctx.save();
		for (const p of this.parts) {
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			if (p.kind !== "gem") p.vy += 220 * dt;
			ctx.globalAlpha = Math.min(1, p.life / p.max * 1.5);
			if (p.kind === "gem" && p.gem) drawGem(ctx, p.gem, p.x, p.y, p.spin);
			else if (p.kind === "star") {
				ctx.fillStyle = p.colour;
				star$1(ctx, p.x, p.y, 6, 4, .3, p.spin);
				ctx.fill();
			} else if (p.kind === "note") musicNote(ctx, p.x, p.y, 8, p.colour);
			else {
				ctx.fillStyle = p.colour;
				circle(ctx, p.x, p.y, 4);
				ctx.fill();
			}
		}
		ctx.globalAlpha = 1;
		for (const s of this.shows) {
			const k = (now - s.start) / (s.until - s.start);
			if (s.kind === "glow") {
				const g = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, 48);
				g.addColorStop(0, "rgba(253,224,71,0.7)");
				g.addColorStop(1, "rgba(253,224,71,0)");
				ctx.fillStyle = g;
				circle(ctx, s.x, s.y, 48);
				ctx.fill();
			} else if (s.kind === "rare-ring" && s.gem) {
				const [main, bright] = TIER_GLOW[rareOf(s.gem).tier];
				ctx.save();
				ctx.globalCompositeOperation = "lighter";
				for (let i = 0; i < 3; i++) {
					const kk = Math.min(1, k * 1.4 - i * .18);
					if (kk <= 0) continue;
					ctx.globalAlpha = (1 - kk) * .9;
					ctx.strokeStyle = i === 1 ? bright : main;
					ctx.lineWidth = 6 - i * 1.5;
					circle(ctx, s.x, s.y, 20 + kk * 260);
					ctx.stroke();
				}
				const g = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, 120);
				g.addColorStop(0, bright);
				g.addColorStop(1, "rgba(0,0,0,0)");
				ctx.globalAlpha = 1 - k;
				ctx.fillStyle = g;
				circle(ctx, s.x, s.y, 120);
				ctx.fill();
				ctx.restore();
				ctx.globalAlpha = 1;
				drawGem(ctx, s.gem, s.x, s.y - 30 - k * 40, 30 + Math.sin(k * Math.PI) * 14);
			} else if (s.kind === "disco") {
				ctx.strokeStyle = "#9ca3af";
				ctx.lineWidth = 2;
				ctx.beginPath();
				ctx.moveTo(s.x, 0);
				ctx.lineTo(s.x, s.y - 18);
				ctx.stroke();
				ctx.fillStyle = "#d1d5db";
				circle(ctx, s.x, s.y, 18);
				ctx.fill();
				for (let i = 0; i < 10; i++) {
					const a = k * 12 + i * .63;
					ctx.fillStyle = [
						"#f472b6",
						"#60a5fa",
						"#facc15",
						"#4ade80",
						"#a78bfa"
					][i % 5];
					ctx.globalAlpha = .6;
					circle(ctx, s.x + Math.cos(a) * 160, s.y + 80 + Math.sin(a) * 60, 10);
					ctx.fill();
					ctx.globalAlpha = 1;
					ctx.fillRect(s.x + Math.cos(a) * 12 - 3, s.y + Math.sin(a) * 12 - 3, 6, 6);
				}
			} else if (s.kind === "trumpet") {
				ctx.save();
				ctx.translate(s.x, s.y);
				ctx.rotate(-.4 + Math.sin(k * 20) * .08);
				ctx.fillStyle = "#fbbf24";
				ctx.strokeStyle = "#92400e";
				ctx.lineWidth = 2;
				ctx.fillRect(-26, -3, 30, 6);
				ctx.strokeRect(-26, -3, 30, 6);
				poly(ctx, [
					[4, -3],
					[22, -12],
					[22, 12],
					[4, 3]
				]);
				ctx.fill();
				ctx.stroke();
				ctx.restore();
			}
		}
		ctx.restore();
	}
};
/** Where Nugget stands on the play screen (beside the winch, on the grass or the platform). */
var NUGGET_SPOT = {
	x: PIVOT.x + 90,
	y: 124
};
//#endregion
//#region src/games/diamond/art/items.ts
/** An upgrade's icon in a 100-unit box. */
function drawItem(ctx, item, time) {
	const folder = {
		head: "heads",
		winch: "winches",
		hat: "hats",
		trail: "icons",
		catch: "icons"
	}[item.slot];
	if (folder && drawPainting(ctx, paintNow(folder, item.id), 50, 50, 94)) return;
	ctx.save();
	switch (item.slot) {
		case "head":
			drawRope(ctx, 50, 0, 50, 26, void 0, time, true);
			drawClaw(ctx, 50, 26, 0, false, item.id, 56, time);
			break;
		case "rope":
			drawRope(ctx, 50, 0, 50, 72, item.id, time, true);
			drawClaw(ctx, 50, 72, 0, false, void 0, 26);
			break;
		case "trail": {
			const pts = [];
			for (let i = 0; i < 24; i++) pts.push([30 + i * 1.5, 70 - i * 1.5 + Math.sin(i / 3) * 2]);
			ctx.save();
			ctx.translate(46, 54);
			ctx.scale(1.5, 1.5);
			ctx.translate(-50, -50);
			drawTrail(ctx, pts, item.id, 1.3, false);
			ctx.restore();
			drawClaw(ctx, 84, 16, -.8, false, void 0, 24);
			break;
		}
		case "catch":
			catchIcon(ctx, item.id);
			break;
		case "winch":
			ctx.translate(50, 42);
			ctx.scale(.85, .85);
			drawWinch(ctx, 0, 0, item.id, .4, .5, true);
			break;
		case "hat": drawNugget(ctx, 44, 94, 80, item.id, "stand", 0, true);
	}
	ctx.restore();
}
function catchIcon(ctx, id) {
	const colour = EFFECT_COLOUR[id] ?? "#fde047";
	const g = ctx.createRadialGradient(50, 50, 4, 50, 50, 46);
	g.addColorStop(0, colour);
	g.addColorStop(1, "rgba(0,0,0,0)");
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.arc(50, 50, 46, 0, Math.PI * 2);
	ctx.fill();
	switch (id) {
		case "fireworks":
			for (let i = 0; i < 12; i++) {
				const a = i * Math.PI / 6;
				ctx.strokeStyle = [
					"#f87171",
					"#fde047",
					"#60a5fa",
					"#4ade80"
				][i % 4];
				ctx.lineWidth = 4;
				ctx.lineCap = "round";
				ctx.beginPath();
				ctx.moveTo(50 + Math.cos(a) * 12, 50 + Math.sin(a) * 12);
				ctx.lineTo(50 + Math.cos(a) * 34, 50 + Math.sin(a) * 34);
				ctx.stroke();
			}
			break;
		case "disco-ball":
			ctx.fillStyle = "#cbd5e1";
			ctx.strokeStyle = "#475569";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.arc(50, 54, 26, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			for (let x = 30; x < 72; x += 9) for (let y = 34; y < 76; y += 9) {
				ctx.fillStyle = (x + y) % 2 ? "#f8fafc" : "#94a3b8";
				ctx.fillRect(x, y, 7, 7);
			}
			ctx.strokeStyle = "#475569";
			ctx.beginPath();
			ctx.moveTo(50, 4);
			ctx.lineTo(50, 28);
			ctx.stroke();
			break;
		case "gem-rain":
		case "gem-rain-deluxe":
			[
				"ruby",
				"sapphire",
				"emerald",
				"topaz",
				"amethyst"
			].forEach((gem, i) => drawGem(ctx, gem, 20 + i * 15, 24 + i * 23 % 50, id === "gem-rain" ? 9 : 12));
			if (id === "gem-rain-deluxe") drawGem(ctx, "heartDiamond", 50, 60, 14);
			break;
		case "trumpet-fanfare":
			ctx.save();
			ctx.translate(48, 56);
			ctx.rotate(-.4);
			ctx.fillStyle = "#fbbf24";
			ctx.strokeStyle = "#92400e";
			ctx.lineWidth = 2.5;
			ctx.fillRect(-34, -5, 40, 10);
			ctx.strokeRect(-34, -5, 40, 10);
			ctx.beginPath();
			ctx.moveTo(6, -5);
			ctx.lineTo(32, -20);
			ctx.lineTo(32, 20);
			ctx.lineTo(6, 5);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			ctx.restore();
			break;
		case "happy-dance": drawNugget(ctx, 44, 92, 74, void 0, "cheer", 0, true);
	}
}
/**
* The winch with its rope and claw swinging under it, in a 200 × 160 box, wearing `worn`. Used for "try it on" and on
* the level map. With less motion it still swings (the swing is the game) but slowly, with a still glow for trails.
*/
function drawRig(ctx, worn, time, still, trail, nugget = true) {
	const swing = Math.sin(time * (still ? .6 : 1.4)) * .6;
	const len = 92;
	const px = 100, py = 34;
	const tx = px + Math.sin(swing) * len, ty = py + Math.cos(swing) * len;
	trail.push([tx, ty]);
	if (trail.length > 26) trail.shift();
	drawTrail(ctx, trail, worn.trail, time, still);
	drawRope(ctx, px, py, tx, ty, worn.rope, time, still);
	drawClaw(ctx, tx, ty, swing, false, worn.head, 34, time);
	ctx.save();
	ctx.translate(px, py);
	ctx.scale(.8, .8);
	ctx.translate(-100, -34);
	drawWinch(ctx, px, py, worn.winch, time * .5, time, still);
	ctx.restore();
	if (nugget) drawNugget(ctx, 186, 156, 44, worn.hat, "wave", time, still, -1);
}
//#endregion
//#region src/games/diamond/art/jewels.ts
/** Each piece's shape, and the gems set in it (the first is the big one). */
var LOOK = {
	"quartz-ring": {
		kind: "ring",
		gems: ["quartz"],
		metal: "silver"
	},
	"jade-bangle": {
		kind: "bangle",
		gems: ["jade"]
	},
	"amethyst-earrings": {
		kind: "earrings",
		gems: ["amethyst", "quartz"],
		metal: "silver"
	},
	"topaz-brooch": {
		kind: "brooch",
		gems: ["topaz"]
	},
	"emerald-pendant": {
		kind: "pendant",
		gems: ["emerald", "jade"]
	},
	"sapphire-bracelet": {
		kind: "bracelet",
		gems: ["sapphire"],
		metal: "silver"
	},
	"ruby-ring": {
		kind: "ring",
		gems: ["ruby", "amethyst"]
	},
	"fire-opal-hairpin": {
		kind: "hairpin",
		gems: ["fireOpal"]
	},
	"star-sapphire-medal": {
		kind: "medal",
		gems: ["starSapphire", "topaz"]
	},
	"rainbow-necklace": {
		kind: "necklace",
		gems: [
			"quartz",
			"jade",
			"amethyst",
			"topaz",
			"emerald",
			"sapphire",
			"ruby",
			"fireOpal",
			"starSapphire"
		]
	},
	"pounamu-toki": {
		kind: "toki",
		gems: ["jade", "emerald"]
	},
	"monster-charm": {
		kind: "charm",
		gems: ["sapphire"],
		metal: "silver"
	},
	"amber-fossil-locket": {
		kind: "locket",
		gems: ["fireOpal"]
	},
	"meteorite-cufflinks": {
		kind: "cufflinks",
		gems: ["starSapphire"],
		metal: "silver"
	},
	"rare-gem-tiara": {
		kind: "tiara",
		gems: [
			"moonstone",
			"galaxyGem",
			"sunstone"
		],
		metal: "silver"
	},
	"heart-diamond-crown": {
		kind: "crown",
		gems: [
			"heartDiamond",
			"ruby",
			"fireOpal",
			"starSapphire"
		]
	}
};
var METAL = {
	gold: {
		fill: "#f2c24b",
		dark: "#8a5a10"
	},
	silver: {
		fill: "#dfe6ef",
		dark: "#6b7787"
	}
};
function band(c, x, y, rx, ry, w, metal) {
	c.lineWidth = w + 3;
	c.strokeStyle = metal.dark;
	c.beginPath();
	c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
	c.stroke();
	c.lineWidth = w;
	c.strokeStyle = metal.fill;
	c.beginPath();
	c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
	c.stroke();
}
function chain(c, from, to, sag, metal) {
	c.lineWidth = 2;
	c.strokeStyle = metal.dark;
	c.beginPath();
	c.moveTo(...from);
	c.quadraticCurveTo((from[0] + to[0]) / 2, Math.max(from[1], to[1]) + sag, ...to);
	c.stroke();
}
/** Draws a piece centred on (x, y), about `size` across (in the caller's units). */
function drawJewel(c, id, x, y, size, sparkles = 0, time = 0) {
	const painted = paintNow("jewels", id);
	if (painted) drawPainting(c, painted, x, y, size, size);
	else {
		const look = LOOK[id];
		if (!look) return;
		const m = METAL[look.metal ?? "gold"];
		const s = size / 100;
		c.save();
		c.translate(x, y);
		c.scale(s, s);
		c.lineCap = "round";
		c.lineJoin = "round";
		const [g1, g2 = g1] = look.gems;
		switch (look.kind) {
			case "ring":
				band(c, 0, 14, 26, 22, 7, m);
				drawGem(c, g1, 0, -12, 17);
				if (g2 !== g1) {
					drawGem(c, g2, -18, -4, 7);
					drawGem(c, g2, 18, -4, 7);
				}
				break;
			case "bangle":
				band(c, 0, 0, 36, 30, 13, {
					fill: GEM_LOOK[g1].fill,
					dark: GEM_LOOK[g1].dark
				});
				break;
			case "earrings":
				for (const dx of [-20, 20]) {
					chain(c, [dx, -36], [dx, -20], 0, m);
					drawGem(c, g2, dx, -22, 6);
					drawGem(c, g1, dx, 8, 16);
				}
				break;
			case "brooch":
				for (let i = 0; i < 6; i++) {
					const a = i / 6 * Math.PI * 2;
					drawGem(c, g1, Math.cos(a) * 22, Math.sin(a) * 22, 10);
				}
				c.fillStyle = m.fill;
				c.beginPath();
				c.arc(0, 0, 13, 0, Math.PI * 2);
				c.fill();
				drawGem(c, g1, 0, 0, 10);
				break;
			case "pendant":
				chain(c, [-34, -38], [0, -14], 16, m);
				chain(c, [34, -38], [0, -14], 16, m);
				drawGem(c, g2, 0, -14, 6);
				drawGem(c, g1, 0, 12, 20);
				break;
			case "bracelet":
				band(c, 0, 8, 38, 22, 5, m);
				for (let i = 0; i < 5; i++) drawGem(c, g1, -28 + i * 14, 26 - Math.abs(i - 2) * 3, 7);
				break;
			case "hairpin":
				c.lineWidth = 5;
				c.strokeStyle = m.dark;
				c.beginPath();
				c.moveTo(-34, 34);
				c.lineTo(14, -14);
				c.stroke();
				drawGem(c, g1, 18, -18, 18);
				break;
			case "medal":
				c.fillStyle = "#b4417a";
				c.beginPath();
				c.moveTo(-14, -42);
				c.lineTo(14, -42);
				c.lineTo(8, -10);
				c.lineTo(-8, -10);
				c.fill();
				c.fillStyle = m.fill;
				c.strokeStyle = m.dark;
				c.lineWidth = 3;
				c.beginPath();
				c.arc(0, 14, 26, 0, Math.PI * 2);
				c.fill();
				c.stroke();
				drawGem(c, g1, 0, 14, 15);
				break;
			case "necklace":
				chain(c, [-40, -34], [40, -34], 56, m);
				look.gems.forEach((g, i) => {
					const t = i / (look.gems.length - 1);
					drawGem(c, g, -36 + t * 72, -26 + Math.sin(t * Math.PI) * 44, 7);
				});
				break;
			case "toki":
				chain(c, [-30, -40], [0, -24], 10, METAL.gold);
				chain(c, [30, -40], [0, -24], 10, METAL.gold);
				c.fillStyle = GEM_LOOK.jade.fill;
				c.strokeStyle = GEM_LOOK.jade.dark;
				c.lineWidth = 3;
				c.beginPath();
				c.moveTo(-12, -24);
				c.lineTo(12, -24);
				c.lineTo(18, 34);
				c.quadraticCurveTo(0, 42, -18, 34);
				c.closePath();
				c.fill();
				c.stroke();
				break;
			case "charm":
				chain(c, [0, -42], [0, -20], 0, m);
				c.fillStyle = "#7fd0ff";
				c.strokeStyle = "#1d5e8a";
				c.lineWidth = 3;
				c.beginPath();
				c.ellipse(0, 8, 24, 22, 0, 0, Math.PI * 2);
				c.fill();
				c.stroke();
				c.fillStyle = "#123";
				c.beginPath();
				c.arc(-8, 4, 4, 0, Math.PI * 2);
				c.arc(8, 4, 4, 0, Math.PI * 2);
				c.fill();
				drawGem(c, g1, 0, 22, 7);
				break;
			case "locket":
				chain(c, [-30, -40], [0, -22], 12, m);
				c.fillStyle = m.fill;
				c.strokeStyle = m.dark;
				c.lineWidth = 3;
				c.beginPath();
				c.ellipse(0, 8, 24, 28, 0, 0, Math.PI * 2);
				c.fill();
				c.stroke();
				c.fillStyle = "rgba(255,165,40,0.85)";
				c.beginPath();
				c.ellipse(0, 8, 15, 18, 0, 0, Math.PI * 2);
				c.fill();
				c.strokeStyle = "#5a2c00";
				c.lineWidth = 2;
				c.beginPath();
				c.arc(0, 8, 6, .3, 5.2);
				c.stroke();
				break;
			case "cufflinks":
				for (const dx of [-22, 22]) {
					c.fillStyle = "#4a4550";
					c.strokeStyle = m.dark;
					c.lineWidth = 3;
					c.beginPath();
					c.arc(dx, 0, 18, 0, Math.PI * 2);
					c.fill();
					c.stroke();
					drawGem(c, g1, dx, 0, 9);
				}
				break;
			case "tiara":
				c.fillStyle = m.fill;
				c.strokeStyle = m.dark;
				c.lineWidth = 3;
				c.beginPath();
				c.moveTo(-42, 24);
				c.quadraticCurveTo(0, 6, 42, 24);
				c.lineTo(30, -2);
				c.lineTo(15, 12);
				c.lineTo(0, -24);
				c.lineTo(-15, 12);
				c.lineTo(-30, -2);
				c.closePath();
				c.fill();
				c.stroke();
				look.gems.forEach((g, i) => drawGem(c, g, [
					-24,
					0,
					24
				][i], [
					8,
					-8,
					8
				][i], i === 1 ? 11 : 8));
				break;
			case "crown":
				c.fillStyle = m.fill;
				c.strokeStyle = m.dark;
				c.lineWidth = 3;
				c.beginPath();
				c.moveTo(-40, 34);
				c.lineTo(40, 34);
				c.lineTo(44, -14);
				c.lineTo(22, 6);
				c.lineTo(0, -30);
				c.lineTo(-22, 6);
				c.lineTo(-44, -14);
				c.closePath();
				c.fill();
				c.stroke();
				look.gems.slice(1).forEach((g, i) => drawGem(c, g, -26 + i * 26, 24, 6));
				drawGem(c, g1, 0, 4, 14);
		}
		c.restore();
	}
	for (let i = 0; i < sparkles; i++) {
		const a = -Math.PI / 2 + (i - 1) * 1.1;
		const r = size * .48;
		const k = .7 + .3 * Math.sin(time * 4 + i * 2);
		star(c, x + Math.cos(a) * r, y + Math.sin(a) * r, size * .09 * k);
	}
}
function star(c, x, y, r) {
	c.save();
	c.fillStyle = "#fff6b0";
	c.shadowColor = "#ffe066";
	c.shadowBlur = r * 2;
	c.beginPath();
	for (let i = 0; i < 8; i++) {
		const a = i / 8 * Math.PI * 2;
		const d = i % 2 === 0 ? r : r * .35;
		c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
	}
	c.closePath();
	c.fill();
	c.restore();
}
/**
* The piece Nugget wears, small on its chest, drawn over Nugget (drawNugget's x, y and size). It is the piece's own
* picture (painted, once there is one), so there is no separate "wearing" painting to make.
*/
function drawWornJewel(c, id, x, y, size, facing = 1) {
	if (!id || !LOOK[id]) return;
	drawJewel(c, id, x + facing * size * .12, y - size * .38, size * .3);
}
//#endregion
//#region src/games/diamond/HubButtons.tsx
/**
* Diamond Drop covers the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
* the hub and the sound switch sit in the level map's top bar (docs/DIAMOND-MENU-PLAN.md).
*/
function HubLink() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		className: "button button--light-outline dd-btn dd-btn--small dd-hubbtn",
		href: "#/",
		"aria-label": "Back to the Hub",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			children: "⌂"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "dd-hubbtn__word",
			"aria-hidden": "true",
			children: "Hub"
		})]
	});
}
function SoundButton() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "button button--light-outline dd-btn dd-btn--small dd-hubbtn dd-hubbtn--round" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: "button button--light-outline dd-btn dd-btn--small dd-hubbtn dd-hubbtn--round",
		"aria-pressed": soundOn,
		onClick: () => setSoundOn(!soundOn),
		title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			children: soundOn ? "🔊" : "🔇"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "dd-sr",
			children: "Sound"
		})]
	})] });
}
//#endregion
//#region src/games/diamond/art/pets.ts
/**
* Dig Pets, drawn (docs/DIAMOND-PET-PLAN.md). Each pet has three paintings to come (docs/diamond-pet-art/config.json):
* baby (levels 1-2), grown (3-4) and golden (5), in ./paint/pets/<kind>-<stage>.webp, plus the egg. Until a painting
* has downloaded, these simple drawn stand-ins show, so nothing ever breaks.
*/
/** Which painting a pet at this level uses. */
var petStage = (level) => level >= MAX_PET_LEVEL ? "golden" : level >= 3 ? "grown" : "baby";
var GOLD = ["#e0a92a", "#fff0b0"];
/** A Dig Pet centred on (x, y), about `size` tall. */
function drawPet(c, kind, x, y, size, level, time = 0, still = false, mood = "happy") {
	const stage = petStage(level);
	const bob = still || mood === "napping" ? 0 : Math.sin(time * 3) * size * .03;
	if (drawPainting(c, paintNow("pets", `${kind}-${stage}`), x, y + bob, size, size)) {
		if (mood === "napping") drawZzz(c, x + size * .35, y - size * .4, size, time, still);
		return;
	}
	const k = size / 100;
	const [body, belly] = stage === "golden" ? GOLD : petOf(kind).colours;
	const grow = stage === "baby" ? .85 : 1;
	c.save();
	c.translate(x, y + bob);
	c.scale(k * grow, k * grow);
	if (stage === "golden" && !still) {
		c.globalAlpha = .35 + .15 * Math.sin(time * 4);
		c.fillStyle = "#ffe680";
		c.beginPath();
		c.arc(0, 0, 52, 0, Math.PI * 2);
		c.fill();
		c.globalAlpha = 1;
	}
	c.lineWidth = 3;
	c.strokeStyle = "rgba(40,25,10,0.8)";
	const blob = (bx, by, rx, ry, fill) => {
		c.fillStyle = fill;
		c.beginPath();
		c.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2);
		c.fill();
		c.stroke();
	};
	if (kind === "kiwi") {
		blob(0, 10, 34, 28, body);
		c.beginPath();
		c.moveTo(-18, 28);
		c.lineTo(-22, 44);
		c.moveTo(10, 30);
		c.lineTo(12, 44);
		c.stroke();
		c.strokeStyle = "#e8d090";
		c.lineWidth = 4;
		c.beginPath();
		c.moveTo(26, 0);
		c.quadraticCurveTo(48, 6, 56, 22);
		c.stroke();
	} else if (kind === "tuatara") {
		blob(-4, 14, 36, 20, body);
		blob(30, 4, 16, 13, body);
		c.fillStyle = belly;
		for (let i = 0; i < 5; i++) {
			c.beginPath();
			c.moveTo(-30 + i * 12, -4);
			c.lineTo(-24 + i * 12, -14);
			c.lineTo(-18 + i * 12, -4);
			c.fill();
		}
		c.beginPath();
		c.moveTo(-38, 16);
		c.quadraticCurveTo(-56, 20, -50, 34);
		c.stroke();
	} else if (kind === "weta") {
		blob(-10, 12, 30, 18, body);
		blob(22, 6, 14, 12, body);
		c.beginPath();
		c.moveTo(30, -2);
		c.quadraticCurveTo(44, -40, 60, -44);
		c.moveTo(26, -4);
		c.quadraticCurveTo(30, -40, 46, -50);
		for (const lx of [
			-24,
			-8,
			8
		]) {
			c.moveTo(lx, 26);
			c.lineTo(lx - 8, 44);
		}
		c.stroke();
		c.fillStyle = belly;
		for (let i = 0; i < 3; i++) c.fillRect(-30 + i * 14, 4, 6, 14);
	} else {
		blob(0, 8, 26, 34, body);
		blob(4, 14, 16, 24, belly);
		c.fillStyle = "#f2a33a";
		c.beginPath();
		c.moveTo(20, -8);
		c.lineTo(34, -4);
		c.lineTo(20, 0);
		c.fill();
		c.beginPath();
		c.ellipse(-10, 42, 9, 4, 0, 0, Math.PI * 2);
		c.ellipse(10, 42, 9, 4, 0, 0, Math.PI * 2);
		c.fill();
	}
	const ex = kind === "kiwi" ? 16 : kind === "penguin" ? 10 : kind === "weta" ? 26 : 34;
	const ey = kind === "kiwi" ? 0 : kind === "penguin" ? -10 : kind === "weta" ? 2 : 0;
	c.fillStyle = "#1a120a";
	c.strokeStyle = "#1a120a";
	if (mood === "happy") {
		c.beginPath();
		c.arc(ex, ey, 4, 0, Math.PI * 2);
		c.fill();
		c.fillStyle = "#fff";
		c.beginPath();
		c.arc(ex + 1.5, ey - 1.5, 1.4, 0, Math.PI * 2);
		c.fill();
	} else {
		c.lineWidth = 2.5;
		c.beginPath();
		c.moveTo(ex - 4, ey);
		c.lineTo(ex + 4, ey);
		c.stroke();
	}
	c.restore();
	if (mood === "napping") drawZzz(c, x + size * .35, y - size * .4, size, time, still);
}
function drawZzz(c, x, y, size, time, still) {
	c.save();
	c.fillStyle = "#ffffff";
	c.font = `bold ${Math.round(size * .22)}px system-ui, sans-serif`;
	const rise = still ? 0 : time * .6 % 1;
	c.globalAlpha = still ? .9 : 1 - rise;
	c.fillText("z", x, y - rise * size * .2);
	c.font = `bold ${Math.round(size * .16)}px system-ui, sans-serif`;
	c.fillText("z", x + size * .12, y - size * .15 - rise * size * .2);
	c.restore();
}
/** The Pet Egg, centred on (x, y), about `size` tall; it wobbles when ready to hatch. */
function drawPetEgg(c, x, y, size, time = 0, still = false) {
	const wobble = still ? 0 : Math.sin(time * 6) * .08 * Math.max(0, Math.sin(time * 1.3));
	if (paintNow("pets", "egg")) {
		c.save();
		c.translate(x, y);
		c.rotate(wobble);
		drawPainting(c, paintNow("pets", "egg"), 0, 0, size, size);
		c.restore();
		return;
	}
	const k = size / 100;
	c.save();
	c.translate(x, y + 8 * k);
	c.rotate(wobble);
	c.scale(k, k);
	const g = c.createLinearGradient(-30, -45, 30, 45);
	g.addColorStop(0, "#fff7e0");
	g.addColorStop(1, "#e8c98a");
	c.fillStyle = g;
	c.strokeStyle = "rgba(80,50,20,0.8)";
	c.lineWidth = 3;
	c.beginPath();
	c.ellipse(0, 0, 32, 44, 0, 0, Math.PI * 2);
	c.fill();
	c.stroke();
	c.fillStyle = "#7fb3d9";
	for (const [sx, sy, r] of [
		[
			-12,
			-18,
			6
		],
		[
			10,
			-4,
			8
		],
		[
			-6,
			18,
			5
		],
		[
			14,
			22,
			4
		]
	]) {
		c.beginPath();
		c.arc(sx, sy, r, 0, Math.PI * 2);
		c.fill();
	}
	c.restore();
}
/** The glow round a buried thing the pet sniffed out (fades over its last second). */
function drawSniffGlow(c, x, y, r, time, fade, still) {
	c.save();
	const pulse = still ? 1 : 1 + .15 * Math.sin(time * 8);
	c.globalAlpha = Math.max(0, Math.min(1, fade)) * .85;
	c.strokeStyle = "#fff3a0";
	c.lineWidth = 4;
	c.shadowColor = "#ffe066";
	c.shadowBlur = 18;
	c.beginPath();
	c.arc(x, y, (r + 10) * pulse, 0, Math.PI * 2);
	c.stroke();
	c.restore();
}
//#endregion
//#region src/games/diamond/LevelMap.tsx
/**
* The level map, Diamond Drop's main menu (docs/DIAMOND-PLAN.md, section 7; redesigned twice, last in
* docs/DIAMOND-MENU-PLAN.md, "Big dig cards", 17 Dec 2026): a slim top bar with the shortcuts, a big "Keep digging" card
* with the chosen level's painting and Play, and beside it a painted card for each dig (Levels, Monster Dig, Fossil Dig,
* Asteroid Mine) plus the Boss Hall. Tapping a dig shows its ten levels and its boss lair. Before the Monster Dig opens
* there is only one dig, so its levels show straight away.
*/
/** The colour of each level's chamber wall, from the topsoil down to the diamond heart. */
var CHAMBER = [
	"#7d4f25",
	"#b86236",
	"#7f7665",
	"#232b45",
	"#33254c",
	"#1b344c",
	"#7c6d57",
	"#52332d",
	"#331512",
	"#24163d"
];
/** A boss lair's colour, behind its own painting. */
var LAIR = "#1a0906";
/** Where a pupil stands on one level or cavern. */
function levelState(player, now, unlimited, n, double = false) {
	if (isBoss(n)) {
		const b = levelSpec(n).boss;
		const open = bossOpen(player, b.id);
		return {
			passed: open && (player.lifetime.bosses?.[b.id]?.wins ?? 0) > 0,
			isNext: open,
			nextOpen: open,
			stars: 0
		};
	}
	if (isAsteroid(n)) {
		const open = asteroidsOpen(player, now, unlimited, double);
		const deepest = FIRST_ASTEROID - 1 + (player.rocks?.deepest ?? 0);
		return {
			passed: asteroidOpen(player) && n <= deepest,
			isNext: n === open.next,
			nextOpen: open.nextOpen,
			stars: player.rocks?.stars[n - FIRST_ASTEROID] ?? 0
		};
	}
	if (isBed(n)) {
		const open = bedsOpen(player, now, unlimited, double);
		const deepest = FIRST_BED - 1 + (player.beds?.deepest ?? 0);
		return {
			passed: fossilOpen(player) && n <= deepest,
			isNext: n === open.next,
			nextOpen: open.nextOpen,
			stars: player.beds?.stars[n - FIRST_BED] ?? 0
		};
	}
	if (isCavern(n)) {
		const open = cavernsOpen(player, now, unlimited, double);
		const deepest = FIRST_CAVERN - 1 + (player.caves?.deepest ?? 0);
		return {
			passed: digOpen(player) && n <= deepest,
			isNext: n === open.next,
			nextOpen: open.nextOpen,
			stars: player.caves?.stars[n - FIRST_CAVERN] ?? 0
		};
	}
	const open = levelsOpen(player, now, unlimited, double);
	return {
		passed: n <= player.deepest,
		isNext: n === open.next,
		nextOpen: open.nextOpen,
		stars: player.stars[n - 1] ?? 0
	};
}
/** A cavern's sign: a first-form monster that lives there. */
var caveMonster = (spec) => {
	const h = spec.cavern.habitat;
	return (DIG_MONSTERS.find((s) => s.stage === 1 && s.rarity !== "ultra" && (h === "all" ? s.family === [
		"fractopus",
		"squaremander",
		"dozepebble",
		"kilokiwi"
	][spec.level % 4] : s.type === h)) ?? DIG_MONSTERS[0]).id;
};
/** A fossil bed's sign: a bone (the Golden Ammonite on bed 10 is for the Museum, so a bone here too). */
var bedSign = (c, size) => drawBoneShape(c, 50, 50, size, -.5);
/** The tab a boss's lair sits at the bottom of. */
var bossTab = (after) => after >= FIRST_ASTEROID ? "rocks" : after >= FIRST_BED ? "beds" : after >= FIRST_CAVERN ? "dig" : "levels";
/** Each dig on its card: the tab it opens, its name, what its levels are called and what opens it. */
var DIGS = [
	{
		tab: "levels",
		name: "The Dig",
		levels: LEVELS,
		first: 1,
		lock: ""
	},
	{
		tab: "dig",
		name: "Monster Dig",
		levels: CAVERNS,
		first: FIRST_CAVERN,
		lock: "Find the Heart Diamond to open it"
	},
	{
		tab: "beds",
		name: "Fossil Dig",
		levels: BEDS,
		first: FIRST_BED,
		lock: "Pass all 10 caverns to open it"
	},
	{
		tab: "rocks",
		name: "Asteroid Mine",
		levels: ASTEROIDS,
		first: FIRST_ASTEROID,
		lock: "Pass all 10 fossil beds to open it"
	}
];
function LevelMap({ player, now, unlimited = false, double = false, selected, onSelect, onOpen, step, glow, onShowMe, still, prefs, worn, jewel, onPrefs }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus({ preventScroll: true }), []);
	const dig = digOpen(player);
	const fossils = fossilOpen(player);
	const rocks = asteroidOpen(player);
	const isOpen = (t) => t === "levels" ? true : t === "dig" ? dig : t === "beds" ? fossils : rocks;
	const tabOf = (n) => isBoss(n) ? bossTab(levelSpec(n).boss.after) : rocks && isAsteroid(n) ? "rocks" : fossils && isBed(n) ? "beds" : dig && isCavern(n) ? "dig" : "levels";
	const [view, setView] = (0, import_react.useState)("digs");
	const shown = dig ? view : "levels";
	const lastSel = (0, import_react.useRef)(selected);
	(0, import_react.useEffect)(() => {
		if (lastSel.current !== selected && view !== "digs" && tabOf(selected) !== view) setView(tabOf(selected));
		lastSel.current = selected;
	}, [selected]);
	/** The level a pupil most likely wants in a dig: its next one, else the deepest passed. */
	const bestIn = (t) => {
		if (t === "rocks") return asteroidsOpen(player, now, unlimited, double).next ?? FIRST_ASTEROID - 1 + Math.max(1, player.rocks?.deepest ?? 1);
		if (t === "beds") return bedsOpen(player, now, unlimited, double).next ?? FIRST_BED - 1 + Math.max(1, player.beds?.deepest ?? 1);
		if (t === "dig") return cavernsOpen(player, now, unlimited, double).next ?? FIRST_CAVERN - 1 + Math.max(1, player.caves?.deepest ?? 1);
		return levelsOpen(player, now, unlimited, double).next ?? Math.max(1, player.deepest);
	};
	const openDig = (t) => {
		setView(t);
		if (tabOf(selected) !== t) onSelect(bestIn(t));
	};
	const deepestIn = (t) => t === "rocks" ? player.rocks?.deepest ?? 0 : t === "beds" ? player.beds?.deepest ?? 0 : t === "dig" ? player.caves?.deepest ?? 0 : player.deepest;
	const starsIn = (t) => (t === "rocks" ? player.rocks?.stars : t === "beds" ? player.beds?.stars : t === "dig" ? player.caves?.stars : player.stars)?.reduce((a, b) => a + b, 0) ?? 0;
	const settingsRef = (0, import_react.useRef)(null);
	const trail = (0, import_react.useRef)([]);
	const sel = levelState(player, now, unlimited, selected, double);
	const canPlay = sel.passed || sel.isNext && sel.nextOpen;
	const why = sel.isNext && !sel.nextOpen ? `${levelName(selected)} opens tomorrow.` : !canPlay ? `${levelName(selected)} is still locked.` : "";
	const pick = levelSpec(selected);
	const pickPassed = sel.passed;
	const pickNext = sel.isNext;
	const pickLocked = !pickPassed && !pickNext;
	const pickStars = sel.stars;
	const pickArtLevel = artLevel(selected);
	const pickArt = paintFile("levels", `${pickArtLevel}`);
	const pickBoss = pick.boss;
	const pet = activePet(player);
	const showPet = eggsEarned(player) > 0 || petsOf(player).length > 0;
	const petBadge = eggsWaiting(player) > 0 ? "Egg!" : treatOpen(player, nzDate(now)) ? "Treats!" : null;
	const mood = petMood(player, nzDate(now));
	const anyBoss = bossesOpen(player).length > 0;
	const beaten = BOSSES.filter((b) => (player.lifetime.bosses?.[b.boss.id]?.wins ?? 0) > 0).length;
	/** A small picture for a level or a dig: its gem, monster, bone or asteroid. */
	const signOf = (spec, size, className) => spec.asteroid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
		size,
		className,
		draw: (c) => drawAsteroidSign(c, 30)
	}) : spec.bed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
		size,
		className,
		draw: (c) => bedSign(c, 30)
	}) : spec.cavern ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className,
		src: monsterUrl(caveMonster(spec)),
		alt: "",
		width: size,
		height: size
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
		size,
		className,
		draw: (c) => drawGem(c, spec.gem, 50, 52, 38)
	});
	/** A shortcut in the top bar: a picture and a word (just the picture on a phone). Its number key still works, but no
	* number shows on it: James found the numbers confusing (17 Dec 2026). */
	const shortcut = (b, key, icon, word, badge, label) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: `dd-short${glow === b ? " dd-glow" : ""}`,
		"data-key": key,
		onClick: () => onOpen(b),
		"aria-label": label,
		title: label ?? word,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-short__icon",
				"aria-hidden": "true",
				children: icon
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-short__word",
				children: word
			}),
			badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-short__badge",
				children: badge
			})
		]
	});
	/** One level's tile in a dig: its painting, number, name and stars. */
	const tile = (spec) => {
		const n = spec.level;
		const st = levelState(player, now, unlimited, n, double);
		const locked = !st.passed && !st.isNext;
		const tomorrow = st.isNext && !st.nextOpen;
		const state = st.passed ? `passed, ${st.stars} of 3 stars` : tomorrow ? "opens tomorrow" : st.isNext ? "open now" : "locked";
		const deepest = levelNumber(n) === deepestIn(tabOf(n)) && st.passed;
		const art = paintFile("levels", `${artLevel(n)}-800`);
		const tint = caveTint(n);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: `dd-lv${locked ? " is-locked" : ""}${st.passed ? " is-passed" : ""}${selected === n ? " is-selected" : ""}${tomorrow ? " is-tomorrow" : ""}${st.isNext && !tomorrow ? " is-next" : ""}`,
			style: locked ? void 0 : {
				backgroundImage: `${tint ? `linear-gradient(${tint}, ${tint}), ` : ""}url(${art ?? ""})`,
				backgroundColor: CHAMBER[artLevel(n) - 1] ?? LAIR
			},
			onClick: () => onSelect(n),
			"aria-pressed": selected === n,
			"aria-label": `${levelName(n)}, ${spec.place}: ${state}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-lv__num",
					"aria-hidden": "true",
					children: levelNumber(n)
				}),
				deepest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-lv__you",
					"aria-hidden": "true",
					children: "Deepest"
				}),
				!locked && signOf(spec, 30, "dd-lv__sign"),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-lv__name",
					"aria-hidden": "true",
					children: locked ? "🔒" : spec.place
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-lv__state",
					"aria-hidden": "true",
					children: st.passed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["★★★".slice(0, st.stars), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "is-off",
						children: "★★★".slice(0, 3 - st.stars)
					})] }) : tomorrow ? "Tomorrow" : st.isNext ? "Next!" : ""
				})
			]
		}) }, n);
	};
	/** A boss's lair, under its dig's levels, with the boss's face (asleep while locked). */
	const lair = (spec) => {
		const b = spec.boss;
		const open = bossOpen(player, b.id);
		const wins = player.lifetime.bosses?.[b.id]?.wins ?? 0;
		const state = !open ? "locked" : wins ? `beaten ${wins} ${wins === 1 ? "time" : "times"}` : "open: fight it!";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: `dd-lair${open ? "" : " is-locked"}${wins ? " is-passed" : ""}${selected === spec.level ? " is-selected" : ""}`,
			onClick: () => onSelect(spec.level),
			"aria-pressed": selected === spec.level,
			"aria-label": `Boss lair: ${b.name}, ${b.what}: ${state}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
					size: 40,
					className: "dd-lair__face",
					draw: (c, t) => drawBossFace(c, b.id, t, !open, still)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-lair__name",
					"aria-hidden": "true",
					children: open ? `${b.name}’s lair` : "Boss lair"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-lair__state",
					"aria-hidden": "true",
					children: !open ? "🔒 Pass every level above" : wins ? `🏆 × ${wins}` : "Fight!"
				})
			]
		}, spec.level);
	};
	/** A dig's card: its painting, its sign, how far in you are, or what opens it. */
	const digCard = (d) => {
		const open = isOpen(d.tab);
		const deep = deepestIn(d.tab);
		const all = d.levels.length;
		const best = open ? bestIn(d.tab) : d.first;
		const art = paintFile("levels", `${artLevel(open ? best : d.first)}-800`);
		const done = deep >= all;
		const nextWords = done ? "All done!" : `Next: ${levelName(best).toLowerCase()}`;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: `dd-digcard${open ? "" : " is-locked"}${tabOf(selected) === d.tab ? " is-on" : ""}`,
			style: {
				backgroundImage: art ? `url(${art})` : void 0,
				backgroundColor: CHAMBER[artLevel(d.first) - 1] ?? LAIR
			},
			onClick: () => open && openDig(d.tab),
			"aria-disabled": !open,
			"aria-label": open ? `${d.name}: ${deep} of ${all} passed, ${starsIn(d.tab)} stars. ${nextWords}` : `${d.name}: locked. ${d.lock}.`,
			children: [
				open && done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-digcard__done",
					"aria-hidden": "true",
					children: "All done"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-digcard__sign",
					"aria-hidden": "true",
					children: !open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dd-digcard__lock",
						children: "🔒"
					}) : d.tab === "levels" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
						size: 48,
						draw: (c) => drawGem(c, "heartDiamond", 50, 50, 38)
					}) : signOf(d.levels[0], 48)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-digcard__name",
					"aria-hidden": "true",
					children: d.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-digcard__line",
					"aria-hidden": "true",
					children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						deep,
						" of ",
						all
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: done ? `${starsIn(d.tab)} ★` : nextWords })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: d.lock })
				}),
				open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-digcard__bar",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { width: `${Math.round(deep / all * 100)}%` } })
				})
			]
		}, d.tab);
	};
	const shownDig = DIGS.find((d) => d.tab === shown);
	const goalLine = pickBoss ? pickLocked ? `Pass ${levelName(pickBoss.after).toLowerCase()} to wake ${pickBoss.name}` : `Hit a weak spot ${pickBoss.health} times in ${pick.seconds} seconds` : pickNext && !sel.nextOpen ? "Opens tomorrow" : pickNext ? pick.asteroid ? `${spaceGoalWords(pick.asteroid.goal)} in ${pick.seconds} seconds` : pick.bed ? `${bedGoalWords(pick.bed.goal)} in ${pick.seconds} seconds` : pick.cavern ? `${goalWords(pick.cavern.goal)} in ${pick.seconds} seconds` : `Bank ${pick.target} in ${pick.seconds} seconds` : pickPassed ? null : pick.asteroid ? "Pass the asteroids before it to fly out here" : pick.bed ? "Pass the beds above to dig down here" : pick.cavern ? "Pass the caverns above to dig down here" : "Pass the levels above to dig down here";
	const nuggetWords = step.button === "play" && step.level === selected && !pickBoss && sel.nextOpen ? `Your next new ${levelName(selected).split(" ")[0].toLowerCase()} is ready. Good luck!` : step.text;
	const tag = pickBoss ? pickLocked ? "Asleep" : "Boss fight" : pickLocked ? "Locked" : pickPassed ? "Play again" : sel.nextOpen ? "Keep digging" : "Tomorrow";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `dd-map${still ? " is-still" : ""}`,
		"aria-labelledby": "dd-map-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-map__art",
				"aria-hidden": "true",
				children: [
					pickArt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "dd-map__paint",
						src: paintFile("levels", `${pickArtLevel}-800`) ?? pickArt,
						alt: ""
					}, selected) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "dd-map__paint",
						style: { background: CHAMBER[pickArtLevel - 1] ?? LAIR }
					}, selected),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dd-map__shade" }),
					!still && Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dd-spark",
						style: {
							left: `${i * 37 % 100}%`,
							animationDelay: `${i * .83 % 7}s`,
							animationDuration: `${6 + i % 5}s`
						}
					}, i))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "dd-bar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubLink, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "dd-map-title",
						ref: heading,
						tabIndex: -1,
						className: "dd-title",
						children: "Diamond Drop"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "dd-shorts",
						"aria-label": "Diamond Drop places",
						children: [
							shortcut("shop", "1", "🛒", "Shop", player.freeBoost ? "Free!" : null),
							shortcut("bench", "2", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
								size: 26,
								draw: (c) => drawGem(c, "ruby", 50, 52, 34)
							}), "Bench", null, "Jeweller’s Bench"),
							shortcut("book", "3", "📖", dig ? "Books" : "Gem Book"),
							showPet && shortcut("pet", "6", pet ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
								size: 26,
								animate: !still,
								draw: (c, t) => drawPet(c, pet.kind, 50, 55, 80, pet.level, t, still, mood)
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
								size: 26,
								animate: !still,
								draw: (c, t) => drawPetEgg(c, 50, 50, 80, t, still)
							}), "Pet", petBadge),
							shortcut("hall", "4", "🏆", "Hall", null, "Hall of Finders")
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "dd-chip dd-chip--coins",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🪙"
							}),
							" ",
							player.coins,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dd-sr",
								children: " coins"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `button button--light-outline dd-btn dd-btn--small dd-hubbtn dd-hubbtn--round${glow === "how" ? " dd-glow" : ""}`,
						"data-key": "5",
						onClick: () => onOpen("how"),
						"aria-label": "How to play",
						title: "How to play",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "❓"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "dd-settings",
						ref: settingsRef,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "dd-hubbtn dd-hubbtn--round",
							"aria-label": "Settings",
							title: "Settings",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⚙️"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "dd-settings__panel",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "dd-settings__title",
									children: "Settings"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "dd-check",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: still,
										onChange: (e) => onPrefs({
											...prefs,
											lessMotion: e.target.checked
										})
									}), "Less motion (no sparkles or shaking)"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "dd-check",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: prefs.slower,
										onChange: (e) => onPrefs({
											...prefs,
											slower: e.target.checked
										})
									}), "Slower game (more time to aim)"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
									className: "dd-help",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: "Help from Nugget" }), [
										"auto",
										"lots",
										"some",
										"off"
									].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "dd-check",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "radio",
											name: "dd-help",
											checked: prefs.help === h,
											onChange: () => onPrefs({
												...prefs,
												help: h
											})
										}), h === "auto" ? "Less as I get better" : h === "lots" ? "Lots" : h === "some" ? "Some" : "Off"]
									}, h))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "dd-row",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--light dd-btn dd-btn--small",
										onClick: () => {
											onPrefs({
												...prefs,
												guideAgain: true,
												seenTips: [],
												help: prefs.help === "off" ? "auto" : prefs.help
											});
											setView("levels");
											onSelect(1);
										},
										children: "Replay the guide"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--play dd-btn dd-btn--small",
										onClick: () => {
											if (settingsRef.current) settingsRef.current.open = false;
										},
										children: "Done"
									})]
								}),
								prefs.guideAgain && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "dd-small",
									role: "status",
									children: "Nugget will guide your next go at level 1."
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SoundButton, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "button button--light-outline dd-btn dd-btn--small dd-hubbtn dd-hubbtn--round" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, {
				want: "landscape",
				game: "diamond"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `dd-go${pickLocked ? " is-locked" : ""}${pickBoss ? " is-boss" : ""}`,
				children: [
					pickArt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "dd-go__paint",
						src: pickArt,
						alt: "",
						style: { background: `${CHAMBER[pickArtLevel - 1] ?? LAIR} url(${paintFile("levels", `${pickArtLevel}-800`) ?? ""}) center / cover` }
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "dd-go__paint",
						style: { background: CHAMBER[pickArtLevel - 1] ?? LAIR }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dd-go__tag",
						children: tag
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-go__pic",
						"aria-hidden": "true",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
							size: 110,
							box: 200,
							className: "dd-go__rig",
							draw: (c, t) => drawRig(c, worn, t, still, trail.current, false),
							animate: true
						}), pickBoss ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
							size: 120,
							className: `dd-go__gem${still || pickLocked ? "" : " dd-float"}`,
							draw: (c, t) => drawBossFace(c, pickBoss.id, t, pickLocked, still),
							animate: !still && !pickLocked
						}) : pickLocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dd-go__lock",
							children: "🔒"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `dd-go__gem${still ? "" : " dd-float"}`,
							children: signOf(pick, 120)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-go__words",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "dd-go__level",
								children: pickBoss ? `Boss · ${pickBoss.what}` : `${dig ? `${DIGS.find((d) => d.tab === tabOf(selected)).name} · ` : ""}${levelName(selected)}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "dd-go__place",
								children: pickBoss ? pickBoss.name : pickLocked ? "Still locked" : pick.place
							}),
							goalLine ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "dd-go__goal",
								children: goalLine
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "dd-go__goal dd-go__stars",
								"aria-label": `${pickStars} of 3 stars`,
								children: ["★★★".slice(0, pickStars), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "is-off",
									children: "★★★".slice(0, 3 - pickStars)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: `button button--play dd-btn dd-btn--big dd-go__play${glow === "play" ? " dd-glow" : ""}`,
								"data-key": "enter",
								onClick: () => onOpen("play"),
								disabled: !canPlay,
								"aria-describedby": why ? "dd-why" : void 0,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "▶ "
								}), playWords(selected)]
							}),
							why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								id: "dd-why",
								className: "dd-why",
								children: why
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "dd-nugget",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
										size: 52,
										className: "dd-nugget__kiwi",
										draw: (c, t) => {
											drawNugget(c, 46, 96, 82, worn.hat, glow ? "point" : "wave", t, still);
											drawWornJewel(c, jewel, 46, 96, 82);
										},
										animate: !still
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "dd-nugget__text",
										"aria-live": "polite",
										children: nuggetWords
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dd-nugget__show",
										onClick: onShowMe,
										children: "Show me"
									})
								]
							})
						]
					})
				]
			}, selected),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-digs",
				children: shown === "digs" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-digs__head",
						children: "Pick a dig"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "dd-digs__grid",
						children: DIGS.map(digCard)
					}),
					anyBoss && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `dd-bosses${glow === "bosses" ? " dd-glow" : ""}`,
						"data-key": "7",
						onClick: () => onOpen("bosses"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dd-bosses__faces",
								"aria-hidden": "true",
								children: BOSSES.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
									size: 36,
									draw: (c, t) => drawBossFace(c, b.boss.id, t, !bossOpen(player, b.boss.id), still)
								}, b.level))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dd-bosses__name",
								children: "Boss Hall"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "dd-bosses__count",
								children: [
									beaten,
									" of ",
									BOSSES.length,
									" beaten"
								]
							})
						]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-digs__top",
						children: [
							dig && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "button button--light-outline dd-btn dd-btn--small dd-hubbtn dd-back",
								onClick: () => setView("digs"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "← "
								}), "All digs"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "dd-digs__title",
								children: shownDig.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "dd-digs__deepest",
								children: ["Deepest: ", deepestIn(shown) || "not yet"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "dd-lvs",
						"aria-label": `${shownDig.name}: the levels`,
						children: shownDig.levels.map(tile)
					}),
					shown === "levels" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-heart",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
							size: 34,
							className: still ? void 0 : "dd-pulse",
							draw: (c) => drawGem(c, "heartDiamond", 50, 50, 38, { halo: true })
						}), player.lifetime.found > 0 ? "The Heart Diamond: found!" : `The Heart Diamond waits at the bottom of level ${LAST_LEVEL}.`]
					}),
					BOSSES.filter((spec) => bossTab(spec.boss.after) === shown).map(lair)
				] })
			})
		]
	});
}
//#endregion
//#region src/games/diamond/StarChart.tsx
/**
* The Star Chart (docs/DIAMOND-ASTEROID-PLAN.md): one page for each of the Asteroid Mine's 12 space finds, kept for good
* (`lifetime.space`). A found page has its picture, count, first date and a real space fact; an unfound one is a dark
* outline with its tier and the asteroid it turns up from. The Shooting Stars caught are counted at the top.
*/
var prettyDate$4 = (date) => (/* @__PURE__ */ new Date(`${date}T12:00:00Z`)).toLocaleDateString("en-NZ", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC"
});
function ChartPage({ f, page, index }) {
	const found = !!page && page.count > 0;
	const asteroid = f.from - FIRST_ASTEROID + 1;
	const hidden = !found && f.id === "starHeart";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: `dd-rb__page${found ? " is-found" : " is-locked"}`,
		style: {
			["--tier"]: SPACE_TIER_COLOUR[f.tier],
			["--i"]: index
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "dd-rb__pic",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
				size: 96,
				animate: found,
				label: found ? f.name : "A space find not found yet",
				draw: (c, t) => drawSpaceFind(c, f.id, f.tier, 50, 50, 26, t, !found, !found)
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-rb__body",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "dd-rb__name",
					children: hidden ? "???" : f.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-rb__tier",
					children: SPACE_RULES[f.tier].name
				}),
				found ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "dd-rb__count",
					children: [
						"Found ×",
						page.count,
						" · first on ",
						prettyDate$4(page.first)
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-rb__about",
					children: f.about
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "dd-small dd-rb__hint",
					children: ["Not found yet. ", f.id === "starHeart" ? "Deep in the last asteroid." : `Found from asteroid ${asteroid}.`]
				})
			]
		})]
	});
}
function StarChart({ player }) {
	const chart = player.lifetime.space ?? {};
	const kinds = chartKinds(chart);
	const stars = player.lifetime.shootingStars ?? 0;
	const nextCup = STAR_CHART_CUP_STEPS.find((n) => n > kinds);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-rb",
		"aria-labelledby": "dd-sc-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-mb__head",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-mb__cover",
				"aria-hidden": "true",
				children: "🔭"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "dd-sc-title",
					className: "dd-rarebook__title",
					children: "The Star Chart"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "dd-rarebook__lede",
					children: ["Every kind of space find you bring up from the Asteroid Mine goes here for good, even after a New Season.", nextCup ? ` Find ${nextCup} kinds for the next Star Chart Trophy.` : " The Star Chart is full!"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dd-rarebook__count",
					role: "img",
					"aria-label": `${kinds} of ${SPACE_IDS.length} found`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "dd-rarebook__bar",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { width: `${kinds / SPACE_IDS.length * 100}%` } })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						kinds,
						" of ",
						SPACE_IDS.length,
						" found"
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "dd-small",
					children: ["🌠 Shooting Stars caught: ", stars]
				})
			] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "dd-rb__grid",
			children: SPACE_FINDS.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartPage, {
				f,
				page: chart[f.id],
				index: i
			}, f.id))
		})]
	});
}
//#endregion
//#region src/games/diamond/BossEnd.tsx
/**
* The end of a Burrow Boss fight (docs/DIAMOND-BOSS-PLAN.md): the boss runs off dizzy and drops its Boss Chest (today's
* first win), or it's still standing (a share of the chest's coins for the hits landed). Everything shown is what the
* server's replay said.
*/
function BossEnd({ ended, againLabel, onAgain, onMap, onShop, onBossHall }) {
	const r = ended.result;
	const spec = levelSpec(r.level);
	const b = spec.boss;
	const fight = r.boss ?? {
		hits: 0,
		free: 0,
		health: b.health,
		left: 0
	};
	const w = ended.boss;
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const share = Math.round(REPLAY_COIN_SHARE * 100);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-page dd-end",
		"aria-labelledby": "dd-end-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "dd-end-title",
				ref: heading,
				tabIndex: -1,
				className: "dd-title",
				children: r.passed ? `You beat ${b.name}!` : `${b.name} is still standing!`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-soft",
				children: [
					b.what[0].toUpperCase(),
					b.what.slice(1),
					" · ",
					spec.place
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-boss-end",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
					size: 150,
					animate: true,
					label: r.passed ? `${b.name}, dizzy` : b.name,
					draw: (c, t) => drawBoss(c, b.id, 50, 58, 30, t, false, 1, r.passed)
				}), r.passed && w?.counted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-boss-end__chest",
					"aria-hidden": "true",
					children: "🎁"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Hits: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: fight.hits }),
						" of ",
						fight.health,
						fight.free > 0 ? ` (${fight.free} after the 12 questions)` : "",
						"."
					] }),
					r.questions > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Strike! questions: ",
						r.held,
						" of ",
						r.questions,
						" right."
					] }),
					r.passed && w?.seconds !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"You won in ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: w.seconds }),
						" seconds.",
						w.record ? " A new fastest time!" : ""
					] }),
					r.passed && w?.counted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-earned",
						role: "status",
						children: [
							"Boss Chest: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ended.coins }),
							" coins!"
						]
					}) : r.passed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"You’ve opened ",
						b.name,
						"’s Boss Chest today, so this rematch keeps ",
						share,
						"% of it: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ended.coins }),
						" coins. The chest is back tomorrow."
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Your hits were worth ",
						r.coins,
						" coins, and a fight that falls short keeps ",
						share,
						"%: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ended.coins }),
						". Try again!"
					] }),
					w?.first && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-earned",
						role: "status",
						children: [
							"First win! The ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: itemOf(b.claw)?.name ?? b.claw }),
							" claw look is yours (in the Shop)."
						]
					}),
					ended.points > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"+",
						ended.points,
						" ",
						ended.points === 1 ? "point" : "points",
						" for the hub."
					] }),
					ended.earned.filter((id) => id !== b.claw).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-earned",
						role: "status",
						children: [
							"New claw looks for you (in the Shop): ",
							ended.earned.filter((id) => id !== b.claw).map((id) => itemOf(id)?.name ?? id).join(", "),
							"!"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-row",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--play dd-btn",
						"data-key": "enter",
						onClick: onAgain,
						children: againLabel
					}),
					onBossHall && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light dd-btn",
						onClick: onBossHall,
						children: "Boss Hall"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light dd-btn",
						onClick: onShop,
						children: "Shop"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light-outline dd-btn",
						"data-key": "esc",
						onClick: onMap,
						children: "Level map"
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/diamond/MonsterBook.tsx
/**
* The Monster Book (docs/DIAMOND-MONSTERS-PLAN.md): a page for each of the 75 Maths Monsters forms, grouped by tier,
* with its shiny page beside it once one is caught. Kept for good. Pictures are Maths Monsters' own paintings.
*/
var prettyDate$3 = (date) => (/* @__PURE__ */ new Date(`${date}T12:00:00Z`)).toLocaleDateString("en-NZ", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC"
});
function MonsterBook({ book }) {
	const kinds = bookKinds(book);
	const shinies = bookShinies(book);
	const nextCup = MONSTER_CUP_STEPS.find((n) => n > kinds);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-mb",
		"aria-labelledby": "dd-mb-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-mb__head",
			children: [paintFile("monsters", "cover") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "dd-mb__cover",
				src: paintFile("monsters", "cover"),
				alt: "",
				width: 96,
				height: 118
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-mb__cover",
				"aria-hidden": "true",
				children: "📗"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "dd-mb-title",
					className: "dd-rarebook__title",
					children: "The Monster Book"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-rarebook__lede",
					children: "Every monster you catch in the Monster Dig fills its page here, for good, even after a New Season."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dd-rarebook__count",
					role: "img",
					"aria-label": `${kinds} of ${DIG_PAGES} monsters found`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "dd-rarebook__bar",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { width: `${kinds / DIG_PAGES * 100}%` } })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						kinds,
						" / ",
						DIG_PAGES
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "dd-small",
					children: [shinies > 0 ? `✨ ${shinies} shiny ${shinies === 1 ? "page" : "pages"}` : "No shiny monsters yet (1 in 64 is shiny!)", nextCup ? ` · ${nextCup - kinds} more for the next Monster Book trophy` : " · Full book! 🏆"]
				})
			] })]
		}), DIG_TIERS.map((tier) => {
			const list = DIG_MONSTERS.filter((s) => tierOf(s) === tier);
			const have = list.filter((s) => book[s.id]).length;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-mb__tier",
				style: { ["--tier"]: TIER_COLOUR[tier] },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
					className: "dd-mb__tiername",
					children: [
						TIER_RULES[tier].name,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "dd-soft",
							children: [
								have,
								" / ",
								list.length
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "dd-mb__grid",
					children: list.map((s) => {
						const page = book[s.id];
						const url = monsterUrl(s.id, false);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `dd-mb__page${page ? " is-found" : " is-locked"}`,
							children: [
								url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									className: "dd-mb__pic",
									src: url,
									alt: "",
									width: 72,
									height: 72,
									loading: "lazy"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dd-mb__pic" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dd-mb__name",
									children: page ? s.name : "???"
								}),
								page && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "dd-small",
									children: [
										"×",
										page.count,
										" · ",
										prettyDate$3(page.first)
									]
								}),
								page?.shiny ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "dd-mb__shiny",
									title: `Shiny, first on ${prettyDate$3(page.shinyFirst)}`,
									children: [
										monsterUrl(s.id, true) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: monsterUrl(s.id, true),
											alt: "",
											width: 36,
											height: 36
										}),
										"✨ ×",
										page.shiny
									]
								}) : null
							]
						}, s.id);
					})
				})]
			}, tier);
		})]
	});
}
//#endregion
//#region src/games/diamond/FossilMuseum.tsx
/**
* The Fossil Museum (docs/DIAMOND-FOSSILS-PLAN.md): a card for each of the 12 skeletons, filling up one bone at a time.
* Every bone is a fraction of its skeleton. A new bone waits to be fitted on: "Fit it on!" asks a short Fit the bone
* fraction question (made and marked on the server), and the bone goes on whether the answer is right or not. Spare
* copies of a bone go in the Bone Box, where 2 of them swap for a missing bone. Kept for good. Pictures are drawn
* stand-ins until James's paintings arrive.
*/
var TIER_NAME = {
	common: "Common",
	uncommon: "Uncommon",
	rare: "Rare",
	super: "Super rare"
};
/** "the Moa", "the T. rex". */
var theName = (s) => `the ${s.name}`;
var boneWords = (bone) => {
	const p = parseBone(bone);
	return p ? `${p.skeleton.name} bone ${p.n}` : bone;
};
/** The Fit the bone question's fraction bar: `have` parts shaded of `of`, the newest one bright. */
function FractionBar({ have, of }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "dd-fm__parts",
		style: { ["--n"]: of },
		"aria-hidden": "true",
		children: Array.from({ length: of }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dd-fm__part${i < have ? i === have - 1 ? " is-new" : " is-fitted" : ""}` }, i))
	});
}
/** Which of a skeleton's bones are fitted, found-and-waiting, or missing, in bone order. */
function PartsByBone({ s, m }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "dd-fm__parts",
		style: { ["--n"]: s.bones },
		"aria-hidden": "true",
		children: Array.from({ length: s.bones }, (_, i) => {
			const page = m[`${s.id}-${i + 1}`];
			const cls = page && page.count > 0 ? page.fit !== void 0 ? " is-fitted" : " is-found" : "";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dd-fm__part${cls}` }, i);
		})
	});
}
/**
* James's painting of the whole skeleton, cut into its bones as strips from head to tail: bones fitted on show, bones found
* but not fitted yet are dim with a dashed edge, and bones still in the ground are dark. Nothing until the painting exists.
*/
function SkeletonPicture({ s, m }) {
	const url = paintFile("fossils", s.id);
	if (!url) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "dd-fm__skel",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-fm__frame",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: url,
				alt: "",
				loading: "lazy"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-fm__strips",
				children: Array.from({ length: s.bones }, (_, i) => {
					const page = m[`${s.id}-${i + 1}`];
					const state = page?.fit !== void 0 ? "on" : page && page.count > 0 ? "found" : "missing";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dd-fm__strip is-${state}` }, i);
				})
			})]
		})
	});
}
function FossilMuseum({ player, backend, onPlayer }) {
	const museum = player.lifetime.fossils ?? {};
	const bones = museumBones(museum);
	const whole = museumSkeletons(museum);
	const waiting = waitingBones(museum);
	const spare = ALL_BONES.filter((b) => canSwap(museum, b));
	const canSwapNow = swapChoices(museum).length > 0;
	const reached = FIRST_BED - 1 + Math.max(1, (player.beds?.deepest ?? 0) + 1);
	const [fitting, setFitting] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const ammonites = player.lifetime.ammonites ?? 0;
	const swap = async (bone) => {
		if (busy) return;
		setBusy(true);
		const r = await backend.swapBone(bone);
		setBusy(false);
		if (!r.ok) {
			setNote(r.message);
			return;
		}
		onPlayer(r.value.player);
		setNote(`You got ${parseBone(r.value.got)?.skeleton.name ?? ""} bone ${parseBone(r.value.got)?.n ?? ""}!`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-fm",
		"aria-labelledby": "dd-fm-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-mb__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-mb__cover",
					"aria-hidden": "true",
					children: "🦴"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "dd-fm-title",
						className: "dd-rarebook__title",
						children: "The Fossil Museum"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-rarebook__lede",
						children: "Every bone is a fraction of a skeleton. Dig bones up in the Fossil Dig, fit them on, and make each skeleton one whole. Kept for good, even after a New Season."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-rarebook__count",
						role: "img",
						"aria-label": `${bones} of ${BONE_COUNT} bones found`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "dd-rarebook__bar",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { width: `${bones / BONE_COUNT * 100}%` } })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							bones,
							" / ",
							BONE_COUNT
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-small",
						children: [
							"Bones found: ",
							bones,
							" / ",
							BONE_COUNT,
							" · Skeletons finished: ",
							whole,
							" / ",
							SKELETONS.length
						]
					})
				] })]
			}),
			waiting.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-fm__waiting",
				role: "status",
				children: [
					"🦴 You have ",
					waiting.length,
					" ",
					waiting.length === 1 ? "bone" : "bones",
					" to fit on. Press ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Fit it on!" }),
					" on a skeleton."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "dd-fm__grid",
				children: [SKELETONS.map((s) => {
					const found = Array.from({ length: s.bones }, (_, i) => museum[`${s.id}-${i + 1}`]).filter((p) => p && p.count > 0).length;
					if (found === 0 && s.from > reached) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "dd-fm__card is-hidden",
						children: [
							paintFile("fossils", s.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								className: "dd-fm__pic is-shadow",
								src: paintFile("fossils", s.id),
								alt: "A skeleton not found yet",
								loading: "lazy"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
								size: 72,
								label: "A skeleton not found yet",
								draw: (c) => drawBoneShape(c, 50, 50, 32, -.5, "#000", "#000")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "dd-fm__name",
								children: "? ? ?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "dd-small dd-soft",
								children: ["Found from bed ", s.from - FIRST_BED + 1]
							})
						]
					}, s.id);
					const fitted = fittedOf(museum, s);
					const mine = waiting.filter((b) => parseBone(b)?.skeleton.id === s.id);
					const stars = Array.from({ length: s.bones }, (_, i) => museum[`${s.id}-${i + 1}`]).filter((p) => p?.fit === true).length;
					const done = fitted === s.bones;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `dd-fm__card${done ? " is-whole" : ""}`,
						style: { ["--tier"]: FOSSIL_TIER_COLOUR[s.tier] },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "dd-fm__top",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
									size: 56,
									label: "",
									draw: (c) => drawBoneShape(c, 50, 50, 30, -.5)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "dd-fm__name",
									children: s.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "dd-fm__chips",
									children: [s.nz && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "dd-fm__chip dd-fm__chip--nz",
										title: "Found in New Zealand",
										children: "NZ"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "dd-fm__chip dd-fm__chip--tier",
										children: TIER_NAME[s.tier]
									})]
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "dd-small dd-fm__about",
								children: s.about
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkeletonPicture, {
								s,
								m: museum
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PartsByBone, {
								s,
								m: museum
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "dd-fm__frac",
								"aria-label": `${fractionWords(fitted, s.bones)} of ${theName(s)}`,
								children: [
									fractionWords(fitted, s.bones),
									" of ",
									theName(s)
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "dd-small",
								children: [
									stars > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										title: "Fit the bone answers right",
										children: ["⭐ ", stars]
									}),
									stars > 0 && " · ",
									found,
									" of ",
									s.bones,
									" bones found",
									found > fitted ? ` · ${found - fitted} to fit` : ""
								]
							}),
							done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "dd-fm__whole",
								role: "status",
								children: "🏆 Whole skeleton!"
							}),
							mine.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "dd-row",
								children: mine.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "button button--play dd-btn dd-btn--small dd-fm__fit",
									onClick: () => setFitting(b),
									"aria-label": `Fit it on! ${boneWords(b)}`,
									children: ["Fit it on!", mine.length > 1 ? ` (bone ${parseBone(b).n})` : ""]
								}, b))
							})
						]
					}, s.id);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: `dd-fm__card dd-fm__card--ammonite${ammonites > 0 ? " is-whole" : " is-hidden"}`,
					children: [
						paintFile("fossils", "ammonite") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							className: `dd-fm__shell${ammonites > 0 ? "" : " is-shadow"}`,
							src: paintFile("fossils", "ammonite"),
							alt: ammonites > 0 ? "Golden Ammonite" : "A Golden Ammonite not found yet",
							loading: "lazy"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
							size: 72,
							animate: ammonites > 0,
							label: ammonites > 0 ? "Golden Ammonite" : "A Golden Ammonite not found yet",
							draw: (c, t) => drawAmmoniteShape(c, 50, 50, 26, t, ammonites === 0)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "dd-fm__name",
							children: ammonites > 0 ? "Golden Ammonite" : "? ? ?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "dd-small dd-soft",
							children: ammonites > 0 ? `A shiny showpiece! Found ×${ammonites}.` : "A shiny shell, 1 in 80 fossils. Keep digging!"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "dd-fm__box",
				"aria-labelledby": "dd-fm-box-title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
						id: "dd-fm-box-title",
						className: "dd-mb__tiername",
						children: "🧰 The Bone Box"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-small dd-soft",
						children: [
							"Spare bones go here. Keep one of each, and swap ",
							2,
							" spare copies of a bone for a bone you’re missing from a skeleton you’ve started."
						]
					}),
					spare.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-small",
						children: "No spare bones yet. Find a bone 3 times and the extra copies appear here."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "dd-fm__spares",
						children: spare.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: boneWords(b) }),
							" × ",
							museum[b].count,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "dd-soft dd-small",
								children: [
									"(",
									museum[b].count - 1,
									" spare)"
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "button button--light dd-btn dd-btn--small",
							disabled: !canSwapNow || busy,
							onClick: () => void swap(b),
							children: [
								"Swap ",
								2,
								" for a missing bone"
							]
						})] }, b))
					}),
					spare.length > 0 && !canSwapNow && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-small dd-soft",
						children: "You have every bone of the skeletons you’ve started, so there’s nothing to swap for yet."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-fm__note",
						role: "status",
						"aria-live": "polite",
						children: note
					})
				]
			}),
			fitting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FitDialog, {
				bone: fitting,
				backend,
				onPlayer,
				onClose: () => setFitting(null)
			}, fitting)
		]
	});
}
/** The Fit the bone pop-up: the question, the fraction bar, and the answer (typed, or one of two choices). */
function FitDialog({ bone, backend, onPlayer, onClose }) {
	const [q, setQ] = (0, import_react.useState)(null);
	const [trouble, setTrouble] = (0, import_react.useState)("");
	const [value, setValue] = (0, import_react.useState)("");
	const [result, setResult] = (0, import_react.useState)(null);
	const [sending, setSending] = (0, import_react.useState)(false);
	const sendingRef = (0, import_react.useRef)(false);
	const input = (0, import_react.useRef)(null);
	const done = (0, import_react.useRef)(null);
	const parsed = parseBone(bone);
	(0, import_react.useEffect)(() => {
		let current = true;
		backend.fitQuestion(bone).then((r) => {
			if (!current) return;
			if (r.ok) setQ(r.value);
			else setTrouble(r.message);
		});
		return () => {
			current = false;
		};
	}, [backend, bone]);
	(0, import_react.useEffect)(() => {
		if (q && !q.choices) input.current?.focus();
	}, [q]);
	(0, import_react.useEffect)(() => {
		if (result) done.current?.focus();
	}, [result]);
	const send = async (v) => {
		if (sendingRef.current || result) return;
		sendingRef.current = true;
		setSending(true);
		const r = await backend.fitAnswer(bone, v);
		sendingRef.current = false;
		setSending(false);
		if (!r.ok) {
			setTrouble(r.message);
			return;
		}
		setResult({
			correct: r.value.correct,
			answer: r.value.answer
		});
		onPlayer(r.value.player);
	};
	const keys = (0, import_react.useRef)(() => {});
	keys.current = (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		if (e.key === "Escape") {
			e.preventDefault();
			onClose();
			return;
		}
		if (q?.choices && !result && (e.key === "1" || e.key === "2")) {
			e.preventDefault();
			send(Number(e.key));
		} else if (/^[0-9]$/.test(e.key) || e.key === "Enter") {
			if (!(e.target instanceof HTMLInputElement)) e.preventDefault();
		}
	};
	(0, import_react.useEffect)(() => {
		const on = (e) => keys.current(e);
		window.addEventListener("keydown", on, true);
		return () => window.removeEventListener("keydown", on, true);
	}, []);
	const typed = value.trim() === "" ? null : Number(value);
	const submit = () => {
		if (typed !== null && Number.isInteger(typed)) send(typed);
	};
	const answerWords = result ? q?.choices ? q.choices[result.answer - 1] : String(result.answer) : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "dd-overlay",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "dd-fit-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-card dd-fit",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "dd-fit-title",
					className: "dd-fit__title",
					children: ["Fit the bone: ", parsed.skeleton.name]
				}),
				trouble ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-trouble",
					role: "alert",
					children: trouble
				}) : !q ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					children: "Getting your question…"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-fit__q",
						children: q.text
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FractionBar, {
						have: q.bar.have,
						of: q.bar.of
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-small dd-soft",
						children: [
							q.bar.have,
							" of ",
							q.bar.of,
							" parts of the ",
							parsed.skeleton.name,
							". The newest bone is the bright one."
						]
					}),
					!result && (q.choices ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "dd-fit__choices",
						children: q.choices.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "button button--light dd-btn dd-fit__choice",
							disabled: sending,
							onClick: () => void send(i + 1),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dd-fit__key",
									"aria-hidden": "true",
									children: i + 1
								}),
								" ",
								c
							]
						}, i))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "dd-row",
						onSubmit: (e) => {
							e.preventDefault();
							submit();
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "dd-sr",
								htmlFor: "dd-fit-answer",
								children: "Your answer"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "dd-fit-answer",
								ref: input,
								className: "dd-fit__input",
								type: "text",
								inputMode: "numeric",
								pattern: "[0-9]*",
								autoComplete: "off",
								maxLength: 6,
								value,
								onChange: (e) => setValue(e.target.value.replace(/[^0-9]/g, ""))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "button button--play dd-btn",
								disabled: typed === null || sending,
								children: "Check"
							})
						]
					})),
					result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "status",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `dd-fit__result${result.correct ? " is-right" : ""}`,
								children: result.correct ? "Right! ⭐" : `Not quite: the answer was ${answerWords}. The bone still goes on.`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"The ",
								boneWords(bone),
								" is on the skeleton now."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "dd-row",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									ref: done,
									type: "button",
									className: "button button--play dd-btn",
									onClick: onClose,
									children: "Done"
								})
							})
						]
					})
				] }),
				!result && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "dd-row",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light-outline dd-btn dd-btn--small",
						onClick: onClose,
						children: "Not now"
					})
				})
			]
		})
	});
}
//#endregion
//#region src/games/diamond/RareBoneBook.tsx
/**
* The Rare Bone Book (docs/DIAMOND-RARE-BONES-PLAN.md): one page for each rare find from the Fossil Dig, kept for good. A found page
* has its picture, count, first date, fun fact and chance; an unfound one is a dark outline with its chance and the bed it turns up from.
*/
var prettyDate$2 = (date) => (/* @__PURE__ */ new Date(`${date}T12:00:00Z`)).toLocaleDateString("en-NZ", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC"
});
/** "less than 1", "about 2", "about 2 or 3", "about 12". */
function aboutHowMany(e) {
	if (e < 1) return "less than 1";
	if (e >= 10) return `about ${Math.round(e)}`;
	const lo = Math.floor(e), hi = Math.ceil(e);
	if (e - lo < .25) return `about ${lo}`;
	if (hi - e < .25) return `about ${hi}`;
	return `about ${lo} or ${hi}`;
}
function FindPage({ f, page, bedGoes, index }) {
	const found = !!page && page.count > 0;
	const bed = f.from - FIRST_BED + 1;
	const goes = goesFrom(bedGoes, f.from);
	const hidden = !found && f.id === "lilyWhite";
	const e = expectedFinds(f, bedGoes);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: `dd-rb__page is-${f.tier}${found ? " is-found" : " is-locked"}`,
		style: {
			["--tier"]: FIND_TIER_COLOUR[f.tier],
			["--i"]: index
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "dd-rb__pic",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
				size: 96,
				animate: found,
				label: found ? f.name : "A rare find not found yet",
				draw: (c, t) => drawFind(c, f.id, 50, 50, f.r * 1.1, t, !found, !found)
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-rb__body",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "dd-rb__name",
					children: hidden ? "???" : f.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-rb__tier",
					children: FIND_TIER_NAMES[f.tier]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-rb__chance",
					children: chanceWords$1(f)
				}),
				found ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-rb__count",
						children: [
							"Found ×",
							page.count,
							" · first on ",
							prettyDate$2(page.first)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-rb__about",
						children: f.about
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-small dd-rb__expect",
						children: [
							"You’ve dug ",
							goes,
							" ",
							goes === 1 ? "go" : "goes",
							" in beds ",
							bed,
							"-10: ",
							aboutHowMany(e),
							" would be normal."
						]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "dd-small dd-rb__hint",
					children: [
						"Not found yet. Found from bed ",
						bed,
						"."
					]
				})
			]
		})]
	});
}
function RareBoneBook({ player }) {
	const book = player.lifetime.finds ?? {};
	const bedGoes = player.lifetime.bedGoes;
	const kinds = findKinds(book);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-rb",
		"aria-labelledby": "dd-rb-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-mb__head",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-mb__cover",
				"aria-hidden": "true",
				children: "🦖"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "dd-rb-title",
					className: "dd-rarebook__title",
					children: "The Rare Bone Book"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-rarebook__lede",
					children: "Now and then a rare find is buried deep in a fossil bed. Each one you dig up is kept here for good, even after a New Season."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dd-rarebook__count",
					role: "img",
					"aria-label": `${kinds} of ${FIND_IDS.length} found`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "dd-rarebook__bar",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { width: `${kinds / FIND_IDS.length * 100}%` } })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						kinds,
						" of ",
						FIND_IDS.length,
						" found"
					] })]
				})
			] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "dd-rb__grid",
			children: RARE_FINDS.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FindPage, {
				f,
				page: book[f.id],
				bedGoes,
				index: i
			}, f.id))
		})]
	});
}
var CENTURY_LOOKS = ["diamond-ladder-rope", "diamond-party-hat"];
/** The worn looks with the opened Century Club picks on top (a pick that is not open is ignored: the default look). */
function centuryWorn(worn, picks, days) {
	const on = (id) => picks.includes(id) && hasUnlock(id, days ?? 0);
	return {
		...worn,
		...on("diamond-ladder-rope") ? {
			rope: "century-ladder-rope",
			trail: "century-ladder-trail"
		} : {},
		...on("diamond-party-hat") ? { hat: "century-party-hat" } : {}
	};
}
//#endregion
//#region src/games/diamond/ClawLooks.tsx
/**
* Claw looks, the Shop's second tab (the Claw Workshop of docs/DIAMOND-PLAN.md, section 3.5): looks-only upgrades in
* 6 slots, the special of the week first, earned ones showing how to win them, "try it on" on a swinging claw, then buy
* and wear. The Shop page (Pages.tsx) holds the heading and the coins.
*/
var SLOT_NAME = {
	head: "Claw heads",
	rope: "Ropes",
	trail: "Trails",
	catch: "Catch effects",
	winch: "Winches",
	hat: "Hats for Nugget"
};
var RARITY_NAME = {
	common: "Common",
	cool: "Cool",
	epic: "Epic",
	legendary: "Legendary"
};
var HOW_TO_WIN = {
	diamond_found: "Win it by catching the Heart Diamond.",
	diamond_stars: "Win it with 3 stars on every level.",
	diamond_kinds: "Win it by catching every kind of gem.",
	diamond_grips: "Win it by holding on to 10 slipping gems.",
	diamond_boss_mole: "Win it by beating Grumble the Giant Mole.",
	diamond_boss_worm: "Win it by beating Queen Wriggla, the cave worm.",
	diamond_boss_dragon: "Win it by beating Old Bonejaw, the fossil dragon.",
	diamond_boss_king: "Win it by beating the Meteor Mole King."
};
function ClawLooks({ player, now, still, onBuy, onWear, century, onCentury }) {
	const days = useCenturyDays();
	const week = weekNumber(nzDate(now));
	const special = weeklySpecial(week);
	const [slot, setSlot] = (0, import_react.useState)(special.slot);
	const [trying, setTrying] = (0, import_react.useState)(null);
	const trail = (0, import_react.useRef)([]);
	const base = centuryWorn(player.worn, century, days);
	const worn = trying ? {
		...base,
		[trying.slot]: trying.id
	} : base;
	const items = WORKSHOP_ITEMS.filter((it) => it.slot === slot).sort((a, b) => a.id === special.id ? -1 : b.id === special.id ? 1 : 0);
	const card = (it, isSpecial) => {
		const owned = player.owned.includes(it.id);
		const wearing = player.worn[it.slot] === it.id;
		const price = priceOf(it, week);
		const check = canBuy(player, it.id, now);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: `dd-item dd-item--${it.rarity}${isSpecial ? " dd-item--special" : ""}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
				size: 64,
				className: "dd-item__icon",
				draw: (c, t) => drawItem(c, it, t)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-item__body",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "dd-item__name",
						children: it.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-item__meta",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `dd-rarity dd-rarity--${it.rarity}`,
							children: RARITY_NAME[it.rarity]
						}), isSpecial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dd-chip dd-chip--gold",
							children: "Special this week"
						})]
					}),
					it.earnedBy && !owned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-item__how",
						children: it.earnedBy === "diamond_monster_kinds" ? `Win it by catching ${it.needs} different monsters in the Monster Dig.` : it.earnedBy === "diamond_fossil_skeletons" ? `Win it by finishing ${it.needs} skeletons in the Fossil Museum.` : it.earnedBy === "diamond_space_kinds" ? `Win it by finding ${it.needs} kinds of space find for the Star Chart.` : HOW_TO_WIN[it.earnedBy]
					}) : owned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-item__how",
						children: wearing ? "You’re wearing it." : "Yours."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-item__how",
						children: [
							"You have ",
							player.coins,
							". ",
							it.name,
							" ",
							price,
							".",
							" ",
							check.ok ? `You’ll have ${player.coins - price} left.` : `You need ${price - player.coins} more.`
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-row",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light-outline dd-btn dd-btn--small",
								onClick: () => setTrying(trying?.id === it.id ? null : it),
								"aria-pressed": trying?.id === it.id,
								children: trying?.id === it.id ? "Take it off" : "Try it on"
							}),
							!owned && !it.earnedBy && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "button button--primary dd-btn dd-btn--small",
								disabled: !check.ok,
								onClick: () => {
									onBuy(it.id);
									setTrying(null);
								},
								children: ["Buy for ", price]
							}),
							owned && !wearing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--primary dd-btn dd-btn--small",
								onClick: () => onWear(it.slot, it.id),
								children: "Wear it"
							}),
							owned && wearing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light dd-btn dd-btn--small",
								onClick: () => onWear(it.slot, null),
								children: "Take off"
							})
						]
					})
				]
			})]
		}, `${isSpecial ? "s-" : ""}${it.id}`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "dd-soft",
			children: "Silly looks for your claw. They only change how it looks, never how it digs. Kept for good, even after New Season."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "dd-century",
			"aria-label": "Century Club looks",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-item__name",
					children: "Century Club looks"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-soft dd-small",
					children: "Free, never sold. Win them by doing your daily 100."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "dd-list",
					children: CENTURY_LOOKS.map((id) => {
						const u = centuryUnlock(id);
						if (!u) return null;
						const open = hasUnlock(id, days ?? 0);
						const on = open && century.includes(id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "dd-item dd-item--legendary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
								size: 64,
								className: "dd-item__icon",
								draw: (c, t) => centuryIcon(c, id, t)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "dd-item__body",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "dd-item__name",
									children: u.name
								}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "dd-row",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: `button ${on ? "button--light" : "button--primary"} dd-btn dd-btn--small`,
										"aria-pressed": on,
										onClick: () => onCentury(on ? century.filter((x) => x !== id) : [...century, id]),
										children: on ? "Take off" : "Wear it"
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: id })]
							})]
						}, id);
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-ws",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-ws__try",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
						size: 190,
						box: 200,
						draw: (c, t) => drawRig(c, worn, t, still, trail.current),
						animate: true,
						label: trying ? `Trying on ${trying.name}` : "Your claw as it is now"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-soft dd-small",
						"aria-live": "polite",
						children: trying ? `Trying on: ${trying.name}` : "Tap “Try it on” to see an upgrade here."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "dd-list dd-list--special",
						"aria-label": "Special of the week",
						children: card(special, true)
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-ws__shop",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "dd-tabs",
					role: "group",
					"aria-label": "Kinds of upgrade",
					children: SLOTS.map((sl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `dd-tab${slot === sl ? " is-on" : ""}`,
						"aria-pressed": slot === sl,
						onClick: () => setSlot(sl),
						children: SLOT_NAME[sl]
					}, sl))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "dd-list",
					"aria-label": SLOT_NAME[slot],
					children: items.filter((it) => it.id !== special.id).map((it) => card(it, false))
				})]
			})]
		})
	] });
}
/** A Century Club look's icon in a 100-unit box: its painting if there is one, else drawn. */
function centuryIcon(ctx, id, time) {
	if (id === "diamond-party-hat") {
		drawNugget(ctx, 44, 94, 80, "century-party-hat", "stand", time, true);
		return;
	}
	drawRope(ctx, 50, 0, 50, 72, "century-ladder-rope", time, true);
	drawClaw(ctx, 50, 72, 0, false, void 0, 26);
}
//#endregion
//#region src/games/diamond/Pages.tsx
/**
* Diamond Drop's smaller screens: the level end, the Shop (boosts and claw looks), the Gem Book, the Hall of Diamond Finders and How to play. Every number on them is
* read from shared/diamond/config.ts, so changing a number there changes the page.
*/
function Page({ id, title, onBack, backLabel = "Back to the map", children, coins }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-page",
		"aria-labelledby": id,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-page__top",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light-outline dd-btn",
					"data-key": id === "dd-shop-title" ? "esc" : "enter esc",
					onClick: onBack,
					children: backLabel
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id,
					ref: heading,
					tabIndex: -1,
					className: "dd-title",
					children: title
				}),
				coins !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "dd-chip",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🪙"
						}),
						" ",
						coins,
						" coins"
					]
				})
			]
		}), children]
	});
}
var Stars = ({ n }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
	className: "dd-stars",
	role: "img",
	"aria-label": `${n} of 3 stars`,
	children: [
		0,
		1,
		2
	].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: i < n ? "is-on" : "",
		"aria-hidden": "true",
		children: "★"
	}, i))
});
var sharePercent = Math.round(REPLAY_COIN_SHARE * 100);
function LevelEnd({ ended, unlimited = false, double = false, onShop, onAgain, onMap, onMuseum, onFindBook, onStarChart, onBossHall, againLabel }) {
	const r = ended.result;
	const spec = levelSpec(r.level);
	const caught = GEMS.filter((g) => (r.caught[g.id] ?? 0) > 0);
	const rareCaught = RARE_GEMS.filter((g) => (r.caught[g.id] ?? 0) > 0);
	const newRare = new Set(ended.newRare ?? []);
	const bookDone = newRare.size > 0 && RARE_GEMS.every((g) => ended.player.lifetime.rare?.[g.id]);
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	if (spec.boss) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossEnd, {
		ended,
		againLabel,
		onAgain,
		onMap,
		onShop,
		onBossHall
	});
	const cavern = spec.cavern;
	const bed = spec.bed;
	const asteroid = spec.asteroid;
	const found = r.space ?? [];
	const newSpace = ended.newSpace ?? [];
	const name = levelName(r.level);
	const newBones = ended.newBones ?? [];
	const newFinds = ended.newFinds ?? [];
	const dug = r.fossils ?? [];
	const title = r.level === LAST_LEVEL && r.diamond ? "You found the Heart Diamond!" : r.passed ? `${name} passed!` : "So close!";
	const newPages = new Set(ended.newMonsters ?? []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-page dd-end",
		"aria-labelledby": "dd-end-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "dd-end-title",
				ref: heading,
				tabIndex: -1,
				className: "dd-title",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-soft",
				children: [
					name,
					" · ",
					spec.place
				]
			}),
			bookDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemLordWon, {}),
			r.level === LAST_LEVEL && r.diamond && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-earned",
				role: "status",
				children: [
					"A gate has opened below the diamond: the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Monster Dig" }),
					"! Find it at the bottom of the level map."
				]
			}),
			r.level === LAST_CAVERN && r.passed && ended.newLevel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-earned",
				role: "status",
				children: [
					"A new dig has opened below the last cavern: the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Fossil Dig" }),
					"! Find it on the level map, and fit your bones in the Fossil Museum."
				]
			}),
			r.level === LAST_BED && r.passed && ended.newLevel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-earned",
				role: "status",
				children: [
					"A mining ship has landed below the last bed: the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Asteroid Mine" }),
					"! Find it on the level map. Things move out there, so time your drops."
				]
			}),
			r.passed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, { n: r.stars }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: asteroid ? `${spaceGoalWords(asteroid.goal)}. You brought up ${found.length}. Try again!` : bed ? `${bedGoalWords(bed.goal)}. You dug up ${dug.length}. Try again!` : cavern ? `${goalWords(cavern.goal)}. You caught ${r.monsters.length}. Try again!` : r.level === LAST_LEVEL ? "The Heart Diamond is still down there. Try again!" : `You banked ${r.banked} of ${spec.target}. Try again!` }),
			cavern && r.monsters.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "Monsters caught"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "dd-mb-caught",
					children: r.monsters.map((m, i) => {
						const tier = digTierOf(m.species);
						const isNew = newPages.has(m.shiny ? `${m.species}-shiny` : m.species) && !r.monsters.slice(0, i).some((o) => o.species === m.species && o.shiny === m.shiny);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: isNew ? "is-new" : "",
							style: { ["--tier"]: TIER_COLOUR[tier] },
							children: [
								monsterUrl(m.species, m.shiny) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: monsterUrl(m.species, m.shiny),
									alt: "",
									width: 64,
									height: 64
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "dd-mb-caught__name",
									children: [m.shiny ? "✨ Shiny " : "", monsterName(m.species)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dd-small",
									children: TIER_RULES[tier].name
								}),
								isNew && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dd-chip dd-chip--gold",
									children: "New page!"
								})
							]
						}, i);
					})
				})]
			}),
			bed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "dd-h3",
						children: "Fossils dug up"
					}),
					dug.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No fossils this time." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "dd-mb-caught",
						children: dug.map((d, i) => {
							const find = findOf(d.bone);
							if (find) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: newFinds.includes(d.bone) ? "is-new" : "",
								style: { ["--tier"]: FIND_TIER_COLOUR[find.tier] },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
										size: 56,
										draw: (c, t) => drawFind(c, find.id, 50, 50, 28, t, true)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "dd-mb-caught__name",
										children: find.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "dd-small",
										children: [FIND_TIER_NAMES[find.tier], " find"]
									}),
									newFinds.includes(d.bone) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "dd-chip dd-chip--gold",
										children: "New!"
									})
								]
							}, i);
							const p = parseBone(d.bone);
							const isNew = newBones.includes(d.bone) && !dug.slice(0, i).some((o) => o.bone === d.bone);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: isNew ? "is-new" : "",
								style: { ["--tier"]: d.bone === "ammonite" ? "#f5c242" : p ? FOSSIL_TIER_COLOUR[p.skeleton.tier] : "#d8d2c4" },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
										size: 56,
										draw: (c, t) => d.bone === "ammonite" ? drawAmmoniteShape(c, 50, 50, 28, t, true) : drawBoneShape(c, 50, 50, 30, -.5)
									}),
									p ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "dd-mb-caught__name",
										children: [p.skeleton.name, " bone"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "dd-small",
										children: [
											fractionWords(1, p.skeleton.bones),
											" of the ",
											p.skeleton.name
										]
									})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "dd-mb-caught__name",
										children: "Golden Ammonite"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "dd-small",
										children: "A shiny showpiece!"
									})] }),
									isNew && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "dd-chip dd-chip--gold",
										children: "New!"
									})
								]
							}, i);
						})
					}),
					newFinds.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-earned",
						role: "status",
						children: [
							"New in your Rare Bone Book: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: findOf(id)?.name }),
							"!"
						]
					}, id)),
					newFinds.length > 0 && onFindBook && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "dd-row",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play dd-btn",
							onClick: onFindBook,
							children: "Open the Rare Bone Book"
						})
					}),
					newBones.length > 0 && onMuseum && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "dd-earned",
							children: "Fit your new bones in the Fossil Museum!"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play dd-btn",
							onClick: onMuseum,
							children: "Go to the Fossil Museum"
						})]
					})
				]
			}),
			asteroid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "dd-h3",
						children: "Space finds"
					}),
					found.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No space finds this time." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "dd-mb-caught",
						children: found.map((f, i) => {
							const tier = spaceOf(f.id)?.tier ?? "rare";
							const isNew = newSpace.includes(f.id) && !found.slice(0, i).some((o) => o.id === f.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: isNew ? "is-new" : "",
								style: { ["--tier"]: f.id === "shootingStar" ? "#fff3a0" : SPACE_TIER_COLOUR[tier] },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
										size: 56,
										draw: (c, t) => drawSpaceFind(c, f.id, tier, 50, 50, 26, t, true)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "dd-mb-caught__name",
										children: spaceName(f.id)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "dd-small",
										children: f.id === "shootingStar" ? "A shiny! 1 in 80" : `${tier === "super" ? "Super rare" : tier[0].toUpperCase() + tier.slice(1)}`
									}),
									isNew && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "dd-chip dd-chip--gold",
										children: "New!"
									})
								]
							}, i);
						})
					}),
					newSpace.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-earned",
						role: "status",
						children: [
							"New in your Star Chart: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: spaceName(id) }),
							"!"
						]
					}, id)),
					newSpace.length > 0 && onStarChart && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "dd-row",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play dd-btn",
							onClick: onStarChart,
							children: "Open the Star Chart"
						})
					})
				]
			}),
			rareCaught.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `dd-rare-won is-${g.tier}`,
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
					size: 110,
					animate: true,
					draw: (c, t) => {
						drawRareAura(c, g.id, 50, 50, 18, t);
						drawGem(c, g.id, 50, 50, 22);
					}
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-rare-won__kicker",
						children: newRare.has(g.id) ? "New page in your Gem Book!" : "Rare gem caught!"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-rare-won__name",
						children: g.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-small",
						children: [
							RARE_TIER_NAME[g.tier],
							" · ",
							chanceWords(g)
						]
					})
				] })]
			}, g.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "dd-h3",
						children: "Gems caught"
					}),
					caught.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No gems this time." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "dd-gems",
						children: [...caught, ...rareCaught].map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
							size: 40,
							draw: (c) => drawGem(c, g.id, 50, 50, 38)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							g.name,
							" × ",
							r.caught[g.id]
						] })] }, g.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "dd-h3",
						children: "Coins"
					}),
					ended.newLevel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"You kept all ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ended.coins }),
						" coins. A new level passed keeps every coin."
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Your gems were worth ",
						r.coins,
						" coins. ",
						r.passed ? "A replay" : "A try that falls short",
						" keeps ",
						sharePercent,
						" in every 100 (",
						sharePercent,
						"%), so you kept ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ended.coins }),
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PerkLine, { ended }),
					r.questions > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Hold on! questions: you held on ",
						r.held,
						" of ",
						r.questions,
						" times."
					] }),
					r.freeBoost && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"A mystery sack gave you a free ",
						BOOSTS.find((b) => b.id === r.freeBoost)?.name,
						" for your next level."
					] }),
					ended.newLevel && r.level < LAST_LEVEL && !unlimited && !(double && (ended.player.newLevelCount ?? 1) < 2) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Level ",
						r.level + 1,
						" opens tomorrow. You can replay any level you’ve passed for stars, gems and coins."
					] }),
					ended.newLevel && asteroid && r.level < LAST_ASTEROID && !unlimited && !(double && (ended.player.rocks?.newCount ?? 1) < 2) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Asteroid ",
						r.level - LAST_BED + 1,
						" opens tomorrow. You can replay any asteroid you’ve passed to find more for your Star Chart."
					] }),
					ended.newLevel && bed && r.level < LAST_BED && !unlimited && !(double && (ended.player.beds?.newCount ?? 1) < 2) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Bed ",
						r.level - LAST_CAVERN + 1,
						" opens tomorrow. You can replay any bed you’ve passed to dig up more bones."
					] }),
					ended.newLevel && cavern && r.level < LAST_LEVEL + 10 && !unlimited && !(double && (ended.player.caves?.newCount ?? 1) < 2) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Cavern ",
						r.level - LAST_LEVEL + 1,
						" opens tomorrow. You can replay any cavern you’ve passed to hunt for more monsters."
					] }),
					ended.points > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"+",
						ended.points,
						" ",
						ended.points === 1 ? "point" : "points",
						" for the hub."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PetLine, { ended }),
					ended.earned.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-earned",
						role: "status",
						children: [
							"New claw looks for you (in the Shop): ",
							ended.earned.map((id) => itemOf(id)?.name ?? id).join(", "),
							"!"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-row",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--play dd-btn",
						"data-key": "enter",
						onClick: onShop,
						children: "On to the shop"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light dd-btn",
						onClick: onAgain,
						children: againLabel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light-outline dd-btn",
						"data-key": "esc",
						onClick: onMap,
						children: "Level map"
					})
				]
			})
		]
	});
}
/**
* The gem coin perks' share of the coins (engine.ts `gemBonusCoins`, already counted above): the Dig Pet's Lucky Paw and
* the sparkly jewel Nugget wears. Nothing on a go with neither.
*/
function PerkLine({ ended }) {
	const perk = ended.result.perkCoins ?? 0;
	if (perk <= 0) return null;
	const pet = activePet(ended.player);
	const names = [pet && petPowers(pet.level).gemBonusPercent > 0 ? `${petOf(pet.kind).name}’s Lucky Paw` : null, jewelPerk(ended.player) ? "the sparkly jewel Nugget is wearing" : null].filter(Boolean);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
		"✨ +",
		perk,
		" coins on your gems from ",
		names.length ? names.join(" and ") : "your perks",
		"."
	] });
}
/** What the go gave the Dig Pet: its XP and a new level. Nothing for a pupil with no pet. */
function PetLine({ ended }) {
	const pet = activePet(ended.player);
	if (!pet) return null;
	const name = petOf(pet.kind).name;
	const xp = ended.petXp ?? 0;
	const grew = xp > 0 && petLevel(pet.page.xp - xp) < pet.level;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [xp > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
		"Your ",
		name,
		" got +",
		xp,
		" pet XP."
	] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "dd-small",
		children: [
			"Your ",
			name,
			" has had all its pet XP from goes today. Try Treat Time!"
		]
	}), grew && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "dd-earned",
		role: "status",
		children: [
			"Your ",
			name,
			" grew to level ",
			pet.level,
			": ",
			POWER_LINES[pet.level - 1].name,
			"!"
		]
	})] });
}
/** The big gold moment when the Rare Gem Collection is finished: a crown, rays, glitter and the title. */
function GemLordWon() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "dd-gemlord",
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-gemlord__rays",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-gemlord__glitter",
				"aria-hidden": "true",
				children: Array.from({ length: 14 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { ["--i"]: i } }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-gemlord__crown",
				"aria-hidden": "true",
				children: "👑"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-gemlord__kicker",
				children: "Gem Book complete! Gold title won"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-gemlord__name",
				children: "The Gem Lord"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-gemlord__note",
				children: "It shows under your name now. Change it any time in My titles."
			})
		]
	});
}
/** One shop with two tabs: boosts for the next level, and claw looks that are kept for good. */
function Shop({ player, level, tab, onTab, basket, onToggle, onStart, canStart, why, advice, now, still, onBuy, onWear, century, onCentury, onBack }) {
	const cost = basket.reduce((sum, id) => sum + (id === player.freeBoost ? 0 : boostPrice(id, level)), 0);
	const levelName$1 = levelName(level).toLowerCase();
	const left = player.coins - cost;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Page, {
		id: "dd-shop-title",
		title: "Shop",
		onBack,
		coins: player.coins,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "dd-shoptabs",
			role: "tablist",
			"aria-label": "What to buy",
			children: ["boosts", "looks"].map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "tab",
				"data-key": String(i + 1),
				id: `dd-shoptab-${t}`,
				"aria-selected": tab === t,
				"aria-controls": "dd-shoptab-panel",
				className: `dd-shoptab${tab === t ? " is-on" : ""}`,
				onClick: () => onTab(t),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-shoptab__name",
					children: t === "boosts" ? `Boosts for ${levelName$1}` : "Claw looks"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-shoptab__about",
					children: t === "boosts" ? "Help on your next go" : "Kept for good"
				})]
			}, t))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			id: "dd-shoptab-panel",
			role: "tabpanel",
			"aria-labelledby": `dd-shoptab-${tab}`,
			children: tab === "looks" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClawLooks, {
				player,
				now,
				still,
				onBuy,
				onWear,
				century,
				onCentury
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				paintFile("field", "stall") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "dd-stall",
					src: paintFile("field", "stall"),
					alt: "",
					width: 110,
					height: 110
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-soft",
					children: "Boosts help on your next level only. One of each at most."
				}),
				advice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "dd-advice",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Nugget says:" }),
						" ",
						advice
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "dd-list",
					children: boostsFor(level).map((b) => {
						const inBasket = basket.includes(b.id);
						const free = b.id === player.freeBoost;
						const price = free ? 0 : boostPrice(b.id, level);
						const affordable = inBasket || price <= left;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `dd-item${inBasket ? " is-chosen" : ""}`,
							children: [paintFile("boosts", b.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								className: "dd-item__icon",
								src: paintFile("boosts", b.id),
								alt: "",
								width: 64,
								height: 64
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "dd-item__body",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "dd-item__name",
										children: [b.name, free && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "dd-chip dd-chip--gold",
											children: "Free from a sack!"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: b.about }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "dd-item__how",
										children: inBasket ? `In your bag.` : free ? "Free this time." : `You have ${left}. ${b.name} ${price}. ${affordable ? `You’ll have ${left - price} left.` : `You need ${price - left} more.`}`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: `button ${inBasket ? "button--light" : "button--primary"} dd-btn dd-btn--small`,
										"aria-pressed": inBasket,
										disabled: !affordable,
										onClick: () => onToggle(b.id),
										children: inBasket ? "Take it out" : free ? "Take it (free)" : `Buy for ${price}`
									})
								]
							})]
						}, b.id);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "dd-row",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "button button--play dd-btn dd-btn--big",
						"data-key": "enter",
						onClick: onStart,
						disabled: !canStart,
						children: [
							"Start ",
							levelName$1,
							basket.length ? ` with ${basket.length} boost${basket.length > 1 ? "s" : ""}` : ""
						]
					})
				}),
				why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-why",
					children: why
				})
			] })
		})]
	});
}
var prettyDate$1 = (date) => (/* @__PURE__ */ new Date(`${date}T12:00:00Z`)).toLocaleDateString("en-NZ", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC"
});
function GemBook({ player, backend, onPlayer, onBack, onNoteSeen, start }) {
	const [note] = (0, import_react.useState)(player.note ?? null);
	(0, import_react.useEffect)(() => {
		if (note) onNoteSeen?.();
	}, []);
	const hasMonsters = digOpen(player) || Object.keys(player.lifetime.monsters ?? {}).length > 0;
	const hasFossils = fossilOpen(player) || Object.keys(player.lifetime.fossils ?? {}).length > 0;
	const hasSpace = asteroidOpen(player) || Object.keys(player.lifetime.space ?? {}).length > 0;
	const [tab, setTab] = (0, import_react.useState)(start && (start === "stars" ? hasSpace : hasFossils) ? start : digOpen(player) && !note ? "monsters" : "gems");
	const tabs = hasMonsters || hasFossils || hasSpace ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookTabs, {
		tab,
		fossils: hasFossils,
		monsters: hasMonsters,
		space: hasSpace,
		onPick: setTab
	}) : null;
	if (tabs && tab === "stars") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Page, {
		id: "dd-book-title",
		title: "Star Chart",
		onBack,
		children: [tabs, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarChart, { player })]
	});
	if (tabs && tab === "fossils") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Page, {
		id: "dd-book-title",
		title: "Fossil Museum",
		onBack,
		children: [tabs, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FossilMuseum, {
			player,
			backend,
			onPlayer
		})]
	});
	if (tabs && tab === "finds") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Page, {
		id: "dd-book-title",
		title: "Rare Bone Book",
		onBack,
		children: [tabs, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RareBoneBook, { player })]
	});
	if (tabs && tab === "monsters") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Page, {
		id: "dd-book-title",
		title: "Monster Book",
		onBack,
		children: [tabs, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterBook, { book: player.lifetime.monsters ?? {} })]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemPages, {
		player,
		onBack,
		note,
		tabs
	});
}
function BookTabs({ tab, monsters, fossils, space, onPick }) {
	const list = [
		{
			id: "gems",
			name: "Gem Book",
			about: "Gems and rare gems"
		},
		...monsters ? [{
			id: "monsters",
			name: "Monster Book",
			about: "Monsters from the Monster Dig"
		}] : [],
		...fossils ? [{
			id: "fossils",
			name: "Fossil Museum",
			about: "Bones from the Fossil Dig"
		}, {
			id: "finds",
			name: "Rare Bone Book",
			about: "Rare finds from the beds"
		}] : [],
		...space ? [{
			id: "stars",
			name: "Star Chart",
			about: "Space finds from the Asteroid Mine"
		}] : []
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "dd-shoptabs",
		role: "tablist",
		"aria-label": "Which book",
		children: list.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			role: "tab",
			"data-key": String(i + 1),
			"aria-selected": tab === t.id,
			className: `dd-shoptab${tab === t.id ? " is-on" : ""}`,
			onClick: () => onPick(t.id),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-shoptab__name",
				children: t.name
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-shoptab__about",
				children: t.about
			})]
		}, t.id))
	});
}
function GemPages({ player, onBack, tabs, note }) {
	const found = GEMS.filter((g) => player.gemBook[g.id]).length;
	const rare = player.lifetime.rare ?? {};
	const rareFound = RARE_GEMS.filter((g) => rare[g.id]).length;
	const cover = paintFile("rare", "cover");
	const vault = paintFile("rare", "vault-800") ?? paintFile("rare", "vault");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Page, {
		id: "dd-book-title",
		title: "Gem Book",
		onBack,
		children: [
			tabs,
			note?.kind === "roseRemoved" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-booknote",
				role: "alert",
				children: [
					"🌹 Fablet Rose removed for the level reset exploit. You reset ",
					note.resets,
					" ",
					note.resets === 1 ? "time" : "times",
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: `dd-rarebook${rareFound === RARE_GEMS.length ? " is-complete" : ""}`,
				"aria-labelledby": "dd-rarebook-title",
				children: [
					vault && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "dd-rarebook__vault",
						src: vault,
						alt: "",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-rarebook__head",
						children: [cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							className: "dd-rarebook__cover",
							src: cover,
							alt: "",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dd-rarebook__cover dd-rarebook__cover--drawn",
							"aria-hidden": "true",
							children: "💎"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								id: "dd-rarebook-title",
								className: "dd-rarebook__title",
								children: "The Rare Gem Collection"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "dd-rarebook__lede",
								children: "Rare gems turn up deep down, now and then. Each one you catch is kept here for good, even after a New Season."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "dd-rarebook__count",
								role: "img",
								"aria-label": `${rareFound} of ${RARE_GEMS.length} rare gems found`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "dd-rarebook__bar",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { width: `${rareFound / RARE_GEMS.length * 100}%` } })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									rareFound,
									" / ",
									RARE_GEMS.length
								] })]
							})
						] })]
					}),
					rareFound === RARE_GEMS.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-rarebook__done",
						role: "status",
						children: [
							"🏆 Complete Collection! You are ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dd-gemlord__name",
								children: "👑 The Gem Lord"
							}),
							" 🏆"
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-rarebook__goal",
						children: [
							"Find all ",
							RARE_GEMS.length,
							" to win the gold title ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "👑 The Gem Lord" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "dd-rarebook__grid",
						children: RARE_GEMS.map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RarePage, {
							gem: g,
							page: rare[g.id],
							index: i
						}, g.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "dd-h3 dd-book__season",
				children: "This season’s gems"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-soft",
				children: [
					found,
					" of ",
					GEMS.length,
					" gems found this season."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "dd-book",
				children: GEMS.map((g, i) => {
					const page = player.gemBook[g.id];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `dd-book__page${page ? "" : " is-unknown"}${g.id === "heartDiamond" ? " is-heart" : ""}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
								size: 84,
								draw: (c) => drawGem(c, g.id, 50, 50, 38, {
									shadow: !page,
									halo: !!page,
									book: !!page
								}),
								label: page ? `${g.name}: ${GEM_LOOK[g.id].shape}` : "A gem not found yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "dd-item__name",
								children: page ? g.name : "???"
							}),
							page ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "dd-small",
								children: [
									"Caught ",
									page.count,
									" · first on ",
									prettyDate$1(page.first)
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "dd-small dd-soft",
								children: g.id === "heartDiamond" ? `Waits at the bottom of level ${LAST_LEVEL}.` : `First found on level ${i + 1}.`
							})
						]
					}, g.id);
				})
			})
		]
	});
}
/** One rare gem's page: a jewel-box card with its painting, or a locked shadow until it's found. */
function RarePage({ gem: g, page, index }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: `dd-rarepage is-${g.tier}${page ? " is-found" : " is-locked"}`,
		style: { ["--i"]: index },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "dd-rarepage__ribbon",
				children: RARE_TIER_NAME[g.tier]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-rarepage__frame",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
						size: 132,
						animate: !!page,
						label: page ? `${g.name}: ${GEM_LOOK[g.id].shape}` : "A rare gem not found yet",
						draw: (c, t) => {
							if (page) {
								if (!drawBookCard(c, g, t)) {
									drawRareAura(c, g.id, 50, 50, 20, t);
									drawGem(c, g.id, 50, 50, 26);
								}
							} else drawGem(c, g.id, 50, 50, 28, { shadow: true });
						}
					}),
					!page && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dd-rarepage__q",
						"aria-hidden": "true",
						children: "?"
					}),
					page && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dd-rarepage__shine",
						"aria-hidden": "true"
					}),
					page && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "dd-rarepage__twinkles",
						"aria-hidden": "true",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
				className: "dd-rarepage__name",
				children: page ? g.name : "? ? ?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-rarepage__chance",
				children: chanceWords(g)
			}),
			page ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-rarepage__about",
				children: g.about
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-small",
				children: [
					"Caught ",
					page.count,
					" · first on ",
					prettyDate$1(page.first)
				]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-small dd-rarepage__hint",
				children: g.tier === "legendary" ? "The rarest of all. Will you ever see it?" : "Not found yet. Keep digging deep!"
			})
		]
	});
}
/** The painted book card (gem on a velvet cushion) with a soft breathing glow over it. False when it hasn't downloaded. */
function drawBookCard(c, g, t) {
	const img = paintNow("book", g.id);
	if (!img) return false;
	c.drawImage(img, 0, 0, 100, 100);
	c.save();
	c.globalCompositeOperation = "lighter";
	const k = .18 + Math.sin(t * 2.2) * .1;
	const glow = c.createRadialGradient(50, 46, 2, 50, 46, 34);
	glow.addColorStop(0, `rgba(255,255,255,${k})`);
	glow.addColorStop(1, "rgba(255,255,255,0)");
	c.fillStyle = glow;
	c.fillRect(0, 0, 100, 100);
	c.restore();
	return true;
}
function Hall({ backend, onBack }) {
	const [rows, setRows] = (0, import_react.useState)(null);
	const [trouble, setTrouble] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		let current = true;
		backend.hall().then((r) => {
			if (!current) return;
			if (r.ok) setRows(r.value);
			else setTrouble(r.message);
		});
		return () => {
			current = false;
		};
	}, [backend]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Page, {
		id: "dd-hall-title",
		title: "Hall of Diamond Finders",
		onBack,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "dd-soft",
			children: "Everyone at your school who has reached the Heart Diamond, newest first, with the claw they dig with."
		}), trouble ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "dd-trouble",
			role: "alert",
			children: trouble
		}) : !rows ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "status",
			children: "Opening the Hall…"
		}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nobody has found the Heart Diamond yet. Could you be the first?" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "dd-hall",
			children: rows.map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: `dd-hall__row${row.me ? " is-me" : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
						size: 56,
						box: 200,
						className: "dd-hall__claw",
						draw: (c) => drawRig(c, row.worn, .6, true, [], false)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "dd-hall__name",
						children: [row.name, row.me ? " (you)" : ""]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "dd-small dd-soft",
						children: ["found it on ", prettyDate$1(row.found)]
					})
				]
			}, `${row.name}-${row.found}-${i}`))
		})]
	});
}
function HowToPlay({ onBack }) {
	const first = LEVELS[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Page, {
		id: "dd-how-title",
		title: "How to play",
		onBack,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-card dd-how",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "Drop the claw"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"The claw swings from side to side. Press ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Drop" }),
					" (or Space, or tap the ground) and it shoots straight down its line. It grabs the first thing it touches and reels it up."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Heavy things come up slowly. Rocks are heavy and worth nothing, so aim for the gems!" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "Pass the level"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Each level has a clock and a target. Level 1 gives you ",
					first.seconds,
					" seconds to bank ",
					first.target,
					" gem coins. Reach the target before the clock runs out to pass. On level ",
					LAST_LEVEL,
					", catch the Heart Diamond."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "After you pass, keep digging for more coins, or press Finish." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "Hold on!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Big gems can slip on the way up. A maths question pops up and the clock stops while you answer. Get it right and the claw holds on. Get it wrong and the gem falls back into the rock, where you can catch it again. At most ",
					6,
					" questions a level (",
					8,
					" on level ",
					LAST_LEVEL,
					")."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "Rare gems"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Sometimes a rare gem is buried near the bottom of a level. It sparkles so you can spot it. At most one turns up on a level, and some are very rare:" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: RARE_GEMS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: g.name }),
					" (",
					RARE_TIER_NAME[g.tier],
					"): ",
					chanceWords(g),
					"."
				] }, g.id)) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Catch one and it goes in your Gem Book for good, even after a new season. Collect them all for a trophy and the gold title The Gem Lord!" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "The Monster Dig"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Catch the Heart Diamond and a gate opens below it, for good: ",
					CAVERNS.length,
					" caverns full of Maths Monsters. Grab a monster and it may wriggle. Answer the question to hold on; get it wrong and it burrows deeper, where you can grab it again. Each cavern has a goal, like “",
					goalWords(CAVERNS[0].cavern.goal),
					"”. One new cavern a day, and passed caverns are always open for more hunting."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: DIG_TIERS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: TIER_RULES[t].name }),
					": about ",
					Math.round(TIER_RULES[t].chance * 1e3) / 10,
					"% of monsters",
					t === "ultra" ? ", only in the deepest caverns" : "",
					".",
					t === "uncommon" || t === "rare" ? " They walk about." : t === "giant" || t === "ultra" ? " They pop out, then burrow away again." : ""
				] }, t)) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Any monster can be shiny (1 in ",
					Math.round(1 / SHINY_CHANCE),
					"). Every monster you catch fills a page of your Monster Book, kept for good. In the caverns the Shop also sells the Monster Lure and the Monster Net."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "The Fossil Dig"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Pass the last cavern (",
					levelSpec(LAST_CAVERN).place,
					") and a new dig opens below it, for good: ",
					BEDS.length,
					" fossil beds, from ",
					BEDS[0].place,
					" to ",
					BEDS[BEDS.length - 1].place,
					". Fossil bones are buried like gems. Each bed has a goal, like “",
					bedGoalWords(BEDS[0].bed.goal),
					"”. Grab a bone and it may crack. A Hold on! question comes up from your own maths: get it right and the bone comes up; get it wrong and it drops deeper, where you can grab it again."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Every bone is a ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "fraction of a skeleton" }),
					". The Moa has 2 bones (halves) and the T. rex has 8 (eighths). Bring up a new bone and it waits in the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Fossil Museum" }),
					" (in Books, on the map). Press ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Fit it on!" }),
					" and you get one short Fit the bone fraction question, the first time each bone goes on. A wrong answer still puts the bone on, and a right one earns a ⭐. A skeleton is finished when its bones make one whole. There are ",
					SKELETONS.length,
					" skeletons and ",
					BONE_COUNT,
					" bones in all, and some skeletons are found in New Zealand."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"One fossil spot in ",
					Math.round(1 / AMMONITE_CHANCE),
					" holds a shiny ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Golden Ammonite" }),
					". Spare copies of a bone go in the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Bone Box" }),
					": swap 2 spare copies for a bone you’re missing. In the beds the Shop also sells the Fossil Brush and the Dig Map. One new bed a day, and passed beds are always open to replay."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "The Rare Bone Book"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Now and then a go in the fossil beds buries a ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "rare find" }),
					", like a Moa Egg or a Raptor Claw. It isn’t a skeleton bone. It’s buried deep, and it can crack like a rare bone. There are ",
					RARE_FINDS.length,
					" to find, from Uncommon to Legendary, and the rarest is the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Lily White Bone" }),
					": 1 go in ",
					RARE_FINDS[RARE_FINDS.length - 1].oneIn,
					". Each find you dig up goes in your ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Rare Bone Book" }),
					" (in Books, on the map), kept for good. Every page shows its chance as a percentage, a fraction and “1 in …”, and how many you’d expect by now from the goes you’ve dug."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "The Asteroid Mine"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Pass the last fossil bed (",
					levelSpec(LAST_BED).place,
					") and a mining ship lands on an asteroid, for good: ",
					ASTEROIDS.length,
					" asteroid levels, from ",
					ASTEROIDS[0].place,
					" to ",
					ASTEROIDS[ASTEROIDS.length - 1].place,
					". Space finds are buried like gems, and each level has a goal, like “",
					spaceGoalWords(ASTEROIDS[0].asteroid.goal),
					"”."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Things move out there!" }),
					" Space rocks drift slowly about, some spin round a big rock in a ring, meteor showers knock loose rocks about every 20 seconds, and at the Black Hole Edge the finds slide towards the middle. Watch, then time your drop. There’s ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "low gravity" }),
					" too: everything reels up ",
					Math.round((LOW_GRAVITY - 1) * 100),
					"% faster."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"A find may wobble loose on the way up. A Hold on! question comes up from your own maths, as with gems (at most ",
					6,
					" a level, ",
					8,
					" on the last asteroid): right, and it comes up; wrong, and it floats back down where you can grab it again. Each new kind goes in your ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Star Chart" }),
					" (in Books, on the map), kept for good, with a real space fact. There are ",
					SPACE_FINDS.length,
					", and the last is the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Star Heart" }),
					", deep in the last asteroid with big rocks orbiting round it: drop through a gap! One find spot in ",
					Math.round(1 / SHOOTING_STAR_CHANCE),
					" holds a shiny ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Shooting Star" }),
					". In the asteroids the Shop also sells the Tractor Beam and the Star Scanner."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "The Jeweller’s Bench"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Every gem you bring up still pays its coins, and one also drops into your ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Gem Pouch" }),
					" (rare gems and the Heart Diamond too). At the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Jeweller’s Bench" }),
					" (on the map, next to the Shop) you make ",
					PIECES.length,
					" pieces of jewellery from pouch gems and coins, from a Quartz Ring (",
					PIECES[0].coins,
					" coins) to the Heart Diamond Crown (",
					PIECES[PIECES.length - 1].coins,
					" coins). A few also need things from the other digs: monsters in your Monster Book, a whole skeleton, or kinds in your Star Chart."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Every new piece gets a ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Polish!" }),
					": ",
					3,
					" questions from your own maths. Each right answer adds a sparkle (up to ",
					3,
					" ✨). A wrong answer never takes the piece away. Polish it again any time in the Jewel Case for ",
					10,
					" coins to add more sparkles."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Your pieces stay in your ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Jewel Case" }),
					" for good. Put one on Nugget and it shows on the map and in the dig. A piece with all ",
					3,
					" sparkles gives +",
					5,
					"% coins on gems while Nugget wears it (on top of a Dig Pet’s Lucky Paw)."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "Dig Pets"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Pass level ",
					5,
					" and a ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Pet Egg" }),
					" appears on the map (the Pet button). Choose who hatches: ",
					PETS.map((p) => p.name).join(", ").replace(/, ([^,]*)$/, " or $1"),
					". Your pet is yours for good and rides on top of your claw."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Pets grow from pet XP: ",
					GO_XP.passed,
					" for a passed go and ",
					GO_XP.other,
					" for any other go (at most ",
					60,
					" a day from goes), and from ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Treat Time" }),
					" once a day: ",
					5,
					" questions from your own maths. Each right answer is a treat (+",
					TREAT_XP.right,
					" XP); a wrong one still gives +",
					TREAT_XP.wrong,
					". Each pet level adds a power:"
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: POWER_LINES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						"Level ",
						p.level,
						", ",
						p.name
					] }),
					": ",
					p.text
				] }, p.level)) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Powers never skip a maths question. When a pet reaches level ",
					5,
					", a second egg appears, so you can have up to ",
					2,
					" pets and choose which one rides with you."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "Burrow Bosses"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"A boss sleeps at the bottom of each part of the dig: ",
					BOSSES.map((b) => `${b.boss.name} (${b.boss.what}, after ${levelName(b.boss.after).toLowerCase()})`).join(", "),
					". Once you’ve passed that part’s last level, its ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "lair" }),
					" opens for good: find it at the bottom of the level map."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"The boss tunnels side to side with ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "3 glowing weak spots" }),
					". Drop the claw on one for a ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Strike!" }),
					": a question from your own maths (the clock waits). Right, and it’s a big hit. Wrong, and the boss shrugs it off and the spot moves. Hitting the boss anywhere else just bonks off. Every few seconds it kicks a rock up into the field: grab rocks that get in your way. Hit it ",
					BOSSES.map((b) => b.boss.health).join(", "),
					" times (boss by boss) in ",
					90,
					" seconds to win. After ",
					12,
					" questions in a fight, a weak-spot hit counts without one."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Your first win of each boss each day opens its ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Boss Chest" }),
					" (",
					BOSSES.map((b) => b.boss.chest).join(", "),
					" coins). Rematches any time, for fun and a faster time (they keep ",
					Math.round(REPLAY_COIN_SHARE * 100),
					"% of the chest). Your first win of each boss gives you its claw look. The ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Boss Hall" }),
					" (on the map) shows every boss, your wins and your fastest time. Beat one with ",
					30,
					" seconds left for ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Speed Strike" }),
					"! Your Dig Pet rides along, but pet powers and jewel perks rest in a boss fight: it’s the same fight for everyone."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "One new level a day"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You can try today’s new level as many times as you like. Once you pass it, the next level opens tomorrow. Levels you’ve passed are always open to replay. Some days your teacher may give unlimited new levels." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "Stars and coins"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"1 star for passing, 2 for passing with ",
					15,
					" seconds left, 3 for that and catching every kind of gem on the level."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Passing a new level keeps all its coins. A replay, or a try that falls short, keeps ",
					sharePercent,
					"% of them."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Mystery sacks hold coins (",
					SACK.coinsLow + SACK.coinsPerLevel,
					" or more), ",
					SACK.seconds,
					" extra seconds, or a free boost."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "The Shop"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"The Shop has two tabs. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Boosts" }),
					" help on your next level only:"
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: BOOSTS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: b.name }),
					" (",
					b.base,
					" + ",
					b.perLevel,
					" × the ",
					b.asteroids ? "asteroid" : b.beds ? "bed" : b.caverns ? "cavern" : "level",
					" number",
					b.asteroids ? ", asteroids only" : b.beds ? ", beds only" : b.caverns ? ", caverns only" : "",
					"): ",
					b.id === "extraTime" ? `10 more seconds.` : b.about
				] }, b.id)) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Claw looks" }),
					" are kept for good. They change how your claw looks, never how it digs: Common ",
					RARITY_PRICE.common,
					", Cool ",
					RARITY_PRICE.cool,
					", Epic ",
					RARITY_PRICE.epic,
					", Legendary ",
					RARITY_PRICE.legendary,
					" coins. The special of the week costs ",
					Math.round(SPECIAL_SHARE * 100),
					"% of its price. A few can’t be bought: you win them."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "Achievements and points"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: ACHIEVEMENTS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: a.emoji
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: a.name }),
					" – ",
					a.for,
					"."
				] }, a.id)) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Points: ",
					POINTS.firstPass,
					" for passing a level for the first time, ",
					POINTS.newStar,
					" for each new star, ",
					POINTS.diamond,
					" for the Heart Diamond. Everyone who finds it goes in the Hall of Diamond Finders."
				] })
			]
		})
	});
}
//#endregion
//#region shared/diamond/random.ts
function makeRandom(seed) {
	let s = seed >>> 0;
	const next = () => {
		s = s + 1831565813 >>> 0;
		let t = s;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return (t ^ t >>> 14) >>> 0;
	};
	const fraction = () => next() / 4294967296;
	return {
		int: (n) => next() % n,
		fraction,
		between: (lo, hi) => lo + (hi - lo) * fraction()
	};
}
/** A new seed made from a seed and a number (a catch, a slot, a try), mixed so neighbours look unrelated. */
function mixSeed(seed, n) {
	let h = (seed ^ Math.imul(n + 1, 2654435761)) >>> 0;
	h = Math.imul(h ^ h >>> 16, 2246822507) >>> 0;
	h = Math.imul(h ^ h >>> 13, 3266489909) >>> 0;
	return (h ^ h >>> 16) >>> 0;
}
/** Streams of the level seed, kept apart so a new kind of random draw never shifts another. */
var STREAM = {
	field: 0,
	catch: 1e3,
	landing: 5e3,
	rare: 9e3,
	monster: 12e3,
	fossil: 15e3,
	rareFind: 18e3,
	space: 21e3,
	drift: 24e3,
	boss: 27e3,
	kick: 3e4
};
//#endregion
//#region shared/diamond/field.ts
/**
* The buried field for a level, made from the level's seed: gems (rarer ones fewer, smaller and deeper), rocks,
* mystery sacks and cave crabs. The same seed always gives the same field, so the server can replay a level.
*/
/** Where a thing is at a tick (crabs walk there and back; on the asteroids things drift, orbit, slide and get knocked about). */
function thingAt(t, tick) {
	if (t.move) return moveAt(t.move, tick);
	if (t.spot) return spotAt(t.spot, tick);
	if (t.patrol) return patrolAt(t.patrol, tick);
	if (t.kick) return kickAt(t.kick, tick);
	if (!t.crab) return {
		x: t.x,
		y: t.y
	};
	const span = t.crab.xMax - t.crab.xMin;
	const p = (t.crab.phase + tick * t.crab.speed) % (2 * span);
	return {
		x: p < span ? t.crab.xMin + p : t.crab.xMax - (p - span),
		y: t.y
	};
}
/** Can the claw touch it at this tick? Everything can, except a popping monster while it's burrowed away. */
function shownAt(t, tick) {
	if (t.kick) return tick >= t.kick.at;
	const pop = t.monster?.pop;
	if (!pop) return true;
	return (tick + pop.phase) % (pop.on + pop.off) < pop.on;
}
/** Which way a whole degree points, from the fixed table (0 is straight down, positive is to the right). */
function direction(degree) {
	const a = degree < 0 ? -degree : degree;
	return {
		dx: degree < 0 ? -SIN[a] : SIN[a],
		dy: COS[a]
	};
}
/** The widest whole degree the claw reaches. */
var MAX_DEGREE = 70;
/**
* The first thing a claw sent out at this degree would touch if everything stayed where it is at `tick`, and how far
* out. Worked out in one go (with a square root), so it's for planning (making fields, bots), not for the replay.
*/
function firstHit(things, degree, tick = 0) {
	const { dx, dy } = direction(degree);
	let best = null;
	for (const t of things) {
		const at = thingAt(t, tick);
		const cx = at.x - PIVOT.x;
		const cy = at.y - PIVOT.y;
		const along = cx * dx + cy * dy;
		if (along <= 0) continue;
		const reach = t.r + 10;
		const side2 = cx * cx + cy * cy - along * along;
		if (side2 > reach * reach) continue;
		const length = along - Math.sqrt(reach * reach - side2);
		if (!best || length < best.length) best = {
			thing: t,
			length
		};
	}
	return best;
}
/** Would a thing at (x, y), walking right as far as xMax, come too close to anything already buried? */
function overlaps(list, x, y, r, xMax = x) {
	for (const p of list) {
		const px = Math.max(p.x, Math.min(x, p.crab ? p.crab.xMax : p.x));
		const ddx = px - Math.max(x, Math.min(px, xMax));
		const ddy = p.y - y;
		const need = p.r + r + 8;
		if (ddx * ddx + ddy * ddy < need * need) return true;
	}
	return false;
}
/** The left and right edges a thing of size r can be buried between at depth y. */
function rowAt(y, r) {
	const half = REACH_SLOPE * (y - PIVOT.y);
	return [Math.max(r + 4, PIVOT.x - half), Math.min(FIELD_W - r - 4, PIVOT.x + half)];
}
/** How close a thing of size r at (x, y) comes to the clear line from the winch down to `to` (by the claw's reach). */
function inCorridor(to, x, y, r) {
	const ax = to.x - PIVOT.x;
	const ay = to.y - PIVOT.y;
	const along = Math.max(0, Math.min(1, ((x - PIVOT.x) * ax + (y - PIVOT.y) * ay) / (ax * ax + ay * ay)));
	const dx = x - (PIVOT.x + along * ax);
	const dy = y - (PIVOT.y + along * ay);
	const need = r + 10 + 6;
	return dx * dx + dy * dy < need * need;
}
function spot(rng, placed, r, minY, maxY, clear) {
	for (let i = 0; i < 80; i++) {
		const y = rng.between(minY, maxY);
		const [lo, hi] = rowAt(y, r);
		if (hi <= lo) continue;
		const x = rng.between(lo, hi);
		if (!overlaps(placed, x, y, r) && !(clear && inCorridor(clear, x, y, r))) return {
			x,
			y
		};
	}
	return null;
}
function sackPrize(rng, level) {
	const roll = rng.fraction();
	if (roll < SACK.coinsChance) {
		const low = SACK.coinsLow + level * SACK.coinsPerLevel;
		return { coins: low + rng.int(low + 1) };
	}
	if (roll < SACK.coinsChance + SACK.secondsChance) return { seconds: SACK.seconds };
	return { boost: SACK_BOOST_IDS[rng.int(SACK_BOOST_IDS.length)] };
}
function buildField(level, rng) {
	const spec = levelSpec(level);
	const things = [];
	const add = (t) => things.push({
		id: things.length,
		...t
	});
	const bottom = (r) => 700 - r - 6;
	let guards = 0;
	let clear = null;
	if (spec.gems[GEMS.length - 1]) {
		const d = GEMS[GEMS.length - 1];
		const y = rng.between(d.minY, bottom(d.r));
		const x = PIVOT.x + rng.between(-150, 150);
		add({
			kind: "gem",
			gem: d.id,
			x,
			y,
			r: d.r
		});
		clear = things[0];
		for (let g = 0; g < 2; g++) {
			const side = g % 2 === 0 ? -1 : 1;
			const gy = y - rng.between(70, 110);
			const gx = PIVOT.x + (x - PIVOT.x) * (gy - PIVOT.y) / (y - PIVOT.y) + side * (ROCKS.big.r + 10 + 6 + rng.between(4, 30));
			if (!overlaps(things, gx, gy, ROCKS.big.r)) {
				add({
					kind: "rock",
					rock: "big",
					x: gx,
					y: gy,
					r: ROCKS.big.r
				});
				guards++;
			}
		}
	}
	for (let i = Math.min(spec.gems.length, GEMS.length - 1) - 1; i >= 0; i--) {
		const g = GEMS[i];
		for (let n = 0; n < spec.gems[i]; n++) {
			const at = spot(rng, things, g.r, g.minY, bottom(g.r), clear);
			if (at) add({
				kind: "gem",
				gem: g.id,
				...at,
				r: g.r
			});
		}
	}
	for (const [size, count] of [["big", spec.bigRocks - guards], ["small", spec.smallRocks]]) {
		const r = ROCKS[size].r;
		for (let n = 0; n < count; n++) {
			const at = spot(rng, things, r, 150, bottom(r), clear);
			if (at) add({
				kind: "rock",
				rock: size,
				...at,
				r
			});
		}
	}
	for (let n = 0; n < spec.sacks; n++) {
		const at = spot(rng, things, 22, 200, bottom(22), clear);
		if (at) add({
			kind: "sack",
			sack: sackPrize(rng, level),
			...at,
			r: 22
		});
	}
	const kinds = GEMS.slice(0, Math.min(level, GEMS.length - 1));
	for (let n = 0; n < spec.crabs; n++) for (let tries = 0; tries < 40; tries++) {
		const y = rng.between(300, bottom(20));
		const [lo, hi] = rowAt(y, 20);
		const walk = rng.between(150, 300);
		if (hi - lo < walk) continue;
		const xMin = rng.between(lo, hi - walk);
		if (overlaps(things, xMin, y, 20, xMin + walk)) continue;
		const gem = rng.fraction() < .7 ? kinds[Math.max(rng.int(kinds.length), rng.int(kinds.length))].id : void 0;
		add({
			kind: "crab",
			crab: {
				xMin,
				xMax: xMin + walk,
				speed: rng.between(CRAB_SPEED[0], CRAB_SPEED[1]),
				phase: rng.between(0, 2 * walk),
				gem
			},
			x: xMin,
			y,
			r: 20
		});
		break;
	}
	return things;
}
/** Gem value buried in a field (crabs' gems not counted). */
function fieldValue(things) {
	let total = 0;
	for (const t of things) if (t.kind === "gem" && t.gem) total += t.value ?? gemOf(t.gem).value;
	return total;
}
/** Can the claw reach the Heart Diamond without touching anything else first (crabs aside), at DIAMOND_OPENING degrees or more? */
function diamondReachable(things) {
	const still = things.filter((t) => t.kind !== "crab");
	let open = 0;
	for (let d = -MAX_DEGREE; d <= MAX_DEGREE; d++) if (firstHit(still, d)?.thing.gem === "heartDiamond") open++;
	return open >= 6;
}
function fieldOk(level, things) {
	const spec = levelSpec(level);
	if (things.filter((t) => t.kind === "gem").length !== spec.gems.reduce((a, b) => a + b, 0)) return false;
	if (level === LAST_LEVEL) return diamondReachable(things);
	return fieldValue(things) >= FIELD_VALUE_MARGIN * spec.target;
}
/** Which rare gem (if any) turns up on a go with this seed: one roll, so each gem's chance is its real chance on a go. */
function rareFor(seed) {
	const roll = makeRandom(mixSeed(seed, STREAM.rare)).fraction();
	let upTo = 0;
	for (let i = RARE_GEMS.length - 1; i >= 0; i--) {
		upTo += RARE_GEMS[i].chance;
		if (roll < upTo) return RARE_GEMS[i].id;
	}
	return null;
}
/**
* Buries the go's rare gem (if one turned up) somewhere the claw can reach, clear of everything else and of the line down
* to the Heart Diamond. Its own random stream, so the rest of the field is exactly as it would be without it.
*/
function addRare(things, seed) {
	const id = rareFor(seed);
	if (!id) return things;
	const g = gemOf(id);
	const rng = makeRandom(mixSeed(seed, STREAM.rare + 1));
	const clear = things.find((t) => t.gem === "heartDiamond") ?? null;
	const at = spot(rng, things, g.r, g.minY, 700 - g.r - 6, clear) ?? spot(rng, things, g.r, 380, 700 - g.r - 6, clear);
	return at ? [...things, {
		id: things.length,
		kind: "gem",
		gem: id,
		...at,
		r: g.r
	}] : things;
}
/**
* Buries a cavern's monsters (Monster Dig, levels 11 to 20), after everything else and from their own random stream, so
* the gems, rocks and sacks are made exactly as on any level. Common ones sit still, uncommon and rare ones walk, and
* the rarest pop out and burrow away again. The Monster Lure makes the rarer tiers likelier.
*/
function addMonsters(things, level, seed, lure) {
	const cavern = levelSpec(level).cavern;
	if (!cavern) return things;
	const rng = makeRandom(mixSeed(seed, STREAM.monster));
	const out = [...things];
	const bottom = (r) => 700 - r - 6;
	for (let n = 0; n < cavern.monsters; n++) {
		const m = rollMonster(rng, level, lure);
		const rule = TIER_RULES[m.tier];
		const r = rule.r;
		const minY = 200 + 60 * [
			"common",
			"uncommon",
			"rare",
			"giant",
			"ultra"
		].indexOf(m.tier);
		const monster = {
			species: m.species,
			tier: m.tier,
			shiny: m.shiny
		};
		const move = rule.move;
		if (move !== "still" && "walk" in move) {
			for (let tries = 0; tries < 40; tries++) {
				const y = rng.between(minY, bottom(r));
				const [lo, hi] = rowAt(y, r);
				const walk = rng.between(120, 240);
				if (hi - lo < walk) continue;
				const xMin = rng.between(lo, hi - walk);
				if (overlaps(out, xMin, y, r, xMin + walk)) continue;
				const crab = {
					xMin,
					xMax: xMin + walk,
					speed: rng.between(move.walk[0], move.walk[1]),
					phase: rng.between(0, 2 * walk)
				};
				out.push({
					id: out.length,
					kind: "monster",
					monster,
					crab,
					x: xMin,
					y,
					r
				});
				break;
			}
			if (out[out.length - 1]?.monster === monster) continue;
		}
		if (move !== "still" && "pop" in move) monster.pop = {
			...move.pop,
			phase: rng.int(move.pop.on + move.pop.off)
		};
		const at = spot(rng, out, r, minY, bottom(r), null) ?? spot(rng, out, r, 150, bottom(r), null);
		if (at) out.push({
			id: out.length,
			kind: "monster",
			monster,
			...at,
			r
		});
	}
	return out;
}
/**
* Buries a bed's fossils (Fossil Dig, levels 21 to 30), after everything else and from their own random stream, so the
* rest of the field is made exactly as on any level. Rarer bones lie deeper. Bed 10 also gets its Megalodon bone, deep down.
*/
function addFossils(things, level, seed) {
	const bed = levelSpec(level).bed;
	if (!bed) return things;
	const rng = makeRandom(mixSeed(seed, STREAM.fossil));
	const out = [...things];
	const bottom = (r) => 700 - r - 6;
	if (bed.goal.megalodon) {
		const r = MEGALODON_DEEP.r;
		const fossil = {
			bone: boneId("megalodon", 1 + rng.int(12)),
			tier: "super",
			deep: true
		};
		const at = spot(rng, out, r, MEGALODON_DEEP.minY, bottom(r), null) ?? spot(rng, out, r, 420, bottom(r), null);
		if (at) out.push({
			id: out.length,
			kind: "fossil",
			fossil,
			...at,
			r
		});
	}
	const rolled = Array.from({ length: bed.fossils }, () => rollFossil(rng, level));
	const need = bed.goal.atLeast;
	if (need && !rolled.some((f) => f.bone !== "ammonite" && FOSSIL_TIERS.indexOf(f.tier) >= FOSSIL_TIERS.indexOf(need))) rolled[0] = rollFossil(rng, level, need);
	for (const fossil of rolled) {
		const r = fossilRule(fossil).r;
		const at = spot(rng, out, r, FOSSIL_MIN_Y[fossil.tier], bottom(r), null) ?? spot(rng, out, r, 150, bottom(r), null);
		if (at) out.push({
			id: out.length,
			kind: "fossil",
			fossil,
			...at,
			r
		});
	}
	return out;
}
/**
* Buries the go's Rare Bone Book find (if one turned up), deep and clear of everything else, after the fossils and from
* its own random stream, so the rest of the field is exactly as it was before the book.
*/
function addRareFind(things, level, seed) {
	if (!levelSpec(level).bed) return things;
	const rng = makeRandom(mixSeed(seed, STREAM.rareFind));
	const find = rareFindFor(rng.fraction(), level);
	if (!find) return things;
	const fossil = {
		bone: find.id,
		tier: FIND_AS_FOSSIL[find.tier],
		find: true
	};
	const r = find.r;
	const bottom = 700 - r - 6;
	const at = spot(rng, things, r, find.minY, bottom, null) ?? spot(rng, things, r, 380, bottom, null);
	return at ? [...things, {
		id: things.length,
		kind: "fossil",
		fossil,
		...at,
		r
	}] : things;
}
/** The nearest two flat walks (or still spots) of two things come within `gap` of touching? */
function near(a, x, y, r, gap) {
	const ddx = Math.max(a.x, Math.min(x, a.crab ? a.crab.xMax : a.x)) - x;
	const ddy = a.y - y;
	const need = a.r + r + gap;
	return ddx * ddx + ddy * ddy < need * need;
}
/**
* Buries an asteroid level's space finds (Asteroid Mine, levels 31 to 40) after everything else and from their own random
* stream (STREAM.space), so every other level's field is made exactly as before. Orbit rings (a big rock with small rocks
* and a find spinning round it) come first, then the rest of the finds, rarer ones deeper. Level 40 also gets the Star
* Heart deep in the middle: the line down to it is cleared, and big rocks orbit round it, so the claw drops through a gap.
*/
function addSpace(things, level, seed) {
	const spec = levelSpec(level).asteroid;
	if (!spec) return things;
	const rng = makeRandom(mixSeed(seed, STREAM.space));
	let out = [...things];
	let next = things.reduce((n, t) => Math.max(n, t.id + 1), 0);
	const add = (t) => out.push({
		id: next++,
		...t
	});
	const bottom = (r) => 700 - r - 6;
	const rings = [];
	let clear = null;
	if (spec.heart) {
		const r = STAR_HEART_DEEP.r;
		const ringR = HEART_RING.radius + ROCKS.big.r;
		const y = rng.between(STAR_HEART_DEEP.minY, bottom(ringR));
		const x = PIVOT.x + rng.between(-120, 120);
		const heart = {
			id: -1,
			kind: "space",
			x,
			y,
			r
		};
		out = out.filter((t) => !inCorridor(heart, t.x, t.y, t.r) && !near(t, x, y, ringR, 8));
		add({
			kind: "space",
			space: {
				id: STAR_HEART,
				tier: "super",
				deep: true
			},
			x,
			y,
			r
		});
		clear = out[out.length - 1];
		const speed = (rng.fraction() < .5 ? -1 : 1) * rng.between(HEART_RING.speed[0], HEART_RING.speed[1]);
		const start = rng.between(0, 3600);
		for (let i = 0; i < HEART_RING.rocks; i++) {
			const move = {
				kind: "orbit",
				cx: x,
				cy: y,
				radius: HEART_RING.radius,
				deg: start + i * 3600 / HEART_RING.rocks,
				speed
			};
			add({
				kind: "rock",
				rock: "big",
				...moveAt(move, 0),
				r: ROCKS.big.r,
				move
			});
		}
		rings.push({
			id: -2,
			kind: "rock",
			x,
			y,
			r: ringR
		});
	}
	const rolled = Array.from({ length: spec.finds }, () => rollSpace(rng, level));
	const need = spec.goal.atLeast;
	if (need && !rolled.some((f) => f.id !== "shootingStar" && SPACE_TIERS.indexOf(f.tier) >= SPACE_TIERS.indexOf(need))) rolled[0] = rollSpace(rng, level, need);
	for (let k = 0; k < spec.orbits; k++) {
		const sweep = ORBIT.radius + ROCKS.small.r;
		let at = null;
		for (let i = 0; i < 60 && !at; i++) {
			const y = rng.between(130 + sweep + 10, bottom(sweep));
			const [lo, hi] = rowAt(y - sweep, 4);
			if (hi - lo <= 2 * sweep) continue;
			const x = rng.between(lo + sweep, hi - sweep);
			if (!overlaps(rings, x, y, sweep)) at = {
				x,
				y
			};
		}
		if (!at) continue;
		const c = at;
		out = out.filter((t) => !near(t, c.x, c.y, sweep, 8));
		add({
			kind: "rock",
			rock: "big",
			...at,
			r: ROCKS.big.r
		});
		const speed = (rng.fraction() < .5 ? -1 : 1) * rng.between(ORBIT.speed[0], ORBIT.speed[1]);
		const start = rng.between(0, 3600);
		const members = ORBIT.rocks + (rolled.length ? 1 : 0);
		for (let i = 0; i < members; i++) {
			const move = {
				kind: "orbit",
				cx: at.x,
				cy: at.y,
				radius: ORBIT.radius,
				deg: start + i * 3600 / members,
				speed
			};
			if (i === ORBIT.rocks) {
				const space = rolled.shift();
				add({
					kind: "space",
					space,
					...moveAt(move, 0),
					r: spaceRule(space).r,
					move
				});
			} else add({
				kind: "rock",
				rock: "small",
				...moveAt(move, 0),
				r: ROCKS.small.r,
				move
			});
		}
		rings.push({
			id: -3 - k,
			kind: "rock",
			...at,
			r: sweep
		});
	}
	for (const space of rolled) {
		const r = spaceRule(space).r;
		const at = spot(rng, [...out, ...rings], r, SPACE_MIN_Y[space.tier], bottom(r), clear) ?? spot(rng, [...out, ...rings], r, 150, bottom(r), clear);
		if (at) add({
			kind: "space",
			space,
			...at,
			r
		});
	}
	return out;
}
/**
* Sets the things on an asteroid level moving, from their own random stream (STREAM.drift): meteor showers knock the
* loose small rocks about (each shower's spot fixed now), the finds slide towards the black hole on Black Hole Edge, and
* a share of the loose things drift slowly in a little box. Things in an orbit ring already move.
*/
function addDrift(things, level, seed) {
	const spec = levelSpec(level).asteroid;
	if (!spec) return things;
	const rng = makeRandom(mixSeed(seed, STREAM.drift));
	const bottom = (r) => 700 - r - 6;
	const inside = (x, y, r) => {
		const cy = Math.max(130 + r, Math.min(bottom(r), y));
		const [lo, hi] = rowAt(cy, r);
		return {
			x: Math.max(lo, Math.min(hi, x)),
			y: cy
		};
	};
	return things.map((t) => {
		if (t.move || t.crab || t.space?.deep) return t;
		if (spec.showers && t.kind === "rock" && t.rock === "small") {
			const at = [t.x, t.y];
			let x = t.x, y = t.y;
			for (let n = 0; n < SHOWERS_KEPT; n++) {
				({x, y} = inside(x + rng.between(-KNOCK.dx, KNOCK.dx), y + rng.between(-KNOCK.dy, KNOCK.dy), t.r));
				at.push(x, y);
			}
			return {
				...t,
				move: {
					kind: "knock",
					at
				}
			};
		}
		if (spec.pull && t.kind === "space") {
			const dx = PULL.x - t.x, dy = PULL.y - t.y;
			const d = Math.sqrt(dx * dx + dy * dy);
			const stop = rng.between(PULL.stop[0], PULL.stop[1]) + t.r;
			const v = rng.between(PULL.speed[0], PULL.speed[1]);
			if (d <= stop) return t;
			return {
				...t,
				move: {
					kind: "pull",
					x: t.x,
					y: t.y,
					ux: dx / d,
					uy: dy / d,
					v,
					far: d - stop
				}
			};
		}
		const loose = t.kind === "gem" || t.kind === "sack" || t.kind === "space" || t.kind === "rock" && t.rock === "small";
		if (!spec.drift || !loose || rng.fraction() >= spec.drift.share) return t;
		const dx = rng.between(30, 90), dy = rng.between(8, 30);
		const v = rng.between(spec.drift.speed[0], spec.drift.speed[1]);
		const side = t.x < PIVOT.x ? PIVOT.x - t.x : t.x - PIVOT.x;
		const yMin = Math.min(t.y, Math.max(130 + t.r, t.y - dy, PIVOT.y + side / REACH_SLOPE)), yMax = Math.min(bottom(t.r), t.y + dy);
		const [lo, hi] = rowAt(yMin, t.r);
		const xMin = Math.max(lo, Math.min(t.x, t.x - dx)), xMax = Math.min(hi, Math.max(t.x, t.x + dx));
		const sx = Math.max(xMin, Math.min(xMax, t.x)), sy = Math.max(yMin, Math.min(yMax, t.y));
		const wx = 2 * (xMax - xMin), wy = 2 * (yMax - yMin);
		const px = rng.fraction() < .5 ? sx - xMin : wx - (sx - xMin);
		const py = rng.fraction() < .5 ? sy - yMin : wy - (sy - yMin);
		const move = {
			kind: "drift",
			xMin,
			xMax,
			yMin,
			yMax,
			vx: v,
			vy: v * rng.between(.2, .5),
			px,
			py
		};
		return {
			...t,
			...moveAt(move, 0),
			move
		};
	});
}
/** Meteor showers each knocked rock has a spot for (more than any level could last). */
var SHOWERS_KEPT = 30;
/**
* A boss fight's field (levels 101 to 104), from the fight's own streams (STREAM.boss, STREAM.kick): the boss tunnelling
* side to side near the bottom, its 3 weak spots on different anchors, a few small rocks lying in the field, and the rocks
* it will kick up (one batch every `kickEvery` seconds, each landing above the boss within the claw's reach).
*/
function makeBossField(level, seed) {
	const spec = levelSpec(level);
	const b = spec.boss;
	const rng = makeRandom(mixSeed(seed, STREAM.boss));
	const things = [];
	const add = (t) => things.push({
		id: things.length,
		...t
	});
	const patrol = {
		xMin: b.xMin,
		xMax: b.xMax,
		y: b.y,
		speed: b.speed,
		phase: rng.between(0, 2 * (b.xMax - b.xMin))
	};
	add({
		kind: "boss",
		patrol,
		...patrolAt(patrol, 0),
		r: b.r
	});
	const anchors = [];
	while (anchors.length < 3) {
		const a = rng.int(ANCHORS.length);
		if (!anchors.includes(a)) anchors.push(a);
	}
	for (const anchor of anchors) {
		const weak = {
			patrol,
			anchor,
			...anchorAt(b, anchor)
		};
		add({
			kind: "spot",
			spot: weak,
			...spotAt(weak, 0),
			r: b.spot
		});
	}
	const top = b.y - b.r - b.spot - ROCKS.small.r - 12;
	for (let n = 0; n < b.rocks; n++) {
		const at = spot(rng, things.filter((t) => t.kind === "rock"), ROCKS.small.r, 190, top, null);
		if (at) add({
			kind: "rock",
			rock: "small",
			...at,
			r: ROCKS.small.r
		});
	}
	const kicks = makeRandom(mixSeed(seed, STREAM.kick));
	const every = b.kickEvery * 30;
	const last = spec.seconds * 30 - 18;
	for (let at = every; at <= last; at += every) {
		const from = patrolAt(patrol, at);
		for (let n = 0; n < b.kick; n++) {
			const y = kicks.between(210, top);
			const [lo, hi] = rowAt(y, ROCKS.small.r);
			const x = Math.max(lo, Math.min(hi, from.x + kicks.between(-260, 260)));
			add({
				kind: "rock",
				rock: "small",
				kick: {
					at,
					fx: from.x,
					fy: from.y - b.r,
					x,
					y
				},
				x,
				y,
				r: ROCKS.small.r
			});
		}
	}
	return things;
}
/** The field for a level from its seed. Tries the next seed in line until every gem fits and the level can be passed. */
function makeField(level, seed, lure = false) {
	if (levelSpec(level).boss) return makeBossField(level, seed);
	let things = [];
	for (let attempt = 0; attempt < 60; attempt++) {
		things = buildField(level, makeRandom(mixSeed(seed, STREAM.field + attempt)));
		if (fieldOk(level, things)) break;
	}
	return addDrift(addSpace(addRareFind(addFossils(addMonsters(addRare(things, seed), level, seed, lure), level, seed), level, seed), level, seed), level, seed);
}
/** The monsters buried in a field. */
var monstersIn = (things) => things.filter((t) => t.kind === "monster");
/** The rare gem buried in a field, if there is one. */
var rareIn = (things) => things.find((t) => t.kind === "gem" && RARE_GEMS.some((g) => g.id === t.gem));
/**
* The guided first go's field: level 1 with a big quartz straight below and nothing in the way, so wherever the slow,
* narrow swing is when the pupil presses Drop, the claw catches it.
*/
function makeStarterField(seed) {
	const q = STARTER.quartz;
	const wedge = .45;
	const kept = makeField(1, seed).filter((t) => {
		const dx = t.x - q.x;
		const dy = t.y - q.y;
		const need = t.r + q.r + 8;
		if (dx * dx + dy * dy < need * need) return false;
		const side = t.x - PIVOT.x < 0 ? PIVOT.x - t.x : t.x - PIVOT.x;
		return !(t.y < q.y + q.r + t.r && side - t.r < wedge * (t.y - PIVOT.y) + 10);
	});
	return [{
		id: 0,
		kind: "gem",
		gem: "quartz",
		value: q.value,
		x: q.x,
		y: q.y,
		r: q.r
	}, ...kept.map((t, i) => ({
		...t,
		id: i + 1
	}))];
}
//#endregion
//#region shared/diamond/engine.ts
/**
* One level of Diamond Drop as a pure, seeded state machine (docs/DIAMOND-PLAN.md, sections 3 and 5).
*
* `startLevel` makes the level from its seed; `step` moves it on one tick (with the pupil pressing Drop or Finish, or
* not); when a gem slips the level waits on a Hold on! question, and `answer` gives it the server's mark. `playLevel`
* replays a whole recorded level from `(level, seed, drops, boosts, marks)`, which is how the server checks a result.
* While playing only + − × ÷ are used, with the fixed angle table, so every browser and the server agree exactly.
* Slips come only from the seed and the catch number; the outcome only from the mark for each question slot.
*/
/** Every gem perk's percent, added up (0: none). */
var gemPerkPercent = (perks) => petPowers(perks.pet ?? 0).gemBonusPercent + (perks.jewel ? 5 : 0);
/**
* The extra coins `value` worth of gems pays, from every perk together (the pet's Lucky Paw +10%, a worn 3-sparkle jewel
* +5%), rounded down once. A go works it out on all the gem value banked so far, so small gems add up too (`bank`).
* The one place gem coin bonuses are worked out, so the browser and the server's replay agree.
*/
function gemBonusCoins(value, perks) {
	const percent = gemPerkPercent(perks);
	return percent > 0 && value > 0 ? Math.floor(value * percent / 100) : 0;
}
var has = (s, b) => s.boosts.includes(b);
/**
* `field` is the seed of what's buried. It is the go's own seed unless the pupil left an earlier go of this level
* unfinished: then the same field comes back (server.ts), so leaving and coming in again can't fish for rare gems.
*/
function startLevel(level, seed, boosts = [], starter = false, field = seed, pet = 0, jewel = false) {
	const spec = levelSpec(level);
	const isStarter = starter && level === 1;
	const things = isStarter ? makeStarterField(field) : makeField(level, field, boosts.includes("monsterLure"));
	const fight = isBoss(level);
	const seconds = spec.seconds + (boosts.includes("extraTime") ? 10 : 0) + (fight ? 0 : petPowers(pet).extraSeconds);
	return {
		level,
		seed,
		field,
		boosts: [...new Set(boosts)],
		starter: isStarter,
		things,
		buried: new Set(things.map((t) => t.id)),
		tick: 0,
		endTick: seconds * 30,
		phase: "swing",
		swing: 0,
		swingDir: 1,
		starterSwing: isStarter,
		degree: 0,
		length: 0,
		grabbed: null,
		carrying: null,
		carryingMonster: null,
		carryingFossil: null,
		carryingSpace: null,
		weight: "empty",
		slipsDue: [],
		catchNo: 0,
		slotsUsed: 0,
		waitingSlot: null,
		blasterLeft: boosts.includes("rockBlaster"),
		netLeft: boosts.includes("monsterNet"),
		brushLeft: boosts.includes("fossilBrush"),
		beamLeft: boosts.includes("tractorBeam"),
		monsters: [],
		fossils: [],
		space: [],
		bossHits: 0,
		freeHits: 0,
		strikes: 0,
		strikeSpot: null,
		banked: 0,
		coins: 0,
		passTick: null,
		leftAtPass: 0,
		caught: {},
		freeBoost: null,
		shots: [],
		slips: [],
		pet,
		sniffed: fight ? [] : sniffTargets(things, pet),
		jewel: jewel && !fight,
		bonusCoins: 0
	};
}
/** The claw's angle now, in whole degrees (0 straight down, positive to the right). */
var clawDegree = (s) => (s.swing - s.swing % 10) / 10;
/** Has the level's goal been met (the target; on the last level the Heart Diamond; in a cavern or bed its own goal)? */
function goalMet(s) {
	const { cavern, bed, asteroid, boss } = levelSpec(s.level);
	if (boss) return s.bossHits >= boss.health;
	if (asteroid) return spaceGoalMet(asteroid.goal, s.space);
	if (cavern) return goalMet$1(cavern.goal, s.monsters);
	if (bed) return bedGoalMet(bed.goal, s.fossils);
	return s.level === LAST_LEVEL ? (s.caught.heartDiamond ?? 0) > 0 : s.banked >= levelSpec(s.level).target;
}
function swingOn(s) {
	const range = s.starterSwing ? STARTER.swingRange : 700;
	s.swing += s.swingDir * (s.starterSwing ? STARTER.swingSpeed : 20);
	if (s.swing > range) {
		s.swing = 2 * range - s.swing;
		s.swingDir = -1;
	} else if (s.swing < -range) {
		s.swing = -2 * range - s.swing;
		s.swingDir = 1;
	}
}
function reelSpeed(s) {
	const base = REEL_SPEED[s.weight];
	const winched = has(s, "strongWinch") && s.weight !== "empty" && s.weight !== "light" ? base * STRONG_WINCH : base;
	return isAsteroid(s.level) ? winched * LOW_GRAVITY : winched;
}
function tip(s) {
	const { dx, dy } = direction(s.degree);
	return {
		x: PIVOT.x + s.length * dx,
		y: PIVOT.y + s.length * dy
	};
}
/** The claw touched `t`: grab it, and decide from the seed and the catch number whether (and where) it will slip. */
function grab(s, t) {
	const shot = s.shots[s.shots.length - 1];
	shot.turnTick = s.tick;
	shot.length = s.length;
	shot.grabbed = t.id;
	shot.kind = t.kind;
	s.buried.delete(t.id);
	s.grabbed = t;
	s.phase = "reel";
	s.slipsDue = [];
	const rng = makeRandom(mixSeed(s.seed, STREAM.catch + s.catchNo));
	s.catchNo++;
	if (s.starterSwing) s.starterSwing = false;
	if (t.kind === "rock") {
		if (s.blasterLeft) {
			s.blasterLeft = false;
			shot.blasted = true;
			s.weight = "empty";
		} else s.weight = ROCKS[t.rock].weight;
		s.carrying = null;
		return;
	}
	if (t.kind === "sack") {
		s.weight = "light";
		s.carrying = null;
		return;
	}
	if (t.kind === "monster" && t.monster) {
		const m = t.monster;
		const rule = TIER_RULES[m.tier];
		s.carrying = null;
		s.carryingMonster = {
			species: m.species,
			shiny: m.shiny
		};
		shot.monster = s.carryingMonster;
		s.weight = rule.weight;
		if (m.tier === "ultra") s.slipsDue = ULTRA_WRIGGLES.map(([lo, hi]) => s.length * rng.between(lo, hi));
		else if (rng.fraction() < rule.wriggle + (m.shiny ? .1 : 0)) s.slipsDue = [s.length * rng.between(SLIP_AT[0], SLIP_AT[1])];
		if (s.slipsDue.length && s.netLeft) {
			s.netLeft = false;
			s.slipsDue.shift();
			shot.netted = true;
		}
		return;
	}
	if (t.kind === "fossil" && t.fossil) {
		const f = t.fossil;
		const rule = fossilRule(f);
		s.carrying = null;
		s.carryingFossil = f.bone;
		shot.fossil = f.bone;
		s.weight = rule.weight;
		if (f.deep) s.slipsDue = MEGALODON_CRACKS.map(([lo, hi]) => s.length * rng.between(lo, hi));
		else if (rng.fraction() < (has(s, "luckyCharm") ? rule.crack * .5 : rule.crack)) s.slipsDue = [s.length * rng.between(SLIP_AT[0], SLIP_AT[1])];
		if (s.slipsDue.length && s.brushLeft) {
			s.brushLeft = false;
			s.slipsDue.shift();
			shot.brushed = true;
		}
		return;
	}
	if (t.kind === "space" && t.space) {
		const f = t.space;
		const rule = spaceRule(f);
		s.carrying = null;
		s.carryingSpace = f.id;
		shot.space = f.id;
		s.weight = rule.weight;
		if (f.deep) s.slipsDue = STAR_HEART_WOBBLES.map(([lo, hi]) => s.length * rng.between(lo, hi));
		else if (rng.fraction() < (has(s, "luckyCharm") ? rule.wobble * .5 : rule.wobble)) s.slipsDue = [s.length * rng.between(SLIP_AT[0], SLIP_AT[1])];
		if (s.slipsDue.length && s.beamLeft) {
			s.beamLeft = false;
			s.slipsDue.shift();
			shot.beamed = true;
		}
		return;
	}
	const gem = t.kind === "crab" ? t.crab.gem : t.gem;
	s.carrying = gem ?? null;
	shot.gem = gem;
	if (!gem) {
		s.weight = "light";
		return;
	}
	const g = gemOf(gem);
	s.weight = g.weight;
	if (gem === "heartDiamond") s.slipsDue = DIAMOND_SLIPS.map(([lo, hi]) => s.length * rng.between(lo, hi));
	else {
		const chance = has(s, "luckyCharm") ? g.slip * LUCKY_CHARM : g.slip;
		if (rng.fraction() < chance) s.slipsDue = [s.length * rng.between(SLIP_AT[0], SLIP_AT[1])];
	}
}
/** Bring the claw's load to the top. */
function bank(s) {
	const shot = s.shots[s.shots.length - 1];
	const t = s.grabbed;
	shot.endTick = s.tick;
	if (t?.kind === "sack" && t.sack) {
		const p = t.sack;
		if ("coins" in p) {
			s.coins += p.coins;
			shot.coins = p.coins;
		} else if ("seconds" in p) s.endTick += p.seconds * 30;
		else if (!s.freeBoost) s.freeBoost = p.boost;
	} else if (s.carryingSpace && t?.space) {
		s.space.push({ id: s.carryingSpace });
		const coins = spaceRule(t.space).coins;
		s.coins += coins;
		shot.coins = coins;
	} else if (s.carryingFossil && t?.fossil) {
		s.fossils.push({ bone: s.carryingFossil });
		const coins = fossilRule(t.fossil).coins;
		s.coins += coins;
		shot.coins = coins;
	} else if (s.carryingMonster) {
		const m = s.carryingMonster;
		s.monsters.push(m);
		const coins = monsterCoins(m);
		s.coins += coins;
		shot.coins = coins;
	} else if (s.carrying) {
		const gem = s.carrying;
		const value = t?.kind === "gem" && t.value !== void 0 ? t.value : gemOf(gem).value;
		s.caught[gem] = (s.caught[gem] ?? 0) + 1;
		s.banked += value;
		const bonus = gemBonusCoins(s.banked, {
			pet: s.pet,
			jewel: s.jewel
		}) - s.bonusCoins;
		s.bonusCoins += bonus;
		const coins = value + bonus + (gem === "heartDiamond" ? 150 : 0);
		s.coins += coins;
		shot.banked = value;
		shot.coins = coins;
	}
	s.grabbed = null;
	s.carrying = null;
	s.carryingMonster = null;
	s.carryingFossil = null;
	s.carryingSpace = null;
	s.weight = "empty";
	s.length = 0;
	s.phase = "swing";
	if (s.passTick === null && goalMet(s)) {
		s.passTick = s.tick;
		s.leftAtPass = s.endTick - s.tick;
	}
	if ((s.level === LAST_LEVEL || isBoss(s.level)) && goalMet(s)) s.phase = "done";
}
/**
* Move the level on one tick. `press` is what the pupil pressed this tick: Drop (only counts while the claw is
* swinging) or Finish (only once the level is passed, with the claw at the top). Does nothing while a question waits.
*/
function step(s, press = null) {
	if (s.phase === "done" || s.phase === "question") return;
	if (s.phase === "swing") {
		if (press === "finish" && s.passTick !== null) {
			s.phase = "done";
			return;
		}
		if (press === "drop") {
			s.degree = clawDegree(s);
			s.length = 0;
			s.phase = "out";
			s.shots.push({
				tick: s.tick,
				degree: s.degree,
				turnTick: s.tick,
				length: 0,
				grabbed: null,
				kind: null,
				endTick: s.tick,
				banked: 0,
				coins: 0
			});
		} else swingOn(s);
	}
	if (s.phase === "out") {
		s.length += 16;
		const at = tip(s);
		let hit = null;
		let hitD2 = 0;
		let spot = null;
		for (const t of s.things) {
			if (!s.buried.has(t.id) || !shownAt(t, s.tick)) continue;
			const p = thingAt(t, s.tick);
			const ddx = at.x - p.x;
			const ddy = at.y - p.y;
			const d2 = ddx * ddx + ddy * ddy;
			const reach = t.r + 10;
			if (d2 <= reach * reach && (!hit || d2 < hitD2)) {
				hit = t;
				hitD2 = d2;
			}
			if (t.kind === "spot" && d2 <= reach * reach) spot = t;
		}
		if (spot) hit = spot;
		if (hit?.kind === "boss" || hit?.kind === "spot") strike(s, hit);
		else if (hit) grab(s, hit);
		else if (at.x < 0 || at.x > 1e3 || at.y > 700) {
			const shot = s.shots[s.shots.length - 1];
			shot.turnTick = s.tick;
			shot.length = s.length;
			s.phase = "reel";
			s.weight = "empty";
		}
	} else if (s.phase === "reel") {
		s.length -= reelSpeed(s);
		const due = s.slipsDue[0];
		if (due !== void 0 && s.length <= due) {
			s.slipsDue.shift();
			if (s.slotsUsed < questionCap(s.level)) {
				s.length = due;
				s.waitingSlot = s.slotsUsed++;
				s.phase = "question";
			} else s.slipsDue = [];
		}
		if (s.phase === "reel" && s.length <= 0) bank(s);
	}
	s.tick++;
	if (s.phase !== "done" && s.phase !== "question" && s.tick >= s.endTick) {
		if (s.shots.length && s.phase !== "swing") s.shots[s.shots.length - 1].endTick = s.tick;
		s.phase = "done";
	}
}
/**
* The claw touched the boss (boss fights). Its body: it bonks off and comes back empty. A weak spot: a Strike! question
* (the clock stops), or past the question cap a hit straight away. Either way the claw reels back up empty.
*/
function strike(s, t) {
	const shot = s.shots[s.shots.length - 1];
	shot.turnTick = s.tick;
	shot.length = s.length;
	shot.grabbed = t.id;
	shot.kind = t.kind;
	s.phase = "reel";
	s.weight = "empty";
	s.grabbed = null;
	s.slipsDue = [];
	if (t.kind === "boss") {
		shot.bonk = true;
		return;
	}
	if (s.slotsUsed < questionCap(s.level)) {
		s.strikeSpot = t.id;
		s.waitingSlot = s.slotsUsed++;
		s.phase = "question";
		return;
	}
	shot.strike = "free";
	s.freeHits++;
	struck(s, t.id, true);
}
/** A weak spot was struck: a hit takes one off the boss's health; either way the spot moves to a new place on the boss (from the seed). */
function struck(s, id, hit) {
	const b = levelSpec(s.level).boss;
	if (hit) {
		s.bossHits++;
		s.coins = fightCoins(b, s.bossHits);
	}
	const i = s.things.findIndex((o) => o.id === id);
	const t = s.things[i];
	const rng = makeRandom(mixSeed(s.seed, STREAM.boss + 1 + s.strikes));
	s.strikes++;
	const taken = s.things.filter((o) => o.spot && o.id !== id).map((o) => o.spot.anchor);
	const anchor = nextAnchor(rng, taken, t.spot.anchor);
	const weak = {
		...t.spot,
		anchor,
		...anchorAt(b, anchor)
	};
	s.things[i] = {
		...t,
		spot: weak,
		...spotAt(weak, s.tick)
	};
	if (s.passTick === null && goalMet(s)) {
		s.passTick = s.tick;
		s.leftAtPass = s.endTick - s.tick;
		for (const o of s.things) if (o.spot) s.buried.delete(o.id);
	}
}
/** The server's mark for the question the level is waiting on. Right: the claw holds on. Wrong: the gem falls back into the rock. */
function answer(s, correct) {
	if (s.phase === "question" && s.waitingSlot !== null && s.strikeSpot !== null) {
		s.slips.push({
			slot: s.waitingSlot,
			catchNo: s.catchNo,
			tick: s.tick,
			length: s.length,
			held: correct,
			strike: true
		});
		s.shots[s.shots.length - 1].strike = correct ? "hit" : "miss";
		const id = s.strikeSpot;
		s.strikeSpot = null;
		s.waitingSlot = null;
		s.phase = "reel";
		struck(s, id, correct);
		return;
	}
	if (s.phase !== "question" || s.waitingSlot === null || !s.grabbed || !(s.carrying || s.carryingMonster || s.carryingFossil || s.carryingSpace)) return;
	const slip = {
		slot: s.waitingSlot,
		catchNo: s.catchNo - 1,
		tick: s.tick,
		length: s.length,
		held: correct
	};
	if (s.carrying) slip.gem = s.carrying;
	if (s.carryingMonster) slip.monster = s.carryingMonster;
	if (s.carryingFossil) slip.fossil = s.carryingFossil;
	if (s.carryingSpace) slip.space = s.carryingSpace;
	s.slips.push(slip);
	s.waitingSlot = null;
	s.phase = "reel";
	if (correct) return;
	const t = s.grabbed;
	const rng = makeRandom(mixSeed(s.seed, STREAM.landing + slip.slot));
	const { dx, dy } = direction(s.degree);
	let fall = rng.between(FALL_DISTANCE[0], FALL_DISTANCE[1]);
	let x = 0;
	let y = 0;
	for (; fall >= 0; fall -= 10) {
		const length = s.length + fall;
		x = PIVOT.x + length * dx;
		y = PIVOT.y + length * dy;
		if (x < t.r || x > 1e3 - t.r || y > 700 - t.r - 4) continue;
		if (!clashes(s, t, x, y)) break;
	}
	if (fall < 0) {
		x = PIVOT.x + s.length * dx;
		y = PIVOT.y + s.length * dy;
	}
	let fallen;
	if (t.kind === "monster") fallen = {
		id: t.id,
		kind: "monster",
		monster: t.monster,
		x,
		y,
		r: t.r
	};
	else if (t.kind === "fossil") fallen = {
		id: t.id,
		kind: "fossil",
		fossil: t.fossil,
		x,
		y,
		r: t.r
	};
	else if (t.kind === "space") fallen = {
		id: t.id,
		kind: "space",
		space: t.space,
		x,
		y,
		r: t.r
	};
	else {
		fallen = {
			id: t.id,
			kind: "gem",
			gem: s.carrying,
			x,
			y,
			r: t.kind === "crab" ? gemOf(s.carrying).r : t.r
		};
		if (t.value !== void 0) fallen.value = t.value;
	}
	s.things[s.things.findIndex((o) => o.id === t.id)] = fallen;
	s.buried.add(t.id);
	slip.landed = {
		x,
		y
	};
	s.grabbed = null;
	s.carrying = null;
	s.carryingMonster = null;
	s.carryingFossil = null;
	s.carryingSpace = null;
	s.weight = "empty";
	s.slipsDue = [];
}
function clashes(s, me, x, y) {
	for (const o of s.things) {
		if (o.id === me.id || !s.buried.has(o.id) || o.crab || o.move) continue;
		const ddx = o.x - x;
		const ddy = o.y - y;
		const need = o.r + me.r;
		if (ddx * ddx + ddy * ddy < need * need) return true;
	}
	return false;
}
//#endregion
//#region src/games/diamond/factText.ts
function factText(q, answer) {
	const money = q.parts.includes("$");
	const shown = q.choiceLabels?.[answer] ?? (money ? answer.toFixed(2) : String(answer));
	return q.parts.map((p) => p.includes("?") ? p.replace("?", shown) : p).join(money ? "" : " ");
}
//#endregion
//#region src/games/diamond/guide.ts
/**
* Nugget's help for new players (docs/DIAMOND-PLAN.md, section 8): the guided first go, first-time tips, and the
* shop's advice with its working. Pure functions of what the pupil can see, so the guide follows whatever they do and
* can never get stuck. Help fades: lots at first, less as they play more, or the pupil picks Lots / Some / Off.
* Nugget never helps with the maths questions.
*/
/** Levels played before "auto" help drops from Lots to Some, and from Some to Off. */
var LOTS_UNTIL = 5;
var SOME_UNTIL = 20;
function helpFor(choice, plays) {
	if (choice !== "auto") return choice;
	return plays < LOTS_UNTIL ? "lots" : plays < SOME_UNTIL ? "some" : "off";
}
/** First-time tips, each shown once on this device. "Some" help keeps only the ones marked `some`. */
var TIPS = {
	rock: {
		text: "Rocks are heavy and worth nothing. Aim for the shiny ones!",
		some: false
	},
	passed: {
		text: "Target reached: level passed! Keep digging for more coins and stars, or press Finish.",
		some: true
	},
	crab: {
		text: "Cave crabs scuttle about, and some carry a gem. Grab a crab and its gem comes up with it!",
		some: true
	},
	sack: {
		text: "Mystery sacks hold coins, extra seconds or a free boost. Worth a grab!",
		some: false
	},
	monster: {
		text: "Grab the monsters! If one wriggles, answer to hold on.",
		some: true
	},
	fossil: {
		text: "Dig up the fossil bones! If one starts to crack, answer to hold on. Every bone is a fraction of a skeleton.",
		some: true
	},
	space: {
		text: "Things move out here! Watch where a space find is going, then drop. Low gravity reels everything up faster.",
		some: true
	},
	shower: {
		text: "A meteor shower is coming! Every 20 seconds it knocks the loose rocks about. Watch where they land.",
		some: true
	},
	boss: {
		text: "Drop the claw on a glowing weak spot for a Strike! Answer right for a big hit. Grab the rocks it kicks up if they get in the way.",
		some: true
	}
};
var showsTip = (help, id, seen) => help !== "off" && !seen.includes(id) && (help === "lots" || TIPS[id].some);
/**
* The guided first go's line for this moment, worked out fresh each time from the level as it is now (so skipping
* ahead just moves it on), or null once there's nothing left to say.
*/
function guideStep(v) {
	if (v.passed) return {
		text: "You passed level 1! Keep digging for coins, or press Finish to see what you caught.",
		glow: "finish"
	};
	if (v.banked > 0) return v.busy ? {
		text: "Every gem you bring up fills the bar. Fill it to pass!",
		glow: "bar"
	} : {
		text: `Your first gem! Bank ${v.target} before the clock runs out. Aim and Drop again!`,
		glow: "drop"
	};
	if (v.busy) return {
		text: v.drops === 1 ? "Down it goes! The claw grabs the first thing it touches and reels it up." : "Up it comes…",
		glow: null
	};
	if (v.drops === 0) return {
		text: "Watch the claw swing. Press Drop when it points straight down at the big gem!",
		glow: "drop"
	};
	return {
		text: "So close! Wait for the claw to point at the gem, then press Drop.",
		glow: "drop"
	};
}
/**
* Nugget's advice in the boost shop: the numbers and an opinion, with the working, never the choice itself. Null when
* help is off.
*/
function shopAdvice(help, player, level) {
	if (help === "off") return null;
	const spec = levelSpec(level);
	const price = (id) => id === player.freeBoost ? 0 : boostPrice(id, level);
	const name = (id) => BOOSTS.find((b) => b.id === id).name;
	const cost = (id) => price(id) === 0 ? `${name(id)} is free this time` : `${name(id)} costs ${price(id)} of your ${player.coins} coins, leaving ${player.coins - price(id)}`;
	if (spec.boss) return `No boosts in a boss fight: just you, the claw and ${spec.boss.name}. Aim for the glowing weak spots!`;
	if (spec.asteroid) return `Asteroid ${level - LAST_BED} has ${spec.asteroid.finds} find spots. The Star Scanner shows what each one is, and the Tractor Beam holds your first wobble. ${cost("starScanner")}; ${cost("tractorBeam")}. You can fly without them too.`;
	if (spec.bed) return `Bed ${level - LAST_CAVERN} has ${spec.bed.fossils} fossil spots. The Dig Map shows whose bone each one is, and the Fossil Brush saves your first crack. ${cost("digMap")}; ${cost("fossilBrush")}. You can dig without them too.`;
	if (level <= player.deepest) return `You’ve passed level ${level} before, so you may not need a boost. Coins saved go towards claw looks.`;
	if (level === LAST_LEVEL) return `The Heart Diamond is heavy and slippery. A Lucky Charm halves the slips of every other gem, and a Strong Winch brings heavy things up faster. ${cost("strongWinch")}.`;
	if (spec.bigRocks >= 3 && price("rockBlaster") <= player.coins) return `Level ${level} has ${spec.bigRocks} big rocks, and an empty grab on one wastes seconds. ${cost("rockBlaster")}. Maybe worth it, if your aim slips!`;
	if (spec.crabs > 0 && price("strongWinch") <= player.coins) return `Level ${level} has ${spec.crabs} cave crabs carrying gems, and heavy gems are slow to reel. ${cost("strongWinch")}.`;
	return `Level ${level} needs ${spec.target} gem coins in ${spec.seconds} seconds. With good aim you may not need a boost, so you could save your coins.`;
}
//#endregion
//#region src/games/diamond/prefs.ts
var KEY = "sgh-diamond-prefs";
var HELP = [
	"auto",
	"lots",
	"some",
	"off"
];
function loadPrefs() {
	try {
		const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
		return {
			lessMotion: typeof raw?.lessMotion === "boolean" ? raw.lessMotion : null,
			slower: raw?.slower === true,
			help: HELP.includes(raw?.help) ? raw.help : "auto",
			seenTips: Array.isArray(raw?.seenTips) ? raw.seenTips.filter((t) => typeof t === "string") : [],
			guideAgain: raw?.guideAgain === true,
			century: Array.isArray(raw?.century) ? raw.century.filter((t) => typeof t === "string") : []
		};
	} catch {
		return {
			lessMotion: null,
			slower: false,
			help: "auto",
			seenTips: [],
			guideAgain: false,
			century: []
		};
	}
}
function savePrefs(p) {
	try {
		localStorage.setItem(KEY, JSON.stringify(p));
	} catch {}
}
function wantsLessMotion(p) {
	if (p.lessMotion !== null) return p.lessMotion;
	try {
		return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	} catch {
		return false;
	}
}
/** Steps a second for the screen's clock (the rules always count TICKS_PER_SECOND steps as one game second). */
var stepsPerSecond = (p) => p.slower ? 20 : 30;
//#endregion
//#region src/games/diamond/PlayLevel.tsx
/**
* Playing one level (docs/DIAMOND-PLAN.md, section 7): the shared engine stepped at a fixed rate, drawn on a canvas from
* its state, with one big Drop button (also Space, Enter or tapping the field). The tick of each Drop that counts is
* recorded and sent to the server at the end, which replays the level to get the result. A slip pauses the steps and
* shows the Hold on! question; the server's mark decides whether the claw holds on. Nothing here changes a rule: the
* picture only reads the engine's state. Nugget's guided first go and first-time tips come from ./guide.ts.
*/
/** How far below the winch the claw hangs while it swings (looks only). */
var HANG = 40;
var hudOf = (s) => ({
	seconds: Math.ceil(Math.max(0, s.endTick - s.tick) / 30),
	banked: s.banked,
	monsters: s.monsters.length,
	fossils: s.fossils.length,
	space: s.space.length,
	hits: s.bossHits,
	coins: s.coins,
	passed: s.passTick !== null,
	busy: s.phase !== "swing"
});
function PlayLevel({ started, backend, prefs, still, worn, jewel, help, guided, seenTips, onSeen, onEnd, onTrouble, petKind }) {
	const spec = levelSpec(started.level);
	const last = started.level === LAST_LEVEL;
	const cavern = spec.cavern;
	const bed = spec.bed;
	const asteroid = spec.asteroid;
	/** A Burrow Boss fight (levels 101 to 104). */
	const boss = spec.boss;
	/** The level whose sparkles a fight's lair borrows (its part's last level: stars in the Asteroid Mine's). */
	const scene = boss ? boss.after : started.level;
	/** Star Scanner: show which space find each one is. */
	const scanner = started.boosts.includes("starScanner");
	/** Dig Map: show whose bone each buried fossil is. */
	const digMap = started.boosts.includes("digMap");
	/** The level whose painting this level shows (a cavern borrows one until it has its own). */
	const art = artLevel(started.level);
	const stateRef = (0, import_react.useRef)(null);
	if (!stateRef.current) stateRef.current = startLevel(started.level, started.seed, started.boosts, started.starter, started.field ?? started.seed, started.pet ?? 0, started.jewel ?? false);
	const drops = (0, import_react.useRef)([]);
	const finishAt = (0, import_react.useRef)(null);
	const wantFinish = (0, import_react.useRef)(false);
	const ending = (0, import_react.useRef)(false);
	const canvas = (0, import_react.useRef)(null);
	/** Where the field sits in the window: the canvas covers the whole window and draws the field here. */
	const fieldBox = (0, import_react.useRef)(null);
	const heading = (0, import_react.useRef)(null);
	const [hud, setHud] = (0, import_react.useState)(() => hudOf(stateRef.current));
	const [paused, setPaused] = (0, import_react.useState)(false);
	const [slot, setSlot] = (0, import_react.useState)(null);
	const [say, setSay] = (0, import_react.useState)("");
	const rareGem = (0, import_react.useRef)(rareIn(stateRef.current.things)?.gem ?? null).current;
	const [rareBanner, setRareBanner] = (0, import_react.useState)(rareGem ? {
		gem: rareGem,
		caught: false,
		key: 0
	} : null);
	(0, import_react.useEffect)(() => {
		if (!rareBanner) return;
		const t = window.setTimeout(() => setRareBanner(null), rareBanner.caught ? 2900 : 4800);
		return () => window.clearTimeout(t);
	}, [rareBanner]);
	const [findBanner, setFindBanner] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!findBanner) return;
		const t = window.setTimeout(() => setFindBanner(null), ["epic", "legendary"].includes(findOf(findBanner.id)?.tier ?? "") ? 6e3 : 4200);
		return () => window.clearTimeout(t);
	}, [findBanner]);
	const special = (0, import_react.useRef)(bestMonster(stateRef.current.things)).current;
	const [monsterBanner, setMonsterBanner] = (0, import_react.useState)(special ? {
		m: special,
		caught: false,
		key: 0
	} : null);
	(0, import_react.useEffect)(() => {
		if (!monsterBanner) return;
		const t = window.setTimeout(() => setMonsterBanner(null), monsterBanner.caught ? 2900 : 4200);
		return () => window.clearTimeout(t);
	}, [monsterBanner]);
	(0, import_react.useEffect)(() => {
		const n = stateRef.current.sniffed.length;
		if (n && petKind) setSay(`Your ${petOf(petKind).name} sniffed out ${n === 1 ? "a treasure" : `${n} treasures`}! Look for the glow.`);
	}, [petKind]);
	(0, import_react.useEffect)(() => {
		if (rareGem) setSay(`A rare gem is hiding near the bottom: a ${rareOf(rareGem).name}! ${RARE_TIER_NAME[rareOf(rareGem).tier]}, ${chanceWords(rareOf(rareGem))}.`);
	}, [rareGem]);
	const [tip, setTip] = (0, import_react.useState)(null);
	const [guiding, setGuiding] = (0, import_react.useState)(guided && help !== "off");
	const guidingRef = (0, import_react.useRef)(guiding);
	guidingRef.current = guiding;
	const seen = (0, import_react.useRef)(new Set(seenTips));
	const showTip = (0, import_react.useCallback)((id) => {
		if (guidingRef.current || !showsTip(help, id, [...seen.current])) return;
		seen.current.add(id);
		setTip(TIPS[id].text);
		onSeen(id);
	}, [help, onSeen]);
	const [checking, setChecking] = (0, import_react.useState)(false);
	const pausedRef = (0, import_react.useRef)(false);
	pausedRef.current = paused || slot !== null;
	const tumble = (0, import_react.useRef)(null);
	/** When the boss was last hit (seconds since the start), for its red flash. */
	const hitAt = (0, import_react.useRef)(-10);
	const effects = (0, import_react.useRef)(new Effects());
	const t0 = (0, import_react.useRef)(performance.now());
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	(0, import_react.useEffect)(() => {
		if (boss) {
			if (!seen.current.has("boss")) {
				seen.current.add("boss");
				setTip(TIPS.boss.text);
				onSeen("boss");
			}
			return;
		}
		if (asteroid) {
			if (scanner) {
				const counts = /* @__PURE__ */ new Map();
				for (const t of stateRef.current.things) if (t.space) counts.set(t.space.id, (counts.get(t.space.id) ?? 0) + 1);
				setTip(`Star Scanner: ${[...counts].map(([id, n]) => `${n} ${spaceName(id)}`).join(", ")}.`);
				return;
			}
			const id = asteroid.showers && seen.current.has("space") ? "shower" : "space";
			if (!seen.current.has(id)) {
				seen.current.add(id);
				setTip(TIPS[id].text);
				onSeen(id);
			}
			return;
		}
		if (bed) {
			if (!seen.current.has("fossil")) {
				seen.current.add("fossil");
				setTip(TIPS.fossil.text);
				onSeen("fossil");
			}
			return;
		}
		if (cavern) {
			if (!seen.current.has("monster")) {
				seen.current.add("monster");
				setTip(TIPS.monster.text);
				onSeen("monster");
			}
			return;
		}
		if (spec.crabs > 0) showTip("crab");
	}, [
		spec.crabs,
		showTip,
		cavern,
		bed,
		asteroid,
		boss,
		scanner,
		onSeen
	]);
	(0, import_react.useEffect)(() => {
		if (hud.passed && !last && !boss) showTip("passed");
	}, [
		hud.passed,
		last,
		showTip
	]);
	const endGuide = (0, import_react.useCallback)(() => {
		setGuiding(false);
		onSeen("guide");
	}, [onSeen]);
	(0, import_react.useEffect)(() => () => {
		if (guidingRef.current) onSeen("guide");
	}, [onSeen]);
	const showTipRef = (0, import_react.useRef)(showTip);
	showTipRef.current = showTip;
	const end = (0, import_react.useCallback)(async () => {
		if (ending.current) return;
		ending.current = true;
		setChecking(true);
		const r = await backend.levelEnd(started.seed, drops.current, finishAt.current);
		if (r.ok) onEnd(r.value);
		else {
			onTrouble(r.message);
			setChecking(false);
		}
	}, [
		backend,
		onEnd,
		onTrouble,
		started.seed
	]);
	const drop = (0, import_react.useCallback)(() => {
		const s = stateRef.current;
		if (pausedRef.current || ending.current || s.phase !== "swing") return;
		drops.current.push(s.tick);
		step(s, "drop");
		setTip(null);
		setHud(hudOf(s));
	}, []);
	const finish = (0, import_react.useCallback)(() => {
		if (stateRef.current.passTick !== null) wantFinish.current = true;
	}, []);
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.key !== " " && e.key !== "Enter") return;
			const t = e.target;
			if (t && /^(BUTTON|INPUT|TEXTAREA|SELECT|A|SUMMARY)$/.test(t.tagName)) return;
			if (t?.closest?.("[role=\"dialog\"]")) return;
			e.preventDefault();
			drop();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [drop]);
	(0, import_react.useEffect)(() => {
		const el = canvas.current;
		const ctx = el?.getContext?.("2d") ?? null;
		let bg = null;
		let bgKey = "";
		let bgPainted = false;
		let frame = 0;
		let lastTime = performance.now();
		let acc = 0;
		let turn = 0;
		let announced = 0;
		const trail = [];
		const stepDt = 1 / stepsPerSecond(prefs);
		const announce = () => {
			const s = stateRef.current;
			const done = s.phase === "swing" || s.phase === "done" ? s.shots.length : s.shots.length - 1;
			for (; announced < done; announced++) {
				const shot = s.shots[announced];
				const now = (performance.now() - t0.current) / 1e3;
				if (shot.bonk) setSay(`Bonk! The claw bounced off ${boss?.name}. Aim for a glowing weak spot.`);
				else if (shot.strike === "free") {
					hitAt.current = now;
					setSay(`Strike! A hit on ${boss?.name}. ${Math.max(0, (boss?.health ?? 0) - s.bossHits)} to go.`);
				} else if (shot.space) {
					effects.current.spawn(worn.catch, PIVOT.x, PIVOT.y + 20, now, still);
					const up = s.space.length;
					if (shot.space === "shootingStar") setSay(`A Shooting Star! Only 1 find spot in 80 has one. ${up} brought up.`);
					else if (shot.space === "starHeart") setSay("You brought up the Star Heart!");
					else setSay(`Brought up ${spaceName(shot.space)}! ${up} brought up.${shot.beamed ? " The Tractor Beam held it." : ""}`);
				} else if (shot.fossil) {
					const dug = s.fossils.length;
					effects.current.spawn(worn.catch, PIVOT.x, PIVOT.y + 20, now, still);
					if (isFind(shot.fossil)) {
						const f = findOf(shot.fossil);
						setFindBanner({
							id: shot.fossil,
							key: now
						});
						setSay(`A rare find! A ${f.name} for your Rare Bone Book! ${dug} dug up.`);
						continue;
					}
					setSay(`Dug up ${shot.fossil === "ammonite" ? "the Golden Ammonite" : `a ${fossilName(shot.fossil)}`}! ${dug} dug up.${shot.brushed ? " The Fossil Brush stopped it cracking." : ""}`);
				} else if (shot.monster) {
					const m = shot.monster;
					const tier = digTierOf(m.species);
					effects.current.spawn(worn.catch, PIVOT.x, PIVOT.y + 20, now, still);
					if (tier !== "common" || m.shiny) setMonsterBanner({
						m: {
							...m,
							tier
						},
						caught: true,
						key: now
					});
					setSay(`Caught ${m.shiny ? "a shiny " : ""}${monsterName(m.species)}! ${TIER_RULES[tier].name}. ${s.monsters.length} caught.${shot.netted ? " The Monster Net held it." : ""}`);
				} else if (shot.banked > 0 && shot.gem) {
					effects.current.spawn(worn.catch, PIVOT.x, PIVOT.y + 20, now, still, shot.gem);
					const name = gemOf(shot.gem).name;
					if (isRare(shot.gem)) {
						effects.current.rare(shot.gem, PIVOT.x, PIVOT.y + 20, now, still);
						setRareBanner({
							gem: shot.gem,
							caught: true,
							key: now
						});
						setSay(`Rare gem caught! A ${name} for your Gem Book! ${s.banked} of ${spec.target}.`);
						continue;
					}
					setSay(last ? `Caught ${name === "Heart Diamond" ? "the Heart Diamond!" : `a ${name}!`}` : `Caught a ${name}! ${s.banked} of ${spec.target}.`);
				} else if (shot.kind === "sack") {
					const p = s.things.find((x) => x.id === shot.grabbed)?.sack;
					setSay(p && "coins" in p ? `Mystery sack: ${p.coins} coins!` : p && "seconds" in p ? `Mystery sack: ${p.seconds} more seconds!` : "Mystery sack: a free boost for your next level!");
					showTipRef.current("sack");
					effects.current.spawn(void 0, PIVOT.x, PIVOT.y + 20, now, still);
				} else if (shot.kind === "rock") {
					setSay(shot.blasted ? "Rock Blaster! The rock turned to dust." : "A rock. Heavy, and worth nothing.");
					if (!shot.blasted) showTipRef.current("rock");
				}
			}
		};
		const thingPos = (t, tick) => thingAt(t, tick);
		const drawThing = (c, t, x, y, time, dir = 1, out = true) => {
			if (t.kind === "gem" && t.gem && isRare(t.gem)) {
				drawRareAura(c, t.gem, x, y, t.r, time + t.id, still);
				drawGem(c, t.gem, x, y, t.r * 1.15, { sparkle: still ? .8 : .6 + Math.sin(time * 4) * .4 });
				if (!still) drawRareGleam(c, x, y, t.r * 1.15, time);
			} else if (t.kind === "gem" && t.gem) drawGem(c, t.gem, x, y, t.r, {
				halo: true,
				sparkle: still ? 0 : Math.max(0, Math.sin(time * 2 + t.id) * 1.4 - .4)
			});
			else if (t.kind === "rock") drawRock(c, x, y, t.r, t.id);
			else if (t.kind === "sack") drawSack(c, x, y, t.r);
			else if (t.kind === "crab") drawCrab(c, x, y, t.r, time, still, t.crab?.gem, dir);
			else if (t.kind === "fossil" && t.fossil) drawFossil(c, t.fossil, x, y, t.r, time, still);
			else if (t.kind === "space" && t.space) drawSpaceFind(c, t.space.id, t.space.tier, x, y, t.r, time, still);
			else if (t.kind === "monster" && t.monster) drawMonster(c, t.monster, x, y, t.r, time, still, dir, out);
			else if (t.kind === "boss" && boss && t.patrol) {
				const s = stateRef.current;
				drawBoss(c, boss.id, x, y, t.r, time, still, patrolDir(t.patrol, s.tick), s.passTick !== null, Math.max(0, 1 - (time - hitAt.current) * 2));
			} else if (t.kind === "spot" && boss) drawWeakSpot(c, boss.id, x, y, t.r + 10, time, still);
		};
		const render = (dt) => {
			if (!ctx || !el) return;
			const s = stateRef.current;
			const dpr = Math.min(2, window.devicePixelRatio || 1);
			const cw = el.clientWidth || 1e3, ch = el.clientHeight || 700;
			const cr = el.getBoundingClientRect();
			const fr = fieldBox.current?.getBoundingClientRect();
			const scale = (fr && fr.width > 0 ? fr.width : cw) * dpr / FIELD_W;
			const ox = Math.round((fr && fr.width > 0 ? fr.left - cr.left : 0) * dpr), oy = Math.round((fr && fr.width > 0 ? fr.top - cr.top : 0) * dpr);
			const pw = Math.round(cw * dpr), ph = Math.round(ch * dpr);
			if (el.width !== pw || el.height !== ph) {
				el.width = pw;
				el.height = ph;
			}
			const big = FIELD_W * scale > 1e3;
			const key = `${pw}x${ph}@${ox},${oy}x${scale}`;
			if (!bg || bgKey !== key || !bgPainted && paintNow("levels", big ? String(art) : `${art}-800`)) {
				bg = document.createElement("canvas");
				bg.width = pw;
				bg.height = ph;
				const b = bg.getContext("2d");
				if (b) {
					b.setTransform(scale, 0, 0, scale, ox, oy);
					bgPainted = drawWideBackground(b, started.level, big, scale, {
						x0: -ox / scale,
						y0: -oy / scale,
						x1: (pw - ox) / scale,
						y1: (ph - oy) / scale
					});
				}
				bgKey = key;
			}
			const time = (performance.now() - t0.current) / 1e3;
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.drawImage(bg, 0, 0);
			ctx.setTransform(scale, 0, 0, scale, ox, oy);
			drawAmbient(ctx, scene, time, still);
			if (asteroid?.pull) drawBlackHole(ctx, time, still);
			const tum = tumble.current;
			const tumbling = tum && time - tum.start < .6;
			for (const t of s.things) {
				if (!s.buried.has(t.id) || tumbling && t.id === tum.id) continue;
				if (t.kick && !shownAt(t, s.tick)) continue;
				const p = thingPos(t, s.tick);
				const ahead = t.crab ? thingPos(t, s.tick + 1).x - p.x : 0;
				drawThing(ctx, t, p.x, p.y, time, ahead < 0 ? -1 : 1, shownAt(t, s.tick));
				if (digMap && t.fossil) drawFossilLabel(ctx, t.fossil.bone, p.x, p.y, t.r);
				if (scanner && t.space) drawSpaceLabel(ctx, t.space.id, p.x, p.y, t.r);
				if (s.tick < 90 && s.sniffed.includes(t.id)) drawSniffGlow(ctx, p.x, p.y, t.r, time, (90 - s.tick) / 30, still);
			}
			const shower = asteroid?.showers ? showerNow(s.tick) : null;
			if (shower !== null) drawShower(ctx, shower, still, FIELD_W, 700);
			const swinging = s.phase === "swing" || s.phase === "done";
			const rad = (swinging ? s.swing / 10 : s.degree) * Math.PI / 180;
			const len = swinging ? HANG : Math.max(HANG, s.length);
			const dir = swinging ? {
				dx: Math.sin(rad),
				dy: Math.cos(rad)
			} : direction(s.degree);
			const tx = PIVOT.x + dir.dx * len, ty = PIVOT.y + dir.dy * len;
			if (s.phase === "reel") turn += dt * 9;
			else if (s.phase === "out") turn -= dt * 9;
			if (s.phase === "out" || s.phase === "reel" || s.phase === "question") {
				trail.push([tx, ty]);
				if (trail.length > 30) trail.shift();
			} else if (trail.length) trail.shift();
			drawTrail(ctx, trail, worn.trail, time, still);
			drawRope(ctx, PIVOT.x, PIVOT.y, tx, ty, worn.rope, time, still);
			if (s.grabbed && !(s.grabbed.kind === "rock" && s.weight === "empty")) {
				const g = s.grabbed;
				drawThing(ctx, g, tx + dir.dx * g.r * .7, ty + dir.dy * g.r * .7 + 6, time);
			}
			const shake = s.phase === "question" && !still ? Math.sin(time * 40) * .05 : 0;
			drawClaw(ctx, tx, ty, rad + shake, s.grabbed !== null, worn.head, 40, time);
			if (petKind && s.pet > 0) drawPet(ctx, petKind, tx - dir.dx * 26, ty - dir.dy * 26 - 14, 34, s.pet, time, still);
			drawWinch(ctx, PIVOT.x, PIVOT.y, worn.winch, turn, time, still);
			const pose = effects.current.dancing(time) ? "cheer" : s.phase === "question" ? "oops" : s.passTick !== null ? "cheer" : "stand";
			drawNugget(ctx, NUGGET_SPOT.x, NUGGET_SPOT.y, 80, worn.hat, pose, time, still, -1);
			drawWornJewel(ctx, jewel, NUGGET_SPOT.x, NUGGET_SPOT.y, 80, -1);
			effects.current.draw(ctx, dt, time);
			if (tum && tumbling) {
				const k = (time - tum.start) / .6;
				const x = tum.from[0] + (tum.to[0] - tum.from[0]) * k;
				const y = tum.from[1] + (tum.to[1] - tum.from[1]) * k * k;
				ctx.save();
				ctx.translate(x, y);
				if (!still) ctx.rotate(k * 6);
				drawGem(ctx, tum.gem, 0, 0, gemOf(tum.gem).r);
				ctx.restore();
			}
		};
		const loop = (now) => {
			const dt = Math.min(.1, (now - lastTime) / 1e3);
			lastTime = now;
			const s = stateRef.current;
			if (!pausedRef.current && !ending.current && s.phase !== "question" && s.phase !== "done") {
				acc += dt;
				while (acc >= stepDt) {
					acc -= stepDt;
					if (wantFinish.current && s.phase === "swing" && s.passTick !== null) {
						wantFinish.current = false;
						finishAt.current = s.tick;
						step(s, "finish");
					} else step(s, null);
					announce();
					const now = s.phase;
					if (now === "question" || now === "done") {
						acc = 0;
						break;
					}
				}
				setHud((h) => {
					const n = hudOf(s);
					return n.seconds === h.seconds && n.hits === h.hits && n.banked === h.banked && n.coins === h.coins && n.passed === h.passed && n.busy === h.busy ? h : n;
				});
				const phase = s.phase;
				if (phase === "question" && s.waitingSlot !== null) setSlot(s.waitingSlot);
				if (phase === "done") end();
			}
			render(dt);
			frame = requestAnimationFrame(loop);
		};
		frame = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(frame);
	}, []);
	const q = slot !== null ? started.questions[slot] : void 0;
	const shown = q ? {
		id: started.seed * 10 + q.slot,
		parts: q.parts,
		spoken: q.spoken,
		prompt: q.prompt,
		choices: q.choices,
		choiceLabels: q.choiceLabels,
		maxLength: q.maxLength,
		input: q.input,
		figure: q.figure
	} : null;
	const onSubmit = async (value, ms) => {
		const r = await backend.answer(started.seed, slot, value, ms);
		if (!r.ok) return {
			correct: false,
			fact: "",
			boxBefore: 0,
			boxAfter: 0
		};
		return {
			correct: r.value.correct,
			fact: factText(q, r.value.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: r.value.answer,
			reward: r.value.correct ? "Firm grip!" : void 0
		};
	};
	const onAnswered = (result) => {
		const s = stateRef.current;
		if (s.strikeSpot !== null && boss) {
			answer(s, result.correct);
			if (result.correct) hitAt.current = (performance.now() - t0.current) / 1e3;
			setSay(result.correct ? s.passTick !== null ? `${boss.name} is beaten! Dizzy!` : `Strike! A big hit on ${boss.name}. ${Math.max(0, boss.health - s.bossHits)} to go.` : `${boss.name} shrugged it off, and the weak spot moved. Find it again!`);
			setHud(hudOf(s));
			setSlot(null);
			return;
		}
		const carrying = s.carrying;
		const wriggler = s.carryingMonster;
		const cracker = s.carryingFossil;
		const floater = s.carryingSpace;
		const from = (() => {
			const d = direction(s.degree);
			return [PIVOT.x + d.dx * s.length, PIVOT.y + d.dy * s.length];
		})();
		const id = s.grabbed?.id ?? -1;
		answer(s, result.correct);
		if (!result.correct && carrying) {
			const landed = s.slips[s.slips.length - 1]?.landed;
			if (landed) tumble.current = {
				gem: carrying,
				id,
				from,
				to: [landed.x, landed.y],
				start: (performance.now() - t0.current) / 1e3
			};
			setSay(`Oh no! The ${gemOf(carrying).name} fell back into the rock. You can catch it again.`);
		} else if (carrying) setSay(`Firm grip! The ${gemOf(carrying).name} is coming up.`);
		else if (floater) setSay(result.correct ? `Got it! The ${spaceName(floater)} is coming up.` : `The ${spaceName(floater)} floated back down. You can grab it again.`);
		else if (cracker) setSay(result.correct ? `Got it! The ${fossilName(cracker)} is coming up.` : `The ${fossilName(cracker)} dropped back into the ground. You can dig for it again.`);
		else if (wriggler) setSay(result.correct ? `Got it! ${monsterName(wriggler.species)} is coming up.` : `${monsterName(wriggler.species)} wriggled free and burrowed deeper. You can grab it again.`);
		setSlot(null);
	};
	const answeredRef = (0, import_react.useRef)(onAnswered);
	answeredRef.current = onAnswered;
	(0, import_react.useEffect)(() => {
		if (slot !== null && !started.questions[slot]) answeredRef.current({
			correct: false,
			fact: "",
			boxBefore: 0,
			boxAfter: 0
		});
	}, [slot, started.questions]);
	const target = boss ? boss.health : last ? 1 : asteroid ? Math.max(1, asteroid.goal.count) : bed ? Math.max(1, bed.goal.count) : cavern ? cavern.goal.count : spec.target;
	const guide = guiding ? guideStep({
		drops: drops.current.length,
		banked: hud.banked,
		passed: hud.passed,
		busy: hud.busy,
		target: spec.target
	}) : null;
	const progress = boss ? Math.max(0, 1 - hud.hits / boss.health) : last ? hud.passed ? 1 : 0 : asteroid ? hud.passed ? 1 : asteroid.goal.heart ? 0 : Math.min(.95, hud.space / target) : bed ? hud.passed ? 1 : bed.goal.megalodon ? 0 : Math.min(.95, hud.fossils / target) : cavern ? hud.passed ? 1 : Math.min(.95, hud.monsters / target) : Math.min(1, hud.banked / target);
	const wriggling = stateRef.current.carryingMonster;
	const cracking = stateRef.current.carryingFossil;
	const wobbling = stateRef.current.carryingSpace;
	const goalText = boss ? hud.passed ? `${boss.name} is beaten!` : `${boss.name}: ${boss.health - hud.hits} of ${boss.health} hits left` : asteroid ? hud.passed ? "Goal met!" : asteroid.goal.heart ? "Bring up the Star Heart" : `${hud.space} / ${asteroid.goal.count} finds${asteroid.goal.kinds ? ` · ${asteroid.goal.kinds} kinds` : ""}${asteroid.goal.atLeast ? ` · 1 ${asteroid.goal.atLeast} or rarer` : ""}` : bed ? hud.passed ? "Goal met!" : bed.goal.megalodon ? "Bring up the Megalodon bone" : `${hud.fossils} / ${bed.goal.count} fossils${bed.goal.skeletons ? ` · ${bed.goal.skeletons} kinds` : ""}${bed.goal.atLeast ? ` · 1 ${bed.goal.atLeast} or rarer` : ""}` : cavern ? hud.passed ? "Goal met!" : `${goalWords(cavern.goal)} · ${hud.monsters} caught` : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-play",
		"aria-labelledby": "dd-play-title",
		children: [
			paintFile("levels", `${art}-800`) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "dd-play__blur",
				src: paintFile("levels", `${art}-800`),
				alt: "",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: canvas,
				className: `dd-play__canvas${paused ? " is-hidden" : ""}`,
				role: "img",
				"aria-label": `The claw swings over ${spec.place}. Press Drop to send it down.`,
				onPointerDown: (e) => {
					e.preventDefault();
					drop();
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-play__hud",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: "dd-play-title",
						ref: heading,
						tabIndex: -1,
						className: "dd-play__title",
						children: [
							levelName(started.level),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "dd-soft",
								children: ["· ", spec.place]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-hud__item",
						role: "timer",
						"aria-label": `${hud.seconds} seconds left`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⏱"
							}),
							" ",
							hud.seconds,
							"s"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-hud__item dd-hud__coins",
						"aria-label": `${hud.coins} coins this level`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🪙"
							}),
							" ",
							hud.coins
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `dd-target${boss ? " dd-target--boss" : ""}${guide?.glow === "bar" ? " dd-glow" : ""}`,
						role: "img",
						"aria-label": goalText ?? (last ? hud.passed ? "Heart Diamond caught!" : "Goal: catch the Heart Diamond" : `${hud.banked} of ${target} gem coins`),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `dd-target__fill${hud.passed ? " is-done" : ""}`,
							style: { width: `${progress * 100}%` }
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dd-target__text",
							children: goalText ?? (last ? hud.passed ? "Heart Diamond caught!" : "Catch the Heart Diamond" : `${hud.banked} / ${target}`)
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: fieldBox,
				className: `dd-field${paused ? " is-hidden" : ""}`,
				children: [
					guide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-tip dd-tip--guide",
						role: "status",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: guide.text }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light-outline dd-btn dd-btn--small",
							onClick: endGuide,
							children: "Skip the guide"
						})]
					}),
					rareBanner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RareBanner, {
						gem: rareBanner.gem,
						caught: rareBanner.caught,
						still,
						onClose: () => setRareBanner(null)
					}, rareBanner.key),
					findBanner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FindBanner, {
						id: findBanner.id,
						still,
						onClose: () => setFindBanner(null)
					}, findBanner.key),
					monsterBanner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterBanner, {
						m: monsterBanner.m,
						caught: monsterBanner.caught,
						still,
						onClose: () => setMonsterBanner(null)
					}, monsterBanner.key),
					tip && !guide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-tip",
						role: "note",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tip }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dd-tip__close",
							onClick: () => setTip(null),
							"aria-label": "Close tip",
							children: "×"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-sr",
				"aria-live": "polite",
				children: say
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-play__controls",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light-outline dd-btn",
						onClick: () => setPaused(true),
						disabled: checking,
						children: "Pause"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `dd-drop${guide?.glow === "drop" ? " dd-glow" : ""}`,
						onClick: drop,
						"aria-disabled": hud.busy,
						disabled: checking,
						children: "Drop"
					}),
					hud.passed && !last && !boss && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `button button--play dd-btn${guide?.glow === "finish" ? " dd-glow" : ""}`,
						onClick: finish,
						disabled: checking,
						children: "Finish"
					})
				]
			}),
			paused && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-overlay",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "dd-pause-title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dd-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "dd-pause-title",
							tabIndex: -1,
							ref: (h) => h?.focus(),
							children: "Paused"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The clock is stopped." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "dd-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--primary dd-btn",
								onClick: () => setPaused(false),
								children: "Keep digging"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light-outline dd-btn",
								onClick: () => {
									setPaused(false);
									end();
								},
								children: "Leave this level"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "dd-soft dd-small",
							children: "Leaving ends the level now. Gems already on the way up still count."
						})
					]
				})
			}),
			checking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-checking",
				role: "status",
				children: boss ? "The referee is checking the fight…" : asteroid ? "Counting your space finds…" : bed ? "Counting your fossils…" : "Counting your gems…"
			}),
			shown && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown,
				title: boss && stateRef.current.strikeSpot !== null ? "Strike!" : wriggling ? "It’s wriggling!" : cracking ? "It’s cracking!" : wobbling ? "It’s wobbling loose!" : "Hold on!",
				note: boss && stateRef.current.strikeSpot !== null ? `You hit ${boss.name}’s weak spot! Answer right for a big hit. The clock waits for you.` : wobbling ? `The ${spaceName(wobbling)} is wobbling loose in the low gravity! Answer to hold on. The clock waits for you.` : cracking ? `The ${fossilName(cracking)} is cracking! Answer to hold on. The clock waits for you.` : wriggling ? `${monsterName(wriggling.species)} is trying to wriggle free! Answer to hold on. The clock waits for you.` : hud.passed ? "Answer to keep your grip." : "Slippery! Answer to keep your grip. The clock waits for you.",
				onSubmit,
				onDone: onAnswered,
				spot: "diamond-hold-on"
			})
		]
	});
}
/** The big banner for a rare gem: when a level starts with one buried, and when it's caught. It doesn't stop the clock. */
function RareBanner({ gem, caught, still, onClose }) {
	const g = rareOf(gem);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `dd-rare-banner is-${g.tier}${caught ? " is-caught" : ""}${still ? " is-still" : ""}`,
		"aria-hidden": "true",
		onPointerDown: (e) => {
			e.stopPropagation();
			onClose();
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dd-rare-banner__rays" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-rare-banner__gem",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
					size: 92,
					animate: !still,
					draw: (c, t) => {
						drawRareAura(c, gem, 50, 50, 20, t, still);
						drawGem(c, gem, 50, 50, 24);
					}
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-rare-banner__words",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dd-rare-banner__kicker",
						children: caught ? "Rare gem caught!" : "✨ A rare gem appeared! ✨"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "dd-rare-banner__name",
						children: g.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "dd-rare-banner__tier",
						children: [
							RARE_TIER_NAME[g.tier],
							" · ",
							chanceWords(g),
							caught ? " · added to your Gem Book" : " · buried near the bottom"
						]
					})
				]
			}),
			!still && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-rare-banner__glitter",
				children: Array.from({ length: 14 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { ["--i"]: i } }, i))
			})
		]
	});
}
/** The most special monster buried in a cavern (a shiny, a sleeping giant or an ultra rare), for the opening banner. */
function bestMonster(things) {
	const ms = monstersIn(things).map((t) => t.monster);
	const pick = ms.find((m) => m.tier === "ultra") ?? ms.find((m) => m.tier === "giant") ?? ms.find((m) => m.shiny) ?? null;
	return pick ? {
		species: pick.species,
		shiny: pick.shiny,
		tier: pick.tier
	} : null;
}
/** The banner for a special monster: when a cavern starts with one in it, and when a rarer one is caught. */
function MonsterBanner({ m, caught, still, onClose }) {
	const look = m.tier === "ultra" || m.shiny ? "legendary" : m.tier === "giant" ? "epic" : m.tier === "rare" ? "rare" : "uncommon";
	const what = m.tier === "ultra" ? "An ultra rare monster" : m.tier === "giant" ? "A sleeping giant" : m.shiny ? "A shiny monster" : "A rare monster";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `dd-rare-banner is-${look}${caught ? " is-caught" : ""}${still ? " is-still" : ""}`,
		"aria-hidden": "true",
		onPointerDown: (e) => {
			e.stopPropagation();
			onClose();
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dd-rare-banner__rays" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-rare-banner__gem",
				children: monsterUrl(m.species, m.shiny) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: monsterUrl(m.species, m.shiny),
					alt: "",
					width: 92,
					height: 92
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					style: {
						fontSize: 60,
						color: TIER_COLOUR[m.tier]
					},
					children: "●"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-rare-banner__words",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dd-rare-banner__kicker",
						children: caught ? "Monster caught!" : `✨ ${what} is hiding here! ✨`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
						className: "dd-rare-banner__name",
						children: [m.shiny ? "Shiny " : "", caught ? monsterName(m.species) : "???"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "dd-rare-banner__tier",
						children: [TIER_RULES[m.tier].name, caught ? " · added to your Monster Book" : " · grab it before it burrows away"]
					})
				]
			}),
			!still && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-rare-banner__glitter",
				children: Array.from({ length: 14 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { ["--i"]: i } }, i))
			})
		]
	});
}
/** The banner for a rare find brought up from a fossil bed. Epic and legendary finds get more rays and glitter. */
function FindBanner({ id, still, onClose }) {
	const f = findOf(id);
	const big = f.tier === "epic" || f.tier === "legendary";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `dd-rare-banner is-${f.tier} is-caught${big ? " is-big" : ""}${still ? " is-still" : ""}`,
		"aria-hidden": "true",
		onPointerDown: (e) => {
			e.stopPropagation();
			onClose();
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dd-rare-banner__rays" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-rare-banner__gem",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
					size: 92,
					animate: !still,
					draw: (c, t) => drawFind(c, id, 50, 50, f.r * 1.1, t, still)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-rare-banner__words",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dd-rare-banner__kicker",
						children: big ? "🌟 A rare find! 🌟" : "A rare find!"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "dd-rare-banner__name",
						children: f.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "dd-rare-banner__tier",
						children: [
							FIND_TIER_NAMES[f.tier],
							" · ",
							chanceWords$1(f),
							" · added to your Rare Bone Book"
						]
					})
				]
			}),
			!still && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-rare-banner__glitter",
				children: Array.from({ length: big ? 28 : 14 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { ["--i"]: i % 14 } }, i))
			})
		]
	});
}
//#endregion
//#region src/games/diamond/JewellerBench.tsx
/**
* The Jeweller's Bench (docs/DIAMOND-JEWELLER-PLAN.md): the Gem Pouch, the 16 pieces to make, the Polish! pop-up (3 questions
* from the pupil's own maths, made and marked on the server) and the Jewel Case, where one piece can be put on Nugget.
* Every rule is the shared one (shared/diamond/jeweller.ts); the server decides everything that counts.
*/
var sparkleWords = (n) => n === 0 ? "no sparkles yet" : `${n} ${n === 1 ? "sparkle" : "sparkles"}`;
var prettyDate = (date) => (/* @__PURE__ */ new Date(`${date}T12:00:00Z`)).toLocaleDateString("en-NZ", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC"
});
/** What a piece needs, in pupil words: "5 Quartz", "3 rare gems (any kind)", "10 monsters in your Monster Book". */
function recipeLines(piece, p) {
	const lines = Object.entries(piece.gems).map(([g, n]) => ({
		text: `${n} ${gemOf(g).name}`,
		have: pouchCount(p.lifetime.pouch, g),
		need: n,
		gem: g
	}));
	if (piece.anyRare) lines.push({
		text: `${piece.anyRare} rare gems (any kind)`,
		have: pouchRares(p.lifetime.pouch),
		need: piece.anyRare
	});
	const have = needsHave(p);
	if (piece.needs?.monsters) lines.push({
		text: `${piece.needs.monsters} monsters in your Monster Book`,
		have: have.monsters,
		need: piece.needs.monsters
	});
	if (piece.needs?.skeletons) lines.push({
		text: `a whole skeleton in your Fossil Museum`,
		have: have.skeletons,
		need: piece.needs.skeletons
	});
	if (piece.needs?.starKinds) lines.push({
		text: `${piece.needs.starKinds} kinds in your Star Chart`,
		have: have.starKinds,
		need: piece.needs.starKinds
	});
	lines.push({
		text: `${piece.coins} coins`,
		have: p.coins,
		need: piece.coins
	});
	return lines;
}
function JewellerBench({ player, backend, onPlayer, onBack, tab, onTab, still }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const [polishing, setPolishing] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const jewels = player.lifetime.jewels ?? {};
	const made = jewelKinds(jewels);
	const bench = paintFile("jewels", "bench");
	const make = async (id) => {
		if (busy) return;
		setBusy(true);
		const r = await backend.craft(id);
		setBusy(false);
		if (!r.ok) {
			setNote(r.message);
			return;
		}
		onPlayer(r.value);
		setNote("");
		setPolishing(id);
	};
	const wear = async (id) => {
		const r = await backend.wearJewel(id);
		if (r.ok) onPlayer(r.value);
		else setNote(r.message);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-page dd-jw",
		"aria-labelledby": "dd-jw-title",
		style: bench ? { backgroundImage: `linear-gradient(rgba(20,12,6,0.82), rgba(20,12,6,0.82)), url(${bench})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-page__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light-outline dd-btn",
						"data-key": "esc",
						onClick: onBack,
						children: "Back to the map"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "dd-jw-title",
						ref: heading,
						tabIndex: -1,
						className: "dd-title",
						children: "Jeweller’s Bench"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "dd-chip",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🪙"
							}),
							" ",
							player.coins,
							" coins"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-shoptabs",
				role: "tablist",
				"aria-label": "Bench or Jewel Case",
				children: ["bench", "case"].map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "tab",
					"data-key": String(i + 1),
					id: `dd-jwtab-${t}`,
					"aria-selected": tab === t,
					"aria-controls": "dd-jwtab-panel",
					className: `dd-shoptab${tab === t ? " is-on" : ""}`,
					onClick: () => onTab(t),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dd-shoptab__name",
						children: t === "bench" ? "Make jewellery" : `Jewel Case (${made} / ${PIECES.length})`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dd-shoptab__about",
						children: t === "bench" ? "Gems from your pouch" : "Kept for good"
					})]
				}, t))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-fm__note",
				role: "status",
				"aria-live": "polite",
				children: note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				id: "dd-jwtab-panel",
				role: "tabpanel",
				"aria-labelledby": `dd-jwtab-${tab}`,
				children: tab === "bench" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemPouch, { player }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "dd-jw__grid",
					children: PIECES.map((piece) => {
						const check = canCraft(player, piece.id);
						const done = !!jewels[piece.id];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `dd-jw__card${done ? " is-made" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
									size: 84,
									label: "",
									draw: (c, t) => drawJewel(c, piece.id, 50, 50, 84, jewels[piece.id]?.sparkles ?? 0, t),
									animate: !still && done
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "dd-fm__name",
									children: piece.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "dd-jw__recipe",
									"aria-label": `${piece.name} needs`,
									children: recipeLines(piece, player).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: l.have >= l.need ? "is-have" : "",
										children: [
											l.gem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
												size: 18,
												draw: (c) => drawGem(c, l.gem, 50, 50, 40)
											}),
											l.text,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `dd-jw__have ${l.have >= l.need ? "is-ok" : "is-short"}`,
												children: l.have >= l.need ? "✓ got it" : `you have ${l.have}`
											})
										]
									}, l.text))
								}),
								done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "dd-small",
									children: "✓ In your Jewel Case"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--play dd-btn dd-btn--small",
									disabled: !check.ok || busy,
									onClick: () => void make(piece.id),
									children: "Make it!"
								})
							]
						}, piece.id);
					})
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JewelCaseView, {
					player,
					still,
					onWear: wear,
					onPolish: (id) => setPolishing(id)
				})
			}),
			polishing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PolishPopup, {
				piece: polishing,
				backend,
				onPlayer,
				onClose: () => setPolishing(null)
			}, polishing)
		]
	});
}
/** The Gem Pouch: how many of each gem the pupil has to make jewellery with. */
function GemPouch({ player }) {
	const pouch = player.lifetime.pouch ?? {};
	const kinds = [...GEMS.map((g) => g.id), ...RARE_GEMS.map((g) => g.id)].filter((g) => g === "heartDiamond" ? pouchCount(pouch, g) > 0 || player.lifetime.found > 0 : RARE_GEMS.some((r) => r.id === g) ? pouchCount(pouch, g) > 0 : true);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-card dd-jw__pouch",
		"aria-labelledby": "dd-jw-pouch",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				id: "dd-jw-pouch",
				className: "dd-h3",
				children: "👝 Your Gem Pouch"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-small dd-jw__muted",
				children: "Every gem you bring up also drops one in here. Rare gems and the Heart Diamond too."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "dd-gems",
				children: kinds.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: pouchCount(pouch, g) ? "" : "dd-jw__none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
						size: 30,
						draw: (c) => drawGem(c, g, 50, 50, 38)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						gemOf(g).name,
						" × ",
						pouchCount(pouch, g)
					] })]
				}, g))
			})
		]
	});
}
/** The Jewel Case: every piece made, with its sparkles, a Polish! button and Wear on Nugget. */
function JewelCaseView({ player, still, onWear, onPolish }) {
	const jewels = player.lifetime.jewels ?? {};
	const caseArt = paintFile("jewels", "case");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "dd-jw__nugget",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
				size: 110,
				label: player.jewelWorn ? `Nugget wearing the ${PIECES.find((p) => p.id === player.jewelWorn)?.name}` : "Nugget",
				animate: !still,
				draw: (c, t) => {
					drawNugget(c, 46, 96, 82, player.worn.hat, "wave", t, still);
					drawWornJewel(c, player.jewelWorn, 46, 96, 82);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-small",
				children: [
					player.jewelWorn ? `Nugget is wearing your ${PIECES.find((p) => p.id === player.jewelWorn)?.name}.` : "Put a piece on Nugget: it shows on the map and in the dig.",
					" ",
					"A piece with all ",
					3,
					" sparkles gives +",
					5,
					"% coins on gems while Nugget wears it."
				]
			}),
			player.jewelWorn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light dd-btn dd-btn--small",
				onClick: () => onWear(null),
				children: "Take it off"
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "dd-jw__grid dd-jw__grid--case",
		style: caseArt ? { backgroundImage: `url(${caseArt})` } : void 0,
		children: PIECES.map((piece) => {
			const j = jewels[piece.id];
			if (!j) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "dd-jw__card is-empty",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
					size: 64,
					label: "A piece not made yet",
					draw: (c) => {
						c.globalAlpha = .2;
						drawJewel(c, piece.id, 50, 50, 70);
					}
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-fm__name",
					children: "? ? ?"
				})]
			}, piece.id);
			const cost = polishCost(player, piece.id);
			const worn = player.jewelWorn === piece.id;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: `dd-jw__card is-made${worn ? " is-worn" : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
						size: 84,
						label: "",
						animate: !still && j.sparkles > 0,
						draw: (c, t) => drawJewel(c, piece.id, 50, 50, 84, j.sparkles, t)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "dd-fm__name",
						children: piece.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-jw__sparkles",
						"aria-label": sparkleWords(j.sparkles),
						children: ["✨".repeat(j.sparkles), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dd-jw__muted",
							children: "·".repeat(3 - j.sparkles)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-small dd-jw__muted",
						children: [
							piece.about,
							" Made ",
							prettyDate(j.date),
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dd-row",
						children: [cost !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--primary dd-btn dd-btn--small",
							disabled: cost > player.coins,
							onClick: () => onPolish(piece.id),
							children: cost === 0 || player.polish?.piece === piece.id ? "Polish!" : `Polish! (10 coins)`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light dd-btn dd-btn--small",
							"aria-pressed": worn,
							onClick: () => onWear(worn ? null : piece.id),
							children: worn ? "Worn by Nugget ✓" : "Wear on Nugget"
						})]
					})
				]
			}, piece.id);
		})
	})] });
}
/** Polish!: the round's questions one by one in the shared question box; the server marks each and keeps the sparkles. */
function PolishPopup({ piece, backend, onPlayer, onClose }) {
	const [questions, setQuestions] = (0, import_react.useState)(null);
	const [marks, setMarks] = (0, import_react.useState)([]);
	const [sparkles, setSparkles] = (0, import_react.useState)(0);
	const [trouble, setTrouble] = (0, import_react.useState)("");
	const name = PIECES.find((p) => p.id === piece)?.name ?? "piece";
	(0, import_react.useEffect)(() => {
		let current = true;
		backend.polishStart(piece).then((r) => {
			if (!current) return;
			if (!r.ok) {
				setTrouble(r.message);
				return;
			}
			setQuestions(r.value.questions);
			setMarks(r.value.marks);
			setSparkles(r.value.player.lifetime.jewels?.[piece]?.sparkles ?? 0);
			onPlayer(r.value.player);
		});
		return () => {
			current = false;
		};
	}, [piece]);
	const slot = marks.findIndex((m) => m === null);
	const q = !trouble && questions && slot >= 0 ? questions[slot] : void 0;
	const shown = q ? {
		id: 9e3 + slot,
		parts: q.parts,
		spoken: q.spoken,
		prompt: q.prompt,
		choices: q.choices,
		choiceLabels: q.choiceLabels,
		maxLength: q.maxLength,
		input: q.input,
		figure: q.figure
	} : null;
	const onSubmit = async (value, ms) => {
		const r = await backend.polishAnswer(piece, slot, value, ms);
		if (!r.ok) {
			setTrouble(r.message);
			return {
				correct: false,
				fact: "",
				boxBefore: 0,
				boxAfter: 0
			};
		}
		setSparkles(r.value.sparkles);
		onPlayer(r.value.player);
		return {
			correct: r.value.correct,
			fact: factText(q, r.value.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: r.value.answer,
			reward: r.value.correct ? "✨ A sparkle!" : void 0
		};
	};
	const onDone = (result) => setMarks((m) => m.map((x, i) => i === slot ? result.correct : x));
	if (shown) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
		question: shown,
		title: `Polish! ${slot + 1} of ${marks.length}`,
		note: `Each right answer adds a sparkle to your ${name}. A wrong one never takes it away.`,
		onSubmit,
		onDone,
		onClose,
		closeLabel: "Finish later",
		closeIsSkip: false,
		spot: "diamond-polish"
	}, slot);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "dd-overlay",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "dd-polish-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-card dd-jw__done",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "dd-polish-title",
					tabIndex: -1,
					ref: (h) => h?.focus(),
					children: trouble ? "Polish!" : questions ? `Your ${name} sparkles!` : "Polish!"
				}),
				trouble ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-trouble",
					role: "alert",
					children: trouble
				}) : !questions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					children: "Getting the polishing cloth…"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
						size: 130,
						label: `${name}, ${sparkleWords(sparkles)}`,
						animate: true,
						draw: (c, t) => drawJewel(c, piece, 50, 50, 80, sparkles, t)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [sparkleWords(sparkles)[0].toUpperCase() + sparkleWords(sparkles).slice(1), sparkles >= 3 ? ": as sparkly as it gets!" : `. Polish it again in the Jewel Case for 10 coins to add more.`] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dd-small dd-jw__muted",
						children: "It’s in your Jewel Case for good."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "dd-row",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--play dd-btn",
						"data-key": "enter",
						onClick: onClose,
						children: "OK"
					})
				})
			]
		})
	});
}
//#endregion
//#region src/games/diamond/PetPage.tsx
/**
* The Pet page (docs/DIAMOND-PET-PLAN.md), from the map's Pet tile: the Pet Egg and the hatch picker, the riding pet with
* its level, XP and powers, swapping between two pets, and the daily Treat Time (5 questions from the pupil's own
* ladder, marked on the server; each right answer is a treat). Every number comes from shared/diamond/pets.ts.
*/
function PetPage({ player, backend, now, still, onPlayer, onBack }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const today = nzDate(now);
	const pet = activePet(player);
	const eggs = eggsWaiting(player);
	const owned = petsOf(player);
	const [picking, setPicking] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [trouble, setTrouble] = (0, import_react.useState)("");
	const [hatched, setHatched] = (0, import_react.useState)(null);
	const [treat, setTreat] = (0, import_react.useState)(null);
	const [slot, setSlot] = (0, import_react.useState)(null);
	const [fed, setFed] = (0, import_react.useState)(null);
	const mood = petMood(player, today);
	const hatch = async (kind) => {
		if (busy) return;
		setBusy(true);
		const r = await backend.hatch(kind);
		setBusy(false);
		if (!r.ok) {
			setTrouble(r.message);
			return;
		}
		onPlayer(r.value);
		setPicking(false);
		setHatched(kind);
	};
	const ride = async (kind) => {
		const r = await backend.pickPet(kind);
		if (r.ok) onPlayer(r.value);
		else setTrouble(r.message);
	};
	const startTreat = async () => {
		if (busy) return;
		setBusy(true);
		const r = await backend.treat();
		setBusy(false);
		if (!r.ok) {
			setTrouble(r.message);
			return;
		}
		onPlayer(r.value.player);
		setTreat(r.value);
		setFed({
			right: 0,
			xp: 0
		});
		const first = r.value.marks.findIndex((m) => m === null);
		setSlot(first >= 0 ? first : null);
	};
	const q = treat && slot !== null ? treat.questions[slot] : void 0;
	const shown = q && treat ? {
		id: treat.seed * 10 + q.slot,
		parts: q.parts,
		spoken: q.spoken,
		prompt: q.prompt,
		choices: q.choices,
		choiceLabels: q.choiceLabels,
		maxLength: q.maxLength,
		input: q.input,
		figure: q.figure
	} : null;
	const onSubmit = async (value, ms) => {
		const r = await backend.answer(treat.seed, slot, value, ms);
		if (!r.ok) {
			setTrouble(r.message);
			return {
				correct: false,
				fact: "",
				boxBefore: 0,
				boxAfter: 0
			};
		}
		if (r.value.player) onPlayer(r.value.player);
		setFed((f) => ({
			right: (f?.right ?? 0) + (r.value.correct ? 1 : 0),
			xp: (f?.xp ?? 0) + (r.value.xp ?? 0)
		}));
		return {
			correct: r.value.correct,
			fact: factText(q, r.value.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: r.value.answer,
			reward: r.value.correct ? `A treat! +${TREAT_XP.right} pet XP` : void 0
		};
	};
	const onDone = () => {
		const marks = treat.marks.map((m, i) => i === slot ? true : m);
		setTreat({
			...treat,
			marks
		});
		const next = marks.findIndex((m) => m === null);
		setSlot(next >= 0 ? next : null);
	};
	const treatDone = treat !== null && slot === null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dd-page dd-pet",
		"aria-labelledby": "dd-pet-title",
		style: paintFile("pets", "nest") ? { background: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${paintFile("pets", "nest")}) center / cover` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-page__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light-outline dd-btn",
					"data-key": "esc",
					onClick: onBack,
					children: "Back to the map"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "dd-pet-title",
					ref: heading,
					tabIndex: -1,
					className: "dd-title",
					children: pet ? `${petOf(pet.kind).name}’s nest` : "Pet Egg"
				})]
			}),
			trouble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-trouble",
				role: "alert",
				children: trouble
			}),
			hatched && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-card dd-pet__hatched",
				role: "status",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
						size: 140,
						animate: !still,
						draw: (c, t) => drawPet(c, hatched, 50, 55, 80, 1, t, still)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-earned",
						children: [
							"Your egg hatched: a baby ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: petOf(hatched).name }),
							"! It rides on your claw now."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--play dd-btn",
						onClick: () => setHatched(null),
						children: "Yay!"
					})
				]
			}),
			eggs > 0 && !hatched && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-card dd-pet__egg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
					size: 120,
					animate: !still,
					draw: (c, t) => drawPetEgg(c, 50, 50, 80, t, still)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: owned.length ? "A second Pet Egg!" : "A Pet Egg!" }), " Choose who hatches. Your pet is yours for good and rides on your claw."] }), !picking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play dd-btn",
					"data-key": "enter",
					onClick: () => setPicking(true),
					children: "Hatch it!"
				})] })]
			}),
			picking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "dd-pet__picker",
				"aria-label": "Choose your pet",
				children: PETS.filter((p) => !owned.includes(p.id)).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "dd-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
							size: 96,
							animate: !still,
							draw: (c, t) => drawPet(c, p.id, 50, 55, 70, 1, t, still)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dd-small",
							children: p.about
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "button button--play dd-btn dd-btn--small",
							disabled: busy,
							onClick: () => void hatch(p.id),
							children: ["Hatch a ", p.name]
						})
					]
				}, p.id))
			}),
			!pet && eggs === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Pass level ",
					5,
					" to find a Pet Egg."
				] })
			}),
			pet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-card dd-pet__main",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
					size: 170,
					animate: !still,
					label: `${petOf(pet.kind).name}, level ${pet.level}`,
					draw: (c, t) => drawPet(c, pet.kind, 50, 55, 80, pet.level, t, still, mood)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dd-pet__info",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "dd-pet__name",
							children: [
								petOf(pet.kind).name,
								" · level ",
								pet.level,
								pet.level >= MAX_PET_LEVEL ? " (top level!)" : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "dd-small",
							children: mood === "napping" ? "Napping… play a go or Treat Time to wake it up." : mood === "sleepy" ? "A bit sleepy. It misses digging with you!" : "Happy and ready to dig!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "dd-target",
							role: "img",
							"aria-label": `${pet.page.xp} pet XP`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "dd-target__fill",
								style: { width: `${xpBar(pet.page.xp) * 100}%` }
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dd-target__text",
								children: xpToNext(pet.page.xp) === null ? `${pet.page.xp} XP` : `${pet.page.xp} XP · ${xpToNext(pet.page.xp)} to level ${pet.level + 1}`
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "dd-small",
							children: [
								"From goes today: ",
								player.petXpDay?.date === today ? player.petXpDay.xp : 0,
								" of ",
								60,
								" XP."
							]
						}),
						owned.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "dd-row",
							role: "group",
							"aria-label": "Which pet rides on your claw",
							children: owned.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: `button dd-btn dd-btn--small ${k === pet.kind ? "button--play" : "button--light"}`,
								"aria-pressed": k === pet.kind,
								onClick: () => void ride(k),
								children: [
									petOf(k).name,
									" (level ",
									petLevel(player.lifetime.pets[k].xp),
									")"
								]
							}, k))
						})
					]
				})]
			}),
			pet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dd-h3",
					children: "Treat Time"
				}), treatDone && fed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "dd-earned",
					role: "status",
					children: [
						fed.right,
						" of ",
						treat.questions.length,
						" treats! Your ",
						petOf(pet.kind).name,
						" got ",
						fed.xp,
						" XP. Come back tomorrow for more."
					]
				}) : treatOpen(player, today) || treat && !treatDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Answer ",
					5,
					" questions to feed your pet. Each right answer is a treat (+",
					TREAT_XP.right,
					" XP). A wrong one still gives +",
					TREAT_XP.wrong,
					"."
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play dd-btn",
					disabled: busy,
					onClick: () => void startTreat(),
					children: "Treat Time!"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Treat Time is done for today. Come back tomorrow!" }), player.treatDate === today && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light dd-btn dd-btn--small",
					disabled: busy,
					onClick: () => void startTreat(),
					children: "Finish today’s treats"
				})] })]
			}),
			pet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "dd-h3",
						children: "Pet powers"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "dd-pet__powers",
						children: POWER_LINES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: pet.level >= p.level ? "is-on" : "",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
									"Level ",
									p.level,
									": ",
									p.name,
									"."
								] }),
								" ",
								p.text,
								" ",
								pet.level >= p.level ? "✓" : `(${PET_LEVEL_XP[p.level - 1]} XP)`
							]
						}, p.level))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dd-small",
						children: [
							"Powers never skip a maths question. Pets grow from goes (",
							60,
							" XP a day at most) and Treat Time. At pet level ",
							5,
							" a second egg appears."
						]
					})
				]
			}),
			shown && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown,
				title: "Treat Time!",
				note: `Question ${slot + 1} of ${treat.questions.length}. A right answer is a treat for your pet.`,
				onSubmit,
				onDone,
				spot: "diamond-treat-time"
			})
		]
	});
}
/** How far through its current level a pet's XP is (1 at the top level). */
function xpBar(xp) {
	const level = petLevel(xp);
	if (level >= MAX_PET_LEVEL) return 1;
	const from = PET_LEVEL_XP[level - 1], to = PET_LEVEL_XP[level];
	return (xp - from) / (to - from);
}
//#endregion
//#region src/games/diamond/DiamondGame.tsx
/**
* Diamond Drop: the whole game, talking to a backend (the trial one in the browser for the preview and tests; the
* `diamond` server function from Stage 3). It keeps which screen is showing and the pupil's saved progress as the
* backend last sent it. Every rule is the shared one (shared/diamond/).
*/
/** The level a pupil most likely wants next: today's new level if it's open, else their deepest. */
function bestLevel(p, now, unlimited = false, double = false) {
	const open = levelsOpen(p, now, unlimited, double);
	if (open.next !== null && open.nextOpen) return open.next;
	const caves = cavernsOpen(p, now, unlimited, double);
	if (caves.next !== null && caves.nextOpen) return caves.next;
	const beds = bedsOpen(p, now, unlimited, double);
	if (beds.next !== null && beds.nextOpen) return beds.next;
	const rocks = asteroidsOpen(p, now, unlimited, double);
	if (rocks.next !== null && rocks.nextOpen) return rocks.next;
	if (p.deepest < LAST_LEVEL && caves.replays.length) return caves.replays[caves.replays.length - 1];
	return Math.max(1, p.deepest);
}
function DiamondGame({ backend, extra, onServer = false }) {
	const [player, setPlayer] = (0, import_react.useState)(null);
	const [clock, setClock] = (0, import_react.useState)({
		server: Date.now(),
		at: Date.now()
	});
	const [screen, setScreen] = (0, import_react.useState)("map");
	const [selected, setSelected] = (0, import_react.useState)(1);
	const [basket, setBasket] = (0, import_react.useState)([]);
	const [shopTab, setShopTab] = (0, import_react.useState)("boosts");
	/** The Books page opens on this tab (the level end's Fossil Museum button), else on its usual one. */
	const [benchTab, setBenchTab] = (0, import_react.useState)("bench");
	const [bookStart, setBookStart] = (0, import_react.useState)(void 0);
	const [started, setStarted] = (0, import_react.useState)(null);
	const [ended, setEnded] = (0, import_react.useState)(null);
	const [achieved, setAchieved] = (0, import_react.useState)([]);
	const [trouble, setTrouble] = (0, import_react.useState)("");
	const [glow, setGlow] = (0, import_react.useState)(null);
	const [prefs, setPrefsState] = (0, import_react.useState)(loadPrefs);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [unlimited, setUnlimited] = (0, import_react.useState)(false);
	const [double, setDouble] = (0, import_react.useState)(false);
	/** Coins from a quest's Game Coins pouch, opened as the game loaded (said once, on the map). */
	const [pouch, setPouch] = (0, import_react.useState)(0);
	const still = wantsLessMotion(prefs);
	const centuryDays = useCenturyDays();
	const glowTimer = (0, import_react.useRef)(0);
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen !== "play");
	const now = (0, import_react.useCallback)(() => new Date(clock.server + (Date.now() - clock.at)), [clock]);
	const load = (0, import_react.useCallback)(async () => {
		const r = await backend.load();
		if (!r.ok) {
			setTrouble(r.message);
			return;
		}
		setPlayer(r.value.player);
		setUnlimited(r.value.unlimited === true);
		setDouble(r.value.double === true);
		if (r.value.pouch && r.value.pouch.amount > 0) setPouch(r.value.pouch.amount);
		setClock({
			server: r.value.now,
			at: Date.now()
		});
		setSelected(bestLevel(r.value.player, new Date(r.value.now), r.value.unlimited === true, r.value.double === true));
		setScreen((s) => s === "play" ? s : "map");
	}, [backend]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => () => window.clearTimeout(glowTimer.current), []);
	const setPrefs = (p) => {
		setPrefsState(p);
		savePrefs(p);
	};
	const onSeen = (0, import_react.useCallback)((id) => {
		setPrefsState((p) => {
			const next = id === "guide" ? {
				...p,
				guideAgain: false
			} : {
				...p,
				seenTips: p.seenTips.includes(id) ? p.seenTips : [...p.seenTips, id]
			};
			savePrefs(next);
			return next;
		});
	}, []);
	const step = (0, import_react.useMemo)(() => player ? nextStep(player, now(), unlimited, double) : null, [
		player,
		now,
		unlimited,
		double
	]);
	if (!player || !step) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "dd-root",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "dd-loading",
			role: "status",
			children: trouble || "Lowering the claw…"
		})
	});
	const go = (s) => {
		setTrouble("");
		setGlow(null);
		setScreen(s);
	};
	const start = async (level) => {
		if (busy) return;
		setBusy(true);
		const r = await backend.levelStart(level, basket);
		setBusy(false);
		if (!r.ok) {
			setTrouble(r.message);
			return;
		}
		setPlayer(r.value.player);
		setBasket([]);
		setStarted(r.value);
		setEnded(null);
		go("play");
	};
	const onEnd = (e) => {
		setAchieved(newAchievements(player, e.player));
		setPlayer(e.player);
		setEnded(e);
		const p = e.player;
		const best = bestLevel(p, now());
		setSelected(isBoss(e.result.level) ? e.result.level : e.result.passed && !((isAsteroid(e.result.level) || isBed(e.result.level) || isCavern(e.result.level)) && best === Math.max(1, p.deepest)) ? best : e.result.level);
		go("end");
	};
	const showMe = () => {
		const b = step.button === "workshop" ? "shop" : step.button === "museum" ? "book" : step.button === "pet" ? "pet" : "play";
		if (step.level) setSelected(step.level);
		setGlow(b);
		window.clearTimeout(glowTimer.current);
		glowTimer.current = window.setTimeout(() => setGlow(null), 4e3);
	};
	const buy = async (id) => {
		const r = await backend.buy(id);
		if (r.ok) setPlayer(r.value);
		else setTrouble(r.message);
	};
	const wear = async (slot, id) => {
		const r = await backend.wear(slot, id);
		if (r.ok) setPlayer(r.value);
		else setTrouble(r.message);
	};
	const today = now();
	const help = helpFor(prefs.help, player.lifetime.plays);
	const mapGlow = glow ?? (player.lifetime.plays === 0 && help !== "off" ? "play" : null);
	const startable = canStart(player, selected, today, unlimited, double);
	const nextOf = (n) => (isAsteroid(n) ? asteroidsOpen(player, today, unlimited, double) : isBed(n) ? bedsOpen(player, today, unlimited, double) : isCavern(n) ? cavernsOpen(player, today, unlimited, double) : levelsOpen(player, today, unlimited, double)).next;
	const why = startable ? "" : selected === nextOf(selected) ? `${levelName(selected)} opens tomorrow.` : `${levelName(selected)} is still locked.`;
	const againLabel = ended && isBoss(ended.result.level) ? `Fight ${levelName(ended.result.level)} again` : ended && ended.result.passed && selected !== ended.result.level ? playWords(selected) : `Play ${levelName(ended?.result.level ?? selected).toLowerCase()} again`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: rootRef,
		className: `dd-root${screen === "play" ? " dd-root--play" : screen === "map" ? " dd-root--map" : " dd-root--page"}${still ? " dd-still" : ""}`,
		children: [
			screen !== "play" && screen !== "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-map__art",
				"aria-hidden": "true",
				children: [paintFile("levels", `${artLevel(selected)}-800`) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "dd-map__paint dd-map__paint--page",
					src: paintFile("levels", `${artLevel(selected)}-800`),
					alt: ""
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dd-map__shade" })]
			}),
			trouble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dd-trouble",
				role: "alert",
				children: trouble
			}),
			screen === "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelMap, {
				player,
				now: today,
				unlimited,
				double,
				selected,
				onSelect: setSelected,
				onOpen: (b) => {
					if (b === "play") {
						start(selected);
						return;
					}
					if (b === "shop") setShopTab(step.button === "workshop" ? "looks" : "boosts");
					if (b === "book") setBookStart(void 0);
					if (b === "bench") setBenchTab("bench");
					go(b);
				},
				step,
				glow: mapGlow,
				onShowMe: showMe,
				still,
				prefs,
				worn: centuryWorn(player.worn, prefs.century, centuryDays),
				jewel: player.jewelWorn,
				onPrefs: setPrefs
			}),
			screen === "play" && started && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayLevel, {
				started,
				backend,
				prefs,
				still,
				worn: centuryWorn(player.worn, prefs.century, centuryDays),
				jewel: player.jewelWorn,
				help,
				guided: started.level === 1 && (started.starter || prefs.guideAgain),
				seenTips: prefs.seenTips,
				onSeen,
				onEnd,
				onTrouble: setTrouble,
				petKind: activePet(player)?.kind
			}, started.seed),
			screen === "end" && ended && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelEnd, {
				ended,
				unlimited,
				double,
				againLabel,
				onShop: () => {
					setShopTab("boosts");
					go("shop");
				},
				onAgain: () => void start(canStart(player, selected, today, unlimited, double) ? selected : ended.result.level),
				onMap: () => go("map"),
				onMuseum: () => {
					setBookStart("fossils");
					go("book");
				},
				onFindBook: () => {
					setBookStart("finds");
					go("book");
				},
				onStarChart: () => {
					setBookStart("stars");
					go("book");
				},
				onBossHall: () => go("bosses")
			}),
			screen === "shop" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shop, {
				player,
				level: selected,
				tab: shopTab,
				onTab: setShopTab,
				basket,
				onToggle: (id) => setBasket((b) => b.includes(id) ? b.filter((x) => x !== id) : [...b, id]),
				onStart: () => void start(selected),
				canStart: startable && !busy,
				why,
				advice: shopAdvice(help, player, selected),
				now: today,
				still,
				onBuy: buy,
				onWear: wear,
				century: prefs.century,
				onCentury: (century) => setPrefs({
					...prefs,
					century
				}),
				onBack: () => go("map")
			}),
			screen === "book" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemBook, {
				player,
				backend,
				onPlayer: setPlayer,
				start: bookStart,
				onBack: () => go("map"),
				onNoteSeen: () => {
					backend.noteSeen().then((r) => {
						if (r.ok) setPlayer(r.value);
					});
				}
			}),
			screen === "bench" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JewellerBench, {
				player,
				backend,
				onPlayer: setPlayer,
				tab: benchTab,
				onTab: setBenchTab,
				still,
				onBack: () => go("map")
			}),
			screen === "how" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, { onBack: () => go("map") }),
			screen === "pet" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PetPage, {
				player,
				backend,
				now: today,
				still,
				onPlayer: setPlayer,
				onBack: () => go("map")
			}),
			screen === "hall" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hall, {
				backend,
				onBack: () => go("map")
			}),
			screen === "bosses" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossHall, {
				player,
				now: today,
				still,
				onFight: (level) => {
					setSelected(level);
					start(level);
				},
				onBack: () => go("map")
			}),
			pouch > 0 && screen === "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dd-pouch",
				role: "status",
				children: [
					"💰 Quest pouch: +",
					pouch,
					" coins!",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dd-pouch__ok",
						onClick: () => setPouch(0),
						children: "OK"
					})
				]
			}),
			extra && screen !== "play" && extra({ reload: () => void load() }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
				games: ["diamond"],
				watch: ended,
				off: !onServer
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
				games: ["diamond"],
				watch: ended,
				off: !onServer,
				pretend: pretendNew("diamond", achieved.map((a) => ({
					...a,
					how: a.for
				})))
			})
		]
	});
}
//#endregion
//#region src/games/diamond/DiamondPlay.tsx
/**
* Diamond Drop in the hub, on the school's `diamond` server function (src/data/diamond.ts). The preview plays the same
* screens on the browser-only trial backend instead. The way back to the hub is the map's ⌂ Hub button.
*/
function DiamondPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiamondGame, {
		backend: liveDiamond,
		onServer: true
	});
}
//#endregion
export { DiamondPlay };
