import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, r as pretendNew, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { _a as SchoolPlayerList, ga as ClassTag, va as readClassBits } from "./registry-CrLE76EO.js";
import { i as SUPABASE_URL, r as SUPABASE_PUBLISHABLE_KEY, t as supabase } from "./supabase-DvvZNEBB.js";
import { d as useSkipRule, l as spendSkip, o as noteQuestion, s as questionOpened, u as spotFromTitle } from "./questionLog-BICzmRF_.js";
import { n as UNLIMITED_LABEL } from "./unlimited-D6gB6xjU.js";
import { t as fetchClockOffset } from "./multiplayer-YK1nK4Dy.js";
import "./serverQuestions-Cgvqi0_2.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { o as paintedTrophy } from "./earnedPictures-C7kiZu_8.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { Bn as NumberPad, In as QuestionModal, Ln as SkipsLeft, Rn as choiceForKey, zn as useQuestionKeys } from "./index-BBKM3kX_.js";
import { t as nzDayNumber } from "./clock-B_P4hoKW.js";
import { n as useAuth, t as AuthContext } from "./AuthContext-bSOSpC-1.js";
import { a as KeyBadge, i as useStoryOnce, n as StoryBook, o as useGameKeys, r as useStories, t as StoryShelf } from "./kit-Bej5Vtz7.js";
import { E as hasUnlock, S as century_banner_default, n as useCenturyDays, t as CenturyLock } from "./unlocks-BMuyowh_.js";
import { t as starClan } from "./lobbyStars-I9dfFTvE.js";
import { n as useOpenFromHub, t as useAskFromHub } from "./useAskFromHub-ByxiFns4.js";
import { $ as draftMember, $t as levelOf, A as earn, At as wornItem, B as payFight, Bt as unlockedTier, C as awardNext, Cn as YEAR_BANDS, Ct as raceByName, D as CLASS_NAMES, Dt as trainCost, E as pretendBoard, En as topicAvailable, Et as spCost, F as nextSeed, Ft as TIER_PRICES, G as wakeEveryone, Gt as PUSH_NAMES, H as sendArmyTo, Ht as BUILDING_NAMES, I as skipDay, It as itemAt, J as canCast, Jt as buildsLeft, K as wakeOne, Kt as TROOP_NAMES, L as buyItem$1, Lt as itemLine, M as headline, Mt as MONSTERS, N as hintFor, Nt as CLASS_FOCUS, O as RACE_NAMES, Ot as wakeCost, P as newSession, Pt as CLASS_MAIN, Q as SPELLS, Qt as kingdomById, R as buyTroopMix$1, Rt as offhandWord, S as achievementList, Sn as CONFIG, St as hpCost, T as newSeason, Tn as pickQuestion, Tt as shopPrice, U as trainMember, Ut as KINGDOMS, V as raidSeed$1, Vt as BUILDING_BLURBS, W as wakeAllCost, Wt as PUSHES, X as newFight, Xt as capacity, Y as maxRoundsOf, Yt as canUpgrade, Z as playRound, Zt as empireOf, _n as nextFloat, _t as cannotBuy, an as raidKingdom, at as startingDrafts, bn as fameFor, bt as fightStats, cn as upgrade, ct as lookOf, dn as villageComplete, dt as CLAN_NOUNS, en as levelTotal, et as isClanName, fn as villageLevels, ft as MEMBER_NAMES, gn as VILLAGE_BUILDINGS, gt as GEAR_KINDS, hn as TROOP_KINDS, ht as clanNameFrom, in as newEmpire, it as slotSeed, j as finishFight, jt as wornTier, k as averageLevel, kt as wear, l as fetchHallOfLegends, ln as upgradeCost, lt as setLook, m as markClanSeasonSeen, mn as STATS, mt as checkTypedName, nn as might, nt as renameCheck, o as fetchClanSeasonSummary, on as room, ot as LOOKS$1, p as liveClanServer, pn as MONSTER_KINDS, pt as MEMBER_NAME_GROUPS, q as bossAt, qt as VILLAGE_TOTAL, rn as needsUpgrade, rt as rollAgain, s as fetchClanTypedNames, sn as troopBillOf, st as isLook, tn as maxLevel, tt as makeClan, u as fetchScoreboard, un as upgradeSave, ut as CLAN_ADJECTIVES, vn as roll, vt as classByName, w as giveFame, wn as markAnswer, wt as rollMember, x as sessionFrom, xn as nextBossFame, xt as freeWakes, yn as ACHIEVEMENTS, yt as depthHint, z as knockedOutMembers, zt as smithyFor } from "./clans-BV7Ux6h7.js";
//#region shared/clans/battleCry.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/** How many rounds of a fight ask a Battle Cry question (Infinity: every round). */
function cryAskRounds(fight) {
	return fight.monster ? Infinity : 1;
}
/** Does `round` (1 is the first) of this fight ask a Battle Cry question? */
var cryAsked = (fight, round) => round <= cryAskRounds(fight);
/** Is a right answer before `round` spent on the rest of the fight (the last question asked), not just that round? */
var cryLastsTheFight = (fight, round) => round === cryAskRounds(fight);
/** Does this fight ask ladder questions? */
var isLadderFight = (maths) => Array.isArray(maths.questions);
/** Plain settings mean an old-style fight. */
var asMaths = (maths) => "enabledTopics" in maths ? { settings: maths } : maths;
/** The question the clan faces before `round` of a fight started from `seed`. Null if the teacher has every topic off. */
function cryQuestion(seed, round, settings) {
	const dice = { rng: Math.imul(seed | 0, 2654435761) ^ Math.imul(round + 1, 2246822507) };
	nextFloat(dice);
	nextFloat(dice);
	return pickQuestion(settings, () => nextFloat(dice));
}
/** The question for the round about to be played. */
var nextCryQuestion = (state, settings) => cryQuestion(state.seed, state.round + 1, settings);
/**
* A ladder fight's Battle Cry for `round`: the bonus counts only if the server marked an answer for this round, it was
* right, and it is the answer the round says was given. "No thanks" (or no question that round) is a normal round.
*/
function markLadderCry(maths, round, given) {
	if (!!!maths.questions?.[round - 1] || !given) return {
		answered: false,
		correct: false,
		cry: null,
		question: null
	};
	const mark = maths.marks?.[round - 1];
	const correct = !!mark && mark.correct && given.answer === mark.answer;
	return {
		answered: true,
		correct,
		cry: correct ? given.reward : null,
		question: null
	};
}
/** Mark the player's Battle Cry answer. */
function markCry(question, given) {
	if (!question) return {
		answered: false,
		correct: false,
		cry: null,
		question: null
	};
	const correct = !!given && markAnswer(question, given.answer);
	return {
		answered: !!given,
		correct,
		cry: correct ? given.reward : null,
		question
	};
}
/** Play a round with the Battle Cry marked: the one place a round and its question meet. */
function playCryRound(state, fightMaths, orders, given) {
	if (state.result) return {
		answered: false,
		correct: false,
		cry: null,
		question: null
	};
	const round = state.round + 1;
	if (!cryAsked(state, round)) {
		const cry = state.cryKept ?? null;
		playRound(state, orders, cry);
		return {
			answered: false,
			correct: false,
			cry,
			question: null
		};
	}
	const maths = asMaths(fightMaths);
	const result = isLadderFight(maths) ? markLadderCry(maths, round, given) : markCry(nextCryQuestion(state, maths.settings), given);
	if (cryAskRounds(state) !== Infinity) state.cryKept = result.cry;
	playRound(state, orders, result.cry);
	return result;
}
//#endregion
//#region shared/clans/monster.ts
/**
* The season monster (Clan Quest season goals, part 2). In monster week (the last week of the season) a huge monster
* attacks every clan's village. One try a day:
*
* 1. **The siege.** The village fights first: the army (bigger with the Barracks, harder-hitting with the Forge), the Tower and
*    any fire arrows knock a share off the monster's HP. One maths question (the Battle Cry kind) makes the siege hit harder.
*    Buildings it "flattens" are for show only.
* 2. **The clan fight.** The four members fight what is left, as in the Mines, with a Battle Cry every round. The monster stomps on
*    two members each round and every third round uses its big move (you see it coming). The Walls cut every hit it does.
*
* Each lost try leaves the monster 10% more tired for that clan (up to 40%). Losing costs nothing real: members are knocked out
* until tomorrow, the village is not touched. Pure, so the server and the screens use the same sums.
*/
var M = CONFIG.monster;
var MONSTER_LOOKS = {
	giant: {
		name: "Grimmor the Storm Giant",
		short: "Grimmor",
		emoji: "🗿",
		blurb: "A huge mountain giant who throws boulders and stamps on everything.",
		warn: "Grimmor lifts a boulder!",
		big: "Grimmor throws the boulder!",
		bigHelp: "Every third round he throws a boulder at one member. Guard to take half.",
		beaten: "Grimmor stomps off back to the mountains for good!",
		stompsOff: "Grimmor stomps off for the night. He will be back tomorrow.",
		trophy: "Grimmor's club",
		signs: [
			"Giant footprints were found by the river.",
			"Trees on the hill have been pushed over.",
			"Thunder rumbles from the mountains every night."
		]
	},
	golem: {
		name: "Old Craghold the Stone Golem",
		short: "Craghold",
		emoji: "🪨",
		blurb: "A slow, walking hill of rock.",
		warn: "Craghold raises both fists!",
		big: "Craghold slams the ground!",
		bigHelp: "Every third round he slams the ground: everyone takes a little damage. Guard to take half.",
		beaten: "Craghold crumbles into a pile of pebbles!",
		stompsOff: "Craghold rumbles away for the night. He will be back tomorrow.",
		trophy: "Craghold's stone heart",
		signs: [
			"The ground shook in the night.",
			"A hill near the village has moved.",
			"Big round stones keep rolling down the road."
		]
	},
	troll: {
		name: "Frostjaw the Frost Troll",
		short: "Frostjaw",
		emoji: "🧊",
		blurb: "A shaggy, wintry brute with icy breath.",
		warn: "Frostjaw takes a deep, cold breath!",
		big: "Frostjaw breathes ice!",
		bigHelp: "Every third round he breathes ice on one member, who is frozen for a round. Guard to take half.",
		beaten: "Frostjaw runs off to the far north, shivering!",
		stompsOff: "Frostjaw slinks off for the night. He will be back tomorrow.",
		trophy: "Frostjaw's icy tooth",
		signs: [
			"The village pond froze in the middle of a warm day.",
			"Huge furry footprints were found in the frost.",
			"A cold wind howls from the north every night."
		]
	}
};
/** The monster of a season: the giant, the golem and the troll take turns. */
var monsterOf = (season) => MONSTER_KINDS[((Math.max(1, season) - 1) % MONSTER_KINDS.length + MONSTER_KINDS.length) % MONSTER_KINDS.length];
var noSupplies = () => ({
	arrows: 0,
	potions: 0,
	net: 0
});
/** This season's monster save (a fresh one if the clan has none for this season). */
function monsterSave(clan, season) {
	const m = clan.monster;
	return m && m.season === season ? m : {
		season,
		tries: 0,
		losses: 0,
		lastDay: 0,
		supplies: noSupplies()
	};
}
/** How tired the monster is for a clan that has lost `losses` tries: a share, 0 to `tiredMax`. */
var tiredShare = (losses) => Math.min(M.tiredMax, Math.max(0, losses) * M.tiredPerLoss);
/** The siege's maths question for a try (the Battle Cry kind, from the try's seed and the teacher's topics). Null with every topic off. */
var siegeQuestion = (seed, settings) => cryQuestion(seed, 0, settings);
/** The share of the monster's HP the village knocks off before the clan fights, before luck: the army, the tower, fire arrows and the maths. */
function siegeShare(clan, arrows, right) {
	const e = empireOf(clan);
	const S = M.siege;
	const army = S.armyShare * Math.min(1, might(e.troops) / S.fullMight) * (1 + e.levels.forge * CONFIG.empire.buildings.forge.per / 100);
	const tower = S.towerShare * e.levels.tower + S.arrowShare * arrows;
	return Math.min(S.most, (army + tower) * (right ? S.rightAnswer : 1));
}
/** Play the siege: 3 rounds, each a third of the share with a little luck. */
function playSiege(clan, arrows, right, seed) {
	const dice = { rng: Math.imul(seed | 0, 739982445) ^ 695872825 };
	const e = empireOf(clan);
	const S = M.siege;
	const boost = right ? S.rightAnswer : 1;
	const armyAll = S.armyShare * Math.min(1, might(e.troops) / S.fullMight) * (1 + e.levels.forge * CONFIG.empire.buildings.forge.per / 100) * boost;
	const towerAll = (S.towerShare * e.levels.tower + S.arrowShare * arrows) * boost;
	const rounds = [];
	let share = 0;
	for (let r = 0; r < 3; r++) {
		const luck = (90 + roll(dice, 21)) / 100;
		const army = Math.max(0, Math.min(S.most - share, armyAll / 3 * luck));
		share += army;
		const tower = Math.max(0, Math.min(S.most - share, towerAll / 3 * luck));
		share += tower;
		rounds.push({
			army,
			tower
		});
	}
	return {
		rounds,
		share,
		right,
		arrows
	};
}
/** Mark a siege answer (null: skipped, or no question). */
function markSiege(seed, settings, answer) {
	const question = siegeQuestion(seed, settings);
	if (!question || answer === null) return {
		question,
		right: question ? false : null
	};
	return {
		question,
		right: markAnswer(question, answer)
	};
}
/** The monster's full HP (after tiredness, before the siege) and the HP it starts the clan fight with. */
function monsterHp(setup) {
	const maxHp = Math.max(1, Math.round(M.hp * (1 - tiredShare(setup.losses))));
	return {
		maxHp,
		hp: Math.max(1, Math.round(maxHp * (1 - setup.siege)))
	};
}
function monsterFighter(setup) {
	const { maxHp, hp } = monsterHp(setup);
	const tired = 1 - tiredShare(setup.losses);
	return {
		side: "enemy",
		index: 0,
		name: MONSTER_LOOKS[setup.kind].short,
		level: M.depth + 8,
		hp,
		maxHp,
		sp: 0,
		maxSp: 0,
		stats: {
			...M.stats,
			strength: Math.round(M.stats.strength * tired)
		},
		spells: [],
		mods: [],
		tied: 0,
		guarding: false,
		difficulty: M.depth * 3
	};
}
/** Start the clan part of a monster try. Same seed and setup, same fight, so the server can replay it. */
function newMonsterFight(members, setup, seed) {
	const state = newFight(members, M.depth, seed, false);
	state.enemies = [monsterFighter(setup)];
	state.monster = {
		kind: setup.kind,
		potions: setup.potions,
		net: setup.net,
		wallsCut: Math.min(90, setup.walls * M.wallsCut),
		rounds: M.rounds
	};
	return state;
}
var SUPPLY_KINDS = [
	"arrows",
	"potions",
	"net"
];
var SUPPLY_NAMES = {
	arrows: {
		one: "fire arrow",
		many: "fire arrows",
		help: "Your tower hits harder in the siege."
	},
	potions: {
		one: "healing potion",
		many: "healing potions",
		help: "Heal a member in the middle of the monster fight."
	},
	net: {
		one: "giant net",
		many: "giant nets",
		help: "The monster misses its first big move."
	}
};
/** A supply's price with the village tax, like the shop's. */
var supplyPrice = (kind) => Math.ceil(M.supplies[kind].price * (100 + CONFIG.shopTax) / 100);
/** Buy `count` of a supply for this season (paid from the purse, never more than the most a clan may hold). */
function buySupply(clan, season, kind, count) {
	if (!SUPPLY_KINDS.includes(kind) || !Number.isInteger(count) || count < 1) return {
		ok: false,
		why: "amount",
		say: "Pick what to buy and how many."
	};
	const save = monsterSave(clan, season);
	const room = M.supplies[kind].max - save.supplies[kind];
	if (count > room) return {
		ok: false,
		why: "full",
		say: room > 0 ? `You can carry ${room} more ${room === 1 ? SUPPLY_NAMES[kind].one : SUPPLY_NAMES[kind].many}.` : `You already have as many ${SUPPLY_NAMES[kind].many} as you can carry.`
	};
	const cost = supplyPrice(kind) * count;
	if (clan.gold < cost) return {
		ok: false,
		why: "gold",
		say: `That costs ${cost} gold and the clan has ${clan.gold}.`
	};
	clan.gold -= cost;
	clan.monster = {
		...save,
		supplies: {
			...save.supplies,
			[kind]: save.supplies[kind] + count
		}
	};
	return { ok: true };
}
//#endregion
//#region shared/clans/season.ts
var S = CONFIG.season;
/** Did this clan beat this season's monster? (The first win is kept in the monster save as `wonDay`.) */
var beatenThisSeason = (clan, season) => clan?.monster?.season === season && clan.monster.wonDay !== void 0;
var plural = (n) => `${n} ${n === 1 ? "day" : "days"}`;
/** The four stages of a season, the headline sentence, how far along the road today is, and the screen reader sentence. Built only from CONFIG.season. */
function seasonRoad(clock, monster, beaten) {
	const { length, warnFrom, monsterFrom } = S;
	const d = clock.day;
	const { short } = monster;
	const defs = [
		{
			id: "build",
			name: "Build",
			from: 1,
			to: warnFrom - 1,
			when: `Days 1–${warnFrom - 1}`,
			say: "Grow your clan and village"
		},
		{
			id: "ready",
			name: "Get ready",
			from: warnFrom,
			to: monsterFrom - 1,
			when: `Days ${warnFrom}–${monsterFrom - 1}`,
			say: "Monster supplies on sale"
		},
		{
			id: "monster",
			name: "Monster week",
			from: monsterFrom,
			to: length,
			when: `Days ${monsterFrom}–${length}`,
			say: `${short} attacks! One try a day`
		},
		{
			id: "new",
			name: "New season",
			from: length + 1,
			to: length + 1,
			when: "Day 1 again",
			say: "Fresh start · trophies stay"
		}
	];
	const nowIndex = d >= monsterFrom ? 2 : d >= warnFrom ? 1 : 0;
	const stages = defs.map((s, i) => ({
		...s,
		state: i < nowIndex ? "done" : i === nowIndex ? "now" : "next"
	}));
	const toMonster = monsterFrom - d;
	const left = length - d + 1;
	let headline;
	if (d >= length) headline = {
		before: "",
		strong: "Last day of the season!",
		after: beaten ? ` You beat ${short}. Tomorrow your clan starts fresh. Your trophies stay forever.` : ` Last chance to beat ${short}. Tomorrow your clan starts fresh. Your trophies stay forever.`
	};
	else if (d >= monsterFrom) headline = beaten ? {
		before: `You beat ${short}! `,
		strong: `New season in ${plural(left)}.`,
		after: ""
	} : {
		before: "",
		strong: "Monster week!",
		after: ` ${plural(left)} left to beat ${short}. One try a day.`
	};
	else if (d >= warnFrom) headline = toMonster === 1 ? {
		before: `${short} comes `,
		strong: "tomorrow",
		after: "! Buy supplies in the Market and get strong."
	} : {
		before: `${short} comes in `,
		strong: plural(toMonster),
		after: "! Buy supplies in the Market and get strong."
	};
	else headline = {
		before: "",
		strong: plural(toMonster),
		after: ` until ${monster.name} comes. ${plural(warnFrom - d)} to build before supplies go on sale.`
	};
	const stageFrom = [
		1,
		warnFrom,
		monsterFrom,
		length + 1
	];
	const span = stageFrom[nowIndex + 1] - stageFrom[nowIndex];
	const fill = Math.max(0, Math.min(nowIndex === 2 ? .97 : 1, (nowIndex + (d - stageFrom[nowIndex]) / span) / 3));
	const next = stages[nowIndex + 1];
	const label = `Season ${clock.number}, day ${d} of ${length}. Now: ${stages[nowIndex].name}. Next: ${next.name} in ${plural(next.from - d)}.`;
	return {
		stages,
		headline,
		fill,
		label
	};
}
/** What a new season keeps and what starts again (newSeasonSave above and clan_nightly's fame reset). Shown before and after. */
var SEASON_KEEPS = [
	{
		emoji: "🛡️",
		text: "Your clan’s name and your members’ names and looks"
	},
	{
		emoji: "🏆",
		text: "Your achievements"
	},
	{
		emoji: "🦷",
		text: "Your trophies: the Monster Tooth and Clan Banner"
	},
	{
		emoji: "👑",
		text: "Your quest rewards: titles and frames"
	},
	{
		emoji: "🏛️",
		text: "The Hall of Legends, for ever"
	}
];
var SEASON_RESETS = [
	{
		emoji: "1️⃣",
		text: "Every member goes back to level 1, with starting gear"
	},
	{
		emoji: "🪙",
		text: "Your gold and followers"
	},
	{
		emoji: "⭐",
		text: "Fame: every clan starts at 0"
	},
	{
		emoji: "🏘️",
		text: "Your buildings and village"
	},
	{
		emoji: "🧙",
		text: "Races and classes: pick new ones if you like"
	}
];
/**
* A banner for the end and start of a season, or null on other days (and while the clock is off):
* - the last three days: "Season 1 ends in 3 days!", "… ends tomorrow night!", "Last day of Season 1!";
* - days 1 to 3 of season 2 and later: "Season 2 has begun!".
* `beaten`: this clan already beat this season's monster (the home page doesn't know, so it passes false).
*/
function seasonBanner(clock, monster, beaten = false) {
	if (!clock.clockOn || clock.number <= 0 || clock.day <= 0) return null;
	const left = S.length - clock.day;
	if (left < 3) return {
		kind: "last",
		title: left === 0 ? `Last day of Season ${clock.number}! It ends tonight.` : left === 1 ? `Season ${clock.number} ends tomorrow night!` : `Season ${clock.number} ends in ${left + 1} days!`,
		text: `${beaten ? `You beat ${monster.short}!` : `Last chance to beat ${monster.short}.`} Then every clan starts again at level 1, but your trophies, achievements and the Hall of Legends stay forever.`
	};
	if (clock.number >= 2 && clock.day <= 3) return {
		kind: "new",
		title: `Season ${clock.number} has begun!`,
		text: `Every clan starts again at level 1. ${monster.name} comes in monster week. Build your clan back up!`
	};
	return null;
}
//#endregion
//#region shared/clans/quests.ts
/**
* Quests: one short story a day, written by us. Each has one or two choices; some choices need a charming
* clan, some lead to a puzzle. Puzzles are made and marked by code (never an AI) and rebuilt from their kind and numbers.
* A wrong puzzle answer never blocks: the story carries on and the prize is just the smaller one.
* Plain data and plain functions on plain JSON, like empire.ts. Every tuning number is in config.ts (CONFIG.quests).
*/
var Q = CONFIG.quests;
var ALL = [
	4,
	5,
	6
];
var QUESTS = [
	{
		id: 1,
		title: "The Wandering Goat",
		years: ALL,
		story: ["A goat with a bell round its neck trots into your camp and starts eating the cabbages. It does not seem sorry at all.", "A farmer far down the road is probably missing it. But the goat keeps looking at a hill, as if it wants you to follow."],
		choices: [
			{
				label: "Walk the goat home to the farmer",
				win: {
					text: "The farmer is so happy that he gives you a bag of coins and a very large cheese. The goat nibbles your sleeve to say thank you.",
					gold: "medium"
				}
			},
			{
				label: "Follow the goat up the hill",
				win: {
					text: "Over the hill is a camp of travellers who lost their goat-cart. They like your clan so much that some of them join you.",
					followers: "medium"
				}
			},
			{
				label: "Charm the farmer’s grumpy aunt, too",
				charm: "open",
				win: {
					text: "Auntie scowls at first, but your charming chat makes her laugh until she cries. She gives your clan a big reward and tells all her friends how kind you are.",
					gold: "big",
					followers: "small"
				}
			}
		]
	},
	{
		id: 2,
		title: "The Stepping Stones",
		years: ALL,
		story: ["A wide river bubbles across your path. There is a bridge, but it is a day’s walk away.", "Across the water, flat stones are painted with glowing numbers. A sign says: \"Step where the pattern goes.\""],
		choices: [{
			label: "Hop across the stones",
			puzzle: "pattern",
			win: {
				text: "You hop across without a splash! On the far bank you find a purse that a very wet frog left behind.",
				gold: "big"
			},
			lose: {
				text: "Splash! You land in the shallow water and everyone laughs, even you. You still reach the other side, and find a coin stuck to your boot.",
				gold: "small"
			}
		}, {
			label: "Wade through the shallows",
			win: {
				text: "It is a bit chilly, but nobody minds. A fisher on the bank thinks you are very sensible and asks to join the clan.",
				followers: "small"
			}
		}]
	},
	{
		id: 3,
		title: "The Three Guards",
		years: ALL,
		story: ["A narrow bridge is guarded by a row of sleepy birds. A little sign says: \"Only the clever may pass.\"", "The head guard clears its throat. \"Tell me who sits where, and the toll is free. Listen to the clues.\""],
		choices: [{
			label: "Work out the puzzle",
			puzzle: "order",
			win: {
				text: "The guards cheer! \"Clever clan!\" They let you cross, hand you a toll refund and teach you a few tricks.",
				gold: "medium",
				points: "small"
			},
			lose: {
				text: "The guards chuckle and tell you the answer anyway. \"Good try!\" They let you cross for a small fee, and wave you off kindly.",
				gold: "small"
			}
		}]
	},
	{
		id: 4,
		title: "The Riddling Troll",
		years: ALL,
		story: ["Under a bridge lives a troll who loves riddles more than anything. He is not scary, just bored.", "\"Nobody ever stops to chat,\" he sighs. \"Will you play with me?\""],
		choices: [{
			label: "Answer the troll’s riddle",
			puzzle: "riddle",
			win: {
				text: "The troll claps so hard that the bridge wobbles. \"Wonderful!\" he says. He is so pleased that his cousins come and join your clan.",
				followers: "big"
			},
			lose: {
				text: "The troll shows you how the riddle works, and you both laugh. He gives you a friendly handshake and one of his cousins comes to meet you.",
				followers: "small"
			}
		}, {
			label: "Tell the troll a joke about a sheep",
			charm: "open",
			win: {
				text: "The troll laughs until he falls off his stool. \"Best joke ever!\" He sends two of his friends to join you and gives you a coin for the joke.",
				followers: "medium",
				gold: "small"
			}
		}]
	},
	{
		id: 5,
		title: "The Frozen Cave",
		years: [6],
		story: ["A cave in the side of a mountain breathes out cold air that makes your breath puff in white clouds.", "Inside, a sleeping dragon’s treasure sparkles, and a sign on the wall says: \"Learn how cold it gets before you go in.\""],
		choices: [{
			label: "Check the cold before going in",
			puzzle: "cold",
			win: {
				text: "You wrap up warm, tiptoe past the snoring dragon and scoop up a handful of coins. Your clan stays toasty the whole time.",
				gold: "big"
			},
			lose: {
				text: "You get a bit chilly, and your teeth chatter so loudly that the dragon rolls over in its sleep. You grab a few coins and sneak out.",
				gold: "small"
			}
		}, {
			label: "Wait outside and warm up the clan",
			win: {
				text: "You make a campfire and share hot soup. A passing traveller smells it and asks to join.",
				followers: "small"
			}
		}]
	},
	{
		id: 6,
		title: "The Village Fair",
		years: ALL,
		story: ["Bunting flaps in the breeze, a band plays out of tune, and the smell of pies drifts across the green.", "The fair needs helpers. Everybody looks hopefully at your clan."],
		choices: [
			{
				label: "Help at the pie stall",
				win: {
					text: "You sell pies all afternoon. The pie-maker pays you with gold and some very warm pies.",
					gold: "small",
					followers: "small"
				}
			},
			{
				label: "Juggle for the crowd",
				win: {
					text: "You drop two apples, but the crowd loves it. People throw coins in your hat.",
					gold: "medium"
				}
			},
			{
				label: "Give a speech from the cart",
				charm: "open",
				win: {
					text: "Your clan’s speech is so charming that the whole fair cheers. Lots of people ask to join, and the mayor gives you a thank-you purse.",
					followers: "big",
					gold: "small"
				}
			}
		]
	},
	{
		id: 7,
		title: "The Wishing Well",
		years: ALL,
		story: ["In the middle of a forgotten garden stands a mossy well. Something glints at the bottom.", "A little sign, half hidden in ivy, reads: \"Be kind, and the well is kind back.\""],
		choices: [{
			label: "Reach down with a long stick",
			win: {
				text: "You fish out a bundle of clothes that someone dropped long ago. They are a little damp, but they dry out soft and warm.",
				item: "armor"
			}
		}, {
			label: "Make a kind wish for the whole clan",
			win: {
				text: "You wish that everyone in the clan gets better at something. The well glows softly and every member feels a tiny bit wiser.",
				points: "medium"
			}
		}]
	},
	{
		id: 8,
		title: "The Pattern Door",
		years: ALL,
		story: ["At the end of a corridor is a round stone door covered in glowing tiles. The tiles show a row of numbers, and an empty circle at the end.", "Humming from behind the door sounds like a very friendly cat."],
		choices: [{
			label: "Press the right number into the circle",
			puzzle: "pattern",
			win: {
				text: "Click! The door swings open. Behind it a very friendly cat gives you a pat of thanks, a few coins and a lesson in thinking.",
				gold: "small",
				points: "medium"
			},
			lose: {
				text: "The door gives a polite buzz, then opens anyway. \"Nearly!\" says the cat, and shows you the pattern. You learn a bit.",
				points: "small"
			}
		}]
	},
	{
		id: 9,
		title: "The Sleepy Giant",
		years: ALL,
		story: ["A giant is snoring across the road, with a hat over his face. Each snore blows leaves into the air.", "You could tiptoe round him. Or you could wake him up and see what happens."],
		choices: [{
			label: "Tiptoe past, very quietly",
			win: {
				text: "You make it past without a single creak! A pouch of coins has fallen out of his pocket, and you leave a note to say sorry.",
				gold: "small"
			}
		}, {
			label: "Wake him gently and ask for a favour",
			charm: "high",
			win: {
				text: "The giant yawns, then smiles. \"What good manners!\" He gives your clan something from his old toy box, which is tiny for him but just right for you.",
				item: "shield",
				gold: "small"
			}
		}]
	},
	{
		id: 10,
		title: "The Pie Cart Puzzle",
		years: ALL,
		story: ["A pie seller waves you over. His cart is full of pies, but he has lost count and cannot remember his secret number.", "\"Each day I count the pies a special way,\" he says. \"Can you help?\""],
		choices: [{
			label: "Help him work out the number",
			puzzle: "riddle",
			win: {
				text: "The pie seller does a happy dance. \"That is the number!\" He gives you coins for your help and a few pies for the journey.",
				gold: "medium",
				followers: "small"
			},
			lose: {
				text: "You and the pie seller work it out together, with plenty of pie crumbs. He pays you a little for your time.",
				gold: "small"
			}
		}]
	}
];
var questById = (id) => QUESTS.find((q) => q.id === id);
/** Does this quest suit the settings? Year 6 puzzles about below-zero numbers only appear at Year 6 and only while the teacher has that topic on. */
function suits(q, settings) {
	if (!q.years.includes(settings.yearBand)) return false;
	return q.choices.every((c) => c.puzzle !== "cold" || topicAvailable(settings, "integers"));
}
var questsFor = (settings) => QUESTS.filter((q) => suits(q, settings));
var mix = (a, b) => Math.imul((a | 0) ^ 2654435769, 2246822507) ^ Math.imul((b | 0) + 2135587861, 3266489909) | 0;
/**
* Today's quest: the suitable quests in an order fixed by the clan's seed, one per day, cycling.
* Null if none suits the settings.
*/
function todaysQuest(baseSeed, day, settings) {
	const list = questsFor(settings);
	if (list.length === 0) return null;
	const h = { rng: mix(baseSeed, 1234) };
	const order = list.map((_, i) => i);
	for (let i = order.length - 1; i > 0; i--) {
		const j = roll(h, i + 1);
		[order[i], order[j]] = [order[j], order[i]];
	}
	return list[order[(Math.max(1, day) - 1) % order.length]];
}
/** Has the clan done today's quest? */
var questDoneToday = (clan, day) => clan.questDay === day;
/** The best charisma in the clan: the one who does the talking. */
function bestCharm(clan) {
	let best = null;
	for (const m of clan.members) if (!best || m.stats.charisma > best.stats.charisma) best = m;
	return {
		value: best ? best.stats.charisma : 0,
		member: best
	};
}
/** Can the clan pick this choice? If not, a kind sentence saying what would unlock it. */
function choiceOpen(clan, choice) {
	if (!choice.charm) return { open: true };
	const need = Q.charm[choice.charm];
	const { value } = bestCharm(clan);
	if (value >= need) return { open: true };
	return {
		open: false,
		say: `This needs a charming member (charisma ${need} or more). Your most charming member has ${value}. Training charisma at the Training Hall can open it.`
	};
}
/** Who gets a found item: the first member whose gear in that slot is below the found tier, and the item they get. */
function wearer(clan, kind) {
	for (const who of clan.members) {
		const item = wornTier(who, kind) < Q.itemTier ? itemAt(who.cls, kind, Q.itemTier) : void 0;
		if (item) return {
			who,
			item
		};
	}
	return null;
}
/**
* Do the quest: check it is allowed, put the prize on the clan, and mark the day as done.
* `right` is how the puzzle went (true right, false wrong or skipped), or null if the choice had no puzzle.
*/
function finishQuest(clan, day, q, choiceIndex, right) {
	const choice = q.choices[choiceIndex];
	if (!choice) return {
		ok: false,
		say: "That choice is not in this story."
	};
	if (questDoneToday(clan, day)) return {
		ok: false,
		say: "Your clan has already done its quest today. Come back tomorrow for a new one."
	};
	const open = choiceOpen(clan, choice);
	if (!open.open) return {
		ok: false,
		say: open.say
	};
	const outcome = choice.puzzle && !right ? choice.lose ?? choice.win : choice.win;
	const prize = {
		gold: outcome.gold ? Q.reward.gold[outcome.gold] : 0,
		followers: outcome.followers ? Q.reward.followers[outcome.followers] : 0,
		points: outcome.points ? Q.reward.points[outcome.points] : 0
	};
	let text = outcome.text;
	if (outcome.item) {
		const found = wearer(clan, outcome.item);
		if (found) {
			wear(found.who, found.item);
			prize.item = {
				name: found.item.name,
				member: found.who.name
			};
		} else {
			prize.gold += Math.ceil(TIER_PRICES[outcome.item][Q.itemTier - 1] / 2);
			text += " Nobody in the clan could use it just now, so you sold it for a fair price.";
		}
	}
	clan.gold += prize.gold;
	clan.followers += prize.followers;
	for (const m of clan.members) m.points += prize.points;
	clan.questDay = day;
	return {
		ok: true,
		text,
		right: choice.puzzle ? !!right : null,
		prize
	};
}
CONFIG.village.order;
/** The week a New Zealand day is in. Weeks start on Monday (day 0, 1 Jan 1970, was a Thursday). */
var weekOf = (nzDay) => Math.floor((nzDay + 3) / 7);
//#endregion
//#region shared/clans/raids.ts
/**
* Village Raids on classmates (docs/CLANS-PVP-PLAN.md), as plain rules the server and the screens share.
*
* A raid is a siege (your army and Forge against their army and Walls, their Tower shooting first, one maths question)
* and then a hero fight: your four heroes against a computer-played copy of theirs, with a Battle Cry every round.
* Nobody loses anything: neither clan's heroes, gold, troops or buildings change. The rewards (gold and Banners) are made
* by the game, for the raiders whatever happens and for the raided village when it holds.
*
* Nothing here knows a pupil's name or id: a clan is its clan name and a hidden public id, and the defenders are shown by
* race and class only.
*/
var R$2 = CONFIG.classRaids;
/** How strong a clan is, to suggest rivals: heroes' levels, building levels and army. */
var powerOf = (heroLevels, buildingLevels, armyMight) => heroLevels * R$2.power.heroLevel + buildingLevels * R$2.power.buildingLevel + Math.floor(armyMight / R$2.power.mightPer);
var clanPower = (clan) => {
	const e = empireOf(clan);
	return powerOf(clan.members.reduce((t, m) => t + m.level, 0), levelTotal(e), might(e.troops));
};
var lightOf = (mine, theirs) => theirs >= mine * R$2.light.tough ? "tough" : theirs <= mine * R$2.light.easy ? "easy" : "close";
var LIGHT_NAMES = {
	easy: "Should win",
	close: "Close",
	tough: "Tough"
};
/** Banners this week (a save from an earlier week counts as none). */
var bannersThisWeek = (b, week) => b && b.week === week ? b.count : 0;
var sketchPower = (s) => {
	const levels = Object.values(s.levels ?? {}).reduce((t, n) => t + (Number(n) || 0), 0);
	const troops = {
		footman: 0,
		axeman: 0,
		knight: 0,
		...s.troops ?? {}
	};
	return powerOf(s.heroLevels, levels, might(troops));
};
/**
* Every clan that can be raided at school: the closest few in power first (not raided today, from my class when it has
* enough), then the rest by name (the screen shows my class first, then the rest of the school with a search).
*/
function rivalList(clan, raidedToday, sketches) {
	const mine = Math.max(1, clanPower(clan));
	const all = sketches.filter((s) => s.canRaid !== false).map((s) => ({
		s,
		power: sketchPower(s),
		raided: raidedToday.includes(s.id),
		same: s.sameClass !== false
	}));
	const close = all.filter((x) => !x.raided).sort((a, b) => Number(b.same) - Number(a.same) || Math.abs(a.power - mine) - Math.abs(b.power - mine) || a.s.name.localeCompare(b.s.name)).slice(0, R$2.suggested);
	const rest = all.filter((x) => !close.includes(x)).sort((a, b) => a.s.name.localeCompare(b.s.name));
	return [...close.map((x) => ({
		x,
		suggested: true
	})), ...rest.map((x) => ({
		x,
		suggested: false
	}))].map(({ x, suggested }) => ({
		id: x.s.id,
		name: x.s.name,
		sameClass: x.same,
		className: x.same ? null : x.s.className ?? null,
		light: lightOf(mine, x.power),
		suggested,
		raided: x.raided,
		starred: x.s.starred === true
	}));
}
/** This week's Banners board for the whole school: the top clans with a Banner, and your own clan even with none. Most first. */
function bannerBoard(clan, week, sketches) {
	return [{
		name: clan.name,
		banners: bannersThisWeek(empireOf(clan).banners, week),
		me: true
	}, ...sketches.map((s) => ({
		name: s.name,
		banners: bannersThisWeek(s.banners, week),
		me: false
	}))].filter((r) => r.me || r.banners > 0).sort((a, b) => b.banners - a.banners || Number(b.me) - Number(a.me) || a.name.localeCompare(b.name)).map((r, i) => ({
		...r,
		place: i + 1
	})).filter((r) => r.place <= 10 || r.me);
}
/** Raids left today. */
var raidsLeft = (e) => Math.max(0, R$2.perDay - e.raidsToday);
/** The raided clan's empire in the new shape (an old save is converted in a scratch copy; nothing is saved from it). */
function targetEmpire(t) {
	if (t.empire.version === 2) return t.empire;
	const scratch = {
		name: t.name,
		members: [],
		gold: t.gold,
		followers: 0,
		village: {
			trainingHall: 0,
			smithy: 0,
			church: 0
		},
		empire: t.empire
	};
	return (needsUpgrade(scratch) ? upgradeSave(scratch, t.village) : scratch).empire;
}
/** A defender as the raid keeps it: everything the fight needs, with the name swapped for its race and class. */
var defenderCopy = (m) => ({
	...structuredClone(m),
	name: `${m.race} ${m.cls}`,
	look: lookOf(m),
	knockedOut: false,
	hp: m.maxHp,
	sp: m.maxSp
});
/** The siege: your army and Forge against their army and Walls, then their Tower. The same seed gives the same siege. */
function raidSiege(attacker, defender, right, seed) {
	const S = R$2.siege;
	const dice = { rng: Math.imul(seed | 0, 739982445) ^ 1374496523 };
	const a = might(attacker.troops) * (1 + attacker.levels.forge * S.forgePer) + S.base;
	const d = might(defender.troops) * (1 + defender.levels.walls * S.wallsPer) + S.base;
	const luck = (90 + roll(dice, 21)) / 100;
	const breach = Math.min(S.most * S.rightBoost, S.most * a / (a + d) * (right ? S.rightBoost : 1) * luck);
	return {
		breach: Math.round(breach * 100) / 100,
		tower: Math.round(defender.levels.tower * S.towerPerLevel * 100) / 100
	};
}
function defenderFighter(m, index, breach) {
	return {
		side: "enemy",
		index,
		name: m.name,
		level: m.level,
		hp: Math.max(1, Math.round(m.maxHp * (1 - breach))),
		maxHp: m.maxHp,
		sp: m.maxSp,
		maxSp: m.maxSp,
		stats: fightStats(m),
		spells: m.spells,
		mods: [],
		tied: 0,
		guarding: false,
		difficulty: 0
	};
}
/** Start a raid's hero fight. Your heroes come fresh (a raid never hurts them), less what the Tower did. */
function newRaidFight(members, setup, seed) {
	const fresh = members.map((m) => ({
		...m,
		knockedOut: false,
		hp: m.maxHp,
		sp: m.maxSp
	}));
	const state = newFight(fresh, 0, seed, false);
	for (const f of state.clan) f.hp = Math.max(1, Math.round(f.maxHp * (1 - setup.tower)));
	state.enemies = setup.defenders.map((m, i) => defenderFighter(m, i, setup.breach));
	state.raid = { defenders: setup.defenders.map((m) => ({
		race: m.race,
		cls: m.cls,
		look: m.look
	})) };
	return state;
}
/** Extra gold the Strongroom adds to a raid won or held. */
var strongroomGold = (e) => e.levels.strongroom * R$2.strongroomGold;
/** What the raiders get: a win pays more against a Tough rival (and the Strongroom adds to it); anything else still pays a little. */
function raidReward(result, light, e) {
	if (result !== "won") return { ...R$2.reward.lost };
	const r = light === "tough" ? R$2.reward.wonTough : R$2.reward.won;
	return {
		gold: r.gold + strongroomGold(e),
		banners: r.banners
	};
}
/** Add Banners for the week `week` (a new week starts from 0). */
var addBanners = (b, week, n) => ({
	week,
	count: bannersThisWeek(b, week) + n
});
/** The village news line: clan names only. */
var raidNews = (raiders, raided, won) => won ? `The ${raiders} clan raided the ${raided} clan and won!` : `The ${raided} clan held off a raid by the ${raiders} clan!`;
Math.max(CONFIG.maxRounds, CONFIG.monster.rounds);
/** Is it monster week (the clock is on, the season is set and it is day `monsterFrom` or later)? */
var monsterWeek = (clock) => !!clock && clock.clockOn && clock.number > 0 && clock.day >= CONFIG.season.monsterFrom;
/** Are monster supplies on sale (the clock is on and it is day `warnFrom` or later)? */
var suppliesOnSale = (clock) => !!clock && clock.clockOn && clock.number > 0 && clock.day >= CONFIG.season.warnFrom;
/** The fight an open fight starts from: a mine fight, a monster try's clan fight, or a Village Raid's hero fight. */
function fightOf(members, open) {
	if (open.raid) return newRaidFight(members, open.raid, open.seed);
	return open.monster ? newMonsterFight(members, open.monster.setup, open.seed) : newFight(members, open.depth, open.seed, open.boss);
}
/** The seed for a monster try: from the clan's seed, the season and the try number. */
var monsterSeed = (baseSeed, season, tryNo) => Math.imul(baseSeed | 0, 1013904242) ^ Math.imul(season * 64 + tryNo + 1, 461845907);
//#endregion
//#region src/games/clans/abilities.ts
/** The fight menu's choices. */
var ACTION_HELP = {
	attack: "Hit one enemy with your weapon. Quick enemies may dodge.",
	spell: "Use skill points (SP) to cast one of your spells.",
	guard: "Take half damage from every hit this round.",
	run: "The whole clan tries to escape. Harder against quick enemies.",
	/** Monster fights only. */
	potion: (percent) => `Heal a friend by ${percent}% of their health. Uses one potion.`,
	plan: "Everyone does what the plan says. Change anyone first if you like.",
	keep: "Leave this member on the plan."
};
/** The smallest and biggest amount a damage or healing spell can do for this caster. */
function spellRange(spell, caster) {
	const lvl = Math.min(caster.level, 10);
	if (spell.kind === "heal") {
		const base = spell.value + Math.floor(lvl / 2);
		return [Math.floor(base * 50 / 100), Math.floor(base * 99 / 100)];
	}
	const base = spell.value + Math.floor((lvl + caster.wisdom) / 3);
	return [Math.max(1, Math.floor(base * 50 / 100)), Math.max(1, Math.floor(base * 109 / 100))];
}
var UP = {
	strength: "hits harder",
	agility: "quicker and harder to hit",
	dexterity: "aims better"
};
var DOWN = {
	strength: "hits softer",
	agility: "slower and easier to hit",
	dexterity: "misses more"
};
/** One line on what a spell does, with this caster's numbers. */
function spellHelp(spell, caster) {
	const [lo, hi] = spellRange(spell, caster);
	const amount = lo === hi ? `${lo}` : `${lo} to ${hi}`;
	switch (spell.kind) {
		case "damage": return spell.all ? `Hurts every enemy for ${amount} each. Never misses.` : `Hurts one enemy for ${amount}. Never misses.`;
		case "heal": return `Heals one clan member for ${amount} HP.`;
		case "tie": return "Ties up one enemy so they lose their next turn. They might wriggle free.";
		case "summon": return "Calls a helper to fight for you (coming later).";
		default: {
			const mod = spell.mod;
			if (!mod) return "";
			const sign = mod.amount > 0 ? "+" : "";
			if (spell.friendly) return `A clan member ${UP[mod.stat] ?? `gets better ${mod.stat}`} for ${mod.rounds} rounds (${sign}${mod.amount} ${mod.stat}).`;
			return `One enemy ${DOWN[mod.stat] ?? `gets worse ${mod.stat}`} for ${mod.rounds} rounds (${sign}${mod.amount} ${mod.stat}). They might shrug it off.`;
		}
	}
}
//#endregion
//#region src/games/clans/Bars.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* A bar with the numbers written on it (never colour alone). With `ghost`, a pale copy of the bar drains a moment after
* the real one, so the chunk just lost shows before it goes (fights, docs/CLANS-FIGHT-FEEL.md stage 3).
*/
function Bar({ label, value, max, kind, ghost = false }) {
	const pct = max > 0 ? Math.max(0, Math.min(100, value / max * 100)) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cq-bar cq-bar--${kind}`,
		title: kind === "hp" ? "HP: how many hits you can take before being knocked out." : "SP: skill points, the fuel for spells.",
		role: "img",
		"aria-label": `${label} ${Math.max(0, value)} of ${max}`,
		children: [
			ghost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cq-bar__ghost",
				style: { width: `${pct}%` }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cq-bar__fill",
				style: { width: `${pct}%` }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "cq-bar__text",
				children: [
					label,
					" ",
					Math.max(0, value),
					"/",
					max
				]
			})
		]
	});
}
//#endregion
//#region src/games/clans/tileMap.ts
var MONSTER_TILES = {
	"Scruffy Dog": [31, 7],
	"Giant Rat": [29, 7],
	"Hedge Witch": [26, 9],
	"Rock Pal": [24, 7],
	Goblin: [25, 2],
	"Grumpy Orc": [29, 2],
	"Moon Wolf": [27, 7],
	"Marsh Snake": [28, 8],
	"Giant Spider": [28, 5],
	Hobgoblin: [26, 2],
	Skeleton: [26, 0],
	"Lizard Warrior": [29, 8],
	"Cave Minotaur": [28, 2],
	"Green Slime": [27, 8],
	"Dusk Mage": [26, 4],
	Wyvern: [26, 8],
	Gargoyle: [31, 3],
	"Baby Dragon": [31, 8],
	"Swamp Ogre": [24, 3],
	"Large Spider": [27, 5],
	Satyr: [27, 2],
	"Horse Archer": [28, 7],
	"Stone Golem": [30, 6],
	Cyclops: [31, 6],
	Giant: [24, 8],
	"Ruin Sorcerer": [27, 4],
	"Bandaged Mummy": [29, 6],
	"Fire Spirit": [26, 6],
	"Young Dragon": [29, 8],
	"Rock Beast": [30, 8],
	"Emerald Wizard": [28, 4],
	"Storm Wizard": [30, 4],
	"Storm Knight": [28, 0],
	"Ember Hound": [31, 7],
	"Baron Moonbat": [26, 8],
	"Stone Warden": [30, 6],
	"Ember Lord": [29, 0],
	"Emerald Dragon": [28, 8]
};
var DEFAULT_MONSTER_TILE = [25, 2];
/** One person-shaped picture per class, coloured by race. */
var CLASS_TILES = {
	Barbarian: [30, 0],
	Warrior: [25, 0],
	"Martial Artist": [28, 1],
	Knight: [28, 0],
	Assassin: [24, 0],
	Healer: [24, 4],
	Sorcerer: [27, 4],
	Necromancer: [29, 1],
	Wizard: [28, 4],
	Pirate: [25, 1],
	Samurai: [31, 2]
};
var DEFAULT_CLASS_TILE = [25, 0];
/** One picture per shop item (by name), from the same sheet. Anything missing gets its kind's default. */
var ITEM_TILES = {
	Shortsword: [32, 6],
	Broadsword: [32, 7],
	"Moon Blade": [33, 8],
	"Falcon's Sword": [34, 8],
	"Sky Sword": [36, 9],
	Dagger: [34, 6],
	Axe: [39, 7],
	"Battle Axe": [42, 8],
	"Great Axe": [41, 7],
	"Thunder Axe": [40, 8],
	Mace: [37, 7],
	"Silver Mace": [37, 8],
	"Morning Star": [38, 8],
	"Knobbly Club": [32, 2],
	Staff: [32, 4],
	"Wizard's Staff": [33, 4],
	Wand: [34, 3],
	Scythe: [44, 5],
	Boomerang: [37, 6],
	Rags: [37, 1],
	"Cloth Robe": [38, 1],
	"Cloth Tunic": [32, 1],
	"Leather Armor": [33, 1],
	"Wooden Armor": [34, 1],
	"Chainmail Armor": [35, 1],
	"Platemail Armor": [36, 1],
	"Kai Tunic": [47, 7],
	"Hero's Armor": [36, 0],
	"Wooden Shield": [37, 2],
	"Iron Shield": [38, 2],
	"Platinum Shield": [39, 2],
	"Crystal Shield": [40, 2],
	"Lion's Shield": [39, 3],
	"Hero's Shield": [38, 3]
};
var KIND_TILES = {
	weapon: [32, 6],
	armor: [32, 1],
	shield: [37, 2]
};
/** Heading pictures for the places. */
var PLACE_TILES = {
	market: [43, 4],
	training: [32, 8],
	church: [44, 11],
	mines: [38, 5]
};
//#endregion
//#region src/games/clans/tiles.png
var tiles_default = new URL("tiles-CkKbGBxY.png", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/banner.webp?url
var banner_default = new URL("banner-B-eZxRbv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/bears.webp?url
var bears_default = new URL("bears-78daiDg5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/boars.webp?url
var boars_default = new URL("boars-Cjxib2h2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/bulls.webp?url
var bulls_default = new URL("bulls-oAv7vfDn.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/butterflies.webp?url
var butterflies_default = new URL("butterflies-C800_1hx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/dragons.webp?url
var dragons_default = new URL("dragons-Cl-rRUTx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/fairies.webp?url
var fairies_default = new URL("fairies-B3OZ3mcn.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/falcons.webp?url
var falcons_default = new URL("falcons-CfMu2FS5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/foxes.webp?url
var foxes_default = new URL("foxes-CLwKuFrF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/goblins.webp?url
var goblins_default = new URL("goblins-DS6bn0G5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/gorillas.webp?url
var gorillas_default = new URL("gorillas-pgwvDQrA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/hammers.webp?url
var hammers_default = new URL("hammers-DRye2KO4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/hearts.webp?url
var hearts_default = new URL("hearts-DvcmLlfE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/kittens.webp?url
var kittens_default = new URL("kittens-UHGeKyY7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/kiwis.webp?url
var kiwis_default = new URL("kiwis-DgddjRW5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/krakens.webp?url
var krakens_default = new URL("krakens-CwbuE-7R.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/lanterns.webp?url
var lanterns_default = new URL("lanterns-B5SZjuoV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/lilies.webp?url
var lilies_default = new URL("lilies-CfAUgdPn.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/mermaids.webp?url
var mermaids_default = new URL("mermaids-B6ZHpLmI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/ogres.webp?url
var ogres_default = new URL("ogres-zmzgy30y.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/owls.webp?url
var owls_default = new URL("owls-BOxXmIjO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/peacocks.webp?url
var peacocks_default = new URL("peacocks-zNThFqaJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/pennants.webp?url
var pennants_default = new URL("pennants-CA9h72SA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/phoenixes.webp?url
var phoenixes_default = new URL("phoenixes-DwYKWIhg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/rangers.webp?url
var rangers_default = new URL("rangers-B1AtaT9u.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/rhinos.webp?url
var rhinos_default = new URL("rhinos-BCKusZSh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/roses.webp?url
var roses_default = new URL("roses-B6gGWr2_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/sharks.webp?url
var sharks_default = new URL("sharks-Di3U4B4C.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/shields.webp?url
var shields_default = new URL("shields-BIFRfTGR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/skulls.webp?url
var skulls_default = new URL("skulls-DclZG02s.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/stars.webp?url
var stars_default = new URL("stars-KMjQ8D8T.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/swans.webp?url
var swans_default = new URL("swans-Xt0YTY4J.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/trolls.webp?url
var trolls_default = new URL("trolls-DLXvWqyl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/unicorns.webp?url
var unicorns_default = new URL("unicorns-Ch88_WFE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/vikings.webp?url
var vikings_default = new URL("vikings-B_nV4CqZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/wolves.webp?url
var wolves_default = new URL("wolves-oKyBr8Oa.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/barracks-1.webp?url
var barracks_1_default = new URL("barracks-1-C43AGa_f.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/barracks-2.webp?url
var barracks_2_default = new URL("barracks-2-BOTcEGoa.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/barracks-3.webp?url
var barracks_3_default = new URL("barracks-3-DrdgrMio.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/barracks-4.webp?url
var barracks_4_default = new URL("barracks-4-hAruSUxn.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/barracks-5.webp?url
var barracks_5_default = new URL("barracks-5-h3zsXamy.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/barracks-big.webp?url
var barracks_big_default = new URL("barracks-big-CWvR4QUC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/barracks-medium.webp?url
var barracks_medium_default = new URL("barracks-medium-BzKba_YJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/barracks-small.webp?url
var barracks_small_default = new URL("barracks-small-7UTnHh0M.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/barracks.webp?url
var barracks_default$1 = new URL("barracks-5ebw2wN2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/church-1.webp?url
var church_1_default = new URL("church-1-DWgXe9s8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/church-2.webp?url
var church_2_default = new URL("church-2-BuavRRRh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/church-3.webp?url
var church_3_default = new URL("church-3-Ca2egUNg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/church-big.webp?url
var church_big_default = new URL("church-big-CYt90CkG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/church-medium.webp?url
var church_medium_default = new URL("church-medium-4SXJwzpz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/church-small.webp?url
var church_small_default = new URL("church-small-LR_2X1h4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/developershall.webp?url
var developershall_default = new URL("developershall-9OXimT0s.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/forge-1.webp?url
var forge_1_default = new URL("forge-1-CYElDPam.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/forge-2.webp?url
var forge_2_default = new URL("forge-2-ByLFqbzO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/forge-3.webp?url
var forge_3_default = new URL("forge-3-D96TO7S2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/forge-4.webp?url
var forge_4_default = new URL("forge-4-GY6C2Ahh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/forge-5.webp?url
var forge_5_default = new URL("forge-5-BJM5cBZq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/forge-big.webp?url
var forge_big_default = new URL("forge-big--sd-nMGa.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/forge-medium.webp?url
var forge_medium_default = new URL("forge-medium-RRh6VaRh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/forge-small.webp?url
var forge_small_default = new URL("forge-small-DEDoq2j2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/gymnasium.webp?url
var gymnasium_default = new URL("gymnasium-CqWHfjgl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/smithy-1.webp?url
var smithy_1_default = new URL("smithy-1-DSd2UIgJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/smithy-2.webp?url
var smithy_2_default = new URL("smithy-2-CBJaBqHT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/smithy-3.webp?url
var smithy_3_default = new URL("smithy-3-_flJBxbz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/smithy-4.webp?url
var smithy_4_default = new URL("smithy-4-CmukkWhx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/smithy-5.webp?url
var smithy_5_default = new URL("smithy-5-D5Y7N9cV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/smithy-6.webp?url
var smithy_6_default = new URL("smithy-6-B0eRm7uh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/smithy-big.webp?url
var smithy_big_default = new URL("smithy-big--b4sDUxD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/smithy-medium.webp?url
var smithy_medium_default = new URL("smithy-medium-ckVm48j_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/smithy-small.webp?url
var smithy_small_default = new URL("smithy-small-xkUgLcsb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/stables.webp?url
var stables_default = new URL("stables-BPGqB0Zf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/steelmill.webp?url
var steelmill_default = new URL("steelmill-DzUyi4wx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/strongroom-1.webp?url
var strongroom_1_default = new URL("strongroom-1-CBNyfMTM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/strongroom-2.webp?url
var strongroom_2_default = new URL("strongroom-2-Dqb1Ss4U.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/strongroom-3.webp?url
var strongroom_3_default = new URL("strongroom-3-BvTBbEYR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/strongroom-4.webp?url
var strongroom_4_default = new URL("strongroom-4-BZsXmHTA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/strongroom-5.webp?url
var strongroom_5_default = new URL("strongroom-5-B7vfCvUS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/strongroom-big.webp?url
var strongroom_big_default = new URL("strongroom-big-ChD0oKMu.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/strongroom-medium.webp?url
var strongroom_medium_default = new URL("strongroom-medium-ryAm7n2_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/strongroom-small.webp?url
var strongroom_small_default = new URL("strongroom-small-DaMgDRV7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/tower-1.webp?url
var tower_1_default = new URL("tower-1-CSqSeLmg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/tower-2.webp?url
var tower_2_default = new URL("tower-2-BtVvepnS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/tower-3.webp?url
var tower_3_default = new URL("tower-3-BGnrbtYW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/tower-4.webp?url
var tower_4_default = new URL("tower-4-CtoXfRgG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/tower-5.webp?url
var tower_5_default = new URL("tower-5-CDxkmLES.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/tower-big.webp?url
var tower_big_default = new URL("tower-big-C127VPZg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/tower-medium.webp?url
var tower_medium_default = new URL("tower-medium-Ciz54IkT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/tower-small.webp?url
var tower_small_default = new URL("tower-small-Bp2GszAq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/tower.webp?url
var tower_default = new URL("tower-B2Jmc991.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/traininghall-1.webp?url
var traininghall_1_default = new URL("traininghall-1-CJDU32kV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/traininghall-2.webp?url
var traininghall_2_default = new URL("traininghall-2-DhYbDhob.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/traininghall-3.webp?url
var traininghall_3_default = new URL("traininghall-3-DCd1igI8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/traininghall-4.webp?url
var traininghall_4_default = new URL("traininghall-4-CRMm4KLb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/traininghall-5.webp?url
var traininghall_5_default = new URL("traininghall-5-OzAVBArO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/traininghall-big.webp?url
var traininghall_big_default = new URL("traininghall-big-jtlQ22nq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/traininghall-medium.webp?url
var traininghall_medium_default = new URL("traininghall-medium-Cu4L3GuJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/traininghall-small.webp?url
var traininghall_small_default = new URL("traininghall-small-CVooscpq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/walls-big.webp?url
var walls_big_default = new URL("walls-big-C0_gQin0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/walls-medium.webp?url
var walls_medium_default = new URL("walls-medium-Cuad9CnE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/walls-small.webp?url
var walls_small_default = new URL("walls-small-DtYsODs4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/buildings/walls.webp?url
var walls_default = new URL("walls-B3rHy_sG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/duel/move-charge-800.webp?url
var move_charge_800_default = new URL("move-charge-800-BGnDBMwb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/duel/move-charge.webp?url
var move_charge_default = new URL("move-charge-BCBBRWk5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/duel/move-shield-800.webp?url
var move_shield_800_default = new URL("move-shield-800-BWktJJ92.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/duel/move-shield.webp?url
var move_shield_default = new URL("move-shield-BrUXPjyj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/duel/move-volley-800.webp?url
var move_volley_800_default = new URL("move-volley-800-sjnVYzW1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/duel/move-volley.webp?url
var move_volley_default = new URL("move-volley-DgEVc3wK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/fx/fire.webp?url
var fire_default = new URL("fire-DuedsjA2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/fx/heal.webp?url
var heal_default = new URL("heal-BzMyO9AY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/fx/impact.webp?url
var impact_default = new URL("impact-CaEjxcSC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/fx/lightning.webp?url
var lightning_default = new URL("lightning-BlIS4wmJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/fx/magic.webp?url
var magic_default = new URL("magic-Dd480WXK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/fx/victory.webp?url
var victory_default$1 = new URL("victory-D0iviylM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/admiral-s-coat.webp?url
var admiral_s_coat_default = new URL("admiral-s-coat-BkSWYkAx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/anchor-buckler.webp?url
var anchor_buckler_default = new URL("anchor-buckler-Bi-AEbQb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/apprentice-robe.webp?url
var apprentice_robe_default = new URL("apprentice-robe-C_oObhsF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/apprentice-wand.webp?url
var apprentice_wand_default = new URL("apprentice-wand-RLoqLLIz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/ash-staff.webp?url
var ash_staff_default = new URL("ash-staff-VKGrGF0n.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/bamboo-armour.webp?url
var bamboo_armour_default = new URL("bamboo-armour-vRDhzMtV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/banner-shield.webp?url
var banner_shield_default = new URL("banner-shield-DKp_DPmh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/battle-axe.webp?url
var battle_axe_default = new URL("battle-axe-BXicQWYH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/bear-axe.webp?url
var bear_axe_default = new URL("bear-axe-DjpQwej5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/black-belt-gi.webp?url
var black_belt_gi_default = new URL("black-belt-gi-B9Hpqo2E.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/blaze-staff.webp?url
var blaze_staff_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/clans/art/items/blue-robe.webp?url
var blue_robe_default = new URL("blue-robe-DmJ5fHlg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/bo-staff.webp?url
var bo_staff_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/clans/art/items/boarding-axe.webp?url
var boarding_axe_default = new URL("boarding-axe-CzEfnccH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/bone-armour.webp?url
var bone_armour_default = new URL("bone-armour-65_1oEnD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/bone-shield.webp?url
var bone_shield_default = new URL("bone-shield-RrrN8__q.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/bone-wand.webp?url
var bone_wand_default = new URL("bone-wand-PqExhfMU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/book-of-fire.webp?url
var book_of_fire_default = new URL("book-of-fire-DtX_eNvp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/book-of-herbs.webp?url
var book_of_herbs_default = new URL("book-of-herbs-BpuQ33Q2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/book-of-stars.webp?url
var book_of_stars_default = new URL("book-of-stars-CHt_ShzB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/boomerang.webp?url
var boomerang_default = new URL("boomerang-DXMwKTtN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/brass-buckler.webp?url
var brass_buckler_default = new URL("brass-buckler-DIbIMWtm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/broadsword.webp?url
var broadsword_default = new URL("broadsword-ZvIfcAJR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/candle-lantern.webp?url
var candle_lantern_default = new URL("candle-lantern-D0r7AVx2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/captain-s-buckler.webp?url
var captain_s_buckler_default = new URL("captain-s-buckler-CXBbx8Nl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/captain-s-vest.webp?url
var captain_s_vest_default = new URL("captain-s-vest-hLZZ1cfL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/chainmail-armour.webp?url
var chainmail_armour_default = new URL("chainmail-armour-DEwdiPnh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/champion-s-plate.webp?url
var champion_s_plate_default = new URL("champion-s-plate-DjoqglvO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/champion-s-shield.webp?url
var champion_s_shield_default = new URL("champion-s-shield-8KFlmvew.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/champion-s-sword.webp?url
var champion_s_sword_default = new URL("champion-s-sword-Cv7uxl_Y.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/cloth-bracers.webp?url
var cloth_bracers_default = new URL("cloth-bracers-B73uoLJO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/cloth-robe.webp?url
var cloth_robe_default = new URL("cloth-robe-Cndz74Ba.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/cloth-tunic.webp?url
var cloth_tunic_default = new URL("cloth-tunic-Cyo5ASSn.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/coral-cutlass.webp?url
var coral_cutlass_default = new URL("coral-cutlass-VMf9MMqZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/crane-armour.webp?url
var crane_armour_default = new URL("crane-armour-CgsXm1pT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/crane-blade.webp?url
var crane_blade_default = new URL("crane-blade-CxwmKHhb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/crane-fan.webp?url
var crane_fan_default = new URL("crane-fan-CSyjsbkC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/crystal-orb.webp?url
var crystal_orb_default = new URL("crystal-orb-lZd15hVT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/crystal-sceptre.webp?url
var crystal_sceptre_default = new URL("crystal-sceptre-F3SwMyxv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/crystal-shield.webp?url
var crystal_shield_default = new URL("crystal-shield-CnmSqyMc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/crystal-wand.webp?url
var crystal_wand_default = new URL("crystal-wand-BkrbEVYg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/curved-sword.webp?url
var curved_sword_default = new URL("curved-sword-Bmc9NDqS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/cutlass.webp?url
var cutlass_default = new URL("cutlass-DWJPoQq3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/dagger.webp?url
var dagger_default = new URL("dagger-DVXiycFb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/dark-robe.webp?url
var dark_robe_default = new URL("dark-robe-CxyhfTEm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/dawn-blade.webp?url
var dawn_blade_default = new URL("dawn-blade-g4YYmyjC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/dawn-robe.webp?url
var dawn_robe_default = new URL("dawn-robe-P7_jTMCz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/dragon-bracers.webp?url
var dragon_bracers_default = new URL("dragon-bracers-C9nbSDco.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/dragon-fist-wraps.webp?url
var dragon_fist_wraps_default = new URL("dragon-fist-wraps-BDG9nz_m.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/ember-robe.webp?url
var ember_robe_default = new URL("ember-robe-VvRywKPk.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/ember-rod.webp?url
var ember_rod_default = new URL("ember-rod-Cdw_BtBr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/ember-stone.webp?url
var ember_stone_default = new URL("ember-stone-DCcaJdeJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/falcon-s-sword.webp?url
var falcon_s_sword_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/clans/art/items/firestorm-robe.webp?url
var firestorm_robe_default = new URL("firestorm-robe-BVzRh1rs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/flame-orb.webp?url
var flame_orb_default = new URL("flame-orb-DWzSo77U.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/flame-robe.webp?url
var flame_robe_default = new URL("flame-robe-DSjdVFbp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/flame-staff.webp?url
var flame_staff_default = new URL("flame-staff-NwfIsRnq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/fur-wrap.webp?url
var fur_wrap_default = new URL("fur-wrap-WZW5MkK9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/ghost-lantern.webp?url
var ghost_lantern_default = new URL("ghost-lantern-lOaVEaUU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/ghost-staff.webp?url
var ghost_staff_default = new URL("ghost-staff-CayuNiCj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/ghostly-robe.webp?url
var ghostly_robe_default = new URL("ghostly-robe-GY7JKXjp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/golden-sun-charm.webp?url
var golden_sun_charm_default = new URL("golden-sun-charm-B9S8kP3O.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/great-axe.webp?url
var great_axe_default = new URL("great-axe-TUVcwyfe.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/grey-hood.webp?url
var grey_hood_default = new URL("grey-hood-DTtAMKKw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/grey-robe.webp?url
var grey_robe_default = new URL("grey-robe-Bjb7HpGc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/hand-axe.webp?url
var hand_axe_default = new URL("hand-axe-bdXOfGog.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/hand-wraps.webp?url
var hand_wraps_default = new URL("hand-wraps-CBGHRqvr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/healing-orb.webp?url
var healing_orb_default = new URL("healing-orb-D7yiRgpe.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/herb-pouch.webp?url
var herb_pouch_default = new URL("herb-pouch-D3FgE8th.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/hero-s-armour.webp?url
var hero_s_armour_default = new URL("hero-s-armour-DLCwoge7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/hero-s-shield.webp?url
var hero_s_shield_default = new URL("hero-s-shield-CwpLlZH8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/hide-armour.webp?url
var hide_armour_default = new URL("hide-armour-DlC3_AKC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/hide-shield.webp?url
var hide_shield_default = new URL("hide-shield-D8my8flK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/hooked-blade.webp?url
var hooked_blade_default = new URL("hooked-blade-oq7zJyOv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/hooked-gloves.webp?url
var hooked_gloves_default = new URL("hooked-gloves-coV3lN-6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/inferno-staff.webp?url
var inferno_staff_default = new URL("inferno-staff-_db2ya4_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/iron-bracers.webp?url
var iron_bracers_default = new URL("iron-bracers-CxY0il48.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/iron-fan.webp?url
var iron_fan_default = new URL("iron-fan-Cjw54hnC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/iron-fists.webp?url
var iron_fists_default = new URL("iron-fists-CatbBY54.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/iron-shield.webp?url
var iron_shield_default = new URL("iron-shield-B-VrLlWT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/iron-sword.webp?url
var iron_sword_default = new URL("iron-sword-CbX4KpSN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/jade-bracers.webp?url
var jade_bracers_default = new URL("jade-bracers-DBbdgSfM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/jade-staff.webp?url
var jade_staff_default = new URL("jade-staff-C5YanY0E.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/kai-tunic.webp?url
var kai_tunic_default = new URL("kai-tunic-CiqQlu3E.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/kite-shield.webp?url
var kite_shield_default = new URL("kite-shield-BwuHpAbO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/knight-s-mace.webp?url
var knight_s_mace_default = new URL("knight-s-mace-Du-Alc60.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/knight-s-plate.webp?url
var knight_s_plate_default = new URL("knight-s-plate-rW9XMBLE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/knobbly-club.webp?url
var knobbly_club_default = new URL("knobbly-club-BoBCEOWG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/lacquered-armour.webp?url
var lacquered_armour_default = new URL("lacquered-armour-FhOkW6H3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/lance.webp?url
var lance_default = new URL("lance-HK_on--p.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/leather-armour.webp?url
var leather_armour_default = new URL("leather-armour-4Fz0F6E4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/leather-bracers.webp?url
var leather_bracers_default = new URL("leather-bracers-oWicXj17.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/leather-gloves.webp?url
var leather_gloves_default = new URL("leather-gloves-D18t1DhD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/leather-longcoat.webp?url
var leather_longcoat_default = new URL("leather-longcoat-BCAYMDAB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/leather-vest.webp?url
var leather_vest_default = new URL("leather-vest-BVyS679i.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/light-staff.webp?url
var light_staff_default = new URL("light-staff-ZReTtUEm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/linen-robe.webp?url
var linen_robe_default = new URL("linen-robe-By5ndmyS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/lion-s-shield.webp?url
var lion_s_shield_default = new URL("lion-s-shield-CQtgY63f.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/long-sword.webp?url
var long_sword_default = new URL("long-sword-q1AMQhOp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/lucky-charm.webp?url
var lucky_charm_default = new URL("lucky-charm-ZY_9iPDV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/mace.webp?url
var mace_default = new URL("mace-CSAouXXq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/mage-robe.webp?url
var mage_robe_default = new URL("mage-robe-DEhtE7lG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/mammoth-hide.webp?url
var mammoth_hide_default = new URL("mammoth-hide-Bk69zcBT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/mammoth-shield.webp?url
var mammoth_shield_default = new URL("mammoth-shield-COL9t62q.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/master-s-gi.webp?url
var master_s_gi_default = new URL("master-s-gi-CYEw0z6q.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/midnight-cloak.webp?url
var midnight_cloak_default = new URL("midnight-cloak-BLwc00-e.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/midnight-robe.webp?url
var midnight_robe_default = new URL("midnight-robe-Dxo9IcJN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/moon-armour.webp?url
var moon_armour_default = new URL("moon-armour-DXH88ke3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/moon-blade.webp?url
var moon_blade_default = new URL("moon-blade-BWeoYCCu.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/moon-dagger.webp?url
var moon_dagger_default = new URL("moon-dagger-CcfyTN0A.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/moon-fan.webp?url
var moon_fan_default = new URL("moon-fan-CPs8eQiP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/moon-orb.webp?url
var moon_orb_default = new URL("moon-orb-DCPu0HGf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/moonbone-staff.webp?url
var moonbone_staff_default = new URL("moonbone-staff-LfONX5iB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/moonlit-robe.webp?url
var moonlit_robe_default = new URL("moonlit-robe-BPVuzq0a.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/moonstone-wand.webp?url
var moonstone_wand_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/clans/art/items/moonstone.webp?url
var moonstone_default = new URL("moonstone-BQ3ZyZgl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/morning-star.webp?url
var morning_star_default = new URL("morning-star-CQPmFu1A.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/night-blade.webp?url
var night_blade_default = new URL("night-blade-CZgANxyQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/night-gloves.webp?url
var night_gloves_default = new URL("night-gloves-BN_9MlGM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/night-leathers.webp?url
var night_leathers_default = new URL("night-leathers-DbcjYKSU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/night-orb.webp?url
var night_orb_default = new URL("night-orb-DFDM29GQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/night-sceptre.webp?url
var night_sceptre_default = new URL("night-sceptre-nPMmIS4T.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/nunchaku.webp?url
var nunchaku_default = new URL("nunchaku-BitQvQys.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/oak-staff.webp?url
var oak_staff_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/clans/art/items/padded-jacket.webp?url
var padded_jacket_default = new URL("padded-jacket-DTF09dM_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/padded-robe.webp?url
var padded_robe_default = new URL("padded-robe-BDLwOve3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/paper-fan.webp?url
var paper_fan_default = new URL("paper-fan-BqvmAw6e.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/phoenix-feather.webp?url
var phoenix_feather_default = new URL("phoenix-feather-BucU04jf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/phoenix-robe.webp?url
var phoenix_robe_default = new URL("phoenix-robe-BD1tUyWi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/plated-robe.webp?url
var plated_robe_default = new URL("plated-robe-CBHoGjPg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/platemail-armour.webp?url
var platemail_armour_default = new URL("platemail-armour-ByLd90Tz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/platinum-shield.webp?url
var platinum_shield_default = new URL("platinum-shield-CR2FfeEr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/quilted-coat.webp?url
var quilted_coat_default = new URL("quilted-coat-Cvc89O8A.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/rags.webp?url
var rags_default = new URL("rags-Bir8hNJl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/raven-feather.webp?url
var raven_feather_default = new URL("raven-feather-CAjtNAyw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/raven-robe.webp?url
var raven_robe_default = new URL("raven-robe-DJKvqpGe.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/raven-staff.webp?url
var raven_staff_default = "data:image/webp;base64,UklGRqYPAABXRUJQVlA4WAoAAAAQAAAATQAAxwAAQUxQSLkLAAABDAVt2zAJf9r7IxARE0DXmOcaaUZDK28ZmYXMHoXbtk098pD2OTdfdbnatm3btm3btm3btm3bLMelL6PjfPec3fjyvvduImICfG3bdszRtu1LWrf9OI6yzagqrkrZFadjdNjuOGnbtt19XrZt20O27V9gjJ2qLSImALWrAMNmnnUEAMUAFxEA6179xvejf3jm2OkhMmBEVRWArPmSs/rnGwAyICQIqo6c97rJpJm5WWTLlTND0pMAYIYFFtnolKc+/p6MzupG3jAiPQFmPvLlH1o7Kvy/M6NbPLmkiQmGnjaBVd3MmN1Yvy3SFsz5LFmJ7u7M0fj+3CIpYfjd7KtYjDGa50Czi5GU7huZ0TwH/rEgNKGw/ubrbbrHUWdd++jHv3aQXhOdjwwVSUfQv8y48eWNzMH79oGmAw1VVQHI0VPptdD43iwi6WQUKOZ5vFKbe+d+GAgAJKw5hlYLne/PCq0MDHkzBxpvHwypMvSP5eHOm4Yj6ECwPp0HnXx6MUAlPf/HuZDOpgsXBzQx0IYyPRcaOfGcGaGSFElrlbzoRv60MaAJEXCFxtzd2XzcIGgyBM3UD+n5kcbu2+eCJkKkedXf/8dinXxtAWgaipPIouhuj88KSUGxar0bC3fvvHkoJIGAY2lM0Nl7gaagONeToHP8vKIpPMaYhpfXgxQneJqWBMlnZhYpTHE7YxrOto1UCws4gJaIV84RkaIUi3bRk6B7397QoiD4iJYGneUloEUFnEBPhMb3phcpSLFEj3si7uMWKQxS9z0tmd5TUJhis7/d06Bx4iLQgiB42i0Ruh2lUlSQgxiT6bl6DpGCREZOpqXCcespilYc3lFJhM4HZxcpCAFXMibTsBMKE511HGMadH97UUhBUKwy2WMijFcOEikIikWfi+4p0PnH5igMihluIy0FOp+bCVIUFOHMTsYkvPOABCDAHi30BGj8aA5IYRDFcu+y4sU5px1YQoqKUWe1MkHjUyVIAlBg0xb3otyeWmMw0pSAFxkL8wlrQdJAkF1oRdH446yQNATD/6JV8fwY+dzgRBBwAyPJ2EP33Dy+PgMkEVmr052M476p0MzyMT4dFGkKBn9Mo/G3Xa7tYO7G06FpQHGdOyNfXWnIEX+89w7N8nAvbwNNI2CPMvvY99CCwAqzbeikuddE50fzQJMQWeSg19966fWzh4sCI9575nKSXhO968qSSgqK7d+8cNM5N59fBSrDlzv+nJd+LzMHth8MTSBg6z8aN0e/YdZ5z9kdSx88iV4LnfXrIRQlivXf+WkXlET+J4Nnv+8qKAa/SMviTnc6xy0LLUaBg34ufwyAAIBgiJ/SCyFj9+hZ6CSNxm9ngxYgwPT79JBTzjjBA0FEMERetwUAYdgXtGyN0xgZ+eoglfwwaI3nIiNj5cc3exQ4h8KWffOrkRYLZBzb59ma93iP5pE3IOSmSx4w3micVj/1qlO56h3vfW9z+RNrM/OLawDm/pyegZF3jLiTjJEnoC4nkVXf7OnqYfOtN1y9YdQ1+pG3b02/+btHis0Lw7HEDLg0m1vvVjiqkxWzvRDyCTiYP3ze6veudfDGJdF26Pp83fxn5yArrrHtm7eabvmxbhlo/Hg2rPUzK96+GjQXleeaNvlsyo/LYKnZgc5XXxoNffQ0hEBk/dzFI5fVW5iJxuME099NxobFkKeIfPTrOr/zWISAEkafabH5WRgCou/qqx6evho2KtMzecPcdcCeTeSVuUDGzp9cfuf/39AhAyqRuwnX6+5oSEC9+c33b5+9lQx5kJaFxpsRFAs9xLcH50LAjN109ZBPra8m1Nx0ijvnyaEV+gOfecP1M7cDViu7Z3HvXgshAFvuX5cLtBpbOuB3xaz2asWoO51RuX2aKj8s+z/z2oVTt4DqI7QsNL5WUlFBvoSGsZOj0aWlxb56ggaTuxyS0GTS6cjMK09PnrIOFKvXu2eh8RAoEDQXga7l68fmRrL9s37k39bvuTffmKmJlCazPetHDhy2EERxHmMNo2cQQc4E++qj99w+Mdbe11z7lh/ecl06N925dnZ9bX1sbv+ebYYBKgtMpPXjThrPh+YFQurQ+RuvfcPycDL07s98MLL57PzMzcfHb15dm5vsmxsAFFuX3TP5pAWheYEARRPY98qZfs/y+97RMv5o9817t4/dulNsaJFRVXES3Wn9MPI8hNwgAKBsWWgqJ7pTjt2XTt/bv+vWlQgASBXRYTd20OisHivflSC5AUIEdaqcGZ9Ndc0cunfi5M2HnRBE6FdQOq2LP9NIupMcO6QQAATbloH6uqR/7cmtK/cuXwuB8HwFWHmPBV5gtD7Svrv/cCgKJim/XuMwwr949dLtsydPBkHPB6IAFniFbDxrHG9FgoSauagEgvrUhftnj57oeQGAqmDwweNfC/NvM2fQJGZ79EQS7b346MLsgP8FARBg1pmRKmlGx1wAzJdvLac6cnhRRQFIkDRgn+rSWZqOXS2I4NyaDvQiACJIluBKOkoHBh36DfMrO1+slCUdIEuKuWticma6AYTKJqk56w3Y7X6zVJsKEipf8hh0BkWnrevozYIqTx3q3pgxWGND49smNWDQ4lQDVVNDA30lHajiCIArE7PaQkkfCAxIyaIVCPa2y2CQlM4sYM9O9nQZQRVHaMpA1OS9kroxQGDQCsXtBtyh+iaZAYLWBhgbB/qmouBQMsIa7e3t7CtbOCCiUNjT1NZejKh5aJxwK23leNGvUOURrB2DfrM3U8pawYI3HFYcJmeo3caD4nDLWo+2pqeKB2GwCniTsUhcAYsaA8EVDUZjKh5MJghnVO+xglhw6ITalvGCSTLLkNzppARiQRg1pASSWQMTZFSgDsQKVUwImwoqTzTnBo/CJcPgSRSsRCzINgl6Ty5nAg8qh4A2UI4p4FHrFrCGCw0yEwY7CWdLIqhiQqOH1teWDwkmTGZYPPFSDbhQlBprqt0H4sGMoNtZLNjAo6R4g6Kmq1XHBOw1kjNcatQwoaqWFHdTsVXFhNYJrT3UHZGZkFTQuut7mgUTslUYg9HeRi40ZrW5Lt7dSkzo7ULfku1sAZPWAFzRSE8DF5aA4s8kys1cqGstxmiuFONCCgf0iY5UDRdUXe/KdHc1sWELexvTPSWZCRj8Bl9bZ0HDhd2nrcp35XU8EAL1qkCmPWcC8eCPKY5Me9nOhSWi2HNd3T4eAH2j3h7r6a7mQp116aOdPWEwKemQJlHYkOQCkYQ3U+wryzwIqvPmfG9vnw7EgzPnbRgZGbBx4Sgk3L0TQx4eAG02H8lvHAhwIYda60LTo61ciHp/bWh2sgQeBfFobXRkY6/MRW2nP9I1PWQA8eAdTvlKW2ddXNi7eqOhrdtruDB0JgcmeldbeABUpWx6ZWV1mJgQhWJuct/ZvToQC0gNd25dvbZbxQMhOtm0cfe9QwIsEpq3t3aeeXLeDOKhfqHQd/z+NTcXdbsj+VMPrvu4CB+PO/e+4mEegofqIxP9Nx7e3sBF1dGNM7fuPBzlwntgZPbixddu4aJ67+LM8UtvXuCidt/2ntWDH97EReDY5mLy7NeKPAi0XthecnzyGxEu4ue2Bxf++M1GLso3Bnu++KsP14F4GLjQ9fV//eENQR4IM3uf/v/vv3mVlYsdT//Cmsa/QsfFDp/8OfGvhkeCBUHp3l/f/n10w10ChwHrN73w4S9/NJ2E4GHvjt9++fG3+rNcHMLen3+aOGU3JB7OZs9vvzW3LkDwcET7tKYxzU3rTMhprc1tLQ2T5yFxIPBsd1t3R0vDMgkGCLONZoU2ueEoGCDSfkgjY9uEv/VDqjiBuuhOsr3+/48ZIOh/5f86O/5/AnLFQcJZ7CHp8Ut1RBzsyWntlR52vhosiocZJ0/p7Rr9Hg9RxQmKTSWnNLOr7Zt9qDxZvZfG5mmM8XcDEJUnLbGPzd00/jQAqjiBWAd9Qq9b/ISFARBWe8/rSY4+7JLBIKFuw8MvuPWEdWxqHQdQAFAAoJcFAFZQOCDGAwAA0BYAnQEqTgDIAD5tNJVIJCMiIST2apiADYlnDcgFrEE8hVnwJpNYCc9WXrVM81nfJQOntv7vkDt5ZUr6wKxRSA3c1Rc05ZDjXnUvviPYlxmZDIujHOH+SlpitaYaPspyqylw25YcJiML2h9zUHA9+OzHMqGMwCbbMCjIrcr00a5AB0e/YzL13ZXdwxs4/F55FQ+XVnfw/EdKrlKH/jbnukGbT/xXNQBrHmidkNW01Fo76ZgLdOZuCukj5quGuAAA/vV6apr664rcHp2NePzGHfS0swKaPMbPsdZfnUGeiQYK7iafVRgIu8YnQfR9TZLLRXTT68L7fZ2SeES0iSd7nPrY8bcknVXt4L39az6XefGDfZBaOQ9qlImiELapfNWYUfrPCXjuSLhyLwe8TIbzalif++8SDCr0yWZpPhbPBpO/KhHNC1CYawB6anS2/ekGB0wlbrGBYl2VuXL1k/KGZlCoC7aetAyGxZy78L+rqXqZrTa13J4EEcJkwVnnZdCKNudBQ20TzOrmF64APZ3uqprEO+nK7zBMSTxAOs5uOPT5i35hkTTjH/V+HOM7098ts6b6qJpoNsXlT5KWNH8nPQAAqp6UN7aYjz9C15cU/6jyo8WZ5EC68Vj9wOWnEy3bA7icfLJjFCJpuyEEV5Vus6MMMHlje4ZIdQVDX0Lz7w9m4dQtv8KjCn6ot4qn1TbHuRbSkClEOwQ3NAN4DWlBllK2GXEV0Paqhu9dENKu2OdPthELxQnhJLZVJZ4UyaZfGW5GcN1BCY29mP53EvKZKlPUbWi17gCDjZAkg4LEV4vQdSP2oU3e1eGKiwPqAC0wFPkASRPTylfknT90zD3XtPpWod+8inpL/yOEHL1Nsaxh01mbbIdDj8GjQS3j1Z/SBG/86CnVsOVelhvg/GCTPCgWx9bVQCt3YYCy7QagpVhFyCXx1lqrxk6oYnklHKTGu4LioyBUAH+XvDG37DP3JFdV800Uw/ius0npY5K5d3YNslUpV9W2vitStQAAAALegXkzwYwHOj8Ha18LqOmFkbpvEZpMz/Ueh343aH2g8syr8jMMWpUJlfNV8Fz83nV8q9ZEuX98+W+77vKbRx+vNMSdbf7zransf6TRyIqho/qYzmpYrzy4M+hpEJm8h4kkrDWFyo07oPrD04CsKkND1CqviAfbWFZbLF31xeaH4OFjK0UbezccUTid90wIoogN4S6fYr2/9N4yHR9X7LYm5JXQQh4m9C8YhszU1DQ9a5g9cPwYlhnqimth2Juh6NC9uRpQAAAA";
//#endregion
//#region src/games/clans/art/items/red-robe.webp?url
var red_robe_default = new URL("red-robe-BHtm_xx2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/ring-mail.webp?url
var ring_mail_default = new URL("ring-mail-BAmSDXKG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/round-shield.webp?url
var round_shield_default = new URL("round-shield-lu2f1QKC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/royal-plate.webp?url
var royal_plate_default = new URL("royal-plate-CL16msXl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/royal-shield.webp?url
var royal_shield_default = new URL("royal-shield-B_odKrRm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/royal-sword.webp?url
var royal_sword_default = new URL("royal-sword-C1kT3jC-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/rune-robe.webp?url
var rune_robe_default = new URL("rune-robe-96UJIjdY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/rune-tome.webp?url
var rune_tome_default = new URL("rune-tome-B9MTFzrO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/rune-wand.webp?url
var rune_wand_default = new URL("rune-wand-HYCwifFX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/sabre.webp?url
var sabre_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/clans/art/items/scale-mail.webp?url
var scale_mail_default = new URL("scale-mail-CI0QYxOz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/scythe.webp?url
var scythe_default = new URL("scythe-VCRpRDzE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/sea-coat.webp?url
var sea_coat_default = new URL("sea-coat-D3zTn76K.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/sea-sabre.webp?url
var sea_sabre_default = new URL("sea-sabre-CjjgTJEr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/shadow-cloak.webp?url
var shadow_cloak_default = new URL("shadow-cloak-BJDIuaWU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/shadow-fang.webp?url
var shadow_fang_default = new URL("shadow-fang-DIJkZ2yO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/shadow-gloves.webp?url
var shadow_gloves_default = new URL("shadow-gloves-DQ7fMVs2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/shadow-robe.webp?url
var shadow_robe_default = new URL("shadow-robe-D8h6Q08s.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/shadow-staff.webp?url
var shadow_staff_default = new URL("shadow-staff-CmG6Nfrh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/ship-s-buckler.webp?url
var ship_s_buckler_default = new URL("ship-s-buckler-DGjRpU0n.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/short-blade.webp?url
var short_blade_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/clans/art/items/shortsword.webp?url
var shortsword_default = new URL("shortsword-EcMzJLsw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/silent-leathers.webp?url
var silent_leathers_default = new URL("silent-leathers-L0Eo5BMg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/silver-mace.webp?url
var silver_mace_default = new URL("silver-mace-DlFWBXlQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/silver-robe.webp?url
var silver_robe_default = new URL("silver-robe-BZjZQSQS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/silver-sceptre.webp?url
var silver_sceptre_default = new URL("silver-sceptre-BkChtn4b.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/silver-shield.webp?url
var silver_shield_default = new URL("silver-shield-DwCywCx3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/silver-sword.webp?url
var silver_sword_default = new URL("silver-sword-DZqao00u.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/sky-sword.webp?url
var sky_sword_default = new URL("sky-sword-CDAampl3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/smoke-bombs.webp?url
var smoke_bombs_default = new URL("smoke-bombs-CHgw5cG8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/spark-charm.webp?url
var spark_charm_default = new URL("spark-charm-DWedawUE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/spark-wand.webp?url
var spark_wand_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/clans/art/items/spell-book.webp?url
var spell_book_default = new URL("spell-book-B3zuTuTA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/spiked-shield.webp?url
var spiked_shield_default = new URL("spiked-shield-Bsja5aQ8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/spirit-book.webp?url
var spirit_book_default = new URL("spirit-book-B09fw2jv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/staff.webp?url
var staff_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/clans/art/items/star-charm.webp?url
var star_charm_default = new URL("star-charm-BU07Bo3G.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/star-robe.webp?url
var star_robe_default = new URL("star-robe-Dve1CcYj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/star-staff.webp?url
var star_staff_default = new URL("star-staff-C2wBjxDc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/star-wand.webp?url
var star_wand_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/clans/art/items/starfall-staff.webp?url
var starfall_staff_default = new URL("starfall-staff-DHfSwDEu.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/steel-blade.webp?url
var steel_blade_default = new URL("steel-blade-B0XsyGgi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/steel-fan.webp?url
var steel_fan_default = new URL("steel-fan-D6hOWvyM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/stone-hammer.webp?url
var stone_hammer_default = new URL("stone-hammer-CpaQDMcZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/storm-buckler.webp?url
var storm_buckler_default = new URL("storm-buckler-Bs74_JEP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/storm-coat.webp?url
var storm_coat_default = new URL("storm-coat-DrhfsT8B.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/storm-cutlass.webp?url
var storm_cutlass_default = new URL("storm-cutlass-Baxhsf_F.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/striped-shirt.webp?url
var striped_shirt_default = new URL("striped-shirt-0fvEH-N8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/sun-charm.webp?url
var sun_charm_default = new URL("sun-charm-CoxzsWU5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/sun-orb.webp?url
var sun_orb_default = new URL("sun-orb-TArADl68.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/sunlight-robe.webp?url
var sunlight_robe_default = new URL("sunlight-robe-DtlNXbaT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/sunrise-sceptre.webp?url
var sunrise_sceptre_default = new URL("sunrise-sceptre-CyFtvhz-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/throwing-stars.webp?url
var throwing_stars_default = new URL("throwing-stars-DkQHtwIX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/thunder-axe.webp?url
var thunder_axe_default = new URL("thunder-axe-JihtfCuw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/tiger-bracers.webp?url
var tiger_bracers_default = new URL("tiger-bracers-BQ7vLV-y.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/tiger-claws.webp?url
var tiger_claws_default = new URL("tiger-claws-4S-ynKNO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/tiger-gi.webp?url
var tiger_gi_default = new URL("tiger-gi-Chg0vDmf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/tower-shield.webp?url
var tower_shield_default = new URL("tower-shield-CJ_n6Ow3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/training-gi.webp?url
var training_gi_default = new URL("training-gi-DTT-pFvv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/tusk-shield.webp?url
var tusk_shield_default = new URL("tusk-shield-DEU-WRAG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/twin-daggers.webp?url
var twin_daggers_default = new URL("twin-daggers-BL7FGl8c.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/wand.webp?url
var wand_default = new URL("wand-DKmDB4Cd.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/war-fan.webp?url
var war_fan_default = new URL("war-fan-CSQoJTLY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/white-robe.webp?url
var white_robe_default = new URL("white-robe-Cg6drit9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/willow-rod.webp?url
var willow_rod_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/clans/art/items/wizard-s-staff.webp?url
var wizard_s_staff_default = new URL("wizard-s-staff-Dl01azqo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/wolf-pelt-armour.webp?url
var wolf_pelt_armour_default = new URL("wolf-pelt-armour-DRvnyoY-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/wooden-armour.webp?url
var wooden_armour_default = new URL("wooden-armour-BmeUhu9R.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/wooden-buckler.webp?url
var wooden_buckler_default = new URL("wooden-buckler-9qdpoyno.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/wooden-shield.webp?url
var wooden_shield_default = new URL("wooden-shield-ekA6ccHP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/wooden-sword.webp?url
var wooden_sword_default = new URL("wooden-sword-D25TVxQL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/items/wool-robe.webp?url
var wool_robe_default = new URL("wool-robe-CPO6vuR5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/bunny-hollow-800.webp?url
var bunny_hollow_800_default = new URL("bunny-hollow-800-CHyyVoBU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/bunny-hollow.webp?url
var bunny_hollow_default = new URL("bunny-hollow-DoTGYU4t.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/dragons-rest-800.webp?url
var dragons_rest_800_default = new URL("dragons-rest-800-CJuy1VeG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/dragons-rest.webp?url
var dragons_rest_default = new URL("dragons-rest-BQlIIh8C.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/hilltop-hold-800.webp?url
var hilltop_hold_800_default = new URL("hilltop-hold-800-NBuIoCR5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/hilltop-hold.webp?url
var hilltop_hold_default = new URL("hilltop-hold-CLAvJqmg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/ironwood-800.webp?url
var ironwood_800_default = new URL("ironwood-800-D7w3Ibxt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/ironwood.webp?url
var ironwood_default = new URL("ironwood-DiJP5i9l.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/pebble-bridge-800.webp?url
var pebble_bridge_800_default = new URL("pebble-bridge-800-pIDz_iNy.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/pebble-bridge.webp?url
var pebble_bridge_default = new URL("pebble-bridge-CVfSJcDl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/stormcrag-800.webp?url
var stormcrag_800_default = new URL("stormcrag-800-8FlL2rgz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/kingdoms/stormcrag.webp?url
var stormcrag_default = new URL("stormcrag-CHjtJFMX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-assassin-female-1-small.webp?url
var dwarf_assassin_female_1_small_default = new URL("dwarf-assassin-female-1-small-4m9WX64M.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-assassin-female-1.webp?url
var dwarf_assassin_female_1_default = new URL("dwarf-assassin-female-1-U7DYT5zV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-assassin-female-2-small.webp?url
var dwarf_assassin_female_2_small_default = new URL("dwarf-assassin-female-2-small-DQx11aQs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-assassin-female-2.webp?url
var dwarf_assassin_female_2_default = new URL("dwarf-assassin-female-2-D2sb_Pbv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-assassin-male-1-small.webp?url
var dwarf_assassin_male_1_small_default = new URL("dwarf-assassin-male-1-small-Av-Gt4tU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-assassin-male-1.webp?url
var dwarf_assassin_male_1_default = new URL("dwarf-assassin-male-1-o077PdAo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-assassin-male-2-small.webp?url
var dwarf_assassin_male_2_small_default = new URL("dwarf-assassin-male-2-small-C6rPIe8T.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-assassin-male-2.webp?url
var dwarf_assassin_male_2_default = new URL("dwarf-assassin-male-2-DN8WjEOE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-barbarian-female-1-small.webp?url
var dwarf_barbarian_female_1_small_default = new URL("dwarf-barbarian-female-1-small-IyCQrSfq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-barbarian-female-1.webp?url
var dwarf_barbarian_female_1_default = new URL("dwarf-barbarian-female-1-hFBqJue1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-barbarian-female-2-small.webp?url
var dwarf_barbarian_female_2_small_default = new URL("dwarf-barbarian-female-2-small-BlhNQLBd.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-barbarian-female-2.webp?url
var dwarf_barbarian_female_2_default = new URL("dwarf-barbarian-female-2-kFMxF046.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-barbarian-male-1-small.webp?url
var dwarf_barbarian_male_1_small_default = new URL("dwarf-barbarian-male-1-small-IzHkOEAD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-barbarian-male-1.webp?url
var dwarf_barbarian_male_1_default = new URL("dwarf-barbarian-male-1-D0DdAqW9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-barbarian-male-2-small.webp?url
var dwarf_barbarian_male_2_small_default = new URL("dwarf-barbarian-male-2-small-B1xHD-4x.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-barbarian-male-2.webp?url
var dwarf_barbarian_male_2_default = new URL("dwarf-barbarian-male-2-9iyIiCLf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-healer-female-1-small.webp?url
var dwarf_healer_female_1_small_default = new URL("dwarf-healer-female-1-small-x-cSPmMi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-healer-female-1.webp?url
var dwarf_healer_female_1_default = new URL("dwarf-healer-female-1-C_UqvA_o.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-healer-female-2-small.webp?url
var dwarf_healer_female_2_small_default = new URL("dwarf-healer-female-2-small-D0cYaRMx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-healer-female-2.webp?url
var dwarf_healer_female_2_default = new URL("dwarf-healer-female-2-BmY0pHhm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-healer-male-1-small.webp?url
var dwarf_healer_male_1_small_default = new URL("dwarf-healer-male-1-small-CzyUhatL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-healer-male-1.webp?url
var dwarf_healer_male_1_default = new URL("dwarf-healer-male-1-Ba0OGZF1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-healer-male-2-small.webp?url
var dwarf_healer_male_2_small_default = new URL("dwarf-healer-male-2-small-BoBo4h12.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-healer-male-2.webp?url
var dwarf_healer_male_2_default = new URL("dwarf-healer-male-2-B0MPC5Yg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-knight-female-1-small.webp?url
var dwarf_knight_female_1_small_default = new URL("dwarf-knight-female-1-small-CXoRl6uD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-knight-female-1.webp?url
var dwarf_knight_female_1_default = new URL("dwarf-knight-female-1-DpUNa3EZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-knight-female-2-small.webp?url
var dwarf_knight_female_2_small_default = new URL("dwarf-knight-female-2-small-KpRUQ9rr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-knight-female-2.webp?url
var dwarf_knight_female_2_default = new URL("dwarf-knight-female-2-B2v_IcYc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-knight-male-1-small.webp?url
var dwarf_knight_male_1_small_default = new URL("dwarf-knight-male-1-small-Bk_cpSB9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-knight-male-1.webp?url
var dwarf_knight_male_1_default = new URL("dwarf-knight-male-1-D3tLAwCy.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-knight-male-2-small.webp?url
var dwarf_knight_male_2_small_default = new URL("dwarf-knight-male-2-small-B2bBVnQs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-knight-male-2.webp?url
var dwarf_knight_male_2_default = new URL("dwarf-knight-male-2-D1DKNcsF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-martial-artist-female-1-small.webp?url
var dwarf_martial_artist_female_1_small_default = new URL("dwarf-martial-artist-female-1-small-CXymxHwW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-martial-artist-female-1.webp?url
var dwarf_martial_artist_female_1_default = new URL("dwarf-martial-artist-female-1-BCUiXuWr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-martial-artist-female-2-small.webp?url
var dwarf_martial_artist_female_2_small_default = new URL("dwarf-martial-artist-female-2-small-BPyKjQyW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-martial-artist-female-2.webp?url
var dwarf_martial_artist_female_2_default = new URL("dwarf-martial-artist-female-2-CJOqkv3Z.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-martial-artist-male-1-small.webp?url
var dwarf_martial_artist_male_1_small_default = new URL("dwarf-martial-artist-male-1-small-DktUNvD_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-martial-artist-male-1.webp?url
var dwarf_martial_artist_male_1_default = new URL("dwarf-martial-artist-male-1-DOZlGY86.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-martial-artist-male-2-small.webp?url
var dwarf_martial_artist_male_2_small_default = new URL("dwarf-martial-artist-male-2-small-Dhrs7CUr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-martial-artist-male-2.webp?url
var dwarf_martial_artist_male_2_default = new URL("dwarf-martial-artist-male-2-D_qX9-DT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-necromancer-female-1-small.webp?url
var dwarf_necromancer_female_1_small_default = new URL("dwarf-necromancer-female-1-small-DtO4nDuf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-necromancer-female-1.webp?url
var dwarf_necromancer_female_1_default = new URL("dwarf-necromancer-female-1-XrAM5Ul6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-necromancer-female-2-small.webp?url
var dwarf_necromancer_female_2_small_default = new URL("dwarf-necromancer-female-2-small-D5Zop1nA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-necromancer-female-2.webp?url
var dwarf_necromancer_female_2_default = new URL("dwarf-necromancer-female-2-VUP4cfh9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-necromancer-male-1-small.webp?url
var dwarf_necromancer_male_1_small_default = new URL("dwarf-necromancer-male-1-small-B3L7bMBs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-necromancer-male-1.webp?url
var dwarf_necromancer_male_1_default = new URL("dwarf-necromancer-male-1-DX722N-n.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-necromancer-male-2-small.webp?url
var dwarf_necromancer_male_2_small_default = new URL("dwarf-necromancer-male-2-small-tSuE4xr7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-necromancer-male-2.webp?url
var dwarf_necromancer_male_2_default = new URL("dwarf-necromancer-male-2-CjDWkf3-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-pirate-female-1-small.webp?url
var dwarf_pirate_female_1_small_default = new URL("dwarf-pirate-female-1-small-BinGq4Og.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-pirate-female-1.webp?url
var dwarf_pirate_female_1_default = new URL("dwarf-pirate-female-1-CHKLPow8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-pirate-female-2-small.webp?url
var dwarf_pirate_female_2_small_default = new URL("dwarf-pirate-female-2-small-BoNCbqbc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-pirate-female-2.webp?url
var dwarf_pirate_female_2_default = new URL("dwarf-pirate-female-2-dqllMv3D.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-pirate-male-1-small.webp?url
var dwarf_pirate_male_1_small_default = new URL("dwarf-pirate-male-1-small-D1EPFr7E.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-pirate-male-1.webp?url
var dwarf_pirate_male_1_default = new URL("dwarf-pirate-male-1-tQBQJ5Is.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-pirate-male-2-small.webp?url
var dwarf_pirate_male_2_small_default = new URL("dwarf-pirate-male-2-small--QBdW8Es.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-pirate-male-2.webp?url
var dwarf_pirate_male_2_default = new URL("dwarf-pirate-male-2-Deu1mJZX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-samurai-female-1-small.webp?url
var dwarf_samurai_female_1_small_default = new URL("dwarf-samurai-female-1-small-iFM-cpG5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-samurai-female-1.webp?url
var dwarf_samurai_female_1_default = new URL("dwarf-samurai-female-1-FoyYeI-Y.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-samurai-female-2-small.webp?url
var dwarf_samurai_female_2_small_default = new URL("dwarf-samurai-female-2-small-oPQXusHY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-samurai-female-2.webp?url
var dwarf_samurai_female_2_default = new URL("dwarf-samurai-female-2-DZEdvh1n.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-samurai-male-1-small.webp?url
var dwarf_samurai_male_1_small_default = new URL("dwarf-samurai-male-1-small-CIVhhCcT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-samurai-male-1.webp?url
var dwarf_samurai_male_1_default = new URL("dwarf-samurai-male-1-BaBxzEKe.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-samurai-male-2-small.webp?url
var dwarf_samurai_male_2_small_default = new URL("dwarf-samurai-male-2-small-FPtZ0ftM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-samurai-male-2.webp?url
var dwarf_samurai_male_2_default = new URL("dwarf-samurai-male-2-BGMYfirt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-sorcerer-female-1-small.webp?url
var dwarf_sorcerer_female_1_small_default = new URL("dwarf-sorcerer-female-1-small-Qq0v7bIJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-sorcerer-female-1.webp?url
var dwarf_sorcerer_female_1_default = new URL("dwarf-sorcerer-female-1-CNOFPkl2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-sorcerer-female-2-small.webp?url
var dwarf_sorcerer_female_2_small_default = new URL("dwarf-sorcerer-female-2-small-B9CaeuWa.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-sorcerer-female-2.webp?url
var dwarf_sorcerer_female_2_default = new URL("dwarf-sorcerer-female-2-BDb9J7M6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-sorcerer-male-1-small.webp?url
var dwarf_sorcerer_male_1_small_default = new URL("dwarf-sorcerer-male-1-small-DqqvymVS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-sorcerer-male-1.webp?url
var dwarf_sorcerer_male_1_default = new URL("dwarf-sorcerer-male-1-BO1A0IPC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-sorcerer-male-2-small.webp?url
var dwarf_sorcerer_male_2_small_default = new URL("dwarf-sorcerer-male-2-small-BNyZk36Y.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-sorcerer-male-2.webp?url
var dwarf_sorcerer_male_2_default = new URL("dwarf-sorcerer-male-2-DD9fgkUi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-warrior-female-1-small.webp?url
var dwarf_warrior_female_1_small_default = new URL("dwarf-warrior-female-1-small-BzqxeHDM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-warrior-female-1.webp?url
var dwarf_warrior_female_1_default = new URL("dwarf-warrior-female-1-D4LLbvVY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-warrior-female-2-small.webp?url
var dwarf_warrior_female_2_small_default = new URL("dwarf-warrior-female-2-small-CVaFMs36.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-warrior-female-2.webp?url
var dwarf_warrior_female_2_default = new URL("dwarf-warrior-female-2-DgG0YxpA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-warrior-male-1-small.webp?url
var dwarf_warrior_male_1_small_default = new URL("dwarf-warrior-male-1-small-9yZ_WBp2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-warrior-male-1.webp?url
var dwarf_warrior_male_1_default = new URL("dwarf-warrior-male-1-Dzh9IhFl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-warrior-male-2-small.webp?url
var dwarf_warrior_male_2_small_default = new URL("dwarf-warrior-male-2-small-B6L3xjEO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-warrior-male-2.webp?url
var dwarf_warrior_male_2_default = new URL("dwarf-warrior-male-2-CHcB5wzX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-wizard-female-1-small.webp?url
var dwarf_wizard_female_1_small_default = new URL("dwarf-wizard-female-1-small-CqfGIjYz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-wizard-female-1.webp?url
var dwarf_wizard_female_1_default = new URL("dwarf-wizard-female-1-D4aTPCam.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-wizard-female-2-small.webp?url
var dwarf_wizard_female_2_small_default = new URL("dwarf-wizard-female-2-small-DrTGMAzP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-wizard-female-2.webp?url
var dwarf_wizard_female_2_default = new URL("dwarf-wizard-female-2-BIgkcRPb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-wizard-male-1-small.webp?url
var dwarf_wizard_male_1_small_default = new URL("dwarf-wizard-male-1-small-TcgSgS8u.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-wizard-male-1.webp?url
var dwarf_wizard_male_1_default = new URL("dwarf-wizard-male-1-C2JBuPfI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-wizard-male-2-small.webp?url
var dwarf_wizard_male_2_small_default = new URL("dwarf-wizard-male-2-small-nMOGDhQa.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/dwarf-wizard-male-2.webp?url
var dwarf_wizard_male_2_default = new URL("dwarf-wizard-male-2-BohGV1vd.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-assassin-female-1-small.webp?url
var elf_assassin_female_1_small_default = new URL("elf-assassin-female-1-small-DWrqG0Vk.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-assassin-female-1.webp?url
var elf_assassin_female_1_default = new URL("elf-assassin-female-1-C6oiA7ke.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-assassin-female-2-small.webp?url
var elf_assassin_female_2_small_default = new URL("elf-assassin-female-2-small-Ciujp85w.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-assassin-female-2.webp?url
var elf_assassin_female_2_default = new URL("elf-assassin-female-2-HS2y0KEw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-assassin-male-1-small.webp?url
var elf_assassin_male_1_small_default = new URL("elf-assassin-male-1-small-BDo89hyO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-assassin-male-1.webp?url
var elf_assassin_male_1_default = new URL("elf-assassin-male-1-DZeMTq7n.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-assassin-male-2-small.webp?url
var elf_assassin_male_2_small_default = new URL("elf-assassin-male-2-small-D0RAhqEs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-assassin-male-2.webp?url
var elf_assassin_male_2_default = new URL("elf-assassin-male-2-HNUmnohU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-barbarian-female-1-small.webp?url
var elf_barbarian_female_1_small_default = new URL("elf-barbarian-female-1-small-BFU0MXu3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-barbarian-female-1.webp?url
var elf_barbarian_female_1_default = new URL("elf-barbarian-female-1-CrNDynvx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-barbarian-female-2-small.webp?url
var elf_barbarian_female_2_small_default = new URL("elf-barbarian-female-2-small-BKdi-XHX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-barbarian-female-2.webp?url
var elf_barbarian_female_2_default = new URL("elf-barbarian-female-2-CPad8HnU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-barbarian-male-1-small.webp?url
var elf_barbarian_male_1_small_default = new URL("elf-barbarian-male-1-small-CbWBfXiO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-barbarian-male-1.webp?url
var elf_barbarian_male_1_default = new URL("elf-barbarian-male-1-Bw3Iu78v.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-barbarian-male-2-small.webp?url
var elf_barbarian_male_2_small_default = new URL("elf-barbarian-male-2-small-B4Zf2VBI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-barbarian-male-2.webp?url
var elf_barbarian_male_2_default = new URL("elf-barbarian-male-2-TlBJd35A.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-healer-female-1-small.webp?url
var elf_healer_female_1_small_default = new URL("elf-healer-female-1-small-ByqUv1G3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-healer-female-1.webp?url
var elf_healer_female_1_default = new URL("elf-healer-female-1-DvgbR3i1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-healer-female-2-small.webp?url
var elf_healer_female_2_small_default = new URL("elf-healer-female-2-small-CNRC_-PT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-healer-female-2.webp?url
var elf_healer_female_2_default = new URL("elf-healer-female-2-DjV7mavQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-healer-male-1-small.webp?url
var elf_healer_male_1_small_default = new URL("elf-healer-male-1-small-x6uBSJIj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-healer-male-1.webp?url
var elf_healer_male_1_default = new URL("elf-healer-male-1-zs8sI74k.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-healer-male-2-small.webp?url
var elf_healer_male_2_small_default = new URL("elf-healer-male-2-small-CKV7LUqx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-healer-male-2.webp?url
var elf_healer_male_2_default = new URL("elf-healer-male-2-CYcs-96j.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-knight-female-1-small.webp?url
var elf_knight_female_1_small_default = new URL("elf-knight-female-1-small-N9X6KINC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-knight-female-1.webp?url
var elf_knight_female_1_default = new URL("elf-knight-female-1-v7q0okLQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-knight-female-2-small.webp?url
var elf_knight_female_2_small_default = new URL("elf-knight-female-2-small-Cz1uBGKB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-knight-female-2.webp?url
var elf_knight_female_2_default = new URL("elf-knight-female-2-Cdy8vciV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-knight-male-1-small.webp?url
var elf_knight_male_1_small_default = new URL("elf-knight-male-1-small-Bxa91Pjq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-knight-male-1.webp?url
var elf_knight_male_1_default = new URL("elf-knight-male-1-6pXSk7w8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-knight-male-2-small.webp?url
var elf_knight_male_2_small_default = new URL("elf-knight-male-2-small-1TwU4qFi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-knight-male-2.webp?url
var elf_knight_male_2_default = new URL("elf-knight-male-2-CmLmw9s6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-martial-artist-female-1-small.webp?url
var elf_martial_artist_female_1_small_default = new URL("elf-martial-artist-female-1-small-CqqG6IdS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-martial-artist-female-1.webp?url
var elf_martial_artist_female_1_default = new URL("elf-martial-artist-female-1-BvUQJlGx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-martial-artist-female-2-small.webp?url
var elf_martial_artist_female_2_small_default = new URL("elf-martial-artist-female-2-small-DS4LfvHa.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-martial-artist-female-2.webp?url
var elf_martial_artist_female_2_default = new URL("elf-martial-artist-female-2-B6zu6jV3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-martial-artist-male-1-small.webp?url
var elf_martial_artist_male_1_small_default = new URL("elf-martial-artist-male-1-small-CHH0mu8a.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-martial-artist-male-1.webp?url
var elf_martial_artist_male_1_default = new URL("elf-martial-artist-male-1-CWwuCwYG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-martial-artist-male-2-small.webp?url
var elf_martial_artist_male_2_small_default = new URL("elf-martial-artist-male-2-small-CTDhdCKT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-martial-artist-male-2.webp?url
var elf_martial_artist_male_2_default = new URL("elf-martial-artist-male-2--Q5W4Yjp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-necromancer-female-1-small.webp?url
var elf_necromancer_female_1_small_default = new URL("elf-necromancer-female-1-small-DWEIQmvc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-necromancer-female-1.webp?url
var elf_necromancer_female_1_default = new URL("elf-necromancer-female-1-a1eMPbi-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-necromancer-female-2-small.webp?url
var elf_necromancer_female_2_small_default = new URL("elf-necromancer-female-2-small-pCexZttm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-necromancer-female-2.webp?url
var elf_necromancer_female_2_default = new URL("elf-necromancer-female-2-C-Q7Z3Wr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-necromancer-male-1-small.webp?url
var elf_necromancer_male_1_small_default = new URL("elf-necromancer-male-1-small-DTpBKdtM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-necromancer-male-1.webp?url
var elf_necromancer_male_1_default = new URL("elf-necromancer-male-1-fZPXfNqk.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-necromancer-male-2-small.webp?url
var elf_necromancer_male_2_small_default = new URL("elf-necromancer-male-2-small-Bxk_kD5i.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-necromancer-male-2.webp?url
var elf_necromancer_male_2_default = new URL("elf-necromancer-male-2-yx26sdfG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-pirate-female-1-small.webp?url
var elf_pirate_female_1_small_default = new URL("elf-pirate-female-1-small-BlnCl4tw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-pirate-female-1.webp?url
var elf_pirate_female_1_default = new URL("elf-pirate-female-1-kxMz_tes.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-pirate-female-2-small.webp?url
var elf_pirate_female_2_small_default = new URL("elf-pirate-female-2-small-Bmzn1rkK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-pirate-female-2.webp?url
var elf_pirate_female_2_default = new URL("elf-pirate-female-2-B-KwMYRJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-pirate-male-1-small.webp?url
var elf_pirate_male_1_small_default = new URL("elf-pirate-male-1-small-D93lbN47.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-pirate-male-1.webp?url
var elf_pirate_male_1_default = new URL("elf-pirate-male-1-CfYThAKl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-pirate-male-2-small.webp?url
var elf_pirate_male_2_small_default = new URL("elf-pirate-male-2-small-BCzQKD46.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-pirate-male-2.webp?url
var elf_pirate_male_2_default = new URL("elf-pirate-male-2-BSPYGKlk.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-samurai-female-1-small.webp?url
var elf_samurai_female_1_small_default = new URL("elf-samurai-female-1-small-cmsi5-wi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-samurai-female-1.webp?url
var elf_samurai_female_1_default = new URL("elf-samurai-female-1-B3fJxDq5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-samurai-female-2-small.webp?url
var elf_samurai_female_2_small_default = new URL("elf-samurai-female-2-small-Vp6rqi6Y.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-samurai-female-2.webp?url
var elf_samurai_female_2_default = new URL("elf-samurai-female-2-Dx6hP714.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-samurai-male-1-small.webp?url
var elf_samurai_male_1_small_default = new URL("elf-samurai-male-1-small-H6DvsF3F.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-samurai-male-1.webp?url
var elf_samurai_male_1_default = new URL("elf-samurai-male-1-CNuqq6Kt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-samurai-male-2-small.webp?url
var elf_samurai_male_2_small_default = new URL("elf-samurai-male-2-small-CNQvVVLM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-samurai-male-2.webp?url
var elf_samurai_male_2_default = new URL("elf-samurai-male-2-CzwmUlt7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-sorcerer-female-1-small.webp?url
var elf_sorcerer_female_1_small_default = new URL("elf-sorcerer-female-1-small-DhMLOZNq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-sorcerer-female-1.webp?url
var elf_sorcerer_female_1_default = new URL("elf-sorcerer-female-1-rhT3NgAX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-sorcerer-female-2-small.webp?url
var elf_sorcerer_female_2_small_default = new URL("elf-sorcerer-female-2-small-Dtj9ZP8c.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-sorcerer-female-2.webp?url
var elf_sorcerer_female_2_default = new URL("elf-sorcerer-female-2-CVLwd_Uo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-sorcerer-male-1-small.webp?url
var elf_sorcerer_male_1_small_default = new URL("elf-sorcerer-male-1-small-UmOgHh4T.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-sorcerer-male-1.webp?url
var elf_sorcerer_male_1_default = new URL("elf-sorcerer-male-1-SBpF7VmK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-sorcerer-male-2-small.webp?url
var elf_sorcerer_male_2_small_default = new URL("elf-sorcerer-male-2-small-j8r2YMCX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-sorcerer-male-2.webp?url
var elf_sorcerer_male_2_default = new URL("elf-sorcerer-male-2-HHSX7A1S.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-warrior-female-1-small.webp?url
var elf_warrior_female_1_small_default = new URL("elf-warrior-female-1-small-belPs6IP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-warrior-female-1.webp?url
var elf_warrior_female_1_default = new URL("elf-warrior-female-1-C_RV0Syc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-warrior-female-2-small.webp?url
var elf_warrior_female_2_small_default = new URL("elf-warrior-female-2-small-BJwriB6V.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-warrior-female-2.webp?url
var elf_warrior_female_2_default = new URL("elf-warrior-female-2-DXpRSkmD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-warrior-male-1-small.webp?url
var elf_warrior_male_1_small_default = new URL("elf-warrior-male-1-small-RIoOsAAh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-warrior-male-1.webp?url
var elf_warrior_male_1_default = new URL("elf-warrior-male-1-DlqPY2az.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-warrior-male-2-small.webp?url
var elf_warrior_male_2_small_default = new URL("elf-warrior-male-2-small-DHJ3sMky.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-warrior-male-2.webp?url
var elf_warrior_male_2_default = new URL("elf-warrior-male-2-D6YlygOf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-wizard-female-1-small.webp?url
var elf_wizard_female_1_small_default = new URL("elf-wizard-female-1-small-BYg5n2cP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-wizard-female-1.webp?url
var elf_wizard_female_1_default = new URL("elf-wizard-female-1-2hti_-uN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-wizard-female-2-small.webp?url
var elf_wizard_female_2_small_default = new URL("elf-wizard-female-2-small-CJWiqggS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-wizard-female-2.webp?url
var elf_wizard_female_2_default = new URL("elf-wizard-female-2-BmvOT_9a.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-wizard-male-1-small.webp?url
var elf_wizard_male_1_small_default = new URL("elf-wizard-male-1-small-VHZXwQA4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-wizard-male-1.webp?url
var elf_wizard_male_1_default = new URL("elf-wizard-male-1-azWO0xJ1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-wizard-male-2-small.webp?url
var elf_wizard_male_2_small_default = new URL("elf-wizard-male-2-small-nd-87woB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/elf-wizard-male-2.webp?url
var elf_wizard_male_2_default = new URL("elf-wizard-male-2-BJC1-tPW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-assassin-female-1-small.webp?url
var half_elf_assassin_female_1_small_default = new URL("half-elf-assassin-female-1-small-DtxanKcv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-assassin-female-1.webp?url
var half_elf_assassin_female_1_default = new URL("half-elf-assassin-female-1-DWi-Ol9P.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-assassin-female-2-small.webp?url
var half_elf_assassin_female_2_small_default = new URL("half-elf-assassin-female-2-small-CQQQQrdP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-assassin-female-2.webp?url
var half_elf_assassin_female_2_default = new URL("half-elf-assassin-female-2-Dae-1kkL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-assassin-male-1-small.webp?url
var half_elf_assassin_male_1_small_default = new URL("half-elf-assassin-male-1-small-CNteO6E8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-assassin-male-1.webp?url
var half_elf_assassin_male_1_default = new URL("half-elf-assassin-male-1-C_HTuveQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-assassin-male-2-small.webp?url
var half_elf_assassin_male_2_small_default = new URL("half-elf-assassin-male-2-small-BEC86009.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-assassin-male-2.webp?url
var half_elf_assassin_male_2_default = new URL("half-elf-assassin-male-2-B0Xv5OhM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-barbarian-female-1-small.webp?url
var half_elf_barbarian_female_1_small_default = new URL("half-elf-barbarian-female-1-small-BRCya4Pt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-barbarian-female-1.webp?url
var half_elf_barbarian_female_1_default = new URL("half-elf-barbarian-female-1-Bs_5kaDe.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-barbarian-female-2-small.webp?url
var half_elf_barbarian_female_2_small_default = new URL("half-elf-barbarian-female-2-small-Bt4Vn1uq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-barbarian-female-2.webp?url
var half_elf_barbarian_female_2_default = new URL("half-elf-barbarian-female-2-DgpbSTRB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-barbarian-male-1-small.webp?url
var half_elf_barbarian_male_1_small_default = new URL("half-elf-barbarian-male-1-small-1yRTyNY3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-barbarian-male-1.webp?url
var half_elf_barbarian_male_1_default = new URL("half-elf-barbarian-male-1-B5er-6TT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-barbarian-male-2-small.webp?url
var half_elf_barbarian_male_2_small_default = new URL("half-elf-barbarian-male-2-small-Bo1-loU3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-barbarian-male-2.webp?url
var half_elf_barbarian_male_2_default = new URL("half-elf-barbarian-male-2-BgFB63Sh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-healer-female-1-small.webp?url
var half_elf_healer_female_1_small_default = new URL("half-elf-healer-female-1-small-BSlNAf8G.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-healer-female-1.webp?url
var half_elf_healer_female_1_default = new URL("half-elf-healer-female-1-C_R4bFrX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-healer-female-2-small.webp?url
var half_elf_healer_female_2_small_default = new URL("half-elf-healer-female-2-small-CTi4gY9y.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-healer-female-2.webp?url
var half_elf_healer_female_2_default = new URL("half-elf-healer-female-2-CZfRq9hH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-healer-male-1-small.webp?url
var half_elf_healer_male_1_small_default = new URL("half-elf-healer-male-1-small-DkSVpT9H.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-healer-male-1.webp?url
var half_elf_healer_male_1_default = new URL("half-elf-healer-male-1-DfpX3AUJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-healer-male-2-small.webp?url
var half_elf_healer_male_2_small_default = new URL("half-elf-healer-male-2-small-CvS4zceq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-healer-male-2.webp?url
var half_elf_healer_male_2_default = new URL("half-elf-healer-male-2-Y9drf6Ft.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-knight-female-1-small.webp?url
var half_elf_knight_female_1_small_default = new URL("half-elf-knight-female-1-small-Jid1zCQ5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-knight-female-1.webp?url
var half_elf_knight_female_1_default = new URL("half-elf-knight-female-1-WsrU2St7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-knight-female-2-small.webp?url
var half_elf_knight_female_2_small_default = new URL("half-elf-knight-female-2-small-8BKoVBCQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-knight-female-2.webp?url
var half_elf_knight_female_2_default = new URL("half-elf-knight-female-2-CPXGrAHl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-knight-male-1-small.webp?url
var half_elf_knight_male_1_small_default = new URL("half-elf-knight-male-1-small-C54uM1U6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-knight-male-1.webp?url
var half_elf_knight_male_1_default = new URL("half-elf-knight-male-1-BzwfJglu.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-knight-male-2-small.webp?url
var half_elf_knight_male_2_small_default = new URL("half-elf-knight-male-2-small-DrDcmwv-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-knight-male-2.webp?url
var half_elf_knight_male_2_default = new URL("half-elf-knight-male-2-BaKGrJwZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-martial-artist-female-1-small.webp?url
var half_elf_martial_artist_female_1_small_default = new URL("half-elf-martial-artist-female-1-small-BVlKsLI_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-martial-artist-female-1.webp?url
var half_elf_martial_artist_female_1_default = new URL("half-elf-martial-artist-female-1-CxMeAc3B.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-martial-artist-female-2-small.webp?url
var half_elf_martial_artist_female_2_small_default = new URL("half-elf-martial-artist-female-2-small-BJzKeEFL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-martial-artist-female-2.webp?url
var half_elf_martial_artist_female_2_default = new URL("half-elf-martial-artist-female-2-BcHZ3_PM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-martial-artist-male-1-small.webp?url
var half_elf_martial_artist_male_1_small_default = new URL("half-elf-martial-artist-male-1-small-DbkFl5FY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-martial-artist-male-1.webp?url
var half_elf_martial_artist_male_1_default = new URL("half-elf-martial-artist-male-1-DR-NvfI4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-martial-artist-male-2-small.webp?url
var half_elf_martial_artist_male_2_small_default = new URL("half-elf-martial-artist-male-2-small-DHUMayNb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-martial-artist-male-2.webp?url
var half_elf_martial_artist_male_2_default = new URL("half-elf-martial-artist-male-2-DSoZ-nt3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-necromancer-female-1-small.webp?url
var half_elf_necromancer_female_1_small_default = new URL("half-elf-necromancer-female-1-small-Dg6Knq2m.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-necromancer-female-1.webp?url
var half_elf_necromancer_female_1_default = new URL("half-elf-necromancer-female-1-DeMwPe7A.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-necromancer-female-2-small.webp?url
var half_elf_necromancer_female_2_small_default = new URL("half-elf-necromancer-female-2-small-CE9nAjj8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-necromancer-female-2.webp?url
var half_elf_necromancer_female_2_default = new URL("half-elf-necromancer-female-2-COI6-O1C.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-necromancer-male-1-small.webp?url
var half_elf_necromancer_male_1_small_default = new URL("half-elf-necromancer-male-1-small-CCfXN4i3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-necromancer-male-1.webp?url
var half_elf_necromancer_male_1_default = new URL("half-elf-necromancer-male-1-DNQDyW9a.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-necromancer-male-2-small.webp?url
var half_elf_necromancer_male_2_small_default = new URL("half-elf-necromancer-male-2-small-CZbevBUm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-necromancer-male-2.webp?url
var half_elf_necromancer_male_2_default = new URL("half-elf-necromancer-male-2-CvkM_u3A.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-pirate-female-1-small.webp?url
var half_elf_pirate_female_1_small_default = new URL("half-elf-pirate-female-1-small-DVq-64xB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-pirate-female-1.webp?url
var half_elf_pirate_female_1_default = new URL("half-elf-pirate-female-1-DcaEiC2E.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-pirate-female-2-small.webp?url
var half_elf_pirate_female_2_small_default = new URL("half-elf-pirate-female-2-small-CO-5qF7h.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-pirate-female-2.webp?url
var half_elf_pirate_female_2_default = new URL("half-elf-pirate-female-2-CfOmUZ8N.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-pirate-male-1-small.webp?url
var half_elf_pirate_male_1_small_default = new URL("half-elf-pirate-male-1-small-BY5GTRS0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-pirate-male-1.webp?url
var half_elf_pirate_male_1_default = new URL("half-elf-pirate-male-1-DC0RAAmU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-pirate-male-2-small.webp?url
var half_elf_pirate_male_2_small_default = new URL("half-elf-pirate-male-2-small-ByddKbtA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-pirate-male-2.webp?url
var half_elf_pirate_male_2_default = new URL("half-elf-pirate-male-2-DaR-CUtw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-samurai-female-1-small.webp?url
var half_elf_samurai_female_1_small_default = new URL("half-elf-samurai-female-1-small-CxfbrNfB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-samurai-female-1.webp?url
var half_elf_samurai_female_1_default = new URL("half-elf-samurai-female-1-BPPTTVU_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-samurai-female-2-small.webp?url
var half_elf_samurai_female_2_small_default = new URL("half-elf-samurai-female-2-small-DCt9DiMG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-samurai-female-2.webp?url
var half_elf_samurai_female_2_default = new URL("half-elf-samurai-female-2-C3zuuI2m.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-samurai-male-1-small.webp?url
var half_elf_samurai_male_1_small_default = new URL("half-elf-samurai-male-1-small-DMoPLzqI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-samurai-male-1.webp?url
var half_elf_samurai_male_1_default = new URL("half-elf-samurai-male-1-BLQEupLr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-samurai-male-2-small.webp?url
var half_elf_samurai_male_2_small_default = new URL("half-elf-samurai-male-2-small-DSiBOomn.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-samurai-male-2.webp?url
var half_elf_samurai_male_2_default = new URL("half-elf-samurai-male-2-BB-ADicH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-sorcerer-female-1-small.webp?url
var half_elf_sorcerer_female_1_small_default = new URL("half-elf-sorcerer-female-1-small-Cr77SlkX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-sorcerer-female-1.webp?url
var half_elf_sorcerer_female_1_default = new URL("half-elf-sorcerer-female-1-Dh0bPuPI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-sorcerer-female-2-small.webp?url
var half_elf_sorcerer_female_2_small_default = new URL("half-elf-sorcerer-female-2-small-CLhNxVV_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-sorcerer-female-2.webp?url
var half_elf_sorcerer_female_2_default = new URL("half-elf-sorcerer-female-2-CHVI244I.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-sorcerer-male-1-small.webp?url
var half_elf_sorcerer_male_1_small_default = new URL("half-elf-sorcerer-male-1-small-Bsw6i5GE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-sorcerer-male-1.webp?url
var half_elf_sorcerer_male_1_default = new URL("half-elf-sorcerer-male-1-4bHnAJiK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-sorcerer-male-2-small.webp?url
var half_elf_sorcerer_male_2_small_default = new URL("half-elf-sorcerer-male-2-small-CE9Sk9x6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-sorcerer-male-2.webp?url
var half_elf_sorcerer_male_2_default = new URL("half-elf-sorcerer-male-2-B8FmRK3R.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-warrior-female-1-small.webp?url
var half_elf_warrior_female_1_small_default = new URL("half-elf-warrior-female-1-small-Dy-DZ_xa.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-warrior-female-1.webp?url
var half_elf_warrior_female_1_default = new URL("half-elf-warrior-female-1-DX4BcfJ9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-warrior-female-2-small.webp?url
var half_elf_warrior_female_2_small_default = new URL("half-elf-warrior-female-2-small-B7W-VRO9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-warrior-female-2.webp?url
var half_elf_warrior_female_2_default = new URL("half-elf-warrior-female-2-C86XnPcx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-warrior-male-1-small.webp?url
var half_elf_warrior_male_1_small_default = new URL("half-elf-warrior-male-1-small-mjRfcNY5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-warrior-male-1.webp?url
var half_elf_warrior_male_1_default = new URL("half-elf-warrior-male-1-BDY0P9wz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-warrior-male-2-small.webp?url
var half_elf_warrior_male_2_small_default = new URL("half-elf-warrior-male-2-small-CyT-jera.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-warrior-male-2.webp?url
var half_elf_warrior_male_2_default = new URL("half-elf-warrior-male-2-Dc9xUXEd.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-wizard-female-1-small.webp?url
var half_elf_wizard_female_1_small_default = new URL("half-elf-wizard-female-1-small-4vUjnMx7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-wizard-female-1.webp?url
var half_elf_wizard_female_1_default = new URL("half-elf-wizard-female-1-CVbt0b0h.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-wizard-female-2-small.webp?url
var half_elf_wizard_female_2_small_default = new URL("half-elf-wizard-female-2-small-CN_z6c9K.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-wizard-female-2.webp?url
var half_elf_wizard_female_2_default = new URL("half-elf-wizard-female-2-YPCwLN0e.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-wizard-male-1-small.webp?url
var half_elf_wizard_male_1_small_default = new URL("half-elf-wizard-male-1-small-D-kXJ9by.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-wizard-male-1.webp?url
var half_elf_wizard_male_1_default = new URL("half-elf-wizard-male-1-BVimSAso.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-wizard-male-2-small.webp?url
var half_elf_wizard_male_2_small_default = new URL("half-elf-wizard-male-2-small-un4A5Lat.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/half-elf-wizard-male-2.webp?url
var half_elf_wizard_male_2_default = new URL("half-elf-wizard-male-2-CEotpshs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-assassin-female-1-small.webp?url
var halfling_assassin_female_1_small_default = new URL("halfling-assassin-female-1-small-Bpu2reJg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-assassin-female-1.webp?url
var halfling_assassin_female_1_default = new URL("halfling-assassin-female-1-C3K-vD0O.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-assassin-female-2-small.webp?url
var halfling_assassin_female_2_small_default = new URL("halfling-assassin-female-2-small-DCzddGBv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-assassin-female-2.webp?url
var halfling_assassin_female_2_default = new URL("halfling-assassin-female-2-C3Tnh-8Y.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-assassin-male-1-small.webp?url
var halfling_assassin_male_1_small_default = new URL("halfling-assassin-male-1-small-DjJAWJbF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-assassin-male-1.webp?url
var halfling_assassin_male_1_default = new URL("halfling-assassin-male-1-BW19GBo4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-assassin-male-2-small.webp?url
var halfling_assassin_male_2_small_default = new URL("halfling-assassin-male-2-small-tYgpRlJF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-assassin-male-2.webp?url
var halfling_assassin_male_2_default = new URL("halfling-assassin-male-2-DeWULM9m.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-barbarian-female-1-small.webp?url
var halfling_barbarian_female_1_small_default = new URL("halfling-barbarian-female-1-small-CHz7geXY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-barbarian-female-1.webp?url
var halfling_barbarian_female_1_default = new URL("halfling-barbarian-female-1-_rl8KYll.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-barbarian-female-2-small.webp?url
var halfling_barbarian_female_2_small_default = new URL("halfling-barbarian-female-2-small-DdLLpluG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-barbarian-female-2.webp?url
var halfling_barbarian_female_2_default = new URL("halfling-barbarian-female-2-WTU9ldLx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-barbarian-male-1-small.webp?url
var halfling_barbarian_male_1_small_default = new URL("halfling-barbarian-male-1-small-c7s46xwB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-barbarian-male-1.webp?url
var halfling_barbarian_male_1_default = new URL("halfling-barbarian-male-1-C5StJIxr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-barbarian-male-2-small.webp?url
var halfling_barbarian_male_2_small_default = new URL("halfling-barbarian-male-2-small-CFoeEJH-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-barbarian-male-2.webp?url
var halfling_barbarian_male_2_default = new URL("halfling-barbarian-male-2-B-hq4JYs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-healer-female-1-small.webp?url
var halfling_healer_female_1_small_default = new URL("halfling-healer-female-1-small-CUjUAB9y.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-healer-female-1.webp?url
var halfling_healer_female_1_default = new URL("halfling-healer-female-1-DtXysnFc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-healer-female-2-small.webp?url
var halfling_healer_female_2_small_default = new URL("halfling-healer-female-2-small-BnX7_mZ9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-healer-female-2.webp?url
var halfling_healer_female_2_default = new URL("halfling-healer-female-2-CSS3n1xH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-healer-male-1-small.webp?url
var halfling_healer_male_1_small_default = new URL("halfling-healer-male-1-small-DGtDyd4o.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-healer-male-1.webp?url
var halfling_healer_male_1_default = new URL("halfling-healer-male-1-DS4GYqfD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-healer-male-2-small.webp?url
var halfling_healer_male_2_small_default = new URL("halfling-healer-male-2-small-CK0ZpRJw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-healer-male-2.webp?url
var halfling_healer_male_2_default = new URL("halfling-healer-male-2-OVB8j1rk.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-knight-female-1-small.webp?url
var halfling_knight_female_1_small_default = new URL("halfling-knight-female-1-small-DnIN9dkF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-knight-female-1.webp?url
var halfling_knight_female_1_default = new URL("halfling-knight-female-1-BXr3_9BI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-knight-female-2-small.webp?url
var halfling_knight_female_2_small_default = new URL("halfling-knight-female-2-small-DsPbpC7i.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-knight-female-2.webp?url
var halfling_knight_female_2_default = new URL("halfling-knight-female-2-DRUeJlCh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-knight-male-1-small.webp?url
var halfling_knight_male_1_small_default = new URL("halfling-knight-male-1-small-c8__k2UL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-knight-male-1.webp?url
var halfling_knight_male_1_default = new URL("halfling-knight-male-1-Cgzf8xIV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-knight-male-2-small.webp?url
var halfling_knight_male_2_small_default = new URL("halfling-knight-male-2-small-S24z5nxw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-knight-male-2.webp?url
var halfling_knight_male_2_default = new URL("halfling-knight-male-2-DRWZRDoW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-martial-artist-female-1-small.webp?url
var halfling_martial_artist_female_1_small_default = new URL("halfling-martial-artist-female-1-small-Bc93oVkK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-martial-artist-female-1.webp?url
var halfling_martial_artist_female_1_default = new URL("halfling-martial-artist-female-1-BkX_tDee.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-martial-artist-female-2-small.webp?url
var halfling_martial_artist_female_2_small_default = new URL("halfling-martial-artist-female-2-small-BzCRKqh1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-martial-artist-female-2.webp?url
var halfling_martial_artist_female_2_default = new URL("halfling-martial-artist-female-2-DgW7shHx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-martial-artist-male-1-small.webp?url
var halfling_martial_artist_male_1_small_default = new URL("halfling-martial-artist-male-1-small-B1ON7voP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-martial-artist-male-1.webp?url
var halfling_martial_artist_male_1_default = new URL("halfling-martial-artist-male-1-B_qHwefP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-martial-artist-male-2-small.webp?url
var halfling_martial_artist_male_2_small_default = new URL("halfling-martial-artist-male-2-small-1ULHqSTI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-martial-artist-male-2.webp?url
var halfling_martial_artist_male_2_default = new URL("halfling-martial-artist-male-2-BXpKqMD_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-necromancer-female-1-small.webp?url
var halfling_necromancer_female_1_small_default = new URL("halfling-necromancer-female-1-small-CKleBGh1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-necromancer-female-1.webp?url
var halfling_necromancer_female_1_default = new URL("halfling-necromancer-female-1-CfddEvug.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-necromancer-female-2-small.webp?url
var halfling_necromancer_female_2_small_default = new URL("halfling-necromancer-female-2-small-qr8aLKA-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-necromancer-female-2.webp?url
var halfling_necromancer_female_2_default = new URL("halfling-necromancer-female-2-CUMI21tg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-necromancer-male-1-small.webp?url
var halfling_necromancer_male_1_small_default = new URL("halfling-necromancer-male-1-small-baWpjhuL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-necromancer-male-1.webp?url
var halfling_necromancer_male_1_default = new URL("halfling-necromancer-male-1-Di-JwsP9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-necromancer-male-2-small.webp?url
var halfling_necromancer_male_2_small_default = new URL("halfling-necromancer-male-2-small-BKrwFcfx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-necromancer-male-2.webp?url
var halfling_necromancer_male_2_default = new URL("halfling-necromancer-male-2-C7z_LUtC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-pirate-female-1-small.webp?url
var halfling_pirate_female_1_small_default = new URL("halfling-pirate-female-1-small-DuaF44AF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-pirate-female-1.webp?url
var halfling_pirate_female_1_default = new URL("halfling-pirate-female-1-D5UBB-q8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-pirate-female-2-small.webp?url
var halfling_pirate_female_2_small_default = new URL("halfling-pirate-female-2-small-e3Z3-wZh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-pirate-female-2.webp?url
var halfling_pirate_female_2_default = new URL("halfling-pirate-female-2-_a32FZtr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-pirate-male-1-small.webp?url
var halfling_pirate_male_1_small_default = new URL("halfling-pirate-male-1-small-gteGe8Cc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-pirate-male-1.webp?url
var halfling_pirate_male_1_default = new URL("halfling-pirate-male-1-EZ3CpPDm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-pirate-male-2-small.webp?url
var halfling_pirate_male_2_small_default = new URL("halfling-pirate-male-2-small-DWdCKvvJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-pirate-male-2.webp?url
var halfling_pirate_male_2_default = new URL("halfling-pirate-male-2-AOiDx8io.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-samurai-female-1-small.webp?url
var halfling_samurai_female_1_small_default = new URL("halfling-samurai-female-1-small-C4GqTAQJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-samurai-female-1.webp?url
var halfling_samurai_female_1_default = new URL("halfling-samurai-female-1-BEUqfa-P.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-samurai-female-2-small.webp?url
var halfling_samurai_female_2_small_default = new URL("halfling-samurai-female-2-small-Dxugqn7j.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-samurai-female-2.webp?url
var halfling_samurai_female_2_default = new URL("halfling-samurai-female-2-DcP11AAW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-samurai-male-1-small.webp?url
var halfling_samurai_male_1_small_default = new URL("halfling-samurai-male-1-small-BrsVpUsW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-samurai-male-1.webp?url
var halfling_samurai_male_1_default = new URL("halfling-samurai-male-1-BVAPtCjX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-samurai-male-2-small.webp?url
var halfling_samurai_male_2_small_default = new URL("halfling-samurai-male-2-small-BpnekgMp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-samurai-male-2.webp?url
var halfling_samurai_male_2_default = new URL("halfling-samurai-male-2-DkjnXJa_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-sorcerer-female-1-small.webp?url
var halfling_sorcerer_female_1_small_default = new URL("halfling-sorcerer-female-1-small-DpPmC0kc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-sorcerer-female-1.webp?url
var halfling_sorcerer_female_1_default = new URL("halfling-sorcerer-female-1-DI6URYr2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-sorcerer-female-2-small.webp?url
var halfling_sorcerer_female_2_small_default = new URL("halfling-sorcerer-female-2-small-DH7tS0z8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-sorcerer-female-2.webp?url
var halfling_sorcerer_female_2_default = new URL("halfling-sorcerer-female-2-DyEgRS2O.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-sorcerer-male-1-small.webp?url
var halfling_sorcerer_male_1_small_default = new URL("halfling-sorcerer-male-1-small-Dn8qkr9e.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-sorcerer-male-1.webp?url
var halfling_sorcerer_male_1_default = new URL("halfling-sorcerer-male-1-276pZgfs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-sorcerer-male-2-small.webp?url
var halfling_sorcerer_male_2_small_default = new URL("halfling-sorcerer-male-2-small-CNrmj8S-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-sorcerer-male-2.webp?url
var halfling_sorcerer_male_2_default = new URL("halfling-sorcerer-male-2-DF8bi0Ex.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-warrior-female-1-small.webp?url
var halfling_warrior_female_1_small_default = new URL("halfling-warrior-female-1-small-DoUzOL3h.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-warrior-female-1.webp?url
var halfling_warrior_female_1_default = new URL("halfling-warrior-female-1-BjgqzNXT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-warrior-female-2-small.webp?url
var halfling_warrior_female_2_small_default = new URL("halfling-warrior-female-2-small-B8rocTtG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-warrior-female-2.webp?url
var halfling_warrior_female_2_default = new URL("halfling-warrior-female-2-C8celGoN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-warrior-male-1-small.webp?url
var halfling_warrior_male_1_small_default = new URL("halfling-warrior-male-1-small-Bpt4vhbH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-warrior-male-1.webp?url
var halfling_warrior_male_1_default = new URL("halfling-warrior-male-1-Ds9Ij8L8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-warrior-male-2-small.webp?url
var halfling_warrior_male_2_small_default = new URL("halfling-warrior-male-2-small-CFEBn_IE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-warrior-male-2.webp?url
var halfling_warrior_male_2_default = new URL("halfling-warrior-male-2-C5OBM8Az.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-wizard-female-1-small.webp?url
var halfling_wizard_female_1_small_default = new URL("halfling-wizard-female-1-small-B_UhDzec.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-wizard-female-1.webp?url
var halfling_wizard_female_1_default = new URL("halfling-wizard-female-1-DFrQpQw-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-wizard-female-2-small.webp?url
var halfling_wizard_female_2_small_default = new URL("halfling-wizard-female-2-small-BRBfWRl7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-wizard-female-2.webp?url
var halfling_wizard_female_2_default = new URL("halfling-wizard-female-2-Drl8-w-W.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-wizard-male-1-small.webp?url
var halfling_wizard_male_1_small_default = new URL("halfling-wizard-male-1-small-BKaLQ0fC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-wizard-male-1.webp?url
var halfling_wizard_male_1_default = new URL("halfling-wizard-male-1-CHExOmWO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-wizard-male-2-small.webp?url
var halfling_wizard_male_2_small_default = new URL("halfling-wizard-male-2-small-Ldoc_GHP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/halfling-wizard-male-2.webp?url
var halfling_wizard_male_2_default = new URL("halfling-wizard-male-2-B_u0quTf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-assassin-female-1-small.webp?url
var human_assassin_female_1_small_default = new URL("human-assassin-female-1-small-cPyoFB96.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-assassin-female-1.webp?url
var human_assassin_female_1_default = new URL("human-assassin-female-1-CgvtOwST.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-assassin-female-2-small.webp?url
var human_assassin_female_2_small_default = new URL("human-assassin-female-2-small-C5ikgZQz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-assassin-female-2.webp?url
var human_assassin_female_2_default = new URL("human-assassin-female-2-BmJ3J5sy.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-assassin-male-1-small.webp?url
var human_assassin_male_1_small_default = new URL("human-assassin-male-1-small-COASFJA3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-assassin-male-1.webp?url
var human_assassin_male_1_default = new URL("human-assassin-male-1-CmCcmP1U.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-assassin-male-2-small.webp?url
var human_assassin_male_2_small_default = new URL("human-assassin-male-2-small-OYu1zGc1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-assassin-male-2.webp?url
var human_assassin_male_2_default = new URL("human-assassin-male-2-CpDMDHst.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-barbarian-female-1-small.webp?url
var human_barbarian_female_1_small_default = new URL("human-barbarian-female-1-small-BAwa83d5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-barbarian-female-1.webp?url
var human_barbarian_female_1_default = new URL("human-barbarian-female-1-Cay6L44C.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-barbarian-female-2-small.webp?url
var human_barbarian_female_2_small_default = new URL("human-barbarian-female-2-small-CuuUf1uK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-barbarian-female-2.webp?url
var human_barbarian_female_2_default = new URL("human-barbarian-female-2-G6EG9h2n.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-barbarian-male-1-small.webp?url
var human_barbarian_male_1_small_default = new URL("human-barbarian-male-1-small-7673510r.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-barbarian-male-1.webp?url
var human_barbarian_male_1_default = new URL("human-barbarian-male-1-Co0mB_nR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-barbarian-male-2-small.webp?url
var human_barbarian_male_2_small_default = new URL("human-barbarian-male-2-small-Cbt8D0Dj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-barbarian-male-2.webp?url
var human_barbarian_male_2_default = new URL("human-barbarian-male-2-DhiBOffg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-healer-female-1-small.webp?url
var human_healer_female_1_small_default = new URL("human-healer-female-1-small-Bb0fbVBj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-healer-female-1.webp?url
var human_healer_female_1_default = new URL("human-healer-female-1-Dzm5fwPv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-healer-female-2-small.webp?url
var human_healer_female_2_small_default = new URL("human-healer-female-2-small-BNy4a6wA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-healer-female-2.webp?url
var human_healer_female_2_default = new URL("human-healer-female-2-DkhDKJGl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-healer-male-1-small.webp?url
var human_healer_male_1_small_default = new URL("human-healer-male-1-small-wHvjtYDh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-healer-male-1.webp?url
var human_healer_male_1_default = new URL("human-healer-male-1-DDtRiJYj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-healer-male-2-small.webp?url
var human_healer_male_2_small_default = new URL("human-healer-male-2-small-D86sFEg6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-healer-male-2.webp?url
var human_healer_male_2_default = new URL("human-healer-male-2-CUcNJfN1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-knight-female-1-small.webp?url
var human_knight_female_1_small_default = new URL("human-knight-female-1-small-CycyyfyS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-knight-female-1.webp?url
var human_knight_female_1_default = new URL("human-knight-female-1-Bjufz0Sx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-knight-female-2-small.webp?url
var human_knight_female_2_small_default = new URL("human-knight-female-2-small-Mv4MpE35.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-knight-female-2.webp?url
var human_knight_female_2_default = new URL("human-knight-female-2-BnHp-PBQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-knight-male-1-small.webp?url
var human_knight_male_1_small_default = new URL("human-knight-male-1-small-CqY2-dj4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-knight-male-1.webp?url
var human_knight_male_1_default = new URL("human-knight-male-1-DC0HQAlr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-knight-male-2-small.webp?url
var human_knight_male_2_small_default = new URL("human-knight-male-2-small-CKRZItek.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-knight-male-2.webp?url
var human_knight_male_2_default = new URL("human-knight-male-2-DlAKb8uD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-martial-artist-female-1-small.webp?url
var human_martial_artist_female_1_small_default = new URL("human-martial-artist-female-1-small-D0zZJ5pS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-martial-artist-female-1.webp?url
var human_martial_artist_female_1_default = new URL("human-martial-artist-female-1-CqG9RPzY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-martial-artist-female-2-small.webp?url
var human_martial_artist_female_2_small_default = new URL("human-martial-artist-female-2-small-D-pfr4OP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-martial-artist-female-2.webp?url
var human_martial_artist_female_2_default = new URL("human-martial-artist-female-2-DnKLEDkg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-martial-artist-male-1-small.webp?url
var human_martial_artist_male_1_small_default = new URL("human-martial-artist-male-1-small-CTrBgU3C.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-martial-artist-male-1.webp?url
var human_martial_artist_male_1_default = new URL("human-martial-artist-male-1-QPxRYU9A.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-martial-artist-male-2-small.webp?url
var human_martial_artist_male_2_small_default = new URL("human-martial-artist-male-2-small-CwVDVTB1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-martial-artist-male-2.webp?url
var human_martial_artist_male_2_default = new URL("human-martial-artist-male-2-D5ByRj8F.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-necromancer-female-1-small.webp?url
var human_necromancer_female_1_small_default = new URL("human-necromancer-female-1-small-CuR3x9X4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-necromancer-female-1.webp?url
var human_necromancer_female_1_default = new URL("human-necromancer-female-1-BxO-EXOG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-necromancer-female-2-small.webp?url
var human_necromancer_female_2_small_default = new URL("human-necromancer-female-2-small-D9nSEOJ9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-necromancer-female-2.webp?url
var human_necromancer_female_2_default = new URL("human-necromancer-female-2-CgKKMMtr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-necromancer-male-1-small.webp?url
var human_necromancer_male_1_small_default = new URL("human-necromancer-male-1-small-Cunmdw0k.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-necromancer-male-1.webp?url
var human_necromancer_male_1_default = new URL("human-necromancer-male-1-BgrbJmyA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-necromancer-male-2-small.webp?url
var human_necromancer_male_2_small_default = new URL("human-necromancer-male-2-small-DwYIU4EA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-necromancer-male-2.webp?url
var human_necromancer_male_2_default = new URL("human-necromancer-male-2-D0JvDkCP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-pirate-female-1-small.webp?url
var human_pirate_female_1_small_default = new URL("human-pirate-female-1-small-DxtI1HX5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-pirate-female-1.webp?url
var human_pirate_female_1_default = new URL("human-pirate-female-1-pnmUcCVc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-pirate-female-2-small.webp?url
var human_pirate_female_2_small_default = new URL("human-pirate-female-2-small-B7FQ9hhx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-pirate-female-2.webp?url
var human_pirate_female_2_default = new URL("human-pirate-female-2-DCGLvAWO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-pirate-male-1-small.webp?url
var human_pirate_male_1_small_default = new URL("human-pirate-male-1-small-BEW6JYvv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-pirate-male-1.webp?url
var human_pirate_male_1_default = new URL("human-pirate-male-1-ByTzMU7U.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-pirate-male-2-small.webp?url
var human_pirate_male_2_small_default = new URL("human-pirate-male-2-small-B_ETIf-A.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-pirate-male-2.webp?url
var human_pirate_male_2_default = new URL("human-pirate-male-2-DZCSXwPr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-samurai-female-1-small.webp?url
var human_samurai_female_1_small_default = new URL("human-samurai-female-1-small-BxDf_QfH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-samurai-female-1.webp?url
var human_samurai_female_1_default = new URL("human-samurai-female-1-D6Lc_Y26.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-samurai-female-2-small.webp?url
var human_samurai_female_2_small_default = new URL("human-samurai-female-2-small-QBHcgMGx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-samurai-female-2.webp?url
var human_samurai_female_2_default = new URL("human-samurai-female-2-BiK-RpbD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-samurai-male-1-small.webp?url
var human_samurai_male_1_small_default = new URL("human-samurai-male-1-small-jkFKGqmW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-samurai-male-1.webp?url
var human_samurai_male_1_default = new URL("human-samurai-male-1-DDtX6oE_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-samurai-male-2-small.webp?url
var human_samurai_male_2_small_default = new URL("human-samurai-male-2-small-C6GsIsjg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-samurai-male-2.webp?url
var human_samurai_male_2_default = new URL("human-samurai-male-2-BeAsf0dR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-sorcerer-female-1-small.webp?url
var human_sorcerer_female_1_small_default = new URL("human-sorcerer-female-1-small-YUopmJ4P.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-sorcerer-female-1.webp?url
var human_sorcerer_female_1_default = new URL("human-sorcerer-female-1-h8ST4Pt4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-sorcerer-female-2-small.webp?url
var human_sorcerer_female_2_small_default = new URL("human-sorcerer-female-2-small-BL1eNInG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-sorcerer-female-2.webp?url
var human_sorcerer_female_2_default = new URL("human-sorcerer-female-2-C5f8zzqX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-sorcerer-male-1-small.webp?url
var human_sorcerer_male_1_small_default = new URL("human-sorcerer-male-1-small-CmK2CSpv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-sorcerer-male-1.webp?url
var human_sorcerer_male_1_default = new URL("human-sorcerer-male-1-Ds_XZsPs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-sorcerer-male-2-small.webp?url
var human_sorcerer_male_2_small_default = new URL("human-sorcerer-male-2-small-C3syIu64.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-sorcerer-male-2.webp?url
var human_sorcerer_male_2_default = new URL("human-sorcerer-male-2-Dz_aXUKw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-warrior-female-1-small.webp?url
var human_warrior_female_1_small_default = new URL("human-warrior-female-1-small-jLbz3reG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-warrior-female-1.webp?url
var human_warrior_female_1_default = new URL("human-warrior-female-1-DKmluSq8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-warrior-female-2-small.webp?url
var human_warrior_female_2_small_default = new URL("human-warrior-female-2-small-9VnsAUAw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-warrior-female-2.webp?url
var human_warrior_female_2_default = new URL("human-warrior-female-2-Dw2Y3T_E.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-warrior-male-1-small.webp?url
var human_warrior_male_1_small_default = new URL("human-warrior-male-1-small-fdFhYpUy.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-warrior-male-1.webp?url
var human_warrior_male_1_default = new URL("human-warrior-male-1-BMjbGc_p.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-warrior-male-2-small.webp?url
var human_warrior_male_2_small_default = new URL("human-warrior-male-2-small-ckGVZUIT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-warrior-male-2.webp?url
var human_warrior_male_2_default = new URL("human-warrior-male-2-DUlvkkkx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-wizard-female-1-small.webp?url
var human_wizard_female_1_small_default = new URL("human-wizard-female-1-small-BAynYCiR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-wizard-female-1.webp?url
var human_wizard_female_1_default = new URL("human-wizard-female-1-BTdcnQC3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-wizard-female-2-small.webp?url
var human_wizard_female_2_small_default = new URL("human-wizard-female-2-small-DOdbz91Y.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-wizard-female-2.webp?url
var human_wizard_female_2_default = new URL("human-wizard-female-2-Dvzp8Ej5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-wizard-male-1-small.webp?url
var human_wizard_male_1_small_default = new URL("human-wizard-male-1-small-pZBLN3Ze.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-wizard-male-1.webp?url
var human_wizard_male_1_default = new URL("human-wizard-male-1-D1khVOpk.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-wizard-male-2-small.webp?url
var human_wizard_male_2_small_default = new URL("human-wizard-male-2-small-Jpc6UlTt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/human-wizard-male-2.webp?url
var human_wizard_male_2_default = new URL("human-wizard-male-2-gYgYzO9-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-assassin-female-1-small.webp?url
var imp_assassin_female_1_small_default = new URL("imp-assassin-female-1-small-BxcR4esY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-assassin-female-1.webp?url
var imp_assassin_female_1_default = new URL("imp-assassin-female-1-Cy3K3_xD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-assassin-female-2-small.webp?url
var imp_assassin_female_2_small_default = new URL("imp-assassin-female-2-small-BovwwK4I.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-assassin-female-2.webp?url
var imp_assassin_female_2_default = new URL("imp-assassin-female-2-CVq8jVtf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-assassin-male-1-small.webp?url
var imp_assassin_male_1_small_default = new URL("imp-assassin-male-1-small-CSpiQ3tD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-assassin-male-1.webp?url
var imp_assassin_male_1_default = new URL("imp-assassin-male-1-nvGLuQtX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-assassin-male-2-small.webp?url
var imp_assassin_male_2_small_default = new URL("imp-assassin-male-2-small-HFvjIXB8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-assassin-male-2.webp?url
var imp_assassin_male_2_default = new URL("imp-assassin-male-2-Bd_7aoAH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-barbarian-female-1-small.webp?url
var imp_barbarian_female_1_small_default = new URL("imp-barbarian-female-1-small-5x7xFyZT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-barbarian-female-1.webp?url
var imp_barbarian_female_1_default = new URL("imp-barbarian-female-1-CD7ZGQDI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-barbarian-female-2-small.webp?url
var imp_barbarian_female_2_small_default = new URL("imp-barbarian-female-2-small-DXPq6joD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-barbarian-female-2.webp?url
var imp_barbarian_female_2_default = new URL("imp-barbarian-female-2-WSko31FM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-barbarian-male-1-small.webp?url
var imp_barbarian_male_1_small_default = new URL("imp-barbarian-male-1-small-BV49W4rd.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-barbarian-male-1.webp?url
var imp_barbarian_male_1_default = new URL("imp-barbarian-male-1-C8zwygew.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-barbarian-male-2-small.webp?url
var imp_barbarian_male_2_small_default = new URL("imp-barbarian-male-2-small-BOqQAiSe.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-barbarian-male-2.webp?url
var imp_barbarian_male_2_default = new URL("imp-barbarian-male-2-9yep8GAz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-healer-female-1-small.webp?url
var imp_healer_female_1_small_default = new URL("imp-healer-female-1-small-BF-OG32N.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-healer-female-1.webp?url
var imp_healer_female_1_default = new URL("imp-healer-female-1-BOaiDmsj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-healer-female-2-small.webp?url
var imp_healer_female_2_small_default = new URL("imp-healer-female-2-small-JCF08eYa.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-healer-female-2.webp?url
var imp_healer_female_2_default = new URL("imp-healer-female-2-Bln8HxGt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-healer-male-1-small.webp?url
var imp_healer_male_1_small_default = new URL("imp-healer-male-1-small-B9QY1AOj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-healer-male-1.webp?url
var imp_healer_male_1_default = new URL("imp-healer-male-1-D6WAhcA4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-healer-male-2-small.webp?url
var imp_healer_male_2_small_default = new URL("imp-healer-male-2-small-BMzfI57O.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-healer-male-2.webp?url
var imp_healer_male_2_default = new URL("imp-healer-male-2-Box4GBAX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-knight-female-1-small.webp?url
var imp_knight_female_1_small_default = new URL("imp-knight-female-1-small-B9dJFihL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-knight-female-1.webp?url
var imp_knight_female_1_default = new URL("imp-knight-female-1-CTbDqt2a.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-knight-female-2-small.webp?url
var imp_knight_female_2_small_default = new URL("imp-knight-female-2-small-DqwQMO2U.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-knight-female-2.webp?url
var imp_knight_female_2_default = new URL("imp-knight-female-2-dHoIsXSm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-knight-male-1-small.webp?url
var imp_knight_male_1_small_default = new URL("imp-knight-male-1-small-hoUb52CW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-knight-male-1.webp?url
var imp_knight_male_1_default = new URL("imp-knight-male-1-B4U1rkQE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-knight-male-2-small.webp?url
var imp_knight_male_2_small_default = new URL("imp-knight-male-2-small-V_0RI6sr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-knight-male-2.webp?url
var imp_knight_male_2_default = new URL("imp-knight-male-2-36Wpews_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-martial-artist-female-1-small.webp?url
var imp_martial_artist_female_1_small_default = new URL("imp-martial-artist-female-1-small-s51MkQU8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-martial-artist-female-1.webp?url
var imp_martial_artist_female_1_default = new URL("imp-martial-artist-female-1-hrEpJaLU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-martial-artist-female-2-small.webp?url
var imp_martial_artist_female_2_small_default = new URL("imp-martial-artist-female-2-small-ClbQpRzc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-martial-artist-female-2.webp?url
var imp_martial_artist_female_2_default = new URL("imp-martial-artist-female-2-B_Kd1pU9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-martial-artist-male-1-small.webp?url
var imp_martial_artist_male_1_small_default = new URL("imp-martial-artist-male-1-small-DCbVDoON.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-martial-artist-male-1.webp?url
var imp_martial_artist_male_1_default = new URL("imp-martial-artist-male-1-DxB1rgMj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-martial-artist-male-2-small.webp?url
var imp_martial_artist_male_2_small_default = new URL("imp-martial-artist-male-2-small-DS0Id2df.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-martial-artist-male-2.webp?url
var imp_martial_artist_male_2_default = new URL("imp-martial-artist-male-2-oqCrXUEp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-necromancer-female-1-small.webp?url
var imp_necromancer_female_1_small_default = new URL("imp-necromancer-female-1-small-mpK1KWA7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-necromancer-female-1.webp?url
var imp_necromancer_female_1_default = new URL("imp-necromancer-female-1-D9grfHzq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-necromancer-female-2-small.webp?url
var imp_necromancer_female_2_small_default = new URL("imp-necromancer-female-2-small-CHOVqd5J.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-necromancer-female-2.webp?url
var imp_necromancer_female_2_default = new URL("imp-necromancer-female-2-o5w6BZCk.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-necromancer-male-1-small.webp?url
var imp_necromancer_male_1_small_default = new URL("imp-necromancer-male-1-small-D01iMLrQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-necromancer-male-1.webp?url
var imp_necromancer_male_1_default = new URL("imp-necromancer-male-1-BMWcCnpr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-necromancer-male-2-small.webp?url
var imp_necromancer_male_2_small_default = new URL("imp-necromancer-male-2-small-Chafzgxk.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-necromancer-male-2.webp?url
var imp_necromancer_male_2_default = new URL("imp-necromancer-male-2-BJknwrPI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-pirate-female-1-small.webp?url
var imp_pirate_female_1_small_default = new URL("imp-pirate-female-1-small-Cg-s4wCR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-pirate-female-1.webp?url
var imp_pirate_female_1_default = new URL("imp-pirate-female-1-BV5RBz2g.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-pirate-female-2-small.webp?url
var imp_pirate_female_2_small_default = new URL("imp-pirate-female-2-small-DuYWN_xk.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-pirate-female-2.webp?url
var imp_pirate_female_2_default = new URL("imp-pirate-female-2-DuUsW-mL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-pirate-male-1-small.webp?url
var imp_pirate_male_1_small_default = new URL("imp-pirate-male-1-small-CeHeibC6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-pirate-male-1.webp?url
var imp_pirate_male_1_default = new URL("imp-pirate-male-1-B_ZzFG9f.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-pirate-male-2-small.webp?url
var imp_pirate_male_2_small_default = new URL("imp-pirate-male-2-small-CY5JcVkV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-pirate-male-2.webp?url
var imp_pirate_male_2_default = new URL("imp-pirate-male-2-Cg4TE9Vo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-samurai-female-1-small.webp?url
var imp_samurai_female_1_small_default = new URL("imp-samurai-female-1-small-BqcK71KD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-samurai-female-1.webp?url
var imp_samurai_female_1_default = new URL("imp-samurai-female-1-CaW9vPyZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-samurai-female-2-small.webp?url
var imp_samurai_female_2_small_default = new URL("imp-samurai-female-2-small-BrJEToJv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-samurai-female-2.webp?url
var imp_samurai_female_2_default = new URL("imp-samurai-female-2-yDuMLGUg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-samurai-male-1-small.webp?url
var imp_samurai_male_1_small_default = new URL("imp-samurai-male-1-small-BGB-7RD4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-samurai-male-1.webp?url
var imp_samurai_male_1_default = new URL("imp-samurai-male-1-CHSwTXgU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-samurai-male-2-small.webp?url
var imp_samurai_male_2_small_default = new URL("imp-samurai-male-2-small-DXwsfS0M.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-samurai-male-2.webp?url
var imp_samurai_male_2_default = new URL("imp-samurai-male-2-CgkdHuID.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-sorcerer-female-1-small.webp?url
var imp_sorcerer_female_1_small_default = new URL("imp-sorcerer-female-1-small-Cfn6r0ZB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-sorcerer-female-1.webp?url
var imp_sorcerer_female_1_default = new URL("imp-sorcerer-female-1-DE1kcq_5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-sorcerer-female-2-small.webp?url
var imp_sorcerer_female_2_small_default = new URL("imp-sorcerer-female-2-small-BZcjTHSG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-sorcerer-female-2.webp?url
var imp_sorcerer_female_2_default = new URL("imp-sorcerer-female-2-BdNiWp-9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-sorcerer-male-1-small.webp?url
var imp_sorcerer_male_1_small_default = new URL("imp-sorcerer-male-1-small-3qRg_JM_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-sorcerer-male-1.webp?url
var imp_sorcerer_male_1_default = new URL("imp-sorcerer-male-1-gIGuJXV6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-sorcerer-male-2-small.webp?url
var imp_sorcerer_male_2_small_default = new URL("imp-sorcerer-male-2-small-B6CpPRmc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-sorcerer-male-2.webp?url
var imp_sorcerer_male_2_default = new URL("imp-sorcerer-male-2-CAEBJIw0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-warrior-female-1-small.webp?url
var imp_warrior_female_1_small_default = new URL("imp-warrior-female-1-small-k6T3DB7Q.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-warrior-female-1.webp?url
var imp_warrior_female_1_default = new URL("imp-warrior-female-1-DwHaIR2A.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-warrior-female-2-small.webp?url
var imp_warrior_female_2_small_default = new URL("imp-warrior-female-2-small-C1l4rq6n.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-warrior-female-2.webp?url
var imp_warrior_female_2_default = new URL("imp-warrior-female-2-6x7RoYrs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-warrior-male-1-small.webp?url
var imp_warrior_male_1_small_default = new URL("imp-warrior-male-1-small-jszsL4uv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-warrior-male-1.webp?url
var imp_warrior_male_1_default = new URL("imp-warrior-male-1-_y292QqI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-warrior-male-2-small.webp?url
var imp_warrior_male_2_small_default = new URL("imp-warrior-male-2-small-kfKtRlAE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-warrior-male-2.webp?url
var imp_warrior_male_2_default = new URL("imp-warrior-male-2-BF-YR7fu.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-wizard-female-1-small.webp?url
var imp_wizard_female_1_small_default = new URL("imp-wizard-female-1-small-BAXrUHLL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-wizard-female-1.webp?url
var imp_wizard_female_1_default = new URL("imp-wizard-female-1-CkwCpAP4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-wizard-female-2-small.webp?url
var imp_wizard_female_2_small_default = new URL("imp-wizard-female-2-small-LWXAT94s.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-wizard-female-2.webp?url
var imp_wizard_female_2_default = new URL("imp-wizard-female-2-BirHmLSt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-wizard-male-1-small.webp?url
var imp_wizard_male_1_small_default = new URL("imp-wizard-male-1-small-DF-Kd3Zz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-wizard-male-1.webp?url
var imp_wizard_male_1_default = new URL("imp-wizard-male-1-pI3McMT0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-wizard-male-2-small.webp?url
var imp_wizard_male_2_small_default = new URL("imp-wizard-male-2-small-B7OjV3sx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/imp-wizard-male-2.webp?url
var imp_wizard_male_2_default = new URL("imp-wizard-male-2-D4L0Vjjr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-assassin-female-1-small.webp?url
var minotaur_assassin_female_1_small_default = new URL("minotaur-assassin-female-1-small-Bahh1YDF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-assassin-female-1.webp?url
var minotaur_assassin_female_1_default = new URL("minotaur-assassin-female-1-DTPl0UVo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-assassin-female-2-small.webp?url
var minotaur_assassin_female_2_small_default = new URL("minotaur-assassin-female-2-small-Dt7hTpkt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-assassin-female-2.webp?url
var minotaur_assassin_female_2_default = new URL("minotaur-assassin-female-2-Cmwfnj2U.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-assassin-male-1-small.webp?url
var minotaur_assassin_male_1_small_default = new URL("minotaur-assassin-male-1-small-C-diXBPO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-assassin-male-1.webp?url
var minotaur_assassin_male_1_default = new URL("minotaur-assassin-male-1-CYUl423_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-assassin-male-2-small.webp?url
var minotaur_assassin_male_2_small_default = new URL("minotaur-assassin-male-2-small-DVOYFs37.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-assassin-male-2.webp?url
var minotaur_assassin_male_2_default = new URL("minotaur-assassin-male-2-B8JgV8ac.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-barbarian-female-1-small.webp?url
var minotaur_barbarian_female_1_small_default = new URL("minotaur-barbarian-female-1-small-CAXjkTZh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-barbarian-female-1.webp?url
var minotaur_barbarian_female_1_default = new URL("minotaur-barbarian-female-1-Ct4jOVeP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-barbarian-female-2-small.webp?url
var minotaur_barbarian_female_2_small_default = new URL("minotaur-barbarian-female-2-small-BQprXCKe.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-barbarian-female-2.webp?url
var minotaur_barbarian_female_2_default = new URL("minotaur-barbarian-female-2-i8k55Ny8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-barbarian-male-1-small.webp?url
var minotaur_barbarian_male_1_small_default = new URL("minotaur-barbarian-male-1-small-D3TywwyC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-barbarian-male-1.webp?url
var minotaur_barbarian_male_1_default = new URL("minotaur-barbarian-male-1-4Ik9NQsw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-barbarian-male-2-small.webp?url
var minotaur_barbarian_male_2_small_default = new URL("minotaur-barbarian-male-2-small-D1pH2neh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-barbarian-male-2.webp?url
var minotaur_barbarian_male_2_default = new URL("minotaur-barbarian-male-2-B0sh_Jy2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-healer-female-1-small.webp?url
var minotaur_healer_female_1_small_default = new URL("minotaur-healer-female-1-small-BNE57azd.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-healer-female-1.webp?url
var minotaur_healer_female_1_default = new URL("minotaur-healer-female-1-sCsQLpni.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-healer-female-2-small.webp?url
var minotaur_healer_female_2_small_default = new URL("minotaur-healer-female-2-small-ChWhu7Ln.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-healer-female-2.webp?url
var minotaur_healer_female_2_default = new URL("minotaur-healer-female-2-1DMLR8cf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-healer-male-1-small.webp?url
var minotaur_healer_male_1_small_default = new URL("minotaur-healer-male-1-small-CqrRcoNi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-healer-male-1.webp?url
var minotaur_healer_male_1_default = new URL("minotaur-healer-male-1-5RnnFgi9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-healer-male-2-small.webp?url
var minotaur_healer_male_2_small_default = new URL("minotaur-healer-male-2-small-8rQN8a2S.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-healer-male-2.webp?url
var minotaur_healer_male_2_default = new URL("minotaur-healer-male-2-DV0pnQzz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-knight-female-1-small.webp?url
var minotaur_knight_female_1_small_default = new URL("minotaur-knight-female-1-small-DFrpqPj-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-knight-female-1.webp?url
var minotaur_knight_female_1_default = new URL("minotaur-knight-female-1-CH9WZdEo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-knight-female-2-small.webp?url
var minotaur_knight_female_2_small_default = new URL("minotaur-knight-female-2-small-BXJKgePO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-knight-female-2.webp?url
var minotaur_knight_female_2_default = new URL("minotaur-knight-female-2-D_0AHCEZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-knight-male-1-small.webp?url
var minotaur_knight_male_1_small_default = new URL("minotaur-knight-male-1-small-2uTMa553.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-knight-male-1.webp?url
var minotaur_knight_male_1_default = new URL("minotaur-knight-male-1-C1gVKfv7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-knight-male-2-small.webp?url
var minotaur_knight_male_2_small_default = new URL("minotaur-knight-male-2-small-BqEPeDMe.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-knight-male-2.webp?url
var minotaur_knight_male_2_default = new URL("minotaur-knight-male-2-Bqkm4L-p.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-martial-artist-female-1-small.webp?url
var minotaur_martial_artist_female_1_small_default = new URL("minotaur-martial-artist-female-1-small-BXs3hAuB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-martial-artist-female-1.webp?url
var minotaur_martial_artist_female_1_default = new URL("minotaur-martial-artist-female-1-0jnfu1oi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-martial-artist-female-2-small.webp?url
var minotaur_martial_artist_female_2_small_default = new URL("minotaur-martial-artist-female-2-small-BiRs09yd.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-martial-artist-female-2.webp?url
var minotaur_martial_artist_female_2_default = new URL("minotaur-martial-artist-female-2-txUeTPKR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-martial-artist-male-1-small.webp?url
var minotaur_martial_artist_male_1_small_default = new URL("minotaur-martial-artist-male-1-small-BU-brvWv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-martial-artist-male-1.webp?url
var minotaur_martial_artist_male_1_default = new URL("minotaur-martial-artist-male-1-IuVKDnVL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-martial-artist-male-2-small.webp?url
var minotaur_martial_artist_male_2_small_default = new URL("minotaur-martial-artist-male-2-small-Dfvso8dX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-martial-artist-male-2.webp?url
var minotaur_martial_artist_male_2_default = new URL("minotaur-martial-artist-male-2-DmukIYEM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-necromancer-female-1-small.webp?url
var minotaur_necromancer_female_1_small_default = new URL("minotaur-necromancer-female-1-small-CRA8ogK6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-necromancer-female-1.webp?url
var minotaur_necromancer_female_1_default = new URL("minotaur-necromancer-female-1-Bbl2DEqU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-necromancer-female-2-small.webp?url
var minotaur_necromancer_female_2_small_default = new URL("minotaur-necromancer-female-2-small-BUj12Zok.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-necromancer-female-2.webp?url
var minotaur_necromancer_female_2_default = new URL("minotaur-necromancer-female-2-D1hySggV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-necromancer-male-1-small.webp?url
var minotaur_necromancer_male_1_small_default = new URL("minotaur-necromancer-male-1-small-BqWAMnAS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-necromancer-male-1.webp?url
var minotaur_necromancer_male_1_default = new URL("minotaur-necromancer-male-1-zAJXes7p.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-necromancer-male-2-small.webp?url
var minotaur_necromancer_male_2_small_default = new URL("minotaur-necromancer-male-2-small-BSizAr7K.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-necromancer-male-2.webp?url
var minotaur_necromancer_male_2_default = new URL("minotaur-necromancer-male-2-CljF2J4g.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-pirate-female-1-small.webp?url
var minotaur_pirate_female_1_small_default = new URL("minotaur-pirate-female-1-small-ClrS2G1k.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-pirate-female-1.webp?url
var minotaur_pirate_female_1_default = new URL("minotaur-pirate-female-1-yW5ztWHq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-pirate-female-2-small.webp?url
var minotaur_pirate_female_2_small_default = new URL("minotaur-pirate-female-2-small-B_FczTOb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-pirate-female-2.webp?url
var minotaur_pirate_female_2_default = new URL("minotaur-pirate-female-2-BjUsZkhj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-pirate-male-1-small.webp?url
var minotaur_pirate_male_1_small_default = new URL("minotaur-pirate-male-1-small-D0EuUf3v.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-pirate-male-1.webp?url
var minotaur_pirate_male_1_default = new URL("minotaur-pirate-male-1-CpdgCpQS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-pirate-male-2-small.webp?url
var minotaur_pirate_male_2_small_default = new URL("minotaur-pirate-male-2-small-BPUafc1a.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-pirate-male-2.webp?url
var minotaur_pirate_male_2_default = new URL("minotaur-pirate-male-2-DaBCdqQx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-samurai-female-1-small.webp?url
var minotaur_samurai_female_1_small_default = new URL("minotaur-samurai-female-1-small-CLZFxyqX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-samurai-female-1.webp?url
var minotaur_samurai_female_1_default = new URL("minotaur-samurai-female-1-NtV0Wypb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-samurai-female-2-small.webp?url
var minotaur_samurai_female_2_small_default = new URL("minotaur-samurai-female-2-small-B96AgK9I.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-samurai-female-2.webp?url
var minotaur_samurai_female_2_default = new URL("minotaur-samurai-female-2-ByPE-yBh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-samurai-male-1-small.webp?url
var minotaur_samurai_male_1_small_default = new URL("minotaur-samurai-male-1-small-BNJzn36r.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-samurai-male-1.webp?url
var minotaur_samurai_male_1_default = new URL("minotaur-samurai-male-1-BoqASbrB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-samurai-male-2-small.webp?url
var minotaur_samurai_male_2_small_default = new URL("minotaur-samurai-male-2-small-CooIdqF4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-samurai-male-2.webp?url
var minotaur_samurai_male_2_default = new URL("minotaur-samurai-male-2-D0Y8RDbf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-sorcerer-female-1-small.webp?url
var minotaur_sorcerer_female_1_small_default = new URL("minotaur-sorcerer-female-1-small-BvMQWVg3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-sorcerer-female-1.webp?url
var minotaur_sorcerer_female_1_default = new URL("minotaur-sorcerer-female-1-DaR3ozDt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-sorcerer-female-2-small.webp?url
var minotaur_sorcerer_female_2_small_default = new URL("minotaur-sorcerer-female-2-small-COFf29m4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-sorcerer-female-2.webp?url
var minotaur_sorcerer_female_2_default = new URL("minotaur-sorcerer-female-2-BAwTh1Xb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-sorcerer-male-1-small.webp?url
var minotaur_sorcerer_male_1_small_default = new URL("minotaur-sorcerer-male-1-small-BFV9jRyM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-sorcerer-male-1.webp?url
var minotaur_sorcerer_male_1_default = new URL("minotaur-sorcerer-male-1-IpTQ5SqN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-sorcerer-male-2-small.webp?url
var minotaur_sorcerer_male_2_small_default = new URL("minotaur-sorcerer-male-2-small-zGwO-29L.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-sorcerer-male-2.webp?url
var minotaur_sorcerer_male_2_default = new URL("minotaur-sorcerer-male-2-CBRWJTGr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-warrior-female-1-small.webp?url
var minotaur_warrior_female_1_small_default = new URL("minotaur-warrior-female-1-small-DKexojDB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-warrior-female-1.webp?url
var minotaur_warrior_female_1_default = new URL("minotaur-warrior-female-1-B-AkWdn7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-warrior-female-2-small.webp?url
var minotaur_warrior_female_2_small_default = new URL("minotaur-warrior-female-2-small-CMzHQ13C.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-warrior-female-2.webp?url
var minotaur_warrior_female_2_default = new URL("minotaur-warrior-female-2-pbd-rsX5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-warrior-male-1-small.webp?url
var minotaur_warrior_male_1_small_default = new URL("minotaur-warrior-male-1-small-0MdLskM0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-warrior-male-1.webp?url
var minotaur_warrior_male_1_default = new URL("minotaur-warrior-male-1-C7_Q5-2a.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-warrior-male-2-small.webp?url
var minotaur_warrior_male_2_small_default = new URL("minotaur-warrior-male-2-small-aIHC-UyF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-warrior-male-2.webp?url
var minotaur_warrior_male_2_default = new URL("minotaur-warrior-male-2-BFaZImAd.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-wizard-female-1-small.webp?url
var minotaur_wizard_female_1_small_default = new URL("minotaur-wizard-female-1-small-UMHZcVnG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-wizard-female-1.webp?url
var minotaur_wizard_female_1_default = new URL("minotaur-wizard-female-1-fiG-LjIL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-wizard-female-2-small.webp?url
var minotaur_wizard_female_2_small_default = new URL("minotaur-wizard-female-2-small-BIYIBrGP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-wizard-female-2.webp?url
var minotaur_wizard_female_2_default = new URL("minotaur-wizard-female-2-p6-grllj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-wizard-male-1-small.webp?url
var minotaur_wizard_male_1_small_default = new URL("minotaur-wizard-male-1-small-DkdBaKv8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-wizard-male-1.webp?url
var minotaur_wizard_male_1_default = new URL("minotaur-wizard-male-1-DBY9qkVp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-wizard-male-2-small.webp?url
var minotaur_wizard_male_2_small_default = new URL("minotaur-wizard-male-2-small-CEpp-TLq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/minotaur-wizard-male-2.webp?url
var minotaur_wizard_male_2_default = new URL("minotaur-wizard-male-2-BKJZKjgv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-assassin-female-1-small.webp?url
var muya_assassin_female_1_small_default = new URL("muya-assassin-female-1-small-jASCJkCC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-assassin-female-1.webp?url
var muya_assassin_female_1_default = new URL("muya-assassin-female-1-DYRhAI7P.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-assassin-female-2-small.webp?url
var muya_assassin_female_2_small_default = new URL("muya-assassin-female-2-small-DwIJibTF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-assassin-female-2.webp?url
var muya_assassin_female_2_default = new URL("muya-assassin-female-2-CP18FhDy.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-assassin-male-1-small.webp?url
var muya_assassin_male_1_small_default = new URL("muya-assassin-male-1-small-Co5vJe3t.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-assassin-male-1.webp?url
var muya_assassin_male_1_default = new URL("muya-assassin-male-1-Bxqhe101.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-assassin-male-2-small.webp?url
var muya_assassin_male_2_small_default = new URL("muya-assassin-male-2-small-DIYXRvB0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-assassin-male-2.webp?url
var muya_assassin_male_2_default = new URL("muya-assassin-male-2-D-skppj-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-barbarian-female-1-small.webp?url
var muya_barbarian_female_1_small_default = new URL("muya-barbarian-female-1-small-Dm2-U33X.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-barbarian-female-1.webp?url
var muya_barbarian_female_1_default = new URL("muya-barbarian-female-1-COmsN_Ph.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-barbarian-female-2-small.webp?url
var muya_barbarian_female_2_small_default = new URL("muya-barbarian-female-2-small-JeSkCWmB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-barbarian-female-2.webp?url
var muya_barbarian_female_2_default = new URL("muya-barbarian-female-2-BjkzxnJz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-barbarian-male-1-small.webp?url
var muya_barbarian_male_1_small_default = new URL("muya-barbarian-male-1-small-QI1SFYLT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-barbarian-male-1.webp?url
var muya_barbarian_male_1_default = new URL("muya-barbarian-male-1-DmfakRse.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-barbarian-male-2-small.webp?url
var muya_barbarian_male_2_small_default = new URL("muya-barbarian-male-2-small-Cr9EnaQp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-barbarian-male-2.webp?url
var muya_barbarian_male_2_default = new URL("muya-barbarian-male-2-CW3BnOW4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-healer-female-1-small.webp?url
var muya_healer_female_1_small_default = new URL("muya-healer-female-1-small-BIgT_SL5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-healer-female-1.webp?url
var muya_healer_female_1_default = new URL("muya-healer-female-1-BXNR1dUP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-healer-female-2-small.webp?url
var muya_healer_female_2_small_default = new URL("muya-healer-female-2-small-BMSH0YZH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-healer-female-2.webp?url
var muya_healer_female_2_default = new URL("muya-healer-female-2-DE9fnYca.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-healer-male-1-small.webp?url
var muya_healer_male_1_small_default = new URL("muya-healer-male-1-small-KjbEy2Ei.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-healer-male-1.webp?url
var muya_healer_male_1_default = new URL("muya-healer-male-1-BbsuRxUn.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-healer-male-2-small.webp?url
var muya_healer_male_2_small_default = new URL("muya-healer-male-2-small-zF8sCCYe.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-healer-male-2.webp?url
var muya_healer_male_2_default = new URL("muya-healer-male-2-BIfiZ8eo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-knight-female-1-small.webp?url
var muya_knight_female_1_small_default = new URL("muya-knight-female-1-small-C9Z_Nir_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-knight-female-1.webp?url
var muya_knight_female_1_default = new URL("muya-knight-female-1-DpBG3YoE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-knight-female-2-small.webp?url
var muya_knight_female_2_small_default = new URL("muya-knight-female-2-small-Cszv_GJv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-knight-female-2.webp?url
var muya_knight_female_2_default = new URL("muya-knight-female-2-BQqr7VFj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-knight-male-1-small.webp?url
var muya_knight_male_1_small_default = new URL("muya-knight-male-1-small-B2IEcehK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-knight-male-1.webp?url
var muya_knight_male_1_default = new URL("muya-knight-male-1-dFYx2b8e.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-knight-male-2-small.webp?url
var muya_knight_male_2_small_default = new URL("muya-knight-male-2-small-Bq1cfbb7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-knight-male-2.webp?url
var muya_knight_male_2_default = new URL("muya-knight-male-2-BRlQYJk-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-martial-artist-female-1-small.webp?url
var muya_martial_artist_female_1_small_default = new URL("muya-martial-artist-female-1-small-Dqxqc82Z.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-martial-artist-female-1.webp?url
var muya_martial_artist_female_1_default = new URL("muya-martial-artist-female-1-C1mdy5j4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-martial-artist-female-2-small.webp?url
var muya_martial_artist_female_2_small_default = new URL("muya-martial-artist-female-2-small-DYlLiigv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-martial-artist-female-2.webp?url
var muya_martial_artist_female_2_default = new URL("muya-martial-artist-female-2-DDwcqPlL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-martial-artist-male-1-small.webp?url
var muya_martial_artist_male_1_small_default = new URL("muya-martial-artist-male-1-small-Cz67LMDj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-martial-artist-male-1.webp?url
var muya_martial_artist_male_1_default = new URL("muya-martial-artist-male-1-U_KmVp7u.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-martial-artist-male-2-small.webp?url
var muya_martial_artist_male_2_small_default = new URL("muya-martial-artist-male-2-small-0vcqkasX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-martial-artist-male-2.webp?url
var muya_martial_artist_male_2_default = new URL("muya-martial-artist-male-2-Dz5E9cTt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-necromancer-female-1-small.webp?url
var muya_necromancer_female_1_small_default = new URL("muya-necromancer-female-1-small-UqhPJeA8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-necromancer-female-1.webp?url
var muya_necromancer_female_1_default = new URL("muya-necromancer-female-1-CHkuDu3X.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-necromancer-female-2-small.webp?url
var muya_necromancer_female_2_small_default = new URL("muya-necromancer-female-2-small-CHnKKJtO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-necromancer-female-2.webp?url
var muya_necromancer_female_2_default = new URL("muya-necromancer-female-2-DnN4_AXE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-necromancer-male-1-small.webp?url
var muya_necromancer_male_1_small_default = new URL("muya-necromancer-male-1-small-AgFYnaWS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-necromancer-male-1.webp?url
var muya_necromancer_male_1_default = new URL("muya-necromancer-male-1-BrMPWaa5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-necromancer-male-2-small.webp?url
var muya_necromancer_male_2_small_default = new URL("muya-necromancer-male-2-small-DHa42Rv7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-necromancer-male-2.webp?url
var muya_necromancer_male_2_default = new URL("muya-necromancer-male-2-DAehTw3D.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-pirate-female-1-small.webp?url
var muya_pirate_female_1_small_default = new URL("muya-pirate-female-1-small-DH_DcWS6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-pirate-female-1.webp?url
var muya_pirate_female_1_default = new URL("muya-pirate-female-1-YDmESWvB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-pirate-female-2-small.webp?url
var muya_pirate_female_2_small_default = new URL("muya-pirate-female-2-small-qCH41cOP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-pirate-female-2.webp?url
var muya_pirate_female_2_default = new URL("muya-pirate-female-2-Dmn8DCTN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-pirate-male-1-small.webp?url
var muya_pirate_male_1_small_default = new URL("muya-pirate-male-1-small-BEYJbCd0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-pirate-male-1.webp?url
var muya_pirate_male_1_default = new URL("muya-pirate-male-1-kjeBT9Vj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-pirate-male-2-small.webp?url
var muya_pirate_male_2_small_default = new URL("muya-pirate-male-2-small-BN-9y2e-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-pirate-male-2.webp?url
var muya_pirate_male_2_default = new URL("muya-pirate-male-2-CjTXDuto.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-samurai-female-1-small.webp?url
var muya_samurai_female_1_small_default = new URL("muya-samurai-female-1-small-E1lgDQ10.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-samurai-female-1.webp?url
var muya_samurai_female_1_default = new URL("muya-samurai-female-1-DvS0jKfD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-samurai-female-2-small.webp?url
var muya_samurai_female_2_small_default = new URL("muya-samurai-female-2-small-BSA6ONbj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-samurai-female-2.webp?url
var muya_samurai_female_2_default = new URL("muya-samurai-female-2-Ccqmy4qz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-samurai-male-1-small.webp?url
var muya_samurai_male_1_small_default = new URL("muya-samurai-male-1-small-xthE2oDT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-samurai-male-1.webp?url
var muya_samurai_male_1_default = new URL("muya-samurai-male-1-B4MPojpX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-samurai-male-2-small.webp?url
var muya_samurai_male_2_small_default = new URL("muya-samurai-male-2-small-CUsJqm-O.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-samurai-male-2.webp?url
var muya_samurai_male_2_default = new URL("muya-samurai-male-2-BUtytuWT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-sorcerer-female-1-small.webp?url
var muya_sorcerer_female_1_small_default = new URL("muya-sorcerer-female-1-small-BwSlRjVH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-sorcerer-female-1.webp?url
var muya_sorcerer_female_1_default = new URL("muya-sorcerer-female-1-DZF30Lhw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-sorcerer-female-2-small.webp?url
var muya_sorcerer_female_2_small_default = new URL("muya-sorcerer-female-2-small-8FKkuISV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-sorcerer-female-2.webp?url
var muya_sorcerer_female_2_default = new URL("muya-sorcerer-female-2-CfIrKQek.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-sorcerer-male-1-small.webp?url
var muya_sorcerer_male_1_small_default = new URL("muya-sorcerer-male-1-small-BKlhpj0K.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-sorcerer-male-1.webp?url
var muya_sorcerer_male_1_default = new URL("muya-sorcerer-male-1-D9CIyDNC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-sorcerer-male-2-small.webp?url
var muya_sorcerer_male_2_small_default = new URL("muya-sorcerer-male-2-small-iaTDsNcL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-sorcerer-male-2.webp?url
var muya_sorcerer_male_2_default = new URL("muya-sorcerer-male-2-C8SZZP2q.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-warrior-female-1-small.webp?url
var muya_warrior_female_1_small_default = new URL("muya-warrior-female-1-small-CCHpnoL9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-warrior-female-1.webp?url
var muya_warrior_female_1_default = new URL("muya-warrior-female-1-CQO0leqH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-warrior-female-2-small.webp?url
var muya_warrior_female_2_small_default = new URL("muya-warrior-female-2-small-CEViJEET.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-warrior-female-2.webp?url
var muya_warrior_female_2_default = new URL("muya-warrior-female-2-REF2LUG-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-warrior-male-1-small.webp?url
var muya_warrior_male_1_small_default = new URL("muya-warrior-male-1-small-DnzGdXnI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-warrior-male-1.webp?url
var muya_warrior_male_1_default = new URL("muya-warrior-male-1-Bw3oXIoI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-warrior-male-2-small.webp?url
var muya_warrior_male_2_small_default = new URL("muya-warrior-male-2-small-CyQZ6xey.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-warrior-male-2.webp?url
var muya_warrior_male_2_default = new URL("muya-warrior-male-2-B13DdZCM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-wizard-female-1-small.webp?url
var muya_wizard_female_1_small_default = new URL("muya-wizard-female-1-small-C4-ZNegd.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-wizard-female-1.webp?url
var muya_wizard_female_1_default = new URL("muya-wizard-female-1-DMA1S1Dd.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-wizard-female-2-small.webp?url
var muya_wizard_female_2_small_default = new URL("muya-wizard-female-2-small-UUENcGeV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-wizard-female-2.webp?url
var muya_wizard_female_2_default = new URL("muya-wizard-female-2-DxmXo3d0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-wizard-male-1-small.webp?url
var muya_wizard_male_1_small_default = new URL("muya-wizard-male-1-small-BPOk0fme.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-wizard-male-1.webp?url
var muya_wizard_male_1_default = new URL("muya-wizard-male-1-r0F6hUD0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-wizard-male-2-small.webp?url
var muya_wizard_male_2_small_default = new URL("muya-wizard-male-2-small-BSBmQBTI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/muya-wizard-male-2.webp?url
var muya_wizard_male_2_default = new URL("muya-wizard-male-2-D-zSltdQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-assassin-female-1-small.webp?url
var orc_assassin_female_1_small_default = new URL("orc-assassin-female-1-small-CJBffk7L.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-assassin-female-1.webp?url
var orc_assassin_female_1_default = new URL("orc-assassin-female-1-BfG1ib6F.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-assassin-female-2-small.webp?url
var orc_assassin_female_2_small_default = new URL("orc-assassin-female-2-small-C6_cawAS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-assassin-female-2.webp?url
var orc_assassin_female_2_default = new URL("orc-assassin-female-2-BC7pIGaJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-assassin-male-1-small.webp?url
var orc_assassin_male_1_small_default = new URL("orc-assassin-male-1-small-CjWNd-PP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-assassin-male-1.webp?url
var orc_assassin_male_1_default = new URL("orc-assassin-male-1-vc2-lmz7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-assassin-male-2-small.webp?url
var orc_assassin_male_2_small_default = new URL("orc-assassin-male-2-small-_bgMUY7D.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-assassin-male-2.webp?url
var orc_assassin_male_2_default = new URL("orc-assassin-male-2-DLdIixWF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-barbarian-female-1-small.webp?url
var orc_barbarian_female_1_small_default = new URL("orc-barbarian-female-1-small-7r1S_x0g.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-barbarian-female-1.webp?url
var orc_barbarian_female_1_default = new URL("orc-barbarian-female-1-B203OMLs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-barbarian-female-2-small.webp?url
var orc_barbarian_female_2_small_default = new URL("orc-barbarian-female-2-small-D0Q5rJ_n.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-barbarian-female-2.webp?url
var orc_barbarian_female_2_default = new URL("orc-barbarian-female-2-qIrvb5T6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-barbarian-male-1-small.webp?url
var orc_barbarian_male_1_small_default = new URL("orc-barbarian-male-1-small-CUmOVNkj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-barbarian-male-1.webp?url
var orc_barbarian_male_1_default = new URL("orc-barbarian-male-1-COwHaxyU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-barbarian-male-2-small.webp?url
var orc_barbarian_male_2_small_default = new URL("orc-barbarian-male-2-small-DMSz_GyY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-barbarian-male-2.webp?url
var orc_barbarian_male_2_default = new URL("orc-barbarian-male-2-2RGM2Zyw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-healer-female-1-small.webp?url
var orc_healer_female_1_small_default = new URL("orc-healer-female-1-small-3hNRJceo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-healer-female-1.webp?url
var orc_healer_female_1_default = new URL("orc-healer-female-1-B4ZIlzGo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-healer-female-2-small.webp?url
var orc_healer_female_2_small_default = new URL("orc-healer-female-2-small-DA8Rcc3B.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-healer-female-2.webp?url
var orc_healer_female_2_default = new URL("orc-healer-female-2-BLgG8ZoA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-healer-male-1-small.webp?url
var orc_healer_male_1_small_default = new URL("orc-healer-male-1-small-SM5vUGSA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-healer-male-1.webp?url
var orc_healer_male_1_default = new URL("orc-healer-male-1-CuD86Qxf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-healer-male-2-small.webp?url
var orc_healer_male_2_small_default = new URL("orc-healer-male-2-small-CyMtVV82.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-healer-male-2.webp?url
var orc_healer_male_2_default = new URL("orc-healer-male-2-C-LF8D6B.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-knight-female-1-small.webp?url
var orc_knight_female_1_small_default = new URL("orc-knight-female-1-small-CKOoHtJZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-knight-female-1.webp?url
var orc_knight_female_1_default = new URL("orc-knight-female-1-BCQuD0D8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-knight-female-2-small.webp?url
var orc_knight_female_2_small_default = new URL("orc-knight-female-2-small-D6CQf2TA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-knight-female-2.webp?url
var orc_knight_female_2_default = new URL("orc-knight-female-2-CN-ufhms.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-knight-male-1-small.webp?url
var orc_knight_male_1_small_default = new URL("orc-knight-male-1-small-Bv7drRIN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-knight-male-1.webp?url
var orc_knight_male_1_default = new URL("orc-knight-male-1-BTPPfc25.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-knight-male-2-small.webp?url
var orc_knight_male_2_small_default = new URL("orc-knight-male-2-small-BuhItmif.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-knight-male-2.webp?url
var orc_knight_male_2_default = new URL("orc-knight-male-2-SkO3BSrD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-martial-artist-female-1-small.webp?url
var orc_martial_artist_female_1_small_default = new URL("orc-martial-artist-female-1-small-DffLGRhO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-martial-artist-female-1.webp?url
var orc_martial_artist_female_1_default = new URL("orc-martial-artist-female-1-BWuM67xt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-martial-artist-female-2-small.webp?url
var orc_martial_artist_female_2_small_default = new URL("orc-martial-artist-female-2-small-c-h4ECCr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-martial-artist-female-2.webp?url
var orc_martial_artist_female_2_default = new URL("orc-martial-artist-female-2-B3K60hDf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-martial-artist-male-1-small.webp?url
var orc_martial_artist_male_1_small_default = new URL("orc-martial-artist-male-1-small-UtWa1onZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-martial-artist-male-1.webp?url
var orc_martial_artist_male_1_default = new URL("orc-martial-artist-male-1-Bnddyr5v.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-martial-artist-male-2-small.webp?url
var orc_martial_artist_male_2_small_default = new URL("orc-martial-artist-male-2-small-gjVE-hCM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-martial-artist-male-2.webp?url
var orc_martial_artist_male_2_default = new URL("orc-martial-artist-male-2-DkZvuwtx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-necromancer-female-1-small.webp?url
var orc_necromancer_female_1_small_default = new URL("orc-necromancer-female-1-small-BiRUmroM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-necromancer-female-1.webp?url
var orc_necromancer_female_1_default = new URL("orc-necromancer-female-1-B8mXSDve.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-necromancer-female-2-small.webp?url
var orc_necromancer_female_2_small_default = new URL("orc-necromancer-female-2-small-CUi9G5MS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-necromancer-female-2.webp?url
var orc_necromancer_female_2_default = new URL("orc-necromancer-female-2-C8taDmee.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-necromancer-male-1-small.webp?url
var orc_necromancer_male_1_small_default = new URL("orc-necromancer-male-1-small-Bs07LEp2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-necromancer-male-1.webp?url
var orc_necromancer_male_1_default = new URL("orc-necromancer-male-1-C7o0syfO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-necromancer-male-2-small.webp?url
var orc_necromancer_male_2_small_default = new URL("orc-necromancer-male-2-small-CoMKhVQY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-necromancer-male-2.webp?url
var orc_necromancer_male_2_default = new URL("orc-necromancer-male-2-B3Ng1zr7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-pirate-female-1-small.webp?url
var orc_pirate_female_1_small_default = new URL("orc-pirate-female-1-small-TqPrjtX-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-pirate-female-1.webp?url
var orc_pirate_female_1_default = new URL("orc-pirate-female-1-BA9aXpq8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-pirate-female-2-small.webp?url
var orc_pirate_female_2_small_default = new URL("orc-pirate-female-2-small-Csa25z5Q.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-pirate-female-2.webp?url
var orc_pirate_female_2_default = new URL("orc-pirate-female-2-CteV1Xzw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-pirate-male-1-small.webp?url
var orc_pirate_male_1_small_default = new URL("orc-pirate-male-1-small-BAffUk_v.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-pirate-male-1.webp?url
var orc_pirate_male_1_default = new URL("orc-pirate-male-1-CrmztkOZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-pirate-male-2-small.webp?url
var orc_pirate_male_2_small_default = new URL("orc-pirate-male-2-small-CGNh0Q5W.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-pirate-male-2.webp?url
var orc_pirate_male_2_default = new URL("orc-pirate-male-2-CfFe1GU5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-samurai-female-1-small.webp?url
var orc_samurai_female_1_small_default = new URL("orc-samurai-female-1-small-DBjsS-I-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-samurai-female-1.webp?url
var orc_samurai_female_1_default = new URL("orc-samurai-female-1-BDmwnhhm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-samurai-female-2-small.webp?url
var orc_samurai_female_2_small_default = new URL("orc-samurai-female-2-small-lsbJMMZv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-samurai-female-2.webp?url
var orc_samurai_female_2_default = new URL("orc-samurai-female-2-BALWZZrz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-samurai-male-1-small.webp?url
var orc_samurai_male_1_small_default = new URL("orc-samurai-male-1-small-V7tKi7UE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-samurai-male-1.webp?url
var orc_samurai_male_1_default = new URL("orc-samurai-male-1-WzgfeBs4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-samurai-male-2-small.webp?url
var orc_samurai_male_2_small_default = new URL("orc-samurai-male-2-small-lgqaWhJi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-samurai-male-2.webp?url
var orc_samurai_male_2_default = new URL("orc-samurai-male-2-v4BX_QIE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-sorcerer-female-1-small.webp?url
var orc_sorcerer_female_1_small_default = new URL("orc-sorcerer-female-1-small-ByBQeqXl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-sorcerer-female-1.webp?url
var orc_sorcerer_female_1_default = new URL("orc-sorcerer-female-1-D4qgu8J_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-sorcerer-female-2-small.webp?url
var orc_sorcerer_female_2_small_default = new URL("orc-sorcerer-female-2-small-DS2HriS5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-sorcerer-female-2.webp?url
var orc_sorcerer_female_2_default = new URL("orc-sorcerer-female-2-DSiyNwlP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-sorcerer-male-1-small.webp?url
var orc_sorcerer_male_1_small_default = new URL("orc-sorcerer-male-1-small-hmToyScf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-sorcerer-male-1.webp?url
var orc_sorcerer_male_1_default = new URL("orc-sorcerer-male-1-4ZJzmD8z.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-sorcerer-male-2-small.webp?url
var orc_sorcerer_male_2_small_default = new URL("orc-sorcerer-male-2-small-jJaihJhR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-sorcerer-male-2.webp?url
var orc_sorcerer_male_2_default = new URL("orc-sorcerer-male-2-CYc30Iyo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-warrior-female-1-small.webp?url
var orc_warrior_female_1_small_default = new URL("orc-warrior-female-1-small-9EbIDglj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-warrior-female-1.webp?url
var orc_warrior_female_1_default = new URL("orc-warrior-female-1-BlxDTKZL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-warrior-female-2-small.webp?url
var orc_warrior_female_2_small_default = new URL("orc-warrior-female-2-small-C6LJ6iiS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-warrior-female-2.webp?url
var orc_warrior_female_2_default = new URL("orc-warrior-female-2-wKI9Zc_r.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-warrior-male-1-small.webp?url
var orc_warrior_male_1_small_default = new URL("orc-warrior-male-1-small-CM_TDJBb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-warrior-male-1.webp?url
var orc_warrior_male_1_default = new URL("orc-warrior-male-1-DeFOXsSJ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-warrior-male-2-small.webp?url
var orc_warrior_male_2_small_default = new URL("orc-warrior-male-2-small-BdgFgtqT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-warrior-male-2.webp?url
var orc_warrior_male_2_default = new URL("orc-warrior-male-2-CJiGnPto.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-wizard-female-1-small.webp?url
var orc_wizard_female_1_small_default = new URL("orc-wizard-female-1-small-C7pMz2sU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-wizard-female-1.webp?url
var orc_wizard_female_1_default = new URL("orc-wizard-female-1-CY72vRv0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-wizard-female-2-small.webp?url
var orc_wizard_female_2_small_default = new URL("orc-wizard-female-2-small-GE5DM1sP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-wizard-female-2.webp?url
var orc_wizard_female_2_default = new URL("orc-wizard-female-2-skiLc18w.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-wizard-male-1-small.webp?url
var orc_wizard_male_1_small_default = new URL("orc-wizard-male-1-small-CqLEF-JH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-wizard-male-1.webp?url
var orc_wizard_male_1_default = new URL("orc-wizard-male-1-C6NBmZOj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-wizard-male-2-small.webp?url
var orc_wizard_male_2_small_default = new URL("orc-wizard-male-2-small-DDPZcK6z.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/members/orc-wizard-male-2.webp?url
var orc_wizard_male_2_default = new URL("orc-wizard-male-2-1WigFP3s.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/baby-dragon.webp?url
var baby_dragon_default = new URL("baby-dragon-CTHYSol_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/bandaged-mummy.webp?url
var bandaged_mummy_default = new URL("bandaged-mummy-6k1-3n-Q.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/baron-moonbat.webp?url
var baron_moonbat_default = new URL("baron-moonbat-tVaYTxtm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/cave-minotaur.webp?url
var cave_minotaur_default = new URL("cave-minotaur-DcVRjcL4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/cyclops.webp?url
var cyclops_default = new URL("cyclops-BnDxOatL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/dusk-mage.webp?url
var dusk_mage_default = new URL("dusk-mage-C9t1RLpy.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/ember-hound.webp?url
var ember_hound_default = new URL("ember-hound-Bzuwia0p.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/ember-lord.webp?url
var ember_lord_default = new URL("ember-lord-DEaxTtTt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/emerald-dragon.webp?url
var emerald_dragon_default = new URL("emerald-dragon-DqbVFiAU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/emerald-wizard.webp?url
var emerald_wizard_default = new URL("emerald-wizard-76JLjpTr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/fire-spirit.webp?url
var fire_spirit_default = new URL("fire-spirit-BfHIQx8U.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/gargoyle.webp?url
var gargoyle_default = new URL("gargoyle-Btpb59CW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/giant-rat.webp?url
var giant_rat_default = new URL("giant-rat-D2OPOQA1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/giant-spider.webp?url
var giant_spider_default = new URL("giant-spider-CheTcccs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/giant.webp?url
var giant_default$1 = new URL("giant-BGmbbDD5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/goblin.webp?url
var goblin_default = new URL("goblin-BNsj9_Py.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/green-slime.webp?url
var green_slime_default = new URL("green-slime-usJTq4XB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/grumpy-orc.webp?url
var grumpy_orc_default = new URL("grumpy-orc-DrUVQvMH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/hedge-witch.webp?url
var hedge_witch_default = new URL("hedge-witch-BiU3KyeU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/hobgoblin.webp?url
var hobgoblin_default = new URL("hobgoblin-B5PzO9OK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/horse-archer.webp?url
var horse_archer_default = new URL("horse-archer-CaiU8tLm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/large-spider.webp?url
var large_spider_default = new URL("large-spider-B6PNDUip.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/lizard-warrior.webp?url
var lizard_warrior_default = new URL("lizard-warrior-CaHZZLWn.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/marsh-snake.webp?url
var marsh_snake_default = new URL("marsh-snake-jEf2wUZN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/moon-wolf.webp?url
var moon_wolf_default = new URL("moon-wolf-jIyerHdM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/rock-beast.webp?url
var rock_beast_default = new URL("rock-beast-C5BoTm5d.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/rock-pal.webp?url
var rock_pal_default = new URL("rock-pal-DPUBiJs9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/ruin-sorcerer.webp?url
var ruin_sorcerer_default = new URL("ruin-sorcerer-Cx3TOheU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/satyr.webp?url
var satyr_default = new URL("satyr-02q1rhmL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/scruffy-dog.webp?url
var scruffy_dog_default = new URL("scruffy-dog-DRY3jy53.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/skeleton.webp?url
var skeleton_default = new URL("skeleton-CVuuL9l3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/stone-golem.webp?url
var stone_golem_default = new URL("stone-golem-3VBGQGiR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/stone-warden.webp?url
var stone_warden_default = new URL("stone-warden-CmMcN3oh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/storm-knight.webp?url
var storm_knight_default = new URL("storm-knight-BVnmMeKG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/storm-wizard.webp?url
var storm_wizard_default = new URL("storm-wizard-nM38KPxS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/swamp-ogre.webp?url
var swamp_ogre_default = new URL("swamp-ogre-DIekKgut.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/wyvern.webp?url
var wyvern_default = new URL("wyvern-XjyOa7XE.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/monsters/young-dragon.webp?url
var young_dragon_default = new URL("young-dragon-CY-iNwzo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-frozen-cave-800.webp?url
var the_frozen_cave_800_default = new URL("the-frozen-cave-800-DFYQLS2y.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-frozen-cave-end-0-800.webp?url
var the_frozen_cave_end_0_800_default = new URL("the-frozen-cave-end-0-800-B-Q8FPS2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-frozen-cave-end-0-lose-800.webp?url
var the_frozen_cave_end_0_lose_800_default = new URL("the-frozen-cave-end-0-lose-800-qbFnNuYo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-frozen-cave-end-0-lose.webp?url
var the_frozen_cave_end_0_lose_default = new URL("the-frozen-cave-end-0-lose-qR5wbMtR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-frozen-cave-end-0.webp?url
var the_frozen_cave_end_0_default = new URL("the-frozen-cave-end-0-YRNBN52n.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-frozen-cave-end-1-800.webp?url
var the_frozen_cave_end_1_800_default = new URL("the-frozen-cave-end-1-800-CqabX7Zb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-frozen-cave-end-1.webp?url
var the_frozen_cave_end_1_default = new URL("the-frozen-cave-end-1-MAeUlbqK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-frozen-cave.webp?url
var the_frozen_cave_default = new URL("the-frozen-cave-DY8SyOLc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pattern-door-800.webp?url
var the_pattern_door_800_default = new URL("the-pattern-door-800-20xMfQrb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pattern-door-end-0-800.webp?url
var the_pattern_door_end_0_800_default = new URL("the-pattern-door-end-0-800-CPTEFqhN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pattern-door-end-0-lose-800.webp?url
var the_pattern_door_end_0_lose_800_default = new URL("the-pattern-door-end-0-lose-800-C-oVBShG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pattern-door-end-0-lose.webp?url
var the_pattern_door_end_0_lose_default = new URL("the-pattern-door-end-0-lose-rMW1ECU8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pattern-door-end-0.webp?url
var the_pattern_door_end_0_default = new URL("the-pattern-door-end-0-CuZl5FgX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pattern-door.webp?url
var the_pattern_door_default = new URL("the-pattern-door-Codqn0Bn.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pie-cart-puzzle-800.webp?url
var the_pie_cart_puzzle_800_default = new URL("the-pie-cart-puzzle-800-Bgs738e-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pie-cart-puzzle-end-0-800.webp?url
var the_pie_cart_puzzle_end_0_800_default = new URL("the-pie-cart-puzzle-end-0-800-BXt53NIV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pie-cart-puzzle-end-0-lose-800.webp?url
var the_pie_cart_puzzle_end_0_lose_800_default = new URL("the-pie-cart-puzzle-end-0-lose-800-D62FUUBL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pie-cart-puzzle-end-0-lose.webp?url
var the_pie_cart_puzzle_end_0_lose_default = new URL("the-pie-cart-puzzle-end-0-lose-CUXc05q5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pie-cart-puzzle-end-0.webp?url
var the_pie_cart_puzzle_end_0_default = new URL("the-pie-cart-puzzle-end-0-DIEwmik9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-pie-cart-puzzle.webp?url
var the_pie_cart_puzzle_default = new URL("the-pie-cart-puzzle-uKS1iLdH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-riddling-troll-800.webp?url
var the_riddling_troll_800_default = new URL("the-riddling-troll-800-BVDM-LM0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-riddling-troll-end-0-800.webp?url
var the_riddling_troll_end_0_800_default = new URL("the-riddling-troll-end-0-800-Xz1IFRuH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-riddling-troll-end-0-lose-800.webp?url
var the_riddling_troll_end_0_lose_800_default = new URL("the-riddling-troll-end-0-lose-800-ptPAaWkb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-riddling-troll-end-0-lose.webp?url
var the_riddling_troll_end_0_lose_default = new URL("the-riddling-troll-end-0-lose-C7fBi_Gb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-riddling-troll-end-0.webp?url
var the_riddling_troll_end_0_default = new URL("the-riddling-troll-end-0-BASfcN3h.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-riddling-troll-end-1-800.webp?url
var the_riddling_troll_end_1_800_default = new URL("the-riddling-troll-end-1-800-BAY1gAWC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-riddling-troll-end-1.webp?url
var the_riddling_troll_end_1_default = new URL("the-riddling-troll-end-1-BVTYBKLc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-riddling-troll.webp?url
var the_riddling_troll_default = new URL("the-riddling-troll-C3LwPpUA.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-sleepy-giant-800.webp?url
var the_sleepy_giant_800_default = new URL("the-sleepy-giant-800-DvKIikVL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-sleepy-giant-end-0-800.webp?url
var the_sleepy_giant_end_0_800_default = new URL("the-sleepy-giant-end-0-800-GQonOLPT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-sleepy-giant-end-0.webp?url
var the_sleepy_giant_end_0_default = new URL("the-sleepy-giant-end-0-DZAErDXC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-sleepy-giant-end-1-800.webp?url
var the_sleepy_giant_end_1_800_default = new URL("the-sleepy-giant-end-1-800-DiXpw4w7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-sleepy-giant-end-1.webp?url
var the_sleepy_giant_end_1_default = new URL("the-sleepy-giant-end-1-BO-zdLOw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-sleepy-giant.webp?url
var the_sleepy_giant_default = new URL("the-sleepy-giant-Cg8lEtYr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-stepping-stones-800.webp?url
var the_stepping_stones_800_default = new URL("the-stepping-stones-800-D86Njn5Q.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-stepping-stones-end-0-800.webp?url
var the_stepping_stones_end_0_800_default = new URL("the-stepping-stones-end-0-800-ByKITTWf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-stepping-stones-end-0-lose-800.webp?url
var the_stepping_stones_end_0_lose_800_default = new URL("the-stepping-stones-end-0-lose-800-DO5DeE7k.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-stepping-stones-end-0-lose.webp?url
var the_stepping_stones_end_0_lose_default = new URL("the-stepping-stones-end-0-lose-BfCNHUkx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-stepping-stones-end-0.webp?url
var the_stepping_stones_end_0_default = new URL("the-stepping-stones-end-0-BjMQA4h0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-stepping-stones-end-1-800.webp?url
var the_stepping_stones_end_1_800_default = new URL("the-stepping-stones-end-1-800-B0PRTRMj.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-stepping-stones-end-1.webp?url
var the_stepping_stones_end_1_default = new URL("the-stepping-stones-end-1-Cbi6fOwZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-stepping-stones.webp?url
var the_stepping_stones_default = new URL("the-stepping-stones-KzayaDpP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-three-guards-800.webp?url
var the_three_guards_800_default = new URL("the-three-guards-800-BY3gV61C.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-three-guards-end-0-800.webp?url
var the_three_guards_end_0_800_default = new URL("the-three-guards-end-0-800-B7S5S5Gc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-three-guards-end-0-lose-800.webp?url
var the_three_guards_end_0_lose_800_default = new URL("the-three-guards-end-0-lose-800-_4CkxcjK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-three-guards-end-0-lose.webp?url
var the_three_guards_end_0_lose_default = new URL("the-three-guards-end-0-lose-urZP3UXW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-three-guards-end-0.webp?url
var the_three_guards_end_0_default = new URL("the-three-guards-end-0-CYxb8Yr0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-three-guards.webp?url
var the_three_guards_default = new URL("the-three-guards-BEyxuICw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-village-fair-800.webp?url
var the_village_fair_800_default = new URL("the-village-fair-800-CAzaQOO5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-village-fair-end-0-800.webp?url
var the_village_fair_end_0_800_default = new URL("the-village-fair-end-0-800-DdYxxARc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-village-fair-end-0.webp?url
var the_village_fair_end_0_default = new URL("the-village-fair-end-0-C3xYBAzx.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-village-fair-end-1-800.webp?url
var the_village_fair_end_1_800_default = new URL("the-village-fair-end-1-800-B6gyIa8q.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-village-fair-end-1.webp?url
var the_village_fair_end_1_default = new URL("the-village-fair-end-1-8J6tcVA6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-village-fair-end-2-800.webp?url
var the_village_fair_end_2_800_default = new URL("the-village-fair-end-2-800-BLdccS2a.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-village-fair-end-2.webp?url
var the_village_fair_end_2_default = new URL("the-village-fair-end-2-CbUL5rdm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-village-fair.webp?url
var the_village_fair_default = new URL("the-village-fair-C4t7HEO8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wandering-goat-800.webp?url
var the_wandering_goat_800_default = new URL("the-wandering-goat-800-DAkD1ovb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wandering-goat-end-0-800.webp?url
var the_wandering_goat_end_0_800_default = new URL("the-wandering-goat-end-0-800-Dohcko3n.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wandering-goat-end-0.webp?url
var the_wandering_goat_end_0_default = new URL("the-wandering-goat-end-0-BFjquzZB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wandering-goat-end-1-800.webp?url
var the_wandering_goat_end_1_800_default = new URL("the-wandering-goat-end-1-800-f_5gG1Qg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wandering-goat-end-1.webp?url
var the_wandering_goat_end_1_default = new URL("the-wandering-goat-end-1-CwlOqvtt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wandering-goat-end-2-800.webp?url
var the_wandering_goat_end_2_800_default = new URL("the-wandering-goat-end-2-800-ffF1OUDg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wandering-goat-end-2.webp?url
var the_wandering_goat_end_2_default = new URL("the-wandering-goat-end-2-OmU9fXkh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wandering-goat.webp?url
var the_wandering_goat_default = new URL("the-wandering-goat-D_XXfF9m.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wishing-well-800.webp?url
var the_wishing_well_800_default = new URL("the-wishing-well-800-b1_LOp9w.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wishing-well-end-0-800.webp?url
var the_wishing_well_end_0_800_default = new URL("the-wishing-well-end-0-800-CCLmfqAZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wishing-well-end-0.webp?url
var the_wishing_well_end_0_default = new URL("the-wishing-well-end-0-ByTHc2S0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wishing-well-end-1-800.webp?url
var the_wishing_well_end_1_800_default = new URL("the-wishing-well-end-1-800-CjGR_vMU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wishing-well-end-1.webp?url
var the_wishing_well_end_1_default = new URL("the-wishing-well-end-1-DbrSxgG_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/quests/the-wishing-well.webp?url
var the_wishing_well_default = new URL("the-wishing-well--XR6_t15.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/barracks-800.webp?url
var barracks_800_default = new URL("barracks-800-CrSNasR8.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/barracks.webp?url
var barracks_default = new URL("barracks-CdSNJYzg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/battlefield-800.webp?url
var battlefield_800_default = new URL("battlefield-800-F6MUhzmo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/battlefield.webp?url
var battlefield_default = new URL("battlefield-CmfFDU4v.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/church-800.webp?url
var church_800_default = new URL("church-800-lvkxICYM.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/church.webp?url
var church_default = new URL("church-BrLJynXi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/creator-800.webp?url
var creator_800_default = new URL("creator-800-DgqaTbzB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/creator.webp?url
var creator_default = new URL("creator-DRU1yUh7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/duel-field-800.webp?url
var duel_field_800_default = new URL("duel-field-800-CL3iqxzI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/duel-field.webp?url
var duel_field_default = new URL("duel-field-Bt8PEdjZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/duel-gate-800.webp?url
var duel_gate_800_default = new URL("duel-gate-800-DPCDK0Qf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/duel-gate.webp?url
var duel_gate_default = new URL("duel-gate-BSsZFe1r.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/empire-800.webp?url
var empire_800_default = new URL("empire-800-BRemBsRT.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/empire.webp?url
var empire_default = new URL("empire-CCRFLD1J.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/market-800.webp?url
var market_800_default = new URL("market-800-DOCph3Hq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/market.webp?url
var market_default = new URL("market-3tSYaNw_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-0-800.webp?url
var mine_0_800_default = new URL("mine-0-800-rAyawgEe.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-0.webp?url
var mine_0_default = new URL("mine-0-DAKcH0Q5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-1-800.webp?url
var mine_1_800_default = new URL("mine-1-800-CVNJKMgf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-1.webp?url
var mine_1_default = new URL("mine-1-rHwdVOK2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-10-800.webp?url
var mine_10_800_default = new URL("mine-10-800-DUY2LKFN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-10.webp?url
var mine_10_default = new URL("mine-10-D9ngg20v.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-11-800.webp?url
var mine_11_800_default = new URL("mine-11-800-_-4PJTwa.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-11.webp?url
var mine_11_default = new URL("mine-11-VJFgQ5G9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-12-800.webp?url
var mine_12_800_default = new URL("mine-12-800-DygGddJt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-12.webp?url
var mine_12_default = new URL("mine-12-DPQVPslh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-13-800.webp?url
var mine_13_800_default = new URL("mine-13-800-DWOa-x_v.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-13.webp?url
var mine_13_default = new URL("mine-13-BV-j4-cm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-14-800.webp?url
var mine_14_800_default = new URL("mine-14-800-B4mqL_Gp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-14.webp?url
var mine_14_default = new URL("mine-14-CklyVzJ9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-15-800.webp?url
var mine_15_800_default = new URL("mine-15-800-Bzn2CZKR.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-15.webp?url
var mine_15_default = new URL("mine-15-OlQLF3kq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-16-800.webp?url
var mine_16_800_default = new URL("mine-16-800-BZMMKx96.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-16.webp?url
var mine_16_default = new URL("mine-16-C90LWS9_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-17-800.webp?url
var mine_17_800_default = new URL("mine-17-800-D0yHXpyq.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-17.webp?url
var mine_17_default = new URL("mine-17-CFrDycmN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-18-800.webp?url
var mine_18_800_default = new URL("mine-18-800-itEpza8_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-18.webp?url
var mine_18_default = new URL("mine-18-DNJqqI94.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-19-800.webp?url
var mine_19_800_default = new URL("mine-19-800-BC-KXw2M.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-19.webp?url
var mine_19_default = new URL("mine-19-HYQv8AFi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-2-800.webp?url
var mine_2_800_default = new URL("mine-2-800-Cw9F0jQs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-2.webp?url
var mine_2_default = new URL("mine-2-D-Y9JBJ-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-20-800.webp?url
var mine_20_800_default = new URL("mine-20-800-DQEW4Zo3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-20.webp?url
var mine_20_default = new URL("mine-20-BwtBFJ03.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-3-800.webp?url
var mine_3_800_default = new URL("mine-3-800-CkPRhd6w.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-3.webp?url
var mine_3_default = new URL("mine-3-BZyC4Wti.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-4-800.webp?url
var mine_4_800_default = new URL("mine-4-800-CQTGN1Xg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-4.webp?url
var mine_4_default = new URL("mine-4-BJOmLbNS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-5-800.webp?url
var mine_5_800_default = new URL("mine-5-800-Ds-T67jU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-5.webp?url
var mine_5_default = new URL("mine-5-tQbup_ts.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-6-800.webp?url
var mine_6_800_default = new URL("mine-6-800-DCGjXf2G.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-6.webp?url
var mine_6_default = new URL("mine-6-BGwkY9Iu.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-7-800.webp?url
var mine_7_800_default = new URL("mine-7-800-DZWpegBz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-7.webp?url
var mine_7_default = new URL("mine-7-CzcGCCvK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-8-800.webp?url
var mine_8_800_default = new URL("mine-8-800-C4SJNvjs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-8.webp?url
var mine_8_default = new URL("mine-8-DnCSGu7X.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-9-800.webp?url
var mine_9_800_default = new URL("mine-9-800-8J7cahRI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mine-9.webp?url
var mine_9_default = new URL("mine-9-CJrmsUDy.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mines-800.webp?url
var mines_800_default = new URL("mines-800-DtsSGYqO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/mines.webp?url
var mines_default = new URL("mines-BglvRosK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/news-800.webp?url
var news_800_default = new URL("news-800-7SyZThEO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/news.webp?url
var news_default = new URL("news-TSakXcvi.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/quests-800.webp?url
var quests_800_default = new URL("quests-800-D276U2EI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/quests.webp?url
var quests_default = new URL("quests-CIXcn0YL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/raid-800.webp?url
var raid_800_default = new URL("raid-800-DhqvdBwb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/raid-arena-800.webp?url
var raid_arena_800_default = new URL("raid-arena-800-DpRz1t3M.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/raid-arena.webp?url
var raid_arena_default = new URL("raid-arena-C6MkQm4c.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/raid-camp-800.webp?url
var raid_camp_800_default = new URL("raid-camp-800-CYk6va3j.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/raid-camp.webp?url
var raid_camp_default = new URL("raid-camp-I8KkRX5w.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/raid-hall-800.webp?url
var raid_hall_800_default = new URL("raid-hall-800-BOrOwO1K.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/raid-hall.webp?url
var raid_hall_default = new URL("raid-hall-BClpts4p.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/raid-siege-800.webp?url
var raid_siege_800_default = new URL("raid-siege-800-BzWXjOcK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/raid-siege.webp?url
var raid_siege_default = new URL("raid-siege-CCudM-v7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/raid.webp?url
var raid_default = new URL("raid-B_lnkxrt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/rest-800.webp?url
var rest_800_default = new URL("rest-800-Cj6EeilB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/rest.webp?url
var rest_default = new URL("rest-4Vf5n3LI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/scoreboard-800.webp?url
var scoreboard_800_default = new URL("scoreboard-800-CNeJfzD2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/scoreboard.webp?url
var scoreboard_default = new URL("scoreboard-B_aUckfI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/town-800.webp?url
var town_800_default = new URL("town-800-dIiWVQeQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/town.webp?url
var town_default = new URL("town-B4HRi0fD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/training-800.webp?url
var training_800_default = new URL("training-800-DuNWv5Gf.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/training.webp?url
var training_default = new URL("training-kfgutxUk.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/victory-800.webp?url
var victory_800_default = new URL("victory-800-UbEiqI2V.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/victory.webp?url
var victory_default = new URL("victory-3aF0rBnv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/village-800.webp?url
var village_800_default = new URL("village-800-B-vLdft5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/village.webp?url
var village_default = new URL("village-CkfHUQDN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/zone-caves-800.webp?url
var zone_caves_800_default = new URL("zone-caves-800-B_NDxDLZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/zone-caves.webp?url
var zone_caves_default = new URL("zone-caves-mtvZ8all.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/zone-meadow-800.webp?url
var zone_meadow_800_default = new URL("zone-meadow-800-CcTuHj1V.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/zone-meadow.webp?url
var zone_meadow_default = new URL("zone-meadow-DW7-6JBB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/zone-mountain-800.webp?url
var zone_mountain_800_default = new URL("zone-mountain-800-amwdpLGz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/zone-mountain.webp?url
var zone_mountain_default = new URL("zone-mountain-DqqYp591.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/zone-ruins-800.webp?url
var zone_ruins_800_default = new URL("zone-ruins-800-DdTGixDI.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/zone-ruins.webp?url
var zone_ruins_default = new URL("zone-ruins-84meLoi2.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/zone-swamp-800.webp?url
var zone_swamp_800_default = new URL("zone-swamp-800-EgjUn8Lg.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/scenes/zone-swamp.webp?url
var zone_swamp_default = new URL("zone-swamp-BxW8Q4nH.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/arena-giant-800.webp?url
var arena_giant_800_default = new URL("arena-giant-800-DfVS9Db6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/arena-giant.webp?url
var arena_giant_default = new URL("arena-giant-Ck3MzDeF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/arena-golem-800.webp?url
var arena_golem_800_default = new URL("arena-golem-800-BHWlqeLU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/arena-golem.webp?url
var arena_golem_default = new URL("arena-golem-DZn2rI7o.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/boulder.webp?url
var boulder_default = new URL("boulder-D4c2gwUZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/giant-full.webp?url
var giant_full_default = new URL("giant-full-BxR2oC9s.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/giant.webp?url
var giant_default = new URL("giant-BbPb9SfN.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/golem-full.webp?url
var golem_full_default = new URL("golem-full-bMgVRP4d.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/golem.webp?url
var golem_default = new URL("golem-BEJNogEF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/siege-giant-800.webp?url
var siege_giant_800_default = new URL("siege-giant-800-DtLGhFja.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/siege-giant.webp?url
var siege_giant_default = new URL("siege-giant-YPwS5efp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/siege-golem-800.webp?url
var siege_golem_800_default = new URL("siege-golem-800-DbCyEjI7.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/siege-golem.webp?url
var siege_golem_default = new URL("siege-golem-BRHaD8iy.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-giant-1-800.webp?url
var story_giant_1_800_default = new URL("story-giant-1-800-CTQZn6hz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-giant-1.webp?url
var story_giant_1_default = new URL("story-giant-1-Cy2AADkQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-giant-2-800.webp?url
var story_giant_2_800_default = new URL("story-giant-2-800-DiZ50Y2Q.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-giant-2.webp?url
var story_giant_2_default = new URL("story-giant-2-WAyHPH2q.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-giant-3-800.webp?url
var story_giant_3_800_default = new URL("story-giant-3-800-BetCbsFQ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-giant-3.webp?url
var story_giant_3_default = new URL("story-giant-3-pPNVOEac.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-giant-4-800.webp?url
var story_giant_4_800_default = new URL("story-giant-4-800-DXht7K3r.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-giant-4.webp?url
var story_giant_4_default = new URL("story-giant-4-Dhow0TpO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-giant-5-800.webp?url
var story_giant_5_800_default = new URL("story-giant-5-800-qL0JsxtV.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-giant-5.webp?url
var story_giant_5_default = new URL("story-giant-5-BM7c7W0d.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-golem-1-800.webp?url
var story_golem_1_800_default = new URL("story-golem-1-800-BavgZRLt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-golem-1.webp?url
var story_golem_1_default = new URL("story-golem-1-C5FZuqYW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-golem-2-800.webp?url
var story_golem_2_800_default = new URL("story-golem-2-800-CSp0GFHB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-golem-2.webp?url
var story_golem_2_default = new URL("story-golem-2-CX4Jb6-h.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-golem-3-800.webp?url
var story_golem_3_800_default = new URL("story-golem-3-800-BIyaJHR-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-golem-3.webp?url
var story_golem_3_default = new URL("story-golem-3-BGMByCpD.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-golem-4-800.webp?url
var story_golem_4_800_default = new URL("story-golem-4-800-CmqeuO_W.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-golem-4.webp?url
var story_golem_4_default = new URL("story-golem-4-DUaESGwt.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-golem-5-800.webp?url
var story_golem_5_800_default = new URL("story-golem-5-800-BsVue9G4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/season-monsters/story-golem-5.webp?url
var story_golem_5_default = new URL("story-golem-5-CkyLj6M6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-giant-1-800.webp?url
var clans_arrives_giant_1_800_default = new URL("clans-arrives-giant-1-800-BM_03nst.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-giant-1.webp?url
var clans_arrives_giant_1_default = new URL("clans-arrives-giant-1-Yv7I9CuK.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-giant-2-800.webp?url
var clans_arrives_giant_2_800_default = new URL("clans-arrives-giant-2-800-b3DJOizb.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-giant-2.webp?url
var clans_arrives_giant_2_default = new URL("clans-arrives-giant-2-BXROx6Yc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-giant-3-800.webp?url
var clans_arrives_giant_3_800_default = new URL("clans-arrives-giant-3-800-DOd_-FUL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-giant-3.webp?url
var clans_arrives_giant_3_default = new URL("clans-arrives-giant-3-BHSsKgd4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-golem-1-800.webp?url
var clans_arrives_golem_1_800_default = new URL("clans-arrives-golem-1-800-Cx6AYtA-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-golem-1.webp?url
var clans_arrives_golem_1_default = new URL("clans-arrives-golem-1-717Spsl5.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-golem-2-800.webp?url
var clans_arrives_golem_2_800_default = new URL("clans-arrives-golem-2-800-CHBwqAlP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-golem-2.webp?url
var clans_arrives_golem_2_default = new URL("clans-arrives-golem-2-C7hERevO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-golem-3-800.webp?url
var clans_arrives_golem_3_800_default = new URL("clans-arrives-golem-3-800-DAEiyMgc.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-golem-3.webp?url
var clans_arrives_golem_3_default = new URL("clans-arrives-golem-3-fRGWUGlp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-troll-1-800.webp?url
var clans_arrives_troll_1_800_default = new URL("clans-arrives-troll-1-800-yPiKyzuv.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-troll-1.webp?url
var clans_arrives_troll_1_default = new URL("clans-arrives-troll-1-DumCcUyX.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-troll-2-800.webp?url
var clans_arrives_troll_2_800_default = new URL("clans-arrives-troll-2-800-82QgCv2z.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-troll-2.webp?url
var clans_arrives_troll_2_default = new URL("clans-arrives-troll-2-B19S_iME.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-troll-3-800.webp?url
var clans_arrives_troll_3_800_default = new URL("clans-arrives-troll-3-800-B_vyP653.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-arrives-troll-3.webp?url
var clans_arrives_troll_3_default = new URL("clans-arrives-troll-3-CEuJArxZ.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-1-800.webp?url
var clans_opening_1_800_default = new URL("clans-opening-1-800-CPOKyMKU.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-1.webp?url
var clans_opening_1_default = new URL("clans-opening-1-DBtOjbTY.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-2-800.webp?url
var clans_opening_2_800_default = new URL("clans-opening-2-800-DhzUhkmh.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-2.webp?url
var clans_opening_2_default = new URL("clans-opening-2-GfpU_Dt-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-3-800.webp?url
var clans_opening_3_800_default = new URL("clans-opening-3-800-Dpmi36rz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-3.webp?url
var clans_opening_3_default = new URL("clans-opening-3-BJaNQEv1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-4-800.webp?url
var clans_opening_4_800_default = new URL("clans-opening-4-800-cHGEjIjW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-4.webp?url
var clans_opening_4_default = new URL("clans-opening-4-BIgcA98u.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-5-800.webp?url
var clans_opening_5_800_default = new URL("clans-opening-5-800-DQINgBZW.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-5.webp?url
var clans_opening_5_default = new URL("clans-opening-5-CLWgqTN3.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-6-800.webp?url
var clans_opening_6_800_default = new URL("clans-opening-6-800--dFS0Ik0.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/story/clans-opening-6.webp?url
var clans_opening_6_default = new URL("clans-opening-6-BFCeRqJB.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/timeline/stage-build.webp?url
var stage_build_default = new URL("stage-build-TAhQwYHm.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/timeline/stage-new-season.webp?url
var stage_new_season_default = new URL("stage-new-season-Bg5J-W6p.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/timeline/stage-ready.webp?url
var stage_ready_default = new URL("stage-ready-BGr4nLvP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/troops/axeman.webp?url
var axeman_default = new URL("axeman-FtFgQ4J_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/troops/footman.webp?url
var footman_default = new URL("footman-DR-beFlF.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/troops/knight.webp?url
var knight_default = new URL("knight-BJ9RoFnO.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/corner-1.webp?url
var corner_1_default = new URL("corner-1-Dhqr5GO4.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/corner-2.webp?url
var corner_2_default = new URL("corner-2-7j6pUy4V.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/corner-3.webp?url
var corner_3_default = new URL("corner-3-Cu6lQP0E.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/corner-4.webp?url
var corner_4_default = new URL("corner-4-Dskog1Mz.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/corner-5.webp?url
var corner_5_default = new URL("corner-5-DGC7ffw1.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/gate-1.webp?url
var gate_1_default = new URL("gate-1-BqVZgCzC.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/gate-2.webp?url
var gate_2_default = new URL("gate-2-DpI6FnBG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/gate-3.webp?url
var gate_3_default = new URL("gate-3-rRWEqgHs.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/gate-4.webp?url
var gate_4_default = new URL("gate-4-CZGjsdRe.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/gate-5.webp?url
var gate_5_default = new URL("gate-5-BLE4YI2u.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/ground-1-800.webp?url
var ground_1_800_default = new URL("ground-1-800-DlM22eim.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/ground-1.webp?url
var ground_1_default = new URL("ground-1-CO88YjEL.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/ground-2-800.webp?url
var ground_2_800_default = new URL("ground-2-800-DySA4l9U.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/ground-2.webp?url
var ground_2_default = new URL("ground-2-Bm4S1awp.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/ground-3-800.webp?url
var ground_3_800_default = new URL("ground-3-800-Db6fdcd_.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/ground-3.webp?url
var ground_3_default = new URL("ground-3-Bq9zk-ZP.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/scaffold.webp?url
var scaffold_default = new URL("scaffold-Bb-KHB8A.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/site.webp?url
var site_default = new URL("site-Bh8f2i5X.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/smoke.webp?url
var smoke_default = new URL("smoke-B1H1AVMG.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/villager-child.webp?url
var villager_child_default = new URL("villager-child-Dr6j7E0L.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/villager-farmer.webp?url
var villager_farmer_default = new URL("villager-farmer-BwgFvJHr.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/villager-guard.webp?url
var villager_guard_default = new URL("villager-guard-CrYHdgx6.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/villager-water.webp?url
var villager_water_default = new URL("villager-water-BG7gFAu9.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/wall-1.webp?url
var wall_1_default = new URL("wall-1-CgJTviYS.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/wall-2.webp?url
var wall_2_default = new URL("wall-2-yTjvJKhw.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/wall-3.webp?url
var wall_3_default = new URL("wall-3-DXPYeg0w.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/wall-4.webp?url
var wall_4_default = new URL("wall-4-2SXTMNLo.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/village/wall-5.webp?url
var wall_5_default = new URL("wall-5-EQ9xTvv-.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art.ts
var FILES$1 = /* #__PURE__ */ Object.assign({
	"./art/banners/banner.webp": banner_default,
	"./art/banners/bears.webp": bears_default,
	"./art/banners/boars.webp": boars_default,
	"./art/banners/bulls.webp": bulls_default,
	"./art/banners/butterflies.webp": butterflies_default,
	"./art/banners/century-banner.webp": century_banner_default,
	"./art/banners/dragons.webp": dragons_default,
	"./art/banners/fairies.webp": fairies_default,
	"./art/banners/falcons.webp": falcons_default,
	"./art/banners/foxes.webp": foxes_default,
	"./art/banners/goblins.webp": goblins_default,
	"./art/banners/gorillas.webp": gorillas_default,
	"./art/banners/hammers.webp": hammers_default,
	"./art/banners/hearts.webp": hearts_default,
	"./art/banners/kittens.webp": kittens_default,
	"./art/banners/kiwis.webp": kiwis_default,
	"./art/banners/krakens.webp": krakens_default,
	"./art/banners/lanterns.webp": lanterns_default,
	"./art/banners/lilies.webp": lilies_default,
	"./art/banners/mermaids.webp": mermaids_default,
	"./art/banners/ogres.webp": ogres_default,
	"./art/banners/owls.webp": owls_default,
	"./art/banners/peacocks.webp": peacocks_default,
	"./art/banners/pennants.webp": pennants_default,
	"./art/banners/phoenixes.webp": phoenixes_default,
	"./art/banners/rangers.webp": rangers_default,
	"./art/banners/rhinos.webp": rhinos_default,
	"./art/banners/roses.webp": roses_default,
	"./art/banners/sharks.webp": sharks_default,
	"./art/banners/shields.webp": shields_default,
	"./art/banners/skulls.webp": skulls_default,
	"./art/banners/stars.webp": stars_default,
	"./art/banners/swans.webp": swans_default,
	"./art/banners/trolls.webp": trolls_default,
	"./art/banners/unicorns.webp": unicorns_default,
	"./art/banners/vikings.webp": vikings_default,
	"./art/banners/wolves.webp": wolves_default,
	"./art/buildings/barracks-1.webp": barracks_1_default,
	"./art/buildings/barracks-2.webp": barracks_2_default,
	"./art/buildings/barracks-3.webp": barracks_3_default,
	"./art/buildings/barracks-4.webp": barracks_4_default,
	"./art/buildings/barracks-5.webp": barracks_5_default,
	"./art/buildings/barracks-big.webp": barracks_big_default,
	"./art/buildings/barracks-medium.webp": barracks_medium_default,
	"./art/buildings/barracks-small.webp": barracks_small_default,
	"./art/buildings/barracks.webp": barracks_default$1,
	"./art/buildings/church-1.webp": church_1_default,
	"./art/buildings/church-2.webp": church_2_default,
	"./art/buildings/church-3.webp": church_3_default,
	"./art/buildings/church-big.webp": church_big_default,
	"./art/buildings/church-medium.webp": church_medium_default,
	"./art/buildings/church-small.webp": church_small_default,
	"./art/buildings/developershall.webp": developershall_default,
	"./art/buildings/forge-1.webp": forge_1_default,
	"./art/buildings/forge-2.webp": forge_2_default,
	"./art/buildings/forge-3.webp": forge_3_default,
	"./art/buildings/forge-4.webp": forge_4_default,
	"./art/buildings/forge-5.webp": forge_5_default,
	"./art/buildings/forge-big.webp": forge_big_default,
	"./art/buildings/forge-medium.webp": forge_medium_default,
	"./art/buildings/forge-small.webp": forge_small_default,
	"./art/buildings/gymnasium.webp": gymnasium_default,
	"./art/buildings/smithy-1.webp": smithy_1_default,
	"./art/buildings/smithy-2.webp": smithy_2_default,
	"./art/buildings/smithy-3.webp": smithy_3_default,
	"./art/buildings/smithy-4.webp": smithy_4_default,
	"./art/buildings/smithy-5.webp": smithy_5_default,
	"./art/buildings/smithy-6.webp": smithy_6_default,
	"./art/buildings/smithy-big.webp": smithy_big_default,
	"./art/buildings/smithy-medium.webp": smithy_medium_default,
	"./art/buildings/smithy-small.webp": smithy_small_default,
	"./art/buildings/stables.webp": stables_default,
	"./art/buildings/steelmill.webp": steelmill_default,
	"./art/buildings/strongroom-1.webp": strongroom_1_default,
	"./art/buildings/strongroom-2.webp": strongroom_2_default,
	"./art/buildings/strongroom-3.webp": strongroom_3_default,
	"./art/buildings/strongroom-4.webp": strongroom_4_default,
	"./art/buildings/strongroom-5.webp": strongroom_5_default,
	"./art/buildings/strongroom-big.webp": strongroom_big_default,
	"./art/buildings/strongroom-medium.webp": strongroom_medium_default,
	"./art/buildings/strongroom-small.webp": strongroom_small_default,
	"./art/buildings/tower-1.webp": tower_1_default,
	"./art/buildings/tower-2.webp": tower_2_default,
	"./art/buildings/tower-3.webp": tower_3_default,
	"./art/buildings/tower-4.webp": tower_4_default,
	"./art/buildings/tower-5.webp": tower_5_default,
	"./art/buildings/tower-big.webp": tower_big_default,
	"./art/buildings/tower-medium.webp": tower_medium_default,
	"./art/buildings/tower-small.webp": tower_small_default,
	"./art/buildings/tower.webp": tower_default,
	"./art/buildings/traininghall-1.webp": traininghall_1_default,
	"./art/buildings/traininghall-2.webp": traininghall_2_default,
	"./art/buildings/traininghall-3.webp": traininghall_3_default,
	"./art/buildings/traininghall-4.webp": traininghall_4_default,
	"./art/buildings/traininghall-5.webp": traininghall_5_default,
	"./art/buildings/traininghall-big.webp": traininghall_big_default,
	"./art/buildings/traininghall-medium.webp": traininghall_medium_default,
	"./art/buildings/traininghall-small.webp": traininghall_small_default,
	"./art/buildings/walls-big.webp": walls_big_default,
	"./art/buildings/walls-medium.webp": walls_medium_default,
	"./art/buildings/walls-small.webp": walls_small_default,
	"./art/buildings/walls.webp": walls_default,
	"./art/duel/move-charge-800.webp": move_charge_800_default,
	"./art/duel/move-charge.webp": move_charge_default,
	"./art/duel/move-shield-800.webp": move_shield_800_default,
	"./art/duel/move-shield.webp": move_shield_default,
	"./art/duel/move-volley-800.webp": move_volley_800_default,
	"./art/duel/move-volley.webp": move_volley_default,
	"./art/fx/fire.webp": fire_default,
	"./art/fx/heal.webp": heal_default,
	"./art/fx/impact.webp": impact_default,
	"./art/fx/lightning.webp": lightning_default,
	"./art/fx/magic.webp": magic_default,
	"./art/fx/victory.webp": victory_default$1,
	"./art/items/admiral-s-coat.webp": admiral_s_coat_default,
	"./art/items/anchor-buckler.webp": anchor_buckler_default,
	"./art/items/apprentice-robe.webp": apprentice_robe_default,
	"./art/items/apprentice-wand.webp": apprentice_wand_default,
	"./art/items/ash-staff.webp": ash_staff_default,
	"./art/items/bamboo-armour.webp": bamboo_armour_default,
	"./art/items/banner-shield.webp": banner_shield_default,
	"./art/items/battle-axe.webp": battle_axe_default,
	"./art/items/bear-axe.webp": bear_axe_default,
	"./art/items/black-belt-gi.webp": black_belt_gi_default,
	"./art/items/blaze-staff.webp": blaze_staff_default,
	"./art/items/blue-robe.webp": blue_robe_default,
	"./art/items/bo-staff.webp": bo_staff_default,
	"./art/items/boarding-axe.webp": boarding_axe_default,
	"./art/items/bone-armour.webp": bone_armour_default,
	"./art/items/bone-shield.webp": bone_shield_default,
	"./art/items/bone-wand.webp": bone_wand_default,
	"./art/items/book-of-fire.webp": book_of_fire_default,
	"./art/items/book-of-herbs.webp": book_of_herbs_default,
	"./art/items/book-of-stars.webp": book_of_stars_default,
	"./art/items/boomerang.webp": boomerang_default,
	"./art/items/brass-buckler.webp": brass_buckler_default,
	"./art/items/broadsword.webp": broadsword_default,
	"./art/items/candle-lantern.webp": candle_lantern_default,
	"./art/items/captain-s-buckler.webp": captain_s_buckler_default,
	"./art/items/captain-s-vest.webp": captain_s_vest_default,
	"./art/items/chainmail-armour.webp": chainmail_armour_default,
	"./art/items/champion-s-plate.webp": champion_s_plate_default,
	"./art/items/champion-s-shield.webp": champion_s_shield_default,
	"./art/items/champion-s-sword.webp": champion_s_sword_default,
	"./art/items/cloth-bracers.webp": cloth_bracers_default,
	"./art/items/cloth-robe.webp": cloth_robe_default,
	"./art/items/cloth-tunic.webp": cloth_tunic_default,
	"./art/items/coral-cutlass.webp": coral_cutlass_default,
	"./art/items/crane-armour.webp": crane_armour_default,
	"./art/items/crane-blade.webp": crane_blade_default,
	"./art/items/crane-fan.webp": crane_fan_default,
	"./art/items/crystal-orb.webp": crystal_orb_default,
	"./art/items/crystal-sceptre.webp": crystal_sceptre_default,
	"./art/items/crystal-shield.webp": crystal_shield_default,
	"./art/items/crystal-wand.webp": crystal_wand_default,
	"./art/items/curved-sword.webp": curved_sword_default,
	"./art/items/cutlass.webp": cutlass_default,
	"./art/items/dagger.webp": dagger_default,
	"./art/items/dark-robe.webp": dark_robe_default,
	"./art/items/dawn-blade.webp": dawn_blade_default,
	"./art/items/dawn-robe.webp": dawn_robe_default,
	"./art/items/dragon-bracers.webp": dragon_bracers_default,
	"./art/items/dragon-fist-wraps.webp": dragon_fist_wraps_default,
	"./art/items/ember-robe.webp": ember_robe_default,
	"./art/items/ember-rod.webp": ember_rod_default,
	"./art/items/ember-stone.webp": ember_stone_default,
	"./art/items/falcon-s-sword.webp": falcon_s_sword_default,
	"./art/items/firestorm-robe.webp": firestorm_robe_default,
	"./art/items/flame-orb.webp": flame_orb_default,
	"./art/items/flame-robe.webp": flame_robe_default,
	"./art/items/flame-staff.webp": flame_staff_default,
	"./art/items/fur-wrap.webp": fur_wrap_default,
	"./art/items/ghost-lantern.webp": ghost_lantern_default,
	"./art/items/ghost-staff.webp": ghost_staff_default,
	"./art/items/ghostly-robe.webp": ghostly_robe_default,
	"./art/items/golden-sun-charm.webp": golden_sun_charm_default,
	"./art/items/great-axe.webp": great_axe_default,
	"./art/items/grey-hood.webp": grey_hood_default,
	"./art/items/grey-robe.webp": grey_robe_default,
	"./art/items/hand-axe.webp": hand_axe_default,
	"./art/items/hand-wraps.webp": hand_wraps_default,
	"./art/items/healing-orb.webp": healing_orb_default,
	"./art/items/herb-pouch.webp": herb_pouch_default,
	"./art/items/hero-s-armour.webp": hero_s_armour_default,
	"./art/items/hero-s-shield.webp": hero_s_shield_default,
	"./art/items/hide-armour.webp": hide_armour_default,
	"./art/items/hide-shield.webp": hide_shield_default,
	"./art/items/hooked-blade.webp": hooked_blade_default,
	"./art/items/hooked-gloves.webp": hooked_gloves_default,
	"./art/items/inferno-staff.webp": inferno_staff_default,
	"./art/items/iron-bracers.webp": iron_bracers_default,
	"./art/items/iron-fan.webp": iron_fan_default,
	"./art/items/iron-fists.webp": iron_fists_default,
	"./art/items/iron-shield.webp": iron_shield_default,
	"./art/items/iron-sword.webp": iron_sword_default,
	"./art/items/jade-bracers.webp": jade_bracers_default,
	"./art/items/jade-staff.webp": jade_staff_default,
	"./art/items/kai-tunic.webp": kai_tunic_default,
	"./art/items/kite-shield.webp": kite_shield_default,
	"./art/items/knight-s-mace.webp": knight_s_mace_default,
	"./art/items/knight-s-plate.webp": knight_s_plate_default,
	"./art/items/knobbly-club.webp": knobbly_club_default,
	"./art/items/lacquered-armour.webp": lacquered_armour_default,
	"./art/items/lance.webp": lance_default,
	"./art/items/leather-armour.webp": leather_armour_default,
	"./art/items/leather-bracers.webp": leather_bracers_default,
	"./art/items/leather-gloves.webp": leather_gloves_default,
	"./art/items/leather-longcoat.webp": leather_longcoat_default,
	"./art/items/leather-vest.webp": leather_vest_default,
	"./art/items/light-staff.webp": light_staff_default,
	"./art/items/linen-robe.webp": linen_robe_default,
	"./art/items/lion-s-shield.webp": lion_s_shield_default,
	"./art/items/long-sword.webp": long_sword_default,
	"./art/items/lucky-charm.webp": lucky_charm_default,
	"./art/items/mace.webp": mace_default,
	"./art/items/mage-robe.webp": mage_robe_default,
	"./art/items/mammoth-hide.webp": mammoth_hide_default,
	"./art/items/mammoth-shield.webp": mammoth_shield_default,
	"./art/items/master-s-gi.webp": master_s_gi_default,
	"./art/items/midnight-cloak.webp": midnight_cloak_default,
	"./art/items/midnight-robe.webp": midnight_robe_default,
	"./art/items/moon-armour.webp": moon_armour_default,
	"./art/items/moon-blade.webp": moon_blade_default,
	"./art/items/moon-dagger.webp": moon_dagger_default,
	"./art/items/moon-fan.webp": moon_fan_default,
	"./art/items/moon-orb.webp": moon_orb_default,
	"./art/items/moonbone-staff.webp": moonbone_staff_default,
	"./art/items/moonlit-robe.webp": moonlit_robe_default,
	"./art/items/moonstone-wand.webp": moonstone_wand_default,
	"./art/items/moonstone.webp": moonstone_default,
	"./art/items/morning-star.webp": morning_star_default,
	"./art/items/night-blade.webp": night_blade_default,
	"./art/items/night-gloves.webp": night_gloves_default,
	"./art/items/night-leathers.webp": night_leathers_default,
	"./art/items/night-orb.webp": night_orb_default,
	"./art/items/night-sceptre.webp": night_sceptre_default,
	"./art/items/nunchaku.webp": nunchaku_default,
	"./art/items/oak-staff.webp": oak_staff_default,
	"./art/items/padded-jacket.webp": padded_jacket_default,
	"./art/items/padded-robe.webp": padded_robe_default,
	"./art/items/paper-fan.webp": paper_fan_default,
	"./art/items/phoenix-feather.webp": phoenix_feather_default,
	"./art/items/phoenix-robe.webp": phoenix_robe_default,
	"./art/items/plated-robe.webp": plated_robe_default,
	"./art/items/platemail-armour.webp": platemail_armour_default,
	"./art/items/platinum-shield.webp": platinum_shield_default,
	"./art/items/quilted-coat.webp": quilted_coat_default,
	"./art/items/rags.webp": rags_default,
	"./art/items/raven-feather.webp": raven_feather_default,
	"./art/items/raven-robe.webp": raven_robe_default,
	"./art/items/raven-staff.webp": raven_staff_default,
	"./art/items/red-robe.webp": red_robe_default,
	"./art/items/ring-mail.webp": ring_mail_default,
	"./art/items/round-shield.webp": round_shield_default,
	"./art/items/royal-plate.webp": royal_plate_default,
	"./art/items/royal-shield.webp": royal_shield_default,
	"./art/items/royal-sword.webp": royal_sword_default,
	"./art/items/rune-robe.webp": rune_robe_default,
	"./art/items/rune-tome.webp": rune_tome_default,
	"./art/items/rune-wand.webp": rune_wand_default,
	"./art/items/sabre.webp": sabre_default,
	"./art/items/scale-mail.webp": scale_mail_default,
	"./art/items/scythe.webp": scythe_default,
	"./art/items/sea-coat.webp": sea_coat_default,
	"./art/items/sea-sabre.webp": sea_sabre_default,
	"./art/items/shadow-cloak.webp": shadow_cloak_default,
	"./art/items/shadow-fang.webp": shadow_fang_default,
	"./art/items/shadow-gloves.webp": shadow_gloves_default,
	"./art/items/shadow-robe.webp": shadow_robe_default,
	"./art/items/shadow-staff.webp": shadow_staff_default,
	"./art/items/ship-s-buckler.webp": ship_s_buckler_default,
	"./art/items/short-blade.webp": short_blade_default,
	"./art/items/shortsword.webp": shortsword_default,
	"./art/items/silent-leathers.webp": silent_leathers_default,
	"./art/items/silver-mace.webp": silver_mace_default,
	"./art/items/silver-robe.webp": silver_robe_default,
	"./art/items/silver-sceptre.webp": silver_sceptre_default,
	"./art/items/silver-shield.webp": silver_shield_default,
	"./art/items/silver-sword.webp": silver_sword_default,
	"./art/items/sky-sword.webp": sky_sword_default,
	"./art/items/smoke-bombs.webp": smoke_bombs_default,
	"./art/items/spark-charm.webp": spark_charm_default,
	"./art/items/spark-wand.webp": spark_wand_default,
	"./art/items/spell-book.webp": spell_book_default,
	"./art/items/spiked-shield.webp": spiked_shield_default,
	"./art/items/spirit-book.webp": spirit_book_default,
	"./art/items/staff.webp": staff_default,
	"./art/items/star-charm.webp": star_charm_default,
	"./art/items/star-robe.webp": star_robe_default,
	"./art/items/star-staff.webp": star_staff_default,
	"./art/items/star-wand.webp": star_wand_default,
	"./art/items/starfall-staff.webp": starfall_staff_default,
	"./art/items/steel-blade.webp": steel_blade_default,
	"./art/items/steel-fan.webp": steel_fan_default,
	"./art/items/stone-hammer.webp": stone_hammer_default,
	"./art/items/storm-buckler.webp": storm_buckler_default,
	"./art/items/storm-coat.webp": storm_coat_default,
	"./art/items/storm-cutlass.webp": storm_cutlass_default,
	"./art/items/striped-shirt.webp": striped_shirt_default,
	"./art/items/sun-charm.webp": sun_charm_default,
	"./art/items/sun-orb.webp": sun_orb_default,
	"./art/items/sunlight-robe.webp": sunlight_robe_default,
	"./art/items/sunrise-sceptre.webp": sunrise_sceptre_default,
	"./art/items/throwing-stars.webp": throwing_stars_default,
	"./art/items/thunder-axe.webp": thunder_axe_default,
	"./art/items/tiger-bracers.webp": tiger_bracers_default,
	"./art/items/tiger-claws.webp": tiger_claws_default,
	"./art/items/tiger-gi.webp": tiger_gi_default,
	"./art/items/tower-shield.webp": tower_shield_default,
	"./art/items/training-gi.webp": training_gi_default,
	"./art/items/tusk-shield.webp": tusk_shield_default,
	"./art/items/twin-daggers.webp": twin_daggers_default,
	"./art/items/wand.webp": wand_default,
	"./art/items/war-fan.webp": war_fan_default,
	"./art/items/white-robe.webp": white_robe_default,
	"./art/items/willow-rod.webp": willow_rod_default,
	"./art/items/wizard-s-staff.webp": wizard_s_staff_default,
	"./art/items/wolf-pelt-armour.webp": wolf_pelt_armour_default,
	"./art/items/wooden-armour.webp": wooden_armour_default,
	"./art/items/wooden-buckler.webp": wooden_buckler_default,
	"./art/items/wooden-shield.webp": wooden_shield_default,
	"./art/items/wooden-sword.webp": wooden_sword_default,
	"./art/items/wool-robe.webp": wool_robe_default,
	"./art/kingdoms/bunny-hollow-800.webp": bunny_hollow_800_default,
	"./art/kingdoms/bunny-hollow.webp": bunny_hollow_default,
	"./art/kingdoms/dragons-rest-800.webp": dragons_rest_800_default,
	"./art/kingdoms/dragons-rest.webp": dragons_rest_default,
	"./art/kingdoms/hilltop-hold-800.webp": hilltop_hold_800_default,
	"./art/kingdoms/hilltop-hold.webp": hilltop_hold_default,
	"./art/kingdoms/ironwood-800.webp": ironwood_800_default,
	"./art/kingdoms/ironwood.webp": ironwood_default,
	"./art/kingdoms/pebble-bridge-800.webp": pebble_bridge_800_default,
	"./art/kingdoms/pebble-bridge.webp": pebble_bridge_default,
	"./art/kingdoms/stormcrag-800.webp": stormcrag_800_default,
	"./art/kingdoms/stormcrag.webp": stormcrag_default,
	"./art/members/dwarf-assassin-female-1-small.webp": dwarf_assassin_female_1_small_default,
	"./art/members/dwarf-assassin-female-1.webp": dwarf_assassin_female_1_default,
	"./art/members/dwarf-assassin-female-2-small.webp": dwarf_assassin_female_2_small_default,
	"./art/members/dwarf-assassin-female-2.webp": dwarf_assassin_female_2_default,
	"./art/members/dwarf-assassin-male-1-small.webp": dwarf_assassin_male_1_small_default,
	"./art/members/dwarf-assassin-male-1.webp": dwarf_assassin_male_1_default,
	"./art/members/dwarf-assassin-male-2-small.webp": dwarf_assassin_male_2_small_default,
	"./art/members/dwarf-assassin-male-2.webp": dwarf_assassin_male_2_default,
	"./art/members/dwarf-barbarian-female-1-small.webp": dwarf_barbarian_female_1_small_default,
	"./art/members/dwarf-barbarian-female-1.webp": dwarf_barbarian_female_1_default,
	"./art/members/dwarf-barbarian-female-2-small.webp": dwarf_barbarian_female_2_small_default,
	"./art/members/dwarf-barbarian-female-2.webp": dwarf_barbarian_female_2_default,
	"./art/members/dwarf-barbarian-male-1-small.webp": dwarf_barbarian_male_1_small_default,
	"./art/members/dwarf-barbarian-male-1.webp": dwarf_barbarian_male_1_default,
	"./art/members/dwarf-barbarian-male-2-small.webp": dwarf_barbarian_male_2_small_default,
	"./art/members/dwarf-barbarian-male-2.webp": dwarf_barbarian_male_2_default,
	"./art/members/dwarf-healer-female-1-small.webp": dwarf_healer_female_1_small_default,
	"./art/members/dwarf-healer-female-1.webp": dwarf_healer_female_1_default,
	"./art/members/dwarf-healer-female-2-small.webp": dwarf_healer_female_2_small_default,
	"./art/members/dwarf-healer-female-2.webp": dwarf_healer_female_2_default,
	"./art/members/dwarf-healer-male-1-small.webp": dwarf_healer_male_1_small_default,
	"./art/members/dwarf-healer-male-1.webp": dwarf_healer_male_1_default,
	"./art/members/dwarf-healer-male-2-small.webp": dwarf_healer_male_2_small_default,
	"./art/members/dwarf-healer-male-2.webp": dwarf_healer_male_2_default,
	"./art/members/dwarf-knight-female-1-small.webp": dwarf_knight_female_1_small_default,
	"./art/members/dwarf-knight-female-1.webp": dwarf_knight_female_1_default,
	"./art/members/dwarf-knight-female-2-small.webp": dwarf_knight_female_2_small_default,
	"./art/members/dwarf-knight-female-2.webp": dwarf_knight_female_2_default,
	"./art/members/dwarf-knight-male-1-small.webp": dwarf_knight_male_1_small_default,
	"./art/members/dwarf-knight-male-1.webp": dwarf_knight_male_1_default,
	"./art/members/dwarf-knight-male-2-small.webp": dwarf_knight_male_2_small_default,
	"./art/members/dwarf-knight-male-2.webp": dwarf_knight_male_2_default,
	"./art/members/dwarf-martial-artist-female-1-small.webp": dwarf_martial_artist_female_1_small_default,
	"./art/members/dwarf-martial-artist-female-1.webp": dwarf_martial_artist_female_1_default,
	"./art/members/dwarf-martial-artist-female-2-small.webp": dwarf_martial_artist_female_2_small_default,
	"./art/members/dwarf-martial-artist-female-2.webp": dwarf_martial_artist_female_2_default,
	"./art/members/dwarf-martial-artist-male-1-small.webp": dwarf_martial_artist_male_1_small_default,
	"./art/members/dwarf-martial-artist-male-1.webp": dwarf_martial_artist_male_1_default,
	"./art/members/dwarf-martial-artist-male-2-small.webp": dwarf_martial_artist_male_2_small_default,
	"./art/members/dwarf-martial-artist-male-2.webp": dwarf_martial_artist_male_2_default,
	"./art/members/dwarf-necromancer-female-1-small.webp": dwarf_necromancer_female_1_small_default,
	"./art/members/dwarf-necromancer-female-1.webp": dwarf_necromancer_female_1_default,
	"./art/members/dwarf-necromancer-female-2-small.webp": dwarf_necromancer_female_2_small_default,
	"./art/members/dwarf-necromancer-female-2.webp": dwarf_necromancer_female_2_default,
	"./art/members/dwarf-necromancer-male-1-small.webp": dwarf_necromancer_male_1_small_default,
	"./art/members/dwarf-necromancer-male-1.webp": dwarf_necromancer_male_1_default,
	"./art/members/dwarf-necromancer-male-2-small.webp": dwarf_necromancer_male_2_small_default,
	"./art/members/dwarf-necromancer-male-2.webp": dwarf_necromancer_male_2_default,
	"./art/members/dwarf-pirate-female-1-small.webp": dwarf_pirate_female_1_small_default,
	"./art/members/dwarf-pirate-female-1.webp": dwarf_pirate_female_1_default,
	"./art/members/dwarf-pirate-female-2-small.webp": dwarf_pirate_female_2_small_default,
	"./art/members/dwarf-pirate-female-2.webp": dwarf_pirate_female_2_default,
	"./art/members/dwarf-pirate-male-1-small.webp": dwarf_pirate_male_1_small_default,
	"./art/members/dwarf-pirate-male-1.webp": dwarf_pirate_male_1_default,
	"./art/members/dwarf-pirate-male-2-small.webp": dwarf_pirate_male_2_small_default,
	"./art/members/dwarf-pirate-male-2.webp": dwarf_pirate_male_2_default,
	"./art/members/dwarf-samurai-female-1-small.webp": dwarf_samurai_female_1_small_default,
	"./art/members/dwarf-samurai-female-1.webp": dwarf_samurai_female_1_default,
	"./art/members/dwarf-samurai-female-2-small.webp": dwarf_samurai_female_2_small_default,
	"./art/members/dwarf-samurai-female-2.webp": dwarf_samurai_female_2_default,
	"./art/members/dwarf-samurai-male-1-small.webp": dwarf_samurai_male_1_small_default,
	"./art/members/dwarf-samurai-male-1.webp": dwarf_samurai_male_1_default,
	"./art/members/dwarf-samurai-male-2-small.webp": dwarf_samurai_male_2_small_default,
	"./art/members/dwarf-samurai-male-2.webp": dwarf_samurai_male_2_default,
	"./art/members/dwarf-sorcerer-female-1-small.webp": dwarf_sorcerer_female_1_small_default,
	"./art/members/dwarf-sorcerer-female-1.webp": dwarf_sorcerer_female_1_default,
	"./art/members/dwarf-sorcerer-female-2-small.webp": dwarf_sorcerer_female_2_small_default,
	"./art/members/dwarf-sorcerer-female-2.webp": dwarf_sorcerer_female_2_default,
	"./art/members/dwarf-sorcerer-male-1-small.webp": dwarf_sorcerer_male_1_small_default,
	"./art/members/dwarf-sorcerer-male-1.webp": dwarf_sorcerer_male_1_default,
	"./art/members/dwarf-sorcerer-male-2-small.webp": dwarf_sorcerer_male_2_small_default,
	"./art/members/dwarf-sorcerer-male-2.webp": dwarf_sorcerer_male_2_default,
	"./art/members/dwarf-warrior-female-1-small.webp": dwarf_warrior_female_1_small_default,
	"./art/members/dwarf-warrior-female-1.webp": dwarf_warrior_female_1_default,
	"./art/members/dwarf-warrior-female-2-small.webp": dwarf_warrior_female_2_small_default,
	"./art/members/dwarf-warrior-female-2.webp": dwarf_warrior_female_2_default,
	"./art/members/dwarf-warrior-male-1-small.webp": dwarf_warrior_male_1_small_default,
	"./art/members/dwarf-warrior-male-1.webp": dwarf_warrior_male_1_default,
	"./art/members/dwarf-warrior-male-2-small.webp": dwarf_warrior_male_2_small_default,
	"./art/members/dwarf-warrior-male-2.webp": dwarf_warrior_male_2_default,
	"./art/members/dwarf-wizard-female-1-small.webp": dwarf_wizard_female_1_small_default,
	"./art/members/dwarf-wizard-female-1.webp": dwarf_wizard_female_1_default,
	"./art/members/dwarf-wizard-female-2-small.webp": dwarf_wizard_female_2_small_default,
	"./art/members/dwarf-wizard-female-2.webp": dwarf_wizard_female_2_default,
	"./art/members/dwarf-wizard-male-1-small.webp": dwarf_wizard_male_1_small_default,
	"./art/members/dwarf-wizard-male-1.webp": dwarf_wizard_male_1_default,
	"./art/members/dwarf-wizard-male-2-small.webp": dwarf_wizard_male_2_small_default,
	"./art/members/dwarf-wizard-male-2.webp": dwarf_wizard_male_2_default,
	"./art/members/elf-assassin-female-1-small.webp": elf_assassin_female_1_small_default,
	"./art/members/elf-assassin-female-1.webp": elf_assassin_female_1_default,
	"./art/members/elf-assassin-female-2-small.webp": elf_assassin_female_2_small_default,
	"./art/members/elf-assassin-female-2.webp": elf_assassin_female_2_default,
	"./art/members/elf-assassin-male-1-small.webp": elf_assassin_male_1_small_default,
	"./art/members/elf-assassin-male-1.webp": elf_assassin_male_1_default,
	"./art/members/elf-assassin-male-2-small.webp": elf_assassin_male_2_small_default,
	"./art/members/elf-assassin-male-2.webp": elf_assassin_male_2_default,
	"./art/members/elf-barbarian-female-1-small.webp": elf_barbarian_female_1_small_default,
	"./art/members/elf-barbarian-female-1.webp": elf_barbarian_female_1_default,
	"./art/members/elf-barbarian-female-2-small.webp": elf_barbarian_female_2_small_default,
	"./art/members/elf-barbarian-female-2.webp": elf_barbarian_female_2_default,
	"./art/members/elf-barbarian-male-1-small.webp": elf_barbarian_male_1_small_default,
	"./art/members/elf-barbarian-male-1.webp": elf_barbarian_male_1_default,
	"./art/members/elf-barbarian-male-2-small.webp": elf_barbarian_male_2_small_default,
	"./art/members/elf-barbarian-male-2.webp": elf_barbarian_male_2_default,
	"./art/members/elf-healer-female-1-small.webp": elf_healer_female_1_small_default,
	"./art/members/elf-healer-female-1.webp": elf_healer_female_1_default,
	"./art/members/elf-healer-female-2-small.webp": elf_healer_female_2_small_default,
	"./art/members/elf-healer-female-2.webp": elf_healer_female_2_default,
	"./art/members/elf-healer-male-1-small.webp": elf_healer_male_1_small_default,
	"./art/members/elf-healer-male-1.webp": elf_healer_male_1_default,
	"./art/members/elf-healer-male-2-small.webp": elf_healer_male_2_small_default,
	"./art/members/elf-healer-male-2.webp": elf_healer_male_2_default,
	"./art/members/elf-knight-female-1-small.webp": elf_knight_female_1_small_default,
	"./art/members/elf-knight-female-1.webp": elf_knight_female_1_default,
	"./art/members/elf-knight-female-2-small.webp": elf_knight_female_2_small_default,
	"./art/members/elf-knight-female-2.webp": elf_knight_female_2_default,
	"./art/members/elf-knight-male-1-small.webp": elf_knight_male_1_small_default,
	"./art/members/elf-knight-male-1.webp": elf_knight_male_1_default,
	"./art/members/elf-knight-male-2-small.webp": elf_knight_male_2_small_default,
	"./art/members/elf-knight-male-2.webp": elf_knight_male_2_default,
	"./art/members/elf-martial-artist-female-1-small.webp": elf_martial_artist_female_1_small_default,
	"./art/members/elf-martial-artist-female-1.webp": elf_martial_artist_female_1_default,
	"./art/members/elf-martial-artist-female-2-small.webp": elf_martial_artist_female_2_small_default,
	"./art/members/elf-martial-artist-female-2.webp": elf_martial_artist_female_2_default,
	"./art/members/elf-martial-artist-male-1-small.webp": elf_martial_artist_male_1_small_default,
	"./art/members/elf-martial-artist-male-1.webp": elf_martial_artist_male_1_default,
	"./art/members/elf-martial-artist-male-2-small.webp": elf_martial_artist_male_2_small_default,
	"./art/members/elf-martial-artist-male-2.webp": elf_martial_artist_male_2_default,
	"./art/members/elf-necromancer-female-1-small.webp": elf_necromancer_female_1_small_default,
	"./art/members/elf-necromancer-female-1.webp": elf_necromancer_female_1_default,
	"./art/members/elf-necromancer-female-2-small.webp": elf_necromancer_female_2_small_default,
	"./art/members/elf-necromancer-female-2.webp": elf_necromancer_female_2_default,
	"./art/members/elf-necromancer-male-1-small.webp": elf_necromancer_male_1_small_default,
	"./art/members/elf-necromancer-male-1.webp": elf_necromancer_male_1_default,
	"./art/members/elf-necromancer-male-2-small.webp": elf_necromancer_male_2_small_default,
	"./art/members/elf-necromancer-male-2.webp": elf_necromancer_male_2_default,
	"./art/members/elf-pirate-female-1-small.webp": elf_pirate_female_1_small_default,
	"./art/members/elf-pirate-female-1.webp": elf_pirate_female_1_default,
	"./art/members/elf-pirate-female-2-small.webp": elf_pirate_female_2_small_default,
	"./art/members/elf-pirate-female-2.webp": elf_pirate_female_2_default,
	"./art/members/elf-pirate-male-1-small.webp": elf_pirate_male_1_small_default,
	"./art/members/elf-pirate-male-1.webp": elf_pirate_male_1_default,
	"./art/members/elf-pirate-male-2-small.webp": elf_pirate_male_2_small_default,
	"./art/members/elf-pirate-male-2.webp": elf_pirate_male_2_default,
	"./art/members/elf-samurai-female-1-small.webp": elf_samurai_female_1_small_default,
	"./art/members/elf-samurai-female-1.webp": elf_samurai_female_1_default,
	"./art/members/elf-samurai-female-2-small.webp": elf_samurai_female_2_small_default,
	"./art/members/elf-samurai-female-2.webp": elf_samurai_female_2_default,
	"./art/members/elf-samurai-male-1-small.webp": elf_samurai_male_1_small_default,
	"./art/members/elf-samurai-male-1.webp": elf_samurai_male_1_default,
	"./art/members/elf-samurai-male-2-small.webp": elf_samurai_male_2_small_default,
	"./art/members/elf-samurai-male-2.webp": elf_samurai_male_2_default,
	"./art/members/elf-sorcerer-female-1-small.webp": elf_sorcerer_female_1_small_default,
	"./art/members/elf-sorcerer-female-1.webp": elf_sorcerer_female_1_default,
	"./art/members/elf-sorcerer-female-2-small.webp": elf_sorcerer_female_2_small_default,
	"./art/members/elf-sorcerer-female-2.webp": elf_sorcerer_female_2_default,
	"./art/members/elf-sorcerer-male-1-small.webp": elf_sorcerer_male_1_small_default,
	"./art/members/elf-sorcerer-male-1.webp": elf_sorcerer_male_1_default,
	"./art/members/elf-sorcerer-male-2-small.webp": elf_sorcerer_male_2_small_default,
	"./art/members/elf-sorcerer-male-2.webp": elf_sorcerer_male_2_default,
	"./art/members/elf-warrior-female-1-small.webp": elf_warrior_female_1_small_default,
	"./art/members/elf-warrior-female-1.webp": elf_warrior_female_1_default,
	"./art/members/elf-warrior-female-2-small.webp": elf_warrior_female_2_small_default,
	"./art/members/elf-warrior-female-2.webp": elf_warrior_female_2_default,
	"./art/members/elf-warrior-male-1-small.webp": elf_warrior_male_1_small_default,
	"./art/members/elf-warrior-male-1.webp": elf_warrior_male_1_default,
	"./art/members/elf-warrior-male-2-small.webp": elf_warrior_male_2_small_default,
	"./art/members/elf-warrior-male-2.webp": elf_warrior_male_2_default,
	"./art/members/elf-wizard-female-1-small.webp": elf_wizard_female_1_small_default,
	"./art/members/elf-wizard-female-1.webp": elf_wizard_female_1_default,
	"./art/members/elf-wizard-female-2-small.webp": elf_wizard_female_2_small_default,
	"./art/members/elf-wizard-female-2.webp": elf_wizard_female_2_default,
	"./art/members/elf-wizard-male-1-small.webp": elf_wizard_male_1_small_default,
	"./art/members/elf-wizard-male-1.webp": elf_wizard_male_1_default,
	"./art/members/elf-wizard-male-2-small.webp": elf_wizard_male_2_small_default,
	"./art/members/elf-wizard-male-2.webp": elf_wizard_male_2_default,
	"./art/members/half-elf-assassin-female-1-small.webp": half_elf_assassin_female_1_small_default,
	"./art/members/half-elf-assassin-female-1.webp": half_elf_assassin_female_1_default,
	"./art/members/half-elf-assassin-female-2-small.webp": half_elf_assassin_female_2_small_default,
	"./art/members/half-elf-assassin-female-2.webp": half_elf_assassin_female_2_default,
	"./art/members/half-elf-assassin-male-1-small.webp": half_elf_assassin_male_1_small_default,
	"./art/members/half-elf-assassin-male-1.webp": half_elf_assassin_male_1_default,
	"./art/members/half-elf-assassin-male-2-small.webp": half_elf_assassin_male_2_small_default,
	"./art/members/half-elf-assassin-male-2.webp": half_elf_assassin_male_2_default,
	"./art/members/half-elf-barbarian-female-1-small.webp": half_elf_barbarian_female_1_small_default,
	"./art/members/half-elf-barbarian-female-1.webp": half_elf_barbarian_female_1_default,
	"./art/members/half-elf-barbarian-female-2-small.webp": half_elf_barbarian_female_2_small_default,
	"./art/members/half-elf-barbarian-female-2.webp": half_elf_barbarian_female_2_default,
	"./art/members/half-elf-barbarian-male-1-small.webp": half_elf_barbarian_male_1_small_default,
	"./art/members/half-elf-barbarian-male-1.webp": half_elf_barbarian_male_1_default,
	"./art/members/half-elf-barbarian-male-2-small.webp": half_elf_barbarian_male_2_small_default,
	"./art/members/half-elf-barbarian-male-2.webp": half_elf_barbarian_male_2_default,
	"./art/members/half-elf-healer-female-1-small.webp": half_elf_healer_female_1_small_default,
	"./art/members/half-elf-healer-female-1.webp": half_elf_healer_female_1_default,
	"./art/members/half-elf-healer-female-2-small.webp": half_elf_healer_female_2_small_default,
	"./art/members/half-elf-healer-female-2.webp": half_elf_healer_female_2_default,
	"./art/members/half-elf-healer-male-1-small.webp": half_elf_healer_male_1_small_default,
	"./art/members/half-elf-healer-male-1.webp": half_elf_healer_male_1_default,
	"./art/members/half-elf-healer-male-2-small.webp": half_elf_healer_male_2_small_default,
	"./art/members/half-elf-healer-male-2.webp": half_elf_healer_male_2_default,
	"./art/members/half-elf-knight-female-1-small.webp": half_elf_knight_female_1_small_default,
	"./art/members/half-elf-knight-female-1.webp": half_elf_knight_female_1_default,
	"./art/members/half-elf-knight-female-2-small.webp": half_elf_knight_female_2_small_default,
	"./art/members/half-elf-knight-female-2.webp": half_elf_knight_female_2_default,
	"./art/members/half-elf-knight-male-1-small.webp": half_elf_knight_male_1_small_default,
	"./art/members/half-elf-knight-male-1.webp": half_elf_knight_male_1_default,
	"./art/members/half-elf-knight-male-2-small.webp": half_elf_knight_male_2_small_default,
	"./art/members/half-elf-knight-male-2.webp": half_elf_knight_male_2_default,
	"./art/members/half-elf-martial-artist-female-1-small.webp": half_elf_martial_artist_female_1_small_default,
	"./art/members/half-elf-martial-artist-female-1.webp": half_elf_martial_artist_female_1_default,
	"./art/members/half-elf-martial-artist-female-2-small.webp": half_elf_martial_artist_female_2_small_default,
	"./art/members/half-elf-martial-artist-female-2.webp": half_elf_martial_artist_female_2_default,
	"./art/members/half-elf-martial-artist-male-1-small.webp": half_elf_martial_artist_male_1_small_default,
	"./art/members/half-elf-martial-artist-male-1.webp": half_elf_martial_artist_male_1_default,
	"./art/members/half-elf-martial-artist-male-2-small.webp": half_elf_martial_artist_male_2_small_default,
	"./art/members/half-elf-martial-artist-male-2.webp": half_elf_martial_artist_male_2_default,
	"./art/members/half-elf-necromancer-female-1-small.webp": half_elf_necromancer_female_1_small_default,
	"./art/members/half-elf-necromancer-female-1.webp": half_elf_necromancer_female_1_default,
	"./art/members/half-elf-necromancer-female-2-small.webp": half_elf_necromancer_female_2_small_default,
	"./art/members/half-elf-necromancer-female-2.webp": half_elf_necromancer_female_2_default,
	"./art/members/half-elf-necromancer-male-1-small.webp": half_elf_necromancer_male_1_small_default,
	"./art/members/half-elf-necromancer-male-1.webp": half_elf_necromancer_male_1_default,
	"./art/members/half-elf-necromancer-male-2-small.webp": half_elf_necromancer_male_2_small_default,
	"./art/members/half-elf-necromancer-male-2.webp": half_elf_necromancer_male_2_default,
	"./art/members/half-elf-pirate-female-1-small.webp": half_elf_pirate_female_1_small_default,
	"./art/members/half-elf-pirate-female-1.webp": half_elf_pirate_female_1_default,
	"./art/members/half-elf-pirate-female-2-small.webp": half_elf_pirate_female_2_small_default,
	"./art/members/half-elf-pirate-female-2.webp": half_elf_pirate_female_2_default,
	"./art/members/half-elf-pirate-male-1-small.webp": half_elf_pirate_male_1_small_default,
	"./art/members/half-elf-pirate-male-1.webp": half_elf_pirate_male_1_default,
	"./art/members/half-elf-pirate-male-2-small.webp": half_elf_pirate_male_2_small_default,
	"./art/members/half-elf-pirate-male-2.webp": half_elf_pirate_male_2_default,
	"./art/members/half-elf-samurai-female-1-small.webp": half_elf_samurai_female_1_small_default,
	"./art/members/half-elf-samurai-female-1.webp": half_elf_samurai_female_1_default,
	"./art/members/half-elf-samurai-female-2-small.webp": half_elf_samurai_female_2_small_default,
	"./art/members/half-elf-samurai-female-2.webp": half_elf_samurai_female_2_default,
	"./art/members/half-elf-samurai-male-1-small.webp": half_elf_samurai_male_1_small_default,
	"./art/members/half-elf-samurai-male-1.webp": half_elf_samurai_male_1_default,
	"./art/members/half-elf-samurai-male-2-small.webp": half_elf_samurai_male_2_small_default,
	"./art/members/half-elf-samurai-male-2.webp": half_elf_samurai_male_2_default,
	"./art/members/half-elf-sorcerer-female-1-small.webp": half_elf_sorcerer_female_1_small_default,
	"./art/members/half-elf-sorcerer-female-1.webp": half_elf_sorcerer_female_1_default,
	"./art/members/half-elf-sorcerer-female-2-small.webp": half_elf_sorcerer_female_2_small_default,
	"./art/members/half-elf-sorcerer-female-2.webp": half_elf_sorcerer_female_2_default,
	"./art/members/half-elf-sorcerer-male-1-small.webp": half_elf_sorcerer_male_1_small_default,
	"./art/members/half-elf-sorcerer-male-1.webp": half_elf_sorcerer_male_1_default,
	"./art/members/half-elf-sorcerer-male-2-small.webp": half_elf_sorcerer_male_2_small_default,
	"./art/members/half-elf-sorcerer-male-2.webp": half_elf_sorcerer_male_2_default,
	"./art/members/half-elf-warrior-female-1-small.webp": half_elf_warrior_female_1_small_default,
	"./art/members/half-elf-warrior-female-1.webp": half_elf_warrior_female_1_default,
	"./art/members/half-elf-warrior-female-2-small.webp": half_elf_warrior_female_2_small_default,
	"./art/members/half-elf-warrior-female-2.webp": half_elf_warrior_female_2_default,
	"./art/members/half-elf-warrior-male-1-small.webp": half_elf_warrior_male_1_small_default,
	"./art/members/half-elf-warrior-male-1.webp": half_elf_warrior_male_1_default,
	"./art/members/half-elf-warrior-male-2-small.webp": half_elf_warrior_male_2_small_default,
	"./art/members/half-elf-warrior-male-2.webp": half_elf_warrior_male_2_default,
	"./art/members/half-elf-wizard-female-1-small.webp": half_elf_wizard_female_1_small_default,
	"./art/members/half-elf-wizard-female-1.webp": half_elf_wizard_female_1_default,
	"./art/members/half-elf-wizard-female-2-small.webp": half_elf_wizard_female_2_small_default,
	"./art/members/half-elf-wizard-female-2.webp": half_elf_wizard_female_2_default,
	"./art/members/half-elf-wizard-male-1-small.webp": half_elf_wizard_male_1_small_default,
	"./art/members/half-elf-wizard-male-1.webp": half_elf_wizard_male_1_default,
	"./art/members/half-elf-wizard-male-2-small.webp": half_elf_wizard_male_2_small_default,
	"./art/members/half-elf-wizard-male-2.webp": half_elf_wizard_male_2_default,
	"./art/members/halfling-assassin-female-1-small.webp": halfling_assassin_female_1_small_default,
	"./art/members/halfling-assassin-female-1.webp": halfling_assassin_female_1_default,
	"./art/members/halfling-assassin-female-2-small.webp": halfling_assassin_female_2_small_default,
	"./art/members/halfling-assassin-female-2.webp": halfling_assassin_female_2_default,
	"./art/members/halfling-assassin-male-1-small.webp": halfling_assassin_male_1_small_default,
	"./art/members/halfling-assassin-male-1.webp": halfling_assassin_male_1_default,
	"./art/members/halfling-assassin-male-2-small.webp": halfling_assassin_male_2_small_default,
	"./art/members/halfling-assassin-male-2.webp": halfling_assassin_male_2_default,
	"./art/members/halfling-barbarian-female-1-small.webp": halfling_barbarian_female_1_small_default,
	"./art/members/halfling-barbarian-female-1.webp": halfling_barbarian_female_1_default,
	"./art/members/halfling-barbarian-female-2-small.webp": halfling_barbarian_female_2_small_default,
	"./art/members/halfling-barbarian-female-2.webp": halfling_barbarian_female_2_default,
	"./art/members/halfling-barbarian-male-1-small.webp": halfling_barbarian_male_1_small_default,
	"./art/members/halfling-barbarian-male-1.webp": halfling_barbarian_male_1_default,
	"./art/members/halfling-barbarian-male-2-small.webp": halfling_barbarian_male_2_small_default,
	"./art/members/halfling-barbarian-male-2.webp": halfling_barbarian_male_2_default,
	"./art/members/halfling-healer-female-1-small.webp": halfling_healer_female_1_small_default,
	"./art/members/halfling-healer-female-1.webp": halfling_healer_female_1_default,
	"./art/members/halfling-healer-female-2-small.webp": halfling_healer_female_2_small_default,
	"./art/members/halfling-healer-female-2.webp": halfling_healer_female_2_default,
	"./art/members/halfling-healer-male-1-small.webp": halfling_healer_male_1_small_default,
	"./art/members/halfling-healer-male-1.webp": halfling_healer_male_1_default,
	"./art/members/halfling-healer-male-2-small.webp": halfling_healer_male_2_small_default,
	"./art/members/halfling-healer-male-2.webp": halfling_healer_male_2_default,
	"./art/members/halfling-knight-female-1-small.webp": halfling_knight_female_1_small_default,
	"./art/members/halfling-knight-female-1.webp": halfling_knight_female_1_default,
	"./art/members/halfling-knight-female-2-small.webp": halfling_knight_female_2_small_default,
	"./art/members/halfling-knight-female-2.webp": halfling_knight_female_2_default,
	"./art/members/halfling-knight-male-1-small.webp": halfling_knight_male_1_small_default,
	"./art/members/halfling-knight-male-1.webp": halfling_knight_male_1_default,
	"./art/members/halfling-knight-male-2-small.webp": halfling_knight_male_2_small_default,
	"./art/members/halfling-knight-male-2.webp": halfling_knight_male_2_default,
	"./art/members/halfling-martial-artist-female-1-small.webp": halfling_martial_artist_female_1_small_default,
	"./art/members/halfling-martial-artist-female-1.webp": halfling_martial_artist_female_1_default,
	"./art/members/halfling-martial-artist-female-2-small.webp": halfling_martial_artist_female_2_small_default,
	"./art/members/halfling-martial-artist-female-2.webp": halfling_martial_artist_female_2_default,
	"./art/members/halfling-martial-artist-male-1-small.webp": halfling_martial_artist_male_1_small_default,
	"./art/members/halfling-martial-artist-male-1.webp": halfling_martial_artist_male_1_default,
	"./art/members/halfling-martial-artist-male-2-small.webp": halfling_martial_artist_male_2_small_default,
	"./art/members/halfling-martial-artist-male-2.webp": halfling_martial_artist_male_2_default,
	"./art/members/halfling-necromancer-female-1-small.webp": halfling_necromancer_female_1_small_default,
	"./art/members/halfling-necromancer-female-1.webp": halfling_necromancer_female_1_default,
	"./art/members/halfling-necromancer-female-2-small.webp": halfling_necromancer_female_2_small_default,
	"./art/members/halfling-necromancer-female-2.webp": halfling_necromancer_female_2_default,
	"./art/members/halfling-necromancer-male-1-small.webp": halfling_necromancer_male_1_small_default,
	"./art/members/halfling-necromancer-male-1.webp": halfling_necromancer_male_1_default,
	"./art/members/halfling-necromancer-male-2-small.webp": halfling_necromancer_male_2_small_default,
	"./art/members/halfling-necromancer-male-2.webp": halfling_necromancer_male_2_default,
	"./art/members/halfling-pirate-female-1-small.webp": halfling_pirate_female_1_small_default,
	"./art/members/halfling-pirate-female-1.webp": halfling_pirate_female_1_default,
	"./art/members/halfling-pirate-female-2-small.webp": halfling_pirate_female_2_small_default,
	"./art/members/halfling-pirate-female-2.webp": halfling_pirate_female_2_default,
	"./art/members/halfling-pirate-male-1-small.webp": halfling_pirate_male_1_small_default,
	"./art/members/halfling-pirate-male-1.webp": halfling_pirate_male_1_default,
	"./art/members/halfling-pirate-male-2-small.webp": halfling_pirate_male_2_small_default,
	"./art/members/halfling-pirate-male-2.webp": halfling_pirate_male_2_default,
	"./art/members/halfling-samurai-female-1-small.webp": halfling_samurai_female_1_small_default,
	"./art/members/halfling-samurai-female-1.webp": halfling_samurai_female_1_default,
	"./art/members/halfling-samurai-female-2-small.webp": halfling_samurai_female_2_small_default,
	"./art/members/halfling-samurai-female-2.webp": halfling_samurai_female_2_default,
	"./art/members/halfling-samurai-male-1-small.webp": halfling_samurai_male_1_small_default,
	"./art/members/halfling-samurai-male-1.webp": halfling_samurai_male_1_default,
	"./art/members/halfling-samurai-male-2-small.webp": halfling_samurai_male_2_small_default,
	"./art/members/halfling-samurai-male-2.webp": halfling_samurai_male_2_default,
	"./art/members/halfling-sorcerer-female-1-small.webp": halfling_sorcerer_female_1_small_default,
	"./art/members/halfling-sorcerer-female-1.webp": halfling_sorcerer_female_1_default,
	"./art/members/halfling-sorcerer-female-2-small.webp": halfling_sorcerer_female_2_small_default,
	"./art/members/halfling-sorcerer-female-2.webp": halfling_sorcerer_female_2_default,
	"./art/members/halfling-sorcerer-male-1-small.webp": halfling_sorcerer_male_1_small_default,
	"./art/members/halfling-sorcerer-male-1.webp": halfling_sorcerer_male_1_default,
	"./art/members/halfling-sorcerer-male-2-small.webp": halfling_sorcerer_male_2_small_default,
	"./art/members/halfling-sorcerer-male-2.webp": halfling_sorcerer_male_2_default,
	"./art/members/halfling-warrior-female-1-small.webp": halfling_warrior_female_1_small_default,
	"./art/members/halfling-warrior-female-1.webp": halfling_warrior_female_1_default,
	"./art/members/halfling-warrior-female-2-small.webp": halfling_warrior_female_2_small_default,
	"./art/members/halfling-warrior-female-2.webp": halfling_warrior_female_2_default,
	"./art/members/halfling-warrior-male-1-small.webp": halfling_warrior_male_1_small_default,
	"./art/members/halfling-warrior-male-1.webp": halfling_warrior_male_1_default,
	"./art/members/halfling-warrior-male-2-small.webp": halfling_warrior_male_2_small_default,
	"./art/members/halfling-warrior-male-2.webp": halfling_warrior_male_2_default,
	"./art/members/halfling-wizard-female-1-small.webp": halfling_wizard_female_1_small_default,
	"./art/members/halfling-wizard-female-1.webp": halfling_wizard_female_1_default,
	"./art/members/halfling-wizard-female-2-small.webp": halfling_wizard_female_2_small_default,
	"./art/members/halfling-wizard-female-2.webp": halfling_wizard_female_2_default,
	"./art/members/halfling-wizard-male-1-small.webp": halfling_wizard_male_1_small_default,
	"./art/members/halfling-wizard-male-1.webp": halfling_wizard_male_1_default,
	"./art/members/halfling-wizard-male-2-small.webp": halfling_wizard_male_2_small_default,
	"./art/members/halfling-wizard-male-2.webp": halfling_wizard_male_2_default,
	"./art/members/human-assassin-female-1-small.webp": human_assassin_female_1_small_default,
	"./art/members/human-assassin-female-1.webp": human_assassin_female_1_default,
	"./art/members/human-assassin-female-2-small.webp": human_assassin_female_2_small_default,
	"./art/members/human-assassin-female-2.webp": human_assassin_female_2_default,
	"./art/members/human-assassin-male-1-small.webp": human_assassin_male_1_small_default,
	"./art/members/human-assassin-male-1.webp": human_assassin_male_1_default,
	"./art/members/human-assassin-male-2-small.webp": human_assassin_male_2_small_default,
	"./art/members/human-assassin-male-2.webp": human_assassin_male_2_default,
	"./art/members/human-barbarian-female-1-small.webp": human_barbarian_female_1_small_default,
	"./art/members/human-barbarian-female-1.webp": human_barbarian_female_1_default,
	"./art/members/human-barbarian-female-2-small.webp": human_barbarian_female_2_small_default,
	"./art/members/human-barbarian-female-2.webp": human_barbarian_female_2_default,
	"./art/members/human-barbarian-male-1-small.webp": human_barbarian_male_1_small_default,
	"./art/members/human-barbarian-male-1.webp": human_barbarian_male_1_default,
	"./art/members/human-barbarian-male-2-small.webp": human_barbarian_male_2_small_default,
	"./art/members/human-barbarian-male-2.webp": human_barbarian_male_2_default,
	"./art/members/human-healer-female-1-small.webp": human_healer_female_1_small_default,
	"./art/members/human-healer-female-1.webp": human_healer_female_1_default,
	"./art/members/human-healer-female-2-small.webp": human_healer_female_2_small_default,
	"./art/members/human-healer-female-2.webp": human_healer_female_2_default,
	"./art/members/human-healer-male-1-small.webp": human_healer_male_1_small_default,
	"./art/members/human-healer-male-1.webp": human_healer_male_1_default,
	"./art/members/human-healer-male-2-small.webp": human_healer_male_2_small_default,
	"./art/members/human-healer-male-2.webp": human_healer_male_2_default,
	"./art/members/human-knight-female-1-small.webp": human_knight_female_1_small_default,
	"./art/members/human-knight-female-1.webp": human_knight_female_1_default,
	"./art/members/human-knight-female-2-small.webp": human_knight_female_2_small_default,
	"./art/members/human-knight-female-2.webp": human_knight_female_2_default,
	"./art/members/human-knight-male-1-small.webp": human_knight_male_1_small_default,
	"./art/members/human-knight-male-1.webp": human_knight_male_1_default,
	"./art/members/human-knight-male-2-small.webp": human_knight_male_2_small_default,
	"./art/members/human-knight-male-2.webp": human_knight_male_2_default,
	"./art/members/human-martial-artist-female-1-small.webp": human_martial_artist_female_1_small_default,
	"./art/members/human-martial-artist-female-1.webp": human_martial_artist_female_1_default,
	"./art/members/human-martial-artist-female-2-small.webp": human_martial_artist_female_2_small_default,
	"./art/members/human-martial-artist-female-2.webp": human_martial_artist_female_2_default,
	"./art/members/human-martial-artist-male-1-small.webp": human_martial_artist_male_1_small_default,
	"./art/members/human-martial-artist-male-1.webp": human_martial_artist_male_1_default,
	"./art/members/human-martial-artist-male-2-small.webp": human_martial_artist_male_2_small_default,
	"./art/members/human-martial-artist-male-2.webp": human_martial_artist_male_2_default,
	"./art/members/human-necromancer-female-1-small.webp": human_necromancer_female_1_small_default,
	"./art/members/human-necromancer-female-1.webp": human_necromancer_female_1_default,
	"./art/members/human-necromancer-female-2-small.webp": human_necromancer_female_2_small_default,
	"./art/members/human-necromancer-female-2.webp": human_necromancer_female_2_default,
	"./art/members/human-necromancer-male-1-small.webp": human_necromancer_male_1_small_default,
	"./art/members/human-necromancer-male-1.webp": human_necromancer_male_1_default,
	"./art/members/human-necromancer-male-2-small.webp": human_necromancer_male_2_small_default,
	"./art/members/human-necromancer-male-2.webp": human_necromancer_male_2_default,
	"./art/members/human-pirate-female-1-small.webp": human_pirate_female_1_small_default,
	"./art/members/human-pirate-female-1.webp": human_pirate_female_1_default,
	"./art/members/human-pirate-female-2-small.webp": human_pirate_female_2_small_default,
	"./art/members/human-pirate-female-2.webp": human_pirate_female_2_default,
	"./art/members/human-pirate-male-1-small.webp": human_pirate_male_1_small_default,
	"./art/members/human-pirate-male-1.webp": human_pirate_male_1_default,
	"./art/members/human-pirate-male-2-small.webp": human_pirate_male_2_small_default,
	"./art/members/human-pirate-male-2.webp": human_pirate_male_2_default,
	"./art/members/human-samurai-female-1-small.webp": human_samurai_female_1_small_default,
	"./art/members/human-samurai-female-1.webp": human_samurai_female_1_default,
	"./art/members/human-samurai-female-2-small.webp": human_samurai_female_2_small_default,
	"./art/members/human-samurai-female-2.webp": human_samurai_female_2_default,
	"./art/members/human-samurai-male-1-small.webp": human_samurai_male_1_small_default,
	"./art/members/human-samurai-male-1.webp": human_samurai_male_1_default,
	"./art/members/human-samurai-male-2-small.webp": human_samurai_male_2_small_default,
	"./art/members/human-samurai-male-2.webp": human_samurai_male_2_default,
	"./art/members/human-sorcerer-female-1-small.webp": human_sorcerer_female_1_small_default,
	"./art/members/human-sorcerer-female-1.webp": human_sorcerer_female_1_default,
	"./art/members/human-sorcerer-female-2-small.webp": human_sorcerer_female_2_small_default,
	"./art/members/human-sorcerer-female-2.webp": human_sorcerer_female_2_default,
	"./art/members/human-sorcerer-male-1-small.webp": human_sorcerer_male_1_small_default,
	"./art/members/human-sorcerer-male-1.webp": human_sorcerer_male_1_default,
	"./art/members/human-sorcerer-male-2-small.webp": human_sorcerer_male_2_small_default,
	"./art/members/human-sorcerer-male-2.webp": human_sorcerer_male_2_default,
	"./art/members/human-warrior-female-1-small.webp": human_warrior_female_1_small_default,
	"./art/members/human-warrior-female-1.webp": human_warrior_female_1_default,
	"./art/members/human-warrior-female-2-small.webp": human_warrior_female_2_small_default,
	"./art/members/human-warrior-female-2.webp": human_warrior_female_2_default,
	"./art/members/human-warrior-male-1-small.webp": human_warrior_male_1_small_default,
	"./art/members/human-warrior-male-1.webp": human_warrior_male_1_default,
	"./art/members/human-warrior-male-2-small.webp": human_warrior_male_2_small_default,
	"./art/members/human-warrior-male-2.webp": human_warrior_male_2_default,
	"./art/members/human-wizard-female-1-small.webp": human_wizard_female_1_small_default,
	"./art/members/human-wizard-female-1.webp": human_wizard_female_1_default,
	"./art/members/human-wizard-female-2-small.webp": human_wizard_female_2_small_default,
	"./art/members/human-wizard-female-2.webp": human_wizard_female_2_default,
	"./art/members/human-wizard-male-1-small.webp": human_wizard_male_1_small_default,
	"./art/members/human-wizard-male-1.webp": human_wizard_male_1_default,
	"./art/members/human-wizard-male-2-small.webp": human_wizard_male_2_small_default,
	"./art/members/human-wizard-male-2.webp": human_wizard_male_2_default,
	"./art/members/imp-assassin-female-1-small.webp": imp_assassin_female_1_small_default,
	"./art/members/imp-assassin-female-1.webp": imp_assassin_female_1_default,
	"./art/members/imp-assassin-female-2-small.webp": imp_assassin_female_2_small_default,
	"./art/members/imp-assassin-female-2.webp": imp_assassin_female_2_default,
	"./art/members/imp-assassin-male-1-small.webp": imp_assassin_male_1_small_default,
	"./art/members/imp-assassin-male-1.webp": imp_assassin_male_1_default,
	"./art/members/imp-assassin-male-2-small.webp": imp_assassin_male_2_small_default,
	"./art/members/imp-assassin-male-2.webp": imp_assassin_male_2_default,
	"./art/members/imp-barbarian-female-1-small.webp": imp_barbarian_female_1_small_default,
	"./art/members/imp-barbarian-female-1.webp": imp_barbarian_female_1_default,
	"./art/members/imp-barbarian-female-2-small.webp": imp_barbarian_female_2_small_default,
	"./art/members/imp-barbarian-female-2.webp": imp_barbarian_female_2_default,
	"./art/members/imp-barbarian-male-1-small.webp": imp_barbarian_male_1_small_default,
	"./art/members/imp-barbarian-male-1.webp": imp_barbarian_male_1_default,
	"./art/members/imp-barbarian-male-2-small.webp": imp_barbarian_male_2_small_default,
	"./art/members/imp-barbarian-male-2.webp": imp_barbarian_male_2_default,
	"./art/members/imp-healer-female-1-small.webp": imp_healer_female_1_small_default,
	"./art/members/imp-healer-female-1.webp": imp_healer_female_1_default,
	"./art/members/imp-healer-female-2-small.webp": imp_healer_female_2_small_default,
	"./art/members/imp-healer-female-2.webp": imp_healer_female_2_default,
	"./art/members/imp-healer-male-1-small.webp": imp_healer_male_1_small_default,
	"./art/members/imp-healer-male-1.webp": imp_healer_male_1_default,
	"./art/members/imp-healer-male-2-small.webp": imp_healer_male_2_small_default,
	"./art/members/imp-healer-male-2.webp": imp_healer_male_2_default,
	"./art/members/imp-knight-female-1-small.webp": imp_knight_female_1_small_default,
	"./art/members/imp-knight-female-1.webp": imp_knight_female_1_default,
	"./art/members/imp-knight-female-2-small.webp": imp_knight_female_2_small_default,
	"./art/members/imp-knight-female-2.webp": imp_knight_female_2_default,
	"./art/members/imp-knight-male-1-small.webp": imp_knight_male_1_small_default,
	"./art/members/imp-knight-male-1.webp": imp_knight_male_1_default,
	"./art/members/imp-knight-male-2-small.webp": imp_knight_male_2_small_default,
	"./art/members/imp-knight-male-2.webp": imp_knight_male_2_default,
	"./art/members/imp-martial-artist-female-1-small.webp": imp_martial_artist_female_1_small_default,
	"./art/members/imp-martial-artist-female-1.webp": imp_martial_artist_female_1_default,
	"./art/members/imp-martial-artist-female-2-small.webp": imp_martial_artist_female_2_small_default,
	"./art/members/imp-martial-artist-female-2.webp": imp_martial_artist_female_2_default,
	"./art/members/imp-martial-artist-male-1-small.webp": imp_martial_artist_male_1_small_default,
	"./art/members/imp-martial-artist-male-1.webp": imp_martial_artist_male_1_default,
	"./art/members/imp-martial-artist-male-2-small.webp": imp_martial_artist_male_2_small_default,
	"./art/members/imp-martial-artist-male-2.webp": imp_martial_artist_male_2_default,
	"./art/members/imp-necromancer-female-1-small.webp": imp_necromancer_female_1_small_default,
	"./art/members/imp-necromancer-female-1.webp": imp_necromancer_female_1_default,
	"./art/members/imp-necromancer-female-2-small.webp": imp_necromancer_female_2_small_default,
	"./art/members/imp-necromancer-female-2.webp": imp_necromancer_female_2_default,
	"./art/members/imp-necromancer-male-1-small.webp": imp_necromancer_male_1_small_default,
	"./art/members/imp-necromancer-male-1.webp": imp_necromancer_male_1_default,
	"./art/members/imp-necromancer-male-2-small.webp": imp_necromancer_male_2_small_default,
	"./art/members/imp-necromancer-male-2.webp": imp_necromancer_male_2_default,
	"./art/members/imp-pirate-female-1-small.webp": imp_pirate_female_1_small_default,
	"./art/members/imp-pirate-female-1.webp": imp_pirate_female_1_default,
	"./art/members/imp-pirate-female-2-small.webp": imp_pirate_female_2_small_default,
	"./art/members/imp-pirate-female-2.webp": imp_pirate_female_2_default,
	"./art/members/imp-pirate-male-1-small.webp": imp_pirate_male_1_small_default,
	"./art/members/imp-pirate-male-1.webp": imp_pirate_male_1_default,
	"./art/members/imp-pirate-male-2-small.webp": imp_pirate_male_2_small_default,
	"./art/members/imp-pirate-male-2.webp": imp_pirate_male_2_default,
	"./art/members/imp-samurai-female-1-small.webp": imp_samurai_female_1_small_default,
	"./art/members/imp-samurai-female-1.webp": imp_samurai_female_1_default,
	"./art/members/imp-samurai-female-2-small.webp": imp_samurai_female_2_small_default,
	"./art/members/imp-samurai-female-2.webp": imp_samurai_female_2_default,
	"./art/members/imp-samurai-male-1-small.webp": imp_samurai_male_1_small_default,
	"./art/members/imp-samurai-male-1.webp": imp_samurai_male_1_default,
	"./art/members/imp-samurai-male-2-small.webp": imp_samurai_male_2_small_default,
	"./art/members/imp-samurai-male-2.webp": imp_samurai_male_2_default,
	"./art/members/imp-sorcerer-female-1-small.webp": imp_sorcerer_female_1_small_default,
	"./art/members/imp-sorcerer-female-1.webp": imp_sorcerer_female_1_default,
	"./art/members/imp-sorcerer-female-2-small.webp": imp_sorcerer_female_2_small_default,
	"./art/members/imp-sorcerer-female-2.webp": imp_sorcerer_female_2_default,
	"./art/members/imp-sorcerer-male-1-small.webp": imp_sorcerer_male_1_small_default,
	"./art/members/imp-sorcerer-male-1.webp": imp_sorcerer_male_1_default,
	"./art/members/imp-sorcerer-male-2-small.webp": imp_sorcerer_male_2_small_default,
	"./art/members/imp-sorcerer-male-2.webp": imp_sorcerer_male_2_default,
	"./art/members/imp-warrior-female-1-small.webp": imp_warrior_female_1_small_default,
	"./art/members/imp-warrior-female-1.webp": imp_warrior_female_1_default,
	"./art/members/imp-warrior-female-2-small.webp": imp_warrior_female_2_small_default,
	"./art/members/imp-warrior-female-2.webp": imp_warrior_female_2_default,
	"./art/members/imp-warrior-male-1-small.webp": imp_warrior_male_1_small_default,
	"./art/members/imp-warrior-male-1.webp": imp_warrior_male_1_default,
	"./art/members/imp-warrior-male-2-small.webp": imp_warrior_male_2_small_default,
	"./art/members/imp-warrior-male-2.webp": imp_warrior_male_2_default,
	"./art/members/imp-wizard-female-1-small.webp": imp_wizard_female_1_small_default,
	"./art/members/imp-wizard-female-1.webp": imp_wizard_female_1_default,
	"./art/members/imp-wizard-female-2-small.webp": imp_wizard_female_2_small_default,
	"./art/members/imp-wizard-female-2.webp": imp_wizard_female_2_default,
	"./art/members/imp-wizard-male-1-small.webp": imp_wizard_male_1_small_default,
	"./art/members/imp-wizard-male-1.webp": imp_wizard_male_1_default,
	"./art/members/imp-wizard-male-2-small.webp": imp_wizard_male_2_small_default,
	"./art/members/imp-wizard-male-2.webp": imp_wizard_male_2_default,
	"./art/members/minotaur-assassin-female-1-small.webp": minotaur_assassin_female_1_small_default,
	"./art/members/minotaur-assassin-female-1.webp": minotaur_assassin_female_1_default,
	"./art/members/minotaur-assassin-female-2-small.webp": minotaur_assassin_female_2_small_default,
	"./art/members/minotaur-assassin-female-2.webp": minotaur_assassin_female_2_default,
	"./art/members/minotaur-assassin-male-1-small.webp": minotaur_assassin_male_1_small_default,
	"./art/members/minotaur-assassin-male-1.webp": minotaur_assassin_male_1_default,
	"./art/members/minotaur-assassin-male-2-small.webp": minotaur_assassin_male_2_small_default,
	"./art/members/minotaur-assassin-male-2.webp": minotaur_assassin_male_2_default,
	"./art/members/minotaur-barbarian-female-1-small.webp": minotaur_barbarian_female_1_small_default,
	"./art/members/minotaur-barbarian-female-1.webp": minotaur_barbarian_female_1_default,
	"./art/members/minotaur-barbarian-female-2-small.webp": minotaur_barbarian_female_2_small_default,
	"./art/members/minotaur-barbarian-female-2.webp": minotaur_barbarian_female_2_default,
	"./art/members/minotaur-barbarian-male-1-small.webp": minotaur_barbarian_male_1_small_default,
	"./art/members/minotaur-barbarian-male-1.webp": minotaur_barbarian_male_1_default,
	"./art/members/minotaur-barbarian-male-2-small.webp": minotaur_barbarian_male_2_small_default,
	"./art/members/minotaur-barbarian-male-2.webp": minotaur_barbarian_male_2_default,
	"./art/members/minotaur-healer-female-1-small.webp": minotaur_healer_female_1_small_default,
	"./art/members/minotaur-healer-female-1.webp": minotaur_healer_female_1_default,
	"./art/members/minotaur-healer-female-2-small.webp": minotaur_healer_female_2_small_default,
	"./art/members/minotaur-healer-female-2.webp": minotaur_healer_female_2_default,
	"./art/members/minotaur-healer-male-1-small.webp": minotaur_healer_male_1_small_default,
	"./art/members/minotaur-healer-male-1.webp": minotaur_healer_male_1_default,
	"./art/members/minotaur-healer-male-2-small.webp": minotaur_healer_male_2_small_default,
	"./art/members/minotaur-healer-male-2.webp": minotaur_healer_male_2_default,
	"./art/members/minotaur-knight-female-1-small.webp": minotaur_knight_female_1_small_default,
	"./art/members/minotaur-knight-female-1.webp": minotaur_knight_female_1_default,
	"./art/members/minotaur-knight-female-2-small.webp": minotaur_knight_female_2_small_default,
	"./art/members/minotaur-knight-female-2.webp": minotaur_knight_female_2_default,
	"./art/members/minotaur-knight-male-1-small.webp": minotaur_knight_male_1_small_default,
	"./art/members/minotaur-knight-male-1.webp": minotaur_knight_male_1_default,
	"./art/members/minotaur-knight-male-2-small.webp": minotaur_knight_male_2_small_default,
	"./art/members/minotaur-knight-male-2.webp": minotaur_knight_male_2_default,
	"./art/members/minotaur-martial-artist-female-1-small.webp": minotaur_martial_artist_female_1_small_default,
	"./art/members/minotaur-martial-artist-female-1.webp": minotaur_martial_artist_female_1_default,
	"./art/members/minotaur-martial-artist-female-2-small.webp": minotaur_martial_artist_female_2_small_default,
	"./art/members/minotaur-martial-artist-female-2.webp": minotaur_martial_artist_female_2_default,
	"./art/members/minotaur-martial-artist-male-1-small.webp": minotaur_martial_artist_male_1_small_default,
	"./art/members/minotaur-martial-artist-male-1.webp": minotaur_martial_artist_male_1_default,
	"./art/members/minotaur-martial-artist-male-2-small.webp": minotaur_martial_artist_male_2_small_default,
	"./art/members/minotaur-martial-artist-male-2.webp": minotaur_martial_artist_male_2_default,
	"./art/members/minotaur-necromancer-female-1-small.webp": minotaur_necromancer_female_1_small_default,
	"./art/members/minotaur-necromancer-female-1.webp": minotaur_necromancer_female_1_default,
	"./art/members/minotaur-necromancer-female-2-small.webp": minotaur_necromancer_female_2_small_default,
	"./art/members/minotaur-necromancer-female-2.webp": minotaur_necromancer_female_2_default,
	"./art/members/minotaur-necromancer-male-1-small.webp": minotaur_necromancer_male_1_small_default,
	"./art/members/minotaur-necromancer-male-1.webp": minotaur_necromancer_male_1_default,
	"./art/members/minotaur-necromancer-male-2-small.webp": minotaur_necromancer_male_2_small_default,
	"./art/members/minotaur-necromancer-male-2.webp": minotaur_necromancer_male_2_default,
	"./art/members/minotaur-pirate-female-1-small.webp": minotaur_pirate_female_1_small_default,
	"./art/members/minotaur-pirate-female-1.webp": minotaur_pirate_female_1_default,
	"./art/members/minotaur-pirate-female-2-small.webp": minotaur_pirate_female_2_small_default,
	"./art/members/minotaur-pirate-female-2.webp": minotaur_pirate_female_2_default,
	"./art/members/minotaur-pirate-male-1-small.webp": minotaur_pirate_male_1_small_default,
	"./art/members/minotaur-pirate-male-1.webp": minotaur_pirate_male_1_default,
	"./art/members/minotaur-pirate-male-2-small.webp": minotaur_pirate_male_2_small_default,
	"./art/members/minotaur-pirate-male-2.webp": minotaur_pirate_male_2_default,
	"./art/members/minotaur-samurai-female-1-small.webp": minotaur_samurai_female_1_small_default,
	"./art/members/minotaur-samurai-female-1.webp": minotaur_samurai_female_1_default,
	"./art/members/minotaur-samurai-female-2-small.webp": minotaur_samurai_female_2_small_default,
	"./art/members/minotaur-samurai-female-2.webp": minotaur_samurai_female_2_default,
	"./art/members/minotaur-samurai-male-1-small.webp": minotaur_samurai_male_1_small_default,
	"./art/members/minotaur-samurai-male-1.webp": minotaur_samurai_male_1_default,
	"./art/members/minotaur-samurai-male-2-small.webp": minotaur_samurai_male_2_small_default,
	"./art/members/minotaur-samurai-male-2.webp": minotaur_samurai_male_2_default,
	"./art/members/minotaur-sorcerer-female-1-small.webp": minotaur_sorcerer_female_1_small_default,
	"./art/members/minotaur-sorcerer-female-1.webp": minotaur_sorcerer_female_1_default,
	"./art/members/minotaur-sorcerer-female-2-small.webp": minotaur_sorcerer_female_2_small_default,
	"./art/members/minotaur-sorcerer-female-2.webp": minotaur_sorcerer_female_2_default,
	"./art/members/minotaur-sorcerer-male-1-small.webp": minotaur_sorcerer_male_1_small_default,
	"./art/members/minotaur-sorcerer-male-1.webp": minotaur_sorcerer_male_1_default,
	"./art/members/minotaur-sorcerer-male-2-small.webp": minotaur_sorcerer_male_2_small_default,
	"./art/members/minotaur-sorcerer-male-2.webp": minotaur_sorcerer_male_2_default,
	"./art/members/minotaur-warrior-female-1-small.webp": minotaur_warrior_female_1_small_default,
	"./art/members/minotaur-warrior-female-1.webp": minotaur_warrior_female_1_default,
	"./art/members/minotaur-warrior-female-2-small.webp": minotaur_warrior_female_2_small_default,
	"./art/members/minotaur-warrior-female-2.webp": minotaur_warrior_female_2_default,
	"./art/members/minotaur-warrior-male-1-small.webp": minotaur_warrior_male_1_small_default,
	"./art/members/minotaur-warrior-male-1.webp": minotaur_warrior_male_1_default,
	"./art/members/minotaur-warrior-male-2-small.webp": minotaur_warrior_male_2_small_default,
	"./art/members/minotaur-warrior-male-2.webp": minotaur_warrior_male_2_default,
	"./art/members/minotaur-wizard-female-1-small.webp": minotaur_wizard_female_1_small_default,
	"./art/members/minotaur-wizard-female-1.webp": minotaur_wizard_female_1_default,
	"./art/members/minotaur-wizard-female-2-small.webp": minotaur_wizard_female_2_small_default,
	"./art/members/minotaur-wizard-female-2.webp": minotaur_wizard_female_2_default,
	"./art/members/minotaur-wizard-male-1-small.webp": minotaur_wizard_male_1_small_default,
	"./art/members/minotaur-wizard-male-1.webp": minotaur_wizard_male_1_default,
	"./art/members/minotaur-wizard-male-2-small.webp": minotaur_wizard_male_2_small_default,
	"./art/members/minotaur-wizard-male-2.webp": minotaur_wizard_male_2_default,
	"./art/members/muya-assassin-female-1-small.webp": muya_assassin_female_1_small_default,
	"./art/members/muya-assassin-female-1.webp": muya_assassin_female_1_default,
	"./art/members/muya-assassin-female-2-small.webp": muya_assassin_female_2_small_default,
	"./art/members/muya-assassin-female-2.webp": muya_assassin_female_2_default,
	"./art/members/muya-assassin-male-1-small.webp": muya_assassin_male_1_small_default,
	"./art/members/muya-assassin-male-1.webp": muya_assassin_male_1_default,
	"./art/members/muya-assassin-male-2-small.webp": muya_assassin_male_2_small_default,
	"./art/members/muya-assassin-male-2.webp": muya_assassin_male_2_default,
	"./art/members/muya-barbarian-female-1-small.webp": muya_barbarian_female_1_small_default,
	"./art/members/muya-barbarian-female-1.webp": muya_barbarian_female_1_default,
	"./art/members/muya-barbarian-female-2-small.webp": muya_barbarian_female_2_small_default,
	"./art/members/muya-barbarian-female-2.webp": muya_barbarian_female_2_default,
	"./art/members/muya-barbarian-male-1-small.webp": muya_barbarian_male_1_small_default,
	"./art/members/muya-barbarian-male-1.webp": muya_barbarian_male_1_default,
	"./art/members/muya-barbarian-male-2-small.webp": muya_barbarian_male_2_small_default,
	"./art/members/muya-barbarian-male-2.webp": muya_barbarian_male_2_default,
	"./art/members/muya-healer-female-1-small.webp": muya_healer_female_1_small_default,
	"./art/members/muya-healer-female-1.webp": muya_healer_female_1_default,
	"./art/members/muya-healer-female-2-small.webp": muya_healer_female_2_small_default,
	"./art/members/muya-healer-female-2.webp": muya_healer_female_2_default,
	"./art/members/muya-healer-male-1-small.webp": muya_healer_male_1_small_default,
	"./art/members/muya-healer-male-1.webp": muya_healer_male_1_default,
	"./art/members/muya-healer-male-2-small.webp": muya_healer_male_2_small_default,
	"./art/members/muya-healer-male-2.webp": muya_healer_male_2_default,
	"./art/members/muya-knight-female-1-small.webp": muya_knight_female_1_small_default,
	"./art/members/muya-knight-female-1.webp": muya_knight_female_1_default,
	"./art/members/muya-knight-female-2-small.webp": muya_knight_female_2_small_default,
	"./art/members/muya-knight-female-2.webp": muya_knight_female_2_default,
	"./art/members/muya-knight-male-1-small.webp": muya_knight_male_1_small_default,
	"./art/members/muya-knight-male-1.webp": muya_knight_male_1_default,
	"./art/members/muya-knight-male-2-small.webp": muya_knight_male_2_small_default,
	"./art/members/muya-knight-male-2.webp": muya_knight_male_2_default,
	"./art/members/muya-martial-artist-female-1-small.webp": muya_martial_artist_female_1_small_default,
	"./art/members/muya-martial-artist-female-1.webp": muya_martial_artist_female_1_default,
	"./art/members/muya-martial-artist-female-2-small.webp": muya_martial_artist_female_2_small_default,
	"./art/members/muya-martial-artist-female-2.webp": muya_martial_artist_female_2_default,
	"./art/members/muya-martial-artist-male-1-small.webp": muya_martial_artist_male_1_small_default,
	"./art/members/muya-martial-artist-male-1.webp": muya_martial_artist_male_1_default,
	"./art/members/muya-martial-artist-male-2-small.webp": muya_martial_artist_male_2_small_default,
	"./art/members/muya-martial-artist-male-2.webp": muya_martial_artist_male_2_default,
	"./art/members/muya-necromancer-female-1-small.webp": muya_necromancer_female_1_small_default,
	"./art/members/muya-necromancer-female-1.webp": muya_necromancer_female_1_default,
	"./art/members/muya-necromancer-female-2-small.webp": muya_necromancer_female_2_small_default,
	"./art/members/muya-necromancer-female-2.webp": muya_necromancer_female_2_default,
	"./art/members/muya-necromancer-male-1-small.webp": muya_necromancer_male_1_small_default,
	"./art/members/muya-necromancer-male-1.webp": muya_necromancer_male_1_default,
	"./art/members/muya-necromancer-male-2-small.webp": muya_necromancer_male_2_small_default,
	"./art/members/muya-necromancer-male-2.webp": muya_necromancer_male_2_default,
	"./art/members/muya-pirate-female-1-small.webp": muya_pirate_female_1_small_default,
	"./art/members/muya-pirate-female-1.webp": muya_pirate_female_1_default,
	"./art/members/muya-pirate-female-2-small.webp": muya_pirate_female_2_small_default,
	"./art/members/muya-pirate-female-2.webp": muya_pirate_female_2_default,
	"./art/members/muya-pirate-male-1-small.webp": muya_pirate_male_1_small_default,
	"./art/members/muya-pirate-male-1.webp": muya_pirate_male_1_default,
	"./art/members/muya-pirate-male-2-small.webp": muya_pirate_male_2_small_default,
	"./art/members/muya-pirate-male-2.webp": muya_pirate_male_2_default,
	"./art/members/muya-samurai-female-1-small.webp": muya_samurai_female_1_small_default,
	"./art/members/muya-samurai-female-1.webp": muya_samurai_female_1_default,
	"./art/members/muya-samurai-female-2-small.webp": muya_samurai_female_2_small_default,
	"./art/members/muya-samurai-female-2.webp": muya_samurai_female_2_default,
	"./art/members/muya-samurai-male-1-small.webp": muya_samurai_male_1_small_default,
	"./art/members/muya-samurai-male-1.webp": muya_samurai_male_1_default,
	"./art/members/muya-samurai-male-2-small.webp": muya_samurai_male_2_small_default,
	"./art/members/muya-samurai-male-2.webp": muya_samurai_male_2_default,
	"./art/members/muya-sorcerer-female-1-small.webp": muya_sorcerer_female_1_small_default,
	"./art/members/muya-sorcerer-female-1.webp": muya_sorcerer_female_1_default,
	"./art/members/muya-sorcerer-female-2-small.webp": muya_sorcerer_female_2_small_default,
	"./art/members/muya-sorcerer-female-2.webp": muya_sorcerer_female_2_default,
	"./art/members/muya-sorcerer-male-1-small.webp": muya_sorcerer_male_1_small_default,
	"./art/members/muya-sorcerer-male-1.webp": muya_sorcerer_male_1_default,
	"./art/members/muya-sorcerer-male-2-small.webp": muya_sorcerer_male_2_small_default,
	"./art/members/muya-sorcerer-male-2.webp": muya_sorcerer_male_2_default,
	"./art/members/muya-warrior-female-1-small.webp": muya_warrior_female_1_small_default,
	"./art/members/muya-warrior-female-1.webp": muya_warrior_female_1_default,
	"./art/members/muya-warrior-female-2-small.webp": muya_warrior_female_2_small_default,
	"./art/members/muya-warrior-female-2.webp": muya_warrior_female_2_default,
	"./art/members/muya-warrior-male-1-small.webp": muya_warrior_male_1_small_default,
	"./art/members/muya-warrior-male-1.webp": muya_warrior_male_1_default,
	"./art/members/muya-warrior-male-2-small.webp": muya_warrior_male_2_small_default,
	"./art/members/muya-warrior-male-2.webp": muya_warrior_male_2_default,
	"./art/members/muya-wizard-female-1-small.webp": muya_wizard_female_1_small_default,
	"./art/members/muya-wizard-female-1.webp": muya_wizard_female_1_default,
	"./art/members/muya-wizard-female-2-small.webp": muya_wizard_female_2_small_default,
	"./art/members/muya-wizard-female-2.webp": muya_wizard_female_2_default,
	"./art/members/muya-wizard-male-1-small.webp": muya_wizard_male_1_small_default,
	"./art/members/muya-wizard-male-1.webp": muya_wizard_male_1_default,
	"./art/members/muya-wizard-male-2-small.webp": muya_wizard_male_2_small_default,
	"./art/members/muya-wizard-male-2.webp": muya_wizard_male_2_default,
	"./art/members/orc-assassin-female-1-small.webp": orc_assassin_female_1_small_default,
	"./art/members/orc-assassin-female-1.webp": orc_assassin_female_1_default,
	"./art/members/orc-assassin-female-2-small.webp": orc_assassin_female_2_small_default,
	"./art/members/orc-assassin-female-2.webp": orc_assassin_female_2_default,
	"./art/members/orc-assassin-male-1-small.webp": orc_assassin_male_1_small_default,
	"./art/members/orc-assassin-male-1.webp": orc_assassin_male_1_default,
	"./art/members/orc-assassin-male-2-small.webp": orc_assassin_male_2_small_default,
	"./art/members/orc-assassin-male-2.webp": orc_assassin_male_2_default,
	"./art/members/orc-barbarian-female-1-small.webp": orc_barbarian_female_1_small_default,
	"./art/members/orc-barbarian-female-1.webp": orc_barbarian_female_1_default,
	"./art/members/orc-barbarian-female-2-small.webp": orc_barbarian_female_2_small_default,
	"./art/members/orc-barbarian-female-2.webp": orc_barbarian_female_2_default,
	"./art/members/orc-barbarian-male-1-small.webp": orc_barbarian_male_1_small_default,
	"./art/members/orc-barbarian-male-1.webp": orc_barbarian_male_1_default,
	"./art/members/orc-barbarian-male-2-small.webp": orc_barbarian_male_2_small_default,
	"./art/members/orc-barbarian-male-2.webp": orc_barbarian_male_2_default,
	"./art/members/orc-healer-female-1-small.webp": orc_healer_female_1_small_default,
	"./art/members/orc-healer-female-1.webp": orc_healer_female_1_default,
	"./art/members/orc-healer-female-2-small.webp": orc_healer_female_2_small_default,
	"./art/members/orc-healer-female-2.webp": orc_healer_female_2_default,
	"./art/members/orc-healer-male-1-small.webp": orc_healer_male_1_small_default,
	"./art/members/orc-healer-male-1.webp": orc_healer_male_1_default,
	"./art/members/orc-healer-male-2-small.webp": orc_healer_male_2_small_default,
	"./art/members/orc-healer-male-2.webp": orc_healer_male_2_default,
	"./art/members/orc-knight-female-1-small.webp": orc_knight_female_1_small_default,
	"./art/members/orc-knight-female-1.webp": orc_knight_female_1_default,
	"./art/members/orc-knight-female-2-small.webp": orc_knight_female_2_small_default,
	"./art/members/orc-knight-female-2.webp": orc_knight_female_2_default,
	"./art/members/orc-knight-male-1-small.webp": orc_knight_male_1_small_default,
	"./art/members/orc-knight-male-1.webp": orc_knight_male_1_default,
	"./art/members/orc-knight-male-2-small.webp": orc_knight_male_2_small_default,
	"./art/members/orc-knight-male-2.webp": orc_knight_male_2_default,
	"./art/members/orc-martial-artist-female-1-small.webp": orc_martial_artist_female_1_small_default,
	"./art/members/orc-martial-artist-female-1.webp": orc_martial_artist_female_1_default,
	"./art/members/orc-martial-artist-female-2-small.webp": orc_martial_artist_female_2_small_default,
	"./art/members/orc-martial-artist-female-2.webp": orc_martial_artist_female_2_default,
	"./art/members/orc-martial-artist-male-1-small.webp": orc_martial_artist_male_1_small_default,
	"./art/members/orc-martial-artist-male-1.webp": orc_martial_artist_male_1_default,
	"./art/members/orc-martial-artist-male-2-small.webp": orc_martial_artist_male_2_small_default,
	"./art/members/orc-martial-artist-male-2.webp": orc_martial_artist_male_2_default,
	"./art/members/orc-necromancer-female-1-small.webp": orc_necromancer_female_1_small_default,
	"./art/members/orc-necromancer-female-1.webp": orc_necromancer_female_1_default,
	"./art/members/orc-necromancer-female-2-small.webp": orc_necromancer_female_2_small_default,
	"./art/members/orc-necromancer-female-2.webp": orc_necromancer_female_2_default,
	"./art/members/orc-necromancer-male-1-small.webp": orc_necromancer_male_1_small_default,
	"./art/members/orc-necromancer-male-1.webp": orc_necromancer_male_1_default,
	"./art/members/orc-necromancer-male-2-small.webp": orc_necromancer_male_2_small_default,
	"./art/members/orc-necromancer-male-2.webp": orc_necromancer_male_2_default,
	"./art/members/orc-pirate-female-1-small.webp": orc_pirate_female_1_small_default,
	"./art/members/orc-pirate-female-1.webp": orc_pirate_female_1_default,
	"./art/members/orc-pirate-female-2-small.webp": orc_pirate_female_2_small_default,
	"./art/members/orc-pirate-female-2.webp": orc_pirate_female_2_default,
	"./art/members/orc-pirate-male-1-small.webp": orc_pirate_male_1_small_default,
	"./art/members/orc-pirate-male-1.webp": orc_pirate_male_1_default,
	"./art/members/orc-pirate-male-2-small.webp": orc_pirate_male_2_small_default,
	"./art/members/orc-pirate-male-2.webp": orc_pirate_male_2_default,
	"./art/members/orc-samurai-female-1-small.webp": orc_samurai_female_1_small_default,
	"./art/members/orc-samurai-female-1.webp": orc_samurai_female_1_default,
	"./art/members/orc-samurai-female-2-small.webp": orc_samurai_female_2_small_default,
	"./art/members/orc-samurai-female-2.webp": orc_samurai_female_2_default,
	"./art/members/orc-samurai-male-1-small.webp": orc_samurai_male_1_small_default,
	"./art/members/orc-samurai-male-1.webp": orc_samurai_male_1_default,
	"./art/members/orc-samurai-male-2-small.webp": orc_samurai_male_2_small_default,
	"./art/members/orc-samurai-male-2.webp": orc_samurai_male_2_default,
	"./art/members/orc-sorcerer-female-1-small.webp": orc_sorcerer_female_1_small_default,
	"./art/members/orc-sorcerer-female-1.webp": orc_sorcerer_female_1_default,
	"./art/members/orc-sorcerer-female-2-small.webp": orc_sorcerer_female_2_small_default,
	"./art/members/orc-sorcerer-female-2.webp": orc_sorcerer_female_2_default,
	"./art/members/orc-sorcerer-male-1-small.webp": orc_sorcerer_male_1_small_default,
	"./art/members/orc-sorcerer-male-1.webp": orc_sorcerer_male_1_default,
	"./art/members/orc-sorcerer-male-2-small.webp": orc_sorcerer_male_2_small_default,
	"./art/members/orc-sorcerer-male-2.webp": orc_sorcerer_male_2_default,
	"./art/members/orc-warrior-female-1-small.webp": orc_warrior_female_1_small_default,
	"./art/members/orc-warrior-female-1.webp": orc_warrior_female_1_default,
	"./art/members/orc-warrior-female-2-small.webp": orc_warrior_female_2_small_default,
	"./art/members/orc-warrior-female-2.webp": orc_warrior_female_2_default,
	"./art/members/orc-warrior-male-1-small.webp": orc_warrior_male_1_small_default,
	"./art/members/orc-warrior-male-1.webp": orc_warrior_male_1_default,
	"./art/members/orc-warrior-male-2-small.webp": orc_warrior_male_2_small_default,
	"./art/members/orc-warrior-male-2.webp": orc_warrior_male_2_default,
	"./art/members/orc-wizard-female-1-small.webp": orc_wizard_female_1_small_default,
	"./art/members/orc-wizard-female-1.webp": orc_wizard_female_1_default,
	"./art/members/orc-wizard-female-2-small.webp": orc_wizard_female_2_small_default,
	"./art/members/orc-wizard-female-2.webp": orc_wizard_female_2_default,
	"./art/members/orc-wizard-male-1-small.webp": orc_wizard_male_1_small_default,
	"./art/members/orc-wizard-male-1.webp": orc_wizard_male_1_default,
	"./art/members/orc-wizard-male-2-small.webp": orc_wizard_male_2_small_default,
	"./art/members/orc-wizard-male-2.webp": orc_wizard_male_2_default,
	"./art/monsters/baby-dragon.webp": baby_dragon_default,
	"./art/monsters/bandaged-mummy.webp": bandaged_mummy_default,
	"./art/monsters/baron-moonbat.webp": baron_moonbat_default,
	"./art/monsters/cave-minotaur.webp": cave_minotaur_default,
	"./art/monsters/cyclops.webp": cyclops_default,
	"./art/monsters/dusk-mage.webp": dusk_mage_default,
	"./art/monsters/ember-hound.webp": ember_hound_default,
	"./art/monsters/ember-lord.webp": ember_lord_default,
	"./art/monsters/emerald-dragon.webp": emerald_dragon_default,
	"./art/monsters/emerald-wizard.webp": emerald_wizard_default,
	"./art/monsters/fire-spirit.webp": fire_spirit_default,
	"./art/monsters/gargoyle.webp": gargoyle_default,
	"./art/monsters/giant-rat.webp": giant_rat_default,
	"./art/monsters/giant-spider.webp": giant_spider_default,
	"./art/monsters/giant.webp": giant_default$1,
	"./art/monsters/goblin.webp": goblin_default,
	"./art/monsters/green-slime.webp": green_slime_default,
	"./art/monsters/grumpy-orc.webp": grumpy_orc_default,
	"./art/monsters/hedge-witch.webp": hedge_witch_default,
	"./art/monsters/hobgoblin.webp": hobgoblin_default,
	"./art/monsters/horse-archer.webp": horse_archer_default,
	"./art/monsters/large-spider.webp": large_spider_default,
	"./art/monsters/lizard-warrior.webp": lizard_warrior_default,
	"./art/monsters/marsh-snake.webp": marsh_snake_default,
	"./art/monsters/moon-wolf.webp": moon_wolf_default,
	"./art/monsters/rock-beast.webp": rock_beast_default,
	"./art/monsters/rock-pal.webp": rock_pal_default,
	"./art/monsters/ruin-sorcerer.webp": ruin_sorcerer_default,
	"./art/monsters/satyr.webp": satyr_default,
	"./art/monsters/scruffy-dog.webp": scruffy_dog_default,
	"./art/monsters/skeleton.webp": skeleton_default,
	"./art/monsters/stone-golem.webp": stone_golem_default,
	"./art/monsters/stone-warden.webp": stone_warden_default,
	"./art/monsters/storm-knight.webp": storm_knight_default,
	"./art/monsters/storm-wizard.webp": storm_wizard_default,
	"./art/monsters/swamp-ogre.webp": swamp_ogre_default,
	"./art/monsters/wyvern.webp": wyvern_default,
	"./art/monsters/young-dragon.webp": young_dragon_default,
	"./art/quests/the-frozen-cave-800.webp": the_frozen_cave_800_default,
	"./art/quests/the-frozen-cave-end-0-800.webp": the_frozen_cave_end_0_800_default,
	"./art/quests/the-frozen-cave-end-0-lose-800.webp": the_frozen_cave_end_0_lose_800_default,
	"./art/quests/the-frozen-cave-end-0-lose.webp": the_frozen_cave_end_0_lose_default,
	"./art/quests/the-frozen-cave-end-0.webp": the_frozen_cave_end_0_default,
	"./art/quests/the-frozen-cave-end-1-800.webp": the_frozen_cave_end_1_800_default,
	"./art/quests/the-frozen-cave-end-1.webp": the_frozen_cave_end_1_default,
	"./art/quests/the-frozen-cave.webp": the_frozen_cave_default,
	"./art/quests/the-pattern-door-800.webp": the_pattern_door_800_default,
	"./art/quests/the-pattern-door-end-0-800.webp": the_pattern_door_end_0_800_default,
	"./art/quests/the-pattern-door-end-0-lose-800.webp": the_pattern_door_end_0_lose_800_default,
	"./art/quests/the-pattern-door-end-0-lose.webp": the_pattern_door_end_0_lose_default,
	"./art/quests/the-pattern-door-end-0.webp": the_pattern_door_end_0_default,
	"./art/quests/the-pattern-door.webp": the_pattern_door_default,
	"./art/quests/the-pie-cart-puzzle-800.webp": the_pie_cart_puzzle_800_default,
	"./art/quests/the-pie-cart-puzzle-end-0-800.webp": the_pie_cart_puzzle_end_0_800_default,
	"./art/quests/the-pie-cart-puzzle-end-0-lose-800.webp": the_pie_cart_puzzle_end_0_lose_800_default,
	"./art/quests/the-pie-cart-puzzle-end-0-lose.webp": the_pie_cart_puzzle_end_0_lose_default,
	"./art/quests/the-pie-cart-puzzle-end-0.webp": the_pie_cart_puzzle_end_0_default,
	"./art/quests/the-pie-cart-puzzle.webp": the_pie_cart_puzzle_default,
	"./art/quests/the-riddling-troll-800.webp": the_riddling_troll_800_default,
	"./art/quests/the-riddling-troll-end-0-800.webp": the_riddling_troll_end_0_800_default,
	"./art/quests/the-riddling-troll-end-0-lose-800.webp": the_riddling_troll_end_0_lose_800_default,
	"./art/quests/the-riddling-troll-end-0-lose.webp": the_riddling_troll_end_0_lose_default,
	"./art/quests/the-riddling-troll-end-0.webp": the_riddling_troll_end_0_default,
	"./art/quests/the-riddling-troll-end-1-800.webp": the_riddling_troll_end_1_800_default,
	"./art/quests/the-riddling-troll-end-1.webp": the_riddling_troll_end_1_default,
	"./art/quests/the-riddling-troll.webp": the_riddling_troll_default,
	"./art/quests/the-sleepy-giant-800.webp": the_sleepy_giant_800_default,
	"./art/quests/the-sleepy-giant-end-0-800.webp": the_sleepy_giant_end_0_800_default,
	"./art/quests/the-sleepy-giant-end-0.webp": the_sleepy_giant_end_0_default,
	"./art/quests/the-sleepy-giant-end-1-800.webp": the_sleepy_giant_end_1_800_default,
	"./art/quests/the-sleepy-giant-end-1.webp": the_sleepy_giant_end_1_default,
	"./art/quests/the-sleepy-giant.webp": the_sleepy_giant_default,
	"./art/quests/the-stepping-stones-800.webp": the_stepping_stones_800_default,
	"./art/quests/the-stepping-stones-end-0-800.webp": the_stepping_stones_end_0_800_default,
	"./art/quests/the-stepping-stones-end-0-lose-800.webp": the_stepping_stones_end_0_lose_800_default,
	"./art/quests/the-stepping-stones-end-0-lose.webp": the_stepping_stones_end_0_lose_default,
	"./art/quests/the-stepping-stones-end-0.webp": the_stepping_stones_end_0_default,
	"./art/quests/the-stepping-stones-end-1-800.webp": the_stepping_stones_end_1_800_default,
	"./art/quests/the-stepping-stones-end-1.webp": the_stepping_stones_end_1_default,
	"./art/quests/the-stepping-stones.webp": the_stepping_stones_default,
	"./art/quests/the-three-guards-800.webp": the_three_guards_800_default,
	"./art/quests/the-three-guards-end-0-800.webp": the_three_guards_end_0_800_default,
	"./art/quests/the-three-guards-end-0-lose-800.webp": the_three_guards_end_0_lose_800_default,
	"./art/quests/the-three-guards-end-0-lose.webp": the_three_guards_end_0_lose_default,
	"./art/quests/the-three-guards-end-0.webp": the_three_guards_end_0_default,
	"./art/quests/the-three-guards.webp": the_three_guards_default,
	"./art/quests/the-village-fair-800.webp": the_village_fair_800_default,
	"./art/quests/the-village-fair-end-0-800.webp": the_village_fair_end_0_800_default,
	"./art/quests/the-village-fair-end-0.webp": the_village_fair_end_0_default,
	"./art/quests/the-village-fair-end-1-800.webp": the_village_fair_end_1_800_default,
	"./art/quests/the-village-fair-end-1.webp": the_village_fair_end_1_default,
	"./art/quests/the-village-fair-end-2-800.webp": the_village_fair_end_2_800_default,
	"./art/quests/the-village-fair-end-2.webp": the_village_fair_end_2_default,
	"./art/quests/the-village-fair.webp": the_village_fair_default,
	"./art/quests/the-wandering-goat-800.webp": the_wandering_goat_800_default,
	"./art/quests/the-wandering-goat-end-0-800.webp": the_wandering_goat_end_0_800_default,
	"./art/quests/the-wandering-goat-end-0.webp": the_wandering_goat_end_0_default,
	"./art/quests/the-wandering-goat-end-1-800.webp": the_wandering_goat_end_1_800_default,
	"./art/quests/the-wandering-goat-end-1.webp": the_wandering_goat_end_1_default,
	"./art/quests/the-wandering-goat-end-2-800.webp": the_wandering_goat_end_2_800_default,
	"./art/quests/the-wandering-goat-end-2.webp": the_wandering_goat_end_2_default,
	"./art/quests/the-wandering-goat.webp": the_wandering_goat_default,
	"./art/quests/the-wishing-well-800.webp": the_wishing_well_800_default,
	"./art/quests/the-wishing-well-end-0-800.webp": the_wishing_well_end_0_800_default,
	"./art/quests/the-wishing-well-end-0.webp": the_wishing_well_end_0_default,
	"./art/quests/the-wishing-well-end-1-800.webp": the_wishing_well_end_1_800_default,
	"./art/quests/the-wishing-well-end-1.webp": the_wishing_well_end_1_default,
	"./art/quests/the-wishing-well.webp": the_wishing_well_default,
	"./art/scenes/barracks-800.webp": barracks_800_default,
	"./art/scenes/barracks.webp": barracks_default,
	"./art/scenes/battlefield-800.webp": battlefield_800_default,
	"./art/scenes/battlefield.webp": battlefield_default,
	"./art/scenes/church-800.webp": church_800_default,
	"./art/scenes/church.webp": church_default,
	"./art/scenes/creator-800.webp": creator_800_default,
	"./art/scenes/creator.webp": creator_default,
	"./art/scenes/duel-field-800.webp": duel_field_800_default,
	"./art/scenes/duel-field.webp": duel_field_default,
	"./art/scenes/duel-gate-800.webp": duel_gate_800_default,
	"./art/scenes/duel-gate.webp": duel_gate_default,
	"./art/scenes/empire-800.webp": empire_800_default,
	"./art/scenes/empire.webp": empire_default,
	"./art/scenes/market-800.webp": market_800_default,
	"./art/scenes/market.webp": market_default,
	"./art/scenes/mine-0-800.webp": mine_0_800_default,
	"./art/scenes/mine-0.webp": mine_0_default,
	"./art/scenes/mine-1-800.webp": mine_1_800_default,
	"./art/scenes/mine-1.webp": mine_1_default,
	"./art/scenes/mine-10-800.webp": mine_10_800_default,
	"./art/scenes/mine-10.webp": mine_10_default,
	"./art/scenes/mine-11-800.webp": mine_11_800_default,
	"./art/scenes/mine-11.webp": mine_11_default,
	"./art/scenes/mine-12-800.webp": mine_12_800_default,
	"./art/scenes/mine-12.webp": mine_12_default,
	"./art/scenes/mine-13-800.webp": mine_13_800_default,
	"./art/scenes/mine-13.webp": mine_13_default,
	"./art/scenes/mine-14-800.webp": mine_14_800_default,
	"./art/scenes/mine-14.webp": mine_14_default,
	"./art/scenes/mine-15-800.webp": mine_15_800_default,
	"./art/scenes/mine-15.webp": mine_15_default,
	"./art/scenes/mine-16-800.webp": mine_16_800_default,
	"./art/scenes/mine-16.webp": mine_16_default,
	"./art/scenes/mine-17-800.webp": mine_17_800_default,
	"./art/scenes/mine-17.webp": mine_17_default,
	"./art/scenes/mine-18-800.webp": mine_18_800_default,
	"./art/scenes/mine-18.webp": mine_18_default,
	"./art/scenes/mine-19-800.webp": mine_19_800_default,
	"./art/scenes/mine-19.webp": mine_19_default,
	"./art/scenes/mine-2-800.webp": mine_2_800_default,
	"./art/scenes/mine-2.webp": mine_2_default,
	"./art/scenes/mine-20-800.webp": mine_20_800_default,
	"./art/scenes/mine-20.webp": mine_20_default,
	"./art/scenes/mine-3-800.webp": mine_3_800_default,
	"./art/scenes/mine-3.webp": mine_3_default,
	"./art/scenes/mine-4-800.webp": mine_4_800_default,
	"./art/scenes/mine-4.webp": mine_4_default,
	"./art/scenes/mine-5-800.webp": mine_5_800_default,
	"./art/scenes/mine-5.webp": mine_5_default,
	"./art/scenes/mine-6-800.webp": mine_6_800_default,
	"./art/scenes/mine-6.webp": mine_6_default,
	"./art/scenes/mine-7-800.webp": mine_7_800_default,
	"./art/scenes/mine-7.webp": mine_7_default,
	"./art/scenes/mine-8-800.webp": mine_8_800_default,
	"./art/scenes/mine-8.webp": mine_8_default,
	"./art/scenes/mine-9-800.webp": mine_9_800_default,
	"./art/scenes/mine-9.webp": mine_9_default,
	"./art/scenes/mines-800.webp": mines_800_default,
	"./art/scenes/mines.webp": mines_default,
	"./art/scenes/news-800.webp": news_800_default,
	"./art/scenes/news.webp": news_default,
	"./art/scenes/quests-800.webp": quests_800_default,
	"./art/scenes/quests.webp": quests_default,
	"./art/scenes/raid-800.webp": raid_800_default,
	"./art/scenes/raid-arena-800.webp": raid_arena_800_default,
	"./art/scenes/raid-arena.webp": raid_arena_default,
	"./art/scenes/raid-camp-800.webp": raid_camp_800_default,
	"./art/scenes/raid-camp.webp": raid_camp_default,
	"./art/scenes/raid-hall-800.webp": raid_hall_800_default,
	"./art/scenes/raid-hall.webp": raid_hall_default,
	"./art/scenes/raid-siege-800.webp": raid_siege_800_default,
	"./art/scenes/raid-siege.webp": raid_siege_default,
	"./art/scenes/raid.webp": raid_default,
	"./art/scenes/rest-800.webp": rest_800_default,
	"./art/scenes/rest.webp": rest_default,
	"./art/scenes/scoreboard-800.webp": scoreboard_800_default,
	"./art/scenes/scoreboard.webp": scoreboard_default,
	"./art/scenes/town-800.webp": town_800_default,
	"./art/scenes/town.webp": town_default,
	"./art/scenes/training-800.webp": training_800_default,
	"./art/scenes/training.webp": training_default,
	"./art/scenes/victory-800.webp": victory_800_default,
	"./art/scenes/victory.webp": victory_default,
	"./art/scenes/village-800.webp": village_800_default,
	"./art/scenes/village.webp": village_default,
	"./art/scenes/zone-caves-800.webp": zone_caves_800_default,
	"./art/scenes/zone-caves.webp": zone_caves_default,
	"./art/scenes/zone-meadow-800.webp": zone_meadow_800_default,
	"./art/scenes/zone-meadow.webp": zone_meadow_default,
	"./art/scenes/zone-mountain-800.webp": zone_mountain_800_default,
	"./art/scenes/zone-mountain.webp": zone_mountain_default,
	"./art/scenes/zone-ruins-800.webp": zone_ruins_800_default,
	"./art/scenes/zone-ruins.webp": zone_ruins_default,
	"./art/scenes/zone-swamp-800.webp": zone_swamp_800_default,
	"./art/scenes/zone-swamp.webp": zone_swamp_default,
	"./art/season-monsters/arena-giant-800.webp": arena_giant_800_default,
	"./art/season-monsters/arena-giant.webp": arena_giant_default,
	"./art/season-monsters/arena-golem-800.webp": arena_golem_800_default,
	"./art/season-monsters/arena-golem.webp": arena_golem_default,
	"./art/season-monsters/boulder.webp": boulder_default,
	"./art/season-monsters/giant-full.webp": giant_full_default,
	"./art/season-monsters/giant.webp": giant_default,
	"./art/season-monsters/golem-full.webp": golem_full_default,
	"./art/season-monsters/golem.webp": golem_default,
	"./art/season-monsters/siege-giant-800.webp": siege_giant_800_default,
	"./art/season-monsters/siege-giant.webp": siege_giant_default,
	"./art/season-monsters/siege-golem-800.webp": siege_golem_800_default,
	"./art/season-monsters/siege-golem.webp": siege_golem_default,
	"./art/season-monsters/story-giant-1-800.webp": story_giant_1_800_default,
	"./art/season-monsters/story-giant-1.webp": story_giant_1_default,
	"./art/season-monsters/story-giant-2-800.webp": story_giant_2_800_default,
	"./art/season-monsters/story-giant-2.webp": story_giant_2_default,
	"./art/season-monsters/story-giant-3-800.webp": story_giant_3_800_default,
	"./art/season-monsters/story-giant-3.webp": story_giant_3_default,
	"./art/season-monsters/story-giant-4-800.webp": story_giant_4_800_default,
	"./art/season-monsters/story-giant-4.webp": story_giant_4_default,
	"./art/season-monsters/story-giant-5-800.webp": story_giant_5_800_default,
	"./art/season-monsters/story-giant-5.webp": story_giant_5_default,
	"./art/season-monsters/story-golem-1-800.webp": story_golem_1_800_default,
	"./art/season-monsters/story-golem-1.webp": story_golem_1_default,
	"./art/season-monsters/story-golem-2-800.webp": story_golem_2_800_default,
	"./art/season-monsters/story-golem-2.webp": story_golem_2_default,
	"./art/season-monsters/story-golem-3-800.webp": story_golem_3_800_default,
	"./art/season-monsters/story-golem-3.webp": story_golem_3_default,
	"./art/season-monsters/story-golem-4-800.webp": story_golem_4_800_default,
	"./art/season-monsters/story-golem-4.webp": story_golem_4_default,
	"./art/season-monsters/story-golem-5-800.webp": story_golem_5_800_default,
	"./art/season-monsters/story-golem-5.webp": story_golem_5_default,
	"./art/story/clans-arrives-giant-1-800.webp": clans_arrives_giant_1_800_default,
	"./art/story/clans-arrives-giant-1.webp": clans_arrives_giant_1_default,
	"./art/story/clans-arrives-giant-2-800.webp": clans_arrives_giant_2_800_default,
	"./art/story/clans-arrives-giant-2.webp": clans_arrives_giant_2_default,
	"./art/story/clans-arrives-giant-3-800.webp": clans_arrives_giant_3_800_default,
	"./art/story/clans-arrives-giant-3.webp": clans_arrives_giant_3_default,
	"./art/story/clans-arrives-golem-1-800.webp": clans_arrives_golem_1_800_default,
	"./art/story/clans-arrives-golem-1.webp": clans_arrives_golem_1_default,
	"./art/story/clans-arrives-golem-2-800.webp": clans_arrives_golem_2_800_default,
	"./art/story/clans-arrives-golem-2.webp": clans_arrives_golem_2_default,
	"./art/story/clans-arrives-golem-3-800.webp": clans_arrives_golem_3_800_default,
	"./art/story/clans-arrives-golem-3.webp": clans_arrives_golem_3_default,
	"./art/story/clans-arrives-troll-1-800.webp": clans_arrives_troll_1_800_default,
	"./art/story/clans-arrives-troll-1.webp": clans_arrives_troll_1_default,
	"./art/story/clans-arrives-troll-2-800.webp": clans_arrives_troll_2_800_default,
	"./art/story/clans-arrives-troll-2.webp": clans_arrives_troll_2_default,
	"./art/story/clans-arrives-troll-3-800.webp": clans_arrives_troll_3_800_default,
	"./art/story/clans-arrives-troll-3.webp": clans_arrives_troll_3_default,
	"./art/story/clans-opening-1-800.webp": clans_opening_1_800_default,
	"./art/story/clans-opening-1.webp": clans_opening_1_default,
	"./art/story/clans-opening-2-800.webp": clans_opening_2_800_default,
	"./art/story/clans-opening-2.webp": clans_opening_2_default,
	"./art/story/clans-opening-3-800.webp": clans_opening_3_800_default,
	"./art/story/clans-opening-3.webp": clans_opening_3_default,
	"./art/story/clans-opening-4-800.webp": clans_opening_4_800_default,
	"./art/story/clans-opening-4.webp": clans_opening_4_default,
	"./art/story/clans-opening-5-800.webp": clans_opening_5_800_default,
	"./art/story/clans-opening-5.webp": clans_opening_5_default,
	"./art/story/clans-opening-6-800.webp": clans_opening_6_800_default,
	"./art/story/clans-opening-6.webp": clans_opening_6_default,
	"./art/timeline/stage-build.webp": stage_build_default,
	"./art/timeline/stage-new-season.webp": stage_new_season_default,
	"./art/timeline/stage-ready.webp": stage_ready_default,
	"./art/troops/axeman.webp": axeman_default,
	"./art/troops/footman.webp": footman_default,
	"./art/troops/knight.webp": knight_default,
	"./art/village/corner-1.webp": corner_1_default,
	"./art/village/corner-2.webp": corner_2_default,
	"./art/village/corner-3.webp": corner_3_default,
	"./art/village/corner-4.webp": corner_4_default,
	"./art/village/corner-5.webp": corner_5_default,
	"./art/village/gate-1.webp": gate_1_default,
	"./art/village/gate-2.webp": gate_2_default,
	"./art/village/gate-3.webp": gate_3_default,
	"./art/village/gate-4.webp": gate_4_default,
	"./art/village/gate-5.webp": gate_5_default,
	"./art/village/ground-1-800.webp": ground_1_800_default,
	"./art/village/ground-1.webp": ground_1_default,
	"./art/village/ground-2-800.webp": ground_2_800_default,
	"./art/village/ground-2.webp": ground_2_default,
	"./art/village/ground-3-800.webp": ground_3_800_default,
	"./art/village/ground-3.webp": ground_3_default,
	"./art/village/scaffold.webp": scaffold_default,
	"./art/village/site.webp": site_default,
	"./art/village/smoke.webp": smoke_default,
	"./art/village/villager-child.webp": villager_child_default,
	"./art/village/villager-farmer.webp": villager_farmer_default,
	"./art/village/villager-guard.webp": villager_guard_default,
	"./art/village/villager-water.webp": villager_water_default,
	"./art/village/wall-1.webp": wall_1_default,
	"./art/village/wall-2.webp": wall_2_default,
	"./art/village/wall-3.webp": wall_3_default,
	"./art/village/wall-4.webp": wall_4_default,
	"./art/village/wall-5.webp": wall_5_default
});
/** "Falcon's Sword" → "falcon-s-sword". The same rule names the files the script writes. */
var slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
var file = (group, name) => FILES$1[`./art/${group}/${name}.webp`];
/** A place picture: the full-size one and a smaller copy for phones (either may be missing). */
function sceneArt(id) {
	const wide = file("scenes", id);
	return {
		wide,
		small: file("scenes", `${id}-800`) ?? wide
	};
}
/** One painting per mine depth (docs/clans-mines-art/config.json), for the Mines screen and that depth's fights. */
function mineArt(depth) {
	const wide = file("scenes", `mine-${depth}`);
	return {
		wide,
		small: file("scenes", `mine-${depth}-800`) ?? wide
	};
}
/** The mine zone a fight happens in (Meadow, Caves, Swamp, Ruins, Mountain). */
var zoneScene = (zone) => `zone-${slug(zone)}`;
var lookName = (race, cls, look) => `${slug(race)}-${slug(cls)}-${look}`;
var memberArt = (race, cls, look) => file("members", lookName(race, cls, look));
var memberThumb = (race, cls, look) => file("members", `${lookName(race, cls, look)}-small`) ?? memberArt(race, cls, look);
var monsterArt = (name) => file("monsters", slug(name));
var itemArt = (name) => file("items", slug(name));
var troopArt = (kind) => file("troops", kind);
var buildingSize = (level) => level >= 5 ? "big" : level >= 3 ? "medium" : "small";
/** The one-size pictures that were made first. The Forge was the Steel Mill. */
var OLD_BUILDING_FILE = { forge: "steelmill" };
/**
* The picture for a building at a level: buildings/<kind>-<level>.webp (one painting per level, docs/CLANS-VILLAGE-SCENE-PLAN.md),
* then buildings/<kind>-small|medium|big.webp (kind in lower case: trainingHall → traininghall), then the old one-size buildings/<kind>.webp. Undefined when neither is there, and the screen simply shows no picture.
*/
function pickBuildingArt(kind, level, find) {
	const name = kind.toLowerCase();
	const old = OLD_BUILDING_FILE[kind];
	return (level > 0 ? find(`${name}-${level}`) : void 0) ?? find(`${name}-${buildingSize(level)}`) ?? find(name) ?? (old ? find(old) : void 0);
}
var buildingArt = (kind, level = 1) => pickBuildingArt(kind, level, (name) => file("buildings", name));
var villageArt = (name) => file("village", name);
/** A kingdom you can raid, by its id (bunny-hollow). */
var kingdomArt = (id) => file("kingdoms", id);
function kingdomScene(id) {
	const wide = kingdomArt(id);
	return {
		wide,
		small: file("kingdoms", `${id}-800`) ?? wide
	};
}
/** A quest by its title (The Wandering Goat). */
function questArt(title) {
	const wide = file("quests", slug(title));
	return {
		wide,
		small: file("quests", `${slug(title)}-800`) ?? wide
	};
}
/**
* How a quest ended (docs/clans-quest-art/config.json): quests/<quest>-end-<choice>, and -lose when a puzzle was answered wrong.
* Undefined until painted; the quest's own painting stays up instead.
*/
function questEndArt(title, choice, lose) {
	const name = `${slug(title)}-end-${choice}${lose ? "-lose" : ""}`;
	const wide = file("quests", name);
	return {
		wide,
		small: file("quests", `${name}-800`) ?? wide
	};
}
/** A clan's banner, from the last word of its name ("Brave Owls" → owls). */
var bannerArt = (clanName) => file("banners", slug(clanName.trim().split(/\s+/).pop() ?? ""));
/**
* The season monster (docs/CLANS-SEASON-GOALS-PLAN.md): a portrait (season-monsters/<kind>) and a "village under attack" scene
* (season-monsters/siege-<kind>, plus a -800 copy). Optional: without them the Monster screen shows the framed emoji.
*/
var seasonMonsterArt = (kind) => file("season-monsters", kind);
function siegeArt(kind) {
	const wide = file("season-monsters", `siege-${kind}`);
	return {
		wide,
		small: file("season-monsters", `siege-${kind}-800`) ?? wide
	};
}
/** The round medallions on the season road: Build, Get ready and New season (Monster week uses the monster's portrait). */
var stageArt = (id) => file("timeline", id === "new" ? "stage-new-season" : `stage-${id}`);
var fxArt = (id) => file("fx", id);
/** The season monster fight made big (docs/CLANS-MONSTER-EPIC-PLAN.md): the whole monster cut out, its battlefield, the boulder. */
var bossArt = (kind) => file("season-monsters", `${kind}-full`);
function arenaArt(kind) {
	const wide = file("season-monsters", `arena-${kind}`);
	return {
		wide,
		small: file("season-monsters", `arena-${kind}-800`) ?? wide
	};
}
var boulderArt = () => file("season-monsters", "boulder");
/** A page of the win story (1 to 5), painted. */
function storyArt(kind, page) {
	const wide = file("season-monsters", `story-${kind}-${page}`);
	return {
		wide,
		small: file("season-monsters", `story-${kind}-${page}-800`) ?? wide
	};
}
/** A Live Clan Duel move card (art/duel/move-<move>.webp, painted for docs/clans-duel-art): the full one and an 800px copy. */
function duelArt(move) {
	const wide = file("duel", `move-${move}`);
	return {
		wide,
		small: file("duel", `move-${move}-800`) ?? wide
	};
}
/** The Ladder banner for the village (Century Club look): banners/century-banner.webp, 156x240 like the clan banners. */
var centuryBannerArt = () => file("banners", "century-banner");
//#endregion
//#region src/games/clans/Sprite.tsx
/** The old terminal colours, used to colour the one-colour pictures. */
var ANSI = {
	green: "#55ff55",
	cyan: "#55ffff",
	red: "#ff5555",
	yellow: "#ffff55",
	magenta: "#ff55ff",
	white: "#ffffff",
	grey: "#aaaaaa",
	blue: "#7777ff",
	orange: "#ffaa00",
	darkgreen: "#00aa00",
	brown: "#aa7744"
};
var ZONE_COLOURS = {
	Meadow: ANSI.green,
	Caves: ANSI.cyan,
	Swamp: ANSI.darkgreen,
	Ruins: ANSI.yellow,
	Mountain: ANSI.orange
};
var RACE_COLOURS = {
	Human: ANSI.white,
	Dwarf: ANSI.orange,
	Elf: ANSI.green,
	"Half-Elf": ANSI.cyan,
	Halfling: ANSI.yellow,
	Orc: ANSI.darkgreen,
	Muya: ANSI.magenta,
	Minotaur: ANSI.brown,
	Imp: ANSI.red
};
var raceColour = (race) => RACE_COLOURS[race] ?? ANSI.white;
var zoneColour = (zone) => ZONE_COLOURS[zone] ?? ANSI.grey;
/** One 16 x 16 picture from the sheet, drawn `scale` times bigger with hard edges and a colour. */
function Sprite({ tile, scale = 4, colour = ANSI.green, label }) {
	const size = 16 * scale;
	const pos = `${-tile[0] * size}px ${-tile[1] * size}px`;
	const sheet = `${49 * size}px ${22 * size}px`;
	const style = {
		width: size,
		height: size,
		backgroundColor: colour,
		WebkitMaskImage: `url(${tiles_default})`,
		maskImage: `url(${tiles_default})`,
		WebkitMaskSize: sheet,
		maskSize: sheet,
		WebkitMaskPosition: pos,
		maskPosition: pos
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "cq-sprite",
		style,
		role: label ? "img" : void 0,
		"aria-label": label,
		"aria-hidden": label ? void 0 : true
	});
}
/**
* A monster: its painting (Clans art Stage A.6), 28 pixels tall for each step of `scale`, or else the old tile coloured by
* the mine zone it lives in.
*/
function MonsterSprite({ name, zone, scale = 4 }) {
	const painted = monsterArt(name);
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "cq-monster-art",
		src: painted,
		alt: "",
		style: { height: scale * 28 }
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
		tile: MONSTER_TILES[name] ?? DEFAULT_MONSTER_TILE,
		scale,
		colour: zoneColour(zone)
	});
}
/**
* A member's portrait. With a `look` it is their painting (Clans art Stage A.5), 28 pixels tall for each step of `scale`;
* without one, or if the painting is missing, it is put together from parts: the class's figure, coloured by race, on a
* race-lettered badge.
*/
function Portrait({ race, cls, look, scale = 4 }) {
	const painted = look && (scale * 28 > 190 ? memberArt(race, cls, look) ?? memberThumb(race, cls, look) : memberThumb(race, cls, look));
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "cq-portrait cq-portrait--painted",
		title: `${race} ${cls}`,
		style: { "--cq-portrait": `${scale * 28}px` },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: painted,
			alt: ""
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "cq-portrait",
		title: `${race} ${cls}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
			tile: CLASS_TILES[cls] ?? DEFAULT_CLASS_TILE,
			scale,
			colour: raceColour(race)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cq-portrait__badge",
			style: { color: raceColour(race) },
			"aria-hidden": "true",
			children: race[0]
		})]
	});
}
var KIND_COLOURS = {
	weapon: ANSI.yellow,
	armor: ANSI.cyan,
	shield: ANSI.orange
};
/**
* A shop item's picture: its painting (Clans art Stage A.7), 20 pixels tall for each step of `scale`, or else the old
* tile, coloured by what it is (weapons yellow, armour cyan, shields orange).
*/
function ItemSprite({ name, kind, scale = 3 }) {
	const painted = itemArt(name);
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "cq-item-art",
		src: painted,
		alt: "",
		style: { height: scale * 20 }
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
		tile: ITEM_TILES[name] ?? KIND_TILES[kind] ?? DEFAULT_MONSTER_TILE,
		scale,
		colour: KIND_COLOURS[kind] ?? ANSI.white
	});
}
/** The picture beside a place's heading. */
var PlaceSprite = ({ place, scale = 3 }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
	tile: PLACE_TILES[place],
	scale,
	colour: place === "church" ? ANSI.magenta : place === "training" ? ANSI.orange : ANSI.yellow
});
//#endregion
//#region src/games/clans/text.ts
/** Kind, short writing for races, classes and mine zones. Our own words; nobody bleeds. */
var RACE_TEXT = {
	Human: "Good at a bit of everything.",
	Dwarf: "Short, strong and very hard to knock over.",
	Elf: "Quick, sharp-eyed and clever with magic.",
	"Half-Elf": "Nimble and thoughtful, a little of both worlds.",
	Halfling: "The quickest of all, with plenty of energy to spare.",
	Orc: "Huge strength, but not much patience for spell books.",
	Muya: "Light on their feet, wise, and good at magic.",
	Minotaur: "Enormous and strong. Slow on their feet, and no good at spells.",
	Imp: "A small mischief-maker with a very good aim."
};
var CLASS_TEXT = {
	Barbarian: "Charges in and hits hard. No spells.",
	Warrior: "Quick, steady fighter with a few battle moves.",
	"Martial Artist": "Fast kicks and punches, and a little magic.",
	Knight: "Brave and tough, with a healing prayer.",
	Assassin: "Sneaky and accurate. Can tie enemies up with ropes.",
	Healer: "Mends friends and keeps the clan going.",
	Sorcerer: "Throws fireballs from a safe distance.",
	Necromancer: "Studies spooky magic, and uses it kindly.",
	Wizard: "Knows the most spells, but is easy to knock out.",
	Pirate: "Quick and charming, with no magic at all.",
	Samurai: "Calm and careful, with a sword and a fireball."
};
var ZONE_TEXT = {
	Meadow: "Meadow pests: scruffy and silly, not scary.",
	Caves: "Cave creatures: darker, and a bit tougher.",
	Swamp: "Swamp dwellers: big, squelchy and grumpy.",
	Ruins: "Old ruins: stony guardians and ghosts.",
	Mountain: "The high mountain: dragons, wizards and storms."
};
/** Each depth's own place, matching its painting (docs/clans-mines-art/config.json): from the meadow down and out to the dragon's peak. */
var DEPTH_NAMES = [
	"The Mine Gate",
	"Bunny Hills",
	"The Old Orchard",
	"The Tunnel Mouth",
	"Lantern Tunnels",
	"Crystal Cavern",
	"The Underground River",
	"Mushroom Deep",
	"The Boardwalk Bog",
	"Glowmarsh",
	"Stilt Village",
	"The Great Root",
	"Ivy Arches",
	"The Ghostly Hall",
	"Guardian Stairs",
	"The Fallen Throne",
	"The Mountain Path",
	"Storm Ledge",
	"The Wizard's Tower",
	"Dragonbone Ridge",
	"Dragon's Peak"
];
var depthName = (depth) => DEPTH_NAMES[Math.max(0, Math.min(DEPTH_NAMES.length - 1, depth))];
var zoneForDepth = (depth) => depth <= 3 ? "Meadow" : depth <= 7 ? "Caves" : depth <= 11 ? "Swamp" : depth <= 15 ? "Ruins" : "Mountain";
/** Enemies that crumble when beaten; the rest run off. */
var CRUMBLERS = [
	"Skeleton",
	"Bandaged Mummy",
	"Stone Golem",
	"Rock Pal",
	"Rock Beast",
	"Stone Warden",
	"Gargoyle",
	"Green Slime",
	"Fire Spirit",
	"Ember Lord"
];
var defeatWord = (name) => CRUMBLERS.some((c) => name.startsWith(c)) ? "crumbles away" : "runs off";
/** The same, plus the max HP and SP an item can add. */
var GEAR_WORD = {
	agility: "Agility",
	dexterity: "Dexterity",
	strength: "Strength",
	wisdom: "Wisdom",
	armor: "Armour",
	charisma: "Charisma",
	hp: "HP",
	sp: "SP"
};
/** What each thing you can train actually does in a fight. Keys match the Training Hall options. */
var TRAIN_HELP = {
	agility: "Agility: who goes first in a fight, and how hard you are to hit. Enemies need to beat your agility to land a blow.",
	dexterity: "Dexterity: your aim. The higher it is above the enemy's agility, the more of your hits land.",
	strength: "Strength: how hard you hit. Damage is about half your strength, so every 2 points adds 1 damage.",
	wisdom: "Wisdom: makes damage spells and moves hit harder, helps ropes, chains and scares work, and gives you skill points back faster in a fight. Healing grows with level, not wisdom.",
	armor: "Armour: every point takes 1 damage off each hit you take (an enemy hit always does at least 1).",
	charisma: "Charisma: not used in fights. The most charming member of the clan opens the talking choices in quests.",
	hp: "Health: more HP means you can take more hits before being knocked out.",
	sp: "Skill points: the fuel for spells. More SP means more spells before you run dry."
};
/** Plain labels for the stats shown on a member card. */
var CARD_HELP = {
	hp: TRAIN_HELP.hp,
	attack: "Attack is your strength: how hard you hit.",
	defence: "Defence is your armour: how much damage you shrug off from each hit.",
	star: "Your best stat. This is what this member is most about.",
	sp: TRAIN_HELP.sp
};
/**
* What is worth training for each class (★ Main and Also good; the lists are `CLASS_MAIN` and `CLASS_FOCUS`, which the Market's items follow too).
* Armour and health are for the ones who stand at the front; dexterity for anyone who hits, as a miss does nothing however
* strong the arm; SP for anyone whose best hits are moves.
*/
var isRecommended = (cls, key) => (CLASS_FOCUS[cls] ?? []).includes(key);
/** How strongly a stat is recommended for a class: its main stat, also good, or neither. */
var recommendKind = (cls, key) => CLASS_MAIN[cls] === key ? "main" : isRecommended(cls, key) ? "also" : null;
//#endregion
//#region src/games/clans/MemberCard.tsx
var cap = (s) => s[0].toUpperCase() + s.slice(1);
var LOOK_NAMES = {
	"female-1": "Girl 1",
	"female-2": "Girl 2",
	"male-1": "Boy 1",
	"male-2": "Boy 2"
};
/** The four paintings of this race and class, to pick one. Only the picture changes. */
function LookPicker({ race, cls, value, onPick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cq-looks",
		role: "group",
		"aria-label": "Look",
		children: LOOKS$1.map((look) => {
			const src = memberThumb(race, cls, look);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cq-btn cq-look",
				"aria-pressed": look === value,
				"aria-label": LOOK_NAMES[look],
				title: LOOK_NAMES[look],
				onClick: () => onPick(look),
				children: src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src,
					alt: ""
				}) : LOOK_NAMES[look]
			}, look);
		})
	});
}
/**
* A member: portrait, name, and by default only HP, attack, defence and one star. "More details" shows the rest.
* With `onLook`, a "Change look" button opens the four paintings to pick from.
* `hero` (the new-season screen): the full painting fills the top of the card with the name on it, and the four looks
* are always showing underneath, so the art is the star (James, 22 Nov 2026).
*/
function MemberCard({ member, leader = false, onLook, portrait = 4, hero = false, children }) {
	const [more, setMore] = (0, import_react.useState)(false);
	const [picking, setPicking] = (0, import_react.useState)(false);
	const h = headline(member);
	const spells = member.spells.map((id) => SPELLS[id]).filter((s) => s && !s.notYet);
	const caster = {
		level: member.level,
		wisdom: fightStats(member).wisdom
	};
	const look = lookOf(member);
	const big = hero ? memberArt(member.race, member.cls, look) ?? memberThumb(member.race, member.cls, look) : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: hero ? `cq-card cq-card--hero${leader ? " cq-card--leader" : ""}` : "cq-card",
		"aria-label": member.name,
		children: [
			hero ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "cq-hero",
				children: [big ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "cq-hero__art",
					src: big,
					alt: ""
				}, look) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
					race: member.race,
					cls: member.cls,
					look,
					scale: 10
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cq-hero__plate",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [member.name, leader && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-tag",
						children: " leader"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						member.race,
						" ",
						member.cls,
						" · level ",
						member.level
					] })]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "cq-card__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
					race: member.race,
					cls: member.cls,
					look: lookOf(member),
					scale: portrait
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
					member.name,
					leader && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-tag",
						children: " leader"
					}),
					member.knockedOut && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-tag cq-tag--out",
						children: " knocked out"
					}),
					member.points > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cq-tag cq-tag--up",
						children: [
							" ",
							member.points,
							" points to spend"
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cq-soft",
					children: [
						member.race,
						" ",
						member.cls,
						" · level ",
						member.level
					]
				})] })]
			}),
			leader && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-leaderperk",
				children: [
					"👑 Clan leader: +",
					2,
					" to every stat except armour, and +",
					4,
					" health."
				]
			}),
			onLook && hero && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookPicker, {
				race: member.race,
				cls: member.cls,
				value: look,
				onPick: onLook
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "cq-headline",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						title: CARD_HELP.hp,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "HP" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: h.hp })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						title: CARD_HELP.attack,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Attack" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: h.attack })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						title: CARD_HELP.defence,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Defence" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: h.defence })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						title: CARD_HELP.star,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "★ Best" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
							cap(h.star.name),
							" ",
							h.star.value
						] })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-gear",
				children: [
					["weapon", "Weapon"],
					["armor", "Armour"],
					["shield", offhandWord(member.cls)]
				].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					label,
					": ",
					member.gear[k] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemSprite, {
							name: member.gear[k],
							kind: k,
							scale: 1.3
						}),
						" ",
						member.gear[k]
					] }) : "none"
				] }, k))
			}),
			children,
			onLook && !hero && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cq-link",
				"aria-expanded": picking,
				onClick: () => setPicking(!picking),
				children: picking ? "Done" : "Change look"
			}), picking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookPicker, {
				race: member.race,
				cls: member.cls,
				value: lookOf(member),
				onPick: onLook
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cq-link",
				"aria-expanded": more,
				onClick: () => setMore(!more),
				children: more ? "Fewer details" : "More details"
			}),
			more && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-more",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-soft",
						children: [
							RACE_TEXT[member.race],
							" ",
							CLASS_TEXT[member.cls]
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "cq-stats",
						children: [Object.entries(member.stats).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							title: TRAIN_HELP[k],
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: cap(k) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: v })]
						}, k)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							title: CARD_HELP.sp,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Skill points" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: member.maxSp })]
						})]
					}),
					spells.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "cq-spells",
						"aria-label": "Spells",
						children: spells.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: s.name }),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "cq-soft",
								children: [
									"(",
									s.sp,
									" SP)"
								]
							}),
							": ",
							spellHelp(s, caster)
						] }, s.id))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-soft",
						children: "Spells: none"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						label: "HP",
						value: member.hp,
						max: member.maxHp,
						kind: "hp"
					}),
					member.maxSp > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						label: "SP",
						value: member.sp,
						max: member.maxSp,
						kind: "sp"
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/clans/HowToPlay.tsx
var R$1 = CONFIG.rewards;
var percent = (x) => Math.round((x - 1) * 100);
/**
* The words of "How to play", for a 9-year-old. Every number is read from CONFIG (or, for fights a day, from what the teacher chose),
* never typed in twice. Short sections, two or three short lines each.
*/
function HowToPlayBody({ fightsPerDay = CONFIG.fightsPerDay }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
		"Make a clan of ",
		CONFIG.minMembers,
		" heroes. Fight monsters in the Mines, spend your gold, train your heroes and build your own village. Everyone in your class has their own clan."
	] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-howto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-clan",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-clan",
						children: "Your clan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"You pick a race and a class for each hero. Don't like the numbers? Roll again. The first hero is your leader. You start with ",
						CONFIG.startGold,
						" gold. Heroes can reach level ",
						CONFIG.maxLevel,
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Each hero has four looks to pick from. It only changes the picture, and you can change it any time with “Change look”." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-mines",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-mines",
						children: "The Mines"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This is where you fight. Pick how deep to go. The tag says if it is too easy, just right, tough or too hard. Deeper means more experience, but harder monsters. Bosses wait at some depths." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"You get ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [fightsPerDay, " fights a day"] }),
						". They all come back tomorrow. Some days your teacher may give unlimited fights."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Heroes who are knocked out are not gone for good. They wake up the next day, or at the Church." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-cry",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-cry",
						children: "Battle Cry"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"At the start of each fight in the Mines you get one maths question from your own maths: the same kind you are working on in the other maths games. Get it right and your clan chooses a power-up for the whole fight: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [percent(CONFIG.battleCryDamage), "% more damage"] }),
						" every round, or ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "healing for everyone" }),
						" every round. It is one question at every depth. Only the monster fight asks a question every round."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Get it wrong? Nothing is lost, and the game shows you the right answer. There is no timer. Not sure? Press ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "No thanks" }),
						" and the round goes on as normal."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-maths",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "htp-maths",
					children: "Where the maths is"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Maths is in the Battle Cry, the Market's ",
					CONFIG.shopDiscount,
					"% off, the quest (two questions; both right for the big prize) and the monster siege. It is always from your own maths."
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-keys",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-keys",
						children: "Using the keyboard"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Each round your clan gets a plan: what every hero will do. Press ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }),
						" to fight with it, or ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "1" }),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "2" }),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "3" }),
						" to change one hero's order first."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Changing an order: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "A" }),
						" to attack, ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "S" }),
						" for a spell, ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "G" }),
						" to guard and ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "R" }),
						" to run. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "1" }),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "2" }),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "3" }),
						" pick from a list. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }),
						" goes back to the plan."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-shop",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-shop",
						children: "The Market"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Every class has its own weapons, armour and a third item, like a shield or a charm. Each hero starts with the first of each. In the Market, pick a hero to see all their items, from what they wear now to the best there is, each with a ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Buy" }),
						" button."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Each member's most important stat is marked ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "★ Main" }),
						" in the Training Hall and the Market, and one or two more are marked ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Also good" }),
						". A bigger Smithy sells better items. Answer a maths question when you buy for ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [CONFIG.shopDiscount, "% off"] }),
						"."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-train",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "htp-train",
					children: "The Training Hall"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Every level up gives ",
					CONFIG.pointsPerLevel,
					" training points. Spend them to make a hero stronger, quicker, wiser or tougher."
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-church",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "htp-church",
					children: "The Church"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Wakes up knocked-out heroes. The first ",
					CONFIG.freeWakesPerDay === 1 ? "one" : CONFIG.freeWakesPerDay,
					" each day ",
					CONFIG.freeWakesPerDay === 1 ? "is" : "are",
					" free. After that it costs a little gold."
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-village",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-village",
						children: "My Village"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Your clan has its own village with ",
						VILLAGE_BUILDINGS.length,
						" buildings. You pay for them with your gold. Press ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Upgrade" }),
						" to make a building one level bigger. Each level costs more than the last."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Your builders can do ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [CONFIG.empire.buildsPerDay, " upgrades a day"] }),
						"."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-troops",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-troops",
						children: "Troops"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Build a Barracks so troops have somewhere to live. Followers you win in the Mines join as footmen by themselves while there is room. You can also buy axemen and knights." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Your army strength adds them up: a footman counts ",
						CONFIG.empire.troopMight.footman,
						", an axeman ",
						CONFIG.empire.troopMight.axeman,
						" and a knight ",
						CONFIG.empire.troopMight.knight,
						"."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-kingdoms",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-kingdoms",
						children: "Raids on kingdoms"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Pick a computer kingdom, then pick ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Careful" }),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Steady" }),
						" or ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Bold" }),
						". A colour tells you if you should win. A win brings gold home, but some troops may not come back."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"You can raid ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							CONFIG.empire.raids.kingdomPerDay,
							" computer ",
							CONFIG.empire.raids.kingdomPerDay === 1 ? "kingdom" : "kingdoms",
							" a day"
						] }),
						". A practice battle costs nothing and does not use up your raid."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-quests",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "htp-quests",
					children: "Quests"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [CONFIG.quests.perDay === 1 ? "One" : CONFIG.quests.perDay, " short story a day. You choose what to do, and there are two maths questions: get both right for the big prize. A very charming clan gets extra choices."] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-raids",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-raids",
						children: "Village Raids"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Raid another clan's village anywhere in your school, from your very first day. You can raid ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [CONFIG.classRaids.perDay, " villages a day"] }),
						", each a different one. Your teacher can switch raids on or off."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "First your army storms their walls (one maths question makes it hit harder). Then your heroes fight a copy of their heroes, with one Battle Cry at the start." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Nobody loses anything." }), " No gold, heroes, troops or buildings are ever taken. A win earns gold and Banners; a loss still earns a little. When your own village holds off a raid, you earn gold and Banners too."] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your village helps: the Forge and your army break their walls, Walls and Tower defend yours, and the Strongroom adds gold to every raid. Banners count for the week and start again every Monday." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-duels",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-duels",
						children: "Live duels"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"In the ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Duel Arena" }),
						" you can challenge any clan at school to a live duel. Each round you both pick an order in secret: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Charge" }),
						" rides down ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Volley" }),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Volley" }),
						" rains over ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Shield Wall" }),
						", and ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Shield Wall" }),
						" stops ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Charge" }),
						". Then a maths question powers your hit."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Your Forge, Walls, Barracks, Tower and Church each help a little. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Nobody loses anything" }),
						": both clans earn gold and Banners for a finished duel. You can practise against computer clans any time."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-season",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-season",
						children: "Seasons and the village goal"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"A season lasts 5 weeks, on the same dates as Dragon Maths. Finish every building to earn the ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Master Builder" }),
						" badge, ",
						CONFIG.season.villageReward.fame,
						" fame and a place in the Hall of Legends."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Builds you don't use are saved, up to ",
						CONFIG.empire.buildsSavedMax,
						". A new season starts every clan fresh, but badges and the Hall stay."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-monster",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-monster",
						children: "The season monster"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"From day ",
						CONFIG.season.monsterFrom,
						", a huge monster attacks. You get ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "one try a day" }),
						": first the ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "siege" }),
						", where your village fights it, then your clan fights what is left. Guard when it warns you!"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Each lost try leaves it ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [Math.round(CONFIG.monster.tiredPerLoss * 100), "% weaker"] }),
						", and nothing real is lost. The Market sells supplies from day ",
						CONFIG.season.warnFrom,
						"; press ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "P" }),
						" for a healing potion. Win the ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Giant Slayer" }),
						" badge! The giant, golem and troll take turns each season."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-fame",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "htp-fame",
						children: "Fame and the Scoreboard"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Fame goes up when you win: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: R$1.fame.mineWin }),
						" for a fight in the Mines, ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: R$1.fame.bossWin }),
						" for a boss (less each time you beat the same boss this season), ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: R$1.fame.warWin }),
						" for a practice battle, ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: R$1.fame.kingdomRaidWin }),
						" for a raid on a kingdom and ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: R$1.fame.classRaidWin }),
						" for a raid on a classmate."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Fame never goes down, and it never comes from maths scores. The Scoreboard shows clan names and fame only." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-ach",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "htp-ach",
					children: "Achievements"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"There are ",
					ACHIEVEMENTS.length,
					" to collect, like your first win or reaching level ",
					ACHIEVEMENTS.find((a) => a.measure === "clan_level")?.goal,
					". Each one earns bonus points. The Achievements page shows how to get each one."
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "htp-credits",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "htp-credits",
					children: "Where the game comes from"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Game rules adapted from The Clans by Allen Ussher (1997). Paintings made for School Games Hub; small pictures from Kenney's 1-Bit Pack (CC0)." })]
			})
		]
	})] });
}
/** The How to play screen, reached from the clan page. */
function HowToPlay({ fightsPerDay, onBack }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-howtoplay",
		"aria-label": "How to play",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-place__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "How to play" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to the clan"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlayBody, { fightsPerDay }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-actions",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to the clan"
				})
			})
		]
	});
}
//#endregion
//#region src/games/clans/Creator.tsx
/**
* Pick race and class for four members, see the stats, roll again (up to 3 times), choose names from a list.
* With the teacher's `typedNames` switch on, each member can have a made-up name instead (the list stays the default).
*/
function Creator({ seed, typedNames = false, onDone }) {
	const [drafts, setDrafts] = (0, import_react.useState)(() => startingDrafts(seed));
	const [typed, setTyped] = (0, import_react.useState)(() => drafts.map(() => null));
	const [adj, setAdj] = (0, import_react.useState)(Math.abs(seed) % CLAN_ADJECTIVES.length);
	const [noun, setNoun] = (0, import_react.useState)(Math.abs(seed >> 3) % CLAN_NOUNS.length);
	const set = (i, patch) => setDrafts((d) => d.map((x, j) => j === i ? {
		...x,
		...patch
	} : x));
	const setOwn = (i, text) => setTyped((t) => t.map((x, j) => j === i ? text : x));
	const checks = drafts.map((d, i) => typedNames && typed[i] !== null ? checkTypedName(typed[i]) : {
		ok: true,
		name: d.name
	});
	const nameOf = (i) => {
		const c = checks[i];
		return c.ok ? c.name : drafts[i].name;
	};
	const sameAs = (i, name) => drafts.some((_, j) => j !== i && nameOf(j).toLowerCase() === name.toLowerCase());
	const problems = checks.map((c, i) => !c.ok ? c.say : sameAs(i, c.name) ? "Another member has this name." : null);
	const ready = problems.every((p) => p === null);
	const final = drafts.map((d, i) => ({
		...d,
		name: nameOf(i)
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-creator",
		"aria-label": "Make your clan",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Make your clan" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft",
				children: [
					"Pick a race, a class and a look for each of your four adventurers. Don't like the numbers? Roll again (up to ",
					3,
					" times each). The first one is your clan leader, with a little extra.",
					typedNames && " Pick a name from the list, or make up your own."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "cq-panel cq-creator__help",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "How to play" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlayBody, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-cards",
				children: final.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MemberCard, {
					member: draftMember(d, i),
					leader: i === 0,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookPicker, {
							race: d.race,
							cls: d.cls,
							value: lookOf(draftMember(d, i)),
							onPick: (look) => set(i, { look })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "cq-pickers",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Race", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: d.race,
									onChange: (e) => set(i, { race: e.target.value }),
									children: RACE_NAMES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: r }, r))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Class", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: d.cls,
									onChange: (e) => set(i, { cls: e.target.value }),
									children: CLASS_NAMES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: c }, c))
								})] }),
								typedNames && typed[i] !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: typed[i] ?? "",
									maxLength: 12,
									autoComplete: "off",
									spellCheck: false,
									"aria-invalid": problems[i] !== null,
									"aria-describedby": problems[i] ? `cq-name-problem-${i}` : void 0,
									onChange: (e) => setOwn(i, e.target.value)
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: drafts[i].name,
									onChange: (e) => set(i, { name: e.target.value }),
									children: MEMBER_NAME_GROUPS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
										label: g.label,
										children: g.names.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											disabled: sameAs(i, n),
											children: n
										}, n))
									}, g.label))
								})] })
							]
						}),
						typedNames && typed[i] !== null && problems[i] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							id: `cq-name-problem-${i}`,
							className: "cq-warn",
							children: problems[i]
						}),
						typedNames && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "cq-link",
							onClick: () => {
								if (typed[i] === null) set(i, { look: lookOf(draftMember(d, i)) });
								setOwn(i, typed[i] === null ? "" : null);
							},
							children: typed[i] === null ? "Make up my own name" : "Pick from the list instead"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "cq-btn",
							disabled: d.rolls >= 3,
							onClick: () => setDrafts((all) => all.map((x, j) => j === i ? rollAgain(x) : x)),
							children: ["Roll again ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								"(",
								3 - d.rolls,
								" left)"
							] })]
						})
					]
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-actions cq-actions--start",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"Clan name",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: adj,
							onChange: (e) => setAdj(Number(e.target.value)),
							children: CLAN_ADJECTIVES.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: i,
								children: a
							}, a))
						}),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: noun,
							"aria-label": "Clan name, second word",
							onChange: (e) => setNoun(Number(e.target.value)),
							children: CLAN_NOUNS.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: i,
								children: n
							}, n))
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						"data-key": "enter",
						type: "button",
						className: "cq-btn cq-btn--hot",
						disabled: !ready,
						onClick: () => {
							const name = clanNameFrom(adj, noun);
							onDone(makeClan(name, final), {
								name,
								drafts: final
							});
						},
						children: "Start the adventure"
					}),
					!ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-warn",
						children: "Fix the names marked above first."
					})
				]
			})
		]
	});
}
//#endregion
//#region src/maths/PracticalAsk.tsx
/**
* One practical maths question (from shared/maths/practical.ts) in the question box's look: the
* question in words, an answer box with the number pad (with a minus key when the topic has
* negatives), or big buttons to tap for "which is better". No timer. The parent decides what a
* right answer earns and what to show after; this only collects the answer.
*/
var MAX_CHARS = 6;
function PracticalAsk({ question, title, note, onSubmit: submitAnswer, onNoThanks: noThanksGiven, noThanksLabel = "No thanks", noThanksIsSkip = true }) {
	const [typed, setTyped] = (0, import_react.useState)("");
	const box = (0, import_react.useRef)(null);
	const negatives = question.topic === "integers";
	const titleId = `ask-${question.kind}-title`;
	(0, import_react.useEffect)(() => {
		setTyped("");
		box.current?.focus({ preventScroll: true });
	}, [question]);
	const noted = (0, import_react.useRef)(null);
	const spot = (0, import_react.useRef)("");
	spot.current = spotFromTitle(title);
	(0, import_react.useEffect)(() => {
		const started = performance.now();
		const close = questionOpened(spot.current);
		return () => {
			close();
			if (noted.current !== question) noteQuestion({
				spot: spot.current,
				skipped: true,
				ms: performance.now() - started
			});
		};
	}, [question]);
	const shownAt = (0, import_react.useRef)(performance.now());
	(0, import_react.useEffect)(() => {
		shownAt.current = performance.now();
	}, [question]);
	const record = (skipped) => {
		if (noted.current === question) return;
		noted.current = question;
		noteQuestion({
			spot: spot.current,
			skipped,
			ms: performance.now() - shownAt.current
		});
	};
	const onSubmit = (answer) => {
		record(false);
		submitAnswer(answer);
	};
	const skips = useSkipRule();
	const onNoThanks = noThanksGiven && (!noThanksIsSkip || skips.canSkip) && (() => {
		if (noThanksIsSkip && !spendSkip()) return;
		record(true);
		noThanksGiven();
	});
	const addDigit = (d) => setTyped((t) => t.replace("-", "").length >= MAX_CHARS || t.replace("-", "") === "0" && d === "0" ? t : t.replace("-", "") === "0" ? t.replace("0", d) : t + d);
	const back = () => setTyped((t) => t.slice(0, -1));
	const minus = () => setTyped((t) => t.startsWith("-") ? t.slice(1) : `-${t}`);
	const enter = () => {
		const n = Number(typed);
		if (typed !== "" && typed !== "-" && Number.isFinite(n)) onSubmit(n);
	};
	useQuestionKeys(box, (e) => {
		if (question.choices) {
			if (e.repeat) return false;
			const choice = choiceForKey(e.key, question.choices);
			if (!choice) return false;
			onSubmit(choice.value);
			return true;
		}
		if (/^[0-9]$/.test(e.key)) addDigit(e.key);
		else if (e.key === "-" && negatives) minus();
		else if (e.key === "Backspace") back();
		else if (e.key === "Enter") enter();
		else return false;
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: box,
		className: "question question--inline question--practical",
		role: "group",
		"aria-labelledby": titleId,
		tabIndex: -1,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: titleId,
				className: "question__title",
				children: title
			}),
			note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "question__note",
				children: note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "question__text",
				children: question.text
			}),
			question.choices ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "question__choices",
				role: "group",
				"aria-label": "Tap an answer",
				children: question.choices.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "question__choice question__choice--label",
					onClick: () => onSubmit(c.value),
					"aria-keyshortcuts": i < 9 ? String(i + 1) : void 0,
					children: [i < 9 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
						className: "question__choice-key",
						"aria-hidden": "true",
						children: i + 1
					}), c.label]
				}, c.value))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "question__answer",
				"aria-live": "polite",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "question__blank",
					"data-empty": typed === "" || void 0,
					children: typed === "" ? "?" : typed.replace("-", "−")
				}), question.unit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "question__unit",
					children: [" ", question.unit]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberPad, {
				onDigit: addDigit,
				onBack: back,
				onEnter: enter,
				canEnter: typed !== "" && typed !== "-",
				onMinus: negatives ? minus : void 0
			})] }),
			onNoThanks && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "question__close",
				onClick: onNoThanks,
				children: noThanksLabel
			}),
			noThanksGiven && noThanksIsSkip && skips.left !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipsLeft, { left: skips.left })
		]
	});
}
/** The worked answer, one step per line, after a wrong answer or "No thanks". */
function Working({ question }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "working",
		role: "status",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "working__answer",
			children: [
				"The answer is ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: question.choices ? question.choices.find((c) => c.value === question.answer)?.label ?? question.answer : question.answer }),
				question.unit && !question.choices ? ` ${question.unit}` : "",
				"."
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "working__steps",
			children: question.working.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, i))
		})]
	});
}
//#endregion
//#region src/games/clans/MonsterArt.tsx
/**
* The season monster's picture: the painted portrait (art/season-monsters/<kind>.webp) when there is one, otherwise a framed
* emoji. Monsters not painted yet keep the emoji; nothing else on the screens changes when a painting is added.
*/
function MonsterArt({ kind, size = "big" }) {
	const look = MONSTER_LOOKS[kind];
	const painted = seasonMonsterArt(kind);
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `cq-monster-art cq-monster-art--painted cq-monster-art--${size}`,
		src: painted,
		alt: look.name,
		"data-monster": kind
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cq-monster-art cq-monster-art--${size}`,
		role: "img",
		"aria-label": look.name,
		"data-monster": kind,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			children: look.emoji
		}), size === "big" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
			"aria-hidden": "true",
			children: look.name
		})]
	});
}
//#endregion
//#region src/games/clans/BossStage.tsx
/**
* The season monster fight made big (docs/CLANS-MONSTER-EPIC-PLAN.md): the entrance, the monster's long strength bar, the
* towering monster, its weather, and the boulder. Display only: the fight itself is Fight.tsx and shared/clans/fight.ts.
* Every picture has a drawn stand-in, so it all works before the paintings exist. Reduced motion: no shaking, flashing or flying.
*/
/** The battlefield behind the monster: its own painting, else the siege painting, else a stormy sky drawn in CSS. */
function arenaBackdrop(kind) {
	const a = arenaArt(kind);
	const s = siegeArt(kind);
	return a.small ?? s.small;
}
/** Rain, lightning, dust or snow over the arena, by monster. */
function BossWeather({ kind }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `cq-weather cq-weather--${kind}`,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cq-weather__fall" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cq-weather__fall cq-weather__fall--far" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cq-weather__flash" })
		]
	});
}
/** The towering monster: the painted cut-out, else the portrait, made huge. */
function BossFigure({ kind, state }) {
	const full = bossArt(kind);
	const look = MONSTER_LOOKS[kind];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `cq-boss ${state}`,
		"data-monster": kind,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cq-boss__shadow",
			"aria-hidden": "true"
		}), full ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "cq-boss__img",
			src: full,
			alt: look.name,
			draggable: false
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cq-boss__stand",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterArt, { kind })
		})]
	});
}
/**
* The monster's strength across the top of the fight. The siege's share shows as already knocked off (stone grey), the
* clan's hits as a bright bar that drains with a red trail behind it.
*/
function BossBar({ kind, hp, maxHp, startHp, rage }) {
	const look = MONSTER_LOOKS[kind];
	const top = Math.max(1, maxHp);
	const now = Math.max(0, Math.min(1, hp / top));
	const start = Math.max(0, Math.min(1, startHp / top));
	const [trail, setTrail] = (0, import_react.useState)(now);
	(0, import_react.useEffect)(() => {
		const t = window.setTimeout(() => setTrail(now), 450);
		return () => window.clearTimeout(t);
	}, [now]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cq-bossbar ${rage ? "is-rage" : ""}`,
		role: "group",
		"aria-label": `${look.name}: ${Math.round(now * 100)}% of its strength left`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-bossbar__name",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: look.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.round(now * 100), "%"] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-bossbar__track",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cq-bossbar__siege",
					style: { left: `${start * 100}%` }
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cq-bossbar__trail",
					style: { width: `${Math.max(now, trail) * 100}%` }
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cq-bossbar__fill",
					style: { width: `${now * 100}%` }
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cq-bossbar__ticks" })
			]
		})]
	});
}
/** The boulder (or the monster's big move) flying at the clan. */
function BigMove({ kind }) {
	const rock = boulderArt();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `cq-bigmove cq-bigmove--${kind}`,
		"aria-hidden": "true",
		children: [
			kind === "giant" && (rock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: rock,
				alt: ""
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cq-bigmove__rock",
				children: "🪨"
			})),
			kind === "golem" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cq-bigmove__quake" }),
			kind === "troll" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cq-bigmove__ice" })
		]
	});
}
var INTRO_LINES = {
	giant: "The sky turns black. Thunder rolls down from the mountains…",
	golem: "The ground begins to shake. Something huge is walking…",
	troll: "A freezing wind howls through the gate. Snow begins to fall…"
};
/**
* The entrance, before the first round: the sky darkens, the monster rises, its name slams in. Tap (or Enter) to fight.
* `onDone` is called once.
*/
function BossIntro({ kind, clan, onDone }) {
	const look = MONSTER_LOOKS[kind];
	const back = arenaBackdrop(kind);
	const [ready, setReady] = (0, import_react.useState)(false);
	const button = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const t = window.setTimeout(() => setReady(true), 2200);
		return () => window.clearTimeout(t);
	}, []);
	(0, import_react.useEffect)(() => {
		if (ready) button.current?.focus();
	}, [ready]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cq-intro cq-intro--${kind} ${ready ? "is-ready" : ""}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `${look.name} arrives`,
		style: back ? { "--cq-intro-back": `url(${back})` } : void 0,
		onClick: () => ready ? onDone() : setReady(true),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossWeather, { kind }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-intro__line",
				children: INTRO_LINES[kind]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-intro__boss",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossFigure, {
					kind,
					state: "is-rising"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-intro__title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-intro__small",
						children: "The season monster"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: look.name }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: look.blurb })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				ref: button,
				type: "button",
				className: "cq-btn cq-btn--hot cq-intro__go",
				onClick: (e) => {
					e.stopPropagation();
					onDone();
				},
				children: [clan, ", to battle!"]
			})
		]
	});
}
//#endregion
//#region shared/clans/bot.ts
/** Heal anyone under this share of their HP. */
var HURT = .45;
/** A swing at least this likely to hit, for enough damage, will finish an enemy. */
var LIKELY = .7;
/** A spell has to do this many times a swing's damage to be worth its SP. */
var SPELL_MARGIN = 1.2;
var stat = (f, st) => Math.max(0, Math.min(CONFIG.statCap, f.mods.reduce((v, m) => v + m.amount, f.stats[st])));
var alive = (f) => f.hp > 0;
/** Chance a swing hits: dexterity + 2 + two dice of 0-3 against agility + one die of 0-3. */
function hitChance(who, target) {
	let hits = 0;
	for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) if (stat(who, "dexterity") + a + b + 2 >= stat(target, "agility") + c) hits++;
	return hits / 64;
}
/** A swing's damage when it hits, from the middle of the 80-119% roll. */
var swingDamage = (who, target) => Math.max(1, Math.floor(stat(who, "strength") / 2) - stat(target, "armor"));
/** A damage spell's usual damage (the roll is 50-109%, so about 80%). */
var spellDamage = (who, sp) => Math.max(1, Math.floor((sp.value + Math.floor((Math.min(who.level, 10) + stat(who, "wisdom")) / 3)) * .8));
/** A heal's usual amount (the roll is 50-99%, so about 75%). */
var healAmount = (who, sp) => Math.floor((sp.value + Math.floor(Math.min(who.level, 10) / 2)) * .75);
var castable$1 = (who, kind) => who.spells.map((id) => SPELLS[id]).filter((sp) => sp && sp.kind === kind && canCast(who, sp.id));
function botOrders(s) {
	const orders = s.clan.map(() => ({ action: "skip" }));
	const plan = {
		planned: s.enemies.map(() => 0),
		healed: /* @__PURE__ */ new Set()
	};
	const speed = (f) => stat(f, "agility") + Math.floor(f.hp * 10 / f.maxHp);
	const turns = s.clan.filter(alive).sort((a, b) => speed(b) - speed(a) || a.index - b.index);
	for (const who of turns) orders[who.index] = chooseOrder(s, who, plan);
	return orders;
}
function chooseOrder(s, who, plan) {
	const enemies = s.enemies.filter(alive);
	if (!enemies.length) return { action: "skip" };
	const left = (e) => e.hp - plan.planned[e.index];
	const hurt = s.clan.filter((f) => alive(f) && f.hp < f.maxHp * HURT && !plan.healed.has(f.index)).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
	const heals = castable$1(who, "heal").sort((a, b) => a.value - b.value);
	if (hurt && heals.length) {
		const gap = hurt.maxHp - hurt.hp;
		const heal = heals.find((sp) => healAmount(who, sp) >= gap * .75) ?? heals[heals.length - 1];
		plan.healed.add(hurt.index);
		return {
			action: "spell",
			spell: heal.id,
			target: hurt.index
		};
	}
	const open = enemies.filter((e) => left(e) > 0).sort((a, b) => left(a) - left(b) || a.index - b.index);
	const target = open[0] ?? [...enemies].sort((a, b) => left(b) - left(a) || a.index - b.index)[0];
	const chance = hitChance(who, target);
	const swing = () => {
		plan.planned[target.index] += chance * swingDamage(who, target);
		return {
			action: "attack",
			target: target.index
		};
	};
	if (!open.length || chance >= LIKELY && swingDamage(who, target) >= left(target)) return swing();
	const swingWorth = chance * Math.min(swingDamage(who, target), left(target));
	const options = castable$1(who, "damage").filter((sp) => !sp.all || enemies.length >= 3).map((sp) => {
		const hits = sp.all ? open : [target];
		return {
			sp,
			hits,
			worth: hits.reduce((t, e) => t + Math.min(spellDamage(who, sp), left(e)), 0),
			finishes: hits.every((e) => spellDamage(who, sp) >= left(e))
		};
	}).filter((o) => o.worth >= swingWorth * SPELL_MARGIN);
	const best = Math.max(0, ...options.map((o) => o.worth));
	const pick = options.filter((o) => o.finishes || o.worth >= best * .9).sort((a, b) => a.sp.sp - b.sp.sp || b.worth - a.worth)[0];
	if (!pick) return swing();
	for (const e of pick.hits) plan.planned[e.index] += spellDamage(who, pick.sp);
	return {
		action: "spell",
		spell: pick.sp.id,
		target: pick.hits[0].index
	};
}
//#endregion
//#region src/games/clans/fightView.ts
/** Display helpers for a fight: who picks next, what the log says. Pure; no rules (those are in shared/clans). */
/** Two "Goblin"s become "Goblin A" and "Goblin B" so the log can tell them apart. Names never touch the dice. */
function labelDuplicates(state) {
	const next = structuredClone(state);
	const counts = /* @__PURE__ */ new Map();
	for (const e of next.enemies) counts.set(e.name, (counts.get(e.name) ?? 0) + 1);
	const seen = /* @__PURE__ */ new Map();
	for (const e of next.enemies) if ((counts.get(e.name) ?? 0) > 1) {
		const n = seen.get(e.name) ?? 0;
		seen.set(e.name, n + 1);
		e.name = `${e.name} ${String.fromCharCode(65 + n)}`;
	}
	return next;
}
var isAlive = (f) => f.hp > 0;
/** The order members choose in: quickest first (agility, a little for how healthy they are). Ties go to the lower slot. */
function choosingOrder(state) {
	const key = (f) => f.stats.agility + Math.floor(f.hp * 10 / Math.max(1, f.maxHp));
	return state.clan.filter(isAlive).map((f) => ({
		i: f.index,
		k: key(f)
	})).sort((a, b) => b.k - a.k || a.i - b.i).map((x) => x.i);
}
/**
* The round's suggested plan: what the simulator's bot would do (heal first, spread the hits, swing when a swing will do,
* a spell when it beats a swing). One order per clan slot; the player can change any of them.
*/
var suggestedPlan = (state) => botOrders(state);
/** One order in a few words, for the plan list ("Attack Goblin A", "Heal on Ash"). */
function orderText(order, state) {
	if (!order || order.action === "skip") return "Rest";
	if (order.action === "guard") return "Guard";
	if (order.action === "run") return "Run for the exit";
	if (order.action === "attack") return `Attack ${state.enemies[order.target]?.name ?? "an enemy"}`;
	if (order.action === "potion") return `Healing potion for ${state.clan[order.target]?.name ?? "someone"}`;
	const spell = SPELLS[order.spell];
	const target = (spell?.friendly ? state.clan : state.enemies)[order.target];
	return `${spell?.name ?? "A spell"} on ${target?.name ?? "someone"}`;
}
/** The spells a member can cast right now (known, enough SP, and in the game). */
var castable = (f) => f.spells.filter((id) => canCast(f, id)).map((id) => SPELLS[id]);
var fightsLabel = (left, perDay = CONFIG.fightsPerDay) => `${left} of ${perDay}`;
/** One log line in gentle words. `clanNames` tells us whose side a name is on. */
function describe(e, clanNames) {
	switch (e.type) {
		case "round": return `Round ${e.round}`;
		case "miss": return `${e.who} swings at ${e.target} and misses.`;
		case "hit": return `${e.who} hits ${e.target} for ${e.damage}.`;
		case "cast": {
			const spell = Object.values(SPELLS).find((s) => s.name === e.spell);
			if (spell?.kind === "heal") return `${e.who} casts ${e.spell} on ${e.target}: +${e.amount} HP.`;
			if (spell?.kind === "damage") return `${e.who}'s ${e.spell} hits ${e.target} for ${e.amount}.`;
			if (spell?.kind === "tie") return `${e.who} casts ${e.spell}: ${e.target} is tied up!`;
			return `${e.who} casts ${e.spell} on ${e.target}.`;
		}
		case "resist": return `${e.target} shrugs off ${e.who}'s ${e.spell}.`;
		case "down": return clanNames.has(e.who) ? `${e.who} is knocked out and rests. They'll be fine.` : `${e.who} ${defeatWord(e.who)}!`;
		case "tied": return `${e.who} wriggles in the ropes and loses a turn.`;
		case "guard": return `${e.who} guards, ready for anything.`;
		case "run": return e.ok ? "The clan runs for the exit!" : "The clan can't get away this time.";
		case "cry": return e.kind === "damage" ? "The Battle Cry rings out: the clan hits harder!" : "The Battle Cry rings out: the clan feels better!";
		case "warn": return MONSTER_LOOKS[e.move].warn;
		case "big": return MONSTER_LOOKS[e.move].big;
		case "net": return `The giant net holds ${e.who} down: the big move misses!`;
		case "potion": return `${e.who} gives ${e.target} a healing potion: +${e.amount} HP.`;
	}
}
//#endregion
//#region src/games/clans/RaidStage.tsx
/**
* The Village Raid's big moments (James, 17 Nov 2026: "flashy, immersive animations and art"): the siege on its own painting
* with flaming arrows, the "RAID!" entrance where the two clan banners clash, and Banners raining down after a win.
* Display only. Everything moves with CSS (clans.css, "Village Raid stage"), and none of it moves with reduced motion.
*/
var pct$3 = (x) => Math.round(x * 100);
/** Counts up from 0 to `to` once it starts (a number that climbs while the stamp lands). */
function useCountUp(to, start, ms = 900) {
	const [n, setN] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!start) return;
		if (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(to);
		let raf = 0;
		const t0 = performance.now();
		const step = (t) => {
			const k = Math.min(1, (t - t0) / ms);
			setN(Math.round(to * (1 - (1 - k) ** 3)));
			if (k < 1) raf = requestAnimationFrame(step);
		};
		raf = requestAnimationFrame(step);
		return () => cancelAnimationFrame(raf);
	}, [
		to,
		start,
		ms
	]);
	return n;
}
/** Flaming arrows arcing across the painting (fixed paths, so nothing jumps on a re-render). */
var ARROWS = [
	{
		x: 4,
		y: 70,
		d: 0
	},
	{
		x: 10,
		y: 62,
		d: .35
	},
	{
		x: 2,
		y: 55,
		d: .7
	},
	{
		x: 14,
		y: 74,
		d: 1.05
	},
	{
		x: 7,
		y: 66,
		d: 1.4
	},
	{
		x: 0,
		y: 60,
		d: 1.75
	}
];
var EMBERS = Array.from({ length: 16 }, (_, i) => ({
	x: i * 37 % 100,
	d: i * .41 % 4,
	s: 3 + i % 4
}));
function Embers() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cq-embers",
		"aria-hidden": "true",
		children: EMBERS.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
			"--x": `${e.x}%`,
			"--d": `${e.d}s`,
			"--s": `${e.s}px`
		} }, i))
	});
}
/** The siege, before the heroes fight: the army storms the walls (a BREACH! stamp with the share), then their Tower shoots. */
function RaidSiegeStage({ name, breach, tower, right, skipped, onFight }) {
	const art = sceneArt("raid-siege");
	const [stage, setStage] = (0, import_react.useState)(0);
	const go = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const times = [
			1300,
			2600,
			3600
		].map((ms, i) => window.setTimeout(() => setStage(i + 1), ms));
		return () => times.forEach(window.clearTimeout);
	}, []);
	(0, import_react.useEffect)(() => {
		if (stage >= 3) go.current?.focus();
	}, [stage]);
	const shown = useCountUp(pct$3(breach), stage >= 1);
	const skip = () => setStage(3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `cq-rsiege is-stage-${stage}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "The siege",
		onClick: stage < 3 ? skip : void 0,
		children: [
			art.wide ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "cq-rsiege__pic",
				src: art.wide,
				srcSet: art.small && art.small !== art.wide ? `${art.small} 800w, ${art.wide} 1600w` : void 0,
				sizes: "(max-width: 1100px) 100vw, 1100px",
				alt: ""
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "cq-rsiege__pic cq-rsiege__pic--plain" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-rsiege__shade",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-rsiege__arrows",
				"aria-hidden": "true",
				children: ARROWS.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
					"--x": `${a.x}%`,
					"--y": `${a.y}%`,
					"--d": `${a.d}s`
				} }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Embers, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "cq-rsiege__title",
				children: [
					"Storm the ",
					name,
					" clan's walls!"
				]
			}),
			stage >= 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-rsiege__stamp",
				role: "status",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-rsiege__stampword",
						children: pct$3(breach) > 0 ? "Breach!" : "The walls hold!"
					}),
					pct$3(breach) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cq-rsiege__stampnum",
						children: [
							"−",
							shown,
							"%"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-rsiege__stampline",
						children: pct$3(breach) > 0 ? "Your army knocks this off their heroes’ health." : "Your army couldn’t break through this time."
					})
				]
			}),
			stage >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-rsiege__tower",
				role: "status",
				children: pct$3(tower) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					"🏹 Their Tower shoots first! Your heroes lose ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [pct$3(tower), "%"] }),
					"."
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "🏹 They have no Tower, so nobody shoots first." })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-rsiege__foot",
				children: [
					right === true && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-rsiege__note",
						children: [
							"Your answer was right, so your army hit ",
							pct$3(CONFIG.classRaids.siege.rightBoost - 1),
							"% harder!"
						]
					}),
					right === false && !skipped && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-rsiege__note",
						children: "Not quite this time. No harm done."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						ref: go,
						type: "button",
						className: "cq-btn cq-btn--hot cq-rsiege__go",
						onClick: (e) => {
							e.stopPropagation();
							onFight();
						},
						children: stage >= 3 ? "Into the village!" : "Skip to the fight"
					})
				]
			})
		]
	});
}
/** The raid's entrance, before round 1: the two clans' banners swing in and clash, then RAID! slams down. */
function RaidIntro({ mine, theirs, onDone }) {
	const back = sceneArt("raid-arena").wide ?? sceneArt("raid").wide;
	const [ready, setReady] = (0, import_react.useState)(false);
	const button = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const t = window.setTimeout(() => setReady(true), 1700);
		return () => window.clearTimeout(t);
	}, []);
	(0, import_react.useEffect)(() => {
		if (ready) button.current?.focus();
	}, [ready]);
	const flag = (name, side) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cq-rintro__flag cq-rintro__flag--${side}`,
		children: [bannerArt(name) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: bannerArt(name),
			alt: ""
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cq-rintro__flagplain" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cq-rintro__clan",
			children: name
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `cq-rintro ${ready ? "is-ready" : ""}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `Raid: the ${mine} clan against the ${theirs} clan`,
		style: back ? { "--cq-rintro-back": `url(${back})` } : void 0,
		onClick: () => ready ? onDone() : setReady(true),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Embers, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-rintro__clash",
				children: [
					flag(mine, "left"),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-rintro__flash",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-rintro__swords",
						"aria-hidden": "true",
						children: "⚔️"
					}),
					flag(theirs, "right")
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "cq-rintro__title",
				children: "Raid!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-rintro__line",
				children: "Their heroes stand ready in the village square."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				ref: button,
				type: "button",
				className: "cq-btn cq-btn--hot cq-rintro__go",
				onClick: (e) => {
					e.stopPropagation();
					onDone();
				},
				children: "Charge!"
			})
		]
	});
}
/** Banners tumbling down over the results after a raid (your own clan's banner, one for each Banner won and a few more). */
function BannerRain({ clan, count }) {
	const art = bannerArt(clan);
	const n = Math.min(14, 4 + count * 2);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cq-bannerrain",
		"aria-hidden": "true",
		children: Array.from({ length: n }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			style: {
				"--x": `${(i * 53 + 7) % 96}%`,
				"--d": `${i * .23 % 1.6}s`,
				"--r": `${i * 47 % 60 - 30}deg`
			},
			children: art ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: art,
				alt: ""
			}) : "🚩"
		}, i))
	});
}
//#endregion
//#region src/games/clans/playback.ts
/**
* A played round, one action at a time, so the fight screen can show it happen (docs/CLANS-FIGHT-FEEL.md, stage 1).
* Display only: it reads the round's log the engine already wrote and never touches the rules or the dice.
*/
/** A hit this big a share of the target's full HP is a BIG HIT (James, 27 Oct 2026). */
var BIG_HIT = .3;
/** A clan member under this share of their HP is a close call. */
var CLOSE_CALL = .2;
/** The light a spell makes when it lands. */
function spellBurst(spell) {
	const sp = Object.values(SPELLS).find((s) => s.name === spell);
	if (!sp) return "magic";
	if (sp.kind === "heal") return "heal";
	if (/fire|dragon/i.test(spell)) return "fire";
	if (/lightning|thunder/i.test(spell)) return "lightning";
	if (sp.kind === "damage" && !sp.all) return "impact";
	return "magic";
}
/**
* The round's events in the order they happened on screen. The engine logs a knock-out just before the hit or spell
* that caused it, so each knock-out moves to just after that hit.
*/
function inOrder(events) {
	const out = [...events];
	for (let i = 0; i < out.length - 1; i++) {
		const [down, cause] = [out[i], out[i + 1]];
		if (down.type === "down" && (cause.type === "hit" || cause.type === "cast") && cause.target === down.who) {
			out[i] = cause;
			out[i + 1] = down;
			i++;
		}
	}
	return out;
}
/** About a third of a second an action, and a whole round never more than about 4 seconds. */
var stepMs = (steps) => Math.min(350, Math.floor(4e3 / Math.max(1, steps)));
var HEALS = new Set(Object.values(SPELLS).filter((s) => s.kind === "heal").map((s) => s.name));
var DAMAGES = new Set(Object.values(SPELLS).filter((s) => s.kind === "damage").map((s) => s.name));
/**
* The steps of the round `after` just played from `before` (the same fight a round earlier). `from` is where the
* round's events start in `after.log`. The last step's HP always matches `after`.
*/
function roundSteps(before, after, from, clanNames) {
	const who = /* @__PURE__ */ new Map();
	for (const f of after.enemies) who.set(f.name, `e${f.index}`);
	for (const f of after.clan) who.set(f.name, `c${f.index}`);
	const max = /* @__PURE__ */ new Map();
	const hp = {};
	for (const f of before.clan) hp[`c${f.index}`] = f.hp, max.set(`c${f.index}`, f.maxHp);
	for (const f of before.enemies) hp[`e${f.index}`] = f.hp, max.set(`e${f.index}`, f.maxHp);
	const change = (w, by) => {
		if (w) hp[w] = Math.max(0, Math.min(max.get(w) ?? 0, hp[w] + by));
	};
	const damage = (w, amount) => {
		change(w, -amount);
		const big = amount >= (max.get(w) ?? Infinity) * BIG_HIT;
		const close = w.startsWith("c") && hp[w] > 0 && hp[w] < (max.get(w) ?? 0) * CLOSE_CALL;
		return {
			who: w,
			float: {
				text: big ? `BIG HIT! -${amount}` : `-${amount}`,
				kind: big ? "big" : "damage"
			},
			big,
			burst: big ? "impact" : void 0,
			close
		};
	};
	const steps = [];
	for (const e of inOrder(after.log.slice(from))) {
		if (e.type === "round") continue;
		const step = {
			line: describe(e, clanNames),
			targets: [],
			hp
		};
		if (e.type === "hit") {
			step.actor = who.get(e.who);
			step.targets.push(damage(who.get(e.target), e.damage));
		} else if (e.type === "miss") {
			step.actor = who.get(e.who);
			step.targets.push({
				who: who.get(e.target),
				float: {
					text: "miss!",
					kind: "miss"
				},
				dodge: true
			});
		} else if (e.type === "cast") {
			step.actor = who.get(e.who);
			const t = who.get(e.target);
			if (HEALS.has(e.spell)) {
				change(t, e.amount);
				step.targets.push({
					who: t,
					float: {
						text: `+${e.amount}`,
						kind: "heal"
					},
					burst: "heal"
				});
			} else if (DAMAGES.has(e.spell)) step.targets.push({
				...damage(t, e.amount),
				burst: spellBurst(e.spell)
			});
			else step.targets.push({
				who: t,
				burst: spellBurst(e.spell)
			});
			const last = steps[steps.length - 1];
			if (last && last.actor === step.actor && last.line.startsWith(`${e.who}'s ${e.spell} `) && DAMAGES.has(e.spell)) {
				last.line += ` ${step.line}`;
				last.targets.push(...step.targets);
				last.hp = { ...hp };
				continue;
			}
		} else if (e.type === "resist") {
			step.actor = who.get(e.who);
			step.targets.push({
				who: who.get(e.target),
				float: {
					text: "shrugs it off",
					kind: "miss"
				},
				dodge: true
			});
		} else if (e.type === "cry" && e.kind === "heal") for (const f of before.clan) {
			if (hp[`c${f.index}`] <= 0) continue;
			const add = Math.min(Math.ceil(f.maxHp * CONFIG.battleCryHeal), f.maxHp - hp[`c${f.index}`]);
			change(`c${f.index}`, add);
			step.targets.push({
				who: `c${f.index}`,
				float: {
					text: `+${add}`,
					kind: "heal"
				},
				burst: "heal"
			});
		}
		else if (e.type === "cry") {
			for (const f of before.clan) if (hp[`c${f.index}`] > 0) step.targets.push({ who: `c${f.index}` });
		} else if (e.type === "guard" || e.type === "tied") step.actor = who.get(e.who);
		else if (e.type === "down") {
			const last = steps[steps.length - 1];
			const t = who.get(e.who);
			const hit = last?.targets.find((x) => x.who === t);
			if (hit) {
				hit.down = true;
				last.line += ` ${step.line}`;
				continue;
			}
			step.targets.push({
				who: t,
				down: true
			});
		}
		step.hp = { ...hp };
		steps.push(step);
	}
	return steps;
}
/** One line on what the round did: "Round 2: you did 34 damage and took 9. Goblin A is beaten!" */
function roundSummary(after, from, clanNames) {
	let dealt = 0;
	let taken = 0;
	let healed = 0;
	const beaten = [];
	const resting = [];
	for (const e of after.log.slice(from)) if (e.type === "hit" || e.type === "cast" && DAMAGES.has(e.spell)) {
		const amount = e.type === "hit" ? e.damage : e.amount;
		if (clanNames.has(e.who)) dealt += amount;
		else if (clanNames.has(e.target)) taken += amount;
	} else if (e.type === "cast" && HEALS.has(e.spell) && clanNames.has(e.target)) healed += e.amount;
	else if (e.type === "down") (clanNames.has(e.who) ? resting : beaten).push(e.who);
	const list = (names) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
	const parts = [`Round ${after.round}: you did ${dealt} damage and took ${taken}.`];
	if (healed) parts.push(`You healed ${healed}.`);
	if (beaten.length) parts.push(`${list(beaten)} ${beaten.length > 1 ? "are" : "is"} beaten!`);
	if (resting.length) parts.push(`${list(resting)} ${resting.length > 1 ? "are" : "is"} resting.`);
	return {
		dealt,
		taken,
		healed,
		beaten,
		resting,
		text: parts.join(" ")
	};
}
function bestHit(fight, clanNames) {
	let best = null;
	for (const e of fight.log) {
		if (e.type !== "hit" && !(e.type === "cast" && DAMAGES.has(e.spell))) continue;
		const amount = e.type === "hit" ? e.damage : e.amount;
		if (!clanNames.has(e.who) || best && amount <= best.amount) continue;
		best = {
			amount,
			text: e.type === "hit" ? `${e.who} hit ${e.target} for ${amount}` : `${e.who}'s ${e.spell} hit ${e.target} for ${amount}`
		};
	}
	return best;
}
//#endregion
//#region src/games/clans/monsters.ts
var MONSTERS_BY_NAME = Object.fromEntries(MONSTERS.map((m) => [m.name, m]));
//#endregion
//#region src/games/clans/Fight.tsx
/**
* A mine fight. Pure display on top of shared/clans: the engine plays each round, this shows who
* is up, takes the orders and the Battle Cry answer, and writes the log in plain gentle words.
* Each round starts with a suggested plan (one order per member, the bot's choice). Enter fights with it; 1-9 changes
* one member's order first. Changing an order: A attack, S spell, G guard, R run, P healing potion (monster fights), 1-9 to pick, Esc back to the plan.
* The round then plays out one action at a time (Enter or a tap skips), and a one-line summary waits for Enter.
*
* In a ladder fight (the server gave it questions) the Battle Cry is the child's own maths, shown in the hub's question
* box and marked by the server (`onCheck`); the marks it gives back decide each round's bonus, just as on the server.
*/
/** How many actions a floating number stays for (it floats away in about 0.9 seconds). */
var FLOAT_STEPS = 3;
var BATTLE_CRY_NOTE = "A right answer powers up the whole clan. No timer, nothing lost.";
/** A mine fight's one question: its power-up lasts every round after. */
var BATTLE_CRY_NOTE_LASTS = "A right answer powers up the whole clan for the rest of the fight. No timer, nothing lost.";
var shown$1 = (q) => ({
	id: q.slot,
	parts: q.parts,
	spoken: q.spoken,
	prompt: q.prompt,
	choices: q.choices,
	choiceLabels: q.choiceLabels,
	maxLength: q.maxLength,
	input: q.input,
	figure: q.figure
});
/**
* With a server, `open` is the fight the server started (it picked the monsters): this plays it from where the server
* has it (a refresh shows the same fight, round for round), and `onRound` hands each round played back to be sent.
* Without one (the test page) the fight starts here and nothing is sent.
* `onCheck` marks a ladder fight's Battle Cry answer on the server (it rejects if the server can't be reached).
*/
function Fight({ session, boss = false, open, onRound, onCheck, onFinish }) {
	const members = session.clan.members;
	const clanNames = (0, import_react.useRef)(new Set(members.map((m) => m.name))).current;
	const settings = open?.settings ?? session.settings;
	const ladder = open?.questions && onCheck ? open.questions : null;
	const marks = (0, import_react.useRef)([...open?.marks ?? []]);
	const maths = () => ({
		settings,
		questions: open?.questions,
		marks: marks.current
	});
	const [boot] = (0, import_react.useState)(() => {
		if (!open) return {
			fight: labelDuplicates(fightOf(members, {
				depth: session.depth,
				seed: nextSeed(session),
				boss
			})),
			lines: ["A fight begins!"]
		};
		const start = labelDuplicates(fightOf(members, open));
		const lines = ["A fight begins!"];
		let fight = start;
		for (const r of open.rounds) {
			const next = structuredClone(fight);
			const before = next.log.length;
			playCryRound(next, {
				settings: open.settings,
				questions: open.questions,
				marks: open.marks
			}, r.orders, r.cry);
			lines.push(`Round ${next.round}`, ...roundSteps(fight, next, before, clanNames).map((st) => st.line));
			fight = next;
		}
		return {
			fight,
			lines
		};
	});
	const [fight, setFight] = (0, import_react.useState)(boot.fight);
	const [phase, setPhase] = (0, import_react.useState)("orders");
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [ladderQuestion, setLadderQuestion] = (0, import_react.useState)(null);
	const [given, setGiven] = (0, import_react.useState)(null);
	const [pendingAnswer, setPendingAnswerState] = (0, import_react.useState)(null);
	const pendingAnswerRef = (0, import_react.useRef)(null);
	const setPendingAnswer = (answer) => {
		pendingAnswerRef.current = answer;
		setPendingAnswerState(answer);
	};
	const [plan, setPlan] = (0, import_react.useState)([]);
	const [seq, setSeq] = (0, import_react.useState)([]);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [mode, setMode] = (0, import_react.useState)("action");
	const [spell, setSpell] = (0, import_react.useState)(null);
	const [potion, setPotion] = (0, import_react.useState)(false);
	const [log, setLog] = (0, import_react.useState)(boot.lines);
	const [intro, setIntro] = (0, import_react.useState)(() => (!!boot.fight.monster || !!boot.fight.raid) && boot.fight.round === 0);
	const [replay, setReplay] = (0, import_react.useState)(null);
	const panel = (0, import_react.useRef)(null);
	const startRound = (f) => {
		if (f.result) return setPhase("over");
		const asks = cryAsked(f, f.round + 1);
		const lq = ladder && asks ? ladder[f.round] ?? null : null;
		const q = ladder || !asks ? null : nextCryQuestion(f, settings);
		setSeq(choosingOrder(f));
		setPlan(suggestedPlan(f));
		setEditing(null);
		setMode("action");
		setGiven(null);
		setQuestion(q);
		setLadderQuestion(lq);
		const marked = lq ? marks.current[f.round] : null;
		if (marked) {
			setPendingAnswer(marked.answer);
			if (marked.correct) return setPhase("reward");
			setGiven({
				answer: marked.answer,
				reward: "damage"
			});
			return setPhase("orders");
		}
		setPhase(q || lq ? "ask" : "orders");
	};
	(0, import_react.useEffect)(() => {
		startRound(fight);
	}, []);
	(0, import_react.useEffect)(() => {
		if (phase === "orders" || phase === "reward" || phase === "replay" || phase === "summary") panel.current?.focus();
	}, [
		phase,
		editing,
		mode
	]);
	const submitCry = (answer) => {
		if (!question) return;
		const right = markCry(question, {
			answer,
			reward: "damage"
		}).correct;
		setPendingAnswer(answer);
		if (right) setPhase("reward");
		else {
			setGiven({
				answer,
				reward: "damage"
			});
			setPhase("working");
		}
	};
	const noThanks = () => {
		setGiven(null);
		setPhase("working");
	};
	const checkLadder = async (answer, ms) => {
		const round = fight.round + 1;
		const checked = await onCheck(round, answer, ms);
		marks.current[round - 1] = {
			answer: checked.given,
			correct: checked.correct
		};
		setPendingAnswer(checked.given);
		const q = ladderQuestion;
		const label = q?.choices && q.choiceLabels ? q.choiceLabels[q.choices.indexOf(checked.answer)] ?? String(checked.answer) : String(checked.answer);
		return {
			correct: checked.correct,
			fact: `The answer was ${label}.`,
			boxBefore: 0,
			boxAfter: 0,
			answer: checked.answer
		};
	};
	const ladderDone = (result) => {
		if (result.correct) return setPhase("reward");
		setGiven({
			answer: pendingAnswerRef.current,
			reward: "damage"
		});
		setPhase("orders");
	};
	const ladderNoThanks = () => {
		setGiven(null);
		setPhase("orders");
	};
	const chooseReward = (reward) => {
		setGiven({
			answer: pendingAnswer,
			reward
		});
		setPhase("orders");
	};
	const who = editing !== null ? fight.clan[editing] : void 0;
	const alive = fight.enemies.filter(isAlive);
	function play(all) {
		const next = structuredClone(fight);
		const before = next.log.length;
		playCryRound(next, maths(), all, given);
		onRound?.(next.round, {
			orders: all,
			cry: given
		});
		setLog((l) => [...l, `Round ${next.round}`]);
		const cry = next.log.slice(before).find((e) => e.type === "cry");
		setReplay({
			steps: roundSteps(fight, next, before, clanNames),
			at: 0,
			after: next,
			summary: roundSummary(next, before, clanNames).text,
			cry: cry?.type === "cry" ? cry.kind : null
		});
		setPhase("replay");
	}
	function endReplay(r) {
		setLog((l) => [...l, ...r.steps.slice(r.at).map((st) => st.line)]);
		setReplay({
			...r,
			at: r.steps.length
		});
		setFight(r.after);
		setPhase(r.after.result ? "over" : "summary");
		if (r.after.result === "won") setFlourish(true);
	}
	const [flourish, setFlourish] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!flourish) return;
		const timer = setTimeout(() => setFlourish(false), 1800);
		return () => clearTimeout(timer);
	}, [flourish]);
	(0, import_react.useEffect)(() => {
		if (phase !== "replay" || !replay) return;
		if (replay.at >= replay.steps.length) return endReplay(replay);
		const timer = setTimeout(() => {
			setLog((l) => [...l, replay.steps[replay.at].line]);
			setReplay({
				...replay,
				at: replay.at + 1
			});
		}, replay.at === 0 ? 150 : stepMs(replay.steps.length));
		return () => clearTimeout(timer);
	}, [phase, replay]);
	const skip = () => {
		if (phase === "replay" && replay) endReplay(replay);
	};
	const nextRound = () => {
		setReplay(null);
		startRound(fight);
	};
	function backToPlan() {
		setEditing(null);
		setMode("action");
		setSpell(null);
		setPotion(false);
	}
	function choose(order) {
		if (editing === null) return;
		const all = [...plan];
		all[editing] = order;
		setPlan(all);
		backToPlan();
	}
	const pickAttack = () => alive.length === 1 ? choose({
		action: "attack",
		target: alive[0].index
	}) : setMode("target");
	const goTarget = (index) => {
		if (potion) choose({
			action: "potion",
			target: index
		});
		else if (spell !== null) choose({
			action: "spell",
			spell,
			target: index
		});
		else choose({
			action: "attack",
			target: index
		});
	};
	const spells = who ? castable(who) : [];
	const knowsSpells = !!who && who.spells.some((id) => SPELLS[id] && !SPELLS[id].notYet);
	const spellNote = spells.length ? ACTION_HELP.spell : knowsSpells ? "Not enough SP right now." : "Knows no spells.";
	const help = (text) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
		className: "cq-btn__help",
		children: text
	});
	const potionsLeft = (fight.monster?.potions ?? 0) - plan.filter((o, i) => o?.action === "potion" && i !== editing).length;
	const canPotion = !!fight.monster && potionsLeft > 0 && fight.clan.some(isAlive);
	const targets = potion || spell !== null && SPELLS[spell].friendly ? fight.clan.filter(isAlive) : alive;
	const toTarget = (forPotion) => {
		setPotion(forPotion);
		setMode("target");
	};
	function keys(event) {
		if ((phase === "replay" || phase === "summary") && (event.key === "Enter" || event.key === " ") && !(event.target instanceof HTMLButtonElement)) {
			if (phase === "replay") skip();
			else nextRound();
			return event.preventDefault();
		}
		if (phase === "reward") {
			if (event.key === "d" || event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) chooseReward("damage");
			else if (event.key === "h") chooseReward("heal");
			else return;
			return event.preventDefault();
		}
		if (phase !== "orders") return;
		const k = event.key.toLowerCase();
		if (!who) {
			const change = seq[Number(k) - 1];
			if (change !== void 0) setEditing(change);
			else if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) play(plan);
			else return;
		} else if (mode === "action") {
			if (k === "a") pickAttack();
			else if (k === "s" && spells.length) setMode("spell");
			else if (k === "p" && canPotion) toTarget(true);
			else if (k === "g") choose({ action: "guard" });
			else if (k === "r") choose({ action: "run" });
			else if (event.key === "Escape") backToPlan();
			else return;
		} else if (mode === "spell") {
			const s = spells[Number(k) - 1];
			if (s) {
				setSpell(s.id);
				setMode("target");
			} else if (event.key === "Escape") setMode("action");
			else return;
		} else if (mode === "target") {
			const t = targets[Number(k) - 1];
			if (t) goTarget(t.index);
			else if (event.key === "Escape") {
				setSpell(null);
				setPotion(false);
				setMode("action");
			} else return;
		}
		event.preventDefault();
	}
	const shownStep = phase === "replay" && replay && replay.at > 0 ? replay.steps[replay.at - 1] : void 0;
	const hpOf = (w, hp) => phase === "replay" ? shownStep?.hp[w] ?? hp : hp;
	const effect = (w) => {
		if (!replay || replay.at === 0) return {
			cls: "",
			float: null,
			burst: null
		};
		const hit = shownStep?.targets.find((t) => t.who === w);
		const struck = hit ? hit.dodge ? "is-dodge" : hit.big ? "is-hit is-big-hit" : "is-hit" : "";
		let cls = shownStep ? `${shownStep.actor === w ? "is-acting" : ""} ${struck} ${hit?.down ? "is-toppling" : ""}` : "";
		const from = Math.max(0, replay.at - FLOAT_STEPS);
		const recent = replay.steps.slice(from, replay.at).map((st, n) => ({
			st,
			key: from + n,
			t: st.targets.find((t) => t.who === w)
		}));
		if (recent.some((r) => r.t?.close)) cls += " is-close";
		const fiery = (st) => replay.cry === "damage" && st.actor?.startsWith("c");
		const float = recent.flatMap(({ st, key, t }) => t?.float ? [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `cq-float cq-float--${t.float.kind} ${fiery(st) && t.float.kind !== "miss" ? "is-fiery" : ""}`,
			children: t.float.text
		}, key)] : []);
		const burst = recent.flatMap(({ key, t }) => t?.burst ? [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Burst, { id: t.burst }, key)] : []);
		return {
			cls,
			float: float.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cq-floats",
				"aria-hidden": "true",
				children: float
			}) : null,
			burst: burst.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cq-bursts",
				"aria-hidden": "true",
				children: burst
			}) : null
		};
	};
	const bump = shownStep?.targets.some((t) => t.big);
	const bigEntry = fight.monster && replay ? replay.after.log.find((e, i) => e.type === "big" && i >= fight.log.length) : void 0;
	const bigLanding = !!bigEntry && !!shownStep && shownStep.line === describe(bigEntry, clanNames);
	const upNext = phase === "orders" && who ? who.index : -1;
	const planning = phase === "orders" && !who;
	const zone = MONSTERS_BY_NAME[fight.enemies[0]?.name.replace(/ [A-D]$/, "") ?? ""]?.zone ?? "Meadow";
	const zoneArt = sceneArt(zoneScene(zone)).small;
	const stageArt = fight.monster ? void 0 : fight.raid ? sceneArt("raid-arena").wide ?? sceneArt("raid").wide : mineArt(fight.depth).wide ?? sceneArt(zoneScene(zone)).wide ?? zoneArt;
	const stageColumns = `minmax(0, ${Math.max(1.5, fight.enemies.length)}fr) minmax(0, ${Math.max(1.5, fight.clan.length)}fr)`;
	const lasts = cryLastsTheFight(fight, fight.round + 1);
	const roundNow = Math.min(fight.round + (fight.result || phase === "summary" ? 0 : 1), maxRoundsOf(fight));
	const onStage = !fight.monster && (phase === "orders" || phase === "replay" || phase === "summary" || phase === "reward");
	const popUp = phase === "ask" || phase === "working";
	const look = fight.monster ? MONSTER_LOOKS[fight.monster.kind] : null;
	const finished = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (phase !== "over" || flourish || finished.current) return;
		const best = bestHit(fight, clanNames);
		const today = `${session.clan.name}|${session.day}`;
		const before = readBest(today);
		const isNew = !!best && (!before || best.amount > before.amount);
		const timer = setTimeout(() => {
			finished.current = true;
			if (isNew) try {
				localStorage.setItem(BEST_KEY, JSON.stringify({
					...best,
					today
				}));
			} catch {}
			onFinish(fight, best ? {
				best,
				isNew,
				before
			} : void 0);
		}, fight.result === "won" ? 0 : 1200);
		return () => clearTimeout(timer);
	}, [phase, flourish]);
	const warned = !!look && phase !== "replay" && !fight.result && fight.log[fight.log.length - 1]?.type === "warn";
	const bossFoe = fight.monster ? fight.enemies[0] : void 0;
	const bossHp = bossFoe ? hpOf("e0", bossFoe.hp) : 0;
	const bossStart = open?.monster ? monsterHp(open.monster.setup).hp : bossFoe?.maxHp ?? 0;
	const bossFx = bossFoe ? effect("e0") : null;
	const bossState = bossFoe ? `${bossFx?.cls ?? ""} ${bossHp <= 0 ? "is-beaten" : ""} ${warned ? "is-warned" : ""} ${bigLanding ? "is-smashing" : ""} ${bossFoe.maxHp > 0 && bossHp / bossFoe.maxHp < .3 ? "is-hurt" : ""}` : "";
	const backdrop = fight.monster ? arenaBackdrop(fight.monster.kind) : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `cq-fight ${fight.monster ? `cq-fight--boss cq-fight--${fight.monster.kind}` : ""} `.trim(),
		"aria-label": "The fight",
		children: [
			intro && fight.monster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossIntro, {
				kind: fight.monster.kind,
				clan: session.clan.name,
				onDone: () => setIntro(false)
			}),
			intro && fight.raid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RaidIntro, {
				mine: session.clan.name,
				theirs: open?.raid?.name ?? "",
				onDone: () => setIntro(false)
			}),
			bossFoe && fight.monster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossBar, {
				kind: fight.monster.kind,
				hp: bossHp,
				maxHp: bossFoe.maxHp,
				startHp: bossStart,
				rage: warned
			}),
			look && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-fight__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "The monster attacks!" }),
					" · Round ",
					roundNow,
					" of ",
					maxRoundsOf(fight)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `cq-fightwrap ${onStage ? "is-on-stage" : ""} ${popUp ? "is-pop" : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `cq-arena ${bump || bigLanding ? "is-bump" : ""} ${fight.monster ? "cq-arena--boss" : "cq-arena--stage"} ${bigLanding ? "is-quake" : ""}`,
						onClick: skip,
						style: backdrop ? { "--cq-arena-back": `url(${backdrop})` } : {
							"--cq-stage": stageArt ? `url(${stageArt})` : void 0,
							gridTemplateColumns: stageColumns
						},
						children: [
							!look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "cq-stage__round",
								children: fight.raid ? `Raid on the ${open?.raid?.name ?? ""} clan · Round ${roundNow} of ${maxRoundsOf(fight)}` : `Depth ${fight.depth} · Round ${roundNow}`
							}),
							!look && shownStep && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "cq-stage__caption",
								"aria-hidden": "true",
								children: shownStep.line
							}, replay?.at),
							flourish && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Victory, {}),
							fight.monster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossWeather, { kind: fight.monster.kind }),
							fight.raid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Embers, {}),
							fight.monster && bigLanding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BigMove, { kind: fight.monster.kind }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: `cq-side cq-side--enemies ${fight.raid ? "cq-side--raiders" : ""}`,
								"aria-label": fight.raid ? "Their heroes" : "Enemies",
								"data-zone": zone,
								style: zoneArt ? { "--cq-zone": `url(${zoneArt})` } : void 0,
								children: fight.enemies.map((e) => {
									const hp = hpOf(`e${e.index}`, e.hp);
									const fx = effect(`e${e.index}`);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: `${hp > 0 ? "" : "is-down"} ${fx.cls}`,
										children: [
											fx.burst,
											fx.float,
											look ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossFigure, {
												kind: fight.monster.kind,
												state: bossState
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "cq-name sr-only",
												children: look.name
											})] }) : fight.raid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
												race: fight.raid.defenders[e.index]?.race ?? "",
												cls: fight.raid.defenders[e.index]?.cls ?? "",
												look: fight.raid.defenders[e.index]?.look,
												scale: 8
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "cq-name",
												children: e.name
											})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterSprite, {
												name: e.name.replace(/ [A-D]$/, ""),
												zone: MONSTERS_BY_NAME[e.name.replace(/ [A-D]$/, "")]?.zone ?? "Meadow",
												scale: 3
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "cq-name",
												style: { color: zoneColour(MONSTERS_BY_NAME[e.name.replace(/ [A-D]$/, "")]?.zone ?? "Meadow") },
												children: e.name
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
												label: "HP",
												value: hp,
												max: e.maxHp,
												kind: "hp",
												ghost: true
											}),
											hp <= 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "cq-stamp",
												children: "Beaten!"
											})
										]
									}, e.index);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: `cq-side cq-side--clan ${phase === "replay" && replay?.cry ? `is-cry is-cry--${replay.cry}` : ""}`,
								"aria-label": "Your clan",
								children: fight.clan.map((f, i) => {
									const hp = hpOf(`c${f.index}`, f.hp);
									const fx = effect(`c${f.index}`);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: `${hp > 0 ? "" : "is-down"} ${upNext === f.index ? "is-up" : ""} ${fx.cls}`,
										"aria-current": upNext === f.index ? "true" : void 0,
										children: [
											fx.burst,
											fx.float,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
												race: members[i].race,
												cls: members[i].cls,
												look: lookOf(members[i]),
												scale: 8
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "cq-name",
												children: f.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
												label: "HP",
												value: hp,
												max: f.maxHp,
												kind: "hp",
												ghost: true
											}),
											f.maxSp > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
												label: "SP",
												value: f.sp,
												max: f.maxSp,
												kind: "sp"
											}),
											upNext === f.index && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "cq-tag cq-tag--up",
												children: "Up next"
											}),
											hp <= 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "cq-tag",
												children: "resting"
											})
										]
									}, f.index);
								})
							})
						]
					}),
					warned && fight.log[fight.log.length - 1].type === "warn" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-warning",
						role: "status",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: describe(fight.log[fight.log.length - 1], clanNames) }), " The big move comes next round. Guard to take half the damage!"]
					}),
					look && fight.monster && fight.monster.potions > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-soft",
						children: ["Healing potions: ", fight.monster.potions]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cq-lower",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "cq-panel",
							ref: panel,
							tabIndex: -1,
							onKeyDown: keys,
							role: "group",
							"aria-label": phase === "ask" ? "Battle Cry question" : phase === "reward" ? "Battle Cry reward" : phase === "working" ? "How the answer works" : phase === "orders" && who ? `Orders for ${who.name}` : planning ? "The plan for this round" : phase === "replay" ? `Round ${replay?.after.round ?? ""}` : phase === "summary" ? "What happened" : "The fight is over",
							children: [
								phase === "replay" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "cq-choice cq-choice--bar",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
										"Round ",
										replay?.after.round,
										"…"
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "cq-btn",
										onClick: skip,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }),
											" Skip",
											help("Show the whole round now.")
										]
									})]
								}),
								phase === "summary" && replay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "cq-choice cq-choice--bar",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "cq-summary",
										role: "status",
										children: replay.summary
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "cq-btn cq-btn--hot",
										onClick: nextRound,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }), " Next round"]
									})]
								}),
								phase === "ask" && question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PracticalAsk, {
									question,
									title: "Battle Cry!",
									note: lasts ? BATTLE_CRY_NOTE_LASTS : BATTLE_CRY_NOTE,
									onSubmit: submitCry,
									onNoThanks: noThanks
								}),
								phase === "ask" && ladderQuestion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
									question: shown$1(ladderQuestion),
									title: "Battle Cry!",
									note: lasts ? BATTLE_CRY_NOTE_LASTS : BATTLE_CRY_NOTE,
									onSubmit: checkLadder,
									onDone: ladderDone,
									onClose: ladderNoThanks,
									closeLabel: "No thanks"
								}),
								phase === "reward" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "cq-choice cq-choice--bar",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Right! Spend your Battle Cry on…" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "cq-actions",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "cq-btn cq-btn--hot",
											autoFocus: true,
											onClick: () => chooseReward("damage"),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }),
												" More damage ",
												lasts ? "every round" : "this round"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "cq-btn cq-btn--hot",
											onClick: () => chooseReward("heal"),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "H" }),
												" A little healing for everyone",
												lasts ? ", every round" : ""
											]
										})]
									})]
								}),
								phase === "working" && question && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "cq-choice",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: given ? "Not quite. Here is how it works:" : "No problem. Here is how it works:" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Working, { question }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "cq-btn cq-btn--hot",
											autoFocus: true,
											onClick: () => setPhase("orders"),
											children: "Carry on"
										})
									]
								}),
								planning && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "cq-choice cq-choice--bar",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "sr-only",
										children: "The plan for this round"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "cq-actions",
										children: [seq.map((i, n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "cq-btn cq-plan",
											title: "Change this order",
											"aria-label": `Change ${fight.clan[i].name}: ${orderText(plan[i], fight)}`,
											onClick: () => setEditing(i),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: n + 1 }),
												" ",
												fight.clan[i].name,
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
													className: "cq-plan__order",
													children: orderText(plan[i], fight)
												})
											]
										}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "cq-btn cq-btn--hot cq-btn--go",
											title: ACTION_HELP.plan,
											onClick: () => play(plan),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }),
												" Fight!",
												help(ACTION_HELP.plan)
											]
										})]
									})]
								}),
								phase === "orders" && who && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "cq-choice cq-choice--bar",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
											who.name,
											": ",
											mode === "action" ? "what will they do?" : mode === "spell" ? "which spell?" : potion ? "give a healing potion to…" : spell !== null ? `cast ${SPELLS[spell].name} on…` : "attack…"
										] }),
										mode === "action" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "cq-actions",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "cq-btn",
													title: ACTION_HELP.attack,
													onClick: pickAttack,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "A" }),
														" Attack",
														help(ACTION_HELP.attack)
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "cq-btn",
													title: spellNote,
													disabled: !spells.length,
													onClick: () => setMode("spell"),
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "S" }),
														" Spell",
														help(spellNote)
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "cq-btn",
													title: ACTION_HELP.guard,
													onClick: () => choose({ action: "guard" }),
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "G" }),
														" Guard",
														help(ACTION_HELP.guard)
													]
												}),
												canPotion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "cq-btn",
													onClick: () => toTarget(true),
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "P" }),
														" Healing potion ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
															"(",
															potionsLeft,
															" left)"
														] }),
														help(ACTION_HELP.potion(Math.round(CONFIG.monster.potionHeal * 100)))
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "cq-btn",
													title: ACTION_HELP.run,
													onClick: () => choose({ action: "run" }),
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "R" }),
														" Run",
														help(ACTION_HELP.run)
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "cq-btn",
													title: ACTION_HELP.keep,
													onClick: backToPlan,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }),
														" Keep the plan",
														help(ACTION_HELP.keep)
													]
												})
											]
										}),
										mode === "spell" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "cq-actions",
											children: [spells.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "cq-btn",
												onClick: () => {
													setSpell(s.id);
													setMode("target");
												},
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: i + 1 }),
													" ",
													s.name,
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
														"(",
														s.sp,
														" SP)"
													] }),
													help(spellHelp(s, {
														level: who.level,
														wisdom: who.stats.wisdom
													}))
												]
											}, s.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "cq-btn",
												onClick: () => setMode("action"),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }), " Back"]
											})]
										}),
										mode === "target" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "cq-actions",
											children: [targets.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "cq-btn",
												onClick: () => goTarget(t.index),
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: i + 1 }),
													" ",
													t.name,
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
														"(",
														t.hp,
														" HP)"
													] })
												]
											}, t.index)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "cq-btn",
												onClick: () => {
													setSpell(null);
													setPotion(false);
													setMode("action");
												},
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }), " Back"]
											})]
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "sr-only",
							"aria-label": "Fight log",
							"aria-live": "polite",
							"aria-relevant": "additions",
							children: log.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, i))
						})]
					})
				]
			})
		]
	});
}
/** A spell's light or a big hit's gold burst over a fighter: the painting, or a CSS glow without one. */
function Burst({ id }) {
	const art = fxArt(id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `cq-burst cq-burst--${id} ${art ? "is-painted" : ""}`,
		style: art ? { backgroundImage: `url(${art})` } : void 0
	});
}
/** The win flourish: the gold crest and "Victory!" over the fighters for a moment. */
function Victory() {
	const art = fxArt("victory");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-victory",
		"aria-hidden": "true",
		children: [
			art && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: art,
				alt: ""
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Victory!" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cq-coins",
				children: Array.from({ length: 14 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { "--i": i } }, i))
			})
		]
	});
}
/**
* The clan's best hit today, kept on this device only (it's just for fun: nothing counts it). `today` is the clan and
* the game day, so a new day starts fresh.
*/
var BEST_KEY = "clans-best-hit";
function readBest(today) {
	try {
		const saved = JSON.parse(localStorage.getItem(BEST_KEY) ?? "null");
		return saved?.today === today ? saved : null;
	} catch {
		return null;
	}
}
//#endregion
//#region src/games/clans/places.ts
/**
* What happens in the Market, the Training Hall and the Church, as plain functions on the session.
* The rules (prices, costs, who can wake) live in shared/clans; these only apply them to a copy of the clan
* and say no (null) when something can't be done, so the screens stay display-only.
*/
var withClan = (s, change) => {
	const clan = structuredClone(s.clan);
	return change(clan) ? {
		...s,
		clan
	} : null;
};
/** Pay for an item and put it on the member (10% off with `discount`). Null if it can't be bought. */
var buyItem = (s, memberIndex, item, discount = false) => withClan(s, (clan) => buyItem$1(clan, memberIndex, item, discount).ok);
var STAT_LABEL = {
	agility: "Agility",
	dexterity: "Dexterity",
	strength: "Strength",
	wisdom: "Wisdom",
	armor: "Armour",
	charisma: "Charisma"
};
/** Everything a member can train, with its price at this Training Hall level and how many they could afford. */
function trainOptions(m, hall) {
	const stats = STATS.map((stat) => {
		const cost = trainCost(stat, hall);
		return {
			key: stat,
			label: STAT_LABEL[stat],
			gives: `+1 (now ${m.stats[stat]})`,
			cost,
			most: Math.max(0, Math.min(Math.floor(m.points / cost), CONFIG.statCap - m.stats[stat]))
		};
	});
	const hp = hpCost(hall);
	const sp = spCost(hall);
	return [
		...stats,
		{
			key: "hp",
			label: "Health",
			gives: `+${CONFIG.hpBuy.amount} HP (now ${m.maxHp})`,
			cost: hp,
			most: Math.floor(m.points / hp)
		},
		...m.maxSp > 0 || m.spells.length > 0 ? [{
			key: "sp",
			label: "Skill points",
			gives: `+${CONFIG.spBuy.amount} SP (now ${m.maxSp})`,
			cost: sp,
			most: Math.floor(m.points / sp)
		}] : []
	];
}
/** Buy `count` of something at the Training Hall (stops early if the points run out). Null if not even one could be bought. */
var train = (s, memberIndex, key, count) => withClan(s, (clan) => trainMember(clan, memberIndex, key, count).ok);
/** Wake one member at the Church (the first wake-up each day is free). Null if they're not out or the gold isn't there. */
var wakeMember = (s, memberIndex) => withClan(s, (clan) => wakeOne(clan, memberIndex).ok);
var knockedOut = knockedOutMembers;
/** "Change look": only the picture changes. Null if there is no such member. */
var changeLook = (s, memberIndex, look) => withClan(s, (clan) => setLook(clan, memberIndex, look).ok);
/** Wake everyone, dearest first. Null if the clan can't afford the lot (nobody is woken). */
var wakeAll = (s) => withClan(s, (clan) => wakeEveryone(clan).ok);
var giveGold = (s, amount) => ({
	...s,
	clan: {
		...s.clan,
		gold: s.clan.gold + amount
	}
});
var givePoints = (s, amount) => ({
	...s,
	clan: {
		...s.clan,
		members: s.clan.members.map((m) => ({
			...m,
			points: m.points + amount
		}))
	}
});
/** Knock out the last `n` members (never the first, so someone can still fight). */
var knockOutSome = (s, n) => ({
	...s,
	clan: {
		...s.clan,
		members: s.clan.members.map((m, i, all) => i >= all.length - n ? {
			...m,
			knockedOut: true,
			hp: 0
		} : m)
	}
});
/** Take a building up one level, paid from the purse. Null if it can't be done (see `canUpgradeBuilding` for why). */
var upgradeBuilding = (s, b) => withClan(s, (clan) => upgrade(clan, b).ok);
/** Can this building go up a level right now, and if not, why? Works on a copy, so the session is never changed. */
var canUpgradeBuilding = (s, b) => canUpgrade(structuredClone(s.clan), b);
var giveFollowers = (s, amount) => ({
	...s,
	clan: {
		...s.clan,
		followers: s.clan.followers + amount
	}
});
/** Take the Barracks to its top level and fill the room with troops, whatever it costs. */
function barracksAndFill(s) {
	const next = structuredClone(s);
	const e = empireOf(next.clan);
	e.levels.barracks = CONFIG.empire.buildings.barracks.max;
	for (const kind of TROOP_KINDS) e.troops[kind] = capacity(e, kind);
	return next;
}
/** Buy a mix of troops in one go, or none of them: the first thing that can't be done is the answer. */
function buyTroopMix(s, mix) {
	const clan = structuredClone(s.clan);
	const done = buyTroopMix$1(clan, mix);
	return done.ok ? {
		...s,
		clan
	} : { fail: done };
}
/** Can this mix be bought right now? Works on a copy. */
var canBuyMix = (s, mix) => {
	const r = buyTroopMix(s, mix);
	return "fail" in r ? r.fail : { ok: true };
};
/** The seed for the next raid or Friendly War. */
var raidSeed = (s) => raidSeed$1(s.baseSeed, s.raidNo ?? 0);
/** Why a real raid can't go out right now, or null if it can. */
function canRaid(s) {
	const probe = structuredClone(s.clan);
	const r = raidKingdom(probe, "bunny-hollow", "steady", 1);
	return r.ok ? null : r.say;
}
/** Send the army to a kingdom: a real raid (loses troops, wins loot) or a Friendly War (changes nothing). */
function sendArmy(s, kingdomId, push, friendly) {
	const clan = structuredClone(s.clan);
	const out = sendArmyTo(clan, kingdomId, push, friendly, raidSeed(s));
	if (!out.ok) return out;
	const won = out.result.outcome === "won";
	const next = {
		...s,
		clan: friendly ? s.clan : clan,
		raidNo: (s.raidNo ?? 0) + 1
	};
	return {
		session: earn(next, {
			wars: friendly && won ? 1 : 0,
			kingdomRaids: !friendly && won ? 1 : 0
		}),
		result: out.result,
		gold: out.gold,
		friendly
	};
}
/** A huge army, and the day's raid not yet used. */
function armyToWin(s) {
	const next = structuredClone(s);
	const e = empireOf(next.clan);
	e.troops = {
		footman: 2e3,
		axeman: 500,
		knight: 200
	};
	e.kingdomRaidsToday = 0;
	return next;
}
/** One lone footman, and the day's raid not yet used. */
function armyToLose(s) {
	const next = structuredClone(s);
	const e = empireOf(next.clan);
	e.troops = {
		footman: 1,
		axeman: 0,
		knight: 0
	};
	e.kingdomRaidsToday = 0;
	return next;
}
function freshRaid(s) {
	const next = structuredClone(s);
	const e = empireOf(next.clan);
	e.kingdomRaidsToday = 0;
	e.raidsToday = 0;
	e.raidedToday = [];
	return next;
}
/** The quest to show: the one picked for testing, or today's. Null if no quest suits the settings. */
var questToday = (s) => s.questPick ? questById(s.questPick) ?? null : todaysQuest(s.baseSeed, s.day, s.settings);
/** Has the clan already done a quest today? */
var questUsed = (s) => questDoneToday(s.clan, s.day);
/** Do the quest on a copy of the clan. `right` is how the puzzle went (null if the choice had none). */
function doQuest(s, q, choice, right) {
	const clan = structuredClone(s.clan);
	const done = finishQuest(clan, s.day, q, choice, right);
	return done.ok ? {
		session: {
			...s,
			clan
		},
		done
	} : done;
}
function freshQuest(s) {
	const next = structuredClone(s);
	delete next.clan.questDay;
	return next;
}
/** The New Zealand day the test page pretends it is (its days are counted up from here). */
var PRETEND_TODAY = 3e4;
var pretendToday = (s) => PRETEND_TODAY + s.day - 1;
var PRETEND = [
	{
		id: "pretend-foxes",
		name: "Swift Foxes",
		className: null,
		share: .75,
		banners: 4,
		looks: [
			["Elf", "Assassin"],
			["Halfling", "Healer"],
			["Elf", "Wizard"],
			["Imp", "Warrior"]
		]
	},
	{
		id: "pretend-owls",
		name: "Brave Owls",
		className: null,
		share: 1,
		banners: 7,
		looks: [
			["Dwarf", "Knight"],
			["Human", "Healer"],
			["Half-Elf", "Sorcerer"],
			["Human", "Pirate"]
		]
	},
	{
		id: "pretend-wolves",
		name: "Iron Wolves",
		className: null,
		share: 1.4,
		banners: 2,
		looks: [
			["Orc", "Barbarian"],
			["Minotaur", "Warrior"],
			["Muya", "Necromancer"],
			["Orc", "Samurai"]
		]
	},
	{
		id: "pretend-stars",
		name: "Lucky Stars",
		className: null,
		share: 1.05,
		banners: 0,
		looks: [
			["Human", "Martial Artist"],
			["Elf", "Healer"],
			["Halfling", "Assassin"],
			["Dwarf", "Wizard"]
		]
	},
	{
		id: "pretend-hawks",
		name: "Silver Hawks",
		className: "Room 7",
		share: .9,
		banners: 5,
		looks: [
			["Elf", "Ranger"],
			["Human", "Knight"],
			["Dwarf", "Healer"],
			["Imp", "Wizard"]
		]
	},
	{
		id: "pretend-bears",
		name: "Storm Bears",
		className: "Room 12",
		share: 1.2,
		banners: 1,
		looks: [
			["Minotaur", "Barbarian"],
			["Orc", "Warrior"],
			["Human", "Healer"],
			["Elf", "Sorcerer"]
		]
	}
];
var scaled = (n, share) => Math.max(1, Math.round(n * share));
/** A pretend classmate's heroes: copies of yours, scaled by `share`, shown as other races and classes. */
function pretendHeroes(s, p) {
	return s.clan.members.map((m, i) => {
		const [race, cls] = p.looks[i % p.looks.length];
		const stats = { ...m.stats };
		for (const k of STATS) stats[k] = scaled(m.stats[k], p.share);
		return {
			...structuredClone(m),
			race,
			cls,
			stats,
			maxHp: scaled(m.maxHp, p.share),
			hp: scaled(m.maxHp, p.share),
			level: scaled(m.level, p.share),
			knockedOut: false
		};
	});
}
/** A pretend classmate's village: yours, scaled by `share`. */
function pretendEmpire(s, share) {
	const e = empireOf(s.clan);
	const levels = { ...e.levels };
	for (const k of Object.keys(levels)) levels[k] = Math.round(levels[k] * share);
	return {
		...newEmpire(),
		levels,
		troops: {
			footman: Math.round(e.troops.footman * share),
			axeman: 0,
			knight: 0
		}
	};
}
/** Test page only: the pretend classmates as the raid list sees them. */
function pretendSketches(s) {
	const week = weekOf(pretendToday(s));
	return PRETEND.map((p) => {
		const e = pretendEmpire(s, p.share);
		return {
			id: p.id,
			name: p.name,
			heroLevels: pretendHeroes(s, p).reduce((t, m) => t + m.level, 0),
			levels: e.levels,
			troops: e.troops,
			banners: {
				week,
				count: p.banners
			},
			sameClass: !p.className,
			className: p.className
		};
	});
}
/** Test page only: one pretend classmate, loaded to be raided. */
function pretendTarget(s, id) {
	const p = PRETEND.find((x) => x.id === id);
	return p ? {
		id: p.id,
		name: p.name,
		gold: 0,
		members: pretendHeroes(s, p),
		empire: pretendEmpire(s, p.share)
	} : null;
}
/** Test page only: the raid screen's list and Banners board. */
function pretendRaidList(s) {
	const e = empireOf(s.clan);
	const mates = pretendSketches(s);
	return {
		targets: rivalList(s.clan, e.raidedToday, mates),
		board: bannerBoard(s.clan, weekOf(pretendToday(s)), mates),
		left: raidsLeft(e)
	};
}
/** Test page only: start a raid (no siege question in Practice). The same siege and fight the server would make. */
function pretendRaidStart(s, id) {
	const target = pretendTarget(s, id);
	if (!target) return {
		ok: false,
		why: "target",
		say: "That clan can't be raided right now."
	};
	const clan = structuredClone(s.clan);
	const e = empireOf(clan);
	if (raidsLeft(e) <= 0) return {
		ok: false,
		why: "limit",
		say: `That's all ${CONFIG.classRaids.perDay} raids for today. Come back tomorrow!`
	};
	if (e.raidedToday.includes(id)) return {
		ok: false,
		why: "same",
		say: "You already raided that clan today. Pick another one!"
	};
	const seed = raidSeed$1(s.baseSeed, s.raidNo ?? 0);
	const siege = raidSiege(e, targetEmpire(target), null, seed);
	const sketch = pretendSketches(s).find((x) => x.id === id);
	const setup = {
		target: id,
		name: target.name,
		light: lightOf(Math.max(1, clanPower(clan)), sketchPower(sketch)),
		defenders: target.members.map(defenderCopy),
		breach: siege.breach,
		tower: siege.tower,
		right: null
	};
	e.raidsToday++;
	e.raidedToday.push(id);
	const open = {
		depth: 0,
		boss: false,
		seed,
		no: s.fightNo + 1,
		settings: s.settings,
		rounds: [],
		raid: setup
	};
	return {
		ok: true,
		session: {
			...s,
			clan,
			raidNo: (s.raidNo ?? 0) + 1,
			fightNo: s.fightNo + 1
		},
		open,
		breach: siege.breach,
		tower: siege.tower
	};
}
/** Test page only: a raid is over. The same pay the server gives; the pretend classmate gets nothing (it isn't real). */
function pretendRaidFinish(s, setup, fight) {
	const clan = structuredClone(s.clan);
	const e = empireOf(clan);
	const won = fight.result === "won";
	const pay = raidReward(fight.result, setup.light, e);
	clan.gold += pay.gold;
	e.banners = addBanners(e.banners, weekOf(pretendToday(s)), pay.banners);
	return {
		session: earn({
			...s,
			clan,
			news: [`${raidNews(clan.name, setup.name, won)} (pretend)`, ...s.news ?? []]
		}, { classRaids: won ? 1 : 0 }),
		outcome: {
			name: setup.name,
			light: setup.light,
			won,
			gold: pay.gold,
			banners: pay.banners
		}
	};
}
/**
* A new season: pick a member's race and class again, before they have played. The same sum the server does (same dice), so the answer
* agrees. Null if the member has started this season, or the race or class is not a real one.
*/
function repickMember(s, memberIndex, race, cls) {
	const m = s.clan.members[memberIndex];
	if (!m || m.level !== 1 || m.xp !== 0 || !raceByName(race) || !classByName(cls)) return null;
	const clan = structuredClone(s.clan);
	const fresh = rollMember({ rng: Math.imul(slotSeed(s.baseSeed, memberIndex) | 0, 2654435761) + (clan.season ?? 0) * 7919 }, m.name, race, cls, memberIndex === 0);
	clan.members[memberIndex] = {
		...fresh,
		...m.look ? { look: m.look } : {}
	};
	return {
		...s,
		clan
	};
}
/** A new name for one member on the re-pick screen, or why it can't be used. */
function renameMember(s, memberIndex, name, typedNames) {
	const named = renameCheck(s.clan, memberIndex, name, typedNames);
	if (!named.ok) return named;
	const clan = structuredClone(s.clan);
	clan.members[memberIndex] = {
		...clan.members[memberIndex],
		name: named.name
	};
	return {
		ok: true,
		session: {
			...s,
			clan
		},
		name: named.name
	};
}
/** A new clan name on the re-pick screen (the banner goes with the second word). Null if it isn't a name from the lists. */
function renameClan(s, name) {
	if (!isClanName(name) || name === s.clan.name) return null;
	return {
		...s,
		clan: {
			...structuredClone(s.clan),
			name
		}
	};
}
/** "Keep going" on the re-pick screen. */
function repickDone(s) {
	const { repick: _repick, ...clan } = structuredClone(s.clan);
	return {
		...s,
		clan
	};
}
/** Test page only: a full set of monster supplies, so the potions and the net can be seen in a practice fight. */
function giveSupplies(s) {
	const clan = structuredClone(s.clan);
	clan.monster = {
		...monsterSave(clan, s.season ?? 1),
		supplies: {
			arrows: CONFIG.monster.supplies.arrows.max,
			potions: CONFIG.monster.supplies.potions.max,
			net: CONFIG.monster.supplies.net.max
		}
	};
	return {
		...s,
		clan
	};
}
/** Buy monster supplies at the Market (paid from the purse, never more than the most a clan may hold). Null if it can't be done. */
var buySupplies = (s, season, kind, count) => withClan(s, (clan) => buySupply(clan, season, kind, count).ok);
//#endregion
//#region src/games/clans/Church.tsx
/** The Church: wake knocked-out members. The first wake-up each day is free; the rest cost (level + 1) x 10. */
function Church({ session, onChange, onBack }) {
	const { clan } = session;
	const [phase, setPhase] = (0, import_react.useState)({ t: "idle" });
	const out = knockedOut(clan);
	const idle = () => setPhase({ t: "idle" });
	const freeLeft = Math.max(0, freeWakes(clan) - (clan.wakesToday ?? 0));
	const wakeOne = (index) => {
		const m = clan.members[index];
		const cost = wakeCost(clan, m);
		const next = wakeMember(session, index);
		if (!next) return;
		onChange(next, {
			type: "wake",
			member: index
		});
		setPhase({
			t: "done",
			text: `${m.name} is awake again. ${cost === 0 ? "That one was free." : `That cost ${cost} gold.`}`
		});
	};
	const doAll = () => {
		const cost = wakeAllCost(clan);
		const next = wakeAll(session);
		if (!next) return;
		onChange(next, { type: "wakeAll" });
		setPhase({
			t: "done",
			text: `Everyone is awake again. ${cost === 0 ? "That was free." : `That cost ${cost} gold.`}`
		});
	};
	const allCost = wakeAllCost(clan);
	let body;
	if (phase.t === "done") body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-panel",
		role: "status",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "cq-note",
			children: [
				phase.text,
				" ",
				clan.gold,
				" gold left."
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			"data-key": "enter",
			type: "button",
			className: "cq-btn cq-btn--hot",
			autoFocus: true,
			onClick: idle,
			children: "Carry on"
		})]
	});
	else if (out.length === 0) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Everyone is awake and well. Nobody needs the Church today." });
	else body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: freeLeft > 0 ? `${freeLeft === 1 ? "The first wake-up today is free" : `The first ${freeLeft} wake-ups today are free`}. After that, each one costs (level + 1) × ${CONFIG.churchPerLevel} gold.` : `Waking someone costs (level + 1) × ${CONFIG.churchPerLevel} gold.` }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "cq-church",
			children: out.map(({ m, i }) => {
				const cost = wakeCost(clan, m);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
						race: m.race,
						cls: m.cls,
						look: lookOf(m),
						scale: 2
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: m.name }),
						" · level ",
						m.level,
						" · ",
						cost === 0 ? "free (first wake-up)" : `${cost} gold`,
						cost > clan.gold && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "cq-warn",
							children: [
								" You need ",
								cost - clan.gold,
								" more gold. Fights in the Mines earn more."
							]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "cq-btn",
						disabled: cost > clan.gold,
						onClick: () => wakeOne(i),
						children: ["Wake ", m.name]
					})
				] }, m.name);
			})
		}),
		out.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-actions",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "cq-btn cq-btn--hot",
				disabled: allCost > clan.gold,
				onClick: doAll,
				children: [
					"Wake everyone (",
					allCost === 0 ? "free" : `${allCost} gold`,
					")"
				]
			}), allCost > clan.gold && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "cq-warn",
				children: [
					"Waking everyone costs ",
					allCost,
					" gold and you have ",
					clan.gold,
					". You can still wake them one at a time."
				]
			})]
		})
	] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-place",
		"aria-label": "The Church",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-place__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceSprite, { place: "church" }), " The Church"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to the clan"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft",
				children: [
					"You have ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [clan.gold, " gold"] }),
					". ",
					out.length > 0 && `${out.length} knocked out.`
				]
			}),
			body
		]
	});
}
//#endregion
//#region src/games/clans/LadderAsk.tsx
var shown = (q) => ({
	id: q.slot,
	parts: q.parts,
	spoken: q.spoken,
	prompt: q.prompt,
	choices: q.choices,
	choiceLabels: q.choiceLabels,
	maxLength: q.maxLength,
	input: q.input,
	figure: q.figure
});
/**
* Ladder questions from the child's own maths for the shop discount, the quest or the siege. The server makes them (`ask`)
* and marks each one as it is answered (`askCheck`), so the box can say right or wrong; the shop, quest or siege then uses
* the server's marks. `onDone` gets how each question went (false for one left out). If the questions can't be had,
* it says so and carries on without them.
*/
function LadderAsk({ kind, title, note, ask, onDone, onSkip }) {
	const [questions, setQuestions] = (0, import_react.useState)(null);
	const [slot, setSlot] = (0, import_react.useState)(0);
	const [right, setRight] = (0, import_react.useState)([]);
	const [trouble, setTrouble] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		let live = true;
		ask({
			type: "ask",
			for: kind
		}).then((reply) => {
			if (!live) return;
			if (!reply.ok || reply.result.type !== "ask") return setTrouble(reply.ok ? "We couldn't get your questions just now." : reply.say);
			const marks = reply.state?.ask?.marks ?? [];
			const done = reply.result.questions.findIndex((_, i) => !marks[i]);
			setRight(marks.slice(0, done < 0 ? marks.length : done).map((m) => !!m?.correct));
			if (done < 0) return onDone(marks.map((m) => !!m?.correct));
			setSlot(done);
			setQuestions(reply.result.questions);
		}, () => live && setTrouble("We couldn't reach the server for your questions."));
		return () => {
			live = false;
		};
	}, []);
	if (trouble) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-panel",
		role: "status",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: trouble }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			"data-key": "enter",
			type: "button",
			className: "cq-btn cq-btn--hot",
			autoFocus: true,
			onClick: onSkip,
			children: "Carry on without it"
		})]
	});
	const q = questions?.[slot];
	if (!questions || !q) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "cq-soft",
		role: "status",
		children: "Getting your question…"
	});
	const check = async (answer, ms) => {
		const reply = await ask({
			type: "askCheck",
			slot,
			answer,
			ms
		});
		if (!reply.ok || reply.result.type !== "askCheck") throw new Error(reply.ok ? "We couldn’t check that one. Try again." : reply.say);
		const r = reply.result;
		const label = q.choices && q.choiceLabels ? q.choiceLabels[q.choices.indexOf(r.answer)] ?? String(r.answer) : String(r.answer);
		return {
			correct: r.correct,
			fact: `The answer was ${label}.`,
			boxBefore: 0,
			boxAfter: 0,
			answer: r.answer
		};
	};
	const next = (result) => {
		const now = [...right, result.correct];
		setRight(now);
		if (slot + 1 >= questions.length) return onDone(now);
		setSlot(slot + 1);
	};
	const count = questions.length > 1 ? ` (${slot + 1} of ${questions.length})` : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
		question: shown(q),
		title: `${title}${count}`,
		note,
		onSubmit: check,
		onDone: next,
		onClose: onSkip,
		closeLabel: "No thanks"
	}, slot);
}
//#endregion
//#region src/games/clans/RecBadge.tsx
/** "★ Main" or "Also good" next to a stat: how much it matters for this member's class (CLASS_MAIN, CLASS_ALSO). */
function RecBadge({ cls, stat }) {
	const kind = recommendKind(cls, stat);
	if (!kind) return null;
	return kind === "main" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "cq-rec cq-rec--main",
		title: `The most important stat for a ${cls}`,
		children: [" ★ Main", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "sr-only",
			children: [" stat for a ", cls]
		})]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "cq-rec cq-rec--also",
		title: `Also good for a ${cls}`,
		children: [" Also good", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "sr-only",
			children: [" for a ", cls]
		})]
	});
}
//#endregion
//#region src/games/clans/Market.tsx
var GEAR_STATS = [
	"strength",
	"dexterity",
	"agility",
	"wisdom",
	"armor",
	"charisma",
	"hp",
	"sp"
];
var slotWord = (m, kind) => kind === "weapon" ? "Weapon" : kind === "armor" ? "Armour" : offhandWord(m.cls);
/** "Strength +4 → +7 ★ Main": what the item gives next to what the member has in that slot now. ★ Main and Also good mark the class's stats worth having. */
function Gains({ member, item }) {
	const now = wornTier(member, item.kind) ? wornItem(member, item.kind).bonus : {};
	const lines = GEAR_STATS.filter((s) => item.bonus[s] || now[s]).map((s) => {
		const was = now[s] ?? 0;
		const will = item.bonus[s] ?? 0;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
			GEAR_WORD[s],
			" ",
			was === will || was === 0 ? `+${will}` : `+${was} → +${will}`,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecBadge, {
				cls: member.cls,
				stat: s
			})
		] }, s);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "cq-gains",
		children: lines
	});
}
/**
* Monster supplies, on sale from day 22 of the season: what each does, how many you hold, and a Buy button. One at a time.
*/
function Supplies({ session, onChange }) {
	const { clan } = session;
	const season = session.clock.number;
	const save = monsterSave(clan, season);
	const [said, setSaid] = (0, import_react.useState)("");
	const most = (k) => CONFIG.monster.supplies[k].max;
	const buy = (k) => {
		const next = buySupplies(session, season, k, 1);
		if (!next) return;
		onChange(next, {
			type: "buySupply",
			kind: k,
			count: 1
		});
		setSaid(`You bought a ${SUPPLY_NAMES[k].one} for ${supplyPrice(k)} gold.`);
	};
	const start = (k) => {
		setSaid("");
		buy(k);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-panel cq-supplies",
		"aria-label": "Monster supplies",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Monster supplies" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft",
				children: [
					"For the fight with ",
					MONSTER_LOOKS[monsterOf(season)].name,
					" in the last week of the season. You can only hold so many."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: SUPPLY_KINDS.map((k) => {
				const have = save.supplies[k];
				const full = have >= most(k);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: SUPPLY_NAMES[k].many[0].toUpperCase() + SUPPLY_NAMES[k].many.slice(1) }),
					": ",
					SUPPLY_NAMES[k].help,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cq-soft",
						children: [
							"You have ",
							have,
							" of ",
							most(k),
							". Price: ",
							supplyPrice(k),
							" gold (with ",
							CONFIG.shopTax,
							"% village tax)."
						]
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						disabled: full || clan.gold < supplyPrice(k),
						"aria-label": `Buy a ${SUPPLY_NAMES[k].one} for ${supplyPrice(k)} gold`,
						onClick: () => start(k),
						children: full ? "You have the most" : "Buy 1"
					})
				] }, k);
			}) }),
			said && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-note",
				role: "status",
				children: said
			})
		]
	});
}
/**
* The Market: pick one member at a time from the row at the top. Their three item lines (weapon, armour and the third
* slot) are shown in full side by side: what they wear, the next one up, and every tier above it with what it adds. Any
* tier the Smithy sells can be bought (skip ahead if you have saved up). Buying asks one ladder question (from the
* child's own maths, marked by the server): right, and it is 10% off.
*/
function Market({ session, ask, onChange, onBack }) {
	const { clan } = session;
	const [mi, setMi] = (0, import_react.useState)(0);
	const [asking, setAsking] = (0, import_react.useState)(null);
	/** What was just bought, said above the lines (and given the focus, as the Buy button has gone). */
	const [bought, setBought] = (0, import_react.useState)("");
	const boughtRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (bought) boughtRef.current?.focus();
	}, [bought]);
	const smithy = levelOf(clan, "smithy");
	const top = unlockedTier(smithy);
	const m = clan.members[mi];
	const choose = (i) => {
		setMi(i);
		setAsking(null);
		setBought("");
	};
	const pay = (item, answer, right) => {
		const next = buyItem(session, mi, item, right);
		setAsking(null);
		if (!next) return;
		onChange(next, {
			type: "buy",
			member: mi,
			item: item.name,
			answer
		});
		const paid = shopPrice(item, right);
		setBought(`${m.name} is wearing the ${item.name}. You paid ${paid} gold${right ? ` (${CONFIG.shopDiscount}% off!)` : ""}.`);
	};
	const start = (item) => {
		setBought("");
		if (ask) setAsking(item);
		else pay(item, null, false);
	};
	/** The buy button for one item, or why it can't be bought yet. */
	const buyButton = (item) => {
		const why = cannotBuy(clan, m, item);
		if (why && item.tier > top) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
			className: "cq-soft",
			children: [
				"Needs the Smithy at level ",
				smithyFor(item.tier),
				". Upgrade it in My Village."
			]
		});
		if (why) return null;
		const short = clan.gold < item.price;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "cq-btn cq-btn--hot",
			disabled: short,
			"aria-label": `Buy the ${item.name} for ${m.name}, ${item.price} gold`,
			onClick: () => start(item),
			children: [
				"Buy · ",
				item.price,
				" gold"
			]
		}), short && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
			className: "cq-soft",
			children: [
				" You have ",
				clan.gold,
				"."
			]
		})] });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-place",
		"aria-label": "The Market",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-place__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceSprite, { place: "market" }), " The Market"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to the clan"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft",
				children: [
					"You have ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [clan.gold, " gold"] }),
					". The Smithy (level ",
					smithy,
					") sells up to tier ",
					top,
					". Answer the maths question when you buy for ",
					CONFIG.shopDiscount,
					"% off."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-heroes",
				role: "group",
				"aria-label": "Who is shopping?",
				children: clan.members.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "cq-btn cq-heroes__btn",
					"aria-pressed": i === mi,
					"aria-label": `Shop for ${h.name}`,
					onClick: () => choose(i),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
						race: h.race,
						cls: h.cls,
						look: lookOf(h),
						scale: 2
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: h.name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
							h.race,
							" ",
							h.cls
						] })
					] })]
				}, h.name))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "cq-panel cq-gearcard",
				"aria-label": `${m.name}'s gear`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "cq-gearcard__head",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
							race: m.race,
							cls: m.cls,
							look: lookOf(m),
							scale: 5
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
							m.name,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
								className: "cq-soft",
								children: [
									m.race,
									" ",
									m.cls
								]
							})
						] })]
					}),
					bought && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-note",
						role: "status",
						tabIndex: -1,
						ref: boughtRef,
						children: bought
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "cq-lines",
						children: GEAR_KINDS.map((kind) => {
							const line = itemLine(m.cls, kind);
							const tier = wornTier(m, kind);
							const word = slotWord(m, kind);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "cq-slot",
								"aria-label": word,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
										className: "cq-slot__row",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "cq-slot__name",
											children: word
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "cq-dots",
											"aria-label": `Tier ${tier} of ${line.length}`,
											children: line.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i.tier <= tier ? "cq-dot cq-dot--on" : "cq-dot" }, i.name))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
										className: "cq-line",
										"aria-label": `${m.name}'s ${word.toLowerCase()} line`,
										children: line.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: i.tier === tier ? "cq-line__worn" : i.tier === tier + 1 ? "cq-line__next" : i.tier < tier ? "cq-line__past" : void 0,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemSprite, {
												name: i.name,
												kind,
												scale: 3
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "cq-line__text",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: i.name }),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
															className: "cq-soft",
															children: i.tier === tier ? "wearing" : i.tier === tier + 1 ? "next" : `tier ${i.tier}`
														})
													] }),
													i.tier >= tier && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gains, {
														member: m,
														item: i
													}),
													i.tier > tier && buyButton(i)
												]
											})]
										}, i.name))
									}),
									tier === line.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "cq-note",
										children: "The best there is!"
									}),
									asking && asking.kind === kind && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LadderAsk, {
										kind: "shop",
										ask,
										title: `${CONFIG.shopDiscount}% off the ${asking.name}`,
										note: `Get it right and you pay ${shopPrice(asking, true)} gold instead of ${asking.price}.`,
										onDone: (right) => pay(asking, null, right[0] === true),
										onSkip: () => pay(asking, null, false)
									}, `buy-${asking.name}`)
								]
							}, kind);
						})
					})
				]
			}, m.name),
			suppliesOnSale(session.clock) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Supplies, {
				session,
				onChange
			})
		]
	});
}
//#endregion
//#region src/games/clans/monsterStoryPages.ts
var MONSTER_STORIES = {
	giant: [
		{
			title: "The last stand",
			emoji: "⚔️🗿",
			sky: ["#1c1530", "#4b2d5c"],
			text: "Lightning cracks across the sky. Grimmor raises his great club one last time… but {clan} stand firm at the gate."
		},
		{
			title: "The giant falls",
			emoji: "💥🗿",
			sky: ["#2a1a1a", "#6b3a1f"],
			text: "One final blow! Grimmor stumbles, and crashes down onto his knees. The ground shakes so hard that the church bell rings."
		},
		{
			title: "The storm breaks",
			emoji: "🌕🗿",
			sky: ["#14223a", "#3d5a80"],
			text: "The thunder stops. The clouds part, and moonlight pours over the valley. Grimmor looks down at {clan}… and smiles. \"Brave little ones,\" he rumbles."
		},
		{
			title: "Back to the mountains",
			emoji: "🌄🏔️",
			sky: ["#3a2a4a", "#e0956a"],
			text: "At dawn Grimmor leaves his great club at the village gate, and stomps away to the mountains. He will not trouble the village again."
		},
		{
			title: "The village cheers!",
			emoji: "🎉🏮",
			sky: ["#1a1030", "#8a3a5a"],
			text: "Lanterns, music and a feast! The whole village cheers for {clan}. Grimmor's club hangs over the gate, for everyone to see."
		}
	],
	golem: [
		{
			title: "The last stand",
			emoji: "⚔️🪨",
			sky: ["#2a2418", "#6b5a3a"],
			text: "Dust swirls and the ground shakes. Craghold lifts both stone fists… but {clan} stand firm at the gate."
		},
		{
			title: "The golem cracks",
			emoji: "💥🪨",
			sky: ["#2a1a1a", "#6b3a1f"],
			text: "One final blow! A great crack runs down Craghold's chest, and the golem sinks onto one knee with a rumble like thunder."
		},
		{
			title: "The dust settles",
			emoji: "🌕🪨",
			sky: ["#14223a", "#3d5a80"],
			text: "The dust settles and the moon comes out. Craghold's amber eyes glow softly. \"Strong little ones,\" he grinds, and he almost smiles."
		},
		{
			title: "Back to the hills",
			emoji: "🌄⛰️",
			sky: ["#3a2a4a", "#e0956a"],
			text: "At dawn Craghold leaves his glowing stone heart at the village gate, and rolls slowly away to the far hills."
		},
		{
			title: "The village cheers!",
			emoji: "🎉🏮",
			sky: ["#1a1030", "#8a3a5a"],
			text: "Lanterns, music and a feast! The whole village cheers for {clan}. Craghold's stone heart glows over the gate, for everyone to see."
		}
	],
	troll: [
		{
			title: "The last stand",
			emoji: "⚔️🧊",
			sky: ["#14203a", "#3a6a8a"],
			text: "Snow howls through the village. Frostjaw takes one last icy breath… but {clan} stand firm at the gate."
		},
		{
			title: "The troll slips",
			emoji: "💥🧊",
			sky: ["#1a2a3a", "#5a8aaa"],
			text: "One final blow! Frostjaw skids on his own ice and crashes down in a huge cloud of snow."
		},
		{
			title: "The blizzard stops",
			emoji: "🌕🧊",
			sky: ["#14223a", "#3d5a80"],
			text: "The wind drops and the stars come out. Frostjaw shakes the snow off his fur and grins at {clan}. \"Tough little ones,\" he growls."
		},
		{
			title: "Back to the north",
			emoji: "🌄❄️",
			sky: ["#3a2a4a", "#e0956a"],
			text: "At dawn Frostjaw leaves one icy tooth at the village gate, and runs off to the far north, shivering."
		},
		{
			title: "The village cheers!",
			emoji: "🎉🏮",
			sky: ["#1a1030", "#8a3a5a"],
			text: "Lanterns, music and a feast! The whole village cheers for {clan}. Frostjaw's icy tooth sparkles over the gate, for everyone to see."
		}
	]
};
//#endregion
//#region src/games/clans/stories.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/story/clans-arrives-giant-1-800.webp": clans_arrives_giant_1_800_default,
	"./art/story/clans-arrives-giant-1.webp": clans_arrives_giant_1_default,
	"./art/story/clans-arrives-giant-2-800.webp": clans_arrives_giant_2_800_default,
	"./art/story/clans-arrives-giant-2.webp": clans_arrives_giant_2_default,
	"./art/story/clans-arrives-giant-3-800.webp": clans_arrives_giant_3_800_default,
	"./art/story/clans-arrives-giant-3.webp": clans_arrives_giant_3_default,
	"./art/story/clans-arrives-golem-1-800.webp": clans_arrives_golem_1_800_default,
	"./art/story/clans-arrives-golem-1.webp": clans_arrives_golem_1_default,
	"./art/story/clans-arrives-golem-2-800.webp": clans_arrives_golem_2_800_default,
	"./art/story/clans-arrives-golem-2.webp": clans_arrives_golem_2_default,
	"./art/story/clans-arrives-golem-3-800.webp": clans_arrives_golem_3_800_default,
	"./art/story/clans-arrives-golem-3.webp": clans_arrives_golem_3_default,
	"./art/story/clans-arrives-troll-1-800.webp": clans_arrives_troll_1_800_default,
	"./art/story/clans-arrives-troll-1.webp": clans_arrives_troll_1_default,
	"./art/story/clans-arrives-troll-2-800.webp": clans_arrives_troll_2_800_default,
	"./art/story/clans-arrives-troll-2.webp": clans_arrives_troll_2_default,
	"./art/story/clans-arrives-troll-3-800.webp": clans_arrives_troll_3_800_default,
	"./art/story/clans-arrives-troll-3.webp": clans_arrives_troll_3_default,
	"./art/story/clans-opening-1-800.webp": clans_opening_1_800_default,
	"./art/story/clans-opening-1.webp": clans_opening_1_default,
	"./art/story/clans-opening-2-800.webp": clans_opening_2_800_default,
	"./art/story/clans-opening-2.webp": clans_opening_2_default,
	"./art/story/clans-opening-3-800.webp": clans_opening_3_800_default,
	"./art/story/clans-opening-3.webp": clans_opening_3_default,
	"./art/story/clans-opening-4-800.webp": clans_opening_4_800_default,
	"./art/story/clans-opening-4.webp": clans_opening_4_default,
	"./art/story/clans-opening-5-800.webp": clans_opening_5_800_default,
	"./art/story/clans-opening-5.webp": clans_opening_5_default,
	"./art/story/clans-opening-6-800.webp": clans_opening_6_800_default,
	"./art/story/clans-opening-6.webp": clans_opening_6_default
});
function art(id, n) {
	const wide = FILES[`./art/story/${id}-${n}.webp`];
	return wide ? {
		wide,
		small: FILES[`./art/story/${id}-${n}-800.webp`] ?? wide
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
var OPENING = story("clans-opening", "The Valley of Clans", [
	{
		title: "The Valley of Clans",
		emoji: "🏞️",
		sky: ["#1b2a3a", "#5a7a5a"],
		text: "Long ago, the valley was full of brave clans. They dug for treasure, built bright villages, and stood together when trouble came."
	},
	{
		title: "The empty village",
		emoji: "🏚️",
		sky: ["#2a2430", "#6a5a4a"],
		text: "But the old clans scattered far and wide. Now one little village sits empty at the foot of the hills, waiting for someone new."
	},
	{
		title: "Four heroes",
		emoji: "🛡️",
		sky: ["#1a2030", "#4a5a7a"],
		text: "That someone is you. Gather four heroes, give your clan a name, and raise your banner over the village gate."
	},
	{
		title: "The glowing mines",
		emoji: "⛏️",
		sky: ["#120e18", "#4a3a2a"],
		text: "Under the hills, the old mines still glow with gold and gems. Monsters live down there too. The deeper you go, the bigger they get."
	},
	{
		title: "Six kingdoms",
		emoji: "🏰",
		sky: ["#22304a", "#8a6a4a"],
		text: "From their hills, the six kingdoms watch your little village grow. Grow strong enough, and even Dragon's Rest will take notice."
	},
	{
		title: "Something wakes",
		emoji: "⛰️⚡",
		sky: ["#0e0c18", "#3a2a4a"],
		text: "And every season, deep in the mountains, something big wakes up. Build. Train. Be ready. The valley is counting on {clan}!"
	}
]);
var ARRIVAL_WORDS = {
	giant: [
		{
			title: "Thunder in the hills",
			emoji: "⛈️",
			sky: ["#14122a", "#3a3a5a"],
			text: "The sky turns purple. Thunder rolls over the hills, and the church bell starts to ring all by itself."
		},
		{
			title: "Grimmor wakes",
			emoji: "🗿",
			sky: ["#1c1530", "#4b2d5c"],
			text: "High in the mountains, Grimmor the Storm Giant stretches, yawns, and picks up a boulder the size of a house."
		},
		{
			title: "To the walls!",
			emoji: "⚔️",
			sky: ["#2a1a1a", "#6b3a1f"],
			text: "\"He is coming this way!\" shout the scouts. {clan}, it is monster week. Every fight counts!"
		}
	],
	golem: [
		{
			title: "The ground shakes",
			emoji: "🌋",
			sky: ["#2a2418", "#6b5a3a"],
			text: "Cups rattle on the tables. Dust drifts down from the roofs. Something heavy is walking under the hills."
		},
		{
			title: "Craghold wakes",
			emoji: "🪨",
			sky: ["#2a2418", "#7a6a4a"],
			text: "A whole hillside stands up. It is Old Craghold the Stone Golem, with two glowing amber eyes."
		},
		{
			title: "To the walls!",
			emoji: "⚔️",
			sky: ["#2a1a1a", "#6b3a1f"],
			text: "\"He is rolling this way!\" shout the scouts. {clan}, it is monster week. Every fight counts!"
		}
	],
	troll: [
		{
			title: "A cold wind",
			emoji: "🌨️",
			sky: ["#14203a", "#3a6a8a"],
			text: "Snow falls in the middle of the day. The well freezes over, and every chicken hides under the hay."
		},
		{
			title: "Frostjaw wakes",
			emoji: "🧊",
			sky: ["#1a2a3a", "#5a8aaa"],
			text: "From the far north comes Frostjaw the Ice Troll, sniffing the air and grinning a frosty grin."
		},
		{
			title: "To the walls!",
			emoji: "⚔️",
			sky: ["#2a1a1a", "#6b3a1f"],
			text: "\"He is stomping this way!\" shout the scouts. {clan}, it is monster week. Every fight counts!"
		}
	]
};
var MONSTER_NAME = {
	giant: "Grimmor",
	golem: "Craghold",
	troll: "Frostjaw"
};
var arrivalStory = (kind) => story(`clans-arrives-${kind}`, `${MONSTER_NAME[kind]} Wakes`, ARRIVAL_WORDS[kind]);
/** The win story (shown the first time a clan beats the season monster), with its paintings from art/season-monsters. */
function winStory(kind) {
	return {
		id: `clans-win-${kind}`,
		title: `How {clan} beat ${MONSTER_NAME[kind]}`,
		pages: MONSTER_STORIES[kind].map((p, i) => {
			const a = storyArt(kind, i + 1);
			return {
				title: p.title,
				text: p.text,
				art: a.wide ? a : void 0,
				standIn: {
					emoji: p.emoji,
					sky: p.sky
				}
			};
		})
	};
}
/** Every Clan Quest story, for the shelf: the opening always; an arrival once that monster's week has come; a win once won. */
function clanShelf(kind, monsterHere, seen) {
	const kinds = [
		"giant",
		"golem",
		"troll"
	];
	return [
		{
			story: OPENING,
			open: true
		},
		...kinds.map((k) => {
			const s = arrivalStory(k);
			return {
				story: s,
				open: seen(s.id) || k === kind && monsterHere,
				hint: "Comes with a season monster"
			};
		}),
		...kinds.map((k) => {
			const s = winStory(k);
			return {
				story: s,
				open: seen(s.id),
				hint: "Beat a season monster"
			};
		})
	];
}
[...[
	"giant",
	"golem",
	"troll"
].flatMap((k) => [arrivalStory(k), winStory(k)])];
//#endregion
//#region src/games/clans/MonsterStory.tsx
function MonsterStory({ kind, clan, onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
		story: winStory(kind),
		blanks: { clan },
		onClose,
		className: "cq-storybook"
	});
}
//#endregion
//#region src/games/clans/MonsterWeek.tsx
/**
* The season monster (docs/CLANS-SEASON-GOALS-PLAN.md section 5): the screen for monster week, the calm heads-up before it, and
* the words after a try. Display only. The rules (siege, fight, tired monster, supplies) are in shared/clans/monster.ts and the
* server does them; this shows them in gentle words. Without a server (the test page) it is Practice.
*/
var pct$2 = (share) => Math.round(share * 100);
var days = (n) => `${n} ${n === 1 ? "day" : "days"}`;
/** The calm heads-up on the clan page in the weeks before the monster comes: its name, how long, and a sign. */
function MonsterWarning({ clock }) {
	const look = MONSTER_LOOKS[monsterOf(clock.number)];
	const S = CONFIG.season;
	const left = Math.max(1, S.monsterFrom - clock.day);
	const sign = look.signs[Math.max(0, clock.day - S.warnFrom) % look.signs.length];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-panel cq-monster-warning",
		role: "group",
		"aria-label": "The monster is coming",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
				look.name,
				" arrives in ",
				days(left),
				"."
			] }) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-soft",
				children: sign
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-soft",
				children: "Build your village and your army, and look in the Market for monster supplies."
			})
		]
	});
}
/** The village's helpers for the siege and the fight, in words. */
function Helpers({ session }) {
	const levels = empireOf(session.clan).levels;
	const line = (b) => `${BUILDING_NAMES[b]} ${levels[b]}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
		className: "cq-monster-helpers",
		"aria-label": "Which buildings help",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "In the siege:" }),
				" your army (the Barracks keep the troops) hits it, the Forge makes the troops hit harder, the Tower and any fire arrows fire at it. (",
				line("barracks"),
				", ",
				line("forge"),
				", ",
				line("tower"),
				")"
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Walls" }),
				" cut every hit the monster does. (",
				line("walls"),
				")"
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "In the fight:" }),
				" the Training Hall, the Smithy and the Church help your members. (",
				line("trainingHall"),
				", ",
				line("smithy"),
				", ",
				line("church"),
				")"
			] })
		]
	});
}
/**
* The Monster screen. `onTry` starts today's try (it sends monsterStart with the siege answer and gives back how it went);
* `onFight` carries on into the clan fight. `practice`: no server, so nothing here counts.
*/
function MonsterWeek({ session, practice, ask, onTry, onFight, onBack }) {
	const { clan } = session;
	const season = session.clock && session.clock.number > 0 ? session.clock.number : session.season ?? 1;
	const look = MONSTER_LOOKS[monsterOf(season)];
	const save = monsterSave(clan, season);
	const [phase, setPhase] = (0, import_react.useState)({ t: "info" });
	const [say, setSay] = (0, import_react.useState)("");
	const won = save.wonDay !== void 0;
	const [story, setStory] = (0, import_react.useState)(false);
	const tired = pct$2(tiredShare(won ? 0 : save.losses));
	const triedToday = !practice && save.tries > 0 && save.lastDay === nzDayNumber(Date.now());
	const awake = clan.members.some((m) => !m.knockedOut);
	const arrows = save.supplies.arrows;
	const estimate = pct$2(siegeShare(clan, arrows, false));
	const estimateRight = pct$2(siegeShare(clan, arrows, true));
	const begin = async (skipped) => {
		const answer = null;
		setPhase({ t: "working" });
		setSay("");
		const out = await onTry(answer).catch(() => ({
			ok: false,
			say: "We couldn't reach the server, so the try didn't start. Please try again."
		}));
		if (!out.ok) {
			setSay(out.say);
			return setPhase({ t: "info" });
		}
		if (out.resumed || !out.siege) return onFight(out.open);
		setPhase({
			t: "siege",
			go: out,
			at: 0,
			skipped
		});
	};
	const fight = () => {
		if (ask) setPhase({ t: "ask" });
		else begin(true);
	};
	if (phase.t === "ask") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "cq-monster",
		"aria-label": "The siege question",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LadderAsk, {
			kind: "siege",
			ask,
			title: "The siege!",
			note: `${look.short} attacks the village. A right answer makes your village hit ${pct$2(CONFIG.monster.siege.rightAnswer - 1)}% harder. No timer, nothing lost.`,
			onDone: () => void begin(false),
			onSkip: () => void begin(true)
		})
	});
	if (phase.t === "working") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "cq-monster",
		"aria-label": "The siege",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			role: "status",
			children: [look.short, " is at the gates…"]
		})
	});
	if (phase.t === "siege") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiegeScene, {
		name: look.short,
		kind: monsterOf(season),
		go: phase.go,
		at: phase.at,
		skipped: phase.skipped,
		onNext: () => setPhase({
			...phase,
			at: phase.at + 1
		}),
		onFight: () => onFight(phase.go.open)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-monster",
		"aria-label": "The Monster",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-place__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "The Monster" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to the clan"
				})]
			}),
			practice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-note",
				role: "note",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Practice." }), " Nothing here counts: no fame, no trophy, no Hall. Teachers can try the monster any time."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-monster-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterArt, { kind: monsterOf(season) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: look.name }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: look.blurb }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-soft",
						children: look.bigHelp
					})
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "cq-monster-facts",
				"aria-label": "Your clan and the monster",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Tries this season: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: save.tries })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [won ? `You beat ${look.short}! You keep ${look.trophy}.` : `You have not beaten ${look.short} yet.`, won && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-link",
						onClick: () => setStory(true),
						children: "Read the story again"
					})] })] }),
					!won && tired > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						look.short,
						" is tired from your tries: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [tired, "% weaker"] }),
						" for your clan."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						"Your supplies: ",
						SUPPLY_KINDS.map((k) => `${save.supplies[k]} ${save.supplies[k] === 1 ? SUPPLY_NAMES[k].one : SUPPLY_NAMES[k].many}`).join(", "),
						".",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cq-soft",
							children: "Buy more in the Market."
						})
					] })
				]
			}),
			story && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterStory, {
				kind: monsterOf(season),
				clan: session.clan.name,
				onClose: () => setStory(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-panel",
				role: "group",
				"aria-label": "What your village will do",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "What your village will do" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"In the siege, your village should knock about ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [estimate, "%"] }),
						" off ",
						look.short,
						"'s strength before your clan even arrives",
						estimateRight > estimate ? ` (about ${estimateRight}% with a right answer)` : "",
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Helpers, { session })
				]
			}),
			say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-note",
				role: "alert",
				children: say
			}),
			triedToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-note",
				role: "status",
				children: "You have had your try today. Come back tomorrow!"
			}),
			!awake && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-note",
				role: "status",
				children: "Everyone is resting. They wake up tomorrow."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-actions",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "enter",
					type: "button",
					className: "cq-btn cq-btn--hot",
					disabled: triedToday || !awake,
					onClick: fight,
					children: "Fight!"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to the clan"
				})]
			})
		]
	});
}
/**
* The siege, one round at a time (tap for the next). The "village under attack" scene is the painting
* (art/season-monsters/siege-<kind>) when there is one, otherwise a plain panel.
*/
function SiegeScene({ name, kind, go, at, skipped, onNext, onFight }) {
	const siege = go.siege;
	const shown = siege.rounds.slice(0, at + 1);
	const total = pct$2(siege.rounds.slice(0, at + 1).reduce((t, r) => t + r.army + r.tower, 0));
	const last = at >= siege.rounds.length - 1;
	const scene = siegeArt(kind);
	const army = (x) => pct$2(x) >= 1 ? `Your army knocks off ${pct$2(x)}% of ${name}'s strength` : "Your army is too small to make a dent yet";
	const tower = (x) => pct$2(x) >= 1 ? `your tower knocks off ${pct$2(x)}% more` : "your tower is too small to reach";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-monster",
		"aria-label": "The siege",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "The siege!" }),
			scene.wide ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "cq-siege-scene cq-siege-scene--painted",
				src: scene.wide,
				srcSet: scene.small && scene.small !== scene.wide ? `${scene.small} 800w, ${scene.wide} 1600w` : void 0,
				sizes: "(max-width: 1100px) 100vw, 1100px",
				alt: `${MONSTER_LOOKS[kind].short} attacks the village`,
				"data-monster": kind
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-siege-scene",
				role: "img",
				"aria-label": "The village under attack",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🏘️🔥"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: MONSTER_LOOKS[kind].emoji
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🏹⚔️"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "cq-siege-rounds",
				"aria-live": "polite",
				"aria-label": "The siege, round by round",
				children: shown.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						"Round ",
						i + 1,
						"."
					] }),
					" ",
					army(r.army),
					"; ",
					tower(r.tower),
					"."
				] }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				name,
				" has lost ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [total, "%"] }),
				" of its strength so far."
			] }),
			last && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				go.right === true && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cq-note",
					role: "status",
					children: [
						"Your answer was right, so the village hit ",
						pct$2(CONFIG.monster.siege.rightAnswer - 1),
						"% harder!"
					]
				}),
				go.right === false && !skipped && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					role: "status",
					children: [
						"Not quite",
						go.answer !== null ? `: the answer was ${go.answer}` : "",
						". No harm done."
					]
				}),
				skipped && go.answer !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cq-soft",
					role: "status",
					children: "You skipped the question, and that is fine."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"The siege took ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [total, "%"] }),
					" off ",
					name,
					". Now your clan meets it!"
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-actions",
				children: last ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "enter",
					type: "button",
					className: "cq-btn cq-btn--hot",
					autoFocus: true,
					onClick: onFight,
					children: "Into the fight!"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "enter",
					type: "button",
					className: "cq-btn cq-btn--hot",
					autoFocus: true,
					onClick: onNext,
					children: "Next round"
				})
			})
		]
	});
}
/**
* What the monster did to the results screen. Won: the cheer, what the clan keeps, and (the first time) the story. Lost: plainly
* that the clan fought it off but did not beat it, how much strength it has left, and that it comes back tomorrow, weaker.
*/
function MonsterResult({ outcome, session }) {
	const look = MONSTER_LOOKS[outcome.kind];
	const save = monsterSave(session.clan, outcome.season);
	const weaker = pct$2(tiredShare(save.losses));
	const practice = !session.clock;
	const [story, setStory] = (0, import_react.useState)(outcome.won && outcome.first);
	if (outcome.won) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-panel cq-monster-result cq-monster-result--won",
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
				"Victory! ",
				look.short,
				" is beaten!"
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: look.beaten }) }),
			outcome.first ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"You keep ",
				look.trophy,
				practice ? "." : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					", and the clan earns ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						"+",
						CONFIG.monster.reward.fame,
						" fame"
					] }),
					"!"
				] })
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft",
				children: [
					"You had beaten ",
					look.short,
					" already, so this one was just for fun."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cq-btn cq-btn--hot",
				onClick: () => setStory(true),
				children: outcome.first ? "Read the story" : "Read the story again"
			}),
			story && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterStory, {
				kind: outcome.kind,
				clan: session.clan.name,
				onClose: () => setStory(false)
			})
		]
	});
	const left = typeof outcome.left === "number" ? Math.max(0, Math.min(1, outcome.left)) : null;
	const daysLeft = session.clock ? session.clock.daysLeft : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-panel cq-monster-result cq-monster-result--lost",
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
				"You fought ",
				look.short,
				" off!"
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
					"But ",
					look.short,
					" is not beaten yet."
				] }),
				" ",
				look.stompsOff
			] }),
			left !== null && left > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-monster-left",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					look.short,
					" still has ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [pct$2(left), "%"] }),
					" of his strength left."
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cq-bossbar__track",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-bossbar__fill",
						style: { width: `${left * 100}%` }
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cq-bossbar__ticks" })]
				})]
			}),
			save.wonDay === void 0 && weaker > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Your tries have tired him out: he will be ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [weaker, "% weaker"] }),
				" tomorrow."
			] }),
			daysLeft !== null && daysLeft > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft",
				children: [
					"You can try once a day. ",
					days(daysLeft),
					" of monster week left."
				]
			}),
			daysLeft !== null && daysLeft <= 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-soft",
				children: "That was the last day of monster week."
			}),
			practice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-soft",
				children: "You can try once a day."
			})
		]
	});
}
//#endregion
//#region src/games/clans/monsterPlay.ts
/** Start a practice try: play the siege and set the fight up. Fire arrows are used up. */
function startPracticeTry(s, answer) {
	const season = s.season ?? 1;
	const clan = structuredClone(s.clan);
	const save = monsterSave(clan, season);
	const seed = monsterSeed(s.baseSeed, season, save.tries);
	const marked = markSiege(seed, s.settings, answer);
	const siege = playSiege(clan, save.supplies.arrows, marked.right, seed);
	const setup = {
		kind: monsterOf(season),
		losses: save.wonDay === void 0 ? save.losses : 0,
		siege: siege.share,
		potions: save.supplies.potions,
		net: save.supplies.net > 0,
		walls: empireOf(clan).levels.walls
	};
	clan.monster = {
		...save,
		tries: save.tries + 1,
		lastDay: s.day,
		supplies: {
			...save.supplies,
			arrows: 0
		}
	};
	const open = {
		depth: CONFIG.monster.depth,
		boss: false,
		seed,
		no: s.fightNo + 1,
		settings: s.settings,
		rounds: [],
		monster: {
			setup,
			siege
		}
	};
	return {
		session: {
			...s,
			clan
		},
		open,
		siege,
		right: marked.right,
		answer: marked.question ? marked.question.answer : null
	};
}
/** A practice fight is over: pay it, and keep the tries and the supplies the way the server does. No fame, no fights used. */
function finishPracticeTry(s, open, fight) {
	const season = s.season ?? 1;
	const clan = structuredClone(s.clan);
	const summary = payFight(clan, fight);
	const won = summary.result === "won";
	const save = monsterSave(clan, season);
	const setup = open.monster.setup;
	const first = won && save.wonDay === void 0;
	clan.monster = {
		...save,
		losses: won || save.wonDay !== void 0 ? save.losses : save.losses + 1,
		...first ? { wonDay: s.day } : {},
		supplies: {
			...save.supplies,
			potions: Math.max(0, save.supplies.potions - (setup.potions - (fight.monster?.potions ?? setup.potions))),
			net: Math.max(0, save.supplies.net - (setup.net && fight.monster?.net === false ? 1 : 0))
		}
	};
	return {
		session: {
			...s,
			clan,
			fightNo: s.fightNo + 1
		},
		summary,
		monster: {
			kind: setup.kind,
			season,
			won,
			first,
			tries: clan.monster.tries,
			left: won || !fight.enemies[0] ? 0 : Math.round(Math.max(0, fight.enemies[0].hp) / Math.max(1, fight.enemies[0].maxHp) * 100) / 100
		}
	};
}
//#endregion
//#region src/games/clans/Repick.tsx
/**
* A new season: the clan starts fresh, and each member's race and class may be picked again before they have played
* (the server refuses it once they have). Names may be changed too (James, 22 Nov 2026): from the list, or made up when
* the teacher's switch is on. The clan's name and banner may change too (the banner goes with the name's second word).
* Or keep them all with one tap. The server does the same sums, so what is shown here is what it keeps.
*/
function Repick({ session, typedNames = false, onChange }) {
	const [typed, setTyped] = (0, import_react.useState)(() => session.clan.members.map(() => null));
	const [problems, setProblems] = (0, import_react.useState)(() => session.clan.members.map(() => null));
	const setAt = (set, i, v) => set((a) => a.map((x, j) => j === i ? v : x));
	const pick = (i, race, cls) => {
		const next = repickMember(session, i, race, cls);
		if (next) onChange(next, {
			type: "repick",
			member: i,
			race,
			cls
		});
	};
	const rename = (i, name) => {
		const out = renameMember(session, i, name, typedNames);
		setAt(setProblems, i, out.ok ? null : out.say);
		if (out.ok && out.name !== session.clan.members[i].name) onChange(out.session, {
			type: "rename",
			member: i,
			name: out.name
		});
		return out.ok;
	};
	const [adjective, noun] = session.clan.name.split(" ");
	const nameClan = (name) => {
		const next = renameClan(session, name);
		if (next) onChange(next, {
			type: "clanName",
			name
		});
	};
	const taken = (i, name) => session.clan.members.some((m, j) => j !== i && m.name.toLowerCase() === name.toLowerCase());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-repick",
		"aria-label": "A new season",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "cq-repick__head",
				children: [bannerArt(session.clan.name) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "cq-repick__banner",
					src: bannerArt(session.clan.name),
					alt: ""
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-repick__kicker",
						children: session.clan.season ? `Season ${session.clan.season} begins` : "A new season begins"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: session.clan.name }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your clan starts fresh. Pick a new clan name and banner, and each member's name, look, race and class, or keep them. Your trophies and badges stay forever." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "cq-repick__clanname",
						children: [
							"Clan name",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: CLAN_ADJECTIVES.includes(adjective) ? adjective : "",
								onChange: (e) => nameClan(`${e.target.value} ${noun}`),
								children: CLAN_ADJECTIVES.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: a }, a))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: noun })
						]
					})
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "cq-repick__banners",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: "Pick your banner" }), CLAN_NOUNS.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "cq-repick__bannerpick",
					"aria-pressed": n === noun,
					onClick: () => nameClan(`${adjective} ${n}`),
					children: [bannerArt(n) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: bannerArt(n),
						alt: ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: n })]
				}, n))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-cards cq-cards--heroes",
				children: session.clan.members.map((m, i) => {
					const started = m.level !== 1 || m.xp !== 0;
					const own = typed[i];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MemberCard, {
						member: m,
						leader: i === 0,
						hero: true,
						onLook: (look) => {
							const next = changeLook(session, i, look);
							if (next) onChange(next, {
								type: "look",
								member: i,
								look
							});
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "cq-pickers",
								children: [
									typedNames && own !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: own,
										maxLength: 12,
										autoComplete: "off",
										spellCheck: false,
										"aria-invalid": problems[i] !== null,
										"aria-describedby": problems[i] ? `cq-rename-problem-${i}` : void 0,
										onChange: (e) => setAt(setTyped, i, e.target.value),
										onBlur: () => {
											if (own.trim() !== "") rename(i, own);
										},
										onKeyDown: (e) => {
											if (e.key === "Enter") {
												e.preventDefault();
												e.stopPropagation();
												rename(i, own);
											}
										}
									})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Name", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: MEMBER_NAMES.includes(m.name) ? m.name : "",
										onChange: (e) => rename(i, e.target.value),
										children: [!MEMBER_NAMES.includes(m.name) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: m.name
										}), MEMBER_NAME_GROUPS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
											label: g.label,
											children: g.names.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												disabled: taken(i, n),
												children: n
											}, n))
										}, g.label))]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Race", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: m.race,
										disabled: started,
										onChange: (e) => pick(i, e.target.value, m.cls),
										children: RACE_NAMES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: r }, r))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Class", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: m.cls,
										disabled: started,
										onChange: (e) => pick(i, m.race, e.target.value),
										children: CLASS_NAMES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: c }, c))
									})] })
								]
							}),
							problems[i] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								id: `cq-rename-problem-${i}`,
								className: "cq-warn",
								children: problems[i]
							}),
							typedNames && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "cq-link",
								onClick: () => {
									setAt(setTyped, i, own === null ? "" : null);
									setAt(setProblems, i, null);
								},
								children: own === null ? "Make up my own name" : "Pick from the list instead"
							}),
							started && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "cq-soft",
								children: [m.name, " has already started this season, so keeps their race and class."]
							})
						]
					}, `${i}-${m.race}-${m.cls}`);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-actions",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "enter",
					type: "button",
					className: "cq-btn cq-btn--hot",
					onClick: () => onChange(repickDone(session), { type: "repickDone" }),
					children: "Keep going"
				})
			})
		]
	});
}
//#endregion
//#region src/games/clans/Mines.tsx
var HINT_TEXT = {
	"too easy": "Too easy",
	"just right": "Just right",
	tough: "Tough",
	"too hard": "Too hard"
};
/** The deepest depth that is "just right" for the clan: where the Mines open (all too easy: the bottom; none: the top). */
function recommendedDepth(clan) {
	const avg = averageLevel(clan);
	let best = -1;
	for (let d = 0; d <= CONFIG.maxLevel; d++) if (depthHint(d, avg) === "just right") best = d;
	if (best >= 0) return best;
	return depthHint(CONFIG.maxLevel, avg) === "too easy" ? CONFIG.maxLevel : 0;
}
/**
* Choose how deep to go. Each depth has its own painting and name, with the choices laid over it. The Mines open at the
* depth the pupil last chose (kept on this device); the first time, at the recommended depth. Keys: Enter goes in, B takes on the
* boss, the arrow keys (or - and +) change the depth.
*/
/** The depth this pupil last chose in the Mines, kept on this device so it stays after fights and reloads. */
var depthKey = (clanName) => `cq-mine-depth:${clanName}`;
function savedDepth(clanName) {
	try {
		const n = Number(localStorage.getItem(depthKey(clanName)) ?? NaN);
		return Number.isInteger(n) ? Math.max(0, Math.min(CONFIG.maxLevel, n)) : null;
	} catch {
		return null;
	}
}
function saveDepth(clanName, depth) {
	try {
		localStorage.setItem(depthKey(clanName), String(depth));
	} catch {}
}
/** The painting of a mine depth, or its zone's painting when that depth has none of its own. */
function depthArt(depth) {
	const own = mineArt(depth);
	return own.wide ? own : sceneArt(zoneScene(zoneForDepth(depth)));
}
function Mines({ session, onDepth, onGo, onBack, locked, top }) {
	const hint = hintFor(session);
	const boss = bossAt(session.depth);
	const awake = session.clan.members.some((m) => !m.knockedOut);
	const unlimited = session.unlimitedToday === true;
	const canGo = (session.fightsLeft > 0 || unlimited) && awake && !locked;
	const set = (d) => {
		const depth = Math.max(0, Math.min(CONFIG.maxLevel, d));
		saveDepth(session.clan.name, depth);
		onDepth(depth);
	};
	const recommended = recommendedDepth(session.clan);
	(0, import_react.useEffect)(() => {
		const saved = savedDepth(session.clan.name);
		if (saved !== null) {
			if (saved !== session.depth) onDepth(saved);
		} else if (hint === "too easy" || hint === "too hard") onDepth(recommended);
	}, []);
	const [draft, setDraft] = (0, import_react.useState)(null);
	const typed = (text) => {
		const digits = text.replace(/\D/g, "").slice(-2);
		if (digits === "") return setDraft("");
		const d = Math.max(0, Math.min(CONFIG.maxLevel, Number(digits)));
		setDraft(String(d));
		set(d);
	};
	const keys = (0, import_react.useRef)(() => {});
	keys.current = (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		const t = e.target;
		const inBox = t instanceof HTMLInputElement;
		if (t instanceof HTMLButtonElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement) return;
		if (e.key === "Enter" && canGo) onGo(false);
		else if ((e.key === "b" || e.key === "B") && !inBox && boss && canGo) onGo(true);
		else if (!inBox && (e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "+" || e.key === "=")) set(session.depth + 1);
		else if (!inBox && (e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "-")) set(session.depth - 1);
		else return;
		e.preventDefault();
	};
	(0, import_react.useEffect)(() => {
		const onKey = (e) => keys.current(e);
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	const zone = zoneForDepth(session.depth);
	const art = depthArt(session.depth);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-mines",
		"aria-label": "The Mines",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `cq-mines__stage ${art.wide ? "" : "is-plain"}`,
				children: [
					art.wide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "cq-mines__pic",
						src: art.wide,
						srcSet: art.small && art.small !== art.wide ? `${art.small} 800w, ${art.wide} 1600w` : void 0,
						sizes: "(max-width: 1100px) 100vw, 1100px",
						alt: ""
					}, art.wide),
					top,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cq-mines__top",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "The Mines" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "cq-mines__place",
							"aria-live": "polite",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								"Depth ",
								session.depth,
								": ",
								depthName(session.depth)
							] }, session.depth), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ZONE_TEXT[zone] })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cq-mines__panel",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "cq-depth",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "cq-btn",
									"aria-label": "Go less deep",
									disabled: session.depth <= 0,
									onClick: () => set(session.depth - 1),
									children: "−"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Depth", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									inputMode: "numeric",
									"aria-label": `Depth, 0 to ${CONFIG.maxLevel}`,
									value: draft ?? String(session.depth),
									onChange: (e) => typed(e.target.value),
									onFocus: (e) => e.target.select(),
									onBlur: () => setDraft(null)
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "cq-btn",
									"aria-label": "Go deeper",
									disabled: session.depth >= CONFIG.maxLevel,
									onClick: () => set(session.depth + 1),
									children: "+"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `cq-hint cq-hint--${hint.replace(" ", "-")}`,
									children: HINT_TEXT[hint]
								}),
								session.depth === recommended ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cq-hint cq-hint--recommended",
									children: "★ Recommended"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "cq-btn cq-btn--small",
									onClick: () => set(recommended),
									children: ["★ Recommended: ", recommended]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "cq-mines__left",
									children: ["Fights left today: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: unlimited && session.fightsLeft === 0 ? UNLIMITED_LABEL : fightsLabel(session.fightsLeft, session.fightsPerDay) })]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "cq-actions",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "cq-btn cq-btn--hot cq-btn--go",
									disabled: !canGo,
									autoFocus: true,
									onClick: () => onGo(false),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }), " Into the Mines!"]
								}),
								boss && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "cq-btn",
									disabled: !canGo,
									onClick: () => onGo(true),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "B" }),
										" Take on the boss: ",
										boss.name,
										" (+",
										nextBossFame(session.clan, session.depth, session.clan.season ?? session.season ?? 1),
										" fame)"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "cq-btn",
									onClick: onBack,
									children: "Back to the clan"
								})
							]
						})]
					})
				]
			}),
			locked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-note",
				children: locked
			}),
			session.fightsLeft === 0 && !unlimited && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-note",
				children: "That's all the fights for today. Come back tomorrow!"
			}),
			(session.fightsLeft > 0 || unlimited) && !awake && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-note",
				children: "Everyone is resting. They wake up tomorrow."
			})
		]
	});
}
/**
* How the fight went, member by member. `onMines` is given only when the clan can fight again today.
* Keys: M goes back to the Mines, C back to the clan (not while typing in a box).
*/
/** Where the coins fly to from the middle of the clan, as [x, y] in percent of the stage (fixed, so no shuffle on re-render). */
var COINS = [
	[-30, -34],
	[-18, -48],
	[-6, -40],
	[8, -52],
	[20, -38],
	[32, -46],
	[-38, -18],
	[40, -22],
	[-24, -60],
	[26, -62],
	[0, -66],
	[-12, -28],
	[14, -30]
];
/**
* After a fight: the mine's painting fills the stage, the clan stands on it and the rewards burst over them (experience on
* each member, gold, followers and fame over the clan), with the buttons on the painting (James, 17 Nov 2026).
* Enter goes back to the Mines when that's open; C goes back to the clan.
*/
function Results({ summary, members, fame = 0, extra, onDone, onMines, art, top, best, raid }) {
	const keys = (0, import_react.useRef)(() => {});
	keys.current = (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
		const k = e.key.toLowerCase();
		if (k === "enter" && e.target instanceof HTMLButtonElement) return;
		if ((k === "enter" || k === "m") && onMines) onMines();
		else if (k === "c" || k === "enter" && !onMines) onDone();
		else return;
		e.preventDefault();
	};
	(0, import_react.useEffect)(() => {
		const onKey = (e) => keys.current(e);
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	const won = summary.result === "won";
	const title = raid ? raid.title : won ? "Victory!" : summary.result === "lost" ? "A rest is needed" : "Back safe";
	const rewards = [
		{
			cls: "gold",
			text: `+${summary.gold} gold`,
			show: summary.gold > 0
		},
		{
			cls: "banners",
			text: `+${raid?.banners ?? 0} ${raid?.banners === 1 ? "Banner" : "Banners"}`,
			show: (raid?.banners ?? 0) > 0
		},
		{
			cls: "followers",
			text: `+${summary.followers} followers`,
			show: summary.followers > 0
		},
		{
			cls: "fame",
			text: `+${fame} fame`,
			show: fame > 0
		}
	].filter((r) => r.show);
	const step = (i) => ({ "--d": `${(1.3 + i * .35).toFixed(2)}s` });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `cq-vstage ${won ? "is-won" : "is-plain"} ${art?.wide ? "" : "is-bare"}`,
		"aria-label": "Fight results",
		children: [
			art?.wide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "cq-vstage__pic",
				src: art.wide,
				srcSet: art.small && art.small !== art.wide ? `${art.small} 800w, ${art.wide} 1600w` : void 0,
				sizes: "(max-width: 1100px) 100vw, 1100px",
				alt: ""
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-vstage__glow",
				"aria-hidden": "true"
			}),
			won && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-vstage__rays",
				"aria-hidden": "true"
			}),
			raid?.rain,
			top,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "cq-vstage__title",
				children: title
			}),
			best && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `cq-vbest ${best.isNew ? "is-new" : ""}`,
				role: "status",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-vbest__burst",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-vbest__label",
						children: "Best hit"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
						className: "cq-vbest__num",
						children: [best.best.amount, "!"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-vbest__text",
						children: best.best.text
					}),
					best.isNew ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-vbest__new",
						children: "★ Your best hit today! ★"
					}) : best.before && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cq-vbest__old",
						children: ["Today's best is still ", best.before.amount]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-vstage__pops",
				"aria-hidden": "true",
				children: [summary.gold > 0 && COINS.map(([x, y], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cq-vcoin",
					style: {
						"--x": `${x}%`,
						"--y": `${y}%`,
						"--i": i
					}
				}, i)), rewards.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `cq-vpop cq-vpop--${r.cls}`,
					style: step(members.length + i),
					children: r.text
				}, r.cls))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "cq-vstage__clan",
				children: members.map((m, i) => {
					const pic = memberArt(m.race, m.cls, lookOf(m)) ?? memberThumb(m.race, m.cls, lookOf(m));
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: m.knockedOut && !raid ? "is-out" : void 0,
						style: step(i),
						children: [
							!raid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "cq-vxp",
								"aria-hidden": "true",
								children: [
									"+",
									summary.xp[i],
									" XP"
								]
							}),
							summary.levels[i] > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "cq-vlevel",
								"aria-hidden": "true",
								children: "Level up!"
							}),
							pic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								className: "cq-vstage__hero",
								src: pic,
								alt: ""
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
								race: m.race,
								cls: m.cls,
								look: lookOf(m),
								scale: 6
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "cq-vstage__name",
								children: m.name
							}),
							!raid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sr-only",
								children: [
									m.name,
									": +",
									summary.xp[i],
									" experience",
									summary.levels[i] > 0 && `. Level up! Now level ${m.level}`
								]
							})
						]
					}, m.name);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-vstage__foot",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cq-vstage__sum",
					style: step(members.length + rewards.length),
					children: rewards.length ? rewards.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: `cq-vchip cq-vchip--${r.cls}`,
						children: r.text
					}, r.cls)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No gold this time." })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cq-vstage__row",
					children: [onMines && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "cq-btn cq-btn--hot",
						autoFocus: true,
						onClick: onMines,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }), " Back to the Mines"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: onMines ? "cq-btn" : "cq-btn cq-btn--hot",
						autoFocus: !onMines,
						onClick: onDone,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: onMines ? "C" : "Enter" }), " Back to the clan"]
					})]
				})]
			})
		]
	}), extra] });
}
//#endregion
//#region src/games/clans/VillageRaids.tsx
/**
* Village Raids (docs/CLANS-PVP-PLAN.md; whole school since play anyone stage 5): pick a rival (the three closest in
* strength are shown big, with a traffic light; then my class, then the rest of the school with a search), answer the
* siege question, watch the siege, then the heroes fight (Fight.tsx). This week's whole-school Banners board sits beside
* the rivals. Display only: the rules are shared/clans/raids.ts, and the server (or, on the test page, the very
* same rules in places.ts) decides everything. Clans are shown by name only, never a pupil.
*/
var pct$1 = (x) => Math.round(x * 100);
var R = CONFIG.classRaids;
function VillageRaids({ session, ask, onStart, onFight, onBack, onDuels }) {
	const [list, setList] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)("");
	const [say, setSay] = (0, import_react.useState)("");
	const [phase, setPhase] = (0, import_react.useState)({ t: "list" });
	const raidsOn = session.raidsOn !== false;
	const e = empireOf(session.clan);
	const load = () => {
		setFailed("");
		if (!ask) return setList(pretendRaidList(session));
		ask({ type: "raidTargets" }).then((reply) => {
			if (reply.ok && reply.result.type === "raidTargets") setList({
				targets: reply.result.targets,
				board: reply.result.board,
				left: reply.result.left
			});
			else setFailed(reply.ok ? "We could not get the list." : reply.say);
		}, () => setFailed("We couldn't reach the server for the list. Please try again."));
	};
	(0, import_react.useEffect)(load, [ask ? 0 : session]);
	const begin = async (rival, skipped) => {
		setPhase({ t: "working" });
		setSay("");
		const go = await onStart(rival.id).catch(() => ({
			ok: false,
			say: "We couldn't reach the server, so the raid didn't start. Please try again."
		}));
		if (!go.ok) {
			setSay(go.say);
			setPhase({ t: "list" });
			return load();
		}
		if (go.resumed) return onFight(go.open);
		setPhase({
			t: "siege",
			rival,
			go,
			skipped
		});
	};
	const pick = (rival) => {
		if (ask) setPhase({
			t: "ask",
			rival
		});
		else begin(rival, true);
	};
	if (phase.t === "ask") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "cq-place",
		"aria-label": "The siege question",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LadderAsk, {
			kind: "raid",
			ask,
			title: "Storm the walls!",
			note: `A right answer makes your army hit ${pct$1(R.siege.rightBoost - 1)}% harder. No timer, nothing lost.`,
			onDone: () => void begin(phase.rival, false),
			onSkip: () => void begin(phase.rival, true)
		})
	});
	if (phase.t === "working") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "cq-place cq-march",
		"aria-label": "Village Raids",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			role: "status",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				children: "⚔️"
			}), " Marching to the village…"]
		})
	});
	if (phase.t === "siege") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RaidSiegeStage, {
		name: phase.rival.name,
		breach: phase.go.breach,
		tower: phase.go.tower,
		right: phase.go.right,
		skipped: phase.skipped,
		onFight: () => onFight(phase.go.open)
	});
	const left = list?.left ?? Math.max(0, R.perDay - e.raidsToday);
	const suggested = list?.targets.filter((t) => t.suggested) ?? [];
	const others = list?.targets.filter((t) => !t.suggested) ?? [];
	const rival = (t, big) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		big && bannerArt(t.name) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "cq-rival__banner",
			src: bannerArt(t.name),
			alt: ""
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "cq-rival__name",
			children: [t.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassTag, { player: t })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `cq-light cq-light--${t.light}`,
			children: LIGHT_NAMES[t.light]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: big ? "cq-btn cq-btn--hot" : "cq-btn",
			disabled: t.raided || left === 0,
			onClick: () => pick(t),
			"aria-label": `Raid the ${t.name} clan (${LIGHT_NAMES[t.light]})`,
			children: t.raided ? "Raided today" : "Raid!"
		})
	] });
	const rivalClass = (t, big) => `cq-rival cq-rival--${t.light} ${big ? "cq-rival--big" : ""} ${t.raided ? "is-raided" : ""}`;
	let body;
	if (!raidsOn) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "cq-panel",
		role: "status",
		children: "Your teacher has switched Village Raids off for now. You can still raid the computer kingdoms."
	});
	else if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-panel",
		role: "alert",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: failed }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "cq-btn cq-btn--hot",
			onClick: load,
			children: "Try again"
		})]
	});
	else if (!list) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "status",
		children: "Looking for villages…"
	});
	else body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-raids",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Embers, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-panel cq-raids__rivals",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: left > 0 ? `Pick a village to raid: ${left} ${left === 1 ? "raid" : "raids"} left today` : `That's all ${R.perDay} raids for today. Come back tomorrow!` }),
					list.targets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "There are no other clans to raid yet." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "cq-rivals",
						children: suggested.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: rivalClass(t, true),
							children: rival(t, true)
						}, t.id))
					}), others.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "cq-rivals__more",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", { children: [
							"More villages to raid (",
							others.length,
							")"
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolPlayerList, {
							people: others,
							onStar: starClan,
							label: "More villages to raid",
							searchLabel: "Find a clan or class",
							listClassName: "cq-rivals cq-rivals--small",
							row: (t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: rivalClass(t, false),
								children: rival(t, false)
							})
						})]
					})] }),
					say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-warn",
						role: "alert",
						children: say
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Nobody loses anything." }),
							" A win earns ",
							R.reward.won.gold,
							" gold and ",
							R.reward.won.banners,
							" Banners (",
							R.reward.wonTough.gold,
							" and ",
							R.reward.wonTough.banners,
							" against a Tough one); a loss still earns ",
							R.reward.lost.gold,
							" gold and ",
							R.reward.lost.banners,
							" Banner. When your village holds off a raid, you earn ",
							R.reward.held.gold,
							" gold and ",
							R.reward.held.banners,
							" Banners."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-soft",
						children: [
							"Your ",
							BUILDING_NAMES.forge,
							" and army break their walls. Their ",
							BUILDING_NAMES.walls,
							" and ",
							BUILDING_NAMES.tower,
							" fight back. Your ",
							BUILDING_NAMES.strongroom,
							" adds gold to every raid."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-panel cq-raids__board",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Banners this week" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "cq-board",
						children: list.board.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: r.me ? "is-me" : void 0,
							style: { "--i": i },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cq-board__place",
									children: r.place
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "cq-board__name",
									children: [r.name, r.me ? " (you)" : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "cq-board__count",
									children: [
										r.banners,
										" ",
										r.banners === 1 ? "Banner" : "Banners"
									]
								})
							]
						}, `${r.place}-${r.name}`))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-soft",
						children: "The top clans in the whole school. The board starts again every Monday."
					})
				]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-place",
		"aria-label": "Village Raids",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-place__head",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Village Raids" }),
				onDuels && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cq-btn cq-btn--hot",
					onClick: onDuels,
					children: "⚔️ Live duels"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to My Village"
				})
			]
		}), body]
	});
}
//#endregion
//#region shared/clans/duel.ts
var DUEL_MOVES = [
	"charge",
	"volley",
	"shield"
];
var DUEL_MOVE_INFO = {
	charge: {
		name: "Charge",
		icon: "🐎",
		beats: "volley",
		verb: "rides down"
	},
	volley: {
		name: "Volley",
		icon: "🏹",
		beats: "shield",
		verb: "rains over"
	},
	shield: {
		name: "Shield Wall",
		icon: "🛡️",
		beats: "charge",
		verb: "stops"
	}
};
/** What each village level adds (levels top out at 5, the Church at 3). */
var DUEL_BONUS = {
	forgePer: .04,
	wallsPer: .04,
	barracksHp: 2,
	towerHit: 2,
	churchHeal: 3
};
var villageOf = (levels) => {
	const n = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
	const l = levels ?? {};
	return {
		forge: n(l.forge, 5),
		walls: n(l.walls, 5),
		barracks: n(l.barracks, 5),
		tower: n(l.tower, 5),
		church: n(l.church, 3),
		strongroom: n(l.strongroom, 5)
	};
};
var startHp = (v) => 60 + v.barracks * DUEL_BONUS.barracksHp;
function duelClashOf(a, b) {
	if (a === b) return "tie";
	if (!a) return 1;
	if (!b) return 0;
	return DUEL_MOVE_INFO[a].beats === b ? 0 : 1;
}
/** How hard a clan's pick hits, with its Forge, against the other clan's Walls. */
function duelHit(pick, result, mine, theirs) {
	if (!pick.move) return 0;
	const base = pick.right ? 10 : 4;
	const clash = result === "win" ? base * 2 : result === "lose" ? base / 2 : base;
	return Math.max(1, Math.round(clash * (1 + mine.forge * DUEL_BONUS.forgePer) * (1 - theirs.walls * DUEL_BONUS.wallsPer)));
}
function newDuel(villages) {
	const max = [startHp(villages[0]), startHp(villages[1])];
	const opening = [villages[0].tower * DUEL_BONUS.towerHit, villages[1].tower * DUEL_BONUS.towerHit];
	return {
		opening,
		rounds: [],
		hp: [max[0] - opening[1], max[1] - opening[0]],
		max,
		healed: [false, false],
		over: false,
		winner: null
	};
}
/** Plays one round onto a duel that isn't over. */
function playDuelRound(state, picks, villages) {
	if (state.over) throw new Error("This duel is over");
	const clash = duelClashOf(picks[0].move, picks[1].move);
	const result = (side) => clash === "tie" ? "tie" : clash === side ? "win" : "lose";
	const hits = [duelHit(picks[0], result(0), villages[0], villages[1]), duelHit(picks[1], result(1), villages[1], villages[0])];
	const hp = [Math.max(0, state.hp[0] - hits[1]), Math.max(0, state.hp[1] - hits[0])];
	const healed = [...state.healed];
	const heals = [0, 0];
	for (const side of [0, 1]) {
		const heal = villages[side].church * DUEL_BONUS.churchHeal;
		if (!healed[side] && heal > 0 && hp[side] > 0 && hp[side] < state.max[side] / 2) {
			healed[side] = true;
			heals[side] = Math.min(heal, state.max[side] - hp[side]);
			hp[side] += heals[side];
		}
	}
	const rounds = [...state.rounds, {
		picks,
		clash,
		hits,
		heals,
		hp
	}];
	const knocked = hp[0] === 0 || hp[1] === 0;
	const share = (side) => hp[side] / state.max[side];
	const level = Math.abs(share(0) - share(1)) < 1e-9;
	const over = knocked || rounds.length >= 5 && !level || rounds.length >= 8;
	const winner = !over || level && !knocked ? null : hp[0] === 0 && hp[1] === 0 ? null : hp[1] === 0 ? 0 : hp[0] === 0 ? 1 : share(0) > share(1) ? 0 : 1;
	return {
		...state,
		rounds,
		hp,
		healed,
		over,
		winner
	};
}
function replayDuel(picks, villages) {
	return picks.reduce((s, p) => playDuelRound(s, p, villages), newDuel(villages));
}
/** "Charge rides down Volley!" */
function duelLine(a, b) {
	if (!a && !b) return "Nobody moved!";
	if (a === b) return `${DUEL_MOVE_INFO[a].name} against ${DUEL_MOVE_INFO[a].name}: a fair hit each!`;
	const w = duelClashOf(a, b) === 0 ? a : b;
	const l = w === a ? b : a;
	if (!l) return `${DUEL_MOVE_INFO[w].name}, and nothing to stop it!`;
	return `${DUEL_MOVE_INFO[w].name} ${DUEL_MOVE_INFO[w].verb} ${DUEL_MOVE_INFO[l].name}!`;
}
function readDuelMove(raw) {
	return typeof raw === "string" && DUEL_MOVES.includes(raw) ? raw : null;
}
var DUEL_PRIZE = {
	won: {
		gold: 40,
		banners: 3
	},
	lost: {
		gold: 15,
		banners: 1
	},
	draw: {
		gold: 25,
		banners: 2
	},
	strongroomGold: 5
};
/** What each side gets when a duel is played to the end. Nobody ever loses anything. */
function duelPrize(winner, villages) {
	const one = (side) => {
		const p = winner === null ? DUEL_PRIZE.draw : winner === side ? DUEL_PRIZE.won : DUEL_PRIZE.lost;
		return {
			gold: p.gold + villages[side].strongroom * DUEL_PRIZE.strongroomGold,
			banners: p.banners
		};
	};
	const a = one(0);
	const b = one(1);
	return {
		gold: [a.gold, b.gold],
		banners: [a.banners, b.banners]
	};
}
/** A practice rival's pick: any order, and a right answer about 7 times in 10. */
function computerDuelPick(rand) {
	return {
		move: DUEL_MOVES[Math.floor(rand() * 3) % 3],
		right: rand() < .7
	};
}
//#endregion
//#region shared/clans/duelServer.ts
/**
* Live Clan Duels, the server's side (rules in duel.ts; database in migration 20261117000400_clans_live_duels.sql). The same
* pattern as Dragon Maths' arena clashes (shared/lord/clashServer.ts): the browser only asks ("duel the Brave Owls", "yes",
* "Charge", "the clock ran out", "I'm leaving"); this works out who is asking from their sign-in, keeps each pick hidden in
* the database until both are in, and plays the round with the shared rules, saving "only if nothing changed since it looked".
*
*   duel-challenge  {other}               sends a challenge (same class only; `other` is the clan's hidden public id);
*   duel-answer     {duel, accept}        the classmate says yes (round 1 starts) or no;
*   duel-pick       {duel, round, move}   this round's order. Its maths is the clan's waiting `ask` for 'duel', marked by
*                                         `askCheck` already; each question powers one round only;
*   duel-times-up   {duel}                the round's time ran out (the server checks its own clock);
*   duel-leave      {duel}                calls off a challenge, or gives up (the other side wins, no prizes).
*
* Prizes only for a duel played to the end, for each pupil's first PAID_DUELS_PER_DAY a day: gold and Banners to both sides.
* Nobody ever loses gold, heroes, troops or buildings. Every reply carries the duel as it now is.
*/
var DUEL_CHALLENGE_MS = 3e4;
var DUEL_ROUND_MS = 6e4;
var DUEL_ROUND_GRACE_MS = 1500;
var duelOpen = (d) => d.status === "asked" || d.status === "playing";
var duelSeat = (d, player) => d.seat_a === player ? 0 : d.seat_b === player ? 1 : -1;
var duelVillages = (d) => [d.clans[0].village, d.clans[1].village];
var DUEL_SAY = {
	bad: "That couldn't be read.",
	busy: "That couldn't be done just now. Try again in a moment.",
	notYours: "That isn't your duel.",
	away: "That clan isn't in Clan Quest right now.",
	otherClass: "That player's class isn't playing other classes right now.",
	inDuel: "One of you is already in a duel. Try again when it's over.",
	off: "Live duels are switched off for now. You can still practise against a computer clan!",
	noClan: "You both need a clan first.",
	late: "That challenge has run out.",
	notStarted: "The duel hasn't started yet.",
	over: "This duel has already ended.",
	changed: "The duel changed just then. Have another look.",
	round: "That round's already been played.",
	notYet: "There's still time on the clock.",
	stopped: "Your teacher has switched live duels off, so this duel has stopped."
};
var ok = (body) => ({
	status: 200,
	body
});
var no = (status, error, extra = {}) => ({
	status,
	body: {
		error,
		...extra
	}
});
var failed = (o) => o.why === "refused" ? no(400, DUEL_SAY.bad) : no(503, DUEL_SAY.busy);
var isId = (v) => Number.isSafeInteger(v) && v >= 1;
async function afterRound(s, d, picks, missed) {
	const villages = duelVillages(d);
	let state;
	try {
		state = playDuelRound(replayDuel(d.rounds, villages), picks, villages);
	} catch {
		return no(409, DUEL_SAY.over, {
			code: "over",
			duel: d
		});
	}
	const rounds = [...d.rounds, picks];
	if (!state.over) {
		const saved = await s.duelRound(d.id, d.version, rounds, missed, s.now() + DUEL_ROUND_MS);
		if (!saved.ok) return failed(saved);
		if (!saved.value) return no(409, DUEL_SAY.changed, { code: "changed" });
		return ok({ duel: saved.value });
	}
	const prize = duelPrize(state.winner, villages);
	const ended = await s.duelEnd(d.id, d.version, "done", "finished", state.winner, null, rounds, prize.gold, prize.banners, 3);
	if (!ended.ok) return failed(ended);
	if (!ended.value) return no(409, DUEL_SAY.changed, { code: "changed" });
	return ok({ duel: ended.value });
}
async function handleDuel(s, player, action, body) {
	if (action === "duel-challenge") {
		if (typeof body.other !== "string" || body.other.length < 1 || body.other.length > 64) return no(400, DUEL_SAY.bad);
		const r = await s.duelChallenge(player, body.other, DUEL_CHALLENGE_MS);
		if (!r.ok) return failed(r);
		const why = r.value.result;
		if (why !== "ok" || r.value.duel === null) return no(409, why === "away" ? DUEL_SAY.away : why === "class" ? DUEL_SAY.otherClass : why === "busy" ? DUEL_SAY.inDuel : why === "off" ? DUEL_SAY.off : why === "no-clan" ? DUEL_SAY.noClan : DUEL_SAY.bad, { code: why });
		const loaded = await s.duelLoad(r.value.duel);
		if (!loaded.ok || !loaded.value) return no(503, DUEL_SAY.busy);
		return ok({ duel: loaded.value.duel });
	}
	if (!isId(body.duel)) return no(400, DUEL_SAY.bad);
	const loaded = await s.duelLoad(body.duel);
	if (!loaded.ok) return failed(loaded);
	const seat = loaded.value ? duelSeat(loaded.value.duel, player) : -1;
	if (!loaded.value || seat < 0) return no(403, DUEL_SAY.notYours);
	const d = loaded.value.duel;
	const me = seat;
	const other = 1 - me;
	if ((!loaded.value.on[0] || !loaded.value.on[1]) && duelOpen(d)) {
		const playing = d.status === "playing";
		const ended = await s.duelEnd(d.id, d.version, playing ? "done" : "cancelled", playing ? "switched-off" : null, null, null, null, null, null, 3);
		if (!ended.ok) return failed(ended);
		return no(403, DUEL_SAY.stopped, {
			code: "off",
			duel: ended.value ?? d
		});
	}
	if (action === "duel-answer") {
		if (typeof body.accept !== "boolean") return no(400, DUEL_SAY.bad);
		const r = await s.duelAnswer(player, d.id, body.accept, DUEL_ROUND_MS);
		if (!r.ok) return failed(r);
		const { result, duel } = r.value;
		if (result === "not-yours") return no(403, DUEL_SAY.notYours);
		if (result === "late") return no(409, DUEL_SAY.late, {
			code: "late",
			duel
		});
		if (result === "busy") return no(409, DUEL_SAY.inDuel, {
			code: "busy",
			duel
		});
		return ok({ duel });
	}
	if (action === "duel-leave") {
		if (!duelOpen(d)) return ok({ duel: d });
		const ended = d.status === "playing" ? await s.duelEnd(d.id, d.version, "done", "left", other, me, null, null, null, 3) : await s.duelEnd(d.id, d.version, me === 1 ? "declined" : "cancelled", null, null, null, null, null, null, 3);
		if (!ended.ok) return failed(ended);
		if (!ended.value) return no(409, DUEL_SAY.changed, { code: "changed" });
		return ok({ duel: ended.value });
	}
	if (d.status === "asked") return no(409, DUEL_SAY.notStarted, {
		code: "not-started",
		duel: d
	});
	if (d.status !== "playing") return no(409, DUEL_SAY.over, {
		code: "over",
		duel: d
	});
	const round = d.rounds.length;
	if (round >= 8) return no(409, DUEL_SAY.over, {
		code: "over",
		duel: d
	});
	if (action === "duel-pick") {
		const move = readDuelMove(body.move);
		if (!move || body.round !== round) {
			if (Number.isInteger(body.round) && body.round < round) return no(409, DUEL_SAY.round, {
				code: "round",
				duel: d
			});
			return no(400, DUEL_SAY.bad);
		}
		const maths = await s.duelMaths(player);
		const r = await s.duelPick(player, d.id, round, move, maths.right, maths.askNo);
		if (!r.ok) return failed(r);
		const { result, picks } = r.value;
		const now = r.value.duel ?? d;
		if (result === "not-yours") return no(403, DUEL_SAY.notYours);
		if (result === "over") return no(409, DUEL_SAY.over, {
			code: "over",
			duel: now
		});
		if (result === "round") return no(409, DUEL_SAY.round, {
			code: "round",
			duel: now
		});
		if (result === "late") return no(409, DUEL_SAY.late, {
			code: "late",
			duel: now
		});
		if (result === "ok" && picks?.[0] && picks[1]) return afterRound(s, now, [picks[0], picks[1]], [0, 0]);
		return ok({
			duel: now,
			picked: true
		});
	}
	const left = Date.parse(d.deadline) + DUEL_ROUND_GRACE_MS - s.now();
	if (!(left <= 0)) return no(409, DUEL_SAY.notYet, {
		code: "not-yet",
		secondsLeft: Number.isFinite(left) ? Math.ceil(left / 1e3) : 60,
		duel: d
	});
	const got = await s.duelRoundPicks(d.id, round);
	if (!got.ok) return failed(got);
	const picks = [got.value[0] ?? {
		move: null,
		right: false
	}, got.value[1] ?? {
		move: null,
		right: false
	}];
	const missed = [got.value[0] ? 0 : d.missed[0] + 1, got.value[1] ? 0 : d.missed[1] + 1];
	const gone = [0, 1].filter((i) => missed[i] >= 2);
	if (gone.length > 0) {
		const winner = gone.length === 1 ? 1 - gone[0] : null;
		const ended = await s.duelEnd(d.id, d.version, "done", "timeouts", winner, gone.length === 1 ? gone[0] : null, [...d.rounds, picks], null, null, 3);
		if (!ended.ok) return failed(ended);
		if (!ended.value) return no(409, DUEL_SAY.changed, { code: "changed" });
		return ok({ duel: ended.value });
	}
	return afterRound(s, d, picks, missed);
}
//#endregion
//#region src/games/clans/Duels.tsx
/**
* Live Clan Duels (docs/CLANS-PVP-PLAN.md stage 2): the Duel Arena (classmates' clans here, practice clans, how it works on
* three painted cards), the challenge that pops up on any screen, waiting for a yes, and the duel itself on the tournament
* field painting. The server plays every round of a live duel (shared/clans/duelServer.ts); a practice duel is played here
* with the very same rules and pays nothing. No chat: three cheers at the end. Clans are shown by name, never a pupil.
*
* Each new round plays out in two beats: both orders' painted cards slam in from the sides and clash (the winner glows,
* the loser cracks), then both clans swing and the hits pop. James, 17 Nov 2026: flashy and immersive.
*/
var DUEL_CHEERS = [
	{
		id: "good-fight",
		label: "👏 Good fight!"
	},
	{
		id: "well-played",
		label: "⭐ Well played!"
	},
	{
		id: "again",
		label: "⚔️ Again sometime?"
	}
];
var cheerWords = (c) => DUEL_CHEERS.find((x) => x.id === c)?.label ?? null;
var CARDS_MS = 1200;
/** Computer clans for practice duels: a gentle one, a fair one and a tough one. */
var PRACTICE = [
	{
		name: "Sleepy Badgers",
		light: "Gentle",
		clan: {
			heroes: [
				{
					race: "Halfling",
					cls: "Healer"
				},
				{
					race: "Human",
					cls: "Pirate"
				},
				{
					race: "Imp",
					cls: "Warrior"
				},
				{
					race: "Elf",
					cls: "Wizard"
				}
			],
			village: villageOf({})
		}
	},
	{
		name: "Stone Bears",
		light: "Fair",
		clan: {
			heroes: [
				{
					race: "Dwarf",
					cls: "Knight"
				},
				{
					race: "Human",
					cls: "Healer"
				},
				{
					race: "Half-Elf",
					cls: "Sorcerer"
				},
				{
					race: "Orc",
					cls: "Barbarian"
				}
			],
			village: villageOf({
				forge: 2,
				walls: 2,
				barracks: 2,
				tower: 1,
				church: 1
			})
		}
	},
	{
		name: "Storm Dragons",
		light: "Tough",
		clan: {
			heroes: [
				{
					race: "Minotaur",
					cls: "Warrior"
				},
				{
					race: "Muya",
					cls: "Necromancer"
				},
				{
					race: "Orc",
					cls: "Samurai"
				},
				{
					race: "Dwarf",
					cls: "Knight"
				}
			],
			village: villageOf({
				forge: 5,
				walls: 4,
				barracks: 5,
				tower: 4,
				church: 3
			})
		}
	}
];
/** Seconds until a deadline by the server's clock, ticking. */
function useSecondsTo(deadline, serverNow) {
	const [, setTick] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!deadline) return;
		const t = window.setInterval(() => setTick((n) => n + 1), 1e3);
		return () => window.clearInterval(t);
	}, [deadline]);
	if (!deadline) return null;
	return Math.max(0, Math.ceil((Date.parse(deadline) - serverNow()) / 1e3));
}
var myDuelClan = (session) => ({
	heroes: session.clan.members.map((m) => ({
		race: m.race,
		cls: m.cls,
		look: lookOf(m)
	})),
	village: villageOf(empireOf(session.clan).levels)
});
/** What each village level does in a duel, as short lines (only the ones this clan has). */
function bonusLines(v) {
	const lines = [];
	if (v.forge) lines.push(`${BUILDING_NAMES.forge} ${v.forge}: hits ${v.forge * 4}% harder`);
	if (v.walls) lines.push(`${BUILDING_NAMES.walls} ${v.walls}: takes ${v.walls * 4}% less`);
	if (v.barracks) lines.push(`${BUILDING_NAMES.barracks} ${v.barracks}: +${v.barracks * 2} strength`);
	if (v.tower) lines.push(`${BUILDING_NAMES.tower} ${v.tower}: fires ${v.tower * 2} first`);
	if (v.church) lines.push(`${BUILDING_NAMES.church} ${v.church}: heals ${v.church * 3} once`);
	return lines;
}
/** The circle, on three painted cards. */
function DuelCards({ onPick, disabled = false, compact = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `cq-dcards${compact ? " is-compact" : ""}${onPick ? " is-pick" : ""}`,
		role: onPick ? "group" : void 0,
		"aria-label": onPick ? "Pick your order" : "What beats what",
		children: DUEL_MOVES.map((m, i) => {
			const info = DUEL_MOVE_INFO[m];
			const art = duelArt(m).small;
			const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cq-dcard__pic",
					style: art ? { "--cq-dcard": `url(${art})` } : void 0,
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: info.icon })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cq-dcard__name",
					children: info.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
					className: "cq-dcard__beats",
					children: [
						info.verb,
						" ",
						DUEL_MOVE_INFO[info.beats].name
					]
				})
			] });
			return onPick ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `cq-dcard cq-dcard--${m}`,
				"data-key": i + 1,
				disabled,
				autoFocus: i === 0,
				onClick: () => onPick(m),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(i + 1) }), body]
			}, m) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `cq-dcard cq-dcard--${m}`,
				children: body
			}, m);
		})
	});
}
/** The duel itself, on the tournament field: fills the screen. Used for live and practice duels alike. */
function DuelStage({ myName, theirName, clans, seat, rounds, waiting, onPick, prize, note, ending, buttons, onLeave, secondsLeft, tries = 0, theirCheer, problem, computer }) {
	const other = seat === 0 ? 1 : 0;
	const villages = (0, import_react.useMemo)(() => [clans[0].village, clans[1].village], [clans]);
	const still = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	const [shown, setShown] = (0, import_react.useState)(still ? rounds.length : 0);
	const [beat, setBeat] = (0, import_react.useState)(null);
	const [picked, setPicked] = (0, import_react.useState)(null);
	const [opening, setOpening] = (0, import_react.useState)(!still && rounds.length === 0);
	const timers = (0, import_react.useRef)([]);
	(0, import_react.useEffect)(() => {
		if (!opening) return;
		const t = window.setTimeout(() => setOpening(false), 2200);
		return () => window.clearTimeout(t);
	}, [opening]);
	(0, import_react.useEffect)(() => {
		if (shown >= rounds.length) return;
		if (still) {
			setShown(rounds.length);
			setBeat(null);
			return;
		}
		setBeat("cards");
		timers.current = [window.setTimeout(() => setBeat("hits"), CARDS_MS), window.setTimeout(() => {
			setBeat(null);
			setShown((n) => n + 1);
		}, 2700)];
		return () => timers.current.forEach((t) => window.clearTimeout(t));
	}, [
		rounds.length,
		shown,
		still
	]);
	(0, import_react.useEffect)(() => setPicked(null), [rounds.length, tries]);
	const revealing = beat !== null ? rounds[shown] : null;
	const state = (0, import_react.useMemo)(() => replayDuel(rounds.slice(0, shown + (beat === "hits" ? 1 : 0)), villages), [
		rounds,
		shown,
		beat,
		villages
	]);
	const whole = (0, import_react.useMemo)(() => replayDuel(rounds, villages), [rounds, villages]);
	const done = !!ending || whole.over && shown >= rounds.length;
	const won = ending ? !!ending.won : whole.winner === seat;
	const draw = !ending && whole.over && whole.winner === null;
	const round = beat ? shown + 1 : rounds.length + 1;
	const last = beat === "hits" ? state.rounds[state.rounds.length - 1] : null;
	const clashWin = revealing ? revealing[seat].move === revealing[other].move ? "tie" : replayDuel([revealing], villages).rounds[0].clash === seat ? "me" : "them" : null;
	function pick(move) {
		if (waiting || picked || beat || done) return;
		setPicked(move);
		onPick(move);
	}
	const title = ending?.title ?? (draw ? "A draw!" : won ? "Victory!" : "Not this time");
	const line = ending?.line ?? (draw ? "Neither clan could win it. Well fought!" : won ? `Your clan beat the ${theirName}!` : `The ${theirName} won this one. Well fought!`);
	const said = revealing && beat === "hits" && last ? `${duelLine(revealing[seat].move, revealing[other].move)} You hit for ${last.hits[seat]}, the ${theirName} hit for ${last.hits[other]}.` : done ? `${title} ${line}` : waiting || picked ? `Waiting for the ${theirName}.` : `Round ${round}. Pick your order.`;
	const field = sceneArt("duel-field").wide;
	const bar = (side) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "cq-dbar",
		role: "img",
		"aria-label": `${state.hp[side]} of ${state.max[side]} strength`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cq-dbar__fill",
			style: { width: `${Math.round(100 * state.hp[side] / state.max[side])}%` }
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cq-dbar__num",
			children: state.hp[side]
		})]
	});
	const team = (side, mine) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: `cq-dteam cq-dteam--${mine ? "me" : "them"}${last && last.hits[mine ? other : seat] > 0 ? " is-hit" : ""}${done && (mine ? !won && !draw : won) ? " is-down" : ""}`,
		"aria-hidden": "true",
		children: clans[side].heroes.slice(0, 4).map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			style: { "--i": i },
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
				race: h.race,
				cls: h.cls,
				look: isLook(h.look) ? h.look : LOOKS$1[i % LOOKS$1.length],
				scale: 7
			})
		}, i))
	});
	const card = (move, side) => {
		const art = move ? duelArt(move).small : void 0;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `cq-dclash__card cq-dclash__card--${side} is-${clashWin === "tie" ? "tie" : clashWin === side ? "win" : "lose"}`,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cq-dclash__art",
				style: art ? { "--cq-dcard": `url(${art})` } : void 0,
				children: move ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: DUEL_MOVE_INFO[move].icon }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "💤" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cq-dclash__name",
				children: move ? DUEL_MOVE_INFO[move].name : "No order"
			})]
		}, `${side}${shown}`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `cq-duel${done ? ` is-over is-${won ? "won" : draw ? "draw" : "lost"}` : ""}${beat === "hits" ? " is-impact" : ""}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `Duel: your clan against the ${theirName}`,
		style: field ? { "--cq-duel-back": `url(${field})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Embers, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-duel__hud",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cq-duel__side cq-duel__side--me",
						children: [bannerArt(myName) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							className: "cq-duel__banner",
							src: bannerArt(myName),
							alt: ""
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "cq-duel__name",
							children: myName
						}), bar(seat)] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cq-duel__round",
						"aria-hidden": "true",
						children: [!done && (round <= 5 ? `Round ${round} of 5` : "Extra round!"), !done && secondsLeft != null && !waiting && !picked && !beat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
							className: secondsLeft <= 10 ? "is-low" : void 0,
							children: [secondsLeft, "s"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cq-duel__side cq-duel__side--them",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "cq-duel__name",
							children: [theirName, computer ? " (practice)" : ""]
						}), bar(other)] }), bannerArt(theirName) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							className: "cq-duel__banner",
							src: bannerArt(theirName),
							alt: ""
						})]
					})
				]
			}),
			opening && (state.opening[0] > 0 || state.opening[1] > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-duel__opening",
				role: "status",
				children: [
					"🏹 The Towers fire first! ",
					state.opening[seat] > 0 ? `Yours hits for ${state.opening[seat]}. ` : "",
					state.opening[other] > 0 ? `Theirs hits for ${state.opening[other]}.` : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-duel__middle",
				children: [
					revealing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cq-dclash",
						children: [
							card(revealing[seat].move, "me"),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "cq-dclash__flash",
								"aria-hidden": "true"
							}),
							card(revealing[other].move, "them"),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `cq-dclash__line is-${clashWin}`,
								"aria-hidden": "true",
								children: duelLine(revealing[seat].move, revealing[other].move)
							})
						]
					}),
					last && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "cq-dfloat cq-dfloat--them",
							"aria-hidden": "true",
							children: ["−", last.hits[seat]]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "cq-dfloat cq-dfloat--me",
							"aria-hidden": "true",
							children: ["−", last.hits[other]]
						}),
						last.heals[seat] > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "cq-dfloat cq-dfloat--heal cq-dfloat--me",
							"aria-hidden": "true",
							children: ["⛪ +", last.heals[seat]]
						}),
						last.heals[other] > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "cq-dfloat cq-dfloat--heal cq-dfloat--them",
							"aria-hidden": "true",
							children: ["⛪ +", last.heals[other]]
						})
					] }),
					!revealing && !done && (waiting || picked) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-duel__think",
						"aria-hidden": "true",
						children: picked ? `${DUEL_MOVE_INFO[picked].icon} Your ${DUEL_MOVE_INFO[picked].name} is ready…` : "Your order is ready…"
					}),
					done && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cq-duel__end",
						children: [
							won && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BannerRain, {
								clan: myName,
								count: prize?.banners ?? 3
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "cq-duel__title",
								children: title
							}),
							line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "cq-duel__line",
								children: line
							}),
							prize && (prize.gold > 0 || prize.banners > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "cq-duel__prize",
								children: [prize.gold > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "cq-vchip cq-vchip--gold",
									children: [
										"+",
										prize.gold,
										" gold"
									]
								}), prize.banners > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "cq-vchip cq-vchip--banners",
									children: [
										"+",
										prize.banners,
										" ",
										prize.banners === 1 ? "Banner" : "Banners"
									]
								})]
							}),
							note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "cq-duel__line cq-soft",
								children: note
							}),
							theirCheer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "cq-duel__cheer",
								children: [
									"The ",
									theirName,
									": “",
									theirCheer,
									"”"
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-duel__floor",
				children: [team(seat, true), team(other, false)]
			}),
			problem && !done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-duel__problem",
				role: "alert",
				children: problem
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sr-only",
				"aria-live": "polite",
				children: said
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-duel__bar",
				role: "group",
				"aria-label": done ? "Next" : "Pick your order",
				children: done ? buttons : waiting || picked || beat ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cq-duel__wait",
					role: "status",
					children: beat ? "" : `Waiting for the ${theirName}…`
				}), !beat && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cq-btn",
					onClick: onLeave,
					children: "Give up"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuelCards, { onPick: pick }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cq-btn cq-duel__leave",
					onClick: onLeave,
					children: "Give up"
				})] })
			})
		]
	});
}
/** Another clan's challenge, over whatever screen is showing. */
function DuelAskBanner({ duels, onYes }) {
	const first = duels.asks[0];
	const left = useSecondsTo(first?.deadline ?? null, duels.serverNow);
	if (!first || left === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-dask",
		role: "alertdialog",
		"aria-label": `The ${first.from} clan challenges you`,
		children: [
			bannerArt(first.from) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "cq-dask__banner",
				src: bannerArt(first.from),
				alt: ""
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"⚔️ The ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: first.from }),
				" clan challenges you to a duel!",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
					"Charge, Volley or Shield Wall. ",
					left,
					"s to answer."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cq-btn cq-btn--hot",
				autoFocus: true,
				onClick: () => onYes(first.duel),
				children: "Duel!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cq-btn",
				onClick: () => {
					duels.forget(first.duel);
					duels.send({
						action: "duel-answer",
						duel: first.duel,
						accept: false
					});
				},
				children: "Not now"
			})
		]
	});
}
function endingOf(d, seat, them) {
	const other = seat === 0 ? 1 : 0;
	switch (d.ending) {
		case "left": return d.leaver === seat ? {
			title: "You gave up",
			line: `The ${them} win this one. Nothing is lost.`
		} : {
			title: "Victory!",
			line: `The ${them} gave up. No prizes this time.`,
			won: true
		};
		case "timeouts":
			if (d.leaver === seat) return {
				title: "Time ran out",
				line: "You missed two rounds, so the duel ended. Nothing is lost."
			};
			if (d.leaver === other) return {
				title: "Victory!",
				line: `The ${them} stopped playing. No prizes this time.`,
				won: true
			};
			return {
				title: "Duel over",
				line: "Nobody gave an order for two rounds."
			};
		case "switched-off": return {
			title: "Duel stopped",
			line: "Your teacher has switched live duels off for now."
		};
		case "idle": return {
			title: "Duel over",
			line: "Nobody played for a while."
		};
		default: return null;
	}
}
/** A live duel with another clan. The order is sent after the round's maths question (the server marks it). */
function LiveDuel({ duel: d, duels, ask, onBack }) {
	const seat = d.seat_a === duels.me ? 0 : 1;
	const other = seat === 0 ? 1 : 0;
	const myName = seat === 0 ? d.name_a : d.name_b;
	const themName = seat === 0 ? d.name_b : d.name_a;
	const round = d.rounds.length;
	const [sentFor, setSentFor] = (0, import_react.useState)(null);
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [tries, setTries] = (0, import_react.useState)(0);
	const [problem, setProblem] = (0, import_react.useState)(null);
	const left = useSecondsTo(d.status === "playing" ? d.deadline : null, duels.serverNow);
	const ended = d.status !== "playing";
	const send = async (move) => {
		setAsking(null);
		setSentFor(round);
		const r = await duels.send({
			action: "duel-pick",
			duel: d.id,
			round,
			move
		});
		if (!r.ok && r.code !== "round" && r.code !== "over") {
			setSentFor(null);
			setTries((n) => n + 1);
			setProblem(r.message);
		}
	};
	const onPick = (move) => {
		setProblem(null);
		if (ask) setAsking(move);
		else send(move);
	};
	const myCheer = d.cheers[seat];
	const paidNothing = d.ending === "finished" && d.gold[seat] === 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuelStage, {
		myName,
		theirName: themName,
		clans: d.clans,
		seat,
		rounds: d.rounds,
		waiting: !ended && (sentFor === round || asking !== null),
		onPick,
		prize: {
			gold: d.gold[seat],
			banners: d.banners[seat]
		},
		note: paidNothing ? "No prizes this time: you’ve had your prize duels for today." : void 0,
		ending: ended ? endingOf(d, seat, themName) : null,
		secondsLeft: left,
		tries,
		problem,
		theirCheer: cheerWords(d.cheers[other]),
		onLeave: () => void duels.send({
			action: "duel-leave",
			duel: d.id
		}),
		buttons: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [myCheer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "cq-duel__said",
			children: ["You said: ", cheerWords(myCheer)]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cq-duel__cheers",
			role: "group",
			"aria-label": "Cheer",
			children: DUEL_CHEERS.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cq-btn",
				onClick: () => void duels.cheer(x.id),
				children: x.label
			}, x.id))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			"data-key": "enter",
			type: "button",
			className: "cq-btn cq-btn--hot",
			autoFocus: true,
			onClick: () => {
				duels.forget(d.id);
				onBack();
			},
			children: "Back to the Duel Arena"
		})] })
	}, d.id), asking && ask && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cq-duel__ask",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LadderAsk, {
			kind: "duel",
			ask,
			title: `Power up your ${DUEL_MOVE_INFO[asking].name}!`,
			note: "A right answer is a full hit. A wrong one is only a graze. No timer on the question.",
			onDone: () => void send(asking),
			onSkip: () => void send(asking)
		})
	})] });
}
/** A practice duel against a computer clan, played here with the same rules. Pays nothing. */
function PracticeDuel({ session, rival, ask, onBack }) {
	const clans = (0, import_react.useMemo)(() => [myDuelClan(session), rival.clan], [session, rival]);
	const [rounds, setRounds] = (0, import_react.useState)([]);
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [game, setGame] = (0, import_react.useState)(0);
	const play = (move, right) => {
		setAsking(null);
		window.setTimeout(() => setRounds((r) => replayDuel(r, [clans[0].village, clans[1].village]).over ? r : [...r, [{
			move,
			right
		}, computerDuelPick(Math.random)]]), 600);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuelStage, {
		myName: session.clan.name,
		theirName: rival.name,
		clans,
		seat: 0,
		rounds,
		computer: true,
		waiting: asking !== null,
		onPick: (m) => ask ? setAsking(m) : play(m, true),
		note: "Practice duel: no prizes, nothing lost.",
		onLeave: onBack,
		buttons: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			"data-key": "enter",
			type: "button",
			className: "cq-btn cq-btn--hot",
			autoFocus: true,
			onClick: () => {
				setRounds([]);
				setGame((g) => g + 1);
			},
			children: "Duel again"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			"data-key": "esc",
			type: "button",
			className: "cq-btn",
			onClick: onBack,
			children: "Back to the Duel Arena"
		})] })
	}, game), asking && ask && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cq-duel__ask",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LadderAsk, {
			kind: "duel",
			ask,
			title: `Power up your ${DUEL_MOVE_INFO[asking].name}!`,
			note: "A right answer is a full hit. A wrong one is only a graze.",
			onDone: (r) => play(asking, r[0] === true),
			onSkip: () => play(asking, false)
		})
	})] });
}
/** Waiting for the other clan to say yes. */
function DuelWait({ duel: d, duels }) {
	const left = useSecondsTo(d.deadline, duels.serverNow);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-panel cq-dwait",
		role: "status",
		children: [
			bannerArt(d.name_a) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "cq-dwait__banner",
				src: bannerArt(d.name_a),
				alt: ""
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "cq-dwait__vs",
				"aria-hidden": "true",
				children: "⚔️"
			}),
			bannerArt(d.name_b) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "cq-dwait__banner",
				src: bannerArt(d.name_b),
				alt: ""
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Waiting for the ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: d.name_b }),
				" to say yes… ",
				left ? `${left}s` : ""
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "cq-btn",
				onClick: () => void duels.send({
					action: "duel-leave",
					duel: d.id
				}),
				children: "Call it off"
			})
		]
	});
}
/** The Duel Arena screen. */
function DuelArena({ session, duels, ask, onBack }) {
	const [practice, setPractice] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)(null);
	const [sending, setSending] = (0, import_react.useState)(false);
	const d = duels.duel;
	const teacher = (0, import_react.useContext)(AuthContext)?.profile?.role === "teacher";
	if (practice) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PracticeDuel, {
		session,
		rival: practice,
		ask,
		onBack: () => setPractice(null)
	});
	if (d && (d.status === "playing" || d.status === "done" && d.ending)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LiveDuel, {
		duel: d,
		duels,
		ask,
		onBack: () => void duels.refresh()
	});
	const challenge = async (id) => {
		setProblem(null);
		setSending(true);
		const r = await duels.send({
			action: "duel-challenge",
			other: id
		});
		setSending(false);
		if (!r.ok) setProblem(r.message);
	};
	const mine = myDuelClan(session).village;
	const bonuses = bonusLines(mine);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-place cq-darena",
		"aria-label": "Duel Arena",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-place__head",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Duel Arena" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				"data-key": "esc",
				type: "button",
				className: "cq-btn",
				onClick: onBack,
				children: "Back to My Village"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-raids",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Embers, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cq-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Live duels with friends" }),
						d && d.status === "asked" && duelOpen(d) && d.seat_a === duels.me ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuelWait, {
							duel: d,
							duels
						}) : !duels.on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: teacher ? "Live duels are for pupils, so they don’t open on a teacher account. Sign in as a pupil to try one. You can still practise below!" : "Live duels are switched off for your class right now. You can still practise below!" }) : duels.online === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							children: "Looking for clans…"
						}) : duels.online.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No other clans are playing right now. Try a practice duel!" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolPlayerList, {
							people: duels.online,
							onStar: starClan,
							label: "Clans in Clan Quest now",
							searchLabel: "Find a clan",
							listClassName: "cq-rivals",
							itemClassName: "cq-rival cq-rival--big cq-rival--close",
							row: (m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								bannerArt(m.name) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									className: "cq-rival__banner",
									src: bannerArt(m.name),
									alt: ""
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "cq-rival__name",
									children: [m.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassTag, { player: m })]
								}),
								m.busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cq-light cq-light--close",
									children: "In a duel"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "cq-btn cq-btn--hot",
									disabled: sending,
									onClick: () => void challenge(m.id),
									"aria-label": `Challenge the ${m.name} clan`,
									children: "⚔️ Duel!"
								})
							] })
						}),
						problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "cq-warn",
							role: "alert",
							children: problem
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Practice against a computer clan" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "cq-dpractice",
							children: PRACTICE.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "cq-btn",
								"data-key": i + 1,
								onClick: () => setPractice(p),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(i + 1) }),
									p.name,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
										"(",
										p.light,
										")"
									] })
								]
							}, p.name))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cq-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "How a duel works" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuelCards, { compact: true }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "cq-soft",
							children: "Each round both clans pick an order in secret, then answer a maths question. The order that wins the clash hits twice as hard. A right answer is a full hit; a wrong one is a graze."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "cq-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Nobody loses anything." }), " A win earns 40 gold and 3 Banners, a loss still earns 15 gold and 1 Banner, for your first 3 duels a day."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Your village helps" }),
						bonuses.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "cq-dbonus",
							children: bonuses.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: b }, b))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "cq-soft",
							children: "Build a Forge, Walls, Barracks, Tower or Church in My Village to get duel bonuses. Every clan starts level, so you can win from day one!"
						})
					]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/clans/useDuels.ts
/**
* Keeps a pupil's Live Clan Duels up to date while Clan Quest is open (the same as Dragon Maths' useClashes):
* "I'm here" every HERE_EVERY_MS (not while the tab is hidden), Realtime on the pupil's duels, and asking the server to
* play a round when its time runs out. Newer versions of a duel always win, so a late message can't take it backwards.
*/
var HERE_EVERY_MS = 3e4;
function newer(prev, next) {
	if (!prev) return true;
	if (prev.id === next.id) return next.version > prev.version;
	return duelOpen(next) && (!duelOpen(prev) || next.id > prev.id);
}
function useDuels(api) {
	const me = api?.me ?? "";
	const [on, setOn] = (0, import_react.useState)(false);
	const [online, setOnline] = (0, import_react.useState)(null);
	const [asks, setAsks] = (0, import_react.useState)([]);
	const [duel, setDuel] = (0, import_react.useState)(null);
	const [live, setLive] = (0, import_react.useState)("connecting");
	const offset = (0, import_react.useRef)(0);
	const forgotten = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const duelRef = (0, import_react.useRef)(null);
	duelRef.current = duel;
	const accept = (0, import_react.useCallback)((next) => {
		if (!next || forgotten.current.has(next.id)) return;
		setAsks((list) => {
			const without = list.filter((a) => a.duel !== next.id);
			return next.status === "asked" && next.seat_b === me ? [...without, {
				duel: next.id,
				from: next.name_a,
				deadline: next.deadline
			}] : without;
		});
		if (next.status === "asked" && next.seat_b === me) return;
		if (next.seat_b === me && next.status !== "playing" && !(next.status === "done" && next.ending) && duelRef.current?.id !== next.id) return;
		setDuel((prev) => newer(prev, next) ? next : prev);
	}, [me]);
	const refresh = (0, import_react.useCallback)(async () => {
		if (!api) return;
		const h = await api.here();
		if (!h) return;
		if (h.off) {
			setOn(false);
			setOnline(null);
			setAsks([]);
			return;
		}
		setOn(true);
		setOnline(h.online);
		setAsks(h.asks.filter((a) => !forgotten.current.has(a.duel)));
		if (h.duel) accept(h.duel);
	}, [api, accept]);
	(0, import_react.useEffect)(() => {
		if (!api || !me) return;
		let stopped = false;
		let timer;
		const loop = async () => {
			if (stopped) return;
			if (typeof document === "undefined" || document.visibilityState !== "hidden") await refresh();
			timer = window.setTimeout(() => void loop(), HERE_EVERY_MS + Math.random() * 5e3);
		};
		api.clockOffset().then((o) => {
			offset.current = o;
		});
		loop();
		return () => {
			stopped = true;
			window.clearTimeout(timer);
		};
	}, [
		api,
		me,
		refresh
	]);
	(0, import_react.useEffect)(() => {
		if (!api || !me) return;
		return api.watch(me, accept, setLive);
	}, [
		api,
		me,
		accept
	]);
	const serverNow = (0, import_react.useCallback)(() => Date.now() + offset.current, []);
	(0, import_react.useEffect)(() => {
		if (!api || !duel || duel.status !== "playing") return;
		const wait = Date.parse(duel.deadline) - serverNow() + 1600 + Math.random() * 1500;
		const timer = window.setTimeout(() => {
			api.send({
				action: "duel-times-up",
				duel: duel.id
			}).then((r) => accept(r.duel ?? void 0));
		}, Math.max(0, wait));
		return () => window.clearTimeout(timer);
	}, [
		api,
		duel,
		serverNow,
		accept
	]);
	(0, import_react.useEffect)(() => {
		if (!duel || duel.status !== "asked") return;
		const timer = window.setTimeout(() => void refresh(), Math.max(0, Date.parse(duel.deadline) - serverNow() + 1500));
		return () => window.clearTimeout(timer);
	}, [
		duel,
		serverNow,
		refresh
	]);
	return {
		on,
		me,
		online,
		asks,
		duel,
		live,
		serverNow,
		refresh,
		send: (0, import_react.useCallback)(async (request) => {
			if (!api) return {
				ok: false,
				message: "Live duels aren’t on here."
			};
			const r = await api.send(request);
			accept(r.duel ?? void 0);
			return r;
		}, [api, accept]),
		cheer: (0, import_react.useCallback)(async (c) => {
			if (!api || !duelRef.current) return;
			accept(await api.cheer(duelRef.current.id, c));
		}, [api, accept]),
		forget: (0, import_react.useCallback)((id) => {
			forgotten.current.add(id);
			setAsks((list) => list.filter((a) => a.duel !== id));
			setDuel((d) => d?.id === id ? null : d);
		}, [])
	};
}
//#endregion
//#region src/games/clans/pretendDuels.ts
/**
* Pretend classmates for the Clan Quest test page: Live Clan Duels against the REAL server rules (shared/clans/duelServer.ts)
* with an in-memory copy of the database, and classmates' clans played by the computer. They say yes to a challenge after a
* moment and pick each round after a few seconds; one challenges you soon after the page opens. Nothing is saved anywhere.
*/
var ME = "00000000-0000-4000-8000-00000000c1a0";
var BOTS = [{
	id: "00000000-0000-4000-8000-0000000000b1",
	name: "Brave Owls",
	clan: {
		heroes: [
			{
				race: "Dwarf",
				cls: "Knight"
			},
			{
				race: "Human",
				cls: "Healer"
			},
			{
				race: "Half-Elf",
				cls: "Sorcerer"
			},
			{
				race: "Human",
				cls: "Pirate"
			}
		],
		village: villageOf({
			forge: 2,
			walls: 3,
			barracks: 2,
			tower: 1,
			church: 1
		})
	}
}, {
	id: "00000000-0000-4000-8000-0000000000b2",
	name: "Iron Wolves",
	clan: {
		heroes: [
			{
				race: "Orc",
				cls: "Barbarian"
			},
			{
				race: "Minotaur",
				cls: "Warrior"
			},
			{
				race: "Muya",
				cls: "Necromancer"
			},
			{
				race: "Orc",
				cls: "Samurai"
			}
		],
		village: villageOf({
			forge: 4,
			walls: 1,
			barracks: 4,
			tower: 3,
			church: 2
		})
	}
}];
function pretendDuelApi(myClan, options = {}) {
	const duels = /* @__PURE__ */ new Map();
	const picks = /* @__PURE__ */ new Map();
	const names = new Map(BOTS.map((b) => [b.id, b.name]));
	const clanOf = (who) => {
		const bot = BOTS.find((b) => b.id === who);
		if (bot) return bot.clan;
		const c = myClan();
		return {
			heroes: (c?.members ?? []).map((m) => ({
				race: m.race,
				cls: m.cls,
				look: lookOf(m)
			})),
			village: villageOf(c ? empireOf(c).levels : null)
		};
	};
	const nameOf = (who) => who === ME ? myClan()?.name ?? "Your clan" : names.get(who) ?? "A clan";
	const bump = (d) => ({
		...structuredClone(d),
		version: d.version + 1
	});
	const busy = (who) => [...duels.values()].some((d) => d.status === "playing" && (d.seat_a === who || d.seat_b === who));
	let nextId = 1;
	const services = {
		now: () => Date.now(),
		duelMaths: async () => ({
			right: true,
			askNo: Date.now()
		}),
		async duelLoad(id) {
			const d = duels.get(id);
			return {
				ok: true,
				value: d ? {
					duel: structuredClone(d),
					on: [true, true]
				} : null
			};
		},
		async duelChallenge(player, other) {
			if (player === other || !(other === ME || names.has(other))) return {
				ok: true,
				value: {
					result: "away",
					duel: null
				}
			};
			if (busy(player) || busy(other)) return {
				ok: true,
				value: {
					result: "busy",
					duel: null
				}
			};
			const id = nextId++;
			duels.set(id, {
				id,
				seat_a: player,
				seat_b: other,
				name_a: nameOf(player),
				name_b: nameOf(other),
				clans: [clanOf(player), clanOf(other)],
				status: "asked",
				rounds: [],
				missed: [0, 0],
				deadline: new Date(Date.now() + 3e4).toISOString(),
				winner: null,
				ending: null,
				leaver: null,
				gold: [0, 0],
				banners: [0, 0],
				cheers: [null, null],
				version: 0,
				created_at: (/* @__PURE__ */ new Date()).toISOString(),
				finished_at: null,
				used: [0, 0]
			});
			return {
				ok: true,
				value: {
					result: "ok",
					duel: id
				}
			};
		},
		async duelAnswer(player, id, accept, roundMs) {
			const d = duels.get(id);
			if (!d || d.seat_b !== player) return {
				ok: true,
				value: { result: "not-yours" }
			};
			if (d.status !== "asked") return {
				ok: true,
				value: {
					result: "late",
					duel: structuredClone(d)
				}
			};
			const next = {
				...bump(d),
				status: accept ? "playing" : "declined",
				deadline: new Date(Date.now() + roundMs).toISOString()
			};
			duels.set(id, next);
			return {
				ok: true,
				value: {
					result: "ok",
					duel: structuredClone(next)
				}
			};
		},
		async duelPick(player, id, round, move, right) {
			const d = duels.get(id);
			if (!d) return {
				ok: true,
				value: { result: "not-yours" }
			};
			if (d.status !== "playing") return {
				ok: true,
				value: {
					result: "over",
					duel: structuredClone(d)
				}
			};
			if (round !== d.rounds.length) return {
				ok: true,
				value: {
					result: "round",
					duel: structuredClone(d)
				}
			};
			const seat = d.seat_a === player ? 0 : 1;
			const key = `${id}:${round}`;
			const now = picks.get(key) ?? [null, null];
			if (now[seat]) return {
				ok: true,
				value: {
					result: "already",
					duel: structuredClone(d),
					picks: now
				}
			};
			now[seat] = {
				move,
				right
			};
			picks.set(key, now);
			return {
				ok: true,
				value: {
					result: "ok",
					duel: structuredClone(d),
					picks: structuredClone(now)
				}
			};
		},
		async duelRoundPicks(id, round) {
			return {
				ok: true,
				value: picks.get(`${id}:${round}`) ?? [null, null]
			};
		},
		async duelRound(id, version, rounds, missed, deadlineMs) {
			const d = duels.get(id);
			if (d.version !== version) return {
				ok: true,
				value: null
			};
			const next = {
				...bump(d),
				rounds: structuredClone(rounds),
				missed,
				deadline: new Date(deadlineMs).toISOString()
			};
			duels.set(id, next);
			return {
				ok: true,
				value: structuredClone(next)
			};
		},
		async duelEnd(id, version, status, ending, winner, leaver, rounds, gold, banners) {
			const d = duels.get(id);
			if (d.version !== version) return {
				ok: true,
				value: null
			};
			const next = {
				...bump(d),
				status,
				ending,
				winner,
				leaver,
				rounds: rounds ? structuredClone(rounds) : d.rounds,
				gold: gold ?? [0, 0],
				banners: banners ?? [0, 0],
				finished_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			duels.set(id, next);
			return {
				ok: true,
				value: structuredClone(next)
			};
		}
	};
	const listeners = /* @__PURE__ */ new Set();
	const tell = (row) => {
		if (row) for (const l of listeners) l(row);
	};
	const run = async (who, body) => {
		const out = await handleDuel(services, who, body.action, body);
		const duel = out.body.duel ?? null;
		tell(duel);
		return out.status === 200 ? {
			ok: true,
			duel
		} : {
			ok: false,
			message: String(out.body.error),
			code: out.body.code,
			duel: duel ?? void 0
		};
	};
	const later = (ms, f) => window.setTimeout(f, ms);
	const botRounds = /* @__PURE__ */ new Set();
	listeners.add((row) => {
		if (row.status === "asked" && row.seat_b !== ME) later(2500, () => void run(row.seat_b, {
			action: "duel-answer",
			duel: row.id,
			accept: true
		}));
		if (row.status !== "playing") return;
		const bot = row.seat_a === ME ? row.seat_b : row.seat_a;
		const key = `${row.id}:${row.rounds.length}`;
		if (botRounds.has(key)) return;
		botRounds.add(key);
		const p = computerDuelPick(Math.random);
		later(2500 + Math.random() * 3500, () => void run(bot, {
			action: "duel-pick",
			duel: row.id,
			round: row.rounds.length,
			move: p.move
		}));
	});
	if (options.askMe) later(8e3, () => {
		if (myClan()) run(BOTS[0].id, {
			action: "duel-challenge",
			other: ME
		});
	});
	return {
		me: ME,
		async here() {
			return {
				off: false,
				online: BOTS.map((b, i) => ({
					id: b.id,
					name: b.name,
					sameClass: i === 0,
					className: i === 0 ? null : "Room 9",
					busy: [...duels.values()].some((d) => d.status === "playing" && (d.seat_a === b.id || d.seat_b === b.id) && d.seat_a !== ME && d.seat_b !== ME)
				})),
				asks: [...duels.values()].filter((d) => d.seat_b === ME && d.status === "asked").map((d) => ({
					duel: d.id,
					from: d.name_a,
					deadline: d.deadline
				})),
				duel: [...duels.values()].reverse().find((d) => d.status === "playing" && (d.seat_a === ME || d.seat_b === ME) || d.status === "asked" && d.seat_a === ME) ?? null
			};
		},
		send: (request) => run(ME, request),
		async cheer(id, cheer) {
			const d = duels.get(id);
			if (!d) return null;
			const seat = d.seat_a === ME ? 0 : 1;
			const next = {
				...bump(d),
				cheers: d.cheers.map((x, i) => i === seat ? cheer : x)
			};
			duels.set(id, next);
			tell(next);
			later(1500, () => {
				const now = duels.get(id);
				const back = {
					...bump(now),
					cheers: now.cheers.map((x, i) => i === 1 - seat ? "good-fight" : x)
				};
				duels.set(id, back);
				tell(back);
			});
			return next;
		},
		watch(_me, onRow, onLive) {
			listeners.add(onRow);
			onLive("live");
			return () => void listeners.delete(onRow);
		},
		clockOffset: async () => 0
	};
}
//#endregion
//#region src/games/clans/News.tsx
/** The news: lines the computer writes (fights won, bosses beaten, buildings built, raids), and what raiders did to your clan. Clan names only. */
function News({ session, onBack }) {
	const news = session.news ?? [];
	const notes = session.notes ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-place",
		"aria-label": "News",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-place__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "News" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back"
				})]
			}),
			notes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-panel",
				role: "group",
				"aria-label": "Just for you",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Just for you" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: notes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: n }, n)) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The last few days" }),
					news.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-soft",
						children: "Nothing to report yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: news.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, `${i}-${line}`)) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-soft",
						children: "These lines are written by the game. They only ever name clans, never people."
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/clans/villageLayout.ts
/**
* Where things sit on the village ground (docs/CLANS-VILLAGE-SCENE-PLAN.md). The ground is drawn in a 1000 x 620 box seen
* from above at an angle; plots are the foot of each building in those units, so they line up at every screen size.
* The Walls have no plot: they run round the edge, with their gate at the front corner.
*/
var GROUND = {
	w: 1e3,
	h: 620,
	cx: 500,
	cy: 320,
	rx: 460,
	ry: 262
};
var PLOTS = {
	trainingHall: {
		x: 500,
		y: 175
	},
	smithy: {
		x: 300,
		y: 265
	},
	church: {
		x: 700,
		y: 265
	},
	barracks: {
		x: 205,
		y: 385
	},
	tower: {
		x: 795,
		y: 385
	},
	forge: {
		x: 395,
		y: 470
	},
	strongroom: {
		x: 605,
		y: 470
	}
};
var GATE = {
	x: GROUND.cx,
	y: GROUND.cy + GROUND.ry
};
/** A plot as percentages of the ground box (for CSS left/top). */
var pct = (p) => ({
	left: `${p.x / GROUND.w * 100}%`,
	top: `${p.y / GROUND.h * 100}%`
});
/** The four corners of the diamond `inset` units inside the edge: back, right, front, left. */
function diamond(inset = 0) {
	const { cx, cy, rx, ry } = GROUND;
	const k = ry / rx;
	return [
		[cx, cy - ry + inset * k],
		[cx + rx - inset, cy],
		[cx, cy + ry - inset * k],
		[cx - rx + inset, cy]
	];
}
/** Points every `step` units along the diamond's edges, starting at the back corner and going round clockwise. */
function aroundEdge(inset, step) {
	const c = diamond(inset);
	const out = [];
	for (let i = 0; i < 4; i++) {
		const [ax, ay] = c[i];
		const [bx, by] = c[(i + 1) % 4];
		const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step));
		for (let j = 0; j < n; j++) out.push({
			x: ax + (bx - ax) * j / n,
			y: ay + (by - ay) * j / n,
			corner: j === 0
		});
	}
	return out;
}
//#endregion
//#region src/games/clans/VillageScene.tsx
/** How wide a building is drawn, as a share of the ground's width: it grows with every level. */
var widthAt = (level) => level === 0 ? 13 : 13.5 + level * 1.3;
/** The ground has three looks as the village grows (V2): a muddy camp, a gravel village, a paved town. */
var groundLook = (total) => total >= 30 ? 3 : total >= 13 ? 2 : 1;
/** The words a screen reader hears for one building in the scene. */
function plotLabel(b, level, ok) {
	const name = BUILDING_NAMES[b];
	const max = maxLevel(b);
	if (level >= max) return `${name}, level ${level} of ${max}, fully built`;
	const next = `upgrade to level ${level + 1} for ${upgradeCost(b, level + 1)} gold`;
	return `${name}, ${level === 0 ? "not built yet" : `level ${level} of ${max}`}, ${ok ? `you can ${next}` : next}`;
}
var pts = (p) => p.map(([x, y]) => `${x},${y}`).join(" ");
/** The Walls, drawn round the edge: nothing at 0, a low fence at 1-2, a palisade at 3-4, stone walls at 5. */
function Walls({ level }) {
	if (level <= 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
		points: pts(diamond(6)),
		fill: "none",
		stroke: "#c9b88f",
		strokeOpacity: "0.35",
		strokeWidth: "2",
		strokeDasharray: "8 10"
	});
	const nearGate = (p) => Math.hypot(p.x - GATE.x, p.y - (GATE.y - 4)) < 34;
	if (level >= 5) {
		const ring = diamond(8);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			className: "cq-vwalls cq-vwalls--stone",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: pts(ring.map(([x, y]) => [x, y - 22])),
					fill: "none",
					stroke: "#3b3d40",
					strokeWidth: "16",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: pts(ring),
					fill: "none",
					stroke: "#6d6a63",
					strokeWidth: "14",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: pts(ring.map(([x, y]) => [x, y - 12])),
					fill: "none",
					stroke: "#8a857a",
					strokeWidth: "12",
					strokeLinejoin: "round"
				}),
				aroundEdge(8, 22).filter((p) => !nearGate(p)).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: p.x - 5,
					y: p.y - 30,
					width: "10",
					height: "8",
					fill: "#8a857a",
					stroke: "#3b3d40",
					strokeWidth: "1.5"
				}, i)),
				ring.map(([x, y], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: x - 20,
					y: y - 52,
					width: "40",
					height: "56",
					rx: "6",
					fill: "#77736a",
					stroke: "#3b3d40",
					strokeWidth: "2"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: pts([
						[x - 24, y - 50],
						[x, y - 78],
						[x + 24, y - 50]
					]),
					fill: "#41464f",
					stroke: "#26282c",
					strokeWidth: "2"
				})] }, i))
			]
		});
	}
	const palisade = level >= 3;
	const h = palisade ? 26 : level === 2 ? 16 : 12;
	const posts = aroundEdge(6, palisade ? 9 : 22).filter((p) => !nearGate(p));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		className: "cq-vwalls",
		children: [
			!palisade && [h * .45, ...level === 2 ? [h * .85] : []].map((up, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
				points: pts(diamond(6).map(([x, y]) => [x, y - up])),
				fill: "none",
				stroke: "#7a5532",
				strokeWidth: "3"
			}, i)),
			posts.map((p, i) => palisade ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
				points: pts([
					[p.x - 4.5, p.y],
					[p.x - 4.5, p.y - h],
					[p.x, p.y - h - 7],
					[p.x + 4.5, p.y - h],
					[p.x + 4.5, p.y]
				]),
				fill: "#7a5532",
				stroke: "#3d2814",
				strokeWidth: "1.2"
			}, i) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: p.x - 3,
				y: p.y - h,
				width: "6",
				height: h,
				fill: "#7a5532",
				stroke: "#3d2814",
				strokeWidth: "1"
			}, i)),
			level >= 4 && diamond(6).map(([x, y], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: x - 4,
					y: y - 46,
					width: "5",
					height: "46",
					fill: "#5a3d22"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: x + 9,
					y: y - 46,
					width: "5",
					height: "46",
					fill: "#5a3d22"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: x - 10,
					y: y - 54,
					width: "30",
					height: "10",
					fill: "#7a5532",
					stroke: "#3d2814",
					strokeWidth: "1.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: pts([
						[x - 12, y - 54],
						[x + 5, y - 68],
						[x + 22, y - 54]
					]),
					fill: "#5b4a3a"
				})
			] }, `t${i}`))
		]
	});
}
/** How tall the painted wall strip stands at each Walls level (ground units); the strip is 3 times as wide as it is tall. */
var WALL_H = [
	0,
	20,
	26,
	40,
	48,
	58
];
var CORNER_W = [
	0,
	18,
	24,
	40,
	52,
	62
];
var GATE_W = [
	0,
	70,
	80,
	96,
	110,
	124
];
/**
* The painted Walls (James, 14 Nov 2026): the level's strip repeated along each edge, slanted to follow it, a corner piece
* at the back, left and right corners and the gate at the front. The back half sits behind the buildings and the front
* half in front of them. Null until the level is painted; the drawn walls are used then.
*/
function paintedWalls(level, uid) {
	if (level <= 0) return null;
	const lv = Math.min(5, level);
	const strip = villageArt(`wall-${lv}`);
	if (!strip) return null;
	const corner = villageArt(`corner-${lv}`);
	const gate = villageArt(`gate-${lv}`);
	const H = WALL_H[lv];
	const W = H * 3;
	const [back, right, front, left] = diamond(8);
	const gap = GATE_W[lv] * .42 / GROUND.rx;
	const towards = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
	const edge = (id, a, b) => {
		const deg = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pattern", {
			id: `${uid}-${id}`,
			patternUnits: "userSpaceOnUse",
			width: W,
			height: H,
			patternTransform: `translate(${a[0]} ${a[1] - H}) skewY(${deg})`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
				href: strip,
				width: W,
				height: H,
				preserveAspectRatio: "none"
			})
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: pts([
				[a[0], a[1] - H],
				[b[0], b[1] - H],
				b,
				a
			]),
			fill: `url(#${uid}-${id})`
		})] }, id);
	};
	const piece = (src, [x, y], w, key) => src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
		href: src,
		x: x - w / 2,
		y: y - w * 1.5 + 6,
		width: w,
		height: w * 1.5,
		preserveAspectRatio: "xMidYMax meet"
	}, key) : null;
	return {
		back: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			className: "cq-vwalls cq-vwalls--painted",
			children: [
				edge("lb", left, back),
				edge("br", back, right),
				piece(corner, back, CORNER_W[lv], "cb")
			]
		}),
		front: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			className: "cq-vwalls cq-vwalls--painted",
			children: [
				piece(corner, left, CORNER_W[lv], "cl"),
				piece(corner, right, CORNER_W[lv], "cr"),
				edge("lf", left, towards(left, front, 1 - gap)),
				edge("fr", towards(front, right, gap), right),
				gate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
					href: gate,
					x: front[0] - GATE_W[lv] / 2,
					y: front[1] - GATE_W[lv] + 8,
					width: GATE_W[lv],
					height: GATE_W[lv],
					preserveAspectRatio: "xMidYMax meet"
				})
			]
		})
	};
}
/** The gate at the front, which is also the button for the Walls. */
function Gate({ level }) {
	const { x, y } = GATE;
	if (level <= 0) return null;
	const stone = level >= 5;
	const top = stone ? 64 : level >= 3 ? 44 : 22;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		className: "cq-vgate",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: x - 34,
				y: y - top,
				width: "12",
				height: top,
				fill: stone ? "#77736a" : "#5a3d22",
				stroke: "#26282c",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: x + 22,
				y: y - top,
				width: "12",
				height: top,
				fill: stone ? "#77736a" : "#5a3d22",
				stroke: "#26282c",
				strokeWidth: "1.5"
			}),
			level >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: x - 36,
				y: y - top - 8,
				width: "72",
				height: "10",
				fill: stone ? "#8a857a" : "#7a5532",
				stroke: "#26282c",
				strokeWidth: "1.5"
			}),
			level >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: x - 22,
				y: y - top + 4,
				width: "44",
				height: top - 4,
				fill: stone ? "#3a2a1a" : "#4a321c",
				opacity: "0.85"
			})
		]
	});
}
/** The ground: grass in a diamond, two crossing roads, a well in the middle and a few trees, in one of three looks.
* Drawn in code until the ground is painted (V3-V4); then the painting is used instead. */
var LOOKS = {
	1: {
		edge: "#2e2a1e",
		outer: "#4f4a33",
		inner: "#5a5236",
		road: "#6d5a40",
		roadW: 22
	},
	2: {
		edge: "#2b2f22",
		outer: "#4c5636",
		inner: "#56603c",
		road: "#7a6548",
		roadW: 34
	},
	3: {
		edge: "#262c20",
		outer: "#4e5c36",
		inner: "#5d6b3f",
		road: "#77736a",
		roadW: 38
	}
};
function Ground({ look }) {
	const { cx, cy } = GROUND;
	const L = LOOKS[look];
	const painted = villageArt(`ground-${look}`);
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
		href: painted,
		x: "0",
		y: "0",
		width: GROUND.w,
		height: GROUND.h,
		preserveAspectRatio: "xMidYMid slice"
	});
	const road = (a, b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
		x1: a[0],
		y1: a[1],
		x2: b[0],
		y2: b[1],
		stroke: L.road,
		strokeWidth: L.roadW,
		strokeLinecap: "round"
	}), look === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
		x1: a[0],
		y1: a[1],
		x2: b[0],
		y2: b[1],
		stroke: "#5d5a52",
		strokeWidth: L.roadW - 6,
		strokeDasharray: "3 13",
		strokeLinecap: "butt"
	})] });
	const [back, right, front, left] = diamond(40);
	const trees = [
		[150, 300],
		[180, 270],
		[845, 300],
		[815, 268],
		[500, 92],
		[470, 112],
		[262, 470],
		[740, 470]
	];
	const tent = (x, y, c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
		points: pts([
			[x - 18, y],
			[x, y - 26],
			[x + 18, y]
		]),
		fill: c,
		stroke: "#3a2d1c",
		strokeWidth: "1.5"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
		points: pts([
			[x - 4, y],
			[x, y - 14],
			[x + 4, y]
		]),
		fill: "#2a1f12"
	})] });
	const lantern = (x, y) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: x - 1.5,
			y: y - 24,
			width: "3",
			height: "24",
			fill: "#2a2420"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: x,
			cy: y - 26,
			r: "4.5",
			fill: "#f2b85a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: x,
			cy: y - 26,
			r: "10",
			fill: "#f2b85a",
			opacity: "0.18"
		})
	] });
	const cart = (x, y) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: x - 14,
			y: y - 14,
			width: "28",
			height: "10",
			fill: "#7a5532",
			stroke: "#3d2814",
			strokeWidth: "1.2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: x - 12,
			y: y - 22,
			width: "10",
			height: "8",
			fill: "#a8864e"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x,
			y: y - 20,
			width: "9",
			height: "6",
			fill: "#8a6a42"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: x - 8,
			cy: y - 3,
			r: "4",
			fill: "#3d2814"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: x + 8,
			cy: y - 3,
			r: "4",
			fill: "#3d2814"
		})
	] });
	const flag = (x, y, c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
		x: x - 1.5,
		y: y - 44,
		width: "3",
		height: "44",
		fill: "#4a3a2a"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
		points: pts([
			[x + 1.5, y - 44],
			[x + 24, y - 38],
			[x + 1.5, y - 31]
		]),
		fill: c
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: pts(diamond(-6)),
			fill: L.edge
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: pts(diamond(0)),
			fill: L.outer
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: pts(diamond(70)),
			fill: L.inner
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			opacity: "0.9",
			children: [
				road([(back[0] + left[0]) / 2, (back[1] + left[1]) / 2], [(front[0] + right[0]) / 2, (front[1] + right[1]) / 2]),
				road([(back[0] + right[0]) / 2, (back[1] + right[1]) / 2], [(front[0] + left[0]) / 2, (front[1] + left[1]) / 2]),
				road([cx, cy], [GATE.x, GATE.y - 6])
			]
		}),
		look === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: pts([
				[cx, cy - 46],
				[cx + 80, cy],
				[cx, cy + 46],
				[cx - 80, cy]
			]),
			fill: "#7d796f",
			stroke: "#5d5a52",
			strokeWidth: "3"
		}),
		trees.map(([x, y], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: x - 2,
				y: y - 6,
				width: "4",
				height: "10",
				fill: "#3d2814"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: x,
				cy: y - 16,
				rx: "13",
				ry: "15",
				fill: "#2f4a2a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: x - 3,
				cy: y - 20,
				rx: "7",
				ry: "8",
				fill: "#3f5f35"
			})
		] }, i)),
		look === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
			tent(430, 250, "#8f7a58"),
			tent(585, 245, "#7d6a4c"),
			tent(340, 405, "#8a7452"),
			tent(665, 410, "#93805e"),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx,
				cy,
				r: "9",
				fill: "#e07a3a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx,
				cy: cy - 4,
				r: "5",
				fill: "#f2c25a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx,
				cy: cy + 4,
				rx: "18",
				ry: "7",
				fill: "none",
				stroke: "#5b5e60",
				strokeWidth: "4"
			})
		] }),
		look >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx,
				cy,
				rx: look === 3 ? 30 : 24,
				ry: look === 3 ? 16 : 13,
				fill: "#5b5e60",
				stroke: "#2a2c2e",
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx,
				cy: cy - 2,
				rx: look === 3 ? 22 : 15,
				ry: look === 3 ? 10 : 7,
				fill: look === 3 ? "#3f6f8c" : "#1d2a33"
			}),
			look === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: cx - 3,
				y: cy - 30,
				width: "6",
				height: "26",
				fill: "#8a857a"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx,
				cy: cy - 31,
				rx: "9",
				ry: "4",
				fill: "#8fc0dc"
			})] }),
			cart(560, 345),
			lantern(445, 290),
			lantern(560, 290),
			lantern(445, 365),
			lantern(560, 365)
		] }),
		look === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			flag(cx - 70, cy - 10, "#b8423a"),
			flag(cx + 70, cy - 10, "#3a6ab8"),
			flag(cx - 70, cy + 40, "#d6a43a"),
			flag(cx + 70, cy + 40, "#4a9a5a"),
			cart(430, 420)
		] })
	] });
}
/** An empty plot: pegs and rope round a patch of dirt, timber, and a "Build me" sign. */
function BuildingSite() {
	const painted = villageArt("site");
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "cq-vsite",
		src: painted,
		alt: "",
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "cq-vsite",
		viewBox: "0 0 120 90",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
				points: "60,40 110,62 60,84 10,62",
				fill: "#6e5a3e",
				stroke: "#e6ddc8",
				strokeOpacity: "0.8",
				strokeWidth: "1.5",
				strokeDasharray: "5 4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "70",
				y: "58",
				width: "26",
				height: "5",
				fill: "#8a6a42",
				transform: "rotate(-18 83 60)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "72",
				y: "64",
				width: "26",
				height: "5",
				fill: "#7a5a36",
				transform: "rotate(-18 85 66)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "40",
				y: "26",
				width: "4",
				height: "34",
				fill: "#5a3d22"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "20",
				y: "12",
				width: "44",
				height: "18",
				rx: "2",
				fill: "#c9a86a",
				stroke: "#5a3d22",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "42",
				y: "25",
				textAnchor: "middle",
				fontSize: "10",
				fontWeight: "700",
				fill: "#2a1a0a",
				children: "Build me"
			})
		]
	});
}
/** Scaffolding over a building while it is upgraded. */
function Scaffold() {
	const painted = villageArt("scaffold");
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "cq-vscaffold",
		src: painted,
		alt: "",
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "cq-vscaffold",
		viewBox: "0 0 100 100",
		"aria-hidden": "true",
		preserveAspectRatio: "none",
		children: [
			[
				12,
				37,
				63,
				88
			].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: x - 2,
				y: "8",
				width: "4",
				height: "88",
				fill: "#a07a48",
				stroke: "#4a3018",
				strokeWidth: "0.8"
			}, x)),
			[
				22,
				48,
				74
			].map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "6",
				y,
				width: "88",
				height: "4",
				fill: "#b08a56",
				stroke: "#4a3018",
				strokeWidth: "0.8"
			}, y)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
				x1: "12",
				y1: "96",
				x2: "37",
				y2: "48",
				stroke: "#8a6a42",
				strokeWidth: "2.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
				x1: "63",
				y1: "74",
				x2: "88",
				y2: "22",
				stroke: "#8a6a42",
				strokeWidth: "2.5"
			})
		]
	});
}
/** Dust and smoke: soft puffs that rise (dust while building, dark smoke after a raid). */
function Puffs({ kind }) {
	const painted = kind === "smoke" ? villageArt("smoke") : void 0;
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "cq-vsmoke-art",
		src: painted,
		alt: "",
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `cq-vpuffs cq-vpuffs--${kind}`,
		"aria-hidden": "true",
		children: [
			0,
			1,
			2,
			3,
			4
		].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}, i))
	});
}
/** V5, village life: chimney smoke, made in code and laid over the painting. */
var Chimney = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
	className: "cq-vchimney",
	"aria-hidden": "true",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
	]
});
/** V5: a pennant flying from the top of the Tower. */
var Pennant = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
	className: "cq-vpennant",
	viewBox: "0 0 40 50",
	"aria-hidden": "true",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
		x: "2",
		y: "0",
		width: "2.5",
		height: "50",
		fill: "#3a2d22"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
		className: "cq-vpennant__cloth",
		d: "M4.5 3 L38 10 L4.5 19 Z",
		fill: "#b8423a",
		stroke: "#5a1a14",
		strokeWidth: "1"
	})]
});
/** V5: a villager (hood, body, legs) seen from the side, small enough for the roads. */
var Villager = ({ coat }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
	viewBox: "0 0 20 34",
	"aria-hidden": "true",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "10",
			cy: "32",
			rx: "7",
			ry: "2",
			fill: "rgba(0,0,0,0.35)"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			className: "cq-vwalker__leg",
			x: "6.5",
			y: "22",
			width: "3",
			height: "10",
			rx: "1.4",
			fill: "#3a2d22"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			className: "cq-vwalker__leg cq-vwalker__leg--b",
			x: "10.5",
			y: "22",
			width: "3",
			height: "10",
			rx: "1.4",
			fill: "#2e241b"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M4 24 Q4 12 10 11 Q16 12 16 24 Z",
			fill: coat,
			stroke: "#1e1812",
			strokeWidth: "1"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "10",
			cy: "8",
			r: "4.2",
			fill: "#d9b48c"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M5.5 8 Q6 2 10 2 Q14 2 14.5 8 Q12 5 10 5.2 Q8 5 5.5 8 Z",
			fill: coat
		})
	]
});
/** The roads the villagers walk along (in ground units), back and forth. More walk as the village grows. */
function roads() {
	const [back, right, front, left] = diamond(60);
	const mid = (a, b) => ({
		x: (a[0] + b[0]) / 2,
		y: (a[1] + b[1]) / 2
	});
	return [
		[mid(back, left), mid(front, right)],
		[mid(front, left), mid(back, right)],
		[{
			x: GROUND.cx,
			y: GROUND.cy + 20
		}, {
			x: GATE.x,
			y: GATE.y - 30
		}]
	];
}
var COATS = [
	"#6a4a8a",
	"#8a5a2a",
	"#3a6a5a"
];
/** The painted villagers (James, 14 Nov 2026), in the order they join; the drawn one stands in until painted. */
var VILLAGERS = [
	"farmer",
	"water",
	"guard",
	"child"
];
var Walker = ({ i }) => {
	const painted = villageArt(`villager-${VILLAGERS[i]}`);
	return painted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: painted,
		alt: "",
		draggable: false
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Villager, { coat: COATS[i] });
};
/** V5: fireworks over a finished village (all 39 levels). */
function Fireworks() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "cq-vfireworks",
		"aria-hidden": "true",
		children: [
			{
				x: 18,
				y: 14,
				c: "#ffd36b",
				d: 0
			},
			{
				x: 80,
				y: 12,
				c: "#ff7b6b",
				d: .9
			},
			{
				x: 50,
				y: 6,
				c: "#8fd0ff",
				d: 1.7
			},
			{
				x: 30,
				y: 22,
				c: "#b6ff8f",
				d: 2.6
			}
		].map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cq-vburst",
			style: {
				left: `${b.x}%`,
				top: `${b.y}%`,
				color: b.c,
				animationDelay: `${b.d}s`
			},
			children: Array.from({ length: 12 }, (_, k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: {
				transform: `rotate(${k * 30}deg)`,
				animationDelay: `${b.d}s`
			} }, k))
		}, i))
	});
}
/** "Level 4!" (or "Fully built!") floating up when the dust clears. */
var floatText = (c) => c.level >= maxLevel(c.b) ? "Fully built!" : `Level ${c.level}!`;
/**
* The village seen from above: every building stands on its plot and is a button. Tapping one picks it (the panel beside
* the scene shows what it does and the Upgrade button). Small signs show the level, a hammer where an upgrade can be done
* now, and a crown when it is fully built.
*/
function VillageScene({ e, states, picked, onPick, total, cheer, smoky }) {
	const scroller = (0, import_react.useRef)(null);
	const walls = paintedWalls(e.levels.walls, (0, import_react.useId)().replace(/:/g, ""));
	(0, import_react.useEffect)(() => {
		const el = scroller.current;
		if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
	}, []);
	const order = VILLAGE_BUILDINGS.filter((b) => b !== "walls").sort((a, b) => PLOTS[a].y - PLOTS[b].y);
	const sign = (b, level, at) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `cq-vplot__sign${picked === b ? " cq-vplot__sign--picked" : ""}`,
		style: pct(at),
		"aria-hidden": "true",
		onClick: () => onPick(b),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "cq-vplot__chip",
			children: [
				BUILDING_NAMES[b],
				" · ",
				level
			]
		}), level >= maxLevel(b) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cq-vplot__badge cq-vplot__badge--crown",
			"aria-hidden": "true",
			children: "♛"
		}) : states[b].ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cq-vplot__badge cq-vplot__badge--hammer",
			"aria-hidden": "true",
			children: "⚒"
		}) : null]
	}, `sign-${b}`);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cq-vscroll",
		ref: scroller,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-vscene",
			role: "group",
			"aria-label": "Your village. Tap a building.",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					className: `cq-vground${cheer ? " cq-vground--shake" : ""}`,
					viewBox: `0 0 ${GROUND.w} ${GROUND.h}`,
					"aria-hidden": "true",
					preserveAspectRatio: "xMidYMid meet",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ground, { look: groundLook(total) }), walls ? walls.back : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Walls, { level: e.levels.walls }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gate, { level: e.levels.walls })] })]
				}, cheer ? `g${cheer.n}` : "g"),
				roads().slice(0, groundLook(total)).map(([a, b], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cq-vwalker",
					"aria-hidden": "true",
					style: {
						"--x0": pct(a).left,
						"--y0": pct(a).top,
						"--x1": pct(b).left,
						"--y1": pct(b).top,
						animationDelay: `${-i * 7}s`,
						animationDuration: `${22 + i * 5}s`
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Walker, { i })
				}, `walker-${i}`)),
				order.map((b) => {
					const level = e.levels[b];
					const art = level > 0 ? buildingArt(b, level) : void 0;
					const building = cheer?.b === b;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `cq-vplot${picked === b ? " cq-vplot--picked" : ""}${level === 0 ? " cq-vplot--site" : ""}${building ? " cq-vplot--building" : ""}${smoky?.has(b) && !building ? " cq-vplot--smoky" : ""}`,
						style: {
							...pct(PLOTS[b]),
							width: `${widthAt(level)}%`
						},
						"aria-label": plotLabel(b, level, states[b].ok),
						"aria-pressed": picked === b,
						onClick: () => onPick(b),
						children: [
							art ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								className: "cq-vplot__art",
								src: art,
								alt: "",
								draggable: false
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BuildingSite, {}),
							level > 0 && !building && !smoky?.has(b) && (b === "smithy" || b === "forge") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chimney, {}),
							level > 0 && !building && b === "tower" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pennant, {}),
							smoky?.has(b) && !building && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Puffs, { kind: "smoke" }),
							building && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scaffold, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Puffs, { kind: "dust" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cq-vfloat",
									"aria-hidden": "true",
									children: floatText(cheer)
								})
							] })
						]
					}, building ? `${b}-${cheer.n}` : b);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `cq-vplot cq-vplot--gate${picked === "walls" ? " cq-vplot--picked" : ""}${cheer?.b === "walls" ? " cq-vplot--building" : ""}`,
					style: {
						...pct(GATE),
						width: "14%"
					},
					"aria-label": plotLabel("walls", e.levels.walls, states.walls.ok),
					"aria-pressed": picked === "walls",
					onClick: () => onPick("walls"),
					children: [smoky?.has("walls") && cheer?.b !== "walls" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Puffs, { kind: "smoke" }), cheer?.b === "walls" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Puffs, { kind: "dust" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-vfloat",
						"aria-hidden": "true",
						children: floatText(cheer)
					})] })]
				}, cheer?.b === "walls" ? `walls-${cheer.n}` : "walls"),
				walls && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					className: "cq-vground cq-vground--front",
					viewBox: `0 0 ${GROUND.w} ${GROUND.h}`,
					"aria-hidden": "true",
					preserveAspectRatio: "xMidYMid meet",
					children: walls.front
				}),
				VILLAGE_BUILDINGS.every((b) => e.levels[b] >= maxLevel(b)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fireworks, {}),
				order.map((b) => sign(b, e.levels[b], PLOTS[b])),
				sign("walls", e.levels.walls, {
					x: GATE.x,
					y: GATE.y - 10
				})
			]
		})
	});
}
//#endregion
//#region src/games/clans/nextStep.ts
/** The order a child is nudged to upgrade in, and why each one is worth it. */
var UPGRADE_HINTS = [
	["smithy", "Upgrade your Smithy for better weapons."],
	["forge", "Upgrade your Forge so your raiders hit harder."],
	["walls", "Upgrade your Walls so raiders do less damage."],
	["tower", "Upgrade your Tower so your defenders hit back harder."],
	["strongroom", "Upgrade your Strongroom to keep more gold safe."],
	["trainingHall", "Upgrade your Training Hall so training costs less."],
	["church", "Upgrade your Church for another free wake-up."],
	["barracks", "Upgrade your Barracks to make room for more troops."]
];
/** The one thing a child should do next in My Village. */
function nextVillageStep(clan) {
	const e = empireOf(clan);
	const left = buildsLeft(e);
	if (e.levels.barracks < 1) {
		const cost = upgradeCost("barracks", 1);
		if (left < 1) return { say: "Your builders are resting. Come back tomorrow to build your first Barracks." };
		if (clan.gold < cost) return { say: `Win ${cost} gold in the Mines, then build your first Barracks so troops can join you.` };
		return { say: "Build your first Barracks so troops can join you." };
	}
	if (might(e.troops) < 1) return { say: "Buy some troops, or win fights in the Mines so followers join you." };
	if (e.kingdomRaidsToday < CONFIG.empire.raids.kingdomPerDay) return { say: "Try a raid! Bunny Hollow is a good first one." };
	if (left > 0) {
		const hint = UPGRADE_HINTS.find(([b]) => e.levels[b] < maxLevel(b) && clan.gold >= upgradeCost(b, e.levels[b] + 1));
		if (hint) return { say: hint[1] };
		if (UPGRADE_HINTS.some(([b]) => e.levels[b] < maxLevel(b))) return { say: "Win more gold in the Mines to upgrade your village." };
	}
	return { say: "All done for today. Come back tomorrow." };
}
/** "(footman 1, axeman 2, knight 4)", from the config. */
function strengthKey() {
	return `(${TROOP_KINDS.map((k) => `${TROOP_NAMES[k].one} ${CONFIG.empire.troopMight[k]}`).join(", ")})`;
}
var LIGHT_WORDS = {
	win: "You should win",
	close: "A close fight",
	tough: "Too strong for now"
};
var WINS_AT = {
	"bunny-hollow": 15,
	"pebble-bridge": 45,
	"hilltop-hold": 100,
	ironwood: 175,
	stormcrag: 275,
	"dragons-rest": 440
};
var WIN_AT = 1.2;
var CLOSE_AT = .8;
/** Traffic light for an army of this strength against this strength. */
function trafficLight(myStrength, theirStrength) {
	if (theirStrength <= 0) return myStrength > 0 ? "win" : "close";
	if (myStrength >= theirStrength * WIN_AT) return "win";
	if (myStrength >= theirStrength * CLOSE_AT) return "close";
	return "tough";
}
function kingdomLight(myStrength, k) {
	const winsAt = WINS_AT[k.id];
	if (winsAt === void 0) return trafficLight(myStrength, might(k.troops));
	if (myStrength >= winsAt) return "win";
	if (myStrength >= winsAt * .6) return "close";
	return "tough";
}
//#endregion
//#region src/games/clans/CenturyBanner.tsx
var KEY = "cq-century-banner";
var read = () => {
	try {
		return localStorage.getItem(KEY) === "1";
	} catch {
		return false;
	}
};
/** Century Club "Ladder banner" look: a pick kept on this device only, shown only in the pupil's own village. */
function useCenturyBanner() {
	const days = useCenturyDays();
	const open = hasUnlock("clan-banner", days ?? 0);
	const [picked, setPicked] = (0, import_react.useState)(read);
	const set = (on) => {
		setPicked(on);
		try {
			localStorage.setItem(KEY, on ? "1" : "0");
		} catch {}
	};
	return {
		open,
		on: open && picked,
		set
	};
}
/** The banner hanging in the village corner (a look only). Painted picture when there is one, else drawn here. */
function CenturyBannerHang() {
	const art = centuryBannerArt();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cq-cbanner",
		"aria-hidden": "true",
		children: art ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: art,
			alt: ""
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cq-cbanner__cloth",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "100" })
		})
	});
}
/** The switch under the village, with the lock note until it is earned. */
function CenturyBannerToggle({ open, on, set }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "cq-cbanner-pick",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "checkbox",
				checked: on,
				disabled: !open,
				onChange: (ev) => set(ev.target.checked)
			}), " Hang the Ladder banner in my village"] }),
			" ",
			!open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: "clan-banner" })
		]
	});
}
//#endregion
//#region src/games/clans/MyVillage.tsx
var none = () => ({
	footman: 0,
	axeman: 0,
	knight: 0
});
var nameOf = (kind, n) => n === 1 ? TROOP_NAMES[kind].one : TROOP_NAMES[kind].many;
var BUILDS = CONFIG.empire.buildsPerDay;
/** The building levels this pupil last saw, so a level a raid knocked off shows smoke (V2). Kept on this device only. */
var seenKey = (clanName) => `cq-village-seen:${clanName}`;
var readSeen = (clanName) => {
	try {
		return JSON.parse(localStorage.getItem(seenKey(clanName)) ?? "{}") ?? {};
	} catch {
		return {};
	}
};
/**
* My Village: the living village fills the top (with the game's title and the purse on it, and the raid buttons in its
* bottom corners); tap a building for its card and Upgrade button; the Barracks' card also shows the troops (James, 17 Nov 2026).
* One purse pays for everything. The area and fence questions are asked when you upgrade, but they never stop it.
*/
function MyVillage({ session, onChange, onBack, onRaid, onClassRaid, onDuels, top }) {
	const { clan } = session;
	const e = empireOf(clan);
	const [phase, setPhase] = (0, import_react.useState)({ t: "idle" });
	const [mix, setMix] = (0, import_react.useState)(none());
	const [picked, setPicked] = (0, import_react.useState)();
	const [cheer, setCheer] = (0, import_react.useState)();
	const [note, setNote] = (0, import_react.useState)();
	const banner = useCenturyBanner();
	const [seenBefore] = (0, import_react.useState)(() => readSeen(clan.name));
	const smoky = new Set(VILLAGE_BUILDINGS.filter((b) => (seenBefore[b] ?? 0) > e.levels[b]));
	const levelsKey = VILLAGE_BUILDINGS.map((b) => e.levels[b]).join(",");
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(seenKey(clan.name), JSON.stringify(Object.fromEntries(VILLAGE_BUILDINGS.map((b, i) => [b, Number(levelsKey.split(",")[i])]))));
		} catch {}
	}, [clan.name, levelsKey]);
	const idle = () => setPhase({ t: "idle" });
	const step = nextVillageStep(clan);
	const left = buildsLeft(e);
	const saved = e.buildsSaved ?? 0;
	const today = Math.max(0, BUILDS - e.buildsToday);
	const levels = villageLevels(e);
	const complete = villageComplete(e);
	const army = might(e.troops);
	const total = TROOP_KINDS.reduce((t, k) => t + mix[k], 0);
	const mixCheck = canBuyMix(session, mix);
	const bill = troopBillOf(mix);
	const upgradeNow = (b) => {
		const before = empireOf(clan);
		const level = before.levels[b] + 1;
		const cost = upgradeCost(b, level);
		const next = upgradeBuilding(session, b);
		if (!next) {
			const why = canUpgradeBuilding(session, b);
			return setPhase({
				t: "done",
				text: why.ok ? "That could not be done right now." : why.say
			});
		}
		onChange(next, {
			type: "upgrade",
			building: b
		});
		const after = empireOf(next.clan);
		const joined = after.troops.footman - before.troops.footman;
		const text = `The ${BUILDING_NAMES[b]} is now level ${level}. That cost ${cost} gold. Builds left: ${buildsLeft(after)}.${joined > 0 ? ` ${joined} ${nameOf("footman", joined)} joined your army.` : ""}`;
		setPhase({ t: "idle" });
		setPicked(b);
		setNote(text);
		setCheer((c) => ({
			b,
			level,
			n: (c?.n ?? 0) + 1
		}));
	};
	const buy = (m) => {
		const next = buyTroopMix(session, m);
		if ("fail" in next) return setPhase({
			t: "done",
			text: next.fail.say
		});
		onChange(next, {
			type: "buyTroops",
			mix: m
		});
		setMix(none());
		setPhase({
			t: "done",
			text: `Your troops arrived. That cost ${troopBillOf(m)} gold.`
		});
	};
	const upgradeButton = (b) => {
		const level = e.levels[b];
		const max = maxLevel(b);
		const check = canUpgradeBuilding(session, b);
		const name = BUILDING_NAMES[b];
		const price = level < max ? upgradeCost(b, level + 1) : 0;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "cq-btn cq-btn--hot",
			disabled: !check.ok,
			"aria-describedby": check.ok ? void 0 : `why-${b}`,
			"aria-label": level >= max ? `${name} is fully built` : `Upgrade ${name} to level ${level + 1} for ${price} gold`,
			onClick: () => upgradeNow(b),
			children: level >= max ? "Fully built" : `Upgrade · ${price} gold`
		}), !check.ok && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
			id: `why-${b}`,
			className: check.why === "max" ? "cq-soft" : "cq-warn",
			children: check.say
		})] });
	};
	const troopsPanel = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-vtroops",
		role: "group",
		"aria-label": "Troops",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Troops" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft",
				children: [
					"Your Barracks (level ",
					e.levels.barracks,
					") decide how many troops you can have."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "cq-troops",
				children: TROOP_KINDS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					troopArt(k) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "cq-troop-art",
						src: troopArt(k),
						alt: ""
					}),
					e.troops[k],
					" ",
					nameOf(k, e.troops[k]),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cq-soft",
						children: [
							"(room for ",
							room(e, k),
							" more, holds ",
							capacity(e, k),
							", costs ",
							CONFIG.empire.troopCost[k],
							" each)"
						]
					})
				] }, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Army strength: ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: army }),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cq-soft",
					children: strengthKey()
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"You have ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: clan.followers }),
				" ",
				clan.followers === 1 ? "follower" : "followers",
				". New followers join as footmen while there is room."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: "Buy troops" }),
			TROOP_KINDS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
				TROOP_NAMES[k].many[0].toUpperCase() + TROOP_NAMES[k].many.slice(1),
				" (",
				CONFIG.empire.troopCost[k],
				" gold each, room for ",
				room(e, k),
				")",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					min: 0,
					value: mix[k],
					"aria-label": `How many ${TROOP_NAMES[k].many}`,
					onChange: (ev) => setMix({
						...mix,
						[k]: Math.max(0, Math.floor(Number(ev.target.value) || 0))
					})
				})
			] }) }, k)),
			total > 0 && !mixCheck.ok && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-warn",
				children: mixCheck.say
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-actions",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cq-btn cq-btn--hot",
					disabled: total < 1 || !mixCheck.ok,
					onClick: () => buy(mix),
					children: total < 1 ? "Pick some troops" : `Buy for ${bill} gold`
				}), total > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "cq-soft",
					children: [
						"(about ",
						bill,
						" gold)"
					]
				})]
			})
		]
	});
	const states = Object.fromEntries(VILLAGE_BUILDINGS.map((x) => [x, { ok: canUpgradeBuilding(session, x).ok }]));
	const b = picked;
	const pick = (x) => {
		setNote(void 0);
		idle();
		setPicked(x);
	};
	const card = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (picked) card.current?.scrollIntoView({
			block: "nearest",
			behavior: "smooth"
		});
	}, [picked]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-place",
		"aria-label": "My Village",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-vstage2",
				children: [
					top,
					banner.on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyBannerHang, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VillageScene, {
						e,
						states,
						picked: b,
						total: levels,
						cheer,
						smoky,
						onPick: (x) => pick(x === picked ? void 0 : x)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn cq-btn--hot cq-vstage2__raid cq-vstage2__raid--left",
						onClick: onRaid,
						children: "Raid a kingdom / Practice battle"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn cq-btn--hot cq-vstage2__raid cq-vstage2__raid--right",
						onClick: onClassRaid,
						children: "Village Raids"
					}),
					onDuels && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn cq-btn--hot cq-vstage2__raid cq-vstage2__raid--duel",
						onClick: onDuels,
						children: "⚔️ Duel Arena"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-place__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "My Village" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to the clan"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-panel cq-vpanel",
				"aria-live": "polite",
				ref: card,
				children: [
					phase.t === "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "status",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "cq-note",
							children: phase.text
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							"data-key": "enter",
							type: "button",
							className: "cq-btn cq-btn--hot",
							autoFocus: true,
							onClick: idle,
							children: "Carry on"
						})]
					}),
					note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-ok",
						role: "status",
						children: note
					}),
					b ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `cq-vcard${b === "barracks" ? " cq-vcard--barracks" : ""}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "cq-vcard__info",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "cq-vpanel__head",
									children: [buildingArt(b, e.levels[b]) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										className: `cq-building-art${e.levels[b] === 0 ? " cq-bcard__art--unbuilt" : ""}`,
										src: buildingArt(b, e.levels[b]),
										alt: ""
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: BUILDING_NAMES[b] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "cq-bcard__level",
									children: [
										"Level ",
										e.levels[b],
										" of ",
										maxLevel(b),
										e.levels[b] === 0 && " (not built yet)"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "cq-soft",
									children: BUILDING_BLURBS[b]
								}),
								upgradeButton(b),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									"data-key": "esc",
									type: "button",
									className: "cq-btn cq-vpanel__close",
									onClick: () => pick(void 0),
									children: "Close"
								})
							]
						}), b === "barracks" && troopsPanel]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [smoky.size > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-warn",
						children: [
							"Raiders knocked down part of your ",
							[...smoky].map((x) => BUILDING_NAMES[x]).join(", "),
							". Upgrade ",
							smoky.size === 1 ? "it" : "them",
							" to rebuild."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-soft",
						children: [
							"Tap a building to see what it does and upgrade it. ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⚒"
							}),
							" means you can upgrade it now. Your troops live in the Barracks."
						]
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyBannerToggle, { ...banner }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-panel cq-nextstep",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "What to do next:" }),
					" ",
					step.say
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `cq-goal${complete ? " cq-goal--done" : ""}`,
				children: [
					complete && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-ribbon",
						role: "status",
						children: "Village complete!"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							"Village ",
							levels,
							" / ",
							VILLAGE_TOTAL
						] }),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cq-soft",
							children: complete ? "Every building is at its top level!" : `${VILLAGE_TOTAL - levels} ${VILLAGE_TOTAL - levels === 1 ? "level" : "levels"} to go`
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "cq-goal__bar",
						role: "progressbar",
						"aria-label": "Village progress",
						"aria-valuemin": 0,
						"aria-valuemax": VILLAGE_TOTAL,
						"aria-valuenow": levels,
						"aria-valuetext": `${levels} of ${VILLAGE_TOTAL} levels built`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cq-goal__fill",
							style: { width: `${levels / VILLAGE_TOTAL * 100}%` }
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
					"Builds left: ",
					left,
					saved > 0 && ` (${today} today + ${saved} saved)`
				] }),
				" · Clan purse: ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [clan.gold, " gold"] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft",
				children: [
					"Builds you don't use are saved for later, up to ",
					CONFIG.empire.buildsSavedMax,
					"."
				]
			})
		]
	});
}
//#endregion
//#region src/games/clans/Raid.tsx
var B = CONFIG.empire.battle;
var PUSH_HELP = {
	careful: "Your troops hit softer, but fewer of them are hurt.",
	steady: "A bit of both. A good choice to start with.",
	bold: "Your troops hit harder, but more of them are hurt."
};
var troopList = (t) => {
	const bits = TROOP_KINDS.filter((k) => t[k] > 0).map((k) => `${t[k]} ${t[k] === 1 ? TROOP_NAMES[k].one : TROOP_NAMES[k].many}`);
	return bits.length ? bits.join(", ") : "none";
};
/** The words for how a battle ended. Nobody is hurt in the story: it is about the armies giving way. */
var ENDING = {
	won: {
		title: "The defenders give way!",
		text: "Your army won the day."
	},
	lost: {
		title: "Your army falls back",
		text: "The defenders held, so your army heads home to try again."
	},
	stalemate: {
		title: "A stalemate",
		text: "Neither side gave way, so nobody won."
	}
};
/** A wide painting (a kingdom, or the battlefield), the 800 copy on phones. Decoration: the words say the same. */
function Wide({ art, id, sizes = "(max-width: 760px) 100vw, 360px" }) {
	if (!art.wide) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "cq-wide-art",
		src: art.wide,
		srcSet: art.small && art.small !== art.wide ? `${art.small} 800w, ${art.wide} 1600w` : void 0,
		sizes,
		alt: "",
		"data-art": id
	});
}
/** Raid a kingdom, or have a Practice battle with it: pick the kingdom, make the battle plan, see how it went. */
function Raid({ session, onChange, onBack }) {
	const { clan } = session;
	const e = empireOf(clan);
	const [phase, setPhase] = (0, import_react.useState)({ t: "plan" });
	const [kingdomId, setKingdomId] = (0, import_react.useState)(KINGDOMS[0].id);
	const [push, setPush] = (0, import_react.useState)("steady");
	const kingdom = kingdomById(kingdomId);
	const noRaid = canRaid(session);
	const army = might(e.troops);
	const go = (k, friendly) => {
		const war = sendArmy(session, k.id, push, friendly);
		if ("ok" in war) return;
		onChange(war.session, {
			type: friendly ? "war" : "raid",
			kingdom: k.id,
			push
		});
		setPhase({
			t: "result",
			kingdom: k,
			war
		});
	};
	let body;
	if (phase.t === "result") {
		const { war, kingdom: k } = phase;
		const r = war.result;
		const end = ENDING[r.outcome];
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-panel cq-war",
			role: "group",
			"aria-label": "How it went",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wide, {
					art: war.friendly ? sceneArt("battlefield") : kingdomScene(k.id),
					id: war.friendly ? "battlefield" : k.id,
					sizes: "(max-width: 1100px) 100vw, 1100px"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
					war.friendly ? "Practice battle" : "Raid",
					" on ",
					k.name,
					": ",
					end.title
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: end.text }),
				war.friendly ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cq-note",
					children: "This was only practice. Nobody lost anything and nobody won anything, and it did not use up today's raid."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					children: r.outcome === "won" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						"You won ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [war.gold, " gold"] }),
						" of loot. It is in your purse."
					] }) : "You did not win any loot this time."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Troops that did not come home: ",
					troopList(r.attackerLost),
					"."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cq-soft",
					children: [
						"Strength left after each round (you start with ",
						r.startAttacker,
						", they start with ",
						r.startDefender,
						"):"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "cq-rounds",
					children: r.rounds.map((rd) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						label: `Round ${rd.round}: your army`,
						value: rd.attacker,
						max: r.startAttacker,
						kind: "hp"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						label: `Round ${rd.round}: ${k.name}`,
						value: rd.defender,
						max: r.startDefender,
						kind: "sp"
					})] }, rd.round))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cq-actions",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						"data-key": "enter",
						type: "button",
						className: "cq-btn cq-btn--hot",
						autoFocus: true,
						onClick: () => setPhase({ t: "plan" }),
						children: "Carry on"
					})
				})
			]
		});
	} else body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-land",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Pick a kingdom" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "cq-kingdoms",
						children: KINGDOMS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "cq-btn",
							"aria-pressed": kingdomId === k.id,
							onClick: () => setKingdomId(k.id),
							children: [
								k.name,
								": ",
								k.feel,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "cq-soft",
									children: [
										"(",
										LIGHT_WORDS[kingdomLight(army, k)],
										")"
									]
								})
							]
						}) }, k.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wide, {
						art: kingdomScene(kingdom.id),
						id: kingdom.id
					}, kingdom.id),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: kingdom.name }),
						" is ",
						kingdom.feel,
						". ",
						kingdom.blurb,
						" It keeps about ",
						kingdom.treasury,
						" gold in its treasury."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The battle plan" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-soft",
						children: [
							"Your army: ",
							troopList(e.troops),
							" (strength ",
							army,
							"). The battle is ",
							B.rounds,
							" rounds. A win takes ",
							B.loot,
							"% of what the kingdom keeps in its treasury."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "cq-sides",
						role: "group",
						"aria-label": "How hard",
						children: PUSHES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "cq-btn",
							"aria-pressed": push === p,
							onClick: () => setPush(p),
							children: PUSH_NAMES[p]
						}, p))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-soft",
						children: [
							PUSH_NAMES[push],
							": ",
							PUSH_HELP[push]
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Send the army" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cq-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "cq-btn cq-btn--hot",
							disabled: noRaid !== null,
							onClick: () => go(kingdom, false),
							children: ["Raid ", kingdom.name]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "cq-btn",
							disabled: army === 0,
							onClick: () => go(kingdom, true),
							children: ["Practice battle with ", kingdom.name]
						})]
					}),
					noRaid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-warn",
						children: noRaid
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cq-soft",
						children: "A raid can win gold, but some troops don't come home. You can raid once a day. A practice battle is only for practice: nothing is won or lost, and it doesn't use up your raid."
					})
				]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-place",
		"aria-label": "Raid a kingdom",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-place__head",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Raid a kingdom" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				"data-key": "esc",
				type: "button",
				className: "cq-btn",
				onClick: onBack,
				children: "Back to My Village"
			})]
		}), body]
	});
}
//#endregion
//#region src/games/clans/Quest.tsx
var LETTERS = "ABC";
/** What the prize was, in plain words. */
function prizeLine(p) {
	const bits = [
		p.gold > 0 && `${p.gold} gold`,
		p.followers > 0 && `${p.followers} new follower${p.followers === 1 ? "" : "s"}`,
		p.points > 0 && `${p.points} training point${p.points === 1 ? "" : "s"} for everyone`,
		p.item && `${p.item.name} for ${p.item.member}`
	].filter(Boolean);
	return bits.length ? `You got: ${bits.join(", ")}.` : "This one is just for the story.";
}
/**
* One quest a day, as one painted stage: the quest's painting fills the screen, the story and the choice buttons sit on
* it, a puzzle pops up over it, and the ending swaps in its own painting (when painted) with the prize.
*/
function Quest({ session, ask, onChange, onBack, top }) {
	const quest = questToday(session);
	const [phase, setPhase] = (0, import_react.useState)({
		t: "story",
		shown: 1
	});
	const used = questUsed(session) && phase.t !== "result";
	const finish = (q, choice, right) => {
		const res = doQuest(session, q, choice, right);
		if ("ok" in res) return;
		onChange(res.session, {
			type: "quest",
			choice,
			answers: []
		});
		setPhase({
			t: "result",
			choice,
			text: res.done.text,
			prize: res.done.prize,
			right
		});
	};
	const pick = (q, choice) => {
		const c = q.choices[choice];
		if (!choiceOpen(session.clan, c).open) return;
		if (c.puzzle && ask) setPhase({
			t: "puzzle",
			choice
		});
		else finish(q, choice, c.puzzle ? true : null);
	};
	const choosing = !!quest && !used && phase.t === "story" && phase.shown >= quest.story.length;
	/** Letters pick a choice when the choices are showing. */
	const keys = (event) => {
		if (!choosing || !quest || event.ctrlKey || event.metaKey || event.altKey) return;
		const index = LETTERS.indexOf(event.key.toUpperCase());
		if (event.key.length === 1 && index >= 0 && index < quest.choices.length) {
			event.preventDefault();
			pick(quest, index);
		}
	};
	const base = quest ? questArt(quest.title) : {};
	const ending = quest && phase.t === "result" ? questEndArt(quest.title, phase.choice, phase.right === false) : {};
	const art = ending.wide ? ending : base.wide ? base : sceneArt("quests");
	const picKey = ending.wide ? "end" : "quest";
	let box;
	let pop = null;
	if (!quest) box = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "There is no quest that suits today's settings. Try again tomorrow." });
	else if (used) box = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "status",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your clan has already done its quest today. Well done! A new one is waiting tomorrow." })
	});
	else if (phase.t === "result") box = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		children: [
			phase.right !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `cq-qstage__badge ${phase.right ? "is-win" : ""}`,
				children: phase.right ? "Both right! You solved it." : "Not both right this time, but the story carries on."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: phase.text }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-qstage__prize",
				children: prizeLine(phase.prize)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-qstage__row",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "enter",
					type: "button",
					className: "cq-btn cq-btn--hot",
					autoFocus: true,
					onClick: onBack,
					children: "Carry on"
				})
			})
		]
	});
	else if (phase.t === "puzzle") {
		const choice = phase.choice;
		box = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: quest.story[quest.story.length - 1] });
		pop = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cq-qstage__pop",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-panel",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LadderAsk, {
					kind: "quest",
					ask,
					title: quest.title,
					note: `${quest.choices[choice].label}. Get both right for the big prize.`,
					onDone: (right) => finish(quest, choice, right.length === 2 && right.every(Boolean)),
					onSkip: () => finish(quest, choice, false)
				}, `${quest.id}-${choice}`)
			})
		});
	} else {
		const shown = phase.shown;
		const { value: charm, member } = bestCharm(session.clan);
		box = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cq-quest-story",
			children: quest.story.slice(0, shown).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: p }, i))
		}), shown < quest.story.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cq-qstage__row",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				"data-key": "enter",
				type: "button",
				className: "cq-btn cq-btn--hot",
				autoFocus: true,
				onClick: () => setPhase({
					t: "story",
					shown: shown + 1
				}),
				children: "Read on"
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "group",
			"aria-label": "What will you do? Press the letter shown, or tap a choice",
			className: "cq-quest-choices",
			children: [quest.choices.map((c, i) => {
				const open = choiceOpen(session.clan, c);
				const why = !open.open ? open.say : void 0;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `cq-btn cq-quest-choice${open.open ? "" : " cq-quest-choice--locked"}`,
					"aria-disabled": !open.open || void 0,
					"aria-describedby": why ? `qwhy-${i}` : void 0,
					autoFocus: i === 0,
					onClick: () => pick(quest, i),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: LETTERS[i] }),
						" ",
						c.label,
						c.charm && " (charm)"
					]
				}), why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					id: `qwhy-${i}`,
					className: "cq-soft cq-quest-why",
					children: why
				})] }, i);
			}), quest.choices.some((c) => c.charm) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft cq-quest-charm",
				children: [
					"Your most charming member is ",
					member?.name,
					" (charisma ",
					charm,
					")."
				]
			})]
		})] });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `cq-place cq-qstage ${phase.t === "result" ? "is-done" : ""}`,
		"aria-label": "The Quest",
		onKeyDown: keys,
		children: [
			art.wide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "cq-qstage__pic",
				src: art.wide,
				srcSet: art.small && art.small !== art.wide ? `${art.small} 800w, ${art.wide} 1600w` : void 0,
				sizes: "(max-width: 1100px) 100vw, 1100px",
				alt: ""
			}, picKey),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-qstage__glow",
				"aria-hidden": "true"
			}),
			phase.t === "result" && phase.right !== false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-qstage__sparkle",
				"aria-hidden": "true",
				children: Array.from({ length: 14 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { "--i": i } }, i))
			}),
			top,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-qstage__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: quest && !used ? quest.title : "Today’s quest" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					autoFocus: used || !quest,
					onClick: onBack,
					children: "Back to the clan"
				})]
			}),
			session.questPick && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft cq-qstage__test",
				children: [
					"Test pick: quest number ",
					session.questPick,
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-qstage__box",
				children: box
			}, phase.t),
			pop
		]
	});
}
//#endregion
//#region src/games/clans/Training.tsx
/** The Training Hall: spend a member's points. Pick what to train, then choose how many. */
function Training({ session, onChange, onBack }) {
	const { clan } = session;
	const [mi, setMi] = (0, import_react.useState)(0);
	const [phase, setPhase] = (0, import_react.useState)({ t: "idle" });
	const member = clan.members[mi];
	const hall = clan.village.trainingHall;
	const options = trainOptions(member, hall);
	const idle = () => setPhase({ t: "idle" });
	const pick = (opt) => setPhase({
		t: "choose",
		opt
	});
	const buyNow = (key, count, label) => {
		const next = train(session, mi, key, count);
		if (!next) return;
		onChange(next, {
			type: "train",
			member: mi,
			key,
			count
		});
		setPhase({
			t: "done",
			text: `${member.name} trained ${label} ${count > 1 ? `${count} times` : "once"}. ${next.clan.members[mi].points} points left.`
		});
	};
	let body;
	if (phase.t === "choose") {
		const { opt } = phase;
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-panel",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				title: TRAIN_HELP[opt.key],
				children: [
					opt.label,
					": ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [opt.cost, " points"] }),
					" for each ",
					opt.gives,
					". ",
					member.name,
					" has ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: member.points }),
					" points."
				]
			}), opt.most === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-warn",
				children: "That is not possible right now."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-actions",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn cq-btn--hot",
						autoFocus: true,
						onClick: () => buyNow(opt.key, 1, opt.label.toLowerCase()),
						children: "Buy 1"
					}),
					opt.most > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => buyNow(opt.key, opt.most, opt.label.toLowerCase()),
						children: [
							"Buy ",
							opt.most,
							" (all you can)"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						"data-key": "esc",
						type: "button",
						className: "cq-btn",
						onClick: idle,
						children: "Not now"
					})
				]
			})]
		});
	} else if (phase.t === "done") body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-panel",
		role: "status",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "cq-note",
			children: phase.text
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			"data-key": "enter",
			type: "button",
			className: "cq-btn cq-btn--hot",
			autoFocus: true,
			onClick: idle,
			children: "Keep training"
		})]
	});
	else body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
		className: "cq-train",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("caption", {
				className: "cq-soft",
				children: [
					"Training Hall level ",
					hall,
					". Choose what to train. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-rec",
						children: "★ Main"
					}),
					" is the most important stat for a ",
					member.cls,
					", and ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-rec cq-rec--also",
						children: "Also good"
					}),
					" are worth training next. Hover over a name to see what it does."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: "What"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: "Each costs"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: "Buy"
					})
				})
			] }) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
					scope: "row",
					title: TRAIN_HELP[o.key],
					children: [
						o.label,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecBadge, {
							cls: member.cls,
							stat: o.key
						}),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
							className: "cq-soft",
							children: o.gives
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [o.cost, " points"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cq-btn",
					disabled: o.most === 0,
					"aria-label": `Train ${o.label}`,
					onClick: () => pick(o),
					children: o.most === 0 ? member.points === 0 ? "No points" : o.cost > member.points ? "Not enough" : "At the top" : "Train"
				}) })
			] }, o.key)) })
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-place",
		"aria-label": "The Training Hall",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-place__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceSprite, { place: "training" }), " The Training Hall"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to the clan"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft",
				children: [
					"Members earn ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [CONFIG.pointsPerLevel, " training points"] }),
					" for every level. Who is training?"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-pick",
				role: "group",
				"aria-label": "Who is training?",
				children: clan.members.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "cq-btn cq-pick__btn",
					"aria-pressed": i === mi,
					onClick: () => {
						setMi(i);
						idle();
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
						race: m.race,
						cls: m.cls,
						look: lookOf(m),
						scale: 2
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: m.name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [m.points, " points to spend"] })
					] })]
				}, m.name))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: member.name }),
					" has ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: member.points }),
					" points left."
				]
			}),
			body
		]
	});
}
//#endregion
//#region src/games/clans/Hall.tsx
/** "2026-11-03" as "3 Nov" (no time zones: the date is read as written). */
function shortDate(iso) {
	const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
	if (!m) return iso;
	return `${Number(m[3])} ${[
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec"
	][Number(m[2]) - 1] ?? ""}`.trim();
}
/** Newest season first. */
function bySeason(rows) {
	return [...new Set(rows.map((r) => r.season))].sort((a, b) => b - a).map((season) => ({
		season,
		rows: rows.filter((r) => r.season === season)
	}));
}
/** The seasons to show, with `extra` (the season the fame top 10 is for) added if it has no builders or slayers. */
function withSeason(seasons, extra) {
	if (!extra || seasons.some((s) => s.season === extra)) return seasons;
	return [...seasons, {
		season: extra,
		rows: []
	}].sort((a, b) => b.season - a.season);
}
/** A finished season's top 10 clans by fame (pupils only), the champions first. Clan names only. */
function FameTop({ past }) {
	const monster = MONSTER_LOOKS[monsterOf(past.season)].short;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: "Most fame" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "cq-hall__fame",
		children: past.top.map((c, i) => {
			const banner = bannerArt(c.clanName);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: c.isMe ? "cq-me" : void 0,
				children: [
					banner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: banner,
						alt: "",
						width: 24,
						height: 24
					}),
					i === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						title: `Season ${past.season} Champions`,
						"aria-label": `Season ${past.season} Champions`,
						children: "👑 "
					}),
					c.clanName,
					c.isMe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-soft",
						children: " (you)"
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cq-soft",
						children: [c.fame.toLocaleString(), " fame"]
					}),
					c.monster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						title: `Beat ${monster}`,
						children: " 🦷"
					}),
					c.village && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						title: "Finished the whole village",
						children: " 🏰"
					})
				]
			}, `f-${c.clanName}-${i}`);
		})
	})] });
}
/**
* The Hall of Legends: the clans that finished their whole village (and, later, beat the monster), one list for each season.
* Clan names and dates only.
*/
function Hall({ load, past, onWatch, onBack }) {
	const [rows, setRows] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let current = true;
		load().then((r) => current && setRows(r ?? []), () => current && setFailed(true));
		return () => {
			current = false;
		};
	}, [load]);
	const seasons = rows ? bySeason(rows) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-hall",
		"aria-label": "Hall of Legends",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Hall of Legends" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-soft",
				children: "Clans that finished their whole village, beat the monster or won the most fame. They stay here forever, even after a new season starts."
			}),
			past && onWatch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-actions",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "cq-btn",
					onClick: onWatch,
					children: [
						"🎺 Watch the Season ",
						past.season,
						" ceremony"
					]
				})
			}),
			failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-note",
				role: "alert",
				children: "We couldn't load the Hall of Legends just now."
			}) : !rows ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: "Loading the Hall of Legends…"
			}) : seasons.length === 0 && !past?.top.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-panel",
				role: "status",
				children: "No legends yet. Be the first to finish your whole village!"
			}) : withSeason(seasons, past?.season).map(({ season, rows: list }) => {
				const builders = list.filter((r) => r.villageDoneOn);
				const slayers = list.filter((r) => r.monsterDoneOn);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "cq-panel",
					"aria-label": `Season ${season}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: ["Season ", season] }),
						builders.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: "Village builders" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: builders.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: r.isMe ? "cq-me" : void 0,
							children: [
								r.clanName,
								r.isMe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cq-soft",
									children: " (you)"
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cq-soft",
									children: shortDate(r.villageDoneOn)
								})
							]
						}, `b-${r.clanName}`)) })] }),
						slayers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: "Monster slayers" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: slayers.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: r.isMe ? "cq-me" : void 0,
							children: [
								r.clanName,
								r.isMe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cq-soft",
									children: " (you)"
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cq-soft",
									children: shortDate(r.monsterDoneOn)
								})
							]
						}, `m-${r.clanName}`)) })] }),
						past?.season === season && past.top.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FameTop, { past })
					]
				}, season);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-actions",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to the scoreboard"
				})
			})
		]
	});
}
//#endregion
//#region src/games/clans/Scoreboard.tsx
/**
* The Scoreboard: the top ten clans by fame, and your own clan. Clan names and fame only: no pupil's name, and never anything about maths.
* With a server the rows come from the database (`load`); on the test page they are pretend clans.
*/
function Scoreboard({ session, load, hall, past, onWatch, onBack }) {
	const [rows, setRows] = (0, import_react.useState)(load ? null : pretendBoard(session));
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [showHall, setShowHall] = (0, import_react.useState)(false);
	/** The Hall button shows only once the database has said it has a Hall (an older database does not). */
	const [hallThere, setHallThere] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!hall) return;
		let current = true;
		hall().then((r) => current && setHallThere(r !== null), () => current && setHallThere(true));
		return () => {
			current = false;
		};
	}, [hall]);
	(0, import_react.useEffect)(() => {
		if (!load) {
			setRows(pretendBoard(session));
			return;
		}
		let current = true;
		setFailed(false);
		load().then((r) => current && setRows(r), () => current && setFailed(true));
		return () => {
			current = false;
		};
	}, [
		load,
		session.fame,
		session
	]);
	if (showHall && hall) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hall, {
		load: hall,
		past,
		onWatch,
		onBack: () => setShowHall(false)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-scoreboard",
		"aria-label": "Scoreboard",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Scoreboard" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft",
				children: [
					"Season ",
					session.season ?? 1,
					". Fame comes from winning in the Mines, beating bosses, wars and raids, and from helping the class build in the village. It never comes from maths scores. Only clan names are shown."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Your fame: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: session.fame ?? 0 })] }),
			failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cq-note",
				role: "alert",
				children: "We couldn't load the scoreboard just now."
			}) : !rows ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: "Loading the scoreboard…"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "cq-table",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
						className: "cq-soft",
						children: "The top ten clans by fame, and your clan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Place"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Clan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Fame"
						})
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: r.isMe ? "cq-me" : void 0,
						"aria-current": r.isMe ? "true" : void 0,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.place }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
								scope: "row",
								children: [
									bannerArt(r.name) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										className: "cq-rowbanner",
										src: bannerArt(r.name),
										alt: ""
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "cq-rowbanner",
										"aria-hidden": "true"
									}),
									r.name,
									r.isMe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "cq-soft",
										children: " (you)"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.fame })
						]
					}, `${r.place}-${r.name}-${r.isMe}`)) })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-actions",
				children: [hall && hallThere && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cq-btn cq-btn--hot",
					onClick: () => setShowHall(true),
					children: "Hall of Legends"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to the clan"
				})]
			})
		]
	});
}
//#endregion
//#region src/games/clans/SeasonRoad.tsx
var EMOJI = {
	build: "🔨",
	ready: "🛒",
	new: "🌅"
};
/** "This season": four round stops on a road (Build, Get ready, Monster week, New season) that fills up as the days pass. Nothing shows until the season clock is on. */
function SeasonRoad({ clock, clan }) {
	const [open, setOpen] = (0, import_react.useState)(null);
	const [whatNext, setWhatNext] = (0, import_react.useState)(false);
	if (!clock || clock.number <= 0 || !clock.clockOn) return null;
	const kind = monsterOf(clock.number);
	const look = MONSTER_LOOKS[kind];
	const beaten = beatenThisSeason(clan, clock.number);
	const road = seasonRoad(clock, look, beaten);
	const banner = seasonBanner(clock, look, beaten);
	const notes = {
		build: "Win in the Mines, do quests and raid kingdoms to level up and build your village.",
		ready: "The Market sells fire arrows, healing potions and a giant net for the monster.",
		monster: `${look.bigHelp} Lose and it comes back tomorrow, a little more tired.`,
		new: "Every clan starts again at level 1 with a fresh village. Trophies, achievements and the Hall of Legends stay forever."
	};
	const art = (id) => id === "monster" ? seasonMonsterArt(kind) : stageArt(id);
	const shown = road.stages.find((s) => s.id === open);
	const { before, strong, after } = road.headline;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-road",
		"aria-label": road.label,
		children: [
			banner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `cq-road__banner cq-road__banner--${banner.kind}`,
				role: "note",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [banner.kind === "last" ? "⏳ " : "⚔️ ", banner.title] }),
					" ",
					banner.text,
					" ",
					banner.kind === "last" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-road__next-btn",
						"aria-expanded": whatNext,
						onClick: () => setWhatNext(!whatNext),
						children: whatNext ? "Hide" : "What happens next?"
					}),
					whatNext && banner.kind === "last" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonChanges, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-road__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
					"Season ",
					clock.number,
					" · day ",
					clock.day,
					" of ",
					CONFIG.season.length
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					before,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: strong }),
					after
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-road__track",
				style: { ["--cq-road-fill"]: `${road.fill * 100}%` },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cq-road__bar",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "cq-road__fill" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "cq-road__stops",
					children: road.stages.map((s) => {
						const src = art(s.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: `is-${s.state}`,
							"data-stage": s.id,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-expanded": open === s.id,
								onClick: () => setOpen(open === s.id ? null : s.id),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "cq-road__medal",
										children: src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src,
											alt: ""
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "cq-road__emoji",
											"aria-hidden": "true",
											children: s.id === "monster" ? look.emoji : EMOJI[s.id]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "cq-road__name",
										children: s.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: s.when }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
										className: "cq-road__say",
										children: s.say
									})
								]
							})
						}, s.id);
					})
				})]
			}),
			shown && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-road__note",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [shown.name, "."] }),
					" ",
					notes[shown.id]
				]
			})
		]
	});
}
/** What a new season keeps and what starts again, side by side (the last-chance banner and, later, the new-season ceremony). */
function SeasonChanges() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-changes",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-changes__col cq-changes__col--keep",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: "Stays forever" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: SEASON_KEEPS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: k.emoji
				}),
				" ",
				k.text
			] }, k.text)) })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-changes__col cq-changes__col--reset",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: "Starts again" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: SEASON_RESETS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: k.emoji
				}),
				" ",
				k.text
			] }, k.text)) })]
		})]
	});
}
//#endregion
//#region src/games/clans/SeasonCeremony.tsx
/**
* The new-season ceremony (docs/plans/clans-season-end/PLAN.md, stage 3): five pages shown once, the first time a pupil opens
* Clan Quest in a new season, and again from the Hall of Legends. It reads what the database saved when the season turned
* (clan_season_summary), so it shows the clan as it was, not the fresh one. Clan names only, like the Scoreboard: never a pupil's name. Arrow keys turn the pages; Escape skips to the end.
*/
/** Where Bella's clips are (public/voice/clans-season, made with scripts/voice-clips.py). */
var CEREMONY_VOICE = "voice/clans-season/";
/** What Bella says on each page. Fixed words (no names, numbers or monsters), so each one has a recorded clip for every season. */
var CEREMONY_LINES = [
	"The season is over! Every clan fought hard. Here is what happened.",
	"These clans won the most fame. Their names stay in the Hall of Legends forever.",
	"Here is your clan at the end of the season. Look at everything you did!",
	"Your trophies, achievements and the Hall of Legends stay forever. Your levels, gold and buildings start again.",
	"A new season begins! Every clan starts again, so anyone can be the champions. A new monster is coming!"
];
var SCENES = [
	"town",
	"scoreboard",
	"village",
	"church",
	"town"
];
var TROPHY_NAMES = {
	"clan-tooth": "Monster Tooth",
	"clan-banner": "Clan Banner",
	"clan-veteran": "Clan Veteran",
	"clan-famous": "Hall of Fame Star"
};
/** The Clan Veteran's metal: bronze for a first season, silver for a second, gold after (as the database gives it). */
var tierOf = (season) => season <= 1 ? "bronze" : season === 2 ? "silver" : "gold";
function TrophyPicture({ id, season }) {
	const src = paintedTrophy(id, id === "clan-veteran" ? tierOf(season) : id === "clan-famous" ? "bronze" : "gold", true);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt: "",
		width: 72,
		height: 72
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "cq-ceremony__trophy-emoji",
		"aria-hidden": "true",
		children: id === "clan-veteran" ? "🎖️" : id === "clan-famous" ? "🌟" : id === "clan-banner" ? "🚩" : "🦷"
	});
}
function Banner({ clanName, size }) {
	const src = bannerArt(clanName);
	return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "cq-ceremony__banner",
		src,
		alt: "",
		width: size,
		height: size
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "cq-ceremony__banner cq-ceremony__banner--drawn",
		"aria-hidden": "true",
		children: "🛡️"
	});
}
/** The buildings a clan had at the season's end, from what was saved: [name, level, kind] for each above level 0. */
function builtList(buildings) {
	return VILLAGE_BUILDINGS.map((kind) => ({
		kind,
		name: BUILDING_NAMES[kind],
		level: Number(buildings?.[kind] ?? 0)
	})).filter((b) => Number.isFinite(b.level) && b.level > 0);
}
function SeasonCeremony({ summary, canRepick, onDone }) {
	const [page, setPage] = (0, import_react.useState)(0);
	const last = CEREMONY_LINES.length - 1;
	const n = summary.season;
	const oldMonster = MONSTER_LOOKS[monsterOf(n)];
	const newKind = monsterOf(n + 1);
	const newMonster = MONSTER_LOOKS[newKind];
	const next = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		speak(CEREMONY_LINES[page], CEREMONY_VOICE);
		next.current?.focus();
	}, [page]);
	(0, import_react.useEffect)(() => stopSpeaking, []);
	const go = (to) => setPage(Math.max(0, Math.min(last, to)));
	const keys = (e) => {
		if (e.key === "ArrowRight" && page < last) go(page + 1);
		else if (e.key === "ArrowLeft") go(page - 1);
		else if (e.key === "Escape") go(last);
		else return;
		e.preventDefault();
	};
	const mine = summary.mine;
	const top = summary.top[0];
	const built = builtList(mine.buildings);
	const played = mine.fame > 0 || mine.bestLevel > 1;
	let body;
	switch (page) {
		case 0: {
			const giant = seasonMonsterArt(monsterOf(n));
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cq-ceremony__kicker",
					children: ["The sun sets on Season ", n]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [
					"Season ",
					n,
					" is over!"
				] }),
				giant && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "cq-ceremony__monster",
					src: giant,
					alt: ""
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cq-ceremony__lead",
					children: [
						CONFIG.season.length,
						" days. ",
						summary.clans,
						" ",
						summary.clans === 1 ? "clan" : "clans",
						". ",
						oldMonster.name,
						" came to the village, and here’s what happened."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cq-ceremony__big",
					children: summary.monsterWins > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: summary.monsterWins }),
						" ",
						summary.monsterWins === 1 ? "clan" : "clans",
						" beat ",
						oldMonster.short,
						"!"
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						"No pupil’s clan beat ",
						oldMonster.short,
						" this time. He has stomped back to the mountains… for now."
					] })
				})
			] });
			break;
		}
		case 1:
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "The Hall of Legends" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cq-ceremony__lead",
					children: [
						"The school’s top clans by fame in Season ",
						n,
						"."
					]
				}),
				summary.top.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cq-ceremony__lead",
					children: [
						"No clan won any fame this time. Will yours be the first in Season ",
						n + 1,
						"?"
					]
				}),
				top && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `cq-ceremony__champion${top.isMe ? " is-me" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "cq-ceremony__crown",
							"aria-hidden": "true",
							children: "👑"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banner, {
							clanName: top.clanName,
							size: 64
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "cq-ceremony__gold",
								children: [
									"Season ",
									n,
									" Champions"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [top.clanName, top.isMe && " (you!)"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								top.fame.toLocaleString(),
								" fame ",
								top.monster && "🦷",
								top.village && "🏰"
							] })
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "cq-ceremony__scroll",
					start: 2,
					children: summary.top.slice(1).map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: c.isMe ? "is-me" : void 0,
						style: { animationDelay: `${.15 * i}s` },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "cq-ceremony__place",
								"aria-hidden": "true",
								children: [i + 2, "."]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banner, {
								clanName: c.clanName,
								size: 36
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "cq-ceremony__clan",
								children: [c.clanName, c.isMe && " (you!)"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								c.fame.toLocaleString(),
								" fame",
								c.monster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									title: `Beat ${oldMonster.short}`,
									children: " 🦷"
								}),
								c.village && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									title: "Finished the whole village",
									children: " 🏰"
								})
							] })
						]
					}, `${c.clanName}-${i}`))
				}),
				summary.top.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cq-soft cq-ceremony__key",
					children: [
						"🦷 beat ",
						oldMonster.short,
						" · 🏰 finished the whole village"
					]
				}),
				summary.place === null || summary.place > 10 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cq-ceremony__lead",
					children: [
						"Your clan could be here in Season ",
						n + 1,
						"!"
					]
				}) : null
			] });
			break;
		case 2:
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: ["Your Season ", n] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cq-ceremony__clanhead",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banner, {
						clanName: mine.clanName,
						size: 56
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: mine.clanName }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						mine.fame.toLocaleString(),
						" fame",
						summary.place && summary.place <= 10 ? `, number ${summary.place} in the school` : ""
					] })] })]
				}),
				!played ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cq-ceremony__lead",
					children: [
						"Your clan didn’t get going this season. Season ",
						n + 1,
						" is your clan’s chance!"
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "cq-ceremony__members",
						children: mine.members.map((m) => {
							const pic = memberThumb(m.race, m.cls, isLook(m.look) ? m.look : "male-1");
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								pic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: pic,
									alt: "",
									width: 64,
									height: 64
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "🧝"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: m.name }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Level ", m.level] })
							] }, m.slot);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "cq-ceremony__stats",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Gold" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.gold.toLocaleString() })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Followers" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.followers.toLocaleString() })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: oldMonster.short }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.monsterBeaten ? "Beaten! 🦷" : mine.monsterTries > 0 ? `${mine.monsterTries} ${mine.monsterTries === 1 ? "try" : "tries"}` : "Not fought" })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Village" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.villageDone ? "Finished! 🏰" : `${built.length} of ${VILLAGE_BUILDINGS.length} buildings` })] })
						]
					}),
					built.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "cq-ceremony__buildings",
						"aria-label": "Buildings",
						children: built.map((b) => {
							const art = buildingArt(b.kind, b.level);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [art && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: art,
								alt: "",
								width: 48,
								height: 48
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								b.name,
								" ",
								b.level
							] })] }, b.kind);
						})
					})
				] }),
				summary.trophies.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Trophies you won" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "cq-ceremony__trophies",
						children: summary.trophies.map((id, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: id === "clan-veteran" ? "is-new" : void 0,
							style: { animationDelay: `${.3 + .3 * i}s` },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyPicture, {
								id,
								season: n
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: TROPHY_NAMES[id] ?? id })]
						}, id))
					}),
					summary.trophies.includes("clan-veteran") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-ceremony__lead",
						children: [
							"Your clan played the season, so it is a ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								"Season ",
								n,
								" Clan"
							] }),
							". The Clan Veteran trophy is on your shelf for good."
						]
					}),
					summary.trophies.includes("clan-famous") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cq-ceremony__lead",
						children: [
							"Your clan was in the top 5 for fame! The Hall of Fame Star and the gold title ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "The Famous" }),
							" are yours for good."
						]
					})
				] })
			] });
			break;
		case 3:
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "What stays, and what starts again" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonChanges, {})] });
			break;
		default: {
			const coming = seasonMonsterArt(newKind);
			const dawn = stageArt("new");
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cq-ceremony__kicker",
					children: "A new dawn over the village"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [
					"Season ",
					n + 1,
					" begins!"
				] }),
				coming ?? dawn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "cq-ceremony__monster",
					src: coming ?? dawn,
					alt: ""
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cq-ceremony__big-emoji",
					"aria-hidden": "true",
					children: newMonster.emoji
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cq-ceremony__lead",
					children: [
						"Every clan starts at level 1, so it’s a fair race for fame. Something big is rumbling in the hills: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: newMonster.name }),
						" is coming in monster week!"
					]
				}),
				canRepick && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cq-ceremony__lead",
					children: "You can pick your members’ races and classes again, or keep them."
				})
			] });
		}
	}
	const art = sceneArt(SCENES[page]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-ceremony",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `The Season ${n} ceremony`,
		onKeyDown: keys,
		children: [
			art.wide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-ceremony__backdrop",
				style: { backgroundImage: `url("${art.small ?? art.wide}")` },
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-ceremony__card",
				"aria-live": "polite",
				children: body
			}, page),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-ceremony__bar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cq-ceremony__dots",
						"aria-label": `Page ${page + 1} of ${last + 1}`,
						children: CEREMONY_LINES.map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i === page ? "is-on" : void 0 }, i))
					}),
					page > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => go(page - 1),
						children: "Back"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => speak(CEREMONY_LINES[page], CEREMONY_VOICE),
						"aria-label": "Say it again",
						children: "🔊"
					}),
					page < last ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						ref: next,
						type: "button",
						className: "cq-btn cq-btn--hot",
						onClick: () => go(page + 1),
						children: "Next"
					}) : canRepick ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						ref: next,
						type: "button",
						className: "cq-btn cq-btn--hot",
						onClick: () => onDone("repick"),
						children: "Pick your clan again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onDone("keep"),
						children: "Keep my clan"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						ref: next,
						type: "button",
						className: "cq-btn cq-btn--hot",
						onClick: () => onDone("done"),
						children: "Done"
					}),
					page < last && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => go(last),
						children: "Skip"
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/clans/Achievements.tsx
/** The eight Clan Quest achievements, and which ones this clan has earned. */
function Achievements({ session, onBack }) {
	const list = achievementList(session);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "cq-achievements",
		"aria-label": "Achievements",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Achievements" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cq-soft",
				children: [
					"Each one you earn is worth 10 points on the hub. ",
					list.filter((a) => a.earned).length,
					" of ",
					list.length,
					" earned."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "cq-achievement-list",
				children: list.map(({ def, earned }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: earned ? "cq-achievement cq-achievement--earned" : "cq-achievement",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "cq-achievement__emoji",
						children: def.emoji
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: def.name }),
						" – ",
						def.how,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "cq-soft",
							children: [" ", earned ? "(Earned!)" : "(Not yet)"]
						})
					] })]
				}, def.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cq-actions",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"data-key": "esc",
					type: "button",
					className: "cq-btn",
					onClick: onBack,
					children: "Back to the clan"
				})
			})
		]
	});
}
/** The small dialog for finishing the whole village. Gentle: no sound, and the sparkle stops with reduced motion. */
function VillageDone({ onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-celebrate cq-celebrate--village",
		role: "dialog",
		"aria-label": "Village complete",
		"aria-modal": "false",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "cq-celebrate__spark",
				children: "🏰"
			}),
			" ",
			"Your whole village is built! +",
			CONFIG.season.villageReward.fame,
			" fame and the Master Builder badge."
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			"data-key": "enter",
			type: "button",
			className: "cq-btn cq-btn--hot",
			autoFocus: true,
			onClick: onClose,
			children: "OK"
		})]
	});
}
//#endregion
//#region src/games/clans/TownMap.tsx
/**
* Where each place is on the painted town (`scenes/town`, docs/clans-town-art), as a share of the picture's width and height.
* The words in `drop` ("The", "My", "Herald's") are never shown, so the labels stay small over the painting (James,
* 16 Nov 2026); screen readers still say the full name. On a phone the label also drops the words in `before`.
* `key` is the letter that goes there (James, 22 Nov 2026), shown as a small pill on the label's corner while the game's
* keys are on (never on touch screens); `useGameKeys` in ClanQuest presses it through `data-key`.
*/
var SPOTS = [
	{
		id: "mines",
		label: "Mines",
		key: "m",
		drop: "The ",
		x: 12,
		y: 38
	},
	{
		id: "market",
		label: "Market",
		key: "k",
		drop: "The ",
		x: 22,
		y: 63
	},
	{
		id: "news",
		label: "News",
		key: "n",
		drop: "Herald's ",
		x: 36,
		y: 41
	},
	{
		id: "myvillage",
		label: "Village",
		key: "v",
		drop: "My ",
		x: 54,
		y: 46
	},
	{
		id: "training",
		label: "Training",
		key: "t",
		drop: "The ",
		x: 47,
		y: 79
	},
	{
		id: "monster",
		label: "Monster",
		key: "o",
		drop: "The ",
		x: 56,
		y: 15
	},
	{
		id: "scoreboard",
		label: "Heroes",
		key: "h",
		before: "Hall of ",
		x: 76,
		y: 25
	},
	{
		id: "church",
		label: "Church",
		key: "c",
		drop: "The ",
		x: 84,
		y: 54
	},
	{
		id: "quest",
		label: "Quest",
		key: "q",
		before: "Today's ",
		x: 87,
		y: 81
	}
];
var hasTownMap = () => !!sceneArt("town").wide;
/**
* The painted town at the top of the home screen: tap a place to go there (as in Dragon Maths). It is the way round town
* for everyone: each place is a real button, reached with Tab and read out with its full name and note. `notes` add a short word under a label ("2 fights", "done today"); `off` places are faded and can't be tapped;
* `hot` places glow (something to do there now). A place missing from `shown` is not on the map today (the monster outside its week).
*/
function TownMap({ onGo, shown, off = [], hot = [], notes = {}, top }) {
	const art = sceneArt("town");
	if (!art.wide) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-town",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "cq-town__blur",
				src: art.small ?? art.wide,
				alt: "",
				"aria-hidden": "true",
				draggable: false
			}),
			top,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Places in town",
				className: "cq-town__paper",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
					media: "(max-width: 900px)",
					srcSet: art.small
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: art.wide,
					alt: "",
					draggable: false
				})] }), SPOTS.filter((s) => shown.includes(s.id)).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-place": s.id,
					"data-key": s.key,
					"aria-label": `${s.drop ?? ""}${s.before ?? ""}${s.label}${s.id === "scoreboard" ? " (scoreboard)" : ""}${notes[s.id] ? `, ${notes[s.id]}` : ""}`,
					className: `cq-town__spot${hot.includes(s.id) ? " cq-town__spot--hot" : ""}`,
					style: {
						left: `${s.x}%`,
						top: `${s.y}%`
					},
					disabled: off.includes(s.id),
					onClick: () => onGo(s.id),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cq-town__label",
						children: [
							s.before && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "cq-town__long",
								children: s.before
							}),
							s.label,
							notes[s.id] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: notes[s.id] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
								className: "cq-town__key",
								"aria-hidden": "true",
								children: s.key.toUpperCase()
							})
						]
					})
				}, s.id))]
			})
		]
	});
}
//#endregion
//#region src/games/clans/HubButtons.tsx
/**
* Clan Quest fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
* the hub and the sound switch sit on the game's title instead.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "cq-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "cq-btn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "cq-btn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "cq-btn",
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "cq-btn" })
		]
	});
}
//#endregion
//#region src/games/clans/ClanQuest.tsx
/** Clan Quest, test version: clan creator, the Mines and fights. Nothing is saved; a refresh starts again. */
/** The painting across the top of each screen. Home has the town map instead (TownMap.tsx). The fight has none across the top (its mine zone is painted behind the
* monsters, to keep the fight on one screen); its results get one from how it went (`afterFight`). */
var SCENE_FOR = {
	market: "market",
	training: "training",
	church: "church",
	raid: "raid",
	classraid: "raid-hall",
	duels: "duel-gate",
	quest: "quests",
	news: "news",
	scoreboard: "scoreboard"
};
/** A wide painting, the 800 copy on phones. Only decoration, so screen readers skip it. */
function Scene({ name, art: { wide, small }, top }) {
	if (!wide) return null;
	const img = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "cq-scene",
		src: wide,
		srcSet: small && small !== wide ? `${small} 800w, ${wide} 1600w` : void 0,
		sizes: "(max-width: 1100px) 100vw, 1100px",
		alt: "",
		"data-scene": name
	});
	return top ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cq-scenebox",
		children: [top, img]
	}) : img;
}
/** For James's test only: stands in for the Teacher page, which comes later. */
function SettingsStrip({ session, onChange, open }) {
	const s = session.settings;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
		className: "cq-settings",
		open,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "Test settings (stand in for the Teacher page)" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-settings__row",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Year", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: s.yearBand,
						onChange: (e) => onChange({
							...session,
							settings: {
								...s,
								yearBand: Number(e.target.value)
							}
						}),
						children: YEAR_BANDS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: b,
							children: ["Year ", b]
						}, b))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Depth", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 0,
						max: CONFIG.maxLevel,
						value: session.depth,
						onChange: (e) => onChange({
							...session,
							depth: Math.max(0, Math.min(CONFIG.maxLevel, Number(e.target.value) || 0))
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(skipDay(session)),
						children: "Skip a day"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cq-soft",
						children: ["Day ", session.day]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cq-settings__row",
				role: "group",
				"aria-label": "Test shortcuts",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(giveGold(session, 500)),
						children: "Give 500 gold (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(givePoints(session, 12)),
						children: "Give 12 training points to everyone (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(knockOutSome(session, 2)),
						children: "Knock out two members (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(giveFollowers(session, 100)),
						children: "Give 100 followers (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(barracksAndFill(session)),
						children: "Build the Barracks and fill it (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(armyToWin(session)),
						children: "Win the next raid (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(armyToLose(session)),
						children: "Lose the next raid (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(freshRaid(session)),
						children: "Allow another raid today (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(freshQuest(session)),
						children: "Allow another quest today (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(giveFame(session, 10)),
						children: "Give 10 fame (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(earn(session, { bosses: 1 })),
						children: "Beat a boss: 5 fame and an achievement (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(awardNext(session)),
						children: "Earn the next achievement (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(giveSupplies(session)),
						children: "Give a full set of monster supplies (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cq-btn",
						onClick: () => onChange(newSeason(session)),
						children: "Start a new season: fame back to 0 (test only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Try quest number", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: session.questPick ?? 0,
						onChange: (e) => onChange({
							...session,
							questPick: Number(e.target.value) || void 0
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: 0,
							children: "Today's quest"
						}), QUESTS.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: q.id,
							children: [
								q.id,
								". ",
								q.title
							]
						}, q.id))]
					})] })
				]
			})
		]
	});
}
/**
* `initial` starts with a ready-made clan (for tests); normally you make one in the creator.
* With a `server`, the clan lives on the server: it is loaded when this opens, every change is sent as an action, and
* what the server answers replaces the browser's copy. With none (the test page), everything stays in the browser.
*/
function ClanQuest({ seed = Date.now() | 0, initial = null, server, board, hall, typedNames = false, duelApi, pastSeason }) {
	const [session, setSession] = (0, import_react.useState)(initial);
	const sessionRef = (0, import_react.useRef)(initial);
	sessionRef.current = session;
	const pretendDuels = (0, import_react.useMemo)(() => server ? void 0 : pretendDuelApi(() => sessionRef.current?.clan ?? null, { askMe: true }), [server]);
	const duels = useDuels(session ? duelApi ?? pretendDuels : void 0);
	const [screen, setScreen] = (0, import_react.useState)("home");
	useAskFromHub(duels.asks.map((a) => a.duel), (id) => {
		duels.send({
			action: "duel-answer",
			duel: id,
			accept: true
		});
		setScreen("duels");
	});
	useOpenFromHub(!!session, (what) => {
		if (what === "live") setScreen("duels");
		else if (what === "raid") setScreen("classraid");
	});
	const [boss, setBoss] = (0, import_react.useState)(false);
	const [summary, setSummary] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(server ? "loading" : null);
	/** With a server: the fight being played, as the server has it. */
	const [activeFight, setActiveFight] = (0, import_react.useState)(null);
	const [fightKey, setFightKey] = (0, import_react.useState)(0);
	/** The monster try just finished (for the results screen), and with no server the practice try being played. */
	const [monsterDone, setMonsterDone] = (0, import_react.useState)(null);
	const [practiceFight, setPracticeFight] = (0, import_react.useState)(null);
	const monsterOut = (0, import_react.useRef)(null);
	/** The Village Raid just finished (for the results screen). */
	const [raidDone, setRaidDone] = (0, import_react.useState)(null);
	const raidOut = (0, import_react.useRef)(null);
	/** True while a monster try is starting: the siege is shown before the fight, so the reply must not jump straight to it. */
	const holdFight = (0, import_react.useRef)(false);
	const activeRef = (0, import_react.useRef)(null);
	/** What the server said when the last round ended the fight (it has been paid). */
	const outcome = (0, import_react.useRef)(null);
	const [serverSeed, setServerSeed] = (0, import_react.useState)(seed);
	const [notice, setNotice] = (0, import_react.useState)("");
	/** Achievements just earned: a new list starts the shared AchievementPop. The first clan the screen sees is not celebrated: those were earned before. */
	const [celebrate, setCelebrate] = (0, import_react.useState)([]);
	const knownAchievements = (0, import_react.useRef)(null);
	/** Was the village complete the last time we looked? (null until the first clan is seen: that one is not celebrated.) */
	const knownComplete = (0, import_react.useRef)(null);
	const [villageDone, setVillageDone] = (0, import_react.useState)(false);
	/** The reply said a new season has just begun. */
	const [newSeasonNotice, setNewSeasonNotice] = (0, import_react.useState)(false);
	/** My last finished season (null until read, or none), and whether its ceremony is showing: by itself once, or again from the Hall. */
	const [past, setPast] = (0, import_react.useState)(null);
	const [ceremony, setCeremony] = (0, import_react.useState)(null);
	/** The last season has been looked up (or there is none to look up), so the stories know whether the ceremony comes first. */
	const [pastChecked, setPastChecked] = (0, import_react.useState)(!pastSeason);
	(0, import_react.useEffect)(() => {
		if (!pastSeason) return;
		let current = true;
		pastSeason.load().then((s) => {
			if (!current) return;
			setPastChecked(true);
			if (!s) return;
			setPast(s);
			if (!s.seen) setCeremony("first");
		}, () => current && setPastChecked(true));
		return () => {
			current = false;
		};
	}, [pastSeason]);
	/** The gold in a quest's Game Coins pouch, opened when the clan loaded (shown once). */
	const [pouchGold, setPouchGold] = (0, import_react.useState)(0);
	const stories = useStories();
	const opening = useStoryOnce(OPENING.id, loading === null && pastChecked && !ceremony);
	const monsterKind = monsterOf(session?.clock && session.clock.number > 0 ? session.clock.number : session?.season ?? 1);
	const monsterHere = !!session && monsterWeek(session.clock);
	const arrival = useStoryOnce(arrivalStory(monsterKind).id, !!server && monsterHere && !opening.open && pastChecked && !ceremony && screen === "home");
	/** The fame the last fight earned (the server's word), for the results screen. */
	const fameEarned = (0, import_react.useRef)(0);
	/** The last fight's best hit, for the results screen. */
	const bestNote = (0, import_react.useRef)(void 0);
	/** When a new screen opens, focus its heading so a keyboard or screen-reader user starts at the top of it (not on a button that is gone). */
	const root = (0, import_react.useRef)(null);
	useGameKeys(root, screen !== "mines" && screen !== "fight" && screen !== "results");
	const firstScreen = (0, import_react.useRef)(true);
	(0, import_react.useEffect)(() => {
		if (firstScreen.current) {
			firstScreen.current = false;
			return;
		}
		if (screen === "fight") return;
		const heading = root.current?.querySelector("section h2, section h1");
		const now = document.activeElement;
		if (now && now !== document.body && root.current?.querySelector("section")?.contains(now)) return;
		if (heading) {
			heading.setAttribute("tabindex", "-1");
			heading.focus({ preventScroll: true });
		}
	}, [screen]);
	/** Actions go to the server one at a time, in the order they were made. */
	const line = (0, import_react.useRef)(Promise.resolve());
	(0, import_react.useEffect)(() => {
		if (!session) return;
		const now = session.achievements ?? [];
		if (knownAchievements.current === null) {
			knownAchievements.current = now;
			return;
		}
		const before = knownAchievements.current;
		knownAchievements.current = now;
		const fresh = ACHIEVEMENTS.filter((a) => now.includes(a.id) && !before.includes(a.id) && a.id !== "cq-master-builder");
		if (fresh.length) setCelebrate(fresh);
	}, [session]);
	(0, import_react.useEffect)(() => {
		if (!session) return;
		const complete = villageComplete(empireOf(session.clan));
		const before = knownComplete.current;
		knownComplete.current = complete;
		if (before === false && complete) setVillageDone(true);
	}, [session]);
	/** How many actions have been sent and not answered yet. */
	const waiting = (0, import_react.useRef)(0);
	/** Take the server's word. While more actions are still on their way, only the last answer is shown, so the screen does not flicker back. */
	const take = (reply) => {
		setServerSeed(reply.seed);
		if (reply.newSeason) setNewSeasonNotice(true);
		if (reply.ok && reply.pouch) setPouchGold(reply.pouch.amount);
		if (waiting.current === 0) {
			setSession((previous) => reply.state ? sessionFrom(reply.state, previous) : previous);
			const open = reply.state?.fight;
			if (open && !activeRef.current && !holdFight.current) {
				activeRef.current = open;
				setActiveFight(open);
				setScreen("fight");
			}
		}
		if (!reply.ok) setNotice(reply.say);
		else if (waiting.current === 0) setNotice("");
	};
	/** The server's copy of the fight is the truth: show the fight again from it, or leave if it is over. */
	const resyncFight = (fight) => {
		activeRef.current = fight ?? null;
		setActiveFight(fight ?? null);
		setFightKey((k) => k + 1);
		if (!fight) setScreen("home");
	};
	const open = () => {
		if (!server) return;
		setLoading("loading");
		server.send({ type: "load" }).then((reply) => {
			take(reply);
			setLoading(null);
		}, (error) => setLoading(error.off ? "off" : "failed"));
	};
	(0, import_react.useEffect)(open, [server]);
	/** A screen changed something. Show it at once, and (with a server) ask the server to do the same: its answer wins. */
	const change = (next, action) => {
		if (!server || !action) return setSession(next);
		const before = session;
		setSession(next);
		setNotice("");
		waiting.current++;
		line.current = line.current.then(async () => {
			try {
				const reply = await server.send(action);
				waiting.current--;
				take(reply);
			} catch {
				waiting.current--;
				try {
					const reply = await server.send({ type: "load" });
					take(reply);
				} catch {
					setSession(before);
				}
				setNotice("We couldn't reach the server, so that didn't happen. Please try again.");
			}
		});
	};
	/** Send an action to the server and give back its answer (for screens that need the answer, like a raid). Same line as every other action. */
	const ask = server ? (action) => new Promise((resolve, reject) => {
		waiting.current++;
		line.current = line.current.then(async () => {
			try {
				const reply = await server.send(action);
				waiting.current--;
				take(reply);
				resolve(reply);
			} catch (error) {
				waiting.current--;
				reject(error);
			}
		});
	}) : void 0;
	const create = (clan, choices) => {
		if (!server) return setSession(newSession(clan, seed));
		server.send({
			type: "create",
			...choices
		}).then(take, () => setNotice("We couldn't reach the server, so your clan wasn't made. Please try again."));
		setScreen("home");
	};
	/** Start a mine fight. With a server it asks for one (the server picks the monsters and takes a fight off today's count). */
	const startFight = (b) => {
		if (!server || !session) {
			setBoss(b);
			setMonsterDone(null);
			setRaidDone(null);
			setPracticeFight(null);
			setScreen("fight");
			return;
		}
		setMonsterDone(null);
		setRaidDone(null);
		waiting.current++;
		line.current = line.current.then(async () => {
			try {
				const reply = await server.send({
					type: "fightStart",
					depth: session.depth,
					boss: b,
					ladder: true
				});
				waiting.current--;
				take(reply);
				if (reply.ok && reply.state?.fight) {
					activeRef.current = reply.state.fight;
					setActiveFight(reply.state.fight);
					setScreen("fight");
				}
			} catch {
				waiting.current--;
				setNotice("We couldn't reach the server, so the fight didn't start. Please try again.");
			}
		});
	};
	/** Each round played is sent as it happens, so the server keeps the fight. Its answer says when the fight is over and paid. */
	const sendRound = (round, played) => {
		if (!server) return;
		waiting.current++;
		line.current = line.current.then(async () => {
			try {
				const reply = await server.send({
					type: "fightRound",
					round,
					orders: played.orders,
					cry: played.cry
				});
				waiting.current--;
				take(reply);
				if (reply.ok && reply.result.type === "fightRound" && reply.result.over) {
					outcome.current = reply.result.summary;
					fameEarned.current = reply.result.earned ? fameFor(reply.result.earned) : 0;
					monsterOut.current = reply.result.monster ?? null;
					raidOut.current = reply.result.raid ?? null;
					activeRef.current = null;
				} else if (reply.ok && reply.state?.fight) activeRef.current = reply.state.fight;
				else if (!reply.ok) resyncFight(reply.state?.fight);
			} catch {
				waiting.current--;
				try {
					const reply = await server.send({ type: "load" });
					take(reply);
					resyncFight(reply.state?.fight);
				} catch {}
				setNotice("We couldn't reach the server, so that round wasn't saved. Please try again.");
			}
		});
	};
	/** A ladder fight's Battle Cry answer, marked by the server (in the same line as the rounds, so they stay in order). */
	const checkCry = async (round, answer, ms) => {
		const reply = await ask({
			type: "cryCheck",
			round,
			answer,
			ms
		}).catch(() => {
			throw new Error("We couldn’t reach the server to check that. Try again.");
		});
		if (!reply.ok || reply.result.type !== "cryCheck") throw new Error(reply.ok ? "We couldn’t check that one. Try again." : reply.say);
		if (reply.state?.fight) activeRef.current = reply.state.fight;
		return {
			correct: reply.result.correct,
			answer: reply.result.answer,
			given: reply.result.given
		};
	};
	/** The fight screen is done. With a server, wait for the answer to the last round, then show how it went. */
	const finishServer = () => {
		line.current = line.current.then(() => {
			const summary = outcome.current;
			outcome.current = null;
			if (summary) {
				setMonsterDone(monsterOut.current);
				monsterOut.current = null;
				setRaidDone(raidOut.current);
				raidOut.current = null;
				setSummary(summary);
				setActiveFight(null);
				setScreen("results");
			} else if (activeRef.current) {
				setNotice("The server has not finished that fight yet. Here it is again.");
				resyncFight(activeRef.current);
			}
		});
	};
	/** Today's monster try. With a server it sends monsterStart (the siege answer) and gives back how the siege went; without one it is Practice. */
	const startMonster = async (answer) => {
		if (!server || !session) {
			const out = startPracticeTry(session, answer);
			setSession(out.session);
			return {
				ok: true,
				resumed: false,
				right: out.right,
				answer: out.answer,
				siege: out.siege,
				open: out.open
			};
		}
		holdFight.current = true;
		let reply;
		try {
			reply = await ask({
				type: "monsterStart",
				siege: answer
			});
		} finally {
			holdFight.current = false;
		}
		const open = reply.state?.fight;
		if (!reply.ok || reply.result.type !== "monsterStart" || !open?.monster) {
			setNotice("");
			return {
				ok: false,
				say: reply.ok ? "The monster try did not start. Please try again." : reply.say
			};
		}
		return {
			ok: true,
			resumed: reply.result.resumed,
			right: reply.result.right,
			answer: reply.result.answer,
			siege: open.monster.siege,
			open
		};
	};
	/** A Village Raid on a classmate. With a server it sends raidStart (the siege question was marked by `ask`); without one it is Practice. */
	const startRaid = async (target) => {
		if (!server || !session) {
			const out = pretendRaidStart(session, target);
			if (!out.ok) return {
				ok: false,
				say: out.say
			};
			setSession(out.session);
			return {
				ok: true,
				resumed: false,
				open: out.open,
				breach: out.breach,
				tower: out.tower,
				right: null
			};
		}
		holdFight.current = true;
		let reply;
		try {
			reply = await ask({
				type: "raidStart",
				target
			});
		} finally {
			holdFight.current = false;
		}
		const open = reply.state?.fight;
		if (!reply.ok || reply.result.type !== "raidStart" || !open?.raid) {
			setNotice("");
			return {
				ok: false,
				say: reply.ok ? "The raid did not start. Please try again." : reply.say
			};
		}
		return {
			ok: true,
			resumed: reply.result.resumed,
			open,
			breach: reply.result.breach,
			tower: reply.result.tower,
			right: reply.result.right
		};
	};
	/** The siege is over: on to the clan fight (a monster try's or a raid's). */
	const enterMonsterFight = (open) => {
		setMonsterDone(null);
		setRaidDone(null);
		if (!server) setPracticeFight(open);
		else {
			activeRef.current = open;
			setActiveFight(open);
			setFightKey((k) => k + 1);
		}
		setScreen("fight");
	};
	const finish = (fight) => {
		if (!session) return;
		if (practiceFight?.raid) {
			const done = pretendRaidFinish(session, practiceFight.raid, fight);
			setSession(done.session);
			fameEarned.current = 0;
			setSummary({
				result: fight.result,
				gold: done.outcome.gold,
				followers: 0,
				xp: session.clan.members.map(() => 0),
				levels: session.clan.members.map(() => 0)
			});
			setMonsterDone(null);
			setRaidDone(done.outcome);
			setPracticeFight(null);
			setScreen("results");
			return;
		}
		if (practiceFight) {
			const done = finishPracticeTry(session, practiceFight, fight);
			setSession(done.session);
			fameEarned.current = 0;
			setSummary(done.summary);
			setMonsterDone(done.monster);
			setPracticeFight(null);
			setScreen("results");
			return;
		}
		setMonsterDone(null);
		const done = finishFight(session, fight, boss);
		setSession(done.session);
		fameEarned.current = done.fame;
		setSummary(done.summary);
		setScreen("results");
	};
	const afterFight = screen === "results" && summary ? summary.result === "won" ? "victory" : summary.result === "lost" ? "rest" : "mines" : void 0;
	const scene = loading !== null ? void 0 : session ? afterFight ?? SCENE_FOR[screen] : "creator";
	const quest = screen === "quest" && session ? questToday(session) : null;
	const backdrop = quest ? questArt(quest.title).small : scene ? sceneArt(scene).small : session && screen === "home" ? sceneArt("town").small : void 0;
	const repicking = !!session && session.clan.repick !== void 0 && session.clan.repick === session.clan.season;
	const onPicture = loading === null && screen !== "fight" && (session && (screen === "quest" || screen === "results" || screen === "myvillage" || screen === "mines") ? true : session && screen === "home" ? !repicking && hasTownMap() : !!scene && !!sceneArt(scene).wide);
	const top = (over) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: over ? "cq-top cq-top--over" : "cq-top",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq-top__title",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Clan Quest" })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "cq-soft",
			children: session ? `${session.clan.gold} gold · ${session.clan.followers} followers · ${session.fame ?? 0} fame` : "Test version: nothing is saved"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cq-window",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cq",
			ref: root,
			children: [
				backdrop && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cq-backdrop",
					style: { "--cq-backdrop": `url("${backdrop}")` }
				}),
				screen !== "fight" && !onPicture && top(false),
				screen !== "quest" && screen !== "results" && scene && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scene, {
					name: scene,
					art: sceneArt(scene),
					top: onPicture ? top(true) : void 0
				}, scene),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["clan-quest"],
					watch: celebrate.length ? celebrate : null,
					off: !server,
					pretend: pretendNew("clan-quest", celebrate)
				}),
				villageDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VillageDone, { onClose: () => setVillageDone(false) }),
				opening.open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
					story: OPENING,
					blanks: { clan: session?.clan.name ?? "your clan" },
					endLabel: "Let's go!",
					onClose: opening.close,
					className: "cq-storybook"
				}),
				!opening.open && arrival.open && session && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
					story: arrivalStory(monsterKind),
					blanks: { clan: session.clan.name },
					endLabel: "To the walls!",
					onClose: arrival.close,
					className: "cq-storybook"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["clan-quest"],
					watch: monsterDone ?? (villageDone ? "village" : null),
					off: !server
				}),
				ceremony && past && loading === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonCeremony, {
					summary: past,
					canRepick: ceremony === "first" && repicking,
					onDone: (next) => {
						if (ceremony === "first") pastSeason?.seen(past.season);
						setPast({
							...past,
							seen: true
						});
						setCeremony(null);
						setNewSeasonNotice(false);
						if (next === "keep" && session && repicking) change(repickDone(session), { type: "repickDone" });
						if (ceremony === "first") setScreen("home");
					}
				}),
				newSeasonNotice && !ceremony && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cq-celebrate",
					role: "status",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "A new season has begun! Your clan starts fresh. Your badges and the Hall of Legends stay forever." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						"data-key": "enter",
						type: "button",
						className: "cq-btn",
						onClick: () => setNewSeasonNotice(false),
						children: "OK"
					})]
				}),
				pouchGold > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cq-celebrate",
					role: "status",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"💰 Quest pouch: +",
						pouchGold.toLocaleString(),
						" gold!"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						"data-key": "enter",
						type: "button",
						className: "cq-btn",
						onClick: () => setPouchGold(0),
						children: "OK"
					})]
				}),
				notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cq-note",
					role: "alert",
					children: notice
				}),
				loading === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					children: "Opening your clan…"
				}) : loading === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cq-panel",
					role: "alert",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "We couldn't reach your clan just now." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						"data-key": "enter",
						type: "button",
						className: "cq-btn cq-btn--hot",
						onClick: open,
						children: "Try again"
					})]
				}) : loading === "off" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cq-panel",
					role: "status",
					children: "Clan Quest isn't switched on yet. Ask your teacher when it will be ready!"
				}) : !session ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Creator, {
					seed: serverSeed,
					typedNames,
					onDone: (clan, choices) => {
						create(clan, choices);
						setScreen("home");
					}
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					screen === "home" && repicking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Repick, {
						session,
						typedNames,
						onChange: change
					}),
					screen === "home" && !repicking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-label": "Your clan",
						children: [
							hasTownMap() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TownMap, {
								top: onPicture ? top(true) : void 0,
								onGo: (place) => setScreen(place),
								shown: [
									"mines",
									"market",
									"news",
									"myvillage",
									"training",
									"church",
									"scoreboard",
									"quest",
									...monsterWeek(session.clock) || !server ? ["monster"] : []
								],
								hot: [
									...monsterWeek(session.clock) ? ["monster"] : [],
									...questUsed(session) ? [] : ["quest"],
									...session.fightsLeft > 0 ? ["mines"] : []
								],
								notes: {
									mines: session.unlimitedToday ? void 0 : session.fightsLeft > 0 ? `${session.fightsLeft} fight${session.fightsLeft === 1 ? "" : "s"} left` : "no fights left",
									quest: questUsed(session) ? "done today" : void 0,
									monster: monsterWeek(session.clock) ? "is here!" : "practice"
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "cq-clanhead",
								children: [bannerArt(session.clan.name) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									className: "cq-clanbanner",
									src: bannerArt(session.clan.name),
									alt: ""
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: session.clan.name }) })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "cq-cards cq-cards--lineup",
								children: session.clan.members.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberCard, {
									member: m,
									leader: i === 0,
									portrait: 8,
									onLook: (look) => {
										const next = changeLook(session, i, look);
										if (next) change(next, {
											type: "look",
											member: i,
											look
										});
									}
								}, m.name))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonRoad, {
								clock: session.clock,
								clan: session.clan
							}),
							session.notes && session.notes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "cq-panel",
								role: "group",
								"aria-label": "While you were away",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "While you were away" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: session.notes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: n }, n)) })]
							}),
							suppliesOnSale(session.clock) && !monsterWeek(session.clock) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterWarning, { clock: session.clock }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "cq-actions",
								children: [
									!hasTownMap() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											"data-key": "enter",
											type: "button",
											className: "cq-btn cq-btn--hot",
											onClick: () => setScreen("mines"),
											children: "Go to the Mines"
										}),
										(monsterWeek(session.clock) || !server) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "cq-btn cq-btn--hot",
											onClick: () => setScreen("monster"),
											children: monsterWeek(session.clock) ? "The Monster" : "The Monster (practice)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "cq-btn",
											onClick: () => setScreen("market"),
											children: "The Market"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "cq-btn",
											onClick: () => setScreen("training"),
											children: "The Training Hall"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "cq-btn",
											onClick: () => setScreen("church"),
											children: "The Church"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "cq-btn cq-btn--hot",
											onClick: () => setScreen("myvillage"),
											children: "My Village"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "cq-btn",
											onClick: () => setScreen("quest"),
											children: questUsed(session) ? "Quest (done for today)" : "Quest"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "cq-btn",
											onClick: () => setScreen("news"),
											children: "News"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "cq-btn",
											onClick: () => setScreen("scoreboard"),
											children: "Scoreboard"
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "cq-btn",
										onClick: () => setScreen("howto"),
										children: "How to play"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "cq-btn",
										onClick: () => setScreen("stories"),
										children: "📖 Stories"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "cq-btn",
										onClick: () => setScreen("achievements"),
										children: [
											"Achievements (",
											(session.achievements ?? []).length,
											" of ",
											ACHIEVEMENTS.length,
											")"
										]
									})
								]
							})
						]
					}),
					screen === "mines" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mines, {
						top: onPicture ? top(true) : void 0,
						session,
						onDepth: (depth) => setSession({
							...session,
							depth
						}),
						onBack: () => setScreen("home"),
						onGo: startFight
					}),
					screen === "monster" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterWeek, {
						session,
						practice: !server,
						ask,
						onTry: startMonster,
						onFight: enterMonsterFight,
						onBack: () => setScreen("home")
					}),
					screen === "market" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Market, {
						session,
						ask,
						onChange: change,
						onBack: () => setScreen("home")
					}),
					screen === "training" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Training, {
						session,
						onChange: change,
						onBack: () => setScreen("home")
					}),
					screen === "church" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Church, {
						session,
						onChange: change,
						onBack: () => setScreen("home")
					}),
					screen === "myvillage" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MyVillage, {
						top: onPicture ? top(true) : void 0,
						session,
						onChange: change,
						onBack: () => setScreen("home"),
						onRaid: () => setScreen("raid"),
						onClassRaid: () => setScreen("classraid"),
						onDuels: () => setScreen("duels")
					}),
					screen === "duels" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuelArena, {
						session,
						duels,
						ask,
						onBack: () => setScreen("myvillage")
					}),
					screen !== "duels" && screen !== "fight" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuelAskBanner, {
						duels,
						onYes: (id) => {
							duels.send({
								action: "duel-answer",
								duel: id,
								accept: true
							});
							setScreen("duels");
						}
					}),
					screen === "raid" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Raid, {
						session,
						onChange: change,
						onBack: () => setScreen("myvillage")
					}),
					screen === "news" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(News, {
						session,
						onBack: () => setScreen("home")
					}),
					screen === "scoreboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scoreboard, {
						session,
						load: board,
						hall,
						past: past ?? void 0,
						onWatch: past ? () => setCeremony("again") : void 0,
						onBack: () => setScreen("home")
					}),
					screen === "stories" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "cq-panel",
						"aria-label": "Stories",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "📖 Stories" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryShelf, {
								stories: clanShelf(monsterKind, monsterHere, stories.hasSeen),
								book: {
									blanks: { clan: session.clan.name },
									className: "cq-storybook"
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								"data-key": "esc",
								type: "button",
								className: "cq-btn",
								onClick: () => setScreen("home"),
								children: "Back"
							})
						]
					}),
					screen === "howto" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, {
						fightsPerDay: session.fightsPerDay,
						onBack: () => setScreen("home")
					}),
					screen === "achievements" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Achievements, {
						session,
						onBack: () => setScreen("home")
					}),
					screen === "classraid" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VillageRaids, {
						session,
						ask,
						onStart: startRaid,
						onFight: enterMonsterFight,
						onBack: () => setScreen("myvillage"),
						onDuels: () => setScreen("duels")
					}),
					screen === "quest" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quest, {
						top: onPicture ? top(true) : void 0,
						session,
						ask,
						onChange: change,
						onBack: () => setScreen("home")
					}, `${session.day}-${session.questPick ?? 0}`),
					screen === "fight" && !server && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fight, {
						session,
						boss,
						open: practiceFight ?? void 0,
						onFinish: (f, b) => {
							bestNote.current = b;
							finish(f);
						}
					}, `${session.fightNo}-${practiceFight ? "monster" : "mines"}`),
					screen === "fight" && server && activeFight && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fight, {
						session,
						open: activeFight,
						boss: activeFight.boss,
						onRound: sendRound,
						onCheck: checkCry,
						onFinish: (_f, b) => {
							bestNote.current = b;
							finishServer();
						}
					}, `${activeFight.no}-${fightKey}`),
					screen === "results" && summary && raidDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Results, {
						summary,
						members: session.clan.members,
						fame: fameEarned.current,
						onDone: () => setScreen("home"),
						best: bestNote.current,
						top: top(true),
						art: sceneArt(raidDone.won ? "victory" : "raid-camp").wide ? sceneArt(raidDone.won ? "victory" : "raid-camp") : sceneArt("raid"),
						raid: {
							title: raidDone.won ? "Raid won!" : summary.result === "fled" ? "Back safe" : "Good try!",
							banners: raidDone.banners,
							rain: raidDone.banners > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BannerRain, {
								clan: session.clan.name,
								count: raidDone.banners
							})
						},
						extra: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "cq-panel",
							role: "status",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [raidDone.won ? `Your heroes beat the ${raidDone.name} clan's defenders!` : `The ${raidDone.name} clan's village held this time.`, " Nothing was lost on either side."] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "cq-btn",
								onClick: () => setScreen("classraid"),
								children: "More Village Raids"
							})]
						})
					}),
					screen === "results" && summary && !raidDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Results, {
						summary,
						members: session.clan.members,
						fame: fameEarned.current,
						onDone: () => setScreen("home"),
						best: bestNote.current,
						top: top(true),
						art: monsterDone && afterFight ? sceneArt(afterFight) : depthArt(session.depth),
						extra: monsterDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterResult, {
							outcome: monsterDone,
							session
						}),
						onMines: !monsterDone && (session.fightsLeft > 0 || session.unlimitedToday === true) && session.clan.members.some((m) => !m.knockedOut) ? () => setScreen("mines") : void 0
					}),
					!server && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsStrip, {
						session,
						onChange: setSession,
						open: screen === "home"
					})
				] })
			]
		})
	});
}
//#endregion
//#region src/data/clanDuel.ts
async function sayDuelHere() {
	try {
		const { data, error } = await supabase.rpc("clan_duel_here");
		if (error || !data || typeof data !== "object") return null;
		const d = data;
		if (d.off) return { off: true };
		return {
			off: false,
			online: Array.isArray(d.online) ? d.online.map((o) => ({
				...o,
				...readClassBits(o)
			})) : [],
			asks: Array.isArray(d.asks) ? d.asks : [],
			duel: d.duel ?? null
		};
	} catch {
		return null;
	}
}
async function sendDuel(request) {
	const once = async () => {
		try {
			const { data } = await supabase.auth.getSession();
			const token = data.session?.access_token;
			if (!token) return {
				ok: false,
				message: "Please sign in again."
			};
			const response = await fetch(`${SUPABASE_URL}/functions/v1/clans`, {
				method: "POST",
				headers: {
					Authorization: `Bearer ${token}`,
					apikey: SUPABASE_PUBLISHABLE_KEY,
					"Content-Type": "application/json"
				},
				body: JSON.stringify(request)
			});
			if (response.status >= 502) return "offline";
			const body = await response.json().catch(() => null);
			if (response.ok) return {
				ok: true,
				duel: body?.duel ?? null
			};
			return {
				ok: false,
				message: body?.error ?? "That couldn’t be done just now.",
				code: body?.code,
				duel: body?.duel
			};
		} catch {
			return "offline";
		}
	};
	let out = await once();
	if (out === "offline") {
		await new Promise((r) => setTimeout(r, 1e3));
		out = await once();
	}
	return out === "offline" ? {
		ok: false,
		message: "We couldn’t reach the server. Check the Wi-Fi and try again.",
		code: "offline"
	} : out;
}
async function sendDuelCheer(duel, cheer) {
	const { data, error } = await supabase.rpc("clan_duel_cheer", {
		duel,
		cheer
	});
	return error || !data ? null : data;
}
function watchDuels(me, onRow, onLive) {
	const heard = (payload) => {
		const row = payload.new;
		if (row && Number.isSafeInteger(Number(row.id))) onRow(row);
	};
	const channel = supabase.channel(`clan-duels:${me}`).on("postgres_changes", {
		event: "*",
		schema: "public",
		table: "clan_duels",
		filter: `seat_a=eq.${me}`
	}, heard).on("postgres_changes", {
		event: "*",
		schema: "public",
		table: "clan_duels",
		filter: `seat_b=eq.${me}`
	}, heard).subscribe((status) => onLive(status === "SUBSCRIBED" ? "live" : status === "CLOSED" ? "connecting" : "down"));
	return () => void supabase.removeChannel(channel);
}
var serverDuelApi = (me) => ({
	me,
	here: sayDuelHere,
	send: sendDuel,
	cheer: sendDuelCheer,
	watch: watchDuels,
	clockOffset: fetchClockOffset
});
//#endregion
//#region src/games/clans/ClanPlay.tsx
/** The new-season ceremony's results, read from the database. */
var PAST_SEASON = {
	load: fetchClanSeasonSummary,
	seen: markClanSeasonSeen
};
/** Clan Quest on the hub: the clan lives on the school's server (the `clans` function), not in the browser. */
function ClanPlay() {
	const server = (0, import_react.useMemo)(() => liveClanServer(), []);
	const { profile } = useAuth();
	const me = profile?.id ?? "";
	const duelApi = (0, import_react.useMemo)(() => me ? serverDuelApi(me) : void 0, [me]);
	const [typedNames, setTypedNames] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let current = true;
		fetchClanTypedNames().then((on) => current && setTypedNames(on), () => void 0);
		return () => {
			current = false;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClanQuest, {
		server,
		board: fetchScoreboard,
		hall: fetchHallOfLegends,
		typedNames,
		duelApi,
		pastSeason: PAST_SEASON
	});
}
//#endregion
export { ClanPlay };
