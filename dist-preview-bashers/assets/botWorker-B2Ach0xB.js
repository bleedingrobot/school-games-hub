(function() {
	const DT = 1 / 240;
	/** Midpoint displacement: the first split moves the middle by up to this share of the field's height… */
	const LAND_START_ROUGHNESS = .65;
	/** …and each later split by this share of the one before (a little over half keeps the edges jagged). */
	const LAND_ROUGHNESS_DECAY = .58;
	/** The highest peak can reach this share of the field's height (measured from the bottom). */
	const LAND_MAX_HEIGHT = .75;
	/** Land whose highest peak is lower than this share of the height is stretched up to LAND_MAX_HEIGHT. */
	const LAND_MIN_PEAK = .65;
	/** The lowest valley floor stays at least this share of the height above the bottom. */
	const LAND_MIN_HEIGHT = .08;
	/** The two ends start at a random height between these shares of the field's height. */
	const LAND_END_LOW = .2;
	/** The left archer stands somewhere in this share of the width, the right one mirrored. */
	const ARCHER_ZONE_FROM = .06;
	const ARCHER_ZONE_TO = .3;
	/** Each world's wind runs from −n to +n (the wind stays the same all round). The Forest is calm, the Desert strong. */
	const WORLD_WIND_MAX = {
		forest: 6,
		desert: 14,
		snow: 10,
		city: 10
	};
	const LAND_STYLE = {
		forest: {
			startRoughness: LAND_START_ROUGHNESS,
			roughnessDecay: LAND_ROUGHNESS_DECAY,
			maxHeight: LAND_MAX_HEIGHT,
			minPeak: LAND_MIN_PEAK
		},
		desert: {
			startRoughness: LAND_START_ROUGHNESS,
			roughnessDecay: .52,
			maxHeight: LAND_MAX_HEIGHT,
			minPeak: LAND_MIN_PEAK
		},
		snow: {
			startRoughness: LAND_START_ROUGHNESS,
			roughnessDecay: LAND_ROUGHNESS_DECAY,
			maxHeight: LAND_MAX_HEIGHT,
			minPeak: LAND_MIN_PEAK
		},
		city: {
			startRoughness: .45,
			roughnessDecay: .5,
			maxHeight: .5,
			minPeak: .4
		}
	};
	/** Trees are easy to blast away: a blast clears tree cells this many times further than dirt. */
	const TREE_BLAST_SCALE = 1.4;
	/** At most this many cells of sand move after one shot (so a shot always finishes quickly). */
	const SAND_MAX_MOVES = 4e3;
	/** An arrow keeps this share of its speed when it bounces off ice. */
	const ICE_BOUNCE = .6;
	/** A blast clears building cells only this share of its radius from the middle. */
	const BUILDING_CHIP = .3;
	/** Roughly this share of the street gets no building at all (an open lot). */
	const BUILDING_SKIP = .2;
	const LOG_FRICTION = .25;
	const SKIP_BLASTS = [
		{
			r: 16,
			peak: 14
		},
		{
			r: 20,
			peak: 18
		},
		{
			r: 26,
			peak: 24
		}
	];
	/** Each hop keeps this share of the sideways speed (at least SKIP_MIN_VX px/s) and leaves at this share of the fall speed (at least SKIP_MIN_UP). */
	const SKIP_KEEP_VX = .7;
	const SKIP_UP = .45;
	const SHAKER_MOVES = 6e3;
	const OWL_PULL = 3e3;
	const FIREWORK_POPS = [
		[0, 0],
		[30, -14],
		[-30, -14],
		[18, 20],
		[-18, 20]
	];
	const BOLT_RANGE_PER = 3.2;
	const BOLT_CUT_RADIUS = 4.5;
	const BUBBLE_KEEP = .7;
	//#endregion
	//#region shared/archery/aim.ts
	/**
	* Aim directions, one per whole degree from 0 (right) to 180 (left), with 90 straight up.
	* Written by scripts/archery-aim-table.mjs and checked in as plain numbers, so nothing works out
	* a sine or cosine while the game runs (aim.test.ts checks they match Math.cos and Math.sin).
	*/
	/** How far right each degree points (cos). */
	const AIM_X = [
		1,
		.999847695156391,
		.999390827019096,
		.998629534754574,
		.997564050259824,
		.996194698091746,
		.994521895368273,
		.992546151641322,
		.99026806874157,
		.987688340595138,
		.984807753012208,
		.981627183447664,
		.978147600733806,
		.974370064785235,
		.970295726275996,
		.965925826289068,
		.961261695938319,
		.956304755963035,
		.951056516295154,
		.945518575599317,
		.939692620785908,
		.933580426497202,
		.927183854566787,
		.92050485345244,
		.913545457642601,
		.90630778703665,
		.898794046299167,
		.891006524188368,
		.882947592858927,
		.874619707139396,
		.866025403784439,
		.857167300702112,
		.848048096156426,
		.838670567945424,
		.829037572555042,
		.819152044288992,
		.809016994374947,
		.798635510047293,
		.788010753606722,
		.777145961456971,
		.766044443118978,
		.754709580222772,
		.743144825477394,
		.731353701619171,
		.719339800338651,
		.707106781186548,
		.694658370458997,
		.681998360062498,
		.669130606358858,
		.656059028990507,
		.642787609686539,
		.629320391049838,
		.615661475325658,
		.601815023152048,
		.587785252292473,
		.573576436351046,
		.559192903470747,
		.544639035015027,
		.529919264233205,
		.515038074910054,
		.5,
		.484809620246337,
		.469471562785891,
		.453990499739547,
		.438371146789077,
		.422618261740699,
		.4067366430758,
		.390731128489274,
		.374606593415912,
		.3583679495453,
		.342020143325669,
		.325568154457157,
		.309016994374947,
		.292371704722737,
		.275637355816999,
		.258819045102521,
		.241921895599668,
		.224951054343865,
		.207911690817759,
		.190808995376545,
		.17364817766693,
		.156434465040231,
		.139173100960066,
		.121869343405147,
		.104528463267653,
		.087155742747658,
		.069756473744125,
		.052335956242944,
		.034899496702501,
		.017452406437283,
		0,
		-.017452406437283,
		-.034899496702501,
		-.052335956242944,
		-.069756473744125,
		-.087155742747658,
		-.104528463267653,
		-.121869343405147,
		-.139173100960065,
		-.156434465040231,
		-.17364817766693,
		-.190808995376545,
		-.207911690817759,
		-.224951054343865,
		-.241921895599668,
		-.258819045102521,
		-.275637355816999,
		-.292371704722737,
		-.309016994374947,
		-.325568154457156,
		-.342020143325669,
		-.3583679495453,
		-.374606593415912,
		-.390731128489274,
		-.4067366430758,
		-.422618261740699,
		-.438371146789078,
		-.453990499739547,
		-.469471562785891,
		-.484809620246337,
		-.5,
		-.515038074910054,
		-.529919264233205,
		-.544639035015027,
		-.559192903470747,
		-.573576436351046,
		-.587785252292473,
		-.601815023152048,
		-.615661475325658,
		-.629320391049837,
		-.642787609686539,
		-.656059028990507,
		-.669130606358858,
		-.681998360062498,
		-.694658370458997,
		-.707106781186547,
		-.719339800338651,
		-.73135370161917,
		-.743144825477394,
		-.754709580222772,
		-.766044443118978,
		-.777145961456971,
		-.788010753606722,
		-.798635510047293,
		-.809016994374947,
		-.819152044288992,
		-.829037572555042,
		-.838670567945424,
		-.848048096156426,
		-.857167300702112,
		-.866025403784439,
		-.874619707139396,
		-.882947592858927,
		-.891006524188368,
		-.898794046299167,
		-.90630778703665,
		-.913545457642601,
		-.92050485345244,
		-.927183854566787,
		-.933580426497202,
		-.939692620785908,
		-.945518575599317,
		-.951056516295154,
		-.956304755963035,
		-.961261695938319,
		-.965925826289068,
		-.970295726275996,
		-.974370064785235,
		-.978147600733806,
		-.981627183447664,
		-.984807753012208,
		-.987688340595138,
		-.99026806874157,
		-.992546151641322,
		-.994521895368273,
		-.996194698091746,
		-.997564050259824,
		-.998629534754574,
		-.999390827019096,
		-.999847695156391,
		-1
	];
	/** How far up each degree points (sin). Screens' y grows downwards, so a shot's vy starts at −AIM_Y. */
	const AIM_Y = [
		0,
		.017452406437284,
		.034899496702501,
		.052335956242944,
		.069756473744125,
		.087155742747658,
		.104528463267653,
		.121869343405147,
		.139173100960065,
		.156434465040231,
		.17364817766693,
		.190808995376545,
		.207911690817759,
		.224951054343865,
		.241921895599668,
		.258819045102521,
		.275637355816999,
		.292371704722737,
		.309016994374947,
		.325568154457157,
		.342020143325669,
		.3583679495453,
		.374606593415912,
		.390731128489274,
		.4067366430758,
		.422618261740699,
		.438371146789077,
		.453990499739547,
		.469471562785891,
		.484809620246337,
		.5,
		.515038074910054,
		.529919264233205,
		.544639035015027,
		.559192903470747,
		.573576436351046,
		.587785252292473,
		.601815023152048,
		.615661475325658,
		.629320391049837,
		.642787609686539,
		.656059028990507,
		.669130606358858,
		.681998360062498,
		.694658370458997,
		.707106781186547,
		.719339800338651,
		.73135370161917,
		.743144825477394,
		.754709580222772,
		.766044443118978,
		.777145961456971,
		.788010753606722,
		.798635510047293,
		.809016994374947,
		.819152044288992,
		.829037572555042,
		.838670567945424,
		.848048096156426,
		.857167300702112,
		.866025403784439,
		.874619707139396,
		.882947592858927,
		.891006524188368,
		.898794046299167,
		.90630778703665,
		.913545457642601,
		.92050485345244,
		.927183854566787,
		.933580426497202,
		.939692620785908,
		.945518575599317,
		.951056516295154,
		.956304755963035,
		.961261695938319,
		.965925826289068,
		.970295726275996,
		.974370064785235,
		.978147600733806,
		.981627183447664,
		.984807753012208,
		.987688340595138,
		.99026806874157,
		.992546151641322,
		.994521895368273,
		.996194698091746,
		.997564050259824,
		.998629534754574,
		.999390827019096,
		.999847695156391,
		1,
		.999847695156391,
		.999390827019096,
		.998629534754574,
		.997564050259824,
		.996194698091746,
		.994521895368273,
		.992546151641322,
		.99026806874157,
		.987688340595138,
		.984807753012208,
		.981627183447664,
		.978147600733806,
		.974370064785235,
		.970295726275996,
		.965925826289068,
		.961261695938319,
		.956304755963036,
		.951056516295154,
		.945518575599317,
		.939692620785908,
		.933580426497202,
		.927183854566787,
		.92050485345244,
		.913545457642601,
		.90630778703665,
		.898794046299167,
		.891006524188368,
		.882947592858927,
		.874619707139396,
		.866025403784439,
		.857167300702112,
		.848048096156426,
		.838670567945424,
		.829037572555042,
		.819152044288992,
		.809016994374947,
		.798635510047293,
		.788010753606722,
		.777145961456971,
		.766044443118978,
		.754709580222772,
		.743144825477394,
		.731353701619171,
		.719339800338651,
		.707106781186548,
		.694658370458997,
		.681998360062499,
		.669130606358858,
		.656059028990507,
		.642787609686539,
		.629320391049838,
		.615661475325658,
		.601815023152048,
		.587785252292473,
		.573576436351046,
		.559192903470747,
		.544639035015027,
		.529919264233205,
		.515038074910054,
		.5,
		.484809620246337,
		.469471562785891,
		.453990499739547,
		.438371146789077,
		.422618261740699,
		.4067366430758,
		.390731128489274,
		.374606593415912,
		.3583679495453,
		.342020143325669,
		.325568154457157,
		.309016994374948,
		.292371704722737,
		.275637355817,
		.258819045102521,
		.241921895599668,
		.224951054343865,
		.207911690817759,
		.190808995376545,
		.17364817766693,
		.156434465040231,
		.139173100960066,
		.121869343405148,
		.104528463267654,
		.087155742747659,
		.069756473744126,
		.052335956242944,
		.034899496702501,
		.017452406437283,
		0
	];
	/** A whole-degree angle kept to 0–180. */
	function clampAngle(angle) {
		const a = Math.floor(angle);
		return a < 0 ? 0 : a > 180 ? 180 : a;
	}
	const ARROWS = [
		{
			id: "plain",
			name: "Plain Arrow",
			does: "A small blast. You never run out.",
			blastRadius: 24,
			peakDamage: 25,
			price: 0,
			perPurchase: null,
			level: 0,
			forSale: false,
			unlimited: true
		},
		{
			id: "steel",
			name: "Steel Arrow",
			does: "A bigger blast.",
			blastRadius: 34,
			peakDamage: 40,
			price: 25,
			perPurchase: 2,
			level: 1
		},
		{
			id: "log",
			name: "Rolling Log",
			does: "Lands, rolls downhill, bursts in a dip or at an archer.",
			blastRadius: 28,
			peakDamage: 35,
			price: 30,
			perPurchase: 1,
			level: 1
		},
		{
			id: "mole",
			name: "Mole Arrow",
			does: "Digs a deep hole straight down. Knock the ground out from under someone.",
			blastRadius: 12,
			peakDamage: 10,
			price: 20,
			perPurchase: 1,
			level: 1
		},
		{
			id: "mud",
			name: "Mud Ball",
			does: "Drops a big ball of dirt: bury someone, or build a wall.",
			blastRadius: 36,
			peakDamage: 0,
			price: 25,
			perPurchase: 1,
			level: 1
		},
		{
			id: "rain",
			name: "Arrow Rain",
			does: "Splits at the top of its flight into 5 small arrows.",
			blastRadius: 16,
			peakDamage: 15,
			price: 75,
			perPurchase: 1,
			level: 2
		},
		{
			id: "skip",
			name: "Skipping Arrow",
			does: "Hops forward twice, with 3 growing blasts.",
			blastRadius: 26,
			peakDamage: 24,
			price: 60,
			perPurchase: 1,
			level: 2
		},
		{
			id: "goo",
			name: "Sticky Goo Arrow",
			does: "A goo puddle runs into the dip and hurts anyone standing in it.",
			blastRadius: 30,
			peakDamage: 12,
			price: 60,
			perPurchase: 1,
			level: 3
		},
		{
			id: "shaker",
			name: "Earth Shaker",
			does: "Shakes the ground: cliffs crumble and anyone on a ledge tumbles down.",
			blastRadius: 14,
			peakDamage: 10,
			price: 50,
			perPurchase: 1,
			level: 3
		},
		{
			id: "owl",
			name: "Owl Arrow",
			does: "Steers itself toward an archer it passes close to.",
			blastRadius: 24,
			peakDamage: 30,
			price: 120,
			perPurchase: 1,
			level: 3
		},
		{
			id: "firework",
			name: "Firework Arrow",
			does: "5 sparkly pops around where it lands.",
			blastRadius: 18,
			peakDamage: 16,
			price: 90,
			perPurchase: 1,
			level: 4
		},
		{
			id: "sneaky",
			name: "Sneaky Mole",
			does: "Tunnels toward the other archer and pops up under them.",
			blastRadius: 22,
			peakDamage: 35,
			price: 110,
			perPurchase: 1,
			level: 4
		},
		{
			id: "bolt",
			name: "Crossbow Bolt",
			does: "Flies dead straight through dirt. Power sets how far it goes.",
			blastRadius: 14,
			peakDamage: 35,
			price: 75,
			perPurchase: 1,
			level: 4
		},
		{
			id: "giant",
			name: "Giant Arrow",
			does: "A huge blast with a shockwave of leaves and confetti.",
			blastRadius: 75,
			peakDamage: 55,
			price: 200,
			perPurchase: 1,
			level: 5
		},
		{
			id: "glass",
			name: "Glass Arrow",
			does: "Its glass shards stick in them. They must hit you back next turn, or they pop.",
			blastRadius: 26,
			peakDamage: 30,
			price: 250,
			perPurchase: 1,
			level: 5
		}
	].map((e) => ({
		forSale: true,
		unlimited: false,
		...e
	}));
	const BY_ID = new Map(ARROWS.map((a) => [a.id, a]));
	function arrowKind(id) {
		const a = BY_ID.get(id);
		if (!a) throw new Error(`no arrow called ${id}`);
		return a;
	}
	function isArrowId(id) {
		return typeof id === "string" && BY_ID.has(id);
	}
	/** Can this arrow be used in a fight at all? Only unlimited ones and ones the Armory sells. */
	function usable(a) {
		return a.unlimited || a.forSale;
	}
	/**
	* The arrows a bot may choose from: never one that isn't for sale, and never the pupil's Glass Arrow (its
	* "hit back or pop" curse is for pupils to use on each other and on bots, not for a bot to use on a pupil).
	*/
	function botArrows() {
		return ARROWS.filter((a) => usable(a) && a.id !== "glass");
	}
	//#endregion
	//#region shared/archery/random.ts
	function makeRandom(seed) {
		let s = seed >>> 0;
		const next = () => {
			s = s + 1831565813 >>> 0;
			let t = s;
			t = Math.imul(t ^ t >>> 15, t | 1);
			t ^= t + Math.imul(t ^ t >>> 7, t | 61);
			return (t ^ t >>> 14) >>> 0;
		};
		return {
			next,
			int: (n) => next() % n,
			range: (lo, hi) => lo + next() % (hi - lo + 1),
			fraction: () => next() / 4294967296,
			state: () => s
		};
	}
	/** A new seed made from a seed and a number (a round, a retry), mixed so neighbours look unrelated. */
	function mixSeed(seed, n) {
		let h = (seed ^ Math.imul(n + 1, 2654435761)) >>> 0;
		h = Math.imul(h ^ h >>> 16, 2246822507) >>> 0;
		h = Math.imul(h ^ h >>> 13, 3266489909) >>> 0;
		return (h ^ h >>> 16) >>> 0;
	}
	//#endregion
	//#region shared/archery/land.ts
	/**
	* The land: a grid of 3 px cells that blasts carve and some arrows add to (docs/ARCHERY-PLAN.md, sections 2 and 3).
	*
	* It's made by midpoint displacement from a seed, with no smoothing, so it has Scorched Earth's big
	* jagged cliffs and deep narrow valleys (James, 21 Oct 2026). The two archers stand left and right,
	* and the land is remade from the next seed until there's a real hill (or building) between them that
	* they can't see over, so angle and power both matter.
	*
	* Each world adds its own twist: Forest trees, Desert sand that slides, Snow's slippery slopes and
	* ice blocks, and the City's tough buildings.
	*/
	function emptyLand() {
		return { cells: /* @__PURE__ */ new Uint8Array(57600) };
	}
	function copyLand(land) {
		return { cells: land.cells.slice() };
	}
	/** The cell at (col, row). Off the sides and above the top is air; below the bottom is solid floor. */
	function cellAt(land, col, row) {
		if (row >= 180) return 1;
		if (row < 0 || col < 0 || col >= 320) return 0;
		return land.cells[row * 320 + col];
	}
	/** Is there land at this point of the field (in pixels)? */
	function solidAt(land, x, y) {
		return cellAt(land, Math.floor(x / 3), Math.floor(y / 3)) !== 0;
	}
	/** The first solid row from the top in a column (ROWS if the column is empty). */
	function surfaceRow(land, col) {
		return solidFrom(land, col, 0);
	}
	/** The first solid row in a column at or below `row` (ROWS if there's none). */
	function solidFrom(land, col, row) {
		for (let r = row < 0 ? 0 : row; r < 180; r++) if (land.cells[r * 320 + col] !== 0) return r;
		return 180;
	}
	/**
	* Heights of the land's top edge (px above the bottom) at COLS + 1 points, by midpoint displacement:
	* each split moves the middle up or down by up to `scale`, and the scale shrinks by the decay each time.
	* Then, if it went past the top or bottom limit, it's squeezed in (not cut off, so peaks stay sharp),
	* and if its highest peak is too low, it's stretched up so it fills the screen like Scorched Earth's.
	*/
	function makeHeights(rng, style = LAND_STYLE.forest) {
		const n = 321;
		const h = new Float64Array(n);
		const lo = LAND_END_LOW * 540;
		h[0] = lo + rng.fraction() * 216;
		h[320] = lo + rng.fraction() * 216;
		const split = (a, b, scale) => {
			if (b - a < 2) return;
			const m = a + b >> 1;
			h[m] = (h[a] + h[b]) / 2 + (rng.fraction() * 2 - 1) * scale;
			split(a, m, scale * style.roughnessDecay);
			split(m, b, scale * style.roughnessDecay);
		};
		split(0, 320, style.startRoughness * 540);
		let min = h[0];
		let max = h[0];
		for (let i = 1; i < n; i++) {
			if (h[i] < min) min = h[i];
			if (h[i] > max) max = h[i];
		}
		const floorH = LAND_MIN_HEIGHT * 540;
		const topH = style.maxHeight * 540;
		const lowPeak = max < style.minPeak * 540;
		if (min < floorH || max > topH || lowPeak) {
			const newMin = min < floorH ? floorH : min;
			const k = max > min ? ((max > topH || lowPeak ? topH : max) - newMin) / (max - min) : 0;
			for (let i = 0; i < n; i++) h[i] = newMin + (h[i] - min) * k;
		}
		return h;
	}
	/** Fills each column from its height down to the bottom. */
	function landFromHeights(h) {
		const land = emptyLand();
		for (let c = 0; c < 320; c++) {
			const height = (h[c] + h[c + 1]) / 2;
			const top = 180 - Math.floor(height / 3);
			for (let r = top < 0 ? 0 : top; r < 180; r++) land.cells[r * 320 + c] = 1;
		}
		return land;
	}
	/** The first column an archer standing at x covers, and the last. */
	function archerCols(x) {
		return [Math.floor((x - 6) / 3), Math.floor((x + 6) / 3) - 1];
	}
	/** An archer standing on the land with their box starting at column c0. */
	function archerAt$1(c0, row) {
		return {
			x: c0 * 3 + 6,
			y: row * 3,
			health: 100,
			shield: 0,
			popped: false
		};
	}
	/** Makes a flat spot the archer's width at `row`: clears above it, and fills any gap below it with dirt. */
	function flatten(land, c0, row) {
		const w = 4;
		for (let c = c0; c < c0 + w; c++) for (let r = 0; r < 180; r++) {
			const i = r * 320 + c;
			if (r < row) land.cells[i] = 0;
			else if (land.cells[i] === 0) land.cells[i] = 1;
		}
	}
	/**
	* Picks a spot in one side's zone. Half the time the archer stays where they landed (a ledge or a
	* slope, flattened); the other half they walk downhill to the bottom of a dip, inside the zone.
	*/
	function pickSpot(land, rng, from, to) {
		let c = rng.range(from, to);
		if (rng.int(2) === 0) for (let guard = 0; guard < 320; guard++) {
			const here = surfaceRow(land, c + 1);
			const left = c > from ? surfaceRow(land, c) : -1;
			const right = c < to ? surfaceRow(land, c + 2) : -1;
			if (left > here && left >= right) c--;
			else if (right > here) c++;
			else break;
		}
		return c;
	}
	/** Puts the two archers on the land (left, then right) and flattens their spots. */
	function placeArchers(land, rng) {
		const left = pickSpot(land, rng, Math.floor(320 * ARCHER_ZONE_FROM), Math.floor(320 * ARCHER_ZONE_TO) - 4);
		const right = pickSpot(land, rng, 224, 297);
		const mid = (c) => surfaceRow(land, c + 2);
		const lRow = mid(left);
		const rRow = mid(right);
		flatten(land, left, lRow);
		flatten(land, right, rRow);
		return [archerAt$1(left, lRow), archerAt$1(right, rRow)];
	}
	/** Can the two archers see each other (hands to hands) in a straight line with no land in the way? */
	function canSee(land, a, b) {
		const ax = a.x, ay = a.y - 15, bx = b.x, by = b.y - 15;
		const dx = bx - ax, dy = by - ay;
		const n = Math.ceil(Math.sqrt(dx * dx + dy * dy));
		for (let i = 1; i < n; i++) if (solidAt(land, ax + dx * i / n, ay + dy * i / n)) return false;
		return true;
	}
	/** How many px the highest land between the archers rises above the higher archer's feet. */
	function hillRise(land, a, b) {
		const [l, r] = a.x < b.x ? [a, b] : [b, a];
		const from = archerCols(l.x)[1] + 1;
		const to = archerCols(r.x)[0] - 1;
		let top = 180;
		for (let c = from; c <= to; c++) {
			const s = surfaceRow(land, c);
			if (s < top) top = s;
		}
		return Math.min(l.y, r.y) - top * 3;
	}
	/**
	* Makes a round's land in a world from its seed, remaking it from the next seed until it's properly hilly.
	* The checks look at the land itself (with the City's buildings, which are part of it). The Forest's
	* trees and the Snow's ice blocks are added after the checks, so they never stand in for a real hill.
	*/
	function makeRoundLand(seed, world) {
		let last = null;
		for (let t = 0; t < 40; t++) {
			const rng = makeRandom(mixSeed(seed, t));
			const land = landFromHeights(makeHeights(rng, LAND_STYLE[world]));
			if (world === "city") addBuildings(land, rng);
			const archers = placeArchers(land, rng);
			if (world === "city") lowerBuildingsNear(land, archers);
			const passed = !canSee(land, archers[0], archers[1]) && hillRise(land, archers[0], archers[1]) >= 40;
			last = {
				land,
				archers,
				tries: t + 1,
				passed
			};
			if (passed) break;
		}
		const done = last;
		const extras = makeRandom(mixSeed(seed, 500 + done.tries));
		if (world === "forest") plantTrees(done.land, extras, done.archers);
		else if (world === "snow") placeIce(done.land, extras, done.archers);
		return done;
	}
	/** Is any column from c0 to c1 within `gap` cells of an archer's box? */
	function nearArcher(archers, c0, c1, gap) {
		for (const a of archers) {
			const [a0, a1] = archerCols(a.x);
			if (c1 >= a0 - gap && c0 <= a1 + gap) return true;
		}
		return false;
	}
	/** The highest and lowest ground (surface rows) across columns c0 to c1. */
	function groundSpan(land, c0, c1) {
		let hi = 180, lo = 0;
		for (let c = c0; c <= c1; c++) {
			const s = surfaceRow(land, c);
			if (s < hi) hi = s;
			if (s > lo) lo = s;
		}
		return [hi, lo];
	}
	/** Fills the air in column c from row `top` down to the first solid cell with `kind`. */
	function fillDown(land, c, top, kind) {
		for (let r = top < 0 ? 0 : top; r < 180 && land.cells[r * 320 + c] === 0; r++) land.cells[r * 320 + c] = kind;
	}
	/**
	* The City's buildings: a street of flat-roofed blocks with gaps between them, standing on the ground.
	* Their roofs are ledges an archer can stand on. Each column of a building reaches down to the ground,
	* so there's never a gap under one.
	*/
	function addBuildings(land, rng) {
		const topLimit = 180 - Math.floor(LAND_MAX_HEIGHT * 180);
		let c = rng.range(0, 8);
		while (c < 320) {
			const w = rng.range(10, 22);
			const h = rng.range(10, 50);
			const skip = rng.fraction() < BUILDING_SKIP;
			const c1 = c + w - 1 < 320 ? c + w - 1 : 319;
			if (!skip) {
				const [ground] = groundSpan(land, c, c1);
				const roof = ground - h < topLimit ? topLimit : ground - h;
				for (let col = c; col <= c1; col++) fillDown(land, col, roof, 4);
			}
			c = c1 + 1 + rng.range(0, 8);
		}
	}
	/** Cuts the buildings beside each archer down to a low wall (BUILDING_NEAR, BUILDING_NEAR_RISE). */
	function lowerBuildingsNear(land, archers) {
		for (const a of archers) {
			const [a0, a1] = archerCols(a.x);
			const lowest = Math.floor(a.y / 3) - 3;
			for (let c = a0 - 20 < 0 ? 0 : a0 - 20; c <= a1 + 20 && c < 320; c++) for (let r = 0; r < lowest; r++) if (land.cells[r * 320 + c] === 4) land.cells[r * 320 + c] = 0;
		}
	}
	/**
	* The Forest's trees: pine shapes standing on fairly level ground, kept away from the archers. Each
	* column of a tree reaches down to the ground, so a tree has no gaps under it.
	*/
	function plantTrees(land, rng, archers) {
		const want = rng.range(5, 8);
		let planted = 0;
		for (let tries = 0; tries < want * 6 && planted < want; tries++) {
			const half = rng.range(2, 4);
			const height = rng.range(12, 24);
			const c = rng.range(half, 319 - half);
			if (nearArcher(archers, c - half, c + half, 6)) continue;
			const [hi, lo] = groundSpan(land, c - half, c + half);
			if (hi >= 180 || lo - hi > half + 1) continue;
			const base = surfaceRow(land, c);
			for (let dx = -half; dx <= half; dx++) {
				const reach = half + 1 - (dx < 0 ? -dx : dx);
				fillDown(land, c + dx, base - Math.floor(height * reach / (half + 1)), 2);
			}
			planted++;
		}
	}
	/** The Snow's ice blocks: sitting on the ground, kept away from the archers. */
	function placeIce(land, rng, archers) {
		const want = rng.range(3, 6);
		let placed = 0;
		for (let tries = 0; tries < want * 6 && placed < want; tries++) {
			const w = rng.range(4, 8);
			const h = rng.range(3, 6);
			const c0 = rng.range(0, 320 - w);
			const c1 = c0 + w - 1;
			if (nearArcher(archers, c0, c1, 5)) continue;
			const [hi, lo] = groundSpan(land, c0, c1);
			if (hi >= 180 || lo - hi > 4) continue;
			for (let c = c0; c <= c1; c++) fillDown(land, c, hi - h, 3);
			placed++;
		}
	}
	/** The columns a circle covers, kept inside the field. */
	function circleCols(x, r) {
		const c0 = Math.floor((x - r) / 3);
		const c1 = Math.floor((x + r) / 3);
		return [c0 < 0 ? 0 : c0, c1 >= 320 ? 319 : c1];
	}
	/** The rows a circle covers, kept inside the field. */
	function circleRows(y, r) {
		const r0 = Math.floor((y - r) / 3);
		const r1 = Math.floor((y + r) / 3);
		return [r0 < 0 ? 0 : r0, r1 >= 180 ? 179 : r1];
	}
	/**
	* A blast at (x, y) of radius r: clears dirt and ice whose middle is within r px. Trees are easy to blast
	* away (TREE_BLAST_SCALE × r) and buildings are tough, so only a chip comes off (BUILDING_CHIP × r).
	* Returns the columns it reached.
	*/
	function carve(land, x, y, r) {
		const reach = r * TREE_BLAST_SCALE;
		const [c0, c1] = circleCols(x, reach);
		const [r0, r1] = circleRows(y, reach);
		const rr = r * r;
		const rt = reach * reach;
		const rb = r * BUILDING_CHIP * (r * BUILDING_CHIP);
		for (let row = r0; row <= r1; row++) {
			const cy = row * 3 + 3 / 2 - y;
			for (let col = c0; col <= c1; col++) {
				const i = row * 320 + col;
				const v = land.cells[i];
				if (v === 0) continue;
				const cx = col * 3 + 3 / 2 - x;
				if (cx * cx + cy * cy <= (v === 2 ? rt : v === 4 ? rb : rr)) land.cells[i] = 0;
			}
		}
		return [c0, c1];
	}
	/** Adds a ball of dirt of radius r at (x, y) (only into air). Returns the columns it touched. */
	function addDirt(land, x, y, r) {
		const [c0, c1] = circleCols(x, r);
		const [r0, r1] = circleRows(y, r);
		const rr = r * r;
		for (let row = r0; row <= r1; row++) {
			const cy = row * 3 + 3 / 2 - y;
			for (let col = c0; col <= c1; col++) {
				const cx = col * 3 + 3 / 2 - x;
				const i = row * 320 + col;
				if (cx * cx + cy * cy <= rr && land.cells[i] === 0) land.cells[i] = 1;
			}
		}
		return [c0, c1];
	}
	/** Does this kind of cell fall when there's nothing under it? Dirt and trees do; ice and buildings stay put. */
	function falls(kind) {
		return kind === 1 || kind === 2;
	}
	/**
	* Loose dirt falls: in each column from c0 to c1, any dirt (or tree) with a gap under it drops until it
	* lands. Ice and buildings stay put and hold up what's on them. Returns true if anything moved.
	*/
	function settle(land, c0, c1) {
		let moved = false;
		for (let c = c0 < 0 ? 0 : c0; c <= c1 && c < 320; c++) {
			let w = 179;
			for (let r = 179; r >= 0; r--) {
				const i = r * 320 + c;
				const v = land.cells[i];
				if (v === 0) continue;
				if (!falls(v)) {
					w = r - 1;
					continue;
				}
				if (r !== w) {
					land.cells[w * 320 + c] = v;
					land.cells[i] = 0;
					moved = true;
				}
				w--;
			}
		}
		return moved;
	}
	/** Is the cell (col, row) inside the box of an archer who's still in the round? */
	function inArcherCell(archers, col, row) {
		for (const a of archers) {
			if (a.popped) continue;
			const [a0, a1] = archerCols(a.x);
			if (col < a0 || col > a1) continue;
			const feet = Math.floor(a.y / 3);
			if (row >= feet - 8 && row < feet) return true;
		}
		return false;
	}
	/**
	* The Desert's sand slides: within SAND_REACH columns of what a blast touched, a column of sand that
	* stands more than SAND_MAX_STEP cells above a neighbour drops its top cell onto that neighbour, until
	* nothing more can slide (at most SAND_MAX_MOVES cells). Only sand (dirt) slides, never into an archer.
	* The Earth Shaker uses the same crumbling with its own reach, step and limit, in every world.
	* Returns how many cells moved.
	*/
	function slideSand(land, c0, c1, archers, reach = 12, maxStep = 2, maxMoves = SAND_MAX_MOVES) {
		const lo = c0 - reach < 0 ? 0 : c0 - reach;
		const hi = c1 + reach >= 320 ? 319 : c1 + reach;
		const top = new Int32Array(hi - lo + 1);
		for (let c = lo; c <= hi; c++) top[c - lo] = surfaceRow(land, c);
		let moves = 0;
		let moved = true;
		while (moved && moves < maxMoves) {
			moved = false;
			for (let c = lo; c <= hi && moves < maxMoves; c++) {
				const t = top[c - lo];
				if (t >= 180 || land.cells[t * 320 + c] !== 1) continue;
				let to = -1;
				let toTop = t + maxStep;
				if (c > lo && top[c - 1 - lo] > toTop) {
					to = c - 1;
					toTop = top[c - 1 - lo];
				}
				if (c < hi && top[c + 1 - lo] > toTop) {
					to = c + 1;
					toTop = top[c + 1 - lo];
				}
				if (to < 0 || inArcherCell(archers, to, toTop - 1)) continue;
				land.cells[t * 320 + c] = 0;
				land.cells[(toTop - 1) * 320 + to] = 1;
				top[c - lo] = solidFrom(land, c, t + 1);
				top[to - lo] = toTop - 1;
				moved = true;
				moves++;
			}
		}
		return moves;
	}
	/** Is there land (or the bottom of the field) right under the archer's feet? */
	function standing(land, a) {
		const row = Math.floor(a.y / 3);
		const [c0, c1] = archerCols(a.x);
		for (let c = c0; c <= c1; c++) if (cellAt(land, c, row) !== 0) return true;
		return false;
	}
	/**
	* Drops an archer with nothing under them until they land, and returns how many cells they fell.
	* Their feet stay on the cell grid. The caller turns the fall into damage (`fallDamage`).
	*/
	function dropArcher(land, a) {
		let fell = 0;
		while (!standing(land, a)) {
			a.y += 3;
			fell++;
		}
		return fell;
	}
	/** Is the archer's box at (x, y) inside the field and clear of land? */
	function boxClear(land, x, y) {
		const [c0, c1] = archerCols(x);
		if (c0 < 0 || c1 >= 320) return false;
		const feet = Math.floor(y / 3);
		for (let r = feet - 8; r < feet; r++) for (let c = c0; c <= c1; c++) if (cellAt(land, c, r) !== 0) return false;
		return true;
	}
	/** How many cells an archer at (x, y) would fall before landing. */
	function dropDepth(land, x, y) {
		return dropArcher(land, {
			x,
			y,
			health: 0,
			shield: 0,
			popped: false
		});
	}
	/**
	* Snow is slippery: an archer standing on a slope slides downhill, one cell at a time, falling as they
	* go, until they're on level ground, in a dip, against a wall or another archer, or SNOW_SLIDE_MAX
	* cells on. A step "downhill" is one that drops them at least a cell; if both ways do, the deeper one
	* wins (the left on a tie). Returns how far they slid and each drop on the way (for fall damage).
	*/
	function slideArcher(land, archers, i) {
		const a = archers[i];
		const drops = [];
		let slid = 0;
		for (; slid < 40; slid++) {
			let dir = 0;
			let deepest = 0;
			for (const d of [-1, 1]) {
				const nx = a.x + d * 3;
				if (!boxClear(land, nx, a.y)) continue;
				let blocked = false;
				for (let j = 0; j < archers.length; j++) {
					const b = archers[j];
					if (j !== i && !b.popped && Math.abs(b.x - nx) < 12 && Math.abs(b.y - a.y) < 24) blocked = true;
				}
				if (blocked) continue;
				const depth = dropDepth(land, nx, a.y);
				if (depth > deepest) {
					deepest = depth;
					dir = d;
				}
			}
			if (dir === 0) break;
			a.x += dir * 3;
			drops.push(dropArcher(land, a));
		}
		return {
			slid,
			drops
		};
	}
	/** True if a point (in px) is inside an archer's box. */
	function inArcherBox(a, x, y) {
		return x >= a.x - 6 && x < a.x + 6 && y >= a.y - 24 && y < a.y;
	}
	/** How many cells of fall count for damage. */
	function fallCells(fell) {
		return fell > 2 ? fell : 0;
	}
	//#endregion
	//#region shared/archery/damage.ts
	/**
	* Damage (docs/ARCHERY-PLAN.md, section 2). A blast's damage fades in a straight line from its
	* peak at the centre to nothing at its edge. A direct hit adds a small bonus. Shields take damage
	* first. One shot can never take more than MAX_SHOT_DAMAGE from one archer, which is less than a
	* full archer's health, so no single arrow is ever a knock-out. At 0 health an archer pops.
	*/
	/** Rounds half up to a whole number (exact everywhere). */
	function whole(n) {
		return Math.floor(n + .5);
	}
	/** How far (px) a point is from the nearest part of an archer's box (0 inside it). */
	function distanceToArcher(a, x, y) {
		const left = a.x - 6;
		const right = a.x + 6;
		const top = a.y - 24;
		const dx = x < left ? left - x : x > right ? x - right : 0;
		const dy = y < top ? top - y : y > a.y ? y - a.y : 0;
		return Math.sqrt(dx * dx + dy * dy);
	}
	/** A blast's damage to one archer: `peak` at the centre, fading to 0 at `radius`. */
	function blastDamage(a, x, y, radius, peak) {
		if (radius <= 0 || peak <= 0) return 0;
		const d = distanceToArcher(a, x, y);
		if (d >= radius) return 0;
		return whole(peak * (1 - d / radius));
	}
	/** Damage for a fall of this many cells (short steps are free, long falls are capped). */
	function fallDamage(cells) {
		const d = fallCells(cells) * 1;
		return d > 25 ? 25 : d;
	}
	/** One shot's total for one archer, kept to the most a shot may ever do. */
	function capShotDamage(total) {
		return total > 70 ? 70 : total < 0 ? 0 : total;
	}
	/**
	* Takes `amount` from the archer: shield first, the rest from health. At 0 health the archer pops.
	* Returns how much was actually taken (health plus shield).
	*/
	function hurt(a, amount) {
		if (a.popped || amount <= 0) return 0;
		const fromShield = amount < a.shield ? amount : a.shield;
		a.shield -= fromShield;
		const rest = amount - fromShield;
		const fromHealth = rest < a.health ? rest : a.health;
		a.health -= fromHealth;
		if (a.health <= 0) {
			a.health = 0;
			a.popped = true;
		}
		return fromShield + fromHealth;
	}
	//#endregion
	//#region shared/archery/gear.ts
	const SHIELDS = [
		{
			id: "wood",
			name: "Wooden Shield",
			does: "Soaks 40 damage, then breaks.",
			soak: 40,
			price: 50,
			level: 1
		},
		{
			id: "charm",
			name: "Wind Charm",
			does: "Soaks 30. Until it breaks, its wind lifts arrows that come down on you.",
			soak: 30,
			price: 75,
			level: 2
		},
		{
			id: "bubble",
			name: "Bubble Shield",
			does: "Soaks 60, and bounces away the first arrow that reaches it.",
			soak: 60,
			price: 125,
			level: 3
		}
	];
	const HELPERS = [{
		id: "apple",
		name: "Apple",
		does: "Eat it on your turn for +15 health.",
		price: 25,
		level: 1
	}, {
		id: "umbrella",
		name: "Umbrella",
		does: "Opens by itself when you fall, so the fall doesn't hurt.",
		price: 20,
		level: 1
	}];
	const BOWS = [
		{
			id: "starter",
			name: "Starter Bow",
			does: "Your trusty bow.",
			power: 1,
			wind: 1,
			price: 0
		},
		{
			id: "long",
			name: "Longbow",
			does: "10% more top power: reach the far side in a strong headwind.",
			power: 1.1,
			wind: 1,
			price: 150
		},
		{
			id: "recurve",
			name: "Recurve Bow",
			does: "Faster arrows that drift less in the wind.",
			power: 1.05,
			wind: .7,
			price: 200
		},
		{
			id: "hunter",
			name: "Hunter's Bow",
			does: "Shows what the wind will be next round.",
			power: 1,
			wind: 1,
			price: 125
		},
		{
			id: "golden",
			name: "Golden Bow",
			does: "Looks amazing. 10% more top power and a little less drift.",
			power: 1.1,
			wind: .85,
			price: 300
		}
	];
	const SHIELD_BY = new Map(SHIELDS.map((s) => [s.id, s]));
	const BOW_BY = new Map(BOWS.map((b) => [b.id, b]));
	new Map(HELPERS.map((h) => [h.id, h]));
	function shieldKind(id) {
		const s = SHIELD_BY.get(id);
		if (!s) throw new Error(`no shield called ${id}`);
		return s;
	}
	function bowKind(id) {
		return BOW_BY.get(id ?? "starter") ?? BOWS[0];
	}
	function isShieldId(id) {
		return typeof id === "string" && SHIELD_BY.has(id);
	}
	function isBowId(id) {
		return typeof id === "string" && BOW_BY.has(id);
	}
	//#endregion
	//#region shared/archery/shot.ts
	/**
	* Flies one arrow (docs/ARCHERY-PLAN.md, section 2): a fixed time step, gravity and wind, checked
	* against each archer's box and the land cells every step. It moves at most 2.5 px a step (full
	* power), less than one 3 px cell, so it can't skip through a thin wall.
	*
	* The path is only for drawing the flight. James (21 Oct 2026): no aiming help, so screens fade it
	* within half a second and never keep it on screen.
	*/
	/** A whole-number power kept to 0–100. */
	function clampPower(power) {
		const p = Math.floor(power);
		return p < 0 ? 0 : p > 100 ? 100 : p;
	}
	/** Where an archer's arrow starts, and how fast it's going (px, px/s). Their bow can add speed. */
	function launch(a, angle, power) {
		const d = clampAngle(angle);
		const dx = AIM_X[d];
		const dy = -AIM_Y[d];
		const speed = clampPower(power) * 6 * bowKind(a.bow).power;
		return {
			x: a.x + dx * 4,
			y: a.y - 15 + dy * 4,
			vx: dx * speed,
			vy: dy * speed
		};
	}
	/** The kind of land cell at a point of the field (in pixels). */
	function kindAt(land, x, y) {
		return cellAt(land, Math.floor(x / 3), Math.floor(y / 3));
	}
	/** Is this archer's Bubble Shield still able to bounce an arrow? */
	const bubbleUp = (a) => a.guard === "bubble" && !!a.bubble && a.shield > 0 && !a.popped;
	/** Is this archer's Wind Charm still working? */
	const charmUp = (a) => a.guard === "charm" && a.shield > 0 && !a.popped;
	/**
	* Flies an arrow from `start` until it hits an archer, the land or the bottom, leaves the sides, or runs
	* out of time (or splits, or runs out of range, as `opts` says). The shooter's own box only counts once the
	* arrow has left it (so a shot straight up can come down on its own archer). Popped archers don't stop arrows.
	*
	* Snow's ice blocks bounce an arrow once: it goes back to where it was a step before and flips the part of
	* its speed that ran into the ice (sideways, up-and-down, or both at a corner), keeping ICE_BOUNCE of its
	* speed. The second time it meets ice, it stops there like on any land.
	*
	* The other archer's shield can push back: a Wind Charm lifts and pushes away an arrow coming down near them,
	* and a Bubble Shield bounces the first arrow of the round that reaches it (this changes the archer: their
	* `bubble` is used up).
	*/
	function fly(land, archers, shooter, start, wind, opts = {}) {
		let { x, y, vx, vy } = start;
		const gravity = opts.gravity === false ? 0 : 300;
		const ax = wind * 6 * (opts.windScale ?? 1);
		const maxSteps = opts.maxSteps ?? 4800;
		const path = [x, y];
		let armed = opts.armed ?? !inArcherBox(archers[shooter], x, y);
		let canIce = opts.iceBounce ?? true;
		let bounce = null;
		const bubbles = [];
		let cutSteps = 0;
		const done = (kind, steps, archer = null) => {
			if (path[path.length - 2] !== x || path[path.length - 1] !== y) path.push(x, y);
			return {
				hit: {
					kind,
					x,
					y,
					archer,
					steps
				},
				bounce,
				path,
				end: {
					x,
					y,
					vx,
					vy
				},
				bubbles
			};
		};
		if (solidAt(land, x, y) && !opts.cut) return done("land", 0);
		for (let step = 1; step <= maxSteps; step++) {
			let axs = ax;
			let ays = gravity;
			if (vy > 0) for (let i = 0; i < archers.length; i++) {
				const a = archers[i];
				if (i === shooter) continue;
				if (charmUp(a) && y < a.y) {
					const dx = x - a.x;
					if (dx < 70 && dx > -70) {
						ays -= 350;
						axs += (dx > 0 || dx === 0 && vx >= 0 ? 1 : -1) * 250;
					}
				}
				if (opts.steer && !a.popped) {
					const tx = a.x - x;
					const ty = a.y - 12 - y;
					const d = Math.sqrt(tx * tx + ty * ty);
					if (d > 0 && d < 90) {
						axs += tx / d * OWL_PULL;
						ays += ty / d * OWL_PULL;
					}
				}
			}
			vx += axs * DT;
			vy += ays * DT;
			if (opts.apex && vy >= 0) return done("split", step);
			const px = x;
			const py = y;
			x += vx * DT;
			y += vy * DT;
			if (step % 4 === 0) path.push(x, y);
			if (x < -0 || x >= 960) return done("gone", step);
			if (y >= 540) {
				y = 540;
				return done("floor", step);
			}
			for (let i = 0; i < archers.length; i++) {
				const a = archers[i];
				if (a.popped) continue;
				if (i === shooter && !armed) {
					if (!inArcherBox(a, x, y)) armed = true;
					continue;
				}
				if (i !== shooter && bubbleUp(a)) {
					const cx = x - a.x;
					const cy = y - (a.y - 12);
					const d2 = cx * cx + cy * cy;
					if (d2 < 576) {
						const d = Math.sqrt(d2) || 1;
						const nx = cx / d;
						const ny = cy / d;
						const dot = vx * nx + vy * ny;
						if (dot < 0) {
							vx = (vx - 2 * dot * nx) * BUBBLE_KEEP;
							vy = (vy - 2 * dot * ny) * BUBBLE_KEEP;
						}
						a.bubble = false;
						x = px;
						y = py;
						bubbles.push([
							x,
							y,
							step
						]);
						path.push(x, y);
						continue;
					}
				}
				if (inArcherBox(a, x, y)) return done("archer", step, i);
			}
			if (step === maxSteps && opts.maxSteps !== void 0) return done("spent", step);
			if (!solidAt(land, x, y)) continue;
			const kind = kindAt(land, x, y);
			if (opts.cut && kind !== 3 && kind !== 4 && kind !== 0) {
				if (cutSteps++ >= (opts.cutMost ?? 0)) return done("land", step);
				opts.cut(x, y);
				continue;
			}
			if (!canIce || kind !== 3) return done("land", step);
			const side = solidAt(land, x, py);
			const top = solidAt(land, px, y);
			if (side || !top) vx = -vx;
			if (top || !side) vy = -vy;
			vx *= ICE_BOUNCE;
			vy *= ICE_BOUNCE;
			x = px;
			y = py;
			canIce = false;
			bounce = [x, y];
			path.push(x, y);
		}
		return done(opts.maxSteps !== void 0 ? "spent" : "timeout", maxSteps);
	}
	//#endregion
	//#region shared/archery/effects.ts
	/**
	* What every arrow does (docs/ARCHERY-PLAN.md, section 4): its flight and what happens where it lands.
	* `runArrow` plays one shot's arrow on the round's land and archers, adding up the raw damage each archer
	* takes; `fight.ts` then lets dirt fall, archers fall, caps the damage and applies it.
	*
	* Same rules as the rest of the engine: only + − × ÷, square root and floor, no Math.random, so a replay
	* on the server gives exactly the same result. Each arrow is one small function.
	*/
	const WIND_OF = (w) => w.round.wind;
	function touch(w, [a, b]) {
		if (a < w.c0) w.c0 = a;
		if (b > w.c1) w.c1 = b;
	}
	function note(w, e) {
		if (w.events) w.events.push(e);
	}
	/** A blast at (x, y): hurts archers within `radius` (fading from `peak`), and clears the land unless `carveIt` is false. */
	function blast(w, t, x, y, radius, peak, carveIt = true) {
		for (let i = 0; i < w.archers.length; i++) {
			const a = w.archers[i];
			if (a.popped) continue;
			if (i === w.shooter && w.spareShooter) continue;
			const d = blastDamage(a, x, y, radius, peak);
			w.raw[i] += d;
			if (d > 0 && w.arrow.id === "glass" && i !== w.shooter) w.stabbed[i] = true;
		}
		if (carveIt && radius > 0) touch(w, carve(w.land, x, y, radius));
		note(w, {
			k: "blast",
			t,
			x,
			y,
			r: radius,
			carve: carveIt
		});
	}
	function bonus(w, hit) {
		if (hit.kind !== "archer" || hit.archer === null) return;
		if (w.archers[hit.archer].popped) return;
		w.raw[hit.archer] += 10;
		if (w.arrow.id === "glass" && hit.archer !== w.shooter) w.stabbed[hit.archer] = true;
	}
	const landed = (h) => h.kind === "land" || h.kind === "archer" || h.kind === "floor";
	/** Flies a part of the shot, notes it for drawing, and returns it. The first flight is the main one. */
	function flight(w, t, start, opts, part) {
		const a = w.archers[w.shooter];
		const f = fly(w.land, w.archers, w.shooter, start, WIND_OF(w), {
			windScale: bowKind(a.bow).wind,
			...opts
		});
		if (part === "main") {
			w.hit = f.hit;
			w.bounce = f.bounce;
			w.path = f.path;
			if (f.hit.kind === "land" && f.hit.steps <= 12) w.spareShooter = true;
		}
		if (w.events) {
			note(w, {
				k: "fly",
				t,
				path: f.path,
				part
			});
			if (f.bounce) note(w, {
				k: "bounce",
				t: t + stepOfPoint(f.path, f.bounce),
				x: f.bounce[0],
				y: f.bounce[1],
				what: "ice"
			});
			for (const [x, y, s] of f.bubbles) note(w, {
				k: "bounce",
				t: t + s,
				x,
				y,
				what: "bubble"
			});
		}
		return f;
	}
	/** Roughly when a flight passed a point of its path (for drawing only). */
	function stepOfPoint(path, [x, y]) {
		for (let i = 0; i < path.length; i += 2) if (path[i] === x && path[i + 1] === y) return i / 2 * 4;
		return 0;
	}
	/** The normal landing: one blast of the arrow's size where it hit, plus the direct-hit bonus. */
	function burst(w, t, hit, radius = w.arrow.blastRadius, peak = w.arrow.peakDamage) {
		if (!landed(hit) && hit.kind !== "spent") return;
		blast(w, t, hit.x, hit.y, radius, peak);
		bonus(w, hit);
	}
	function plain(w, start, opts = {}) {
		const f = flight(w, 0, start, opts, "main");
		burst(w, f.hit.steps, f.hit);
	}
	/** Arrow Rain: splits at the top of its flight into RAIN_PIECES small arrows, spread sideways. */
	function rain(w, start) {
		const f = flight(w, 0, start, { apex: true }, "main");
		if (f.hit.kind !== "split") {
			burst(w, f.hit.steps, f.hit);
			return;
		}
		const t0 = f.hit.steps;
		const mid = 2;
		for (let k = 0; k < 5; k++) {
			const piece = flight(w, t0, {
				x: f.end.x,
				y: f.end.y,
				vx: f.end.vx + (k - mid) * 28,
				vy: f.end.vy
			}, { armed: true }, "child");
			if (k === mid) w.hit = {
				...piece.hit,
				steps: t0 + piece.hit.steps
			};
			burst(w, t0 + piece.hit.steps, piece.hit);
		}
	}
	/** Rolling Log: lands, then rolls along the land, bursting in a dip, against a wall, or at an archer. */
	function log(w, start) {
		const f = flight(w, 0, start, {}, "main");
		const hit = f.hit;
		if (hit.kind !== "land") {
			burst(w, hit.steps, hit);
			return;
		}
		let col = clampCol(Math.floor(hit.x / 3));
		let top = solidBelow(w.land, col, Math.floor(hit.y / 3) - 1);
		const left = surfaceAt(w.land, col - 1, top);
		const right = surfaceAt(w.land, col + 1, top);
		let dir = right > left ? 1 : left > right ? -1 : f.end.vx >= 0 ? 1 : -1;
		let speed = 4 + Math.floor((f.end.vx < 0 ? -f.end.vx : f.end.vx) / 40);
		const path = [col * 3 + 3 / 2, top * 3];
		let at = {
			kind: "land",
			x: col * 3 + 3 / 2,
			y: top * 3,
			archer: null,
			steps: hit.steps
		};
		for (let n = 0; n < 320 && speed > 0; n++) {
			const next = col + dir;
			if (next < 0 || next >= 320) break;
			if (cellAt(w.land, next, top - 1) !== 0 && cellAt(w.land, next, top - 2) !== 0) break;
			const nt = solidBelow(w.land, next, top - 2);
			if (nt >= 180) break;
			speed += nt - top - LOG_FRICTION;
			if (speed > 30) speed = 30;
			col = next;
			top = nt;
			const x = col * 3 + 3 / 2;
			const y = top * 3;
			path.push(x, y);
			at = {
				kind: "land",
				x,
				y,
				archer: null,
				steps: hit.steps + (path.length / 2 - 1) * 4
			};
			const struck = archerAt(w, x, y - 4);
			if (struck !== null) {
				at = {
					...at,
					kind: "archer",
					archer: struck
				};
				break;
			}
		}
		if (at.kind === "land") {
			const way = downhill(w.land, col, top);
			for (let n = 0; way !== 0 && n < 320; n++) {
				const c = col + way;
				if (c < 0 || c >= 320 || cellAt(w.land, c, top - 1) !== 0) break;
				const nt = solidBelow(w.land, c, top - 1);
				if (nt >= 180) break;
				col = c;
				top = nt;
				const x = col * 3 + 3 / 2;
				const y = top * 3;
				path.push(x, y);
				at = {
					kind: "land",
					x,
					y,
					archer: null,
					steps: hit.steps + (path.length / 2 - 1) * 4
				};
				const struck = archerAt(w, x, y - 4);
				if (struck !== null) {
					at = {
						...at,
						kind: "archer",
						archer: struck
					};
					break;
				}
			}
		}
		note(w, {
			k: "roll",
			t: hit.steps,
			path
		});
		burst(w, at.steps, at);
	}
	/** Mole Arrow: digs a tunnel straight down from where it lands. */
	function mole(w, start) {
		const f = flight(w, 0, start, {}, "main");
		const hit = digFrom(w, f.hit);
		if (!hit) {
			burst(w, f.hit.steps, f.hit);
			return;
		}
		bonus(w, f.hit);
		const path = [];
		let y = hit.y;
		for (let d = 0; d <= 96; d += 3) {
			y = hit.y + d;
			touch(w, carve(w.land, hit.x, y, 7));
			path.push(hit.x, y);
		}
		note(w, {
			k: "dig",
			t: hit.steps,
			path,
			r: 7
		});
		blast(w, hit.steps + path.length / 2 * 4, hit.x, y, w.arrow.blastRadius, w.arrow.peakDamage);
	}
	/** Sneaky Mole: lands, tunnels toward the other archer, and pops up under them. */
	function sneaky(w, start) {
		const f = flight(w, 0, start, {}, "main");
		const hit = digFrom(w, f.hit);
		const target = otherArcher(w);
		if (!hit || target === null) {
			burst(w, f.hit.steps, f.hit);
			return;
		}
		const a = w.archers[target];
		let tx = a.x - hit.x;
		let ty = a.y + 4 - hit.y;
		const d = Math.sqrt(tx * tx + ty * ty);
		if (d > 150) {
			tx = tx / d * 150;
			ty = ty / d * 150;
		}
		const n = Math.floor((d > 150 ? 150 : d) / 3);
		const path = [hit.x, hit.y];
		for (let k = 1; k <= n; k++) {
			const x = hit.x + tx * k / (n || 1);
			const y = hit.y + ty * k / (n || 1);
			touch(w, carve(w.land, x, y, 5));
			path.push(x, y);
		}
		const ex = hit.x + tx;
		const ey = hit.y + ty;
		note(w, {
			k: "dig",
			t: hit.steps,
			path,
			r: 5
		});
		blast(w, hit.steps + path.length / 2 * 4, ex, ey, w.arrow.blastRadius, w.arrow.peakDamage);
	}
	/** Skipping Arrow: lands, then hops forward twice, a bigger blast each time. */
	function skip(w, start) {
		let f = flight(w, 0, start, {}, "main");
		let t = 0;
		for (let k = 0; k < SKIP_BLASTS.length; k++) {
			const hit = f.hit;
			t += hit.steps;
			const { r, peak } = SKIP_BLASTS[k];
			burst(w, t, hit, r, peak);
			if (hit.kind !== "land" || k === SKIP_BLASTS.length - 1) return;
			const vx = f.end.vx * SKIP_KEEP_VX;
			const sideways = vx >= 0 ? vx < 60 ? 60 : vx : vx > -60 ? -60 : vx;
			const up = f.end.vy * SKIP_UP;
			const vy = -(up > 120 ? up : 120);
			f = flight(w, t, {
				x: hit.x,
				y: hit.y - 3,
				vx: sideways,
				vy
			}, { armed: true }, "hop");
		}
	}
	/** Mud Ball: a big ball of dirt where it lands (it settles into a heap). */
	function mud(w, start) {
		const hit = flight(w, 0, start, {}, "main").hit;
		if (!landed(hit)) return;
		touch(w, addDirt(w.land, hit.x, hit.y, w.arrow.blastRadius));
		note(w, {
			k: "dirt",
			t: hit.steps,
			x: hit.x,
			y: hit.y,
			r: w.arrow.blastRadius
		});
	}
	/** Sticky Goo: a splash with no crater, then a puddle that runs into the dip and stays a few turns. */
	function goo(w, start) {
		const hit = flight(w, 0, start, {}, "main").hit;
		if (!landed(hit)) return;
		blast(w, hit.steps, hit.x, hit.y, w.arrow.blastRadius, w.arrow.peakDamage, false);
		bonus(w, hit);
		const puddle = pool(w.land, clampCol(Math.floor(hit.x / 3)));
		if (puddle) {
			w.puddles.push(puddle);
			note(w, {
				k: "goo",
				t: hit.steps,
				puddle
			});
		}
	}
	/** Earth Shaker: a small blast, then the land around crumbles and archers on slopes tumble. */
	function shaker(w, start) {
		const hit = flight(w, 0, start, {}, "main").hit;
		if (!landed(hit)) return;
		burst(w, hit.steps, hit);
		const c = clampCol(Math.floor(hit.x / 3));
		const from = c - 45 < 0 ? 0 : c - 45;
		const to = c + 45 >= 320 ? 319 : c + 45;
		w.shaken = [from, to];
		touch(w, [from, to]);
		note(w, {
			k: "shake",
			t: hit.steps,
			x: hit.x,
			y: hit.y,
			reach: 135
		});
	}
	/** Firework Arrow: five pops around where it lands, one after another. */
	function firework(w, start) {
		const hit = flight(w, 0, start, {}, "main").hit;
		if (!landed(hit)) return;
		bonus(w, hit);
		FIREWORK_POPS.forEach(([dx, dy], k) => blast(w, hit.steps + k * 14, hit.x + dx, hit.y + dy, w.arrow.blastRadius, w.arrow.peakDamage));
	}
	/** Crossbow Bolt: dead straight with no drop and no wind, cutting through dirt, popping at the end of its range. */
	function bolt(w) {
		const a = w.archers[w.shooter];
		const d = clampAngle(w.shot.angle);
		const dx = AIM_X[d];
		const dy = -AIM_Y[d];
		const range = 60 + clampPower(w.shot.power) * BOLT_RANGE_PER;
		const start = {
			x: a.x + dx * 4,
			y: a.y - 15 + dy * 4,
			vx: dx * 600,
			vy: dy * 600
		};
		const steps = Math.floor(range / (600 * DT));
		const cuts = [];
		let cutAt = -1;
		const f = flight(w, 0, start, {
			gravity: false,
			windScale: 0,
			maxSteps: steps,
			iceBounce: false,
			cutMost: Math.floor(90 / (600 * DT)),
			cut: (x, y) => {
				touch(w, carve(w.land, x, y, BOLT_CUT_RADIUS));
				if (w.events) {
					if (cutAt < 0) cutAt = Math.round(Math.sqrt((x - start.x) * (x - start.x) + (y - start.y) * (y - start.y)) / (600 * DT));
					cuts.push(x, y);
				}
			}
		}, "main");
		if (cuts.length) note(w, {
			k: "dig",
			t: cutAt,
			path: cuts,
			r: BOLT_CUT_RADIUS,
			every: 1,
			quiet: true
		});
		burst(w, f.hit.steps, f.hit);
	}
	/** Plays the shot's arrow: its flight and its landing (each arrow's own way). */
	function runArrow(w) {
		const a = w.archers[w.shooter];
		const start = launch(a, w.shot.angle, w.shot.power);
		switch (w.arrow.id) {
			case "rain": return rain(w, start);
			case "log": return log(w, start);
			case "mole": return mole(w, start);
			case "sneaky": return sneaky(w, start);
			case "skip": return skip(w, start);
			case "mud": return mud(w, start);
			case "goo": return goo(w, start);
			case "shaker": return shaker(w, start);
			case "firework": return firework(w, start);
			case "bolt": return bolt(w);
			case "owl": return plain(w, start, { steer: true });
			default: return plain(w, start);
		}
	}
	/** A new piece of shot work for `shooter` in the round. */
	function newWork(round, shooter, shot, keep) {
		return {
			round,
			land: round.land,
			archers: round.archers,
			shooter,
			shot,
			arrow: arrowKind(shot.arrow),
			raw: round.archers.map(() => 0),
			c0: Infinity,
			c1: -Infinity,
			hit: null,
			bounce: null,
			path: [],
			events: keep ? [] : null,
			spareShooter: false,
			puddles: [],
			shaken: null,
			stabbed: round.archers.map(() => false)
		};
	}
	/**
	* After the dirt has fallen: an Earth Shaker's cliffs crumble into slopes. Returns which archers stand in
	* the shaken land (fight.ts makes them tumble down any slope, like on the Snow's slippery slopes).
	*/
	function shake(w) {
		const tumble = w.archers.map(() => false);
		if (!w.shaken) return tumble;
		const [from, to] = w.shaken;
		slideSand(w.land, from, to, w.archers, 0, 1, SHAKER_MOVES);
		for (let i = 0; i < w.archers.length; i++) {
			const a = w.archers[i];
			if (a.popped) continue;
			const [a0, a1] = archerCols(a.x);
			tumble[i] = !(a1 < from || a0 > to);
		}
		return tumble;
	}
	/** Where a digging arrow starts digging: where it hit the land, or under the feet of the archer it hit. Null if neither. */
	function digFrom(w, hit) {
		if (hit.kind === "land") return hit;
		if (hit.kind === "archer" && hit.archer !== null) return {
			...hit,
			x: w.archers[hit.archer].x,
			y: w.archers[hit.archer].y + 1
		};
		return null;
	}
	const clampCol = (c) => c < 0 ? 0 : c >= 320 ? 319 : c;
	/** The first solid row in column `col` at or below `row` (ROWS if none). */
	function solidBelow(land, col, row) {
		for (let r = row < 0 ? 0 : row; r < 180; r++) if (cellAt(land, col, r) !== 0) return r;
		return 180;
	}
	/** The ground row a roller would sit on in a column, starting from a row near `top` (−1 off the field). */
	function surfaceAt(land, col, top) {
		if (col < 0 || col >= 320) return -1;
		return solidBelow(land, col, top - 2);
	}
	/** LOG_LOOK columns ahead: which way the land first goes down from (col, top), before it goes up (0 if neither). */
	const LOG_LOOK = 8;
	function downhill(land, col, top) {
		let best = 0;
		let bestK = 9;
		for (const d of [1, -1]) for (let k = 1; k <= LOG_LOOK; k++) {
			const c = col + d * k;
			if (c < 0 || c >= 320 || cellAt(land, c, top - 1) !== 0) break;
			const nt = solidBelow(land, c, top - 1);
			if (nt === top) continue;
			if (nt > top && nt < 180 && k < bestK) {
				best = d;
				bestK = k;
			}
			break;
		}
		return best;
	}
	/** The other archer still in the round (null if none). */
	function otherArcher(w) {
		for (let i = 0; i < w.archers.length; i++) if (i !== w.shooter && !w.archers[i].popped) return i;
		return null;
	}
	/** Which archer (still in the round) has a box at this point, if any. */
	function archerAt(w, x, y) {
		for (let i = 0; i < w.archers.length; i++) {
			const a = w.archers[i];
			if (a.popped) continue;
			if (x >= a.x - 8 && x <= a.x + 8 && y >= a.y - 24 && y <= a.y + 3) return i;
		}
		return null;
	}
	/**
	* Where Sticky Goo pools: it runs downhill from column `c` (at most GOO_RUN columns) to the bottom of the
	* dip, then fills it up to GOO_CELLS cells, rising at most GOO_MAX_RISE rows. Null if there's no ground.
	*/
	function pool(land, c) {
		let col = c;
		let top = surfaceRow(land, col);
		if (top >= 180) return null;
		for (let n = 0; n < 60; n++) {
			const l = col > 0 ? surfaceRow(land, col - 1) : -1;
			const r = col < 319 ? surfaceRow(land, col + 1) : -1;
			if (l > top && l >= r && l < 180) {
				col--;
				top = l;
			} else if (r > top && r < 180) {
				col++;
				top = r;
			} else break;
		}
		let level = top;
		let c0 = col;
		let c1 = col;
		let cells = 0;
		for (let rise = 1; rise <= 8 && cells < 70; rise++) {
			const lv = top - rise;
			let n0 = c0;
			let n1 = c1;
			while (n0 > 0 && surfaceRow(land, n0 - 1) > lv && n1 - n0 < 30) n0--;
			while (n1 < 319 && surfaceRow(land, n1 + 1) > lv && n1 - n0 < 30) n1++;
			if (n1 - n0 + 1 > 30) break;
			level = lv;
			c0 = n0;
			c1 = n1;
			cells = 0;
			for (let k = c0; k <= c1; k++) cells += surfaceRow(land, k) - level;
		}
		if (level === top) {
			c0 = col - 6 < 0 ? 0 : col - 6;
			c1 = col + 6 >= 320 ? 319 : col + 6;
			level = top - 1;
		}
		return {
			c0,
			c1,
			level,
			shots: 4
		};
	}
	/** Is this archer standing in the puddle? */
	function inPuddle(p, a) {
		if (a.popped) return false;
		const [a0, a1] = archerCols(a.x);
		if (a1 < p.c0 || a0 > p.c1) return false;
		return Math.floor(a.y / 3) > p.level;
	}
	//#endregion
	//#region shared/archery/fight.ts
	/**
	* Turns, rounds and fights (docs/ARCHERY-PLAN.md, section 2). A fight is a seed, its setup (the world
	* and what each player brought), and a list of shots. `playFight` plays them all and gives the whole
	* result: every shot's landing, the damage, who won each round and the fight, and which arrows each
	* player used. The server replays fights with exactly this (Stage 4) to count the arrows used.
	*
	* Players take turns. Each round has fresh land and new wind from the seed (the wind stays the same
	* all round), and the first turn swaps each round (player 0 starts round 1). A round ends when one
	* archer is left (both popping at once is a draw), or after MAX_SHOTS_PER_ROUND, when more health
	* wins. First to win ROUNDS_TO_WIN rounds wins the fight; a classmate fight (`setup.oneRound`) is one round only.
	* A classmate's turn the timer used up is a shot with `pass` (nothing flies, but the turn still ends).
	*
	* Screens and bots play a fight one shot at a time with `startFight` and `takeShot`, which is exactly
	* what `playFight` does, so they always agree with a replay.
	*/
	const copyArcher = (a) => ({ ...a });
	/** The seed for a round's land, and its wind (each world has its own wind range). */
	function roundSeeds(seed, index, world) {
		const landSeed = mixSeed(seed, 1e3 + index);
		const most = WORLD_WIND_MAX[world];
		return {
			landSeed,
			wind: makeRandom(mixSeed(seed, 2e3 + index)).range(-most, most)
		};
	}
	/**
	* Starts round `index` of a fight, with the bow each archer brought. A shield lasts the whole fight: it
	* starts full, and later rounds carry on with what was left of it at the end of the last round (`carry`),
	* Bubble bounce and all, so shields soak and then break. `used` is what each player has used so far in
	* the fight (for the Umbrellas they have left).
	*/
	function newRound(seed, index, setup, used = [{}, {}], carry = null) {
		const { landSeed, wind } = roundSeeds(seed, index, setup.world);
		const { land, archers } = makeRoundLand(landSeed, setup.world);
		for (let i = 0; i < 2; i++) {
			const p = setup.players[i];
			const a = archers[i];
			const guard = p.shield && isShieldId(p.shield) ? p.shield : null;
			a.guard = guard;
			a.shield = !guard ? 0 : carry ? carry[i].shield : shieldKind(guard).soak;
			a.bubble = guard === "bubble" && (carry ? !!carry[i].bubble : true);
			a.bow = p.bow && isBowId(p.bow) ? p.bow : "starter";
			a.shardsBy = -1;
			a.umbrellas = Math.max(0, (p.quiver.umbrella ?? 0) - (used[i].umbrella ?? 0));
		}
		return {
			world: setup.world,
			index,
			landSeed,
			wind,
			land,
			archers,
			turn: index % 2,
			shots: 0,
			winner: null,
			goo: []
		};
	}
	/**
	* Plays one shot by `player` in the round (changing the round's land and archers): an Apple first if they
	* eat one, the arrow's flight and landing (each arrow's own way, in effects.ts), loose dirt falling (and the
	* Desert's sand sliding, and an Earth Shaker's cliffs crumbling), archers falling (an Umbrella stops a fall
	* hurting; on the Snow, or shaken loose, they slide down slopes), then the damage, at most MAX_SHOT_DAMAGE
	* per archer. Then the end of the turn: Sticky Goo hurts anyone standing in it, and Glass shards in the
	* shooter either break (they hit back) or pop them. Doesn't change whose turn it is.
	*/
	function playShot(round, player, shot, keepPath = false) {
		const { land, archers } = round;
		const me = archers[player];
		const pass = shot.pass === true;
		let apple = 0;
		if (!pass && shot.apple && !me.popped) {
			apple = Math.min(15, 100 - me.health);
			me.health += apple;
		}
		const w = pass ? null : newWork(round, player, shot, keepPath);
		if (w) runArrow(w);
		const raw = w ? w.raw : [0, 0];
		if (w && w.c1 >= w.c0) {
			settle(land, w.c0, w.c1);
			if (round.world === "desert") slideSand(land, w.c0, w.c1, archers);
		}
		const tumble = w ? shake(w) : [false, false];
		if (w?.shaken) settle(land, w.shaken[0], w.shaken[1]);
		const fell = [0, 0];
		const slid = [0, 0];
		const umbrella = [false, false];
		for (let i = 0; w && i < archers.length; i++) {
			const a = archers[i];
			if (a.popped) continue;
			fell[i] = dropArcher(land, a);
			let fall = fallDamage(fell[i]);
			if (round.world === "snow" || tumble[i]) {
				const slide = slideArcher(land, archers, i);
				slid[i] = slide.slid;
				for (const d of slide.drops) {
					fell[i] += d;
					fall += fallDamage(d);
				}
			}
			if (fall > 0 && (a.umbrellas ?? 0) > 0) {
				a.umbrellas = (a.umbrellas ?? 0) - 1;
				umbrella[i] = true;
				fall = 0;
			}
			raw[i] += fall;
		}
		const damage = [0, 0];
		for (let i = 0; i < archers.length; i++) damage[i] = hurt(archers[i], capShotDamage(raw[i]));
		/** What the shot itself did (before goo), for "did they hit back?". */
		const struck = [damage[0], damage[1]];
		const goo = [0, 0];
		const puddles = [...round.goo, ...w ? w.puddles : []];
		for (let i = 0; i < archers.length; i++) if (puddles.some((p) => inPuddle(p, archers[i]))) {
			goo[i] = hurt(archers[i], 8);
			damage[i] += goo[i];
		}
		round.goo = puddles.map((p) => ({
			...p,
			shots: p.shots - 1
		})).filter((p) => p.shots > 0);
		let glass = null;
		let sting = 0;
		const by = me.shardsBy ?? -1;
		if (by >= 0 && !me.popped) {
			if (archers[by].popped) glass = "broke";
			else if (struck[by] > 0) {
				glass = "broke";
				sting = hurt(me, 12);
			} else {
				glass = "popped";
				sting = me.health;
				me.health = 0;
				me.popped = true;
			}
			damage[player] += sting;
			me.shardsBy = -1;
		} else if (by >= 0) me.shardsBy = -1;
		for (let i = 0; w && i < archers.length; i++) if (w.stabbed[i] && !archers[i].popped) archers[i].shardsBy = player;
		round.shots++;
		const hit = w?.hit ?? {
			kind: "timeout",
			x: me.x,
			y: me.y,
			archer: null,
			steps: 0
		};
		const record = {
			round: round.index,
			player,
			shot: { ...shot },
			wind: round.wind,
			hit,
			bounce: w ? w.bounce : null,
			damage,
			fell,
			slid,
			after: [copyArcher(archers[0]), copyArcher(archers[1])],
			apple,
			umbrella,
			goo,
			glass,
			sting
		};
		if (keepPath) {
			record.path = w ? w.path : [];
			record.events = w?.events ?? [];
		}
		return record;
	}
	/** Who won the round so far: null while it's still going. */
	function roundWinner(round) {
		const [a, b] = round.archers;
		if (a.popped && b.popped) return "draw";
		if (a.popped) return 1;
		if (b.popped) return 0;
		if (round.shots >= 60) {
			const ha = a.health + a.shield, hb = b.health + b.shield;
			return ha > hb ? 0 : hb > ha ? 1 : "draw";
		}
		return null;
	}
	/** Why a shot can't be played, or null if it's fine. `used` is what the player has already used. */
	function shotProblem(shot, setup, player, used) {
		if (!shot || typeof shot !== "object") return "not a shot";
		if (shot.pass === true) return null;
		if (!Number.isInteger(shot.angle) || shot.angle < 0 || shot.angle > 180) return "angle must be a whole number from 0 to 180";
		if (!Number.isInteger(shot.power) || shot.power < 0 || shot.power > 100) return "power must be a whole number from 0 to 100";
		if (!isArrowId(shot.arrow)) return "no such arrow";
		const arrow = arrowKind(shot.arrow);
		if (!usable(arrow)) return `${arrow.name} can't be used yet`;
		if (shot.apple !== void 0 && typeof shot.apple !== "boolean") return "apple must be true or false";
		if (shot.apple && (used.apple ?? 0) >= (setup.players[player].quiver.apple ?? 0)) return "no Apples left";
		if (arrow.unlimited) return null;
		const have = setup.players[player].quiver[shot.arrow] ?? 0;
		if ((used[shot.arrow] ?? 0) >= have) return `no ${arrow.name} left`;
		return null;
	}
	function startFight(seed, setup) {
		return {
			seed,
			setup,
			round: newRound(seed, 0, setup),
			records: [],
			rounds: [],
			roundWins: [0, 0],
			used: [{}, {}],
			winner: null
		};
	}
	/** Plays the next shot of the fight (by whoever's turn it is), and starts the next round if this one ended. */
	function takeShot(run, shot, keepPath = false) {
		if (run.winner !== null) return {
			problem: "a shot after the fight ended",
			record: null,
			ended: null
		};
		const round = run.round;
		const player = round.turn;
		const problem = shotProblem(shot, run.setup, player, run.used[player]);
		if (problem) return {
			problem,
			record: null,
			ended: null
		};
		const record = playShot(round, player, shot, keepPath);
		run.records.push(record);
		const used = run.used[player];
		if (!shot.pass && !arrowKind(shot.arrow).unlimited) used[shot.arrow] = (used[shot.arrow] ?? 0) + 1;
		if (!shot.pass && shot.apple) used.apple = (used.apple ?? 0) + 1;
		for (let i = 0; i < 2; i++) if (record.umbrella[i]) run.used[i].umbrella = (run.used[i].umbrella ?? 0) + 1;
		const w = roundWinner(round);
		if (w === null) {
			round.turn = 1 - player;
			return {
				problem: null,
				record,
				ended: null
			};
		}
		round.winner = w;
		run.rounds.push({
			index: round.index,
			landSeed: round.landSeed,
			wind: round.wind,
			winner: w,
			shots: round.shots
		});
		if (w !== "draw") run.roundWins[w]++;
		if (run.setup.oneRound) run.winner = w;
		else if (run.roundWins[0] >= 2) run.winner = 0;
		else if (run.roundWins[1] >= 2) run.winner = 1;
		else if (run.rounds.length >= 5) run.winner = run.roundWins[0] > run.roundWins[1] ? 0 : run.roundWins[1] > run.roundWins[0] ? 1 : "draw";
		else run.round = newRound(run.seed, round.index + 1, run.setup, run.used, round.archers);
		return {
			problem: null,
			record,
			ended: round
		};
	}
	/** Whose turn it is in a fight that's still going (null once it's over). */
	function nextPlayer(run) {
		return run.winner === null ? run.round.turn : null;
	}
	//#endregion
	//#region shared/archery/bot.ts
	/**
	* Archery Challenge's bots (docs/ARCHERY-PLAN.md, section 6). Pure functions: a bot gets the fight so
	* far (seed, setup, shots) and picks the next shot for whoever's turn it is. It only uses the fight's
	* own seeded random numbers, so the same fight always gets the same bot shot (and a replay agrees).
	*
	* - Easy: an angle that looks like it gets over the hill (50–65°, with its own lean for the round),
	*   a guessed power first, then walks its power towards the target (too far → less, too short →
	*   more), with big wobble (±8 power, ±5°) that settles a little as the round goes on. It ignores the
	*   wind (short at full power → it aims flatter).
	* - Medium: works out the power for a 45–60° shot with no wind, picking (by sums, not by flying) the
	*   flattest angle whose arc clears the land between the archers (up to 80° if nothing in 45–60
	*   clears). It keeps that angle for the round while it still clears, and corrects its power from
	*   where its own last arrow landed (70% of the miss). ±4 power wobble, settling to ±2.
	* - Hard: the same, but its sums allow for the wind; then it flies the shot on a copy of the round,
	*   up to 3 times, correcting the power (a step, then a secant step; a steeper angle if the hill
	*   keeps stopping it). ±3 power wobble. It shoots a Steel Arrow when its flights say it will land close.
	* - Every bot misses on purpose some of the time (BOT_TUNING.missChance), so a 9-year-old can win.
	*
	* Stage 3: each level has a small fixed kit of special arrows (BOT_KITS) and a shield (BOT_SHIELDS), and only
	* ever picks arrows in `botArrows()` (never the pupil's Glass Arrow). When a bot decides to shoot a special
	* arrow, it picks its strongest one left (BOT_SPECIALS: arrows that fly like a Plain Arrow, so its aim holds).
	* Directions come from the aim table (AIM_X/AIM_Y), never Math.sin/cos.
	*/
	/** Each level's fixed small kit (special arrows for the whole fight; Plain is unlimited). Tuned with scripts/archery-sim.mjs. */
	const BOT_KITS = {
		easy: { steel: 1 },
		medium: {
			steel: 2,
			rain: 1
		},
		hard: {
			steel: 3,
			firework: 1
		}
	};
	/** The special arrows a bot will shoot, strongest first. They all fly like a Plain Arrow, so the bot's aim still holds. */
	const BOT_SPECIALS = [
		"giant",
		"firework",
		"rain",
		"steel"
	];
	const BOT_TUNING = {
		easy: {
			powerWobble: 8,
			angleWobble: 5,
			missChance: .15,
			missMin: 8,
			missMax: 16,
			settle: .2,
			floor: .25
		},
		medium: {
			powerWobble: 4,
			angleWobble: 0,
			missChance: .2,
			missMin: 8,
			missMax: 16,
			settle: .15,
			floor: .5
		},
		hard: {
			powerWobble: 3,
			angleWobble: 0,
			missChance: .25,
			missMin: 8,
			missMax: 16,
			settle: 0,
			floor: 1
		}
	};
	/** Easy's angle: the flattest from 50° that looks like it clears the hill (preferring up to 65°), leaning up to ±EASY_LEAN° for the round. */
	const EASY_ANGLE_FROM = 50;
	const EASY_ANGLE_PREFER = 65;
	const EASY_LEAN = 4;
	/** A shot at this power or more counts as full power (see shortAtFullPower). */
	const FULL_POWER = 97;
	const LOWER_STEP = 5;
	const LOWER_MOST = 30;
	/** Easy's walk: power points changed per px of miss, and the smallest and biggest step. */
	const EASY_PX_PER_POINT = 12;
	const EASY_STEP_MIN = 2;
	const EASY_STEP_MAX = 12;
	/** Medium corrects this share of its last miss (if that arrow went at about the same angle and landed within reach). */
	const MEDIUM_CORRECT = .7;
	const MEDIUM_CORRECT_RANGE = 220;
	const MEDIUM_CORRECT_MAX = 15;
	/** The arc should clear the land between the archers by the first of these (px) it can, else the next. */
	const CLEAR_MARGINS = [24, 6];
	/** The steepest angle Medium and Hard aim with. */
	const ANGLE_MOST = 80;
	/** Medium's angles: the flattest that clears from MEDIUM_FROM°, preferring up to MEDIUM_PREFER°. Hard's likewise. */
	const MEDIUM_FROM = 45;
	const MEDIUM_PREFER = 60;
	const HARD_FROM = 40;
	const HARD_PREFER = 60;
	/** Hard: biggest power change one correction makes. */
	const HARD_STEP_MAX = 25;
	/** Hard shoots a special arrow when its best flight hurts the target or lands this close (px). */
	const HARD_STEEL_NEAR = 30;
	/** Medium shoots a special arrow (this often) when its last arrow this round hurt the target. */
	const MEDIUM_STEEL_CHANCE = .5;
	/** Easy shoots a special arrow at random this often, while it has one. */
	const EASY_STEEL_CHANCE = .15;
	/** Replays the fight so far (startFight + takeShot). Throws if a shot is refused or the fight is over. */
	function replayFight(seed, setup, shots) {
		const run = startFight(seed, setup);
		for (const s of shots) {
			const taken = takeShot(run, s);
			if (taken.problem) throw new Error(`bot: bad shot in the fight so far: ${taken.problem}`);
		}
		if (nextPlayer(run) === null) throw new Error("bot: the fight is over");
		return run;
	}
	/** Replays the fight so far, works out whose turn it is, and picks that player's shot. */
	function chooseBotShot(turn) {
		return chooseBotShotWithInfo(turn).shot;
	}
	function chooseBotShotWithInfo(turn) {
		return chooseForRun(replayFight(turn.seed, turn.setup, turn.shots), turn.level);
	}
	function aimFor(round, player) {
		const me = round.archers[player];
		const them = round.archers[1 - player];
		const dir = them.x >= me.x ? 1 : -1;
		const [l, r] = dir > 0 ? [me, them] : [them, me];
		const from = archerCols(l.x)[1] + 1;
		const to = archerCols(r.x)[0] - 1;
		const between = [];
		for (let c = from; c <= to; c++) between.push({
			x: c * 3 + 3 / 2,
			top: surfaceRow(round.land, c) * 3
		});
		return {
			player,
			round,
			dir,
			dist: Math.abs(them.x - me.x),
			tx: them.x,
			ty: them.y - 12,
			between
		};
	}
	/** The angle a shooter uses for an "up and over" angle a (0–90) towards the target. */
	const toward = (aim, a) => aim.dir > 0 ? a : 180 - a;
	/** The 0–90 angle of a shot towards the target. */
	const upAngle = (aim, angle) => aim.dir > 0 ? angle : 180 - angle;
	/** Where the arrow leaves the bow for angle a (0–90, towards the target). */
	function launchPoint(aim, a) {
		const me = aim.round.archers[aim.player];
		return {
			x: me.x + aim.dir * AIM_X[a] * 4,
			y: me.y - 15 - AIM_Y[a] * 4
		};
	}
	/**
	* How high (px, up from the launch point) an arc is when it has gone `dx` px towards the target, or
	* -Infinity if it never gets that far (a strong headwind). `ax` is the wind's push towards the target
	* (px/s²; 0 for "no wind" sums). Worked out with sums, not by flying it.
	*/
	function arcHeight(a, power, ax, dx) {
		const v = power * 6;
		const vx = AIM_X[a] * v;
		const vy = AIM_Y[a] * v;
		let t;
		if (ax === 0) {
			if (vx <= 0) return -Infinity;
			t = dx / vx;
		} else {
			const disc = vx * vx + 2 * ax * dx;
			if (disc < 0) return -Infinity;
			t = (Math.sqrt(disc) - vx) / ax;
			if (!(t > 0)) return -Infinity;
		}
		return vy * t - 300 * t * t / 2;
	}
	/** The wind's push towards the target, px/s² (what Hard allows for; the others use 0). */
	const windToward = (aim) => aim.round.wind * 6 * aim.dir;
	/**
	* The power (not rounded) that lands an angle-a shot on the target's middle, or Infinity if even full
	* power can't. With `ax` = 0 it's the exact no-wind sum; with wind it's found by halving the range
	* (the arc at the target gets higher as the power goes up).
	*/
	function powerFor(aim, a, ax = 0) {
		const p = launchPoint(aim, a);
		const d = (aim.tx - p.x) * aim.dir;
		const rise = p.y - aim.ty;
		if (d <= 0) return Infinity;
		if (ax === 0) {
			const c = AIM_X[a];
			const s = AIM_Y[a];
			if (c <= 0) return Infinity;
			const denom = 2 * c * (d * s - rise * c);
			if (denom <= 0) return Infinity;
			return Math.sqrt(300 * d * d / denom) / 6;
		}
		if (arcHeight(a, 100, ax, d) < rise) return Infinity;
		let lo = 0;
		let hi = 100;
		for (let i = 0; i < 24; i++) {
			const mid = (lo + hi) / 2;
			if (arcHeight(a, mid, ax, d) < rise) lo = mid;
			else hi = mid;
		}
		return hi;
	}
	/** How far (px) an arc clears the land between the archers at its lowest (negative: it hits). */
	function clearance(aim, a, power, ax) {
		const p = launchPoint(aim, a);
		let worst = Infinity;
		for (const col of aim.between) {
			const dx = (col.x - p.x) * aim.dir;
			if (dx <= 0) continue;
			const margin = arcHeight(a, power, ax, dx) - (p.y - col.top);
			if (margin < worst) worst = margin;
		}
		return worst;
	}
	/**
	* The angle (0–90, towards the target) and power for a shot: the flattest angle from `from`° up whose
	* arc clears the land between the archers, preferring `from`–`prefer`°, then up to ANGLE_MOST; if none
	* clears, the one that clears best (its arrow will blast the hill down).
	*/
	function pickAim(aim, ax, from, prefer) {
		let best = {
			a: from,
			power: 100
		};
		let bestClear = -Infinity;
		const tried = [];
		for (let a = from; a <= ANGLE_MOST; a++) {
			const power = powerFor(aim, a, ax);
			if (power > 100) continue;
			const clear = clearance(aim, a, power, ax);
			tried.push({
				a,
				power,
				clear
			});
			if (clear > bestClear) {
				bestClear = clear;
				best = {
					a,
					power
				};
			}
		}
		for (const margin of CLEAR_MARGINS) {
			for (const t of tried) if (t.a <= prefer && t.clear >= margin) return t;
			for (const t of tried) if (t.clear >= margin) return t;
		}
		return best;
	}
	/** How far past the target (along the shot, px) a hit landed: + too far, − too short. */
	function missOf(aim, hit) {
		if (hit.kind === "archer" && hit.archer === 1 - aim.player) return 0;
		return (hit.x - aim.tx) * aim.dir;
	}
	/** This player's last shot in the round being played, or null. */
	function lastOwnShot(run, player) {
		for (let i = run.records.length - 1; i >= 0; i--) {
			const r = run.records[i];
			if (r.round !== run.round.index) return null;
			if (r.player === player) return r;
		}
		return null;
	}
	/** Flies a shot on a copy of the round (the real round never changes). */
	function trial(aim, shot) {
		const round = aim.round;
		const rec = playShot({
			...round,
			land: copyLand(round.land),
			archers: [{ ...round.archers[0] }, { ...round.archers[1] }]
		}, aim.player, shot);
		return {
			shot,
			damage: rec.damage[1 - aim.player],
			selfDamage: rec.damage[aim.player],
			miss: missOf(aim, rec.hit),
			hit: rec.hit
		};
	}
	const clampP = (p) => p < 0 ? 0 : p > 100 ? 100 : Math.round(p);
	const clampA = (a) => a < 0 ? 0 : a > 180 ? 180 : Math.round(a);
	const limit = (n, most) => n > most ? most : n < -most ? -most : n;
	/** Power change that moves the landing by `miss` px (range grows with power², so dRange/dPower ≈ 2·range/power). */
	const powerStep = (aim, power, miss) => -miss * (power > 1 ? power : 1) / (2 * (aim.dist > 50 ? aim.dist : 50));
	let override = null;
	/** The strongest special arrow this player can shoot now (in their setup, their level's kit and the bots' list, with one left), or null. */
	function bestSpecial(run, player, level) {
		const allowed = new Set(botArrows().map((a) => a.id));
		const kit = override?.kit ?? BOT_KITS[level];
		for (const id of override?.specials ?? BOT_SPECIALS) {
			if (!override?.specials && !allowed.has(id)) continue;
			const have = Math.min(run.setup.players[player].quiver[id] ?? 0, kit[id] ?? 0);
			if ((run.used[player][id] ?? 0) < have) return id;
		}
		return null;
	}
	/** How many shots this player has taken in the round being played. */
	function ownShots(run, player) {
		let n = 0;
		for (let i = run.records.length - 1; i >= 0 && run.records[i].round === run.round.index; i--) if (run.records[i].player === player) n++;
		return n;
	}
	/** A whole-number wobble of up to ±`most`, settling as the bot gets its eye in this round (BotTuning.settle). */
	function wobble(rng, run, player, level, most) {
		const t = BOT_TUNING[level];
		const k = 1 - t.settle * ownShots(run, player);
		const w = Math.round(most * (k > t.floor ? k : t.floor));
		return w > 0 ? rng.range(-w, w) : 0;
	}
	/**
	* How many of this player's arrows this round fell short at (nearly) full power. Easy and Medium don't
	* allow for the wind, so a headwind can leave them short at full power: each such arrow makes them aim
	* LOWER_STEP° flatter (a flatter arrow goes further), down to LOWER_MOST°.
	*/
	function shortAtFullPower(run, aim) {
		let n = 0;
		for (let i = run.records.length - 1; i >= 0 && run.records[i].round === run.round.index; i--) {
			const r = run.records[i];
			if (r.player === aim.player && r.shot.power >= FULL_POWER && missOf(aim, r.hit) < -20) n++;
		}
		return n;
	}
	function planEasy(run, aim, rng) {
		const p = aim.player;
		const lean = makeRandom(mixSeed(run.seed, 8e3 + run.round.index * 2 + p)).range(-4, EASY_LEAN);
		const flatter = shortAtFullPower(run, aim) * LOWER_STEP;
		const angleBase = Math.max(LOWER_MOST, pickAim(aim, 0, EASY_ANGLE_FROM, EASY_ANGLE_PREFER).a + lean - flatter);
		const last = lastOwnShot(run, p);
		let power;
		if (!last) power = 30 + aim.dist / 22 + rng.range(-10, 10);
		else {
			const miss = missOf(aim, last.hit);
			const step = last.damage[1 - p] > 0 && Math.abs(miss) < 20 ? 0 : Math.min(EASY_STEP_MAX, Math.max(EASY_STEP_MIN, Math.round(Math.abs(miss) / EASY_PX_PER_POINT)));
			power = last.shot.power - Math.sign(miss) * step;
		}
		const t = BOT_TUNING.easy;
		const angle = toward(aim, angleBase + wobble(rng, run, p, "easy", t.angleWobble));
		power += wobble(rng, run, p, "easy", t.powerWobble);
		const special = bestSpecial(run, p, "easy");
		const arrow = special && rng.fraction() < EASY_STEEL_CHANCE ? special : "plain";
		return {
			angle,
			power,
			arrow,
			sims: 0
		};
	}
	function planMedium(run, aim, rng) {
		const p = aim.player;
		const last = lastOwnShot(run, p);
		let a = -1;
		let power = 0;
		if (last && last.hit.kind !== "timeout") {
			const la = upAngle(aim, last.shot.angle);
			const miss = missOf(aim, last.hit);
			const stuckShort = last.shot.power >= FULL_POWER && miss < -20;
			if (la >= LOWER_MOST && la <= ANGLE_MOST && Math.abs(miss) < MEDIUM_CORRECT_RANGE && !stuckShort) {
				const fresh = powerFor(aim, la, 0);
				if (fresh <= 100 && clearance(aim, la, fresh, 0) >= CLEAR_MARGINS[CLEAR_MARGINS.length - 1]) {
					a = la;
					power = last.shot.power + limit(powerStep(aim, last.shot.power, miss) * MEDIUM_CORRECT, MEDIUM_CORRECT_MAX);
				}
			}
		}
		if (a < 0) {
			const fresh = pickAim(aim, 0, MEDIUM_FROM, MEDIUM_PREFER);
			const flatter = shortAtFullPower(run, aim) * LOWER_STEP;
			a = Math.max(LOWER_MOST, fresh.a - flatter);
			const p1 = flatter ? powerFor(aim, a, 0) : fresh.power;
			power = p1 > 100 ? 100 : p1;
		}
		const t = BOT_TUNING.medium;
		power += wobble(rng, run, p, "medium", t.powerWobble);
		const lastHurt = !!last && last.damage[1 - p] > 0;
		const special = bestSpecial(run, p, "medium");
		const arrow = lastHurt && special && rng.fraction() < MEDIUM_STEEL_CHANCE ? special : "plain";
		return {
			angle: toward(aim, a + wobble(rng, run, p, "medium", t.angleWobble)),
			power,
			arrow,
			sims: 0
		};
	}
	/** Is a trial blocked by land well short of the target (so more power alone may not help)? */
	const blocked = (t) => t.hit.kind === "land" && t.miss < -60;
	function better(a, b) {
		const sa = a.damage - a.selfDamage;
		const sb = b.damage - b.selfDamage;
		if (sa !== sb) return sa > sb;
		return Math.abs(a.miss) < Math.abs(b.miss);
	}
	function planHard(run, aim, rng) {
		const p = aim.player;
		const ax = windToward(aim);
		const first = pickAim(aim, ax, HARD_FROM, HARD_PREFER);
		let a = first.a;
		const p0 = clampP(Math.min(first.power, 100));
		const trials = [];
		const fly = (angle, power) => {
			const t = trial(aim, {
				angle: toward(aim, angle),
				power: clampP(power),
				arrow: "plain"
			});
			trials.push(t);
			return t;
		};
		const t0 = fly(a, p0);
		let next = null;
		if (t0.damage <= 0) {
			let p1 = clampP(p0 + limit(powerStep(aim, p0, t0.miss), HARD_STEP_MAX));
			if (p1 === p0) p1 = clampP(p0 + (t0.miss > 0 ? -1 : 1));
			const t1 = fly(a, p1);
			if (t1.damage <= 0) {
				if (blocked(t0) && blocked(t1) && a < ANGLE_MOST) {
					a = a + 12 > ANGLE_MOST ? ANGLE_MOST : a + 12;
					const p2 = clampP(Math.min(powerFor(aim, a, ax), 100));
					const t2 = fly(a, p2);
					if (t2.damage <= 0) next = {
						angle: toward(aim, a),
						power: clampP(p2 + limit(powerStep(aim, p2, t2.miss), HARD_STEP_MAX)),
						arrow: "plain"
					};
				} else {
					const secant = (pa, ma, pz, mz, fallback) => mz !== ma ? pz - mz * (pz - pa) / (mz - ma) : fallback;
					const p2 = clampP(nearGuess(secant(p0, t0.miss, p1, t1.miss, p1 + powerStep(aim, p1, t1.miss)), p1));
					const t2 = fly(a, p2);
					if (t2.damage <= 0) {
						const [u, w] = Math.abs(t1.miss) < Math.abs(t0.miss) ? [t0, t1] : [t1, t0];
						next = {
							angle: toward(aim, a),
							power: clampP(nearGuess(secant(u.shot.power, u.miss, t2.shot.power, t2.miss, t2.shot.power + powerStep(aim, t2.shot.power, t2.miss)), w.shot.power)),
							arrow: "plain"
						};
					}
				}
			}
		}
		let best = trials[0];
		for (const t of trials) if (better(t, best)) best = t;
		const chosen = best.damage > 0 || !next || Math.abs(best.miss) < 12 ? best.shot : next;
		const t = BOT_TUNING.hard;
		const arrow = ((best.damage > 0 || Math.abs(best.miss) < HARD_STEEL_NEAR) && chosen === best.shot ? bestSpecial(run, p, "hard") : null) ?? "plain";
		const power = chosen.power + wobble(rng, run, p, "hard", t.powerWobble);
		return {
			angle: chosen.angle,
			power,
			arrow,
			sims: trials.length
		};
	}
	/** Keeps a secant guess sensible: a finite number within HARD_STEP_MAX of where it started. */
	function nearGuess(guess, from) {
		if (!Number.isFinite(guess)) return from;
		return from + limit(guess - from, HARD_STEP_MAX);
	}
	/**
	* Picks the next shot for whoever's turn it is in a fight being played (the run isn't changed).
	* `chooseBotShot` replays the fight and calls this; the simulator calls it on its own run.
	*/
	function chooseForRun(run, level, simOverride = null) {
		const player = nextPlayer(run);
		if (player === null) throw new Error("bot: the fight is over");
		override = simOverride;
		try {
			return choose(run, level, player);
		} finally {
			override = null;
		}
	}
	function choose(run, level, player) {
		const rng = makeRandom(mixSeed(run.seed, 7e3 + run.records.length));
		const aim = aimFor(run.round, player);
		const plan = level === "easy" ? planEasy(run, aim, rng) : level === "medium" ? planMedium(run, aim, rng) : planHard(run, aim, rng);
		const t = BOT_TUNING[level];
		let power = plan.power;
		let arrow = override?.always ? bestSpecial(run, player, level) ?? plan.arrow : plan.arrow;
		const deliberateMiss = rng.fraction() < t.missChance;
		if (deliberateMiss) {
			power += (rng.int(2) === 0 ? -1 : 1) * rng.range(t.missMin, t.missMax);
			arrow = "plain";
		}
		return {
			shot: {
				angle: clampA(plan.angle),
				power: clampP(power),
				arrow
			},
			player,
			sims: plan.sims,
			deliberateMiss
		};
	}
	//#endregion
	//#region src/games/archery/botWorker.ts
	self.onmessage = (event) => {
		const { id, turn } = event.data;
		try {
			self.postMessage({
				id,
				shot: chooseBotShot(turn)
			});
		} catch {
			self.postMessage({
				id,
				shot: null
			});
		}
	};
	//#endregion
})();
