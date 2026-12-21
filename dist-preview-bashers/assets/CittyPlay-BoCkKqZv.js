import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Hl as CittyError, Vl as liveCitty } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { An as Vector3, Bt as OctahedronGeometry, Cn as TorusGeometry, Ct as LoadingManager, E as ConeGeometry, Et as MathUtils, F as DirectionalLight, Ft as NearestFilter, G as FogExp2, Gt as PointLight, Ht as PerspectiveCamera, In as QuestionModal, It as NearestMipmapLinearFilter, Kt as Points, Nt as MeshStandardMaterial, Ot as Mesh, Q as IcosahedronGeometry, Wt as PlaneGeometry, Y as Group, Yt as Quaternion, Z as HemisphereLight, _ as BufferGeometry, _n as Sprite, an as SRGBColorSpace, g as BufferAttribute, h as BoxGeometry, in as RingGeometry, k as CylinderGeometry, kn as Vector2, kt as MeshBasicMaterial, l as WebGLRenderer, mn as SphereGeometry, qt as PointsMaterial, rn as RepeatWrapping, sn as Scene, v as CanvasTexture, vn as SpriteMaterial, vt as LinearMipmapLinearFilter, w as Color, x as CircleGeometry, z as Euler } from "./index-BBKM3kX_.js";
import { t as GLTFLoader } from "./GLTFLoader-Bguxhp6F.js";
//#region shared/citty/rules.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/** The six spells, one per teacher (Hollow Jack coaches: practise any spell you know at his dummy). */
var SPELLS = [
	{
		school: "spark",
		name: "Spark of Ten",
		icon: "✨",
		colour: "#ffb347",
		teacher: "owl",
		base: 3,
		teach: "Hoo-hoo! Spark of Ten is a quick golden flash. Every young magician starts here."
	},
	{
		school: "frost",
		name: "Shadow Fade",
		icon: "❄️",
		colour: "#60a5fa",
		teacher: "apothecary",
		base: 4,
		teach: "A pinch of frost dust and the shadows shiver away. That is Shadow Fade!"
	},
	{
		school: "twin",
		name: "Twin Gleam",
		icon: "👯",
		colour: "#f472b6",
		teacher: "tavern",
		base: 4,
		teach: "Twin Gleam! Two sparkles for the price of one. Warm milk not included."
	},
	{
		school: "moon",
		name: "Moon Scale",
		icon: "🌙",
		colour: "#c084fc",
		teacher: "witch",
		base: 5,
		teach: "Moon Scale weighs a monster with moonlight, and moonlight always wins."
	},
	{
		school: "lantern",
		name: "Lantern Bridge",
		icon: "🏮",
		colour: "#fbbf24",
		teacher: "curiosity",
		base: 5,
		teach: "Clack-clack! Lantern Bridge throws a beam of old lamplight. Very antique. Very bright."
	},
	{
		school: "storm",
		name: "Storm Chorus",
		icon: "⚡",
		colour: "#38bdf8",
		teacher: "fishmonger",
		base: 6,
		teach: "Arrr! Storm Chorus calls the sea wind. Hold on to your whiskers!"
	}
];
var spellOf = (school) => SPELLS.find((s) => s.school === school) ?? SPELLS[0];
var spellOfTeacher = (teacher) => SPELLS.find((s) => s.teacher === teacher) ?? null;
/**
* The original's −/+ dial. James, 19 Dec 2026 NZ: one question per cast was too much maths to be fun, so a Normal spell is
* free and maths charges it up, and charging must be really worth it ("make it really worth charging up"):
* Charged = 1 question, ×3 power and +2 Starlight Sparks; Overcharged = 2 in a row, ×5 power and +5 Sparks. A wrong answer
* drops the spell back to Normal power (no bonus) instead of fizzling.
*/
var DIAL = [
	{
		id: "normal",
		name: "Normal",
		questions: 0,
		times: 1,
		sparks: 0
	},
	{
		id: "charged",
		name: "Charged",
		questions: 1,
		times: 3,
		sparks: 2
	},
	{
		id: "over",
		name: "Overcharged",
		questions: 2,
		times: 5,
		sparks: 5
	}
];
var dialOf = (id) => DIAL.find((d) => d.id === id) ?? DIAL[0];
/** Collar level: 1 in Chapter 1, 2 in Chapter 2, 3 when Lumia is free. Spells and monsters grow with it. */
var collarTimes = (collar) => Math.max(1, Math.min(3, collar));
/** Spell Power of one cast. `null` affinity: a dummy or a lock. Immune: no effect at all. Weak: double. */
function spellPower(school, dial, collar, affinity = null) {
	if (affinity?.immuneSchools.includes(school)) return 0;
	const weak = affinity?.weakSchools.includes(school) ? 2 : 1;
	return Math.round(spellOf(school).base * dialOf(dial).times * collarTimes(collar) * weak);
}
/** A roaming monster's Life: its base life from the town, grown with the collar. */
var monsterLife = (baseLife, collar) => Math.round(baseLife * collarTimes(collar) * 1.5);
/** Original rule: Power ≥ Life + 2 or ≥ 1.5 × Life is an overkill (bonus Sparks). */
var isOverkill = (power, life) => power >= life + 2 || power >= life * 1.5;
/** Shard guardians (Chapter 1), Bramble Shade (end of Chapter 1) and Lord Umbra (end of Chapter 2). */
var BOSSES = {
	guardian: {
		hp: 12,
		turns: 3,
		mistakes: 2,
		sparks: 3,
		adapts: false
	},
	bramble: {
		hp: 30,
		turns: 5,
		mistakes: 2,
		sparks: 5,
		adapts: true
	},
	umbra: {
		hp: 64,
		turns: 5,
		mistakes: 2,
		sparks: 8,
		adapts: true
	}
};
var SPARKS = {
	monster: 1,
	overkill: 2,
	lock: 2,
	lumia: 2,
	learn: 1
};
function startBoss(boss, collar, known, random = Math.random) {
	const r = BOSSES[boss];
	return {
		boss,
		hp: Math.round(r.hp * (boss === "guardian" ? collarTimes(collar) : 1)),
		turnsLeft: r.turns,
		mistakesLeft: r.mistakes,
		shielded: [],
		weak: r.adapts ? pickWeak(known, [], null, random) : null
	};
}
function pickWeak(known, shielded, last, random) {
	const open = known.filter((s) => !shielded.includes(s) && s !== last);
	if (!open.length) return null;
	return open[Math.floor(random() * open.length) % open.length];
}
/** One cast at a boss: `right` false is a mistake (no damage). Returns the new fight, the damage and the outcome. */
function castAtBoss(f, school, dial, collar, right, known, extra = null, random = Math.random) {
	const next = {
		...f,
		shielded: [...f.shielded],
		turnsLeft: f.turnsLeft - 1
	};
	let damage = 0;
	if (!right) next.mistakesLeft -= 1;
	else if (!f.shielded.includes(school)) {
		damage = spellPower(school, dial, collar, {
			weakSchools: [...extra?.weakSchools ?? [], ...f.weak ? [f.weak] : []],
			immuneSchools: extra?.immuneSchools ?? []
		});
		next.hp = Math.max(0, f.hp - damage);
		if (BOSSES[f.boss].adapts && damage > 0) {
			next.shielded = [school];
			next.weak = pickWeak(known, next.shielded, null, random);
		}
	}
	const outcome = next.hp <= 0 ? "won" : next.mistakesLeft <= 0 || next.turnsLeft <= 0 ? "lost" : "going";
	return {
		fight: next,
		damage,
		outcome
	};
}
var newStory = () => ({
	phase: "prologue",
	collar: 0,
	sparks: 0,
	known: [],
	shards: [],
	locks: [],
	ch2Monsters: 0,
	lumiaDone: false,
	owned: [],
	equipped: {},
	beaten: [],
	beatenEver: 0
});
var SCHOOL_IDS = SPELLS.map((s) => s.school);
var PHASES = [
	"prologue",
	"meet_ollie",
	"collect_shards",
	"coach_lumia",
	"boss_ready",
	"ch2_intro",
	"ch2_break_codes",
	"ch2_boss_ready",
	"done"
];
/** Reads a kept save safely: anything odd falls back to a fresh start for that part. Beaten monsters come back. */
function readStory(raw) {
	const s = newStory();
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return s;
	const r = raw;
	const ids = (v, ok) => Array.isArray(v) ? [...new Set(v.filter((x) => ok.includes(x)))] : [];
	const num = (v, max) => typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;
	if (PHASES.includes(r.phase)) s.phase = r.phase;
	s.collar = num(r.collar, 3);
	s.sparks = num(r.sparks, 99999);
	s.known = ids(r.known, SCHOOL_IDS);
	s.shards = ids(r.shards, [
		"hamlet",
		"docks",
		"west"
	]);
	s.locks = ids(r.locks, [
		"north",
		"docks",
		"west"
	]);
	s.ch2Monsters = num(r.ch2Monsters, 3);
	s.lumiaDone = r.lumiaDone === true;
	s.owned = Array.isArray(r.owned) ? r.owned.filter((x) => typeof x === "string").slice(0, 200) : [];
	if (r.equipped && typeof r.equipped === "object" && !Array.isArray(r.equipped)) {
		for (const [k, v] of Object.entries(r.equipped)) if (typeof v === "string") s.equipped[k] = v;
	}
	s.beatenEver = num(r.beatenEver, 99999);
	return s;
}
/** What the pupil should do next (the quest banner), from the original's objective lines. */
function objective(s) {
	switch (s.phase) {
		case "prologue": return "Ch. 1 · Meet Lumia the Woodland Fairy in the clearing";
		case "meet_ollie": return "Ch. 1 · Learn your first spell from Ollie the Lantern Owl";
		case "collect_shards": return s.known.length < 3 ? `Ch. 1 · Recover the 3 Moon-Lantern Shards (${s.shards.length}/3) · learn spells from the shopkeepers (${s.known.length}/3)` : `Ch. 1 · Recover the 3 Moon-Lantern Shards (${s.shards.length}/3) · follow the compass`;
		case "coach_lumia": return "Ch. 1 · Find Lumia at the Citadel Fountain for her study session";
		case "boss_ready": return "Ch. 1 · Challenge Bramble Shade in the Old Graveyard!";
		case "ch2_intro": return "Ch. 2 · Lumia has been caught! Talk to Ollie";
		case "ch2_break_codes": return `Ch. 2 · Rescue Lumia! Crack Code-Locks (${s.locks.length}/3) and beat shadow monsters (${s.ch2Monsters}/3)`;
		case "ch2_boss_ready": return "Ch. 2 · All codes cracked! Defeat Lord Umbra and rescue Lumia!";
		case "done": return "Lumia is free! Beat monsters for Sparks and dress up at Pip’s Boutique";
	}
}
/** Moves the phase on when its goal is met (after any change). */
function advance(s) {
	const n = { ...s };
	if (n.phase === "collect_shards" && n.shards.length >= 3) n.phase = "coach_lumia";
	if (n.phase === "coach_lumia" && n.lumiaDone) n.phase = "boss_ready";
	if (n.phase === "ch2_break_codes" && n.locks.length >= 3 && n.ch2Monsters >= 3) n.phase = "ch2_boss_ready";
	return n;
}
/** The chapter the town is in (the world's Chapter 2 cage, locks and Lord Umbra appear from 2). */
var chapterOf = (s) => [
	"ch2_intro",
	"ch2_break_codes",
	"ch2_boss_ready",
	"done"
].includes(s.phase) ? 2 : 1;
//#endregion
//#region src/games/citty/art/portraits/barnaby.webp?url
var barnaby_default = new URL("barnaby-Ckv9f62j.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/barnacle.webp?url
var barnacle_default = new URL("barnacle-rD7qMewd.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/bat.webp?url
var bat_default = new URL("bat-Vx03lATy.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/bramble.webp?url
var bramble_default = new URL("bramble-WTsULixI.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/crab.webp?url
var crab_default = new URL("crab-BUgMEnnc.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/gremlin.webp?url
var gremlin_default = new URL("gremlin-pIDExDWw.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/grimelda.webp?url
var grimelda_default = new URL("grimelda-ZwoEsIJe.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/hollowjack.webp?url
var hollowjack_default = new URL("hollowjack-DakHio8I.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/imp.webp?url
var imp_default = new URL("imp-CwDpp357.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/king-crab.webp?url
var king_crab_default = new URL("king-crab-B-Q4TwZG.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/lantern.webp?url
var lantern_default = new URL("lantern-Dnj1Wv7F.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/lumia.webp?url
var lumia_default = new URL("lumia-C5lU5W7i.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/morgana.webp?url
var morgana_default = new URL("morgana-DfODuJYZ.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/ollie.webp?url
var ollie_default = new URL("ollie-CAMmsUsQ.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/pip.webp?url
var pip_default = new URL("pip-CagiXmgA.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/pumpkin.webp?url
var pumpkin_default = new URL("pumpkin-BEHTM-7m.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/rat.webp?url
var rat_default = new URL("rat-CkrH8vPW.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/rattles.webp?url
var rattles_default = new URL("rattles-B4e1rwJc.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/scarecrow.webp?url
var scarecrow_default = new URL("scarecrow-Dj619ZPW.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/slime.webp?url
var slime_default = new URL("slime-DMVmI46x.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/spider.webp?url
var spider_default = new URL("spider-C_GIzA-5.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/portraits/umbra.webp?url
var umbra_default = new URL("umbra-De4DF7Hh.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/scenes/cover-800.webp?url
var cover_800_default = new URL("cover-800-CP0-J-k0.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/scenes/cover.webp?url
var cover_default = new URL("cover-CUgQFbp2.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/portraits/barnaby.webp": barnaby_default,
	"./art/portraits/barnacle.webp": barnacle_default,
	"./art/portraits/bat.webp": bat_default,
	"./art/portraits/bramble.webp": bramble_default,
	"./art/portraits/crab.webp": crab_default,
	"./art/portraits/gremlin.webp": gremlin_default,
	"./art/portraits/grimelda.webp": grimelda_default,
	"./art/portraits/hollowjack.webp": hollowjack_default,
	"./art/portraits/imp.webp": imp_default,
	"./art/portraits/king-crab.webp": king_crab_default,
	"./art/portraits/lantern.webp": lantern_default,
	"./art/portraits/lumia.webp": lumia_default,
	"./art/portraits/morgana.webp": morgana_default,
	"./art/portraits/ollie.webp": ollie_default,
	"./art/portraits/pip.webp": pip_default,
	"./art/portraits/pumpkin.webp": pumpkin_default,
	"./art/portraits/rat.webp": rat_default,
	"./art/portraits/rattles.webp": rattles_default,
	"./art/portraits/scarecrow.webp": scarecrow_default,
	"./art/portraits/slime.webp": slime_default,
	"./art/portraits/spider.webp": spider_default,
	"./art/portraits/umbra.webp": umbra_default,
	"./art/scenes/cover-800.webp": cover_800_default,
	"./art/scenes/cover.webp": cover_default
});
var portrait = (who) => FILES[`./art/portraits/${who}.webp`] ?? null;
//#endregion
//#region src/games/citty/HubButtons.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* Citty fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the hub,
* How to play, Pip's Boutique and the sound switches sit on the town instead (top right).
*/
function HubButtons({ onHelp, onBoutique }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "ct-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "ct-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ct-hbtn__word",
					children: "Hub"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "ct-hbtn",
				onClick: onBoutique,
				"aria-label": "Pip’s Boutique",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🎩"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ct-hbtn__word",
					"aria-hidden": "true",
					children: "Boutique"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "ct-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "ct-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ct-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "ct-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ct-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "ct-hbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "ct-hbtn" })
		]
	});
}
//#endregion
//#region src/games/citty/world/wardrobe.ts
var COSMETIC_CATALOG = [
	{
		id: "witch-hat",
		slot: "hat",
		icon: "🧙",
		name: {
			de: "Sternen-Hexenhut",
			en: "Starlight Witch Hat"
		},
		desc: {
			de: "Spitzer Zauberhut mit goldenem Band",
			en: "Pointy midnight hat with a golden band"
		},
		cost: 2
	},
	{
		id: "flower-crown",
		slot: "hat",
		icon: "🌸",
		name: {
			de: "Blumenkranz",
			en: "Flower Crown"
		},
		desc: {
			de: "Bunter Blütenring für Zauber-Kätzchen",
			en: "Colorful blooming garland around your ears"
		},
		cost: 2
	},
	{
		id: "magic-bow",
		slot: "hat",
		icon: "🎀",
		name: {
			de: "Zauber-Schleife",
			en: "Magic Ribbon Bow"
		},
		desc: {
			de: "Rosa Schleife mit goldenem Funkel-Knoten",
			en: "Pink ribbon bow with a golden sparkle knot"
		},
		cost: 2
	},
	{
		id: "glasses",
		slot: "hat",
		icon: "👓",
		name: {
			de: "Eulen-Lesebrille",
			en: "Owl Reading Glasses"
		},
		desc: {
			de: "Schlaue runde Brille für Mathe-Profis",
			en: "Clever round specs for math pros"
		},
		cost: 3
	},
	{
		id: "crown",
		slot: "hat",
		icon: "👑",
		name: {
			de: "Goldene Katzenkrone",
			en: "Golden Cat Crown"
		},
		desc: {
			de: "Funkelnde Krone mit Zauberjuwel",
			en: "Sparkling royal crown with magic gem"
		},
		cost: 4
	},
	{
		id: "moon-halo",
		slot: "hat",
		icon: "🌙",
		name: {
			de: "Mondlaternen-Heiligenschein",
			en: "Moon-Lantern Halo"
		},
		desc: {
			de: "Schwebender Mondring aus Sternenlicht",
			en: "Floating ring of pure moonlight"
		},
		cost: 5
	},
	{
		id: "cozy-sweater",
		slot: "outfit",
		icon: "🧶",
		name: {
			de: "Kuschel-Pulli",
			en: "Cozy Striped Sweater"
		},
		desc: {
			de: "Warmer rosa-cremefarbener Strickpulli",
			en: "Warm rose-and-cream knitted sweater"
		},
		cost: 2
	},
	{
		id: "star-cape",
		slot: "outfit",
		icon: "🧥",
		name: {
			de: "Sternen-Umhang",
			en: "Starlight Cape"
		},
		desc: {
			de: "Lila Magier-Umhang mit Goldspange",
			en: "Midnight-violet wizard cape with gold clasp"
		},
		cost: 3
	},
	{
		id: "fairy-wings",
		slot: "outfit",
		icon: "🦋",
		name: {
			de: "Glitzer-Feenflügel",
			en: "Shimmer Fairy Wings"
		},
		desc: {
			de: "Flattern sanft genau wie bei Lumia!",
			en: "Flutter softly just like Lumia’s wings!"
		},
		cost: 4
	},
	{
		id: "royal-cloak",
		slot: "outfit",
		icon: "👑",
		name: {
			de: "Königs-Mantel",
			en: "Royal Velvet Cloak"
		},
		desc: {
			de: "Edler rubinroter Mantel mit Goldsaum",
			en: "Regal crimson velvet cloak with gold trim"
		},
		cost: 5
	},
	{
		id: "red-boots",
		slot: "shoes",
		icon: "🥾",
		name: {
			de: "Rote Zauberstiefel",
			en: "Ruby Magic Boots"
		},
		desc: {
			de: "Leuchtend rote Stiefel für alle 4 Pfoten",
			en: "Bright ruby boots for all 4 paws"
		},
		cost: 2
	},
	{
		id: "sparkle-sneakers",
		slot: "shoes",
		icon: "👟",
		name: {
			de: "Glitzer-Sneaker",
			en: "Starlight Sneakers"
		},
		desc: {
			de: "Türkise Flitzer-Schuhe mit weißer Sohle",
			en: "Teal speedy sneakers with crisp white soles"
		},
		cost: 2
	},
	{
		id: "rainbow-socks",
		slot: "shoes",
		icon: "🌈",
		name: {
			de: "Regenbogen-Pfoten",
			en: "Rainbow Paws"
		},
		desc: {
			de: "Vier bunte Pastell-Stiefelchen!",
			en: "Four colorful pastel boots!"
		},
		cost: 3
	},
	{
		id: "gold-slippers",
		slot: "shoes",
		icon: "✨",
		name: {
			de: "Gold-Pantöffelchen",
			en: "Golden Slippers"
		},
		desc: {
			de: "Funkelnde Goldschuhe aus Sternenstaub",
			en: "Gleaming golden stardust slippers"
		},
		cost: 4
	},
	{
		id: "classic",
		slot: "face",
		icon: "😺",
		name: {
			de: "Klassisch (Bernstein)",
			en: "Classic Amber"
		},
		desc: {
			de: "Natürliches Kätzchen-Gesicht mit warmen Augen",
			en: "Natural tabby look with warm amber eyes"
		},
		cost: 0
	},
	{
		id: "starry-eyes",
		slot: "face",
		icon: "🤩",
		name: {
			de: "Sternen-Augen & Bäckchen",
			en: "Starry Eyes & Blush"
		},
		desc: {
			de: "Leuchtend blaue Augen & süße rosa Wangen",
			en: "Glowing aqua eyes & rosy pink cheeks"
		},
		cost: 2
	},
	{
		id: "calico-cute",
		slot: "face",
		icon: "😻",
		name: {
			de: "Glückskatze (Wimpern)",
			en: "Calico Cutie"
		},
		desc: {
			de: "Smaragd-Augen, Wimpern & Schneefleck",
			en: "Emerald eyes, cute lashes & snowy tuft"
		},
		cost: 2
	},
	{
		id: "cool-shades",
		slot: "face",
		icon: "😎",
		name: {
			de: "Coole Sonnenbrille",
			en: "Cool Shades"
		},
		desc: {
			de: "Dunkle Sonnenbrille mit Neon-Streifen",
			en: "Sleek dark shades with a neon stripe"
		},
		cost: 3
	},
	{
		id: "midnight-mystic",
		slot: "face",
		icon: "🔮",
		name: {
			de: "Mond-Mystik",
			en: "Moon Mystic"
		},
		desc: {
			de: "Magische lila Augen & goldener Stirnstern",
			en: "Glowing violet eyes & golden forehead star"
		},
		cost: 3
	}
];
//#endregion
//#region src/games/citty/world/schools.ts
var SCHOOLS = [
	{
		id: "spark",
		icon: "✨",
		name: "Spark",
		color: "#ffb347"
	},
	{
		id: "frost",
		icon: "❄️",
		name: "Frost",
		color: "#60a5fa"
	},
	{
		id: "moon",
		icon: "🌙",
		name: "Moon",
		color: "#c084fc"
	},
	{
		id: "twin",
		icon: "👯",
		name: "Twin",
		color: "#f472b6"
	},
	{
		id: "lantern",
		icon: "🏮",
		name: "Lantern",
		color: "#fbbf24"
	},
	{
		id: "storm",
		icon: "⚡",
		name: "Storm",
		color: "#38bdf8"
	}
];
/** Each school is weak-spot for 3 of the 9 roaming archetypes (+ bosses), and immune for at most 1-2. */
var AFFINITIES = {
	slime: {
		weakSchools: ["spark", "frost"],
		immuneSchools: ["storm"]
	},
	bat: {
		weakSchools: ["storm", "lantern"],
		immuneSchools: ["moon"]
	},
	lantern: {
		weakSchools: ["frost", "moon"],
		immuneSchools: ["lantern"]
	},
	rat: {
		weakSchools: ["twin", "spark"],
		immuneSchools: ["frost"]
	},
	crab: {
		weakSchools: ["storm", "twin"],
		immuneSchools: ["lantern"]
	},
	spider: {
		weakSchools: ["lantern", "spark"],
		immuneSchools: ["twin"]
	},
	imp: {
		weakSchools: ["frost", "twin"],
		immuneSchools: ["storm"]
	},
	pumpkin: {
		weakSchools: ["moon", "storm"],
		immuneSchools: []
	},
	gargoyle: {
		weakSchools: ["lantern", "moon"],
		immuneSchools: ["twin"]
	},
	gremlin: {
		weakSchools: ["spark", "moon"],
		immuneSchools: []
	},
	"king-crab": {
		weakSchools: ["frost", "storm"],
		immuneSchools: []
	},
	scarecrow: {
		weakSchools: ["lantern", "twin"],
		immuneSchools: []
	}
};
var DEFAULT_AFFINITY = {
	weakSchools: ["spark", "frost"],
	immuneSchools: []
};
function copy(a) {
	return {
		weakSchools: [...a.weakSchools],
		immuneSchools: [...a.immuneSchools]
	};
}
function getMonsterAffinity(archetypeOrId) {
	const exact = AFFINITIES[archetypeOrId];
	if (exact) return copy(exact);
	const lower = archetypeOrId.toLowerCase();
	const keys = Object.keys(AFFINITIES).sort((a, b) => b.length - a.length);
	for (const key of keys) if (lower.includes(key)) return copy(AFFINITIES[key]);
	return copy(DEFAULT_AFFINITY);
}
//#endregion
//#region src/games/citty/art/paint/cobblestone.webp?url
var cobblestone_default = new URL("cobblestone-B9CUBYrs.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/paint/cobblestoneAlternative.webp?url
var cobblestoneAlternative_default = new URL("cobblestoneAlternative-Bc7Tv6EB.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/paint/cobblestonePainted.webp?url
var cobblestonePainted_default = new URL("cobblestonePainted-Bsz09Qrf.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/paint/planks.webp?url
var planks_default = new URL("planks-B1trP7Js.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/art/paint/roof.webp?url
var roof_default = new URL("roof-BNfh88kj.webp", import.meta.url).href;
//#endregion
//#region src/games/citty/world/assets.ts
/**
* Hub change: Kenney's tiling 64 px textures repainted at 512 px in a storybook style (docs/citty-paint-art/config.json,
* src/games/citty/art/paint/<name>.webp). Any texture painted is swapped in as the models load; the rest stay Kenney's.
*/
var PAINTED = /* #__PURE__ */ Object.assign({
	"../art/paint/cobblestone.webp": cobblestone_default,
	"../art/paint/cobblestoneAlternative.webp": cobblestoneAlternative_default,
	"../art/paint/cobblestonePainted.webp": cobblestonePainted_default,
	"../art/paint/planks.webp": planks_default,
	"../art/paint/roof.webp": roof_default,
	"../art/paint/water.webp": "data:image/webp;base64,UklGRmANAABXRUJQVlA4IFQNAADQiwCdASoAAgACPmEwlEikIqamIPgIaNAMCWlu3Ps8946gBp7QKNqgosb+Vf/9L28P+pwf/C+sXXUOn8c453NDfPzVuPTPv9XP19IBuD/5H0f76p5nmpnljsBvM+DKBTTR9q6cDN9UaNH0vjDiMS3sk+rChbmmfdPvQQqP/35ajjEP9gdQ4wLGkR1kldQfFT/CFHnGNtRMRKBgkd5kMtD89WoaOHfptvbsZsviiXsHGcd06J7toxwjh2GZudQgYaAZ4Fw/JsqTZUaoLQH25MN04GwXl9xCnjDdHs3FwkqulhiERrsXuKs3MO/YPR885QAKmD3pM1jFHE2iw5V0rruKUuiQp1VlSQ5PEdDM/FVFzP5bgV8YfmRtuWGtrcJaUl3+DN500U0uM0MmVrwXbZDQEc09ySgY8NbSzGGpSu66ekDpysGgqBDuZoNaly2U7aI/r80lxNZlIgKwVZoT612FW870loIWn2q/aK+NnriI6G9EJMdeSLRarHscP6+PyzhpFLwywufDSGXFO8skp0RBlBq3BpRhVrdHBSQ8jfvMLBaz8VCy7ozPuWnNGJB473BfFywJLECpyxBswrT9PM2PIHFYZ0gL/dDp5dqbvDRJjhz5ombc+2mQ6DUzZilXhm6ASJg5xs73B54SmNLXauYb0f6n3d5GSd6Qm2QzjhIStBJxpz02mrI916xia0Oe1IB64vfwKn7V8T1GEMiNFInEH/0hX4esN3i2Xy1+GEVgrcMjzleA2Sz+XCLtRM4oagikoWh598VjqLpC3nlsaqRb7KdaFXm5mwYHeum3jWAmpfl2PhBYiP/Lizz/G3DkQjQIQh1AqbRGprgcKIsGYgBg5KTcFmOQ2ZyarMyusU8pOKosuQPKnkbKVNQnxukUa1Ryrk+Dt5t9C0kACO9by6pls2OOSHmOHXEOsOWBicVXwUTPHjy9+LpG1xjAHgLGjwTDmYr5MTji+f9/2koyr2klJrcAjZ6m2tROxSJO39IdsoPPzjP7MEiGifKwEIlT/ljAc0EmH4Xk28AVJYAUxXMxCKu9AlXOfxz9IYqwicECXttNR7ObWZykP5xVU9iV0zj0r+TZ/zw+BuFXF6LOwWVEPDkjkAZPm3KYbXdwkzWRw33g2qC7MN8BFuTZIo5XwpzOYDrRRlLpPXEKBm1GAxVw55NnpS8JMYsu0xR8tReID6JYKa47AjCr336weVzIlqG5O3o8IUWxAS2StFWj1cFsabJ6q9Vav+DJgSDCLMThC+s1+xsGD/0xrLxfLNuQiTCDwMqQV1zS3dkHpDqSS5nNpYIbGpurvn7M2NyrDarNndVQg98Rd9L/BKu6pavOPF/DfCtrubVSN2G5Bz1jtXjpTJg7blaFnEe5i19KX2eYKULW61MGjx3UsY4X8VaCC7SpPStktXyCun7v0CPt64ylQLjPL2TrQKTCnd5Gws3JReoBBnHpR7R4BOz791AlxO6w4GXuLgEKMbELseOO7BAI4PFdiDy7AAD+6h760P6tjmKwP/BvDvcxNt6G2m1Y66OhNHTfAa/EmMtRU+nhuP7ER0GYXWeyJqgUMQLOMwed0JuPvr5Le7osuI3x1OABiBVkXs19cB2RVCBFsSJGdER8HziGjBdlEGDa5veLlKeExtNVInEnAAGGMtOIN6GNG7G6fNPVWks5W9IAAMtrLKfAeetVll9Pp9H/C196PHRTyx3bLcrmQbU43qOjV28ocGfRLXblfP8XHGrrtnTQseKDP5GyC+ARNdQo4JudgwM1oOBanlb1fzFf56Z0lVD0+Xlce8LPDOQn+UAAmkIVtPVzBE3yskP+aPwtAJfaymuLSlO6NHra7uPoAAADgaTsEogIHpcAvzpmwxEBqe1k/496rmd3gc+Q+dsoEmCYTNfBr1g1aiD2O2eCRZqWOSxAGTVQCxGdiiNcdV+/meDA6fsD+qTENMpPavLwQU5H/CI8kK9dn57eU+gxihh9ZwQAUFFjHXsa2/po//Rowhsgem1IeNO33Mdl813BaIQD+wMAzaOQzac5+gkHSTgl+aKbzDSV8wGUAEtNojAztQJd2+lT8r3rFGzZVFAY3HyysOrHvb570Vyha/BKKp/qoRiB1NH3uUYbvfu12YX9aADL3e0ZwMO5mAfb9AQOg0G/NyZFMjRlwMxvlAAAAJV+nPePcnscoyCMlnw4EFkWeFKL89uOZmh3+RgeYn4zln3BARTvKLW6LNW9GqKX8toU+hZ64BLqLUE++k4Xti7e+1ssEMvxU6Z4L6j6YI59ijPVrttZxuMmI5c7vdU+B9Zgct30nF7KGBuJL5hzTKj5rUro2DjayfDm7l+rTXDup/3B0G2zsofDS+ilGks6pMi3pHYKHrOhn5sGgYTVCPLDlvNmVaLMbo1xtvhpXhH7f7UIkEKQ4rVBG/LbD6y9BIioq7Gha5oDCXPgFilOpIKxHDSPghhEf9tTuhHh89wEF1XUGxhwcEHjXYqTiYX/8+In/jC4qAAbrMWzu8RtWZSR0cbSFvb0SLb71z90tyPP09tK7tSCPIUEGkrcXxSaTq1kkkDM0Itr/9WTLGK7wqm2WQEovRGFn6kQX4W2a1ITtSgG5kn1xGXru7DdlOMBeMGP/3flNE+JKv6XFyRKP6JEeWtdk1IA5/F9oSm/ZiHqZEcAEKAFtxPl8wXwDTlQbORblxpDLh2ZHL0c38t3NguDgTHf7GixUAksjJLMqm/3ztqPUcbOogq1rNpnRfYl5R7pZSSE8QErMvqUyUYQKfK173px7mzKz3vjN0+SjjwKN74/XHl6FGzCXBtxtaML0BHXfBeqWnwG6NMNqrnM4sL2eCc+0sF+N49vT2N4RaIWisvBnVVmTyzYOfVza3z4g0KcdJ3vPaRqWxYoNejBuQt5VE231v7N8I9HFBi+2L/x5a7g9qvyO6vqhhR27vY1lq3Yh0S+ijwMwAzOC46s2Pbb64zcQ+jL8RqR+7gf0/wfpimIWbTD4si8QxYjXOCxHTDaDUu16MTThQjM3d/gFPUJkheBeiHmTnYjmQzCo7xvZUvU9Od3+JmH1IedKwSyGorf1z2vd9zBzC+M/4Q2u9EWjI3UrafjkrOidm9RAwfJFXRrR7yVPjLlipVgmOA4qZ+Kclh1ReYz++DVm0Yi4q75bGY18PmUrbUPAsPJeMbc609/35PG28X3prd+ZfZj0GxNThIYUXYId6uFLzp3kehs9tNi743W/6aVnM+/ynAL7REDJGI/eUmUn18JFddOQsAsa9EjBC8afblfDAq00ArzF1gUyykG2eLGOhDjlELzI8yjvrMOOznahoNmZz2li8YXfILDmQ7h8k1vm/zg54scb8cFruGC/rdoR7ygH1JZ8QlYsFB6WKww0ETgeR4Q8Y4i8UU3nuyCfjUxMjPX3i/+vHdjSBgyDkYfyCBqZDTINlXboG8cN4GgoX7NLiUyjQtf+A7QHYY5kbnxwR0WqZywjvPuy9a/vl25phrStB9kpECdR18+Q6wddX8V7gGy45Xm4riSMeC5GkDmFRcPfl6AAAKi/0SkuFBWqlUAZG423xQe1600XMhoBEkP7Cyqo0HPps9P7yjyRmHm3YfFHuSTu2hTMSq1Yf2zpbI+a/rbFXLfDxFv3OF7+wu98NBp6i7sncnoTQBaC/5TyJD3hOhUrzRUhqXQg5lWHPU/M9OK5dQSyzcc5YwEVSyClrFjpVs8irGyBgSD87TDxkpiMb+y/hgTh2ynosUlyXsyD42DzB3VXpou36LKnjM6K8QLFLDPQg8RxDeQFBcEhzuBjW8xp6dqFlffTMhj7qUdgxQTKBS2erfl+qgX5xAhAQvOnuF/lum8sknM4OIbJyOimdOza6h5sM+jyc+/RWBHxVoAZ+l52ulP/xWZxkauxcVUgDWCVkaIVrB+kH0OGl9XtQ7KJspLwsbks/fV/nciwBAczNM8/jy9446DKmNY1vPaw9P/DiPiY8zmdLN6Cf7ljI+I6U5yJVE36QrIbnjLw5ZQ/6aeR5UqRXytgMPjZas+63BacRa7emSth+xmdTo7VUvCDThCCH5iAeDfCwqWZ3n2Pixb2HwdWa3YjotmnJzB93wxIRPcwGv/fSfo6mUNqNk1uQxohIa5xrLZRt9c7i1IY5sHTHd681A33dvycZJbvTDVlKhSUjBHC8xtunnnzSwKASd/nFCJfPBQ0B4k97MJYyy858VD6RmdU4hm6oBKstdMTyrwMY3y0e5vMDJcdnGQZ98v5+K1MHbk3PBzLc1cn0FVLi2VtRE7n0R3JR8oeqb7BWEWuQQT6kmJhEWNdGrSX0cBLhwpsjJHO7aAG3GAeOK8vVr4VbBbKXg/mqFuLigULwP68JgKYosa8Sw6JJW39C67yTcv2Wekh+oVRFEaD1FJ/PSRL4oFrKFEyOMiTA5prpLyi092UFebMq3LGNP2OegftufqBp/Z8MwBtoIS10rJmDUu92VU9NQj+Hsi7FgNnC/JSRB/a/pc+kGrRRIa9uMABb0P8jlfJOoYT2jsagvFOmT17egBDe4xDK5cgiLCpMY2ezMv4gAA"
});
var paintedFor = (url) => {
	const m = /Textures\/([A-Za-z]+)\.png$/.exec(url);
	return m ? PAINTED[`../art/paint/${m[1]}.webp`] ?? null : null;
};
var RF = "citty/kenney/retro-fantasy";
var MODEL_PATHS = {
	floor: `${RF}/floor.glb`,
	"floor-flat": `${RF}/floor-flat.glb`,
	"wood-floor": `${RF}/wood-floor.glb`,
	water: `${RF}/water.glb`,
	"wall-door": `${RF}/wall-door.glb`,
	"wall-paint-door": `${RF}/wall-paint-door.glb`,
	"wall-paint-window": `${RF}/wall-paint-window.glb`,
	"wall-fortified": `${RF}/wall-fortified.glb`,
	"wall-fortified-door": `${RF}/wall-fortified-door.glb`,
	"wall-fortified-window": `${RF}/wall-fortified-window.glb`,
	"wall-fortified-gate": `${RF}/wall-fortified-gate.glb`,
	"wall-flat-gate": `${RF}/wall-flat-gate.glb`,
	"wall-gate": `${RF}/wall-gate.glb`,
	"wall-low": `${RF}/wall-low.glb`,
	"wall-pane": `${RF}/wall-pane.glb`,
	"wall-pane-window": `${RF}/wall-pane-window.glb`,
	"wall-pane-paint": `${RF}/wall-pane-paint.glb`,
	"wall-pane-paint-window": `${RF}/wall-pane-paint-window.glb`,
	"wall-pane-wood": `${RF}/wall-pane-wood.glb`,
	"wall-pane-wood-window": `${RF}/wall-pane-wood-window.glb`,
	"wall-pane-painted-wood": `${RF}/wall-pane-painted-wood.glb`,
	"wall-pane-painted-wood-window": `${RF}/wall-pane-painted-wood-window.glb`,
	roof: `${RF}/roof.glb`,
	"roof-high-side": `${RF}/roof-high-side.glb`,
	"roof-high-side-corner": `${RF}/roof-high-side-corner.glb`,
	battlement: `${RF}/battlement.glb`,
	"tower-base": `${RF}/tower-base.glb`,
	tower: `${RF}/tower.glb`,
	"tower-top": `${RF}/tower-top.glb`,
	"tower-paint-base": `${RF}/tower-paint-base.glb`,
	"tower-paint": `${RF}/tower-paint.glb`,
	column: `${RF}/column.glb`,
	"column-damaged": `${RF}/column-damaged.glb`,
	"column-paint-damaged": `${RF}/column-paint-damaged.glb`,
	overhang: `${RF}/overhang.glb`,
	"overhang-round": `${RF}/overhang-round.glb`,
	"overhang-round-railing": `${RF}/overhang-round-railing.glb`,
	structure: `${RF}/structure.glb`,
	"tree-large": `${RF}/tree-large.glb`,
	"tree-shrub": `${RF}/tree-shrub.glb`,
	fence: `${RF}/fence.glb`,
	"fence-wood": `${RF}/fence-wood.glb`,
	"detail-barrel": `${RF}/detail-barrel.glb`,
	barrels: `${RF}/barrels.glb`,
	"detail-crate": `${RF}/detail-crate.glb`,
	"detail-crate-small": `${RF}/detail-crate-small.glb`,
	"pulley-crate": `${RF}/pulley-crate.glb`,
	cloud: "citty/kenney/platformer/cloud.glb"
};
function getResourceDir(url) {
	const slash = url.lastIndexOf("/");
	return slash >= 0 ? url.slice(0, slash + 1) : "";
}
async function fetchWithTimeoutRetry(url, attempts = 3, timeoutMs = 8e3) {
	let lastErr = null;
	for (let i = 0; i < attempts; i++) {
		const controller = new AbortController();
		const timer = window.setTimeout(() => controller.abort(), timeoutMs);
		try {
			const fetchUrl = i === 0 ? url : `${url}?retry=${i}`;
			const res = await fetch(fetchUrl, { signal: controller.signal });
			if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
			return await res.arrayBuffer();
		} catch (err) {
			lastErr = err;
		} finally {
			window.clearTimeout(timer);
		}
	}
	throw lastErr;
}
var AssetLibrary = class {
	templates = /* @__PURE__ */ new Map();
	async loadAll(onProgress, maxAnisotropy = 4) {
		const manager = new LoadingManager();
		manager.setURLModifier((url) => paintedFor(url) ?? url);
		const loader = new GLTFLoader(manager);
		const entries = Object.entries(MODEL_PATHS);
		const total = entries.length;
		let loaded = 0;
		let cursor = 0;
		const base = "./";
		const concurrency = 6;
		const worker = async () => {
			while (cursor < entries.length) {
				const idx = cursor++;
				const [key, relativePath] = entries[idx];
				const url = `${base}${relativePath}`;
				try {
					const buffer = await fetchWithTimeoutRetry(url, 3, 8e3);
					const resourceDir = getResourceDir(url);
					const gltf = await loader.parseAsync(buffer, resourceDir);
					const isRetro = relativePath.startsWith(RF);
					const isThinWall = key.startsWith("wall-pane") || key === "wall-flat-gate";
					const thickenedPosAttrs = /* @__PURE__ */ new WeakSet();
					gltf.scene.traverse((obj) => {
						if (obj instanceof Mesh) {
							obj.castShadow = true;
							obj.receiveShadow = true;
							if (isThinWall && obj.geometry instanceof BufferGeometry) {
								const posAttr = obj.geometry.getAttribute("position");
								const normAttr = obj.geometry.getAttribute("normal");
								if (posAttr && normAttr && !thickenedPosAttrs.has(posAttr)) {
									thickenedPosAttrs.add(posAttr);
									for (let i = 0; i < posAttr.count; i++) if (normAttr.getZ(i) < -.5) posAttr.setZ(i, posAttr.getZ(i) - .025);
									posAttr.needsUpdate = true;
								}
								obj.geometry.computeBoundingBox();
								obj.geometry.computeBoundingSphere();
							}
							const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
							for (const mat of materials) if (mat instanceof MeshStandardMaterial) {
								mat.roughness = isRetro ? .9 : Math.max(mat.roughness, .78);
								mat.metalness = isRetro ? 0 : Math.min(mat.metalness, .1);
								if (key === "fence") {
									mat.side = 2;
									mat.alphaTest = .35;
								}
								if (key === "cloud") {
									mat.color.setHex(2634322);
									mat.roughness = 1;
								}
								if (mat.map) {
									mat.map.colorSpace = SRGBColorSpace;
									mat.map.anisotropy = Math.min(8, maxAnisotropy);
									if (isRetro && !(mat.map.image?.width > 64)) {
										mat.map.magFilter = NearestFilter;
										mat.map.minFilter = LinearMipmapLinearFilter;
										mat.map.needsUpdate = true;
									}
								}
							}
						}
					});
					this.templates.set(key, gltf.scene);
				} catch (err) {
					console.warn(`Asset fallback for ${key}:`, err);
					this.templates.set(key, new Group());
				}
				loaded += 1;
				onProgress?.(loaded, total);
			}
		};
		await Promise.all(Array.from({ length: concurrency }, () => worker()));
	}
	clone(key) {
		const template = this.templates.get(key);
		if (!template) throw new Error(`Model not loaded: ${key}`);
		return template.clone(true);
	}
};
//#endregion
//#region src/games/citty/world/audio.ts
var SoundFX = class {
	muted = false;
	isMuted() {
		return this.muted;
	}
	toggleMute() {
		this.muted = !this.muted;
		return this.muted;
	}
	unlock() {
		this.ensureContext();
	}
	setMuted(muted) {
		this.muted = muted;
	}
	ensureContext() {
		if (this.muted) return null;
		return sharedAudio();
	}
	playJump() {
		const ctx = this.ensureContext();
		if (!ctx) return;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = "triangle";
		osc.frequency.setValueAtTime(280, now);
		osc.frequency.exponentialRampToValueAtTime(580, now + .14);
		gain.gain.setValueAtTime(.14, now);
		gain.gain.exponentialRampToValueAtTime(.001, now + .16);
		osc.connect(gain).connect(ctx.destination);
		osc.start(now);
		osc.stop(now + .17);
	}
	playMeow() {
		const ctx = this.ensureContext();
		if (!ctx) return;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const filter = ctx.createBiquadFilter();
		const gain = ctx.createGain();
		osc.type = "sawtooth";
		osc.frequency.setValueAtTime(520, now);
		osc.frequency.linearRampToValueAtTime(790, now + .12);
		osc.frequency.exponentialRampToValueAtTime(420, now + .36);
		filter.type = "bandpass";
		filter.frequency.setValueAtTime(1400, now);
		filter.frequency.linearRampToValueAtTime(1900, now + .12);
		filter.frequency.linearRampToValueAtTime(950, now + .36);
		filter.Q.value = 3.2;
		gain.gain.setValueAtTime(.001, now);
		gain.gain.linearRampToValueAtTime(.18, now + .05);
		gain.gain.exponentialRampToValueAtTime(.001, now + .38);
		osc.connect(filter).connect(gain).connect(ctx.destination);
		osc.start(now);
		osc.stop(now + .4);
	}
	playKeeperChime() {
		const ctx = this.ensureContext();
		if (!ctx) return;
		const now = ctx.currentTime;
		[
			440,
			554.37,
			659.25
		].forEach((freq, i) => {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sine";
			const t = now + i * .08;
			osc.frequency.setValueAtTime(freq, t);
			osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t + .22);
			gain.gain.setValueAtTime(.08, t);
			gain.gain.exponentialRampToValueAtTime(.001, t + .28);
			osc.connect(gain).connect(ctx.destination);
			osc.start(t);
			osc.stop(t + .3);
		});
	}
};
//#endregion
//#region src/games/citty/world/cameraOcclusion.ts
function isPointStrictlyInside(p, b) {
	return p.x > b.minX && p.x < b.maxX && p.y > b.minY && p.y < b.maxY && p.z > b.minZ && p.z < b.maxZ;
}
/**
* Exact 3D slab ray-vs-AABB intersection returning the nearest entry distance `t`
* along `origin + dir * t` (where `dir` is unit-length), or `null` if no hit within `[0, maxDist]`.
*
* Importantly, if `origin` is outside the unpadded wall box yet grazes inside the `pad` cushion
* (e.g. kitty hugging a sidewalk wall 0.15 m away), returns `0` instead of `null` so the wall
* is NEVER skipped!
*/
function intersectRayAABB(origin, dir, maxDist, box, pad = 0) {
	const minX = box.minX - pad;
	const maxX = box.maxX + pad;
	const minY = box.minY - pad;
	const maxY = box.maxY + pad;
	const minZ = box.minZ - pad;
	const maxZ = box.maxZ + pad;
	let tMin = 0;
	let tMax = maxDist;
	if (Math.abs(dir.x) < 1e-8) {
		if (origin.x < minX || origin.x > maxX) return null;
	} else {
		const inv = 1 / dir.x;
		let t1 = (minX - origin.x) * inv;
		let t2 = (maxX - origin.x) * inv;
		if (t1 > t2) {
			const tmp = t1;
			t1 = t2;
			t2 = tmp;
		}
		tMin = Math.max(tMin, t1);
		tMax = Math.min(tMax, t2);
		if (tMin > tMax) return null;
	}
	if (Math.abs(dir.y) < 1e-8) {
		if (origin.y < minY || origin.y > maxY) return null;
	} else {
		const inv = 1 / dir.y;
		let t1 = (minY - origin.y) * inv;
		let t2 = (maxY - origin.y) * inv;
		if (t1 > t2) {
			const tmp = t1;
			t1 = t2;
			t2 = tmp;
		}
		tMin = Math.max(tMin, t1);
		tMax = Math.min(tMax, t2);
		if (tMin > tMax) return null;
	}
	if (Math.abs(dir.z) < 1e-8) {
		if (origin.z < minZ || origin.z > maxZ) return null;
	} else {
		const inv = 1 / dir.z;
		let t1 = (minZ - origin.z) * inv;
		let t2 = (maxZ - origin.z) * inv;
		if (t1 > t2) {
			const tmp = t1;
			t1 = t2;
			t2 = tmp;
		}
		tMin = Math.max(tMin, t1);
		tMax = Math.min(tMax, t2);
		if (tMin > tMax) return null;
	}
	if (tMin > .001) return tMin;
	if (!isPointStrictlyInside(origin, box) && tMax > .05) {
		const exactHit = pad > 0 ? intersectRayAABB(origin, dir, maxDist, box, 0) : null;
		if (exactHit !== null) return exactHit;
		return 0;
	}
	return null;
}
/**
* Spring-arm camera occlusion solver: casts a 3D ray from `target` toward the desired camera
* position and pulls the camera smoothly in front of any city wall, tower, or building blocking
* the player's view (while skipping the active shop interior handled by wall cutaway).
*/
function computeOccludedCameraDistance(target, unitDirToCamera, desiredDistance, blockers, activeBuildingIndex = -1, options = {}) {
	const minDistance = options.minDistance ?? 1.65;
	const wallMargin = options.wallMargin ?? .35;
	const probeRadius = options.probeRadius ?? .2;
	let bestDist = desiredDistance;
	for (let i = 0; i < blockers.length; i++) {
		const b = blockers[i];
		if (b.cutawayOnly) continue;
		if (b.buildingIndex !== void 0 && b.buildingIndex === activeBuildingIndex) continue;
		const hit = intersectRayAABB(target, unitDirToCamera, bestDist, b, probeRadius);
		if (hit !== null) {
			const pulled = Math.max(minDistance, hit - wallMargin);
			if (pulled < bestDist) bestDist = pulled;
		}
	}
	return bestDist;
}
/**
* Returns the indices of every `CameraBlockerBox` that STILL blocks the final segment from
* `target` to `cameraPos` (for example when kitty hugs a wall 0.4 m away where even `minDistance`
* places the camera inside/behind the wall, or when passing under a tree canopy / archway).
* Used to cleanly hide those specific obstructing meshes with anti-flicker hold hysteresis!
*/
function findOccludingBlockerIndices(target, cameraPos, blockers, activeBuildingIndex = -1, pad = .22) {
	const dx = cameraPos.x - target.x;
	const dy = cameraPos.y - target.y;
	const dz = cameraPos.z - target.z;
	const dist = Math.hypot(dx, dy, dz);
	if (dist < 1e-4) return [];
	const dir = {
		x: dx / dist,
		y: dy / dist,
		z: dz / dist
	};
	const out = [];
	for (let i = 0; i < blockers.length; i++) {
		const b = blockers[i];
		if (b.buildingIndex !== void 0 && b.buildingIndex === activeBuildingIndex) continue;
		if (cameraPos.x >= b.minX - pad && cameraPos.x <= b.maxX + pad && cameraPos.y >= b.minY - pad && cameraPos.y <= b.maxY + pad && cameraPos.z >= b.minZ - pad && cameraPos.z <= b.maxZ + pad || intersectRayAABB(target, dir, dist, b, pad) !== null) out.push(i);
	}
	return out;
}
//#endregion
//#region src/games/citty/world/creatures.ts
function getPrimaryWeakIcon(archetype) {
	const aff = getMonsterAffinity(archetype);
	return SCHOOLS.find((t) => t.id === aff.weakSchools[0])?.icon ?? "✨";
}
function makeBox$1(w, h, d, mat) {
	const m = new Mesh(new BoxGeometry(w, h, d), mat);
	m.castShadow = true;
	m.receiveShadow = true;
	return m;
}
/** Creates a crisp floating power/name badge sprite above a 3D character. */
function makeFloatingBadge(text, colorHex) {
	const canvas = document.createElement("canvas");
	canvas.width = 288;
	canvas.height = 72;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "rgba(10, 14, 28, 0.86)";
	ctx.strokeStyle = colorHex;
	ctx.lineWidth = 4;
	ctx.beginPath();
	ctx.roundRect(10, 10, 268, 52, 26);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 26px system-ui, sans-serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText(text, 144, 37);
	const tex = new CanvasTexture(canvas);
	tex.colorSpace = SRGBColorSpace;
	const mat = new SpriteMaterial({
		map: tex,
		transparent: true,
		depthTest: false
	});
	const sprite = new Sprite(mat);
	sprite.scale.set(2.6, .65, 1);
	return sprite;
}
/**
* Lumia — the curious Woodland Fairy companion studying for her Fairy Mathmagic Test!
*/
var FairyCompanion = class {
	root = new Group();
	body = new Group();
	leftWing;
	rightWing;
	following = false;
	capturedPos = null;
	cheerTimer = 0;
	targetPos = new Vector3();
	constructor(startPos) {
		this.root.position.copy(startPos);
		this.root.add(this.body);
		const dressMat = new MeshStandardMaterial({
			color: 10185727,
			emissive: 6106808,
			emissiveIntensity: .45,
			roughness: .5
		});
		const skinMat = new MeshStandardMaterial({
			color: 16770768,
			roughness: .7
		});
		const hairMat = new MeshStandardMaterial({
			color: 7272402,
			emissive: 3064988,
			emissiveIntensity: .35,
			roughness: .6
		});
		const wingMat = new MeshBasicMaterial({
			color: 12516592,
			transparent: true,
			opacity: .72,
			side: 2
		});
		const eyeMat = new MeshBasicMaterial({ color: 1778232 });
		const dress = new Mesh(new ConeGeometry(.2, .46, 6), dressMat);
		dress.position.y = .25;
		this.body.add(dress);
		const head = makeBox$1(.24, .24, .24, skinMat);
		head.position.y = .58;
		this.body.add(head);
		const hair = makeBox$1(.28, .14, .28, hairMat);
		hair.position.set(0, .68, -.02);
		this.body.add(hair);
		for (const s of [-1, 1]) {
			const eye = makeBox$1(.04, .05, .02, eyeMat);
			eye.position.set(s * .055, .58, .12);
			this.body.add(eye);
		}
		const wingGeo = new PlaneGeometry(.42, .26);
		wingGeo.translate(.21, 0, 0);
		this.rightWing = new Mesh(wingGeo, wingMat);
		this.rightWing.position.set(.05, .46, -.08);
		this.body.add(this.rightWing);
		const wingGeoL = new PlaneGeometry(.42, .26);
		wingGeoL.translate(-.21, 0, 0);
		this.leftWing = new Mesh(wingGeoL, wingMat);
		this.leftWing.position.set(-.05, .46, -.08);
		this.body.add(this.leftWing);
		const aura = new Mesh(new SphereGeometry(.48, 12, 12), new MeshBasicMaterial({
			color: 8323039,
			transparent: true,
			opacity: .18,
			depthWrite: false
		}));
		aura.position.y = .42;
		this.body.add(aura);
	}
	startFollowing() {
		this.following = true;
		this.triggerCheer();
	}
	isFollowing() {
		return this.following && !this.capturedPos;
	}
	setCaptured(cagePos) {
		this.capturedPos = cagePos ? cagePos.clone() : null;
		if (this.capturedPos) this.root.position.copy(this.capturedPos);
		else if (this.following) this.triggerCheer();
	}
	isCaptured() {
		return this.capturedPos !== null;
	}
	triggerCheer() {
		this.cheerTimer = 1;
	}
	update(dt, time, kittyPos, kittyYaw) {
		const wingSpeed = this.capturedPos ? 38 : 24;
		const flap = Math.sin(time * wingSpeed) * .62;
		this.rightWing.rotation.y = -.35 + flap;
		this.leftWing.rotation.y = .35 - flap;
		let extraY = Math.sin(time * 3.1) * .14;
		if (this.cheerTimer > 0) {
			this.cheerTimer = Math.max(0, this.cheerTimer - dt * 1.4);
			extraY += Math.sin(this.cheerTimer * Math.PI) * .55;
			this.body.rotation.y = (1 - this.cheerTimer) * Math.PI * 2;
		} else this.body.rotation.y = 0;
		this.body.position.y = extraY;
		if (this.capturedPos) {
			this.root.position.set(this.capturedPos.x + Math.cos(time * 2.8) * .16, this.capturedPos.y, this.capturedPos.z + Math.sin(time * 2.8) * .16);
			this.root.lookAt(kittyPos.x, this.root.position.y, kittyPos.z);
		} else if (this.following) {
			const rightX = Math.cos(kittyYaw);
			const rightZ = -Math.sin(kittyYaw);
			const fwdX = Math.sin(kittyYaw);
			const fwdZ = Math.cos(kittyYaw);
			this.targetPos.set(kittyPos.x + rightX * 1.05 - fwdX * .65 + Math.cos(time * 1.4) * .22, kittyPos.y + 1.35, kittyPos.z + rightZ * 1.05 - fwdZ * .65 + Math.sin(time * 1.4) * .22);
			this.root.position.lerp(this.targetPos, Math.min(1, dt * 4.5));
			this.root.lookAt(kittyPos.x, kittyPos.y + .8, kittyPos.z);
		} else this.root.lookAt(kittyPos.x, this.root.position.y, kittyPos.z);
	}
};
/**
* Ollie the Lantern Owl — perched on a stump in the Shadow Woods clearing.
*/
var LanternOwl = class {
	root = new Group();
	head = new Group();
	bounceGroup = new Group();
	hop = 0;
	constructor(pos) {
		this.root.position.copy(pos);
		const stumpMat = new MeshStandardMaterial({
			color: 4928290,
			roughness: .92
		});
		const brownMat = new MeshStandardMaterial({
			color: 7228727,
			roughness: .88
		});
		const creamMat = new MeshStandardMaterial({
			color: 15326148,
			roughness: .88
		});
		const beakMat = new MeshStandardMaterial({
			color: 16756276,
			roughness: .6
		});
		const eyeMat = new MeshBasicMaterial({ color: 16770155 });
		const pupilMat = new MeshBasicMaterial({ color: 1448226 });
		const stump = new Mesh(new CylinderGeometry(.45, .56, .72, 7), stumpMat);
		stump.position.y = .36;
		stump.castShadow = true;
		this.root.add(stump);
		this.bounceGroup.position.y = .72;
		this.root.add(this.bounceGroup);
		const body = makeBox$1(.58, .62, .5, brownMat);
		body.position.y = .32;
		this.bounceGroup.add(body);
		const belly = makeBox$1(.42, .44, .12, creamMat);
		belly.position.set(0, .28, .23);
		this.bounceGroup.add(belly);
		for (const s of [-1, 1]) {
			const wing = makeBox$1(.12, .46, .38, brownMat);
			wing.position.set(s * .33, .32, 0);
			wing.rotation.z = s * .1;
			this.bounceGroup.add(wing);
		}
		this.head.position.set(0, .76, 0);
		this.bounceGroup.add(this.head);
		const skull = makeBox$1(.54, .42, .46, brownMat);
		this.head.add(skull);
		for (const s of [-1, 1]) {
			const tuft = new Mesh(new ConeGeometry(.1, .22, 4), brownMat);
			tuft.position.set(s * .2, .26, .04);
			tuft.rotation.z = -s * .25;
			this.head.add(tuft);
			const eye = makeBox$1(.14, .14, .06, eyeMat);
			eye.position.set(s * .13, .04, .22);
			this.head.add(eye);
			const pupil = makeBox$1(.06, .07, .02, pupilMat);
			pupil.position.set(s * .13, .04, .255);
			this.head.add(pupil);
		}
		const beak = new Mesh(new ConeGeometry(.08, .16, 4), beakMat);
		beak.rotation.x = Math.PI / 2;
		beak.position.set(0, -.06, .28);
		this.head.add(beak);
		const badge = makeFloatingBadge("Ollie", "#ffb347");
		badge.position.set(0, 2.2, 0);
		this.root.add(badge);
	}
	triggerHop() {
		this.hop = 1;
	}
	update(dt, time, kittyPos) {
		if (this.hop > 0) {
			this.hop = Math.max(0, this.hop - dt * 2.5);
			this.bounceGroup.position.y = .72 + Math.sin(this.hop * Math.PI) * .35;
		} else this.bounceGroup.position.y = .72 + Math.sin(time * 2.2) * .02;
		const dx = kittyPos.x - this.root.position.x;
		const dz = kittyPos.z - this.root.position.z;
		this.head.rotation.y = Math.atan2(dx, dz) - this.root.rotation.y;
	}
};
/**
* Straw Training Dummy placed beside Ollie and inside shops for practicing spells!
*/
var TrainingDummy = class {
	root = new Group();
	pivot = new Group();
	wobble = 0;
	constructor(pos, rotY = 0) {
		this.root.position.copy(pos);
		this.root.rotation.y = rotY;
		this.root.add(this.pivot);
		const woodMat = new MeshStandardMaterial({
			color: 6044708,
			roughness: .9
		});
		const strawMat = new MeshStandardMaterial({
			color: 14267244,
			roughness: .95
		});
		const targetRed = new MeshBasicMaterial({ color: 16739179 });
		const targetWhite = new MeshBasicMaterial({ color: 16317180 });
		const pole = makeBox$1(.14, 1.5, .14, woodMat);
		pole.position.y = .75;
		this.pivot.add(pole);
		const arms = makeBox$1(1.05, .12, .12, woodMat);
		arms.position.y = 1.15;
		this.pivot.add(arms);
		const torso = makeBox$1(.52, .66, .36, strawMat);
		torso.position.y = 1.05;
		this.pivot.add(torso);
		const head = makeBox$1(.36, .36, .36, strawMat);
		head.position.y = 1.62;
		this.pivot.add(head);
		const ringOuter = new Mesh(new CircleGeometry(.18, 12), targetRed);
		ringOuter.position.set(0, 1.05, .19);
		this.pivot.add(ringOuter);
		const ringInner = new Mesh(new CircleGeometry(.09, 10), targetWhite);
		ringInner.position.set(0, 1.05, .195);
		this.pivot.add(ringInner);
	}
	triggerHit() {
		this.wobble = 1;
	}
	update(dt) {
		if (this.wobble > 0) {
			this.wobble = Math.max(0, this.wobble - dt * 1.9);
			this.pivot.rotation.z = Math.sin(this.wobble * Math.PI * 5) * .35 * this.wobble;
			this.pivot.rotation.x = -Math.sin(this.wobble * Math.PI * 3) * .25 * this.wobble;
		} else this.pivot.rotation.set(0, 0, 0);
	}
};
var SpookyMonster = class {
	root = new Group();
	id;
	name;
	archetype;
	powerScale;
	baseLife;
	life;
	defeated = false;
	visual = new Group();
	home;
	patrolRadius;
	phase;
	badge;
	leftWing;
	rightWing;
	constructor(spec, groundY) {
		this.id = spec.id;
		this.name = spec.name;
		this.archetype = spec.archetype;
		this.powerScale = spec.powerScale;
		this.baseLife = spec.baseLife;
		this.life = spec.baseLife;
		this.home = new Vector3(spec.homeX, groundY, spec.homeZ);
		this.patrolRadius = spec.patrolRadius;
		this.phase = (spec.homeX * .23 + spec.homeZ * .41) % (Math.PI * 2);
		this.root.position.copy(this.home);
		this.root.add(this.visual);
		this.buildVisual(spec.archetype);
		this.badge = makeFloatingBadge(`❤️ ${this.life} · 💥${getPrimaryWeakIcon(this.archetype)}`, "#c578ff");
		this.badge.position.set(0, spec.archetype === "bat" ? 2.5 : 1.9, 0);
		this.root.add(this.badge);
	}
	setLife(newLife) {
		if (this.life === newLife) return;
		this.life = newLife;
		this.root.remove(this.badge);
		this.badge = makeFloatingBadge(`❤️ ${this.life} · 💥${getPrimaryWeakIcon(this.archetype)}`, "#c578ff");
		this.badge.position.set(0, this.archetype === "bat" ? 2.5 : 1.9, 0);
		this.root.add(this.badge);
	}
	markDefeated() {
		this.defeated = true;
		this.root.visible = false;
	}
	revive() {
		this.defeated = false;
		this.root.visible = true;
		this.root.position.copy(this.home);
	}
	buildVisual(kind) {
		if (kind === "slime") {
			const slimeMat = new MeshStandardMaterial({
				color: 6436520,
				emissive: 3479398,
				emissiveIntensity: .45,
				roughness: .35
			});
			const blob = makeBox$1(.95, .72, .95, slimeMat);
			blob.position.y = .36;
			this.visual.add(blob);
			const top = makeBox$1(.7, .24, .7, slimeMat);
			top.position.y = .78;
			this.visual.add(top);
			for (const s of [-1, 1]) {
				const eye = makeBox$1(.14, .14, .06, new MeshBasicMaterial({ color: 6488016 }));
				eye.position.set(s * .22, .46, .47);
				this.visual.add(eye);
			}
		} else if (kind === "bat") {
			const batMat = new MeshStandardMaterial({
				color: 2761533,
				roughness: .8
			});
			const body = makeBox$1(.55, .48, .48, batMat);
			body.position.y = 1.35;
			this.visual.add(body);
			for (const s of [-1, 1]) {
				const ear = new Mesh(new ConeGeometry(.1, .24, 4), batMat);
				ear.position.set(s * .16, 1.7, 0);
				this.visual.add(ear);
				const eye = makeBox$1(.1, .1, .05, new MeshBasicMaterial({ color: 16757575 }));
				eye.position.set(s * .12, 1.42, .24);
				this.visual.add(eye);
			}
			const wGeoR = new BoxGeometry(.72, .32, .06);
			wGeoR.translate(.36, 0, 0);
			this.rightWing = new Mesh(wGeoR, batMat);
			this.rightWing.position.set(.24, 1.4, 0);
			this.visual.add(this.rightWing);
			const wGeoL = new BoxGeometry(.72, .32, .06);
			wGeoL.translate(-.36, 0, 0);
			this.leftWing = new Mesh(wGeoL, batMat);
			this.leftWing.position.set(-.24, 1.4, 0);
			this.visual.add(this.leftWing);
		} else if (kind === "rat") {
			const ghostMat = new MeshStandardMaterial({
				color: 7270610,
				emissive: 2329715,
				emissiveIntensity: .4,
				transparent: true,
				opacity: .85
			});
			const body = makeBox$1(.62, .42, .92, ghostMat);
			body.position.y = .28;
			this.visual.add(body);
			const nose = makeBox$1(.28, .22, .32, ghostMat);
			nose.position.set(0, .26, .56);
			this.visual.add(nose);
			for (const s of [-1, 1]) {
				const ear = makeBox$1(.18, .2, .08, ghostMat);
				ear.position.set(s * .2, .54, .26);
				this.visual.add(ear);
				const eye = makeBox$1(.08, .08, .05, new MeshBasicMaterial({ color: 16743252 }));
				eye.position.set(s * .14, .36, .47);
				this.visual.add(eye);
			}
		} else if (kind === "spider") {
			const darkMat = new MeshStandardMaterial({
				color: 1709862,
				roughness: .7
			});
			const abd = makeBox$1(.75, .52, .78, darkMat);
			abd.position.set(0, .44, -.18);
			this.visual.add(abd);
			const head = makeBox$1(.46, .36, .42, darkMat);
			head.position.set(0, .38, .36);
			this.visual.add(head);
			for (const s of [-1, 1]) {
				for (const ey of [.44, .34]) {
					const eye = makeBox$1(.08, .08, .04, new MeshBasicMaterial({ color: 5701544 }));
					eye.position.set(s * .12, ey, .57);
					this.visual.add(eye);
				}
				for (const lz of [
					-.35,
					-.1,
					.15,
					.35
				]) {
					const leg = makeBox$1(.55, .08, .08, darkMat);
					leg.position.set(s * .5, .25, lz);
					leg.rotation.z = -s * .45;
					this.visual.add(leg);
				}
			}
		} else if (kind === "crab") {
			const shellMat = new MeshStandardMaterial({
				color: 3903141,
				emissive: 1262164,
				emissiveIntensity: .4,
				roughness: .5
			});
			const body = makeBox$1(.92, .38, .68, shellMat);
			body.position.y = .3;
			this.visual.add(body);
			for (const s of [-1, 1]) {
				const claw = makeBox$1(.32, .24, .38, shellMat);
				claw.position.set(s * .55, .42, .42);
				this.visual.add(claw);
				const eye = makeBox$1(.1, .14, .08, new MeshBasicMaterial({ color: 16765530 }));
				eye.position.set(s * .22, .56, .28);
				this.visual.add(eye);
			}
		} else if (kind === "pumpkin") {
			const pumpMat = new MeshStandardMaterial({
				color: 15100447,
				emissive: 8006400,
				emissiveIntensity: .45,
				roughness: .72
			});
			const bulb = new Mesh(new SphereGeometry(.52, 8, 7), pumpMat);
			bulb.scale.set(1.1, .9, 1);
			bulb.position.y = .52;
			bulb.castShadow = true;
			this.visual.add(bulb);
			const stem = makeBox$1(.12, .24, .12, new MeshStandardMaterial({ color: 3104306 }));
			stem.position.set(0, 1.02, 0);
			this.visual.add(stem);
			const glow = new MeshBasicMaterial({ color: 16770155 });
			for (const s of [-1, 1]) {
				const eye = makeBox$1(.14, .12, .08, glow);
				eye.position.set(s * .18, .6, .48);
				eye.rotation.z = s * .25;
				this.visual.add(eye);
			}
			const mouth = makeBox$1(.38, .1, .08, glow);
			mouth.position.set(0, .36, .49);
			this.visual.add(mouth);
		} else if (kind === "lantern") {
			const iron = new MeshStandardMaterial({
				color: 1843242,
				roughness: .6,
				metalness: .45
			});
			const flame = new MeshBasicMaterial({ color: 16740518 });
			const cage = makeBox$1(.62, .82, .62, iron);
			cage.position.y = 1.25;
			this.visual.add(cage);
			const core = makeBox$1(.46, .56, .66, flame);
			core.position.y = 1.25;
			this.visual.add(core);
			for (const s of [-1, 1]) {
				const eye = makeBox$1(.11, .11, .04, iron);
				eye.position.set(s * .12, 1.32, .34);
				this.visual.add(eye);
			}
			const cap = new Mesh(new ConeGeometry(.5, .36, 4), iron);
			cap.position.y = 1.82;
			cap.rotation.y = Math.PI / 4;
			this.visual.add(cap);
		} else {
			const boneMat = new MeshStandardMaterial({
				color: 15130312,
				roughness: .85
			});
			const body = makeBox$1(.56, .65, .44, new MeshStandardMaterial({
				color: 4530750,
				roughness: .88
			}));
			body.position.y = .45;
			this.visual.add(body);
			const head = makeBox$1(.46, .44, .44, boneMat);
			head.position.y = 1.02;
			this.visual.add(head);
			for (const s of [-1, 1]) {
				const horn = new Mesh(new ConeGeometry(.08, .26, 4), boneMat);
				horn.position.set(s * .18, 1.32, 0);
				horn.rotation.z = -s * .3;
				this.visual.add(horn);
				const eye = makeBox$1(.1, .1, .05, new MeshBasicMaterial({ color: 16734830 }));
				eye.position.set(s * .11, 1.05, .22);
				this.visual.add(eye);
			}
		}
	}
	update(dt, time, kittyPos) {
		if (this.defeated) return;
		const dxK = kittyPos.x - this.root.position.x;
		const dzK = kittyPos.z - this.root.position.z;
		if (Math.hypot(dxK, dzK) < 5.5) this.root.rotation.y = Math.atan2(dxK, dzK);
		else if (this.patrolRadius > 0) {
			const ang = time * .55 + this.phase;
			const nx = this.home.x + Math.cos(ang) * this.patrolRadius;
			const nz = this.home.z + Math.sin(ang) * this.patrolRadius;
			const vx = nx - this.root.position.x;
			const vz = nz - this.root.position.z;
			this.root.position.x = nx;
			this.root.position.z = nz;
			if (Math.hypot(vx, vz) > .001) this.root.rotation.y = Math.atan2(vx, vz);
		}
		if (this.archetype === "bat" && this.leftWing && this.rightWing) {
			const flap = Math.sin(time * 12 + this.phase) * .55;
			this.rightWing.rotation.z = flap;
			this.leftWing.rotation.z = -flap;
			this.visual.position.y = Math.sin(time * 3.2 + this.phase) * .24;
		} else {
			const bounce = Math.abs(Math.sin(time * 3.8 + this.phase));
			this.visual.position.y = bounce * .22;
			this.visual.scale.set(1 + (1 - bounce) * .08, .92 + bounce * .14, 1 + (1 - bounce) * .08);
		}
	}
};
/**
* Chapter 1 Endboss — Bramble Shade (Dornenschatten), towering shadow guardian!
*/
var ChapterEndboss = class {
	root = new Group();
	defeated = false;
	body = new Group();
	runes = [];
	beacon;
	hitShake = 0;
	constructor(pos) {
		this.root.position.copy(pos);
		this.root.add(this.body);
		const shadowMat = new MeshStandardMaterial({
			color: 1708840,
			emissive: 3019860,
			emissiveIntensity: .5,
			roughness: .7
		});
		const vineMat = new MeshStandardMaterial({
			color: 2510134,
			emissive: 1060381,
			emissiveIntensity: .4,
			roughness: .85
		});
		const eyeMat = new MeshBasicMaterial({ color: 16765530 });
		const runeMat = new MeshBasicMaterial({ color: 12941567 });
		const cloak = new Mesh(new ConeGeometry(1.15, 2.4, 7), shadowMat);
		cloak.position.y = 1.35;
		cloak.castShadow = true;
		this.body.add(cloak);
		const shoulders = makeBox$1(2, .55, 1, vineMat);
		shoulders.position.y = 2.2;
		this.body.add(shoulders);
		const head = makeBox$1(1.1, 1.05, 1, shadowMat);
		head.position.y = 2.95;
		this.body.add(head);
		for (const s of [-1, 1]) {
			const antler = new Mesh(new ConeGeometry(.22, .95, 5), vineMat);
			antler.position.set(s * .56, 3.7, 0);
			antler.rotation.z = -s * .35;
			this.body.add(antler);
			const eye = makeBox$1(.24, .16, .08, eyeMat);
			eye.position.set(s * .25, 3.02, .51);
			eye.rotation.z = -s * .18;
			this.body.add(eye);
		}
		const runeGeo = new OctahedronGeometry(.22, 0);
		for (let i = 0; i < 4; i++) {
			const r = new Mesh(runeGeo, runeMat);
			this.root.add(r);
			this.runes.push(r);
		}
		this.beacon = new Mesh(new CylinderGeometry(.18, .65, 22, 8, 1, true), new MeshBasicMaterial({
			color: 12941567,
			transparent: true,
			opacity: .12,
			depthWrite: false,
			side: 2
		}));
		this.beacon.position.y = 11;
		this.root.add(this.beacon);
		const badge = makeFloatingBadge("BOSS", "#ff6b81");
		badge.position.set(0, 4.7, 0);
		this.root.add(badge);
	}
	triggerHit() {
		this.hitShake = 1;
	}
	markDefeated() {
		this.defeated = true;
		this.root.visible = false;
	}
	revive() {
		this.defeated = false;
		this.root.visible = true;
	}
	update(dt, time, kittyPos) {
		if (this.defeated) return;
		const dx = kittyPos.x - this.root.position.x;
		const dz = kittyPos.z - this.root.position.z;
		this.body.rotation.y = Math.atan2(dx, dz);
		let shakeX = 0;
		if (this.hitShake > 0) {
			this.hitShake = Math.max(0, this.hitShake - dt * 2.5);
			shakeX = Math.sin(this.hitShake * Math.PI * 8) * .35 * this.hitShake;
		}
		this.body.position.set(shakeX, Math.sin(time * 2.1) * .18 + .15, 0);
		this.runes.forEach((r, idx) => {
			const a = time * 1.6 + idx * Math.PI / 2;
			r.position.set(Math.cos(a) * 1.9, 2.2 + Math.sin(time * 3 + idx) * .35, Math.sin(a) * 1.9);
			r.rotation.y = a * 2;
		});
		this.beacon.rotation.y = time * .5;
	}
};
/**
* District Mini-Boss guarding one of the 3 Moon-Lantern Shards!
*/
var ShardMiniBoss = class {
	root = new Group();
	spec;
	defeated = false;
	body = new Group();
	shardCrystal;
	beacon;
	hitShake = 0;
	constructor(spec, groundY) {
		this.spec = spec;
		this.root.position.set(spec.x, groundY, spec.z);
		this.root.add(this.body);
		const primaryColor = spec.archetype === "gremlin" ? 6117227 : spec.archetype === "king-crab" ? 2981274 : 7030570;
		const primary = new MeshStandardMaterial({
			color: primaryColor,
			emissive: primaryColor,
			emissiveIntensity: .2,
			roughness: .78
		});
		const eyeMat = new MeshBasicMaterial({ color: spec.shardColor });
		if (spec.archetype === "king-crab") {
			const shell = makeBox$1(1.8, .78, 1.3, primary);
			shell.position.y = .6;
			this.body.add(shell);
			for (const s of [-1, 1]) {
				const claw = makeBox$1(.56, .44, .75, primary);
				claw.position.set(s * 1.08, .78, .75);
				this.body.add(claw);
				const eye = makeBox$1(.18, .24, .12, eyeMat);
				eye.position.set(s * .36, 1.12, .52);
				this.body.add(eye);
			}
		} else if (spec.archetype === "scarecrow") {
			const pole = makeBox$1(.24, 2.2, .24, primary);
			pole.position.y = 1.1;
			this.body.add(pole);
			const arms = makeBox$1(2.2, .22, .22, primary);
			arms.position.y = 1.72;
			this.body.add(arms);
			const coat = new Mesh(new ConeGeometry(.76, 1.5, 6), new MeshStandardMaterial({
				color: 3876424,
				roughness: .9
			}));
			coat.position.y = 1.15;
			this.body.add(coat);
			const head = makeBox$1(.76, .72, .72, new MeshStandardMaterial({ color: 14267244 }));
			head.position.y = 2.25;
			this.body.add(head);
			const hat = new Mesh(new ConeGeometry(.64, .85, 6), new MeshStandardMaterial({ color: 1907238 }));
			hat.position.y = 2.95;
			this.body.add(hat);
			for (const s of [-1, 1]) {
				const eye = makeBox$1(.15, .14, .06, eyeMat);
				eye.position.set(s * .18, 2.3, .37);
				this.body.add(eye);
			}
		} else {
			const torso = makeBox$1(1.3, 1.25, .95, primary);
			torso.position.y = .85;
			this.body.add(torso);
			const head = makeBox$1(.92, .78, .86, primary);
			head.position.y = 1.82;
			this.body.add(head);
			for (const s of [-1, 1]) {
				const ear = new Mesh(new ConeGeometry(.18, .55, 4), primary);
				ear.position.set(s * .56, 2.02, 0);
				ear.rotation.z = -s * .65;
				this.body.add(ear);
				const eye = makeBox$1(.18, .14, .06, eyeMat);
				eye.position.set(s * .2, 1.88, .44);
				this.body.add(eye);
			}
		}
		this.shardCrystal = new Mesh(new OctahedronGeometry(.36, 0), new MeshBasicMaterial({ color: spec.shardColor }));
		this.shardCrystal.position.y = 3.25;
		this.root.add(this.shardCrystal);
		this.beacon = new Mesh(new CylinderGeometry(.1, .38, 16, 8, 1, true), new MeshBasicMaterial({
			color: spec.shardColor,
			transparent: true,
			opacity: .1,
			depthWrite: false,
			side: 2
		}));
		this.beacon.position.y = 8;
		this.root.add(this.beacon);
		const badge = makeFloatingBadge("SHARD", `#${spec.shardColor.toString(16).padStart(6, "0")}`);
		badge.position.set(0, 4.15, 0);
		this.root.add(badge);
	}
	triggerHit() {
		this.hitShake = 1;
	}
	markDefeated() {
		this.defeated = true;
		this.root.visible = false;
	}
	revive() {
		this.defeated = false;
		this.root.visible = true;
	}
	update(dt, time, kittyPos) {
		if (this.defeated) return;
		const dx = kittyPos.x - this.root.position.x;
		const dz = kittyPos.z - this.root.position.z;
		this.body.rotation.y = Math.atan2(dx, dz);
		let shakeX = 0;
		if (this.hitShake > 0) {
			this.hitShake = Math.max(0, this.hitShake - dt * 2.5);
			shakeX = Math.sin(this.hitShake * Math.PI * 8) * .3 * this.hitShake;
		}
		this.body.position.set(shakeX, Math.abs(Math.sin(time * 2.6)) * .14, 0);
		this.shardCrystal.position.y = 3.25 + Math.sin(time * 3) * .22;
		this.shardCrystal.rotation.y = time * 1.8;
	}
};
/**
* Chapter 2 Arcane Code-Lock Pylon — kitty solves 3 math riddles to crack its code & break a chain!
*/
var ArcaneCodeLock = class {
	root = new Group();
	spec;
	unlocked = false;
	lockCore;
	ring;
	beacon;
	coreMat;
	badge;
	constructor(spec, groundY) {
		this.spec = spec;
		this.root.position.set(spec.x, groundY, spec.z);
		this.root.visible = false;
		const stoneMat = new MeshStandardMaterial({
			color: 2765128,
			roughness: .85
		});
		const base = makeBox$1(1.2, .35, 1.2, stoneMat);
		base.position.y = .18;
		this.root.add(base);
		const pillar = makeBox$1(.7, 1.5, .7, stoneMat);
		pillar.position.y = 1.05;
		this.root.add(pillar);
		this.coreMat = new MeshBasicMaterial({ color: spec.color });
		this.lockCore = new Mesh(new OctahedronGeometry(.42, 0), this.coreMat);
		this.lockCore.position.y = 2.45;
		this.root.add(this.lockCore);
		this.ring = new Mesh(new TorusGeometry(.72, .06, 8, 18), new MeshBasicMaterial({ color: spec.color }));
		this.ring.position.y = 2.45;
		this.root.add(this.ring);
		this.beacon = new Mesh(new CylinderGeometry(.1, .36, 16, 8, 1, true), new MeshBasicMaterial({
			color: spec.color,
			transparent: true,
			opacity: .12,
			depthWrite: false,
			side: 2
		}));
		this.beacon.position.y = 8;
		this.root.add(this.beacon);
		this.badge = makeFloatingBadge("CODE LOCK", `#${spec.color.toString(16).padStart(6, "0")}`);
		this.badge.position.set(0, 3.65, 0);
		this.root.add(this.badge);
	}
	setActive(active) {
		this.root.visible = active;
	}
	setUnlocked(unlocked) {
		this.unlocked = unlocked;
		this.coreMat.color.setHex(unlocked ? 3462041 : this.spec.color);
		this.ring.material.color.setHex(unlocked ? 3462041 : this.spec.color);
		this.beacon.visible = !unlocked;
		this.badge.visible = !unlocked;
	}
	update(_dt, time) {
		if (!this.root.visible) return;
		this.lockCore.position.y = 2.45 + Math.sin(time * 2.8) * .16;
		this.lockCore.rotation.y = time * (this.unlocked ? .6 : 2.1);
		this.ring.rotation.x = time * 1.4;
		this.ring.rotation.y = time * 1.1;
	}
};
/**
* Chapter 2 Shadow Cage (holding Lumia!) + Endboss Lord Umbra (Schattenmagier Umbra)!
*/
var Chapter2CageBoss = class {
	root = new Group();
	cageCenterOffset = new Vector3(0, 1.35, 0);
	defeated = false;
	cageGroup = new Group();
	bossBody = new Group();
	chainRings = [];
	beacon;
	hitShake = 0;
	constructor(pos) {
		this.root.position.copy(pos);
		this.root.visible = false;
		this.root.add(this.cageGroup);
		this.root.add(this.bossBody);
		const barMat = new MeshStandardMaterial({
			color: 2038070,
			emissive: 4988309,
			emissiveIntensity: .45,
			roughness: .4,
			metalness: .5
		});
		const base = new Mesh(new CylinderGeometry(1.15, 1.25, .22, 8), barMat);
		base.position.y = .11;
		this.cageGroup.add(base);
		const roof = new Mesh(new ConeGeometry(1.22, .72, 8), barMat);
		roof.position.y = 2.85;
		this.cageGroup.add(roof);
		for (let i = 0; i < 8; i++) {
			const a = i / 8 * Math.PI * 2;
			const bar = new Mesh(new CylinderGeometry(.055, .055, 2.4, 6), barMat);
			bar.position.set(Math.cos(a) * 1, 1.35, Math.sin(a) * 1);
			this.cageGroup.add(bar);
		}
		const ringColors = [
			16757575,
			6488016,
			12941567
		];
		for (let i = 0; i < 3; i++) {
			const ring = new Mesh(new TorusGeometry(1.28, .06, 8, 20), new MeshBasicMaterial({ color: ringColors[i] }));
			ring.rotation.x = Math.PI / 2;
			ring.position.y = .8 + i * .65;
			this.cageGroup.add(ring);
			this.chainRings.push(ring);
		}
		this.bossBody.position.set(2.3, 0, .6);
		const robeMat = new MeshStandardMaterial({
			color: 1445673,
			emissive: 3868516,
			emissiveIntensity: .5,
			roughness: .7
		});
		const trimMat = new MeshBasicMaterial({ color: 16736162 });
		const cloak = new Mesh(new ConeGeometry(.95, 2.2, 7), robeMat);
		cloak.position.y = 1.2;
		this.bossBody.add(cloak);
		const head = makeBox$1(.85, .85, .85, robeMat);
		head.position.y = 2.55;
		this.bossBody.add(head);
		const hatBrim = new Mesh(new CylinderGeometry(.95, 1, .1, 8), robeMat);
		hatBrim.position.y = 3;
		this.bossBody.add(hatBrim);
		const hatTip = new Mesh(new ConeGeometry(.55, 1.2, 7), robeMat);
		hatTip.position.set(0, 3.6, -.1);
		hatTip.rotation.x = -.2;
		this.bossBody.add(hatTip);
		for (const s of [-1, 1]) {
			const eye = makeBox$1(.18, .12, .06, trimMat);
			eye.position.set(s * .2, 2.6, .44);
			this.bossBody.add(eye);
		}
		const staff = makeBox$1(.1, 2.8, .1, new MeshStandardMaterial({ color: 4988309 }));
		staff.position.set(.85, 1.5, .2);
		this.bossBody.add(staff);
		const orb = new Mesh(new OctahedronGeometry(.28, 0), trimMat);
		orb.position.set(.85, 2.95, .2);
		this.bossBody.add(orb);
		this.beacon = new Mesh(new CylinderGeometry(.22, .75, 24, 8, 1, true), new MeshBasicMaterial({
			color: 16736162,
			transparent: true,
			opacity: .13,
			depthWrite: false,
			side: 2
		}));
		this.beacon.position.y = 12;
		this.root.add(this.beacon);
		const badge = makeFloatingBadge("LORD UMBRA", "#ff5fa2");
		badge.position.set(1.1, 4.7, 0);
		this.root.add(badge);
	}
	getLumiaCageWorldPos() {
		return this.root.position.clone().add(this.cageCenterOffset);
	}
	setActive(active) {
		this.root.visible = active && !this.defeated;
	}
	setBrokenLockCount(brokenCount) {
		this.chainRings.forEach((ring, idx) => {
			ring.visible = idx >= brokenCount;
		});
	}
	triggerHit() {
		this.hitShake = 1;
	}
	markDefeated() {
		this.defeated = true;
		this.root.visible = false;
	}
	revive() {
		this.defeated = false;
	}
	update(dt, time, kittyPos) {
		if (!this.root.visible || this.defeated) return;
		const dx = kittyPos.x - (this.root.position.x + this.bossBody.position.x);
		const dz = kittyPos.z - (this.root.position.z + this.bossBody.position.z);
		this.bossBody.rotation.y = Math.atan2(dx, dz);
		let shakeX = 0;
		if (this.hitShake > 0) {
			this.hitShake = Math.max(0, this.hitShake - dt * 2.5);
			shakeX = Math.sin(this.hitShake * Math.PI * 8) * .35 * this.hitShake;
		}
		this.bossBody.position.x = 2.3 + shakeX;
		this.bossBody.position.y = Math.sin(time * 2.4) * .22 + .15;
		this.chainRings.forEach((r, idx) => {
			r.rotation.z = time * (idx % 2 === 0 ? 1.5 : -1.5);
		});
		this.beacon.rotation.y = time * .6;
	}
};
//#endregion
//#region src/games/citty/world/shopkeepers.ts
var KEEPER_PROFILES = {
	tavern: {
		displayName: "Barnaby",
		title: "Ghostly Barkeep",
		accentColor: 16754744,
		hovering: true,
		lines: [
			"Hoo-hoo! A midnight regular! Warm milk is on the house, little cat.",
			"Mind the hearth — my spectral tail caught a spark last Tuesday!",
			"Meow right back at ya! Best company in Citadel Square."
		]
	},
	apothecary: {
		displayName: "Grimelda",
		title: "Hooded Alchemist",
		accentColor: 5698984,
		hovering: false,
		lines: [
			"Careful on the counter! That green brew makes whiskers sparkle.",
			"Fresh catnip elixir, steeped under tonight’s full moon!",
			"Purr-fect timing, kitty. Keep an eye on the cauldron for me!"
		]
	},
	witch: {
		displayName: "Morgana",
		title: "Midnight Witch",
		accentColor: 12941567,
		hovering: true,
		lines: [
			"Ah, my favorite familiar returns! The velvet cat bed is all yours.",
			"Don’t mind the spell circle — it stays extra toasty for naps.",
			"A lucky meow in my cottage brings seven nights of moonbeams!"
		]
	},
	curiosity: {
		displayName: "Mr. Rattles",
		title: "Skeleton Antiquarian",
		accentColor: 16765530,
		hovering: false,
		lines: [
			"I’ve got a bone to pick with dust… oh! Welcome, tiny feline!",
			"Gaze into the crystal ball — it foresees many chin scratches.",
			"Clack-clack! That spooky little meow rattled my ribs!"
		]
	},
	fishmonger: {
		displayName: "Capt. Barnacle",
		title: "Phantom Fishmonger",
		accentColor: 16747341,
		hovering: true,
		lines: [
			"Ahoy, little stowaway! Sniffing out tonight’s moonlit catch?",
			"Hop right up on the stall — plenty of silver fish to spare!",
			"Arrr, a sea-cat’s meow brings calm mist to Whispering Docks!"
		]
	},
	caretaker: {
		displayName: "Hollow Jack",
		title: "Pumpkin Caretaker",
		accentColor: 6488016,
		hovering: false,
		lines: [
			"Heh-heh… don’t mind the coffin, the neighbor just went for a stroll.",
			"Always glad to hear soft paws in the Old Graveyard.",
			"What a haunting little meow! Even the ghosts are grinning."
		]
	}
};
/**
* Low-poly animated spooky shopkeeper matching Citty's stylized blocky PS1 charm.
* Faces +Z in local space.
*/
var SpookyShopkeeper = class {
	root = new Group();
	displayName;
	title;
	role;
	bodyGroup = new Group();
	headGroup = new Group();
	rightArm = new Group();
	leftArm = new Group();
	hovering;
	lines;
	baseY = 0;
	baseRotY = 0;
	currentYaw = 0;
	bounce = 0;
	lineIndex = 0;
	greetedThisVisit = false;
	tmpWorldPos = new Vector3();
	tmpParentQuat = new Quaternion();
	constructor(role) {
		this.role = role;
		const profile = KEEPER_PROFILES[role];
		this.displayName = profile.displayName;
		this.title = profile.title;
		this.hovering = profile.hovering;
		this.lines = profile.lines;
		this.root.add(this.bodyGroup);
		this.buildCharacter(role);
	}
	setPlacement(lx, ly, lz, rotY = 0) {
		this.baseY = ly;
		this.baseRotY = rotY;
		this.currentYaw = rotY;
		this.root.position.set(lx, ly, lz);
		this.root.rotation.y = rotY;
	}
	getWorldPosition(target = this.tmpWorldPos) {
		return this.root.getWorldPosition(target);
	}
	resetVisitGreeting() {
		this.greetedThisVisit = false;
	}
	hasGreetedThisVisit() {
		return this.greetedThisVisit;
	}
	markGreeted() {
		this.greetedThisVisit = true;
	}
	triggerGreeting() {
		this.bounce = 1;
		const text = this.lines[this.lineIndex % this.lines.length];
		this.lineIndex += 1;
		return {
			speaker: `${this.displayName} (${this.title})`,
			text
		};
	}
	makeBox(w, h, d, mat) {
		const mesh = new Mesh(new BoxGeometry(w, h, d), mat);
		mesh.castShadow = true;
		mesh.receiveShadow = true;
		return mesh;
	}
	buildCharacter(role) {
		const darkCloak = new MeshStandardMaterial({
			color: 1974315,
			roughness: .9
		});
		const spectralMat = new MeshStandardMaterial({
			color: 11989247,
			emissive: 3906232,
			emissiveIntensity: .45,
			transparent: true,
			opacity: .82,
			roughness: .5
		});
		const seaGhostMat = new MeshStandardMaterial({
			color: 9368276,
			emissive: 3119482,
			emissiveIntensity: .45,
			transparent: true,
			opacity: .84,
			roughness: .5
		});
		const boneMat = new MeshStandardMaterial({
			color: 15393487,
			roughness: .85
		});
		const eyeGlowMat = (color) => new MeshBasicMaterial({ color });
		this.leftArm.position.set(-.42, 1.15, 0);
		this.rightArm.position.set(.42, 1.15, 0);
		this.bodyGroup.add(this.leftArm, this.rightArm);
		this.headGroup.position.set(0, 1.52, 0);
		this.bodyGroup.add(this.headGroup);
		if (role === "tavern") {
			const ghostTail = new Mesh(new ConeGeometry(.45, .7, 6), spectralMat);
			ghostTail.rotation.x = Math.PI;
			ghostTail.position.y = .45;
			this.bodyGroup.add(ghostTail);
			const torso = this.makeBox(.68, .65, .46, spectralMat);
			torso.position.y = 1.05;
			this.bodyGroup.add(torso);
			const vest = this.makeBox(.71, .48, .49, new MeshStandardMaterial({
				color: 6038058,
				roughness: .85
			}));
			vest.position.y = 1;
			this.bodyGroup.add(vest);
			const bowTie = this.makeBox(.24, .09, .08, new MeshStandardMaterial({ color: 16757575 }));
			bowTie.position.set(0, 1.24, .25);
			this.bodyGroup.add(bowTie);
			const head = this.makeBox(.52, .5, .5, spectralMat);
			this.headGroup.add(head);
			for (const s of [-1, 1]) {
				const eye = this.makeBox(.1, .13, .06, eyeGlowMat(1450552));
				eye.position.set(s * .12, .04, .24);
				this.headGroup.add(eye);
				const pupil = this.makeBox(.04, .04, .02, eyeGlowMat(16773544));
				pupil.position.set(s * .12, .05, .27);
				this.headGroup.add(pupil);
			}
			const lArm = this.makeBox(.18, .45, .18, spectralMat);
			lArm.position.y = -.18;
			this.leftArm.add(lArm);
			const rArm = this.makeBox(.18, .45, .18, spectralMat);
			rArm.position.set(0, -.14, .16);
			rArm.rotation.x = -.6;
			this.rightArm.add(rArm);
			const mug = this.makeBox(.18, .24, .18, new MeshStandardMaterial({ color: 13210180 }));
			mug.position.set(0, -.22, .34);
			this.rightArm.add(mug);
		} else if (role === "apothecary") {
			const robeMat = new MeshStandardMaterial({
				color: 1985085,
				roughness: .9
			});
			const trimMat = new MeshStandardMaterial({
				color: 3635811,
				roughness: .85
			});
			const robe = new Mesh(new CylinderGeometry(.32, .52, 1.32, 6), robeMat);
			robe.position.y = .66;
			robe.castShadow = true;
			this.bodyGroup.add(robe);
			const collar = this.makeBox(.7, .16, .55, trimMat);
			collar.position.y = 1.28;
			this.bodyGroup.add(collar);
			const hood = this.makeBox(.56, .52, .56, robeMat);
			this.headGroup.add(hood);
			const shadowFace = this.makeBox(.4, .36, .08, darkCloak);
			shadowFace.position.set(0, -.02, .25);
			this.headGroup.add(shadowFace);
			const hoodTip = new Mesh(new ConeGeometry(.3, .46, 4), robeMat);
			hoodTip.position.set(0, .42, -.08);
			hoodTip.rotation.x = -.35;
			hoodTip.rotation.y = Math.PI / 4;
			this.headGroup.add(hoodTip);
			for (const s of [-1, 1]) {
				const eye = this.makeBox(.09, .07, .04, eyeGlowMat(16765516));
				eye.position.set(s * .1, .02, .29);
				this.headGroup.add(eye);
			}
			const lArm = this.makeBox(.2, .5, .2, robeMat);
			lArm.position.y = -.2;
			this.leftArm.add(lArm);
			const rArm = this.makeBox(.2, .5, .2, robeMat);
			rArm.position.set(0, -.14, .18);
			rArm.rotation.x = -.65;
			this.rightArm.add(rArm);
			const flask = new Mesh(new SphereGeometry(.14, 7, 7), new MeshBasicMaterial({ color: 5701544 }));
			flask.position.set(0, -.18, .38);
			this.rightArm.add(flask);
		} else if (role === "witch") {
			const plumMat = new MeshStandardMaterial({
				color: 3874388,
				roughness: .88
			});
			const goldMat = new MeshStandardMaterial({
				color: 16238920,
				roughness: .4,
				metalness: .3
			});
			const dress = new Mesh(new ConeGeometry(.56, 1.32, 7), plumMat);
			dress.position.y = .72;
			dress.castShadow = true;
			this.bodyGroup.add(dress);
			const faceMat = new MeshStandardMaterial({
				color: 9348762,
				roughness: .85
			});
			const head = this.makeBox(.46, .44, .46, faceMat);
			this.headGroup.add(head);
			for (const s of [-1, 1]) {
				const eye = this.makeBox(.09, .08, .04, eyeGlowMat(14254335));
				eye.position.set(s * .11, .03, .23);
				this.headGroup.add(eye);
			}
			const brim = new Mesh(new CylinderGeometry(.56, .58, .07, 10), darkCloak);
			brim.position.y = .22;
			this.headGroup.add(brim);
			const hatCone = new Mesh(new ConeGeometry(.32, .78, 8), darkCloak);
			hatCone.position.set(0, .62, -.04);
			hatCone.rotation.x = -.15;
			this.headGroup.add(hatCone);
			const buckle = this.makeBox(.16, .12, .08, goldMat);
			buckle.position.set(0, .3, .28);
			this.headGroup.add(buckle);
			const lArm = this.makeBox(.16, .48, .16, plumMat);
			lArm.position.y = -.18;
			this.leftArm.add(lArm);
			const rArm = this.makeBox(.16, .48, .16, plumMat);
			rArm.position.set(0, -.14, .16);
			rArm.rotation.x = -.6;
			this.rightArm.add(rArm);
			const wand = this.makeBox(.05, .05, .55, new MeshStandardMaterial({ color: 6044708 }));
			wand.position.set(0, -.18, .44);
			this.rightArm.add(wand);
			const wandTip = new Mesh(new OctahedronGeometry(.09, 0), eyeGlowMat(14720767));
			wandTip.position.set(0, -.18, .72);
			this.rightArm.add(wandTip);
		} else if (role === "curiosity") {
			const coatMat = new MeshStandardMaterial({
				color: 2893888,
				roughness: .85
			});
			const goldMat = new MeshStandardMaterial({
				color: 16765530,
				roughness: .35,
				metalness: .4
			});
			for (const s of [-1, 1]) {
				const leg = this.makeBox(.14, .62, .14, boneMat);
				leg.position.set(s * .16, .31, 0);
				this.bodyGroup.add(leg);
			}
			const torso = this.makeBox(.62, .68, .38, coatMat);
			torso.position.y = .96;
			this.bodyGroup.add(torso);
			for (const ry of [
				.82,
				.96,
				1.1
			]) {
				const rib = this.makeBox(.32, .06, .06, boneMat);
				rib.position.set(0, ry, .2);
				this.bodyGroup.add(rib);
			}
			const skull = this.makeBox(.46, .42, .44, boneMat);
			skull.position.y = .05;
			this.headGroup.add(skull);
			const jaw = this.makeBox(.32, .14, .32, boneMat);
			jaw.position.set(0, -.18, .05);
			this.headGroup.add(jaw);
			for (const s of [-1, 1]) {
				const socket = this.makeBox(.11, .11, .06, darkCloak);
				socket.position.set(s * .11, .06, .21);
				this.headGroup.add(socket);
				const glint = this.makeBox(.04, .04, .02, eyeGlowMat(16765530));
				glint.position.set(s * .11, .06, .245);
				this.headGroup.add(glint);
			}
			const monocle = new Mesh(new TorusGeometry(.09, .018, 6, 10), goldMat);
			monocle.position.set(.11, .06, .255);
			this.headGroup.add(monocle);
			const lArm = this.makeBox(.12, .5, .12, boneMat);
			lArm.position.y = -.2;
			this.leftArm.add(lArm);
			const rArm = this.makeBox(.12, .5, .12, boneMat);
			rArm.position.y = -.2;
			this.rightArm.add(rArm);
		} else if (role === "fishmonger") {
			const coatMat = new MeshStandardMaterial({
				color: 2242634,
				roughness: .88
			});
			const ghostBase = new Mesh(new ConeGeometry(.46, .72, 6), seaGhostMat);
			ghostBase.rotation.x = Math.PI;
			ghostBase.position.y = .46;
			this.bodyGroup.add(ghostBase);
			const coat = this.makeBox(.72, .62, .48, coatMat);
			coat.position.y = 1.04;
			this.bodyGroup.add(coat);
			const head = this.makeBox(.5, .48, .48, seaGhostMat);
			this.headGroup.add(head);
			const beard = this.makeBox(.42, .24, .18, new MeshStandardMaterial({ color: 4549480 }));
			beard.position.set(0, -.22, .2);
			this.headGroup.add(beard);
			for (const s of [-1, 1]) {
				const eye = this.makeBox(.09, .09, .05, eyeGlowMat(16763238));
				eye.position.set(s * .12, .05, .24);
				this.headGroup.add(eye);
			}
			const hatBase = new Mesh(new CylinderGeometry(.42, .48, .22, 3), darkCloak);
			hatBase.position.y = .32;
			hatBase.rotation.y = Math.PI;
			this.headGroup.add(hatBase);
			const lArm = this.makeBox(.18, .46, .18, coatMat);
			lArm.position.y = -.18;
			this.leftArm.add(lArm);
			const rArm = this.makeBox(.18, .46, .18, coatMat);
			rArm.position.set(0, -.14, .16);
			rArm.rotation.x = -.6;
			this.rightArm.add(rArm);
			const lantern = this.makeBox(.18, .24, .18, eyeGlowMat(16753752));
			lantern.position.set(0, -.22, .36);
			this.rightArm.add(lantern);
		} else {
			const cloakMat = new MeshStandardMaterial({
				color: 2303534,
				roughness: .92
			});
			const pumpkinMat = new MeshStandardMaterial({
				color: 15102754,
				emissive: 7022592,
				emissiveIntensity: .35,
				roughness: .75
			});
			const stemMat = new MeshStandardMaterial({
				color: 3692848,
				roughness: .9
			});
			const body = new Mesh(new CylinderGeometry(.34, .56, 1.32, 6), cloakMat);
			body.position.y = .66;
			body.castShadow = true;
			this.bodyGroup.add(body);
			const shoulderCape = this.makeBox(.84, .2, .56, cloakMat);
			shoulderCape.position.y = 1.24;
			this.bodyGroup.add(shoulderCape);
			const pumpkin = new Mesh(new SphereGeometry(.34, 8, 7), pumpkinMat);
			pumpkin.scale.set(1.08, .92, 1);
			pumpkin.castShadow = true;
			this.headGroup.add(pumpkin);
			const stem = this.makeBox(.08, .18, .08, stemMat);
			stem.position.set(0, .34, 0);
			stem.rotation.z = .2;
			this.headGroup.add(stem);
			const glow = eyeGlowMat(16769385);
			for (const s of [-1, 1]) {
				const eye = this.makeBox(.11, .09, .06, glow);
				eye.position.set(s * .12, .05, .3);
				eye.rotation.z = s * .22;
				this.headGroup.add(eye);
			}
			const grin = this.makeBox(.28, .07, .06, glow);
			grin.position.set(0, -.1, .31);
			this.headGroup.add(grin);
			const lArm = this.makeBox(.18, .5, .18, cloakMat);
			lArm.position.y = -.2;
			this.leftArm.add(lArm);
			const rArm = this.makeBox(.18, .5, .18, cloakMat);
			rArm.position.set(0, -.14, .16);
			rArm.rotation.x = -.55;
			this.rightArm.add(rArm);
			const lamp = this.makeBox(.18, .26, .18, eyeGlowMat(6488016));
			lamp.position.set(0, -.24, .36);
			this.rightArm.add(lamp);
		}
	}
	update(dt, time, kittyWorldPos, isKittyInside) {
		const bobAmp = this.hovering ? .13 : .035;
		const bobSpeed = this.hovering ? 2.4 : 2;
		const idleBob = Math.sin(time * bobSpeed + this.baseRotY) * bobAmp + (this.hovering ? .14 : 0);
		let reactLift = 0;
		if (this.bounce > 0) {
			this.bounce = Math.max(0, this.bounce - dt * 2.4);
			reactLift = Math.sin(this.bounce * Math.PI) * .38;
		}
		this.bodyGroup.position.y = idleBob + reactLift;
		const waveBoost = this.bounce > 0 ? Math.sin(this.bounce * Math.PI * 3) * .7 : 0;
		this.leftArm.rotation.x = Math.sin(time * 2.1 + this.baseRotY) * .14 - waveBoost * .6;
		this.rightArm.rotation.z = -.08 + Math.sin(time * 2.6) * .08 + waveBoost * .45;
		this.headGroup.rotation.z = Math.sin(time * 1.6 + this.baseRotY) * .06;
		let targetLocalYaw = this.baseRotY;
		if (isKittyInside && this.root.parent) {
			this.root.getWorldPosition(this.tmpWorldPos);
			const dx = kittyWorldPos.x - this.tmpWorldPos.x;
			const dz = kittyWorldPos.z - this.tmpWorldPos.z;
			const worldYaw = Math.atan2(dx, dz);
			this.root.parent.getWorldQuaternion(this.tmpParentQuat);
			targetLocalYaw = worldYaw - new Euler().setFromQuaternion(this.tmpParentQuat, "YXZ").y;
		}
		let diff = targetLocalYaw - this.currentYaw;
		while (diff > Math.PI) diff -= Math.PI * 2;
		while (diff < -Math.PI) diff += Math.PI * 2;
		this.currentYaw += diff * Math.min(1, dt * 6);
		this.root.rotation.y = this.currentYaw;
		this.root.position.y = this.baseY;
	}
};
//#endregion
//#region src/games/citty/world/interiors.ts
var FACING_ROT_Y = {
	south: 0,
	north: Math.PI,
	east: Math.PI / 2,
	west: -Math.PI / 2
};
var THEME_PALETTES = {
	tavern: {
		wallPlain: "wall-pane-painted-wood",
		wallWindow: "wall-pane-painted-wood-window",
		stoneFloor: false,
		signColor: 16754744,
		lightColor: 16751164,
		lightIntensity: 5.4,
		rugColor: 8136235
	},
	apothecary: {
		wallPlain: "wall-pane-wood",
		wallWindow: "wall-pane-wood-window",
		stoneFloor: false,
		signColor: 5698984,
		lightColor: 7077816,
		lightIntensity: 5,
		rugColor: 2902852
	},
	witch: {
		wallPlain: "wall-pane-paint",
		wallWindow: "wall-pane-paint-window",
		stoneFloor: false,
		signColor: 12941567,
		lightColor: 11889919,
		lightIntensity: 5,
		rugColor: 4532057
	},
	curiosity: {
		wallPlain: "wall-pane-painted-wood",
		wallWindow: "wall-pane-painted-wood-window",
		stoneFloor: false,
		signColor: 16765530,
		lightColor: 16762460,
		lightIntensity: 5,
		rugColor: 3879776
	},
	fishmonger: {
		wallPlain: "wall-pane-wood",
		wallWindow: "wall-pane-wood-window",
		stoneFloor: false,
		signColor: 16747341,
		lightColor: 16753752,
		lightIntensity: 5,
		rugColor: 3099998
	},
	caretaker: {
		wallPlain: "wall-pane",
		wallWindow: "wall-pane-window",
		stoneFloor: true,
		signColor: 6488016,
		lightColor: 5959870,
		lightIntensity: 4.8,
		rugColor: 3028544
	}
};
function buildEnterableBuilding(spec, cx, cz, tileSize, groundY, assets, parentGroup, colliders) {
	const palette = THEME_PALETTES[spec.theme];
	const rotY = FACING_ROT_Y[spec.facing];
	const cos = Math.cos(rotY);
	const sin = Math.sin(rotY);
	const halfW = tileSize * 1.5;
	const halfD = tileSize;
	const wallHeight = 4.6;
	const bGroup = new Group();
	bGroup.position.set(cx, 0, cz);
	bGroup.rotation.y = rotY;
	parentGroup.add(bGroup);
	const roofGroup = new Group();
	roofGroup.position.y = wallHeight;
	bGroup.add(roofGroup);
	const animatedProps = [];
	const placeLocal = (target, key, lx, ly, lz, lRotY = 0, scaleX = tileSize, scaleY = scaleX, scaleZ = scaleX) => {
		const obj = assets.clone(key);
		obj.scale.set(scaleX, scaleY, scaleZ);
		obj.position.set(lx, ly, lz);
		obj.rotation.y = lRotY;
		target.add(obj);
		return obj;
	};
	const addLocalBox = (lx, lz, bHalfW, bHalfD, topY = Infinity) => {
		const wx = cx + lx * cos + lz * sin;
		const wz = cz - lx * sin + lz * cos;
		const wHalfX = Math.abs(bHalfW * cos) + Math.abs(bHalfD * sin);
		const wHalfZ = Math.abs(bHalfW * sin) + Math.abs(bHalfD * cos);
		colliders.push({
			minX: wx - wHalfX,
			maxX: wx + wHalfX,
			minZ: wz - wHalfZ,
			maxZ: wz + wHalfZ,
			topY
		});
	};
	const makeBoxMesh = (w, h, d, color, emissive = 0, emissiveIntensity = 0) => {
		const mat = new MeshStandardMaterial({
			color,
			roughness: .85,
			metalness: .05,
			emissive,
			emissiveIntensity
		});
		const mesh = new Mesh(new BoxGeometry(w, h, d), mat);
		mesh.castShadow = true;
		mesh.receiveShadow = true;
		return mesh;
	};
	const addCandle = (lx, ly, lz, color = 16760405, tall = false) => {
		const h = tall ? .44 : .24;
		const wax = new Mesh(new CylinderGeometry(.065, .075, h, 6), new MeshStandardMaterial({
			color: 15656399,
			roughness: .85
		}));
		wax.position.set(lx, ly + h * .5, lz);
		bGroup.add(wax);
		const flame = new Mesh(new OctahedronGeometry(.09, 0), new MeshBasicMaterial({ color }));
		flame.position.set(lx, ly + h + .09, lz);
		bGroup.add(flame);
		animatedProps.push({
			kind: "candle",
			mesh: flame,
			baseY: flame.position.y,
			phase: lx * 1.7 + lz * 2.3
		});
	};
	const addBookshelf = (lx, lz, shelfRotY = 0) => {
		const shelf = new Group();
		shelf.position.set(lx, groundY, lz);
		shelf.rotation.y = shelfRotY;
		const frame = makeBoxMesh(2.2, 2.7, .58, 4665634);
		frame.position.y = 1.35;
		shelf.add(frame);
		const bookColors = [
			9121339,
			3104334,
			3886460,
			9069609,
			6043246,
			7357224
		];
		for (let row = 0; row < 3; row++) {
			const sy = .62 + row * .78;
			for (let b = 0; b < 5; b++) {
				const bw = .3;
				const bh = .38 + (row * 3 + b) % 3 * .07;
				const book = makeBoxMesh(bw, bh, .36, bookColors[(row * 5 + b) % bookColors.length]);
				book.position.set(-.74 + b * .37, sy + bh * .5, .15);
				shelf.add(book);
			}
		}
		bGroup.add(shelf);
	};
	const addCauldron = (lx, lz, brewColor) => {
		const cauldron = new Group();
		cauldron.position.set(lx, groundY, lz);
		const pot = new Mesh(new CylinderGeometry(.68, .52, .88, 8), new MeshStandardMaterial({
			color: 1974310,
			roughness: .7,
			metalness: .35
		}));
		pot.position.y = .46;
		pot.castShadow = true;
		cauldron.add(pot);
		const rim = new Mesh(new TorusGeometry(.64, .085, 6, 8), new MeshStandardMaterial({
			color: 2698292,
			roughness: .6,
			metalness: .4
		}));
		rim.rotation.x = Math.PI / 2;
		rim.position.y = .9;
		cauldron.add(rim);
		const brew = new Mesh(new CircleGeometry(.6, 8), new MeshBasicMaterial({ color: brewColor }));
		brew.rotation.x = -Math.PI / 2;
		brew.position.y = .86;
		cauldron.add(brew);
		for (let i = 0; i < 3; i++) {
			const bubble = new Mesh(new SphereGeometry(.1, 6, 6), new MeshBasicMaterial({ color: brewColor }));
			const ang = i / 3 * Math.PI * 2;
			bubble.position.set(Math.cos(ang) * .26, .96, Math.sin(ang) * .26);
			cauldron.add(bubble);
			animatedProps.push({
				kind: "bubble",
				mesh: bubble,
				baseY: .96,
				phase: i * 2.1 + lx
			});
		}
		bGroup.add(cauldron);
	};
	const half = tileSize * .5;
	for (const fx of [
		-tileSize,
		0,
		tileSize
	]) for (const fz of [-half, half]) if (palette.stoneFloor) placeLocal(bGroup, "floor", fx, 0, fz, 0);
	else placeLocal(bGroup, "wood-floor", fx, groundY - .13 * tileSize, fz, 0);
	if (spec.theme !== "witch") {
		const rug = new Mesh(new BoxGeometry(5.6, .04, 3.4), new MeshStandardMaterial({
			color: palette.rugColor,
			roughness: .96
		}));
		rug.position.set(0, groundY + .02, .65);
		rug.receiveShadow = true;
		bGroup.add(rug);
	}
	const inset = .16;
	const wX = halfW - inset;
	const wZ = halfD - inset;
	const xSpanScale = wX * 2 / 3;
	const backWallGroup = new Group();
	const leftWallGroup = new Group();
	const rightWallGroup = new Group();
	const frontWallGroup = new Group();
	bGroup.add(backWallGroup, leftWallGroup, rightWallGroup, frontWallGroup);
	const toWorldNormal = (lx, lz) => new Vector3(lx * cos + lz * sin, 0, -lx * sin + lz * cos).normalize();
	const walls = [
		{
			group: backWallGroup,
			outwardNormal: toWorldNormal(0, -1),
			hidden: false
		},
		{
			group: leftWallGroup,
			outwardNormal: toWorldNormal(-1, 0),
			hidden: false
		},
		{
			group: rightWallGroup,
			outwardNormal: toWorldNormal(1, 0),
			hidden: false
		},
		{
			group: frontWallGroup,
			outwardNormal: toWorldNormal(0, 1),
			hidden: false
		}
	];
	placeLocal(backWallGroup, palette.wallWindow, -xSpanScale, 0, -wZ, Math.PI, xSpanScale, wallHeight, tileSize);
	placeLocal(backWallGroup, palette.wallPlain, 0, 0, -wZ, Math.PI, xSpanScale, wallHeight, tileSize);
	placeLocal(backWallGroup, palette.wallWindow, xSpanScale, 0, -wZ, Math.PI, xSpanScale, wallHeight, tileSize);
	addLocalBox(0, -wZ, wX, .24);
	const sideSpanScale = wZ - .04;
	placeLocal(leftWallGroup, palette.wallPlain, -wX, 0, -sideSpanScale * .5, -Math.PI / 2, sideSpanScale, wallHeight, tileSize);
	placeLocal(leftWallGroup, palette.wallWindow, -wX, 0, sideSpanScale * .5, -Math.PI / 2, sideSpanScale, wallHeight, tileSize);
	addLocalBox(-wX, 0, .24, wZ);
	placeLocal(rightWallGroup, palette.wallWindow, wX, 0, -sideSpanScale * .5, Math.PI / 2, sideSpanScale, wallHeight, tileSize);
	placeLocal(rightWallGroup, palette.wallPlain, wX, 0, sideSpanScale * .5, Math.PI / 2, sideSpanScale, wallHeight, tileSize);
	addLocalBox(wX, 0, .24, wZ);
	placeLocal(frontWallGroup, palette.wallWindow, -xSpanScale, 0, wZ, 0, xSpanScale, wallHeight, tileSize);
	addLocalBox(-xSpanScale, wZ, xSpanScale * .5, .24);
	placeLocal(frontWallGroup, palette.wallWindow, xSpanScale, 0, wZ, 0, xSpanScale, wallHeight, tileSize);
	addLocalBox(xSpanScale, wZ, xSpanScale * .5, .24);
	placeLocal(frontWallGroup, "wall-flat-gate", 0, 0, wZ, 0, xSpanScale, wallHeight, tileSize);
	addLocalBox(-1.48, wZ, .44, .24);
	addLocalBox(1.48, wZ, .44, .24);
	const ironMat = new MeshStandardMaterial({
		color: 1842984,
		roughness: .65,
		metalness: .4
	});
	const bracket = new Mesh(new BoxGeometry(.12, .12, 1.15), ironMat);
	bracket.position.set(-1.75, 3.85, wZ + .55);
	frontWallGroup.add(bracket);
	const signBoard = makeBoxMesh(.14, .68, .96, 5190948);
	signBoard.position.set(-1.75, 3.35, wZ + .7);
	frontWallGroup.add(signBoard);
	const signEmblem = new Mesh(new BoxGeometry(.18, .38, .56), new MeshBasicMaterial({ color: palette.signColor }));
	signEmblem.position.set(-1.75, 3.35, wZ + .7);
	frontWallGroup.add(signEmblem);
	const doorLamp = new Mesh(new BoxGeometry(.32, .4, .32), new MeshBasicMaterial({ color: palette.signColor }));
	doorLamp.position.set(0, 3.85, wZ + .36);
	frontWallGroup.add(doorLamp);
	const doorHalo = new Mesh(new SphereGeometry(.75, 10, 10), new MeshBasicMaterial({
		color: palette.signColor,
		transparent: true,
		opacity: .24,
		depthWrite: false
	}));
	doorHalo.position.copy(doorLamp.position);
	frontWallGroup.add(doorHalo);
	const doorstepGlow = new Mesh(new PlaneGeometry(2.3, 1.5), new MeshBasicMaterial({
		color: palette.signColor,
		transparent: true,
		opacity: .22,
		depthWrite: false
	}));
	doorstepGlow.rotation.x = -Math.PI / 2;
	doorstepGlow.position.set(0, groundY + .03, halfD + .45);
	bGroup.add(doorstepGlow);
	placeLocal(roofGroup, "roof-high-side-corner", -tileSize, 0, -half, 0);
	placeLocal(roofGroup, "roof-high-side", 0, 0, -half, -Math.PI / 2);
	placeLocal(roofGroup, "roof-high-side-corner", tileSize, 0, -half, -Math.PI / 2);
	placeLocal(roofGroup, "roof-high-side-corner", -tileSize, 0, half, Math.PI / 2);
	placeLocal(roofGroup, "roof-high-side", 0, 0, half, Math.PI / 2);
	placeLocal(roofGroup, "roof-high-side-corner", tileSize, 0, half, Math.PI);
	placeLocal(roofGroup, "column", -3.2, 1.4, -1.6, 0, 2.7);
	const interiorLight = new PointLight(palette.lightColor, palette.lightIntensity, 22, 1.45);
	interiorLight.position.set(0, 3.6, 0);
	bGroup.add(interiorLight);
	const shopkeeper = new SpookyShopkeeper(spec.theme);
	bGroup.add(shopkeeper.root);
	const dummy = new TrainingDummy(new Vector3(-4.5, groundY, 2.5), Math.PI * .25);
	bGroup.add(dummy.root);
	addLocalBox(-4.5, 2.5, .45, .45);
	if (spec.theme === "tavern") {
		shopkeeper.setPlacement(-4.5, groundY, -.4, Math.PI / 2);
		addLocalBox(-4.5, -.4, .55, .55);
		const bar = makeBoxMesh(1.2, .95, 5.2, 6110504);
		bar.position.set(-3.1, groundY + .475, -.4);
		bGroup.add(bar);
		for (const tz of [
			-2.2,
			-1.1,
			.5,
			1.5
		]) {
			const mug = makeBoxMesh(.22, .28, .22, 13079882);
			mug.position.set(-3, groundY + 1.09, tz);
			bGroup.add(mug);
		}
		addCandle(-3.1, groundY + .95, -.3, 16762460);
		addLocalBox(-3.1, -.4, .62, 2.6, groundY + .95);
		placeLocal(bGroup, "barrels", -4.7, groundY, -2.7, .2, 2.6);
		placeLocal(bGroup, "detail-barrel", -4.8, groundY, 2.2, 0, 3);
		const hearth = makeBoxMesh(2.4, 2.5, 1.1, 5393480);
		hearth.position.set(3.4, groundY + 1.25, -3.2);
		bGroup.add(hearth);
		const fireHole = makeBoxMesh(1.3, 1, .55, 1380368);
		fireHole.position.set(3.4, groundY + .6, -2.7);
		bGroup.add(fireHole);
		const embers = new Mesh(new BoxGeometry(1, .38, .4), new MeshBasicMaterial({ color: 16743209 }));
		embers.position.set(3.4, groundY + .26, -2.65);
		bGroup.add(embers);
		animatedProps.push({
			kind: "ember",
			mesh: embers,
			baseY: embers.position.y,
			phase: .7
		});
		addLocalBox(3.4, -3.2, 1.2, .6);
		for (const [tx, tz] of [[.8, -1.2], [3.4, 1.3]]) {
			const tblTop = new Mesh(new CylinderGeometry(1.05, 1.05, .14, 8), new MeshStandardMaterial({
				color: 7030575,
				roughness: .85
			}));
			tblTop.position.set(tx, groundY + .84, tz);
			tblTop.castShadow = true;
			bGroup.add(tblTop);
			const tblLeg = makeBoxMesh(.28, .82, .28, 4862240);
			tblLeg.position.set(tx, groundY + .41, tz);
			bGroup.add(tblLeg);
			addCandle(tx, groundY + .91, tz, 16760405);
			addLocalBox(tx, tz, 1, 1, groundY + .91);
		}
	} else if (spec.theme === "apothecary") {
		shopkeeper.setPlacement(-1.2, groundY, -2.6, 0);
		addLocalBox(-1.2, -2.6, .55, .55);
		const counter = makeBoxMesh(5.2, .92, 1.15, 4928806);
		counter.position.set(-1.1, groundY + .46, -1.35);
		bGroup.add(counter);
		[
			5242782,
			13921279,
			16734830,
			5691647,
			16765522,
			8322966
		].forEach((col, i) => {
			const bottle = new Mesh(new SphereGeometry(.15, 7, 7), new MeshStandardMaterial({
				color: col,
				emissive: col,
				emissiveIntensity: .85,
				roughness: .3
			}));
			bottle.position.set(-3.1 + i * .78, groundY + 1.07, -1.35 + (i % 2 === 0 ? .14 : -.14));
			bGroup.add(bottle);
		});
		addCandle(-3.3, groundY + .92, -1, 8322994);
		addCandle(1.1, groundY + .92, -1, 8322994);
		addLocalBox(-1.1, -1.35, 2.6, .6, groundY + .92);
		addCauldron(3.8, -2.1, 5636016);
		addLocalBox(3.8, -2.1, .78, .78);
		addBookshelf(-4.2, -3.45, 0);
		addBookshelf(1.6, -3.45, 0);
		addBookshelf(-5.45, 1.1, Math.PI / 2);
		addLocalBox(-4.2, -3.45, 1.1, .35);
		addLocalBox(1.6, -3.45, 1.1, .35);
		addLocalBox(-5.45, 1.1, .35, 1.1);
		placeLocal(bGroup, "detail-crate", 4.3, groundY, 1.2, .2, 3.6);
		placeLocal(bGroup, "detail-crate-small", 3.4, groundY, 1.9, -.35, 3.4);
		addLocalBox(4, 1.4, .85, .75, groundY + 1.08);
	} else if (spec.theme === "witch") {
		shopkeeper.setPlacement(-2.8, groundY, -1.7, .45);
		addLocalBox(-2.8, -1.7, .55, .55);
		const ringOuter = new Mesh(new RingGeometry(1.85, 2.05, 28), new MeshBasicMaterial({
			color: 12743423,
			side: 2
		}));
		ringOuter.rotation.x = -Math.PI / 2;
		ringOuter.position.set(.2, groundY + .03, .4);
		bGroup.add(ringOuter);
		const ringInner = new Mesh(new RingGeometry(1.05, 1.2, 6), new MeshBasicMaterial({
			color: 14919935,
			side: 2
		}));
		ringInner.rotation.x = -Math.PI / 2;
		ringInner.position.set(.2, groundY + .035, .4);
		bGroup.add(ringInner);
		for (let i = 0; i < 4; i++) {
			const a = i / 4 * Math.PI * 2 + Math.PI / 4;
			addCandle(.2 + Math.cos(a) * 1.98, groundY, .4 + Math.sin(a) * 1.98, 14191871, true);
		}
		addCauldron(-4.4, -2.3, 13200895);
		addLocalBox(-4.4, -2.3, .78, .78);
		const catBed = new Mesh(new CylinderGeometry(1.1, 1.18, .38, 10), new MeshStandardMaterial({
			color: 7286156,
			roughness: .95
		}));
		catBed.position.set(4.1, groundY + .19, -2);
		bGroup.add(catBed);
		addLocalBox(4.1, -2, 1.1, 1.1, groundY + .38);
		addBookshelf(.2, -3.45, 0);
		addBookshelf(-5.45, 1.2, Math.PI / 2);
		addLocalBox(.2, -3.45, 1.1, .35);
		addLocalBox(-5.45, 1.2, .35, 1.1);
		const broomStick = makeBoxMesh(.09, 2.2, .09, 7227950);
		broomStick.position.set(5.1, groundY + 1.05, 1.2);
		broomStick.rotation.z = .24;
		bGroup.add(broomStick);
		const broomHead = makeBoxMesh(.34, .54, .26, 12097102);
		broomHead.position.set(4.84, groundY + .28, 1.2);
		broomHead.rotation.z = .24;
		bGroup.add(broomHead);
	} else if (spec.theme === "curiosity") {
		shopkeeper.setPlacement(2.2, groundY, -1.8, -.35);
		addLocalBox(2.2, -1.8, .55, .55);
		addBookshelf(-3.6, -3.45, 0);
		addBookshelf(0, -3.45, 0);
		addBookshelf(3.6, -3.45, 0);
		addBookshelf(-5.45, .2, Math.PI / 2);
		addLocalBox(0, -3.45, 4.9, .35);
		addLocalBox(-5.45, .2, .35, 1.1);
		const pedTable = makeBoxMesh(2.4, .88, 1.6, 4533071);
		pedTable.position.set(-1.1, groundY + .44, -.4);
		bGroup.add(pedTable);
		const crystal = new Mesh(new IcosahedronGeometry(.38, 1), new MeshStandardMaterial({
			color: 11466495,
			emissive: 6022911,
			emissiveIntensity: .92,
			roughness: .15
		}));
		crystal.position.set(-1.1, groundY + 1.5, -.4);
		bGroup.add(crystal);
		animatedProps.push({
			kind: "crystal",
			mesh: crystal,
			baseY: crystal.position.y,
			phase: 1.2
		});
		addCandle(-2, groundY + .88, .15, 16765530);
		addCandle(-.2, groundY + .88, -.95, 16765530);
		addLocalBox(-1.1, -.4, 1.2, .82, groundY + .88);
		placeLocal(bGroup, "detail-crate", 4.5, groundY, 1, .25, 3.6);
		placeLocal(bGroup, "detail-crate-small", 3.6, groundY, 1.9, -.2, 3.4);
		addLocalBox(4.3, 1.2, .8, .75, groundY + 1.08);
	} else if (spec.theme === "fishmonger") {
		shopkeeper.setPlacement(-1.2, groundY, -2.6, 0);
		addLocalBox(-1.2, -2.6, .55, .55);
		const stall = makeBoxMesh(5.6, .92, 1.35, 6242346);
		stall.position.set(-1.2, groundY + .46, -1.35);
		bGroup.add(stall);
		const fishMat = new MeshStandardMaterial({
			color: 10798814,
			roughness: .32,
			metalness: .45
		});
		for (let i = 0; i < 6; i++) {
			const fish = new Mesh(new BoxGeometry(.55, .12, .22), fishMat);
			fish.position.set(-3.4 + i * .58, groundY + .98, -1.32 + i % 2 * .28);
			fish.rotation.y = .25 - i * .08;
			bGroup.add(fish);
		}
		for (const bx of [.35, 1.05]) {
			const loaf = makeBoxMesh(.46, .26, .3, 13208130);
			loaf.position.set(bx, groundY + 1.05, -1.35);
			bGroup.add(loaf);
		}
		addCandle(-3.6, groundY + .92, -.95, 16757586);
		addCandle(1.3, groundY + .92, -.95, 16757586);
		addLocalBox(-1.2, -1.35, 2.8, .68, groundY + .92);
		const oven = makeBoxMesh(2, 2.3, 1.4, 6376516);
		oven.position.set(4.2, groundY + 1.15, -2.7);
		bGroup.add(oven);
		const ovenGlow = new Mesh(new BoxGeometry(1, .5, .22), new MeshBasicMaterial({ color: 16744496 }));
		ovenGlow.position.set(4.2, groundY + .78, -1.96);
		bGroup.add(ovenGlow);
		animatedProps.push({
			kind: "ember",
			mesh: ovenGlow,
			baseY: ovenGlow.position.y,
			phase: 1.9
		});
		addLocalBox(4.2, -2.7, 1.02, .72);
		placeLocal(bGroup, "barrels", -4.4, groundY, 1.4, .4, 2.8);
		addLocalBox(-4.4, 1.4, .85, .6, groundY + 1.2);
		placeLocal(bGroup, "detail-crate", 4.4, groundY, 1.4, -.25, 3.4);
		addLocalBox(4.4, 1.4, .56, .56, groundY + 1.02);
	} else {
		shopkeeper.setPlacement(2.8, groundY, -1.3, -.35);
		addLocalBox(2.8, -1.3, .55, .55);
		const coffinBase = makeBoxMesh(1.4, .72, 2.8, 3876896);
		coffinBase.position.set(-3.4, groundY + .36, -1);
		bGroup.add(coffinBase);
		const coffinGlow = new Mesh(new BoxGeometry(1.04, .14, 2.35), new MeshBasicMaterial({ color: 6225860 }));
		coffinGlow.position.set(-3.4, groundY + .72, -1);
		bGroup.add(coffinGlow);
		const coffinLid = makeBoxMesh(1.42, .14, 2.82, 4928296);
		coffinLid.position.set(-3.1, groundY + .8, -1);
		coffinLid.rotation.y = .24;
		bGroup.add(coffinLid);
		addLocalBox(-3.3, -1, .82, 1.45, groundY + .88);
		const desk = makeBoxMesh(2.6, .9, 1.2, 4074788);
		desk.position.set(2.4, groundY + .45, -2.7);
		bGroup.add(desk);
		const grimoire = makeBoxMesh(.62, .12, .46, 3099971);
		grimoire.position.set(2.2, groundY + .96, -2.7);
		bGroup.add(grimoire);
		addCandle(3.2, groundY + .9, -2.6, 7077836, true);
		addLocalBox(2.4, -2.7, 1.32, .62, groundY + .9);
		addCandle(-5, groundY, 2.1, 7077836, true);
		addCandle(5, groundY, 1.9, 7077836, true);
		addCandle(-.5, groundY, -3.1, 7077836, true);
		placeLocal(bGroup, "detail-crate", -4.7, groundY, 1.1, .15, 3.3);
		addLocalBox(-4.7, 1.1, .55, .55, groundY + 1);
	}
	const wHalfX = Math.abs(halfW * cos) + Math.abs(halfD * sin);
	const wHalfZ = Math.abs(halfW * sin) + Math.abs(halfD * cos);
	return {
		name: spec.name,
		center: new Vector3(cx, groundY, cz),
		bounds: {
			minX: cx - wHalfX + .2,
			maxX: cx + wHalfX - .2,
			minZ: cz - wHalfZ + .2,
			maxZ: cz + wHalfZ - .2
		},
		roofGroup,
		roofBaseY: wallHeight,
		roofLift: 0,
		walls,
		interiorLight,
		baseLightIntensity: palette.lightIntensity,
		signLightColor: palette.signColor,
		shopkeeper,
		dummy,
		animatedProps
	};
}
//#endregion
//#region src/games/citty/world/npcs.ts
function makeBox(w, h, d, mat) {
	const m = new Mesh(new BoxGeometry(w, h, d), mat);
	m.castShadow = true;
	m.receiveShadow = true;
	return m;
}
/**
* Low-poly animated 3D outdoor animals & townsfolk bringing Midnight Citty to life!
*/
var OutdoorNpc = class {
	root = new Group();
	spec;
	body = new Group();
	tail;
	phase;
	hop = 0;
	constructor(spec, groundY) {
		this.spec = spec;
		this.phase = (spec.x * .21 + spec.z * .37) % (Math.PI * 2);
		this.root.position.set(spec.x, groundY, spec.z);
		this.root.add(this.body);
		this.tail = this.buildVisual(spec.kind);
		const badge = makeFloatingBadge(spec.badgeText, spec.badgeColor);
		badge.position.set(0, spec.kind === "greta" || spec.kind === "jasper" || spec.kind === "hugo" ? 2.45 : 1.75, 0);
		this.root.add(badge);
	}
	triggerHop() {
		this.hop = 1;
	}
	buildVisual(kind) {
		const dark = new MeshStandardMaterial({
			color: 1777707,
			roughness: .6
		});
		const white = new MeshStandardMaterial({
			color: 16052198,
			roughness: .85
		});
		const eyeGlow = new MeshBasicMaterial({ color: 16765530 });
		if (kind === "fox") {
			const russet = new MeshStandardMaterial({
				color: 14244137,
				roughness: .82
			});
			const b = makeBox(.5, .38, .8, russet);
			b.position.y = .42;
			this.body.add(b);
			const chest = makeBox(.36, .26, .24, white);
			chest.position.set(0, .38, .34);
			this.body.add(chest);
			const head = makeBox(.46, .38, .48, russet);
			head.position.set(0, .72, .42);
			this.body.add(head);
			const snout = makeBox(.24, .16, .24, white);
			snout.position.set(0, .64, .68);
			this.body.add(snout);
			for (const s of [-1, 1]) {
				const ear = new Mesh(new ConeGeometry(.11, .28, 4), dark);
				ear.position.set(s * .15, .98, .38);
				this.body.add(ear);
				const eye = makeBox(.08, .08, .04, eyeGlow);
				eye.position.set(s * .12, .76, .66);
				this.body.add(eye);
			}
			const hat = new Mesh(new ConeGeometry(.24, .34, 6), new MeshStandardMaterial({ color: 6040977 }));
			hat.position.set(0, 1.04, .42);
			this.body.add(hat);
			const tailPivot = new Group();
			tailPivot.position.set(0, .48, -.4);
			const tMesh = makeBox(.22, .22, .65, russet);
			tMesh.position.set(0, .12, -.28);
			tMesh.rotation.x = .35;
			tailPivot.add(tMesh);
			const tip = makeBox(.2, .2, .22, white);
			tip.position.set(0, .24, -.56);
			tailPivot.add(tip);
			this.body.add(tailPivot);
			return tailPivot;
		}
		if (kind === "tuxedo-cat") {
			const b = makeBox(.52, .38, .82, dark);
			b.position.y = .4;
			this.body.add(b);
			const bib = makeBox(.36, .26, .22, white);
			bib.position.set(0, .36, .34);
			this.body.add(bib);
			const head = makeBox(.5, .42, .44, dark);
			head.position.set(0, .68, .4);
			this.body.add(head);
			for (const s of [-1, 1]) {
				const ear = new Mesh(new ConeGeometry(.11, .22, 4), dark);
				ear.position.set(s * .15, .96, .4);
				this.body.add(ear);
				const eye = makeBox(.09, .09, .04, new MeshBasicMaterial({ color: 6488016 }));
				eye.position.set(s * .12, .72, .62);
				this.body.add(eye);
				const paw = makeBox(.16, .1, .18, white);
				paw.position.set(s * .16, .08, .28);
				this.body.add(paw);
			}
			const tailPivot = new Group();
			tailPivot.position.set(0, .5, -.4);
			const tMesh = makeBox(.1, .42, .1, dark);
			tMesh.position.set(0, .18, -.06);
			tailPivot.add(tMesh);
			this.body.add(tailPivot);
			return tailPivot;
		}
		if (kind === "hedgehog") {
			const quillMat = new MeshStandardMaterial({
				color: 6047286,
				roughness: .92
			});
			const bellyMat = new MeshStandardMaterial({
				color: 13350042,
				roughness: .88
			});
			const quills = new Mesh(new SphereGeometry(.42, 8, 6), quillMat);
			quills.scale.set(1, .85, 1.2);
			quills.position.set(0, .34, -.05);
			quills.castShadow = true;
			this.body.add(quills);
			const face = makeBox(.38, .28, .34, bellyMat);
			face.position.set(0, .28, .36);
			this.body.add(face);
			const nose = makeBox(.1, .08, .1, dark);
			nose.position.set(0, .26, .55);
			this.body.add(nose);
			for (const s of [-1, 1]) {
				const eye = makeBox(.07, .07, .04, eyeGlow);
				eye.position.set(s * .11, .34, .52);
				this.body.add(eye);
			}
			const lamp = makeBox(.16, .2, .16, new MeshBasicMaterial({ color: 16757575 }));
			lamp.position.set(0, .76, -.05);
			this.body.add(lamp);
			return;
		}
		if (kind === "hound") {
			const tan = new MeshStandardMaterial({
				color: 11567186,
				roughness: .86
			});
			const earMat = new MeshStandardMaterial({
				color: 6175780,
				roughness: .88
			});
			const b = makeBox(.66, .52, 1.05, tan);
			b.position.y = .56;
			this.body.add(b);
			for (const [lx, lz] of [
				[-.2, .34],
				[.2, .34],
				[-.2, -.34],
				[.2, -.34]
			]) {
				const leg = makeBox(.18, .36, .18, tan);
				leg.position.set(lx, .18, lz);
				this.body.add(leg);
			}
			const head = makeBox(.56, .48, .58, tan);
			head.position.set(0, .92, .56);
			this.body.add(head);
			for (const s of [-1, 1]) {
				const ear = makeBox(.14, .34, .22, earMat);
				ear.position.set(s * .32, .86, .5);
				this.body.add(ear);
				const eye = makeBox(.09, .09, .04, dark);
				eye.position.set(s * .14, .98, .85);
				this.body.add(eye);
			}
			const nose = makeBox(.16, .12, .12, dark);
			nose.position.set(0, .86, .88);
			this.body.add(nose);
			const tailPivot = new Group();
			tailPivot.position.set(0, .72, -.52);
			const tMesh = makeBox(.12, .42, .12, earMat);
			tMesh.position.set(0, .16, -.08);
			tMesh.rotation.x = -.35;
			tailPivot.add(tMesh);
			this.body.add(tailPivot);
			return tailPivot;
		}
		if (kind === "toad") {
			const green = new MeshStandardMaterial({
				color: 3897943,
				roughness: .75
			});
			const belly = new MeshStandardMaterial({
				color: 10934440,
				roughness: .8
			});
			const b = makeBox(.68, .42, .64, green);
			b.position.y = .26;
			this.body.add(b);
			const ch = makeBox(.52, .24, .18, belly);
			ch.position.set(0, .2, .28);
			this.body.add(ch);
			for (const s of [-1, 1]) {
				const eyeBump = makeBox(.18, .18, .18, green);
				eyeBump.position.set(s * .22, .52, .18);
				this.body.add(eyeBump);
				const eye = makeBox(.1, .1, .06, eyeGlow);
				eye.position.set(s * .22, .54, .27);
				this.body.add(eye);
			}
			return;
		}
		const cloakMat = new MeshStandardMaterial({
			color: kind === "greta" ? 9063210 : kind === "jasper" ? 2507100 : 4147030,
			roughness: .88
		});
		const skinMat = new MeshStandardMaterial({
			color: 15780264,
			roughness: .8
		});
		const robe = new Mesh(new CylinderGeometry(.32, .5, 1.28, 6), cloakMat);
		robe.position.y = .64;
		robe.castShadow = true;
		this.body.add(robe);
		const head = makeBox(.46, .46, .46, skinMat);
		head.position.y = 1.48;
		this.body.add(head);
		for (const s of [-1, 1]) {
			const eye = makeBox(.08, .08, .04, dark);
			eye.position.set(s * .1, 1.5, .23);
			this.body.add(eye);
		}
		if (kind === "greta") {
			const hood = makeBox(.52, .24, .52, cloakMat);
			hood.position.y = 1.72;
			this.body.add(hood);
			const lamp = makeBox(.2, .28, .2, new MeshBasicMaterial({ color: 16757575 }));
			lamp.position.set(.46, 1.05, .24);
			this.body.add(lamp);
		} else if (kind === "jasper") {
			const cap = makeBox(.54, .18, .54, new MeshStandardMaterial({ color: 14261030 }));
			cap.position.y = 1.74;
			this.body.add(cap);
		} else {
			const helm = makeBox(.54, .3, .54, new MeshStandardMaterial({
				color: 6583435,
				metalness: .4
			}));
			helm.position.y = 1.74;
			this.body.add(helm);
			const spear = makeBox(.08, 2, .08, new MeshStandardMaterial({ color: 6044708 }));
			spear.position.set(.48, 1, .12);
			this.body.add(spear);
		}
	}
	update(dt, time, kittyPos) {
		if (this.hop > 0) {
			this.hop = Math.max(0, this.hop - dt * 2.5);
			this.body.position.y = Math.sin(this.hop * Math.PI) * .32;
		} else this.body.position.y = this.spec.kind === "toad" ? Math.max(0, Math.sin(time * 2.8 + this.phase)) * .16 : Math.sin(time * 2.1 + this.phase) * .025;
		if (this.tail) this.tail.rotation.z = Math.sin(time * 5.2 + this.phase) * .38;
		const dx = kittyPos.x - this.root.position.x;
		const dz = kittyPos.z - this.root.position.z;
		if (Math.hypot(dx, dz) < 7.5) {
			let diff = Math.atan2(dx, dz) - this.root.rotation.y;
			while (diff > Math.PI) diff -= Math.PI * 2;
			while (diff < -Math.PI) diff += Math.PI * 2;
			this.root.rotation.y += diff * Math.min(1, dt * 6);
		}
	}
};
var GROUND_Y = .2;
/**
* 25x25 Dark & Spooky Retro Fantasy World:
*   Inner Citadel (rows 7..17, cols 7..17):
*     T = corner castle tower, W = fortified wall, G = walkable gatehouse
*     M = central haunted fountain gazebo, P = plaza, R = street
*     A/B/C/K = stone cottage / timber townhouse / tavern inn / painted keep
*   Outer Spooky Town (surrounding all 4 sides):
*     North Hamlet (rows 1..6) — cottages, townhouses, market square
*     Whispering Docks (cols 18..23) — dark canal (~), wooden piers (=), crates (b)
*     Old Graveyard & Ruined Chapel (rows 18..23) — iron fences (f), ruins (r/u/U)
*     West Old Town (cols 1..6) — cramped medieval alleys, watchtower, timber arches (S)
*     Shadow Woods (outer border) — dark trees (t), shrubs (s), grass (g)
*   L = street cobblestone with flickering medieval lantern post
*/
var CITY_MAP = [
	"ttstgttgttggRggttgttgsttt",
	"tgsBRRRA...RLRRBgARRBsgtt",
	"tgARRRRR...RRRRRLRRRRAtgt",
	"tBRbRBARRPRPPPR...ABRbRBt",
	"tgRRCPRRRLRPPPR...PCRRgst",
	"tARRRRBRRRRRRRRRRRRRRRAgt",
	"tgRRRRRRRRRLRLRRRRRRRRRgt",
	"tBRbRBRTWWWWGWWWWTbRBRRBt",
	"tgRCRRRW...PRPRCKWRRRCRgt",
	"tA..RRLW...PPPRRRWLRRR~~t",
	"tB..RRRWRRPPPPRRbWRR~==~t",
	"tg..RRRWPPPPMPPPPWRb===~t",
	"RRRLRRRGPPPPPPPPPGRL===~t",
	"tgRSRRRWbRRRRRRRCWRb===~t",
	"tCRKRRRWAR~~=~~RBWRRR==~t",
	"tARRRRLWRR~~=~~RRW...R~~t",
	"tgRBRRRWKbPRRRPRAW...BRgt",
	"tBRbRARTWWWWGWWWWTRARbRBt",
	"tgRRRRRRRRRLRLRRRRRRRRRgt",
	"tARRRfRRRRRRRR..RRfRRRAgt",
	"tgRBRfrrurRPRR..urfRBRgst",
	"tBRRRfRLrrRURR..LRfRRRBgt",
	"tgARRRfrrrRRRRrrrfRRRAtgt",
	"tgsBRRffffRRRRffffRRBsgtt",
	"tttsttgttggRRggttgttstttt"
];
var ENTERABLE_BUILDINGS = [
	{
		name: "The Black Cat Tavern",
		theme: "tavern",
		row: 8,
		col: 8,
		facing: "south"
	},
	{
		name: "Potion Apothecary",
		theme: "apothecary",
		row: 1,
		col: 8,
		facing: "south"
	},
	{
		name: "Witch's Cottage",
		theme: "witch",
		row: 3,
		col: 15,
		facing: "south"
	},
	{
		name: "Old Curiosity Shop",
		theme: "curiosity",
		row: 9,
		col: 2,
		facing: "east"
	},
	{
		name: "Harbor Fishmonger",
		theme: "fishmonger",
		row: 15,
		col: 18,
		facing: "north"
	},
	{
		name: "Caretaker's House",
		theme: "caretaker",
		row: 19,
		col: 14,
		facing: "west"
	}
];
function cellAt(row, col) {
	if (row < 0 || row >= CITY_MAP.length) return "g";
	const line = CITY_MAP[row];
	if (col < 0 || col >= line.length) return "g";
	return line[col];
}
function isWalkablePath(row, col) {
	const ch = cellAt(row, col);
	return ch === "R" || ch === "P" || ch === "G" || ch === "=" || ch === "L";
}
/**
* Retro Fantasy Kit doors/windows face -Z in local space.
* Returns Y rotation so -Z faces the nearest walkable street/plaza.
*/
function faceNearestPath(row, col) {
	if (isWalkablePath(row - 1, col)) return 0;
	if (isWalkablePath(row + 1, col)) return Math.PI;
	if (isWalkablePath(row, col + 1)) return -Math.PI / 2;
	if (isWalkablePath(row, col - 1)) return Math.PI / 2;
	return (row * 3 + col * 5) % 4 * (Math.PI / 2);
}
/** Crisp 32x32 dark moonlit mossy grass texture matching Kenney's Retro Fantasy palette. */
function createSpookyGrassTexture() {
	const size = 32;
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");
	const palette = [
		"#213025",
		"#27382b",
		"#1c2920",
		"#2c3e30",
		"#19241d"
	];
	let seed = 4099;
	const rand = () => {
		seed = seed * 16807 % 2147483647;
		return (seed - 1) / 2147483646;
	};
	for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
		ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
		ctx.fillRect(x, y, 1, 1);
	}
	for (let i = 0; i < 30; i++) {
		const x = Math.floor(rand() * size);
		const y = Math.floor(rand() * size);
		ctx.fillStyle = i % 9 === 0 ? "#4e6958" : "#121b15";
		ctx.fillRect(x, y, 1, 1);
	}
	const tex = new CanvasTexture(canvas);
	tex.wrapS = RepeatWrapping;
	tex.wrapT = RepeatWrapping;
	tex.repeat.set(70, 70);
	tex.magFilter = NearestFilter;
	tex.minFilter = NearestMipmapLinearFilter;
	tex.colorSpace = SRGBColorSpace;
	return tex;
}
/** Hero lantern coordinates that receive real warm dynamic PointLights (budgeted for 60fps). */
var HERO_LANTERN_CELLS = /* @__PURE__ */ new Set([
	"1,12",
	"4,9",
	"6,11",
	"12,3",
	"12,19",
	"18,13",
	"21,7",
	"21,17"
]);
var MONSTER_SPEC_DATA = [
	{
		id: "m-north-slime",
		archetype: "slime",
		name: {
			de: "Schattenschleim",
			en: "Shadow Slime"
		},
		homeX: -4,
		homeZ: -32,
		baseLife: 3,
		powerScale: .65,
		patrolRadius: 1.8
	},
	{
		id: "m-hamlet-bat",
		archetype: "bat",
		name: {
			de: "Laternenfledermaus",
			en: "Lantern Bat"
		},
		homeX: 8,
		homeZ: -24,
		baseLife: 3,
		powerScale: .78,
		patrolRadius: 2.4
	},
	{
		id: "m-hamlet-lantern",
		archetype: "lantern",
		name: {
			de: "Spuklaterne",
			en: "Haunted Lantern"
		},
		homeX: -20,
		homeZ: -24,
		baseLife: 3,
		powerScale: .9,
		patrolRadius: 2
	},
	{
		id: "m-citadel-slime",
		archetype: "slime",
		name: {
			de: "Moos-Schleim",
			en: "Moss Slime"
		},
		homeX: 8,
		homeZ: 0,
		baseLife: 3,
		powerScale: .85,
		patrolRadius: 1.8
	},
	{
		id: "m-citadel-lantern",
		archetype: "lantern",
		name: {
			de: "Burglaterne",
			en: "Citadel Lantern"
		},
		homeX: -8,
		homeZ: 4,
		baseLife: 3,
		powerScale: .95,
		patrolRadius: 1.8
	},
	{
		id: "m-dock-rat",
		archetype: "rat",
		name: {
			de: "Hafen-Geisterratte",
			en: "Dock Ghost-Rat"
		},
		homeX: 28,
		homeZ: 0,
		baseLife: 3,
		powerScale: .9,
		patrolRadius: 1.6
	},
	{
		id: "m-dock-crab",
		archetype: "crab",
		name: {
			de: "Nebelkrabbe",
			en: "Mist Crab"
		},
		homeX: 36,
		homeZ: -4,
		baseLife: 3,
		powerScale: 1,
		patrolRadius: 1.6
	},
	{
		id: "m-dock-rat2",
		archetype: "rat",
		name: {
			de: "Pier-Ratte",
			en: "Pier Phantom-Rat"
		},
		homeX: 36,
		homeZ: 8,
		baseLife: 4,
		powerScale: 1.15,
		patrolRadius: 1.6
	},
	{
		id: "m-west-spider",
		archetype: "spider",
		name: {
			de: "Schattenspinne",
			en: "Shadow Spider"
		},
		homeX: -28,
		homeZ: 0,
		baseLife: 3,
		powerScale: .85,
		patrolRadius: 2
	},
	{
		id: "m-west-bat",
		archetype: "bat",
		name: {
			de: "Gassen-Fledermaus",
			en: "Alley Bat"
		},
		homeX: -28,
		homeZ: -16,
		baseLife: 4,
		powerScale: 1.05,
		patrolRadius: 2.2
	},
	{
		id: "m-west-spider2",
		archetype: "spider",
		name: {
			de: "Kellerspinne",
			en: "Cellar Spider"
		},
		homeX: -28,
		homeZ: 16,
		baseLife: 4,
		powerScale: 1.2,
		patrolRadius: 2
	},
	{
		id: "m-grave-imp",
		archetype: "imp",
		name: {
			de: "Knochenwicht",
			en: "Bone Imp"
		},
		homeX: -8,
		homeZ: 24,
		baseLife: 4,
		powerScale: 1,
		patrolRadius: 2
	},
	{
		id: "m-grave-pumpkin",
		archetype: "pumpkin",
		name: {
			de: "Fluchkürbis",
			en: "Cursed Pumpkin"
		},
		homeX: 8,
		homeZ: 28,
		baseLife: 4,
		powerScale: 1.15,
		patrolRadius: 1.8
	},
	{
		id: "m-grave-pumpkin2",
		archetype: "pumpkin",
		name: {
			de: "Friedhofskürbis",
			en: "Graveyard Pumpkin"
		},
		homeX: -12,
		homeZ: 36,
		baseLife: 4,
		powerScale: 1.35,
		patrolRadius: 1.8
	}
];
function buildCity(assets) {
	const group = new Group();
	const colliders = [];
	const cameraBlockers = [];
	const clouds = [];
	const lanterns = [];
	const wisps = [];
	const buildings = [];
	const rows = CITY_MAP.length;
	const cols = CITY_MAP[0].length;
	const halfRows = (rows - 1) / 2;
	const halfCols = (cols - 1) / 2;
	const cellToWorld = (row, col) => [(col - halfCols) * 4, (row - halfRows) * 4];
	const place = (key, x, y, z, rotY = 0, scale = 4) => {
		const obj = assets.clone(key);
		obj.scale.setScalar(scale);
		obj.position.set(x, y, z);
		obj.rotation.y = rotY;
		group.add(obj);
		return obj;
	};
	const addBox = (cx, cz, halfW, halfD, topY = Infinity) => {
		colliders.push({
			minX: cx - halfW,
			maxX: cx + halfW,
			minZ: cz - halfD,
			maxZ: cz + halfD,
			topY
		});
	};
	const addCameraBlocker = (cx, cz, halfW, halfD, minY, maxY, opts) => {
		cameraBlockers.push({
			minX: cx - halfW,
			maxX: cx + halfW,
			minZ: cz - halfD,
			maxZ: cz + halfD,
			minY,
			maxY,
			buildingIndex: opts?.buildingIndex,
			cutawayOnly: opts?.cutawayOnly,
			occluderObjects: opts?.occluderObjects
		});
	};
	const ironMat = new MeshStandardMaterial({
		color: 1777190,
		roughness: .7,
		metalness: .35
	});
	const warmFlameMat = new MeshBasicMaterial({ color: 16757575 });
	const warmGlowMat = new MeshBasicMaterial({
		color: 16752440,
		transparent: true,
		opacity: .24,
		depthWrite: false
	});
	const eerieFlameMat = new MeshBasicMaterial({ color: 7077830 });
	const eerieGlowMat = new MeshBasicMaterial({
		color: 5105840,
		transparent: true,
		opacity: .22,
		depthWrite: false
	});
	const postGeo = new BoxGeometry(.18, 2.5, .18);
	const armGeo = new BoxGeometry(.65, .12, .12);
	const capGeo = new ConeGeometry(.28, .24, 4);
	const flameGeo = new BoxGeometry(.28, .38, .28);
	const glowGeo = new SphereGeometry(.62, 10, 10);
	const addLanternPost = (lx, lz, withLight, eerie = false) => {
		const postGroup = new Group();
		postGroup.position.set(lx, GROUND_Y, lz);
		const post = new Mesh(postGeo, ironMat);
		post.position.y = 1.25;
		post.castShadow = true;
		postGroup.add(post);
		const arm = new Mesh(armGeo, ironMat);
		arm.position.set(.24, 2.42, 0);
		postGroup.add(arm);
		const cap = new Mesh(capGeo, ironMat);
		cap.position.set(.46, 2.32, 0);
		cap.rotation.y = Math.PI / 4;
		postGroup.add(cap);
		const flame = new Mesh(flameGeo, eerie ? eerieFlameMat : warmFlameMat);
		flame.position.set(.46, 2.02, 0);
		postGroup.add(flame);
		const halo = new Mesh(glowGeo, eerie ? eerieGlowMat : warmGlowMat);
		halo.position.copy(flame.position);
		postGroup.add(halo);
		let light;
		if (withLight) {
			light = new PointLight(eerie ? 6225860 : 16751421, eerie ? 3.2 : 4.2, 24, 1.6);
			light.position.set(.46, 2.02, 0);
			postGroup.add(light);
		}
		group.add(postGroup);
		lanterns.push({
			light,
			flame,
			baseIntensity: eerie ? 3.2 : 4.2,
			phase: (lx * .37 + lz * .71) % (Math.PI * 2)
		});
	};
	const grassTex = createSpookyGrassTexture();
	const meadow = new Mesh(new PlaneGeometry(340, 340), new MeshStandardMaterial({
		map: grassTex,
		roughness: .96,
		metalness: 0
	}));
	meadow.rotation.x = -Math.PI / 2;
	meadow.position.y = .020000000000000018;
	meadow.receiveShadow = true;
	group.add(meadow);
	const half = 2;
	const solidPad = 1.92;
	const cobbledSet = /* @__PURE__ */ new Set([
		"R",
		"P",
		"L",
		"G",
		"M",
		"b",
		"S",
		"T",
		"W",
		"A",
		"B",
		"C",
		"K"
	]);
	for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
		const ch = CITY_MAP[row][col];
		if (ch === ".") continue;
		const [wx, wz] = cellToWorld(row, col);
		if (ch !== "~" && ch !== "=" && ch !== "g" && ch !== "t" && ch !== "s" && ch !== "f" && ch !== "r" && ch !== "u" && ch !== "U" && (row >= 7 && row <= 17 && col >= 7 && col <= 17 || cobbledSet.has(ch))) place(ch === "P" || ch === "M" || ch === "R" || ch === "L" ? "floor" : "floor-flat", wx, 0, wz, (row + col) % 4 * (Math.PI / 2));
		if (ch === "T") {
			const objs = [
				place("tower-base", wx, 0, wz),
				place("tower", wx, 4, wz),
				place("overhang-round-railing", wx, 7.8, wz),
				place("tower-top", wx, 8.4, wz)
			];
			addBox(wx, wz, solidPad, solidPad);
			addCameraBlocker(wx, wz, half, half, 0, 12.4, { occluderObjects: objs });
		} else if (ch === "W") {
			const wallRot = row === 7 ? 0 : row === 17 ? Math.PI : col === 7 ? Math.PI / 2 : -Math.PI / 2;
			const objs = [
				place("wall-fortified", wx, 0, wz, wallRot),
				place("battlement", wx, 4, wz, wallRot),
				place("battlement", wx, 4, wz, wallRot + Math.PI)
			];
			addBox(wx, wz, solidPad, solidPad);
			addCameraBlocker(wx, wz, half, half, 0, 5.8, { occluderObjects: objs });
		} else if (ch === "G") {
			const eastWest = col === 7 || col === 17;
			const gateRot = eastWest ? Math.PI / 2 : 0;
			const objs = [
				place("wall-fortified-gate", wx, 0, wz, gateRot),
				place("wall-fortified-window", wx, 4, wz, gateRot),
				place("battlement", wx, 8, wz, gateRot),
				place("battlement", wx, 8, wz, gateRot + Math.PI)
			];
			const pillarHalfThick = .52;
			const pillarOffset = 1.48;
			if (eastWest) {
				addBox(wx, wz - pillarOffset, half, pillarHalfThick);
				addBox(wx, wz + pillarOffset, half, pillarHalfThick);
				addCameraBlocker(wx, wz - pillarOffset, half, pillarHalfThick, 0, 9.6, { occluderObjects: objs });
				addCameraBlocker(wx, wz + pillarOffset, half, pillarHalfThick, 0, 9.6, { occluderObjects: objs });
			} else {
				addBox(wx - pillarOffset, wz, pillarHalfThick, half);
				addBox(wx + pillarOffset, wz, pillarHalfThick, half);
				addCameraBlocker(wx - pillarOffset, wz, pillarHalfThick, half, 0, 9.6, { occluderObjects: objs });
				addCameraBlocker(wx + pillarOffset, wz, pillarHalfThick, half, 0, 9.6, { occluderObjects: objs });
			}
			addCameraBlocker(wx, wz, half, half, 3.4, 9.6, { occluderObjects: objs });
		} else if (ch === "A") {
			const rot = faceNearestPath(row, col);
			const objs = [place("wall-door", wx, 0, wz, rot), place("roof", wx, 4, wz, rot)];
			addBox(wx, wz, solidPad, solidPad);
			addCameraBlocker(wx, wz, half, half, 0, 7.4, { occluderObjects: objs });
		} else if (ch === "B") {
			const rot = faceNearestPath(row, col);
			const fwdX = -Math.sin(rot);
			const fwdZ = -Math.cos(rot);
			const objs = [
				place("wall-paint-door", wx, 0, wz, rot),
				place("wall-paint-window", wx, 4, wz, rot),
				place("roof", wx, 8, wz, rot),
				place("overhang", wx + fwdX * 2.08, 2.88, wz + fwdZ * 2.08, rot)
			];
			addBox(wx, wz, solidPad, solidPad);
			addCameraBlocker(wx, wz, half, half, 0, 11.4, { occluderObjects: objs });
		} else if (ch === "C") {
			const rot = faceNearestPath(row, col);
			const fwdX = -Math.sin(rot);
			const fwdZ = -Math.cos(rot);
			const objs = [
				place("wall-fortified-door", wx, 0, wz, rot),
				place("wall-paint-window", wx, 4, wz, rot),
				place("roof", wx, 8, wz, rot),
				place("pulley-crate", wx + fwdX * 1.8, 8.6, wz + fwdZ * 1.8, rot, 3.4)
			];
			addBox(wx, wz, solidPad, solidPad);
			addCameraBlocker(wx, wz, half, half, 0, 11.4, { occluderObjects: objs });
		} else if (ch === "K") {
			const objs = [
				place("tower-paint-base", wx, 0, wz),
				place("tower-paint", wx, 4, wz),
				place("overhang-round", wx, 7.8, wz),
				place("tower-top", wx, 8.32, wz)
			];
			addBox(wx, wz, solidPad, solidPad);
			addCameraBlocker(wx, wz, half, half, 0, 12.4, { occluderObjects: objs });
		} else if (ch === "S") addCameraBlocker(wx, wz, half, half, 2.8, 5.6, {
			cutawayOnly: true,
			occluderObjects: [place("structure", wx, 0, wz, 0)]
		});
		else if (ch === "L") {
			const isGraveyard = row >= 19;
			const withLight = HERO_LANTERN_CELLS.has(`${row},${col}`);
			addLanternPost(wx - 1.15, wz - 1.15, withLight, isGraveyard);
			addBox(wx - 1.15, wz - 1.15, .24, .24);
		} else if (ch === "M") {
			place("wall-low", wx, 0, wz, 0, 2.16);
			const wScale = 1.88;
			place("water", wx + wScale * .5, 1.04 - .2 * wScale, wz - wScale * .5, 0, wScale);
			const colOff = .86;
			for (const sx of [-1, 1]) for (const sz of [-1, 1]) place("column", wx + sx * colOff, 1.06, wz + sz * colOff, 0, 2.6);
			place("overhang-round", wx, 3.6, wz, 0, 2.75);
			const gazeboLight = new PointLight(16755268, 5, 28, 1.5);
			gazeboLight.position.set(wx, 3.15, wz);
			group.add(gazeboLight);
			const gFlame = new Mesh(flameGeo, warmFlameMat);
			gFlame.position.set(wx, 3.15, wz);
			group.add(gFlame);
			const gHalo = new Mesh(glowGeo, warmGlowMat);
			gHalo.position.set(wx, 3.15, wz);
			group.add(gHalo);
			lanterns.push({
				light: gazeboLight,
				flame: gFlame,
				baseIntensity: 5,
				phase: .4
			});
			addBox(wx, wz, 1.08, 1.08, 1.08);
		} else if (ch === "~") {
			place("water", wx + half, -.78, wz - half);
			if (cellAt(row - 1, col) !== "~" && cellAt(row - 1, col) !== "=") place("fence-wood", wx, GROUND_Y, wz - half + .2, 0);
			if (cellAt(row + 1, col) !== "~" && cellAt(row + 1, col) !== "=") place("fence-wood", wx, GROUND_Y, wz + half - .2, 0);
			addBox(wx, wz, half, half);
		} else if (ch === "=") {
			place("water", wx + half, -.78, wz - half);
			place("wood-floor", wx, GROUND_Y - .52, wz, 0);
			const waterW = cellAt(row, col - 1) === "~";
			const waterE = cellAt(row, col + 1) === "~";
			const waterN = cellAt(row - 1, col) === "~";
			const waterS = cellAt(row + 1, col) === "~";
			if (waterW) {
				place("fence-wood", wx - half + .2, GROUND_Y, wz, Math.PI / 2);
				addBox(wx - half + .15, wz, .18, half);
			}
			if (waterE) {
				place("fence-wood", wx + half - .2, GROUND_Y, wz, Math.PI / 2);
				addBox(wx + half - .15, wz, .18, half);
			}
			if (waterN) {
				place("fence-wood", wx, GROUND_Y, wz - half + .2, 0);
				addBox(wx, wz - half + .15, half, .18);
			}
			if (waterS) {
				place("fence-wood", wx, GROUND_Y, wz + half - .2, 0);
				addBox(wx, wz + half - .15, half, .18);
			}
		} else if (ch === "b") {
			place("detail-crate", wx - .55, GROUND_Y, wz - .35, .2, 4);
			place("detail-crate-small", wx + .55, GROUND_Y, wz + .45, -.3, 4);
			place("barrels", wx + .45, GROUND_Y, wz - .5, .4, 2.6);
			place("detail-barrel", wx - .65, GROUND_Y, wz + .55, 0, 4);
			addBox(wx, wz, 1.36, 1.36, 1.4);
		} else if (ch === "f") {
			const horiz = cellAt(row, col - 1) === "f" || cellAt(row, col + 1) === "f";
			place("fence", wx, .020000000000000018, wz, horiz ? 0 : Math.PI / 2, 4);
			if (horiz) addBox(wx, wz, half, .25);
			else addBox(wx, wz, .25, half);
		} else if (ch === "r") {
			const seed = row * 17 + col * 31;
			const pillar = place(seed % 2 === 0 ? "column-damaged" : "column-paint-damaged", wx - .5, .020000000000000018, wz + .3, seed * .5, 2.2);
			pillar.rotation.z = (seed % 5 - 2) * .06;
			if (seed % 3 === 0) place("tree-shrub", wx + .7, .020000000000000018, wz - .5, seed, 2.2);
			addBox(wx - .5, wz + .3, .35, .35, 1.3);
		} else if (ch === "u") {
			place("floor-flat", wx, 0, wz, 0);
			place("column-damaged", wx - 1.2, GROUND_Y, wz - 1.2, .2, 3.6);
			place("column-paint-damaged", wx + 1.2, GROUND_Y, wz + 1.1, 1.1, 3.1);
			addBox(wx - 1.2, wz - 1.2, .4, .4);
			addBox(wx + 1.2, wz + 1.1, .4, .4);
		} else if (ch === "U") {
			place("floor", wx, 0, wz, 0);
			const chapelArch = place("wall-gate", wx, 0, wz, 0);
			const eerieLight = new PointLight(6225860, 4.6, 26, 1.5);
			eerieLight.position.set(wx, 2.4, wz);
			group.add(eerieLight);
			const rFlame = new Mesh(flameGeo, eerieFlameMat);
			rFlame.position.set(wx, 2.4, wz);
			group.add(rFlame);
			const rHalo = new Mesh(glowGeo, eerieGlowMat);
			rHalo.position.set(wx, 2.4, wz);
			group.add(rHalo);
			lanterns.push({
				light: eerieLight,
				flame: rFlame,
				baseIntensity: 4.6,
				phase: 2.1
			});
			const pillarHalfThick = .52;
			const pillarOffset = 1.48;
			addBox(wx - pillarOffset, wz, pillarHalfThick, half);
			addBox(wx + pillarOffset, wz, pillarHalfThick, half);
			addCameraBlocker(wx - pillarOffset, wz, pillarHalfThick, half, 0, 5, { occluderObjects: [chapelArch] });
			addCameraBlocker(wx + pillarOffset, wz, pillarHalfThick, half, 0, 5, { occluderObjects: [chapelArch] });
			addCameraBlocker(wx, wz, half, half, 3.2, 5.4, { occluderObjects: [chapelArch] });
		} else if (ch === "t") {
			const treeObj = place("tree-large", wx, .020000000000000018, wz, (row * 7 + col * 3) % 8 * (Math.PI / 4), 4.2);
			addBox(wx, wz, .65, .65);
			addCameraBlocker(wx, wz, 1.35, 1.35, .8, 7.2, {
				cutawayOnly: true,
				occluderObjects: [treeObj]
			});
		} else if (ch === "s") place("tree-shrub", wx, .020000000000000018, wz, (row * 5 + col * 2) % 8 * (Math.PI / 4), 3.6);
	}
	for (const spec of ENTERABLE_BUILDINGS) {
		const isHorizontal = spec.facing === "south" || spec.facing === "north";
		const [cx, cz] = cellToWorld(spec.row + (isHorizontal ? .5 : 1), spec.col + (isHorizontal ? 1 : .5));
		const building = buildEnterableBuilding(spec, cx, cz, 4, GROUND_Y, assets, group, colliders);
		buildings.push(building);
		const bIdx = buildings.length - 1;
		cameraBlockers.push({
			minX: building.bounds.minX - .2,
			maxX: building.bounds.maxX + .2,
			minZ: building.bounds.minZ - .2,
			maxZ: building.bounds.maxZ + .2,
			minY: 0,
			maxY: 9,
			buildingIndex: bIdx,
			occluderObjects: [building.roofGroup, ...building.walls.map((w) => w.group)]
		});
	}
	for (let i = 0; i < 44; i++) {
		const angle = i / 44 * Math.PI * 2;
		const dist = 56 + i % 4 * 5.5;
		const tx = Math.cos(angle) * dist;
		const tz = Math.sin(angle) * dist;
		const sc = 4.2 + i % 3 * .65;
		place("tree-large", tx, .020000000000000018, tz, angle * 2.1, sc);
	}
	const wispGeo = new OctahedronGeometry(.14, 0);
	const wispEmeraldMat = new MeshBasicMaterial({ color: 7536592 });
	const wispAmberMat = new MeshBasicMaterial({ color: 16764006 });
	[
		[
			0,
			1.8,
			36,
			true
		],
		[
			-12,
			1.5,
			34,
			true
		],
		[
			12,
			1.6,
			35,
			true
		],
		[
			-8,
			2.2,
			40,
			true
		],
		[
			9,
			2,
			41,
			true
		],
		[
			-16,
			1.7,
			38,
			true
		],
		[
			16,
			1.9,
			39,
			true
		],
		[
			34,
			1.4,
			-4,
			true
		],
		[
			38,
			1.8,
			4,
			true
		],
		[
			36,
			1.5,
			10,
			true
		],
		[
			40,
			2.1,
			0,
			true
		],
		[
			0,
			2.3,
			-4,
			false
		],
		[
			-6,
			1.6,
			8,
			true
		],
		[
			6,
			1.6,
			8,
			true
		],
		[
			0,
			2,
			-34,
			false
		],
		[
			-14,
			1.8,
			-32,
			false
		],
		[
			14,
			1.9,
			-32,
			false
		],
		[
			-34,
			1.8,
			0,
			false
		],
		[
			-32,
			2.1,
			-12,
			false
		],
		[
			-32,
			1.7,
			14,
			false
		],
		[
			-40,
			2.4,
			-36,
			true
		],
		[
			40,
			2.2,
			-36,
			true
		],
		[
			-40,
			2.1,
			36,
			true
		],
		[
			40,
			2.5,
			36,
			true
		]
	].forEach(([x, y, z, eerie], idx) => {
		const mesh = new Mesh(wispGeo, eerie ? wispEmeraldMat : wispAmberMat);
		mesh.position.set(x, y, z);
		group.add(mesh);
		wisps.push({
			mesh,
			origin: new Vector3(x, y, z),
			phase: idx * .9,
			speed: .9 + idx % 5 * .22,
			radius: 1 + idx % 3 * .55
		});
	});
	const moonGroup = new Group();
	moonGroup.position.set(-46, 52, -78);
	const moon = new Mesh(new SphereGeometry(6.8, 20, 20), new MeshBasicMaterial({
		color: 15397631,
		fog: false
	}));
	moonGroup.add(moon);
	const moonHalo = new Mesh(new SphereGeometry(10.5, 16, 16), new MeshBasicMaterial({
		color: 8167126,
		transparent: true,
		opacity: .16,
		depthWrite: false,
		fog: false
	}));
	moonGroup.add(moonHalo);
	group.add(moonGroup);
	const starCount = 260;
	const starPositions = new Float32Array(starCount * 3);
	let starSeed = 7919;
	const starRand = () => {
		starSeed = starSeed * 16807 % 2147483647;
		return (starSeed - 1) / 2147483646;
	};
	for (let i = 0; i < starCount; i++) {
		const theta = starRand() * Math.PI * 2;
		const phi = .18 + starRand() * .95;
		const r = 130;
		starPositions[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
		starPositions[i * 3 + 1] = Math.cos(phi) * r + 15;
		starPositions[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
	}
	const starGeo = new BufferGeometry();
	starGeo.setAttribute("position", new BufferAttribute(starPositions, 3));
	const stars = new Points(starGeo, new PointsMaterial({
		color: 14280959,
		size: .9,
		sizeAttenuation: true,
		transparent: true,
		opacity: .75,
		fog: false
	}));
	group.add(stars);
	for (const [cx, cy, cz, scale, speed] of [
		[
			-42,
			26,
			-38,
			5,
			.35
		],
		[
			10,
			29,
			-46,
			5.8,
			.26
		],
		[
			40,
			25,
			-10,
			4.4,
			.42
		],
		[
			-30,
			27,
			28,
			5.2,
			.31
		],
		[
			22,
			30,
			36,
			5.6,
			.24
		],
		[
			-8,
			28,
			4,
			4.6,
			.38
		]
	]) {
		const cloudMesh = assets.clone("cloud");
		cloudMesh.scale.set(scale * 1.5, scale * .72, scale);
		cloudMesh.position.set(cx, cy, cz);
		cloudMesh.traverse((o) => {
			if (o instanceof Mesh) {
				o.castShadow = false;
				o.receiveShadow = false;
			}
		});
		group.add(cloudMesh);
		clouds.push({
			mesh: cloudMesh,
			speed,
			baseY: cy
		});
	}
	const [woodsX, woodsZ] = cellToWorld(0, 12);
	const prologueSpawn = new Vector3(woodsX, GROUND_Y, woodsZ + 1.2);
	const [spawnX, spawnZ] = cellToWorld(12, 12);
	const spawnPoint = new Vector3(spawnX, GROUND_Y, spawnZ);
	const fairy = new FairyCompanion(new Vector3(woodsX, 1.5, woodsZ + 3.6));
	group.add(fairy.root);
	const owl = new LanternOwl(new Vector3(woodsX + 2.6, GROUND_Y, woodsZ + 4.4));
	group.add(owl.root);
	addBox(woodsX + 2.6, woodsZ + 4.4, .65, .65);
	const woodsDummy = new TrainingDummy(new Vector3(woodsX + 2.6, GROUND_Y, woodsZ + 7.2), -Math.PI * .4);
	group.add(woodsDummy.root);
	addBox(woodsX + 2.6, woodsZ + 7.2, .45, .45);
	const outdoorNpcs = [
		{
			id: "npc-greta",
			kind: "greta",
			name: {
				de: "Greta die Laternenwächterin",
				en: "Greta the Lantern-Keeper"
			},
			badgeText: "Greta",
			badgeColor: "#ffb347",
			x: -4,
			z: -24,
			action: "chat",
			dialogue: {
				de: "Die Mondlaternen flackern! Der Kopfstein-Kobold im Norddorf hat den 1. Mond-Scherben versteckt — holt ihn zurück!",
				en: "Our Moon-Lanterns are fading! The Cobblestone Gremlin in North Hamlet stole the 1st Moon-Lantern Shard — bring it back!"
			}
		},
		{
			id: "npc-pip",
			kind: "fox",
			name: {
				de: "Pip der Rotfuchs",
				en: "Pip the Red Fox"
			},
			badgeText: "Pip · Style",
			badgeColor: "#ff70a6",
			x: 12,
			z: -32,
			action: "hat-shop",
			dialogue: {
				de: "Psst, kleines Kätzchen! Tausche Sternenfunken in meiner Boutique gegen Hüte, Kleidung, Schuhe & Gesichts-Looks!",
				en: "Psst, little kitten! Trade Starlight Sparks in my boutique for hats, outfits, shoes & face looks!"
			}
		},
		{
			id: "npc-mittens",
			kind: "tuxedo-cat",
			name: {
				de: "Mittens die Hafenkatze",
				en: "Mittens the Dock Cat"
			},
			badgeText: "Mittens",
			badgeColor: "#62ffd0",
			x: 24,
			z: -4,
			action: "teach",
			preferredBranch: "fractions",
			dialogue: {
				de: "Miau! Auf dem Pier lauert die Nebel-Königskrabbe mit dem Hafen-Scherben. Willst du vorher einen Bruch- oder Logik-Zauber lernen?",
				en: "Meow! The Mist-Claw King Crab guards the Docks Shard at the pier end. Want to learn a fraction or logic spell first?"
			}
		},
		{
			id: "npc-jasper",
			kind: "jasper",
			name: {
				de: "Alter Jasper (Fährmann)",
				en: "Old Jasper the Ferryman"
			},
			badgeText: "Jasper",
			badgeColor: "#7eb6ff",
			x: 32,
			z: 4,
			action: "chat",
			dialogue: {
				de: "Ohne den Hafen-Mond-Scherben kann meine Fähre nicht durch den Nebel fahren! Die Königskrabbe sitzt draußen am Ende des Piers.",
				en: "Without the Docks Moon-Shard, my ferry is fog-bound! The Mist-Claw King Crab sits out at the tip of the wooden pier."
			}
		},
		{
			id: "npc-bramble",
			kind: "hedgehog",
			name: {
				de: "Igel Brombeer",
				en: "Bramble the Hedgehog"
			},
			badgeText: "Bramble",
			badgeColor: "#ffb347",
			x: -24,
			z: -4,
			action: "teach",
			preferredBranch: "logic",
			dialogue: {
				de: "Raschel! Die Uhrwerk-Vogelscheuche spukt westlich von hier mit dem 3. Scherben! Ich kann dir und Lumia vorher einen Zauber zeigen!",
				en: "Rustle! The Clockwork Scarecrow haunts the alley west of here with the 3rd Shard! Let me teach you and Lumia a spell first!"
			}
		},
		{
			id: "npc-toby",
			kind: "hound",
			name: {
				de: "Toby der müde Hund",
				en: "Toby the Sleepy Hound"
			},
			badgeText: "Toby",
			badgeColor: "#ffd25a",
			x: 4,
			z: -4,
			action: "study-hub",
			dialogue: {
				de: "Wuff! Ich passe auf den Brunnen auf. Sobald ihr alle 3 Mond-Scherben habt, können wir hier für Lumias Feen-Prüfung lernen!",
				en: "Woof! I guard the square fountain. Once you gather all 3 Moon-Shards, meet right here for Lumia’s Fairy Mathmagic Study Session!"
			}
		},
		{
			id: "npc-quakus",
			kind: "toad",
			name: {
				de: "Quakus die Mondkröte",
				en: "Quakus the Moon-Toad"
			},
			badgeText: "Quakus",
			badgeColor: "#56f5a8",
			x: 0,
			z: 12,
			action: "chat",
			dialogue: {
				de: "Quak! Geheimtipp: Wenn dein Zauber mindestens 2 Punkte stärker ist als ein Monster, gibt’s Extra-Sternenfunken für Pips Hutladen!",
				en: "Ribbit! Secret tip: cast a spell at least 2 Power stronger than a monster to score Overkill Starlight Sparks for Pip’s Hat Shop!"
			}
		},
		{
			id: "npc-hugo",
			kind: "hugo",
			name: {
				de: "Wächter Hugo",
				en: "Watchman Hugo"
			},
			badgeText: "Hugo",
			badgeColor: "#94a3b8",
			x: 4,
			z: 24,
			action: "chat",
			dialogue: {
				de: "Hinter dem Südtor wartet der Dornenschatten in der Alten Kapelle! Sammelt erst die 3 Mond-Scherben und bereitet Lumia vor!",
				en: "Beyond the South Gate waits Bramble Shade at the Ruined Chapel! Gather all 3 Moon-Shards and coach Lumia before facing him!"
			}
		}
	].map((spec) => {
		const npc = new OutdoorNpc(spec, GROUND_Y);
		group.add(npc.root);
		addBox(spec.x, spec.z, .55, .55);
		return npc;
	});
	const monsters = MONSTER_SPEC_DATA.map((spec) => {
		const m = new SpookyMonster(spec, GROUND_Y);
		group.add(m.root);
		return m;
	});
	const miniBosses = [
		{
			id: "hamlet",
			name: {
				de: "Kopfstein-Kobold",
				en: "Cobblestone Gremlin"
			},
			district: {
				de: "Norddorf",
				en: "North Hamlet"
			},
			archetype: "gremlin",
			x: 0,
			z: -36,
			shardColor: 16757575
		},
		{
			id: "docks",
			name: {
				de: "Nebel-Königskrabbe",
				en: "Mist-Claw King Crab"
			},
			district: {
				de: "Flüster-Docks",
				en: "Whispering Docks"
			},
			archetype: "king-crab",
			x: 40,
			z: 0,
			shardColor: 6488016
		},
		{
			id: "west",
			name: {
				de: "Uhrwerk-Vogelscheuche",
				en: "Clockwork Scarecrow"
			},
			district: {
				de: "Westliche Altstadt",
				en: "West Old Town"
			},
			archetype: "scarecrow",
			x: -40,
			z: 0,
			shardColor: 12941567
		}
	].map((spec) => {
		const mb = new ShardMiniBoss(spec, GROUND_Y);
		group.add(mb.root);
		return mb;
	});
	const [bossX, bossZ] = cellToWorld(22, 12);
	const boss = new ChapterEndboss(new Vector3(bossX, GROUND_Y, bossZ));
	group.add(boss.root);
	addBox(bossX, bossZ, 1.15, 1.15);
	const codeLocks = [
		{
			id: "north",
			name: {
				de: "Nord-Runenschloss",
				en: "North Rune Lock"
			},
			district: {
				de: "Norddorf",
				en: "North Hamlet"
			},
			x: -12,
			z: -32,
			color: 16757575
		},
		{
			id: "docks",
			name: {
				de: "Hafen-Runenschloss",
				en: "Docks Rune Lock"
			},
			district: {
				de: "Flüster-Docks",
				en: "Whispering Docks"
			},
			x: 36,
			z: 4,
			color: 6488016
		},
		{
			id: "west",
			name: {
				de: "Altstadt-Runenschloss",
				en: "West Alley Rune Lock"
			},
			district: {
				de: "Westliche Altstadt",
				en: "West Old Town"
			},
			x: -36,
			z: -8,
			color: 12941567
		}
	].map((spec) => {
		const lock = new ArcaneCodeLock(spec, GROUND_Y);
		group.add(lock.root);
		return lock;
	});
	const chapter2Boss = new Chapter2CageBoss(new Vector3(bossX, GROUND_Y, bossZ));
	group.add(chapter2Boss.root);
	const getDistrictName = (x, z) => {
		for (const b of buildings) if (x >= b.bounds.minX && x <= b.bounds.maxX && z >= b.bounds.minZ && z <= b.bounds.maxZ) return b.name;
		const col = Math.round(x / 4 + halfCols);
		const row = Math.round(z / 4 + halfRows);
		if (row >= 7 && row <= 17 && col >= 7 && col <= 17) return "Citadel Square";
		if (row <= 0 || row >= rows - 1 || col <= 0 || col >= cols - 1) return "Shadow Woods";
		if (row <= 6) return "North Hamlet";
		if (row >= 18) return col >= 5 && col <= 19 ? "Old Graveyard" : "South Outskirts";
		if (col >= 18) return "Whispering Docks";
		return "West Old Town";
	};
	return {
		group,
		colliders,
		cameraBlockers,
		clouds,
		lanterns,
		wisps,
		buildings,
		fairy,
		owl,
		woodsDummy,
		outdoorNpcs,
		monsters,
		miniBosses,
		boss,
		codeLocks,
		chapter2Boss,
		prologueSpawn,
		spawnPoint,
		worldHalfSize: Math.max(rows, cols) * 4 / 2 - .5,
		getDistrictName
	};
}
//#endregion
//#region src/games/citty/world/kitty.ts
/**
* Low-poly stylized 3D Kitty matching Kenney's vibrant geometric style.
* Supports simultaneous 3D Hats, Outfits/Clothes, Animated Boots/Shoes, and Face Looks!
* Faces +Z in local space.
*/
var KittyCharacter = class {
	root = new Group();
	visual = new Group();
	head = new Group();
	tailPivot = new Group();
	hatSlot = new Group();
	hatMeshes = /* @__PURE__ */ new Map();
	outfitMeshes = /* @__PURE__ */ new Map();
	shoeMeshes = /* @__PURE__ */ new Map();
	faceMeshes = /* @__PURE__ */ new Map();
	legs = [];
	eyeGlowMat;
	bellMat;
	collarHalo;
	fairyWingL;
	fairyWingR;
	walkPhase = 0;
	meowBounce = 0;
	constructor() {
		this.root.add(this.visual);
		const orange = new MeshStandardMaterial({
			color: 16029500,
			roughness: .78
		});
		const orangeDark = new MeshStandardMaterial({
			color: 14250788,
			roughness: .8
		});
		const cream = new MeshStandardMaterial({
			color: 16774102,
			roughness: .82
		});
		const pink = new MeshStandardMaterial({
			color: 16747937,
			roughness: .75
		});
		const dark = new MeshStandardMaterial({
			color: 1975344,
			roughness: .4
		});
		this.eyeGlowMat = new MeshStandardMaterial({
			color: 16770206,
			emissive: 16760647,
			emissiveIntensity: .75,
			roughness: .3
		});
		const collarMat = new MeshStandardMaterial({
			color: 15221080,
			roughness: .55
		});
		const bellMat = new MeshStandardMaterial({
			color: 16765738,
			roughness: .3,
			metalness: .35,
			emissive: 0,
			emissiveIntensity: 0
		});
		this.bellMat = bellMat;
		const makeBox = (w, h, d, mat) => {
			const mesh = new Mesh(new BoxGeometry(w, h, d), mat);
			mesh.castShadow = true;
			mesh.receiveShadow = true;
			return mesh;
		};
		const body = makeBox(.56, .42, .86, orange);
		body.position.set(0, .44, 0);
		this.visual.add(body);
		const belly = makeBox(.42, .24, .58, cream);
		belly.position.set(0, .34, .12);
		this.visual.add(belly);
		for (const zOff of [
			-.22,
			-.02,
			.16
		]) {
			const stripe = makeBox(.58, .08, .1, orangeDark);
			stripe.position.set(0, .62, zOff);
			this.visual.add(stripe);
		}
		const collar = makeBox(.46, .1, .14, collarMat);
		collar.position.set(0, .54, .38);
		this.visual.add(collar);
		const bell = new Mesh(new SphereGeometry(.065, 10, 10), bellMat);
		bell.position.set(0, .46, .46);
		bell.castShadow = true;
		this.visual.add(bell);
		this.collarHalo = new Mesh(new SphereGeometry(.16, 10, 10), new MeshBasicMaterial({
			color: 6488016,
			transparent: true,
			opacity: .36,
			depthWrite: false
		}));
		this.collarHalo.position.copy(bell.position);
		this.collarHalo.visible = false;
		this.visual.add(this.collarHalo);
		this.head.position.set(0, .72, .44);
		this.visual.add(this.head);
		const cranium = makeBox(.56, .46, .5, orange);
		this.head.add(cranium);
		const muzzle = makeBox(.32, .18, .16, cream);
		muzzle.position.set(0, -.09, .24);
		this.head.add(muzzle);
		const nose = makeBox(.09, .06, .06, pink);
		nose.position.set(0, -.04, .32);
		this.head.add(nose);
		for (const side of [-1, 1]) {
			const eye = makeBox(.09, .11, .06, dark);
			eye.position.set(side * .14, .04, .24);
			this.head.add(eye);
			const glint = makeBox(.045, .045, .025, this.eyeGlowMat);
			glint.position.set(side * .15, .06, .27);
			this.head.add(glint);
			const earGeo = new ConeGeometry(.13, .25, 4);
			const ear = new Mesh(earGeo, orangeDark);
			ear.position.set(side * .18, .31, 0);
			ear.rotation.y = Math.PI / 4;
			ear.rotation.z = -side * .14;
			ear.castShadow = true;
			this.head.add(ear);
			const innerEarGeo = new ConeGeometry(.07, .16, 4);
			const innerEar = new Mesh(innerEarGeo, pink);
			innerEar.position.set(side * .18, .29, .04);
			innerEar.rotation.y = Math.PI / 4;
			innerEar.rotation.z = -side * .14;
			this.head.add(innerEar);
			for (const yOff of [-.07, -.12]) {
				const whisker = makeBox(.22, .02, .02, cream);
				whisker.position.set(side * .26, yOff, .24);
				whisker.rotation.z = side * (yOff === -.07 ? .12 : -.1);
				this.head.add(whisker);
			}
		}
		this.hatSlot.position.set(0, .24, .02);
		this.head.add(this.hatSlot);
		this.buildHats();
		this.buildFaceLooks();
		this.buildOutfits();
		for (const [lx, lz] of [
			[-.17, .26],
			[.17, .26],
			[-.17, -.26],
			[.17, -.26]
		]) {
			const leg = makeBox(.16, .28, .16, orange);
			leg.position.set(lx, .14, lz);
			const paw = makeBox(.17, .08, .19, cream);
			paw.position.set(0, -.1, .02);
			leg.add(paw);
			this.visual.add(leg);
			this.legs.push(leg);
		}
		this.buildShoes();
		this.tailPivot.position.set(0, .56, -.42);
		this.visual.add(this.tailPivot);
		const tailBase = makeBox(.12, .42, .12, orangeDark);
		tailBase.position.set(0, .18, -.08);
		tailBase.rotation.x = -.35;
		this.tailPivot.add(tailBase);
		const tailTip = makeBox(.13, .14, .13, cream);
		tailTip.position.set(0, .37, -.15);
		this.tailPivot.add(tailTip);
	}
	buildHats() {
		const hatDark = new MeshStandardMaterial({
			color: 2365750,
			roughness: .85
		});
		const goldMat = new MeshStandardMaterial({
			color: 16765530,
			roughness: .35,
			metalness: .35
		});
		const witch = new Group();
		const brim = new Mesh(new CylinderGeometry(.42, .44, .05, 10), hatDark);
		brim.position.y = .02;
		witch.add(brim);
		const cone = new Mesh(new ConeGeometry(.24, .56, 8), hatDark);
		cone.position.set(0, .3, -.03);
		cone.rotation.x = -.14;
		witch.add(cone);
		const band = new Mesh(new BoxGeometry(.14, .09, .08), goldMat);
		band.position.set(0, .08, .2);
		witch.add(band);
		witch.visible = false;
		this.hatSlot.add(witch);
		this.hatMeshes.set("witch-hat", witch);
		const crown = new Group();
		const base = new Mesh(new CylinderGeometry(.22, .2, .14, 6), goldMat);
		base.position.y = .07;
		crown.add(base);
		for (let i = 0; i < 6; i++) {
			const a = i / 6 * Math.PI * 2;
			const tip = new Mesh(new ConeGeometry(.055, .14, 4), goldMat);
			tip.position.set(Math.cos(a) * .18, .19, Math.sin(a) * .18);
			crown.add(tip);
		}
		crown.visible = false;
		this.hatSlot.add(crown);
		this.hatMeshes.set("crown", crown);
		const glasses = new Group();
		const rimMat = new MeshStandardMaterial({
			color: 16765530,
			metalness: .5,
			roughness: .3
		});
		for (const s of [-1, 1]) {
			const ring = new Mesh(new TorusGeometry(.09, .02, 6, 12), rimMat);
			ring.position.set(s * .14, -.2, .27);
			glasses.add(ring);
		}
		const bridge = new Mesh(new BoxGeometry(.1, .025, .025), rimMat);
		bridge.position.set(0, -.2, .27);
		glasses.add(bridge);
		glasses.visible = false;
		this.hatSlot.add(glasses);
		this.hatMeshes.set("glasses", glasses);
		const halo = new Group();
		const haloRing = new Mesh(new TorusGeometry(.28, .04, 8, 18), new MeshBasicMaterial({ color: 6488016 }));
		haloRing.rotation.x = Math.PI / 2;
		haloRing.position.y = .28;
		halo.add(haloRing);
		halo.visible = false;
		this.hatSlot.add(halo);
		this.hatMeshes.set("moon-halo", halo);
		const flowerCrown = new Group();
		const vineMat = new MeshStandardMaterial({
			color: 3114330,
			roughness: .8
		});
		const vine = new Mesh(new TorusGeometry(.27, .035, 6, 14), vineMat);
		vine.rotation.x = Math.PI / 2;
		vine.position.y = .04;
		flowerCrown.add(vine);
		const petalColors = [
			16740518,
			16765530,
			12941567,
			6488016,
			16752451,
			16740518
		];
		for (let i = 0; i < 6; i++) {
			const a = i / 6 * Math.PI * 2;
			const flower = new Mesh(new OctahedronGeometry(.075, 0), new MeshStandardMaterial({
				color: petalColors[i],
				roughness: .5
			}));
			flower.position.set(Math.cos(a) * .27, .08, Math.sin(a) * .27);
			flowerCrown.add(flower);
		}
		flowerCrown.visible = false;
		this.hatSlot.add(flowerCrown);
		this.hatMeshes.set("flower-crown", flowerCrown);
		const bow = new Group();
		const bowMat = new MeshStandardMaterial({
			color: 16736162,
			roughness: .55
		});
		for (const s of [-1, 1]) {
			const wing = new Mesh(new BoxGeometry(.2, .14, .09), bowMat);
			wing.position.set(s * .14, .09, .04);
			wing.rotation.z = s * .22;
			bow.add(wing);
		}
		const knot = new Mesh(new SphereGeometry(.065, 8, 8), goldMat);
		knot.position.set(0, .08, .05);
		bow.add(knot);
		bow.visible = false;
		this.hatSlot.add(bow);
		this.hatMeshes.set("magic-bow", bow);
	}
	buildOutfits() {
		const goldMat = new MeshStandardMaterial({
			color: 16765530,
			roughness: .35,
			metalness: .35
		});
		const starCape = new Group();
		const capeMat = new MeshStandardMaterial({
			color: 6040977,
			roughness: .72,
			side: 2
		});
		const drape = new Mesh(new BoxGeometry(.64, .08, .78), capeMat);
		drape.position.set(0, .67, -.06);
		drape.rotation.x = -.08;
		starCape.add(drape);
		for (const s of [-1, 1]) {
			const sideFlap = new Mesh(new BoxGeometry(.06, .26, .68), capeMat);
			sideFlap.position.set(s * .31, .54, -.08);
			starCape.add(sideFlap);
		}
		const clasp = new Mesh(new OctahedronGeometry(.08, 0), goldMat);
		clasp.position.set(0, .69, .28);
		starCape.add(clasp);
		starCape.visible = false;
		this.visual.add(starCape);
		this.outfitMeshes.set("star-cape", starCape);
		const sweater = new Group();
		const roseMat = new MeshStandardMaterial({
			color: 15223423,
			roughness: .9
		});
		const stripeMat = new MeshStandardMaterial({
			color: 16774102,
			roughness: .9
		});
		const torso = new Mesh(new BoxGeometry(.61, .45, .62), roseMat);
		torso.position.set(0, .45, .02);
		sweater.add(torso);
		for (const z of [
			-.16,
			.04,
			.22
		]) {
			const band = new Mesh(new BoxGeometry(.63, .46, .07), stripeMat);
			band.position.set(0, .45, z);
			sweater.add(band);
		}
		sweater.visible = false;
		this.visual.add(sweater);
		this.outfitMeshes.set("cozy-sweater", sweater);
		const wings = new Group();
		const wingMat = new MeshBasicMaterial({
			color: 9437148,
			transparent: true,
			opacity: .72,
			side: 2
		});
		const wingGeo = new BoxGeometry(.55, .04, .34);
		this.fairyWingL = new Mesh(wingGeo, wingMat);
		this.fairyWingL.position.set(-.36, .74, -.04);
		this.fairyWingL.rotation.z = .45;
		this.fairyWingR = new Mesh(wingGeo, wingMat);
		this.fairyWingR.position.set(.36, .74, -.04);
		this.fairyWingR.rotation.z = -.45;
		wings.add(this.fairyWingL, this.fairyWingR);
		wings.visible = false;
		this.visual.add(wings);
		this.outfitMeshes.set("fairy-wings", wings);
		const royal = new Group();
		const crimsonMat = new MeshStandardMaterial({
			color: 10165297,
			roughness: .68
		});
		const top = new Mesh(new BoxGeometry(.66, .1, .82), crimsonMat);
		top.position.set(0, .67, -.08);
		top.rotation.x = -.09;
		royal.add(top);
		const trim = new Mesh(new BoxGeometry(.68, .07, .12), goldMat);
		trim.position.set(0, .69, .28);
		royal.add(trim);
		const backTrim = new Mesh(new BoxGeometry(.68, .07, .1), goldMat);
		backTrim.position.set(0, .62, -.46);
		royal.add(backTrim);
		royal.visible = false;
		this.visual.add(royal);
		this.outfitMeshes.set("royal-cloak", royal);
	}
	buildShoes() {
		for (const cfg of [
			{
				id: "red-boots",
				colors: [
					14231114,
					14231114,
					14231114,
					14231114
				],
				soleColor: 16765530
			},
			{
				id: "sparkle-sneakers",
				colors: [
					3065014,
					3065014,
					3065014,
					3065014
				],
				soleColor: 16777215
			},
			{
				id: "rainbow-socks",
				colors: [
					16740518,
					8304383,
					6488016,
					16765530
				],
				soleColor: 16777215
			},
			{
				id: "gold-slippers",
				colors: [
					16765530,
					16765530,
					16765530,
					16765530
				],
				soleColor: 16752451
			}
		]) {
			const perLeg = [];
			const soleMat = new MeshStandardMaterial({
				color: cfg.soleColor,
				roughness: .45
			});
			this.legs.forEach((leg, idx) => {
				const boot = new Group();
				const bootMat = new MeshStandardMaterial({
					color: cfg.colors[idx],
					roughness: .42,
					metalness: cfg.id === "gold-slippers" ? .45 : .08
				});
				const cuff = new Mesh(new BoxGeometry(.19, .14, .21), bootMat);
				cuff.position.set(0, -.07, .02);
				boot.add(cuff);
				const sole = new Mesh(new BoxGeometry(.2, .045, .23), soleMat);
				sole.position.set(0, -.14, .03);
				boot.add(sole);
				boot.visible = false;
				leg.add(boot);
				perLeg.push(boot);
			});
			this.shoeMeshes.set(cfg.id, perLeg);
		}
	}
	buildFaceLooks() {
		const blushMat = new MeshBasicMaterial({ color: 16740518 });
		const whiteMat = new MeshStandardMaterial({
			color: 16775403,
			roughness: .85
		});
		const darkMat = new MeshStandardMaterial({
			color: 1120295,
			roughness: .2,
			metalness: .5
		});
		const goldBasic = new MeshBasicMaterial({ color: 16765530 });
		const starry = new Group();
		for (const s of [-1, 1]) {
			const blush = new Mesh(new BoxGeometry(.11, .06, .03), blushMat);
			blush.position.set(s * .21, -.05, .25);
			starry.add(blush);
			const star = new Mesh(new BoxGeometry(.035, .035, .02), whiteMat);
			star.position.set(s * .12, .08, .285);
			starry.add(star);
		}
		starry.visible = false;
		this.head.add(starry);
		this.faceMeshes.set("starry-eyes", starry);
		const shades = new Group();
		for (const s of [-1, 1]) {
			const lens = new Mesh(new BoxGeometry(.17, .12, .05), darkMat);
			lens.position.set(s * .14, .04, .27);
			shades.add(lens);
		}
		const bar = new Mesh(new BoxGeometry(.42, .035, .05), new MeshBasicMaterial({ color: 6488016 }));
		bar.position.set(0, .08, .275);
		shades.add(bar);
		shades.visible = false;
		this.head.add(shades);
		this.faceMeshes.set("cool-shades", shades);
		const calico = new Group();
		const tuft = new Mesh(new BoxGeometry(.24, .16, .05), whiteMat);
		tuft.position.set(0, .15, .24);
		calico.add(tuft);
		for (const s of [-1, 1]) {
			const blush = new Mesh(new BoxGeometry(.1, .055, .03), blushMat);
			blush.position.set(s * .21, -.05, .25);
			calico.add(blush);
			const lash = new Mesh(new BoxGeometry(.07, .022, .025), darkMat);
			lash.position.set(s * .2, .09, .265);
			lash.rotation.z = s * .35;
			calico.add(lash);
		}
		calico.visible = false;
		this.head.add(calico);
		this.faceMeshes.set("calico-cute", calico);
		const mystic = new Group();
		const gem = new Mesh(new OctahedronGeometry(.065, 0), goldBasic);
		gem.position.set(0, .14, .27);
		mystic.add(gem);
		mystic.visible = false;
		this.head.add(mystic);
		this.faceMeshes.set("midnight-mystic", mystic);
	}
	setHat(hatId) {
		for (const [id, group] of this.hatMeshes) group.visible = id === hatId;
	}
	setOutfit(outfitId) {
		for (const [id, group] of this.outfitMeshes) group.visible = id === outfitId;
	}
	setShoes(shoesId) {
		for (const [id, legBoots] of this.shoeMeshes) {
			const show = id === shoesId;
			for (const b of legBoots) b.visible = show;
		}
	}
	setFace(faceId) {
		for (const [id, group] of this.faceMeshes) group.visible = id === faceId;
		if (faceId === "starry-eyes") {
			this.eyeGlowMat.color.setHex(9437148);
			this.eyeGlowMat.emissive.setHex(3718648);
		} else if (faceId === "calico-cute") {
			this.eyeGlowMat.color.setHex(8843180);
			this.eyeGlowMat.emissive.setHex(2278750);
		} else if (faceId === "midnight-mystic") {
			this.eyeGlowMat.color.setHex(15324671);
			this.eyeGlowMat.emissive.setHex(12941567);
		} else {
			this.eyeGlowMat.color.setHex(16770206);
			this.eyeGlowMat.emissive.setHex(16760647);
		}
	}
	setAppearance(look) {
		this.setHat(look.hat);
		this.setOutfit(look.outfit);
		this.setShoes(look.shoes);
		this.setFace(look.face);
	}
	setCollarLevel(level) {
		if (level <= 0) {
			this.bellMat.emissive.setHex(0);
			this.bellMat.emissiveIntensity = 0;
			this.collarHalo.visible = false;
		} else if (level === 1) {
			this.bellMat.emissive.setHex(6488016);
			this.bellMat.emissiveIntensity = .9;
			this.collarHalo.material.color.setHex(6488016);
			this.collarHalo.visible = true;
		} else if (level === 2) {
			this.bellMat.emissive.setHex(16765530);
			this.bellMat.emissiveIntensity = 1.1;
			this.collarHalo.material.color.setHex(16765530);
			this.collarHalo.visible = true;
		} else {
			this.bellMat.emissive.setHex(12941567);
			this.bellMat.emissiveIntensity = 1.3;
			this.collarHalo.material.color.setHex(12941567);
			this.collarHalo.visible = true;
		}
	}
	triggerMeow() {
		this.meowBounce = 1;
	}
	update(dt, speed, isGrounded, time) {
		const normalizedSpeed = Math.min(speed / 7, 1.4);
		if (normalizedSpeed > .05 && isGrounded) this.walkPhase += dt * (9 + normalizedSpeed * 7);
		else this.walkPhase *= Math.max(0, 1 - dt * 8);
		const stride = Math.sin(this.walkPhase) * .55 * Math.min(normalizedSpeed, 1);
		this.legs[0].rotation.x = stride;
		this.legs[1].rotation.x = -stride;
		this.legs[2].rotation.x = -stride;
		this.legs[3].rotation.x = stride;
		const walkBob = isGrounded ? Math.abs(Math.sin(this.walkPhase)) * .06 * Math.min(normalizedSpeed, 1) : 0;
		this.visual.position.y = walkBob;
		if (!isGrounded) this.visual.scale.set(.92, 1.12, .96);
		else this.visual.scale.lerp(new Vector3(1, 1, 1), Math.min(1, dt * 14));
		if (this.fairyWingL && this.fairyWingR && this.outfitMeshes.get("fairy-wings")?.visible) {
			const flap = Math.sin(time * 12) * .3;
			this.fairyWingL.rotation.z = .45 + flap;
			this.fairyWingR.rotation.z = -.45 - flap;
		}
		const tailWagFreq = 3.2 + normalizedSpeed * 4;
		this.tailPivot.rotation.z = Math.sin(time * tailWagFreq) * .32;
		this.tailPivot.rotation.x = .25 + Math.cos(time * 2.5) * .08;
		if (this.meowBounce > 0) {
			this.meowBounce = Math.max(0, this.meowBounce - dt * 3.2);
			const lift = Math.sin(this.meowBounce * Math.PI);
			this.head.rotation.x = -lift * .35;
			this.head.scale.setScalar(1 + lift * .08);
		} else {
			this.head.rotation.x = Math.sin(time * 2.1) * .04;
			this.head.scale.setScalar(1);
		}
	}
};
//#endregion
//#region src/games/citty/world/game.ts
var CittyGame$1 = class {
	canvas;
	hud;
	renderer;
	scene;
	camera;
	kitty = new KittyCharacter();
	sound = new SoundFX();
	keys = /* @__PURE__ */ new Set();
	particles = [];
	particleGeo = new OctahedronGeometry(.14, 0);
	moonLight;
	shadowAnchor = new Vector2(999, 999);
	kittyGlow;
	compassArrow = new Group();
	compassTarget = null;
	city;
	rafId = 0;
	disposed = false;
	abort = new AbortController();
	lastTime = 0;
	elapsedTime = 0;
	currentDistrict = "";
	currentInteractableId = "";
	currentInteractable = null;
	inputPaused = false;
	velocity = new Vector3();
	kittyRadius = .48;
	isGrounded = true;
	facingYaw = Math.PI;
	touchMoveX = 0;
	touchMoveZ = 0;
	touchSprint = false;
	touchJumpHeld = false;
	jumpBufferTimer = 0;
	camYaw = 0;
	camPitch = .52;
	camDistance = 10.5;
	effectiveCamPitch = .52;
	effectiveCamDistance = 10.5;
	/** Anti-flicker hold timers (seconds) for outdoor walls/trees hidden when blocking camera sightline. */
	occluderHoldTimers = /* @__PURE__ */ new Map();
	isInsideBuilding = false;
	activeBuildingIndex = -1;
	canvasPointers = /* @__PURE__ */ new Map();
	lastPinchDist = null;
	lastPinchMid = null;
	camTarget = new Vector3();
	constructor(canvas, hud) {
		this.canvas = canvas;
		this.hud = hud;
		this.renderer = new WebGLRenderer({
			canvas,
			antialias: true
		});
		this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
		const { w: initW, h: initH } = this.viewSize();
		this.renderer.setSize(initW, initH, false);
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = 1;
		this.renderer.toneMapping = 4;
		this.renderer.toneMappingExposure = 1.05;
		this.scene = new Scene();
		this.scene.background = new Color(725024);
		this.scene.fog = new FogExp2(725024, .025);
		this.camera = new PerspectiveCamera(52, initW / initH, .6, 220);
		this.setupLighting();
		this.bindEvents();
	}
	/** The size of the box the canvas lives in (its parent), falling back to the window. */
	viewSize() {
		const el = this.canvas.parentElement;
		const w = el?.clientWidth || window.innerWidth;
		const h = el?.clientHeight || window.innerHeight;
		return {
			w: Math.max(1, w),
			h: Math.max(1, h)
		};
	}
	/** Re-fits the renderer and camera to the canvas's parent box (call when the container changes size). */
	resize() {
		if (this.disposed) return;
		const { w, h } = this.viewSize();
		this.camera.aspect = w / h;
		this.camera.updateProjectionMatrix();
		this.renderer.setSize(w, h, false);
	}
	setupLighting() {
		const hemi = new HemisphereLight(3228787, 857113, .62);
		this.scene.add(hemi);
		this.moonLight = new DirectionalLight(9415392, .95);
		this.moonLight.position.set(-22, 34, -30);
		this.moonLight.castShadow = true;
		this.moonLight.shadow.mapSize.set(2048, 2048);
		this.moonLight.shadow.camera.near = 4;
		this.moonLight.shadow.camera.far = 110;
		const d = 42;
		this.moonLight.shadow.camera.left = -42;
		this.moonLight.shadow.camera.right = d;
		this.moonLight.shadow.camera.top = d;
		this.moonLight.shadow.camera.bottom = -42;
		this.moonLight.shadow.bias = -5e-4;
		this.moonLight.shadow.normalBias = .04;
		this.scene.add(this.moonLight);
		this.scene.add(this.moonLight.target);
		this.kittyGlow = new PointLight(16764810, 1.45, 13.5, 1.6);
		this.scene.add(this.kittyGlow);
		const arrowMat = new MeshBasicMaterial({
			color: 6488016,
			transparent: true,
			opacity: .85
		});
		const arrowCone = new Mesh(new ConeGeometry(.22, .55, 4), arrowMat);
		arrowCone.rotation.x = Math.PI / 2;
		arrowCone.position.set(0, .35, 1.55);
		this.compassArrow.add(arrowCone);
		this.compassArrow.visible = false;
		this.scene.add(this.compassArrow);
	}
	bindEvents() {
		const signal = this.abort.signal;
		window.addEventListener("keydown", (e) => {
			this.sound.unlock();
			if (this.inputPaused) return;
			if ([
				"ArrowUp",
				"ArrowDown",
				"ArrowLeft",
				"ArrowRight",
				"Space"
			].includes(e.code)) e.preventDefault();
			if (!this.keys.has(e.code)) {
				if (e.code === "Space") this.triggerJump();
				if (e.code === "KeyM") this.meow();
				if (e.code === "KeyR") this.resetPosition();
			}
			this.keys.add(e.code);
		}, { signal });
		window.addEventListener("keyup", (e) => {
			this.keys.delete(e.code);
		}, { signal });
		window.addEventListener("blur", () => {
			this.keys.clear();
			this.canvasPointers.clear();
			this.lastPinchDist = null;
			this.lastPinchMid = null;
			this.touchMoveX = 0;
			this.touchMoveZ = 0;
			this.touchJumpHeld = false;
		}, { signal });
		window.addEventListener("pointerdown", () => {
			this.sound.unlock();
		}, {
			passive: true,
			signal
		});
		this.canvas.addEventListener("pointerdown", (e) => {
			this.canvasPointers.set(e.pointerId, {
				x: e.clientX,
				y: e.clientY
			});
			if (this.canvasPointers.size === 2) this.syncPinchState();
		}, { signal });
		window.addEventListener("pointermove", (e) => {
			const prev = this.canvasPointers.get(e.pointerId);
			if (!prev) return;
			const dx = e.clientX - prev.x;
			const dy = e.clientY - prev.y;
			prev.x = e.clientX;
			prev.y = e.clientY;
			if (this.canvasPointers.size === 1) {
				const yawSens = e.pointerType === "touch" ? .0075 : .0065;
				const pitchSens = e.pointerType === "touch" ? .0055 : .005;
				this.camYaw -= dx * yawSens;
				this.camPitch = MathUtils.clamp(this.camPitch + dy * pitchSens, .22, 1.15);
			} else if (this.canvasPointers.size >= 2) {
				const [a, b] = Array.from(this.canvasPointers.values());
				const dist = Math.hypot(b.x - a.x, b.y - a.y);
				const midX = (a.x + b.x) * .5;
				const midY = (a.y + b.y) * .5;
				if (this.lastPinchDist !== null) {
					const deltaDist = dist - this.lastPinchDist;
					this.camDistance = MathUtils.clamp(this.camDistance - deltaDist * .035, 5.5, 20);
				}
				if (this.lastPinchMid !== null) {
					const mdx = midX - this.lastPinchMid.x;
					const mdy = midY - this.lastPinchMid.y;
					this.camYaw -= mdx * .005;
					this.camPitch = MathUtils.clamp(this.camPitch + mdy * .004, .22, 1.15);
				}
				this.lastPinchDist = dist;
				this.lastPinchMid = {
					x: midX,
					y: midY
				};
			}
		}, { signal });
		const onPointerEnd = (e) => {
			if (!this.canvasPointers.delete(e.pointerId)) return;
			if (this.canvasPointers.size >= 2) this.syncPinchState();
			else {
				this.lastPinchDist = null;
				this.lastPinchMid = null;
			}
		};
		window.addEventListener("pointerup", onPointerEnd, { signal });
		window.addEventListener("pointercancel", onPointerEnd, { signal });
		this.canvas.addEventListener("wheel", (e) => {
			e.preventDefault();
			this.camDistance = MathUtils.clamp(this.camDistance + e.deltaY * .008, 5.5, 20);
		}, {
			passive: false,
			signal
		});
	}
	async init(onProgress) {
		const assets = new AssetLibrary();
		await assets.loadAll(onProgress, this.renderer.capabilities.getMaxAnisotropy());
		if (this.disposed) return;
		this.city = buildCity(assets);
		this.scene.add(this.city.group);
		this.scene.add(this.kitty.root);
		this.spawnAtPrologue();
		this.lastTime = performance.now();
		this.loop(this.lastTime);
	}
	setInputPaused(paused) {
		this.inputPaused = paused;
		if (paused) {
			this.keys.clear();
			this.touchMoveX = 0;
			this.touchMoveZ = 0;
			this.touchJumpHeld = false;
		}
	}
	spawnAtPrologue() {
		this.kitty.root.position.copy(this.city.prologueSpawn);
		this.velocity.set(0, 0, 0);
		this.isGrounded = true;
		this.facingYaw = 0;
		this.kitty.root.rotation.y = this.facingYaw;
		this.camYaw = Math.PI;
		this.camTarget.copy(this.city.prologueSpawn);
		this.kitty.setCollarLevel(0);
		this.kitty.setAppearance({
			hat: null,
			outfit: null,
			shoes: null,
			face: "classic"
		});
		this.city.fairy.setCaptured(null);
		for (const m of this.city.monsters) m.revive();
		for (const mb of this.city.miniBosses) mb.revive();
		this.city.boss.revive();
		for (const cl of this.city.codeLocks) {
			cl.setUnlocked(false);
			cl.setActive(false);
		}
		this.city.chapter2Boss.revive();
		this.city.chapter2Boss.setActive(false);
		this.updateDistrict();
	}
	setKittyHat(hatId) {
		this.kitty.setHat(hatId);
	}
	setKittyAppearance(look) {
		this.kitty.setAppearance(look);
	}
	setCompassObjective(targetPos) {
		this.compassTarget = targetPos;
		this.compassArrow.visible = targetPos !== null;
	}
	getObjectivePositions() {
		const shardMap = {};
		for (const mb of this.city.miniBosses) shardMap[mb.spec.id] = mb.root.position;
		const lockMap = {};
		for (const cl of this.city.codeLocks) lockMap[cl.spec.id] = cl.root.position;
		return {
			owl: this.city.owl.root.position,
			fountain: new Vector3(4, GROUND_Y, -4),
			boss: this.city.boss.root.position,
			chapter2Boss: this.city.chapter2Boss.root.position,
			shards: shardMap,
			codeLocks: lockMap,
			kitty: this.kitty.root.position
		};
	}
	getMapSnapshot(chapter = 1) {
		if (!this.city) return null;
		const pipNpc = this.city.outdoorNpcs.find((n) => n.spec.id === "npc-pip");
		return {
			chapter,
			kittyX: this.kitty.root.position.x,
			kittyZ: this.kitty.root.position.z,
			owl: {
				x: this.city.owl.root.position.x,
				z: this.city.owl.root.position.z
			},
			pip: {
				x: pipNpc?.root.position.x ?? 12,
				z: pipNpc?.root.position.z ?? -32
			},
			fountain: {
				x: 4,
				z: -4
			},
			shops: this.city.buildings.map((b) => ({
				name: b.name,
				x: b.center.x,
				z: b.center.z
			})),
			shards: this.city.miniBosses.map((mb) => ({
				id: mb.spec.id,
				name: mb.spec.district.en,
				x: mb.root.position.x,
				z: mb.root.position.z,
				collected: mb.defeated,
				color: `#${mb.spec.shardColor.toString(16).padStart(6, "0")}`
			})),
			codeLocks: this.city.codeLocks.map((cl) => ({
				id: cl.spec.id,
				name: cl.spec.district.en,
				x: cl.root.position.x,
				z: cl.root.position.z,
				unlocked: cl.unlocked,
				color: `#${cl.spec.color.toString(16).padStart(6, "0")}`
			})),
			boss: {
				x: this.city.boss.root.position.x,
				z: this.city.boss.root.position.z,
				defeated: this.city.boss.defeated
			},
			boss2: {
				x: this.city.chapter2Boss.root.position.x,
				z: this.city.chapter2Boss.root.position.z,
				defeated: this.city.chapter2Boss.defeated
			}
		};
	}
	activateChapter2(brokenLocks, boss2Defeated, respawnMonsters = true) {
		if (!this.city) return;
		for (const mb of this.city.miniBosses) mb.markDefeated();
		this.city.boss.markDefeated();
		for (const cl of this.city.codeLocks) {
			cl.setActive(true);
			cl.setUnlocked(brokenLocks.has(cl.spec.id));
		}
		if (boss2Defeated) {
			this.city.chapter2Boss.markDefeated();
			this.city.fairy.setCaptured(null);
		} else {
			this.city.chapter2Boss.revive();
			this.city.chapter2Boss.setActive(true);
			this.city.chapter2Boss.setBrokenLockCount(brokenLocks.size);
			this.city.fairy.setCaptured(this.city.chapter2Boss.getLumiaCageWorldPos());
		}
		if (respawnMonsters) for (const m of this.city.monsters) m.revive();
	}
	breakCodeLockVisual(lockId, totalBroken) {
		const cl = this.city.codeLocks.find((x) => x.spec.id === lockId);
		if (cl) {
			cl.setUnlocked(true);
			this.spawnMagicBurst(cl.root.position.clone().add(new Vector3(0, 2.2, 0)), 3462041, 24);
		}
		this.city.chapter2Boss.setBrokenLockCount(totalBroken);
	}
	triggerChapter2BossHitVisual() {
		this.city.chapter2Boss.triggerHit();
		this.spawnMagicBurst(this.city.chapter2Boss.root.position.clone().add(new Vector3(2.2, 2.2, .6)), 16736162, 22);
	}
	defeatChapter2Boss() {
		const pos = this.city.chapter2Boss.root.position.clone().add(new Vector3(0, 2, 0));
		this.city.chapter2Boss.markDefeated();
		this.city.fairy.setCaptured(null);
		this.spawnMagicBurst(pos, 16765530, 38);
		this.spawnMagicBurst(pos, 6488016, 30);
		this.spawnMagicBurst(pos, 12941567, 24);
	}
	defeatMiniBoss(shardId) {
		const mb = this.city.miniBosses.find((x) => x.spec.id === shardId);
		if (!mb) return;
		const pos = mb.root.position.clone().add(new Vector3(0, 1.8, 0));
		mb.markDefeated();
		this.city.fairy.triggerCheer();
		this.spawnMagicBurst(pos, mb.spec.shardColor, 28);
	}
	triggerMiniBossHitVisual(shardId) {
		const mb = this.city.miniBosses.find((x) => x.spec.id === shardId);
		if (!mb) return;
		mb.triggerHit();
		this.city.fairy.triggerCheer();
		this.spawnMagicBurst(mb.root.position.clone().add(new Vector3(0, 1.8, 0)), mb.spec.shardColor, 18);
	}
	syncSavedDefeats(defeatedShards, bossDefeated) {
		for (const mb of this.city.miniBosses) if (defeatedShards.has(mb.spec.id)) mb.markDefeated();
		if (bossDefeated) this.city.boss.markDefeated();
	}
	enchantCollar(level) {
		this.kitty.setCollarLevel(level);
		if (level >= 1) {
			this.city.fairy.startFollowing();
			this.spawnMagicBurst(this.kitty.root.position.clone().add(new Vector3(0, .8, 0)), level >= 2 ? 16765530 : 6488016, 18);
		}
	}
	triggerDummyHitVisual() {
		const pos = this.kitty.root.position;
		this.city.fairy.triggerCheer();
		if (this.activeBuildingIndex >= 0) {
			const dummy = this.city.buildings[this.activeBuildingIndex].dummy;
			dummy.triggerHit();
			const wp = new Vector3();
			dummy.root.getWorldPosition(wp);
			this.spawnMagicBurst(wp.add(new Vector3(0, 1.1, 0)), 16757575, 16);
		} else if (pos.distanceTo(this.city.woodsDummy.root.position) < 12) {
			this.city.woodsDummy.triggerHit();
			this.city.owl.triggerHop();
			this.spawnMagicBurst(this.city.woodsDummy.root.position.clone().add(new Vector3(0, 1.1, 0)), 16757575, 16);
		}
	}
	/** Sets the life of each listed roaming monster (by id) and redraws its badge. The hub decides the lives. */
	setMonsterLives(lives) {
		if (!this.city) return;
		for (const m of this.city.monsters) {
			const life = lives[m.id];
			if (typeof life === "number" && Number.isFinite(life)) m.setLife(Math.max(1, Math.round(life)));
		}
	}
	/** Brings every defeated roaming monster back to its home spot (for a new visit). */
	respawnMonsters() {
		if (!this.city) return;
		for (const m of this.city.monsters) m.revive();
	}
	defeatMonster(monsterId, overkill) {
		const m = this.city.monsters.find((x) => x.id === monsterId);
		if (!m) return;
		const pos = m.root.position.clone().add(new Vector3(0, 1, 0));
		m.markDefeated();
		this.city.fairy.triggerCheer();
		this.spawnMagicBurst(pos, overkill ? 16765530 : 12941567, overkill ? 26 : 16);
	}
	triggerBossHitVisual() {
		this.city.boss.triggerHit();
		this.city.fairy.triggerCheer();
		this.spawnMagicBurst(this.city.boss.root.position.clone().add(new Vector3(0, 2.2, 0)), 12941567, 20);
	}
	defeatBoss() {
		const pos = this.city.boss.root.position.clone().add(new Vector3(0, 2.2, 0));
		this.city.boss.markDefeated();
		this.city.fairy.triggerCheer();
		this.spawnMagicBurst(pos, 16765530, 34);
		this.spawnMagicBurst(pos, 6488016, 24);
	}
	getCurrentInteractable() {
		return this.currentInteractable;
	}
	spawnMagicBurst(origin, colorHex, count = 14) {
		const mat = new MeshBasicMaterial({ color: colorHex });
		for (let i = 0; i < count; i++) {
			const mesh = new Mesh(this.particleGeo, mat);
			mesh.position.copy(origin);
			const ang = i / count * Math.PI * 2 + Math.random() * .4;
			const speed = 2 + Math.random() * 3.2;
			const vel = new Vector3(Math.cos(ang) * speed, 2.4 + Math.random() * 3, Math.sin(ang) * speed);
			this.scene.add(mesh);
			this.particles.push({
				mesh,
				vel,
				life: .75,
				maxLife: .75
			});
		}
	}
	syncPinchState() {
		const [a, b] = Array.from(this.canvasPointers.values());
		if (!a || !b) {
			this.lastPinchDist = null;
			this.lastPinchMid = null;
			return;
		}
		this.lastPinchDist = Math.hypot(b.x - a.x, b.y - a.y);
		this.lastPinchMid = {
			x: (a.x + b.x) * .5,
			y: (a.y + b.y) * .5
		};
	}
	setTouchMove(x, z) {
		this.touchMoveX = x;
		this.touchMoveZ = z;
	}
	setTouchSprint(active) {
		this.touchSprint = active;
	}
	setTouchJumpHeld(held) {
		this.touchJumpHeld = held;
	}
	triggerJump() {
		this.jumpBufferTimer = .14;
	}
	meow() {
		this.kitty.triggerMeow();
		this.sound.playMeow();
		if (this.activeBuildingIndex >= 0 && this.city) {
			const keeper = this.city.buildings[this.activeBuildingIndex].shopkeeper;
			const line = keeper.triggerGreeting();
			keeper.markGreeted();
			this.sound.playKeeperChime();
			this.hud.onKeeperSpeech?.(line.speaker, line.text);
		}
	}
	toggleMute() {
		return this.sound.toggleMute();
	}
	setMuted(muted) {
		this.sound.setMuted(muted);
	}
	isMuted() {
		return this.sound.isMuted();
	}
	playSpellSuccess() {
		this.sound.playKeeperChime();
	}
	playUiTick() {
		this.sound.playJump();
	}
	resetPosition() {
		this.kitty.root.position.copy(this.city.spawnPoint);
		this.velocity.set(0, 0, 0);
		this.isGrounded = true;
		this.facingYaw = Math.PI;
		this.kitty.root.rotation.y = this.facingYaw;
		this.camYaw = 0;
		this.camTarget.copy(this.city.spawnPoint);
		this.updateDistrict();
	}
	updateDistrict() {
		const pos = this.kitty.root.position;
		const district = this.city.getDistrictName(pos.x, pos.z);
		if (district !== this.currentDistrict) {
			this.currentDistrict = district;
			this.hud.onDistrictChanged(district);
		}
	}
	loop = (now) => {
		if (this.disposed) return;
		this.rafId = requestAnimationFrame(this.loop);
		const dt = Math.min((now - this.lastTime) / 1e3, .05);
		this.lastTime = now;
		this.elapsedTime += dt;
		this.updateKitty(dt);
		this.updateBuildings(dt);
		this.updateCreatures(dt);
		this.updateInteractables();
		this.updateParticles(dt);
		this.updateLanterns();
		this.updateWisps(dt);
		this.updateClouds(dt);
		this.updateCamera(dt);
		this.renderer.render(this.scene, this.camera);
	};
	updateKitty(dt) {
		let kbX = 0;
		let kbZ = 0;
		if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) kbZ -= 1;
		if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) kbZ += 1;
		if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) kbX -= 1;
		if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) kbX += 1;
		if (kbX !== 0 || kbZ !== 0) {
			const kbLen = Math.hypot(kbX, kbZ);
			kbX /= kbLen;
			kbZ /= kbLen;
		}
		let inputX = kbX + this.touchMoveX;
		let inputZ = kbZ + this.touchMoveZ;
		let inputMag = Math.hypot(inputX, inputZ);
		if (inputMag > 1) {
			inputX /= inputMag;
			inputZ /= inputMag;
			inputMag = 1;
		}
		const maxSpeed = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") || this.touchSprint ? 11.2 : 6.8;
		const moveDir = new Vector3();
		if (inputMag > .001) {
			const forward = new Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
			const right = new Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
			moveDir.addScaledVector(forward, -inputZ).addScaledVector(right, inputX).normalize();
			let diff = Math.atan2(moveDir.x, moveDir.z) - this.facingYaw;
			while (diff > Math.PI) diff -= Math.PI * 2;
			while (diff < -Math.PI) diff += Math.PI * 2;
			this.facingYaw += diff * Math.min(1, dt * 13);
		}
		const targetVx = moveDir.x * maxSpeed * inputMag;
		const targetVz = moveDir.z * maxSpeed * inputMag;
		const accel = this.isGrounded ? 15 : 6;
		this.velocity.x = MathUtils.lerp(this.velocity.x, targetVx, Math.min(1, dt * accel));
		this.velocity.z = MathUtils.lerp(this.velocity.z, targetVz, Math.min(1, dt * accel));
		if (this.jumpBufferTimer > 0) this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
		if ((this.jumpBufferTimer > 0 || this.keys.has("Space") || this.touchJumpHeld) && this.isGrounded) {
			this.velocity.y = 8.4;
			this.isGrounded = false;
			this.jumpBufferTimer = 0;
			this.sound.playJump();
		}
		this.velocity.y -= 23 * dt;
		const pos = this.kitty.root.position;
		const prevY = pos.y;
		pos.x += this.velocity.x * dt;
		pos.z += this.velocity.z * dt;
		pos.y += this.velocity.y * dt;
		const limit = this.city.worldHalfSize;
		pos.x = MathUtils.clamp(pos.x, -limit, limit);
		pos.z = MathUtils.clamp(pos.z, -limit, limit);
		let supportY = GROUND_Y;
		for (const box of this.city.colliders) {
			const closestX = MathUtils.clamp(pos.x, box.minX, box.maxX);
			const closestZ = MathUtils.clamp(pos.z, box.minZ, box.maxZ);
			const dx = pos.x - closestX;
			const dz = pos.z - closestZ;
			const distSq = dx * dx + dz * dz;
			if (distSq < this.kittyRadius * this.kittyRadius) {
				if (box.topY < Infinity && (prevY >= box.topY - .25 || this.velocity.y <= 0 && pos.y >= box.topY - .22)) {
					supportY = Math.max(supportY, box.topY);
					continue;
				}
				const dist = Math.sqrt(distSq);
				if (dist > 1e-4) {
					const push = this.kittyRadius - dist;
					pos.x += dx / dist * push;
					pos.z += dz / dist * push;
				} else pos.z = box.maxZ + this.kittyRadius;
			}
		}
		if (pos.y <= supportY) {
			pos.y = supportY;
			if (this.velocity.y < 0) this.velocity.y = 0;
			this.isGrounded = true;
		} else this.isGrounded = false;
		this.kitty.root.rotation.y = this.facingYaw;
		const horizontalSpeed = Math.hypot(this.velocity.x, this.velocity.z);
		this.kitty.update(dt, horizontalSpeed, this.isGrounded, this.elapsedTime);
		this.kittyGlow.position.set(pos.x, pos.y + 1.85, pos.z);
		if (Math.abs(pos.x - this.shadowAnchor.x) > 12 || Math.abs(pos.z - this.shadowAnchor.y) > 12) {
			this.shadowAnchor.set(Math.round(pos.x), Math.round(pos.z));
			this.moonLight.position.set(this.shadowAnchor.x - 22, 36, this.shadowAnchor.y - 30);
			this.moonLight.target.position.set(this.shadowAnchor.x, 0, this.shadowAnchor.y);
			this.moonLight.target.updateMatrixWorld();
		}
		this.updateDistrict();
	}
	updateBuildings(dt) {
		const pos = this.kitty.root.position;
		const t = this.elapsedTime;
		let insideIndex = -1;
		const camDirX = Math.sin(this.camYaw);
		const camDirZ = Math.cos(this.camYaw);
		for (let i = 0; i < this.city.buildings.length; i++) {
			const b = this.city.buildings[i];
			const pad = i === this.activeBuildingIndex ? .35 : -.05;
			const inside = pos.x >= b.bounds.minX - pad && pos.x <= b.bounds.maxX + pad && pos.z >= b.bounds.minZ - pad && pos.z <= b.bounds.maxZ + pad;
			if (inside) insideIndex = i;
			else b.shopkeeper.resetVisitGreeting();
			const targetLift = inside ? 1 : 0;
			b.roofLift = MathUtils.lerp(b.roofLift, targetLift, Math.min(1, dt * 10));
			b.roofGroup.position.y = b.roofBaseY + b.roofLift * 2.6;
			b.roofGroup.visible = b.roofLift < .72;
			if (inside) for (const w of b.walls) {
				const dot = w.outwardNormal.x * camDirX + w.outwardNormal.z * camDirZ;
				if (!w.hidden && dot > .6) w.hidden = true;
				else if (w.hidden && dot < .45) w.hidden = false;
				w.group.visible = !w.hidden;
			}
			else for (const w of b.walls) {
				w.hidden = false;
				w.group.visible = true;
			}
			const dx = pos.x - b.center.x;
			const dz = pos.z - b.center.z;
			const distSq = dx * dx + dz * dz;
			const lightNearby = distSq < 784;
			b.interiorLight.visible = lightNearby;
			if (lightNearby) {
				const boost = inside ? 1.25 : .85;
				b.interiorLight.intensity = b.baseLightIntensity * boost;
			}
			if (distSq < 900) {
				b.shopkeeper.update(dt, t, pos, inside);
				b.dummy.update(dt);
				if (inside && !b.shopkeeper.hasGreetedThisVisit()) {
					b.shopkeeper.markGreeted();
					const line = b.shopkeeper.triggerGreeting();
					this.sound.playKeeperChime();
					this.hud.onKeeperSpeech?.(line.speaker, line.text);
				}
				for (const prop of b.animatedProps) if (prop.kind === "candle") {
					const f = Math.sin(t * 8.5 + prop.phase) * .16;
					prop.mesh.scale.set(1 + f * .6, 1 + f, 1 + f * .6);
					prop.mesh.position.y = prop.baseY + f * .04;
				} else if (prop.kind === "ember") {
					const f = Math.sin(t * 7.2 + prop.phase) * .14;
					prop.mesh.scale.set(1 + f * .4, 1 + f * .9, 1 + f * .4);
				} else if (prop.kind === "bubble") {
					const cycle = ((t * .65 + prop.phase) % 1 + 1) % 1;
					prop.mesh.position.y = prop.baseY + cycle * .68;
					const s = Math.sin(cycle * Math.PI);
					prop.mesh.scale.setScalar(Math.max(.01, s * 1.15));
				} else if (prop.kind === "crystal") {
					prop.mesh.position.y = prop.baseY + Math.sin(t * 2.2 + prop.phase) * .12;
					prop.mesh.rotation.y += dt * 1.1;
					prop.mesh.rotation.x = Math.sin(t * 1.3 + prop.phase) * .25;
				}
			}
		}
		this.activeBuildingIndex = insideIndex;
		this.isInsideBuilding = insideIndex >= 0;
	}
	updateCreatures(dt) {
		const pos = this.kitty.root.position;
		const t = this.elapsedTime;
		this.city.fairy.update(dt, t, pos, this.facingYaw);
		this.city.owl.update(dt, t, pos);
		this.city.woodsDummy.update(dt);
		for (const npc of this.city.outdoorNpcs) npc.update(dt, t, pos);
		for (const m of this.city.monsters) m.update(dt, t, pos);
		for (const mb of this.city.miniBosses) mb.update(dt, t, pos);
		this.city.boss.update(dt, t, pos);
		for (const cl of this.city.codeLocks) cl.update(dt, t);
		this.city.chapter2Boss.update(dt, t, pos);
		if (this.compassTarget && this.activeBuildingIndex < 0) {
			const dx = this.compassTarget.x - pos.x;
			const dz = this.compassTarget.z - pos.z;
			const dist = Math.hypot(dx, dz);
			this.compassArrow.visible = dist > 5;
			if (this.compassArrow.visible) {
				this.compassArrow.position.set(pos.x, pos.y + Math.sin(t * 4) * .08, pos.z);
				this.compassArrow.rotation.y = Math.atan2(dx, dz);
			}
		} else this.compassArrow.visible = false;
	}
	updateInteractables() {
		const pos = this.kitty.root.position;
		let best = null;
		let bestDist = 4.5;
		if (!this.city.fairy.isFollowing() && !this.city.fairy.isCaptured()) {
			const d = pos.distanceTo(this.city.fairy.root.position);
			if (d < bestDist) {
				bestDist = d;
				best = {
					id: "fairy-prologue",
					kind: "fairy",
					icon: "🧚",
					label: {
						de: "Mit Lumia sprechen",
						en: "Talk to Lumia"
					}
				};
			}
		}
		const dOwl = pos.distanceTo(this.city.owl.root.position);
		if (dOwl < bestDist) {
			bestDist = dOwl;
			best = {
				id: "owl-ollie",
				kind: "owl",
				icon: "🦉",
				label: {
					de: "Bei Ollie Zauber lernen",
					en: "Learn Spell from Ollie"
				},
				teacherName: {
					de: "Ollie die Laterneneule",
					en: "Ollie the Lantern Owl"
				},
				teacherShop: {
					de: "Schattenwald-Lichtung",
					en: "Shadow Woods Clearing"
				}
			};
		}
		const dWoodsDummy = pos.distanceTo(this.city.woodsDummy.root.position);
		if (dWoodsDummy < 3 && dWoodsDummy < bestDist) {
			bestDist = dWoodsDummy;
			best = {
				id: "woods-dummy",
				kind: "dummy",
				icon: "🎯",
				label: {
					de: "An der Übungspuppe üben",
					en: "Practice on Training Dummy"
				},
				teacherName: {
					de: "Ollie die Laterneneule",
					en: "Ollie the Lantern Owl"
				},
				teacherShop: {
					de: "Schattenwald-Lichtung",
					en: "Shadow Woods Clearing"
				}
			};
		}
		if (this.activeBuildingIndex >= 0) {
			const b = this.city.buildings[this.activeBuildingIndex];
			const dummyPos = new Vector3();
			b.dummy.root.getWorldPosition(dummyPos);
			const dDummy = pos.distanceTo(dummyPos);
			if (dDummy < 2.6) {
				best = {
					id: `dummy-${b.name}`,
					kind: "dummy",
					icon: "🎯",
					label: {
						de: "An der Übungspuppe üben",
						en: "Practice on Training Dummy"
					},
					teacherName: {
						de: b.shopkeeper.displayName,
						en: b.shopkeeper.displayName
					},
					teacherShop: {
						de: b.name,
						en: b.name
					}
				};
				bestDist = dDummy;
			} else {
				const lower = b.name.toLowerCase();
				const preferredBranch = lower.includes("alchem") ? "fractions" : lower.includes("smith") || lower.includes("forge") ? "geometry" : lower.includes("apothe") || lower.includes("herb") ? "measures" : lower.includes("occult") || lower.includes("curio") || lower.includes("arcane") ? "logic" : "arithmetic";
				best = {
					id: `keeper-${b.name}`,
					kind: "shopkeeper",
					icon: "✨",
					label: {
						de: `Mit ${b.shopkeeper.displayName} lernen / üben`,
						en: `Learn / Practice with ${b.shopkeeper.displayName}`
					},
					teacherName: {
						de: `${b.shopkeeper.displayName} (${b.shopkeeper.title})`,
						en: `${b.shopkeeper.displayName} (${b.shopkeeper.title})`
					},
					teacherShop: {
						de: b.name,
						en: b.name
					},
					preferredBranch
				};
				bestDist = 1;
			}
		}
		for (const npc of this.city.outdoorNpcs) {
			const d = pos.distanceTo(npc.root.position);
			if (d < 4.2 && d < bestDist) {
				bestDist = d;
				const icon = npc.spec.action === "hat-shop" ? "🎩" : npc.spec.action === "teach" ? "✨" : npc.spec.action === "study-hub" ? "🐾" : "💬";
				best = {
					id: npc.spec.id,
					kind: "npc",
					icon,
					label: npc.spec.action === "hat-shop" ? {
						de: "Pips Mode-Boutique öffnen",
						en: "Open Pip's Style Boutique"
					} : {
						de: `Mit ${npc.spec.name.de} sprechen`,
						en: `Talk to ${npc.spec.name.en}`
					},
					teacherName: npc.spec.name,
					teacherShop: npc.spec.name,
					preferredBranch: npc.spec.preferredBranch,
					npcAction: npc.spec.action,
					npcDialogue: npc.spec.dialogue
				};
			}
		}
		for (const m of this.city.monsters) {
			if (m.defeated) continue;
			const d = pos.distanceTo(m.root.position);
			if (d < bestDist) {
				bestDist = d;
				const weakId = getMonsterAffinity(m.archetype).weakSchools[0];
				const weakIcon = SCHOOLS.find((t) => t.id === weakId)?.icon ?? "✨";
				best = {
					id: m.id,
					kind: "monster",
					icon: "⚔️",
					label: {
						de: `${m.name.de} bekämpfen (❤️ ${m.life} · 💥${weakIcon})`,
						en: `Battle ${m.name.en} (❤️ ${m.life} · 💥${weakIcon})`
					},
					monsterId: m.id,
					monsterArchetype: m.archetype,
					monsterName: m.name,
					monsterLife: m.life
				};
			}
		}
		for (const mb of this.city.miniBosses) {
			if (mb.defeated) continue;
			const d = pos.distanceTo(mb.root.position);
			if (d < 5 && d < bestDist + .8) {
				bestDist = d;
				best = {
					id: `miniboss-${mb.spec.id}`,
					kind: "miniboss",
					icon: "💎",
					label: {
						de: `${mb.spec.name.de} (Mond-Scherben!)`,
						en: `Battle ${mb.spec.name.en} (Moon-Shard!)`
					},
					shardId: mb.spec.id,
					monsterName: mb.spec.name
				};
			}
		}
		if (!this.city.boss.defeated) {
			const dBoss = pos.distanceTo(this.city.boss.root.position);
			if (dBoss < 5.2 && dBoss < bestDist + 1.2) best = {
				id: "boss-bramble",
				kind: "boss",
				icon: "🌿",
				label: {
					de: "Endboss Dornenschatten herausfordern!",
					en: "Challenge Endboss Bramble Shade!"
				}
			};
		}
		for (const cl of this.city.codeLocks) {
			if (!cl.root.visible || cl.unlocked) continue;
			const d = pos.distanceTo(cl.root.position);
			if (d < 4.8 && d < bestDist + .8) {
				bestDist = d;
				best = {
					id: `codelock-${cl.spec.id}`,
					kind: "codelock",
					icon: "🔐",
					label: {
						de: `${cl.spec.name.de} knacken!`,
						en: `Crack ${cl.spec.name.en}!`
					},
					lockId: cl.spec.id,
					monsterName: cl.spec.name
				};
			}
		}
		if (this.city.chapter2Boss.root.visible && !this.city.chapter2Boss.defeated) {
			const dBoss2 = pos.distanceTo(this.city.chapter2Boss.root.position);
			if (dBoss2 < 6 && dBoss2 < bestDist + 1.5) best = {
				id: "boss-umbra",
				kind: "boss2",
				icon: "🧙",
				label: {
					de: "Schattenmagier Umbra besiegen & Lumia retten!",
					en: "Battle Lord Umbra & Rescue Lumia!"
				}
			};
		}
		const nextId = best ? `${best.id}:${best.monsterLife ?? ""}` : "";
		if (nextId !== this.currentInteractableId) {
			this.currentInteractableId = nextId;
			this.currentInteractable = best;
			this.hud.onInteractableChanged?.(best);
		}
	}
	updateParticles(dt) {
		for (let i = this.particles.length - 1; i >= 0; i--) {
			const p = this.particles[i];
			p.life -= dt;
			if (p.life <= 0) {
				this.scene.remove(p.mesh);
				this.particles.splice(i, 1);
				continue;
			}
			p.vel.y -= 8.5 * dt;
			p.mesh.position.addScaledVector(p.vel, dt);
			p.mesh.rotation.x += dt * 7;
			p.mesh.rotation.y += dt * 5;
			p.mesh.scale.setScalar(Math.max(.01, p.life / p.maxLife));
		}
	}
	updateLanterns() {
		const t = this.elapsedTime;
		for (const lantern of this.city.lanterns) {
			const flicker = Math.sin(t * 7.3 + lantern.phase) * .1 + Math.sin(t * 13.7 + lantern.phase * 2.1) * .06;
			const scale = 1 + flicker * .45;
			lantern.flame.scale.set(scale, 1 + flicker * .7, scale);
			if (lantern.light) lantern.light.intensity = lantern.baseIntensity * (1 + flicker);
		}
	}
	updateWisps(dt) {
		const t = this.elapsedTime;
		for (const wisp of this.city.wisps) {
			const a = t * wisp.speed + wisp.phase;
			wisp.mesh.position.set(wisp.origin.x + Math.cos(a) * wisp.radius, wisp.origin.y + Math.sin(a * 1.4) * .45, wisp.origin.z + Math.sin(a * .85) * wisp.radius);
			wisp.mesh.rotation.y += dt * 2.2;
			const pulse = .8 + Math.sin(t * 3.8 + wisp.phase) * .3;
			wisp.mesh.scale.setScalar(pulse);
		}
	}
	updateClouds(dt) {
		for (const cloud of this.city.clouds) {
			cloud.mesh.position.x += cloud.speed * dt;
			if (cloud.mesh.position.x > 64) cloud.mesh.position.x = -64;
			cloud.mesh.position.y = cloud.baseY + Math.sin(this.elapsedTime * .45 + cloud.mesh.position.z) * .35;
		}
	}
	updateCamera(dt) {
		const desiredTarget = new Vector3(this.kitty.root.position.x, this.kitty.root.position.y + 1, this.kitty.root.position.z);
		this.camTarget.lerp(desiredTarget, Math.min(1, dt * 8));
		const desiredDistance = this.isInsideBuilding ? Math.min(this.camDistance, 9.2) : this.camDistance;
		const desiredPitch = this.isInsideBuilding ? Math.max(this.camPitch, .7) : this.camPitch;
		this.effectiveCamPitch = MathUtils.lerp(this.effectiveCamPitch, desiredPitch, Math.min(1, dt * 6));
		const cosPitch = Math.cos(this.effectiveCamPitch);
		const sinPitch = Math.sin(this.effectiveCamPitch);
		const dirX = Math.sin(this.camYaw) * cosPitch;
		const dirY = sinPitch;
		const dirZ = Math.cos(this.camYaw) * cosPitch;
		const safeDistance = this.city ? computeOccludedCameraDistance(this.camTarget, {
			x: dirX,
			y: dirY,
			z: dirZ
		}, desiredDistance, this.city.cameraBlockers, this.activeBuildingIndex) : desiredDistance;
		const distRate = safeDistance < this.effectiveCamDistance ? 26 : 5.5;
		this.effectiveCamDistance = MathUtils.lerp(this.effectiveCamDistance, safeDistance, Math.min(1, dt * distRate));
		const camPos = new Vector3(this.camTarget.x + dirX * this.effectiveCamDistance, Math.max(GROUND_Y + .65, this.camTarget.y + dirY * this.effectiveCamDistance), this.camTarget.z + dirZ * this.effectiveCamDistance);
		this.camera.position.copy(camPos);
		this.camera.lookAt(this.camTarget);
		if (this.city) {
			const blockers = this.city.cameraBlockers;
			const occludingNow = findOccludingBlockerIndices(this.camTarget, camPos, blockers, this.activeBuildingIndex);
			for (const idx of occludingNow) this.occluderHoldTimers.set(idx, .24);
			const activeHidden = /* @__PURE__ */ new Set();
			for (const [idx, remaining] of this.occluderHoldTimers.entries()) {
				const b = blockers[idx];
				if (!b || b.buildingIndex !== void 0 && b.buildingIndex === this.activeBuildingIndex) {
					this.occluderHoldTimers.delete(idx);
					continue;
				}
				const next = remaining - dt;
				if (next <= 0) {
					this.occluderHoldTimers.delete(idx);
					if (b.occluderObjects) for (const obj of b.occluderObjects) obj.visible = true;
				} else {
					this.occluderHoldTimers.set(idx, next);
					activeHidden.add(idx);
				}
			}
			for (const idx of activeHidden) {
				const b = blockers[idx];
				if (b?.occluderObjects) for (const obj of b.occluderObjects) obj.visible = false;
			}
		}
	}
	dispose() {
		this.disposed = true;
		this.abort.abort();
		cancelAnimationFrame(this.rafId);
		this.scene.traverse((obj) => {
			if (obj instanceof Mesh || obj instanceof Sprite) {
				if (obj instanceof Mesh) obj.geometry.dispose();
				const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
				for (const m of mats) {
					m.map?.dispose();
					m.dispose();
				}
			}
		});
		this.renderer.dispose();
		this.renderer.forceContextLoss();
	}
};
//#endregion
//#region src/games/citty/world/touch.ts
var TouchControls = class {
	els;
	callbacks;
	activeStickPointerId = null;
	activeJumpPointerId = null;
	stickOriginX = 0;
	stickOriginY = 0;
	stickMaxDist = 48;
	sprintActive = false;
	touchEnabled = false;
	deadzone = .12;
	cleanups = [];
	constructor(els, callbacks) {
		this.els = els;
		this.callbacks = callbacks;
		this.detectInitialTouchMode();
		this.bindEvents();
	}
	detectInitialTouchMode() {
		const coarse = window.matchMedia("(pointer: coarse)").matches;
		const narrowTouch = navigator.maxTouchPoints > 0 && Math.min(window.innerWidth, window.innerHeight) <= 1024;
		if (coarse || narrowTouch) this.enableTouchMode();
	}
	enableTouchMode() {
		if (this.touchEnabled) return;
		this.touchEnabled = true;
		this.els.appRoot.classList.add("ct-touch-mode");
	}
	isTouchMode() {
		return this.touchEnabled;
	}
	reset() {
		this.releaseStick();
		this.releaseJump();
	}
	addListener(target, type, handler, options) {
		target.addEventListener(type, handler, options);
		this.cleanups.push(() => target.removeEventListener(type, handler, options));
	}
	bindEvents() {
		this.addListener(window, "pointerdown", (ev) => {
			if (ev.pointerType === "touch") this.enableTouchMode();
		}, { passive: true });
		const { joystickZone, joystickBase, btnJump, btnSprint, btnMeow } = this.els;
		this.addListener(joystickZone, "pointerdown", (ev) => {
			const e = ev;
			if (this.activeStickPointerId !== null) return;
			e.preventDefault();
			e.stopPropagation();
			this.activeStickPointerId = e.pointerId;
			try {
				joystickZone.setPointerCapture(e.pointerId);
			} catch {}
			joystickBase.style.transform = "translate3d(0px, 0px, 0px)";
			const baseRect = joystickBase.getBoundingClientRect();
			const zoneRect = joystickZone.getBoundingClientRect();
			const restCenterX = baseRect.left + baseRect.width / 2;
			const restCenterY = baseRect.top + baseRect.height / 2;
			const halfBase = baseRect.width / 2;
			this.stickMaxDist = Math.max(32, baseRect.width * .42);
			const minX = zoneRect.left + halfBase;
			const maxX = zoneRect.right - halfBase;
			const minY = zoneRect.top + halfBase;
			const maxY = zoneRect.bottom - halfBase;
			this.stickOriginX = minX <= maxX ? Math.max(minX, Math.min(maxX, e.clientX)) : restCenterX;
			this.stickOriginY = minY <= maxY ? Math.max(minY, Math.min(maxY, e.clientY)) : restCenterY;
			const offsetX = this.stickOriginX - restCenterX;
			const offsetY = this.stickOriginY - restCenterY;
			joystickBase.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0px)`;
			joystickBase.classList.add("ct-active");
			this.updateStickFromPointer(e.clientX, e.clientY);
		});
		this.addListener(joystickZone, "pointermove", (ev) => {
			const e = ev;
			if (e.pointerId !== this.activeStickPointerId) return;
			e.preventDefault();
			e.stopPropagation();
			this.updateStickFromPointer(e.clientX, e.clientY);
		});
		const onStickEnd = (ev) => {
			const e = ev;
			if (e.pointerId !== this.activeStickPointerId) return;
			e.preventDefault();
			this.releaseStick();
		};
		this.addListener(joystickZone, "pointerup", onStickEnd);
		this.addListener(joystickZone, "pointercancel", onStickEnd);
		this.addListener(joystickZone, "lostpointercapture", onStickEnd);
		this.addListener(btnJump, "pointerdown", (ev) => {
			const e = ev;
			e.preventDefault();
			e.stopPropagation();
			this.activeJumpPointerId = e.pointerId;
			try {
				btnJump.setPointerCapture(e.pointerId);
			} catch {}
			btnJump.classList.add("ct-pressed");
			this.callbacks.onJump();
			this.callbacks.onJumpHeldChanged(true);
		});
		const onJumpEnd = (ev) => {
			const e = ev;
			if (this.activeJumpPointerId !== null && e.pointerId !== this.activeJumpPointerId) return;
			this.releaseJump();
		};
		this.addListener(btnJump, "pointerup", onJumpEnd);
		this.addListener(btnJump, "pointercancel", onJumpEnd);
		this.addListener(btnJump, "lostpointercapture", onJumpEnd);
		this.addListener(btnSprint, "pointerdown", (ev) => {
			const e = ev;
			e.preventDefault();
			e.stopPropagation();
			this.sprintActive = !this.sprintActive;
			btnSprint.classList.toggle("ct-active", this.sprintActive);
			btnSprint.setAttribute("aria-pressed", String(this.sprintActive));
			this.callbacks.onSprintChanged(this.sprintActive);
		});
		this.addListener(btnMeow, "pointerdown", (ev) => {
			const e = ev;
			e.preventDefault();
			e.stopPropagation();
			btnMeow.classList.add("ct-pressed");
			this.callbacks.onMeow();
		});
		const onMeowEnd = () => {
			btnMeow.classList.remove("ct-pressed");
		};
		this.addListener(btnMeow, "pointerup", onMeowEnd);
		this.addListener(btnMeow, "pointercancel", onMeowEnd);
		this.addListener(btnMeow, "pointerleave", onMeowEnd);
		this.addListener(window, "blur", () => this.reset());
		this.addListener(document, "visibilitychange", () => {
			if (document.hidden) this.reset();
		});
	}
	updateStickFromPointer(clientX, clientY) {
		const dx = clientX - this.stickOriginX;
		const dy = clientY - this.stickOriginY;
		const dist = Math.hypot(dx, dy);
		const maxDist = this.stickMaxDist;
		const clampedDist = Math.min(dist, maxDist);
		const angle = dist > 1e-4 ? Math.atan2(dy, dx) : 0;
		const knobX = Math.cos(angle) * clampedDist;
		const knobY = Math.sin(angle) * clampedDist;
		this.els.joystickKnob.style.transform = `translate3d(${knobX}px, ${knobY}px, 0px)`;
		const rawMag = clampedDist / maxDist;
		if (rawMag <= this.deadzone) {
			this.callbacks.onMove(0, 0);
			return;
		}
		const scaledMag = (rawMag - this.deadzone) / (1 - this.deadzone);
		const outX = Math.cos(angle) * scaledMag;
		const outZ = Math.sin(angle) * scaledMag;
		this.callbacks.onMove(outX, outZ);
	}
	releaseStick() {
		this.activeStickPointerId = null;
		this.els.joystickBase.classList.remove("ct-active");
		this.els.joystickBase.style.transform = "translate3d(0px, 0px, 0px)";
		this.els.joystickKnob.style.transform = "translate3d(0px, 0px, 0px)";
		this.callbacks.onMove(0, 0);
	}
	releaseJump() {
		this.activeJumpPointerId = null;
		this.els.btnJump.classList.remove("ct-pressed");
		this.callbacks.onJumpHeldChanged(false);
	}
	dispose() {
		this.reset();
		for (const cleanup of this.cleanups) cleanup();
		this.cleanups.length = 0;
	}
};
//#endregion
//#region src/games/citty/world/monsterSpecs.ts
function districtOf(id) {
	if (id.startsWith("m-north") || id.startsWith("m-hamlet")) return "North Hamlet";
	if (id.startsWith("m-citadel")) return "Citadel Square";
	if (id.startsWith("m-dock")) return "Whispering Docks";
	if (id.startsWith("m-west")) return "West Old Town";
	if (id.startsWith("m-grave")) return "Old Graveyard";
	return "";
}
/** The 14 roaming monsters (ids and base lives exactly as in the original), for the hub to decide their lives. */
var MONSTER_SPECS = MONSTER_SPEC_DATA.map((s) => ({
	id: s.id,
	archetype: s.archetype,
	name: s.name.en,
	baseLife: s.baseLife,
	district: districtOf(s.id)
}));
//#endregion
//#region src/games/citty/world/index.ts
function el(tag, className, parent) {
	const e = document.createElement(tag);
	e.className = className;
	parent?.appendChild(e);
	return e;
}
function touchButton(parent, cls, label, aria) {
	const b = el("button", `ct-touch-btn ${cls}`, parent);
	b.type = "button";
	b.textContent = label;
	b.setAttribute("aria-label", aria);
	return b;
}
/**
* Mounts the world. `game.init()` is started here and not awaited: the handle is usable at once, the city appears when its
* models have loaded, and `ready` resolves then. `onProgress` reports model loading (loaded, total).
*/
function startCitty(container, hud, onProgress) {
	const root = el("div", "ct-root", container);
	const game = new CittyGame$1(el("canvas", "ct-canvas", root), hud);
	const touchRoot = el("div", "ct-touch-controls", root);
	touchRoot.setAttribute("aria-label", "Touch controls");
	const joystickZone = el("div", "ct-joystick-zone", touchRoot);
	joystickZone.setAttribute("aria-label", "Move joystick");
	const joystickBase = el("div", "ct-joystick-base", joystickZone);
	const joystickKnob = el("div", "ct-joystick-knob", joystickBase);
	const actions = el("div", "ct-touch-actions", touchRoot);
	const secondary = el("div", "ct-touch-actions-secondary", actions);
	const btnSprint = touchButton(secondary, "ct-touch-btn-sprint", "Sprint", "Toggle Sprint");
	btnSprint.setAttribute("aria-pressed", "false");
	const btnMeow = touchButton(secondary, "ct-touch-btn-meow", "Meow", "Meow");
	const touch = new TouchControls({
		appRoot: root,
		joystickZone,
		joystickBase,
		joystickKnob,
		btnJump: touchButton(actions, "ct-touch-btn-jump", "Pounce", "Pounce"),
		btnSprint,
		btnMeow
	}, {
		onMove: (x, z) => game.setTouchMove(x, z),
		onJump: () => game.triggerJump(),
		onJumpHeldChanged: (held) => game.setTouchJumpHeld(held),
		onSprintChanged: (sprinting) => {
			btnSprint.setAttribute("aria-pressed", String(sprinting));
			game.setTouchSprint(sprinting);
		},
		onMeow: () => game.meow()
	});
	const resize = () => game.resize();
	const observer = new ResizeObserver(resize);
	observer.observe(container);
	window.addEventListener("resize", resize);
	let destroyed = false;
	return {
		game,
		touch,
		resize,
		ready: game.init(onProgress).catch((err) => {
			if (!destroyed) console.error("Citty failed to load", err);
		}),
		destroy() {
			if (destroyed) return;
			destroyed = true;
			observer.disconnect();
			window.removeEventListener("resize", resize);
			touch.dispose();
			game.dispose();
			root.remove();
		}
	};
}
//#endregion
//#region src/games/citty/words.ts
/**
* Every fixed line Citty shows and Bella can say (docs/CITTY-PLAN.md): the story cards (from the original Citty by Manuel
* Klimek, English only, a little shorter for kids), the adventure lines and How to play (numbers from shared/citty). The
* screens use these words and voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions
* and changing numbers are never read aloud here (the question pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/citty/";
var PROLOGUE = [
	{
		who: "lumia",
		speaker: "Lumia (Woodland Fairy)",
		say: "Oh! A little lost kitten out here in the dark Shadow Woods! Don’t be scared. I’m Lumia."
	},
	{
		who: "lumia",
		speaker: "Lumia (Woodland Fairy)",
		say: "I have my big Fairy Mathmagic Test soon and I need a clever study partner! I’ll turn your bell into a Magic Collar. Let’s learn together!"
	},
	{
		who: "lumia",
		speaker: "Lumia (Woodland Fairy)",
		say: "Maths makes your spells stronger! Answer right to charge them up. Ollie the Lantern Owl is over there by a Training Dummy. Let’s go!"
	}
];
var OLLIE_SHARDS = [
	{
		who: "ollie",
		speaker: "Ollie the Lantern Owl",
		say: "Hoo-hoo! Your first spell shines bright! Midnight Citty needs you."
	},
	{
		who: "ollie",
		speaker: "Ollie the Lantern Owl",
		say: "Bramble Shade smashed our Moon-Lantern and hid three Moon-Shards with guardians in North Hamlet, Whispering Docks and West Old Town."
	},
	{
		who: "ollie",
		speaker: "Ollie the Lantern Owl",
		say: "Learn more spells from the shopkeepers, then follow the golden compass to the guardians!"
	}
];
var CH1_DONE = [
	{
		who: "lumia",
		speaker: "Lumia",
		say: "Hooray! All three Moon-Shards shine again and Bramble Shade is beaten! Your Magic Collar glows at level 2."
	},
	{
		who: "umbra",
		speaker: "Lord Umbra (Shadow Warlock)",
		say: "Muahaha! Let’s see how brave you are without your fairy friend! Into the Shadow Cage with you, Lumia!"
	},
	{
		who: "lumia",
		speaker: "Lumia (in the Shadow Cage!)",
		say: "Help, kitten! Talk to Ollie. He’ll know what to do!"
	}
];
var CH2_INTRO = [{
	who: "ollie",
	speaker: "Ollie the Lantern Owl",
	say: "Hoo! Lord Umbra has locked Lumia in a Shadow Cage with three rune code-locks."
}, {
	who: "ollie",
	speaker: "Ollie the Lantern Owl",
	say: "Crack all three code-locks and beat three shadow monsters. Then Umbra’s shield will drop!"
}];
var CH2_DONE = [{
	who: "lumia",
	speaker: "Lumia",
	say: "Thank you, hero kitten! You cracked the codes, beat Lord Umbra and set me free! Your Magic Collar shines at level 3!"
}, {
	who: "lumia",
	speaker: "Lumia",
	say: "Midnight Citty is safe. Monsters still sneak back at night, so keep your spells sharp, and visit Pip for new looks!"
}];
var LUMIA_THANKS = "I get it now! Thank you, study buddy! Now go and face Bramble Shade in the Old Graveyard!";
var SAY_VISIT_DONE = "Adventure finished! Well done.";
/** The adventure line on the top bar. */
var visitLine = (answered) => `Adventure: ${answered} of 8 spells`;
var visitDone = (points) => `Adventure finished! +${points} points`;
var HOW_TO_PLAY = [
	"Walk with W A S D or the arrow keys, or the joystick on a tablet. Space to pounce, Shift to sprint, M to meow.",
	"Walk up to someone or something and press E, or tap the big button, to talk, learn or fight.",
	"Learning a spell, turning a lock tumbler and helping Lumia each ask one maths question. A wrong answer shows the right one.",
	"A Normal spell is free. Charged asks one question, hits three times as hard and wins 2 extra sparks. Overcharged asks two, hits five times as hard and wins 5 extra sparks. A wrong answer casts it at Normal power.",
	"A monster’s heart number is its Life. Your Spell Power must reach it. Some monsters are weak to a spell and take double. Some are not hurt at all.",
	"Bosses need a few spells before the turns run out. Their shield blocks the last spell you used, so switch spells!",
	"Beat monsters and crack locks for Starlight Sparks. Spend them on hats and looks at Pip’s Boutique.",
	`An adventure is 8 maths questions. Finish one for 2 points, plus 1 for each right answer.`
];
//#endregion
//#region src/games/citty/CittyGame.tsx
/**
* Citty (docs/CITTY-PLAN.md): the whole game screen. The 3D town (./world, ported from Manuel Klimek's MIT Citty) runs in a
* full-window layer; this screen is the original's story layer, rebuilt for the hub: Lumia's story cards, learning spells,
* monster and boss fights, code-locks, Lumia's study session and Pip's Boutique. Every spell is a question from the pupil's
* own maths focus, made and marked by the `citty` server (way A); shared/citty/rules.ts decides only the story.
*/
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
/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
function factText(parts, answer) {
	if (!Number.isFinite(answer)) return "";
	return parts.some((p) => p.includes("?")) ? parts.map((p) => p.replace("?", String(answer))).join(" ") : `${parts.join(" ")} = ${answer}`;
}
var TEACHER_BY_NAME = {
	Barnaby: "tavern",
	Grimelda: "apothecary",
	Morgana: "witch",
	"Mr. Rattles": "curiosity",
	"Capt. Barnacle": "fishmonger",
	"Hollow Jack": "caretaker"
};
var PORTRAIT_OF_TEACHER = {
	owl: "ollie",
	tavern: "barnaby",
	apothecary: "grimelda",
	witch: "morgana",
	curiosity: "rattles",
	fishmonger: "barnacle",
	caretaker: "hollowjack"
};
var EMOJI = {
	lumia: "🧚",
	ollie: "🦉",
	umbra: "🧙",
	barnaby: "👻",
	grimelda: "🧪",
	morgana: "🔮",
	rattles: "💀",
	barnacle: "🐟",
	hollowjack: "🎃",
	pip: "🦊",
	kitty: "🐈",
	slime: "🟣",
	bat: "🦇",
	lantern: "🏮",
	rat: "🐀",
	crab: "🦀",
	spider: "🕷️",
	imp: "👺",
	pumpkin: "🎃",
	gremlin: "👹",
	"king-crab": "🦀",
	scarecrow: "🌾",
	bramble: "🌿"
};
function Face({ who, size = 72 }) {
	const url = portrait(who);
	return url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "ct-face",
		src: url,
		alt: "",
		width: size,
		height: size
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "ct-face ct-face--emoji",
		style: {
			width: size,
			height: size,
			fontSize: size * .6
		},
		"aria-hidden": "true",
		children: EMOJI[who] ?? "✨"
	});
}
var appearanceOf = (s) => ({
	hat: s.equipped.hat ?? null,
	outfit: s.equipped.outfit ?? null,
	shoes: s.equipped.shoes ?? null,
	face: s.equipped.face ?? null
});
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function CittyGame({ backend, trial = false }) {
	const [status, setStatus] = (0, import_react.useState)({ kind: "loading" });
	const [story, setStory] = (0, import_react.useState)(newStory);
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [answered, setAnswered] = (0, import_react.useState)(0);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [panel, setPanel] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(false);
	const [target, setTarget] = (0, import_react.useState)(null);
	const [district, setDistrict] = (0, import_react.useState)("Shadow Woods");
	const [speech, setSpeech] = (0, import_react.useState)(null);
	const [school, setSchool] = (0, import_react.useState)("spark");
	const [dial, setDial] = (0, import_react.useState)("normal");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [loaded, setLoaded] = (0, import_react.useState)(0);
	const [earnKey, setEarnKey] = (0, import_react.useState)(null);
	const marked = (0, import_react.useRef)(false);
	const { soundOn } = useSound();
	const stage = (0, import_react.useRef)(null);
	const world = (0, import_react.useRef)(null);
	const visit = (0, import_react.useRef)(null);
	const resolver = (0, import_react.useRef)(null);
	const version = (0, import_react.useRef)(0);
	const saving = (0, import_react.useRef)(Promise.resolve());
	const storyRef = (0, import_react.useRef)(story);
	storyRef.current = story;
	const load = (0, import_react.useCallback)(async () => {
		setStatus({ kind: "loading" });
		try {
			const data = await backend.load();
			if (!data.enabled) return setStatus({ kind: "off" });
			version.current = data.version;
			visit.current = data.visit;
			setAnswered(data.visit?.answered ?? 0);
			setStory(readStory(data.story));
			setStatus({
				kind: "ready",
				data
			});
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof CittyError ? e.message : "Citty couldn’t be reached. Check the internet and try again."
			});
		}
	}, [backend]);
	(0, import_react.useEffect)(() => void load(), [load]);
	const flash = (0, import_react.useCallback)((text) => {
		setToast(text);
		window.setTimeout(() => setToast((t) => t === text ? null : t), 3500);
	}, []);
	const save = (0, import_react.useCallback)((s) => {
		saving.current = saving.current.then(async () => {
			for (let tries = 0; tries < 2; tries++) try {
				const r = await backend.save(version.current, {
					...s,
					beaten: []
				});
				version.current = r.version;
				if (r.ok) return;
			} catch {
				return;
			}
		});
	}, [backend]);
	/** Changes the story, moves its phase on when a goal is met, and saves it. */
	const change = (0, import_react.useCallback)((fn) => {
		const next = advance(fn(storyRef.current));
		storyRef.current = next;
		setStory(next);
		save(next);
		return next;
	}, [save]);
	/** One question of the adventure; resolves true for a right answer. */
	const ask = (0, import_react.useCallback)(async (activity, title, note) => {
		let v = visit.current;
		try {
			if (!v || v.answered >= v.questions.length) {
				v = await backend.start();
				visit.current = v;
				setAnswered(v.answered);
			}
		} catch (e) {
			flash(e instanceof CittyError ? e.message : "The spell couldn’t start. Try again in a moment.");
			return false;
		}
		const question = v.questions[v.answered];
		if (!question) return false;
		return new Promise((resolve) => {
			resolver.current = resolve;
			setAsking({
				activity,
				seed: v.seed,
				question,
				title,
				note
			});
		});
	}, [backend, flash]);
	/** One maths question (learning a spell, a lock tumbler, Lumia's study): right or not. */
	const cast = (0, import_react.useCallback)(async (activity, title) => {
		setBusy(true);
		try {
			return await ask(activity, title, "Answer right and it works!");
		} finally {
			setBusy(false);
		}
	}, [ask]);
	/** Charge a spell to `d`: Normal is free, Charged asks 1 question, Overcharged 2. A wrong answer drops it to Normal. */
	const charge = (0, import_react.useCallback)(async (activity, title, d) => {
		const n = DIAL.find((x) => x.id === d)?.questions ?? 0;
		if (n === 0) return "normal";
		setBusy(true);
		try {
			for (let i = 0; i < n; i++) {
				const note = n > 1 ? `Charge ${i + 1} of ${n}: answer right to keep it charging.` : "Answer right to charge the spell!";
				if (!await ask(activity, title, note)) return "normal";
			}
			return d;
		} finally {
			setBusy(false);
		}
	}, [ask]);
	const ready = status.kind === "ready";
	(0, import_react.useEffect)(() => {
		if (!ready || !stage.current) return;
		const handle = startCitty(stage.current, {
			onDistrictChanged: setDistrict,
			onKeeperSpeech: (who, text) => {
				setSpeech({
					who,
					text
				});
				window.setTimeout(() => setSpeech((s) => s?.text === text ? null : s), 4600);
			},
			onInteractableChanged: setTarget
		}, (done, total) => setLoaded(total ? Math.round(done / total * 100) : 0));
		world.current = handle;
		handle.ready.then(() => {
			setLoaded(null);
			const s = storyRef.current;
			const g = handle.game;
			if (s.phase === "prologue") g.spawnAtPrologue();
			g.enchantCollar(Math.max(1, s.collar));
			g.setKittyAppearance(appearanceOf(s));
			g.syncSavedDefeats(new Set(s.shards), chapterOf(s) === 2);
			if (chapterOf(s) === 2) g.activateChapter2(new Set(s.locks), s.phase === "done", true);
			g.setMonsterLives(livesFor(s.collar));
			if (s.phase === "prologue") setPanel({
				kind: "cards",
				cards: PROLOGUE,
				step: 0,
				then: () => {
					change((x) => ({
						...x,
						phase: "meet_ollie",
						collar: Math.max(1, x.collar)
					}));
					handle.game.enchantCollar(1);
				}
			});
		});
		return () => {
			handle.destroy();
			world.current = null;
		};
	}, [ready]);
	const paused = asking !== null || panel !== null || help;
	(0, import_react.useEffect)(() => {
		const h = world.current;
		if (!h) return;
		h.game.setInputPaused(paused);
		if (paused) h.touch.reset();
	}, [paused]);
	(0, import_react.useEffect)(() => world.current?.game.setMuted(!soundOn), [soundOn, loaded]);
	(0, import_react.useEffect)(() => () => stopSpeaking(), []);
	(0, import_react.useEffect)(() => {
		const g = world.current?.game;
		if (!g || loaded !== null) return;
		const pos = g.getObjectivePositions();
		const nearest = (spots, skip) => spots.filter(([id]) => !skip.includes(id)).sort((a, b) => a[1].distanceTo(pos.kitty) - b[1].distanceTo(pos.kitty))[0]?.[1] ?? null;
		const p = story.phase;
		if (p === "meet_ollie" || p === "ch2_intro") g.setCompassObjective(pos.owl);
		else if (p === "collect_shards") g.setCompassObjective(story.known.length < 3 ? null : nearest(Object.entries(pos.shards), story.shards));
		else if (p === "coach_lumia") g.setCompassObjective(pos.fountain);
		else if (p === "boss_ready") g.setCompassObjective(pos.boss);
		else if (p === "ch2_break_codes") g.setCompassObjective(nearest(Object.entries(pos.codeLocks), story.locks) ?? (story.locks.length >= 3 ? pos.chapter2Boss : null));
		else if (p === "ch2_boss_ready") g.setCompassObjective(pos.chapter2Boss);
		else g.setCompassObjective(null);
	}, [story, loaded]);
	function finishAsk(right) {
		const resolve = resolver.current;
		resolver.current = null;
		setAsking(null);
		if (marked.current) {
			marked.current = false;
			setEarnKey((k) => (k ?? 0) + 1);
		}
		resolve?.(right);
	}
	async function mark(a, value, ms) {
		try {
			const r = await backend.answer(a.seed, a.question.slot, value, ms, a.activity);
			const v = visit.current;
			if (!r.again) marked.current = true;
			if (v && v.seed === a.seed && !r.again) {
				v.answered = a.question.slot + 1;
				setAnswered(v.answered);
			}
			if (r.finished) {
				visit.current = null;
				setAnswered(0);
				flash(visitDone(r.points));
				if (soundOn) speak(SAY_VISIT_DONE, VOICE_FOLDER);
			}
			return {
				correct: r.correct,
				fact: factText(a.question.parts, r.answer),
				boxBefore: 0,
				boxAfter: 0,
				answer: r.answer,
				...r.correct ? { reward: "The spell glows!" } : {}
			};
		} catch (e) {
			if (e instanceof CittyError && e.code === "ended") visit.current = null;
			return {
				correct: false,
				fact: "",
				boxBefore: 0,
				boxAfter: 0
			};
		}
	}
	const g = () => world.current?.game ?? null;
	const known = story.known;
	function openFor(t) {
		const s = storyRef.current;
		const early = s.phase === "prologue" || s.phase === "meet_ollie";
		switch (t.kind) {
			case "fairy":
				if (s.phase === "prologue") return setPanel({
					kind: "cards",
					cards: PROLOGUE,
					step: 0,
					then: () => change((x) => ({
						...x,
						phase: "meet_ollie",
						collar: Math.max(1, x.collar)
					}))
				});
				if (s.phase === "coach_lumia") return setPanel({
					kind: "lumia",
					right: 0,
					line: null
				});
				return setPanel({
					kind: "chat",
					who: "lumia",
					speaker: "Lumia",
					say: objective(s)
				});
			case "owl":
				if (s.phase === "ch2_intro") return setPanel({
					kind: "cards",
					cards: CH2_INTRO,
					step: 0,
					then: () => change((x) => ({
						...x,
						phase: "ch2_break_codes"
					}))
				});
				return setPanel({
					kind: "teach",
					teacher: "owl",
					name: "Ollie the Lantern Owl"
				});
			case "shopkeeper": {
				const teacher = TEACHER_BY_NAME[t.teacherName?.en ?? ""];
				if (!teacher) return;
				if (early) return setPanel({
					kind: "chat",
					who: PORTRAIT_OF_TEACHER[teacher],
					speaker: t.teacherName?.en ?? "",
					say: "Ollie the Lantern Owl teaches the very first spell. Visit him first, little one!"
				});
				if (teacher === "caretaker" || spellOfTeacher(teacher) === null) return setPanel({
					kind: "practice",
					name: t.teacherName?.en ?? "Hollow Jack",
					who: PORTRAIT_OF_TEACHER[teacher]
				});
				return setPanel({
					kind: "teach",
					teacher,
					name: t.teacherName?.en ?? ""
				});
			}
			case "dummy":
				if (!s.known.length) return setPanel({
					kind: "teach",
					teacher: "owl",
					name: "Ollie the Lantern Owl"
				});
				return setPanel({
					kind: "practice",
					name: t.teacherName?.en ?? "Training Dummy",
					who: PORTRAIT_OF_TEACHER[TEACHER_BY_NAME[t.teacherName?.en ?? ""] ?? "owl"]
				});
			case "npc":
				if (t.npcAction === "hat-shop") return setPanel({
					kind: "boutique",
					slot: "hat",
					line: null
				});
				if (s.phase === "coach_lumia") return setPanel({
					kind: "lumia",
					right: 0,
					line: null
				});
				return setPanel({
					kind: "chat",
					who: "npc",
					speaker: t.teacherName?.en ?? t.label.en,
					say: t.npcDialogue?.en ?? "Meow?"
				});
			case "monster": {
				if (!s.known.length) return setPanel({
					kind: "chat",
					who: "lumia",
					speaker: "Lumia",
					say: "We need a spell first! Ollie the Lantern Owl will teach us one."
				});
				const spec = MONSTER_SPECS.find((m) => m.id === t.monsterId);
				if (!spec) return;
				return setPanel({
					kind: "fight",
					over: null,
					line: null,
					f: {
						kind: "monster",
						id: spec.id,
						name: spec.name,
						who: spec.archetype,
						life: monsterLife(spec.baseLife, Math.max(1, s.collar)),
						affinity: getMonsterAffinity(spec.archetype)
					}
				});
			}
			case "miniboss": {
				const shard = t.shardId;
				if (!shard || s.shards.includes(shard)) return;
				if (s.phase !== "collect_shards") return setPanel({
					kind: "chat",
					who: "lumia",
					speaker: "Lumia",
					say: "Let’s learn a spell from Ollie before we face a guardian!"
				});
				const arche = shard === "hamlet" ? "gremlin" : shard === "docks" ? "king-crab" : "scarecrow";
				return setPanel({
					kind: "fight",
					over: null,
					line: null,
					f: {
						kind: "boss",
						boss: "guardian",
						shard,
						name: t.monsterName?.en ?? "Shard Guardian",
						who: arche,
						affinity: getMonsterAffinity(arche),
						fight: startBoss("guardian", s.collar, s.known)
					}
				});
			}
			case "boss":
				if (s.phase !== "boss_ready") {
					const why = s.known.length < 3 ? `Bramble Shade’s thorns are too thick! Learn 3 spells from the shopkeepers first (${s.known.length}/3).` : s.shards.length < 3 ? `We need all 3 Moon-Shards first (${s.shards.length}/3)!` : "Help me study at the fountain first, then we can face Bramble Shade!";
					return setPanel({
						kind: "chat",
						who: "lumia",
						speaker: "Lumia",
						say: why
					});
				}
				if (s.known.length < 3) return setPanel({
					kind: "chat",
					who: "lumia",
					speaker: "Lumia",
					say: `Bramble Shade blocks any spell it has seen. Learn 3 spells first (${s.known.length}/3)!`
				});
				return setPanel({
					kind: "fight",
					over: null,
					line: null,
					f: {
						kind: "boss",
						boss: "bramble",
						name: "Bramble Shade",
						who: "bramble",
						affinity: null,
						fight: startBoss("bramble", s.collar, s.known)
					}
				});
			case "codelock": {
				const lock = t.lockId;
				if (!lock || s.locks.includes(lock) || s.phase !== "ch2_break_codes") return;
				return setPanel({
					kind: "lock",
					lock,
					name: t.label.en,
					open: 0,
					line: null
				});
			}
			case "boss2":
				if (s.phase !== "ch2_boss_ready") return setPanel({
					kind: "chat",
					who: "lumia",
					speaker: "Lumia (in the Shadow Cage!)",
					say: `The cage is still sealed! Crack ${3 - s.locks.length} more code-locks and beat ${Math.max(0, 3 - s.ch2Monsters)} more shadow monsters first!`
				});
				return setPanel({
					kind: "fight",
					over: null,
					line: null,
					f: {
						kind: "boss",
						boss: "umbra",
						name: "Lord Umbra",
						who: "umbra",
						affinity: null,
						fight: startBoss("umbra", s.collar, s.known)
					}
				});
		}
	}
	const interact = () => {
		const t = target ?? world.current?.game.getCurrentInteractable() ?? null;
		if (t && !paused) openFor(t);
	};
	const interactRef = (0, import_react.useRef)(interact);
	interactRef.current = interact;
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if ((e.key === "e" || e.key === "E" || e.key === "Enter") && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLButtonElement)) interactRef.current();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	async function learn(teacher) {
		const spell = teacher === "owl" ? spellOf("spark") : spellOfTeacher(teacher);
		if (!spell || busy) return;
		if (!await cast("dummy", `Try ${spell.name}!`)) return setPanel({
			kind: "teach",
			teacher,
			name: panel && panel.kind === "teach" ? panel.name : ""
		});
		g()?.triggerDummyHitVisual();
		g()?.playSpellSuccess();
		const first = storyRef.current.phase === "meet_ollie";
		change((x) => ({
			...x,
			known: x.known.includes(spell.school) ? x.known : [...x.known, spell.school],
			sparks: x.sparks + SPARKS.learn,
			phase: first ? "collect_shards" : x.phase
		}));
		setSchool(spell.school);
		if (first) setPanel({
			kind: "cards",
			cards: OLLIE_SHARDS,
			step: 0
		});
		else setPanel({
			kind: "chat",
			who: PORTRAIT_OF_TEACHER[teacher],
			speaker: "Spell learned!",
			say: `${spell.icon} ${spell.name} is in your spellbook. Spell Power ${spellPower(spell.school, "normal", storyRef.current.collar)}.`
		});
	}
	async function practise() {
		if (busy) return;
		await charge("dummy", `Practise ${spellOf(school).name}!`, dial);
		g()?.triggerDummyHitVisual();
		g()?.playSpellSuccess();
	}
	async function fightCast() {
		if (!panel || panel.kind !== "fight" || panel.over || busy) return;
		const f = panel.f;
		const activity = f.kind === "monster" ? "monster" : "boss";
		const got = await charge(activity, `Charge ${spellOf(school).name}!`, dial);
		const slipped = got !== dial ? "The charge slipped, so it went off at Normal power. " : "";
		const s = storyRef.current;
		if (f.kind === "monster") {
			const power = spellPower(school, got, s.collar, f.affinity);
			if (power < f.life) return setPanel({
				...panel,
				line: slipped + (power === 0 ? `${f.name} isn’t hurt by ${spellOf(school).name} at all! Pick another spell.` : `Power ${power} isn’t enough for Life ${f.life}. Charge it up or pick a stronger spell!`)
			});
			const over = isOverkill(power, f.life) || got === "over";
			g()?.defeatMonster(f.id, over);
			g()?.playSpellSuccess();
			const gain = SPARKS.monster + (over ? SPARKS.overkill : 0) + dialOf(got).sparks;
			change((x) => ({
				...x,
				sparks: x.sparks + gain,
				beaten: [...x.beaten, f.id],
				beatenEver: x.beatenEver + 1,
				ch2Monsters: x.phase === "ch2_break_codes" ? Math.min(3, x.ch2Monsters + 1) : x.ch2Monsters
			}));
			return setPanel({
				...panel,
				over: "won",
				line: `${got === "over" ? "SUPERCHARGED! " : got === "charged" ? "CHARGED! " : ""}${over ? "OVERKILL! " : ""}${f.name} is beaten! +${gain} Starlight Sparks`
			});
		}
		const r = castAtBoss(f.fight, school, got, s.collar, true, s.known, f.affinity);
		const visual = () => f.boss === "guardian" && f.shard ? g()?.triggerMiniBossHitVisual(f.shard) : f.boss === "bramble" ? g()?.triggerBossHitVisual() : g()?.triggerChapter2BossHitVisual();
		let line = slipped + (r.damage === 0 ? `The shield blocked ${spellOf(school).name}! Try another spell.` : `−${r.damage} HP!`);
		if (r.damage > 0) visual();
		const bonus = r.damage > 0 ? dialOf(got).sparks : 0;
		if (bonus) {
			change((x) => ({
				...x,
				sparks: x.sparks + bonus
			}));
			line = `${got === "over" ? "SUPERCHARGED! " : "CHARGED! "}${line} +${bonus} Sparks`;
		}
		if (BOSSES[f.boss].adapts && r.fight.weak && r.damage > 0) line += ` The shield now blocks ${spellOf(school).name}. New weakness: ${spellOf(r.fight.weak).icon} ${spellOf(r.fight.weak).name}!`;
		const nf = {
			...f,
			fight: r.fight
		};
		if (r.outcome === "lost") return setPanel({
			kind: "fight",
			f: nf,
			over: "lost",
			line: `${line} The shadow re-forms! Rest, then try again.`
		});
		if (r.outcome === "going") return setPanel({
			kind: "fight",
			f: nf,
			over: null,
			line
		});
		g()?.playSpellSuccess();
		const gain = BOSSES[f.boss].sparks;
		if (f.boss === "guardian" && f.shard) {
			const shard = f.shard;
			g()?.defeatMiniBoss(shard);
			change((x) => ({
				...x,
				sparks: x.sparks + gain,
				shards: x.shards.includes(shard) ? x.shards : [...x.shards, shard]
			}));
			return setPanel({
				kind: "fight",
				f: nf,
				over: "won",
				line: `${f.name} is beaten! You found a Moon-Shard! +${gain} Sparks`
			});
		}
		if (f.boss === "bramble") {
			g()?.defeatBoss();
			change((x) => ({
				...x,
				sparks: x.sparks + gain,
				collar: 2,
				phase: "ch2_intro",
				ch2Monsters: 0,
				locks: []
			}));
			g()?.enchantCollar(2);
			g()?.setMonsterLives(livesFor(2));
			return setPanel({
				kind: "cards",
				cards: CH1_DONE,
				step: 0,
				then: () => g()?.activateChapter2(/* @__PURE__ */ new Set(), false, true)
			});
		}
		g()?.defeatChapter2Boss();
		change((x) => ({
			...x,
			sparks: x.sparks + gain,
			collar: 3,
			phase: "done"
		}));
		g()?.enchantCollar(3);
		g()?.setMonsterLives(livesFor(3));
		return setPanel({
			kind: "cards",
			cards: CH2_DONE,
			step: 0
		});
	}
	async function turnTumbler() {
		if (!panel || panel.kind !== "lock" || busy) return;
		if (!await cast("lock", "Turn the tumbler!")) return setPanel({
			...panel,
			line: "Clunk! The tumbler stays shut. Try again."
		});
		const open = panel.open + 1;
		g()?.playUiTick();
		if (open < 3) return setPanel({
			...panel,
			open,
			line: "Click! One tumbler open."
		});
		const lock = panel.lock;
		const next = change((x) => ({
			...x,
			sparks: x.sparks + SPARKS.lock,
			locks: x.locks.includes(lock) ? x.locks : [...x.locks, lock]
		}));
		g()?.breakCodeLockVisual(lock, next.locks.length);
		return setPanel({
			...panel,
			open,
			line: `Rune code cracked! A chain on Lumia’s cage shatters (${next.locks.length}/3). +${SPARKS.lock} Sparks`
		});
	}
	async function helpLumia() {
		if (!panel || panel.kind !== "lumia" || busy) return;
		if (!await cast("lumia", "Help Lumia!")) return setPanel({
			...panel,
			line: "Hmm, let’s try another one together!"
		});
		const right = panel.right + 1;
		if (right < 2) return setPanel({
			...panel,
			right,
			line: "Oh, I see! One more, please!"
		});
		change((x) => ({
			...x,
			lumiaDone: true,
			sparks: x.sparks + SPARKS.lumia
		}));
		return setPanel({
			kind: "chat",
			who: "lumia",
			speaker: "Lumia",
			say: LUMIA_THANKS
		});
	}
	function buy(id, cost, slot) {
		const s = storyRef.current;
		if (!s.owned.includes(id) && cost > 0) {
			if (s.sparks < cost) return setPanel({
				kind: "boutique",
				slot,
				line: `You need ${cost - s.sparks} more Starlight Sparks. Beat monsters or crack codes to earn them!`
			});
			const n = change((x) => ({
				...x,
				sparks: x.sparks - cost,
				owned: [...x.owned, id],
				equipped: {
					...x.equipped,
					[slot]: id
				}
			}));
			g()?.setKittyAppearance(appearanceOf(n));
			return setPanel({
				kind: "boutique",
				slot,
				line: "Purr-fect! It’s yours."
			});
		}
		const n = change((x) => ({
			...x,
			equipped: {
				...x.equipped,
				[slot]: x.equipped[slot] === id ? "" : id
			}
		}));
		g()?.setKittyAppearance(appearanceOf(n));
	}
	const cardSay = panel?.kind === "cards" ? panel.cards[panel.step]?.say : null;
	(0, import_react.useEffect)(() => {
		if (cardSay && soundOn) speak(cardSay, VOICE_FOLDER);
	}, [cardSay, soundOn]);
	function cardsNext() {
		if (!panel || panel.kind !== "cards") return;
		if (panel.step < panel.cards.length - 1) return setPanel({
			...panel,
			step: panel.step + 1
		});
		setPanel(null);
		panel.then?.();
	}
	const dialRow = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ct-dial",
		role: "radiogroup",
		"aria-label": "Spell strength",
		children: DIAL.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			role: "radio",
			"aria-checked": dial === d.id,
			className: `ct-chip ${dial === d.id ? "ct-chip--on" : ""}`,
			onClick: () => setDial(d.id),
			children: [d.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
				d.questions === 0 ? "free" : d.questions === 1 ? "1 question" : `${d.questions} questions`,
				" · ×",
				d.times,
				d.sparks ? ` · +${d.sparks}✦` : ""
			] })]
		}, d.id))
	});
	const spellRow = (affinity, shielded = [], weak = null) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ct-spells",
		role: "radiogroup",
		"aria-label": "Spell",
		children: SPELLS.filter((sp) => known.includes(sp.school)).map((sp) => {
			const aff = affinity || weak ? {
				weakSchools: [...affinity?.weakSchools ?? [], ...weak ? [weak] : []],
				immuneSchools: affinity?.immuneSchools ?? []
			} : null;
			const blocked = shielded.includes(sp.school);
			const power = blocked ? 0 : spellPower(sp.school, dial, story.collar, aff);
			const tag = blocked ? "Shielded" : aff?.immuneSchools.includes(sp.school) ? "No effect" : aff?.weakSchools.includes(sp.school) ? "Weak! ×2" : "";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "radio",
				"aria-checked": school === sp.school,
				className: `ct-spell ${school === sp.school ? "ct-spell--on" : ""}`,
				style: { borderColor: sp.colour },
				onClick: () => setSchool(sp.school),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: sp.icon
					}),
					" ",
					sp.name,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
						"Power ",
						power,
						tag ? ` · ${tag}` : ""
					] })
				]
			}, sp.school);
		})
	});
	(0, import_react.useEffect)(() => {
		if (!known.includes(school) && known.length) setSchool(known[0]);
	}, [known, school]);
	function renderPanel(p) {
		switch (p.kind) {
			case "cards": {
				const c = p.cards[p.step];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ct-card ct-talk",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "ct-talk-who",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
							who: c.who,
							size: 96
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ct-talk-who",
							children: c.speaker
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: c.say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ct-step",
							children: [
								p.step + 1,
								" of ",
								p.cards.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ct-btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ct-btn",
								onClick: () => speak(c.say, VOICE_FOLDER),
								children: "Hear it"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ct-btn ct-btn--main",
								onClick: cardsNext,
								autoFocus: true,
								children: p.step < p.cards.length - 1 ? "Next" : "Let’s go!"
							})]
						})
					]
				});
			}
			case "chat": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ct-card ct-talk",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ct-chat-who",
				children: [
					p.who !== "npc" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
						who: p.who,
						size: 96
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "ct-chat-who",
						children: p.speaker
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: p.say }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "ct-btns",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ct-btn ct-btn--main",
							onClick: () => setPanel(null),
							autoFocus: true,
							children: "OK"
						})
					})
				]
			});
			case "teach": {
				const spell = p.teacher === "owl" ? spellOf("spark") : spellOfTeacher(p.teacher);
				if (!spell) return null;
				const has = known.includes(spell.school);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ct-card",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "ct-teach-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ct-head",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, { who: PORTRAIT_OF_TEACHER[p.teacher] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "ct-teach-title",
								children: p.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "ct-sub",
								children: [
									spell.icon,
									" ",
									spell.name,
									" · Spell Power ",
									spellPower(spell.school, "normal", story.collar)
								]
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: spell.teach }),
						has ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "ct-sub",
								children: "You know this spell. Practise it on the Training Dummy:"
							}),
							spellRow(null),
							dialRow,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ct-btns",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ct-btn",
									onClick: () => setPanel(null),
									children: "Done"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ct-btn ct-btn--main",
									onClick: () => void practise(),
									disabled: busy,
									children: "🎯 Practise"
								})]
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ct-sub",
							children: "Cast it once on the Training Dummy to learn it: answer one maths question."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ct-btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ct-btn",
								onClick: () => setPanel(null),
								children: "Not now"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ct-btn ct-btn--main",
								onClick: () => void learn(p.teacher),
								disabled: busy,
								autoFocus: true,
								children: "Try the spell!"
							})]
						})] })
					]
				});
			}
			case "practice": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ct-card",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ct-prac-title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ct-head",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, { who: p.who }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ct-prac-title",
							children: "Training Dummy"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ct-sub",
							children: [p.name, ": practise any spell you know. Nothing is lost on a miss."]
						})] })]
					}),
					spellRow(null),
					dialRow,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ct-btns",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ct-btn",
							onClick: () => setPanel(null),
							children: "Done"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ct-btn ct-btn--main",
							onClick: () => void practise(),
							disabled: busy,
							autoFocus: true,
							children: "🎯 Practise"
						})]
					})
				]
			});
			case "fight": {
				const f = p.f;
				const isBoss = f.kind === "boss";
				const hpMax = isBoss ? startBoss(f.boss, story.collar, []).hp : f.life;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ct-card ct-fight",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "ct-fight-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ct-head",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
								who: f.who,
								size: 96
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "ct-fight-title",
								children: f.name
							}), isBoss ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "ct-bar",
									"aria-label": `HP ${f.fight.hp} of ${hpMax}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${100 * f.fight.hp / hpMax}%` } })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "ct-sub",
									children: [
										"❤️ ",
										f.fight.hp,
										" HP · ⏳ ",
										f.fight.turnsLeft,
										" turns"
									]
								}),
								f.fight.weak && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "ct-sub",
									children: [
										"Weakness now: ",
										spellOf(f.fight.weak).icon,
										" ",
										spellOf(f.fight.weak).name,
										" (×2)"
									]
								})
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "ct-sub",
								children: [
									"❤️ Life ",
									f.life,
									" · your Spell Power must reach it"
								]
							})] })]
						}),
						p.line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ct-line",
							role: "status",
							children: p.line
						}),
						p.over ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ct-btns",
							children: [p.over === "lost" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ct-btn",
								onClick: () => setPanel({
									...p,
									over: null,
									line: null,
									f: {
										...f,
										fight: startBoss(f.boss, story.collar, known)
									}
								}),
								children: "Try again"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ct-btn ct-btn--main",
								onClick: () => setPanel(null),
								autoFocus: true,
								children: "OK"
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							spellRow(f.affinity, isBoss ? f.fight.shielded : [], isBoss ? f.fight.weak : null),
							dialRow,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ct-btns",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ct-btn",
									onClick: () => setPanel(null),
									children: "Run away"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "ct-btn ct-btn--main",
									onClick: () => void fightCast(),
									disabled: busy,
									autoFocus: true,
									children: ["⚡ Cast ", spellOf(school).name]
								})]
							})
						] })
					]
				});
			}
			case "lock": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ct-card",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ct-lock-title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: "ct-lock-title",
						children: ["🔐 ", p.name]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ct-sub",
						children: "Answer right to click each tumbler open."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "ct-tumblers",
						children: Array.from({ length: 3 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `ct-tumbler ${i < p.open ? "ct-tumbler--open" : ""}`,
							children: i < p.open ? "✦" : "🔒"
						}, i))
					}),
					p.line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ct-line",
						role: "status",
						children: p.line
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ct-btns",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ct-btn",
							onClick: () => setPanel(null),
							children: p.open >= 3 ? "OK" : "Later"
						}), p.open < 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ct-btn ct-btn--main",
							onClick: () => void turnTumbler(),
							disabled: busy,
							autoFocus: true,
							children: "Turn the tumbler"
						})]
					})
				]
			});
			case "lumia": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ct-card",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ct-lumia-title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ct-head",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
							who: "lumia",
							size: 96
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ct-lumia-title",
							children: "Lumia’s study session"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ct-sub",
							children: [
								p.right,
								" of ",
								2,
								" done"
							]
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: p.line ?? "My test is tomorrow! Can you show me how to do these? Answer them and I’ll remember!" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ct-btns",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ct-btn",
							onClick: () => setPanel(null),
							children: "Later"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ct-btn ct-btn--main",
							onClick: () => void helpLumia(),
							disabled: busy,
							autoFocus: true,
							children: "Show Lumia"
						})]
					})
				]
			});
			case "boutique": {
				const items = COSMETIC_CATALOG.filter((c) => c.slot === p.slot);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ct-card ct-shop",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "ct-shop-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ct-head",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, { who: "pip" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "ct-shop-title",
								children: "Pip’s Style Boutique"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "ct-sub",
								children: [
									"✦ ",
									story.sparks,
									" Starlight Sparks"
								]
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ct-tabs",
							role: "tablist",
							children: [
								"hat",
								"outfit",
								"shoes",
								"face"
							].map((sl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								role: "tab",
								"aria-selected": p.slot === sl,
								className: `ct-chip ${p.slot === sl ? "ct-chip--on" : ""}`,
								onClick: () => setPanel({
									kind: "boutique",
									slot: sl,
									line: null
								}),
								children: sl === "face" ? "Looks" : sl[0].toUpperCase() + sl.slice(1)
							}, sl))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "ct-items",
							children: items.map((it) => {
								const owned = it.cost === 0 || story.owned.includes(it.id);
								const on = story.equipped[p.slot] === it.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `ct-item ${on ? "ct-item--on" : ""}`,
									onClick: () => buy(it.id, it.cost, p.slot),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ct-item__icon",
										"aria-hidden": "true",
										children: it.icon
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [it.name.en, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: on ? "Wearing (tap to take off)" : owned ? "Yours: tap to wear" : `✦ ${it.cost}` })] })]
								}) }, it.id);
							})
						}),
						p.line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ct-line",
							role: "status",
							children: p.line
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ct-btns",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ct-btn ct-btn--main",
								onClick: () => setPanel(null),
								children: "Done"
							})
						})
					]
				});
			}
		}
	}
	const label = target ? `${target.icon} ${target.label.en}` : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ct-window",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ct-stage",
				ref: stage
			}),
			(status.kind !== "ready" || loaded !== null) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ct-cover",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ct-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Padding into Midnight Citty…" }),
						status.kind === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Lighting the lanterns… ",
							loaded ?? 0,
							"%"
						] }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Citty off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ct-btn ct-btn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "ct-btn",
							href: "#/",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⌂"
							}), " Back to the hub"]
						})
					]
				})
			}),
			ready && loaded === null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ct-brand",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "CITTY" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: district })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ct-quest",
					role: "status",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ct-pill",
						children: [
							"📿 Collar ",
							Math.max(1, story.collar),
							" · ✦ ",
							story.sparks,
							chapterOf(story) === 1 ? ` · 💎 ${story.shards.length}/3` : ` · 🔐 ${story.locks.length}/3`
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: objective(story) })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ct-top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
						onHelp: () => setHelp(true),
						onBoutique: () => setPanel({
							kind: "boutique",
							slot: "hat",
							line: null
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ct-visit",
						"aria-label": visitLine(answered),
						children: Array.from({ length: 8 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `ct-dot ${i < answered ? "ct-dot--done" : ""}`,
							"aria-hidden": "true"
						}, i))
					})]
				}),
				label && !paused && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "ct-interact",
					onClick: interact,
					children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "E" })]
				}),
				speech && !paused && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "ct-speech",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: speech.who }),
						" “",
						speech.text,
						"”"
					]
				}),
				toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "ct-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["citty"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["citty"],
					watch: earnKey,
					off: trial
				})
			] }),
			panel && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ct-cover ct-cover--soft",
				children: renderPanel(panel)
			}),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: asking.title,
				note: asking.note,
				spot: "citty",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(res.correct)
			}),
			help && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ct-cover ct-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ct-card ct-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "ct-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ct-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ct-say",
							onClick: () => speak(line, "voice/citty/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ct-btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ct-btn",
								onClick: () => {
									setHelp(false);
									setPanel({
										kind: "cards",
										cards: PROLOGUE,
										step: 0
									});
								},
								children: "Replay the story start"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ct-btn ct-btn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ct-credit",
							children: "Citty is by Manuel Klimek (MIT licence). 3D models by Kenney (CC0)."
						})
					]
				})
			})
		]
	});
}
/** Every roaming monster's Life at this collar level (the town shows it on each badge). */
function livesFor(collar) {
	return Object.fromEntries(MONSTER_SPECS.map((m) => [m.id, monsterLife(m.baseLife, Math.max(1, collar))]));
}
//#endregion
//#region src/games/citty/CittyPlay.tsx
/** Citty in the hub, on the school's `citty` server function (src/data/citty.ts). */
function CittyPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CittyGame, { backend: liveCitty });
}
//#endregion
export { CittyPlay };
