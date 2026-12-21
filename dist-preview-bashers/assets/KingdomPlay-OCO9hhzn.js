import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { i as MOST_TYPED, l as liveKingdom, n as HARD_TIMES, o as RATINGS, r as HUNGRY_LIMIT, s as START } from "./config-DwYxcrom.js";
import "./serverQuestions-Cgvqi0_2.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
//#region shared/kingdom/engine.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Kingdom Keeper's rules (docs/KINGDOM-PLAN.md, section 2), as pure functions: the same city, decisions, boons and
* random numbers always give the same next year. The server turns every year with these; the preview runs the same
* functions in the browser.
*
* The rules are Hamurabi's, in its own order: each year the ruler buys or sells land, feeds the people and plants;
* then the harvest comes in, rats may get into the granary, newcomers arrive, the people who weren't fed leave, and
* sickness may come. Our own words and code, with gentler endings (nobody dies: people leave).
*/
/** What each problem means, for the pupil. */
var PROBLEM_TEXT = {
	"not-numbers": "Those numbers need to be whole numbers, 0 or more.",
	"buy-and-sell": "Buy land or sell land this year, not both.",
	"grain-for-land": "There isn't enough grain in the store to buy that much land.",
	"not-enough-land": "The city doesn't own that much land to sell.",
	"grain-for-food": "There isn't enough grain left to feed that much.",
	"land-to-plant": "The city doesn't own that many acres to plant.",
	"grain-for-seed": "There isn't enough grain left for that much seed.",
	"people-to-plant": "There aren't enough people to farm that many acres.",
	over: "This reign is over."
};
/** What an acre costs to buy, and gives when sold, this year with these boons. */
function landPrices(city, boons) {
	const trade = boons.includes("trader") ? 2 : 0;
	return {
		buy: Math.max(1, city.price - trade),
		sell: city.price + trade
	};
}
/** Bushels of seed to plant this many acres (a part bushel counts as a whole one). */
var seedFor = (acres) => Math.ceil(acres / 2);
/** People fed by this many bushels. */
var fedBy = (bushels) => Math.floor(bushels / 20);
function plan(city, d, boons) {
	const prices = landPrices(city, boons);
	const landCost = d.buy * prices.buy - d.sell * prices.sell;
	const landAfter = city.land + d.buy - d.sell;
	const grainAfterLand = city.grain - landCost;
	const fed = Math.min(city.people, fedBy(d.feed));
	const grainAfterFood = grainAfterLand - d.feed;
	const seed = seedFor(d.plant);
	return {
		buyPrice: prices.buy,
		sellPrice: prices.sell,
		landCost,
		landAfter,
		grainAfterLand,
		feedEveryone: city.people * 20,
		fed,
		hungry: city.people - fed,
		grainAfterFood,
		seed,
		farmers: Math.ceil(d.plant / 10),
		plantMost: Math.max(0, Math.min(landAfter, city.people * 10, Math.max(0, grainAfterFood) * 2)),
		grainAfterSeed: grainAfterFood - seed
	};
}
var isCount = (n) => typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 1e6;
/** Null if the decisions can be carried out, or the first thing wrong with them, checked in Hamurabi's order. */
function problemWith(city, d, boons) {
	if (city.status !== "playing") return "over";
	if (![
		d.buy,
		d.sell,
		d.feed,
		d.plant
	].every(isCount)) return "not-numbers";
	if (d.buy > 0 && d.sell > 0) return "buy-and-sell";
	const p = plan(city, d, boons);
	if (p.grainAfterLand < 0) return "grain-for-land";
	if (d.sell > city.land) return "not-enough-land";
	if (p.grainAfterFood < 0) return "grain-for-food";
	if (d.plant > p.landAfter) return "land-to-plant";
	if (p.grainAfterSeed < 0) return "grain-for-seed";
	if (d.plant > city.people * 10) return "people-to-plant";
	return null;
}
/** The average share of people who went hungry each year, as a percent (0 if no year has turned). */
function averageHungry(city) {
	return city.hungryPct.length ? city.hungryPct.reduce((a, b) => a + b, 0) / city.hungryPct.length : 0;
}
var ratingName = (id) => RATINGS.find((r) => r.id === id)?.name ?? HARD_TIMES.name;
/** How big the city looks (the picture of it): a village, a town, a city or a great city. */
function citySize(people) {
	return people < 60 ? 1 : people < 120 ? 2 : people < 200 ? 3 : 4;
}
//#endregion
//#region shared/kingdom/reign.ts
/** The rulers a pupil can pick (painted pictures in src/games/kingdom/art/rulers/). */
var LOOKS = [
	"ruler-girl-1",
	"ruler-boy-1",
	"ruler-girl-2",
	"ruler-boy-2",
	"ruler-girl-3",
	"ruler-boy-3",
	"ruler-girl-4",
	"ruler-boy-4"
];
//#endregion
//#region src/games/kingdom/art/people/builder.webp?url
var builder_default = new URL("builder-CYVWoso-.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/people/healer.webp?url
var healer_default = new URL("healer-CqFknxGK.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/people/ratcatcher.webp?url
var ratcatcher_default = new URL("ratcatcher-BS6W7Z75.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/people/reeve.webp?url
var reeve_default = new URL("reeve-BseGIYRG.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/people/steward.webp?url
var steward_default = new URL("steward-CN4qWBy7.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/people/trader.webp?url
var trader_default = new URL("trader-w4WbZPXL.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-boy-1-small.webp?url
var ruler_boy_1_small_default = new URL("ruler-boy-1-small-CLmq4Apj.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-boy-1.webp?url
var ruler_boy_1_default = new URL("ruler-boy-1-DlTkzALw.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-boy-2-small.webp?url
var ruler_boy_2_small_default = new URL("ruler-boy-2-small-C4HnOCCR.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-boy-2.webp?url
var ruler_boy_2_default = new URL("ruler-boy-2-BOTBDYlt.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-boy-3-small.webp?url
var ruler_boy_3_small_default = new URL("ruler-boy-3-small-BVRNWQur.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-boy-3.webp?url
var ruler_boy_3_default = new URL("ruler-boy-3-17QObXEU.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-boy-4-small.webp?url
var ruler_boy_4_small_default = new URL("ruler-boy-4-small-MIPfzA6-.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-boy-4.webp?url
var ruler_boy_4_default = new URL("ruler-boy-4-DjicQ7zz.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-girl-1-small.webp?url
var ruler_girl_1_small_default = new URL("ruler-girl-1-small-0obXWhTf.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-girl-1.webp?url
var ruler_girl_1_default = new URL("ruler-girl-1-DcB20FV8.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-girl-2-small.webp?url
var ruler_girl_2_small_default = new URL("ruler-girl-2-small-CljZWT-7.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-girl-2.webp?url
var ruler_girl_2_default = new URL("ruler-girl-2-B1Z87sBr.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-girl-3-small.webp?url
var ruler_girl_3_small_default = new URL("ruler-girl-3-small-CrJvqoal.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-girl-3.webp?url
var ruler_girl_3_default = new URL("ruler-girl-3-BzOV1eLd.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-girl-4-small.webp?url
var ruler_girl_4_small_default = new URL("ruler-girl-4-small-CJgaai_Q.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/rulers/ruler-girl-4.webp?url
var ruler_girl_4_default = new URL("ruler-girl-4-pAVMZcj6.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/city-1-800.webp?url
var city_1_800_default = new URL("city-1-800-BbLz_fXc.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/city-1.webp?url
var city_1_default = new URL("city-1-DShKhbMW.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/city-2-800.webp?url
var city_2_800_default = new URL("city-2-800-CdYt4KmB.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/city-2.webp?url
var city_2_default = new URL("city-2-OzZaiDjC.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/city-3-800.webp?url
var city_3_800_default = new URL("city-3-800-DY3QcTXo.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/city-3.webp?url
var city_3_default = new URL("city-3-BlVJjCIU.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/city-4-800.webp?url
var city_4_800_default = new URL("city-4-800-DkcJm_28.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/city-4.webp?url
var city_4_default = new URL("city-4-DfRxzb1i.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/council-800.webp?url
var council_800_default = new URL("council-800-Dm8D7vNz.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/council.webp?url
var council_default = new URL("council-D9FmAjk_.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/end-fair-800.webp?url
var end_fair_800_default = new URL("end-fair-800-DYwPJtQh.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/end-fair.webp?url
var end_fair_default = new URL("end-fair-C2RyHqKC.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/end-good-800.webp?url
var end_good_800_default = new URL("end-good-800-BQRW0hPx.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/end-good.webp?url
var end_good_default = new URL("end-good-BvSVXLMK.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/end-hard-800.webp?url
var end_hard_800_default = new URL("end-hard-800-CtWjWPY2.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/end-hard.webp?url
var end_hard_default = new URL("end-hard-CyY3dFXY.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/end-legendary-800.webp?url
var end_legendary_800_default = new URL("end-legendary-800-BiDr6KTt.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/end-legendary.webp?url
var end_legendary_default = new URL("end-legendary-BViaDK2K.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/fields-800.webp?url
var fields_800_default = new URL("fields-800-CKspZb14.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/fields.webp?url
var fields_default = new URL("fields-Zi60kTYc.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/granary-800.webp?url
var granary_800_default = new URL("granary-800-BnHFEBUR.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/granary.webp?url
var granary_default = new URL("granary-B9ro6I5j.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/harvest-good-800.webp?url
var harvest_good_800_default = new URL("harvest-good-800-N-3Nm-5H.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/harvest-good.webp?url
var harvest_good_default = new URL("harvest-good-CkHwD36-.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/harvest-poor-800.webp?url
var harvest_poor_800_default = new URL("harvest-poor-800-Djgxkr8X.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/harvest-poor.webp?url
var harvest_poor_default = new URL("harvest-poor-CNi9Bmxr.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/leaving-800.webp?url
var leaving_800_default = new URL("leaving-800-CDFII72U.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/leaving.webp?url
var leaving_default = new URL("leaving-DNtwfGgi.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/map-800.webp?url
var map_800_default = new URL("map-800-CIdgJuD0.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/map.webp?url
var map_default = new URL("map-urP0f01z.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/market-800.webp?url
var market_800_default = new URL("market-800-Cs40btqa.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/market.webp?url
var market_default = new URL("market-n-FTrLjh.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/newcomers-800.webp?url
var newcomers_800_default = new URL("newcomers-800-C7opefyY.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/newcomers.webp?url
var newcomers_default = new URL("newcomers-BWEDj7r0.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/rats-800.webp?url
var rats_800_default = new URL("rats-800-B6xh2tcL.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/rats.webp?url
var rats_default = new URL("rats-HGcQijps.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/sickness-800.webp?url
var sickness_800_default = new URL("sickness-800-CQUVfnuD.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/sickness.webp?url
var sickness_default = new URL("sickness-C59uyMTe.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/title-800.webp?url
var title_800_default = new URL("title-800-CPimrDYY.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art/scenes/title.webp?url
var title_default = new URL("title-b-pq639U.webp", import.meta.url).href;
//#endregion
//#region src/games/kingdom/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/people/builder.webp": builder_default,
	"./art/people/healer.webp": healer_default,
	"./art/people/ratcatcher.webp": ratcatcher_default,
	"./art/people/reeve.webp": reeve_default,
	"./art/people/steward.webp": steward_default,
	"./art/people/trader.webp": trader_default,
	"./art/rulers/ruler-boy-1-small.webp": ruler_boy_1_small_default,
	"./art/rulers/ruler-boy-1.webp": ruler_boy_1_default,
	"./art/rulers/ruler-boy-2-small.webp": ruler_boy_2_small_default,
	"./art/rulers/ruler-boy-2.webp": ruler_boy_2_default,
	"./art/rulers/ruler-boy-3-small.webp": ruler_boy_3_small_default,
	"./art/rulers/ruler-boy-3.webp": ruler_boy_3_default,
	"./art/rulers/ruler-boy-4-small.webp": ruler_boy_4_small_default,
	"./art/rulers/ruler-boy-4.webp": ruler_boy_4_default,
	"./art/rulers/ruler-girl-1-small.webp": ruler_girl_1_small_default,
	"./art/rulers/ruler-girl-1.webp": ruler_girl_1_default,
	"./art/rulers/ruler-girl-2-small.webp": ruler_girl_2_small_default,
	"./art/rulers/ruler-girl-2.webp": ruler_girl_2_default,
	"./art/rulers/ruler-girl-3-small.webp": ruler_girl_3_small_default,
	"./art/rulers/ruler-girl-3.webp": ruler_girl_3_default,
	"./art/rulers/ruler-girl-4-small.webp": ruler_girl_4_small_default,
	"./art/rulers/ruler-girl-4.webp": ruler_girl_4_default,
	"./art/scenes/city-1-800.webp": city_1_800_default,
	"./art/scenes/city-1.webp": city_1_default,
	"./art/scenes/city-2-800.webp": city_2_800_default,
	"./art/scenes/city-2.webp": city_2_default,
	"./art/scenes/city-3-800.webp": city_3_800_default,
	"./art/scenes/city-3.webp": city_3_default,
	"./art/scenes/city-4-800.webp": city_4_800_default,
	"./art/scenes/city-4.webp": city_4_default,
	"./art/scenes/council-800.webp": council_800_default,
	"./art/scenes/council.webp": council_default,
	"./art/scenes/end-fair-800.webp": end_fair_800_default,
	"./art/scenes/end-fair.webp": end_fair_default,
	"./art/scenes/end-good-800.webp": end_good_800_default,
	"./art/scenes/end-good.webp": end_good_default,
	"./art/scenes/end-hard-800.webp": end_hard_800_default,
	"./art/scenes/end-hard.webp": end_hard_default,
	"./art/scenes/end-legendary-800.webp": end_legendary_800_default,
	"./art/scenes/end-legendary.webp": end_legendary_default,
	"./art/scenes/fields-800.webp": fields_800_default,
	"./art/scenes/fields.webp": fields_default,
	"./art/scenes/granary-800.webp": granary_800_default,
	"./art/scenes/granary.webp": granary_default,
	"./art/scenes/harvest-good-800.webp": harvest_good_800_default,
	"./art/scenes/harvest-good.webp": harvest_good_default,
	"./art/scenes/harvest-poor-800.webp": harvest_poor_800_default,
	"./art/scenes/harvest-poor.webp": harvest_poor_default,
	"./art/scenes/leaving-800.webp": leaving_800_default,
	"./art/scenes/leaving.webp": leaving_default,
	"./art/scenes/map-800.webp": map_800_default,
	"./art/scenes/map.webp": map_default,
	"./art/scenes/market-800.webp": market_800_default,
	"./art/scenes/market.webp": market_default,
	"./art/scenes/newcomers-800.webp": newcomers_800_default,
	"./art/scenes/newcomers.webp": newcomers_default,
	"./art/scenes/rats-800.webp": rats_800_default,
	"./art/scenes/rats.webp": rats_default,
	"./art/scenes/sickness-800.webp": sickness_800_default,
	"./art/scenes/sickness.webp": sickness_default,
	"./art/scenes/title-800.webp": title_800_default,
	"./art/scenes/title.webp": title_default
});
var file = (group, name) => FILES[`./art/${group}/${name}.webp`];
/** A place picture: the full-size one and a smaller copy for phones (either may be missing). */
function sceneArt(id) {
	const wide = file("scenes", id);
	return {
		wide,
		small: file("scenes", `${id}-800`) ?? wide
	};
}
var personArt = (who) => file("people", who);
var rulerArt = (look) => file("rulers", look);
var rulerThumb = (look) => file("rulers", `${look}-small`) ?? rulerArt(look);
/** Who's who at court. */
var PEOPLE = {
	steward: {
		name: "Hale",
		title: "Hale the steward"
	},
	reeve: {
		name: "Marigold",
		title: "Marigold the reeve"
	},
	ratcatcher: {
		name: "Nettle",
		title: "Nettle the rat catcher"
	},
	trader: {
		name: "Quince",
		title: "Quince the trader"
	},
	healer: {
		name: "Rowan",
		title: "Rowan the healer"
	},
	builder: {
		name: "Bram",
		title: "Bram the builder"
	}
};
/**
* Where each place is drawn on the valley map, as percentages from the top-left (docs/kingdom-art/map-spots.json,
* read off the chosen painting).
*/
var MAP_SPOTS = {
	council: [50, 54],
	market: [33, 66],
	granary: [63, 44],
	fields: [27, 37],
	gate: [66, 78]
};
//#endregion
//#region src/games/kingdom/Stage.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* The picture window at the top of a screen: the place's painting (or a colour wash in its colours until the painting
* arrives), with people standing in it. The painting is a CSS background, so it is decoration only; the people keep
* their own names.
*/
function Stage({ scene, children, size = "normal", label }) {
	const art = sceneArt(scene);
	const style = art.wide ? {
		"--kk-wide": `url("${art.wide}")`,
		"--kk-small": `url("${art.small}")`
	} : {};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `kk-stage kk-stage--${scene} kk-stage--${size}${art.wide ? " has-art" : ""}`,
		style,
		role: label ? "img" : void 0,
		"aria-label": label,
		children
	});
}
/** Someone at court, standing in the stage (on the right). Nothing until the picture arrives. */
function Courtier({ who, side = "right" }) {
	const src = personArt(who);
	if (!src) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `kk-figure kk-figure--${side} kk-enter`,
		src,
		alt: PEOPLE[who].title,
		decoding: "async",
		draggable: false
	});
}
/** The pupil's ruler, standing in the stage (on the left). */
function Ruler({ look, side = "left" }) {
	const src = rulerArt(look);
	if (!src) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `kk-figure kk-figure--${side} kk-figure--ruler`,
		src,
		alt: "You, the ruler",
		decoding: "async",
		draggable: false
	});
}
//#endregion
//#region src/games/kingdom/Decide.tsx
/**
* The year's decisions, one place at a time: the Market (buy or sell land), the Granary (feed the people), the Fields
* (plant), then a last look over the valley map before the year turns. Every sum on these screens comes from plan()
* in shared/kingdom/engine.ts, the same one the server checks with. The screens show the sums and say kindly what
* will happen; they never say what's "right".
*/
var STEPS = [
	"Market",
	"Granary",
	"Fields",
	"Check"
];
var STEP_SCENES = [
	"market",
	"granary",
	"fields",
	"map"
];
var n$1 = (v) => v.toLocaleString("en-NZ");
/** A number box with − and + buttons. */
function Amount({ label, value, step, onChange, hint }) {
	const id = (0, import_react.useId)();
	const set = (v) => onChange(Math.max(0, Math.min(MOST_TYPED, Math.round(v))));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "kk-amount",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: id,
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kk-amount__row",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "kk-btn kk-btn--step",
						"aria-label": `${step} less`,
						onClick: () => set(value - step),
						disabled: value <= 0,
						children: ["−", step]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id,
						type: "number",
						inputMode: "numeric",
						min: 0,
						max: MOST_TYPED,
						value: Number.isFinite(value) ? value : 0,
						onChange: (e) => set(e.target.value === "" ? 0 : Number(e.target.value)),
						onFocus: (e) => e.target.select()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "kk-btn kk-btn--step",
						"aria-label": `${step} more`,
						onClick: () => set(value + step),
						children: ["+", step]
					})
				]
			}),
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kk-hint",
				children: hint
			})
		]
	});
}
/** The store, before and after this year's choices so far: always on screen while deciding. */
function Ledger({ city, d, boons }) {
	const p = plan(city, d, boons);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
		className: "kk-ledger",
		"aria-label": "Your plans so far",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Grain now: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(city.grain) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				"Land: ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(p.landAfter) }),
				" acres"
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Food: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(d.feed) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Seed: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(p.seed) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: p.grainAfterSeed < 0 ? "kk-ledger__short" : "",
				children: ["Grain left: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(p.grainAfterSeed) })]
			})
		]
	});
}
function Decide({ city, d, setD, boons, step, setStep, look, onDone, busy, problem, heading }) {
	const p = plan(city, d, boons);
	const wrong = problemWith(city, d, boons);
	const name = STEPS[step];
	const traderOn = boons.includes("trader");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "kk-screen",
		"aria-labelledby": "kk-step-title",
		children: [
			step === 3 && sceneArt("map").wide ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kk-map",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "kk-step-title",
					className: "kk-sign",
					ref: heading,
					tabIndex: -1,
					children: "The valley: ready to end the year?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-map__paper",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
						media: "(max-width: 900px)",
						srcSet: sceneArt("map").small
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: sceneArt("map").wide,
						alt: "A map of the valley around Riverstone",
						draggable: false
					})] }), [
						"market",
						"granary",
						"fields"
					].map((place, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "kk-map-spot",
						style: {
							left: `${MAP_SPOTS[place][0]}%`,
							top: `${MAP_SPOTS[place][1]}%`
						},
						onClick: () => setStep(i),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: STEPS[i] })
					}, place))]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Stage, {
				scene: STEP_SCENES[step],
				size: "short",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "kk-step-title",
						className: "kk-sign",
						ref: heading,
						tabIndex: -1,
						children: step === 3 ? "The valley: ready to end the year?" : `The ${name}`
					}),
					step === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Courtier, { who: "trader" }),
					step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Courtier, { who: "reeve" }),
					step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ruler, {
						look,
						side: "right"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "kk-steps",
				"aria-label": "This year's plans",
				children: STEPS.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "kk-btn kk-btn--tab",
					"aria-current": i === step ? "step" : void 0,
					onClick: () => setStep(i),
					children: [
						i + 1,
						". ",
						s
					]
				}) }, s))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kk-panel kk-decide",
				children: [
					step === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "kk-lead",
							children: [
								"Land costs ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.buyPrice }),
								" bushels an acre to buy",
								traderOn ? " (Quince got you a better price)" : "",
								", and sells for ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.sellPrice }),
								". You can buy or sell this year, not both."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "kk-two",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Amount, {
								label: "Acres to buy",
								value: d.buy,
								step: 10,
								onChange: (v) => setD({
									...d,
									buy: v,
									sell: v > 0 ? 0 : d.sell
								}),
								hint: d.buy > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									n$1(d.buy),
									" × ",
									p.buyPrice,
									" = ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(d.buy * p.buyPrice) }),
									" bushels"
								] }) : "Leave at 0 to keep your land."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Amount, {
								label: "Acres to sell",
								value: d.sell,
								step: 10,
								onChange: (v) => setD({
									...d,
									sell: v,
									buy: v > 0 ? 0 : d.buy
								}),
								hint: d.sell > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									n$1(d.sell),
									" × ",
									p.sellPrice,
									" = ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(d.sell * p.sellPrice) }),
									" bushels for the store"
								] }) : `The city owns ${n$1(city.land)} acres.`
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"The store will have ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(p.grainAfterLand) }),
							" bushels and the city ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(p.landAfter) }),
							" acres."
						] })
					] }),
					step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "kk-lead",
							children: [
								"Each person eats ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: 20 }),
								" bushels a year. ",
								n$1(city.people),
								" × ",
								20,
								" = ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(p.feedEveryone) }),
								" bushels feeds everyone."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Amount, {
							label: "Bushels to feed the people",
							value: d.feed,
							step: 100,
							onChange: (v) => setD({
								...d,
								feed: v
							}),
							hint: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								n$1(d.feed),
								" ÷ ",
								20,
								" feeds ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(p.fed) }),
								" ",
								p.fed === 1 ? "person" : "people",
								"."
							] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "kk-actions",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "kk-btn",
								onClick: () => setD({
									...d,
									feed: Math.max(0, Math.min(p.feedEveryone, p.grainAfterLand))
								}),
								children: "Feed everyone"
							})
						}),
						p.hungry > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "kk-warn",
							role: "status",
							children: [
								"Only ",
								n$1(p.fed),
								" of ",
								n$1(city.people),
								" people will be fed, so ",
								n$1(p.hungry),
								" will go hungry and leave.",
								p.hungry > .45 * city.people && (city.warned ? " That many leaving would end your reign!" : " That many leaving would worry the people.")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Grain left in the store: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(p.grainAfterFood) }),
							"."
						] })
					] }),
					step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "kk-lead",
							children: [
								"One bushel of seed plants ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: 2 }),
								" acres, and one person can farm ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: 10 }),
								" acres. You have ",
								n$1(p.landAfter),
								" acres and ",
								n$1(city.people),
								" people (",
								n$1(city.people),
								" × ",
								10,
								" = ",
								n$1(city.people * 10),
								" acres)."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Amount, {
							label: "Acres to plant",
							value: d.plant,
							step: 50,
							onChange: (v) => setD({
								...d,
								plant: v
							}),
							hint: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								n$1(d.plant),
								" ÷ ",
								2,
								" = ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(p.seed) }),
								" bushels of seed, and ",
								n$1(p.farmers),
								" farmers."
							] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "kk-actions",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "kk-btn",
								onClick: () => setD({
									...d,
									plant: p.plantMost
								}),
								children: [
									"Plant all you can (",
									n$1(p.plantMost),
									")"
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Grain left after seed: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(p.grainAfterSeed) }),
							"."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "kk-tip",
							children: "Hale’s tip: keep some grain in the store in case of a poor harvest or rats."
						})
					] }),
					step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "kk-report",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: d.buy > 0 ? `Buy ${n$1(d.buy)} acres for ${n$1(d.buy * p.buyPrice)} bushels.` : d.sell > 0 ? `Sell ${n$1(d.sell)} acres for ${n$1(d.sell * p.sellPrice)} bushels.` : "Keep the land as it is." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"Feed the people ",
									n$1(d.feed),
									" bushels: ",
									p.hungry > 0 ? `${n$1(p.fed)} of ${n$1(city.people)} fed.` : "everyone fed."
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"Plant ",
									n$1(d.plant),
									" acres with ",
									n$1(p.seed),
									" bushels of seed."
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"The store keeps ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n$1(Math.max(0, p.grainAfterSeed)) }),
									" bushels."
								] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "kk-tip",
							children: "Hale’s tip: keep some grain in the store in case of a poor harvest or rats."
						}),
						wrong && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "kk-warn",
							role: "alert",
							children: PROBLEM_TEXT[wrong]
						})
					] }),
					problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kk-warn",
						role: "alert",
						children: problem
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ledger, {
						city,
						d,
						boons
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kk-actions",
						children: [
							step > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "kk-btn",
								onClick: () => setStep(step - 1),
								children: "Back"
							}),
							step < 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "kk-btn kk-btn--hot",
								onClick: () => setStep(step + 1),
								children: ["Next: ", STEPS[step + 1]]
							}),
							step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "kk-btn kk-btn--hot",
								onClick: onDone,
								disabled: busy || wrong !== null,
								children: busy ? "The year is turning…" : "End the year"
							})
						]
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/kingdom/factText.ts
function factText(q, answer) {
	const money = q.parts.includes("$");
	const shown = q.choiceLabels?.[answer] ?? (money ? answer.toFixed(2) : String(answer));
	return q.parts.map((p) => p.includes("?") ? p.replace("?", shown) : p).join(money ? "" : " ");
}
//#endregion
//#region src/games/kingdom/HowToPlay.tsx
/**
* How to play, in plain words. Every number comes from shared/kingdom/config.ts, so changing a rule changes this page.
*/
function HowToPlayBody() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "kk-howto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Your job" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Rule the river city of Riverstone for ",
				10,
				" years. You start with ",
				START.people + START.newcomers,
				" people, ",
				START.grain.toLocaleString("en-NZ"),
				" bushels of grain and",
				" ",
				START.land.toLocaleString("en-NZ"),
				" acres of land. Keep your people fed and help the city grow."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Each year" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "The steward’s report" }), " tells you what happened last year."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "The council:" }),
					" ",
					3,
					" advisers each ask you a maths question. A right answer wins their boon for the year. A wrong answer just means no boon: you never lose anything."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "The Market:" }),
					" buy or sell land. Land costs ",
					17,
					" to ",
					26,
					" bushels an acre, and the price changes every year."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "The Granary:" }),
					" each person eats ",
					20,
					" bushels a year. People who aren’t fed go hungry and leave the city."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "The Fields:" }),
					" one bushel of seed plants ",
					2,
					" acres, and one person can farm ",
					10,
					" acres. Each acre grows 1 to ",
					5,
					" bushels."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The council’s boons" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Marigold the reeve:" }),
					" ",
					1,
					" more bushel from every acre at harvest."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Nettle the rat catcher:" }), " no rats in the granary."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Quince the trader:" }),
					" land ",
					2,
					" bushels an acre cheaper to buy, and ",
					2,
					" more when you sell."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Rowan the healer:" }), " no sickness."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Bram the builder:" }),
					" ",
					"half as many again",
					" new people come to live here."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Watch out for" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Rats" }), " sometimes get into the granary and eat some of the grain."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Sickness" }), " sometimes comes, and half the people leave until it passes."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"If more than ",
					Math.round(HUNGRY_LIMIT * 100),
					"% of the people go hungry in one year, they warn you. If it happens again, they ask for a new ruler and your reign ends."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "How your reign is remembered" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [RATINGS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [r.name, ":"] }),
				" on average no more than ",
				r.hungryAtMost,
				"% went hungry each year, and at least ",
				r.peopleAtLeast,
				" people at the end."
			] }, r.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [HARD_TIMES.name, ":"] }), " anything else, or a reign that ended early."] })] })
		]
	});
}
//#endregion
//#region src/games/kingdom/KingdomPlay.tsx
/**
* Kingdom Keeper (docs/KINGDOM-PLAN.md): rule Riverstone for ten years. Each year the steward reports, three advisers
* each ask a maths question (a right answer wins their boon), and the ruler buys or sells land, feeds the people and
* plants. The server keeps the reign and turns every year (shared/kingdom/server.ts); these screens only show it.
*/
var n = (v) => v.toLocaleString("en-NZ");
var plural = (count, one, many) => `${n(count)} ${count === 1 ? one : many}`;
/** What each adviser's boon does, said by the adviser and on the year's cards. */
var BOONS = {
	reeve: {
		ask: "Answer me this, and I’ll bring in a bigger harvest: one more bushel from every acre this year.",
		won: "Marigold’s farmers brought in one more bushel from every acre.",
		short: "a bigger harvest"
	},
	ratcatcher: {
		ask: "Answer me this, and my terrier and I will keep the rats out of the granary this year.",
		won: "Nettle and her terrier kept the rats out of the granary.",
		short: "no rats"
	},
	trader: {
		ask: "Answer me this, and I’ll get you a better price for land this year: 2 bushels an acre.",
		won: "Quince got you a better price for land.",
		short: "a better land price"
	},
	healer: {
		ask: "Answer me this, and I’ll keep sickness away from Riverstone this year.",
		won: "Rowan’s medicine kept sickness away.",
		short: "no sickness"
	},
	builder: {
		ask: "Answer me this, and I’ll build new houses so more families come to live here.",
		won: "Bram’s new houses brought more families to Riverstone.",
		short: "more newcomers"
	}
};
var WARNING = "The people are worried: too many went hungry. If it happens again, they will ask for a new ruler.";
var EMPTY = {
	buy: 0,
	sell: 0,
	feed: 0,
	plant: 0
};
/** The painted cards for what happened as the year turned, from the steward's new report. */
function yearCards(city) {
	const r = city.report;
	const cards = [];
	const boonLines = r.boons.map((b) => BOONS[b].won);
	cards.push(r.harvested === 0 ? {
		scene: "harvest-poor",
		title: "No harvest",
		lines: ["Nothing was planted, so there was nothing to bring in."]
	} : {
		scene: r.harvestPerAcre >= 4 ? "harvest-good" : r.harvestPerAcre <= 2 ? "harvest-poor" : "fields",
		title: r.harvestPerAcre >= 4 ? "A golden harvest!" : r.harvestPerAcre <= 2 ? "A poor harvest" : "The harvest is in",
		lines: [`The fields gave ${plural(r.harvestPerAcre, "bushel", "bushels")} an acre: ${n(r.harvested)} bushels in all.`, ...boonLines.filter((l) => l.startsWith("Marigold"))]
	});
	if (r.ratsAte > 0) cards.push({
		scene: "rats",
		title: "Rats in the granary!",
		lines: [`Rats got in and ate ${n(r.ratsAte)} bushels.`]
	});
	else if (r.boons.includes("ratcatcher")) cards.push({
		scene: "granary",
		title: "No rats this year",
		lines: [BOONS.ratcatcher.won]
	});
	if (r.hungry > 0) cards.push({
		scene: "leaving",
		title: r.warning ? "The people are worried" : "Hungry families leave",
		lines: [`${plural(r.hungry, "person", "people")} went hungry and left the city.`, ...r.warning ? [WARNING] : []]
	});
	if (r.newcomers > 0) cards.push({
		scene: "newcomers",
		title: "Newcomers arrive",
		lines: [`${plural(r.newcomers, "person", "people")} came to live in Riverstone.`, ...boonLines.filter((l) => l.startsWith("Bram"))]
	});
	if (r.sickness) cards.push({
		scene: "sickness",
		title: "Sickness came",
		lines: [`${plural(r.sickLeft, "person", "people")} left the city until the sickness passed.`]
	});
	else if (r.boons.includes("healer")) cards.push({
		scene: "sickness",
		title: "Sickness kept away",
		lines: [BOONS.healer.won]
	});
	if (city.status === "ended") cards.push({
		scene: "end-hard",
		title: "The people ask for a new ruler",
		lines: city.people > 0 ? ["Too many people went hungry again, so the city asked for a new ruler. Your reign ends here."] : ["Everyone has left Riverstone. Your reign ends here."]
	});
	return cards;
}
/** The steward's report for the year now starting. */
function reportLines(city) {
	const r = city.report;
	const out = [];
	if (r.year === 1) out.push("Welcome, ruler! Here is how Riverstone stands as your reign begins.");
	if (r.hungry > 0) out.push(`${plural(r.hungry, "person", "people")} went hungry and left the city.`);
	if (r.warning) out.push(WARNING);
	if (r.newcomers > 0) out.push(`${plural(r.newcomers, "person", "people")} came to live here.`);
	if (r.sickness) out.push(`Sickness came: ${plural(r.sickLeft, "person", "people")} left until it passed.`);
	out.push(`Riverstone has ${plural(city.people, "person", "people")} and owns ${n(city.land)} acres of land.`);
	out.push(`The harvest was ${plural(r.harvestPerAcre, "bushel", "bushels")} an acre, ${n(r.harvested)} bushels in all.`);
	if (r.ratsAte > 0) out.push(`Rats ate ${n(r.ratsAte)} bushels.`);
	out.push(`There are ${n(city.grain)} bushels of grain in the granary.`);
	out.push(`Land is selling for ${n(city.price)} bushels an acre.`);
	return out;
}
function Status({ city }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
		className: "kk-status",
		"aria-label": "Riverstone now",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				"Year ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: city.year }),
				" of ",
				10
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["People ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n(city.people) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Grain ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n(city.grain) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				"Land ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n(city.land) }),
				" acres"
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Land price ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: city.price })] })
		]
	});
}
function KingdomPlay({ backend = liveKingdom }) {
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [reign, setReign] = (0, import_react.useState)(null);
	const [record, setRecord] = (0, import_react.useState)(null);
	const [pointsLeft, setPointsLeft] = (0, import_react.useState)(0);
	const [look, setLook] = (0, import_react.useState)(LOOKS[0]);
	const [d, setD] = (0, import_react.useState)(EMPTY);
	const [skipped, setSkipped] = (0, import_react.useState)([]);
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [problem, setProblem] = (0, import_react.useState)(null);
	const heading = (0, import_react.useRef)(null);
	const load = (0, import_react.useCallback)(async () => {
		setScreen({ kind: "loading" });
		try {
			const r = await backend.send({ action: "load" });
			setRecord(r.record);
			setPointsLeft(r.pointReignsLeft);
			setReign(r.reign);
			if (r.reign) {
				setLook(r.reign.look);
				setD(EMPTY);
				setSkipped([]);
				setScreen({ kind: "report" });
			} else setScreen({ kind: "start" });
		} catch (e) {
			setScreen({
				kind: "problem",
				message: e.message
			});
		}
	}, [backend]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const where = screen.kind === "decide" ? `decide-${screen.step}` : screen.kind === "turns" ? `turns-${screen.at}` : screen.kind;
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
	}, [where]);
	async function begin() {
		setBusy(true);
		setProblem(null);
		try {
			const r = await backend.send({
				action: "start",
				look
			});
			setReign(r.reign);
			setD(EMPTY);
			setSkipped([]);
			setScreen({ kind: "report" });
		} catch (e) {
			setProblem(e.message);
		} finally {
			setBusy(false);
		}
	}
	async function endYear() {
		if (!reign) return;
		setBusy(true);
		setProblem(null);
		try {
			const r = await backend.send({
				action: "decide",
				reign: reign.id,
				year: reign.city.year,
				decisions: d
			});
			setReign(r.reign);
			setD(EMPTY);
			setSkipped([]);
			if (r.already) setScreen({ kind: "report" });
			else setScreen({
				kind: "turns",
				cards: yearCards(r.reign.city),
				at: 0
			});
		} catch (e) {
			const err = e;
			if (err.code === "gone") load();
			else setProblem(err.message);
		} finally {
			setBusy(false);
		}
	}
	const council = reign?.council && reign.council.year === reign.city.year ? reign.council : null;
	const nextSlot = council ? council.questions.findIndex((q) => !council.answered[String(q.slot)] && !skipped.includes(q.slot)) : -1;
	const boons = council ? council.advisers.filter((_, slot) => council.answered[String(slot)]?.right) : [];
	async function answer(slot, value, ms) {
		if (!reign || !council) throw new Error("That question has gone.");
		const r = await backend.send({
			action: "answer",
			reign: reign.id,
			year: reign.city.year,
			slot,
			value,
			ms: Math.round(ms)
		});
		setReign((old) => old?.council ? {
			...old,
			council: {
				...old.council,
				answered: {
					...old.council.answered,
					[String(slot)]: {
						right: r.right,
						answer: r.answer
					}
				}
			}
		} : old);
		const q = council.questions[slot];
		return {
			correct: r.right,
			fact: factText(q, r.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: r.answer,
			...r.right ? { reward: `Boon won: ${BOONS[council.advisers[slot]].short}!` } : {}
		};
	}
	const title = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "kk-top",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Kingdom Keeper" }), backend.trial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "kk-trial",
			children: "Trial: saved on this browser only, no points"
		})]
	});
	const footer = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "kk-foot",
		children: [
			screen.kind !== "howto" && screen.kind !== "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "kk-btn kk-btn--quiet",
				onClick: () => setScreen({
					kind: "howto",
					back: screen
				}),
				children: "How to play"
			}),
			reign && reign.city.status === "playing" && (screen.kind === "report" || screen.kind === "council") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "kk-btn kk-btn--quiet",
				onClick: () => setScreen({ kind: "start" }),
				children: "Start a new reign"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kk-credits",
				children: "Based on the rules of Hamurabi (1968–73, public domain). Pictures made for this game (see CREDITS)."
			})
		]
	});
	let body = null;
	if (screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "kk-panel",
		role: "status",
		children: "Opening the gates of Riverstone…"
	});
	if (screen.kind === "problem") body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "kk-panel",
		"aria-labelledby": "kk-problem",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "kk-problem",
				ref: heading,
				tabIndex: -1,
				children: "Riverstone is closed for now"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: screen.message }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "kk-btn kk-btn--hot",
				onClick: () => void load(),
				children: "Try again"
			})
		]
	});
	if (screen.kind === "howto") body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "kk-panel",
		"aria-labelledby": "kk-howto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "kk-howto",
				ref: heading,
				tabIndex: -1,
				children: "How to play"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlayBody, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "kk-btn kk-btn--hot",
				onClick: () => setScreen(screen.back),
				children: "Back"
			})
		]
	});
	if (screen.kind === "start") {
		const open = reign && reign.city.status === "playing";
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "kk-screen",
			"aria-labelledby": "kk-start",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stage, {
				scene: "title",
				size: "tall",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "kk-start",
					className: "kk-sign",
					ref: heading,
					tabIndex: -1,
					children: "Riverstone needs a ruler"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kk-panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "kk-lead",
						children: [
							"Rule the river city of Riverstone for ",
							10,
							" years. Each year your council asks you a question or two, and you decide how much land to buy or sell, how much grain to feed your people and how many acres to plant. Keep everyone fed and the city growing!"
						]
					}),
					record && (record.reigns > 0 || record.best > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "kk-soft",
						children: [
							"Reigns finished: ",
							record.reigns,
							". Legendary reigns: ",
							record.legendary,
							". Biggest city: ",
							plural(record.best, "person", "people"),
							"."
						]
					}),
					!backend.trial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kk-soft",
						children: pointsLeft > 0 ? `Reigns that give points today: ${pointsLeft}.` : "You’ve had today’s points. You can still play!"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Choose your ruler" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "kk-looks",
						role: "group",
						"aria-label": "Rulers",
						children: LOOKS.map((l, i) => {
							const src = rulerThumb(l);
							const label = `Ruler ${i + 1}`;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "kk-look",
								"aria-pressed": look === l,
								"aria-label": label,
								onClick: () => setLook(l),
								children: src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src,
									alt: "",
									decoding: "async"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })
							}, l);
						})
					}),
					open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "kk-warn",
						children: [
							"Starting a new reign ends the one you are playing now (year ",
							reign.city.year,
							")."
						]
					}),
					problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kk-warn",
						role: "alert",
						children: problem
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kk-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "kk-btn kk-btn--hot kk-btn--big",
							onClick: () => void begin(),
							disabled: busy,
							children: busy ? "Opening the gates…" : "Begin your reign"
						}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "kk-btn",
							onClick: () => setScreen({ kind: "report" }),
							children: "Carry on your reign"
						})]
					})
				]
			})]
		});
	}
	if (reign && screen.kind === "report") {
		const city = reign.city;
		const toCouncil = nextSlot >= 0;
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "kk-screen",
			"aria-labelledby": "kk-report",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Stage, {
					scene: `city-${citySize(city.people)}`,
					size: "tall",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "kk-report",
							className: "kk-sign",
							ref: heading,
							tabIndex: -1,
							children: [
								"Year ",
								city.year,
								": the steward’s report"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ruler, { look: reign.look }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Courtier, { who: "steward" })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, { city }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "kk-soft",
							children: [PEOPLE.steward.title, " opens the big ledger:"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "kk-report",
							children: reportLines(city).map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "kk-actions",
							children: toCouncil ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "kk-btn kk-btn--hot kk-btn--big",
								onClick: () => setScreen({ kind: "council" }),
								children: "Meet your council"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "kk-btn kk-btn--hot kk-btn--big",
								onClick: () => setScreen({
									kind: "decide",
									step: 0
								}),
								children: "Make this year’s plans"
							})
						})
					]
				})
			]
		});
	}
	if (reign && screen.kind === "council") {
		const adviser = council && nextSlot >= 0 ? council.advisers[nextSlot] : null;
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "kk-screen",
			"aria-labelledby": "kk-council",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Stage, {
					scene: "council",
					size: "tall",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "kk-council",
							className: "kk-sign",
							ref: heading,
							tabIndex: -1,
							children: adviser ? PEOPLE[adviser].title : "The council has spoken"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ruler, { look: reign.look }),
						adviser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Courtier, { who: adviser }, adviser)
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, { city: reign.city }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-panel",
					children: [council && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "kk-council",
						"aria-label": "This year's council",
						children: council.advisers.map((a, slot) => {
							const done = council.answered[String(slot)];
							const state = done ? done.right ? "won" : "missed" : skipped.includes(slot) ? "skipped" : slot === nextSlot ? "now" : "waiting";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: `kk-council__item kk-council__item--${state}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: PEOPLE[a].name }),
									": ",
									BOONS[a].short,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "kk-council__state",
										children: {
											won: " (boon won!)",
											missed: " (no boon this year)",
											skipped: " (skipped)",
											now: " (asking now)",
											waiting: ""
										}[state]
									})
								]
							}, a);
						})
					}), adviser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "kk-lead",
						children: [
							"“",
							BOONS[adviser].ask,
							"”"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kk-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "kk-btn kk-btn--hot kk-btn--big",
							onClick: () => setAsking(nextSlot),
							children: "Hear the question"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "kk-btn",
							onClick: () => setSkipped((s) => [...s, nextSlot]),
							children: "Not this year"
						})]
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kk-lead",
						children: boons.length ? `Your boons this year: ${boons.map((b) => BOONS[b].short).join(", ")}.` : "No boons this year. Your city carries on just the same."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "kk-actions",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "kk-btn kk-btn--hot kk-btn--big",
							onClick: () => setScreen({
								kind: "decide",
								step: 0
							}),
							children: "Make this year’s plans"
						})
					})] })]
				}),
				asking !== null && council && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
					question: {
						...council.questions[asking],
						id: council.questions[asking].slot
					},
					title: `${PEOPLE[council.advisers[asking]].title} asks`,
					note: `A right answer wins ${BOONS[council.advisers[asking]].short}.`,
					spot: "Council",
					onSubmit: (value, ms) => answer(asking, value, ms),
					onDone: () => setAsking(null),
					onClose: () => {
						setSkipped((s) => [...s, asking]);
						setAsking(null);
					},
					closeLabel: "Not this year"
				})
			]
		});
	}
	if (reign && screen.kind === "decide") body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, { city: reign.city }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Decide, {
		city: reign.city,
		d,
		setD,
		boons,
		step: screen.step,
		setStep: (step) => {
			setProblem(null);
			setScreen({
				kind: "decide",
				step
			});
		},
		look: reign.look,
		onDone: () => void endYear(),
		busy,
		problem,
		heading
	})] });
	if (reign && screen.kind === "turns") {
		const card = screen.cards[screen.at];
		const last = screen.at === screen.cards.length - 1;
		const over = reign.city.status !== "playing";
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "kk-screen",
			"aria-labelledby": "kk-turn",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stage, {
				scene: card.scene,
				size: "tall",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "kk-turn",
					className: "kk-sign",
					ref: heading,
					tabIndex: -1,
					children: card.title
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kk-panel kk-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "kk-soft",
						children: [
							"The end of year ",
							over && reign.city.status === "done" ? 10 : reign.city.report.year - 1,
							screen.cards.length > 1 ? ` (${screen.at + 1} of ${screen.cards.length})` : ""
						]
					}),
					card.lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kk-lead",
						children: line
					}, line)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "kk-actions",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "kk-btn kk-btn--hot kk-btn--big",
							onClick: () => last ? setScreen(over ? { kind: "end" } : { kind: "report" }) : setScreen({
								...screen,
								at: screen.at + 1
							}),
							children: last ? over ? "See how your reign is remembered" : `On to year ${reign.city.year}` : "Next"
						})
					})
				]
			})]
		});
	}
	if (reign && screen.kind === "end") {
		const city = reign.city;
		const rating = reign.rating ?? "hard";
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "kk-screen",
			"aria-labelledby": "kk-end",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stage, {
				scene: `end-${rating}`,
				size: "tall",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "kk-end",
					className: "kk-sign",
					ref: heading,
					tabIndex: -1,
					children: ratingName(rating)
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kk-panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kk-lead",
						children: {
							legendary: "A legendary reign! Riverstone will tell stories about you for a hundred years.",
							good: "A good reign. The people of Riverstone are glad you were their ruler.",
							fair: "A fair reign, with some hard years. The city is still standing.",
							hard: city.status === "ended" ? "Your reign ended early. Every ruler learns something: try again!" : "Hard times. Many people went hungry. Try again and feed everyone!"
						}[rating]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "kk-summary",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Years ruled" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: city.hungryPct.length })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "People at the end" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: n(city.people) })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Land" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [n(city.land), " acres"] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Went hungry each year, on average" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [Math.round(averageHungry(city)), "%"] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Grain in the granary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: n(city.grain) })] }),
							!backend.trial && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Points" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: reign.points ?? 0 })] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "kk-fold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "How reigns are remembered" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [RATINGS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: r.name }),
							": on average no more than ",
							r.hungryAtMost,
							"% went hungry each year, and at least ",
							r.peopleAtLeast,
							" people at the end."
						] }, r.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: HARD_TIMES.name }), ": anything else, or a reign that ended early."] })] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "kk-actions",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "kk-btn kk-btn--hot kk-btn--big",
							onClick: () => {
								setReign(null);
								load();
							},
							children: "Rule again"
						})
					})
				]
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "kk",
		children: [
			title,
			body,
			footer
		]
	});
}
//#endregion
export { KingdomPlay };
