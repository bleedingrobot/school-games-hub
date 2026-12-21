const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./Tools-xOqIaM_F.js","./rolldown-runtime-Bk_YeHJf.js","./react-DWkRC8Qv.js","./jsx-runtime-bWfWZBRE.js","./events-Cj9h1v1j.js"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Sa as sizeItUpBonus, _a as SchoolPlayerList, ba as SIZE_IT_UP_GOLD, ga as ClassTag, oa as createServerBackend, xa as interestDue, ya as ALL_TOPICS } from "./registry-CrLE76EO.js";
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import "./ladder-DXE0-xb9.js";
import { n as UNLIMITED_LABEL } from "./unlimited-D6gB6xjU.js";
import { a as healCost, c as heroDefence, f as shopPrice, i as canRun, l as kindnessDiscount, m as stepFight, n as canChallengeMaster, o as healPrice, p as skillsFor, r as canFaceDragon, s as heroAttack, t as buyGear } from "./engine-L9p6a3vm.js";
import { a as EXP_TO_CHALLENGE, d as WEAPONS, f as expNeeded, i as CLASSES, n as EVENT_BY_ID, o as LOOKS, p as masterFor, r as ARMOURS, s as MASTERS, u as SKILL_NAMES } from "./events-Cj9h1v1j.js";
import "./serverQuestions-Cgvqi0_2.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { i as paintedPictureByTier, o as paintedTrophy } from "./earnedPictures-C7kiZu_8.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { i as seasonBanner, n as SEASON_RESETS, r as lordSeasonRoad, t as SEASON_KEEPS } from "./seasonRoad-eQEnQLkx.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { i as useStoryOnce, n as StoryBook, o as useGameKeys, r as useStories, t as StoryShelf } from "./kit-Bej5Vtz7.js";
import { E as hasUnlock, h as century_rung_knight_default, n as useCenturyDays, t as CenturyLock } from "./unlocks-BMuyowh_.js";
import { n as starPlayer } from "./lobbyStars-I9dfFTvE.js";
import { n as useOpenFromHub, t as useAskFromHub } from "./useAskFromHub-ByxiFns4.js";
import { t as AvatarImage } from "./AvatarImage-CyRJFL-N.js";
//#region src/games/lord/shortcuts.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Single-letter keys (F for the forest, A to attack...) can be switched off, because screen-reader and voice-control
* users can press them by accident. On by default. The choice is kept on this browser only.
*/
var KEY$1 = "dragon-maths-letter-keys";
function shortcutsOn() {
	try {
		return window.localStorage.getItem(KEY$1) !== "off";
	} catch {
		return true;
	}
}
function setShortcuts(on) {
	try {
		window.localStorage.setItem(KEY$1, on ? "on" : "off");
	} catch {}
}
//#endregion
//#region src/games/lord/tiles.png
var tiles_default = new URL("tiles-CkKbGBxY.png", import.meta.url).href;
//#endregion
//#region src/games/lord/tileMap.ts
var MONSTER_TILES = {
	"Mud Slug": [27, 8],
	"Grumpy Goose": [25, 7],
	"Angry Squirrel": [30, 7],
	"Rude Crow": [26, 7],
	"Bog Frog": [31, 8],
	"Sneaky Kobold": [26, 2],
	"Stick Spider": [28, 5],
	"Gloomy Badger": [29, 6],
	"Tax Goblin": [25, 2],
	"Mossy Imp": [27, 2],
	"Cave Bat": [26, 8],
	"Thorn Hog": [30, 8],
	"Pebble Golem": [30, 6],
	"Wasp Swarm": [31, 5],
	"Cranky Troll Pup": [29, 2],
	"Wolf Pup": [31, 7],
	"Bandit Trainee": [25, 1],
	"Fungus Fiend": [26, 6],
	"Giant Beetle": [30, 5],
	"Hedge Witch": [26, 9],
	"Grey Wolf": [27, 7],
	"Ogre Cook": [24, 3],
	"Skeleton Dancer": [25, 0],
	"Bog Troll": [28, 6],
	"Mirror Imp": [25, 5],
	"Forest Troll": [30, 3],
	"Dire Boar": [28, 7],
	"Shadow Cat": [29, 7],
	"Rock Gnasher": [24, 7],
	"Sock Wraith": [27, 6],
	"Ogre Chief": [28, 3],
	"Stone Harpy": [29, 5],
	"Iron Beetle": [28, 5],
	"Bramble Witch": [24, 5],
	"Night Stalker": [24, 1],
	"Cave Troll": [29, 3],
	"Flame Imp": [27, 2],
	"Gargoyle": [31, 3],
	"Venom Wyrm": [28, 8],
	"Knight of Rust": [29, 6],
	"Frost Giant": [24, 8],
	"Storm Hawk": [26, 8],
	"Bone Colossus": [31, 4],
	"Lava Toad": [31, 8],
	"Dread Knight": [28, 0],
	"Hydra Pup": [25, 8],
	"Thunder Ogre": [28, 3],
	"Doom Spider": [27, 5],
	"Ember Drake": [31, 7],
	"Grave Lord": [29, 4],
	"Fire Giant": [24, 6],
	"Basalt Wyvern": [26, 8],
	"Plague Beast": [30, 8],
	"Shadow Titan": [24, 8],
	"Wyrm Queen": [28, 8],
	"Dragon Guard": [31, 0],
	"Cinder Colossus": [30, 6],
	"Elder Drake": [29, 8],
	"Lair Warden": [27, 0],
	"Scorch Knight": [29, 0],
	"Hungry Hedgehog": [30, 8],
	"Soggy Scarecrow": [24, 2],
	"Cheeky Magpie": [26, 7],
	"Puddle Imp": [27, 2],
	"Fuzzy Caterpillar": [31, 5],
	"Whiny Wisp": [27, 6],
	"Pinecone Pixie": [25, 5],
	"Bramble Rat": [31, 7],
	"Burr Beast": [29, 8],
	"Mudcrab": [28, 5],
	"Bridge Troll": [29, 3],
	"Thistle Sprite": [26, 9],
	"Sneezing Bear": [30, 8],
	"Rabid Rabbit": [30, 7],
	"Shrieking Owl": [26, 8],
	"Crow Chief": [26, 7],
	"Stinky Skunk": [29, 7],
	"Swamp Hag": [26, 9],
	"Goblin Archer": [25, 2],
	"Tunnel Mole": [31, 8],
	"Lantern Ghost": [27, 6],
	"Rotting Stump": [28, 6],
	"Giant Toad": [31, 8],
	"Bandit Captain": [27, 3],
	"Wolf Rider": [28, 7],
	"Mud Giant": [24, 7],
	"Cave Spider Queen": [28, 5],
	"Axe Ogre": [28, 3],
	"Ghoul Gardener": [25, 0],
	"Boulder Beetle": [30, 5],
	"Wild Gryphon": [26, 8],
	"Swamp Serpent": [28, 8],
	"Haunted Armour": [29, 6],
	"Troll Brute": [30, 3],
	"Dusk Banshee": [24, 1],
	"Ash Wolf": [27, 7],
	"Obsidian Imp": [27, 2],
	"Crypt Keeper": [29, 4],
	"Giant Scorpion": [31, 5],
	"Thorn Dragonling": [29, 8],
	"Mountain Troll": [29, 3],
	"Ice Wraith": [24, 8],
	"Snow Yeti": [24, 7],
	"Frozen Knight": [28, 0],
	"Blizzard Owl": [26, 8],
	"Cursed Minotaur": [28, 3],
	"Pit Fiend": [27, 2],
	"Lightning Wyvern": [26, 8],
	"Mummy Lord": [29, 4],
	"Tomb Spider": [27, 5],
	"Magma Golem": [30, 6],
	"Smoke Dragonet": [31, 7],
	"Obsidian Giant": [24, 6],
	"Death Wasp Queen": [31, 5],
	"Forge Demon": [27, 2],
	"Dragon Cultist": [26, 9],
	"Lava Serpent": [28, 8],
	"Blackscale Guard": [31, 0],
	"Ash Drake": [29, 8],
	"Sunless Knight": [28, 0]
};
var MASTER_TILES = [
	[25, 9],
	[24, 0],
	[27, 1],
	[28, 2],
	[24, 4],
	[30, 0],
	[29, 1],
	[27, 3],
	[26, 9],
	[28, 1],
	[29, 3]
];
var DRAGON_TILE = [29, 8];
var DEFAULT_MONSTER_TILE = [25, 2];
var WEAPON_TILES = [
	[32, 2],
	[33, 6],
	[32, 7],
	[33, 8],
	[34, 7],
	[35, 8],
	[36, 7],
	[37, 8],
	[38, 7],
	[40, 7],
	[38, 8],
	[40, 8]
];
var ARMOUR_TILES = [
	[37, 3],
	[38, 3],
	[39, 3],
	[37, 4],
	[32, 1],
	[33, 1],
	[34, 1],
	[35, 1],
	[32, 0],
	[33, 0],
	[34, 0],
	[36, 0]
];
var ICON_TILES = {
	gold: [41, 3],
	gem: [23, 4],
	heart: [42, 10],
	potion: [32, 13],
	skull: [37, 11],
	sword: [33, 6],
	shield: [37, 3],
	key: [33, 11],
	fire: [26, 11],
	star: [43, 12],
	scroll: [34, 15],
	coin: [22, 4]
};
var CLASS_TILES = {
	knight: [24, 0],
	mage: [26, 9],
	trickster: [25, 2]
};
var HERO_TILE = [25, 0];
//#endregion
//#region src/games/lord/art/armour/chain-shirt.webp?url
var chain_shirt_default = new URL("chain-shirt-BWlZ6vTB.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/armour/dragonscale-armour.webp?url
var dragonscale_armour_default = new URL("dragonscale-armour-BXTZs71T.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/armour/iron-helm-and-vest.webp?url
var iron_helm_and_vest_default = new URL("iron-helm-and-vest-C4vNpb1X.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/armour/knight-plate.webp?url
var knight_plate_default = new URL("knight-plate-KEWQyVrO.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/armour/leather-vest.webp?url
var leather_vest_default = new URL("leather-vest-BZQlJy4z.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/armour/old-tunic.webp?url
var old_tunic_default = new URL("old-tunic-9hW2oAWj.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/armour/padded-jacket.webp?url
var padded_jacket_default = new URL("padded-jacket-B1_eMuv2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/armour/scale-armour.webp?url
var scale_armour_default = new URL("scale-armour-C3AY_zwx.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/armour/silver-mail.webp?url
var silver_mail_default = new URL("silver-mail-BURaBRBK.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/armour/steel-breastplate.webp?url
var steel_breastplate_default = new URL("steel-breastplate-yDM5YPqs.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/armour/sunforged-plate.webp?url
var sunforged_plate_default = new URL("sunforged-plate-CsyVf435.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/armour/tower-shield-and-plate.webp?url
var tower_shield_and_plate_default = new URL("tower-shield-and-plate-ClduIPaO.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/dragon/scorchtail.webp?url
var scorchtail_default = new URL("scorchtail-Djk3aHoD.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-01-1-small.webp?url
var knight_boy_01_1_small_default = new URL("knight-boy-01-1-small-DDYdRvRB.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-01-1.webp?url
var knight_boy_01_1_default = new URL("knight-boy-01-1-B9WBqh5C.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-01-2-small.webp?url
var knight_boy_01_2_small_default = new URL("knight-boy-01-2-small-FzY4ogXL.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-01-2.webp?url
var knight_boy_01_2_default = new URL("knight-boy-01-2-ITk7101s.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-02-1-small.webp?url
var knight_boy_02_1_small_default = new URL("knight-boy-02-1-small-BtZDwXv0.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-02-1.webp?url
var knight_boy_02_1_default = new URL("knight-boy-02-1-yrYi_VS-.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-02-2-small.webp?url
var knight_boy_02_2_small_default = new URL("knight-boy-02-2-small-D9HK_V1u.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-02-2.webp?url
var knight_boy_02_2_default = new URL("knight-boy-02-2-CC7Te5HU.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-03-1-small.webp?url
var knight_boy_03_1_small_default = new URL("knight-boy-03-1-small-DbranZUH.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-03-1.webp?url
var knight_boy_03_1_default = new URL("knight-boy-03-1-Dc6w6fM5.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-03-2-small.webp?url
var knight_boy_03_2_small_default = new URL("knight-boy-03-2-small-SLEiaVam.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-03-2.webp?url
var knight_boy_03_2_default = new URL("knight-boy-03-2-BaA2LFbG.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-04-1-small.webp?url
var knight_boy_04_1_small_default = new URL("knight-boy-04-1-small-YLolZwvl.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-04-1.webp?url
var knight_boy_04_1_default = new URL("knight-boy-04-1-BiCUAk1O.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-04-2-small.webp?url
var knight_boy_04_2_small_default = new URL("knight-boy-04-2-small-icdxfRDn.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-04-2.webp?url
var knight_boy_04_2_default = new URL("knight-boy-04-2-D2KW99PG.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-05-1-small.webp?url
var knight_boy_05_1_small_default = new URL("knight-boy-05-1-small-CIB7pmQI.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-05-1.webp?url
var knight_boy_05_1_default = new URL("knight-boy-05-1-CZWgAzon.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-05-2-small.webp?url
var knight_boy_05_2_small_default = new URL("knight-boy-05-2-small-D2316fPL.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-05-2.webp?url
var knight_boy_05_2_default = new URL("knight-boy-05-2-DSxdoFVu.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-06-1-small.webp?url
var knight_boy_06_1_small_default = new URL("knight-boy-06-1-small-YzrWdwh6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-06-1.webp?url
var knight_boy_06_1_default = new URL("knight-boy-06-1-BTaWZh-X.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-06-2-small.webp?url
var knight_boy_06_2_small_default = new URL("knight-boy-06-2-small-Dfrn1ass.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-06-2.webp?url
var knight_boy_06_2_default = new URL("knight-boy-06-2-CD6niqcD.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-07-1-small.webp?url
var knight_boy_07_1_small_default = new URL("knight-boy-07-1-small-DjlPJm-g.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-07-1.webp?url
var knight_boy_07_1_default = new URL("knight-boy-07-1-B1d7AScV.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-07-2-small.webp?url
var knight_boy_07_2_small_default = new URL("knight-boy-07-2-small-DZCVVPKH.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-07-2.webp?url
var knight_boy_07_2_default = new URL("knight-boy-07-2-nUd6TDLZ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-08-1-small.webp?url
var knight_boy_08_1_small_default = new URL("knight-boy-08-1-small-CkVk57ue.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-08-1.webp?url
var knight_boy_08_1_default = new URL("knight-boy-08-1-P1vnuZV4.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-08-2-small.webp?url
var knight_boy_08_2_small_default = new URL("knight-boy-08-2-small-D7WqQJ0p.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-08-2.webp?url
var knight_boy_08_2_default = new URL("knight-boy-08-2-BIJ1gXnH.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-09-1-small.webp?url
var knight_boy_09_1_small_default = new URL("knight-boy-09-1-small-BCfKSnQD.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-09-1.webp?url
var knight_boy_09_1_default = new URL("knight-boy-09-1-B4luFrvv.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-09-2-small.webp?url
var knight_boy_09_2_small_default = new URL("knight-boy-09-2-small-mZRSqriO.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-09-2.webp?url
var knight_boy_09_2_default = new URL("knight-boy-09-2-BEioPQsv.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-10-1-small.webp?url
var knight_boy_10_1_small_default = new URL("knight-boy-10-1-small-DORdGOos.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-10-1.webp?url
var knight_boy_10_1_default = new URL("knight-boy-10-1-C326hvov.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-10-2-small.webp?url
var knight_boy_10_2_small_default = new URL("knight-boy-10-2-small-B9IjTsEs.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-boy-10-2.webp?url
var knight_boy_10_2_default = new URL("knight-boy-10-2-Fs9E2tYi.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-01-1-small.webp?url
var knight_girl_01_1_small_default = new URL("knight-girl-01-1-small-Bkjsh2jO.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-01-1.webp?url
var knight_girl_01_1_default = new URL("knight-girl-01-1-BE0baBRY.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-01-2-small.webp?url
var knight_girl_01_2_small_default = new URL("knight-girl-01-2-small-DhPxOdfR.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-01-2.webp?url
var knight_girl_01_2_default = new URL("knight-girl-01-2-DBwrB7jG.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-02-1-small.webp?url
var knight_girl_02_1_small_default = new URL("knight-girl-02-1-small-CL3ynQjO.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-02-1.webp?url
var knight_girl_02_1_default = new URL("knight-girl-02-1-B-ruYk_Y.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-02-2-small.webp?url
var knight_girl_02_2_small_default = new URL("knight-girl-02-2-small-BqoTyYaA.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-02-2.webp?url
var knight_girl_02_2_default = new URL("knight-girl-02-2-CTTBG1fc.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-03-1-small.webp?url
var knight_girl_03_1_small_default = new URL("knight-girl-03-1-small-BxY3zesF.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-03-1.webp?url
var knight_girl_03_1_default = new URL("knight-girl-03-1-B8fof1Al.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-03-2-small.webp?url
var knight_girl_03_2_small_default = new URL("knight-girl-03-2-small-Dozk94Ld.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-03-2.webp?url
var knight_girl_03_2_default = new URL("knight-girl-03-2-CpOEJ_ZC.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-04-1-small.webp?url
var knight_girl_04_1_small_default = new URL("knight-girl-04-1-small-CMd1md3a.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-04-1.webp?url
var knight_girl_04_1_default = new URL("knight-girl-04-1-Bh5KJMdr.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-04-2-small.webp?url
var knight_girl_04_2_small_default = new URL("knight-girl-04-2-small-CerfqBeY.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-04-2.webp?url
var knight_girl_04_2_default = new URL("knight-girl-04-2-BaiOwtAd.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-05-1-small.webp?url
var knight_girl_05_1_small_default = new URL("knight-girl-05-1-small-BVl-vJjJ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-05-1.webp?url
var knight_girl_05_1_default = new URL("knight-girl-05-1-quDERurd.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-05-2-small.webp?url
var knight_girl_05_2_small_default = new URL("knight-girl-05-2-small-UAKJFb6Z.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-05-2.webp?url
var knight_girl_05_2_default = new URL("knight-girl-05-2-CxxEsI21.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-06-1-small.webp?url
var knight_girl_06_1_small_default = new URL("knight-girl-06-1-small-BfaCREH_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-06-1.webp?url
var knight_girl_06_1_default = new URL("knight-girl-06-1-DLfG26N6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-06-2-small.webp?url
var knight_girl_06_2_small_default = new URL("knight-girl-06-2-small-BDnijuiR.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-06-2.webp?url
var knight_girl_06_2_default = new URL("knight-girl-06-2-05YqXnLS.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-07-1-small.webp?url
var knight_girl_07_1_small_default = new URL("knight-girl-07-1-small-BiXCv4CN.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-07-1.webp?url
var knight_girl_07_1_default = new URL("knight-girl-07-1-BcTItWB8.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-07-2-small.webp?url
var knight_girl_07_2_small_default = new URL("knight-girl-07-2-small-nSK4DwbG.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-07-2.webp?url
var knight_girl_07_2_default = new URL("knight-girl-07-2-BmETHvgI.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-08-1-small.webp?url
var knight_girl_08_1_small_default = new URL("knight-girl-08-1-small-CPpwKbIL.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-08-1.webp?url
var knight_girl_08_1_default = new URL("knight-girl-08-1-in3WsqHo.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-08-2-small.webp?url
var knight_girl_08_2_small_default = new URL("knight-girl-08-2-small-CK5d13De.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-08-2.webp?url
var knight_girl_08_2_default = new URL("knight-girl-08-2-CIqfnEBp.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-09-1-small.webp?url
var knight_girl_09_1_small_default = new URL("knight-girl-09-1-small-DNLco7b2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-09-1.webp?url
var knight_girl_09_1_default = new URL("knight-girl-09-1-CwVCGtje.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-09-2-small.webp?url
var knight_girl_09_2_small_default = new URL("knight-girl-09-2-small-C_PLO76R.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-09-2.webp?url
var knight_girl_09_2_default = new URL("knight-girl-09-2-D-pNVGS6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-10-1-small.webp?url
var knight_girl_10_1_small_default = new URL("knight-girl-10-1-small-wXGqHh6j.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-10-1.webp?url
var knight_girl_10_1_default = new URL("knight-girl-10-1-CtLSBKLg.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-10-2-small.webp?url
var knight_girl_10_2_small_default = new URL("knight-girl-10-2-small-Pfbz5EXx.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/knight-girl-10-2.webp?url
var knight_girl_10_2_default = new URL("knight-girl-10-2-BGybwGEj.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-01-1-small.webp?url
var mage_boy_01_1_small_default = new URL("mage-boy-01-1-small-C9_DGu67.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-01-1.webp?url
var mage_boy_01_1_default = new URL("mage-boy-01-1-BkTwOU33.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-01-2-small.webp?url
var mage_boy_01_2_small_default = new URL("mage-boy-01-2-small-CMWCJoLg.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-01-2.webp?url
var mage_boy_01_2_default = new URL("mage-boy-01-2-CkHvFb8H.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-02-1-small.webp?url
var mage_boy_02_1_small_default = new URL("mage-boy-02-1-small-D20OkQht.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-02-1.webp?url
var mage_boy_02_1_default = new URL("mage-boy-02-1-CWkA33z0.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-02-2-small.webp?url
var mage_boy_02_2_small_default = new URL("mage-boy-02-2-small-oiJ_d4h_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-02-2.webp?url
var mage_boy_02_2_default = new URL("mage-boy-02-2-DVSf0kFo.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-03-1-small.webp?url
var mage_boy_03_1_small_default = new URL("mage-boy-03-1-small-Ce-X5JpH.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-03-1.webp?url
var mage_boy_03_1_default = new URL("mage-boy-03-1-BIRM-aIv.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-03-2-small.webp?url
var mage_boy_03_2_small_default = new URL("mage-boy-03-2-small-rnFPtEEl.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-03-2.webp?url
var mage_boy_03_2_default = new URL("mage-boy-03-2-C7NnNWLe.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-04-1-small.webp?url
var mage_boy_04_1_small_default = new URL("mage-boy-04-1-small-eJZC3yep.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-04-1.webp?url
var mage_boy_04_1_default = new URL("mage-boy-04-1-CsVfJGdU.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-04-2-small.webp?url
var mage_boy_04_2_small_default = new URL("mage-boy-04-2-small-ChCoMvTG.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-04-2.webp?url
var mage_boy_04_2_default = new URL("mage-boy-04-2-BJUpnIrV.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-05-1-small.webp?url
var mage_boy_05_1_small_default = new URL("mage-boy-05-1-small-BDgJI9um.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-05-1.webp?url
var mage_boy_05_1_default = new URL("mage-boy-05-1-B6kUNB9e.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-05-2-small.webp?url
var mage_boy_05_2_small_default = new URL("mage-boy-05-2-small-DUPB0Djh.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-05-2.webp?url
var mage_boy_05_2_default = new URL("mage-boy-05-2-CRjSMg59.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-06-1-small.webp?url
var mage_boy_06_1_small_default = new URL("mage-boy-06-1-small-BrvT0Qlq.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-06-1.webp?url
var mage_boy_06_1_default = new URL("mage-boy-06-1-DWsXKJQ7.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-06-2-small.webp?url
var mage_boy_06_2_small_default = new URL("mage-boy-06-2-small-D30SKj-y.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-06-2.webp?url
var mage_boy_06_2_default = new URL("mage-boy-06-2-Bi4Bc80_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-07-1-small.webp?url
var mage_boy_07_1_small_default = new URL("mage-boy-07-1-small-az8FvZ7l.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-07-1.webp?url
var mage_boy_07_1_default = new URL("mage-boy-07-1-Czd1JiS8.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-07-2-small.webp?url
var mage_boy_07_2_small_default = new URL("mage-boy-07-2-small-jgvTeNhU.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-07-2.webp?url
var mage_boy_07_2_default = new URL("mage-boy-07-2-D1mIt1iK.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-08-1-small.webp?url
var mage_boy_08_1_small_default = new URL("mage-boy-08-1-small-BJviUJWv.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-08-1.webp?url
var mage_boy_08_1_default = new URL("mage-boy-08-1-BFNq8jfg.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-08-2-small.webp?url
var mage_boy_08_2_small_default = new URL("mage-boy-08-2-small-Uf5bi6zw.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-08-2.webp?url
var mage_boy_08_2_default = new URL("mage-boy-08-2-B7oLPBgS.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-09-1-small.webp?url
var mage_boy_09_1_small_default = new URL("mage-boy-09-1-small-IanSSwPH.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-09-1.webp?url
var mage_boy_09_1_default = new URL("mage-boy-09-1-CnGkZtj2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-09-2-small.webp?url
var mage_boy_09_2_small_default = new URL("mage-boy-09-2-small-BTjYDoCh.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-09-2.webp?url
var mage_boy_09_2_default = new URL("mage-boy-09-2-RDxeuF_n.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-10-1-small.webp?url
var mage_boy_10_1_small_default = new URL("mage-boy-10-1-small-ljS7i3xL.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-10-1.webp?url
var mage_boy_10_1_default = new URL("mage-boy-10-1-D6VmFuyI.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-10-2-small.webp?url
var mage_boy_10_2_small_default = new URL("mage-boy-10-2-small-D2zSWYM3.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-boy-10-2.webp?url
var mage_boy_10_2_default = new URL("mage-boy-10-2-v5pmgN1H.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-01-1-small.webp?url
var mage_girl_01_1_small_default = new URL("mage-girl-01-1-small-BqL-0JHz.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-01-1.webp?url
var mage_girl_01_1_default = new URL("mage-girl-01-1-On5pa7Bu.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-01-2-small.webp?url
var mage_girl_01_2_small_default = new URL("mage-girl-01-2-small-BXM3okwQ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-01-2.webp?url
var mage_girl_01_2_default = new URL("mage-girl-01-2-D1jUSy0n.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-02-1-small.webp?url
var mage_girl_02_1_small_default = new URL("mage-girl-02-1-small-DO5mcXyW.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-02-1.webp?url
var mage_girl_02_1_default = new URL("mage-girl-02-1-DQSs3Il6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-02-2-small.webp?url
var mage_girl_02_2_small_default = new URL("mage-girl-02-2-small-IpIcxRb-.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-02-2.webp?url
var mage_girl_02_2_default = new URL("mage-girl-02-2-nzewgPLZ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-03-1-small.webp?url
var mage_girl_03_1_small_default = new URL("mage-girl-03-1-small-Ccrla4Op.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-03-1.webp?url
var mage_girl_03_1_default = new URL("mage-girl-03-1-CiYCW-Cv.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-03-2-small.webp?url
var mage_girl_03_2_small_default = new URL("mage-girl-03-2-small-C0bGY-aI.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-03-2.webp?url
var mage_girl_03_2_default = new URL("mage-girl-03-2-Df6L3Qhu.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-04-1-small.webp?url
var mage_girl_04_1_small_default = new URL("mage-girl-04-1-small-C671hvX3.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-04-1.webp?url
var mage_girl_04_1_default = new URL("mage-girl-04-1-D889cgb_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-04-2-small.webp?url
var mage_girl_04_2_small_default = new URL("mage-girl-04-2-small-lSXPRB4N.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-04-2.webp?url
var mage_girl_04_2_default = new URL("mage-girl-04-2-DYZK1vxp.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-05-1-small.webp?url
var mage_girl_05_1_small_default = new URL("mage-girl-05-1-small-D1Q6WWza.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-05-1.webp?url
var mage_girl_05_1_default = new URL("mage-girl-05-1-D741Elnt.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-05-2-small.webp?url
var mage_girl_05_2_small_default = new URL("mage-girl-05-2-small-BhFD_evq.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-05-2.webp?url
var mage_girl_05_2_default = new URL("mage-girl-05-2-Bqy5FepF.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-06-1-small.webp?url
var mage_girl_06_1_small_default = new URL("mage-girl-06-1-small-B1KrIEL2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-06-1.webp?url
var mage_girl_06_1_default = new URL("mage-girl-06-1-BbnjrhTX.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-06-2-small.webp?url
var mage_girl_06_2_small_default = new URL("mage-girl-06-2-small-CodUPni4.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-06-2.webp?url
var mage_girl_06_2_default = new URL("mage-girl-06-2-C4hVJAZz.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-07-1-small.webp?url
var mage_girl_07_1_small_default = new URL("mage-girl-07-1-small-B75MLvfq.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-07-1.webp?url
var mage_girl_07_1_default = new URL("mage-girl-07-1-xpknbxx0.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-07-2-small.webp?url
var mage_girl_07_2_small_default = new URL("mage-girl-07-2-small-Q9l7w252.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-07-2.webp?url
var mage_girl_07_2_default = new URL("mage-girl-07-2-BQp0jvt4.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-08-1-small.webp?url
var mage_girl_08_1_small_default = new URL("mage-girl-08-1-small-COffT2po.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-08-1.webp?url
var mage_girl_08_1_default = new URL("mage-girl-08-1-B0HoC_Ln.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-08-2-small.webp?url
var mage_girl_08_2_small_default = new URL("mage-girl-08-2-small-Bf9hFjnI.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-08-2.webp?url
var mage_girl_08_2_default = new URL("mage-girl-08-2-BUa2Ddca.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-09-1-small.webp?url
var mage_girl_09_1_small_default = new URL("mage-girl-09-1-small-C7H5d6Nn.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-09-1.webp?url
var mage_girl_09_1_default = new URL("mage-girl-09-1-CstH597Z.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-09-2-small.webp?url
var mage_girl_09_2_small_default = new URL("mage-girl-09-2-small-DiPDxBmj.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-09-2.webp?url
var mage_girl_09_2_default = new URL("mage-girl-09-2-BDvWdp8g.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-10-1-small.webp?url
var mage_girl_10_1_small_default = new URL("mage-girl-10-1-small-DERPhlLl.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-10-1.webp?url
var mage_girl_10_1_default = new URL("mage-girl-10-1-Do19Kr52.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-10-2-small.webp?url
var mage_girl_10_2_small_default = new URL("mage-girl-10-2-small-UZsPWG0b.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/mage-girl-10-2.webp?url
var mage_girl_10_2_default = new URL("mage-girl-10-2-Cj7s01lT.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-01-1-small.webp?url
var trickster_boy_01_1_small_default = new URL("trickster-boy-01-1-small-B4csjUbD.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-01-1.webp?url
var trickster_boy_01_1_default = new URL("trickster-boy-01-1-BLKrxblv.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-01-2-small.webp?url
var trickster_boy_01_2_small_default = new URL("trickster-boy-01-2-small-9C436whT.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-01-2.webp?url
var trickster_boy_01_2_default = new URL("trickster-boy-01-2-D1t_n-F_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-02-1-small.webp?url
var trickster_boy_02_1_small_default = new URL("trickster-boy-02-1-small-C2F7IzQb.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-02-1.webp?url
var trickster_boy_02_1_default = new URL("trickster-boy-02-1-CshTUPaT.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-02-2-small.webp?url
var trickster_boy_02_2_small_default = new URL("trickster-boy-02-2-small-CrZwPn4R.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-02-2.webp?url
var trickster_boy_02_2_default = new URL("trickster-boy-02-2-DpBuKZv7.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-03-1-small.webp?url
var trickster_boy_03_1_small_default = new URL("trickster-boy-03-1-small-RC9xgm9a.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-03-1.webp?url
var trickster_boy_03_1_default = new URL("trickster-boy-03-1-D39Njp5c.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-03-2-small.webp?url
var trickster_boy_03_2_small_default = new URL("trickster-boy-03-2-small-rh7kGNri.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-03-2.webp?url
var trickster_boy_03_2_default = new URL("trickster-boy-03-2-BdgBJqjw.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-04-1-small.webp?url
var trickster_boy_04_1_small_default = new URL("trickster-boy-04-1-small-DE7171VW.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-04-1.webp?url
var trickster_boy_04_1_default = new URL("trickster-boy-04-1-DDuq6r1x.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-04-2-small.webp?url
var trickster_boy_04_2_small_default = new URL("trickster-boy-04-2-small-CtO0DxX_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-04-2.webp?url
var trickster_boy_04_2_default = new URL("trickster-boy-04-2-DyWBzfs7.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-05-1-small.webp?url
var trickster_boy_05_1_small_default = new URL("trickster-boy-05-1-small-CnlEOA6q.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-05-1.webp?url
var trickster_boy_05_1_default = new URL("trickster-boy-05-1-Cx7A2QzN.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-05-2-small.webp?url
var trickster_boy_05_2_small_default = new URL("trickster-boy-05-2-small-9V-YVlNA.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-05-2.webp?url
var trickster_boy_05_2_default = new URL("trickster-boy-05-2-CB1YfmHe.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-06-1-small.webp?url
var trickster_boy_06_1_small_default = new URL("trickster-boy-06-1-small-B4gDM3ER.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-06-1.webp?url
var trickster_boy_06_1_default = new URL("trickster-boy-06-1-DhO_KQWA.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-06-2-small.webp?url
var trickster_boy_06_2_small_default = new URL("trickster-boy-06-2-small-BkgOVbxe.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-06-2.webp?url
var trickster_boy_06_2_default = new URL("trickster-boy-06-2-VSp5zj90.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-07-1-small.webp?url
var trickster_boy_07_1_small_default = new URL("trickster-boy-07-1-small-C-qqkwDf.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-07-1.webp?url
var trickster_boy_07_1_default = new URL("trickster-boy-07-1-Dh_S2h9j.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-07-2-small.webp?url
var trickster_boy_07_2_small_default = new URL("trickster-boy-07-2-small-G3IiU-Id.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-07-2.webp?url
var trickster_boy_07_2_default = new URL("trickster-boy-07-2-BbDRljUK.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-08-1-small.webp?url
var trickster_boy_08_1_small_default = new URL("trickster-boy-08-1-small-Du5S2jEv.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-08-1.webp?url
var trickster_boy_08_1_default = new URL("trickster-boy-08-1-CHmquwhS.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-08-2-small.webp?url
var trickster_boy_08_2_small_default = new URL("trickster-boy-08-2-small-CmkHLdZG.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-08-2.webp?url
var trickster_boy_08_2_default = new URL("trickster-boy-08-2-BcL0NlVH.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-09-1-small.webp?url
var trickster_boy_09_1_small_default = new URL("trickster-boy-09-1-small-B5-8Py3u.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-09-1.webp?url
var trickster_boy_09_1_default = new URL("trickster-boy-09-1-BamUiOin.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-09-2-small.webp?url
var trickster_boy_09_2_small_default = new URL("trickster-boy-09-2-small-BKiewp5s.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-09-2.webp?url
var trickster_boy_09_2_default = new URL("trickster-boy-09-2-DOKO6q0a.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-10-1-small.webp?url
var trickster_boy_10_1_small_default = new URL("trickster-boy-10-1-small-DnVW5B9Y.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-10-1.webp?url
var trickster_boy_10_1_default = new URL("trickster-boy-10-1-8-6Ryp-h.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-10-2-small.webp?url
var trickster_boy_10_2_small_default = new URL("trickster-boy-10-2-small-BaIvYlhH.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-boy-10-2.webp?url
var trickster_boy_10_2_default = new URL("trickster-boy-10-2-S1oxS9kj.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-01-1-small.webp?url
var trickster_girl_01_1_small_default = new URL("trickster-girl-01-1-small-CM5in4h_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-01-1.webp?url
var trickster_girl_01_1_default = new URL("trickster-girl-01-1-DqvpxUlP.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-01-2-small.webp?url
var trickster_girl_01_2_small_default = new URL("trickster-girl-01-2-small-C1zD1ZpQ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-01-2.webp?url
var trickster_girl_01_2_default = new URL("trickster-girl-01-2-NNJQOreC.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-02-1-small.webp?url
var trickster_girl_02_1_small_default = new URL("trickster-girl-02-1-small-BU2IbT6t.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-02-1.webp?url
var trickster_girl_02_1_default = new URL("trickster-girl-02-1-D1z9vYIl.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-02-2-small.webp?url
var trickster_girl_02_2_small_default = new URL("trickster-girl-02-2-small-w6Jf794x.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-02-2.webp?url
var trickster_girl_02_2_default = new URL("trickster-girl-02-2-3a2ZRq1Y.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-03-1-small.webp?url
var trickster_girl_03_1_small_default = new URL("trickster-girl-03-1-small-BcIyURJO.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-03-1.webp?url
var trickster_girl_03_1_default = new URL("trickster-girl-03-1-DxRyWAbq.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-03-2-small.webp?url
var trickster_girl_03_2_small_default = new URL("trickster-girl-03-2-small-Cw283S-W.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-03-2.webp?url
var trickster_girl_03_2_default = new URL("trickster-girl-03-2-BmGaqdQ0.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-04-1-small.webp?url
var trickster_girl_04_1_small_default = new URL("trickster-girl-04-1-small-Cu34zsqm.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-04-1.webp?url
var trickster_girl_04_1_default = new URL("trickster-girl-04-1-K-hH7p6O.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-04-2-small.webp?url
var trickster_girl_04_2_small_default = new URL("trickster-girl-04-2-small-C8IcYbkj.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-04-2.webp?url
var trickster_girl_04_2_default = new URL("trickster-girl-04-2-Cb5x8nOL.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-05-1-small.webp?url
var trickster_girl_05_1_small_default = new URL("trickster-girl-05-1-small-C5drRCVw.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-05-1.webp?url
var trickster_girl_05_1_default = new URL("trickster-girl-05-1-YLXeB5Oy.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-05-2-small.webp?url
var trickster_girl_05_2_small_default = new URL("trickster-girl-05-2-small-B460-7vm.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-05-2.webp?url
var trickster_girl_05_2_default = new URL("trickster-girl-05-2-B-cW5dQT.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-06-1-small.webp?url
var trickster_girl_06_1_small_default = new URL("trickster-girl-06-1-small-DmORHMbQ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-06-1.webp?url
var trickster_girl_06_1_default = new URL("trickster-girl-06-1-DZMDh0cR.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-06-2-small.webp?url
var trickster_girl_06_2_small_default = new URL("trickster-girl-06-2-small--Uzg7Sma.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-06-2.webp?url
var trickster_girl_06_2_default = new URL("trickster-girl-06-2-Cbc3IGGe.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-07-1-small.webp?url
var trickster_girl_07_1_small_default = new URL("trickster-girl-07-1-small-B5KP_XhD.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-07-1.webp?url
var trickster_girl_07_1_default = new URL("trickster-girl-07-1-C_4v8Hu-.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-07-2-small.webp?url
var trickster_girl_07_2_small_default = new URL("trickster-girl-07-2-small-BczSuZfc.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-07-2.webp?url
var trickster_girl_07_2_default = new URL("trickster-girl-07-2-Blpzb5BI.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-08-1-small.webp?url
var trickster_girl_08_1_small_default = new URL("trickster-girl-08-1-small-CPIxfQan.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-08-1.webp?url
var trickster_girl_08_1_default = new URL("trickster-girl-08-1-OeRKJ8DC.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-08-2-small.webp?url
var trickster_girl_08_2_small_default = new URL("trickster-girl-08-2-small-BNhR43Pn.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-08-2.webp?url
var trickster_girl_08_2_default = new URL("trickster-girl-08-2-BDSUxSSY.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-09-1-small.webp?url
var trickster_girl_09_1_small_default = new URL("trickster-girl-09-1-small-PjFHWvo7.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-09-1.webp?url
var trickster_girl_09_1_default = new URL("trickster-girl-09-1-BpSbY6S6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-09-2-small.webp?url
var trickster_girl_09_2_small_default = new URL("trickster-girl-09-2-small-czrLclDU.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-09-2.webp?url
var trickster_girl_09_2_default = new URL("trickster-girl-09-2-DskXHfmr.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-10-1-small.webp?url
var trickster_girl_10_1_small_default = new URL("trickster-girl-10-1-small-DY5OHLV8.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-10-1.webp?url
var trickster_girl_10_1_default = new URL("trickster-girl-10-1-DX7f60Js.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-10-2-small.webp?url
var trickster_girl_10_2_small_default = new URL("trickster-girl-10-2-small-DNQ2OmVM.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/trickster-girl-10-2.webp?url
var trickster_girl_10_2_default = new URL("trickster-girl-10-2-D6pwNjgI.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/masters/captain-brisk.webp?url
var captain_brisk_default = new URL("captain-brisk-CCRDAQ__.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/masters/dame-wren.webp?url
var dame_wren_default = new URL("dame-wren-DKLszqh6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/masters/high-master-orrin.webp?url
var high_master_orrin_default = new URL("high-master-orrin-Bst_6YNi.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/masters/lady-thistle.webp?url
var lady_thistle_default = new URL("lady-thistle-CINQ2X9U.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/masters/madame-quill.webp?url
var madame_quill_default = new URL("madame-quill-CH4D1c3G.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/masters/master-basalt.webp?url
var master_basalt_default = new URL("master-basalt-DxOjsXq8.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/masters/master-pip.webp?url
var master_pip_default = new URL("master-pip-9pXNOZfw.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/masters/old-marrow.webp?url
var old_marrow_default = new URL("old-marrow-tk-0G8EF.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/masters/sage-ember.webp?url
var sage_ember_default = new URL("sage-ember-CS5bj7Pu.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/masters/sir-tumble.webp?url
var sir_tumble_default = new URL("sir-tumble-DrEe73q8.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/masters/warden-stonefist.webp?url
var warden_stonefist_default = new URL("warden-stonefist-CgbhqaNB.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/angry-squirrel.webp?url
var angry_squirrel_default = new URL("angry-squirrel-BQIKPkZh.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/ash-drake.webp?url
var ash_drake_default = new URL("ash-drake-E6ofMfuE.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/ash-wolf.webp?url
var ash_wolf_default = new URL("ash-wolf-Ci9TIN79.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/axe-ogre.webp?url
var axe_ogre_default = new URL("axe-ogre-MJ-666o1.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/bandit-captain.webp?url
var bandit_captain_default = new URL("bandit-captain-DdUkvl_A.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/bandit-trainee.webp?url
var bandit_trainee_default = new URL("bandit-trainee-Nffqmcif.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/basalt-wyvern.webp?url
var basalt_wyvern_default = new URL("basalt-wyvern-Dl1NPwd_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/blackscale-guard.webp?url
var blackscale_guard_default = new URL("blackscale-guard-Bjtwg8_E.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/blizzard-owl.webp?url
var blizzard_owl_default = new URL("blizzard-owl-CS1_W79N.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/bog-frog.webp?url
var bog_frog_default = new URL("bog-frog-B1QhtrD9.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/bog-troll.webp?url
var bog_troll_default = new URL("bog-troll-BTMXQg28.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/bone-colossus.webp?url
var bone_colossus_default = new URL("bone-colossus-kLMztJIs.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/boulder-beetle.webp?url
var boulder_beetle_default = new URL("boulder-beetle-Cd99bHgZ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/bramble-rat.webp?url
var bramble_rat_default = new URL("bramble-rat-BEmQBEaO.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/bramble-witch.webp?url
var bramble_witch_default = new URL("bramble-witch-BQ61ythD.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/bridge-troll.webp?url
var bridge_troll_default = new URL("bridge-troll-BsQ7JZyV.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/burr-beast.webp?url
var burr_beast_default = new URL("burr-beast-DUq_SYAN.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/cave-bat.webp?url
var cave_bat_default = new URL("cave-bat-BHIsAs7L.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/cave-spider-queen.webp?url
var cave_spider_queen_default = new URL("cave-spider-queen-Bb25QFM5.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/cave-troll.webp?url
var cave_troll_default = new URL("cave-troll-DAVu_ch3.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/cheeky-magpie.webp?url
var cheeky_magpie_default = new URL("cheeky-magpie-Qm0F2Jro.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/cinder-colossus.webp?url
var cinder_colossus_default = new URL("cinder-colossus-Bq8s8KoQ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/cranky-troll-pup.webp?url
var cranky_troll_pup_default = new URL("cranky-troll-pup-CE46gV8_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/crow-chief.webp?url
var crow_chief_default = new URL("crow-chief-Dao7hfdF.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/crypt-keeper.webp?url
var crypt_keeper_default = new URL("crypt-keeper-BBNJaTZ6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/cursed-minotaur.webp?url
var cursed_minotaur_default = new URL("cursed-minotaur-tyYphho9.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/death-wasp-queen.webp?url
var death_wasp_queen_default = new URL("death-wasp-queen-BRhypnqK.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/dire-boar.webp?url
var dire_boar_default = new URL("dire-boar-BxHQnwdK.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/doom-spider.webp?url
var doom_spider_default = new URL("doom-spider-PA6zgFLX.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/dragon-cultist.webp?url
var dragon_cultist_default = new URL("dragon-cultist-D5mxNvTj.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/dragon-guard.webp?url
var dragon_guard_default = new URL("dragon-guard-DqEls3jt.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/dread-knight.webp?url
var dread_knight_default = new URL("dread-knight-HKx-kyjp.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/dusk-banshee.webp?url
var dusk_banshee_default = new URL("dusk-banshee-BHGQhBYv.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/elder-drake.webp?url
var elder_drake_default = new URL("elder-drake-9Q0tmvk3.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/ember-drake.webp?url
var ember_drake_default = new URL("ember-drake-BgYxCYfm.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/fire-giant.webp?url
var fire_giant_default = new URL("fire-giant-E5qrz2c6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/flame-imp.webp?url
var flame_imp_default = new URL("flame-imp-__wn9K-w.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/forest-troll.webp?url
var forest_troll_default = new URL("forest-troll-CYun0Ixy.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/forge-demon.webp?url
var forge_demon_default = new URL("forge-demon-CxAqPzrv.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/frost-giant.webp?url
var frost_giant_default = new URL("frost-giant-CYGrB8J-.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/frozen-knight.webp?url
var frozen_knight_default = new URL("frozen-knight-DMQGunei.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/fungus-fiend.webp?url
var fungus_fiend_default = new URL("fungus-fiend-BTGFu4Zk.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/fuzzy-caterpillar.webp?url
var fuzzy_caterpillar_default = new URL("fuzzy-caterpillar-BpmcuRiJ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/gargoyle.webp?url
var gargoyle_default = new URL("gargoyle-Czc8CYYD.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/ghoul-gardener.webp?url
var ghoul_gardener_default = new URL("ghoul-gardener-C6d5J3U-.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/giant-beetle.webp?url
var giant_beetle_default = new URL("giant-beetle-DlWgjiEy.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/giant-scorpion.webp?url
var giant_scorpion_default = new URL("giant-scorpion-mjo7fxdZ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/giant-toad.webp?url
var giant_toad_default = new URL("giant-toad-CkFVyJG4.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/gloomy-badger.webp?url
var gloomy_badger_default = new URL("gloomy-badger-DhKmneia.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/goblin-archer.webp?url
var goblin_archer_default = new URL("goblin-archer-BLls2grp.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/grave-lord.webp?url
var grave_lord_default = new URL("grave-lord-Aut-6mon.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/grey-wolf.webp?url
var grey_wolf_default = new URL("grey-wolf-BPR69kkV.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/grumpy-goose.webp?url
var grumpy_goose_default = new URL("grumpy-goose-BQNsNBEM.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/haunted-armour.webp?url
var haunted_armour_default = new URL("haunted-armour-D4t96HAW.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/hedge-witch.webp?url
var hedge_witch_default = new URL("hedge-witch-DcSX07H_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/hungry-hedgehog.webp?url
var hungry_hedgehog_default = new URL("hungry-hedgehog-qPU606RI.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/hydra-pup.webp?url
var hydra_pup_default = new URL("hydra-pup-DlCC80TB.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/ice-wraith.webp?url
var ice_wraith_default = new URL("ice-wraith-BqyYScUz.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/iron-beetle.webp?url
var iron_beetle_default = new URL("iron-beetle-D2iVdMrt.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/knight-of-rust.webp?url
var knight_of_rust_default = new URL("knight-of-rust-DYpHI152.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/lair-warden.webp?url
var lair_warden_default = new URL("lair-warden-DsQJJYIg.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/lantern-ghost.webp?url
var lantern_ghost_default = new URL("lantern-ghost-DkLMYXe7.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/lava-serpent.webp?url
var lava_serpent_default = new URL("lava-serpent-DdcUCiaO.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/lava-toad.webp?url
var lava_toad_default = new URL("lava-toad-OLreut8e.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/lightning-wyvern.webp?url
var lightning_wyvern_default = new URL("lightning-wyvern-C3okvctV.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/magma-golem.webp?url
var magma_golem_default = "data:image/webp;base64,";
//#endregion
//#region src/games/lord/art/monsters/mirror-imp.webp?url
var mirror_imp_default = new URL("mirror-imp-BVcR59U5.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/mossy-imp.webp?url
var mossy_imp_default = new URL("mossy-imp-CUNTiVxv.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/mountain-troll.webp?url
var mountain_troll_default = new URL("mountain-troll-B1n0wnci.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/mud-giant.webp?url
var mud_giant_default = new URL("mud-giant-DasK2xJL.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/mud-slug.webp?url
var mud_slug_default = new URL("mud-slug-gHU7I8vH.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/mudcrab.webp?url
var mudcrab_default = new URL("mudcrab-DnHSki7t.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/mummy-lord.webp?url
var mummy_lord_default = new URL("mummy-lord-CkseHGAA.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/night-stalker.webp?url
var night_stalker_default = new URL("night-stalker-CUY6B6yd.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/obsidian-giant.webp?url
var obsidian_giant_default = new URL("obsidian-giant-ByZDxvc_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/obsidian-imp.webp?url
var obsidian_imp_default = new URL("obsidian-imp-DRFCDKvQ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/ogre-chief.webp?url
var ogre_chief_default = new URL("ogre-chief-DI02GYUn.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/ogre-cook.webp?url
var ogre_cook_default = new URL("ogre-cook-DK33_StA.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/pebble-golem.webp?url
var pebble_golem_default = new URL("pebble-golem-pKygVRxl.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/pinecone-pixie.webp?url
var pinecone_pixie_default = new URL("pinecone-pixie-CA1CaA8R.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/pit-fiend.webp?url
var pit_fiend_default = new URL("pit-fiend-DYtH_QGj.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/plague-beast.webp?url
var plague_beast_default = new URL("plague-beast-B5qyFVkR.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/puddle-imp.webp?url
var puddle_imp_default = new URL("puddle-imp-OuNMJLUI.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/rabid-rabbit.webp?url
var rabid_rabbit_default = new URL("rabid-rabbit-I2KRRRKj.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/rock-gnasher.webp?url
var rock_gnasher_default = new URL("rock-gnasher-poVvhfWl.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/rotting-stump.webp?url
var rotting_stump_default = new URL("rotting-stump-clQ4BdjY.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/rude-crow.webp?url
var rude_crow_default = new URL("rude-crow-CVASbOFq.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/scorch-knight.webp?url
var scorch_knight_default = new URL("scorch-knight-C5pabyF5.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/shadow-cat.webp?url
var shadow_cat_default = new URL("shadow-cat-Do6Hx5_o.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/shadow-titan.webp?url
var shadow_titan_default = new URL("shadow-titan-Cm4c15oL.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/shrieking-owl.webp?url
var shrieking_owl_default = new URL("shrieking-owl-DFvFzdmr.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/skeleton-dancer.webp?url
var skeleton_dancer_default = new URL("skeleton-dancer-DQAcOhvi.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/smoke-dragonet.webp?url
var smoke_dragonet_default = new URL("smoke-dragonet-Bf2hUdf6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/sneaky-kobold.webp?url
var sneaky_kobold_default = new URL("sneaky-kobold-D1hi_XFd.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/sneezing-bear.webp?url
var sneezing_bear_default = new URL("sneezing-bear-BT7z5gA7.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/snow-yeti.webp?url
var snow_yeti_default = new URL("snow-yeti-nLfryk3C.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/sock-wraith.webp?url
var sock_wraith_default = new URL("sock-wraith-TwAT8fnG.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/soggy-scarecrow.webp?url
var soggy_scarecrow_default = new URL("soggy-scarecrow-C5H-3DC9.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/stick-spider.webp?url
var stick_spider_default = new URL("stick-spider-0UpfTgBX.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/stinky-skunk.webp?url
var stinky_skunk_default = new URL("stinky-skunk-zk9R3S7e.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/stone-harpy.webp?url
var stone_harpy_default = new URL("stone-harpy-B-nUh2B0.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/storm-hawk.webp?url
var storm_hawk_default = new URL("storm-hawk-Bth0MN4a.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/sunless-knight.webp?url
var sunless_knight_default = new URL("sunless-knight-04KYTcV2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/swamp-hag.webp?url
var swamp_hag_default = new URL("swamp-hag-DiJHw3kG.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/swamp-serpent.webp?url
var swamp_serpent_default = new URL("swamp-serpent-B3mjxo8E.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/tax-goblin.webp?url
var tax_goblin_default = new URL("tax-goblin-C0oXlpHa.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/thistle-sprite.webp?url
var thistle_sprite_default = new URL("thistle-sprite-BRi44F9M.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/thorn-dragonling.webp?url
var thorn_dragonling_default = new URL("thorn-dragonling-QLMm0fo2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/thorn-hog.webp?url
var thorn_hog_default = new URL("thorn-hog-DAQMrxoj.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/thunder-ogre.webp?url
var thunder_ogre_default = new URL("thunder-ogre-Bs85cttL.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/tomb-spider.webp?url
var tomb_spider_default = new URL("tomb-spider-BgIUNEwX.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/troll-brute.webp?url
var troll_brute_default = new URL("troll-brute-fie7STp-.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/tunnel-mole.webp?url
var tunnel_mole_default = new URL("tunnel-mole-Ud1CwQII.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/venom-wyrm.webp?url
var venom_wyrm_default = new URL("venom-wyrm-1e83u7dG.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/wasp-swarm.webp?url
var wasp_swarm_default = new URL("wasp-swarm-DsOet3Fu.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/whiny-wisp.webp?url
var whiny_wisp_default = new URL("whiny-wisp-CDk0HUaL.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/wild-gryphon.webp?url
var wild_gryphon_default = new URL("wild-gryphon-Cp2zyl54.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/wolf-pup.webp?url
var wolf_pup_default = new URL("wolf-pup-B-E701YK.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/wolf-rider.webp?url
var wolf_rider_default = new URL("wolf-rider-iWvRccQA.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/monsters/wyrm-queen.webp?url
var wyrm_queen_default = new URL("wyrm-queen-Cjh-dnfx.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/people/banker.webp?url
var banker_default = new URL("banker-BO1W0tsn.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/people/bard.webp?url
var bard_default = new URL("bard-DB4f7kpT.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/people/blacksmith.webp?url
var blacksmith_default = new URL("blacksmith-DVcIYffJ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/people/healer.webp?url
var healer_default$1 = new URL("healer-Clq37UpN.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/people/innkeeper.webp?url
var innkeeper_default = new URL("innkeeper-ALsnnJyW.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/arena-800.webp?url
var arena_800_default = new URL("arena-800-CN9P8gOC.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/arena.webp?url
var arena_default = new URL("arena-DDuQunyV.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/bank-800.webp?url
var bank_800_default = new URL("bank-800-BLqXaeOd.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/bank.webp?url
var bank_default = new URL("bank-DNT3f1R5.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/forest-1-800.webp?url
var forest_1_800_default = new URL("forest-1-800-MCOGX76V.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/forest-1.webp?url
var forest_1_default = new URL("forest-1-CpdFS-vw.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/forest-2-800.webp?url
var forest_2_800_default = new URL("forest-2-800-CgvKgbcT.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/forest-2.webp?url
var forest_2_default = new URL("forest-2-hWQgkbOM.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/forest-3-800.webp?url
var forest_3_800_default = new URL("forest-3-800-oc4jM-Lb.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/forest-3.webp?url
var forest_3_default = new URL("forest-3-BTBdC9mK.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/hall-800.webp?url
var hall_800_default = new URL("hall-800-CD_j9Cgz.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/hall-banners-800.webp?url
var hall_banners_800_default = new URL("hall-banners-800-DOVDMID-.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/hall-banners.webp?url
var hall_banners_default = new URL("hall-banners-lXGH02hh.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/hall.webp?url
var hall_default = new URL("hall-B_vtgRkB.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/healer-800.webp?url
var healer_800_default = new URL("healer-800-Bzlyxo8G.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/healer.webp?url
var healer_default = new URL("healer-ClS0hAu7.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/inn-800.webp?url
var inn_800_default = new URL("inn-800-D6UtHijW.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/inn.webp?url
var inn_default = new URL("inn-Chbyh_Zm.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/lair-800.webp?url
var lair_800_default = new URL("lair-800-D8PZNm9Y.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/lair-asleep-800.webp?url
var lair_asleep_800_default = new URL("lair-asleep-800-BBOzB_ms.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/lair-asleep.webp?url
var lair_asleep_default = new URL("lair-asleep-CvHet1p8.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/lair.webp?url
var lair_default = new URL("lair-PK_qmr7a.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/map-800.webp?url
var map_800_default = new URL("map-800-Cj5NBgk5.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/map.webp?url
var map_default = new URL("map-L1bGZ-Jz.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/news-800.webp?url
var news_800_default = new URL("news-800-BZ9gCcN2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/news.webp?url
var news_default = new URL("news-MGBg38S7.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/shop-800.webp?url
var shop_800_default = new URL("shop-800-D9xh-0bu.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/shop.webp?url
var shop_default = new URL("shop-DSzE-ETS.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/training-800.webp?url
var training_800_default = new URL("training-800-iOsuhSi4.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/training.webp?url
var training_default = new URL("training-DFiPsQvO.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/village-800.webp?url
var village_800_default = new URL("village-800-CfkNh5lx.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/village-dawn-800.webp?url
var village_dawn_800_default = new URL("village-dawn-800-BpUY2UNP.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/village-dawn.webp?url
var village_dawn_default = new URL("village-dawn-CwJ-chnX.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/village.webp?url
var village_default = new URL("village-k7Z376x4.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/warriors-800.webp?url
var warriors_800_default = new URL("warriors-800-D0jGd_PV.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/scenes/warriors.webp?url
var warriors_default = new URL("warriors-DnRNvhe7.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-lair-1-800.webp?url
var lord_lair_1_800_default = new URL("lord-lair-1-800-zxOP_Pun.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-lair-1.webp?url
var lord_lair_1_default = new URL("lord-lair-1-C6TEEJPS.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-lair-2-800.webp?url
var lord_lair_2_800_default = new URL("lord-lair-2-800-BjFVJiP4.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-lair-2.webp?url
var lord_lair_2_default = new URL("lord-lair-2-D4e3v_-Q.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-basalt-1-800.webp?url
var lord_master_basalt_1_800_default = new URL("lord-master-basalt-1-800-CCG5krqQ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-basalt-1.webp?url
var lord_master_basalt_1_default = new URL("lord-master-basalt-1-BuP9zi2y.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-brisk-1-800.webp?url
var lord_master_brisk_1_800_default = new URL("lord-master-brisk-1-800-BC1jL9Z_.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-brisk-1.webp?url
var lord_master_brisk_1_default = new URL("lord-master-brisk-1-BbWr88Cf.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-ember-1-800.webp?url
var lord_master_ember_1_800_default = new URL("lord-master-ember-1-800-Ulp9cAoK.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-ember-1.webp?url
var lord_master_ember_1_default = new URL("lord-master-ember-1-BVD9WwO2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-marrow-1-800.webp?url
var lord_master_marrow_1_800_default = new URL("lord-master-marrow-1-800-DqEtn7Sp.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-marrow-1.webp?url
var lord_master_marrow_1_default = new URL("lord-master-marrow-1-C3JCc-u1.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-orrin-1-800.webp?url
var lord_master_orrin_1_800_default = new URL("lord-master-orrin-1-800-CHkMbapQ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-orrin-1.webp?url
var lord_master_orrin_1_default = new URL("lord-master-orrin-1-B-k72H5a.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-pip-1-800.webp?url
var lord_master_pip_1_800_default = new URL("lord-master-pip-1-800-CYlFgWKX.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-pip-1.webp?url
var lord_master_pip_1_default = new URL("lord-master-pip-1-CJ_Mdu1L.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-quill-1-800.webp?url
var lord_master_quill_1_800_default = new URL("lord-master-quill-1-800-DM2a5pxl.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-quill-1.webp?url
var lord_master_quill_1_default = new URL("lord-master-quill-1-D_7sNenY.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-stonefist-1-800.webp?url
var lord_master_stonefist_1_800_default = new URL("lord-master-stonefist-1-800-I25C8AaK.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-stonefist-1.webp?url
var lord_master_stonefist_1_default = new URL("lord-master-stonefist-1-CMiq_-aJ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-thistle-1-800.webp?url
var lord_master_thistle_1_800_default = new URL("lord-master-thistle-1-800-B47KdXP8.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-thistle-1.webp?url
var lord_master_thistle_1_default = new URL("lord-master-thistle-1-Br2eqZwh.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-tumble-1-800.webp?url
var lord_master_tumble_1_800_default = new URL("lord-master-tumble-1-800-DbQ8X6H6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-tumble-1.webp?url
var lord_master_tumble_1_default = new URL("lord-master-tumble-1-C5D6L6QH.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-wren-1-800.webp?url
var lord_master_wren_1_800_default = new URL("lord-master-wren-1-800-B6XMcsQK.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-master-wren-1.webp?url
var lord_master_wren_1_default = new URL("lord-master-wren-1-DXx-kZIc.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-1-800.webp?url
var lord_opening_1_800_default = new URL("lord-opening-1-800-CKSpaNdl.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-1.webp?url
var lord_opening_1_default = new URL("lord-opening-1-B5tqmgq-.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-2-800.webp?url
var lord_opening_2_800_default = new URL("lord-opening-2-800-EyCO164o.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-2.webp?url
var lord_opening_2_default = new URL("lord-opening-2-C5-6ViJf.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-3-800.webp?url
var lord_opening_3_800_default = new URL("lord-opening-3-800-Bs-_mkbU.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-3.webp?url
var lord_opening_3_default = new URL("lord-opening-3-Br9rg8h-.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-4-800.webp?url
var lord_opening_4_800_default = new URL("lord-opening-4-800-c95VOkno.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-4.webp?url
var lord_opening_4_default = new URL("lord-opening-4-DkLsXsiB.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-5-800.webp?url
var lord_opening_5_800_default = new URL("lord-opening-5-800-s0EP9qXN.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-5.webp?url
var lord_opening_5_default = new URL("lord-opening-5-FRL36nO2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-6-800.webp?url
var lord_opening_6_800_default = new URL("lord-opening-6-800-BNeT5xxZ.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-opening-6.webp?url
var lord_opening_6_default = new URL("lord-opening-6-DZX3w7Ns.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-victory-1-800.webp?url
var lord_victory_1_800_default = new URL("lord-victory-1-800-Dw0J3FU2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-victory-1.webp?url
var lord_victory_1_default = new URL("lord-victory-1-DXUcD6t6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-victory-2-800.webp?url
var lord_victory_2_800_default = new URL("lord-victory-2-800-DNz_bQsq.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-victory-2.webp?url
var lord_victory_2_default = new URL("lord-victory-2-CaMk06Lt.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-victory-3-800.webp?url
var lord_victory_3_800_default = new URL("lord-victory-3-800-DppvH7ZT.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-victory-3.webp?url
var lord_victory_3_default = new URL("lord-victory-3-DUUpBiv6.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-victory-4-800.webp?url
var lord_victory_4_800_default = new URL("lord-victory-4-800-jg5RyIwE.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-victory-4.webp?url
var lord_victory_4_default = new URL("lord-victory-4-ChYmjrGv.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-victory-5-800.webp?url
var lord_victory_5_800_default = new URL("lord-victory-5-800-CgWvdYlr.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/story/lord-victory-5.webp?url
var lord_victory_5_default = new URL("lord-victory-5-Cpp-ET_2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/timeline/stage-dragon.webp?url
var stage_dragon_default = new URL("stage-dragon-DetXsGhC.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/timeline/stage-forest.webp?url
var stage_forest_default = new URL("stage-forest-l08zQC9G.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/timeline/stage-masters.webp?url
var stage_masters_default = new URL("stage-masters-Dgujvb9-.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/timeline/stage-new-season.webp?url
var stage_new_season_default = new URL("stage-new-season-DqBmJObB.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/battle-axe.webp?url
var battle_axe_default = new URL("battle-axe-BLVdwgdA.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/dragonbone-sword.webp?url
var dragonbone_sword_default = new URL("dragonbone-sword-BhQjE2_n.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/hand-axe.webp?url
var hand_axe_default = new URL("hand-axe-PpeFgEaP.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/iron-mace.webp?url
var iron_mace_default = new URL("iron-mace-DkLSV7f5.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/long-sword.webp?url
var long_sword_default = new URL("long-sword-DQrWx4qX.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/rusty-dagger.webp?url
var rusty_dagger_default = new URL("rusty-dagger-BdtVWg9j.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/short-sword.webp?url
var short_sword_default = new URL("short-sword-Cd6uPeFY.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/silver-blade.webp?url
var silver_blade_default = new URL("silver-blade-CQYCWnEO.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/steel-claymore.webp?url
var steel_claymore_default = new URL("steel-claymore-BSiVHv4Y.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/sunforged-blade.webp?url
var sunforged_blade_default = new URL("sunforged-blade-B1Gfega4.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/war-hammer.webp?url
var war_hammer_default = new URL("war-hammer-D3stj5Zl.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/weapons/wooden-stick.webp?url
var wooden_stick_default = new URL("wooden-stick-C4NRalg2.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art.ts
var FILES$1 = /* #__PURE__ */ Object.assign({
	"./art/armour/chain-shirt.webp": chain_shirt_default,
	"./art/armour/dragonscale-armour.webp": dragonscale_armour_default,
	"./art/armour/iron-helm-and-vest.webp": iron_helm_and_vest_default,
	"./art/armour/knight-plate.webp": knight_plate_default,
	"./art/armour/leather-vest.webp": leather_vest_default,
	"./art/armour/old-tunic.webp": old_tunic_default,
	"./art/armour/padded-jacket.webp": padded_jacket_default,
	"./art/armour/scale-armour.webp": scale_armour_default,
	"./art/armour/silver-mail.webp": silver_mail_default,
	"./art/armour/steel-breastplate.webp": steel_breastplate_default,
	"./art/armour/sunforged-plate.webp": sunforged_plate_default,
	"./art/armour/tower-shield-and-plate.webp": tower_shield_and_plate_default,
	"./art/dragon/scorchtail.webp": scorchtail_default,
	"./art/heroes/century-rung-knight.webp": century_rung_knight_default,
	"./art/heroes/knight-boy-01-1-small.webp": knight_boy_01_1_small_default,
	"./art/heroes/knight-boy-01-1.webp": knight_boy_01_1_default,
	"./art/heroes/knight-boy-01-2-small.webp": knight_boy_01_2_small_default,
	"./art/heroes/knight-boy-01-2.webp": knight_boy_01_2_default,
	"./art/heroes/knight-boy-02-1-small.webp": knight_boy_02_1_small_default,
	"./art/heroes/knight-boy-02-1.webp": knight_boy_02_1_default,
	"./art/heroes/knight-boy-02-2-small.webp": knight_boy_02_2_small_default,
	"./art/heroes/knight-boy-02-2.webp": knight_boy_02_2_default,
	"./art/heroes/knight-boy-03-1-small.webp": knight_boy_03_1_small_default,
	"./art/heroes/knight-boy-03-1.webp": knight_boy_03_1_default,
	"./art/heroes/knight-boy-03-2-small.webp": knight_boy_03_2_small_default,
	"./art/heroes/knight-boy-03-2.webp": knight_boy_03_2_default,
	"./art/heroes/knight-boy-04-1-small.webp": knight_boy_04_1_small_default,
	"./art/heroes/knight-boy-04-1.webp": knight_boy_04_1_default,
	"./art/heroes/knight-boy-04-2-small.webp": knight_boy_04_2_small_default,
	"./art/heroes/knight-boy-04-2.webp": knight_boy_04_2_default,
	"./art/heroes/knight-boy-05-1-small.webp": knight_boy_05_1_small_default,
	"./art/heroes/knight-boy-05-1.webp": knight_boy_05_1_default,
	"./art/heroes/knight-boy-05-2-small.webp": knight_boy_05_2_small_default,
	"./art/heroes/knight-boy-05-2.webp": knight_boy_05_2_default,
	"./art/heroes/knight-boy-06-1-small.webp": knight_boy_06_1_small_default,
	"./art/heroes/knight-boy-06-1.webp": knight_boy_06_1_default,
	"./art/heroes/knight-boy-06-2-small.webp": knight_boy_06_2_small_default,
	"./art/heroes/knight-boy-06-2.webp": knight_boy_06_2_default,
	"./art/heroes/knight-boy-07-1-small.webp": knight_boy_07_1_small_default,
	"./art/heroes/knight-boy-07-1.webp": knight_boy_07_1_default,
	"./art/heroes/knight-boy-07-2-small.webp": knight_boy_07_2_small_default,
	"./art/heroes/knight-boy-07-2.webp": knight_boy_07_2_default,
	"./art/heroes/knight-boy-08-1-small.webp": knight_boy_08_1_small_default,
	"./art/heroes/knight-boy-08-1.webp": knight_boy_08_1_default,
	"./art/heroes/knight-boy-08-2-small.webp": knight_boy_08_2_small_default,
	"./art/heroes/knight-boy-08-2.webp": knight_boy_08_2_default,
	"./art/heroes/knight-boy-09-1-small.webp": knight_boy_09_1_small_default,
	"./art/heroes/knight-boy-09-1.webp": knight_boy_09_1_default,
	"./art/heroes/knight-boy-09-2-small.webp": knight_boy_09_2_small_default,
	"./art/heroes/knight-boy-09-2.webp": knight_boy_09_2_default,
	"./art/heroes/knight-boy-10-1-small.webp": knight_boy_10_1_small_default,
	"./art/heroes/knight-boy-10-1.webp": knight_boy_10_1_default,
	"./art/heroes/knight-boy-10-2-small.webp": knight_boy_10_2_small_default,
	"./art/heroes/knight-boy-10-2.webp": knight_boy_10_2_default,
	"./art/heroes/knight-girl-01-1-small.webp": knight_girl_01_1_small_default,
	"./art/heroes/knight-girl-01-1.webp": knight_girl_01_1_default,
	"./art/heroes/knight-girl-01-2-small.webp": knight_girl_01_2_small_default,
	"./art/heroes/knight-girl-01-2.webp": knight_girl_01_2_default,
	"./art/heroes/knight-girl-02-1-small.webp": knight_girl_02_1_small_default,
	"./art/heroes/knight-girl-02-1.webp": knight_girl_02_1_default,
	"./art/heroes/knight-girl-02-2-small.webp": knight_girl_02_2_small_default,
	"./art/heroes/knight-girl-02-2.webp": knight_girl_02_2_default,
	"./art/heroes/knight-girl-03-1-small.webp": knight_girl_03_1_small_default,
	"./art/heroes/knight-girl-03-1.webp": knight_girl_03_1_default,
	"./art/heroes/knight-girl-03-2-small.webp": knight_girl_03_2_small_default,
	"./art/heroes/knight-girl-03-2.webp": knight_girl_03_2_default,
	"./art/heroes/knight-girl-04-1-small.webp": knight_girl_04_1_small_default,
	"./art/heroes/knight-girl-04-1.webp": knight_girl_04_1_default,
	"./art/heroes/knight-girl-04-2-small.webp": knight_girl_04_2_small_default,
	"./art/heroes/knight-girl-04-2.webp": knight_girl_04_2_default,
	"./art/heroes/knight-girl-05-1-small.webp": knight_girl_05_1_small_default,
	"./art/heroes/knight-girl-05-1.webp": knight_girl_05_1_default,
	"./art/heroes/knight-girl-05-2-small.webp": knight_girl_05_2_small_default,
	"./art/heroes/knight-girl-05-2.webp": knight_girl_05_2_default,
	"./art/heroes/knight-girl-06-1-small.webp": knight_girl_06_1_small_default,
	"./art/heroes/knight-girl-06-1.webp": knight_girl_06_1_default,
	"./art/heroes/knight-girl-06-2-small.webp": knight_girl_06_2_small_default,
	"./art/heroes/knight-girl-06-2.webp": knight_girl_06_2_default,
	"./art/heroes/knight-girl-07-1-small.webp": knight_girl_07_1_small_default,
	"./art/heroes/knight-girl-07-1.webp": knight_girl_07_1_default,
	"./art/heroes/knight-girl-07-2-small.webp": knight_girl_07_2_small_default,
	"./art/heroes/knight-girl-07-2.webp": knight_girl_07_2_default,
	"./art/heroes/knight-girl-08-1-small.webp": knight_girl_08_1_small_default,
	"./art/heroes/knight-girl-08-1.webp": knight_girl_08_1_default,
	"./art/heroes/knight-girl-08-2-small.webp": knight_girl_08_2_small_default,
	"./art/heroes/knight-girl-08-2.webp": knight_girl_08_2_default,
	"./art/heroes/knight-girl-09-1-small.webp": knight_girl_09_1_small_default,
	"./art/heroes/knight-girl-09-1.webp": knight_girl_09_1_default,
	"./art/heroes/knight-girl-09-2-small.webp": knight_girl_09_2_small_default,
	"./art/heroes/knight-girl-09-2.webp": knight_girl_09_2_default,
	"./art/heroes/knight-girl-10-1-small.webp": knight_girl_10_1_small_default,
	"./art/heroes/knight-girl-10-1.webp": knight_girl_10_1_default,
	"./art/heroes/knight-girl-10-2-small.webp": knight_girl_10_2_small_default,
	"./art/heroes/knight-girl-10-2.webp": knight_girl_10_2_default,
	"./art/heroes/mage-boy-01-1-small.webp": mage_boy_01_1_small_default,
	"./art/heroes/mage-boy-01-1.webp": mage_boy_01_1_default,
	"./art/heroes/mage-boy-01-2-small.webp": mage_boy_01_2_small_default,
	"./art/heroes/mage-boy-01-2.webp": mage_boy_01_2_default,
	"./art/heroes/mage-boy-02-1-small.webp": mage_boy_02_1_small_default,
	"./art/heroes/mage-boy-02-1.webp": mage_boy_02_1_default,
	"./art/heroes/mage-boy-02-2-small.webp": mage_boy_02_2_small_default,
	"./art/heroes/mage-boy-02-2.webp": mage_boy_02_2_default,
	"./art/heroes/mage-boy-03-1-small.webp": mage_boy_03_1_small_default,
	"./art/heroes/mage-boy-03-1.webp": mage_boy_03_1_default,
	"./art/heroes/mage-boy-03-2-small.webp": mage_boy_03_2_small_default,
	"./art/heroes/mage-boy-03-2.webp": mage_boy_03_2_default,
	"./art/heroes/mage-boy-04-1-small.webp": mage_boy_04_1_small_default,
	"./art/heroes/mage-boy-04-1.webp": mage_boy_04_1_default,
	"./art/heroes/mage-boy-04-2-small.webp": mage_boy_04_2_small_default,
	"./art/heroes/mage-boy-04-2.webp": mage_boy_04_2_default,
	"./art/heroes/mage-boy-05-1-small.webp": mage_boy_05_1_small_default,
	"./art/heroes/mage-boy-05-1.webp": mage_boy_05_1_default,
	"./art/heroes/mage-boy-05-2-small.webp": mage_boy_05_2_small_default,
	"./art/heroes/mage-boy-05-2.webp": mage_boy_05_2_default,
	"./art/heroes/mage-boy-06-1-small.webp": mage_boy_06_1_small_default,
	"./art/heroes/mage-boy-06-1.webp": mage_boy_06_1_default,
	"./art/heroes/mage-boy-06-2-small.webp": mage_boy_06_2_small_default,
	"./art/heroes/mage-boy-06-2.webp": mage_boy_06_2_default,
	"./art/heroes/mage-boy-07-1-small.webp": mage_boy_07_1_small_default,
	"./art/heroes/mage-boy-07-1.webp": mage_boy_07_1_default,
	"./art/heroes/mage-boy-07-2-small.webp": mage_boy_07_2_small_default,
	"./art/heroes/mage-boy-07-2.webp": mage_boy_07_2_default,
	"./art/heroes/mage-boy-08-1-small.webp": mage_boy_08_1_small_default,
	"./art/heroes/mage-boy-08-1.webp": mage_boy_08_1_default,
	"./art/heroes/mage-boy-08-2-small.webp": mage_boy_08_2_small_default,
	"./art/heroes/mage-boy-08-2.webp": mage_boy_08_2_default,
	"./art/heroes/mage-boy-09-1-small.webp": mage_boy_09_1_small_default,
	"./art/heroes/mage-boy-09-1.webp": mage_boy_09_1_default,
	"./art/heroes/mage-boy-09-2-small.webp": mage_boy_09_2_small_default,
	"./art/heroes/mage-boy-09-2.webp": mage_boy_09_2_default,
	"./art/heroes/mage-boy-10-1-small.webp": mage_boy_10_1_small_default,
	"./art/heroes/mage-boy-10-1.webp": mage_boy_10_1_default,
	"./art/heroes/mage-boy-10-2-small.webp": mage_boy_10_2_small_default,
	"./art/heroes/mage-boy-10-2.webp": mage_boy_10_2_default,
	"./art/heroes/mage-girl-01-1-small.webp": mage_girl_01_1_small_default,
	"./art/heroes/mage-girl-01-1.webp": mage_girl_01_1_default,
	"./art/heroes/mage-girl-01-2-small.webp": mage_girl_01_2_small_default,
	"./art/heroes/mage-girl-01-2.webp": mage_girl_01_2_default,
	"./art/heroes/mage-girl-02-1-small.webp": mage_girl_02_1_small_default,
	"./art/heroes/mage-girl-02-1.webp": mage_girl_02_1_default,
	"./art/heroes/mage-girl-02-2-small.webp": mage_girl_02_2_small_default,
	"./art/heroes/mage-girl-02-2.webp": mage_girl_02_2_default,
	"./art/heroes/mage-girl-03-1-small.webp": mage_girl_03_1_small_default,
	"./art/heroes/mage-girl-03-1.webp": mage_girl_03_1_default,
	"./art/heroes/mage-girl-03-2-small.webp": mage_girl_03_2_small_default,
	"./art/heroes/mage-girl-03-2.webp": mage_girl_03_2_default,
	"./art/heroes/mage-girl-04-1-small.webp": mage_girl_04_1_small_default,
	"./art/heroes/mage-girl-04-1.webp": mage_girl_04_1_default,
	"./art/heroes/mage-girl-04-2-small.webp": mage_girl_04_2_small_default,
	"./art/heroes/mage-girl-04-2.webp": mage_girl_04_2_default,
	"./art/heroes/mage-girl-05-1-small.webp": mage_girl_05_1_small_default,
	"./art/heroes/mage-girl-05-1.webp": mage_girl_05_1_default,
	"./art/heroes/mage-girl-05-2-small.webp": mage_girl_05_2_small_default,
	"./art/heroes/mage-girl-05-2.webp": mage_girl_05_2_default,
	"./art/heroes/mage-girl-06-1-small.webp": mage_girl_06_1_small_default,
	"./art/heroes/mage-girl-06-1.webp": mage_girl_06_1_default,
	"./art/heroes/mage-girl-06-2-small.webp": mage_girl_06_2_small_default,
	"./art/heroes/mage-girl-06-2.webp": mage_girl_06_2_default,
	"./art/heroes/mage-girl-07-1-small.webp": mage_girl_07_1_small_default,
	"./art/heroes/mage-girl-07-1.webp": mage_girl_07_1_default,
	"./art/heroes/mage-girl-07-2-small.webp": mage_girl_07_2_small_default,
	"./art/heroes/mage-girl-07-2.webp": mage_girl_07_2_default,
	"./art/heroes/mage-girl-08-1-small.webp": mage_girl_08_1_small_default,
	"./art/heroes/mage-girl-08-1.webp": mage_girl_08_1_default,
	"./art/heroes/mage-girl-08-2-small.webp": mage_girl_08_2_small_default,
	"./art/heroes/mage-girl-08-2.webp": mage_girl_08_2_default,
	"./art/heroes/mage-girl-09-1-small.webp": mage_girl_09_1_small_default,
	"./art/heroes/mage-girl-09-1.webp": mage_girl_09_1_default,
	"./art/heroes/mage-girl-09-2-small.webp": mage_girl_09_2_small_default,
	"./art/heroes/mage-girl-09-2.webp": mage_girl_09_2_default,
	"./art/heroes/mage-girl-10-1-small.webp": mage_girl_10_1_small_default,
	"./art/heroes/mage-girl-10-1.webp": mage_girl_10_1_default,
	"./art/heroes/mage-girl-10-2-small.webp": mage_girl_10_2_small_default,
	"./art/heroes/mage-girl-10-2.webp": mage_girl_10_2_default,
	"./art/heroes/trickster-boy-01-1-small.webp": trickster_boy_01_1_small_default,
	"./art/heroes/trickster-boy-01-1.webp": trickster_boy_01_1_default,
	"./art/heroes/trickster-boy-01-2-small.webp": trickster_boy_01_2_small_default,
	"./art/heroes/trickster-boy-01-2.webp": trickster_boy_01_2_default,
	"./art/heroes/trickster-boy-02-1-small.webp": trickster_boy_02_1_small_default,
	"./art/heroes/trickster-boy-02-1.webp": trickster_boy_02_1_default,
	"./art/heroes/trickster-boy-02-2-small.webp": trickster_boy_02_2_small_default,
	"./art/heroes/trickster-boy-02-2.webp": trickster_boy_02_2_default,
	"./art/heroes/trickster-boy-03-1-small.webp": trickster_boy_03_1_small_default,
	"./art/heroes/trickster-boy-03-1.webp": trickster_boy_03_1_default,
	"./art/heroes/trickster-boy-03-2-small.webp": trickster_boy_03_2_small_default,
	"./art/heroes/trickster-boy-03-2.webp": trickster_boy_03_2_default,
	"./art/heroes/trickster-boy-04-1-small.webp": trickster_boy_04_1_small_default,
	"./art/heroes/trickster-boy-04-1.webp": trickster_boy_04_1_default,
	"./art/heroes/trickster-boy-04-2-small.webp": trickster_boy_04_2_small_default,
	"./art/heroes/trickster-boy-04-2.webp": trickster_boy_04_2_default,
	"./art/heroes/trickster-boy-05-1-small.webp": trickster_boy_05_1_small_default,
	"./art/heroes/trickster-boy-05-1.webp": trickster_boy_05_1_default,
	"./art/heroes/trickster-boy-05-2-small.webp": trickster_boy_05_2_small_default,
	"./art/heroes/trickster-boy-05-2.webp": trickster_boy_05_2_default,
	"./art/heroes/trickster-boy-06-1-small.webp": trickster_boy_06_1_small_default,
	"./art/heroes/trickster-boy-06-1.webp": trickster_boy_06_1_default,
	"./art/heroes/trickster-boy-06-2-small.webp": trickster_boy_06_2_small_default,
	"./art/heroes/trickster-boy-06-2.webp": trickster_boy_06_2_default,
	"./art/heroes/trickster-boy-07-1-small.webp": trickster_boy_07_1_small_default,
	"./art/heroes/trickster-boy-07-1.webp": trickster_boy_07_1_default,
	"./art/heroes/trickster-boy-07-2-small.webp": trickster_boy_07_2_small_default,
	"./art/heroes/trickster-boy-07-2.webp": trickster_boy_07_2_default,
	"./art/heroes/trickster-boy-08-1-small.webp": trickster_boy_08_1_small_default,
	"./art/heroes/trickster-boy-08-1.webp": trickster_boy_08_1_default,
	"./art/heroes/trickster-boy-08-2-small.webp": trickster_boy_08_2_small_default,
	"./art/heroes/trickster-boy-08-2.webp": trickster_boy_08_2_default,
	"./art/heroes/trickster-boy-09-1-small.webp": trickster_boy_09_1_small_default,
	"./art/heroes/trickster-boy-09-1.webp": trickster_boy_09_1_default,
	"./art/heroes/trickster-boy-09-2-small.webp": trickster_boy_09_2_small_default,
	"./art/heroes/trickster-boy-09-2.webp": trickster_boy_09_2_default,
	"./art/heroes/trickster-boy-10-1-small.webp": trickster_boy_10_1_small_default,
	"./art/heroes/trickster-boy-10-1.webp": trickster_boy_10_1_default,
	"./art/heroes/trickster-boy-10-2-small.webp": trickster_boy_10_2_small_default,
	"./art/heroes/trickster-boy-10-2.webp": trickster_boy_10_2_default,
	"./art/heroes/trickster-girl-01-1-small.webp": trickster_girl_01_1_small_default,
	"./art/heroes/trickster-girl-01-1.webp": trickster_girl_01_1_default,
	"./art/heroes/trickster-girl-01-2-small.webp": trickster_girl_01_2_small_default,
	"./art/heroes/trickster-girl-01-2.webp": trickster_girl_01_2_default,
	"./art/heroes/trickster-girl-02-1-small.webp": trickster_girl_02_1_small_default,
	"./art/heroes/trickster-girl-02-1.webp": trickster_girl_02_1_default,
	"./art/heroes/trickster-girl-02-2-small.webp": trickster_girl_02_2_small_default,
	"./art/heroes/trickster-girl-02-2.webp": trickster_girl_02_2_default,
	"./art/heroes/trickster-girl-03-1-small.webp": trickster_girl_03_1_small_default,
	"./art/heroes/trickster-girl-03-1.webp": trickster_girl_03_1_default,
	"./art/heroes/trickster-girl-03-2-small.webp": trickster_girl_03_2_small_default,
	"./art/heroes/trickster-girl-03-2.webp": trickster_girl_03_2_default,
	"./art/heroes/trickster-girl-04-1-small.webp": trickster_girl_04_1_small_default,
	"./art/heroes/trickster-girl-04-1.webp": trickster_girl_04_1_default,
	"./art/heroes/trickster-girl-04-2-small.webp": trickster_girl_04_2_small_default,
	"./art/heroes/trickster-girl-04-2.webp": trickster_girl_04_2_default,
	"./art/heroes/trickster-girl-05-1-small.webp": trickster_girl_05_1_small_default,
	"./art/heroes/trickster-girl-05-1.webp": trickster_girl_05_1_default,
	"./art/heroes/trickster-girl-05-2-small.webp": trickster_girl_05_2_small_default,
	"./art/heroes/trickster-girl-05-2.webp": trickster_girl_05_2_default,
	"./art/heroes/trickster-girl-06-1-small.webp": trickster_girl_06_1_small_default,
	"./art/heroes/trickster-girl-06-1.webp": trickster_girl_06_1_default,
	"./art/heroes/trickster-girl-06-2-small.webp": trickster_girl_06_2_small_default,
	"./art/heroes/trickster-girl-06-2.webp": trickster_girl_06_2_default,
	"./art/heroes/trickster-girl-07-1-small.webp": trickster_girl_07_1_small_default,
	"./art/heroes/trickster-girl-07-1.webp": trickster_girl_07_1_default,
	"./art/heroes/trickster-girl-07-2-small.webp": trickster_girl_07_2_small_default,
	"./art/heroes/trickster-girl-07-2.webp": trickster_girl_07_2_default,
	"./art/heroes/trickster-girl-08-1-small.webp": trickster_girl_08_1_small_default,
	"./art/heroes/trickster-girl-08-1.webp": trickster_girl_08_1_default,
	"./art/heroes/trickster-girl-08-2-small.webp": trickster_girl_08_2_small_default,
	"./art/heroes/trickster-girl-08-2.webp": trickster_girl_08_2_default,
	"./art/heroes/trickster-girl-09-1-small.webp": trickster_girl_09_1_small_default,
	"./art/heroes/trickster-girl-09-1.webp": trickster_girl_09_1_default,
	"./art/heroes/trickster-girl-09-2-small.webp": trickster_girl_09_2_small_default,
	"./art/heroes/trickster-girl-09-2.webp": trickster_girl_09_2_default,
	"./art/heroes/trickster-girl-10-1-small.webp": trickster_girl_10_1_small_default,
	"./art/heroes/trickster-girl-10-1.webp": trickster_girl_10_1_default,
	"./art/heroes/trickster-girl-10-2-small.webp": trickster_girl_10_2_small_default,
	"./art/heroes/trickster-girl-10-2.webp": trickster_girl_10_2_default,
	"./art/masters/captain-brisk.webp": captain_brisk_default,
	"./art/masters/dame-wren.webp": dame_wren_default,
	"./art/masters/high-master-orrin.webp": high_master_orrin_default,
	"./art/masters/lady-thistle.webp": lady_thistle_default,
	"./art/masters/madame-quill.webp": madame_quill_default,
	"./art/masters/master-basalt.webp": master_basalt_default,
	"./art/masters/master-pip.webp": master_pip_default,
	"./art/masters/old-marrow.webp": old_marrow_default,
	"./art/masters/sage-ember.webp": sage_ember_default,
	"./art/masters/sir-tumble.webp": sir_tumble_default,
	"./art/masters/warden-stonefist.webp": warden_stonefist_default,
	"./art/monsters/angry-squirrel.webp": angry_squirrel_default,
	"./art/monsters/ash-drake.webp": ash_drake_default,
	"./art/monsters/ash-wolf.webp": ash_wolf_default,
	"./art/monsters/axe-ogre.webp": axe_ogre_default,
	"./art/monsters/bandit-captain.webp": bandit_captain_default,
	"./art/monsters/bandit-trainee.webp": bandit_trainee_default,
	"./art/monsters/basalt-wyvern.webp": basalt_wyvern_default,
	"./art/monsters/blackscale-guard.webp": blackscale_guard_default,
	"./art/monsters/blizzard-owl.webp": blizzard_owl_default,
	"./art/monsters/bog-frog.webp": bog_frog_default,
	"./art/monsters/bog-troll.webp": bog_troll_default,
	"./art/monsters/bone-colossus.webp": bone_colossus_default,
	"./art/monsters/boulder-beetle.webp": boulder_beetle_default,
	"./art/monsters/bramble-rat.webp": bramble_rat_default,
	"./art/monsters/bramble-witch.webp": bramble_witch_default,
	"./art/monsters/bridge-troll.webp": bridge_troll_default,
	"./art/monsters/burr-beast.webp": burr_beast_default,
	"./art/monsters/cave-bat.webp": cave_bat_default,
	"./art/monsters/cave-spider-queen.webp": cave_spider_queen_default,
	"./art/monsters/cave-troll.webp": cave_troll_default,
	"./art/monsters/cheeky-magpie.webp": cheeky_magpie_default,
	"./art/monsters/cinder-colossus.webp": cinder_colossus_default,
	"./art/monsters/cranky-troll-pup.webp": cranky_troll_pup_default,
	"./art/monsters/crow-chief.webp": crow_chief_default,
	"./art/monsters/crypt-keeper.webp": crypt_keeper_default,
	"./art/monsters/cursed-minotaur.webp": cursed_minotaur_default,
	"./art/monsters/death-wasp-queen.webp": death_wasp_queen_default,
	"./art/monsters/dire-boar.webp": dire_boar_default,
	"./art/monsters/doom-spider.webp": doom_spider_default,
	"./art/monsters/dragon-cultist.webp": dragon_cultist_default,
	"./art/monsters/dragon-guard.webp": dragon_guard_default,
	"./art/monsters/dread-knight.webp": dread_knight_default,
	"./art/monsters/dusk-banshee.webp": dusk_banshee_default,
	"./art/monsters/elder-drake.webp": elder_drake_default,
	"./art/monsters/ember-drake.webp": ember_drake_default,
	"./art/monsters/fire-giant.webp": fire_giant_default,
	"./art/monsters/flame-imp.webp": flame_imp_default,
	"./art/monsters/forest-troll.webp": forest_troll_default,
	"./art/monsters/forge-demon.webp": forge_demon_default,
	"./art/monsters/frost-giant.webp": frost_giant_default,
	"./art/monsters/frozen-knight.webp": frozen_knight_default,
	"./art/monsters/fungus-fiend.webp": fungus_fiend_default,
	"./art/monsters/fuzzy-caterpillar.webp": fuzzy_caterpillar_default,
	"./art/monsters/gargoyle.webp": gargoyle_default,
	"./art/monsters/ghoul-gardener.webp": ghoul_gardener_default,
	"./art/monsters/giant-beetle.webp": giant_beetle_default,
	"./art/monsters/giant-scorpion.webp": giant_scorpion_default,
	"./art/monsters/giant-toad.webp": giant_toad_default,
	"./art/monsters/gloomy-badger.webp": gloomy_badger_default,
	"./art/monsters/goblin-archer.webp": goblin_archer_default,
	"./art/monsters/grave-lord.webp": grave_lord_default,
	"./art/monsters/grey-wolf.webp": grey_wolf_default,
	"./art/monsters/grumpy-goose.webp": grumpy_goose_default,
	"./art/monsters/haunted-armour.webp": haunted_armour_default,
	"./art/monsters/hedge-witch.webp": hedge_witch_default,
	"./art/monsters/hungry-hedgehog.webp": hungry_hedgehog_default,
	"./art/monsters/hydra-pup.webp": hydra_pup_default,
	"./art/monsters/ice-wraith.webp": ice_wraith_default,
	"./art/monsters/iron-beetle.webp": iron_beetle_default,
	"./art/monsters/knight-of-rust.webp": knight_of_rust_default,
	"./art/monsters/lair-warden.webp": lair_warden_default,
	"./art/monsters/lantern-ghost.webp": lantern_ghost_default,
	"./art/monsters/lava-serpent.webp": lava_serpent_default,
	"./art/monsters/lava-toad.webp": lava_toad_default,
	"./art/monsters/lightning-wyvern.webp": lightning_wyvern_default,
	"./art/monsters/magma-golem.webp": magma_golem_default,
	"./art/monsters/mirror-imp.webp": mirror_imp_default,
	"./art/monsters/mossy-imp.webp": mossy_imp_default,
	"./art/monsters/mountain-troll.webp": mountain_troll_default,
	"./art/monsters/mud-giant.webp": mud_giant_default,
	"./art/monsters/mud-slug.webp": mud_slug_default,
	"./art/monsters/mudcrab.webp": mudcrab_default,
	"./art/monsters/mummy-lord.webp": mummy_lord_default,
	"./art/monsters/night-stalker.webp": night_stalker_default,
	"./art/monsters/obsidian-giant.webp": obsidian_giant_default,
	"./art/monsters/obsidian-imp.webp": obsidian_imp_default,
	"./art/monsters/ogre-chief.webp": ogre_chief_default,
	"./art/monsters/ogre-cook.webp": ogre_cook_default,
	"./art/monsters/pebble-golem.webp": pebble_golem_default,
	"./art/monsters/pinecone-pixie.webp": pinecone_pixie_default,
	"./art/monsters/pit-fiend.webp": pit_fiend_default,
	"./art/monsters/plague-beast.webp": plague_beast_default,
	"./art/monsters/puddle-imp.webp": puddle_imp_default,
	"./art/monsters/rabid-rabbit.webp": rabid_rabbit_default,
	"./art/monsters/rock-gnasher.webp": rock_gnasher_default,
	"./art/monsters/rotting-stump.webp": rotting_stump_default,
	"./art/monsters/rude-crow.webp": rude_crow_default,
	"./art/monsters/scorch-knight.webp": scorch_knight_default,
	"./art/monsters/shadow-cat.webp": shadow_cat_default,
	"./art/monsters/shadow-titan.webp": shadow_titan_default,
	"./art/monsters/shrieking-owl.webp": shrieking_owl_default,
	"./art/monsters/skeleton-dancer.webp": skeleton_dancer_default,
	"./art/monsters/smoke-dragonet.webp": smoke_dragonet_default,
	"./art/monsters/sneaky-kobold.webp": sneaky_kobold_default,
	"./art/monsters/sneezing-bear.webp": sneezing_bear_default,
	"./art/monsters/snow-yeti.webp": snow_yeti_default,
	"./art/monsters/sock-wraith.webp": sock_wraith_default,
	"./art/monsters/soggy-scarecrow.webp": soggy_scarecrow_default,
	"./art/monsters/stick-spider.webp": stick_spider_default,
	"./art/monsters/stinky-skunk.webp": stinky_skunk_default,
	"./art/monsters/stone-harpy.webp": stone_harpy_default,
	"./art/monsters/storm-hawk.webp": storm_hawk_default,
	"./art/monsters/sunless-knight.webp": sunless_knight_default,
	"./art/monsters/swamp-hag.webp": swamp_hag_default,
	"./art/monsters/swamp-serpent.webp": swamp_serpent_default,
	"./art/monsters/tax-goblin.webp": tax_goblin_default,
	"./art/monsters/thistle-sprite.webp": thistle_sprite_default,
	"./art/monsters/thorn-dragonling.webp": thorn_dragonling_default,
	"./art/monsters/thorn-hog.webp": thorn_hog_default,
	"./art/monsters/thunder-ogre.webp": thunder_ogre_default,
	"./art/monsters/tomb-spider.webp": tomb_spider_default,
	"./art/monsters/troll-brute.webp": troll_brute_default,
	"./art/monsters/tunnel-mole.webp": tunnel_mole_default,
	"./art/monsters/venom-wyrm.webp": venom_wyrm_default,
	"./art/monsters/wasp-swarm.webp": wasp_swarm_default,
	"./art/monsters/whiny-wisp.webp": whiny_wisp_default,
	"./art/monsters/wild-gryphon.webp": wild_gryphon_default,
	"./art/monsters/wolf-pup.webp": wolf_pup_default,
	"./art/monsters/wolf-rider.webp": wolf_rider_default,
	"./art/monsters/wyrm-queen.webp": wyrm_queen_default,
	"./art/people/banker.webp": banker_default,
	"./art/people/bard.webp": bard_default,
	"./art/people/blacksmith.webp": blacksmith_default,
	"./art/people/healer.webp": healer_default$1,
	"./art/people/innkeeper.webp": innkeeper_default,
	"./art/scenes/arena-800.webp": arena_800_default,
	"./art/scenes/arena.webp": arena_default,
	"./art/scenes/bank-800.webp": bank_800_default,
	"./art/scenes/bank.webp": bank_default,
	"./art/scenes/forest-1-800.webp": forest_1_800_default,
	"./art/scenes/forest-1.webp": forest_1_default,
	"./art/scenes/forest-2-800.webp": forest_2_800_default,
	"./art/scenes/forest-2.webp": forest_2_default,
	"./art/scenes/forest-3-800.webp": forest_3_800_default,
	"./art/scenes/forest-3.webp": forest_3_default,
	"./art/scenes/hall-800.webp": hall_800_default,
	"./art/scenes/hall-banners-800.webp": hall_banners_800_default,
	"./art/scenes/hall-banners.webp": hall_banners_default,
	"./art/scenes/hall.webp": hall_default,
	"./art/scenes/healer-800.webp": healer_800_default,
	"./art/scenes/healer.webp": healer_default,
	"./art/scenes/inn-800.webp": inn_800_default,
	"./art/scenes/inn.webp": inn_default,
	"./art/scenes/lair-800.webp": lair_800_default,
	"./art/scenes/lair-asleep-800.webp": lair_asleep_800_default,
	"./art/scenes/lair-asleep.webp": lair_asleep_default,
	"./art/scenes/lair.webp": lair_default,
	"./art/scenes/map-800.webp": map_800_default,
	"./art/scenes/map.webp": map_default,
	"./art/scenes/news-800.webp": news_800_default,
	"./art/scenes/news.webp": news_default,
	"./art/scenes/shop-800.webp": shop_800_default,
	"./art/scenes/shop.webp": shop_default,
	"./art/scenes/training-800.webp": training_800_default,
	"./art/scenes/training.webp": training_default,
	"./art/scenes/village-800.webp": village_800_default,
	"./art/scenes/village-dawn-800.webp": village_dawn_800_default,
	"./art/scenes/village-dawn.webp": village_dawn_default,
	"./art/scenes/village.webp": village_default,
	"./art/scenes/warriors-800.webp": warriors_800_default,
	"./art/scenes/warriors.webp": warriors_default,
	"./art/story/lord-lair-1-800.webp": lord_lair_1_800_default,
	"./art/story/lord-lair-1.webp": lord_lair_1_default,
	"./art/story/lord-lair-2-800.webp": lord_lair_2_800_default,
	"./art/story/lord-lair-2.webp": lord_lair_2_default,
	"./art/story/lord-master-basalt-1-800.webp": lord_master_basalt_1_800_default,
	"./art/story/lord-master-basalt-1.webp": lord_master_basalt_1_default,
	"./art/story/lord-master-brisk-1-800.webp": lord_master_brisk_1_800_default,
	"./art/story/lord-master-brisk-1.webp": lord_master_brisk_1_default,
	"./art/story/lord-master-ember-1-800.webp": lord_master_ember_1_800_default,
	"./art/story/lord-master-ember-1.webp": lord_master_ember_1_default,
	"./art/story/lord-master-marrow-1-800.webp": lord_master_marrow_1_800_default,
	"./art/story/lord-master-marrow-1.webp": lord_master_marrow_1_default,
	"./art/story/lord-master-orrin-1-800.webp": lord_master_orrin_1_800_default,
	"./art/story/lord-master-orrin-1.webp": lord_master_orrin_1_default,
	"./art/story/lord-master-pip-1-800.webp": lord_master_pip_1_800_default,
	"./art/story/lord-master-pip-1.webp": lord_master_pip_1_default,
	"./art/story/lord-master-quill-1-800.webp": lord_master_quill_1_800_default,
	"./art/story/lord-master-quill-1.webp": lord_master_quill_1_default,
	"./art/story/lord-master-stonefist-1-800.webp": lord_master_stonefist_1_800_default,
	"./art/story/lord-master-stonefist-1.webp": lord_master_stonefist_1_default,
	"./art/story/lord-master-thistle-1-800.webp": lord_master_thistle_1_800_default,
	"./art/story/lord-master-thistle-1.webp": lord_master_thistle_1_default,
	"./art/story/lord-master-tumble-1-800.webp": lord_master_tumble_1_800_default,
	"./art/story/lord-master-tumble-1.webp": lord_master_tumble_1_default,
	"./art/story/lord-master-wren-1-800.webp": lord_master_wren_1_800_default,
	"./art/story/lord-master-wren-1.webp": lord_master_wren_1_default,
	"./art/story/lord-opening-1-800.webp": lord_opening_1_800_default,
	"./art/story/lord-opening-1.webp": lord_opening_1_default,
	"./art/story/lord-opening-2-800.webp": lord_opening_2_800_default,
	"./art/story/lord-opening-2.webp": lord_opening_2_default,
	"./art/story/lord-opening-3-800.webp": lord_opening_3_800_default,
	"./art/story/lord-opening-3.webp": lord_opening_3_default,
	"./art/story/lord-opening-4-800.webp": lord_opening_4_800_default,
	"./art/story/lord-opening-4.webp": lord_opening_4_default,
	"./art/story/lord-opening-5-800.webp": lord_opening_5_800_default,
	"./art/story/lord-opening-5.webp": lord_opening_5_default,
	"./art/story/lord-opening-6-800.webp": lord_opening_6_800_default,
	"./art/story/lord-opening-6.webp": lord_opening_6_default,
	"./art/story/lord-victory-1-800.webp": lord_victory_1_800_default,
	"./art/story/lord-victory-1.webp": lord_victory_1_default,
	"./art/story/lord-victory-2-800.webp": lord_victory_2_800_default,
	"./art/story/lord-victory-2.webp": lord_victory_2_default,
	"./art/story/lord-victory-3-800.webp": lord_victory_3_800_default,
	"./art/story/lord-victory-3.webp": lord_victory_3_default,
	"./art/story/lord-victory-4-800.webp": lord_victory_4_800_default,
	"./art/story/lord-victory-4.webp": lord_victory_4_default,
	"./art/story/lord-victory-5-800.webp": lord_victory_5_800_default,
	"./art/story/lord-victory-5.webp": lord_victory_5_default,
	"./art/timeline/stage-dragon.webp": stage_dragon_default,
	"./art/timeline/stage-forest.webp": stage_forest_default,
	"./art/timeline/stage-masters.webp": stage_masters_default,
	"./art/timeline/stage-new-season.webp": stage_new_season_default,
	"./art/weapons/battle-axe.webp": battle_axe_default,
	"./art/weapons/dragonbone-sword.webp": dragonbone_sword_default,
	"./art/weapons/hand-axe.webp": hand_axe_default,
	"./art/weapons/iron-mace.webp": iron_mace_default,
	"./art/weapons/long-sword.webp": long_sword_default,
	"./art/weapons/rusty-dagger.webp": rusty_dagger_default,
	"./art/weapons/short-sword.webp": short_sword_default,
	"./art/weapons/silver-blade.webp": silver_blade_default,
	"./art/weapons/steel-claymore.webp": steel_claymore_default,
	"./art/weapons/sunforged-blade.webp": sunforged_blade_default,
	"./art/weapons/war-hammer.webp": war_hammer_default,
	"./art/weapons/wooden-stick.webp": wooden_stick_default
});
/** "Cave Spider Queen" → "cave-spider-queen". The same rule names the files the script writes. */
var slug$1 = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
var file = (group, name) => FILES$1[`./art/${group}/${name}.webp`];
/** A place picture: the full-size one and a smaller copy for phones (either may be missing). */
function sceneArt(id) {
	const wide = file("scenes", id);
	return {
		wide,
		small: file("scenes", `${id}-800`) ?? wide
	};
}
/** Which forest picture a monster of this level fights in: bright, dusk, then ash near the dragon. */
var forestScene = (level) => level <= 4 ? "forest-1" : level <= 8 ? "forest-2" : "forest-3";
var monsterArt = (name) => file("monsters", slug$1(name));
/** Shop gear, by its name in WEAPONS or ARMOURS (data.ts). */
var weaponArt = (name) => file("weapons", slug$1(name));
var armourArt = (name) => file("armour", slug$1(name));
var masterArt = (name) => file("masters", slug$1(name));
var dragonArt = () => file("dragon", "scorchtail");
/** The round pictures on the season road (scripts/lord-timeline-art.py). */
var stageArt = (stage) => file("timeline", stage === "new" ? "stage-new-season" : `stage-${stage}`);
/** A look the pupil can pick (LOOKS in data.ts): a whole painted hero, and a small copy for the picker. */
var lookArt = (look) => file("heroes", look);
/** How each class looks before a look is picked: on the class choice, and for heroes made before there were looks. */
var CLASS_LOOKS = {
	knight: "knight-girl-03-1",
	mage: "mage-boy-01-1",
	trickster: "trickster-girl-07-1"
};
/** The golden Rung Knight hero (Century Club): one whole painted hero, any class. */
var rungKnightArt = () => file("heroes", "century-rung-knight");
var heroArt = (heroClass) => lookArt(CLASS_LOOKS[heroClass]);
var lookThumb = (look) => file("heroes", `${look}-small`) ?? lookArt(look);
/** The people who work in the village, by the place they work. */
var PEOPLE = {
	inn: {
		id: "innkeeper",
		name: "Bryn the innkeeper"
	},
	shop: {
		id: "blacksmith",
		name: "Greta the blacksmith"
	},
	healer: {
		id: "healer",
		name: "Old Fern the healer"
	},
	bank: {
		id: "banker",
		name: "Mr Penny the banker"
	},
	bard: {
		id: "bard",
		name: "The bard"
	}
};
var personArt = (who) => file("people", PEOPLE[who].id);
//#endregion
//#region src/games/lord/rungKnight.ts
/**
* The Rung Knight look (Century Club reward): the hero is drawn in golden armour. Looks only, the armour's strength is
* the same. Whether it is worn is kept on this browser only, and only counts while the look is open to the pupil.
*/
var RUNG_KNIGHT = "dragon-rung-knight";
var KEY = "dragon-maths-rung-knight";
var listeners = /* @__PURE__ */ new Set();
function rungKnightWorn() {
	try {
		return window.localStorage.getItem(KEY) === "on";
	} catch {
		return false;
	}
}
function setRungKnightWorn(on) {
	try {
		window.localStorage.setItem(KEY, on ? "on" : "off");
	} catch {}
	listeners.forEach((l) => l());
}
/** Is the golden look open to this pupil? (null or 0 days = locked.) */
function useRungKnightOpen() {
	const days = useCenturyDays();
	return hasUnlock(RUNG_KNIGHT, days ?? 0);
}
/** True when the pupil's own hero should be drawn golden: picked, and still open. */
function useRungKnight() {
	const open = useRungKnightOpen();
	const [worn, setWorn] = (0, import_react.useState)(rungKnightWorn);
	(0, import_react.useEffect)(() => {
		const l = () => setWorn(rungKnightWorn());
		listeners.add(l);
		return () => void listeners.delete(l);
	}, []);
	return open && worn;
}
//#endregion
//#region src/games/lord/Sprite.tsx
var import_jsx_runtime = require_jsx_runtime();
/** The old 16 ANSI colours, used to colour the one-colour pictures. */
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
var LEVEL_COLOURS = [
	ANSI.green,
	ANSI.cyan,
	ANSI.yellow,
	ANSI.orange,
	ANSI.magenta,
	ANSI.red,
	ANSI.blue,
	ANSI.white
];
var colourForLevel = (level) => LEVEL_COLOURS[(level - 1) % LEVEL_COLOURS.length];
/** One 16 × 16 picture from the sheet, drawn `scale` times bigger with hard edges and a colour. */
function Sprite({ tile, scale = 4, colour = ANSI.green, label, className = "" }) {
	const size = 16 * scale;
	const style = {
		width: size,
		height: size,
		backgroundColor: colour,
		WebkitMaskImage: `url(${tiles_default})`,
		maskImage: `url(${tiles_default})`,
		WebkitMaskSize: `${49 * size}px ${22 * size}px`,
		maskSize: `${49 * size}px ${22 * size}px`,
		WebkitMaskPosition: `${-tile[0] * size}px ${-tile[1] * size}px`,
		maskPosition: `${-tile[0] * size}px ${-tile[1] * size}px`
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `lord-sprite ${className}`,
		style,
		role: label ? "img" : void 0,
		"aria-label": label,
		"aria-hidden": label ? void 0 : true
	});
}
var monsterTile = (m) => m.id.startsWith("dragon-") ? DRAGON_TILE : m.id.startsWith("master-") ? MASTER_TILES[Number(m.id.slice(7)) - 2] ?? HERO_TILE : MONSTER_TILES[m.name] ?? DEFAULT_MONSTER_TILE;
/** The painted picture for a monster, master or the dragon, if it has arrived (art.ts). */
function paintedMonster(m) {
	if (m.id.startsWith("dragon-")) return dragonArt();
	if (m.id.startsWith("master-")) return masterArt(m.name);
	return monsterArt(m.name);
}
/**
* A painted picture `scale × 16` pixels tall (the same box the old tile used, so layouts keep their size).
* `label` empty = decorative.
*/
function Painted({ src, scale, label, kind }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `lord-art lord-art--${kind}`,
		src,
		alt: label ?? "",
		"aria-hidden": label ? void 0 : true,
		style: { height: 16 * scale },
		decoding: "async",
		draggable: false
	});
}
/** `decorative` when the name is written right beside it, so a screen reader does not say it twice. */
function MonsterSprite({ monster, scale = 6, decorative = false }) {
	const dragon = monster.id.startsWith("dragon-");
	const label = decorative ? void 0 : monster.name;
	const painted = paintedMonster(monster);
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Painted, {
		src: painted,
		scale,
		label,
		kind: dragon ? "dragon" : monster.id.startsWith("master-") ? "master" : "monster"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
		tile: monsterTile(monster),
		scale,
		colour: dragon ? ANSI.red : colourForLevel(monster.level),
		label,
		className: "lord-sprite--figure"
	});
}
/** `own` = the pupil's own hero, which can wear the golden Rung Knight look (rungKnight.ts); other players never do. */
function HeroSprite({ heroClass, look, scale = 6, label = "Your hero", own = false }) {
	const golden = useRungKnight() && own;
	const painted = golden && rungKnightArt() || look && lookArt(look) || heroClass && heroArt(heroClass);
	const tint = golden && !rungKnightArt() ? " lord-art--rung" : "";
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Painted, {
		src: painted,
		scale: scale * 1.8,
		label,
		kind: `hero${tint}`
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
		tile: heroClass ? CLASS_TILES[heroClass] : HERO_TILE,
		scale,
		colour: golden ? ANSI.orange : ANSI.white,
		label,
		className: "lord-sprite--figure"
	});
}
/**
* Shop gear: the painting if it has arrived, else the old tile. Always decorative, because the name is written beside it.
* A painting is drawn a third bigger than the tile: its detail is lost at the tile's size.
*/
function WeaponSprite({ index, scale = 3 }) {
	const painted = WEAPONS[index] && weaponArt(WEAPONS[index].name);
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Painted, {
		src: painted,
		scale: scale * 1.35,
		kind: "gear"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
		tile: WEAPON_TILES[index],
		scale,
		colour: ANSI.cyan,
		className: "lord-sprite--weapon"
	});
}
function ArmourSprite({ index, scale = 3 }) {
	const painted = ARMOURS[index] && armourArt(ARMOURS[index].name);
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Painted, {
		src: painted,
		scale: scale * 1.35,
		kind: "gear"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
		tile: ARMOUR_TILES[index],
		scale,
		colour: ANSI.yellow,
		className: "lord-sprite--armour"
	});
}
var Icon = ({ name, scale = 2, colour = ANSI.yellow }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite, {
	tile: ICON_TILES[name],
	scale,
	colour,
	className: `lord-sprite--${name}`
});
//#endregion
//#region src/games/lord/text.ts
var SKILL_HELP = {
	"power-strike": "Hit twice as hard",
	zap: "A magic bolt that always hurts",
	mend: "Heal a quarter of your health",
	dodge: "The next hit misses and you hit back",
	pinch: "Hit and lift a bit of gold"
};
/** What happened in a round, in words. Short, a little cheeky, and never gory. */
function narrate(log, monster, dragon = false) {
	const them = dragon ? "The dragon" : `The ${monster}`;
	const lines = [];
	for (const e of log) switch (e.type) {
		case "hero-hit":
			lines.push(e.crit ? `A mighty blow! You hit ${dragon ? "it" : `the ${monster}`} for ${e.damage}.` : `You hit ${dragon ? "it" : `the ${monster}`} for ${e.damage}.`);
			break;
		case "monster-hit":
			lines.push(e.damage === 0 ? `${them} swings, but your armour holds. No damage!` : `${them} hits you for ${e.damage}.`);
			break;
		case "monster-missed":
			lines.push(`You slip aside. ${them} misses!`);
			break;
		case "ran":
			lines.push(e.success ? "You run away as fast as your legs will go." : "You try to run, but there is no way past!");
			break;
		case "skill":
			if (e.skill === "mend") lines.push(`You mend ${e.amount} health.`);
			else if (e.skill === "pinch") lines.push(`You lift ${e.amount} gold from its pocket.`);
			else if (e.skill === "dodge") lines.push("You dodge and strike back!");
			break;
		case "end": if (e.outcome === "won") lines.push(dragon ? "The dragon is beaten!" : `You beat the ${monster}!`);
		else if (e.outcome === "lost") lines.push("You fall... and everything goes dark.");
	}
	return lines;
}
var BARD_SONGS = [
	"A goblin lost his hat, his hat, his hat; / He asked a troll to find it, and the troll said \"I sat on that.\"",
	"Oh the dragon has a cold, a cold, a cold; / It sneezed and burned the village hall, and now the hall is old.",
	"There once was a knight named Sue / Who fought with a pie and a shoe; / The ogre ran off / With a hiccup and cough, / And said \"I was only passing through!\"",
	"Seven sheep went into the wood, / Only six came back; / The seventh found a treasure chest / And is now a rich sheep. Baa.",
	"Heroes come and heroes go, / But the soup here is always slow.",
	"Count your gold and count it twice; / A banker's smile is worth the price."
];
var dayHash = (day) => [...day].reduce((s, c) => s + c.charCodeAt(0), 0);
/** "a goblin", "an ogre". */
var withArticle = (name) => (/^[aeiou]/i.test(name) ? "an " : "a ") + name;
/** What happened in an arena duel, in words. 'a' is you, 'b' is the other hero. */
function narrateDuel(log, them) {
	return log.map((e) => {
		if (e.type === "miss") return e.who === "a" ? `${them} slips aside. Your strike misses!` : `You slip aside. ${them}’s strike misses!`;
		const who = e.who === "a" ? "You" : them;
		const target = e.who === "a" ? them : "you";
		const verb = e.who === "a" ? "hit" : "hits";
		if (e.move === "power-strike") return `A mighty blow! ${who} ${verb} ${target} for ${e.damage}.`;
		if (e.move === "zap") return `${who} ${e.who === "a" ? "zap" : "zaps"} ${target} for ${e.damage}.`;
		if (e.move === "dodge") return `${who} ${e.who === "a" ? "dodge and strike" : "dodges and strikes"} ${target} for ${e.damage}.`;
		return `${who} ${verb} ${target} for ${e.damage}.`;
	});
}
/** "Today", "Yesterday" or the date, for the Daily News. */
function dayLabel(day, today) {
	const diff = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${day}T00:00:00Z`)) / 864e5);
	if (diff === 0) return "Today";
	if (diff === 1) return "Yesterday";
	return (/* @__PURE__ */ new Date(`${day}T00:00:00Z`)).toLocaleDateString("en-NZ", {
		weekday: "long",
		day: "numeric",
		month: "long",
		timeZone: "UTC"
	});
}
//#endregion
//#region src/games/lord/Fight.tsx
function Bar({ value, max, label, side }) {
	const share = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `lord-hp lord-hp--${side}${share <= .25 ? " is-low" : ""}`,
		role: "meter",
		"aria-label": label,
		"aria-valuemin": 0,
		"aria-valuemax": max,
		"aria-valuenow": value,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lord-hp__fill",
			style: { width: `${share * 100}%` }
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "lord-hp__text",
			children: [
				value,
				" / ",
				max
			]
		})]
	});
}
/**
* The big painted stage every fight screen stands on (James, 17 Nov 2026: the art as big as it can be, nothing on it
* that a pupil doesn't need right now). The painting fills it; whatever is passed in sits on top.
*/
function BigStage({ scene, className = "", children, label }) {
	const art = sceneArt(scene);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `lord-big lord-big--${scene} ${className}`,
		"aria-label": label,
		children: [
			art.wide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", {
				className: "lord-big__pic",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
					media: "(max-width: 900px)",
					srcSet: art.small
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: art.wide,
					alt: "",
					draggable: false
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-big__shade",
				"aria-hidden": "true"
			}),
			children
		]
	});
}
var fightScene = (fight, forest) => fight.kind === "dragon" ? "lair" : fight.kind === "master" ? "training" : forest(fight.monster.level);
/** What a round looks like on the stage: numbers that pop over whoever was hit, in the order it happened. */
function floatsFor(log, start) {
	const out = [];
	let t = 0;
	for (const e of log) {
		const id = start + out.length;
		if (e.type === "hero-hit") {
			out.push({
				id,
				side: "foe",
				text: e.crit ? `${e.damage}!` : `${e.damage}`,
				tone: e.crit ? "crit" : "hit",
				delay: t
			});
			t += 450;
		} else if (e.type === "monster-hit") {
			out.push({
				id,
				side: "me",
				text: e.damage === 0 ? "Blocked!" : `${e.damage}`,
				tone: e.damage === 0 ? "miss" : "hit",
				delay: t
			});
			t += 450;
		} else if (e.type === "monster-missed") {
			out.push({
				id,
				side: "me",
				text: "Missed!",
				tone: "miss",
				delay: t
			});
			t += 450;
		} else if (e.type === "skill" && e.skill === "mend") {
			out.push({
				id,
				side: "me",
				text: `+${e.amount}`,
				tone: "heal",
				delay: t
			});
			t += 300;
		} else if (e.type === "skill" && e.skill === "pinch" && e.amount > 0) {
			out.push({
				id,
				side: "foe",
				text: `+${e.amount} gold`,
				tone: "gold",
				delay: t
			});
			t += 300;
		} else if (e.type === "ran" && !e.success) {
			out.push({
				id,
				side: "me",
				text: "No way out!",
				tone: "miss",
				delay: t
			});
			t += 300;
		}
	}
	return out;
}
/** A round's swings, for the lunge: who struck first. */
var firstMover = (log) => {
	const e = log.find((x) => x.type === "hero-hit" || x.type === "monster-hit" || x.type === "monster-missed");
	return !e ? null : e.type === "hero-hit" ? "me" : "foe";
};
var COINS = Array.from({ length: 16 }, (_, i) => {
	const a = i / 16 * Math.PI * 2;
	return {
		i,
		x: `${Math.round(Math.cos(a) * 34)}vw`,
		y: `${Math.round(Math.sin(a) * 26 - 12)}vh`
	};
});
/**
* One fight, on one big painting: the hero on the left, the monster on the right, a health bar over each, the moves in
* a row along the bottom. Hits pop up as numbers instead of a written log (a screen reader still hears every line).
* The parent keeps the state so it can send the actions to the server; when the fight ends the result bursts over the
* painting and the player presses Continue.
*/
function FightScreen({ fight, onChange, onContinue, heroName = "You", look, scene, dragonStage }) {
	const dragon = fight.kind === "dragon";
	const [said, setSaid] = (0, import_react.useState)(fight.monster.intro);
	const skills = skillsFor(fight.heroClass);
	const busy = (0, import_react.useRef)(false);
	const [floats, setFloats] = (0, import_react.useState)([]);
	const [hit, setHit] = (0, import_react.useState)({
		me: 0,
		foe: 0,
		lunge: null,
		n: 0
	});
	const nextId = (0, import_react.useRef)(0);
	function act(action) {
		if (fight.over || busy.current) return;
		busy.current = true;
		const next = stepFight(fight, action);
		const fresh = floatsFor(next.log, nextId.current);
		nextId.current += fresh.length + 1;
		setFloats((old) => [...old.slice(-8), ...fresh]);
		setHit((h) => ({
			me: next.heroHp < fight.heroHp ? h.me + 1 : h.me,
			foe: next.monsterHp < fight.monsterHp ? h.foe + 1 : h.foe,
			lunge: firstMover(next.log),
			n: h.n + 1
		}));
		setSaid(narrate(next.log, fight.monster.name, dragon).join(" "));
		onChange(next, action);
		busy.current = false;
	}
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			const k = e.key.toLowerCase();
			if (fight.over) {
				if (k === "c" && shortcutsOn()) onContinue();
				else if (k === "enter" && !(e.target instanceof HTMLButtonElement)) onContinue();
				return;
			}
			if (!shortcutsOn()) return;
			if (k === "a") act({ type: "attack" });
			else if (k === "r" && canRun(fight)) act({ type: "run" });
			else if (k >= "1" && k <= "9") {
				const skill = skills[Number(k) - 1];
				if (skill && fight.skillLeft > 0) act({
					type: "skill",
					skill
				});
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	});
	const canUse = (skill) => fight.skillLeft > 0 && !(skill === "pinch" && fight.goldPinched > 0) && !(skill === "mend" && fight.heroHp >= fight.heroMaxHp);
	const gold = fight.outcome === "won" ? fight.monster.gold + fight.goldPinched : 0;
	const exp = fight.outcome === "won" ? fight.monster.exp : 0;
	const ending = fight.over ? endWords(fight, dragonStage) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
		scene,
		label: `Fight: ${fight.monster.name}`,
		className: `lord-fight${fight.over ? ` is-over is-${fight.outcome}` : ""}${dragon ? " is-dragon" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__hud",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lord-big__side lord-big__side--me",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "lord-big__name",
							children: heroName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							value: fight.heroHp,
							max: fight.heroMaxHp,
							label: "Your health",
							side: "me"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lord-big__chips",
							children: [fight.shield > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "lord-chip",
								children: ["Shield ", fight.shield]
							}), fight.round === 0 && fight.firstHitBonus > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "lord-chip lord-chip--hot",
								children: ["Weak spot! First hit ×", fight.firstHitBonus]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lord-big__side lord-big__side--foe",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "lord-big__name",
						children: fight.monster.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						value: fight.monsterHp,
						max: fight.monster.hp,
						label: `${fight.monster.name}’s health`,
						side: "foe"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__floor",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `lord-big__fig lord-big__fig--me${fight.outcome === "lost" ? " is-down" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `lord-big__body${hit.me ? " lord-hit" : ""}${hit.lunge === "me" ? " lord-lunge-r" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
							own: true,
							heroClass: fight.heroClass,
							look,
							scale: 8,
							label: ""
						})
					}, `me${hit.me}-${hit.lunge === "me" ? hit.n : 0}`), floats.filter((f) => f.side === "me").map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FloatNum, { f }, f.id))]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `lord-big__fig lord-big__fig--foe${fight.outcome === "won" ? " is-down" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `lord-big__body${hit.foe ? " lord-hit" : ""}${hit.lunge === "foe" ? " lord-lunge-l" : ""}${dragon ? " lord-breathe" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterSprite, {
							monster: fight.monster,
							scale: dragon ? 12 : 10,
							decorative: true
						})
					}, `foe${hit.foe}-${hit.lunge === "foe" ? hit.n : 0}`), floats.filter((f) => f.side === "foe").map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FloatNum, { f }, f.id))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-sr",
				"aria-live": "polite",
				children: said
			}),
			ending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-end",
				"aria-hidden": false,
				children: [
					fight.outcome === "won" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lord-end__rays",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-end__title",
						children: ending.title
					}),
					ending.line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-end__line",
						children: ending.line
					}),
					(gold > 0 || exp > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "lord-end__pops",
						children: [gold > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "lord-pop lord-pop--gold",
							style: { "--d": "0.45s" },
							children: [
								"+",
								gold,
								" gold"
							]
						}), exp > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "lord-pop lord-pop--exp",
							style: { "--d": "0.85s" },
							children: [
								"+",
								exp,
								" XP"
							]
						})]
					}),
					gold > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lord-end__coins",
						"aria-hidden": "true",
						children: COINS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
							"--i": c.i,
							"--x": c.x,
							"--y": c.y
						} }, c.i))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-big__bar",
				role: "group",
				"aria-label": fight.over ? "Next" : "Your move",
				children: !fight.over ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "lord-btn lord-btn--hot lord-btn--big",
						onClick: () => act({ type: "attack" }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "A" }), " Attack"]
					}),
					skills.map((skill, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "lord-btn lord-btn--glass",
						disabled: !canUse(skill),
						onClick: () => act({
							type: "skill",
							skill
						}),
						title: SKILL_HELP[skill],
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: i + 1 }),
							" ",
							SKILL_NAMES[skill],
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["×", fight.skillLeft] })
						]
					}, skill)),
					canRun(fight) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "lord-btn lord-btn--glass",
						onClick: () => act({ type: "run" }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "R" }), " Run"]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "lord-btn lord-btn--hot lord-btn--big lord-end__go",
					autoFocus: true,
					onClick: onContinue,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "↵" }), " Continue"]
				})
			})
		]
	});
}
function FloatNum({ f }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `lord-float lord-float--${f.tone}`,
		style: { animationDelay: `${f.delay}ms` },
		"aria-hidden": "true",
		children: f.text
	});
}
function endWords(fight, dragonStage) {
	if (fight.outcome === "won") {
		if (fight.kind === "dragon") return dragonStage === 3 ? { title: "Dragon beaten!" } : {
			title: "You did it!",
			line: `Fight ${dragonStage ?? 1} of 3 won. Catch your breath…`
		};
		if (fight.kind === "master") return {
			title: "Victory!",
			line: `You beat ${fight.monster.name}!`
		};
		return { title: "Victory!" };
	}
	if (fight.outcome === "fled") return { title: "You got away!" };
	if (fight.kind === "forest") return {
		title: "Flattened!",
		line: "You wake at the healer. Your bank and experience are safe."
	};
	return {
		title: "Not this time",
		line: "Nothing is lost. Try again tomorrow!"
	};
}
//#endregion
//#region src/games/lord/Purse.tsx
/** The hero the screens are showing, so any painting can carry the purse without passing it down every screen. */
var HudContext = (0, import_react.createContext)(null);
/**
* The hero at a glance, as small chips on a painting (James, 17 Nov 2026: no stats rows above the art). Level,
* health, gold carried, experience and forest fights left: what a pupil checks before deciding where to go.
*/
function Purse() {
	const hud = (0, import_react.useContext)(HudContext);
	if (!hud) return null;
	const { hero, unlimited } = hud;
	const need = expNeeded(hero.level);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
		className: "lord-purse",
		"aria-label": "Your hero at a glance",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				title: "Level",
				children: [
					"Lv ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: hero.level }),
					hero.dragonKills > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "lord-purse__stars",
						children: [" ", "★".repeat(Math.min(hero.dragonKills, 5))]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				title: "Health",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "❤"
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: hero.hp }),
					"/",
					hero.maxHp,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "lord-sr",
						children: " health"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				title: "Gold you are carrying",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🪙"
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: hero.gold }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "lord-sr",
						children: " gold"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				title: "Experience",
				children: [
					"XP ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: hero.exp }),
					Number.isFinite(need) ? `/${need}` : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				title: "Forest fights left today",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🌲"
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: unlimited && hero.forestLeft <= 0 ? UNLIMITED_LABEL : hero.forestLeft }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "lord-sr",
						children: " forest fights left"
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/lord/Stage.tsx
/**
* The picture window at the top of a screen: the place's painting (or a colour wash in its colours until the
* painting arrives), with figures standing in it (a monster, a hero, a person who works there). The painting is a
* CSS background, so it is decoration only and loads when the screen opens; the figures keep their own names.
*/
function Stage({ scene, children, size = "normal", className = "" }) {
	const art = sceneArt(scene);
	const style = art.wide ? {
		"--stage-wide": `url("${art.wide}")`,
		"--stage-small": `url("${art.small}")`
	} : {};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `lord-stage lord-stage--${scene} lord-stage--${size}${art.wide ? " has-art" : ""} ${className}`,
		style,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-stage__mist",
				"aria-hidden": "true"
			}),
			size === "short" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-stage__purse",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Purse, {})
			}),
			children
		]
	});
}
/** A painted portrait of someone who works in the village, standing in the stage. Nothing until the picture arrives. */
function Portrait({ who }) {
	const src = personArt(who);
	if (!src) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "lord-portrait",
		src,
		alt: PEOPLE[who].name,
		decoding: "async",
		draggable: false
	});
}
//#endregion
//#region src/games/lord/Places.tsx
/**
* One place in the village, on its big painting like the fights, the arena and the bank (James, 18 Nov 2026: every
* screen as big and immersive as it can be). The painting fills the screen; the person who works there stands in it;
* the name and the purse sit along the top; what you can read sits on a parchment card on the painting; and the
* buttons sit in a row along the bottom. `figure` stands someone else on the painting (a master, your hero), on the
* side the person would stand. `more` is the end of a long title, left off on phones.
*/
function Place({ title, more, children, back, tile, scene = "village", person, note, bar, figure, className = "", cardClass = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
		scene,
		label: title + (more ?? ""),
		className: `lord-bigplace${person || figure ? " has-figure" : ""} ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "lord-big__heading",
					children: [
						tile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
							name: tile,
							scale: 2
						}),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [title, more && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "lord-sign__long",
							children: more
						})] })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Purse, {})]
			}),
			person && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, { who: person }),
			figure && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-bigplace__figure",
				children: figure
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-bigplace__middle",
				children: [children && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `lord-panel lord-bigplace__card ${cardClass}`,
					children
				}), note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lord-big__note",
					role: "status",
					children: note
				}, note)]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__bar",
				children: [bar, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass lord-btn--big",
					autoFocus: !bar,
					onClick: back,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }), " Back to the village"]
				})]
			})
		]
	});
}
function Shop({ hero, act, ask, say, note, back, busy }) {
	const [slot, setSlot] = (0, import_react.useState)("weapon");
	const table = slot === "weapon" ? WEAPONS : ARMOURS;
	const Sprite_ = slot === "weapon" ? WeaponSprite : ArmourSprite;
	const stat = slot === "weapon" ? "strength" : "defence";
	async function buy(index) {
		const check = buyGear(hero, slot, index);
		if (!check.ok) return say(check.reason);
		const asked = await ask("shop", {
			title: "The shopkeeper’s question",
			note: `Answer right for 10% off the ${table[index].name}.`,
			closeLabel: "No thanks, pay full price"
		});
		const reply = await act({
			action: "shop-buy",
			slot,
			index,
			proof: asked?.proof ?? null
		});
		if (!reply) return;
		const r = reply.result;
		say(`You bought the ${r.item} for ${r.paid} gold${r.refund ? ` (and sold your old one for ${r.refund})` : ""}${r.saved > 0 ? `. You saved ${r.saved} gold!` : "."}`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Place, {
		title: "The Blacksmith",
		more: " and Armourer",
		tile: "sword",
		scene: "shop",
		person: "shop",
		note,
		back,
		cardClass: "lord-bigplace__card--list",
		bar: ["weapon", "armour"].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"aria-pressed": slot === s,
			autoFocus: s === "weapon",
			className: `lord-btn lord-btn--big ${slot === s ? "lord-btn--hot" : "lord-btn--glass"}`,
			onClick: () => setSlot(s),
			children: s === "weapon" ? "⚔️ Weapons" : "🛡️ Armour"
		}, s)),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "lord-lead",
			children: [
				"Your old gear sells back for half price. The best gear needs enough base ",
				stat,
				": you get that by beating your masters.",
				kindnessDiscount(hero) > 0 && ` Your kindness gives ${Math.round(kindnessDiscount(hero) * 100)}% off.`
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "lord-shop",
			children: table.map((item, i) => {
				if (i === 0) return null;
				const owned = hero[slot] === i;
				const worse = hero[slot] > i;
				const locked = (slot === "weapon" ? hero.strength : hero.defence) < item.need;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: owned ? "is-owned" : locked ? "is-locked" : "",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprite_, { index: i }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "lord-shop__name",
							children: item.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"+",
							item.power,
							" ",
							slot === "weapon" ? "strength" : "defence"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								name: "gold",
								scale: 1
							}),
							" ",
							shopPrice(hero, item.cost)
						] }),
						owned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "You have this" }) : worse ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "lord-soft",
							children: "Worse than yours"
						}) : locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "lord-soft",
							children: [
								"Needs ",
								item.need,
								" ",
								stat
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lord-btn",
							disabled: busy,
							onClick: () => void buy(i),
							children: "Buy"
						})
					]
				}, item.name);
			})
		}, slot)]
	});
}
function Healer({ hero, act, ask, say, note, back, busy }) {
	const missing = hero.maxHp - hero.hp;
	const price = healPrice(hero.level);
	const [healed, setHealed] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!healed) return;
		const t = window.setTimeout(() => setHealed(null), 1600);
		return () => window.clearTimeout(t);
	}, [healed]);
	async function pay(hp) {
		const amount = Math.min(hp, missing);
		if (amount <= 0) return say("You are already in perfect health.");
		if (healCost(hero, 1) > hero.gold) return say("You cannot afford even one point of healing.");
		const reply = await act({
			action: "heal",
			hp: amount,
			proof: (await ask("healer", {
				title: "The healer’s bill",
				note: `${amount} health at ${price} gold each. Answer right for 10% off.`,
				closeLabel: "No thanks, pay full price"
			}))?.proof ?? null
		});
		if (!reply) return;
		const r = reply.result;
		say(`The healer mends ${r.healed} health for ${r.paid} gold${r.discount ? ` (10% off!)` : ""}.`);
		if (r.healed > 0) setHealed({
			key: Date.now(),
			hp: r.healed
		});
	}
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || busy || missing <= 0) return;
			const target = e.target;
			if (target?.closest("input,select,textarea") || document.querySelector(".question")) return;
			const k = e.key.toLowerCase();
			if (k === "enter" && !target?.closest("button") || k === "h" && shortcutsOn()) {
				e.preventDefault();
				pay(missing);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Place, {
		title: "The Healer’s Hut",
		tile: "heart",
		scene: "healer",
		person: "healer",
		note,
		back,
		className: `lord-healer${healed ? " is-healing" : ""}`,
		bar: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "lord-btn lord-btn--hot lord-btn--big",
			autoFocus: true,
			disabled: missing <= 0 || busy,
			onClick: () => void pay(missing),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "H" }),
				" Heal everything ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: missing > 0 ? `${healCost(hero, missing)} gold` : "you are well" })
			]
		}), missing > 10 && [10, 25].filter((n) => n < missing).map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "lord-btn lord-btn--glass lord-btn--big",
			disabled: missing <= 0 || busy,
			onClick: () => void pay(n),
			children: [
				"Heal ",
				Math.min(n, missing) || n,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [healCost(hero, Math.min(n, Math.max(missing, 1))), " gold"] })
			]
		}, n))] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-healer__health",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
					value: hero.hp,
					max: hero.maxHp,
					label: "Your health",
					side: "me"
				}), healed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "lord-float lord-float--heal",
					children: ["+", healed.hp]
				}, healed.key)]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "lord-lead",
				children: [missing > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					"Every point costs ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: price }),
					" gold."
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "You are in perfect health!" }), " All your health comes back free tomorrow."]
			}),
			hero.gold < healCost(hero, missing) && missing > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-soft",
				children: "You do not have enough for everything. The healer will heal as much as you can pay for."
			}),
			healed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "lord-healer__sparkles",
				"aria-hidden": "true",
				children: Array.from({ length: 14 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { "--i": i } }, i))
			}, `s${healed.key}`)
		]
	});
}
/** How many coins fly across when gold moves, and how long the flight lasts (ms). */
var FLIGHT_COINS = 12;
/**
* The bank, on its big painting like the arena and the news (James, 18 Nov 2026: every screen as big and immersive as
* it can be). Mr Penny stands at his counter; what you carry and what is in the vault sit on the painting as two big
* glowing piles, and when gold moves the coins fly from one to the other. The buttons sit in a row along the bottom.
*/
function Bank({ hero, state, act, say, note, back, busy }) {
	const due = interestDue(hero.bank);
	const showInterest = hero.level >= 4;
	const canAskInterest = showInterest && hero.bank >= 20 && !state.interestDone;
	const [question, setQuestion] = (0, import_react.useState)(null);
	const outcome = (0, import_react.useRef)(null);
	const [flight, setFlight] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!flight) return;
		const t = window.setTimeout(() => setFlight(null), 1800);
		return () => window.clearTimeout(t);
	}, [flight]);
	async function move(op, amount) {
		const reply = await act({
			action: "bank",
			op,
			amount
		});
		if (!reply) return;
		const moved = reply.result.moved;
		say(op === "deposit" ? `You put ${moved} gold in the vault. It is safe there!` : `You take ${moved} gold out of the vault.`);
		if (moved > 0) setFlight({
			key: Date.now(),
			to: op === "deposit" ? "vault" : "pocket"
		});
	}
	async function interest() {
		if (!canAskInterest) return;
		const shown = ((await act({
			action: "bank",
			op: "interest-ask"
		}))?.result)?.question;
		if (shown) setQuestion({
			id: Date.now(),
			shown
		});
	}
	function answered() {
		setQuestion(null);
		const r = outcome.current;
		outcome.current = null;
		if (!r) return;
		if (r.right) {
			say(`The banker adds ${r.interest} gold of interest. You now have ${r.bank + r.interest} gold saved. Well done!`);
			setFlight({
				key: Date.now(),
				to: "vault"
			});
		} else say(`Not quite, so the banker adds nothing today. Try again tomorrow!`);
	}
	const interestHelp = state.interestDone ? "done for today" : hero.bank < 20 ? `save 20 gold first` : `answer a question for +${due} gold`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
		scene: "bank",
		label: "The Bank",
		className: `lord-bank${flight ? ` is-to-${flight.to}` : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "lord-big__heading",
					children: "The Bank"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Purse, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, { who: "bank" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-bank__middle",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-bank__lead",
						children: "Gold in the vault is safe. Lose a fight and you only lose the gold you carry."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-bank__piles",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "lord-bank__pile lord-bank__pile--pocket",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "lord-bank__label",
									children: "You carry"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "lord-bank__num",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: "lord-bank__coin"
									}), hero.gold]
								})]
							}, `p${flight?.to === "pocket" ? flight.key : ""}`),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "lord-bank__lane",
								"aria-hidden": "true",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "lord-bank__arrow",
									children: flight?.to === "pocket" ? "◀" : "▶"
								}), flight && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "lord-bank__flight",
									children: Array.from({ length: FLIGHT_COINS }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { "--i": i } }, i))
								}, flight.key)]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "lord-bank__pile lord-bank__pile--vault",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "lord-bank__label",
									children: "In the vault"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "lord-bank__num",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: "lord-bank__coin"
									}), hero.bank]
								})]
							}, `v${flight?.to === "vault" ? flight.key : ""}`)
						]
					}),
					showInterest && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "lord-bank__interest",
						children: [
							"Once a day Mr Penny pays ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["1 gold for every ", 20] }),
							" you save (5%), if you answer his maths question."
						]
					}),
					note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-big__note",
						role: "status",
						children: note
					}, note)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__bar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "lord-btn lord-btn--hot lord-btn--big",
						autoFocus: true,
						disabled: hero.gold <= 0 || busy,
						onClick: () => void move("deposit", hero.gold),
						children: ["Deposit all", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "put it all in the vault" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "lord-btn lord-btn--glass lord-btn--big",
						disabled: hero.gold <= 1 || busy,
						onClick: () => void move("deposit", Math.floor(hero.gold / 2)),
						children: "Deposit half"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "lord-btn lord-btn--glass lord-btn--big",
						disabled: hero.bank <= 1 || busy,
						onClick: () => void move("withdraw", Math.floor(hero.bank / 2)),
						children: "Take out half"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "lord-btn lord-btn--glass lord-btn--big",
						disabled: hero.bank <= 0 || busy,
						onClick: () => void move("withdraw", hero.bank),
						children: "Take out all"
					}),
					showInterest && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `lord-btn lord-btn--big ${canAskInterest ? "lord-btn--gold" : "lord-btn--glass"}`,
						disabled: !canAskInterest || busy,
						onClick: interest,
						children: ["Ask for interest", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: interestHelp })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "lord-btn lord-btn--glass lord-btn--big",
						onClick: back,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }), " Back to the village"]
					})
				]
			}),
			question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: {
					...question.shown,
					id: question.id
				},
				title: "The banker’s question",
				note: `Get it right and the banker adds your interest: ${due} gold.`,
				spot: "bank",
				closeLabel: "Not today",
				onClose: () => setQuestion(null),
				onSubmit: async (given, ms) => {
					const bank = hero.bank;
					const r = (await act({
						action: "bank",
						op: "interest",
						answer: given,
						ms
					}))?.result;
					if (!r) return {
						correct: false,
						boxBefore: 0,
						boxAfter: 0,
						fact: ""
					};
					outcome.current = {
						...r,
						bank
					};
					const fact = question.shown.parts.join(" ").replace("?", String(r.answer));
					return {
						correct: r.right,
						boxBefore: 0,
						boxAfter: 0,
						fact,
						answer: r.answer,
						reward: r.right ? `+${r.interest} gold` : void 0
					};
				},
				onDone: answered
			}, question.id)
		]
	});
}
function Inn({ state, act, ask, say, note, back, busy, today }) {
	const song = BARD_SONGS[dayHash(today) % BARD_SONGS.length];
	const [typed, setTyped] = (0, import_react.useState)("");
	const [guessNote, setGuessNote] = (0, import_react.useState)("");
	const guess = state.guess;
	const tries = guess?.tries ?? [];
	const playing = !!guess && !guess.done;
	async function riddle() {
		const asked = await ask("riddle", {
			title: "The riddle of the day",
			note: "A right answer earns gold.",
			closeLabel: "Not today"
		});
		if (!asked) return;
		const reply = await act({
			action: "inn",
			game: "riddle",
			proof: asked.proof
		});
		if (!reply) return;
		const r = reply.result;
		say(r.right ? `Right! The innkeeper hands you ${r.gold} gold.` : `Not quite, but the innkeeper gives you ${r.gold} gold for trying.`);
	}
	async function start() {
		setGuessNote("");
		await act({
			action: "inn",
			game: "guess-start"
		});
	}
	async function makeGuess() {
		const n = Number(typed);
		if (!Number.isInteger(n) || n < 1 || n > 100) return setGuessNote("Pick a whole number from 1 to 100.");
		setTyped("");
		const reply = await act({
			action: "inn",
			game: "guess",
			n
		});
		if (!reply) return;
		const r = reply.result;
		if (r.hint === "win") setGuessNote(`Got it in ${r.tries}! You win ${r.prize} gold.`);
		else if (r.over) setGuessNote(`Out of guesses. It was ${r.secret}. Here is ${r.prize} gold for trying. Tip: guess the middle each time and you will always get it in 7.`);
		else setGuessNote(r.hint === "low" ? `${n} is too low.` : `${n} is too high.`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Place, {
		title: "The Inn",
		tile: "potion",
		scene: "inn",
		person: "inn",
		note,
		back,
		bar: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: `lord-btn lord-btn--big ${state.riddleDone ? "lord-btn--glass" : "lord-btn--hot"}`,
			autoFocus: true,
			disabled: state.riddleDone || busy,
			onClick: () => void riddle(),
			children: ["🧩 Riddle of the day ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: state.riddleDone ? "done today" : "a right answer earns gold" })]
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("blockquote", {
			className: "lord-song",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, { who: "bard" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The bard sings:" }),
				song.split(" / ").map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: l }, l))
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lord-card",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Number guess" }), guess?.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-soft",
				children: "You have played today. Come back tomorrow!"
			}), guessNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				"aria-live": "polite",
				children: guessNote
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"I am thinking of a number from 1 to 100. You get ",
					7,
					" guesses. (Try the middle first!)"
				] }),
				!guess && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn",
					disabled: busy,
					onClick: () => void start(),
					children: "Play"
				}),
				playing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (e) => {
						e.preventDefault();
						makeGuess();
					},
					className: "lord-guess",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"Guess ",
						tries.length + 1,
						" of ",
						7,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							inputMode: "numeric",
							min: 1,
							max: 100,
							value: typed,
							onChange: (e) => setTyped(e.target.value)
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "lord-btn",
						disabled: busy,
						children: "Guess"
					})]
				}),
				guessNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					"aria-live": "polite",
					children: guessNote
				}),
				tries.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "lord-soft",
					children: ["Your guesses: ", tries.map((t) => `${t.n} (${t.hint === "win" ? "got it" : t.hint === "low" ? "too low" : "too high"})`).join(", ")]
				})
			] })]
		})]
	});
}
function Training({ hero, back, onChallenge, onDragon }) {
	const master = masterFor(hero.level);
	const check = canChallengeMaster(hero);
	const need = expNeeded(hero.level);
	const prev = hero.level > 1 ? EXP_TO_CHALLENGE[hero.level - 2] : 0;
	const share = Number.isFinite(need) ? Math.max(0, Math.min(1, (hero.exp - prev) / (need - prev))) : 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Place, {
		title: "The Training Grounds",
		tile: "shield",
		scene: "training",
		back,
		className: "lord-training",
		figure: master && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lord-big__body lord-enter",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterSprite, {
				monster: {
					id: `master-${master.level}`,
					name: master.name,
					level: master.level
				},
				scale: 10
			})
		}),
		bar: master ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "lord-btn lord-btn--hot lord-btn--big",
			autoFocus: true,
			disabled: !check.ok,
			onClick: onChallenge,
			children: [
				"⚔️ Challenge ",
				master.name,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "3 questions first" })
			]
		}) : canFaceDragon(hero) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "lord-btn lord-btn--hot lord-btn--big",
			autoFocus: true,
			onClick: onDragon,
			children: "🐉 Face the Red Dragon"
		}) : void 0,
		children: master ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: ["Your master: ", master.name] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: master.intro }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "lord-soft",
				children: [
					"Beat them to reach level ",
					master.level,
					". You get stronger, and you are healed. Lose, and you only lose the try for today."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-bar",
				role: "meter",
				"aria-label": "Experience towards your master",
				"aria-valuemin": 0,
				"aria-valuemax": 100,
				"aria-valuenow": Math.round(share * 100),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lord-bar__fill",
					style: {
						width: `${share * 100}%`,
						background: "var(--lord-cyan)"
					}
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "lord-bar__text",
					children: [
						"Experience: ",
						hero.exp,
						" / ",
						need
					]
				})]
			}),
			!check.ok && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-soft",
				children: check.reason
			})
		] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "lord-lead",
			children: ["You have beaten every master. ", canFaceDragon(hero) ? "The Red Dragon waits in the mountains." : "Earn a little more experience to face the dragon."]
		})
	});
}
/** The Century Club golden armour look: free, looks only, kept on this browser. */
function RungKnightToggle() {
	const open = useRungKnightOpen();
	const [on, setOn] = (0, import_react.useState)(rungKnightWorn);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "lord-soft",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "checkbox",
				checked: open && on,
				disabled: !open,
				onChange: (e) => {
					setOn(e.target.checked);
					setRungKnightWorn(e.target.checked);
				}
			}),
			" ",
			"Wear the golden Rung Knight armour (looks only, same strength)"
		] }), !open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: "dragon-rung-knight" })] })]
	});
}
function HeroPage({ hero, stats, back, onLook }) {
	const need = expNeeded(hero.level);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Place, {
		title: "Your hero",
		scene: "warriors",
		back,
		className: "lord-heropage",
		figure: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lord-big__body lord-enter",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
				own: true,
				heroClass: hero.heroClass,
				look: hero.look,
				scale: 8
			})
		}),
		bar: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "lord-btn lord-btn--hot lord-btn--big",
			autoFocus: true,
			onClick: onLook,
			children: hero.look ? "Change my look" : "Choose my look"
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-hero",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "lord-stats",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Class" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: CLASSES[hero.heroClass].name })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Level" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
							hero.level,
							" / ",
							12
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Experience" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [hero.exp, Number.isFinite(need) ? ` (next master at ${need})` : ""] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Health" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
							hero.hp,
							" / ",
							hero.maxHp
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Attack" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
							heroAttack(hero),
							" (",
							hero.strength,
							" + ",
							WEAPONS[hero.weapon].power,
							")"
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Defence" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
							heroDefence(hero),
							" (",
							hero.defence,
							" + ",
							ARMOURS[hero.armour].power,
							")"
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Weapon" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeaponSprite, {
								index: hero.weapon,
								scale: 2
							}),
							" ",
							WEAPONS[hero.weapon].name
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Armour" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArmourSprite, {
								index: hero.armour,
								scale: 2
							}),
							" ",
							ARMOURS[hero.armour].name
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Gold" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
							hero.gold,
							" carried, ",
							hero.bank,
							" banked"
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Gems" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: hero.gems })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Kindness" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: hero.kindness })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Dragon stars" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: hero.dragonKills > 0 ? "★".repeat(Math.min(hero.dragonKills, 10)) : "none yet" })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Forest wins" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: hero.forestWins })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Masters beaten" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: hero.masterWins })] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-soft",
				children: CLASSES[hero.heroClass].blurb
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RungKnightToggle, {}),
			stats && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "All your seasons" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "lord-soft",
				children: [
					stats.forestWins,
					" forest fights won, ",
					stats.masterWins,
					" masters beaten, ",
					stats.arenaWins,
					" arena fights won, ",
					stats.riddles,
					" riddles and puzzles solved, ",
					stats.dragons,
					" ",
					stats.dragons === 1 ? "dragon" : "dragons",
					" beaten. Highest level: ",
					stats.bestLevel,
					"."
				]
			})] })
		]
	});
}
/** "knight-girl-05-2" → "Knight girl 5, painting 2", for screen readers. */
var lookName = (look) => {
	const [cls, kid, n, v] = look.split("-");
	return `${CLASSES[cls].name} ${kid} ${Number(n)}, painting ${v}`;
};
/** Every painted hero of one class, to pick the one you look like. The one you have now is marked. */
function LookPick({ heroClass, current, onPick, busy }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "lord-looks",
		role: "group",
		"aria-label": `${CLASSES[heroClass].name} looks`,
		children: LOOKS[heroClass].map((look) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "lord-look",
			"aria-pressed": look === current,
			"aria-label": lookName(look),
			disabled: busy,
			onClick: () => onPick(look),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: lookThumb(look),
				alt: "",
				loading: "lazy",
				decoding: "async",
				draggable: false
			})
		}, look))
	});
}
/** Changing your look, any time: from Your hero, or the village's nudge for heroes made before there were looks. */
function LookPage({ hero, act, back, busy }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Place, {
		title: "Choose your look",
		scene: "village",
		back,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "lord-lead",
			children: [
				"Pick the ",
				CLASSES[hero.heroClass].name.toLowerCase(),
				" you want to be. You can change it whenever you like. It changes how you look, nothing else."
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookPick, {
			heroClass: hero.heroClass,
			current: hero.look,
			busy,
			onPick: async (look) => await act({
				action: "look",
				look
			}) && back()
		})]
	});
}
function ClassPick({ onPick }) {
	const [chosen, setChosen] = (0, import_react.useState)(null);
	if (chosen) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
		scene: "village",
		label: "Choose your look",
		className: "lord-bigplace lord-classpick",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-big__top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "lord-big__heading",
					children: "Choose your look"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-bigplace__middle",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lord-panel lord-bigplace__card lord-bigplace__card--wide",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "lord-lead",
						children: [
							"Which ",
							CLASSES[chosen].name.toLowerCase(),
							" are you? You can change your look later, on Your hero."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookPick, {
						heroClass: chosen,
						onPick: (look) => onPick(chosen, look)
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-big__bar",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass lord-btn--big",
					onClick: () => setChosen(null),
					children: "Pick a different class"
				})
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
		scene: "village",
		label: "Choose your class",
		className: "lord-bigplace lord-classpick",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lord-big__title",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Welcome, hero!" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The Red Dragon has stolen the village’s treasure, its food and its light. Someone has to get them back. Pick the kind of hero you want to be. You can change next season." })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lord-bigplace__middle",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-classes",
				children: Object.keys(CLASSES).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "lord-class",
					onClick: () => setChosen(c),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
							heroClass: c,
							scale: 8
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: CLASSES[c].name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: CLASSES[c].blurb })
					]
				}, c))
			})
		})]
	});
}
//#endregion
//#region src/games/lord/stories.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/story/lord-lair-1-800.webp": lord_lair_1_800_default,
	"./art/story/lord-lair-1.webp": lord_lair_1_default,
	"./art/story/lord-lair-2-800.webp": lord_lair_2_800_default,
	"./art/story/lord-lair-2.webp": lord_lair_2_default,
	"./art/story/lord-master-basalt-1-800.webp": lord_master_basalt_1_800_default,
	"./art/story/lord-master-basalt-1.webp": lord_master_basalt_1_default,
	"./art/story/lord-master-brisk-1-800.webp": lord_master_brisk_1_800_default,
	"./art/story/lord-master-brisk-1.webp": lord_master_brisk_1_default,
	"./art/story/lord-master-ember-1-800.webp": lord_master_ember_1_800_default,
	"./art/story/lord-master-ember-1.webp": lord_master_ember_1_default,
	"./art/story/lord-master-marrow-1-800.webp": lord_master_marrow_1_800_default,
	"./art/story/lord-master-marrow-1.webp": lord_master_marrow_1_default,
	"./art/story/lord-master-orrin-1-800.webp": lord_master_orrin_1_800_default,
	"./art/story/lord-master-orrin-1.webp": lord_master_orrin_1_default,
	"./art/story/lord-master-pip-1-800.webp": lord_master_pip_1_800_default,
	"./art/story/lord-master-pip-1.webp": lord_master_pip_1_default,
	"./art/story/lord-master-quill-1-800.webp": lord_master_quill_1_800_default,
	"./art/story/lord-master-quill-1.webp": lord_master_quill_1_default,
	"./art/story/lord-master-stonefist-1-800.webp": lord_master_stonefist_1_800_default,
	"./art/story/lord-master-stonefist-1.webp": lord_master_stonefist_1_default,
	"./art/story/lord-master-thistle-1-800.webp": lord_master_thistle_1_800_default,
	"./art/story/lord-master-thistle-1.webp": lord_master_thistle_1_default,
	"./art/story/lord-master-tumble-1-800.webp": lord_master_tumble_1_800_default,
	"./art/story/lord-master-tumble-1.webp": lord_master_tumble_1_default,
	"./art/story/lord-master-wren-1-800.webp": lord_master_wren_1_800_default,
	"./art/story/lord-master-wren-1.webp": lord_master_wren_1_default,
	"./art/story/lord-opening-1-800.webp": lord_opening_1_800_default,
	"./art/story/lord-opening-1.webp": lord_opening_1_default,
	"./art/story/lord-opening-2-800.webp": lord_opening_2_800_default,
	"./art/story/lord-opening-2.webp": lord_opening_2_default,
	"./art/story/lord-opening-3-800.webp": lord_opening_3_800_default,
	"./art/story/lord-opening-3.webp": lord_opening_3_default,
	"./art/story/lord-opening-4-800.webp": lord_opening_4_800_default,
	"./art/story/lord-opening-4.webp": lord_opening_4_default,
	"./art/story/lord-opening-5-800.webp": lord_opening_5_800_default,
	"./art/story/lord-opening-5.webp": lord_opening_5_default,
	"./art/story/lord-opening-6-800.webp": lord_opening_6_800_default,
	"./art/story/lord-opening-6.webp": lord_opening_6_default,
	"./art/story/lord-victory-1-800.webp": lord_victory_1_800_default,
	"./art/story/lord-victory-1.webp": lord_victory_1_default,
	"./art/story/lord-victory-2-800.webp": lord_victory_2_800_default,
	"./art/story/lord-victory-2.webp": lord_victory_2_default,
	"./art/story/lord-victory-3-800.webp": lord_victory_3_800_default,
	"./art/story/lord-victory-3.webp": lord_victory_3_default,
	"./art/story/lord-victory-4-800.webp": lord_victory_4_800_default,
	"./art/story/lord-victory-4.webp": lord_victory_4_default,
	"./art/story/lord-victory-5-800.webp": lord_victory_5_800_default,
	"./art/story/lord-victory-5.webp": lord_victory_5_default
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
var OPENING = story("lord-opening", "The Night the Lights Went Out", [
	{
		title: "The village of lanterns",
		emoji: "🏮",
		sky: ["#1a1430", "#8a5a2a"],
		text: "Hollowbrook was a happy village. Every night, a hundred lanterns glowed along its streets, and the bakery smelled of warm bread."
	},
	{
		title: "Wings in the dark",
		emoji: "🐉",
		sky: ["#0e0a18", "#6a1a1a"],
		text: "Then one night, the Red Dragon came. It swooped over the rooftops and carried off the treasure, the food, and every last lantern."
	},
	{
		title: "The village in the dark",
		emoji: "🌑",
		sky: ["#08080e", "#1e2030"],
		text: "Morning came, but the village stayed sad and dim. The market was empty. Nobody sang at the inn any more."
	},
	{
		title: "The old training hall",
		emoji: "🗝️",
		sky: ["#1a1410", "#5a4a30"],
		text: "Old Fern, the oldest person in Hollowbrook, found a rusty key. It opened the training hall, where the great masters once taught heroes."
	},
	{
		title: "A young hero",
		emoji: "🗡️",
		sky: ["#1a2030", "#5a6a4a"],
		text: "Someone stepped forward with a wooden sword and a brave heart. \"I will learn,\" they said. \"I will get our light back.\" That someone is you."
	},
	{
		title: "The road to the lair",
		emoji: "🌲",
		sky: ["#0e1a14", "#3a5a3a"],
		text: "Fight in the forest. Train with the masters. Grow strong. At the end of the road, the Red Dragon is waiting. Hollowbrook is counting on you!"
	}
]);
/** One page for meeting each master (levels 2 to 12): the master's one-line intro, turned into a scene. Keyed by name. */
var MASTER_PAGES = {
	"Master Pip": {
		title: "Master Pip",
		emoji: "🪵",
		sky: ["#1a1410", "#5a4a30"],
		text: "In the training hall stands Master Pip, with a bushy moustache, a very serious frown and a stick as tall as a tree. \"Lesson one,\" says Pip. \"Never laugh at the stick.\""
	},
	"Dame Wren": {
		title: "Dame Wren",
		emoji: "🗡️",
		sky: ["#1a1010", "#6a3a1a"],
		text: "Dame Wren sits by the fire, sharpening her sword. \"You're late,\" she says, \"and your boots are muddy. Let's see if your sword arm is better than your manners.\""
	},
	"Sir Tumble": {
		title: "Sir Tumble",
		emoji: "🪣",
		sky: ["#2a3a4a", "#7a8a5a"],
		text: "Sir Tumble trips over his own feet on the way to meet you. Then he trips over a bucket. But when he lifts his sword, he never, ever loses."
	},
	"Old Marrow": {
		title: "Old Marrow",
		emoji: "🍵",
		sky: ["#1a2a1a", "#5a6a3a"],
		text: "Old Marrow is older than the oldest tree in the forest. Nobody knows how old. He sips his tea, picks up his staff and smiles. \"Ready when you are.\""
	},
	"Madame Quill": {
		title: "Madame Quill",
		emoji: "📜",
		sky: ["#20182a", "#6a4a6a"],
		text: "Madame Quill unrolls a list of rules so long it reaches the floor. Rule one: bow. Rule two: no sulking. Rule three hundred: fight fair. \"Shall we begin?\""
	},
	"Master Basalt": {
		title: "Master Basalt",
		emoji: "🪨",
		sky: ["#1a1a1a", "#5a5048"],
		text: "The ground shakes as Master Basalt walks in. His hands are as big as boulders, and his voice rumbles like gravel. \"Go on, then,\" he says. \"Hit me. If you can.\""
	},
	"Lady Thistle": {
		title: "Lady Thistle",
		emoji: "🌸",
		sky: ["#2a1a30", "#7a5a8a"],
		text: "Lady Thistle waits in a garden of purple thistles. She smiles sweetly and offers you a cup of tea. Then she draws her sword. It is very, very sharp."
	},
	"Captain Brisk": {
		title: "Captain Brisk",
		emoji: "⏱️",
		sky: ["#1a2030", "#8a7a5a"],
		text: "Captain Brisk checks his pocket watch. \"Exactly on time. Good.\" He has never once been late, and never once been beaten. Today, you could change that."
	},
	"Sage Ember": {
		title: "Sage Ember",
		emoji: "🔥",
		sky: ["#1a0e10", "#8a4a1a"],
		text: "Sage Ember carries a little flame in his tall hat. He warms his hands on it while he talks. \"Fire is a good friend,\" he says, \"and a bad enemy.\""
	},
	"Warden Stonefist": {
		title: "Warden Stonefist",
		emoji: "🚧",
		sky: ["#14161a", "#4a4a50"],
		text: "At the gate of the last road stands Warden Stonefist, as wide as the gate itself. He folds his huge arms. \"Nobody passes without a fight,\" he growls. \"Nobody.\""
	},
	"High Master Orrin": {
		title: "High Master Orrin",
		emoji: "⚔️",
		sky: ["#1a1428", "#9a6a3a"],
		text: "On the mountain path, High Master Orrin waits beneath an old pine. \"I am the last master,\" he says quietly. \"Beat me, and only the dragon is left.\""
	}
};
var slug = (name) => name.toLowerCase().replace(/^(master|dame|sir|old|madame|lady|captain|sage|warden|high master) /, "").replace(/[^a-z]+/g, "-");
/** The story for meeting the master who takes a hero to `level` (2 to 12), or null if there is none. */
function masterStory(level) {
	const master = MASTERS.find((m) => m.level === level);
	const page = master && MASTER_PAGES[master.name];
	return master && page ? story(`lord-master-${slug(master.name)}`, `Meeting ${master.name}`, [page]) : null;
}
var MASTER_STORIES = MASTERS.map((m) => masterStory(m.level)).filter((s) => !!s);
/** Before the first dragon fight. */
var LAIR = story("lord-lair", "Scorchtail's Lair", [{
	title: "The smoking mountain",
	emoji: "🌋",
	sky: ["#14080a", "#6a2a1a"],
	text: "At the end of the road stands a black mountain, with smoke curling from its top. Deep inside, something big is snoring. The stolen lanterns glow in the dark."
}, {
	title: "Scorchtail wakes",
	emoji: "🐉",
	sky: ["#0e0608", "#8a2a10"],
	text: "A huge yellow eye opens. Scorchtail, the Red Dragon, uncurls from a mountain of gold. \"Another little hero?\" it rumbles. \"Come on, then. Show me what you've got.\""
}]);
/** After the first dragon win (like the Clans win story). The dragon is driven off, never hurt on the page. */
var VICTORY = story("lord-victory", "The Lights Come Back", [
	{
		title: "The dragon gives up",
		emoji: "💨",
		sky: ["#2a1a20", "#d08a4a"],
		text: "With a great huff of smoke, Scorchtail flops down. \"Enough! You win,\" it grumbles. \"Take your shiny things. I'm going back to sleep.\" And off it flies, far over the mountains."
	},
	{
		title: "The treasure comes home",
		emoji: "🛒",
		sky: ["#3a5a7a", "#9aba6a"],
		text: "You load the treasure, the food and every last lantern onto a cart. The long road home through the forest doesn't feel long at all."
	},
	{
		title: "The lights come back on",
		emoji: "🏮",
		sky: ["#1a1430", "#c07a2a"],
		text: "That night, Old Fern lights the first lantern. Then the next, and the next. Soon a hundred lanterns glow along the streets of Hollowbrook again."
	},
	{
		title: "The village cheers",
		emoji: "🎉",
		sky: ["#1a1430", "#e0a040"],
		text: "The whole village pours into the square. They cheer your name, throw flowers and lift you up on their shoulders. The bakery hands out warm bread for everyone."
	},
	{
		title: "A gold star",
		emoji: "⭐",
		sky: ["#1a1430", "#f0c050"],
		text: "Old Fern pins a gold star on your cloak. \"A true hero of Hollowbrook,\" she says. \"But heroes never stop training. Who knows what is waiting out there next?\""
	}
]);
[...MASTER_STORIES];
/**
* The Stories shelf on How to play. A story is open once the pupil has seen it, or has got that far: met that master
* (reached the level just below), reached the dragon, or beaten it.
*/
function lordShelf(hero = null, seen = () => false) {
	const won = (hero?.dragonKills ?? 0) > 0;
	const out = [{
		story: OPENING,
		open: true
	}];
	for (const m of MASTERS) {
		const s = masterStory(m.level);
		if (s) out.push({
			story: s,
			open: seen(s.id) || won || (hero?.level ?? 0) >= m.level - 1,
			hint: `Meet ${m.name}`
		});
	}
	out.push({
		story: LAIR,
		open: seen(LAIR.id) || won || (hero?.level ?? 0) >= 12,
		hint: "Reach the dragon"
	});
	out.push({
		story: VICTORY,
		open: seen(VICTORY.id) || won,
		hint: "Beat the Red Dragon"
	});
	return out;
}
//#endregion
//#region src/games/lord/HowToPlay.tsx
/**
* The how-to-play page, in plain words. Opened from the village (key ?) and from the class choice (a fold-out, so a
* new hero can read it first). Everything here must match docs/LORD-RULES.md; the numbers come from the game's own
* constants, so they cannot drift.
*/
/** A switch for the letter keys, for people who find them in the way. Esc, Tab and Enter always work. */
function KeysSwitch() {
	const [on, setOn] = (0, import_react.useState)(shortcutsOn);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "lord-soft",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "checkbox",
			checked: on,
			onChange: (e) => {
				setShortcuts(e.target.checked);
				setOn(e.target.checked);
			}
		}), " Letter-key shortcuts (F, S, A…). Turn off if keys get pressed by accident."] })
	});
}
function HowToPlayBody({ hero = null }) {
	const { hasSeen } = useStories();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "lord-howto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The story" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The Red Dragon stole the village’s treasure, food and light. You are a hero, and you are going to get them back." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryShelf, {
				stories: lordShelf(hero, hasSeen),
				book: {
					className: "lord-storybook",
					endLabel: "Let's go!"
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "A day in the game" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Each day you can fight in ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "the forest" }),
					" (usually ",
					10,
					" fights, and the teacher can change that). Winning gives gold and experience. Events in the forest are free."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Your health and turns come back every morning. If you miss a day, up to two days’ worth of forest fights are saved up for you, so there is no need to rush. Some days your teacher may give unlimited turns." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"You can use a class skill ",
					3,
					" times a day. Pick it in a fight."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"If you lose a forest fight you wake at the healer. You lose the gold you are carrying, but ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "gold in the bank is safe" }),
					", and you keep your experience. Then you carry on."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The village" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Shop:" }), " buy weapons and armour (you can sell them back). You need enough strength or defence."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Healer:" }), " mends your health for gold."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Bank:" }), " keeps gold safe. From level 4, once a day, the banker pays 1 gold for every 20 gold you have saved, if you can work out how much that is."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Inn:" }), " a song, the riddle of the day, and a number-guessing game. No gambling."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Training grounds:" }), " when you have enough experience, fight your master to go up a level. Three questions first make you a little stronger."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "The Arena:" }),
					" practice clashes against computer heroes as often as you like (a little gold for the first few each day): pick Hammer, Sword or Net (Hammer smashes Sword, Sword cuts Net, Net tangles Hammer), then answer a question to power it up. When your teacher has switched them on, challenge a friend from anywhere in the school who is in the game to a live clash: the winner gets gold and the other side half that (for your first 3 a day). Plus ",
					3,
					" quick fights a day that the computer plays for you. Losing costs nothing."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "News, Warriors list, Hall of Heroes:" }), " what happened, who is doing best, and who has beaten the dragon."] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The Red Dragon" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"At level ",
				12,
				" you can face the dragon: three fights in a row, with a riddle before each. It is hard, and gear and skills matter most. If it goes badly you lose nothing but today’s try, and you can come back tomorrow. Beat it and you earn a gold star and start again at level 1."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Where the maths comes in" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Answer a question right and you get a bonus: a bigger first hit, ten percent off in the shop or healer, a little gold, or a shield against the dragon." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "A wrong answer never takes anything away." }), " You just don’t get the bonus. There is no timer."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Every question has a ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Hint" }),
					" button, once per question. It gives a clue: two wrong choices are greyed out, or it tells you what numbers the answer is between. A right answer after a hint still counts, with a smaller bonus."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "You can say “No thanks” to some questions. That is never counted as wrong." })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Keys" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"In the village, press the letter by a place on the map (F for the forest, S for the shop, Y for your hero, and so on), or tap it. ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }),
				" goes back. In a fight, number keys pick moves. In a question, type the answer and press Enter. The whole game works with only a keyboard or by tapping."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeysSwitch, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Seasons" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Every five weeks there is a new season and everyone starts again at level 1. Your stars, the Hall of Heroes and your achievements stay. Fights you win against the computer earn hub points, within the same daily limit as every other game." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Thanks" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-soft",
				children: "Based on the rules of Legend of the Red Dragon. Pictures: made for this game (see CREDITS) and Kenney 1-Bit Pack (CC0)."
			})
		]
	});
}
function HowToPlay({ back, hero = null }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Place, {
		title: "How to play",
		scene: "map",
		back,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlayBody, { hero })
	});
}
//#endregion
//#region shared/lord/computer.ts
var days = (...on) => Array.from({ length: 7 }, (_, d) => on.includes(d));
var COMPUTER_HEROES = [
	{
		id: "gareth",
		name: "Sir Gareth",
		heroClass: "knight",
		look: "knight-boy-03-1",
		plays: days(0, 1, 2, 3, 4)
	},
	{
		id: "maple",
		name: "Dame Maple",
		heroClass: "mage",
		look: "mage-girl-01-1",
		plays: days(0, 1, 2, 3)
	},
	{
		id: "bram",
		name: "Old Bram",
		heroClass: "knight",
		look: "knight-boy-10-1",
		plays: days(0, 2, 4)
	},
	{
		id: "wren",
		name: "Lady Wren",
		heroClass: "trickster",
		look: "trickster-girl-03-1",
		plays: days(0, 1, 2, 3, 4, 5, 6)
	},
	{
		id: "flint",
		name: "Captain Flint",
		heroClass: "trickster",
		look: "trickster-boy-05-1",
		plays: days(1, 2, 3, 4)
	},
	{
		id: "orrin",
		name: "Wizard Pim",
		heroClass: "mage",
		look: "mage-boy-02-1",
		plays: days(0, 1, 3, 4)
	},
	{
		id: "hazel",
		name: "Sister Hazel",
		heroClass: "mage",
		look: "mage-girl-04-1",
		plays: days(1, 3, 5)
	},
	{
		id: "mort",
		name: "Big Mort",
		heroClass: "knight",
		look: "knight-boy-07-1",
		plays: days(0, 1, 2, 3, 4, 5)
	}
];
//#endregion
//#region shared/lord/clash.ts
var CLASH_MOVES = [
	"hammer",
	"sword",
	"net"
];
var MOVE_INFO = {
	hammer: {
		name: "Hammer",
		icon: "🔨",
		beats: "sword",
		verb: "smashes"
	},
	sword: {
		name: "Sword",
		icon: "⚔️",
		beats: "net",
		verb: "cuts"
	},
	net: {
		name: "Net",
		icon: "🕸️",
		beats: "hammer",
		verb: "tangles"
	}
};
/** Which attack wins: 0, 1 or 'tie'. No attack loses to any attack; two no-attacks tie. */
function clashOf(a, b) {
	if (a === b) return "tie";
	if (!a) return 1;
	if (!b) return 0;
	return MOVE_INFO[a].beats === b ? 0 : 1;
}
/** How hard a pick hits, given whether its attack won, lost or tied the clash. */
function hitFor(pick, result) {
	if (!pick.move) return 0;
	const base = pick.right ? 10 : 4;
	return result === "win" ? base * 2 : result === "lose" ? Math.ceil(base / 2) : base;
}
var newClash = () => ({
	rounds: [],
	hp: [50, 50],
	over: false,
	winner: null
});
/** Plays one round onto a clash that isn't over. */
function playRound(state, picks) {
	if (state.over) throw new Error("This clash is over");
	const clash = clashOf(picks[0].move, picks[1].move);
	const result = (side) => clash === "tie" ? "tie" : clash === side ? "win" : "lose";
	const hits = [hitFor(picks[0], result(0)), hitFor(picks[1], result(1))];
	const hp = [Math.max(0, state.hp[0] - hits[1]), Math.max(0, state.hp[1] - hits[0])];
	const rounds = [...state.rounds, {
		picks,
		clash,
		hits,
		hp
	}];
	const knocked = hp[0] === 0 || hp[1] === 0;
	const level = hp[0] === hp[1];
	const over = knocked || rounds.length >= 5 && !level || rounds.length >= 8;
	return {
		rounds,
		hp,
		over,
		winner: !over || level ? null : hp[0] > hp[1] ? 0 : 1
	};
}
/** The clash after these rounds of picks. Throws if a round comes after the end. */
function replayClash(picks) {
	return picks.reduce((s, p) => playRound(s, p), newClash());
}
/** The words for a round's clash of attacks: "Hammer smashes Sword!" */
function clashLine(a, b) {
	if (!a && !b) return "Nobody attacked!";
	if (a === b) return `${MOVE_INFO[a].name} against ${MOVE_INFO[a].name}: a fair swing each!`;
	const w = clashOf(a, b) === 0 ? a : b;
	const l = w === a ? b : a;
	if (!l) return `${MOVE_INFO[w].name}, and nothing to stop it!`;
	return `${MOVE_INFO[w].name} ${MOVE_INFO[w].verb} ${MOVE_INFO[l].name}!`;
}
//#endregion
//#region src/games/lord/Clash.tsx
/**
* Dragon Maths, an arena clash on the big arena painting (James, 17 Nov 2026): Hammer, Sword or Net each round, then a
* maths question that powers the attack. The same screen plays a practice clash against a computer hero (worked out
* here, pays nothing) and a live clash against a classmate (worked out by the server). It only shows rounds: whoever
* holds the clash hands it the rounds played so far and is told which attack the pupil picked.
*
* The circle of attacks is always on screen, so it's clear what beats what. Each new round plays out in two beats: both
* attacks slam up over the heroes with the line that says who won the clash, then both heroes swing and the hits pop.
*/
var ICONS_MS = 1e3;
/** The circle: Hammer smashes Sword, Sword cuts Net, Net tangles Hammer. */
function ClashCircle({ compact = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: `lord-clash__circle${compact ? " is-compact" : ""}`,
		"aria-label": "Hammer smashes Sword. Sword cuts Net. Net tangles Hammer.",
		children: CLASH_MOVES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "lord-clash__rule",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: MOVE_INFO[m].icon }),
				" ",
				MOVE_INFO[m].verb,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: MOVE_INFO[MOVE_INFO[m].beats].icon })
			]
		}, m))
	});
}
function ClashScreen({ me, them, seat, picks, waiting, onPick, prize = 0, note, ending, buttons, onLeave, secondsLeft, tries = 0, theirCheer, problem }) {
	const other = seat === 0 ? 1 : 0;
	const still = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	const [shown, setShown] = (0, import_react.useState)(still ? picks.length : 0);
	const [beat, setBeat] = (0, import_react.useState)(null);
	const [picked, setPicked] = (0, import_react.useState)(null);
	const timers = (0, import_react.useRef)([]);
	(0, import_react.useEffect)(() => {
		if (shown >= picks.length) return;
		if (still) {
			setShown(picks.length);
			setBeat(null);
			return;
		}
		setBeat("icons");
		timers.current = [window.setTimeout(() => setBeat("hits"), ICONS_MS), window.setTimeout(() => {
			setBeat(null);
			setShown((n) => n + 1);
		}, 2500)];
		return () => timers.current.forEach((t) => window.clearTimeout(t));
	}, [
		picks.length,
		shown,
		still
	]);
	(0, import_react.useEffect)(() => setPicked(null), [picks.length, tries]);
	const revealing = beat !== null ? picks[shown] : null;
	const state = (0, import_react.useMemo)(() => replayClash(picks.slice(0, shown + (beat === "hits" ? 1 : 0))), [
		picks,
		shown,
		beat
	]);
	const whole = (0, import_react.useMemo)(() => replayClash(picks), [picks]);
	const done = !!ending || whole.over && shown >= picks.length;
	const won = ending ? !!ending.won : whole.winner === seat;
	const draw = !ending && whole.over && whole.winner === null;
	const round = beat ? shown + 1 : picks.length + 1;
	const floats = [];
	if (beat === "hits" && revealing) {
		const r = state.rounds[state.rounds.length - 1];
		floats.push({
			id: shown * 2,
			side: "foe",
			text: `${r.hits[seat]}`,
			tone: r.clash === seat ? "crit" : "hit",
			delay: 0
		});
		floats.push({
			id: shown * 2 + 1,
			side: "me",
			text: `${r.hits[other]}`,
			tone: r.clash === other ? "crit" : "hit",
			delay: 250
		});
	}
	const myMove = revealing ? revealing[seat].move : picked;
	const theirMove = revealing ? revealing[other].move : null;
	const clashWinner = revealing ? revealing[seat].move === revealing[other].move ? "tie" : replayClash([revealing]).rounds[0].clash === seat ? "me" : "them" : null;
	function pick(move) {
		if (waiting || picked || beat || done) return;
		setPicked(move);
		onPick(move);
	}
	const title = ending?.title ?? (draw ? "A draw!" : won ? "Victory!" : "Not this time");
	const line = ending?.line ?? (draw ? "Neither hero could win it. Well fought!" : won ? `You beat ${them.name}!` : `${them.name} won this one. Well fought!`);
	const said = revealing && beat === "hits" ? `${clashLine(revealing[seat].move, revealing[other].move)} You hit for ${state.rounds[state.rounds.length - 1].hits[seat]}, ${them.name} hits for ${state.rounds[state.rounds.length - 1].hits[other]}.` : done ? `${title} ${line}` : waiting || picked ? `Waiting for ${them.name}.` : `Round ${round}. Pick your attack.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
		scene: "arena",
		label: "Arena clash",
		className: `lord-fight lord-arena lord-clash${done ? ` is-over is-${won ? "won" : "lost"}` : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__hud",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-big__side lord-big__side--me",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "lord-big__name",
							children: "You"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							value: state.hp[seat],
							max: 50,
							label: "Your health",
							side: "me"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-clash__round",
						"aria-hidden": "true",
						children: [!done && (round <= 5 ? `Round ${round} of 5` : "Extra round!"), !done && secondsLeft != null && !waiting && !picked && !beat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
							className: secondsLeft <= 10 ? "is-low" : void 0,
							children: [secondsLeft, "s"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-big__side lord-big__side--foe",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "lord-big__name",
								children: them.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
								value: state.hp[other],
								max: 50,
								label: `${them.name}’s health`,
								side: "foe"
							}),
							them.computer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lord-big__chips",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "lord-chip",
									children: "computer hero"
								})
							})
						]
					})
				]
			}),
			!done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClashCircle, { compact: true }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__floor",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `lord-big__fig lord-big__fig--me${done && !won && !draw ? " is-down" : ""}`,
					children: [
						myMove && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `lord-clash__move${clashWinner === "me" ? " is-win" : clashWinner === "them" ? " is-lose" : ""}${!revealing ? " is-ready" : ""}`,
							"aria-hidden": "true",
							children: MOVE_INFO[myMove].icon
						}, `m${shown}${myMove}`),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `lord-big__body${beat === "hits" ? " lord-lunge-r lord-hit" : ""}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
								own: true,
								heroClass: me.heroClass,
								look: me.look,
								scale: 8,
								label: ""
							})
						}, `me${shown}${beat}`),
						floats.filter((f) => f.side === "me").map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FloatNum, { f }, f.id))
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `lord-big__fig lord-big__fig--foe lord-arena__them${done && won ? " is-down" : ""}`,
					children: [
						revealing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `lord-clash__move${clashWinner === "them" ? " is-win" : clashWinner === "me" ? " is-lose" : ""}`,
							"aria-hidden": "true",
							children: theirMove ? MOVE_INFO[theirMove].icon : "💤"
						}, `t${shown}`),
						!revealing && !done && (waiting || picked) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "lord-clash__think",
							"aria-hidden": "true",
							children: "?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `lord-big__body${beat === "hits" ? " lord-lunge-l lord-hit" : ""}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
								heroClass: them.heroClass,
								look: them.look,
								scale: 8,
								label: them.name
							})
						}, `foe${shown}${beat}`),
						floats.filter((f) => f.side === "foe").map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FloatNum, { f }, f.id))
					]
				})]
			}),
			revealing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `lord-clash__line${clashWinner === "me" ? " is-me" : clashWinner === "them" ? " is-them" : ""}`,
				"aria-hidden": "true",
				children: clashLine(revealing[seat].move, revealing[other].move)
			}, `l${shown}`),
			done && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-end",
				children: [
					won && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lord-end__rays",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-end__title",
						children: title
					}),
					line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-end__line",
						children: line
					}),
					prize > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-end__pops",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "lord-pop lord-pop--gold",
							style: { "--d": "0.45s" },
							children: [
								"+",
								prize,
								" gold"
							]
						})
					}),
					note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-end__line lord-clash__note",
						children: note
					}),
					theirCheer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "lord-clash__cheer",
						children: [
							them.name,
							": “",
							theirCheer,
							"”"
						]
					}),
					prize > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lord-end__coins",
						"aria-hidden": "true",
						children: COINS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
							"--i": c.i,
							"--x": c.x,
							"--y": c.y
						} }, c.i))
					})
				]
			}),
			problem && !done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-clash__problem",
				role: "alert",
				children: problem
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-sr",
				"aria-live": "polite",
				children: said
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-big__bar",
				role: "group",
				"aria-label": done ? "Next" : "Pick your attack",
				children: done ? buttons : waiting || picked || beat ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lord-clash__wait",
					role: "status",
					children: beat ? "" : `Waiting for ${them.name}…`
				}), !beat && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass",
					onClick: onLeave,
					children: "Give up"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [CLASH_MOVES.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `lord-btn lord-btn--hot lord-btn--big lord-clash__pick lord-clash__pick--${m}`,
					autoFocus: i === 0,
					onClick: () => pick(m),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "lord-clash__icon",
							"aria-hidden": "true",
							children: MOVE_INFO[m].icon
						}),
						" ",
						MOVE_INFO[m].name,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
							MOVE_INFO[m].verb,
							" ",
							MOVE_INFO[MOVE_INFO[m].beats].name
						] })
					]
				}, m)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass",
					onClick: onLeave,
					children: "Give up"
				})] })
			})
		]
	});
}
//#endregion
//#region src/games/lord/LiveArena.tsx
/**
* Dragon Maths: live arena clashes between classmates (James, 17 Nov 2026). The classmates list in the arena, the
* challenge that pops up on any village screen, waiting for a yes, and the clash itself on the arena painting. The
* server plays every round (shared/lord/clashServer.ts); this only shows the clash as it is and sends the pupil's attack
* with the maths answer that powers it. No chat: just three cheers at the end.
*/
var CHEERS = [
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
var cheerWords = (c) => CHEERS.find((x) => x.id === c)?.label ?? null;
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
/** The players at school with Dragon Maths open (my class first), to challenge. On the arena painting, beside your hero. */
function ClassmatesPanel({ clashes, onChallenge, busy }) {
	const list = clashes.online;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "lord-mates",
		"aria-label": "Friends here",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Friends here" }),
			list === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: "Looking…"
			}),
			list && list.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nobody else is in Dragon Maths right now. Try a practice clash!" }),
			list && list.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolPlayerList, {
				people: list,
				onStar: starPlayer,
				label: "Players in Dragon Maths now",
				row: (m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
						avatar: m.avatar,
						size: 32
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [m.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassTag, { player: m })] }),
					m.busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
						className: "lord-mates__busy",
						children: "in a clash"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "lord-btn lord-btn--hot",
						disabled: busy,
						onClick: () => onChallenge(m.id),
						children: "⚔️ Challenge"
					})
				] })
			})
		]
	});
}
/** A friend's challenge, over whatever village screen is showing. */
function ClashAskBanner({ clashes, onYes }) {
	const first = clashes.asks[0];
	const left = useSecondsTo(first?.deadline ?? null, clashes.serverNow);
	if (!first || left === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "lord-ask",
		role: "alertdialog",
		"aria-label": `${first.from} challenges you`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"⚔️ ",
				first.from,
				" challenges you to an arena clash!",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
					"Hammer, Sword or Net. ",
					left,
					"s to answer."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "lord-btn lord-btn--hot lord-btn--big",
				"data-key": "enter",
				autoFocus: true,
				onClick: () => onYes(first.clash),
				children: "Fight!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "lord-btn lord-btn--glass",
				onClick: () => {
					clashes.forget(first.clash);
					clashes.send({
						action: "clash-answer",
						clash: first.clash,
						accept: false
					});
				},
				children: "Not now"
			})
		]
	});
}
/** Waiting for the other player to say yes. */
function ChallengeWait({ clash, hero, clashes }) {
	const left = useSecondsTo(clash.deadline, clashes.serverNow);
	const them = clash.heroes[1];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
		scene: "arena",
		label: "The Arena",
		className: "lord-encounter lord-arena",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-big__top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "lord-big__heading",
					children: "The Arena"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-big__title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Waiting for ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: clash.name_b }),
					" to say yes… ",
					left ? `${left}s` : ""
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__floor",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lord-big__fig lord-big__fig--me",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lord-big__body",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
							own: true,
							heroClass: hero.heroClass,
							look: hero.look,
							scale: 8,
							label: ""
						})
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lord-big__fig lord-big__fig--foe lord-arena__them",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lord-big__body",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
							heroClass: them.heroClass,
							look: them.look ?? void 0,
							scale: 8,
							label: clash.name_b
						})
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-big__bar",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass lord-btn--big",
					autoFocus: true,
					onClick: () => void clashes.send({
						action: "clash-leave",
						clash: clash.id
					}),
					children: "Call it off"
				})
			})
		]
	});
}
function endingOf(c, seat, them) {
	const other = seat === 0 ? 1 : 0;
	switch (c.ending) {
		case "left": return c.leaver === seat ? {
			title: "You gave up",
			line: `${them} wins this one. No gold this time.`
		} : {
			title: "Victory!",
			line: `${them} gave up. No gold this time.`,
			won: true
		};
		case "timeouts":
			if (c.leaver === seat) return {
				title: "Time ran out",
				line: "You missed two rounds, so the clash ended. No gold this time."
			};
			if (c.leaver === other) return {
				title: "Victory!",
				line: `${them} stopped playing. No gold this time.`,
				won: true
			};
			return {
				title: "Clash over",
				line: "Nobody picked for two rounds."
			};
		case "switched-off": return {
			title: "Clash stopped",
			line: "Your teacher has switched arena clashes with friends off for now."
		};
		case "idle": return {
			title: "Clash over",
			line: "Nobody played for a while."
		};
		default: return null;
	}
}
/** The clash itself, live. */
function LiveClash({ clash: c, me, hero, ask, clashes, onBack }) {
	const seat = c.seat_a === me ? 0 : 1;
	const other = seat === 0 ? 1 : 0;
	const themName = seat === 0 ? c.name_b : c.name_a;
	const themHero = c.heroes[other];
	const otherId = seat === 0 ? c.seat_b : c.seat_a;
	const round = c.rounds.length;
	const [sentFor, setSentFor] = (0, import_react.useState)(null);
	const [tries, setTries] = (0, import_react.useState)(0);
	const [problem, setProblem] = (0, import_react.useState)(null);
	const [sending, setSending] = (0, import_react.useState)(false);
	const left = useSecondsTo(c.status === "playing" ? c.deadline : null, clashes.serverNow);
	const ended = c.status !== "playing";
	async function onPick(move) {
		setProblem(null);
		const asked = await ask("arena", {
			title: `Power up your ${MOVE_INFO[move].name}!`,
			note: "A right answer is a full hit. A wrong one is only a graze."
		});
		setSentFor(round);
		const r = await clashes.send({
			action: "clash-pick",
			clash: c.id,
			round,
			move,
			proof: asked?.proof ?? null
		});
		if (!r.ok && r.code !== "round" && r.code !== "over") {
			setSentFor(null);
			setTries((n) => n + 1);
			setProblem(r.message);
		}
	}
	async function again() {
		setSending(true);
		const r = await clashes.send({
			action: "clash-challenge",
			other: otherId
		});
		setSending(false);
		if (r.ok) clashes.forget(c.id);
		else setProblem(r.message);
	}
	const myCheer = c.cheers[seat];
	const finishedNoGold = c.ending === "finished" && c.gold[seat] === 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClashScreen, {
		me: {
			name: "You",
			heroClass: hero.heroClass,
			look: hero.look
		},
		them: {
			name: themName,
			heroClass: themHero.heroClass,
			look: themHero.look ?? void 0
		},
		seat,
		picks: c.rounds,
		waiting: !ended && sentFor === round,
		onPick: (m) => void onPick(m),
		prize: c.gold[seat],
		note: finishedNoGold ? "No gold this time: you’ve had your gold clashes for today." : void 0,
		ending: ended ? endingOf(c, seat, themName) : null,
		secondsLeft: left,
		tries,
		problem,
		theirCheer: cheerWords(c.cheers[other]),
		onLeave: () => void clashes.send({
			action: "clash-leave",
			clash: c.id
		}),
		buttons: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			myCheer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "lord-clash__said",
				children: ["You said: ", cheerWords(myCheer)]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-clash__cheers",
				role: "group",
				"aria-label": "Cheer",
				children: CHEERS.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass lord-end__go",
					onClick: () => void clashes.cheer(x.id),
					children: x.label
				}, x.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "lord-btn lord-btn--hot lord-btn--big lord-end__go",
				disabled: sending,
				onClick: () => void again(),
				children: [
					"Challenge ",
					themName,
					" again"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "lord-btn lord-btn--glass lord-btn--big lord-end__go",
				autoFocus: true,
				onClick: () => {
					clashes.forget(c.id);
					onBack();
				},
				children: "Back to the arena"
			})
		] })
	}, c.id);
}
//#endregion
//#region src/games/lord/Social.tsx
/**
* Dragon Maths, the places where other heroes show up: the arena, the Daily News, the Warriors list and the Hall of
* Heroes. Everything here is words the code wrote and names/avatars from the hub: no student text, no maths scores.
*
* Each one stands on its big painting (James, 17 Nov 2026): the name and purse on top, the list on a dark board in the
* middle of the art, the way back along the bottom. The arena duel plays out on the painting like a forest fight.
*/
function Page({ title, back, children, scene, pinned = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
		scene,
		label: title,
		className: "lord-board-stage",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "lord-big__heading",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Purse, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `lord-board-card${pinned ? " lord-board-card--pinned" : ""}`,
				children
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-big__bar",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass lord-btn--big",
					autoFocus: true,
					onClick: back,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }), " Back to the village"]
				})
			})
		]
	});
}
/** Loads one of the lists when the page opens, and offers to try again if it can't. */
function useList(fetcher) {
	const [rows, setRows] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(() => {
		setRows(null);
		let current = true;
		fetcher().then((r) => current && setRows(r ?? "failed"), () => current && setRows("failed"));
		return () => {
			current = false;
		};
	}, [fetcher]);
	(0, import_react.useEffect)(() => load(), [load]);
	return {
		rows,
		retry: load
	};
}
function Failed({ retry }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "lord-note",
		role: "status",
		children: [
			"We couldn’t fetch that just now.",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "lord-btn",
				onClick: retry,
				children: "Try again"
			})
		]
	});
}
/**
* A practice clash against a computer hero, as many as you like. The server plays each round (it picks the computer's
* attack and marks the maths) and pays a little gold for the first few a day (James, 17 Nov 2026).
*/
function PracticeClash({ hero, ask, act, back }) {
	const [foe, setFoe] = (0, import_react.useState)(null);
	const [picks, setPicks] = (0, import_react.useState)([]);
	const [waiting, setWaiting] = (0, import_react.useState)(false);
	const [ending, setEnding] = (0, import_react.useState)(null);
	const [gold, setGold] = (0, import_react.useState)(0);
	const [paidLeft, setPaidLeft] = (0, import_react.useState)(null);
	const [round, setRound] = (0, import_react.useState)(0);
	const [tries, setTries] = (0, import_react.useState)(0);
	const [problem, setProblem] = (0, import_react.useState)(null);
	const [stand, setStand] = (0, import_react.useState)(() => COMPUTER_HEROES[Math.floor(Math.random() * COMPUTER_HEROES.length)]);
	const opponent = COMPUTER_HEROES.find((h) => h.id === foe) ?? stand;
	async function onPick(move) {
		setWaiting(true);
		setProblem(null);
		const reply = await act({
			action: "practice",
			op: "round",
			move,
			proof: (await ask("arena", {
				title: `Power up your ${MOVE_INFO[move].name}!`,
				note: "A right answer is a full hit. A wrong one is only a graze."
			}))?.proof ?? null,
			fresh: picks.length === 0,
			foe: stand.id
		});
		setWaiting(false);
		const r = reply?.result;
		if (!r?.picks) {
			setTries((n) => n + 1);
			setProblem("That round couldn’t be played just now. Try again!");
			return;
		}
		if (r.foe) setFoe(r.foe);
		if (r.over) {
			setGold(r.gold ?? 0);
			setPaidLeft(r.paidLeft ?? 0);
		}
		setPicks(r.picks);
	}
	function again() {
		setFoe(null);
		setStand(COMPUTER_HEROES[Math.floor(Math.random() * COMPUTER_HEROES.length)]);
		setPicks([]);
		setEnding(null);
		setGold(0);
		setRound((n) => n + 1);
	}
	const note = paidLeft === null ? void 0 : gold > 0 ? `Practice clash: ${paidLeft === 0 ? "that was today’s last one with gold." : `${paidLeft} more with gold today.`}` : "Practice clash: no gold left today, just glory.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClashScreen, {
		me: {
			name: "You",
			heroClass: hero.heroClass,
			look: hero.look
		},
		them: {
			name: opponent.name,
			heroClass: opponent.heroClass,
			look: opponent.look,
			computer: true
		},
		seat: 0,
		picks,
		waiting,
		onPick: (m) => void onPick(m),
		prize: gold,
		note,
		ending,
		tries,
		problem,
		onLeave: () => {
			act({
				action: "practice",
				op: "leave"
			});
			setEnding({
				title: "You stepped out",
				line: "Practice is over. Come back any time!"
			});
		},
		buttons: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "lord-btn lord-btn--hot lord-btn--big lord-end__go",
			"data-key": "enter",
			autoFocus: true,
			onClick: again,
			children: "Practise again"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "lord-btn lord-btn--glass lord-btn--big lord-end__go",
			onClick: back,
			children: "Back to the arena"
		})] })
	}, round);
}
function Arena({ hero, act, say, back, busy, ask, clashes, me, unlimited = false }) {
	const [practice, setPractice] = (0, import_react.useState)(false);
	const [mateNote, setMateNote] = (0, import_react.useState)("");
	const [challenging, setChallenging] = (0, import_react.useState)(false);
	const live = clashes.clash;
	(0, import_react.useEffect)(() => {
		if (!live || live.seat_a !== me || ![
			"declined",
			"expired",
			"cancelled"
		].includes(live.status)) return;
		setMateNote(live.status === "declined" ? `${live.name_b} said not now.` : live.status === "expired" ? `${live.name_b} didn’t answer in time.` : "");
		clashes.forget(live.id);
	}, [
		live,
		me,
		clashes
	]);
	const [duel, setDuel] = (0, import_react.useState)(null);
	const [shown, setShown] = (0, import_react.useState)(0);
	const left = hero.arenaLeft;
	const canFight = left > 0 || unlimited;
	async function fight() {
		const reply = await act({ action: "arena" });
		if (!reply) return;
		setShown(0);
		setDuel(reply.result);
		say("");
	}
	const still = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	const timer = (0, import_react.useRef)(void 0);
	(0, import_react.useEffect)(() => {
		if (!duel || shown >= duel.log.length) return;
		if (still) {
			setShown(duel.log.length);
			return;
		}
		timer.current = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? 700 : 650);
		return () => window.clearTimeout(timer.current);
	}, [
		duel,
		shown,
		still
	]);
	const leftLabel = unlimited && left <= 0 ? UNLIMITED_LABEL : `${left} left`;
	const fightButton = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: `lord-btn ${duel ? "lord-btn--hot" : "lord-btn--glass"} lord-btn--big`,
		autoFocus: !!duel,
		disabled: busy || !canFight,
		onClick: () => void fight(),
		children: !canFight ? "No quick fights left today" : duel ? `Quick fight again (${leftLabel})` : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			"Quick fight (",
			leftLabel,
			")",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "the computer plays it for you" })
		] })
	});
	const backButton = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: "lord-btn lord-btn--glass lord-btn--big",
		onClick: back,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }), " Back to the village"]
	});
	if (practice) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PracticeClash, {
		hero,
		ask,
		act,
		back: () => setPractice(false)
	});
	if (live && live.status === "asked" && live.seat_a === me) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChallengeWait, {
		clash: live,
		hero,
		clashes
	});
	if (live && (live.status === "playing" || live.status === "done")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LiveClash, {
		clash: live,
		me,
		hero,
		ask,
		clashes,
		onBack: () => setDuel(null)
	});
	async function challenge(other) {
		setChallenging(true);
		setMateNote("");
		const r = await clashes.send({
			action: "clash-challenge",
			other
		});
		setChallenging(false);
		if (!r.ok) setMateNote(r.message);
	}
	if (!duel) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
		scene: "arena",
		label: "The Arena",
		className: `lord-encounter lord-arena${clashes.on ? " has-mates" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "lord-big__heading",
					children: "The Arena"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Purse, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-big__title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Pick ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Hammer, Sword or Net" }),
					", then answer a question to power it up. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Losing costs you nothing." })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClashCircle, {}),
			mateNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-clash__wait lord-arena__note",
				role: "status",
				children: mateNote
			}),
			clashes.on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassmatesPanel, {
				clashes,
				busy: challenging,
				onChallenge: (id) => void challenge(id)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__floor",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lord-big__fig lord-big__fig--me",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lord-big__body",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
							own: true,
							heroClass: hero.heroClass,
							look: hero.look,
							scale: 8,
							label: ""
						})
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lord-big__fig lord-big__fig--foe",
					children: !clashes.on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "lord-arena__who",
						"aria-hidden": "true",
						children: "?"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__bar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "lord-btn lord-btn--hot lord-btn--big",
						autoFocus: true,
						onClick: () => setPractice(true),
						children: ["⚔️ Practice clash", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
							"against a computer hero, a little gold for ",
							3,
							" a day"
						] })]
					}),
					fightButton,
					backButton
				]
			})
		]
	});
	const log = duel.log.slice(0, shown);
	let hpA = duel.you.maxHp;
	let hpB = duel.opponent.maxHp;
	const floats = [];
	log.forEach((e, i) => {
		const side = e.who === "a" ? "foe" : "me";
		if (e.type === "hit") {
			if (e.who === "a") hpB = Math.max(0, hpB - e.damage);
			else hpA = Math.max(0, hpA - e.damage);
			const big = e.move === "power-strike";
			floats.push({
				id: i,
				side,
				text: big ? `${e.damage}!` : `${e.damage}`,
				tone: big ? "crit" : "hit",
				delay: 0
			});
		} else floats.push({
			id: i,
			side,
			text: "Missed!",
			tone: "miss",
			delay: 0
		});
	});
	const last = log[log.length - 1];
	const done = shown >= duel.log.length;
	const won = duel.outcome === "won";
	if (done) {
		if (won) hpB = 0;
		else hpA = 0;
	}
	const them = duel.opponent;
	const meMove = !last ? "" : last.who === "a" ? " lord-lunge-r" : last.type === "hit" ? " lord-hit" : "";
	const themMove = !last ? " lord-enter" : last.who === "b" ? " lord-lunge-l" : last.type === "hit" ? " lord-hit" : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
		scene: "arena",
		label: "The Arena",
		className: `lord-fight lord-arena${done ? ` is-over is-${won ? "won" : "lost"}` : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__hud",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lord-big__side lord-big__side--me",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "lord-big__name",
						children: "You"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						value: hpA,
						max: duel.you.maxHp,
						label: "Your health",
						side: "me"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lord-big__side lord-big__side--foe",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "lord-big__name",
							children: them.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							value: hpB,
							max: them.maxHp,
							label: `${them.name}’s health`,
							side: "foe"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lord-big__chips",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "lord-chip",
								children: [
									CLASSES[them.heroClass].name,
									", level ",
									them.level
								]
							}), them.computer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "lord-chip",
								children: "computer hero"
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-big__floor",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `lord-big__fig lord-big__fig--me${done && !won ? " is-down" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `lord-big__body${meMove}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
							own: true,
							heroClass: duel.you.heroClass,
							look: duel.you.look,
							scale: 8,
							label: ""
						})
					}, `me${shown}`), floats.filter((f) => f.side === "me").slice(-2).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FloatNum, { f }, f.id))]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `lord-big__fig lord-big__fig--foe lord-arena__them${done && won ? " is-down" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `lord-big__body${themMove}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
							heroClass: them.heroClass,
							look: them.look,
							scale: 8,
							label: them.name
						})
					}, `foe${shown}`), floats.filter((f) => f.side === "foe").slice(-2).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FloatNum, { f }, f.id))]
				})]
			}),
			done && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-end",
				children: [
					won && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lord-end__rays",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-end__title",
						children: won ? "Victory!" : "Not this time"
					}),
					!won && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-end__line",
						children: "It costs you nothing. Try again!"
					}),
					won && duel.exp > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-end__pops",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "lord-pop lord-pop--exp",
							style: { "--d": "0.45s" },
							children: [
								"+",
								duel.exp,
								" XP"
							]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-sr",
				"aria-live": "polite",
				children: done ? `${narrateDuel(duel.log, them.name).join(" ")} ${won ? `You won! Plus ${duel.exp} experience.` : "You lost this one. It costs you nothing."}` : `You face ${them.name}.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-big__bar",
				children: done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [fightButton, backButton] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass lord-btn--big",
					autoFocus: true,
					onClick: () => setShown(duel.log.length),
					children: "Skip to the end"
				})
			})
		]
	});
}
function NewsPage({ backend, today, deeds, back }) {
	const { rows, retry } = useList((0, import_react.useCallback)(() => backend.fetchNews(), [backend]));
	const news = Array.isArray(rows) ? rows : [];
	const tilt = (i) => `${i * 37 % 7 - 3}deg`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Page, {
		title: "The Daily News",
		scene: "news",
		back,
		pinned: true,
		children: [
			rows === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-board-card__empty",
				role: "status",
				children: "Fetching the news…"
			}),
			rows === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Failed, { retry }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "lord-pins",
				"aria-label": "The news",
				children: [deeds.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "lord-pin lord-pin--mine",
					style: { "--r": tilt(i + 3) },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "You, this visit" }), n]
				}, `d${i}`)), news.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: `lord-pin lord-pin--${n.kind}`,
					style: { "--r": tilt(i) },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: dayLabel(n.day, today) }), n.line]
				}, i))]
			}),
			Array.isArray(rows) && rows.length === 0 && deeds.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-board-card__empty",
				children: "No news yet today. Go and do something newsworthy!"
			})
		]
	});
}
function Warriors({ backend, back }) {
	const { rows, retry } = useList((0, import_react.useCallback)(() => backend.fetchWarriors(), [backend]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Page, {
		title: "The Warriors list",
		scene: "warriors",
		back,
		children: [
			rows === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-soft",
				role: "status",
				children: "Fetching the list…"
			}),
			rows === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Failed, { retry }),
			Array.isArray(rows) && rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-board-card__empty",
				children: "Nobody has set out yet this season. It could be you!"
			}),
			Array.isArray(rows) && rows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "lord-board",
				"aria-label": "Warriors this season",
				children: rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: r.is_me ? "is-me" : void 0,
					value: r.place,
					children: [
						i > 0 && r.place > rows[i - 1].place + 1 && r.place > 10 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "lord-board__gap",
							"aria-hidden": "true",
							children: "⋯"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `lord-board__place${r.place <= 3 ? ` is-top is-${r.place}` : ""}`,
							"aria-label": `Place ${r.place}`,
							children: r.place
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: r.avatar,
							size: 36
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "lord-board__name",
							children: [r.display_name, r.is_me && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "lord-soft",
								children: " (you)"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Level ", r.level] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-label": `${r.stars} dragon stars`,
							children: r.stars > 0 ? "★".repeat(Math.min(r.stars, 5)) + (r.stars > 5 ? `+${r.stars - 5}` : "") : ""
						})
					]
				}, `${r.place}-${r.display_name}`))
			})
		]
	});
}
function HallOfHeroes({ backend, back, ceremony }) {
	const { rows, retry } = useList((0, import_react.useCallback)(() => backend.fetchHall(), [backend]));
	const seasons = /* @__PURE__ */ new Map();
	if (Array.isArray(rows)) for (const r of rows) seasons.set(r.season, [...seasons.get(r.season) ?? [], r]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Page, {
		title: "The Hall of Heroes",
		scene: "hall",
		back,
		children: [
			ceremony && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "lord-btn lord-btn--glass lord-hall__ceremony",
				onClick: ceremony.watch,
				children: [
					"🎺 Watch the Season ",
					ceremony.season,
					" ceremony"
				]
			}),
			rows === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-soft",
				role: "status",
				children: "Opening the Hall…"
			}),
			rows === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Failed, { retry }),
			Array.isArray(rows) && rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-board-card__empty",
				children: "The Hall is empty. Will you be the first to beat the Red Dragon?"
			}),
			[...seasons.entries()].map(([season, list]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: ["Season ", season] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "lord-board",
				children: list.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: r.is_me ? "is-me" : void 0,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: r.avatar,
							size: 36
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "lord-board__name",
							children: [
								r.kills >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									title: "Ultimate Dragon Slayer",
									"aria-label": "Ultimate Dragon Slayer",
									children: "👑 "
								}),
								r.display_name,
								r.is_me && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "lord-soft",
									children: " (you)"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.kills === 1 ? "beat the dragon" : `beat the dragon ${r.kills} times` })
					]
				}, `${season}-${r.display_name}`))
			})] }, season))
		]
	});
}
//#endregion
//#region src/games/lord/SeasonRoad.tsx
var EMOJI = {
	forest: "🌲",
	masters: "🗡️",
	dragon: "🐉",
	new: "🌅"
};
/** "This season": four round stops on a road (Forest, Masters, Dragon week, New season) that fills up as the days pass, and the pupil's own line. */
function SeasonRoad({ season, hero, fetchFirstFive }) {
	const [open, setOpen] = (0, import_react.useState)(null);
	const [firstFive, setFirstFive] = (0, import_react.useState)(null);
	const [whatNext, setWhatNext] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!fetchFirstFive) return;
		let live = true;
		fetchFirstFive().then((got) => {
			if (live) setFirstFive(got);
		});
		return () => {
			live = false;
		};
	}, [fetchFirstFive, hero.dragonKills]);
	if (season.number <= 0 || season.dayOfSeason <= 0) return null;
	const road = lordSeasonRoad({
		number: season.number,
		day: season.dayOfSeason
	}, {
		level: hero.level,
		ready: canFaceDragon(hero)
	});
	const shown = road.stages.find((s) => s.id === open);
	const { before, strong, after } = road.headline;
	const banner = seasonBanner({
		number: season.number,
		day: season.dayOfSeason
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "lord-road",
		"aria-label": road.label,
		children: [
			banner?.kind === "last" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-road__banner",
				role: "note",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["⏳ ", banner.title] }),
					" ",
					banner.text,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "lord-road__next-btn",
						"aria-expanded": whatNext,
						onClick: () => setWhatNext(!whatNext),
						children: whatNext ? "Hide" : "What happens next?"
					}),
					whatNext && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonChanges, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-road__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
					"Season ",
					season.number,
					" · day ",
					season.dayOfSeason,
					" of ",
					35
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					before,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: strong }),
					after
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-road__track",
				style: { ["--lord-road-fill"]: `${road.fill * 100}%` },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lord-road__bar",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lord-road__fill" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "lord-road__stops",
					children: road.stages.map((s) => {
						const src = stageArt(s.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: `is-${s.state}`,
							"data-stage": s.id,
							"aria-current": s.state === "now" ? "step" : void 0,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-expanded": open === s.id,
								onClick: () => setOpen(open === s.id ? null : s.id),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "lord-road__medal",
										children: src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src,
											alt: ""
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "lord-road__emoji",
											"aria-hidden": "true",
											children: EMOJI[s.id]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "lord-road__name",
										children: s.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: s.when }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
										className: "lord-road__say",
										children: s.say
									})
								]
							})
						}, s.id);
					})
				})]
			}),
			shown && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "lord-road__note",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [shown.name, "."] }),
					" ",
					shown.note
				]
			}),
			road.mine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-road__mine",
				children: road.mine
			}),
			firstFive && firstFive.season === season.number && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-road__five",
				children: firstFiveLine(firstFive.left)
			})
		]
	});
}
/** The Dragon Head race (profile plan P4): the first five in the school to slay the dragon each season win its head. */
function firstFiveLine(left) {
	if (left <= 0) return "First five: all 5 places are taken this season. Slay the dragon to win the Slayer’s Sword.";
	return `First five: ${left} of 5 places left this season. The first five to slay the dragon win its head!`;
}
/** What a new season keeps and what starts again, side by side (the last-chance banner and the new-season ceremony). */
function SeasonChanges() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "lord-changes",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lord-changes__col lord-changes__col--keep",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: "Stays forever" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: SEASON_KEEPS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: k.emoji
				}),
				" ",
				k.text
			] }, k.text)) })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lord-changes__col lord-changes__col--reset",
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
//#region src/games/lord/SeasonCeremony.tsx
/**
* The end-of-season ceremony (docs/plans/dragon-season-end/PLAN.md, stage 3): five pages shown once, the first time a
* pupil opens Dragon Maths in a new season, and again from the Hall of Heroes. It reads the results saved by the
* database when the season turned (lord_season_summary), so it shows the hero as they were, not the fresh one.
*/
/** Where Bella's clips are (public/voice/lord-season, made with scripts/voice-clips.py). */
var CEREMONY_VOICE = "voice/lord-season/";
/** What Bella says on each page. Fixed words (no names or numbers), so each one has a recorded clip. */
var CEREMONY_LINES = [
	"The season is over! The Red Dragon has gone back to sleep. For now.",
	"These heroes beat the Red Dragon. Their names stay in the Hall of Heroes forever.",
	"Here is your hero at the end of the season. Look at everything you did!",
	"Your dragon stars, trophies and titles stay forever. Your level, gold and gear start again.",
	"A new season begins! Everyone starts again, so anyone can be the next dragon slayer. Pick your hero!"
];
var SCENES = [
	"lair-asleep",
	"hall-banners",
	"village",
	"news",
	"village-dawn"
];
var TROPHY_NAMES = {
	"dm-first-five": "Dragon Head",
	"dm-slayer": "Slayer’s Sword",
	"dm-crown": "Dragon Slayer’s Crown",
	"dm-veteran": "Season Veteran"
};
function TrophyPicture({ id }) {
	const src = id === "dm-first-five" ? paintedPictureByTier("dragon-head")?.gold.artSmall : paintedTrophy(id, "gold", true);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt: "",
		width: 72,
		height: 72
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "lord-ceremony__trophy-emoji",
		"aria-hidden": "true",
		children: id === "dm-veteran" ? "🎖️" : "🏆"
	});
}
function SeasonCeremony({ summary, look, canPick, onDone }) {
	const [page, setPage] = (0, import_react.useState)(0);
	const last = CEREMONY_LINES.length - 1;
	const n = summary.season;
	(0, import_react.useEffect)(() => {
		speak(CEREMONY_LINES[page], CEREMONY_VOICE);
	}, [page]);
	(0, import_react.useEffect)(() => stopSpeaking, []);
	const mine = summary.mine;
	const heroClass = mine.heroClass in CLASSES ? mine.heroClass : "knight";
	const top = summary.slayers[0];
	let body;
	switch (page) {
		case 0:
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "lord-ceremony__kicker",
					children: ["The sun sets on Season ", n]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "lord-ceremony__title",
					children: [
						"Season ",
						n,
						" is over!"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lord-ceremony__lead",
					children: "Scorchtail the Red Dragon has crawled back into the lair to sleep… for now."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lord-ceremony__big",
					children: summary.kills > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						"The heroes of your school beat the dragon ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: summary.kills }),
						" ",
						summary.kills === 1 ? "time" : "times",
						"!"
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "Nobody beat the dragon this season. It is still waiting…" })
				})
			] });
			break;
		case 1:
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "lord-ceremony__title",
					children: "The Hall of Heroes"
				}),
				summary.slayers.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "lord-ceremony__lead",
					children: [
						"No names this time. Will yours be the first in Season ",
						n + 1,
						"?"
					]
				}),
				top && top.kills >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lord-ceremony__champion",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "lord-ceremony__crown",
							"aria-hidden": "true",
							children: "👑"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: top.avatar,
							size: 64
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: top.name }),
							top.isMe && " (you!)",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Ultimate Dragon Slayer: beat the dragon ",
								top.kills,
								" times!"
							] })
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "lord-ceremony__slayers",
					children: summary.slayers.filter((s) => !(s === top && s.kills >= 2)).map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: s.isMe ? "is-me" : void 0,
						style: { animationDelay: `${.15 * i}s` },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
								avatar: s.avatar,
								size: 36
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [s.name, s.isMe && " (you!)"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⚔️".repeat(Math.min(3, s.kills))
							})
						]
					}, `${s.name}-${i}`))
				})
			] });
			break;
		case 2:
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "lord-ceremony__title",
					children: ["Your Season ", n]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lord-ceremony__mine",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lord-ceremony__hero",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
							own: true,
							heroClass,
							look,
							scale: 6,
							label: `Your ${CLASSES[heroClass].name}`
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "lord-ceremony__stats",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Class" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: CLASSES[heroClass].name })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Level" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.level })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Masters beaten" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.masters })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Forest wins" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.forestWins })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Arena wins" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.arenaWins })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Gold" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.gold })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Weapon" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: WEAPONS[mine.weapon]?.name ?? "—" })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Armour" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: ARMOURS[mine.armour]?.name ?? "—" })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Dragon wins" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: mine.dragons })] })
						]
					})]
				}),
				summary.trophies.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "lord-ceremony__sub",
						children: "Trophies you won"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "lord-ceremony__trophies",
						children: summary.trophies.map((id, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: id === "dm-veteran" ? "is-new" : void 0,
							style: { animationDelay: `${.3 + .3 * i}s` },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyPicture, { id }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: TROPHY_NAMES[id] ?? id })]
						}, id))
					}),
					summary.trophies.includes("dm-veteran") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "lord-ceremony__lead",
						children: [
							"You played the whole season, so you are a ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								"Season ",
								n,
								" Hero"
							] }),
							". The Season Veteran trophy is on your shelf for good."
						]
					})
				] })
			] });
			break;
		case 3:
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "lord-ceremony__title",
				children: "What stays, and what starts again"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonChanges, {})] });
			break;
		default: body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-ceremony__kicker",
				children: "A new dawn over the village"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "lord-ceremony__title",
				children: [
					"Season ",
					n + 1,
					" begins!"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-ceremony__lead",
				children: "Everyone starts at level 1, so it’s a fair race. Train hard, beat the masters, and face the dragon before the season ends."
			}),
			canPick && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-ceremony__lead",
				children: "You can pick a new class, or keep the one you had."
			})
		] });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
		scene: SCENES[page],
		label: `Season ${n} ceremony`,
		className: "lord-ceremony",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lord-ceremony__card",
			children: body
		}, page), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lord-big__bar lord-ceremony__bar",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "lord-ceremony__dots",
					"aria-label": `Page ${page + 1} of ${last + 1}`,
					children: CEREMONY_LINES.map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i === page ? "is-on" : void 0 }, i))
				}),
				page > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass",
					onClick: () => setPage(page - 1),
					children: "Back"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass",
					onClick: () => speak(CEREMONY_LINES[page], CEREMONY_VOICE),
					"aria-label": "Say it again",
					children: "🔊"
				}),
				page < last ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--hot lord-btn--big",
					"data-key": "enter",
					autoFocus: true,
					onClick: () => setPage(page + 1),
					children: "Next"
				}) : canPick ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--hot lord-btn--big",
					"data-key": "enter",
					autoFocus: true,
					onClick: () => onDone("class"),
					children: "Pick your hero"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass",
					onClick: () => onDone("village"),
					children: "Keep my class"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--hot lord-btn--big",
					"data-key": "enter",
					autoFocus: true,
					onClick: () => onDone("village"),
					children: "Done"
				}),
				page < last && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--glass",
					onClick: () => setPage(last),
					children: "Skip"
				})
			]
		})]
	});
}
//#endregion
//#region src/games/lord/KingdomMap.tsx
/**
* Every place on the map painted 17 Nov 2026 (dark and gritty, James) (docs/lord-art/config.json), as a share of the picture's width and
* height, with its letter key. The village has no list of buttons any more: the map is the menu (James).
*/
var SPOTS = [
	{
		id: "forest",
		label: "The Forest",
		key: "F",
		x: 9,
		y: 36
	},
	{
		id: "inn",
		label: "Inn",
		key: "I",
		x: 41,
		y: 47
	},
	{
		id: "shop",
		label: "Shop",
		key: "S",
		x: 31,
		y: 61
	},
	{
		id: "healer",
		label: "Healer",
		key: "H",
		x: 27,
		y: 80
	},
	{
		id: "warriors",
		label: "Warriors",
		key: "W",
		x: 54.5,
		y: 44
	},
	{
		id: "training",
		label: "Training",
		key: "T",
		x: 52,
		y: 88
	},
	{
		id: "bank",
		label: "Bank",
		key: "B",
		x: 65,
		y: 59
	},
	{
		id: "news",
		label: "News",
		key: "N",
		x: 62,
		y: 75
	},
	{
		id: "arena",
		label: "Arena",
		key: "A",
		x: 83,
		y: 73
	},
	{
		id: "hall",
		label: "Hall of Heroes",
		key: "G",
		x: 74,
		y: 40
	},
	{
		id: "dragon",
		label: "The Dragon",
		key: "D",
		x: 57,
		y: 22
	}
];
var hasMap = () => !!sceneArt("map").wide;
/**
* The village: the kingdom map filling the window (a little of its top may be cut off on a wide window, never a place), every place a label on it (a real button, with its letter
* key), your hero standing by the fountain (tap to see your hero), whatever is passed in (the purse, the help button) on top, and `below` (notes) under it.
*/
function KingdomMap({ onGo, dragonReady, forestOpen, heroClass, look, busy, children, below }) {
	const art = sceneArt("map");
	if (!art.wide) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "lord-map",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, {
				want: "landscape",
				game: "lord"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-map__frame",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lord-map__scroll",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "lord-map__blur",
						src: art.small ?? art.wide,
						alt: "",
						"aria-hidden": "true",
						draggable: false
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-map__paper",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", {
								"aria-hidden": "true",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
									media: "(max-width: 900px)",
									srcSet: art.small
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: art.wide,
									alt: "",
									draggable: false
								})]
							}),
							SPOTS.map((s) => {
								const shut = s.id === "dragon" && !dragonReady || s.id === "forest" && !forestOpen;
								const why = s.id === "dragon" ? "not yet" : "tomorrow";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `lord-map__spot lord-map__spot--${s.id}${shut ? " is-shut" : ""}`,
									style: {
										left: `${s.x}%`,
										top: `${s.y}%`
									},
									disabled: busy || shut,
									onClick: () => onGo(s.id),
									"aria-keyshortcuts": s.key,
									"aria-label": shut ? `${s.label} (${why})` : s.label,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: s.key }),
										s.label,
										shut && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
											" (",
											why,
											")"
										] })
									] })
								}, s.id);
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "lord-map__hero",
								style: {
									left: "8%",
									top: "97%"
								},
								onClick: () => onGo("hero"),
								"aria-label": "Your hero",
								"aria-keyshortcuts": "Y",
								disabled: busy,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
									own: true,
									heroClass,
									look,
									scale: 4,
									label: ""
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Y" }), "You"] })]
							})
						]
					})]
				}), children]
			}),
			below
		]
	});
}
//#endregion
//#region src/games/lord/useAsk.tsx
/**
* Asks maths questions in the dragon game, the same ladder questions as the other games (docs/game-guide/4-maths.md, way A).
* `ask(moment, options)` gets the question from the server (`ask`: made from the pupil's maths focus and kept there), shows
* it, has the server mark the answer (`ask-check`, which records it), and hands back a ticket for the action it was for.
* `send` is the game's own request function (a ref, as the game makes it after this hook).
*/
function useAsk(send) {
	const [pending, setPending] = (0, import_react.useState)(null);
	const last = (0, import_react.useRef)(null);
	const nextId = (0, import_react.useRef)(0);
	const ask = (0, import_react.useCallback)(async (moment, options) => {
		const slot = options.slot ?? 0;
		let set = last.current;
		if (slot === 0 || !set || set.moment !== moment) {
			const r = (await send.current?.({
				action: "ask",
				moment
			}))?.result;
			if (!r || typeof r.no !== "number" || !r.questions?.length) return null;
			set = {
				moment,
				no: r.no,
				questions: r.questions
			};
			last.current = set;
		}
		const shown = set.questions[slot];
		if (!shown) return null;
		const no = set.no;
		return new Promise((resolve) => setPending({
			id: ++nextId.current,
			no,
			slot,
			shown,
			moment,
			marked: null,
			options,
			resolve
		}));
	}, [send]);
	const finish = (result) => {
		pending?.resolve(result);
		setPending(null);
	};
	return {
		ask,
		modal: pending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			question: {
				...pending.shown,
				id: pending.id
			},
			title: pending.options.title,
			spot: pending.moment,
			note: pending.options.note,
			closeLabel: pending.options.closeLabel,
			onClose: pending.options.closeLabel ? () => finish(null) : void 0,
			onSubmit: async (given, ms) => {
				const r = (await send.current?.({
					action: "ask-check",
					no: pending.no,
					slot: pending.slot,
					answer: given,
					ms
				}))?.result;
				if (!r || typeof r.correct !== "boolean" || typeof r.answer !== "number") throw new Error("We couldn’t check that one. Try again.");
				pending.marked = { correct: r.correct };
				const fact = pending.shown.parts.join(" ").replace("?", String(r.answer));
				return {
					correct: r.correct,
					boxBefore: 0,
					boxAfter: 0,
					fact,
					answer: r.answer
				};
			},
			onDone: () => {
				const marked = pending.marked;
				finish(marked ? {
					correct: marked.correct,
					proof: {
						no: pending.no,
						slot: pending.slot
					}
				} : null);
			}
		}, pending.id)
	};
}
//#endregion
//#region src/games/lord/HubButtons.tsx
/**
* Dragon Maths fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
* the hub and the sound switch sit on the painting instead.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "lord-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "lord-btn lord-btn--glass",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "lord-btn lord-btn--glass" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "lord-btn lord-btn--glass",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "lord-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "lord-btn lord-btn--glass" })
		]
	});
}
[...ALL_TOPICS];
//#endregion
//#region shared/lord/clashServer.ts
var clashOpen = (c) => c.status === "asked" || c.status === "playing";
//#endregion
//#region src/games/lord/useClashes.ts
/**
* Keeps a pupil's live arena clashes up to date while Dragon Maths is open (the Archery classmate-fight pattern):
*
* - "I'm here" every HERE_EVERY_MS (a little more, at random, so a class doesn't ask in step), which also brings who else
*   in the class is here, any challenges, and the open clash (a backup to Realtime). Not while the tab is hidden.
* - Realtime on the pupil's clashes: a challenge to them, a yes or no, every round.
* - When a round's time runs out, asks the server to play it (the server checks its own clock).
*
* Newer versions of a clash always win, so a late message can never take it backwards.
*/
var HERE_EVERY_MS = 3e4;
function newer(prev, next) {
	if (!prev) return true;
	if (prev.id === next.id) return next.version > prev.version;
	return clashOpen(next) && (!clashOpen(prev) || next.id > prev.id);
}
function useClashes(api, me) {
	const [on, setOn] = (0, import_react.useState)(false);
	const [online, setOnline] = (0, import_react.useState)(null);
	const [asks, setAsks] = (0, import_react.useState)([]);
	const [clash, setClash] = (0, import_react.useState)(null);
	const [live, setLive] = (0, import_react.useState)("connecting");
	const offset = (0, import_react.useRef)(0);
	const forgotten = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const clashRef = (0, import_react.useRef)(null);
	clashRef.current = clash;
	const accept = (0, import_react.useCallback)((next) => {
		if (!next || forgotten.current.has(next.id)) return;
		setAsks((list) => {
			const without = list.filter((a) => a.clash !== next.id);
			return next.status === "asked" && next.seat_b === me ? [...without, {
				clash: next.id,
				from: next.name_a,
				deadline: next.deadline
			}] : without;
		});
		if (next.status === "asked" && next.seat_b === me) return;
		if (next.seat_b === me && next.status !== "playing" && !(next.status === "done" && next.ending) && clashRef.current?.id !== next.id) return;
		setClash((prev) => newer(prev, next) ? next : prev);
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
		setAsks(h.asks.filter((a) => !forgotten.current.has(a.clash)));
		if (h.clash) accept(h.clash);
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
		if (!api || !clash || clash.status !== "playing") return;
		const wait = Date.parse(clash.deadline) - serverNow() + 1600 + Math.random() * 1500;
		const timer = window.setTimeout(() => {
			api.send({
				action: "clash-times-up",
				clash: clash.id
			}).then((r) => accept(r.clash ?? void 0));
		}, Math.max(0, wait));
		return () => window.clearTimeout(timer);
	}, [
		api,
		clash,
		serverNow,
		accept
	]);
	(0, import_react.useEffect)(() => {
		if (!clash || clash.status !== "asked") return;
		const timer = window.setTimeout(() => void refresh(), Math.max(0, Date.parse(clash.deadline) - serverNow() + 1500));
		return () => window.clearTimeout(timer);
	}, [
		clash,
		serverNow,
		refresh
	]);
	return {
		on,
		online,
		asks,
		clash,
		live,
		serverNow,
		refresh,
		send: (0, import_react.useCallback)(async (request) => {
			if (!api) return {
				ok: false,
				message: "Arena clashes with friends aren’t on here."
			};
			const r = await api.send(request);
			accept(r.clash ?? void 0);
			return r;
		}, [api, accept]),
		cheer: (0, import_react.useCallback)(async (c) => {
			if (!api || !clashRef.current) return;
			accept(await api.cheer(clashRef.current.id, c));
		}, [api, accept]),
		forget: (0, import_react.useCallback)((id) => {
			forgotten.current.add(id);
			setAsks((list) => list.filter((a) => a.clash !== id));
			setClash((c) => c?.id === id ? null : c);
		}, [])
	};
}
//#endregion
//#region src/games/lord/LordPlay.tsx
/**
* Dragon Maths (docs/LORD-PLAN.md, stage L.4): the screens, with the school's server keeping the hero.
*
* The server is the boss: the forest, a master, a dragon stage and every purchase wait for it, and it hands out
* each fight's monster and seed. The fight itself is played here, and when it ends the actions are sent so the
* server can replay them before paying anything. Opening the game (or reloading it, or opening it on another
* Chromebook) offers a half-finished fight again from the start, with no extra fight used.
*/
var Tools = (0, import_react.lazy)(() => __vitePreload(() => import("./Tools-xOqIaM_F.js").then((m) => ({ default: m.Tools })), __vite__mapDeps([0,1,2,3,4]), import.meta.url));
var PLACES = [
	{
		key: "s",
		name: "shop",
		label: "Shop",
		blurb: "Weapons and armour"
	},
	{
		key: "h",
		name: "healer",
		label: "Healer",
		blurb: "Mend your wounds"
	},
	{
		key: "b",
		name: "bank",
		label: "Bank",
		blurb: "Keep your gold safe"
	},
	{
		key: "i",
		name: "inn",
		label: "Inn",
		blurb: "Songs, riddles and a game"
	},
	{
		key: "t",
		name: "training",
		label: "Training grounds",
		blurb: "Challenge your master"
	},
	{
		key: "a",
		name: "arena",
		label: "The Arena",
		blurb: "Fight other heroes, lose nothing"
	},
	{
		key: "n",
		name: "news",
		label: "Daily news",
		blurb: "What happened"
	},
	{
		key: "w",
		name: "warriors",
		label: "Warriors list",
		blurb: "The best heroes this season"
	},
	{
		key: "g",
		name: "hall",
		label: "Hall of Heroes",
		blurb: "Who beat the dragon"
	},
	{
		key: "y",
		name: "hero",
		label: "Your hero",
		blurb: "Stats and gear"
	}
];
/** What the pupil is told when a request is turned down, in plain words. */
var WHY = {
	stale: "Your hero was changed somewhere else (another Chromebook?), so it has been refreshed. Have another look.",
	duplicate: "That had already happened, so nothing was done twice.",
	"no-fight": "That fight was already finished.",
	"fight-open": "You are in the middle of a fight. Finish it first!",
	tampered: "That fight could not be saved. Nothing is lost: you can play it again from the start.",
	"not-allowed": "Only teachers can do that.",
	"no-hero": "Pick a class to begin your adventure.",
	"bad-request": "Something went wrong with that. Please try again."
};
/** A fight left alone for a whole day counts as a loss (the soft kind). */
var ABANDONED = {
	forest: "The fight you left unfinished counted as a loss after a day, so you dropped the gold you were carrying. Your experience and your bank are safe.",
	master: "The master fight you left unfinished counted as a loss after a day. Nothing is lost: you are healed.",
	dragon: "The dragon fight you left unfinished counted as a loss after a day. You woke at the healer, with nothing lost."
};
var OFFLINE = "Can’t connect to the school’s server right now. Check the Wi-Fi and try again.";
/** `backend` is for the browser-only trial and the tests; the hub passes `level`, which this game does not use. */
function LordPlay({ backend: given }) {
	const { profile } = useAuth();
	const player = profile?.id ?? "";
	const heroName = profile?.display_name ?? "You";
	const backend = (0, import_react.useMemo)(() => given ?? createServerBackend(player), [given, player]);
	const [load, setLoad] = (0, import_react.useState)({ kind: "loading" });
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ name: "village" });
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [waiting, setWaiting] = (0, import_react.useState)(0);
	const [deeds, setDeeds] = (0, import_react.useState)([]);
	const [summary, setSummary] = (0, import_react.useState)(null);
	const [ceremony, setCeremony] = (0, import_react.useState)(null);
	const hero = state?.hero ?? null;
	const sendRef = (0, import_react.useRef)(null);
	const { ask, modal } = useAsk(sendRef);
	const opening = useStoryOnce(OPENING.id, !!state);
	const openingBook = opening.open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
		story: OPENING,
		onClose: opening.close,
		endLabel: "Let's go!",
		className: "lord-storybook"
	});
	const [victoryDue, setVictoryDue] = (0, import_react.useState)(false);
	const laterStory = victoryDue ? VICTORY : screen.name === "training" && hero ? masterStory(hero.level + 1) : screen.name === "dragon" ? LAIR : null;
	const later = useStoryOnce(laterStory?.id ?? null, !!state && !opening.open);
	const laterBook = later.open && laterStory && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
		story: laterStory,
		onClose: () => {
			later.close();
			if (laterStory === VICTORY) setVictoryDue(false);
		},
		endLabel: laterStory === VICTORY ? "The end" : "Let's go!",
		className: "lord-storybook"
	});
	const clashes = useClashes(hero ? backend.clashes : void 0, player);
	useAskFromHub(clashes.asks.map((a) => a.clash), (id) => {
		clashes.send({
			action: "clash-answer",
			clash: id,
			accept: true
		}).then((r) => {
			if (r.ok) setScreen({ name: "arena" });
			else setNote(r.message);
		});
	});
	useOpenFromHub(!!hero, (what) => what === "live" && setScreen({ name: "arena" }));
	const stateRef = (0, import_react.useRef)(null);
	stateRef.current = state;
	const busyRef = (0, import_react.useRef)(false);
	const paidClash = clashes.clash && clashes.clash.status === "done" && (clashes.clash.gold[0] > 0 || clashes.clash.gold[1] > 0) ? clashes.clash.id : null;
	(0, import_react.useEffect)(() => {
		if (paidClash === null) return;
		backend.send({
			action: "load",
			requestId: crypto.randomUUID()
		}).then((sent) => {
			if (sent.kind === "reply" && sent.reply.ok) {
				stateRef.current = sent.reply.state;
				setState(sent.reply.state);
			}
		});
	}, [paidClash, backend]);
	const say = (text) => setNote(text);
	const addDeed = (line) => setDeeds((d) => [line, ...d].slice(0, 12));
	const open = (0, import_react.useCallback)(async () => {
		setLoad({ kind: "loading" });
		const result = await backend.load();
		setLoad(result);
		setWaiting(backend.waiting());
		if (result.kind === "ready") {
			setState(result.state);
			const pouchNote = result.pouch ? `💰 Quest pouch: +${result.pouch.amount.toLocaleString()} gold!` : "";
			if (result.abandoned || pouchNote) setNote([result.abandoned ? ABANDONED[result.abandoned] : "", pouchNote].filter(Boolean).join(" "));
			const ended = await backend.fetchSeasonSummary?.();
			if (ended) {
				setSummary(ended);
				if (!ended.seen) setCeremony("first");
			}
		}
	}, [backend]);
	(0, import_react.useEffect)(() => {
		open();
	}, [open]);
	const retry = (0, import_react.useCallback)(async () => {
		if (busyRef.current) return;
		busyRef.current = true;
		setBusy(true);
		try {
			await backend.flush();
			setWaiting(backend.waiting());
			const result = await backend.load();
			if (result.kind === "ready") {
				setState(result.state);
				setLoad(result);
				if (backend.waiting() === 0) setNote("Your fight has been saved.");
			} else setNote(OFFLINE);
		} finally {
			busyRef.current = false;
			setBusy(false);
		}
	}, [backend]);
	(0, import_react.useEffect)(() => {
		const onOnline = () => {
			if (backend.waiting() > 0) retry();
		};
		window.addEventListener("online", onOnline);
		return () => window.removeEventListener("online", onOnline);
	}, [backend, retry]);
	/**
	* One request to the server. Returns its reply if it worked; null if it was turned down or could not be sent
	* (the pupil has been told, and the screen carries on from whatever the server says is true now).
	*/
	const act = (0, import_react.useCallback)(async (action) => {
		if (busyRef.current) return null;
		busyRef.current = true;
		setBusy(true);
		try {
			const sent = await backend.send({
				...action,
				requestId: crypto.randomUUID(),
				version: stateRef.current?.version
			});
			setWaiting(backend.waiting());
			if (sent.kind === "offline") {
				setNote(OFFLINE);
				return null;
			}
			if (sent.kind === "queued") {
				setNote("Can’t connect right now. Your fight is saved on this Chromebook and will be sent as soon as you are back online.");
				return null;
			}
			const reply = sent.reply;
			if (reply.ok) {
				stateRef.current = reply.state;
				setState(reply.state);
				return reply;
			}
			if (reply.state) {
				stateRef.current = reply.state;
				setState(reply.state);
			}
			if (reply.reason === "closed") {
				setLoad({ kind: "closed" });
				return null;
			}
			if (reply.reason === "not-started") {
				setLoad({
					kind: "not-started",
					message: reply.message ?? ""
				});
				return null;
			}
			setNote(reply.reason === "rule" || reply.reason === "no-turns" ? reply.message ?? "" : WHY[reply.reason] ?? "That did not work. Please try again.");
			if (reply.state?.openFight && [
				"fight-open",
				"stale",
				"duplicate"
			].includes(reply.reason)) setScreen({ name: "village" });
			return null;
		} finally {
			busyRef.current = false;
			setBusy(false);
		}
	}, [backend]);
	sendRef.current = act;
	const today = state?.today ?? "";
	const lastDay = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		if (!state?.hero) return;
		if (lastDay.current && lastDay.current !== state.today) setNote("A new day dawns. Your health and your turns are back!");
		lastDay.current = state.today;
	}, [state?.today, state?.hero]);
	(0, import_react.useEffect)(() => {
		const active = document.activeElement;
		if (active && active !== document.body && document.body.contains(active)) return;
		const heading = document.querySelector(".lord section h2, .lord-village h2");
		if (!heading) return;
		heading.tabIndex = -1;
		heading.focus({ preventScroll: true });
	}, [screen.name, !!hero]);
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.key === "Escape" && !["village", "fight"].includes(screen.name) && !document.querySelector(".question")) setScreen({ name: "village" });
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [screen.name]);
	if (load.kind === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
		backend,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "lord-lead",
			role: "status",
			children: "Opening the village gates…"
		})
	});
	if (load.kind === "closed") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
		backend,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "lord-place lord-panel",
			"aria-label": "Closed",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "The village gates are closed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-lead",
				children: "Dragon Maths is switched off for now. Ask your teacher when it will open. Your hero is safe."
			})]
		})
	});
	if (load.kind === "not-started") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
		backend,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "lord-place lord-panel",
			"aria-label": "Not open yet",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "The season has not started yet" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-lead",
				children: load.message
			})]
		})
	});
	if (load.kind === "offline" || !state) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
		backend,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "lord-place lord-panel",
			"aria-label": "Cannot connect",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Can’t connect" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lord-lead",
					children: OFFLINE
				}),
				waiting > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lord-note",
					children: "Your last fight is saved on this Chromebook and will be sent as soon as you are back online."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn lord-btn--hot",
					"data-key": "enter",
					autoFocus: true,
					onClick: () => void open(),
					children: "Try again"
				})
			]
		})
	});
	if (ceremony && summary) {
		const first = ceremony === "first";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
			backend,
			state,
			hero: hero ?? void 0,
			bare: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonCeremony, {
				summary,
				look: hero?.look,
				canPick: first && state.classOpen,
				onDone: (next) => {
					if (first) backend.markSeasonSeen?.(summary.season);
					setSummary({
						...summary,
						seen: true
					});
					setCeremony(null);
					setScreen(first && next === "class" ? { name: "class" } : first ? { name: "village" } : { name: "hall" });
				}
			})
		});
	}
	if (!hero || screen.name === "class") {
		const choosing = !hero;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
			backend,
			state,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassPick, { onPick: async (c, look) => {
					if (await act({
						action: "start-hero",
						heroClass: c,
						look
					})) {
						setScreen({ name: "village" });
						if (choosing) addDeed("Your adventure begins!");
					}
				} }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
					className: "lord-fold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "How to play" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlayBody, {})]
				}),
				!choosing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn",
					onClick: () => setScreen({ name: "village" }),
					children: "Keep my class"
				}),
				busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lord-soft",
					role: "status",
					children: "One moment…"
				}),
				openingBook
			]
		});
	}
	const toVillage = () => setScreen({ name: "village" });
	const placeProps = {
		state,
		hero,
		act,
		ask,
		say,
		note,
		back: toVillage,
		busy
	};
	/** Plays the fight the server handed out, from its start. */
	function playFight(fight, sizeUp = null) {
		const ctx = fight.kind === "forest" ? {
			kind: "forest",
			sizeUp
		} : fight.kind === "master" ? { kind: "master" } : {
			kind: "dragon",
			stage: fight.stage ?? 1
		};
		const bonus = sizeUp ? sizeUp.correct ? 1.5 : 1 : 1;
		const start = fight.kind === "forest" && bonus !== 1 ? {
			...fight.start,
			firstHitBonus: bonus
		} : fight.start;
		setScreen({
			name: "fight",
			fight: start,
			actions: [],
			fightId: fight.id,
			ctx
		});
	}
	async function goForest() {
		const s = stateRef.current;
		if (s.openFight) {
			setNote("");
			return s.openFight.kind === "forest" ? setScreen({ name: "encounter" }) : playFight(s.openFight);
		}
		if (s.pendingEvent) return setScreen({
			name: "event",
			eventId: s.pendingEvent
		});
		if (s.hero.forestLeft <= 0 && !s.unlimited) return say("You have used all your forest fights today. Come back tomorrow, or visit the village.");
		const reply = await act({ action: "forest" });
		if (!reply) return;
		const r = reply.result;
		setNote("");
		setScreen(r.kind === "event" ? {
			name: "event",
			eventId: r.eventId
		} : { name: "encounter" });
	}
	async function beginFight(sizeUp) {
		const fight = stateRef.current?.openFight;
		if (!fight) return toVillage();
		let answer = null;
		if (sizeUp) answer = await ask("size-it-up", {
			title: `Size up the ${fight.start.monster.name}`,
			note: `A right answer finds its weak spot: your first hit is ×${sizeItUpBonus("right")}, and you get ${Math.round(SIZE_IT_UP_GOLD * 100)}% more gold if you win.`,
			closeLabel: "Skip, just fight"
		});
		playFight(fight, answer);
	}
	async function resolveEvent(eventId) {
		const event = EVENT_BY_ID[eventId];
		if (!event) return toVillage();
		let proof = null;
		let walkOn = false;
		if (event.maths) {
			proof = await ask("treasure", {
				title: event.title,
				note: event.text,
				closeLabel: "Walk on"
			});
			walkOn = proof === null;
		}
		const reply = await act({
			action: "event",
			proof: proof?.proof ?? null,
			walkOn
		});
		if (!reply) return;
		const right = reply.result.right;
		addDeed(`${event.title}: ${event.text.split(".")[0]}.`);
		if (event.maths) say(walkOn ? "You walk on. Maybe next time!" : right ? "You solved it!" : "Not this time, but you know the answer now.");
		else say(eventSummary(event));
		toVillage();
	}
	async function challengeMaster() {
		const check = canChallengeMaster(hero);
		if (!check.ok) return say(check.reason ?? "");
		const master = masterFor(hero.level);
		const trial = [];
		for (let i = 1; i <= 3; i++) {
			const asked = await ask("master-trial", {
				title: `${master.name}’s trial`,
				note: `Question ${i} of 3. Each right answer adds a little strength if you win.`,
				closeLabel: "Skip this one",
				slot: i - 1
			});
			trial.push(asked?.proof ?? null);
		}
		const reply = await act({
			action: "master-start",
			trial
		});
		if (!reply) return;
		setNote("");
		playFight(reply.state.openFight);
	}
	async function beginDragonStage(stage) {
		const asked = await ask("dragon-trial", {
			title: `The dragon’s riddle ${stage} of 3`,
			note: "Right answers give you a shield and a heavy first hit. Wrong answers cost you nothing, and the fight still goes on.",
			closeLabel: "Skip"
		});
		const reply = await act({
			action: "dragon-stage",
			stage,
			riddle: asked?.proof ?? null
		});
		if (!reply) return toVillage();
		setNote("");
		playFight(reply.state.openFight);
	}
	async function finishFight(fight, actions, fightId, ctx) {
		const name = fight.monster.name;
		if (ctx.kind === "forest") {
			const reply = await act({
				action: "fight-finish",
				fightId,
				actions,
				sizeUp: ctx.sizeUp?.proof ?? null
			});
			if (!reply) return finishFailed();
			const r = reply.result;
			if (r.outcome === "won") {
				addDeed(`You beat the ${name}.`);
				say(r.readyForMaster ? `You beat the ${name}! You have enough experience to challenge your master.` : `You beat the ${name}!`);
			} else if (r.outcome === "lost") {
				addDeed(`${withArticle(name).replace(/^a/, "A")} flattened you.`);
				say("You wake up at the healer’s hut. You dropped the gold you were carrying, but your experience and your bank are safe.");
			} else say("You got away safely.");
			return toVillage();
		}
		if (ctx.kind === "master") {
			const master = masterFor(hero.level);
			const reply = await act({
				action: "master-finish",
				fightId,
				actions
			});
			if (!reply) return finishFailed();
			const r = reply.result;
			if (r.outcome === "won") {
				addDeed(`You beat ${master.name} and reached level ${r.level}!`);
				say(`You beat ${master.name}! You are level ${r.level} and you feel stronger.${r.trial.includes("right") ? " Your right answers added extra strength." : ""}`);
			} else say(`${master.name} won this time. Nothing is lost: you are healed and can try again tomorrow.`);
			return toVillage();
		}
		const reply = await act({
			action: "dragon-finish",
			fightId,
			actions
		});
		if (!reply) return finishFailed();
		const r = reply.result;
		if (r.outcome !== "won") {
			addDeed("The Red Dragon sent you home.");
			say("The dragon was too strong today. You wake at the healer’s hut. Nothing is lost. Try again tomorrow!");
			return toVillage();
		}
		if (!r.finished) return void beginDragonStage(r.stage + 1);
		addDeed(`You beat the Red Dragon! That is star number ${r.stars}.`);
		say("You beat the Red Dragon! The village treasure, food and light are back. Your hero starts again at level 1, with a gold star.");
		setVictoryDue(true);
		toVillage();
	}
	/** The finish could not be saved. If it is waiting to be sent the village says so; otherwise the fight is offered again. */
	function finishFailed() {
		toVillage();
	}
	function onFightChange(next, action) {
		setScreen((s) => s.name === "fight" ? {
			...s,
			fight: next,
			actions: [...s.actions, action]
		} : s);
	}
	let body;
	switch (screen.name) {
		case "shop":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shop, { ...placeProps });
			break;
		case "healer":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Healer, { ...placeProps });
			break;
		case "bank":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bank, { ...placeProps });
			break;
		case "inn":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inn, {
				...placeProps,
				today
			});
			break;
		case "training":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Training, {
				hero,
				back: toVillage,
				onChallenge: () => void challengeMaster(),
				onDragon: () => setScreen({ name: "dragon" })
			});
			break;
		case "hero":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroPage, {
				hero,
				stats: state.stats,
				back: toVillage,
				onLook: () => setScreen({ name: "look" })
			});
			break;
		case "look":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookPage, {
				hero,
				act,
				back: toVillage,
				busy
			});
			break;
		case "arena":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arena, {
				unlimited: !!state.unlimited,
				hero,
				act,
				say,
				back: toVillage,
				busy,
				ask,
				clashes,
				me: player
			});
			break;
		case "news":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsPage, {
				backend,
				deeds,
				today,
				back: toVillage
			});
			break;
		case "warriors":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Warriors, {
				backend,
				back: toVillage
			});
			break;
		case "howto":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, {
				back: toVillage,
				hero
			});
			break;
		case "hall":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HallOfHeroes, {
				backend,
				back: toVillage,
				ceremony: summary ? {
					season: summary.season,
					watch: () => setCeremony("again")
				} : void 0
			});
			break;
		case "tools":
			body = backend.trial ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lord-soft",
					children: "Loading…"
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tools, {
					state,
					act,
					busy,
					close: toVillage,
					showEvent: (eventId) => setScreen({
						name: "event",
						eventId
					}),
					resetAll: () => void act({
						action: "tools",
						tool: "reset"
					}).then((r) => r && setScreen({ name: "class" }))
				})
			}) : null;
			break;
		case "event": {
			const event = EVENT_BY_ID[screen.eventId];
			body = event ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
				scene: forestScene(hero.level),
				label: event.title,
				className: "lord-encounter lord-event",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-big__title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: event.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: event.text })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lord-big__floor",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "lord-big__fig lord-big__fig--me",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lord-big__body",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
									own: true,
									heroClass: hero.heroClass,
									look: hero.look,
									scale: 8,
									label: ""
								})
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lord-big__bar",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lord-btn lord-btn--hot lord-btn--big",
							"data-key": "enter",
							autoFocus: true,
							disabled: busy,
							onClick: () => void resolveEvent(event.id),
							children: event.maths ? "Have a go" : "Continue"
						})
					})
				]
			}) : null;
			break;
		}
		case "encounter": {
			const fight = state.openFight;
			if (!fight) {
				body = null;
				break;
			}
			const sizeUp = fight.sizeUp && fight.kind === "forest";
			const name = withArticle(fight.start.monster.name).replace(/^a/, "A");
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
				scene: fightScene(fight.start, forestScene),
				label: "A monster appears",
				className: "lord-encounter",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-big__title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [name, " appears!"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: fight.start.monster.intro })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-big__floor",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "lord-big__fig lord-big__fig--me",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lord-big__body",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
									own: true,
									heroClass: hero.heroClass,
									look: hero.look,
									scale: 8,
									label: ""
								})
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "lord-big__fig lord-big__fig--foe",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lord-big__body lord-enter",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterSprite, {
									monster: fight.start.monster,
									scale: 10
								})
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-big__bar",
						role: "group",
						"aria-label": "What will you do?",
						children: [sizeUp && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "lord-btn lord-btn--hot lord-btn--big",
							"data-key": "enter",
							autoFocus: true,
							onClick: () => void beginFight(true),
							children: ["Size it up ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								"first hit ×",
								sizeItUpBonus("right"),
								", +",
								Math.round(20),
								"% gold"
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: `lord-btn lord-btn--big ${sizeUp ? "lord-btn--glass" : "lord-btn--hot"}`,
							"data-key": sizeUp ? void 0 : "enter",
							autoFocus: !sizeUp,
							onClick: () => void beginFight(false),
							children: "Fight!"
						})]
					})
				]
			});
			break;
		}
		case "fight": {
			const { fight, actions, fightId, ctx } = screen;
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FightScreen, {
				look: hero.look,
				scene: fightScene(fight, forestScene),
				dragonStage: ctx.kind === "dragon" ? ctx.stage : void 0,
				fight,
				heroName,
				onChange: onFightChange,
				onContinue: () => void finishFight(fight, actions, fightId, ctx)
			}, fightId + (ctx.kind === "dragon" ? ctx.stage : ""));
			break;
		}
		case "dragon": {
			const next = state.dragon?.next ?? 1;
			const triedToday = state.dragonTried && next === 1;
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BigStage, {
				scene: "lair",
				label: "The Red Dragon",
				className: "lord-encounter lord-lair",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-big__title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "The Red Dragon’s lair" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: triedToday ? "You have already faced the dragon today. Come back tomorrow!" : "Three fights, with a riddle before each. You can’t run. If it goes badly, you lose nothing but today’s try." })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-big__floor",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "lord-big__fig lord-big__fig--me",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lord-big__body",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
									own: true,
									heroClass: hero.heroClass,
									look: hero.look,
									scale: 8,
									label: ""
								})
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "lord-big__fig lord-big__fig--foe lord-big__fig--dragon",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lord-big__body lord-breathe",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterSprite, {
									monster: {
										id: "dragon-1",
										name: "Scorchtail, the Red Dragon",
										level: 13
									},
									scale: 13
								})
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lord-big__bar",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lord-btn lord-btn--hot lord-btn--big",
							"data-key": "enter",
							autoFocus: !triedToday,
							disabled: busy || triedToday,
							onClick: () => void beginDragonStage(next),
							children: next === 1 ? "Go in" : `Carry on: fight ${next} of 3`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lord-btn lord-btn--glass lord-btn--big",
							autoFocus: triedToday,
							onClick: toVillage,
							children: "Not yet"
						})]
					})
				]
			});
			break;
		}
		default: body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Village, {
			state,
			hero,
			note,
			waiting,
			busy,
			onRetry: () => void retry(),
			onPlace: (n) => {
				setNote("");
				setScreen({ name: n });
			},
			onForest: () => void goForest(),
			onDragon: () => setScreen({ name: "dragon" }),
			onClass: () => setScreen({ name: "class" }),
			onLook: () => setScreen({ name: "look" }),
			tools: backend.trial,
			trial: backend.trial,
			road: !backend.trial || !!backend.seasonDated,
			fetchFirstFive: backend.fetchFirstFive
		});
	}
	const keysOn = screen.name === "village" && !opening.open && !later.open;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
		backend,
		state,
		hero,
		bare: [
			"fight",
			"encounter",
			"event",
			"dragon",
			"arena",
			"news",
			"warriors",
			"hall",
			"bank",
			"shop",
			"healer",
			"inn",
			"training",
			"hero",
			"look",
			"howto"
		].includes(screen.name) || screen.name === "village" && hasMap(),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
				games: ["dragon-maths"],
				watch: deeds.length ? deeds : null,
				off: backend.trial
			}),
			keysOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VillageKeys, { onKey: (k) => {
				if (busyRef.current) return;
				if (k === "f") goForest();
				else if (k === "d" && (canFaceDragon(hero) || state.dragon)) setScreen({ name: "dragon" });
				else if (k === "?" || k === "/") setScreen({ name: "howto" });
				else if (k === "x" && backend.trial) setScreen({ name: "tools" });
				else {
					const p = PLACES.find((x) => x.key === k);
					if (p) {
						setNote("");
						setScreen({ name: p.name });
					}
				}
			} }),
			body,
			![
				"fight",
				"encounter",
				"event",
				"dragon"
			].includes(screen.name) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClashAskBanner, {
				clashes,
				onYes: (id) => {
					clashes.send({
						action: "clash-answer",
						clash: id,
						accept: true
					}).then((r) => {
						if (r.ok) setScreen({ name: "arena" });
						else say(r.message);
					});
				}
			}),
			modal,
			openingBook,
			laterBook
		]
	});
}
function eventSummary(e) {
	const bits = [
		e.gold && `${e.gold} gold`,
		e.exp && `${e.exp} experience`,
		e.gems && `${e.gems} gem`,
		e.heal === "full" && "full health",
		e.kindness && "kindness"
	].filter(Boolean);
	return bits.length ? `You gained: ${bits.join(", ")}. (Rewards grow with your level.)` : "";
}
function VillageKeys({ onKey }) {
	(0, import_react.useEffect)(() => {
		const handler = (e) => {
			if (e.ctrlKey || e.metaKey || e.altKey || e.target?.closest("input,select,textarea")) return;
			if (document.querySelector(".question") || !shortcutsOn()) return;
			onKey(e.key.toLowerCase());
		};
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	});
	return null;
}
/**
* Before there is a hero the frame has the game's name on top. After that every screen is a painting with what it
* needs on it (the purse, the place's name): no title, season or stats rows above the art (James, 17 Nov 2026).
* `bare`: the painting fills the frame (fights and the map). The frame itself fills the whole window, over the hub's
* bar, like Star Trader (James, 18 Nov 2026); the map carries the way back to the hub and the sound switch.
*/
function Frame({ children, hero, bare, backend, state }) {
	const hud = (0, import_react.useMemo)(() => hero ? {
		hero,
		unlimited: !!state?.unlimited
	} : null, [hero, state?.unlimited]);
	const root = (0, import_react.useRef)(null);
	useGameKeys(root);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: root,
		className: `lord${bare ? " lord--bare" : ""}`,
		"data-testid": "lord",
		children: [!hero && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "lord-top",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Dragon Maths" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {}),
				backend.trial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "lord-trial",
					children: "Trial: saved on this browser only, no points yet"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudContext.Provider, {
			value: hud,
			children
		})]
	});
}
function Village({ state, hero, note, waiting, busy, onRetry, onPlace, onForest, onDragon, onClass, onLook, tools, road, fetchFirstFive, trial }) {
	const check = canChallengeMaster(hero);
	const dragonReady = canFaceDragon(hero) || !!state.dragon;
	const fight = state.openFight;
	const notes = [];
	if (note) notes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		role: "status",
		children: note
	}));
	if (waiting > 0) notes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Your last fight is saved on this Chromebook and will be sent when you are back online. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "lord-btn lord-btn--glass",
		disabled: busy,
		onClick: onRetry,
		children: "Try again now"
	})] }));
	if (fight) notes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "You were in the middle of a fight! Tap the Forest to carry on from its start. It won’t use another fight." }));
	if (check.ok) notes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "Your master is ready to fight you. Go to Training!" }));
	if (hero.forestLeft > state.forestPerDay * (state.double ? 2 : 1)) notes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		"You were away, so you have saved-up forest fights: ",
		hero.forestLeft,
		" today!"
	] }));
	if (state.classOpen && hero.forestWins === 0 && hero.exp === 0) notes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["A new season has begun, and everyone starts again. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "lord-btn lord-btn--glass",
		onClick: onClass,
		children: "Pick a class"
	})] }));
	if (!hero.look) notes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["New: you can choose how your hero looks! ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "lord-btn lord-btn--glass",
		onClick: onLook,
		children: "Choose my look"
	})] }));
	if (!road && state.season.daysLeft <= 4) notes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: state.season.daysLeft === 0 ? "Last day of the season!" : `${state.season.daysLeft} days left in this season.` }));
	const below = notes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "lord-map__notes",
		children: notes.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: n }, i))
	});
	const over = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "lord-map__top",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lord-map__title",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", { children: ["Dragon Maths", trial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: " (trial)" })] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Purse, {})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "lord-map__corner",
		children: [tools && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "lord-btn lord-btn--glass",
			onClick: () => onPlace("tools"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "X" }), " Test tools"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "lord-btn lord-btn--glass lord-map__help",
			onClick: () => onPlace("howto"),
			"aria-label": "How to play",
			"aria-keyshortcuts": "?",
			children: "?"
		})]
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "lord-village",
		"aria-label": "The village",
		children: [hasMap() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KingdomMap, {
			heroClass: hero.heroClass,
			look: hero.look,
			busy,
			dragonReady,
			forestOpen: !!fight || !!state.pendingEvent || hero.forestLeft > 0 || !!state.unlimited,
			onGo: (spot) => spot === "forest" ? onForest() : spot === "dragon" ? onDragon() : onPlace(spot),
			below,
			children: over
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Stage, {
			scene: "village",
			size: "normal",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lord-stage__hero",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSprite, {
					own: true,
					heroClass: hero.heroClass,
					look: hero.look,
					scale: 9
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "lord-place__head",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "lord-sign",
					children: "The village of Hollowbrook"
				})
			})]
		}), road && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lord-panel",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonRoad, {
				season: state.season,
				hero,
				fetchFirstFive
			})
		})]
	});
}
//#endregion
export { LordPlay };
