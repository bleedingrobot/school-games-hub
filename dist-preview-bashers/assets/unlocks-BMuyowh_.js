import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { n as century_lark_glide_default, t as century_trail_default } from "./century-trail-Bvtz_V0B.js";
import { t as fetchCenturyDays } from "./century-C68RitsS.js";
//#region src/games/archery/art/paint/century-bow.webp?url
var century_bow_default = new URL("century-bow-ClNmjWpt.webp", import.meta.url).href;
//#endregion
//#region shared/century/unlocks.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var CENTURY_UNLOCKS = [
	{
		id: "monsters-rungo",
		game: "monsters",
		name: "Rungo",
		what: "a ladder-climbing monster that hatches in your den",
		days: 20
	},
	{
		id: "monsters-rungo-gold",
		game: "monsters",
		name: "Golden Rungo",
		what: "a shiny golden Rungo",
		days: 100
	},
	{
		id: "diamond-ladder-rope",
		game: "diamond",
		name: "Golden Ladder rope",
		what: "a golden ladder claw rope and sparkle trail",
		days: 10
	},
	{
		id: "diamond-party-hat",
		game: "diamond",
		name: "\"100\" party hat",
		what: "a party hat for Nugget",
		days: 50
	},
	{
		id: "potion-lantern",
		game: "potion",
		name: "Hundred Lantern",
		what: "a glowing lantern decoration",
		days: 10
	},
	{
		id: "potion-tower",
		game: "potion",
		name: "Ladder Tower",
		what: "a tall ladder-tower shop front",
		days: 50
	},
	{
		id: "toonflap-trail",
		game: "toonflap",
		name: "Rainbow-rung trail",
		what: "a rainbow ladder trail behind your flyer",
		days: 5
	},
	{
		id: "toonflap-lark",
		game: "toonflap",
		name: "Ladder Lark",
		what: "a flyer of your own",
		days: 20
	},
	{
		id: "neonjump-abacus",
		game: "neonjump",
		name: "Abacus Bot",
		what: "a Workshop look for Bit Bot",
		days: 20
	},
	{
		id: "card101-back",
		game: "101",
		name: "\"100\" card back",
		what: "a golden \"100\" card back",
		days: 5
	},
	{
		id: "isles-lookout",
		game: "isles",
		name: "Ladder Lookout",
		what: "a lookout tower for your island",
		days: 10
	},
	{
		id: "trader-comet",
		game: "trader",
		name: "Century Comet",
		what: "a comet paint for your ship",
		days: 20
	},
	{
		id: "dragon-rung-knight",
		game: "dragon-maths",
		name: "Rung Knight",
		what: "a golden armour look (same strength)",
		days: 20
	},
	{
		id: "clan-banner",
		game: "clan-quest",
		name: "Ladder banner",
		what: "a banner for your village",
		days: 10
	},
	{
		id: "archery-bow",
		game: "archery",
		name: "Century Bow",
		what: "a golden bow look",
		days: 20
	},
	{
		id: "goblin-golden-rung",
		game: "goblinstorm",
		name: "Golden Rung",
		what: "a golden hero look",
		days: 20
	},
	{
		id: "marble-hundred",
		game: "marble",
		name: "Hundred Marble",
		what: "a marble with swirling numbers",
		days: 5
	},
	{
		id: "iron-stripe",
		game: "iron",
		name: "Ladder Stripe",
		what: "a ladder-stripe car paint",
		days: 10
	},
	{
		id: "circuit-rung-racer",
		game: "circuit",
		name: "Rung Racer",
		what: "a ladder-gold car look",
		days: 10
	},
	{
		id: "mine-lamp",
		game: "mine",
		name: "Golden helmet lamp",
		what: "a golden lamp for your helmet",
		days: 5
	},
	{
		id: "bonkers-sticker",
		game: "bonkers",
		name: "Ladder Legend sticker",
		what: "a sticker for your book",
		days: 10
	}
];
var centuryUnlock = (id) => CENTURY_UNLOCKS.find((u) => u.id === id);
/** Has a pupil with `days` daily 100s opened it? */
var hasUnlock = (id, days) => {
	const u = centuryUnlock(id);
	return !!u && days >= u.days;
};
/** The line on a locked card. */
var lockWords = (u) => `Century Club reward: do your daily 100 on ${u.days} ${u.days === 1 ? "day" : "days"}`;
//#endregion
//#region src/games/bonkers/art/paint/monsters/century-sticker.webp?url
var century_sticker_default = new URL("century-sticker-DjlJb-5V.webp", import.meta.url).href;
//#endregion
//#region src/games/card101/art/paint/backs/century-100.webp?url
var century_100_default = new URL("century-100--Bb-zMea.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/racers/century-rung-racer-small.webp?url
var century_rung_racer_small_default = new URL("century-rung-racer-small-D7BWP5z0.webp", import.meta.url).href;
//#endregion
//#region src/games/circuit/art/paint/racers/century-rung-racer.webp?url
var century_rung_racer_default = new URL("century-rung-racer-CN09UaJl.webp", import.meta.url).href;
//#endregion
//#region src/games/clans/art/banners/century-banner.webp?url
var century_banner_default = new URL("century-banner-BceWtfAc.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/hats/century-party-hat.webp?url
var century_party_hat_default = new URL("century-party-hat-Dtw2SuWP.webp", import.meta.url).href;
//#endregion
//#region src/games/diamond/art/paint/ropes/century-ladder-rope.webp?url
var century_ladder_rope_default = new URL("century-ladder-rope-etRcr09Z.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/century-golden-rung-hurt.webp?url
var century_golden_rung_hurt_default = new URL("century-golden-rung-hurt-Vu-qun8A.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/century-golden-rung-stand.webp?url
var century_golden_rung_stand_default = new URL("century-golden-rung-stand-DHFu7jMR.webp", import.meta.url).href;
//#endregion
//#region src/games/iron/art/paint/cars/century-stripe.webp?url
var century_stripe_default = new URL("century-stripe-DIBjvfbl.webp", import.meta.url).href;
//#endregion
//#region src/games/isles/art/century-lookout.webp?url
var century_lookout_default = new URL("century-lookout-OaIl1Fnu.webp", import.meta.url).href;
//#endregion
//#region src/games/lord/art/heroes/century-rung-knight.webp?url
var century_rung_knight_default = new URL("century-rung-knight-B6YBlSLm.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/century-hundred.webp?url
var century_hundred_default = new URL("century-hundred-DawKH-hS.webp", import.meta.url).href;
//#endregion
//#region src/games/mine/art/century-lamp.webp?url
var century_lamp_default = new URL("century-lamp-DGOIMNot.webp", import.meta.url).href;
//#endregion
//#region src/games/monsters/art/painted/monsters/century-rungo-gold-small.webp?url
var century_rungo_gold_small_default = new URL("century-rungo-gold-small-70rNo8aL.webp", import.meta.url).href;
//#endregion
//#region src/games/monsters/art/painted/monsters/century-rungo-gold.webp?url
var century_rungo_gold_default = new URL("century-rungo-gold-BOcrOILr.webp", import.meta.url).href;
//#endregion
//#region src/games/monsters/art/painted/monsters/century-rungo-small.webp?url
var century_rungo_small_default = new URL("century-rungo-small-BCE_INmu.webp", import.meta.url).href;
//#endregion
//#region src/games/monsters/art/painted/monsters/century-rungo.webp?url
var century_rungo_default = new URL("century-rungo-CnjqdlRE.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/hero/century-abacus-jump.webp?url
var century_abacus_jump_default = new URL("century-abacus-jump-C7laufVt.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/hero/century-abacus.webp?url
var century_abacus_default = new URL("century-abacus-DbtSfkk8.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/century-tower-800.webp?url
var century_tower_800_default = new URL("century-tower-800-CHNsn7Dx.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/century-tower.webp?url
var century_tower_default = new URL("century-tower-BLqXYgJz.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/century-lantern.webp?url
var century_lantern_default = new URL("century-lantern-NNd9Z-p9.webp", import.meta.url).href;
//#endregion
//#region src/games/trader/art/paint/ships/century-comet.webp?url
var century_comet_default = new URL("century-comet-D_jIjZ7H.webp", import.meta.url).href;
//#endregion
//#region src/century/unlocks.tsx
var import_jsx_runtime = require_jsx_runtime();
var loading = null;
/** The pupil's daily 100s, or null while loading. Teachers and failures read 0. */
function useCenturyDays() {
	const [days, setDays] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let live = true;
		loading ??= fetchCenturyDays().catch(() => 0);
		loading.then((n) => live && setDays(n));
		return () => {
			live = false;
		};
	}, []);
	return days;
}
var PICS = /* #__PURE__ */ Object.assign({
	"../games/archery/art/paint/century-bow.webp": century_bow_default,
	"../games/bonkers/art/paint/monsters/century-sticker.webp": century_sticker_default,
	"../games/card101/art/paint/backs/century-100.webp": century_100_default,
	"../games/circuit/art/paint/racers/century-rung-racer-small.webp": century_rung_racer_small_default,
	"../games/circuit/art/paint/racers/century-rung-racer.webp": century_rung_racer_default,
	"../games/clans/art/banners/century-banner.webp": century_banner_default,
	"../games/diamond/art/paint/hats/century-party-hat.webp": century_party_hat_default,
	"../games/diamond/art/paint/ropes/century-ladder-rope.webp": century_ladder_rope_default,
	"../games/goblinstorm/art/paint/heroes/century-golden-rung-hurt.webp": century_golden_rung_hurt_default,
	"../games/goblinstorm/art/paint/heroes/century-golden-rung-stand.webp": century_golden_rung_stand_default,
	"../games/iron/art/paint/cars/century-stripe.webp": century_stripe_default,
	"../games/isles/art/century-lookout.webp": century_lookout_default,
	"../games/lord/art/heroes/century-rung-knight.webp": century_rung_knight_default,
	"../games/marble/art/century-hundred.webp": century_hundred_default,
	"../games/mine/art/century-lamp.webp": century_lamp_default,
	"../games/monsters/art/painted/monsters/century-rungo-gold-small.webp": century_rungo_gold_small_default,
	"../games/monsters/art/painted/monsters/century-rungo-gold.webp": century_rungo_gold_default,
	"../games/monsters/art/painted/monsters/century-rungo-small.webp": century_rungo_small_default,
	"../games/monsters/art/painted/monsters/century-rungo.webp": century_rungo_default,
	"../games/neonjump/art/paint/hero/century-abacus-jump.webp": century_abacus_jump_default,
	"../games/neonjump/art/paint/hero/century-abacus.webp": century_abacus_default,
	"../games/potion/art/paint/back/century-tower-800.webp": century_tower_800_default,
	"../games/potion/art/paint/back/century-tower.webp": century_tower_default,
	"../games/potion/art/paint/decor/century-lantern.webp": century_lantern_default,
	"../games/toonflap/art/flyers/century-lark-glide.webp": century_lark_glide_default,
	"../games/toonflap/art/trails/century-trail.webp": century_trail_default,
	"../games/trader/art/paint/ships/century-comet.webp": century_comet_default
});
var PIC_OF = {
	"monsters-rungo": "century-rungo-small",
	"monsters-rungo-gold": "century-rungo-gold-small",
	"diamond-ladder-rope": "century-ladder-rope",
	"diamond-party-hat": "century-party-hat",
	"potion-lantern": "century-lantern",
	"potion-tower": "century-tower-800",
	"toonflap-trail": "century-trail",
	"toonflap-lark": "century-lark-glide",
	"neonjump-abacus": "century-abacus",
	"card101-back": "century-100",
	"isles-lookout": "century-lookout",
	"trader-comet": "century-comet",
	"dragon-rung-knight": "century-rung-knight",
	"clan-banner": "century-banner",
	"archery-bow": "century-bow",
	"goblin-golden-rung": "century-golden-rung-stand",
	"marble-hundred": "century-hundred",
	"iron-stripe": "century-stripe",
	"circuit-rung-racer": "century-rung-racer-small",
	"mine-lamp": "century-lamp",
	"bonkers-sticker": "century-sticker"
};
/** A look's painted picture, if it has one. */
function centuryPicture(id) {
	const file = PIC_OF[id];
	if (!file) return void 0;
	return Object.entries(PICS).find(([path]) => path.endsWith(`/${file}.webp`))?.[1];
}
/**
* The "Century Club reward" line on a locked look's card: a small picture of the look, what it is, and how to open it.
* It opens the Century Club page (the hub runs on a hash address, #/century: a plain "/century" link went to a broken GitHub page).
*/
function CenturyLock({ unlock }) {
	const u = typeof unlock === "string" ? centuryUnlock(unlock) : unlock;
	if (!u) return null;
	const pic = centuryPicture(u.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		className: "century-lock",
		href: "#/century",
		title: `${u.name}: ${u.what}. Looks only, it doesn't change the game.`,
		children: [pic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "century-lock__pic",
			src: pic,
			alt: "",
			width: 28,
			height: 28,
			loading: "lazy"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			children: "🔒"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: u.name }),
			" (",
			u.what,
			"). ",
			lockWords(u)
		] })]
	});
}
//#endregion
export { century_100_default as C, century_bow_default as D, hasUnlock as E, century_banner_default as S, centuryUnlock as T, century_stripe_default as _, century_tower_default as a, century_ladder_rope_default as b, century_abacus_jump_default as c, century_rungo_gold_default as d, century_rungo_gold_small_default as f, century_lookout_default as g, century_rung_knight_default as h, century_lantern_default as i, century_rungo_default as l, century_hundred_default as m, useCenturyDays as n, century_tower_800_default as o, century_lamp_default as p, century_comet_default as r, century_abacus_default as s, CenturyLock as t, century_rungo_small_default as u, century_golden_rung_stand_default as v, century_sticker_default as w, century_party_hat_default as x, century_golden_rung_hurt_default as y };
